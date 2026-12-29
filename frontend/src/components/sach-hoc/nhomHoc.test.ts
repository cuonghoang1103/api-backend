/**
 * Nhóm học mỗi bài (đặc tả chung web + iOS, 29/11/2026).
 *   node --experimental-strip-types --no-warnings --test src/components/sach-hoc/nhomHoc.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
// @ts-expect-error — Node chạy thẳng tệp .ts (strip-types) nên phải ghi đuôi .ts; tsc của Next không cho.
import { khongLapNhan, mucHocTiep, xepNhomHoc } from './nhomHoc.ts';
// @ts-expect-error — như trên.
import { NHOM_HOC_DEKIRU, ganNhomHocDekiru, nhomCuaMuc } from '../../app/language/[code]/dekiru/nhomHoc.ts';

type L = { id: string; kind: string; title: string; goal: string; minutes: number; ready?: boolean };
const l = (id: string, kind = 'review'): L => ({ id, kind, title: id, goal: '', minutes: 10, ready: true });
const khoa = { ds: NHOM_HOC_DEKIRU, gan: ganNhomHocDekiru } as never;
const ready = (x: { ready?: boolean }) => x.ready !== false;

test('ánh xạ id Dekiru theo đặc tả', () => {
  const ca: [string, string][] = [
    ['s113-b1-00-doc-truoc', 'bat-dau'], ['lt-b1-lo-trinh', 'bat-dau'], ['s113-b1-03-truong-nghe', 'tren-lop'],
    ['s113-slide-b1-slot-07-x', 'tren-lop'], ['b1-buoi-slide-2', 'tren-lop'], ['b1-tu-vung', 'tu-vung'], ['b1-hinh-tu', 'tu-vung'],
    ['lt-b1-tu-vung', 'tu-vung'], ['b1-kanji', 'chu-han'], ['b1-han-lop', 'chu-han'], ['lt-b1-chu-han', 'chu-han'], ['b1-tap-viet', 'chu-han'],
    ['b1-ngu-phap', 'ngu-phap'], ['lt-b1-ngu-phap-tron', 'ngu-phap'], ['b1-hoi-thoai', 'hoi-thoai'], ['lt-b1-hoi-thoai', 'hoi-thoai'],
    ['b1-doc-to', 'hoi-thoai'], ['b1-nghe', 'nghe'], ['lt-b1-nghe', 'nghe'], ['lt-b1-doc-hieu', 'doc'], ['b1-noi', 'noi-viet'],
    ['lt-b1-noi-viet', 'noi-viet'], ['b1-luyen-cau', 'noi-viet'], ['b1-luyen-nho', 'on-tap'], ['b1-bai-tap', 'on-tap'],
    ['lt-b1-de-tong-hop', 'on-tap'], ['slide-tong-hop-b1', 'on-tap'], ['b1-sach', 'theo-sach'],
  ];
  for (const [id, nhom] of ca) assert.equal(nhomCuaMuc({ id, kind: 'review' }).nhom, nhom, id);
});

test('thứ tự trong nhóm: tổng quan → 1 → 2 → 3 → trộn; Buổi 1 → 6; từ vựng → hình → luyện thêm', () => {
  const ls = ['lt-b1-ngu-phap-tron', 'lt-b1-ngu-phap-2', 'b1-ngu-phap', 'lt-b1-ngu-phap-1', 'lt-b1-ngu-phap-3',
    's113-b1-06-x', 's113-b1-01-x', 'lt-b1-tu-vung', 'b1-hinh-tu', 'b1-tu-vung'].map((id) => l(id));
  const g = xepNhomHoc(ls as never, khoa)!;
  const ten = (id: string) => g.find((x) => x.nhom.id === id)!.lessons.map((x) => x.id);
  assert.deepEqual(ten('ngu-phap'), ['b1-ngu-phap', 'lt-b1-ngu-phap-1', 'lt-b1-ngu-phap-2', 'lt-b1-ngu-phap-3', 'lt-b1-ngu-phap-tron']);
  assert.deepEqual(ten('tren-lop'), ['s113-b1-01-x', 's113-b1-06-x']);
  assert.deepEqual(ten('tu-vung'), ['b1-tu-vung', 'b1-hinh-tu', 'lt-b1-tu-vung']);
  assert.deepEqual(g.map((x) => x.nhom.id), ['tren-lop', 'tu-vung', 'ngu-phap']);
});

test('nhomHoc lạ ⇒ nhóm cuối, không mất mục; không gán ⇒ null (phẳng)', () => {
  const k2 = { ds: NHOM_HOC_DEKIRU, gan: () => ({ a: { nhomHoc: 'la-hoac', thuTuHoc: 1 }, b: { nhomHoc: 'tu-vung', thuTuHoc: 1 } }) } as never;
  const g = xepNhomHoc([l('a'), l('b')] as never, k2)!;
  assert.deepEqual(g.map((x) => x.lessons[0].id), ['b', 'a']);
  assert.equal(xepNhomHoc([l('a')] as never, { ds: NHOM_HOC_DEKIRU, gan: () => null } as never), null);
  assert.equal(xepNhomHoc([l('a')] as never, undefined), null);
});

test('Học tiếp = mục chưa xong đầu tiên theo nhóm', () => {
  const g = xepNhomHoc(['b1-sach', 'b1-tu-vung', 'b1-hinh-tu', 'b1-ngu-phap'].map((id) => l(id)) as never, khoa)!;
  assert.equal(mucHocTiep(g, [], ready)!.lesson.id, 'b1-tu-vung');
  assert.equal(mucHocTiep(g, ['b1-tu-vung'], ready)!.lesson.id, 'b1-hinh-tu');
  assert.equal(mucHocTiep(g, ['b1-tu-vung', 'b1-hinh-tu', 'b1-ngu-phap'], ready)!.lesson.id, 'b1-sach');
  assert.equal(mucHocTiep(g, ['b1-tu-vung', 'b1-hinh-tu', 'b1-ngu-phap', 'b1-sach'], ready), null);
});

test('ô Học tiếp không ghi nhãn hai lần', () => {
  assert.equal(khongLapNhan('Bắt đầu', 'Bắt đầu: từ câu đơn tới nói liền một phút'), '');
  assert.equal(khongLapNhan('Bắt đầu', 'Bắt đầu tại đây'), '');
  assert.equal(khongLapNhan('Nghe', 'mười giây đầu nói gì?'), 'Nghe: ');
});

test('thanh nghe dính đáy thì robot nổi đứng cao hơn thanh, ở cả bài đọc, bài nghe và podcast', () => {
  const goc = path.join(import.meta.dirname, '../../app');
  assert.match(readFileSync(path.join(goc, 'ui-v2.css'), 'utf8'), /html\.ui-v2\.co-thanh-nghe body \.ai-robot-fab \{\s*bottom:/);
  for (const t of ['reading/BaiDoc.tsx', 'listening/HoiThoai.tsx', 'podcast/[id]/page.tsx']) {
    assert.match(readFileSync(path.join(goc, 'language/[code]', t), 'utf8'), /\.playBar\}><BaoThanhNghe \/>/, t);
  }
});
