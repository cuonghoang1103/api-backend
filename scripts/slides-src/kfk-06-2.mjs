/** kfk-06-2 — Apache Kafka 6.2 "Ten calls in one second". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/kfk2-6-2.mjs (dùng chung với video kfk2-6-2). */
import { meta, canh } from './_aic-cam/bai/kfk2-6-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'kfk-06-2', code: 'KFK 6.2', title: meta.en, sub: 'Apache Kafka' };
export const slides = lamBo({ khoa: 'Apache Kafka', duong: 'courses/kafka', chuong: "Spring Boot and Node.js", bai: '6.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
