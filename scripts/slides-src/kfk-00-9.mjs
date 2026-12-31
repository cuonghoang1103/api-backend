/** kfk-00-9 — Apache Kafka 0.9 "One jammed printer, one long queue". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/kfk2-0-9.mjs (dùng chung với video kfk2-0-9). */
import { meta, canh } from './_aic-cam/bai/kfk2-0-9.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'kfk-00-9', code: 'KFK 0.9', title: meta.en, sub: 'Apache Kafka' };
export const slides = lamBo({ khoa: 'Apache Kafka', duong: 'courses/kafka', chuong: "Why Kafka exists", bai: '0.9', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
