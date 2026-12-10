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
  vibes: string[];
  guide: boolean;
  midArrow: boolean;
  idea: string;
  steps: Step[];
  alt?: string;
  mascara: { top: string; bottom: string; why: string };
  pencils?: LookPencil[];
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
  };
  palettes: Palette[];
  eye_template: EyeTemplate;
  looks: Look[];
}
