/** agt-03-7 — AI Agents & LLM Evaluation 3.7 "Lab: the morning shift takes over". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-3-7.mjs (dùng chung với video agt2-3-7). */
import { meta, canh } from './_aic-cam/bai/agt2-3-7.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-03-7', code: 'AGT 3.7', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "Model Context Protocol", bai: '3.7', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
