// Перевірка цілісності src/data/makeup-data.json. Запуск: npm run validate
import { readFileSync } from 'node:fs';

const file = new URL('../src/data/makeup-data.json', import.meta.url);
let data;
try {
  data = JSON.parse(readFileSync(file, 'utf8'));
} catch (e) {
  console.error('✗ JSON не читається:', e.message);
  process.exit(1);
}

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);

const vibes = new Set(data.meta?.vibes ?? []);
const intensities = new Set(data.meta?.intensity ?? []);
const zones = data.eye_template?.zones ?? {};
if (!vibes.size) err('meta.vibes порожній');
const mascaras = new Set((data.meta?.mascaras ?? []).map((m) => m.id));
const pencils = new Set((data.meta?.pencils ?? []).map((p) => p.id));
for (const m of data.meta?.mascaras ?? [])
  if (!/^#[0-9a-fA-F]{6}$/.test(m.hex ?? '')) err(`туш "${m.id}": некоректний hex "${m.hex}"`);
for (const p of data.meta?.pencils ?? [])
  if (!/^#[0-9a-fA-F]{6}$/.test(p.hex ?? '')) err(`олівець "${p.id}": некоректний hex "${p.hex}"`);
if (!intensities.size) err('meta.intensity порожній');

// Палетки
const palettes = new Map();
for (const p of data.palettes ?? []) {
  const where = `палетка "${p.id}"`;
  if (!p.id) err('палетка без id');
  if (palettes.has(p.id)) err(`${where}: id повторюється`);
  palettes.set(p.id, p);
  if (typeof p.owned !== 'boolean') err(`${where}: owned має бути true/false`);
  if (!Number.isInteger(p.rows) || !Number.isInteger(p.cols)) err(`${where}: rows/cols мають бути цілими`);
  if (!Array.isArray(p.cells)) { err(`${where}: немає cells`); continue; }
  if (p.cells.length !== p.rows * p.cols)
    err(`${where}: клітинок ${p.cells.length}, а rows×cols = ${p.rows * p.cols}`);
  p.cells.forEach((c, i) => {
    if (!/^#[0-9a-fA-F]{6}$/.test(c.hex ?? '')) err(`${where}:${i}: некоректний hex "${c.hex}"`);
    if (!c.finish) err(`${where}:${i}: немає finish`);
  });
  if (p.position?.includes('{end}') && p.cells.some((c) => !c.end)) err(`${where}: position має {end}, але не всі клітинки мають end`);
}

// Образи
const lookIds = new Set();
for (const l of data.looks ?? []) {
  const where = `образ "${l.id}"`;
  if (!l.id) err('образ без id');
  if (lookIds.has(l.id)) err(`${where}: id повторюється`);
  lookIds.add(l.id);
  if (!l.name) err(`${where}: немає name`);
  if (!l.idea) err(`${where}: немає idea`);
  if (!intensities.has(l.intensity)) err(`${where}: intensity "${l.intensity}" немає в meta.intensity`);
  if (![5, 10, 15].includes(l.minutes)) err(`${where}: minutes має бути 5, 10 або 15`);
  if (!Array.isArray(l.vibes) || !l.vibes.length) err(`${where}: vibes порожній`);
  for (const v of l.vibes ?? []) if (!vibes.has(v)) err(`${where}: vibe "${v}" немає в meta.vibes`);
  if (typeof l.guide !== 'boolean') err(`${where}: guide має бути true/false`);
  if (typeof l.midArrow !== 'boolean') err(`${where}: midArrow має бути true/false`);
  if (!Array.isArray(l.steps) || !l.steps.length) { err(`${where}: немає steps`); continue; }

  const letters = new Set();
  for (const s of l.steps) {
    const sw = `${where}, крок ${s.letter}`;
    if (!s.letter) err(`${where}: крок без letter`);
    if (letters.has(s.letter)) err(`${sw}: літера повторюється`);
    letters.add(s.letter);
    if (!zones[s.zone]) err(`${sw}: зони "${s.zone}" немає в eye_template.zones`);
    if (!s.how) err(`${sw}: немає how`);
    checkRef(s.cell, sw);
    for (const m of (s.how ?? '').matchAll(/([a-z][a-z0-9_-]*):(\d+)/gi)) checkRef(m[0], `${sw}, how`);
  }
  // туш
  if (!l.mascara) err(`${where}: немає mascara`);
  else {
    for (const k of ['top', 'bottom'])
      if (!mascaras.has(l.mascara[k])) err(`${where}: mascara.${k} "${l.mascara[k]}" немає в meta.mascaras`);
    if (!l.mascara.why) err(`${where}: немає mascara.why`);
  }
  // олівці
  for (const p of l.pencils ?? []) {
    if (!pencils.has(p.id)) err(`${where}: олівця "${p.id}" немає в meta.pencils`);
    if (!zones[p.zone]) err(`${where}: зони олівця "${p.zone}" немає в eye_template.zones`);
    if (!p.how) err(`${where}: олівець ${p.id} без how`);
  }
  // посилання в alt
  for (const m of (l.alt ?? '').matchAll(/([a-z][a-z0-9_-]*):(\d+)/gi)) checkRef(m[0], `${where}, alt`);
}

function checkRef(ref, where) {
  const m = /^([a-z][a-z0-9_-]*):(\d+)$/i.exec(ref ?? '');
  if (!m) return err(`${where}: cell "${ref}" не у форматі paletteId:index`);
  const p = palettes.get(m[1]);
  if (!p) return err(`${where}: палетки "${m[1]}" не існує`);
  const i = Number(m[2]);
  if (i >= (p.cells?.length ?? 0)) err(`${where}: у "${m[1]}" немає клітинки ${i} (усього ${p.cells.length})`);
  else if (p.owned === false) warnings.push(`${where}: ${ref} — палетка owned=false`);
}

// Обличчя
const faceZones = data.face_template?.zones ?? {};
if (!data.face_template) err('немає face_template');
for (const [k, z] of Object.entries(faceZones)) {
  if (z.blend && (!z.blend.text || !Array.isArray(z.blend.arrows) || z.blend.arrows.some((a) => a.length !== 4 || a.some((n) => typeof n !== 'number'))))
    err(`face_template.zones.${k}.blend: потрібні text і arrows [[x1,y1,x2,y2]]`);
}
for (const k of Object.keys(data.face_template?.profile?.zones ?? {}))
  if (!faceZones[k]) err(`face_template.profile.zones.${k}: такої зони немає в zones`);
const faceIds = new Set();
for (const l of data.face_looks ?? []) {
  const where = `образ обличчя "${l.id}"`;
  if (!l.id || faceIds.has(l.id) || lookIds.has(l.id)) err(`${where}: id відсутній або повторюється`);
  faceIds.add(l.id);
  if (!l.name) err(`${where}: немає name`);
  if (!l.idea) err(`${where}: немає idea`);
  if (!intensities.has(l.intensity)) err(`${where}: intensity "${l.intensity}" немає в meta.intensity`);
  if (typeof l.guide !== 'boolean') err(`${where}: guide має бути true/false`);
  const letters = new Set();
  for (const st of l.steps ?? []) {
    const sw = `${where}, крок ${st.letter}`;
    if (!st.letter || letters.has(st.letter)) err(`${sw}: літера відсутня або повторюється`);
    letters.add(st.letter);
    if (!faceZones[st.zone]) err(`${sw}: зони "${st.zone}" немає в face_template.zones`);
    if (st.asym && faceZones[st.zone]?.mirror === false) err(`${sw}: asym для зони без дзеркала`);
    if (!st.how) err(`${sw}: немає how`);
    checkRef(st.cell, sw);
    for (const m of (st.how ?? '').matchAll(/([a-z][a-z0-9_-]*):(\d+)/gi)) checkRef(m[0], `${sw}, how`);
  }
  if (!l.steps?.length) err(`${where}: немає steps`);
  for (const m of (l.alt ?? '').matchAll(/([a-z][a-z0-9_-]*):(\d+)/gi)) checkRef(m[0], `${where}, alt`);
}
for (const m of (data.meta?.face_notes ?? '').matchAll(/([a-z][a-z0-9_-]*):(\d+)/gi)) checkRef(m[0], 'meta.face_notes');

const nLooks = data.looks?.length ?? 0;
if (warnings.length) console.log(`ℹ ${warnings.length} посилань на палетки, яких ще немає (owned=false) — це не помилка.`);
if (errors.length) {
  console.error(`✗ Знайдено помилок: ${errors.length}`);
  for (const e of errors) console.error('  • ' + e);
  process.exit(1);
}
console.log(`✓ Дані коректні: ${palettes.size} палеток, ${nLooks} образів очей, ${faceIds.size} образи обличчя.`);
