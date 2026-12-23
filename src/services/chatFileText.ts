/**
 * Rút CHỮ từ file Excel (.xlsx) và PowerPoint (.pptx) cho AI Chat (27/09/2026).
 *
 * Trước đây AI Chat chỉ đọc PDF/Word/TXT/MD/CSV; người dùng gửi bảng tính hay
 * bài thuyết trình thì bị từ chối ngay ở bước chọn file. Cả hai định dạng đều
 * là ZIP chứa XML ⇒ đọc bằng bộ zip nhỏ của AI Code (có trần giải nén: tệp vài
 * KB có thể nở ra hàng trăm MB), không kéo thêm thư viện Excel nặng nề nào.
 *
 * Mục tiêu là cho MODEL ĐỌC, không phải dựng lại file y hệt: Excel ra dạng
 * CSV từng trang (kèm tên trang), PowerPoint ra chữ từng slide theo thứ tự.
 * Công thức Excel lấy GIÁ TRỊ đã tính lưu trong file (thẻ `<v>`), vì đó là thứ
 * người dùng nhìn thấy.
 */
import { Zip } from './agent/docOffice.js';
import { coHan, QuaHan } from '../utils/coHan.js';
import { khoiXml, thuocTinh, trongThe } from '../utils/xmlTuyenTinh.js';

/** Hạn đọc một tệp. Tệp mẫu lớn nhất của trường (7 MB, nhiều ô trống kẻ khung) mất khoảng một giây. */
const HAN_DOC_MS = 8_000;

/** Trần mỗi trang tính — bảng 50.000 dòng không có ích gì trong một prompt. */
const TRAN_DONG = 400;
const TRAN_COT = 40;

function giaiMaXml(s: string): string {
  return s
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&');
}

/** Toàn bộ chữ trong các thẻ `<t>`/`<a:t>` của một đoạn XML, nối lại. */
function chuTrong(xml: string, the: 't' | 'a:t'): string {
  let ra = '';
  for (const k of khoiXml(xml, the)) if (k.trong) ra += giaiMaXml(k.trong);
  return ra;
}

/** "B12" ⇒ chỉ số cột 1 (0-based). */
function cotCua(ref: string): number {
  const chu = /^[A-Z]+/.exec(ref)?.[0] ?? 'A';
  let n = 0;
  for (const c of chu) n = n * 26 + (c.charCodeAt(0) - 64);
  return n - 1;
}

function oCsv(s: string): string {
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function extractXlsx(buf: Buffer): Promise<{ text: string; pages: number }> {
  const ra = { phan: [] as string[], pages: 0, thieu: false };
  // Prompt chỉ dùng vài trăm dòng đầu mỗi trang, nên tệp lớn hay quá hạn thì trả phần đã đọc, không từ chối cả tệp.
  try { coHan(HAN_DOC_MS, () => docXlsx(buf, ra)); } catch (e) { if (!(e instanceof QuaHan) || !ra.phan.length) throw e; ra.thieu = true; }
  return { text: ra.phan.join('\n\n') + (ra.thieu ? '\n\n[… tệp quá lớn, các trang tính sau chưa đọc]' : ''), pages: ra.pages };
}
export async function extractPptx(buf: Buffer): Promise<{ text: string; pages: number }> { return coHan(HAN_DOC_MS, () => docPptx(buf)); }

function docXlsx(buf: Buffer, ra: { phan: string[]; pages: number; thieu: boolean }): void {
  const zip = new Zip(buf);
  // Bảng chữ dùng chung xếp theo thứ tự xuất hiện, nên phần đầu của nó đủ cho các dòng đầu.
  const sst = zip.docDau('xl/sharedStrings.xml');
  const shared = [...khoiXml(sst?.chu ?? '', 'si')].map((k) => chuTrong(k.trong ?? '', 't'));

  // Tên trang theo thứ tự trong workbook ↔ file sheetN qua quan hệ rId.
  const wb = zip.doc('xl/workbook.xml') ?? '';
  const rels = zip.doc('xl/_rels/workbook.xml.rels') ?? '';
  const dich = new Map<string, string>();
  for (const k of khoiXml(rels, 'Relationship')) { const id = thuocTinh(k.thuoc, 'Id'); const t = thuocTinh(k.thuoc, 'Target'); if (id && t) dich.set(id, t); }
  const trang = [...khoiXml(wb, 'sheet')].map((k) => ({ ten: thuocTinh(k.thuoc, 'name'), rid: thuocTinh(k.thuoc, 'r:id') })).filter((x) => x.ten && x.rid)
    .map((x) => ({ ten: giaiMaXml(x.ten!), file: `xl/${(dich.get(x.rid!) ?? '').replace(/^\/?xl\//, '')}` }));

  ra.pages = trang.length;
  for (const { ten, file } of trang) {
    const muc = zip.docDau(file);
    if (!muc) continue;
    if (muc.cat && !muc.chu) { ra.thieu = true; continue; }
    const xml = muc.chu;
    const dong: string[] = [];
    let soDong = 0;
    let bi_cat = false;
    for (const r of khoiXml(xml, 'row')) {
      if (soDong >= TRAN_DONG) { bi_cat = true; break; }
      const o: string[] = [];
      for (const c of khoiXml(r.trong ?? '', 'c')) {
        const than = c.trong ?? '';
        const ref = /^[A-Z]{1,3}\d{1,7}$/.exec(thuocTinh(c.thuoc, 'r') ?? '')?.[0] ?? '';
        const kieu = thuocTinh(c.thuoc, 't') ?? '';
        // `<v></v>` rỗng (openpyxl ghi thế cho ô công thức chưa tính) = chưa có giá trị.
        const v = trongThe(than, 'v') || undefined;
        let gt = '';
        if (kieu === 's' && v !== undefined) gt = shared[Number(v)] ?? (sst?.cat ? '[…]' : '');
        else if (kieu === 'inlineStr') gt = chuTrong(than, 't');
        else if (v !== undefined) gt = giaiMaXml(v);
        // Ô công thức CHƯA có giá trị đã tính (file do thư viện ghi, chưa mở
        // bằng Excel) ⇒ đưa chính công thức, đừng để ô rỗng như không có gì.
        else {
          const f = trongThe(than, 'f');
          if (f) gt = `=${giaiMaXml(f)}`;
        }
        const cot = ref ? cotCua(ref) : o.length;
        if (cot >= TRAN_COT) continue;
        while (o.length < cot) o.push('');
        o[cot] = gt;
      }
      if (o.some((x) => x !== '')) { dong.push(o.map(oCsv).join(',')); soDong++; }
    }
    if (!dong.length) { if (muc.cat) ra.thieu = true; continue; }
    if (muc.cat) bi_cat = true;
    ra.phan.push(`## Trang tính "${ten}"\n${dong.join('\n')}${bi_cat ? `\n[… chỉ lấy ${soDong} dòng đầu]` : ''}`);
  }
}

function docPptx(buf: Buffer): { text: string; pages: number } {
  const zip = new Zip(buf);
  const doanCua = (xml: string) => [...khoiXml(xml, 'a:p')].map((k) => chuTrong(k.trong ?? '', 'a:t').trim()).filter(Boolean);
  const slide = zip.ten()
    .map((f) => /^ppt\/slides\/slide(\d+)\.xml$/.exec(f))
    .filter((m): m is RegExpExecArray => !!m)
    .map((m) => ({ so: Number(m[1]), file: m[0] }))
    .sort((a, b) => a.so - b.so);
  const phan: string[] = [];
  for (const { so, file } of slide) {
    const xml = zip.doc(file) ?? '';
    // Mỗi đoạn `<a:p>` là một dòng chữ trên slide.
    const doan = doanCua(xml);
    // Ghi chú của người trình bày — lần theo QUAN HỆ của slide, không theo số:
    // `notesSlide1.xml` là ghi chú của slide ĐẦU TIÊN CÓ ghi chú, chưa chắc slide 1.
    const relXml = zip.doc(`ppt/slides/_rels/slide${so}.xml.rels`) ?? '';
    const fileGhi = /Target="\.\.\/notesSlides\/(notesSlide\d+\.xml)"/.exec(relXml)?.[1];
    const ghi = fileGhi ? zip.doc(`ppt/notesSlides/${fileGhi}`) : undefined;
    const ghiChu = ghi ? doanCua(ghi) : [];
    phan.push(`## Slide ${so}\n${doan.join('\n') || '[slide không có chữ — có thể chỉ có hình]'}${ghiChu.length ? `\n(Ghi chú: ${ghiChu.join(' ')})` : ''}`);
  }
  return { text: phan.join('\n\n'), pages: slide.length };
}
