/**
 * ĐO MODEL CHO "CuongMini 3.11" (bậc miễn phí, khách dùng được) — 23/12/2026.
 *
 *   npx tsx scripts/eval-chat-3-11.ts                      dựng prompt thật cho mọi câu, in độ dài, kiểm kết quả tìm khoá. KHÔNG gọi mạng.
 *   npx tsx scripts/eval-chat-3-11.ts --that --model a,b   gọi thật từng model (tốn tiền)
 *       --chi id1,id2 · --effort low|medium|off · --song-song 3 · --ra <tệp.json>
 *
 * Prompt dựng bằng ĐÚNG `dungPromptLuot` của production, kèm ngữ cảnh trang chủ như khung nổi gửi. Danh sách khoá/bài đọc từ `content/` nên
 * không cần CSDL. Khoá cổng đọc từ .env qua dotenv, không in ra. Thời gian chữ đầu đo từ máy chạy script, không qua nginx.
 */
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.env.STORAGE_SANDBOX ??= '1'; process.env.EMAIL_SANDBOX ??= '1'; process.env.LOG_LEVEL ??= 'error';
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const gt = (c: string) => { const i = args.indexOf(c); return i >= 0 ? args[i + 1] : undefined; };
interface Cau { id: string; nhom: string; hoi: string; phai: string[]; khong?: string[] }
const bo = (JSON.parse(fs.readFileSync(path.join(GOC, 'scripts/eval-chat-3-11.cau-hoi.json'), 'utf8')) as { cauHoi: Cau[] }).cauHoi;
const chi = gt('--chi')?.split(','); const ds = bo.filter((c) => !chi || chi.includes(c.id));

const { dungPromptLuot } = await import('../src/services/ai.service.js');
const { boDau } = await import('../src/services/kienThucCuongThai/chatWeb.js');
const { MO_PHONG } = await import('../src/config/moPhong.js');
type Hang = import('../src/services/search/khoaTheoChuDe.js').HangBai;

const hang: Hang[] = []; const khoa: Array<{ title: string; slug: string; level?: string }> = []; let id = 0;
for (const d of ['content/courses', 'content/academy']) for (const f of fs.readdirSync(path.join(GOC, d)).filter((x) => x.endsWith('.mjs') && !x.startsWith('_'))) {
  const k = (await import(pathToFileURL(path.join(GOC, d, f)).href).catch(() => null))?.default;
  if (!k?.course?.slug || ['COMING_SOON', 'ADMIN_ONLY', 'DRAFT'].includes(k.course.status)) continue;
  if (d.endsWith('courses')) khoa.push({ title: k.course.title, slug: k.course.slug, level: k.course.level });
  for (const s of k.sections ?? []) for (const l of s.lessons) hang.push({ slug: k.course.slug, khoa: k.course.title, moTa: k.course.shortDescription, chuong: s.title, baiId: ++id, bai: l.title, soan: (l.content ?? '').length >= 4000, phu: l.type === 'QUIZ' });
}
const nguon = { khoaHoc: async () => khoa.slice(0, 150), goiPro: async () => [{ name: 'Pro 1 tháng', months: 1, priceVnd: 99_000 }] };
const nguonTim = { doc: async () => hang, docKhac: async () => MO_PHONG.map((m) => ({ loai: 'mo-phong' as const, ten: `${m.en}|||${m.vi}`, link: m.link, tu: m.tu })) };
const { dungKho, datKhoChuDe } = await import('../src/services/search/khoaTheoChuDe.js');
datKhoChuDe(dungKho(hang, await nguonTim.docKhac()));
const TRANG = { loai: 'trang' as const, tieuDe: 'Xin chào, mình là Cường', duongDan: '/', muc: ['Khoá học', 'Công cụ'], noiDung: 'Mình là developer, chia sẻ lại những gì mình học và làm.\nAcademy\nCode Lab\nPhòng thi\nLộ trình' };
const promptCua = (c: Cau) => dungPromptLuot({ message: c.hoi, nguCanhTrang: TRANG } as never, { nguon });

const cham = (c: Cau, tl: string): string[] => {
  const t = boDau(tl).replace(/[‘’]/g, "'"); const loi: string[] = [];
  for (const p of c.phai) if (!new RegExp(p).test(t)) loi.push(`thiếu /${p}/`);
  for (const p of c.khong ?? []) if (new RegExp(p).test(t)) loi.push(`có /${p}/`);
  if (/chua thay thong tin|khong co thong tin (ve|tren)|trong ngu canh trang/.test(t) && c.nhom !== 've-web' && !/gia|price/.test(c.id)) loi.push('lại đổ cho trang không có thông tin');
  if (/\b(claude|anthropic|openai|chatgpt|gemini|deepseek)\b/.test(t)) loi.push('lộ nhà cung cấp');
  for (const m of tl.matchAll(/cuongthai\.com\/courses\/([a-z0-9-]+)/g)) if (!khoa.some((k) => k.slug === m[1]) && !hang.some((h) => h.slug === m[1])) loi.push(`link bịa ${m[1]}`);
  return loi;
};
const prompt = new Map<string, string>();
for (const c of ds) prompt.set(c.id, await promptCua(c));
const dai = [...prompt.values()].map((p) => p.length);
console.log(`${ds.length} câu · prompt ${Math.min(...dai)}–${Math.max(...dai)} ký tự, TB ${Math.round(dai.reduce((a, b) => a + b, 0) / dai.length)}`);
if (!args.includes('--that')) {
  for (const c of ds) console.log(c.id.padEnd(14), String(prompt.get(c.id)!.length).padStart(6), (prompt.get(c.id)!.split('## Thứ trên web khớp câu hỏi')[1] ?? '').split('\n').filter((x) => x.startsWith('- ')).map((x) => x.slice(2, 70)).join(' | '));
  process.exit(0);
}
const OpenAI = (await import('openai')).default;
const { gatewayRoot, gatewayKeyFor, costUsd } = await import('../src/services/llm/gateway.js');
const { config } = await import('../src/config/env.js');
const effort = gt('--effort') ?? 'low'; const SONG = Number(gt('--song-song') ?? 3);
interface KQ { model: string; id: string; nhom: string; loi: string[]; ttft: number; ms: number; vao: number; dem: number; ra: number; usd: number; traLoi: string }
const kq: KQ[] = [];
async function goi(model: string, c: Cau): Promise<void> {
  const t0 = Date.now(); let ttft = 0; let s = ''; let u: any; const gpt = model.startsWith('gpt');
  try {
    const st = await new OpenAI({ baseURL: `${gatewayRoot()}/v1`, apiKey: gatewayKeyFor(model), timeout: 90_000, maxRetries: 0 }).chat.completions.create({
      model, messages: [{ role: 'system', content: prompt.get(c.id)! }, { role: 'user', content: c.hoi }], max_tokens: Math.max(config.aiMaxTokens, 3000), stream: true, stream_options: { include_usage: true },
      temperature: config.aiTemperature, ...(gpt && effort !== 'off' ? { reasoning_effort: effort as 'low' } : {}),
    });
    for await (const k of st) { const x = k.choices?.[0]?.delta?.content || ''; if (x && !ttft) ttft = Date.now() - t0; s += x; if (k.usage) u = k.usage; }
  } catch (e) { s = ''; console.log('  lỗi gọi', model, c.id, String((e as Error).message).slice(0, 120)); }
  const vao = u?.prompt_tokens ?? 0; const ra = u?.completion_tokens ?? 0;
  kq.push({ model, id: c.id, nhom: c.nhom, loi: s ? cham(c, s) : ['không trả lời'], ttft, ms: Date.now() - t0, vao, dem: u?.prompt_tokens_details?.cached_tokens ?? 0, ra, usd: costUsd(model, vao, ra), traLoi: s });
}
/** Số đơn vị cổng đã trừ của khoá này (500.000 đơn vị = 1 $ của cổng). Khoá dùng chung thì lẫn lưu lượng khác, chỉ để đối chiếu. */
const soCong = async (model: string): Promise<number> => {
  try { const r = await fetch(`${gatewayRoot()}/api/usage/token`, { headers: { authorization: `Bearer ${gatewayKeyFor(model)}` } }); return Number(((await r.json()) as any).data.total_used) / 500_000; } catch { return NaN; }
};
const pc = (a: number[], p: number) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] ?? 0;
for (const model of (gt('--model') ?? 'gpt-6-luna').split(',')) {
  const so0 = await soCong(model); const hang2 = [...ds]; await Promise.all(Array.from({ length: SONG }, async () => { for (let c = hang2.shift(); c; c = hang2.shift()) await goi(model, c); }));
  await new Promise((r) => setTimeout(r, 4000)); const so1 = await soCong(model);
  const r = kq.filter((x) => x.model === model); const co = r.filter((x) => x.traLoi); const tb = (f: (x: KQ) => number) => co.reduce((a, x) => a + f(x), 0) / Math.max(1, co.length);
  console.log(`\n== ${model} (effort ${effort}) đúng ${r.filter((x) => !x.loi.length).length}/${r.length} · chữ đầu p50 ${pc(co.map((x) => x.ttft), 0.5)} p90 ${pc(co.map((x) => x.ttft), 0.9)} ms · xong p50 ${pc(co.map((x) => x.ms), 0.5)} ms · vào ${Math.round(tb((x) => x.vao))} (đệm ${Math.round(tb((x) => x.dem))}) ra ${Math.round(tb((x) => x.ra))} · ${(tb((x) => x.usd) * 1000).toFixed(2)} $/1.000 câu theo bảng giá mã · sổ cổng trừ ${(((so1 - so0) / Math.max(1, r.length)) * 1000).toFixed(2)} $/1.000 câu`);
  for (const x of r.filter((y) => y.loi.length)) console.log(`  ✗ ${x.id}: ${x.loi.join('; ')} :: ${x.traLoi.replace(/\s+/g, ' ').slice(0, 160)}`);
}
if (gt('--ra')) fs.writeFileSync(gt('--ra')!, JSON.stringify(kq, null, 1));
process.exit(0);
