import { useId } from 'react';
import { faceTpl as t, resolveRef } from '../lib/data';
import type { FaceLook } from '../types';
import { warpPath, warpX } from '../lib/faceWarp';

/** Наскільки легше наноситься асиметричний крок на чіткішій стороні (права половина схеми). */
const ASYM_LIGHTER = 0.5;

/** front — анфас; zoom — крупно повніша сторона. */
export type FaceView = 'front' | 'three' | 'zoom';

interface Props {
  look?: FaceLook;
  mini?: boolean;
  view?: FaceView;
  /** Показати делікатні стрілки напрямку тушування. */
  arrows?: boolean;
}

/** Ліва (повніша) половина крупно: від скроні до підборіддя. */
const ZOOM_BOX = '18 96 150 262';

export default function FaceDiagram({ look, mini = false, view = 'front', arrows = false }: Props) {
  const showBlend = !mini && arrows;
  const fade = 1;
  const uid = useId().replace(/:/g, '');
  const mirror = `translate(${t.mirror_x} 0) scale(-1 1)`;
  const steps = (look?.steps ?? [])
    .map((s) => ({ ...s, z: t.zones[s.zone], hex: resolveRef(s.cell)?.cell.hex ?? '#999' }))
    .filter((s) => s.z);
  const hasAsym = steps.some((s) => s.asym);
  const ids = { clip: `fclip-${uid}`, soft: `fsoft-${uid}`, softer: `fsofter-${uid}`, arrow: `farrow-${uid}`, barrow: `fbarrow-${uid}` };

  if (view === 'three' && !mini) return <FaceThreeQuarter look={look} steps={steps} ids={ids} arrows={arrows} />;

  const half = (flip: boolean) => (
    <g transform={flip ? mirror : undefined}>
      <path d={t.brow.d} fill="none" stroke={t.brow.stroke} strokeWidth={t.brow.width} strokeLinecap="round" />
      <path d={t.eye} fill="#fffaf7" stroke={t.line} strokeWidth={1.2} />
      <circle cx={t.iris.cx} cy={t.iris.cy} r={t.iris.r} fill={t.iris.fill} />
      <circle cx={t.iris.cx} cy={t.iris.cy} r={t.iris.pupil_r} fill="#2b2220" />
    </g>
  );

  return (
    <svg viewBox={view === 'zoom' && !mini ? ZOOM_BOX : t.viewBox} className={mini ? 'face face-mini' : 'face'} role="img" aria-label={look ? `Схема: ${look.name}` : 'Схема обличчя'}>
      <defs>
        <clipPath id={ids.clip}>
          <path d={t.face} />
        </clipPath>
        <filter id={ids.soft} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={mini ? 3 : 4} />
        </filter>
        <filter id={ids.softer} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={1.6} />
        </filter>
        <marker id={ids.arrow} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#6b5040" />
        </marker>
        <marker id={ids.barrow} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M1 1 L9 5 L1 9" fill="none" stroke="#6b5040" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>

      <path d={t.neck} fill={t.skin} stroke={t.line} strokeWidth={1.2} />
      <path d={t.face} fill={t.skin} stroke={t.line} strokeWidth={1.6} />

      {/* зони кольору — м'які, в межах обличчя */}
      <g clipPath={`url(#${ids.clip})`}>
        {steps.map((s) => {
          const filter = `url(#${s.z.kind === 'light' ? ids.softer : ids.soft})`;
          const right = s.asym ? s.z.opacity * ASYM_LIGHTER : s.z.opacity;
          return (
            <g key={s.letter} filter={filter}>
              <path d={s.z.d} fill={s.hex} opacity={s.z.opacity * fade} />
              {s.z.mirror !== false && <path d={s.z.d} fill={s.hex} opacity={right * fade} transform={mirror} />}
              {/* світлі продукти на світлій шкірі майже не видно — додаємо легкий відблиск */}
              {s.z.kind === 'light' && (
                <>
                  <path d={s.z.d} fill="#fff" opacity={0.55} />
                  {s.z.mirror !== false && <path d={s.z.d} fill="#fff" opacity={0.55} transform={mirror} />}
                </>
              )}
            </g>
          );
        })}
      </g>

      <path d={t.hair.d} fill={t.hair.fill} />
      {half(false)}
      {half(true)}
      <path d={t.nose} fill="none" stroke={t.line} strokeWidth={1.6} strokeLinecap="round" />
      <path d={t.lips.d} fill={t.lips.fill} />

      {!mini && (
        <>
          {/* пунктирні контури використаних зон (ліва половина) */}
          <g fill="none" stroke="#6b5040" strokeWidth={0.8} strokeDasharray="3 3" opacity={0.5}>
            {steps.map((s) => (
              <path key={s.letter} d={s.z.d} />
            ))}
          </g>

          {/* куди розтушовувати — стрілки від зони назовні */}
          {showBlend && (
            <g stroke="#6b5040" strokeWidth={view === 'zoom' ? 0.9 : 1.1} strokeDasharray="3 2.5" strokeLinecap="round" fill="none" opacity={0.75}>
              {steps.flatMap((s) =>
                (s.z.blend?.arrows ?? []).flatMap(([x1, y1, x2, y2], j) => {
                  const line = (flip: boolean) => (
                    <line
                      key={`${s.letter}-${j}-${flip ? 'r' : 'l'}`}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      transform={flip ? mirror : undefined}
                      markerEnd={`url(#${ids.barrow})`}
                    />
                  );
                  return view === 'zoom' || s.z.mirror === false ? [line(false)] : [line(false), line(true)];
                }),
              )}
            </g>
          )}

          {look?.guide && view === 'front' && !arrows && (
            <line
              x1={t.lift_arrow.from[0]}
              y1={t.lift_arrow.from[1]}
              x2={t.lift_arrow.to[0]}
              y2={t.lift_arrow.to[1]}
              stroke="#6b5040"
              strokeWidth={1.3}
              strokeDasharray="5 4"
              markerEnd={`url(#${ids.arrow})`}
            />
          )}

          {hasAsym && view !== 'zoom' && (
            <g fontSize="11" fill="#6b5040" fontWeight="600">
              <text x={14} y={262}>сильніше</text>
              <text x={286} y={262} textAnchor="end">легше</text>
            </g>
          )}

          {steps.map((s, i) => {
            // кілька кроків в одній зоні — зсуваємо літеру
            const dup = steps.slice(0, i).filter((p) => p.zone === s.zone).length;
            const [x, y] = s.z.label_at;
            const w = Math.max(16, s.letter.length * 8 + 8);
            return (
              <g key={s.letter} transform={`translate(${x + dup * 20} ${y})`}>
                <rect x={-w / 2} y={-8} width={w} height={16} rx={8} fill="#fff" stroke={s.hex} strokeWidth={2} />
                <text textAnchor="middle" dominantBaseline="central" fontSize="10.5" fontWeight="700" fill="#3b302b">
                  {s.letter}
                </text>
              </g>
            );
          })}
        </>
      )}
    </svg>
  );
}

type DStep = { letter: string; zone: string; asym?: boolean; z: (typeof t.zones)[string]; hex: string };

/** Ракурс 3/4: повніша (ліва на схемі) сторона до глядача, дальня — стиснута. */
function FaceThreeQuarter({
  look,
  steps,
  ids,
  arrows,
}: {
  look?: FaceLook;
  steps: DStep[];
  ids: { clip: string; soft: string; softer: string; barrow: string };
  arrows: boolean;
}) {
  const W = (d: string, mirror = false) => warpPath(d, mirror ? { mirrorX: t.mirror_x } : {});
  const face = W(t.face);
  // ніс виступає вперед — кінчик зсуваємо сильніше
  const nose = warpPath(t.nose, { depth: (_x, y) => Math.max(0, Math.min(1, (y - 150) / 80)) * 22 });
  const eyeHalf = (mirror: boolean) => {
    const cx = warpX(mirror ? t.mirror_x - t.iris.cx : t.iris.cx);
    const sx = (warpX((mirror ? t.mirror_x - t.iris.cx : t.iris.cx) + 1) - warpX((mirror ? t.mirror_x - t.iris.cx : t.iris.cx) - 1)) / 2;
    return (
      <g key={mirror ? 'r' : 'l'}>
        <path d={W(t.brow.d, mirror)} fill="none" stroke={t.brow.stroke} strokeWidth={t.brow.width} strokeLinecap="round" />
        <path d={W(t.eye, mirror)} fill="#fffaf7" stroke={t.line} strokeWidth={1.2} />
        <ellipse cx={cx} cy={t.iris.cy} rx={t.iris.r * sx} ry={t.iris.r} fill={t.iris.fill} />
        <ellipse cx={cx} cy={t.iris.cy} rx={t.iris.pupil_r * sx} ry={t.iris.pupil_r} fill="#2b2220" />
      </g>
    );
  };

  return (
    <svg viewBox={t.viewBox} className="face" role="img" aria-label={look ? `Схема 3/4: ${look.name}` : 'Схема обличчя 3/4'}>
      <defs>
        <clipPath id={ids.clip + '-3'}>
          <path d={face} />
        </clipPath>
        <filter id={ids.soft} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={4} />
        </filter>
        <filter id={ids.softer} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={1.6} />
        </filter>
        <marker id={ids.barrow} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M1 1 L9 5 L1 9" fill="none" stroke="#6b5040" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>
      <path d={W(t.neck)} fill={t.skin} stroke={t.line} strokeWidth={1.2} />
      <path d={face} fill={t.skin} stroke={t.line} strokeWidth={1.6} />
      <g clipPath={`url(#${ids.clip}-3)`}>
        {steps.map((s) => (
          <g key={s.letter} filter={`url(#${s.z.kind === 'light' ? ids.softer : ids.soft})`}>
            <path d={W(s.z.d)} fill={s.hex} opacity={s.z.opacity} />
            {s.z.mirror !== false && <path d={W(s.z.d, true)} fill={s.hex} opacity={s.z.opacity * (s.asym ? 0.35 : 0.7)} />}
            {s.z.kind === 'light' && <path d={W(s.z.d)} fill="#fff" opacity={0.55} />}
          </g>
        ))}
      </g>
      <path d={W(t.hair.d)} fill={t.hair.fill} />
      {eyeHalf(false)}
      {eyeHalf(true)}
      <path d={nose} fill="none" stroke={t.line} strokeWidth={1.6} strokeLinecap="round" />
      <path d={W(t.lips.d)} fill={t.lips.fill} />

      <g fill="none" stroke="#6b5040" strokeWidth={0.8} strokeDasharray="3 3" opacity={0.5}>
        {steps.map((s) => (
          <path key={s.letter} d={W(s.z.d)} />
        ))}
      </g>
      {arrows && (
        <g stroke="#6b5040" strokeWidth={1.1} strokeDasharray="3 2.5" strokeLinecap="round" fill="none" opacity={0.75}>
          {steps.flatMap((s) =>
            (s.z.blend?.arrows ?? []).map(([x1, y1, x2, y2], j) => (
              <line key={`${s.letter}-${j}`} x1={warpX(x1)} y1={y1} x2={warpX(x2)} y2={y2} markerEnd={`url(#${ids.barrow})`} />
            )),
          )}
        </g>
      )}
      {steps.map((s, i) => {
        const dup = steps.slice(0, i).filter((p) => p.zone === s.zone).length;
        const [x, y] = s.z.label_at;
        const w = Math.max(16, s.letter.length * 8 + 8);
        return (
          <g key={s.letter} transform={`translate(${warpX(x) + dup * 20} ${y})`}>
            <rect x={-w / 2} y={-8} width={w} height={16} rx={8} fill="#fff" stroke={s.hex} strokeWidth={2} />
            <text textAnchor="middle" dominantBaseline="central" fontSize="10.5" fontWeight="700" fill="#3b302b">
              {s.letter}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
