/**
 * Dịch đề cương các bài "Coming soon" sang tiếng Anh → content/courses/_chung/khung-en/<khoá>.json (khung.mjs đọc ở đó).
 *   npx tsx scripts/dich-khung-en.mts --xuat <thư mục>    ghi tệp vào cho bộ dịch: mỗi tệp tối đa 60 bài, kèm lời dặn
 *   npx tsx scripts/dich-khung-en.mts --nhan <thư mục>    nhận *.ra.json, chỉ ghi bài đạt; bài trượt in ra
 *   npx tsx scripts/dich-khung-en.mts --kiem              mọi bài đã dịch phải đủ số ý, không sót chữ Việt
 * Không tự gọi model nào. Bài đã dịch tay không bị ghi đè.
 */
import fs from 'node:fs';
import path from 'node:path';
import { laTiengViet } from '../src/services/course/xemTruoc/rut.ts';

const GOC = path.resolve(import.meta.dirname, '../content/courses');
const EN = path.join(GOC, '_chung/khung-en');
const [lenh, thuMuc] = process.argv.slice(2);
const thoat = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const docEn = (k: string): Record<string, string> => { const f = path.join(EN, `${k}.json`); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; };
const loiCua = (vi: string, en: unknown): string | null => {
  if (typeof en !== 'string' || !en.trim()) return 'trống';
  const a = vi.split(' · '), b = en.split(' · ');
  if (a.length !== b.length) return `${a.length} ý tiếng Việt, ${b.length} ý tiếng Anh`;
  const sot = b.find((x) => laTiengViet(x) || /[ăâđêôơưạảãầấậẩẫằắặẳẵẹẻẽềếệểễịỉĩọỏõồốộổỗờớợởỡụủũừứựửữỳýỵỷỹ]/i.test(x.replace(/Bình|Hà Nội|Việt Nam/g, '')));
  if (sot) return `còn chữ Việt: ${sot}`;
  const so = (s: string) => (s.match(/\d[\d.,]*\d|\d/g) ?? []).map((x) => x.replace(/[.,]/g, '')).sort().join(' ');
  return so(vi) === so(en) ? null : 'số trong hai bản không khớp';
};

const bai: { khoa: string; slug: string; en: string; vi: string; y: string }[] = [];
for (const f of fs.readdirSync(GOC).filter((x) => x.endsWith('.mjs'))) {
  if (!fs.readFileSync(path.join(GOC, f), 'utf8').includes('khung(')) continue;
  const m = await import(path.join(GOC, f));
  for (const c of m.default?.sections ?? []) for (const l of c.lessons) {
    const k = /<h3>Bài này sẽ dạy<\/h3>\s*<ul>(.*?)<\/ul>/s.exec(l.content ?? '');
    if (k) { const [en, vi] = l.title.split('|||'); bai.push({ khoa: f.slice(0, -4), slug: l.slug, en, vi, y: [...k[1].matchAll(/<li>(.*?)<\/li>/gs)].map((x) => thoat(x[1])).join(' · ') }); }
  }
}

if (lenh === '--xuat' && thuMuc) {
  fs.mkdirSync(thuMuc, { recursive: true });
  const con = bai.filter((b) => !docEn(b.khoa)[b.slug]);
  let n = 0;
  for (let i = 0; i < con.length; i += 60) {
    const so = String(++n).padStart(2, '0');
    fs.writeFileSync(path.join(thuMuc, `khung-${so}.vao.json`), JSON.stringify(con.slice(i, i + 60).map((b) => ({ slug: b.slug, course: b.khoa, lesson: b.en, vi: b.y })), null, 1));
  }
  fs.writeFileSync(path.join(thuMuc, 'LOI-DAN.txt'), `Translate the lesson outlines in khung-NN.vao.json into English for a course website.
Write khung-NN.ra.json: one JSON object { "<slug>": "idea 1 · idea 2 · …" } holding every slug of the input file.
Rules:
- Keep the same number of ideas, in the same order, separated by " · ".
- Write short course-outline phrases as a native-speaking teacher would, sentence case, no full stop at the end.
- Keep every number, command, product name, RFC and lesson reference exactly.
- Translate meaning; leave no Vietnamese word. Add nothing that the Vietnamese does not say.
- "Trỏ khoá X" means "Links to the X course". "Liên kết khoá X" means the same.
- No em dashes, no exclamation marks.
`);
  console.log(`${con.length} bài chưa dịch, ${con.reduce((s, b) => s + b.y.split(' · ').length, 0)} ý, ${n} tệp ở ${thuMuc}`);
} else if (lenh === '--nhan' && thuMuc) {
  const theo = new Map(bai.map((b) => [b.slug, b]));
  let dat = 0; const truot: string[] = [];
  const moi: Record<string, Record<string, string>> = {};
  for (const f of fs.readdirSync(thuMuc).filter((x) => x.endsWith('.ra.json')).sort()) {
    for (const [slug, en] of Object.entries(JSON.parse(fs.readFileSync(path.join(thuMuc, f), 'utf8')))) {
      const b = theo.get(slug);
      if (!b) { truot.push(`${f} ${slug}: không có bài này`); continue; }
      if (docEn(b.khoa)[slug]) continue;
      const loi = loiCua(b.y, en);
      if (loi) truot.push(`${slug}: ${loi}`); else { (moi[b.khoa] ??= {})[slug] = (en as string).trim(); dat++; }
    }
  }
  for (const [k, d] of Object.entries(moi)) fs.writeFileSync(path.join(EN, `${k}.json`), `${JSON.stringify({ ...docEn(k), ...d }, null, 1)}\n`);
  console.log(`nhận ${dat} bài, trượt ${truot.length}\n${truot.join('\n')}`);
} else if (lenh === '--kiem') {
  const loi = bai.filter((b) => docEn(b.khoa)[b.slug]).map((b) => [b.slug, loiCua(b.y, docEn(b.khoa)[b.slug])]).filter(([, l]) => l);
  const co = new Set(bai.map((b) => b.slug));
  for (const f of fs.readdirSync(EN)) for (const s of Object.keys(docEn(f.slice(0, -5)))) if (!co.has(s)) loi.push([s, 'không còn bài này trong khung']);
  console.log(`${bai.filter((b) => docEn(b.khoa)[b.slug]).length}/${bai.length} bài có bản Anh, ${loi.length} chỗ sai`);
  for (const l of loi) console.log(l.join(': '));
  process.exitCode = loi.length ? 1 : 0;
} else console.log('dùng: --xuat <thư mục> | --nhan <thư mục> | --kiem');
