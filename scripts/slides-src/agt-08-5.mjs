/** agt-08-5 — AI Agents & LLM Evaluation 8.5 "Lab: from a failed run to a repaired one". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-8-5.mjs (dùng chung với video agt2-8-5). */
import { meta, canh } from './_aic-cam/bai/agt2-8-5.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-08-5', code: 'AGT 8.5', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "LLM-as-judge and observability", bai: '8.5', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
