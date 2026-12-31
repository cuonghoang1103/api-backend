/** agt-07-4 — AI Agents & LLM Evaluation 7.4 "Running evals automatically". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-7-4.mjs (dùng chung với video agt2-7-4). */
import { meta, canh } from './_aic-cam/bai/agt2-7-4.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-07-4', code: 'AGT 7.4', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "Evaluation: building an eval set", bai: '7.4', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
