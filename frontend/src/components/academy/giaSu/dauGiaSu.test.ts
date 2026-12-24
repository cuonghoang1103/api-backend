/**
 * Đầu khung CuongMini không đè chữ (WEB-61): dựng đúng thành phần + đúng tệp CSS, đo trong Chromium ở 1440, 1100, 390, hai thứ tiếng, tên dài nhất.
 * Máy không có Chromium của Playwright ⇒ chỉ chạy phần kiểm cấu trúc.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { DauGiaSu } from './DauGiaSu';
import { CHU_GIA_SU } from './chuGiaSu';

(globalThis as { React?: unknown }).React = React; // tsx giữ JSX kiểu cũ, cần React ở toàn cục
const h = React.createElement;

const DAI = { vi: '11.5 — Biểu mẫu nâng cao: kiểm tra dữ liệu, biến môi trường, xoá có xác nhận và xoá nhiều dòng cùng lúc', en: '11.5 — Advanced forms: validation, environment variables, delete with confirmation and bulk delete' };
const dau = (l: 'vi' | 'en', ten = DAI[l], dang = false) => renderToStaticMarkup(h(DauGiaSu, { nhan: CHU_GIA_SU[l].giaSuBaiHoc, ten, maMon: 'FER202', videoTitle: CHU_GIA_SU[l].daNgheVideoTitleRobot, dangSoan: dang ? CHU_GIA_SU[l].dangSoanTraLoi : undefined }));

test('chỉ có tên và một dòng phụ, không huy hiệu; biểu tượng video có chữ cho máy đọc màn hình', () => {
  for (const l of ['vi', 'en'] as const) { const s = dau(l); assert.doesNotMatch(s, /gsb-huy-hieu/); assert.match(s, /role="img" aria-label="[^"]{10,}"/); assert.ok(s.includes(CHU_GIA_SU[l].giaSuBaiHoc) && s.includes('FER202')); }
});

/** Chạy trong trình duyệt: ô chữ đang thấy của từng mẩu chữ và nút, cặp nào chồng nhau thì báo. */
const DO = () => {
  const goc = document.querySelector('.gsb-dau')!; const G = goc.getBoundingClientRect(); const o: Array<{ t: string; l: number; r: number; tr: number; d: number }> = []; const w2 = document.createTreeWalker(goc, NodeFilter.SHOW_TEXT);
  while (w2.nextNode()) { const n = w2.currentNode; if (!n.textContent?.trim()) continue; const R = document.createRange(); R.selectNodeContents(n); const x = R.getBoundingClientRect(); let L = x.left; let P = x.right; for (let e = n.parentElement; e && e !== goc; e = e.parentElement) if (getComputedStyle(e).overflowX === 'hidden') { const q = e.getBoundingClientRect(); L = Math.max(L, q.left); P = Math.min(P, q.right); } o.push({ t: n.textContent.trim().slice(0, 30), l: L, r: P, tr: x.top, d: x.bottom }); }
  for (const e of goc.querySelectorAll('button')) { const x = e.getBoundingClientRect(); if (x.width) o.push({ t: 'nút', l: x.left, r: x.right, tr: x.top, d: x.bottom }); }
  const loi: string[] = []; for (let i = 0; i < o.length; i++) { const a = o[i]!; if (a.r > G.right + 1 || a.l < G.left - 1) loi.push(`tràn: ${a.t}`); for (let j = i + 1; j < o.length; j++) { const c = o[j]!; if (a.t === '12' || c.t === '12') continue; if (Math.min(a.r, c.r) - Math.max(a.l, c.l) > 1 && Math.min(a.d, c.d) - Math.max(a.tr, c.tr) > 2) loi.push(`${a.t} đè ${c.t}`); } }
  return { loi, ten: Math.round(o[0]!.r - o[0]!.l) };
};

test('không chữ nào đè chữ nào hay đè nút, ở mọi khổ', async (t) => {
  const pw = (await import('playwright' as string).catch(() => null)) as any; const b = await pw?.chromium.launch({ timeout: 20_000 }).catch(() => null); if (!b) { t.skip('máy này không có Chromium của Playwright'); return; }
  const css = ['./giaSu.css', '../../cuongmini/khungCuongMini.css'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n'); const robot = '<span style="display:inline-block;width:42px;height:42px;flex-shrink:0"></span>';
  const nut = (n: number) => Array.from({ length: n }, (_, i) => `<button class="gsb-nut-tron${i === n - 2 ? ' gsb-nut-rong' : ''}"><svg width="16" height="16"></svg>${i === 0 ? '12' : ''}</button>`).join('');
  const huy = (s: string) => `<span class="gsb-huy-hieu">${s}</span>`;
  const khung = (l: 'vi' | 'en'): Record<string, string> => {
    const c = CHU_GIA_SU[l]; const vo = (x: string, a = '') => `<div class="cmk" ${a}><div class="gsb"><div class="gsb-dau">${robot}${x}${nut(5)}</div></div></div>`; const cuoi = (ten: string, phu: string) => `<section class="gsb"><div class="gsb-dau">${robot}<div style="min-width:0;flex:1"><div class="gsb-dau-ten">${ten}${huy('Pro')}${huy(c.daNgheVideo)}</div><div class="gsb-dau-phu">${phu}</div></div></div></section>`;
    return { robot: vo(dau(l)), dangSoan: vo(dau(l, undefined, true)), rong: vo(dau(l), 'data-rong'), ben: vo(dau(l), 'data-ben'), ngan: vo(dau(l, '8.1')), cuoiBai: cuoi(c.tieuDe, c.phu(DAI[l])), cuoiQuiz: cuoi(c.tieuDeQuiz, c.phuQuiz) };
  };
  try {
    const p = await b.newPage();
    const do_ = async (w: number, html: string) => {
      await p.setViewportSize({ width: w, height: 900 }); await p.setContent(`<!doctype html><style>*{box-sizing:border-box;margin:0}body{font-family:Arial,sans-serif;padding:0 16px}button{font:inherit}${css}</style>${html}`);
      return (await p.evaluate(DO)) as { loi: string[]; ten: number };
    };
    // Kiểm bộ đo: đúng khuôn cũ của lỗi WEB-61 thì phải bắt được.
    const cu = `<div class="cmk"><div class="gsb"><div class="gsb-dau">${robot}<div style="min-width:0;flex:1"><div class="gsb-dau-ten">CuongMini ${huy(CHU_GIA_SU.en.giaSuBaiHoc)}</div><div class="gsb-dau-phu">8.1</div></div>${huy(CHU_GIA_SU.en.daNgheVideo)}${nut(5)}</div></div></div>`; assert.ok((await do_(1440, cu)).loi.length > 0, 'bộ đo không bắt được lỗi cũ');
    for (const w of [1440, 1100, 390]) for (const l of ['vi', 'en'] as const) for (const [ten, html] of Object.entries(khung(l))) {
      const r = await do_(w, html);
      assert.deepEqual(r.loi, [], `${ten} ${l} ${w}`); assert.ok(r.ten >= 60, `${ten} ${l} ${w}: tên bị cắt còn ${r.ten}px`);
      if (process.env.ANH_DAU && ['robot', 'cuoiQuiz'].includes(ten)) await p.locator('.gsb-dau').screenshot({ path: `${process.env.ANH_DAU}/${ten}-${l}-${w}.png` });
    }
  } finally { await b.close(); }
});
