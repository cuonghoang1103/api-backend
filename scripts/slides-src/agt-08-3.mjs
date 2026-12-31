/** agt-08-3 — AI Agents & LLM Evaluation 8.3 "Tracing a multi-step agent run". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-8-3.mjs (dùng chung với video agt2-8-3). */
import { meta, canh } from './_aic-cam/bai/agt2-8-3.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-08-3', code: 'AGT 8.3', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "LLM-as-judge and observability", bai: '8.3', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
