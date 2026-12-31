/** kfk-00-1 — Apache Kafka 0.1 "A ticket machine, a loudspeaker, a book". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/kfk2-0-1.mjs (dùng chung với video kfk2-0-1). */
import { meta, canh } from './_aic-cam/bai/kfk2-0-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'kfk-00-1', code: 'KFK 0.1', title: meta.en, sub: 'Apache Kafka' };
export const slides = lamBo({ khoa: 'Apache Kafka', duong: 'courses/kafka', chuong: "Why Kafka exists", bai: '0.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
