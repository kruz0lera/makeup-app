import Chip from '../components/Chip';
import EyeDiagram from '../components/EyeDiagram';
import { data, lookColors, lookPaletteIds } from '../lib/data';
import { useFavorites, useOwned, useStored } from '../lib/storage';

interface Filters {
  vibes: string[];
  intensity: string[];
  palettes: string[];
  mascara: string[];
  pencilOnly: boolean;
  ownedOnly: boolean;
  favOnly: boolean;
}
const EMPTY: Filters = { vibes: [], intensity: [], palettes: [], mascara: [], pencilOnly: false, ownedOnly: false, favOnly: false };

/** «Темно-коричнева» → «туш коричнева» для компактного чіпа. */
const mascaraLabel = (name: string) => 'туш ' + name.toLowerCase().replace(/^темно-/, '');

const toggleIn = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

export default function LooksPage() {
  const [stored, setF] = useStored<Filters>('filters', EMPTY);
  const f = { ...EMPTY, ...stored }; // старі збережені фільтри могли не мати нових полів
  const { isFav, toggle } = useFavorites();
  const { isOwned } = useOwned();
  const upd = (patch: Partial<Filters>) => setF({ ...f, ...patch });

  // У межах групи — «будь-який з вибраних», між групами — «і».
  const looks = data.looks.filter((l) => {
    const pids = lookPaletteIds(l);
    if (f.vibes.length && !l.vibes.some((v) => f.vibes.includes(v))) return false;
    if (f.intensity.length && !f.intensity.includes(l.intensity)) return false;
    if (f.palettes.length && !pids.some((p) => f.palettes.includes(p))) return false;
    if (f.mascara.length && !f.mascara.includes(l.mascara.top)) return false;
    if (f.pencilOnly && !l.pencils?.length) return false;
    if (f.ownedOnly && !pids.every(isOwned)) return false;
    if (f.favOnly && !isFav(l.id)) return false;
    return true;
  });
  const active = f.vibes.length + f.intensity.length + f.palettes.length + f.mascara.length + (f.pencilOnly ? 1 : 0) + (f.ownedOnly ? 1 : 0) + (f.favOnly ? 1 : 0);

  return (
    <>
      <header className="page-head">
        <h1>Образи</h1>
        <span className="muted">
          {looks.length} з {data.looks.length}
          {active > 0 && (
            <button className="link" onClick={() => setF(EMPTY)}>
              скинути
            </button>
          )}
        </span>
      </header>

      <section className="filters">
        <div className="chip-row">
          <Chip on={f.favOnly} onClick={() => upd({ favOnly: !f.favOnly })}>
            ★ Обране
          </Chip>
          <Chip on={f.ownedOnly} onClick={() => upd({ ownedOnly: !f.ownedOnly })}>
            Тільки з тим, що в мене є
          </Chip>
        </div>
        <div className="chip-row">
          {data.meta.mascaras.map((m) => (
            <Chip key={m.id} on={f.mascara.includes(m.id)} onClick={() => upd({ mascara: toggleIn(f.mascara, m.id) })}>
              <span className="dot sm" style={{ background: m.hex }} /> {mascaraLabel(m.name)}
            </Chip>
          ))}
          <Chip on={f.pencilOnly} onClick={() => upd({ pencilOnly: !f.pencilOnly })}>
            ✎ З олівцем
          </Chip>
        </div>
        <div className="chip-row">
          {data.meta.intensity.map((v) => (
            <Chip key={v} on={f.intensity.includes(v)} onClick={() => upd({ intensity: toggleIn(f.intensity, v) })}>
              {v}
            </Chip>
          ))}
        </div>
        <div className="chip-row">
          {data.meta.vibes.map((v) => (
            <Chip key={v} on={f.vibes.includes(v)} onClick={() => upd({ vibes: toggleIn(f.vibes, v) })}>
              {v}
            </Chip>
          ))}
        </div>
        <div className="chip-row">
          {data.palettes
            .filter((p) => p.type.includes('eyes'))
            .map((p) => (
              <Chip key={p.id} on={f.palettes.includes(p.id)} onClick={() => upd({ palettes: toggleIn(f.palettes, p.id) })}>
                {p.name}
                {!isOwned(p.id) && <span className="muted"> · нема</span>}
              </Chip>
            ))}
        </div>
      </section>

      {looks.length === 0 && <p className="empty">Нічого не знайдено — спробуйте прибрати якийсь фільтр.</p>}

      <ul className="cards">
        {looks.map((l) => {
          const missing = lookPaletteIds(l).filter((p) => !isOwned(p));
          return (
            <li key={l.id} className="card">
              <a href={`#/look/${l.id}`} className="card-link">
                <EyeDiagram look={l} mini />
                <div className="card-body">
                  <h2>{l.name}</h2>
                  <div className="meta-line">
                    <span className={`tag int-${data.meta.intensity.indexOf(l.intensity)}`}>{l.intensity}</span>
                    {l.pencils?.length ? <span className="tag soft">✎ олівець</span> : null}
                    {missing.length > 0 && <span className="tag warn">немає палетки</span>}
                  </div>
                  <div className="dots">
                    {lookColors(l).map((hex, i) => (
                      <span key={i} className="dot" style={{ background: hex }} />
                    ))}
                  </div>
                </div>
              </a>
              <button
                className={`star${isFav(l.id) ? ' on' : ''}`}
                onClick={() => toggle(l.id)}
                aria-label={isFav(l.id) ? 'Прибрати з обраного' : 'Додати в обране'}
              >
                {isFav(l.id) ? '★' : '☆'}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
