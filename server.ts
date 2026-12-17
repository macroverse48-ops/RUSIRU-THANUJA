import crypto from 'node:crypto';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import {
  claimInitialAdminPassword,
  createAdminToken,
  getAdminAuthStatus,
  verifyAdminPassword,
  verifyAdminToken,
} from './server/auth.ts';
import {
  UPLOADS_DIR,
  createArtworkId,
  deleteUploadedImageIfOwned,
  ensureStorageDirs,
  readPortfolioData,
  sanitizeText,
  updateSiteContentPartial,
  writePortfolioData,
} from './server/store.ts';
import { validateArtworkInput } from './src/utils/galleryLogic.ts';
import type { Artwork, ArtworkCategory } from './src/types/portfolio.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = new Map<string, string>([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);

ensureStorageDirs();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureStorageDirs();
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_EXTENSIONS.get(file.mimetype) ?? '.jpg';
    const uniqueName = `artwork-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new Error('Only JPG, PNG, and WebP artwork images are allowed.'));
      return;
    }
    cb(null, true);
  },
});

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization ?? '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Serve persisted uploaded artworks directly
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Public portfolio data
  app.get('/api/portfolio', (_req, res) => {
    const data = readPortfolioData();
    res.json(data);
  });

  // Admin auth status (never leaks secrets)
  app.get('/api/admin/status', (_req, res) => {
    res.json(getAdminAuthStatus());
  });

  // First-run admin password claim (only succeeds once when unconfigured)
  app.post('/api/admin/setup', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const result = claimInitialAdminPassword(password);
    if (!result.ok) {
      res.status(409).json({ error: result.error });
      return;
    }
    const token = createAdminToken();
    res.status(201).json({ token });
  });

  // Admin sign-in
  app.post('/api/admin/login', (req, res) => {
    const status = getAdminAuthStatus();
    if (!status.configured) {
      res.status(409).json({ error: 'Admin password has not been configured yet.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!verifyAdminPassword(password)) {
      res.status(401).json({ error: 'Incorrect administrator password.' });
      return;
    }
    const token = createAdminToken();
    res.json({ token });
  });

  // Verify current session
  app.get('/api/admin/verify', requireAdminAuth, (_req, res) => {
    res.json({ ok: true });
  });

  // Upload & create a new artwork
  app.post('/api/artworks', requireAdminAuth, (req, res) => {
    upload.single('image')(req, res, (uploadErr) => {
      if (uploadErr) {
        res.status(400).json({ error: uploadErr.message || 'Image upload failed.' });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'Please select an artwork image file to upload.' });
        return;
      }
      const title = sanitizeText(req.body?.title, 120);
      const description = sanitizeText(req.body?.description, 500);
      const category = sanitizeText(req.body?.category, 32) as ArtworkCategory;
      const featured = req.body?.featured === 'true' || req.body?.featured === true;
      const isTeachersDay =
        req.body?.isTeachersDay === 'true' || req.body?.isTeachersDay === true;

      const validation = validateArtworkInput({ title, description, category });
      if (!validation.valid) {
        deleteUploadedImageIfOwned(`/uploads/${req.file.filename}`);
        res.status(400).json({ error: validation.error });
        return;
      }

      const data = readPortfolioData();
      const newArtwork: Artwork = {
        id: createArtworkId(),
        title,
        description,
        category,
        imageUrl: `/uploads/${req.file.filename}`,
        featured,
        isTeachersDay,
        createdAt: new Date().toISOString(),
      };
      data.artworks = [newArtwork, ...data.artworks];
      if (featured) {
        data.siteContent.featuredArtworkId = newArtwork.id;
      }
      writePortfolioData(data);
      res.status(201).json({ artwork: newArtwork, portfolio: data });
    });
  });

  // Update an existing artwork (metadata & optional replacement image)
  app.put('/api/artworks/:id', requireAdminAuth, (req, res) => {
    upload.single('image')(req, res, (uploadErr) => {
      if (uploadErr) {
        res.status(400).json({ error: uploadErr.message || 'Image upload failed.' });
        return;
      }
      const artworkId = sanitizeText(req.params.id, 80);
      const data = readPortfolioData();
      const index = data.artworks.findIndex((item) => item.id === artworkId);
      if (index === -1) {
        if (req.file) {
          deleteUploadedImageIfOwned(`/uploads/${req.file.filename}`);
        }
        res.status(404).json({ error: 'Artwork not found.' });
        return;
      }

      const existing = data.artworks[index];
      const title = req.body?.title !== undefined ? sanitizeText(req.body.title, 120) : existing.title;
      const description =
        req.body?.description !== undefined
          ? sanitizeText(req.body.description, 500)
          : existing.description;
      const category =
        req.body?.category !== undefined
          ? (sanitizeText(req.body.category, 32) as ArtworkCategory)
          : existing.category;
      const featured =
        req.body?.featured !== undefined
          ? req.body.featured === 'true' || req.body.featured === true
          : existing.featured;
      const isTeachersDay =
        req.body?.isTeachersDay !== undefined
          ? req.body.isTeachersDay === 'true' || req.body.isTeachersDay === true
          : existing.isTeachersDay;

      const validation = validateArtworkInput({ title, description, category });
      if (!validation.valid) {
        if (req.file) {
          deleteUploadedImageIfOwned(`/uploads/${req.file.filename}`);
        }
        res.status(400).json({ error: validation.error });
        return;
      }

      let nextImageUrl = existing.imageUrl;
      if (req.file) {
        deleteUploadedImageIfOwned(existing.imageUrl);
        nextImageUrl = `/uploads/${req.file.filename}`;
      }

      const updated: Artwork = {
        ...existing,
        title,
        description,
        category,
        featured,
        isTeachersDay,
        imageUrl: nextImageUrl,
      };
      data.artworks[index] = updated;
      if (featured) {
        data.siteContent.featuredArtworkId = updated.id;
      }
      writePortfolioData(data);
      res.json({ artwork: updated, portfolio: data });
    });
  });

  // Delete an artwork
  app.delete('/api/artworks/:id', requireAdminAuth, (req, res) => {
    const artworkId = sanitizeText(req.params.id, 80);
    const data = readPortfolioData();
    const target = data.artworks.find((item) => item.id === artworkId);
    if (!target) {
      res.status(404).json({ error: 'Artwork not found.' });
      return;
    }
    data.artworks = data.artworks.filter((item) => item.id !== artworkId);
    if (data.siteContent.featuredArtworkId === artworkId && data.artworks.length > 0) {
      data.siteContent.featuredArtworkId = data.artworks[0].id;
    }
    deleteUploadedImageIfOwned(target.imageUrl);
    writePortfolioData(data);
    res.json({ portfolio: data });
  });

  // Update editable website copy / featured artwork / artist photo
  app.put('/api/site-content', requireAdminAuth, (req, res) => {
    const data = readPortfolioData();
    const patch = req.body ?? {};
    data.siteContent = updateSiteContentPartial(data.siteContent, patch);
    writePortfolioData(data);
    res.json({ portfolio: data });
  });

  // Upload artist portrait for "Meet the Artist"
  app.post('/api/site-content/artist-photo', requireAdminAuth, (req, res) => {
    upload.single('image')(req, res, (uploadErr) => {
      if (uploadErr) {
        res.status(400).json({ error: uploadErr.message || 'Image upload failed.' });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'Please select a photo to upload.' });
        return;
      }
      const data = readPortfolioData();
      deleteUploadedImageIfOwned(data.siteContent.artistPhotoUrl);
      data.siteContent.artistPhotoUrl = `/uploads/${req.file.filename}`;
      writePortfolioData(data);
      res.json({ portfolio: data });
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kity Creation server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
