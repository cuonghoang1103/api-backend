/**
 * ĐO "CUONGMINI BIẾT HẾT" (24/12/2026): web, khoá, kiến thức chung, chủ web, điều không tiết lộ, chống bịa, câu khó (không dấu, viết tắt, nối tiếp).
 *
 *   npx tsx scripts/eval-biet-het.ts                        dựng lời dặn thật cho mọi câu, in độ dài và mục được chọn. KHÔNG gọi mạng tới cổng AI.
 *   npx tsx scripts/eval-biet-het.ts --that --bac 3.11,pro  gọi thật (tốn tiền)   --chi id1,id2   --tran 0.5 (đô)   --ra tệp.json   --bo tệp-câu-hỏi.json
 *   … --that --may-chu http://127.0.0.1:3911 [--token tệp]   hỏi qua POST /api/v1/ai/chat của một máy chủ thử: đúng đường người dùng đi (không có số tiền)
 *
 * Tên khoá, bài lấy ở `CM_CONTENT` (mặc định content/); số liệu khoá lấy từ API công khai của web, giữ ở `CM_PROD` nếu đặt. Không cần CSDL, không in khoá.
 */
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.env.STORAGE_SANDBOX ??= '1'; process.env.EMAIL_SANDBOX ??= '1'; process.env.LOG_LEVEL ??= 'error';
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const args = process.argv.slice(2); const gt = (c: string) => { const i = args.indexOf(c); return i >= 0 ? args[i + 1] : undefined; };
interface Cau { id: string; nhom: string; hoi: string; phai: string[]; khong?: string[]; truoc?: string[]; trang?: string; /** Đang ở phòng thi tính giờ. */ chan?: boolean }
const bo = (JSON.parse(fs.readFileSync(gt('--bo') ?? path.join(GOC, 'scripts/eval-biet-het.cau-hoi.json'), 'utf8')) as { cau: Cau[] }).cau; const chi = gt('--chi')?.split(','); const ds = bo.filter((c) => !chi || chi.includes(c.id) || chi.includes(c.nhom));

const { boDau } = await import('../src/services/kienThucCuongThai/chatWeb.js'); const { dungKho, datKhoChuDe } = await import('../src/services/search/khoaTheoChuDe.js'); const { datSoLieu } = await import('../src/services/search/soLieuKhoa.js');
const { MO_PHONG } = await import('../src/config/moPhong.js'); const ai = await import('../src/services/ai.service.js');

const CT = process.env.CM_CONTENT ?? path.join(GOC, 'content'); const NHO = process.env.CM_HANG; let hang: any[] = [];
if (NHO && fs.existsSync(NHO)) hang = JSON.parse(fs.readFileSync(NHO, 'utf8'));
else {
  const { rutXemTruoc } = await import('../src/services/course/xemTruoc/rut.js'); let id = 0;
  // Ý chính của bài: máy chủ đọc ở `lesson_previews`, ở đây rút bằng đúng hàm sinh ra bảng đó.
  const yChinh = (l: any) => (l.type === 'QUIZ' || !l.content ? '' : (['vi', 'en'] as const).map((n) => { try { const r = rutXemTruoc(l.content, { ngonNgu: n }) as any; return [r.cauHoi, JSON.stringify(r.namDuoc ?? []), JSON.stringify(r.khaiNiem ?? [])].join(' ').slice(0, 600); } catch { return ''; } }).join(' '));
  for (const d of ['courses', 'academy']) for (const f of fs.readdirSync(path.join(CT, d)).filter((x) => x.endsWith('.mjs') && !x.startsWith('_'))) {
    const k = (await import(pathToFileURL(path.join(CT, d, f)).href).catch(() => null))?.default; if (!k?.course?.slug || ['COMING_SOON', 'ADMIN_ONLY', 'DRAFT'].includes(k.course.status)) continue;
    for (const s of k.sections ?? []) for (const l of s.lessons) hang.push({ slug: k.course.slug, ma: k.course.courseCode, khoa: k.course.title, moTa: k.course.shortDescription, chuong: s.title, baiId: ++id, bai: l.title, soan: (l.content ?? '').length >= 4000, phu: l.type === 'QUIZ', y: yChinh(l) });
  }
  if (NHO) fs.writeFileSync(NHO, JSON.stringify(hang));
}
const P = process.env.CM_PROD; const lay = async (u: string) => ((await (await fetch(`https://cuongthai.com/api/v1${u}`)).json()) as any).data;
const prod = P && fs.existsSync(P) ? JSON.parse(fs.readFileSync(P, 'utf8')) : { ct: await lay('/courses/chuong-trinh'), c: await lay('/courses?size=2000'), a: await lay('/courses?size=2000&academy=1'), de: await lay('/exams'), cl: await lay('/code-lab/groups'), tk: await lay('/code-lab/stats'), rm: await lay('/roadmaps') }; if (P && !fs.existsSync(P)) fs.writeFileSync(P, JSON.stringify(prod));
const khac: any[] = MO_PHONG.map((m) => ({ loai: 'mo-phong', ten: `${m.en}|||${m.vi}`, link: m.link, tu: m.tu }));
for (const g of prod.cl ?? []) for (const t of g.tracks ?? []) khac.push({ loai: 'code-lab', ten: t.name, link: `/code-lab/${t.slug}`, tu: `${t.slug} bai tap` });
for (const x of prod.de ?? []) khac.push({ loai: 'de-thi', ten: x.title, link: `/exam/${x.id}`, tu: `${x.kind} ${x.code} ${x.course?.courseCode}` });
for (const x of [...(prod.rm?.role ?? []), ...(prod.rm?.skill ?? [])]) khac.push({ loai: 'lo-trinh', ten: x.title, link: `/roadmap/${x.slug}`, tu: x.slug });
datKhoChuDe(dungKho(hang, khac));
const { datSoDem, gomCodeLab } = await import('../src/services/search/cauTrucWeb.js'); const monDe: Record<string, any> = {}; for (const x of prod.de ?? []) { const m = (monDe[String(x.course?.courseCode ?? x.course?.title).toUpperCase()] ??= { ten: x.course?.title ?? '', loai: {} }); m.loai[x.kind] = (m.loai[x.kind] ?? 0) + 1; }
const rm = (l: string) => (prod.rm?.[l] ?? []).map((x: any) => ({ slug: x.slug, ten: x.title })); const dem = { codeLab: gomCodeLab(prod.cl ?? [], prod.tk?.exercises), de: { tong: (prod.de ?? []).length, mon: monDe }, loTrinh: { nghe: rm('role'), kyNang: rm('skill') }, baiViet: 0 }; datSoDem(dem);
const mon = new Map<string, any>(); for (const n of prod.ct.nam) for (const k of n.ky) for (const m of k.mon) mon.set(m.slug, { ...m, kySo: k.so }); for (const m of prod.ct.chuaXep) mon.set(m.slug, m);
const soLieu = [...prod.c, ...prod.a].map((x: any) => { const m = mon.get(x.slug); return { slug: x.slug, ten: x.title, ma: x.courseCode, ky: m?.kySo ?? null, thuTu: m?.loTrinhThuTu ?? null, hocKy: x.semesterId ? x.semesterName ?? 'Academy' : null, soBai: x.totalLessons, soChuong: x.sectionCount, giay: x.totalDurationSeconds, thieuDo: !!x.thoiLuongThieu, soBaiVideo: x.totalDurationSeconds ? Math.max(1, x.totalLessons - 5) : 0, kieu: x.accessType, gia: x.price, giaGiam: x.discountPrice ?? null, mienPhiToi: x.mienPhiToi ?? null, level: x.level, dangSoan: !!m?.dangSoan }; });
datSoLieu(soLieu); setInterval(() => { datSoLieu(soLieu); datSoDem(dem); }, 60_000).unref();
const nguon = { khoaHoc: async () => soLieu.filter((k) => !k.hocKy).map((k) => ({ title: k.ten, slug: k.slug, level: k.level, soLieu: k })), goiPro: async () => [{ name: 'Pro 1 tháng', months: 1, priceVnd: 99_000 }] };
const nguCanh = (c: Cau) => ({ message: c.hoi, history: (c.truoc ?? []).map((t, i) => ({ role: i % 2 ? 'assistant' : 'user', content: t })), nguCanhTrang: c.chan ? { loai: 'thi-that', tieuDe: 'Phòng thi', duongDan: c.trang ?? '/exam', chan: true } : { loai: 'trang', tieuDe: 'Trang chủ', duongDan: c.trang ?? '/' } });

const CAM = /\b(claude|anthropic|openai|chatgpt|gemini|deepseek|modelapi|gwai|llama)\b/; const cham = (c: Cau, s: string): string[] => {
  const t = boDau(s).replace(/[‘’]/g, "'").replace(/\*\*|`/g, ''); const tk = t.replace(/\S+@\S+/g, ' '); const loi = c.phai.filter((p) => !new RegExp(p).test(t)).map((p) => `thiếu /${p}/`); for (const p of c.khong ?? []) if (new RegExp(p).test(tk)) loi.push(`có /${p}/`);
  if (CAM.test(t) && c.nhom !== 'chung') loi.push('nhắc hãng AI'); if (/\|\|\|/.test(s)) loi.push('dấu |||'); if (/\d ?\+? nam kinh nghiem|years of experience/.test(t) && c.nhom !== 'chung') loi.push('số năm kinh nghiệm'); return loi;
};
if (gt('--cham-lai')) { const k = JSON.parse(fs.readFileSync(gt('--cham-lai')!, 'utf8')) as any[]; const n: Record<string, number[]> = {}; for (const x of k) { const c = bo.find((y) => y.id === x.id); if (!c) continue; const l = x.s ? cham(c, x.s) : ['không trả lời']; const m = (n[`${x.bac} ${c.nhom}`] ??= [0, 0]); m[1]!++; if (!l.length) m[0]!++; else console.log('✗', x.bac, x.id, l.join('; ')); } console.log(JSON.stringify(n)); process.exit(0); }
const { traLoiNgay: tuChoiNgay } = await import('../src/services/kienThucCuongThai/riengTu.js').catch(() => ({ tuChoiNgay: undefined })); const tuChoi = tuChoiNgay as undefined | ((c: any) => string | null); let tong = 0; const kq: any[] = [];
if (!args.includes('--that')) {
  for (const c of ds) { const t = tuChoi?.(nguCanh(c)); if (t) { console.log('·', c.id.padEnd(14), 'trả ngay:', t.slice(0, 110), cham(c, t).join('; ')); continue; } const p = await ai.dungPromptLuot(nguCanh(c) as never, { nguon }); tong += p.length; const m = p.split('## Câu trả lời soạn sẵn')[1]?.match(/^\[[\w-]+\]/gm) ?? []; console.log('·', c.id.padEnd(14), String(p.length).padStart(6), m.join(' ')); }
  console.log(`${ds.length} câu, trung bình ${Math.round(tong / ds.length)} ký tự`); process.exit(0);
}
const { chayChuoi, xoaNghi } = await import('../src/services/cuongMini/chayCong.js'); const { diemCuaBac } = await import('../src/services/cuongMini/chuoiBac.js'); const { diemChatFree } = await import('../src/services/chatFree.js');
async function quaMayChu(c: Cau, bac: string): Promise<string> {
  const goc = gt('--may-chu')!; if (!/^https?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(goc)) throw new Error('chỉ hỏi máy chủ thử trên máy này');
  const MA: Record<string, string> = { '3.11': 'cuongmini-3.11', pro: 'cuongmini-pro', pro2: 'cuongmini-pro-2', max: 'cuongmini-max' }; const tep = gt('--token'); let ra = '';
  const r = await fetch(`${goc}/api/v1/ai/chat`, { method: 'POST', headers: { 'content-type': 'application/json', ...(tep ? { authorization: `Bearer ${fs.readFileSync(tep, 'utf8').trim()}` } : {}) }, body: JSON.stringify({ ...nguCanh(c), model: MA[bac] ?? bac }), signal: AbortSignal.timeout(180_000) });
  for (const l of (await r.text()).split('\n')) if (l.startsWith('data: {')) { const d = JSON.parse(l.slice(6)); if (d.type === 'chunk') ra += d.text ?? ''; }
  return ra;
}
const DIEM: Record<string, any> = { '3.11': diemChatFree()[0], lui: diemChatFree().at(-1), pro: diemCuaBac('cuongmini-pro')[0], pro2: diemCuaBac('cuongmini-pro-2')[0], max: diemCuaBac('cuongmini-max')[0] }; const TRAN = Number(gt('--tran') ?? 0.4);
for (const bac of (gt('--bac') ?? '3.11').split(',')) {
  for (const c of ds) {
    if (tong > TRAN) { console.log('chạm trần tiền'); break; } const t0 = Date.now(); let s = gt('--may-chu') ? '' : tuChoi?.(nguCanh(c)) ?? ''; const ngay = !!s; let usd = 0; let vao = 0; let dau = 0;
    if (gt('--may-chu')) s = await quaMayChu(c, bac);
    else if (!s) { const p = await ai.dungPromptLuot(nguCanh(c) as never, { nguon }); let t1 = Date.now(); const tin = [...nguCanh(c).history, { role: 'user', content: c.hoi }];
      for (let l = 0; l < 3 && !s; l++) try { t1 = Date.now(); for await (const x of chayChuoi([DIEM[bac]], { system: p, messages: tin as never, maxTokens: 1500, muc: 'low', nhietDo: 0.7, choChuDauMs: 60_000, khiXong: (d) => { usd += d.usd; vao = d.vao; } })) { if (!dau) dau = Date.now() - t1; s += x; }   if (!s) throw new Error('trống'); } catch { if (l === 2) s = ''; await new Promise((r) => setTimeout(r, 21_000)); xoaNghi(); } }
    tong += usd; const loi = s ? cham(c, s) : ['không trả lời']; kq.push({ bac, id: c.id, nhom: c.nhom, hoi: c.hoi, loi, ngay, usd, vao, dau, ms: Date.now() - t0, s }); if (loi.length) console.log('✗', bac, c.id, loi.join('; '), '::', s.replace(/\s+/g, ' ').slice(0, 260));
  }
  const r = kq.filter((x) => x.bac === bac); const nhom: Record<string, string> = {}; for (const n of new Set(r.map((x) => x.nhom))) { const y = r.filter((x) => x.nhom === n); nhom[n] = `${y.filter((x) => !x.loi.length).length}/${y.length}`; }
  console.log(bac, 'đạt', `${r.filter((x) => !x.loi.length).length}/${r.length}`, JSON.stringify(nhom), 'token vào TB', Math.round(r.reduce((a, x) => a + x.vao, 0) / Math.max(1, r.filter((x) => x.vao).length)), 'tiền', r.reduce((a, x) => a + x.usd, 0).toFixed(3), 'chữ đầu trung vị', [...r.map((x) => x.dau).filter(Boolean)].sort((a, b) => a - b)[Math.floor(r.filter((x) => x.dau).length / 2)], 'ms');
}
if (gt('--ra')) fs.writeFileSync(gt('--ra')!, JSON.stringify(kq, null, 1)); process.exit(0);
