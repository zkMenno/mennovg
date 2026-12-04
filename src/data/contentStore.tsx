import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { STATIONS, StationData, StationId, TimelineEntry } from './stations';

export interface HudOverrides {
  title?: string;
  subtitle?: string;
}

export interface SeoOverrides {
  title?: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  canonical?: string;
  twitterHandle?: string;
  llmsExtra?: string;
}

export interface StationOverrides {
  tag?: string;
  title?: string;
  subtitle?: string;
  status?: string;
  description?: string;
  hoverVerb?: string;
  pinDescription?: string;
  timelineIntro?: string;
  highlights?: string[];
  timeline?: TimelineEntry[];
  stack?: string[];
}

export interface ContentOverrides {
  hud?: HudOverrides;
  stations?: Partial<Record<StationId, StationOverrides>>;
  seo?: SeoOverrides;
  updatedAt?: number;
  assets?: {
    hasOgImage?: boolean;
    hasFavicon?: boolean;
  };
}

interface ContentContextValue {
  stations: Record<StationId, StationData>;
  hudTitle: string;
  hudSubtitle: string;
  seo: SeoOverrides;
  assets: { hasOgImage: boolean; hasFavicon: boolean; updatedAt?: number };
  isAdmin: boolean;
  adminConfigured: boolean;
  editMode: boolean;
  setEditMode: (v: boolean) => void;
  showLoginModal: boolean;
  setShowLoginModal: (v: boolean) => void;
  showSeoDrawer: boolean;
  setShowSeoDrawer: (v: boolean) => void;
  saving: boolean;
  saveToast: string | null;
  login: (code: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateHud: (patch: Partial<HudOverrides>) => Promise<void>;
  updateStation: (id: StationId, patch: Partial<StationOverrides>) => Promise<void>;
  updateSeo: (patch: Partial<SeoOverrides>) => Promise<void>;
  uploadAsset: (slot: 'og-image' | 'favicon-32' | 'apple-touch-icon', blob: Blob) => Promise<{ ok: boolean; url?: string; error?: string }>;
}

const ContentContext = createContext<ContentContextValue | null>(null);

const DEFAULT_HUD_TITLE = 'Menno van Ginkel';
const DEFAULT_HUD_SUBTITLE = 'Solarpunk Maker Studio';

export function ContentProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<ContentOverrides>({});
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminConfigured, setAdminConfigured] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(() =>
    typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === '/admin',
  );
  const [showSeoDrawer, setShowSeoDrawer] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const flashToast = useCallback((msg: string) => {
    setSaveToast(msg);
    window.setTimeout(() => {
      setSaveToast((cur) => (cur === msg ? null : cur));
    }, 2600);
  }, []);

  useEffect(() => {
    let cancelled = false;
    // Only the /admin route fetches live overrides and auth status: on a normal visit the admin
    // server may not be running (static hosting answers /api/* with 503), and either request
    // would log a console error.
    const onAdminRoute = window.location.pathname.replace(/\/+$/, '') === '/admin';
    if (!onAdminRoute) return;

    fetch('/api/content', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data === 'object') {
          setOverrides(data as ContentOverrides);
        }
      })
      .catch(() => {
        // Static hosting fallback: defaults from stations.ts apply.
      });

    fetch('/api/admin/me', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const authed = Boolean(data.authenticated);
        setIsAdmin(authed);
        setAdminConfigured(Boolean(data.configured));
        if (authed) {
          setShowLoginModal(false);
          if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
            setEditMode(true);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setAdminConfigured(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const overridesRef = useRef(overrides);
  overridesRef.current = overrides;

  const persistOverrides = useCallback(
    async (buildNext: (cur: ContentOverrides) => ContentOverrides): Promise<boolean> => {
      const prev = overridesRef.current;
      const next = buildNext(prev);
      overridesRef.current = next;
      setOverrides(next);
      setSaving(true);
      try {
        const res = await fetch('/api/admin/content', {
          method: 'PUT',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            hud: next.hud || {},
            stations: next.stations || {},
            seo: next.seo || {},
          }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          overridesRef.current = prev;
          setOverrides(prev);
          flashToast(err.error || 'Could not save changes');
          return false;
        }
        const data = await res.json();
        setOverrides((cur) => {
          const updated = { ...cur, updatedAt: data.updatedAt };
          overridesRef.current = updated;
          return updated;
        });
        flashToast('Saved live');
        return true;
      } catch {
        overridesRef.current = prev;
        setOverrides(prev);
        flashToast('Network error while saving');
        return false;
      } finally {
        setSaving(false);
      }
    },
    [flashToast],
  );

  const login = useCallback(async (code: string) => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data.error || 'Invalid code' };
      }
      setIsAdmin(true);
      setShowLoginModal(false);
      setEditMode(true);
      if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
        window.history.replaceState({}, '', '/');
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Admin backend unreachable (static mode).' };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' });
    } catch {
      // ignore
    }
    setIsAdmin(false);
    setEditMode(false);
    setShowSeoDrawer(false);
  }, []);

  const updateHud = useCallback(
    async (patch: Partial<HudOverrides>) => {
      await persistOverrides((cur) => ({
        ...cur,
        hud: { ...(cur.hud || {}), ...patch },
      }));
    },
    [persistOverrides],
  );

  const updateStation = useCallback(
    async (id: StationId, patch: Partial<StationOverrides>) => {
      await persistOverrides((cur) => ({
        ...cur,
        stations: {
          ...(cur.stations || {}),
          [id]: { ...(cur.stations?.[id] || {}), ...patch },
        },
      }));
    },
    [persistOverrides],
  );

  const updateSeo = useCallback(
    async (patch: Partial<SeoOverrides>) => {
      const ok = await persistOverrides((cur) => ({
        ...cur,
        seo: { ...(cur.seo || {}), ...patch },
      }));
      if (ok && patch.title) {
        document.title = patch.title;
      }
    },
    [persistOverrides],
  );

  const uploadAsset = useCallback(
    async (slot: 'og-image' | 'favicon-32' | 'apple-touch-icon', blob: Blob) => {
      setSaving(true);
      try {
        const res = await fetch(`/api/admin/upload?slot=${encodeURIComponent(slot)}`, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'image/png' },
          body: blob,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { ok: false, error: data.error || 'Upload failed' };
        }
        setOverrides((cur) => ({
          ...cur,
          updatedAt: Date.now(),
          assets: {
            hasOgImage: slot === 'og-image' ? true : Boolean(cur.assets?.hasOgImage),
            hasFavicon: slot === 'favicon-32' ? true : Boolean(cur.assets?.hasFavicon),
          },
        }));
        if (slot === 'favicon-32' && data.url) {
          let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
          if (!link) {
            link = document.createElement('link');
            link.rel = 'icon';
            link.type = 'image/png';
            document.head.appendChild(link);
          }
          link.href = data.url;
        }
        flashToast('Image saved live');
        return { ok: true, url: data.url as string };
      } catch {
        return { ok: false, error: 'Network error uploading image' };
      } finally {
        setSaving(false);
      }
    },
    [flashToast],
  );

  const stations = useMemo(() => {
    const merged = { ...STATIONS };
    for (const id of Object.keys(STATIONS) as StationId[]) {
      const ov = overrides.stations?.[id];
      if (ov) {
        merged[id] = {
          ...STATIONS[id],
          ...ov,
        };
      }
    }
    return merged;
  }, [overrides.stations]);

  const value = useMemo<ContentContextValue>(
    () => ({
      stations,
      hudTitle: overrides.hud?.title || DEFAULT_HUD_TITLE,
      hudSubtitle: overrides.hud?.subtitle || DEFAULT_HUD_SUBTITLE,
      seo: overrides.seo || {},
      assets: {
        hasOgImage: Boolean(overrides.assets?.hasOgImage),
        hasFavicon: Boolean(overrides.assets?.hasFavicon),
        updatedAt: overrides.updatedAt,
      },
      isAdmin,
      adminConfigured,
      editMode,
      setEditMode,
      showLoginModal,
      setShowLoginModal,
      showSeoDrawer,
      setShowSeoDrawer,
      saving,
      saveToast,
      login,
      logout,
      updateHud,
      updateStation,
      updateSeo,
      uploadAsset,
    }),
    [
      stations,
      overrides.hud?.title,
      overrides.hud?.subtitle,
      overrides.seo,
      overrides.assets?.hasOgImage,
      overrides.assets?.hasFavicon,
      overrides.updatedAt,
      isAdmin,
      adminConfigured,
      editMode,
      showLoginModal,
      showSeoDrawer,
      saving,
      saveToast,
      login,
      logout,
      updateHud,
      updateStation,
      updateSeo,
      uploadAsset,
    ],
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent must be used inside ContentProvider');
  return ctx;
}
