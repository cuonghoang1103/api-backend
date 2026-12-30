/** aic-10-4 — Coding with AI 10.4 "CLAUDE.md: say it once". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/aic-10-4.mjs (dùng chung với video aic-10-4). */
import { meta, canh } from './_aic-cam/bai/aic-10-4.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'aic-10-4', code: 'AIC 10.4', title: meta.en, sub: 'Coding with AI' };
export const slides = lamBo({ khoa: 'Coding with AI', duong: 'courses/ai-coding', chuong: "Claude Code at work", bai: '10.4', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
