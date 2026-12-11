import CellRef from '../components/CellRef';
import EyeDiagram from '../components/EyeDiagram';
import PaletteGrid from '../components/PaletteGrid';
import RichText from '../components/RichText';
import { getLook, getMascara, getPencil, getPalette, lookPaletteIds, lookSwatch, resolveRef, sameSchemeLooks, tpl } from '../lib/data';
import { useFavorites, useOwned } from '../lib/storage';
import { timeLabel } from './LooksPage';

export default function LookPage({ id }: { id: string }) {
  const look = getLook(id);
  const { isFav, toggle } = useFavorites();
  const { isOwned } = useOwned();

  if (!look)
    return (
      <p className="empty">
        Образ не знайдено. <a href="#/">До списку</a>
      </p>
    );

  return (
    <article className="look">
      <header className="look-head">
        <a href="#/" className="back" aria-label="Назад до списку">
          ‹
        </a>
        <h1>{look.name}</h1>
        <button className={`star${isFav(look.id) ? ' on' : ''}`} onClick={() => toggle(look.id)} aria-label="Обране">
          {isFav(look.id) ? '★' : '☆'}
        </button>
      </header>
      <div className="meta-line">
        <span className="tag">{look.intensity}</span>
        <span className="tag soft">⏱ {timeLabel(look.minutes)}</span>
        {look.vibes.map((v) => (
          <span key={v} className="tag soft">
            {v}
          </span>
        ))}
      </div>

      <p className="idea">{look.idea}</p>

      <div className="eye-wrap">
        <EyeDiagram look={look} />
      </div>

      {(() => {
        const twins = sameSchemeLooks(look);
        if (!twins.length) return null;
        return (
          <section className="variants" aria-label="Ця схема в інших кольорах">
            <h2 className="variants-title">Ця схема в інших кольорах</h2>
            <div className="variants-row">
              {[look, ...twins].map((v) => (
                <a
                  key={v.id}
                  href={`#/look/${v.id}`}
                  className={`variant${v.id === look.id ? ' on' : ''}`}
                  aria-current={v.id === look.id ? 'page' : undefined}
                >
                  <span className="variant-swatch" style={{ background: lookSwatch(v) }} />
                  <span className="variant-name">{v.name}</span>
                </a>
              ))}
            </div>
          </section>
        );
      })()}

      <ol className="legend">
        {look.steps.map((s) => (
          <li key={s.letter}>
            <span className="letter" style={{ borderColor: resolveRef(s.cell)?.cell.hex }}>
              {s.letter}
            </span>
            <div>
              <div className="zone">{tpl.zones[s.zone]?.label ?? s.zone}</div>
              <CellRef refStr={s.cell} />
              <div className="how rich">
                <RichText text={s.how} />
              </div>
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

      {look.pencils && look.pencils.length > 0 && (
        <section className="panel">
          <h3>Олівці</h3>
          <ul className="items">
            {look.pencils.map((lp) => {
              const p = getPencil(lp.id);
              return (
                <li key={lp.id + lp.zone}>
                  <span className="dot lg pearl" style={{ background: p?.hex }} />
                  <div>
                    <b>{p?.name ?? lp.id}</b>
                    <div className="muted">{tpl.zones[lp.zone]?.label ?? lp.zone}</div>
                    <div className="how rich">
                      <RichText text={lp.how} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="panel">
        <h3>Туш</h3>
        <ul className="items">
          {(['top', 'bottom'] as const).map((k) => {
            const m = getMascara(look.mascara[k]);
            return (
              <li key={k}>
                <span className="dot lg" style={{ background: m?.hex }} />
                <div>
                  <span className="muted">{k === 'top' ? 'Верхні вії' : 'Нижні вії'}</span>
                  <div>
                    <b>{m?.name ?? look.mascara[k]}</b>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="how">{look.mascara.why}</p>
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
