import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ContentProvider } from './data/contentStore';
import './fonts.css';
import './index.css';

// T-019: dev-only icon sheet at /?icons. import.meta.env.DEV is false in production builds, so
// this branch and the preview chunk are dropped from dist.
const SceneIconPreview =
  import.meta.env.DEV && new URLSearchParams(window.location.search).has('icons')
    ? lazy(() => import('./components/SceneIconPreview'))
    : null;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {SceneIconPreview ? (
      <Suspense fallback={null}>
        <SceneIconPreview />
      </Suspense>
    ) : (
      <ContentProvider>
        <App />
      </ContentProvider>
    )}
  </StrictMode>,
);
