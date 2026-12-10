import raw from '../data/makeup-data.json';
import type { Cell, Look, MakeupData, Palette } from '../types';

export const data = raw as unknown as MakeupData;
export const tpl = data.eye_template;
export const faceTpl = data.face_template;
export const getFaceLook = (id: string) => data.face_looks.find((l) => l.id === id);

const paletteMap = new Map(data.palettes.map((p) => [p.id, p]));
export const getPalette = (id: string) => paletteMap.get(id);
export const getMascara = (id: string) => data.meta.mascaras.find((m) => m.id === id);
export const getPencil = (id: string) => data.meta.pencils.find((p) => p.id === id);
export const getLook = (id: string) => data.looks.find((l) => l.id === id);

export interface ResolvedRef {
  palette: Palette;
  index: number;
  cell: Cell;
}

export function resolveRef(ref: string): ResolvedRef | undefined {
  const m = /^([a-z][a-z0-9_-]*):(\d+)$/i.exec(ref);
  if (!m) return undefined;
  const palette = paletteMap.get(m[1]);
  const index = Number(m[2]);
  const cell = palette?.cells[index];
  return palette && cell ? { palette, index, cell } : undefined;
}

/** Текст позиції за шаблоном палетки: «ряд 2, 3-ша зліва», «5-й рефіл, білий кінець» тощо. */
export function positionText(p: Palette, index: number): string {
  const row = Math.floor(index / p.cols) + 1;
  const col = (index % p.cols) + 1;
  return p.position
    .replace('{row}', String(row))
    .replace('{col}', String(col))
    .replace('{end}', p.cells[index]?.end ?? '')
    .replace('{side}', col === 1 ? 'ліворуч' : 'праворуч');
}

/** Палетки, що використовуються в образі, у порядку першої появи в кроках. */
export function lookPaletteIds(look: Pick<Look, 'steps'>): string[] {
  return [...new Set(look.steps.map((s) => s.cell.split(':')[0]))];
}

/** Унікальні відтінки образу для кольорових крапок. */
export function lookColors(look: Pick<Look, 'steps'>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of look.steps) {
    const r = resolveRef(s.cell);
    if (r && !seen.has(s.cell)) {
      seen.add(s.cell);
      out.push(r.cell.hex);
    }
  }
  return out;
}

const SHINY = /шимер|метал|гліттер|перламутр|фрост|ірисцент|дуохром|блиск|хайлайтер/i;
export const isShiny = (finish: string) => SHINY.test(finish);

/** Посилання "paletteId:index" у вільному тексті (alt). */
export const REF_RE = /([a-z][a-z0-9_-]*:\d+)/gi;

/** Градієнт з кольорів палетки — від світлого до темного (для компактних чипів фільтра). */
export function paletteGradient(id: string): string {
  const p = getPalette(id);
  if (!p) return '#ddd';
  const lum = (h: string) => {
    const n = parseInt(h.slice(1, 7), 16);
    return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  };
  const hexes = [...new Set(p.cells.map((c) => c.hex))].sort((a, b) => lum(b) - lum(a));
  return `linear-gradient(90deg, ${hexes.join(', ')})`;
}

/** Зони схеми без «між віями» — щоб порівнювати форму, а не дрібниці. */
function schemeZones(look: Pick<Look, 'steps'>): Set<string> {
  return new Set(look.steps.map((s) => s.zone).filter((z) => z !== 'tight'));
}

/** Ті самі або дуже схожі схеми в інших кольорах — як колори одягу в каталозі. */
export function sameSchemeLooks(look: Look, limit = 8): Look[] {
  const a = schemeZones(look);
  return data.looks
    .filter((o) => o.id !== look.id)
    .map((o) => {
      const b = schemeZones(o);
      let inter = 0;
      for (const z of a) if (b.has(z)) inter++;
      return { o, score: inter / (a.size + b.size - inter) };
    })
    .filter((x) => x.score >= 0.75)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit)
    .map((x) => x.o);
}

/** Кругла «тканинна» плашка з кольорів образу. */
export function lookSwatch(look: Pick<Look, 'steps'>): string {
  const c = lookColors(look);
  if (c.length === 1) return c[0];
  const step = 100 / c.length;
  return `conic-gradient(${c.map((h, i) => `${h} ${(i * step).toFixed(1)}% ${((i + 1) * step).toFixed(1)}%`).join(', ')})`;
}
