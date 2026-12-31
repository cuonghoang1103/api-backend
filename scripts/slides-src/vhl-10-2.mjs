/** vhl-10-2 — Operating at Scale 10.2 "Major PostgreSQL upgrades: pg_upgrade --check and --link, and logical replication for near-zero downtime". Khuôn cam (01/01/2027), nội dung ở _aic-cam/bai/vhl2-10-2.mjs (dùng chung với video vhl2-10-2). */
import { meta, canh } from './_aic-cam/bai/vhl2-10-2.mjs'; import { lamBo } from './_aic-cam/khuon.mjs';
export const deck = { key: 'vhl-10-2', code: 'VHL 10.2', title: meta.en, sub: 'Operating at Scale' };
export const slides = lamBo({ khoa: 'Operating at Scale', duong: 'courses/van-hanh-he-thong-lon', chuong: "Upgrades and maintenance", bai: '10.2', chang: meta.bar }, canh.map((c) => c.slide)).map((s) => ({ ...s, body: '<style>.slide>.bar,.slide>.hd,.slide>h1,.slide>.ft{display:none}</style>' + s.body })); // khuôn tự vẽ đủ khung
