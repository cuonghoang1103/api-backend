/** agt-03-5 — AI Agents & LLM Evaluation 3.5 "Who is knocking?". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-3-5.mjs (dùng chung với video agt2-3-5). */
import { meta, canh } from './_aic-cam/bai/agt2-3-5.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-03-5', code: 'AGT 3.5', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "Model Context Protocol", bai: '3.5', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
