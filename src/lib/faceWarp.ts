/**
 * Ракурс 3/4 зі схеми анфас: обличчя — циліндр, повернутий так, що повніша (ліва на схемі)
 * сторона дивиться на глядача. Працює з абсолютними командами шляху M L C Q A Z, які є в face_template.
 */

const CX = 150; // вісь обличчя
const R = 116; // «радіус» циліндра — трохи ширший за обличчя, щоб волосся не сплющувалось
const TURN = (26 * Math.PI) / 180; // кут повороту
const SHIFT = -28; // повертаємо результат приблизно в центр полотна

/** Зсув однієї точки; depth — наскільки точка виступає вперед (ніс). */
export function warpX(x: number, depth = 0): number {
  const u = Math.max(-1, Math.min(1, (x - CX) / R));
  const a = Math.min(Math.PI / 2, Math.asin(u) + TURN);
  return CX + R * Math.sin(a) + SHIFT + depth * Math.sin(TURN);
}

/** Локальний масштаб по x — для радіусів дуг. */
function scaleAt(x: number): number {
  const h = 2;
  return Math.max(0.15, (warpX(x + h) - warpX(x - h)) / (2 * h));
}

type Tok = string | number;

function tokens(d: string): Tok[] {
  const out: Tok[] = [];
  const re = /([MLCQAZ])|(-?\d*\.?\d+(?:e-?\d+)?)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(d))) out.push(m[1] ? m[1].toUpperCase() : parseFloat(m[2]));
  return out;
}

/** Перетворює шлях: спершу (за потреби) дзеркалить відносно mirrorX, потім повертає на 3/4. */
export function warpPath(d: string, opts: { mirrorX?: number; depth?: (x: number, y: number) => number } = {}): string {
  const t = tokens(d);
  const out: string[] = [];
  const mx = (x: number) => (opts.mirrorX !== undefined ? opts.mirrorX - x : x);
  const px = (x: number, y: number) => {
    const xm = mx(x);
    return warpX(xm, opts.depth ? opts.depth(xm, y) : 0).toFixed(1);
  };
  let i = 0;
  let cmd = 'M';
  const num = () => t[i++] as number;
  while (i < t.length) {
    if (typeof t[i] === 'string') {
      cmd = t[i++] as string;
      out.push(cmd);
      if (cmd === 'Z') continue;
    }
    if (cmd === 'A') {
      const rx = num(), ry = num(), rot = num(), large = num(), sweep = num(), x = num(), y = num();
      const flip = opts.mirrorX !== undefined;
      out.push(
        (rx * scaleAt(mx(x))).toFixed(1),
        ry.toString(),
        (flip ? -rot : rot).toString(),
        large.toString(),
        (flip ? 1 - sweep : sweep).toString(),
        px(x, y),
        y.toString(),
      );
    } else {
      const n = cmd === 'C' ? 3 : cmd === 'Q' ? 2 : 1;
      for (let k = 0; k < n; k++) {
        const x = num(), y = num();
        out.push(px(x, y), y.toString());
      }
    }
  }
  return out.join(' ');
}
