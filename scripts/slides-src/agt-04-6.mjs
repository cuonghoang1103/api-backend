/** agt-04-6 — AI Agents & LLM Evaluation 4.6 "Lab: a job of twenty-five rounds". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-4-6.mjs (dùng chung với video agt2-4-6). */
import { meta, canh } from './_aic-cam/bai/agt2-4-6.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-04-6', code: 'AGT 4.6', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "Memory", bai: '4.6', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
