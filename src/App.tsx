import { useEffect, useState } from 'react';
import LooksPage from './pages/LooksPage';
import LookPage from './pages/LookPage';
import PalettesPage from './pages/PalettesPage';
import BasePage from './pages/BasePage';
import PencilsPage from './pages/PencilsPage';

const route = () => window.location.hash.replace(/^#/, '') || '/';

export default function App() {
  const [path, setPath] = useState(route);
  useEffect(() => {
    const on = () => {
      setPath(route());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const lookMatch = /^\/look\/(.+)$/.exec(path);
  const tab = path.startsWith('/palettes') ? 'palettes' : path.startsWith('/pencils') ? 'pencils' : path.startsWith('/base') ? 'base' : 'looks';

  return (
    <div className="app">
      <main className="content">
        {lookMatch ? (
          <LookPage id={decodeURIComponent(lookMatch[1])} />
        ) : tab === 'palettes' ? (
          <PalettesPage />
        ) : tab === 'pencils' ? (
          <PencilsPage />
        ) : tab === 'base' ? (
          <BasePage />
        ) : (
          <LooksPage />
        )}
      </main>
      <nav className="tabbar">
        <a href="#/" className={tab === 'looks' ? 'active' : ''}>
          <span aria-hidden>👁</span>Образи
        </a>
        <a href="#/palettes" className={tab === 'palettes' ? 'active' : ''}>
          <span aria-hidden>🎨</span>Палетки
        </a>
        <a href="#/pencils" className={tab === 'pencils' ? 'active' : ''}>
          <span aria-hidden>✎</span>Олівці
        </a>
        <a href="#/base" className={tab === 'base' ? 'active' : ''}>
          <span aria-hidden>✦</span>База
        </a>
      </nav>
    </div>
  );
}
