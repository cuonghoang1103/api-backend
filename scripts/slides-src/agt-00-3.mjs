/** agt-00-3 — AI Agents & LLM Evaluation 0.3 "The same night, again and again". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-0-3.mjs (dùng chung với video agt2-0-3). */
import { meta, canh } from './_aic-cam/bai/agt2-0-3.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-00-3', code: 'AGT 0.3', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "What an agent actually is", bai: '0.3', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
