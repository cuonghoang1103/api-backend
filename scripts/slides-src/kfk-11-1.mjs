/** kfk-11-1 — Apache Kafka 11.1 "Four people, one shop". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/kfk2-11-1.mjs (dùng chung với video kfk2-11-1). */
import { meta, canh } from './_aic-cam/bai/kfk2-11-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'kfk-11-1', code: 'KFK 11.1', title: meta.en, sub: 'Apache Kafka' };
export const slides = lamBo({ khoa: 'Apache Kafka', duong: 'courses/kafka', chuong: "Capstone: an order system", bai: '11.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
