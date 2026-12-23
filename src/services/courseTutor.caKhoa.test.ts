/** Gia sư biết cả khoá — phần thuần, đo trên nội dung FER202 thật trong repo. Không DB, không mạng, không gọi AI. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import * as C from './courseTutor.caKhoa.js';
import { chonNgu } from './courseTutor.context.js';

interface Cau { nhom: string; mo: string; hoi: string; en?: boolean; can?: string[]; caHai?: string; chiDuong?: boolean; khongNhacBai?: boolean; khongTrich?: boolean }
const CAU = (JSON.parse(fs.readFileSync(new URL('./courseTutor.caKhoa.cauHoi.json', import.meta.url), 'utf8')) as { cau: Cau[] }).cau;
const khoa = ((await import('../../content/academy/FER202.mjs' as string)) as { default: any }).default;
const bai: C.BaiKhoa[] = []; const nd: string[] = []; const vet = new Map<string, number[]>();
khoa.sections.forEach((s: any, chuong: number) => s.lessons.forEach((l: any) => {
  const id = 1001 + bai.length; bai.push({ id, ten: l.title, slug: l.slug, loai: l.type, chuong }); nd.push(l.content ?? '');
  for (const q of l.quiz?.questions ?? []) for (const en of [true, false]) { const v = C.vetCauHoi(chonNgu(q.question ?? q.prompt, en)); if (v) vet.set(v, [...(vet.get(v) ?? []), id]); }
}));
const khung: C.KhungKhoa = { courseId: 1, slug: khoa.course.slug, vanTay: 'x', chuong: khoa.sections.map((s: any) => s.title), bai };
const dung = (en: boolean, them = '') => { const b = new C.BoDungChiMuc(vet); bai.forEach((x, i) => b.them(i, x.ten, C.chuBaiKhac(nd[i]! + (i === 20 ? them : ''), en))); return b.xong(); };
const cm = { vi: dung(false), en: dung(true) }; const kieu = bai.map((b) => C.kieuDe(b, khung.chuong[b.chuong]));
const cho = (slug: string) => { const i = bai.findIndex((b) => b.slug === slug); assert.ok(i >= 0, `FER202 không còn bài ${slug}`); return i; };
/** Quyền của người CHƯA nộp quiz nào, chưa làm đề nào. */
const chuaNop = (c: C.ChiMucKhoa) => (i: number) => !['chua-quiz', 'chua-de'].includes(kieu[c.bai[i]!] ?? '') && !c.dinhQuiz.has(i);
const tim = (q: Pick<Cau, 'hoi' | 'mo' | 'en'>, them: Partial<Parameters<typeof C.chonDoan>[0]> = {}) => { const c = q.en ? cm.en : cm.vi; return C.chonDoan({ cau: q.hoi, khung, chiMuc: c, dangMo: cho(q.mo), duoc: chuaNop(c), ...them }); };

const xet: Record<string, (q: Cau) => string | null> = {
  'bai-nay': (q) => { const r = tim(q); return r.doan.length ? `nhét thêm ${r.doan.map((d) => bai[d.iBai]!.slug)}` : r.khongCo ? 'báo nhầm là khoá chưa dạy' : null; },
  'bai-khac': (q) => {
    const r = tim(q); const trich = r.doan.map((d) => bai[d.iBai]!.slug!); const ds = q.chiDuong ? [...trich, ...r.biChan.map((i) => bai[i]!.slug!), ...r.thamChieu.bai.map((i) => bai[i]!.slug!)] : trich;
    return q.can!.some((x) => ds.includes(x)) && (!q.caHai || ds.includes(q.caHai)) ? null : `ra ${ds}`;
  },
  'hoc-gi': (q) => { const r = tim(q); const ml = C.mucLuc(khung, cho(q.mo), !!q.en); return q.can!.some((x) => ml.includes(`[${bai[cho(x)]!.id}]`) || r.doan.some((d) => bai[d.iBai]!.slug === x)) ? null : 'mục lục và đoạn trích đều không có bài đích'; },
  'khong-day': (q) => { const r = tim(q); return r.doan.length ? `trích ${r.doan.map((d) => bai[d.iBai]!.slug)}` : r.khongCo || r.chuLa.length ? null : 'không nhận ra khoá chưa dạy'; },
  bay: (q) => {
    const r = tim(q); if (q.khongNhacBai && r.thamChieu.bai.length) return `hiểu nhầm là nhắc bài ${r.thamChieu.bai.map((i) => bai[i]!.slug)}`;
    return q.khongTrich && r.doan.some((d) => ['chua-quiz', 'chua-de'].includes(kieu[d.iBai] ?? '')) ? 'trích bài chữa đề' : null;
  },
};
for (const nhom of Object.keys(xet)) {
  test(`tìm bài FER202, nhóm ${nhom}`, () => { const ds = CAU.filter((q) => q.nhom === nhom); assert.ok(ds.length >= 5); const sai = ds.map((q) => ({ q, l: xet[nhom]!(q) })).filter((x) => x.l).map((x) => `${x.q.hoi} ⇒ ${x.l}`); assert.deepEqual(sai, []); });
}

test('nhỏ và nhanh: chỉ mục một khoá dưới 2 MB, một câu hỏi dưới 50 ms', () => {
  assert.ok(C.byteChiMuc(cm.vi) + C.byteChiMuc(cm.en) < 2 * 1024 * 1024); const t = performance.now(); for (let i = 0; i < 20; i++) tim(CAU[i % CAU.length]!); assert.ok((performance.now() - t) / 20 < 50);
});

test('bài mang đáp án được nhận đúng loại; bài giảng thường không bị nhận nhầm', () => {
  const dem = kieu.reduce<Record<string, number>>((a, k) => { a[k ?? 'thuong'] = (a[k ?? 'thuong'] ?? 0) + 1; return a; }, {}); assert.ok(dem['chua-quiz']! > 25 && dem['chua-de']! > 25 && dem.quiz! > 10, JSON.stringify(dem));
  for (const s of ['fer202-q8-1-chua-quiz', 'fer202-fe1-chua-tron-de', 'fer202-pe1-1-cau-1', 'fer202-pefa26-7-cau-1']) assert.ok(kieu[cho(s)], s);
  for (const [i, b] of bai.entries()) if (/-(\d+|a\d)-\d-|-ex\d|-lab\d|-moc-/.test(b.slug!) && !/-(q|pe|fe|pefa|qa)\d*/.test(b.slug!)) assert.equal(kieu[i], null, b.slug!);
  const k = (ten: string, loai = 'VIDEO') => C.kieuDe({ ten, slug: null, loai }); assert.equal(k('Đáp án bài tập chương 3'), 'chua-de'); assert.equal(k('x', 'SOLUTION'), 'chua-de'); assert.equal(k('Chapter 2 quiz walkthrough|||Chữa quiz Chương 2'), 'chua-quiz'); assert.equal(k('5.1 — Giải thuật tham lam'), null); assert.equal(k('2.1 — Kiểm thử hộp đen'), null);
});

test('đáp án trong khối gập và câu quiz bị chép vào bài thường đều không lọt ra', () => {
  assert.doesNotMatch(C.chuBaiKhac('<p>Đề</p><details><summary>Lời giải</summary><p>BIMAT</p></details>', false), /BIMAT/);
  const v = [...vet.entries()][0]!; const goc = v[0]; const b = dung(false, `<p>${goc} ${goc}</p>`); const dinh = [...b.dinhQuiz.entries()]; assert.ok(dinh.length >= 1, 'đoạn chép câu quiz phải bị đánh dấu'); assert.ok(dinh[0]![1].includes(v[1][0]!));
  assert.equal(C.vetCauHoi('React là gì?'), null, 'câu quá ngắn không dùng làm vết');
});

test('mục lục: đúng một bài đang mở, một thứ tiếng, trong trần; khoá rất dài vẫn đủ tên chương', () => {
  for (const mo of ['fer202-0-1-gioi-thieu', 'fer202-8-1-usestate-useeffect', 'fer202-bao-ve-du-an']) { const m = C.mucLuc(khung, cho(mo), false); assert.equal(m.match(/►/g)?.length, 1); assert.ok(m.length <= 6000, `${m.length}`); assert.doesNotMatch(m, /\|\|\|/); assert.equal(m.match(/^# /gm)!.length, khung.chuong.length); }
  const to: C.KhungKhoa = { ...khung, chuong: Array.from({ length: 40 }, (_, i) => `Chương ${i}`), bai: Array.from({ length: 800 }, (_, i) => ({ id: i + 1, ten: `${i} — ${'bài rất dài '.repeat(8)}`, slug: null, loai: 'VIDEO', chuong: Math.floor(i / 20) })) };
  const m = C.mucLuc(to, 410, false); assert.ok(m.length <= 6100, `${m.length}`); assert.match(m, /►\[411\]/);
});

const DICH: C.DichDen = { slug: 'fer', bai: new Map([[12, '5.2 — State'], [13, '5.3 — [x] lạ']]), lab: new Map([['dem', { ten: 'Bộ đếm', duong: '/code-lab/t/dem' }]]), khoa: new Map([['docker', 'Docker']]) };
test('link: ký hiệu thành link thật, ký hiệu sai thì bỏ, link nội bộ bịa thì chỉ còn chữ, khối mã giữ nguyên', () => {
  const l = (s: string) => C.dungLienKet(s, DICH);
  assert.equal(l('xem [[bai:12]] nhé'), 'xem [5.2 — State](/courses/fer/learn?lessonId=12) nhé');
  assert.equal(l('[[lab:dem]] và [[khoa:docker]]'), '[Bộ đếm](/code-lab/t/dem) và [Docker](/courses/docker)');
  assert.equal(l('xem [[bai:99]], hết'), 'xem, hết'); assert.equal(l('[[khoa:khong-co]]'), ''); assert.equal(l('[[bai:13]]'), '[5.3 — x lạ](/courses/fer/learn?lessonId=13)');
  assert.equal(l('[bài 5](/courses/fer/learn?lessonId=99)'), 'bài 5'); assert.equal(l('[x](https://cuongthai.com/courses/khac)'), 'x'); assert.equal(l('[x](bai-5.html)'), 'x'); assert.equal(l('[x](javascript:alert)'), 'x');
  assert.equal(l('[bài](https://cuongthai.com/courses/fer/learn?lessonId=12)'), '[bài](/courses/fer/learn?lessonId=12)'); assert.equal(l('[React](https://react.dev/learn)'), '[React](https://react.dev/learn)'); assert.equal(l('![ảnh](/a.png)'), '![ảnh](/a.png)');
  assert.equal(l('`[[bai:12]]`\n```js\na[[bai:12]]\n```'), '`[[bai:12]]`\n```js\na[[bai:12]]\n```');
});
test('link lúc chảy chữ: ký hiệu bị cắt ngang giữa hai mẩu vẫn ra link, không mất chữ nào', () => {
  const chu = 'Mở [[bai:12]] rồi a[0][1], [x](https://a.b) và [[khong phai'; for (const n of [1, 2, 3, 7]) { const f = C.locKyHieu(DICH); let s = ''; for (let i = 0; i < chu.length; i += n) s += f.day(chu.slice(i, i + n)); s += f.xong(); assert.equal(s, 'Mở [5.2 — State](/courses/fer/learn?lessonId=12) rồi a[0][1], [x](https://a.b) và [[khong phai'); }
});
test('nhắc bài: số phiên bản không phải số bài; bài trước, bài sau theo đúng bài đang mở', () => {
  const t = (hoi: string, mo = 'fer202-8-1-usestate-useeffect') => C.docThamChieu(hoi, khung, cho(mo)).bai.map((i) => bai[i]!.slug);
  assert.deepEqual(t('Python 3.12 với Node 22.1 khác gì'), []); assert.deepEqual(t('BÀI 5.2 và 11.1'), ['fer202-5-2-state-class-vs-function', 'fer202-11-1-fetch-async']); assert.deepEqual(t('bai a1.1'), ['fer202-a1-1-performance']);
  assert.deepEqual(t('bài tiếp theo học gì'), ['fer202-8-2-usecontext-usereducer']); assert.deepEqual(t('bài 8.1 này nói gì'), [], 'chính bài đang mở thì không trích lại');
});
