/** kfk-08-2 — Apache Kafka 8.2 "Counting by the clock". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/kfk2-8-2.mjs (dùng chung với video kfk2-8-2). */
import { meta, canh } from './_aic-cam/bai/kfk2-8-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'kfk-08-2', code: 'KFK 8.2', title: meta.en, sub: 'Apache Kafka' };
export const slides = lamBo({ khoa: 'Apache Kafka', duong: 'courses/kafka', chuong: "Stream processing", bai: '8.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
