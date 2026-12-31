/** agt-00-9 — AI Agents & LLM Evaluation 0.9 "Four ways an agent causes damage". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/agt2-0-9.mjs (dùng chung với video agt2-0-9). */
import { meta, canh } from './_aic-cam/bai/agt2-0-9.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'agt-00-9', code: 'AGT 0.9', title: meta.en, sub: 'AI Agents & LLM Evaluation' };
export const slides = lamBo({ khoa: 'AI Agents & LLM Evaluation', duong: 'courses/ai-agents', chuong: "What an agent actually is", bai: '0.9', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
