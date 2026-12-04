import { FormEvent, useEffect, useState } from 'react';
import { useContent } from '../data/contentStore';
import './admin.css';

/** Resize an uploaded image file to exact target dimensions on an offscreen canvas -> PNG Blob. */
async function resizeImageToPng(
  file: File,
  targetW: number,
  targetH: number,
  fit: 'cover' | 'contain',
  bgColor = '#f5eedf',
): Promise<{ blob: Blob; previewUrl: string }> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  if (fit === 'contain') {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, targetW, targetH);
  }

  const scale =
    fit === 'cover'
      ? Math.max(targetW / bitmap.width, targetH / bitmap.height)
      : Math.min(targetW / bitmap.width, targetH / bitmap.height);
  const drawW = bitmap.width * scale;
  const drawH = bitmap.height * scale;
  const dx = (targetW - drawW) / 2;
  const dy = (targetH - drawH) / 2;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, dx, dy, drawW, drawH);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png');
  });
  return { blob, previewUrl: URL.createObjectURL(blob) };
}

/**
 * Self-hosted /admin overlay:
 * - TOTP 6-digit login modal when visiting /admin while logged out
 * - Compact Admin Bar when logged in (Edit Texts toggle, SEO & Images drawer, Log out)
 * - SEO / Favicon / OG image manager with built-in Canvas resizing
 */
export function AdminOverlay() {
  const {
    isAdmin,
    adminConfigured,
    editMode,
    setEditMode,
    showLoginModal,
    setShowLoginModal,
    showSeoDrawer,
    setShowSeoDrawer,
    seo,
    assets,
    saving,
    saveToast,
    login,
    logout,
    updateSeo,
    uploadAsset,
  } = useContent();

  // --- Login modal state ---
  const [code, setCode] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // --- SEO drawer state ---
  const [seoTitle, setSeoTitle] = useState(seo.title || 'Menno van Ginkel: Solarpunk Maker Studio & Indie Projects');
  const [seoDesc, setSeoDesc] = useState(
    seo.description ||
      'Menno van Ginkel: second-brain and agentic knowledge architect, indie builder. Creator of GardenLayer, Dungeon Tracker and EV Shortlist.',
  );
  const [ogTitle, setOgTitle] = useState(seo.ogTitle || '');
  const [ogDesc, setOgDesc] = useState(seo.ogDescription || '');
  const [canonical, setCanonical] = useState(seo.canonical || 'https://menno.vg/');
  const [twitterHandle, setTwitterHandle] = useState(seo.twitterHandle || '@zkMenno');
  const [llmsExtra, setLlmsExtra] = useState(seo.llmsExtra || '');

  // --- Image resizer state ---
  const [ogFit, setOgFit] = useState<'cover' | 'contain'>('cover');
  const [ogFile, setOgFile] = useState<File | null>(null);
  const [ogPreview, setOgPreview] = useState<string | null>(null);
  const [ogBlob, setOgBlob] = useState<Blob | null>(null);

  const [favPreview, setFavPreview] = useState<string | null>(null);
  const [fav32Blob, setFav32Blob] = useState<Blob | null>(null);
  const [fav180Blob, setFav180Blob] = useState<Blob | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  useEffect(() => {
    if (showSeoDrawer) {
      setSeoTitle(seo.title || 'Menno van Ginkel: Solarpunk Maker Studio & Indie Projects');
      setSeoDesc(
        seo.description ||
          'Menno van Ginkel: second-brain and agentic knowledge architect, indie builder. Creator of GardenLayer, Dungeon Tracker and EV Shortlist.',
      );
      setOgTitle(seo.ogTitle || '');
      setOgDesc(seo.ogDescription || '');
      setCanonical(seo.canonical || 'https://menno.vg/');
      setTwitterHandle(seo.twitterHandle || '@zkMenno');
      setLlmsExtra(seo.llmsExtra || '');
    }
  }, [showSeoDrawer, seo]);

  useEffect(() => {
    if (!ogFile) return;
    let revoked = false;
    let url = '';
    resizeImageToPng(ogFile, 1200, 630, ogFit)
      .then(({ blob, previewUrl }) => {
        if (revoked) {
          URL.revokeObjectURL(previewUrl);
          return;
        }
        url = previewUrl;
        setOgBlob(blob);
        setOgPreview(previewUrl);
      })
      .catch(() => setUploadStatus('Could not resize OG image.'));
    return () => {
      revoked = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [ogFile, ogFit]);

  useEffect(() => {
    return () => {
      if (favPreview) URL.revokeObjectURL(favPreview);
    };
  }, [favPreview]);

  const handleFaviconPick = async (file: File | null) => {
    if (!file) return;
    try {
      const [r32, r180] = await Promise.all([
        resizeImageToPng(file, 32, 32, 'cover'),
        resizeImageToPng(file, 180, 180, 'cover'),
      ]);
      URL.revokeObjectURL(r32.previewUrl);
      setFav32Blob(r32.blob);
      setFav180Blob(r180.blob);
      setFavPreview(r180.previewUrl);
      setUploadStatus(null);
    } catch {
      setUploadStatus('Could not resize favicon.');
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setSubmitting(true);
    const res = await login(code);
    setSubmitting(false);
    if (!res.ok) {
      setLoginError(res.error || 'Invalid code');
    } else {
      setCode('');
    }
  };

  const handleSaveSeo = async (e: FormEvent) => {
    e.preventDefault();
    await updateSeo({
      title: seoTitle.trim(),
      description: seoDesc.trim(),
      ogTitle: ogTitle.trim(),
      ogDescription: ogDesc.trim(),
      canonical: canonical.trim(),
      twitterHandle: twitterHandle.trim(),
      llmsExtra: llmsExtra.trim(),
    });
  };

  const handleUploadOg = async () => {
    if (!ogBlob) return;
    setUploadStatus('Uploading OG image (1200x630)...');
    const res = await uploadAsset('og-image', ogBlob);
    setUploadStatus(res.ok ? 'OG image saved (1200x630 PNG).' : res.error || 'Upload failed.');
  };

  const handleUploadFavicon = async () => {
    if (!fav32Blob || !fav180Blob) return;
    setUploadStatus('Uploading favicon (32x32 + 180x180)...');
    const r1 = await uploadAsset('favicon-32', fav32Blob);
    const r2 = await uploadAsset('apple-touch-icon', fav180Blob);
    setUploadStatus(r1.ok && r2.ok ? 'Favicon saved (32x32 & 180x180 PNG).' : r1.error || r2.error || 'Upload failed.');
  };

  return (
    <>
      {/* 1. Compact Admin Bar when logged in */}
      {isAdmin && (
        <div className="admin-bar" role="region" aria-label="Admin toolbar">
          <span className="admin-bar__badge">🔐 Admin</span>
          <button
            type="button"
            className={`admin-bar__btn ${editMode ? 'is-active' : ''}`}
            onClick={() => setEditMode(!editMode)}
          >
            {editMode ? '✏️ Editing ON' : '✏️ Edit Texts'}
          </button>
          <button
            type="button"
            className={`admin-bar__btn ${showSeoDrawer ? 'is-active' : ''}`}
            onClick={() => setShowSeoDrawer(!showSeoDrawer)}
          >
            🌐 SEO / Favicon / OG
          </button>
          <button type="button" className="admin-bar__btn" onClick={() => void logout()}>
            Log out
          </button>
          {(saving || saveToast) && (
            <span className="admin-bar__status">{saving ? 'Saving...' : saveToast}</span>
          )}
        </div>
      )}

      {/* 2. 6-digit TOTP Login Modal */}
      {showLoginModal && !isAdmin && (
        <div className="admin-modal-backdrop" onClick={() => setShowLoginModal(false)}>
          <div className="admin-modal" role="dialog" aria-modal="true" aria-label="Admin login" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal__header">
              <h2>🔐 Studio Admin</h2>
              <button
                type="button"
                className="admin-modal__close"
                onClick={() => {
                  setShowLoginModal(false);
                  if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
                    window.history.replaceState({}, '', '/');
                  }
                }}
                aria-label="Close login"
              >
                ✕
              </button>
            </div>
            {!adminConfigured ? (
              <p className="admin-modal__hint">
                Admin backend is not active yet. Once the <code>mennovg</code> server container is live with{' '}
                <code>ADMIN_TOTP_SECRET</code>, enter your 6-digit authenticator code here.
              </p>
            ) : (
              <form onSubmit={(e) => void handleLogin(e)} className="admin-login-form">
                <p className="admin-modal__hint">
                  Enter the 6-digit one-time code from 1Password, Apple Passwords, or Google Authenticator.
                </p>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="000000"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="admin-totp-input"
                  autoFocus
                />
                {loginError && <p className="admin-error">{loginError}</p>}
                <button type="submit" className="admin-primary-btn" disabled={submitting || code.length !== 6}>
                  {submitting ? 'Verifying...' : 'Unlock Edit Mode'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 3. SEO, Favicon & OG Image Resizer Drawer */}
      {isAdmin && showSeoDrawer && (
        <div className="admin-modal-backdrop" onClick={() => setShowSeoDrawer(false)}>
          <div
            className="admin-modal admin-modal--wide"
            role="dialog"
            aria-modal="true"
            aria-label="SEO, Favicon and Open Graph Settings"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal__header">
              <h2>🌐 SEO, Favicon &amp; Open Graph</h2>
              <button
                type="button"
                className="admin-modal__close"
                onClick={() => setShowSeoDrawer(false)}
                aria-label="Close SEO settings"
              >
                ✕
              </button>
            </div>

            <div className="admin-seo-grid">
              <form onSubmit={(e) => void handleSaveSeo(e)} className="admin-seo-form">
                <label className="admin-field">
                  <span>Page Title</span>
                  <input type="text" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
                </label>
                <label className="admin-field">
                  <span>Meta Description</span>
                  <textarea rows={2} value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} />
                </label>
                <label className="admin-field">
                  <span>OG Title (optional override)</span>
                  <input type="text" value={ogTitle} onChange={(e) => setOgTitle(e.target.value)} placeholder="Defaults to Page Title" />
                </label>
                <label className="admin-field">
                  <span>OG Description (optional override)</span>
                  <textarea rows={2} value={ogDesc} onChange={(e) => setOgDesc(e.target.value)} placeholder="Defaults to Meta Description" />
                </label>
                <div className="admin-field-row">
                  <label className="admin-field">
                    <span>Canonical URL</span>
                    <input type="url" value={canonical} onChange={(e) => setCanonical(e.target.value)} />
                  </label>
                  <label className="admin-field">
                    <span>Twitter / X Handle</span>
                    <input type="text" value={twitterHandle} onChange={(e) => setTwitterHandle(e.target.value)} />
                  </label>
                </div>
                <label className="admin-field">
                  <span>Extra AI-Agent Notes (appended to /llms.txt)</span>
                  <textarea
                    rows={3}
                    value={llmsExtra}
                    onChange={(e) => setLlmsExtra(e.target.value)}
                    placeholder="Optional extra context for AI agents & crawlers..."
                  />
                </label>
                <button type="submit" className="admin-primary-btn" disabled={saving}>
                  {saving ? 'Saving...' : 'Save SEO & Meta'}
                </button>
              </form>

              <div className="admin-media-col">
                <div className="admin-media-card">
                  <h3>🖼️ Open Graph Image (auto-resized to 1200x630)</h3>
                  <div className="admin-media-controls">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setOgFile(e.target.files?.[0] || null)}
                    />
                    <div className="admin-fit-toggle">
                      <button
                        type="button"
                        className={ogFit === 'cover' ? 'is-active' : ''}
                        onClick={() => setOgFit('cover')}
                      >
                        Fill (crop)
                      </button>
                      <button
                        type="button"
                        className={ogFit === 'contain' ? 'is-active' : ''}
                        onClick={() => setOgFit('contain')}
                      >
                        Fit (letterbox)
                      </button>
                    </div>
                  </div>
                  {(ogPreview || assets.hasOgImage) && (
                    <img
                      src={ogPreview || `/uploads/og-image.png?v=${assets.updatedAt || 1}`}
                      alt="OG preview"
                      className="admin-og-preview"
                    />
                  )}
                  {ogBlob && (
                    <button type="button" className="admin-primary-btn" onClick={() => void handleUploadOg()} disabled={saving}>
                      Upload 1200x630 OG Image
                    </button>
                  )}
                </div>

                <div className="admin-media-card">
                  <h3>⭐ Favicon (auto-resized to 32x32 &amp; 180x180)</h3>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleFaviconPick(e.target.files?.[0] || null)}
                  />
                  {(favPreview || assets.hasFavicon) && (
                    <div className="admin-fav-preview-row">
                      <img
                        src={favPreview || `/uploads/favicon-32.png?v=${assets.updatedAt || 1}`}
                        alt="Favicon preview"
                        width={32}
                        height={32}
                      />
                      <span>Live browser tab preview</span>
                    </div>
                  )}
                  {fav32Blob && (
                    <button type="button" className="admin-primary-btn" onClick={() => void handleUploadFavicon()} disabled={saving}>
                      Upload Favicon
                    </button>
                  )}
                </div>

                {uploadStatus && <p className="admin-modal__hint">{uploadStatus}</p>}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
