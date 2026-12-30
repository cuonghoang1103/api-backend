/** aic-10-10 — Coding with AI 10.10 "Claude without a keyboard". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/aic-10-10.mjs (dùng chung với video aic-10-10). */
import { meta, canh } from './_aic-cam/bai/aic-10-10.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'aic-10-10', code: 'AIC 10.10', title: meta.en, sub: 'Coding with AI' };
export const slides = lamBo({ khoa: 'Coding with AI', duong: 'courses/ai-coding', chuong: "Claude Code at work", bai: '10.10', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
