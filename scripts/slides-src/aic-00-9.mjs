/** aic-00-9 — Coding with AI 0.9 "Start here 2/2: when AI goes wrong". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/aic-0-9.mjs (dùng chung với video aic-0-9). */
import { meta, canh } from './_aic-cam/bai/aic-0-9.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'aic-00-9', code: 'AIC 0.9', title: meta.en, sub: 'Coding with AI' };
export const slides = lamBo({ khoa: 'Coding with AI', duong: 'courses/ai-coding', chuong: "AI as an engineering tool", bai: '0.9', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
