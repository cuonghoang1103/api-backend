/** kfk-07-4 — Apache Kafka 7.4 "One photo, three people". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/kfk2-7-4.mjs (dùng chung với video kfk2-7-4). */
import { meta, canh } from './_aic-cam/bai/kfk2-7-4.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'kfk-07-4', code: 'KFK 7.4', title: meta.en, sub: 'Apache Kafka' };
export const slides = lamBo({ khoa: 'Apache Kafka', duong: 'courses/kafka', chuong: "Kafka Connect and CDC", bai: '7.4', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
