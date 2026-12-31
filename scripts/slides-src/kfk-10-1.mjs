/** kfk-10-1 — Apache Kafka 10.1 "Six ways to tell the class". Khuôn cam (30/12/2026), nội dung ở _aic-cam/bai/kfk2-10-1.mjs (dùng chung với video kfk2-10-1). */
import { meta, canh } from './_aic-cam/bai/kfk2-10-1.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'kfk-10-1', code: 'KFK 10.1', title: meta.en, sub: 'Apache Kafka' };
export const slides = lamBo({ khoa: 'Apache Kafka', duong: 'courses/kafka', chuong: "Comparisons and interviews", bai: '10.1', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
