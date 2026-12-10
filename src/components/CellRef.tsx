import { positionText, resolveRef } from '../lib/data';

/** Компактна позначка відтінку: кружечок + «Палетка · позиція · фініш». */
export default function CellRef({ refStr, short = false }: { refStr: string; short?: boolean }) {
  const r = resolveRef(refStr);
  if (!r) return <span className="cellref bad">{refStr}?</span>;
  return (
    <span className="cellref">
      <span className="dot" style={{ background: r.cell.hex }} />
      <span>
        {r.palette.name} · {positionText(r.palette, r.index)}
        {!short && r.cell.finish !== r.cell.end && <> · {r.cell.finish}</>}
        {r.cell.name && !r.palette.position.includes('{end}') && <> ({r.cell.name})</>}
      </span>
    </span>
  );
}
