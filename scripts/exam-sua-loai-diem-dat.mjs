#!/usr/bin/env node
/**
 * Sửa dữ liệu phòng thi: loại đề (EX-01) và điểm đạt (EX-07).
 *
 *   node scripts/exam-sua-loai-diem-dat.mjs --thu                       # chỉ in, không ghi (mặc định)
 *   node scripts/exam-sua-loai-diem-dat.mjs --thu --tu-api exams.json   # lập danh sách từ GET /api/v1/exams, không cần CSDL
 *   node scripts/exam-sua-loai-diem-dat.mjs --ghi --sao-luu <tệp.json>  # sao lưu giá trị cũ rồi mới ghi, trong một giao dịch
 *   node scripts/exam-sua-loai-diem-dat.mjs --tra-lai <tệp.json>        # trả về đúng giá trị đã sao lưu
 *   thêm --md <tệp.md> để xuất bảng cho người xem
 *
 * Chỉ đổi ba cột của bảng exams: kind, pe_type, pass_mark. Không đụng câu hỏi, lượt thi, sổ tay, bình luận.
 * Bỏ qua (in ở phần ngoại lệ) đề nào đổi xong sẽ trùng (môn, FE, mã) với một đề FE đang có.
 */
import fs from 'node:fs';
import { diemDat, laFeLuuNhamPe } from './_exam-loai.mjs';

const arg = (n) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : undefined; };
const GHI = process.argv.includes('--ghi'); const API = arg('--tu-api'); const SAO = arg('--sao-luu'); const TRA = arg('--tra-lai');
if (GHI && !SAO) { console.error('--ghi cần --sao-luu <tệp.json>'); process.exit(2); }
if (GHI && fs.existsSync(SAO)) { console.error(`Tệp sao lưu ${SAO} đã có, chọn tên khác (không ghi đè bản sao lưu).`); process.exit(2); }

let prisma = null;
const db = async () => (prisma ??= new (await import('@prisma/client')).PrismaClient());

async function docDe() {
  if (API) {
    return JSON.parse(fs.readFileSync(API, 'utf8')).data.map((e) => ({
      id: e.id, courseId: e.courseId, mon: e.course?.courseCode ?? e.course?.slug ?? String(e.courseId), kind: e.kind, peType: e.peType, code: e.code,
      title: e.title, tong: Number(e.totalPoints), dat: Number(e.passMark), soCau: e.questionCount, dang: true,
    }));
  }
  const p = await db();
  const ds = await p.exam.findMany({
    select: { id: true, courseId: true, kind: true, peType: true, code: true, title: true, totalPoints: true, passMark: true, isPublished: true, _count: { select: { questions: true } }, course: { select: { courseCode: true, slug: true } } },
    orderBy: { id: 'asc' },
  });
  return ds.map((e) => ({
    id: e.id, courseId: e.courseId, mon: e.course.courseCode ?? e.course.slug, kind: e.kind, peType: e.peType, code: e.code, title: e.title,
    tong: Number(e.totalPoints), dat: Number(e.passMark), soCau: e._count.questions, dang: e.isPublished,
  }));
}

export function lapDanhSach(ds) {
  const coFe = new Set(ds.filter((e) => e.kind === 'FE').map((e) => `${e.courseId}|${e.code ?? ''}`));
  const doi = []; const ngoaiLe = [];
  for (const e of ds) {
    if (String(e.code ?? '').startsWith('__MOCK_')) continue;
    const moi = {};
    if (laFeLuuNhamPe(e)) {
      if (coFe.has(`${e.courseId}|${e.code ?? ''}`)) ngoaiLe.push({ ...e, lyDo: 'đã có một đề FE cùng mã trong môn (bản ảnh cũ)' });
      else { moi.kind = 'FE'; moi.peType = null; }
    } else if (e.kind === 'PE' && /(^|-)(FE|READING|WRITING|LISTENING)/i.test(e.code ?? '')) ngoaiLe.push({ ...e, lyDo: 'mã có cả PE: đề thực hành thi lại, giữ là PE' });
    const chuan = diemDat(e.tong);
    if (e.dat !== chuan) moi.dat = chuan;
    if (Object.keys(moi).length) doi.push({ ...e, moi });
  }
  return { doi, ngoaiLe };
}

async function chinh() {
  if (TRA) {
    const cu = JSON.parse(fs.readFileSync(TRA, 'utf8')); const p = await db();
    await p.$transaction(cu.de.map((e) => p.exam.update({ where: { id: e.id }, data: { kind: e.kind, peType: e.peType, passMark: e.dat } })), { timeout: 120_000 });
    console.log(`Đã trả lại ${cu.de.length} đề theo ${TRA}`); return;
  }
  const ds = await docDe();
  const { doi, ngoaiLe } = lapDanhSach(ds);
  const loai = doi.filter((x) => x.moi.kind); const dat = doi.filter((x) => x.moi.dat != null);
  console.log(`${ds.length} đề · đổi loại PE → FE: ${loai.length} · đổi điểm đạt: ${dat.length} · ngoại lệ: ${ngoaiLe.length}`);
  const nhom = {}; for (const x of dat) { const k = `${x.kind}, thang ${x.tong}: đạt từ ${x.dat} → ${x.moi.dat}`; nhom[k] = (nhom[k] ?? 0) + 1; }
  for (const [k, n] of Object.entries(nhom).sort((a, b) => b[1] - a[1])) console.log(`  ${n} đề ${k}`);
  for (const x of ngoaiLe) console.log(`  – ${x.mon} ${x.code} (#${x.id}, ${x.soCau} câu): ${x.lyDo}`);
  if (arg('--md')) fs.writeFileSync(arg('--md'), bangMd(ds, doi, ngoaiLe, nhom));
  if (!GHI) { console.log('Chỉ xem (--thu). Chưa ghi gì.'); return; }
  fs.writeFileSync(SAO, JSON.stringify({ luc: new Date().toISOString(), de: doi.map(({ id, kind, peType, dat: d }) => ({ id, kind, peType, dat: d })) }));
  const p = await db();
  await p.$transaction(async (tx) => {
    for (const x of doi) await tx.exam.update({ where: { id: x.id }, data: { ...(x.moi.kind ? { kind: 'FE', peType: null } : {}), ...(x.moi.dat != null ? { passMark: x.moi.dat } : {}) } });
  }, { timeout: 180_000 });
  console.log(`Đã ghi ${doi.length} đề. Trả lại: node scripts/exam-sua-loai-diem-dat.mjs --tra-lai ${SAO}`);
}

function bangMd(ds, doi, ngoaiLe, nhom) {
  const loai = doi.filter((x) => x.moi.kind); const dat = doi.filter((x) => x.moi.dat != null);
  const theoMon = new Map(); for (const x of loai) (theoMon.get(x.mon) ?? theoMon.set(x.mon, []).get(x.mon)).push(x);
  const datMon = new Map(); for (const x of dat) { const k = x.mon; const a = datMon.get(k) ?? { n: 0, cu: new Set(), moi: new Set() }; a.n += 1; a.cu.add(x.dat); a.moi.add(x.moi.dat); datMon.set(k, a); }
  return `# Phòng thi: dữ liệu sẽ đổi khi bạn đồng ý

Lập từ ${ds.length} đề đang công khai trên web. **Chưa ghi gì vào web.** Có bản sao lưu và lệnh trả lại như cũ.

| Việc | Số đề |
|---|---|
| Đổi loại từ Thực hành (PE) sang Cuối kỳ (FE) | ${loai.length} |
| Đổi điểm đạt về 5,0 (thang khác 10 thì một nửa) | ${dat.length} |
| Giữ nguyên, cần bạn biết | ${ngoaiLe.length} |

Bản web mới đã tự hiểu đúng loại đề và điểm đạt dù chưa đổi dữ liệu. Đổi để dữ liệu sạch và các báo cáo khác đếm đúng.
Không đụng câu hỏi, lượt thi, sổ tay hay bình luận. Lượt thi cũ đã "đạt" ở mức 4 vẫn giữ là đạt.

## Điểm đạt

| Nhóm | Số đề |
|---|---|
${Object.entries(nhom).sort((a, b) => b[1] - a[1]).map(([k, n]) => `| ${k} | ${n} |`).join('\n')}

## Giữ là Thực hành dù mã có chữ FE

| Môn | Mã đề | Số trang | Lý do |
|---|---|---|---|
${ngoaiLe.map((x) => `| ${x.mon} | ${x.code} (#${x.id}) | ${x.soCau} | ${x.lyDo} |`).join('\n')}

## Đổi loại PE sang FE, theo môn

| Môn | Số đề | Mã đề |
|---|---|---|
${[...theoMon].sort((a, b) => a[0].localeCompare(b[0])).map(([m, x]) => `| ${m} | ${x.length} | ${x.map((e) => `${e.code} (#${e.id})`).join(', ')} |`).join('\n')}

## Đổi điểm đạt, theo môn

| Môn | Số đề | Đang là | Đổi thành |
|---|---|---|---|
${[...datMon].sort((a, b) => a[0].localeCompare(b[0])).map(([m, a]) => `| ${m} | ${a.n} | ${[...a.cu].join(', ')} | ${[...a.moi].join(', ')} |`).join('\n')}
`;
}

if (process.argv[1]?.endsWith('exam-sua-loai-diem-dat.mjs')) chinh().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma?.$disconnect());
