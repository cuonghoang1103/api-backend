/** agt-01-2 — AI Agents & LLM Evaluation 1.2 "It forgets everything, every time". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-1-2.mjs (dùng chung với video agt2-1-2). */
import { meta, canh } from './_aic-cam/bai/agt2-1-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-01-2', code: 'AGT 1.2', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "The agent loop in code", bai: '1.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
