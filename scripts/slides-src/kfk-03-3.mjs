/** kfk-03-3 — Apache Kafka 3.3 "Save before or after the boss?". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/kfk2-3-3.mjs (dùng chung với video kfk2-3-3). */
import { meta, canh } from './_aic-cam/bai/kfk2-3-3.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'kfk-03-3', code: 'KFK 3.3', title: meta.en, sub: 'Apache Kafka' };
export const slides = lamBo({ khoa: 'Apache Kafka', duong: 'courses/kafka', chuong: "Consumers and consumer groups", bai: '3.3', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
