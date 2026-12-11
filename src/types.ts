export interface Cell {
  name: string;
  hex: string;
  finish: string;
  end?: string;
}

export interface Palette {
  id: string;
  name: string;
  type: string;
  owned: boolean;
  rows: number;
  cols: number;
  position: string;
  notes?: string;
  cells: Cell[];
}

export interface Zone {
  label: string;
  kind: 'fill' | 'stroke';
  d: string;
  outline?: string;
  label_at?: [number, number];
  opacity: number;
  width?: number;
}

export interface EyeTemplate {
  viewBox: string;
  skin: string;
  brow: { d: string; fill: string };
  hood_fold: { d: string; stroke: string; note?: string };
  eye_white: string;
  iris: { cx: number; cy: number; r: number; fill: string; pupil_r: number };
  upper_lash_line: string;
  lashes: string;
  wing_guide: { from: [number, number]; to: [number, number]; note?: string };
  mid_arrow: { x: number; y1: number; y2: number; note?: string };
  zones: Record<string, Zone>;
}

export interface Step {
  letter: string;
  zone: string;
  cell: string;
  how: string;
}

export interface Mascara {
  id: string;
  name: string;
  hex: string;
  rule: string;
}

export interface Pencil {
  id: string;
  name: string;
  hex: string;
  finish: string;
  use: string;
}

export interface LookPencil {
  id: string;
  zone: string;
  how: string;
}

export interface Look {
  id: string;
  name: string;
  intensity: string;
  /** Скільки часу займає: ≈5, ≈10 або 15+ хвилин. */
  minutes: 5 | 10 | 15;
  vibes: string[];
  guide: boolean;
  midArrow: boolean;
  idea: string;
  steps: Step[];
  alt?: string;
  mascara: { top: string; bottom: string; why: string };
  pencils?: LookPencil[];
}

export interface FaceZone {
  label: string;
  kind: 'contour' | 'blush' | 'light';
  d: string;
  opacity: number;
  label_at: [number, number];
  mirror?: boolean;
  /** Куди розтушовувати: стрілки [x1, y1, x2, y2] для лівої половини + текст для легенди. */
  blend?: { text: string; arrows: [number, number, number, number][] };
}

export interface FaceTemplate {
  viewBox: string;
  mirror_x: number;
  skin: string;
  line: string;
  face: string;
  neck: string;
  hair: { d: string; fill: string };
  brow: { d: string; stroke: string; width: number };
  eye: string;
  iris: { cx: number; cy: number; r: number; fill: string; pupil_r: number };
  nose: string;
  lips: { d: string; fill: string };
  lift_arrow: { from: [number, number]; to: [number, number]; note?: string };
  zones: Record<string, FaceZone>;
  /** Вигляд збоку (повніша сторона) — окремий малюнок з тими самими ключами зон. */
  profile?: FaceProfile;
}

export interface FaceProfile {
  skin: string;
  hair: string;
  jaw: string;
  ear: string;
  brow: { d: string; stroke: string; width: number };
  eye: string;
  iris: { cx: number; cy: number; rx: number; ry: number };
  nostril: string;
  lips: string;
  zones: Record<string, { d: string; label_at: [number, number]; arrows: [number, number, number, number][] }>;
}

export interface FaceStep extends Step {
  asym?: boolean;
}

export interface FaceLook {
  id: string;
  name: string;
  intensity: string;
  guide: boolean;
  idea: string;
  steps: FaceStep[];
  alt?: string;
}

export interface Rule {
  title: string;
  text: string;
  instead?: string;
}

export interface MakeupData {
  meta: {
    version: number;
    owner_notes: string;
    base_routine: string;
    vibes: string[];
    intensity: string[];
    mascaras: Mascara[];
    mascara_rules: string;
    pencils: Pencil[];
    pencil_rules: string;
    face_notes: string;
    face_asymmetry: string;
    /** Підбадьорливі фрази для шапки — одна випадкова. */
    cheers?: string[];
    face_rules: { emphasize: Rule[]; avoid: Rule[] };
  };
  palettes: Palette[];
  eye_template: EyeTemplate;
  looks: Look[];
  face_template: FaceTemplate;
  face_looks: FaceLook[];
}
