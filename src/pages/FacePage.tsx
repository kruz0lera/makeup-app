import FaceDiagram from '../components/FaceDiagram';
import RichText from '../components/RichText';
import { data, lookColors } from '../lib/data';
import { useFavorites } from '../lib/storage';

/** 1 крок, 2–4 кроки, 5+ кроків (з урахуванням 11–14). */
const stepsWord = (n: number) => {
  const d = n % 10, h = n % 100;
  if (d === 1 && h !== 11) return 'крок';
  if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return 'кроки';
  return 'кроків';
};

export default function FacePage() {
  const { isFav, toggle } = useFavorites();
  return (
    <>
      <p className="page-sub">Скульптор, рум'яна й світло під ваш овал. Відкрийте образ — схему можна гортати: анфас, збоку, крупно.</p>
      <header className="page-head">
        <h1>Обличчя</h1>
      </header>

      <ul className="cards">
        {data.face_looks.map((l) => (
          <li key={l.id} className="card">
            <a href={`#/face/${l.id}`} className="card-link">
              <FaceDiagram look={l} mini />
              <div className="card-body">
                <h2>{l.name}</h2>
                <div className="meta-line">
                  <span className={`tag int-${data.meta.intensity.indexOf(l.intensity)}`}>{l.intensity}</span>
                  <span className="tag soft">{l.steps.length} {stepsWord(l.steps.length)}</span>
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
        ))}
      </ul>

      <section className="panel" style={{ marginTop: 16 }}>
        <h3>Як працювати з обличчям</h3>
        <p className="prose rich">
          <RichText text={data.meta.face_notes} />
        </p>
      </section>
      <section className="panel">
        <h3>Асиметрія нижньої третини</h3>
        <p className="prose">{data.meta.face_asymmetry}</p>
      </section>
      <p className="muted small">
        Що підкреслювати і чого уникати — у вкладці <a href="#/base">База</a>.
      </p>
    </>
  );
}
