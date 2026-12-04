import { createRoot } from 'react-dom/client';
import { ContentProvider } from '../../../../src/data/contentStore';
import { DetailDrawer } from '../../../../src/components/DetailDrawer';
import '../../../../src/fonts.css';
import '../../../../src/index.css';
const id = (new URLSearchParams(location.search).get('s') || 'dnd') as 'dnd';
createRoot(document.getElementById('root')!).render(
  <ContentProvider>
    <main className="app-shell theme-day">
      <DetailDrawer stationId={id} evening={false} onClose={() => {}} />
    </main>
  </ContentProvider>,
);
