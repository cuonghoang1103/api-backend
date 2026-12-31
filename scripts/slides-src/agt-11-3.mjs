/** agt-11-3 — AI Agents & LLM Evaluation 11.3 "Waiting for a person overnight". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-11-3.mjs (dùng chung với video agt2-11-3). */
import { meta, canh } from './_aic-cam/bai/agt2-11-3.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-11-3', code: 'AGT 11.3', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "Agents that run for hours", bai: '11.3', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
