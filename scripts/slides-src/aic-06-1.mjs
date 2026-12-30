/** aic-06-1 — Coding with AI 6.1 "Read what the agent really did". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/aic-6-1.mjs (dùng chung với video aic-6-1). */
import { meta, canh } from './_aic-cam/bai/aic-6-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'aic-06-1', code: 'AIC 6.1', title: meta.en, sub: 'Coding with AI' };
export const slides = lamBo({ khoa: 'Coding with AI', duong: 'courses/ai-coding', chuong: "Tools, MCP and guardrails", bai: '6.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
