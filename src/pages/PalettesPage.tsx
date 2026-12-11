import PaletteGrid from '../components/PaletteGrid';
import { data } from '../lib/data';
import { useOwned } from '../lib/storage';

export default function PalettesPage() {
  const { isOwned, setOwned } = useOwned();
  return (
    <>
      <p className="page-sub">Вимкни «є в мене», якщо палетка зараз у подруги чи в іншій сумці, — фільтр «Тільки з тим, що в мене є» це врахує.</p>
      <header className="page-head">
        <h1>Мої палетки</h1>
      </header>
      {data.palettes.map((p) => (
        <section key={p.id} className={`panel${isOwned(p.id) ? '' : ' not-owned'}`}>
          <div className="panel-head">
            <h3>{p.name}</h3>
            <label className="switch">
              <input type="checkbox" checked={isOwned(p.id)} onChange={(e) => setOwned(p.id, e.target.checked)} />
              <span>{isOwned(p.id) ? 'є в мене' : 'немає'}</span>
            </label>
          </div>
          {p.notes && <p className="notes">{p.notes}</p>}
          <PaletteGrid palette={p} showLabels />
        </section>
      ))}
    </>
  );
}
