import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Edit3,
  ImagePlus,
  Lock,
  LogOut,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  Artwork,
  ArtworkCategory,
  PortfolioData,
  SiteContent,
} from '../types/portfolio.ts';
import { CATEGORY_LABELS } from '../utils/galleryLogic.ts';
import { soundEngine } from '../utils/soundEngine.ts';

interface AdminDashboardProps {
  isOpen: boolean;
  portfolio: PortfolioData;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onPortfolioUpdated: (next: PortfolioData) => void;
  onClose: () => void;
}

type AdminTab = 'upload' | 'manage' | 'content';

export function AdminDashboard({
  isOpen,
  portfolio,
  adminToken,
  onSetAdminToken,
  onPortfolioUpdated,
  onClose,
}: AdminDashboardProps) {
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    configured: boolean;
    viaEnv: boolean;
  }>({ loading: true, configured: true, viaEnv: false });

  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('upload');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  // Upload artwork state
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] = useState<ArtworkCategory>('famous');
  const [newFeatured, setNewFeatured] = useState(false);
  const [newTeachersDay, setNewTeachersDay] = useState(false);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [newImagePreview, setNewImagePreview] = useState<string>('');
  const [uploading, setUploading] = useState(false);

  // Edit artwork state
  const [editingArtwork, setEditingArtwork] = useState<Artwork | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState<ArtworkCategory>('famous');
  const [editFeatured, setEditFeatured] = useState(false);
  const [editTeachersDay, setEditTeachersDay] = useState(false);
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Site content form state
  const [contentForm, setContentForm] = useState<SiteContent>(portfolio.siteContent);
  const [savingContent, setSavingContent] = useState(false);
  const [uploadingArtistPhoto, setUploadingArtistPhoto] = useState(false);

  useEffect(() => {
    setContentForm(portfolio.siteContent);
  }, [portfolio.siteContent]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    let cancelled = false;
    setAuthStatus((prev) => ({ ...prev, loading: true }));
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: { configured?: boolean; viaEnv?: boolean }) => {
        if (!cancelled) {
          setAuthStatus({
            loading: false,
            configured: Boolean(data.configured),
            viaEnv: Boolean(data.viaEnv),
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAuthStatus({ loading: false, configured: true, viaEnv: false });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    soundEngine.playGentleClick();

    if (!authStatus.configured) {
      if (passwordInput.trim().length < 8) {
        setAuthError('Please choose a password of at least 8 characters.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('Passwords do not match.');
        return;
      }
    } else if (!passwordInput.trim()) {
      setAuthError('Please enter your administrator password.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = authStatus.configured ? '/api/admin/login' : '/api/admin/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      onSetAdminToken(data.token);
      setAuthStatus((prev) => ({ ...prev, configured: true }));
      setPasswordInput('');
      setConfirmPasswordInput('');
      setFeedback(null);
      soundEngine.playSparkleTransition();
    } catch {
      setAuthError('Unable to reach server. Please try again.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleUploadArtwork = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setFeedback(null);

    if (!newImageFile) {
      setFeedback({ type: 'error', text: 'Please select an artwork photograph to upload.' });
      return;
    }
    if (newTitle.trim().length < 2) {
      setFeedback({ type: 'error', text: 'Artwork title must be at least 2 characters.' });
      return;
    }
    if (newDescription.trim().length < 4) {
      setFeedback({
        type: 'error',
        text: 'Artwork description must be at least 4 characters.',
      });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', newImageFile);
      formData.append('title', newTitle.trim());
      formData.append('description', newDescription.trim());
      formData.append('category', newCategory);
      formData.append('featured', String(newFeatured));
      formData.append('isTeachersDay', String(newTeachersDay));

      const res = await fetch('/api/artworks', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData,
      });
      const data = (await res.json()) as { portfolio?: PortfolioData; error?: string };
      if (res.status === 401) {
        onSetAdminToken(null);
        setAuthError('Your admin session expired. Please sign in again.');
        return;
      }
      if (!res.ok || !data.portfolio) {
        setFeedback({ type: 'error', text: data.error || 'Upload failed.' });
        return;
      }
      onPortfolioUpdated(data.portfolio);
      setNewTitle('');
      setNewDescription('');
      setNewCategory('famous');
      setNewFeatured(false);
      setNewTeachersDay(false);
      setNewImageFile(null);
      setNewImagePreview('');
      soundEngine.playSparkleTransition();
      setFeedback({ type: 'success', text: 'Artwork uploaded and published to the gallery.' });
    } catch {
      setFeedback({ type: 'error', text: 'Network error while uploading artwork.' });
    } finally {
      setUploading(false);
    }
  };

  const startEdit = (art: Artwork) => {
    soundEngine.playGentleClick();
    setEditingArtwork(art);
    setEditTitle(art.title);
    setEditDescription(art.description);
    setEditCategory(art.category);
    setEditFeatured(art.featured);
    setEditTeachersDay(art.isTeachersDay);
    setEditImageFile(null);
    setFeedback(null);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken || !editingArtwork) return;
    setSavingEdit(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append('title', editTitle.trim());
      formData.append('description', editDescription.trim());
      formData.append('category', editCategory);
      formData.append('featured', String(editFeatured));
      formData.append('isTeachersDay', String(editTeachersDay));
      if (editImageFile) {
        formData.append('image', editImageFile);
      }

      const res = await fetch(`/api/artworks/${encodeURIComponent(editingArtwork.id)}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData,
      });
      const data = (await res.json()) as { portfolio?: PortfolioData; error?: string };
      if (res.status === 401) {
        onSetAdminToken(null);
        setAuthError('Your admin session expired. Please sign in again.');
        return;
      }
      if (!res.ok || !data.portfolio) {
        setFeedback({ type: 'error', text: data.error || 'Unable to update artwork.' });
        return;
      }
      onPortfolioUpdated(data.portfolio);
      setEditingArtwork(null);
      soundEngine.playSparkleTransition();
      setFeedback({ type: 'success', text: 'Artwork details updated.' });
    } catch {
      setFeedback({ type: 'error', text: 'Network error while updating artwork.' });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleFeatured = async (art: Artwork) => {
    if (!adminToken) return;
    soundEngine.playGentleClick();
    try {
      const res = await fetch(`/api/artworks/${encodeURIComponent(art.id)}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ featured: !art.featured }),
      });
      const data = (await res.json()) as { portfolio?: PortfolioData; error?: string };
      if (res.ok && data.portfolio) {
        onPortfolioUpdated(data.portfolio);
        setFeedback({
          type: 'success',
          text: !art.featured
            ? `"${art.title}" marked as featured.`
            : `"${art.title}" removed from featured.`,
        });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Unable to update featured status.' });
    }
  };

  const handleDeleteArtwork = async (art: Artwork) => {
    if (!adminToken) return;
    soundEngine.playGentleClick();
    try {
      const res = await fetch(`/api/artworks/${encodeURIComponent(art.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = (await res.json()) as { portfolio?: PortfolioData; error?: string };
      if (res.status === 401) {
        onSetAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok || !data.portfolio) {
        setFeedback({ type: 'error', text: data.error || 'Delete failed.' });
        return;
      }
      onPortfolioUpdated(data.portfolio);
      setPendingDeleteId(null);
      setFeedback({ type: 'success', text: `Deleted "${art.title}".` });
    } catch {
      setFeedback({ type: 'error', text: 'Network error while deleting artwork.' });
    }
  };

  const handleSaveSiteContent = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSavingContent(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/site-content', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contentForm),
      });
      const data = (await res.json()) as { portfolio?: PortfolioData; error?: string };
      if (res.status === 401) {
        onSetAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok || !data.portfolio) {
        setFeedback({ type: 'error', text: data.error || 'Could not save site content.' });
        return;
      }
      onPortfolioUpdated(data.portfolio);
      soundEngine.playSparkleTransition();
      setFeedback({ type: 'success', text: 'Website content updated and saved.' });
    } catch {
      setFeedback({ type: 'error', text: 'Network error while saving website content.' });
    } finally {
      setSavingContent(false);
    }
  };

  const handleArtistPhotoUpload = async (file: File | undefined) => {
    if (!file || !adminToken) return;
    setUploadingArtistPhoto(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch('/api/site-content/artist-photo', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData,
      });
      const data = (await res.json()) as { portfolio?: PortfolioData; error?: string };
      if (!res.ok || !data.portfolio) {
        setFeedback({ type: 'error', text: data.error || 'Photo upload failed.' });
        return;
      }
      onPortfolioUpdated(data.portfolio);
      soundEngine.playSparkleTransition();
      setFeedback({ type: 'success', text: 'Artist portrait updated.' });
    } catch {
      setFeedback({ type: 'error', text: 'Network error uploading artist photo.' });
    } finally {
      setUploadingArtistPhoto(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Kity Creation Studio Admin Dashboard"
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/85 backdrop-blur-xl p-3 sm:p-6 overflow-y-auto"
    >
      <div className="pastel-card relative w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden rounded-3xl bg-white">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#CDB4DB]/40 bg-gradient-to-r from-[#FFC8DD]/35 via-white to-[#BDE0FE]/35 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#CDB4DB]/40 text-[#2d223b]">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#2d223b]">
                Kity Creation Studio Admin
              </h2>
              <p className="text-xs text-[#534466]">
                Manage artworks, featured pieces, and website stories
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {adminToken && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playGentleClick();
                  onSetAdminToken(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold pastel-btn-secondary cursor-pointer whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playGentleClick();
                onClose();
              }}
              aria-label="Close admin dashboard"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FFC8DD]/45 text-[#2d223b] hover:bg-[#FFAFCC]/70 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-8">
          {!adminToken ? (
            <div className="mx-auto max-w-md py-6">
              {authStatus.loading ? (
                <p className="text-center text-sm text-[#534466]">Checking studio access...</p>
              ) : (
                <form onSubmit={handleAuthSubmit} className="space-y-5">
                  <div>
                    <h3 className="font-display text-3xl font-bold text-[#2d223b]">
                      {authStatus.configured
                        ? 'Administrator Sign In'
                        : 'Claim Studio Admin Password'}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#534466]">
                      {authStatus.configured
                        ? 'Enter your administrator password to upload and manage artworks.'
                        : 'Set your initial administrator password once to secure this Kity Creation studio.'}
                    </p>
                  </div>

                  {authError && (
                    <div
                      role="alert"
                      className="rounded-2xl border border-[#FFAFCC] bg-[#FFC8DD]/35 px-4 py-3 text-sm font-medium text-[#2d223b]"
                    >
                      {authError}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-semibold tracking-wide text-[#534466]"
                    >
                      {authStatus.configured ? 'Password' : 'New Admin Password (min 8 chars)'}
                    </label>
                    <input
                      id="admin-password"
                      type="password"
                      required
                      minLength={authStatus.configured ? 1 : 8}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder={
                        authStatus.configured ? 'Enter password' : 'Create strong password'
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-4 py-2.5 text-sm text-[#2d223b] focus:border-[#A2D2FF] focus:outline-none"
                    />
                  </div>

                  {!authStatus.configured && (
                    <div>
                      <label
                        htmlFor="admin-password-confirm"
                        className="block text-xs font-semibold tracking-wide text-[#534466]"
                      >
                        Confirm Password
                      </label>
                      <input
                        id="admin-password-confirm"
                        type="password"
                        required
                        minLength={8}
                        value={confirmPasswordInput}
                        onChange={(e) => setConfirmPasswordInput(e.target.value)}
                        placeholder="Re-enter password"
                        className="mt-1.5 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-4 py-2.5 text-sm text-[#2d223b] focus:border-[#A2D2FF] focus:outline-none"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full rounded-full py-3 px-6 text-sm font-semibold pastel-btn-primary cursor-pointer disabled:opacity-60"
                  >
                    {authSubmitting
                      ? 'Verifying...'
                      : authStatus.configured
                        ? 'Sign In to Studio'
                        : 'Set Password & Enter Studio'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {/* Navigation Tabs */}
              <div
                role="tablist"
                aria-label="Admin sections"
                className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#BDE0FE]/25 p-1.5 border border-[#A2D2FF]/45"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'upload'}
                  onClick={() => {
                    soundEngine.playGentleClick();
                    setActiveTab('upload');
                    setFeedback(null);
                  }}
                  className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap ${
                    activeTab === 'upload'
                      ? 'bg-white text-[#2d223b] shadow-sm'
                      : 'text-[#534466] hover:bg-white/60'
                  }`}
                >
                  Upload Artwork
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'manage'}
                  onClick={() => {
                    soundEngine.playGentleClick();
                    setActiveTab('manage');
                    setFeedback(null);
                  }}
                  className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap tabular-nums ${
                    activeTab === 'manage'
                      ? 'bg-white text-[#2d223b] shadow-sm'
                      : 'text-[#534466] hover:bg-white/60'
                  }`}
                >
                  Manage Gallery ({portfolio.artworks.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'content'}
                  onClick={() => {
                    soundEngine.playGentleClick();
                    setActiveTab('content');
                    setFeedback(null);
                  }}
                  className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap ${
                    activeTab === 'content'
                      ? 'bg-white text-[#2d223b] shadow-sm'
                      : 'text-[#534466] hover:bg-white/60'
                  }`}
                >
                  Website Content
                </button>
              </div>

              {feedback && (
                <div
                  role="status"
                  className={`rounded-2xl px-4 py-3 text-sm font-medium border ${
                    feedback.type === 'success'
                      ? 'bg-[#BDE0FE]/35 border-[#A2D2FF] text-[#2d223b]'
                      : 'bg-[#FFC8DD]/40 border-[#FFAFCC] text-[#2d223b]'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              {/* Tab 1: Upload Artwork */}
              {activeTab === 'upload' && (
                <form
                  onSubmit={handleUploadArtwork}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6"
                >
                  <div className="lg:col-span-5">
                    <label
                      htmlFor="upload-artwork-file"
                      className="block text-xs font-semibold tracking-wide text-[#534466] mb-2"
                    >
                      Artwork Photograph
                    </label>
                    <label
                      htmlFor="upload-artwork-file"
                      className="flex aspect-[4/5] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CDB4DB] bg-[#FFC8DD]/15 p-4 text-center cursor-pointer hover:bg-[#FFC8DD]/25 transition-colors overflow-hidden"
                    >
                      {newImagePreview ? (
                        <img
                          src={newImagePreview}
                          alt="Selected artwork preview"
                          className="h-full w-full object-contain rounded-xl"
                        />
                      ) : (
                        <div className="space-y-2 text-[#534466]">
                          <ImagePlus className="mx-auto h-10 w-10 text-[#6c5c80]" />
                          <p className="text-sm font-semibold text-[#2d223b]">
                            Click to choose artwork image
                          </p>
                          <p className="text-xs text-[#6c5c80]">JPG, PNG, or WebP up to 10 MB</p>
                        </div>
                      )}
                    </label>
                    <input
                      id="upload-artwork-file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        setNewImageFile(file);
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              setNewImagePreview(reader.result);
                            }
                          };
                          reader.readAsDataURL(file);
                        } else {
                          setNewImagePreview('');
                        }
                      }}
                      className="sr-only"
                    />
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    <div>
                      <label
                        htmlFor="upload-title"
                        className="block text-xs font-semibold tracking-wide text-[#534466]"
                      >
                        Artwork Title
                      </label>
                      <input
                        id="upload-title"
                        type="text"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="e.g., Moonlight Portrait Study"
                        className="mt-1.5 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-4 py-2.5 text-sm text-[#2d223b] focus:border-[#A2D2FF] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="upload-category"
                        className="block text-xs font-semibold tracking-wide text-[#534466]"
                      >
                        Collection Category
                      </label>
                      <select
                        id="upload-category"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as ArtworkCategory)}
                        className="mt-1.5 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-4 py-2.5 text-sm text-[#2d223b] focus:border-[#A2D2FF] focus:outline-none"
                      >
                        <option value="famous">Famous Arts</option>
                        <option value="feelings">Feelings Arts</option>
                        <option value="gift">Gift Arts</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="upload-description"
                        className="block text-xs font-semibold tracking-wide text-[#534466]"
                      >
                        Short Description
                      </label>
                      <textarea
                        id="upload-description"
                        required
                        rows={4}
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        placeholder="Describe the story, medium, or occasion behind this artwork..."
                        className="mt-1.5 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-4 py-2.5 text-sm text-[#2d223b] focus:border-[#A2D2FF] focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap gap-5 pt-1">
                      <label className="inline-flex items-center gap-2 text-sm text-[#2d223b] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newFeatured}
                          onChange={(e) => setNewFeatured(e.target.checked)}
                          className="h-4 w-4 rounded border-[#CDB4DB]"
                        />
                        <span>Feature on Hero Showcase</span>
                      </label>

                      <label className="inline-flex items-center gap-2 text-sm text-[#2d223b] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newTeachersDay}
                          onChange={(e) => setNewTeachersDay(e.target.checked)}
                          className="h-4 w-4 rounded border-[#CDB4DB]"
                        />
                        <span>Include in Teacher&apos;s Day Special</span>
                      </label>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={uploading}
                        className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold pastel-btn-primary cursor-pointer disabled:opacity-60"
                      >
                        <Upload className="h-4 w-4" />
                        <span>{uploading ? 'Uploading...' : 'Publish Artwork'}</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Tab 2: Manage Gallery */}
              {activeTab === 'manage' && (
                <div className="space-y-4">
                  {editingArtwork && (
                    <form
                      onSubmit={handleSaveEdit}
                      className="rounded-2xl border border-[#A2D2FF] bg-[#BDE0FE]/20 p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-2xl font-bold text-[#2d223b]">
                          Editing: {editingArtwork.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditingArtwork(null)}
                          className="text-xs font-semibold text-[#534466] hover:text-[#2d223b] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="edit-title"
                            className="block text-xs font-semibold uppercase tracking-wider text-[#534466]"
                          >
                            Title
                          </label>
                          <input
                            id="edit-title"
                            type="text"
                            required
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-3.5 py-2 text-sm"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="edit-category"
                            className="block text-xs font-semibold uppercase tracking-wider text-[#534466]"
                          >
                            Category
                          </label>
                          <select
                            id="edit-category"
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value as ArtworkCategory)}
                            className="mt-1 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-3.5 py-2 text-sm"
                          >
                            <option value="famous">Famous Arts</option>
                            <option value="feelings">Feelings Arts</option>
                            <option value="gift">Gift Arts</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="edit-description"
                          className="block text-xs font-semibold uppercase tracking-wider text-[#534466]"
                        >
                          Description
                        </label>
                        <textarea
                          id="edit-description"
                          rows={2}
                          required
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-3.5 py-2 text-sm"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editFeatured}
                            onChange={(e) => setEditFeatured(e.target.checked)}
                          />
                          <span>Featured</span>
                        </label>

                        <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editTeachersDay}
                            onChange={(e) => setEditTeachersDay(e.target.checked)}
                          />
                          <span>Teacher&apos;s Day Special</span>
                        </label>

                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#534466] cursor-pointer">
                          <span>Replace Photo (optional):</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => setEditImageFile(e.target.files?.[0] ?? null)}
                            className="text-xs"
                          />
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={savingEdit}
                        className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs sm:text-sm font-semibold pastel-btn-primary cursor-pointer"
                      >
                        <Check className="h-4 w-4" />
                        <span>{savingEdit ? 'Saving...' : 'Save Changes'}</span>
                      </button>
                    </form>
                  )}

                  <div className="space-y-3">
                    {portfolio.artworks.map((art) => (
                      <div
                        key={art.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#CDB4DB]/45 bg-white p-3.5"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={art.imageUrl}
                            alt={art.title}
                            className="h-16 w-14 shrink-0 rounded-xl object-cover border border-[#CDB4DB]/40"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-display text-xl font-bold text-[#2d223b]">
                              {art.title}
                            </p>
                            <p className="text-xs text-[#6c5c80]">
                              {CATEGORY_LABELS[art.category]}
                              {art.featured ? ' · Featured' : ''}
                              {art.isTeachersDay ? " · Teacher's Day" : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(art)}
                            aria-label={`Toggle featured for ${art.title}`}
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                              art.featured
                                ? 'bg-[#FFC8DD]/55 border-[#FFAFCC] text-[#2d223b]'
                                : 'bg-white border-[#CDB4DB]/60 text-[#534466] hover:bg-[#FFC8DD]/25'
                            }`}
                          >
                            <Star className="h-3.5 w-3.5" />
                            <span>{art.featured ? 'Featured' : 'Feature'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => startEdit(art)}
                            aria-label={`Edit ${art.title}`}
                            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold pastel-btn-secondary cursor-pointer whitespace-nowrap"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>

                          {pendingDeleteId === art.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteArtwork(art)}
                                aria-label={`Confirm delete ${art.title}`}
                                className="rounded-full bg-[#FFAFCC] px-3 py-1.5 text-xs font-semibold text-[#2d223b] cursor-pointer whitespace-nowrap"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(null)}
                                className="rounded-full bg-white border border-[#CDB4DB] px-3 py-1.5 text-xs font-semibold text-[#534466] cursor-pointer whitespace-nowrap"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(art.id)}
                              aria-label={`Delete ${art.title}`}
                              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold bg-[#FFC8DD]/35 text-[#2d223b] hover:bg-[#FFAFCC]/60 cursor-pointer whitespace-nowrap"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Website Content */}
              {activeTab === 'content' && (
                <form onSubmit={handleSaveSiteContent} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="content-hero-heading"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#534466]"
                      >
                        Hero Heading
                      </label>
                      <input
                        id="content-hero-heading"
                        type="text"
                        value={contentForm.heroHeading}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, heroHeading: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="content-hero-subtitle"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#534466]"
                      >
                        Hero Subtitle
                      </label>
                      <input
                        id="content-hero-subtitle"
                        type="text"
                        value={contentForm.heroSubtitle}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, heroSubtitle: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="content-artist-name"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#534466]"
                      >
                        Artist Display Name
                      </label>
                      <input
                        id="content-artist-name"
                        type="text"
                        value={contentForm.artistName}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, artistName: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="content-featured-select"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#534466]"
                      >
                        Hero Featured Artwork
                      </label>
                      <select
                        id="content-featured-select"
                        value={contentForm.featuredArtworkId}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, featuredArtworkId: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-3.5 py-2 text-sm"
                      >
                        {portfolio.artworks.map((art) => (
                          <option key={art.id} value={art.id}>
                            {art.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="content-artist-intro"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#534466]"
                    >
                      Artist Introduction
                    </label>
                    <textarea
                      id="content-artist-intro"
                      rows={2}
                      value={contentForm.artistIntro}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, artistIntro: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="content-artist-journey"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#534466]"
                    >
                      Artistic Journey
                    </label>
                    <textarea
                      id="content-artist-journey"
                      rows={2}
                      value={contentForm.artistJourney}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, artistJourney: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="content-footer-quote"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#534466]"
                      >
                        Footer Quote
                      </label>
                      <input
                        id="content-footer-quote"
                        type="text"
                        value={contentForm.footerQuote}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, footerQuote: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-3.5 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="content-artist-photo"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#534466]"
                      >
                        Replace Artist Photo
                      </label>
                      <input
                        id="content-artist-photo"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={uploadingArtistPhoto}
                        onChange={(e) => handleArtistPhotoUpload(e.target.files?.[0])}
                        className="mt-1 w-full rounded-xl border border-[#CDB4DB]/70 bg-white px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingContent}
                    className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold pastel-btn-primary cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                    <span>{savingContent ? 'Saving Content...' : 'Save Website Content'}</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
