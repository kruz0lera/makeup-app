import { useId } from 'react';
import { getMascara, getPencil, resolveRef, tpl } from '../lib/data';
import type { Look } from '../types';

type Pt = [number, number];

/** Точка й дотична квадратичної кривої Безьє. */
function quad(p0: Pt, c: Pt, p2: Pt, t: number) {
  const u = 1 - t;
  const pt: Pt = [u * u * p0[0] + 2 * u * t * c[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p2[1]];
  const tan: Pt = [2 * u * (c[0] - p0[0]) + 2 * t * (p2[0] - c[0]), 2 * u * (c[1] - p0[1]) + 2 * t * (p2[1] - c[1])];
  const len = Math.hypot(tan[0], tan[1]) || 1;
  return { pt, tan: [tan[0] / len, tan[1] / len] as Pt };
}

/** Вії за описом eye_template.lashes. */
function lashPaths(): string[] {
  const out: string[] = [];
  const gen = (p0: Pt, c: Pt, p2: Pt, t0: number, t1: number, n: number, l0: number, l1: number, down: boolean) => {
    for (let i = 0; i < n; i++) {
      const k = n === 1 ? 0 : i / (n - 1);
      const t = t0 + (t1 - t0) * k;
      const { pt, tan } = quad(p0, c, p2, t);
      const normal: Pt = down ? [-tan[1], tan[0]] : [tan[1], -tan[0]];
      const tilt = 0.15 + 0.55 * k; // нахил назовні сильніший до зовнішнього кута
      const len = l0 + (l1 - l0) * k;
      const dir: Pt = [normal[0] + tan[0] * tilt, normal[1] + tan[1] * tilt];
      const dl = Math.hypot(dir[0], dir[1]);
      const end: Pt = [pt[0] + (dir[0] / dl) * len, pt[1] + (dir[1] / dl) * len];
      const mid: Pt = [pt[0] + normal[0] * len * 0.6, pt[1] + normal[1] * len * 0.6];
      out.push(`M${pt[0].toFixed(1)} ${pt[1].toFixed(1)} Q${mid[0].toFixed(1)} ${mid[1].toFixed(1)} ${end[0].toFixed(1)} ${end[1].toFixed(1)}`);
    }
  };
  gen([100, 170], [190, 112], [300, 160], 0.12, 0.98, 26, 6, 14, false);
  gen([100, 170], [195, 205], [300, 160], 0.35, 0.95, 12, 4, 7, true);
  return out;
}
const LASHES = lashPaths();
const UPPER_LASHES = 26;

const FILL_ORDER = ['hood', 'inH', 'outH', 'wing', 'mid'];
const TIGHT_LABEL: Pt = [150, 122];
const LINE = '#4a3428';

interface Props {
  look?: Look;
  mini?: boolean;
}

export default function EyeDiagram({ look, mini = false }: Props) {
  const uid = useId().replace(/:/g, '');
  const steps = (look?.steps ?? []).map((s) => ({ ...s, ref: resolveRef(s.cell), z: tpl.zones[s.zone] })).filter((s) => s.z);

  const fillSteps = steps
    .filter((s) => s.z.kind === 'fill' && s.zone !== 'inner')
    .sort((a, b) => FILL_ORDER.indexOf(a.zone) - FILL_ORDER.indexOf(b.zone));
  const innerSteps = steps.filter((s) => s.zone === 'inner');
  const strokeSteps = steps.filter((s) => s.z.kind === 'stroke');

  // Літери: позиція з label_at, при збігу — зсув, щоб не накладались.
  const placed: Pt[] = [];
  const labels = steps.map((s) => {
    let [x, y] = s.z.label_at ?? TIGHT_LABEL;
    while (placed.some(([px, py]) => Math.abs(px - x) < 18 && Math.abs(py - y) < 14)) x += 20;
    placed.push([x, y]);
    return { letter: s.letter, x, y, hex: s.ref?.cell.hex ?? '#999' };
  });

  const pencils = (look?.pencils ?? [])
    .map((p) => ({ ...p, pencil: getPencil(p.id), z: tpl.zones[p.zone] }))
    .filter((p) => p.pencil && p.z);
  const topLash = (look && getMascara(look.mascara.top)?.hex) ?? LINE;
  const bottomLash = (look && getMascara(look.mascara.bottom)?.hex) ?? LINE;

  const viewBox = mini ? '64 40 300 165' : tpl.viewBox;
  const arrowId = `arrow-${uid}`;

  return (
    <svg viewBox={viewBox} className={mini ? 'eye eye-mini' : 'eye'} role="img" aria-label={look ? `Схема: ${look.name}` : 'Схема ока'}>
      <defs>
        <marker id={arrowId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={LINE} />
        </marker>
      </defs>
      <rect x="0" y="0" width="380" height="225" fill={tpl.skin} />

      {fillSteps.map((s) => (
        <path key={s.letter} d={s.z.d} fill={s.ref?.cell.hex} opacity={s.z.opacity} />
      ))}

      <path d={tpl.brow.d} fill={tpl.brow.fill} />
      <path d={tpl.eye_white} fill="#fffaf7" />
      <circle cx={tpl.iris.cx} cy={tpl.iris.cy} r={tpl.iris.r} fill={tpl.iris.fill} />
      <circle cx={tpl.iris.cx} cy={tpl.iris.cy} r={tpl.iris.pupil_r} fill="#2b2220" />
      <circle cx={tpl.iris.cx + 7} cy={tpl.iris.cy - 7} r={3} fill="#fff" opacity={0.8} />

      {innerSteps.map((s) => (
        <path key={s.letter} d={s.z.d} fill={s.ref?.cell.hex} opacity={s.z.opacity} />
      ))}

      {strokeSteps.map((s) => (
        <path
          key={s.letter}
          d={s.z.d}
          fill="none"
          stroke={s.ref?.cell.hex}
          strokeWidth={s.z.width ?? 3}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={s.z.opacity}
        />
      ))}

      {/* гелеві олівці: тонка лінія поверх тіней з перламутровим відблиском */}
      {pencils.map((p) => {
        const hex = p.pencil!.hex;
        const isFill = p.z.kind === 'fill';
        return (
          <g key={p.id + p.zone} fill="none" strokeLinecap="round" strokeLinejoin="round">
            {isFill && <path d={p.z.d} fill={hex} opacity={0.6} />}
            <path d={p.z.d} stroke={hex} strokeWidth={isFill ? 1.4 : 2.4} />
            <path d={p.z.d} stroke="#fff" strokeWidth={isFill ? 0.6 : 0.9} opacity={0.75} strokeDasharray="1.5 2.5" />
          </g>
        );
      })}

      <path d={tpl.upper_lash_line} fill="none" stroke={LINE} strokeWidth={1.6} strokeLinecap="round" />
      <g stroke={topLash} strokeWidth={mini ? 1.4 : 1.1} fill="none" strokeLinecap="round">
        {LASHES.slice(0, UPPER_LASHES).map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <g stroke={bottomLash} strokeWidth={mini ? 1.4 : 1.1} fill="none" strokeLinecap="round">
        {LASHES.slice(UPPER_LASHES).map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <path d={tpl.hood_fold.d} fill="none" stroke={tpl.hood_fold.stroke} strokeWidth={1.6} strokeLinecap="round" />

      {!mini && (
        <>
          {/* пунктирні контури використаних зон */}
          <g fill="none" stroke={LINE} strokeWidth={0.9} strokeDasharray="3 3" opacity={0.55}>
            {steps
              .filter((s) => s.z.kind === 'fill' || s.z.outline)
              .map((s) => (
                <path key={s.letter} d={s.z.outline ?? s.z.d} />
              ))}
          </g>

          {look?.guide && (
            <line
              x1={tpl.wing_guide.from[0]}
              y1={tpl.wing_guide.from[1]}
              x2={tpl.wing_guide.to[0]}
              y2={tpl.wing_guide.to[1]}
              stroke={LINE}
              strokeWidth={1.3}
              strokeDasharray="5 4"
              markerEnd={`url(#${arrowId})`}
            />
          )}
          {look?.midArrow && (
            <line
              x1={tpl.mid_arrow.x}
              y1={tpl.mid_arrow.y1}
              x2={tpl.mid_arrow.x}
              y2={tpl.mid_arrow.y2}
              stroke={LINE}
              strokeWidth={1.5}
              markerEnd={`url(#${arrowId})`}
            />
          )}

          {labels.map((l) => {
            const w = Math.max(16, l.letter.length * 8 + 8);
            return (
              <g key={l.letter} transform={`translate(${l.x} ${l.y})`}>
                <rect x={-w / 2} y={-8} width={w} height={16} rx={8} fill="#fff" stroke={l.hex} strokeWidth={2} />
                <text textAnchor="middle" dominantBaseline="central" fontSize="10.5" fontWeight="700" fill="#3b302b">
                  {l.letter}
                </text>
              </g>
            );
          })}
        </>
      )}
    </svg>
  );
}
