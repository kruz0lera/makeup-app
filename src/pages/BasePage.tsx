import { data } from '../lib/data';

export default function BasePage() {
  return (
    <>
      <p className="page-sub">Головні правила для твоїх очей і обличчя. Шпаргалка до шпаргалки — підглядай, коли вигадуєш щось своє.</p>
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
        <h3>Що підкреслювати</h3>
        <ul className="rules">
          {data.meta.face_rules.emphasize.map((r) => (
            <li key={r.title}>
              <b>{r.title}</b>
              <div>{r.text}</div>
            </li>
          ))}
        </ul>
      </section>
      <section className="panel">
        <h3>Від чого обличчя виглядає втомленим</h3>
        <ul className="rules">
          {data.meta.face_rules.avoid.map((r) => (
            <li key={r.title}>
              <b>{r.title}</b>
              <div>{r.text}</div>
              {r.instead && <div className="muted">Замість цього: {r.instead}</div>}
            </li>
          ))}
        </ul>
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
