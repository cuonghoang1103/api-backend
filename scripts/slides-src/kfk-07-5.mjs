/** kfk-07-5 — Apache Kafka 7.5 "The plumber". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/kfk2-7-5.mjs (dùng chung với video kfk2-7-5). */
import { meta, canh } from './_aic-cam/bai/kfk2-7-5.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'kfk-07-5', code: 'KFK 7.5', title: meta.en, sub: 'Apache Kafka' };
export const slides = lamBo({ khoa: 'Apache Kafka', duong: 'courses/kafka', chuong: "Kafka Connect and CDC", bai: '7.5', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
