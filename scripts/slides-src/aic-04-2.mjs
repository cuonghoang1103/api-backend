/** aic-04-2 — Coding with AI 4.2 "Running an agent with nobody watching". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/aic-4-2.mjs (dùng chung với video aic-4-2). */
import { meta, canh } from './_aic-cam/bai/aic-4-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'aic-04-2', code: 'AIC 4.2', title: meta.en, sub: 'Coding with AI' };
export const slides = lamBo({ khoa: 'Coding with AI', duong: 'courses/ai-coding', chuong: "Agents outside the chat window", bai: '4.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
