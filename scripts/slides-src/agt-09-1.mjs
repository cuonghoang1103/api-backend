/** agt-09-1 — AI Agents & LLM Evaluation 9.1 "Measuring the real cost of a task". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-9-1.mjs (dùng chung với video agt2-9-1). */
import { meta, canh } from './_aic-cam/bai/agt2-9-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-09-1', code: 'AGT 9.1', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "Cost and latency in the loop", bai: '9.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
