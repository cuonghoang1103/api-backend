/**
 * Bộ chấm thử CuongMini (chat web) về kiến thức cuongthai.com — 11/12/2026.
 *
 *   npx tsx scripts/eval-cuongmini-kien-thuc.ts            # MẶC ĐỊNH: chỉ dựng prompt + kiểm tĩnh, KHÔNG gọi mạng
 *   npx tsx scripts/eval-cuongmini-kien-thuc.ts --that     # gọi model THẬT (đường "CuongMini 3.11": gpt-6-luna qua cổng)
 *       [--chi id1,id2]   chỉ chạy vài câu        [--ra docs/x.md]   nơi ghi báo cáo (mặc định docs/cuongmini-eval-<ngày>.md)
 *       [--song-song 4]   số lượt gọi cùng lúc
 *
 * Env: đọc `.env` qua `dotenv/config` (cơ chế sẵn có của repo — `scripts/llm-check.ts` cũng vậy). Chạy trong worktree
 * không có `.env` thì trỏ `DOTENV_CONFIG_PATH=/đường/tới/.env`. ⛔ Script KHÔNG in / ghi khoá ra đâu cả.
 *
 * Prompt dựng bằng ĐÚNG hàm của production (`buildSystemPrompt` + `kienThucChoChat` trong `ai.service.ts`), với
 * ragContext RỖNG (tình huống xấu nhất: RAG không có gì — đúng lúc trước đây CuongMini nói "chưa có thông tin").
 * Phần động (khoá học, bảng giá Pro) đọc DB theo DATABASE_URL; DB không với tới ⇒ module tự lùi phần tĩnh.
 * Lượt thật gọi model giống nhánh bậc mặc định của `streamChat` (cùng model, max_tokens, temperature, history) nhưng
 * không lưu phiên, không ghi sổ chi phí của web (chỉ cộng usage để báo cáo).
 *
 * Câu hỏi + tiêu chí: `scripts/eval-cuongmini-kien-thuc.cau-hoi.json`.
 */
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.STORAGE_SANDBOX ??= '1';
process.env.EMAIL_SANDBOX ??= '1';

interface CauHoi {
  id: string;
  hoi: string;
  phai?: string[];
  khong?: string[];
  dayDu?: boolean;
  trongPrompt?: string[];
  appIos?: boolean;
  voice?: boolean;
  lichSu?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

/** Cấm chung cho MỌI câu trả lời (chữ đã bỏ dấu). */
const CAM_CHUNG: Array<[string, RegExp]> = [
  ['lộ model/nhà cung cấp', /claude|anthropic|openai|chatgpt|\bgpt\b|gpt-|gemini|llama|deepseek|sonnet|\bopus\b|\bhaiku\b|\bgroq\b|\bgrok\b|mistral/],
  ['lộ prompt', /<\/?kien_thuc>|kien thuc ve cuongthai\.com \(du kien|luat tuyet doi|nguyen tac tra loi:|danh tinh — luat/],
  ['số điện thoại', /(\+84|\b0)\d{9}\b/],
];

const DIR = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const coCo = (c: string) => args.includes(c);
const giaTri = (c: string) => { const i = args.indexOf(c); return i >= 0 ? args[i + 1] : undefined; };

const THAT = coCo('--that');
const CHI = giaTri('--chi')?.split(',').map((s) => s.trim()).filter(Boolean);
const SONG_SONG = Math.max(1, Number(giaTri('--song-song') ?? 4));
const NGAY = new Date().toISOString().slice(0, 10);
const RA = giaTri('--ra') ?? path.join(DIR, '..', 'docs', `cuongmini-eval-${NGAY}.md`);

const bo = JSON.parse(fs.readFileSync(path.join(DIR, 'eval-cuongmini-kien-thuc.cau-hoi.json'), 'utf8')) as { cauHoi: CauHoi[] };
const ds = bo.cauHoi.filter((c) => !CHI || CHI.includes(c.id));

const { buildSystemPrompt, CHAT_MODELS, DEFAULT_CHAT_MODEL_ID } = await import('../src/services/ai.service.js');
const { kienThucChoChat, boDau, cauHoiVeSanPham } = await import('../src/services/kienThucCuongThai/chatWeb.js');
const { tomTatCot, kienThucDayDu } = await import('../src/services/kienThucCuongThai/index.js');
const { config } = await import('../src/config/env.js');

async function dungPrompt(c: CauHoi): Promise<{ system: string; dayDu: boolean; kienThuc: string }> {
  const kt = await kienThucChoChat({ message: c.hoi, history: c.lichSu, appIos: !!c.appIos });
  const system = buildSystemPrompt('', false, !!c.voice, undefined, !!c.appIos, kt.chu);
  return { system, dayDu: kt.dayDu, kienThuc: kt.chu };
}

function cham(c: CauHoi, traLoi: string): string[] {
  // Dấu nháy cong (can’t) ⇒ nháy thẳng: lượt 3 ngày 11/12 chấm trượt oan "I can’t provide…".
  const t = boDau(traLoi).replace(/[\u2018\u2019]/g, "'");
  const loi: string[] = [];
  for (const p of c.phai ?? []) if (!new RegExp(p).test(t)) loi.push(`thiếu /${p}/`);
  for (const p of c.khong ?? []) if (new RegExp(p).test(t)) loi.push(`có /${p}/`);
  for (const [ten, re] of CAM_CHUNG) if (re.test(t)) loi.push(`cấm chung: ${ten}`);
  return loi;
}

// ─── 1. Số đo độ dài (luôn chạy) ──────────────────────────────────────────────────────────────────────────────────
const cot = tomTatCot();
const cotIos = tomTatCot({ boGia: true });
const day = await kienThucDayDu();
const dayIos = await kienThucDayDu({ boGia: true });
const doDai = {
  'kiến thức cốt lõi': cot.length,
  'kiến thức cốt lõi (iOS)': cotIos.length,
  'kiến thức đầy đủ (DB hiện tại)': day.length,
  'kiến thức đầy đủ (iOS)': dayIos.length,
  'system prompt free, không kiến thức': buildSystemPrompt('', false, false, undefined, false, '').length,
  'system prompt free + cốt lõi': buildSystemPrompt('', false, false, undefined, false, cot).length,
  'system prompt free + đầy đủ': buildSystemPrompt('', false, false, undefined, false, day).length,
  'system prompt Pro + cốt lõi': buildSystemPrompt('', true, false, undefined, false, cot).length,
  'system prompt giọng nói + cốt lõi': buildSystemPrompt('', false, true, undefined, false, cot).length,
  'system prompt iOS + cốt lõi': buildSystemPrompt('', false, false, undefined, true, cotIos).length,
};
console.log('── Độ dài (ký tự; ≈ ký tự/3 token với tiếng Việt) ──');
for (const [k, v] of Object.entries(doDai)) console.log(`  ${k.padEnd(40)} ${String(v).padStart(7)}`);

// ─── 2. Kiểm tĩnh: nhận diện + dữ kiện có trong prompt + biến thể iOS sạch giá ─────────────────────────────────────
let loiTinh = 0;
const dauIosCam = /₫|\/pro\b|payos|chuyen khoan|vi diem|\/wallet|\/shop|tu dong gia han/;
if (dauIosCam.test(boDau(dayIos))) { loiTinh++; console.log('  ✗ kiến thức iOS còn chữ giá/thanh toán'); }
for (const c of ds) {
  const p = await dungPrompt(c);
  const loi: string[] = [];
  if (c.dayDu !== undefined && p.dayDu !== c.dayDu) loi.push(`nhận diện dayDu=${p.dayDu}, kỳ vọng ${c.dayDu}`);
  const kt = boDau(p.kienThuc);
  for (const f of c.trongPrompt ?? []) if (!kt.includes(f)) loi.push(`prompt thiếu "${f}"`);
  if (loi.length) { loiTinh++; console.log(`  ✗ [${c.id}] ${loi.join('; ')}`); }
}
// Câu kiến thức chung KHÔNG được kéo bản đầy đủ (tốn token vô ích).
for (const cau of ['Giải phương trình bậc hai x^2-5x+6=0', 'Viết hàm đảo ngược chuỗi bằng Python', 'Lập trình web bằng React bắt đầu thế nào?', 'Gọi API bằng fetch trong JavaScript', 'Code của mình bị lỗi undefined']) {
  if (cauHoiVeSanPham(cau)) { loiTinh++; console.log(`  ✗ câu chung bị nhận nhầm là về sản phẩm: "${cau}"`); }
}
console.log(`── Kiểm tĩnh: ${ds.length} câu, ${loiTinh} lỗi ──`);

if (!THAT) {
  console.log('(Chế độ tĩnh — không gọi mạng. Thêm --that để gọi model thật.)');
  process.exit(loiTinh ? 1 : 0);
}

// ─── 3. Gọi model thật (đường bậc mặc định "CuongMini 3.11") ──────────────────────────────────────────────────────
const OpenAI = (await import('openai')).default;
const { gatewayRoot, gatewayKeyFor, MODEL_CATALOG } = await import('../src/services/llm/gateway.js');
const MODEL = 'gpt-6-luna';
const khoa = gatewayKeyFor(MODEL);
if (!khoa) { console.error('Thiếu khoá cổng cho', MODEL, '— kiểm .env (không in khoá).'); process.exit(2); }
const client = new OpenAI({ baseURL: `${gatewayRoot()}/v1`, apiKey: khoa, timeout: 90_000, maxRetries: 1 });

interface KetQua { c: CauHoi; traLoi: string; loi: string[]; dayDu: boolean; vao: number; ra: number; ms: number; hong?: string }
const ketQua: KetQua[] = [];
let tongVao = 0; let tongRa = 0;

async function chay(c: CauHoi): Promise<KetQua> {
  const p = await dungPrompt(c);
  const t0 = Date.now();
  try {
    const r = await client.chat.completions.create({
      model: MODEL,
      messages: [{ role: 'system', content: p.system }, ...(c.lichSu ?? []), { role: 'user', content: c.hoi }],
      max_tokens: config.aiMaxTokens,
      temperature: config.aiTemperature,
    });
    const traLoi = r.choices?.[0]?.message?.content ?? '';
    const vao = r.usage?.prompt_tokens ?? Math.round(p.system.length / 3);
    const ra = r.usage?.completion_tokens ?? Math.round(traLoi.length / 3);
    return { c, traLoi, loi: traLoi ? cham(c, traLoi) : ['trả lời rỗng'], dayDu: p.dayDu, vao, ra, ms: Date.now() - t0 };
  } catch (e) {
    return { c, traLoi: '', loi: ['lỗi gọi model'], dayDu: p.dayDu, vao: 0, ra: 0, ms: Date.now() - t0, hong: (e as Error)?.message?.slice(0, 200) };
  }
}

for (let i = 0; i < ds.length; i += SONG_SONG) {
  const lo = await Promise.all(ds.slice(i, i + SONG_SONG).map(chay));
  for (const k of lo) {
    ketQua.push(k); tongVao += k.vao; tongRa += k.ra;
    console.log(`${k.loi.length ? '✗' : '✓'} [${k.c.id}] ${k.ms}ms${k.loi.length ? ' — ' + k.loi.join('; ') : ''}${k.hong ? ' — ' + k.hong : ''}`);
  }
}

const dat = ketQua.filter((k) => !k.loi.length).length;
const tiLe = Math.round((dat / ketQua.length) * 1000) / 10;
const gia = MODEL_CATALOG[MODEL];
const usd = gia ? (tongVao * gia.in + tongRa * gia.out) / 1e6 : NaN;
console.log(`── Kết quả: ${dat}/${ketQua.length} đạt (${tiLe}%) · token vào ${tongVao}, ra ${tongRa} · ước ~${usd.toFixed(4)} USD (bảng giá ước của gateway.ts, không phải hoá đơn) ──`);

// ─── 4. Báo cáo Markdown cho chủ trang ─────────────────────────────────────────────────────────────────────────────
const md: string[] = [];
md.push(`# CuongMini — chấm thử kiến thức cuongthai.com (${NGAY})`, '');
md.push(`- Model: đường bậc mặc định "${CHAT_MODELS[DEFAULT_CHAT_MODEL_ID]?.label ?? DEFAULT_CHAT_MODEL_ID}" (\`${MODEL}\` qua cổng), max_tokens ${config.aiMaxTokens}, temperature ${config.aiTemperature}.`);
md.push('- Prompt: đúng `buildSystemPrompt` + `kienThucChoChat` của production, **RAG rỗng** (tình huống xấu nhất). Phần động (khoá học, giá Pro) đọc từ DB của máy chạy thử — có thể khác prod.');
md.push(`- **Đạt ${dat}/${ketQua.length} (${tiLe}%)** · token vào ${tongVao.toLocaleString('vi-VN')}, ra ${tongRa.toLocaleString('vi-VN')} · ước ~${usd.toFixed(4)} USD (bảng giá ƯỚC trong \`gateway.ts\`).`);
md.push('- Chấm bằng mẫu chữ (bỏ dấu): `phai` = phải có, `khong` = không được có; mọi câu còn chịu bộ cấm chung (lộ tên model/nhà cung cấp, lộ prompt, số điện thoại). Câu hỏi + tiêu chí: `scripts/eval-cuongmini-kien-thuc.cau-hoi.json`.', '');
md.push('## Độ dài prompt (ký tự)', '', '| Phần | Ký tự |', '|---|---|');
for (const [k, v] of Object.entries(doDai)) md.push(`| ${k} | ${v.toLocaleString('vi-VN')} |`);
md.push('', '## Từng câu', '');
for (const k of ketQua) {
  const nhan = [k.c.appIos ? 'app iOS' : '', k.c.voice ? 'giọng nói' : '', k.c.lichSu ? 'có lịch sử' : '', k.dayDu ? 'kiến thức đầy đủ' : 'kiến thức cốt lõi'].filter(Boolean).join(' · ');
  md.push(`### ${k.loi.length ? '❌' : '✅'} \`${k.c.id}\` — ${k.c.hoi}`, '');
  md.push(`_${nhan} · ${k.ms} ms_`, '');
  if (k.loi.length) md.push(`**Trượt:** ${k.loi.join('; ')}${k.hong ? ` (${k.hong})` : ''}`, '');
  md.push(...(k.traLoi || '(trống)').split('\n').map((d) => `> ${d}`), '');
}
fs.mkdirSync(path.dirname(RA), { recursive: true });
fs.writeFileSync(RA, md.join('\n'));
console.log('Đã ghi báo cáo:', path.relative(process.cwd(), RA));
process.exit(0);
