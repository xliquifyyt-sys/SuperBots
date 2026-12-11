// QA-51 invariant: an eliminated bot's in-match roster row (#roster .ros.dead) must keep a near-opaque backing,
// so busy map backgrounds do not show through the struck-through name. Fading the whole row with `opacity`
// multiplies the panel's alpha too (0.9 x 0.4 = 0.36). Dim the text/bar instead and keep the backing >= 0.85.
// Not a CI gate yet (fails on main until QA-51 lands). Usage: node test/roster-dead-row.mjs
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
const vars = Object.fromEntries([...css.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const rule = (sel) => { const m = css.match(new RegExp(sel.replace(/\./g, '\\.') + '\\s*\\{([^}]*)\\}')); return m ? m[1] : ''; };
const prop = (body, name) => { const m = body.match(new RegExp('(?:^|;)\\s*' + name + '\\s*:\\s*([^;]+)')); return m ? m[1].trim() : null; };
const alphaOf = (v) => {
  if (!v) return 0;
  const vm = v.match(/var\(--([\w-]+)\)/); if (vm) v = vars[vm[1]] || '';
  const m = v.match(/rgba?\(([^)]+)\)/); if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean); return p.length > 3 ? Number(p[3]) : 1; }
  return /^#|^[a-z]+$/i.test(v) ? 1 : 0;
};
const base = rule('.ros'), dead = rule('.ros.dead');
const bg = prop(dead, 'background') || prop(dead, 'background-color') || prop(base, 'background') || prop(base, 'background-color');
const op = Number(prop(dead, 'opacity') ?? 1);
const eff = alphaOf(bg) * op;
const ok = eff >= 0.85;
console.log(`${ok ? 'ok  ' : 'FAIL'} dead roster row backing alpha ${eff.toFixed(2)} (background ${bg}, row opacity ${op}); want >= 0.85`);
process.exit(ok ? 0 : 1);
