import { data } from '../lib/data';

export default function PencilsPage() {
  const looksFor = (id: string) => data.looks.filter((l) => l.pencils?.some((p) => p.id === id));
  return (
    <>
      <p className="page-sub">Гелеві олівці: де вони найкращі і в яких образах уже грають головну роль.</p>
      <header className="page-head">
        <h1>Мої олівці</h1>
      </header>
      {data.meta.pencils.map((p) => {
        const looks = looksFor(p.id);
        return (
          <section key={p.id} className="panel">
            <div className="pencil-head">
              <span className="pencil-swatch pearl" style={{ background: p.hex }} />
              <div>
                <h3>{p.name}</h3>
                <div className="muted">{p.finish}</div>
              </div>
            </div>
            <p className="prose">{p.use}</p>
            {looks.length > 0 && (
              <p className="muted small">
                В образах:{' '}
                {looks.map((l, i) => (
                  <span key={l.id}>
                    {i > 0 && ', '}
                    <a href={`#/look/${l.id}`}>{l.name}</a>
                  </span>
                ))}
              </p>
            )}
          </section>
        );
      })}
      <section className="panel">
        <h3>Як працювати з гелевими олівцями</h3>
        <p className="prose">{data.meta.pencil_rules}</p>
      </section>
    </>
  );
}
