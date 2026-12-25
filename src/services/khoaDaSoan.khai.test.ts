/**
 * Khoá tự khai "đang soạn" (content/courses/_dang-soan.json) phải khớp nội dung thật.
 *   npx tsx --test src/services/khoaDaSoan.khai.test.ts
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { khaiDangSoan, laBaiDaSoan, laDangSoan } from './khoaDaSoan.js';

const KHAI = JSON.parse(fs.readFileSync('content/courses/_dang-soan.json', 'utf8')) as Record<string, string>;
const LA_DE_CUONG = /This lesson is being written/;
/**
 * Đo 25/12/2026: bảy khoá quá 20% bài đã soạn nên KHÔNG mang nhãn, dù còn chương toàn đề cương. Gắn nhãn cho chúng là đổi thứ người học
 * thấy, chủ trang quyết: muốn gắn thì chuyển tên sang _dang-soan.json, soạn xong thì xoá dòng ở đây. Khoá MỚI rơi vào cảnh này thì đỏ.
 */
const CHO_QUYET: Record<string, string> = {
  'cloud-aws': '25 bài chữ là đề cương, cả 25 đã có video', kafka: '40/52 bài đề cương', 'nang-cap-ban-than': 'khoá riêng, 4 bài',
  'performance-load-testing': '50/78 bài đề cương', 'software-architecture': '30/92', 'system-design': '14/76', 'van-hanh-he-thong-lon': '51/69',
};

it('khoá tự khai thì còn nhãn dù quá 20%; khoá khác theo tỉ lệ như cũ; không có số liệu ⇒ không đoán', () => {
  assert.equal(khaiDangSoan('fastapi'), 'fastapi' in KHAI);
  assert.equal(khaiDangSoan('khong-co-khoa-nay'), false);
  assert.equal(khaiDangSoan('constructor'), false);
  assert.equal(laDangSoan({ soBai: 88, soBaiDaSoan: 60, khai: true }), true);
  assert.equal(laDangSoan({ soBai: 88, soBaiDaSoan: 60, khai: false }), false);
  assert.equal(laDangSoan({ soBai: 0, soBaiDaSoan: 0, khai: true }), false);
});

it('khai đúng lúc: còn chương đề cương thì khai, soạn đủ thì xoá tên', async () => {
  const loi: string[] = []; const co = new Set<string>();
  for (const f of fs.readdirSync('content/courses').filter((x) => x.endsWith('.mjs') && !x.startsWith('_'))) {
    const m = (await import(pathToFileURL(path.resolve('content/courses', f)).href)).default as { course?: { slug: string }; sections?: Array<{ title: string; lessons: Array<{ content?: string | null }> }> } | undefined;
    if (!m?.course) continue;
    const { slug } = m.course; co.add(slug);
    const bai = (m.sections ?? []).flatMap((s) => s.lessons);
    const deCuong = bai.filter((b) => LA_DE_CUONG.test(b.content ?? '') && (b.content ?? '').length < 12000);
    const chuong = (m.sections ?? []).filter((s) => s.lessons.length && s.lessons.every((b) => deCuong.includes(b))).length;
    const theoTiLe = laDangSoan({ soBai: bai.length, soBaiDaSoan: bai.filter((b) => laBaiDaSoan(b)).length });
    if (slug in KHAI && !deCuong.length) loi.push(`${slug}: đã soạn đủ, xoá khỏi _dang-soan.json`);
    const thieuNhan = chuong > 0 && !theoTiLe && !(slug in KHAI);
    if (slug in CHO_QUYET && !thieuNhan) loi.push(`${slug}: không còn trong cảnh chờ quyết, xoá khỏi CHO_QUYET`);
    if (thieuNhan && !(slug in CHO_QUYET)) loi.push(`${slug}: còn ${chuong} chương đề cương mà không mang nhãn, thêm vào _dang-soan.json`);
  }
  for (const s of Object.keys(KHAI)) if (!co.has(s)) loi.push(`${s}: khai mà không có khoá này`);
  assert.deepEqual(loi, []);
});
