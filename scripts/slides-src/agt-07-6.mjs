/** agt-07-6 — AI Agents & LLM Evaluation 7.6 "Lab: one command that says yes or no". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-7-6.mjs (dùng chung với video agt2-7-6). */
import { meta, canh } from './_aic-cam/bai/agt2-7-6.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-07-6', code: 'AGT 7.6', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "Evaluation: building an eval set", bai: '7.6', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
