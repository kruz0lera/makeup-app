import Chip from '../components/Chip';
import EyeDiagram from '../components/EyeDiagram';
import { data, getPalette, lookColors, lookPaletteIds, paletteGradient } from '../lib/data';
import { useFavorites, useOwned, useStored } from '../lib/storage';

interface Filters {
  vibes: string[];
  intensity: string[];
  palettes: string[];
  mascara: string[];
  minutes: number[];
  pencilOnly: boolean;
  ownedOnly: boolean;
  favOnly: boolean;
}
const EMPTY: Filters = { vibes: [], intensity: [], palettes: [], mascara: [], minutes: [], pencilOnly: false, ownedOnly: false, favOnly: false };

/** «Темно-коричнева» → «туш коричнева» для компактного чіпа. */
const mascaraLabel = (name: string) => 'туш ' + name.toLowerCase().replace(/^темно-/, '');

const TIMES = [
  { v: 5, label: '≈5 хв' },
  { v: 10, label: '≈10 хв' },
  { v: 15, label: '15+ хв' },
] as const;
export const timeLabel = (m: number) => TIMES.find((x) => x.v === m)?.label ?? '';

const toggleIn = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

export default function LooksPage() {
  const [stored, setF] = useStored<Filters>('filters', EMPTY);
  // Старі збережені фільтри могли не мати нових полів або містити значення, яких уже немає в даних —
  // такі «невидимі» фільтри ховали б усі образи, тому відкидаємо їх.
  const known = {
    vibes: new Set(data.meta.vibes),
    intensity: new Set(data.meta.intensity),
    palettes: new Set(data.palettes.map((p) => p.id)),
    mascara: new Set(data.meta.mascaras.map((m) => m.id)),
  };
  const raw = { ...EMPTY, ...stored };
  const f: Filters = {
    ...raw,
    vibes: raw.vibes.filter((v) => known.vibes.has(v)),
    intensity: raw.intensity.filter((v) => known.intensity.has(v)),
    palettes: raw.palettes.filter((v) => known.palettes.has(v)),
    mascara: raw.mascara.filter((v) => known.mascara.has(v)),
    minutes: (raw.minutes ?? []).filter((v) => TIMES.some((x) => x.v === v)),
  };
  const { isFav, toggle } = useFavorites();
  const { isOwned } = useOwned();
  const upd = (patch: Partial<Filters>) => setF({ ...f, ...patch });

  // У межах групи — «будь-який з вибраних», між групами — «і».
  // Палетки — «що є під рукою»: образ показуємо, лише якщо ВСІ його палетки вибрані.
  const missingOf = (pids: string[]) => pids.filter((p) => !f.palettes.includes(p));
  const passesOthers = (l: (typeof data.looks)[number]) => {
    const pids = lookPaletteIds(l);
    if (f.vibes.length && !l.vibes.some((v) => f.vibes.includes(v))) return false;
    if (f.intensity.length && !f.intensity.includes(l.intensity)) return false;
    if (f.minutes.length && !f.minutes.includes(l.minutes)) return false;
    if (f.mascara.length && !f.mascara.includes(l.mascara.top)) return false;
    if (f.pencilOnly && !l.pencils?.length) return false;
    if (f.ownedOnly && !pids.every(isOwned)) return false;
    if (f.favOnly && !isFav(l.id)) return false;
    return true;
  };
  const looks = data.looks.filter((l) => passesOthers(l) && (!f.palettes.length || !missingOf(lookPaletteIds(l)).length));
  // Образи, яким бракує рівно однієї палетки, — підказка, що додати.
  const nearMiss = f.palettes.length
    ? data.looks
        .filter((l) => passesOthers(l))
        // лише образи, де вибрана палетка справді використовується, — інакше підказка не про неї
        .filter((l) => lookPaletteIds(l).some((p) => f.palettes.includes(p)))
        .map((l) => ({ l, miss: missingOf(lookPaletteIds(l)) }))
        .filter((x) => x.miss.length === 1)
        // спершу ті, де бракує палетки, яка у вас є
        .sort((x, y) => Number(isOwned(y.miss[0])) - Number(isOwned(x.miss[0])))
    : [];
  const usedPalettes = new Set(data.looks.flatMap((l) => lookPaletteIds(l)));
  const active = f.vibes.length + f.intensity.length + f.palettes.length + f.mascara.length + f.minutes.length + (f.pencilOnly ? 1 : 0) + (f.ownedOnly ? 1 : 0) + (f.favOnly ? 1 : 0);

  return (
    <>
      <p className="page-sub">
        Обери палетки, що під рукою, — покажу образи лише з ними. Решта фільтрів звужує вибір. Не можеш визначитися — тисни 🎲.
      </p>
      <header className="page-head">
        <h1>Очі</h1>
        <span className="muted">
          {looks.length > 0 && (
            <button
              type="button"
              className="dice"
              aria-label="Здивуй мене: випадковий образ"
              title="Здивуй мене"
              onClick={() => {
                const l = looks[Math.floor(Math.random() * looks.length)];
                window.location.hash = `#/look/${l.id}`;
              }}
            >
              🎲
            </button>
          )}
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
          <span className="row-label">туш</span>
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
          <span className="row-label">час</span>
          {TIMES.map((t) => (
            <Chip
              key={t.v}
              on={f.minutes.includes(t.v)}
              onClick={() => upd({ minutes: f.minutes.includes(t.v) ? f.minutes.filter((x) => x !== t.v) : [...f.minutes, t.v] })}
            >
              ⏱ {t.label}
            </Chip>
          ))}
        </div>
        <div className="chip-row">
          <span className="row-label">коли</span>
          {data.meta.intensity.map((v) => (
            <Chip key={v} on={f.intensity.includes(v)} onClick={() => upd({ intensity: toggleIn(f.intensity, v) })}>
              {v}
            </Chip>
          ))}
        </div>
        <div className="chip-row">
          <span className="row-label">гама</span>
          {data.meta.vibes.map((v) => (
            <Chip key={v} on={f.vibes.includes(v)} onClick={() => upd({ vibes: toggleIn(f.vibes, v) })}>
              {v}
            </Chip>
          ))}
        </div>
        <div className="chip-row">
          <span className="row-label">палетки</span>
          {data.palettes
            .filter((p) => usedPalettes.has(p.id))
            .map((p) => {
              const on = f.palettes.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`pchip${on ? ' on' : ''}${isOwned(p.id) ? '' : ' none'}`}
                  style={{ background: paletteGradient(p.id) }}
                  aria-pressed={on}
                  aria-label={p.name + (isOwned(p.id) ? '' : ' (немає)')}
                  title={p.name}
                  onClick={() => upd({ palettes: toggleIn(f.palettes, p.id) })}
                >
                  {on && <span className="pchip-check">✓</span>}
                </button>
              );
            })}
        </div>
      </section>

      {(() => {
        // Інші ввімкнені фільтри одним рядком — щоб не губилися в рядах, що гортаються.
        const other: { label: string; clear: () => void }[] = [
          ...f.vibes.map((v) => ({ label: v, clear: () => upd({ vibes: f.vibes.filter((x) => x !== v) }) })),
          ...f.intensity.map((v) => ({ label: v, clear: () => upd({ intensity: f.intensity.filter((x) => x !== v) }) })),
          ...f.minutes.map((v) => ({ label: timeLabel(v), clear: () => upd({ minutes: f.minutes.filter((x) => x !== v) }) })),
          ...f.mascara.map((v) => ({
            label: mascaraLabel(data.meta.mascaras.find((m) => m.id === v)?.name ?? v),
            clear: () => upd({ mascara: f.mascara.filter((x) => x !== v) }),
          })),
          ...(f.pencilOnly ? [{ label: '✎ з олівцем', clear: () => upd({ pencilOnly: false }) }] : []),
          ...(f.ownedOnly ? [{ label: 'тільки те, що є', clear: () => upd({ ownedOnly: false }) }] : []),
          ...(f.favOnly ? [{ label: '★ обране', clear: () => upd({ favOnly: false }) }] : []),
        ];
        if (!other.length) return null;
        return (
          <div className="active-filters">
            <span className="muted small">Також увімкнено:</span>
            {other.map((o) => (
              <button key={o.label} type="button" className="chip on small" onClick={o.clear} aria-label={`Прибрати фільтр ${o.label}`}>
                {o.label} ✕
              </button>
            ))}
          </div>
        );
      })()}
      {f.palettes.length > 0 && (
        <p className="muted small hint">
          <b>{f.palettes.map((id) => getPalette(id)?.name ?? id).join(' + ')}</b> — ось що з цього можна зробити.
        </p>
      )}
      {looks.length === 0 && (
        <p className="empty">
          {f.palettes.length ? 'Лише з цими палетками образів поки немає — додай ще одну або попроси мене придумати.' : 'Нічого не знайшлося — прибери якийсь фільтр, вони сьогодні суворі.'}
        </p>
      )}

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
                    <span className="tag soft">⏱ {timeLabel(l.minutes)}</span>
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

      {nearMiss.length > 0 && (
        <section className="near">
          <h3>Ще одна палетка — і можна</h3>
          <ul className="near-list">
            {nearMiss.map(({ l, miss }) => (
              <li key={l.id}>
                <a href={`#/look/${l.id}`}>{l.name}</a>
                <button className="chip add" onClick={() => upd({ palettes: [...f.palettes, miss[0]] })}>
                  + {getPalette(miss[0])?.name ?? miss[0]}
                  {!isOwned(miss[0]) && ' · нема'}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
