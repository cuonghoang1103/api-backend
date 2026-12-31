/** agt-02-2 — AI Agents & LLM Evaluation 2.2 "One giant tool, or many small ones". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-2-2.mjs (dùng chung với video agt2-2-2). */
import { meta, canh } from './_aic-cam/bai/agt2-2-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-02-2', code: 'AGT 2.2', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "Designing tools for agents", bai: '2.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
