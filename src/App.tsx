import { useEffect, useState } from 'react';
import TabIcon from './components/TabIcon';
import { data } from './lib/data';

const cheers = data.meta.cheers ?? [];
const pick = (not?: string) => {
  const pool = cheers.filter((c) => c !== not);
  return pool[Math.floor(Math.random() * pool.length)] ?? '';
};
import LooksPage from './pages/LooksPage';
import LookPage from './pages/LookPage';
import PalettesPage from './pages/PalettesPage';
import BasePage from './pages/BasePage';
import PencilsPage from './pages/PencilsPage';
import FacePage from './pages/FacePage';
import FaceLookPage from './pages/FaceLookPage';

const route = () => window.location.hash.replace(/^#/, '') || '/';

export default function App() {
  const [path, setPath] = useState(route);
  const [cheer, setCheer] = useState(() => pick());
  useEffect(() => {
    const on = () => {
      setPath(route());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const lookMatch = /^\/look\/(.+)$/.exec(path);
  const faceMatch = /^\/face\/(.+)$/.exec(path);
  const tab = path.startsWith('/face') ? 'face' : path.startsWith('/palettes') ? 'palettes' : path.startsWith('/pencils') ? 'pencils' : path.startsWith('/base') ? 'base' : 'looks';

  return (
    <div className="app">
      <main className="content">
        {!lookMatch && !faceMatch && (
          <header className="brand">
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={40} height={40} />
            <div>
              <div className="brand-name">Eyedea</div>
              <button type="button" className="brand-tag" onClick={() => setCheer(pick(cheer))} title="Ще одну">
                {cheer || 'шпаргалка макіяжу під твої очі й обличчя'}
              </button>
            </div>
          </header>
        )}
        {lookMatch ? (
          <LookPage id={decodeURIComponent(lookMatch[1])} />
        ) : faceMatch ? (
          <FaceLookPage id={decodeURIComponent(faceMatch[1])} />
        ) : tab === 'face' ? (
          <FacePage />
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
          <TabIcon name="eyes" />Очі
        </a>
        <a href="#/face" className={tab === 'face' ? 'active' : ''}>
          <TabIcon name="face" />Обличчя
        </a>
        <a href="#/palettes" className={tab === 'palettes' ? 'active' : ''}>
          <TabIcon name="palettes" />Палетки
        </a>
        <a href="#/pencils" className={tab === 'pencils' ? 'active' : ''}>
          <TabIcon name="pencils" />Олівці
        </a>
        <a href="#/base" className={tab === 'base' ? 'active' : ''}>
          <TabIcon name="base" />База
        </a>
      </nav>
    </div>
  );
}
