/** agt-06-4 — AI Agents & LLM Evaluation 6.4 "Limiting loops, cost and blast radius". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-6-4.mjs (dùng chung với video agt2-6-4). */
import { meta, canh } from './_aic-cam/bai/agt2-6-4.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-06-4', code: 'AGT 6.4', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "Guardrails", bai: '6.4', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
