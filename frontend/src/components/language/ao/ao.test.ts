/** Áo của các trang luyện ngoại ngữ. Chạy từ gốc repo: npx tsx --test frontend/src/components/language/ao/ao.test.ts */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';

const GOC = 'frontend/src';
const doc = (f: string) => readFileSync(`${GOC}/${f}`, 'utf8');
const css = doc('components/language/ao/ao.module.css').replace(/\/\*[\s\S]*?\*\//g, '');

/* Gộp biến theo đúng thứ tự thắng của CSS: cùng độ ưu tiên thì luật đứng sau thắng; ở đây mọi bộ chọn chỉ cộng dồn thuộc tính. */
const luat = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, sel, than]) => ({ sel: sel.trim(), bien: Object.fromEntries([...than.matchAll(/(--(?:a|lh)-[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()])) })).filter((l) => /^(:global\(html\.theme-dark\) )?\.ao(\[[^\]]+\])*$/.test(l.sel));
const uuTien = (sel: string) => (sel.match(/\[/g)?.length ?? 0) * 10 + (sel.includes('theme-dark') ? 11 : 0);
function bo(ao: string, kieu: string, toi: boolean): Record<string, string> {
  const khop = luat.filter((l) => (!l.sel.includes('theme-dark') || toi) && [...l.sel.matchAll(/\[data-(ao|kieu)='(\w+)'\]/g)].every((m) => (m[1] === 'ao' ? ao : kieu) === m[2]));
  return Object.assign({}, ...khop.map((l, i) => ({ l, i })).sort((a, b) => uuTien(a.l.sel) - uuTien(b.l.sel) || a.i - b.i).map((x) => x.l.bien));
}
const rgb = (v: string): number[] => (v.startsWith('#') ? [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)) : v.split(' ').map(Number));
const sang = (c: number[]) => { const [r, g, b] = c.map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ti = (a: number[], b: number[]) => { const [x, y] = [sang(a), sang(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const phu = (tren: number[], duoi: number[], a: number) => tren.map((x, i) => x * a + duoi[i] * (1 - a));

test('tương phản ≥ 4,5:1 ở cả 12 bộ màu', () => {
  assert.ok(luat.length >= 12);
  for (const ao of ['anh', 'nhat', 'trung']) for (const kieu of ['moi', 'cu']) for (const toi of [false, true]) {
    const v = bo(ao, kieu, toi), ten = `${ao}/${kieu}/${toi ? 'tối' : 'sáng'}`;
    const giay = rgb(v['--a-giay']), giay2 = rgb(v['--a-giay-2']);
    for (const [n, nen] of [['giấy', giay], ['giấy 2', giay2]] as const) {
      for (const c of ['--a-muc', '--a-muc-2', '--a-muc-3']) assert.ok(ti(rgb(v[c]), nen) >= 4.5, `${ten} ${c} trên ${n}: ${ti(rgb(v[c]), nen).toFixed(2)}`);
    }
    for (const c of ['--a-nhan', '--a-phu', '--a-cam', '--a-dung', '--a-sai']) {
      const m = rgb(v[c]);
      assert.ok(ti(m, giay) >= 4.5, `${ten} ${c} trên giấy: ${ti(m, giay).toFixed(2)}`);
      assert.ok(ti(m, phu(m, giay, 0.15)) >= 4.5, `${ten} ${c} trên nền nhạt của nó: ${ti(m, phu(m, giay, 0.15)).toFixed(2)}`);
      assert.ok(ti(rgb(v['--a-tren']), m) >= 4.5, `${ten} chữ trên ${c}: ${ti(rgb(v['--a-tren']), m).toFixed(2)}`);
    }
  }
});

test('các trang luyện không còn màu tím, dải màu neon hay `dark:`', () => {
  const di = (d: string): string[] => readdirSync(`${GOC}/${d}`, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? di(`${d}/${e.name}`) : /\.(tsx|css)$/.test(e.name) ? [`${d}/${e.name}`] : []));
  // Khoá chính, màn chơi và linh vật có bộ màu riêng.
  const tep = [...di('app/language'), ...di('components/language')].filter((f) => !/\/(ielts|dekiru|ch|app|linh-vat|cau-chu|doi-dap|tai-thinh|mascot|roadmap3d|jp|nen-tang|bac-cau|vlog|lenh-hop|giao-tiep)\//.test(f));
  assert.ok(tep.length > 50);
  const loi = tep.flatMap((f) => (/neon-|#8b5cf6|#6d28d9|#a78bfa|#d946ef|\bdark:/i.exec(doc(f).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '')) ?? []).map((m) => `${f}: ${m}`));
  assert.deepEqual(loi, []);
});
