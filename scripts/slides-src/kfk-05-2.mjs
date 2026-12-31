/** kfk-05-2 — Apache Kafka 5.2 "How many slices?". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/kfk2-5-2.mjs (dùng chung với video kfk2-5-2). */
import { meta, canh } from './_aic-cam/bai/kfk2-5-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'kfk-05-2', code: 'KFK 5.2', title: meta.en, sub: 'Apache Kafka' };
export const slides = lamBo({ khoa: 'Apache Kafka', duong: 'courses/kafka', chuong: "Designing topics and events", bai: '5.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
