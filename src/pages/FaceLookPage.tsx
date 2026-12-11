import CellRef from '../components/CellRef';
import FaceCarousel from '../components/FaceCarousel';
import PaletteGrid from '../components/PaletteGrid';
import RichText from '../components/RichText';
import { data, faceTpl, getFaceLook, getPalette, lookPaletteIds, resolveRef } from '../lib/data';
import { useFavorites, useOwned } from '../lib/storage';

export default function FaceLookPage({ id }: { id: string }) {
  const look = getFaceLook(id);
  const { isFav, toggle } = useFavorites();
  const { isOwned } = useOwned();

  if (!look)
    return (
      <p className="empty">
        Образ не знайдено. <a href="#/face">До списку</a>
      </p>
    );
  const hasAsym = look.steps.some((s) => s.asym);

  return (
    <article className="look">
      <header className="look-head">
        <a href="#/face" className="back" aria-label="Назад до списку">
          ‹
        </a>
        <h1>{look.name}</h1>
        <button className={`star${isFav(look.id) ? ' on' : ''}`} onClick={() => toggle(look.id)} aria-label="Обране">
          {isFav(look.id) ? '★' : '☆'}
        </button>
      </header>
      <div className="meta-line">
        <span className="tag">{look.intensity}</span>
      </div>

      <p className="idea">{look.idea}</p>

      <div className="eye-wrap face-wrap">
        <FaceCarousel look={look} />
      </div>
      {hasAsym && <p className="muted small asym-note">{data.meta.face_asymmetry}</p>}

      <ol className="legend">
        {look.steps.map((s) => (
          <li key={s.letter}>
            <span className="letter" style={{ borderColor: resolveRef(s.cell)?.cell.hex }}>
              {s.letter}
            </span>
            <div>
              <div className="zone">
                {faceTpl.zones[s.zone]?.label ?? s.zone}
                {s.asym && <span className="tag soft asym-tag">асиметрично</span>}
              </div>
              <CellRef refStr={s.cell} />
              <div className="how rich">
                <RichText text={s.how} />
              </div>
              {faceTpl.zones[s.zone]?.blend && <div className="blend-dir">↗ тушувати: {faceTpl.zones[s.zone].blend!.text}</div>}
            </div>
          </li>
        ))}
      </ol>

      <section className="used-palettes">
        {lookPaletteIds(look).map((pid) => {
          const p = getPalette(pid);
          if (!p) return null;
          const hl = new Map<number, string[]>();
          for (const s of look.steps) {
            const r = resolveRef(s.cell);
            if (r?.palette.id === pid) hl.set(r.index, [...(hl.get(r.index) ?? []), s.letter]);
          }
          return (
            <div key={pid} className="panel">
              <h3>
                {p.name}
                {!isOwned(pid) && <span className="tag warn">немає</span>}
              </h3>
              <PaletteGrid palette={p} highlight={hl} />
            </div>
          );
        })}
      </section>

      {look.alt && (
        <section className="panel alt">
          <h3>Варіанти</h3>
          <p className="rich">
            <RichText text={look.alt} />
          </p>
        </section>
      )}
    </article>
  );
}
