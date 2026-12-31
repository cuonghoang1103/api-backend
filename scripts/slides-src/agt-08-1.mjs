/** agt-08-1 — AI Agents & LLM Evaluation 8.1 "Designing an LLM-as-judge prompt". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-8-1.mjs (dùng chung với video agt2-8-1). */
import { meta, canh } from './_aic-cam/bai/agt2-8-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-08-1', code: 'AGT 8.1', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "LLM-as-judge and observability", bai: '8.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
