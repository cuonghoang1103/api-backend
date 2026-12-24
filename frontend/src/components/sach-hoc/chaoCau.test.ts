import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { boHinh, choDoc, loiChao, loiChuoi, loiTienDo, type Chuoi } from './chaoCau';

const c = (chuoi: number, da: boolean): Chuoi => ({ chuoi, kyLuc: 9, tongNgay: 3, daHocHomNay: da, ngay: [] });
const moiCau = (nn: 'ja' | 'zh') => [...[8, 14, 20].map((g) => loiChao(nn, g)), loiChuoi(nn, c(0, false)), loiChuoi(nn, c(12, false)), loiChuoi(nn, c(12, true)), loiTienDo(nn, 3, 1331)].map((x) => x.noi);
test('màn chào: chữ Nhật, Trung chỉ xuống dòng ở ranh giới cụm; trợ từ và dấu câu không đứng đầu dòng', () => {
  for (const nn of ['ja', 'zh'] as const) for (const x of moiCau(nn)) { const cum = x.split('|'); assert.ok(cum.length > 2, x); for (const k of cum.slice(1)) assert.doesNotMatch(k, /^(?:[、。！？，了吧]|[はもをがにでへと](?![ぁ-ん]))/, `${k} · ${x}`); assert.ok(cum.every((k) => [...k].length <= 11), x); assert.ok(!choDoc(x).includes('|')); }
  assert.match(choDoc(loiChao('ja', 14).noi), /今日も一緒に/);
});
test('tên bài bỏ hình biểu tượng ở đầu', () => { assert.equal(boHinh('🖼️ Từ vựng bằng hình'), 'Từ vựng bằng hình'); assert.equal(boHinh('Bài 1 はじめまして'), 'Bài 1 はじめまして'); });
test('nhân vật lớn là CuongMini, không còn kéo theo three.js', () => {
  const g = 'frontend/src/components/'; assert.ok(!existsSync(g + 'sach-hoc/goi/sanKhau3D.ts') && !existsSync(g + 'academy/RobotAI.tsx')); const s = readFileSync(g + 'sach-hoc/goi/NhanVat3D.tsx', 'utf8'); assert.match(s, /CuongMiniRobot/); assert.doesNotMatch(s, /from 'three|import\('three/);
  for (const f of ['ChaoBuoiSang', 'GoiGiaSu']) assert.match(readFileSync(`${g}sach-hoc/${f}.tsx`, 'utf8'), /useManDay\(\)/, f);
});
