/**
 * _lx18-chung.mjs — khuôn slide hai thứ tiếng cho Chương 18 khoá /courses/linux-bash (deck lx-18-1 … lx-18-4; 23/12/2026).
 * Khuôn của _fde-chung.mjs; lệnh và output LẤY THẲNG từ content/courses/linux-bash/ai (_viec.mjs + _ket-qua.json, chạy thật) nên slide không lệch bài.
 *   const B = lamLx({ so: '18.1' }, (t, en, K) => [ { t: t('EN','VI'), body: K.chay('1-loi'), g: … } ]);
 *   K.chay(id, { chi: 'lenh'|'ra', dong: [từ, đến], sm })   lệnh + output thật trong khung terminal
 */
import fs from 'node:fs';
import { lamHai } from './_fde-chung.mjs';
import * as G from './_ts-chung.mjs';
export * from './_fde-chung.mjs';
const GOC = new URL('../../content/courses/linux-bash/ai/', import.meta.url);
const { VIEC } = await import(new URL('_viec.mjs', GOC).href);
const KQ = JSON.parse(fs.readFileSync(new URL('_ket-qua.json', GOC), 'utf8'));
const MD = {
  en: { khoa: 'Linux &amp; Bash', duong: 'courses/linux-bash', bieuTuong: '🐧', khau: 'reading and controlling what an AI runs' },
  vi: { khoa: 'Linux &amp; Bash', duong: 'courses/linux-bash', bieuTuong: '🐧', khau: 'đọc và kiểm soát lệnh AI chạy' },
};
/** Mã trong dòng; một cờ (-fd, --dry-run) không bao giờ bị ngắt giữa dấu gạch và chữ. */
export const c = (x) => `<code class="i">${x.replace(/(^|\s)(-{1,2}[\w-]+)/g, '$1<span style="white-space:nowrap">$2</span>')}</code>`;
export const lamLx = ({ so }, noiDung) => lamHai(MD, { so, chuong: ['Chapter 18 — AI and your terminal', 'Chương 18 — AI và terminal của bạn'] }, (t, en) => {
  const K = {
    chay: (id, { chi, dong, sm = true, wrap = 104, title = 'bash' } = {}) => {
      const v = VIEC[id], k = KQ[id]; if (!v || !k) throw new Error(`không có việc ${id}`);
      const L = String(v.hien ?? v.lenh).replace(/^\n/, '').trimEnd().split('\n'), R = String(k.ra).trimEnd().split('\n');
      const lenh = L.map((x, i) => (i && /\\$/.test(L[i - 1]) ? `  ${x}` : `$ ${x}`));
      const tat = chi === 'lenh' ? lenh : chi === 'ra' ? R : [...lenh, ...(lenh.length > 1 && !dong ? [''] : []), ...R];   // nhiều lệnh: dòng trống ngăn phần lệnh với phần output
      return G.tc((dong ? tat.slice(dong[0] - 1, dong[1]) : tat).join('\n'), { title, sm, wrap });
    },
    term: (text, o = {}) => G.tc(text, { title: 'bash', sm: true, wrap: 104, ...o }),
  };
  return noiDung(t, en, K);
});
/** Bốn vai trong quán: on = chỉ số được tô, giay = chữ trên tờ giấy + đứng ở vai nào, tuChoi = vai lắc đầu. */
export const quan = (t, { on = [], giay, tuChoi } = {}) => {
  const v = [['🧾', 'Terminal', t('the table and the slip', 'cái bàn, tờ giấy'), '#64748b', '#f1f5f9'], ['🤵', 'Shell', t('the waiter', 'người phục vụ'), '#336791', '#eaf2f8'], ['👨‍🍳', t('Program', 'Chương trình'), t('the cook', 'đầu bếp'), '#b85a2b', '#fdf1ea'], ['🗝️', 'Kernel', t('keeps the only key', 'giữ chìa khoá kho'), '#b3261e', '#fdeceb']];
  return `<svg viewBox="0 0 1110 ${giay ? 262 : 200}" width="1110" height="${giay ? 262 : 200}" font-family="Arial">${v.map(([b, a, q, m, k], i) => { const x = 4 + i * 282, s = !on.length || on.includes(i); return `<g opacity="${s ? 1 : 0.4}"><rect x="${x}" y="6" width="246" height="184" rx="18" fill="${k}" stroke="${m}" stroke-width="${on.includes(i) ? 7 : 3.5}"/><text x="${x + 123}" y="76" text-anchor="middle" font-size="54">${b}</text><text x="${x + 123}" y="124" text-anchor="middle" font-size="27" font-weight="900" fill="${m}">${a}</text><text x="${x + 123}" y="158" text-anchor="middle" font-size="19" fill="#333">${q}</text></g>${tuChoi === i ? `<text x="${x + 218}" y="44" font-size="36">⛔</text>` : ''}${i < 3 ? `<path d="M${x + 250} 98 h16" stroke="#555" stroke-width="5"/><path d="M${x + 264} 88 l14 10 l-14 10 Z" fill="#555"/>` : ''}`; }).join('')}${giay ? `<rect x="${4 + giay[1] * 282}" y="206" width="246" height="46" rx="8" fill="#fffef0" stroke="#e08a1e" stroke-width="3"/><text x="${127 + giay[1] * 282}" y="236" text-anchor="middle" font-size="${Math.min(22, 380 / giay[0].length)}" font-weight="700" font-family="Menlo,monospace">${giay[0]}</text>` : ''}</svg>`;
};
