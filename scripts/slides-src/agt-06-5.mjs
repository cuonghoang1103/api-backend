/** agt-06-5 — AI Agents & LLM Evaluation 6.5 "Orders hidden in the data". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-6-5.mjs (dùng chung với video agt2-6-5). */
import { meta, canh } from './_aic-cam/bai/agt2-6-5.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-06-5', code: 'AGT 6.5', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "Guardrails", bai: '6.5', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
