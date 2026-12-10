import { data } from '../lib/data';

export default function BasePage() {
  return (
    <>
      <header className="page-head">
        <h1>База</h1>
      </header>
      <section className="panel">
        <h3>Мої особливості</h3>
        <p className="prose">{data.meta.owner_notes}</p>
      </section>
      <section className="panel">
        <h3>Базова рутина</h3>
        <ol className="routine">
          {data.meta.base_routine
            .split(/\s*→\s*/)
            .map((s) => s.trim())
            .filter(Boolean)
            .map((s, i) => (
              <li key={i}>{s}</li>
            ))}
        </ol>
      </section>
      <section className="panel">
        <h3>Туш</h3>
        <p className="prose">{data.meta.mascara_rules}</p>
        <ul className="items">
          {data.meta.mascaras.map((m) => (
            <li key={m.id}>
              <span className="dot lg" style={{ background: m.hex }} />
              <div>
                <b>{m.name}</b>
                <div className="how">{m.rule}</div>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="panel">
        <h3>Гелеві олівці</h3>
        <p className="prose">{data.meta.pencil_rules}</p>
      </section>
    </>
  );
}
