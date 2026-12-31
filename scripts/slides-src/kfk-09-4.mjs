/** kfk-09-4 — Apache Kafka 9.4 "Buy, rent, or call a ride". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/kfk2-9-4.mjs (dùng chung với video kfk2-9-4). */
import { meta, canh } from './_aic-cam/bai/kfk2-9-4.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'kfk-09-4', code: 'KFK 9.4', title: meta.en, sub: 'Apache Kafka' };
export const slides = lamBo({ khoa: 'Apache Kafka', duong: 'courses/kafka', chuong: "Kafka in production", bai: '9.4', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
