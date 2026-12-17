import fs from 'node:fs';
import path from 'node:path';
import { INITIAL_PORTFOLIO_DATA } from '../src/data/initialPortfolio.ts';
import type { Artwork, PortfolioData, SiteContent } from '../src/types/portfolio.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const PORTFOLIO_FILE = path.join(DATA_DIR, 'portfolio.json');
export const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

export function ensureStorageDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function readPortfolioData(): PortfolioData {
  ensureStorageDirs();
  try {
    if (!fs.existsSync(PORTFOLIO_FILE)) {
      fs.writeFileSync(PORTFOLIO_FILE, JSON.stringify(INITIAL_PORTFOLIO_DATA, null, 2), 'utf8');
      return structuredClone(INITIAL_PORTFOLIO_DATA);
    }
    const raw = fs.readFileSync(PORTFOLIO_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    const artworks = Array.isArray(parsed.artworks)
      ? parsed.artworks
      : structuredClone(INITIAL_PORTFOLIO_DATA.artworks);
    const siteContent: SiteContent = {
      ...INITIAL_PORTFOLIO_DATA.siteContent,
      ...(parsed.siteContent ?? {}),
    };
    return { artworks, siteContent };
  } catch {
    return structuredClone(INITIAL_PORTFOLIO_DATA);
  }
}

export function writePortfolioData(data: PortfolioData): void {
  ensureStorageDirs();
  const tempPath = `${PORTFOLIO_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, PORTFOLIO_FILE);
}

export function deleteUploadedImageIfOwned(imageUrl: string): void {
  if (!imageUrl.startsWith('/uploads/')) {
    return;
  }
  const filename = path.basename(imageUrl);
  if (!filename || filename === '.' || filename === '..') {
    return;
  }
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    return;
  }
  if (fs.existsSync(resolved)) {
    fs.unlinkSync(resolved);
  }
}

export function createArtworkId(): string {
  return `art-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function sanitizeText(value: unknown, maxLength = 500): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLength);
}

export function isValidImageUrl(url: string): boolean {
  return url.startsWith('/assets/') || url.startsWith('/uploads/');
}

export function updateSiteContentPartial(
  existing: SiteContent,
  patch: Partial<SiteContent>,
): SiteContent {
  const next: SiteContent = { ...existing };
  const stringFields: Array<keyof SiteContent> = [
    'heroHeading',
    'heroSubtitle',
    'featuredArtworkId',
    'teachersDayHeading',
    'teachersDaySubtitle',
    'aboutHeading',
    'aboutSubtitle',
    'artistName',
    'artistIntro',
    'artistJourney',
    'artistCreativeFocus',
    'whatsappNumber',
    'whatsappPrefill',
    'footerQuote',
  ];
  for (const key of stringFields) {
    if (typeof patch[key] === 'string' && patch[key].trim().length > 0) {
      next[key] = patch[key].trim().slice(0, 600);
    }
  }
  if (typeof patch.artistPhotoUrl === 'string' && isValidImageUrl(patch.artistPhotoUrl)) {
    next.artistPhotoUrl = patch.artistPhotoUrl;
  }
  return next;
}

export function sortArtworksForDisplay(artworks: Artwork[]): Artwork[] {
  return [...artworks];
}
