/** agt-04-1 — AI Agents & LLM Evaluation 4.1 "Short-term memory: the context window". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-4-1.mjs (dùng chung với video agt2-4-1). */
import { meta, canh } from './_aic-cam/bai/agt2-4-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-04-1', code: 'AGT 4.1', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "Memory", bai: '4.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
