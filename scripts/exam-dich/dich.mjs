#!/usr/bin/env node
/**
 * Dịch sẵn các trang đề ảnh ngoài giờ bằng Claude Code của máy này (`claude -p`), để phòng ôn có tiếng Việt ngay mà không gọi AI lúc học.
 *   node scripts/exam-dich/dich.mjs --dem                       đếm trang còn phải dịch theo môn, không gọi AI
 *   node scripts/exam-dich/dich.mjs --mon MAE101,DBI202 --tran 100
 *   node scripts/exam-dich/dich.mjs --trang "MAE101|SU26-FE|3,..."  đúng các trang này
 * Tuỳ chọn: --lo 5 (trang mỗi lượt gọi) · --model haiku · --chu (chỉ gửi chữ máy đọc, không gửi ảnh) · --ra <tệp.jsonl> · --nghi 2 (giây nghỉ giữa các lượt)
 * Mỗi trang xong ghi ngay một dòng JSONL, dừng giữa chừng chạy lại là làm tiếp. Bỏ qua: trang đã ghép với câu chữ có sẵn, trang gốc đã là tiếng
 * Việt, trang trùng nội dung với một trang khác của cùng môn (kết quả dùng chung). Đưa vào web bằng scripts/exam-dich/nhap.mjs.
 * Gặp giới hạn lượt dùng của gói thì dừng hẳn, không thử lại dồn dập.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { DE, dsDeAnh } from '../exam-de-anh/_kho.mjs';

const co = (t) => process.argv.includes(t); const gt = (t, m) => { const i = process.argv.indexOf(t); return i > 0 ? process.argv[i + 1] : m; };
export const laViet = (s) => { const c = s.match(/\p{L}/gu)?.length ?? 0; return c > 12 && (s.match(/[ăâđêôơưạ-ỹáàãéèíìóòõúùý]/gi)?.length ?? 0) / c > 0.12; };
/** Môn của ngành phần mềm trước, theo thứ tự học kỳ; môn khác sau. */
const TRUOC = ['PRF192', 'MAE101', 'CEA201', 'CSI104', 'CSI106', 'SSL101c', 'PRO192', 'MAD101', 'OSG202', 'NWC203c', 'NWC204', 'SSG104', 'CSD201', 'DBI202', 'WED201c', 'IOT102', 'PRJ301', 'MAS291', 'SWR302', 'SWT301', 'SWD392', 'ITE302c', 'FER202', 'SDN302', 'PMG201c', 'PRM392', 'MMA301', 'PRN212', 'PRN222', 'PRN232', 'HSF302', 'SBA301', 'WDU203c', 'ENW492c'];

export async function dsTrang() {
  const ghep = JSON.parse(fs.readFileSync(`${DE}/_de-anh-song-ngu.json`, 'utf8')); const chuMon = {}; const ra = []; const bo = { ghep: 0, viet: 0, trung: 0 };
  const daThay = new Map();
  for (const d of await dsDeAnh()) {
    const c = (chuMon[d.ma] ??= (() => { try { return JSON.parse(fs.readFileSync(`${DE}/_de-anh-chu/${d.ma}.json`, 'utf8')); } catch { return {}; } })())[d.code] ?? [];
    d.anh.forEach((url, i) => {
      const chu = c[i] ?? ''; if (ghep[`${d.ma}|${d.code}`]?.[i]) { bo.ghep += 1; return; } if (laViet(chu)) { bo.viet += 1; return; }
      const tu = [...new Set((chu.toLowerCase().match(/[\p{L}\d]{4,}|\d+/gu) ?? []))].sort(); const van = tu.length >= 6 ? `${d.ma}|${tu.join(' ')}` : '';
      if (van && daThay.has(van)) { daThay.get(van).trung.push(url); bo.trung += 1; return; }
      const x = { ma: d.ma, code: d.code, i, url, chu, trung: [] }; if (van) daThay.set(van, x); ra.push(x);
    });
  }
  const bac = new Map(TRUOC.map((m, i) => [m, i])); ra.sort((a, b) => (bac.get(a.ma) ?? 99) - (bac.get(b.ma) ?? 99) || a.ma.localeCompare(b.ma) || a.code.localeCompare(b.code) || a.i - b.i);
  return { ds: ra, bo };
}

const DAN = `You transcribe and translate scanned FPT University exam questions for a Vietnamese student who is weak in English. Each page is given as "PAGE n" with a noisy OCR reading and usually its image.
Output ONLY a JSON array, one object per page, no code fence, no commentary:
[{"so":n,"en":"question stem in its original language","vi":"natural Vietnamese translation","pa":[{"en":"option A text","vi":"..."}],"tu":[{"en":"key term","vi":"nghĩa ngắn gọn"}]}]
Rules:
- "en" is an exact transcription of the stem (keep the original language if it is not English). Fix OCR noise using the image. Drop watermarks, page numbers, toolbar labels, "(Choose 1 answer)".
- "pa" lists the options in the order printed, WITHOUT the leading "A." letters. Empty array if there are none.
- Vietnamese: natural and precise; keep technical terms in English in parentheses when a Vietnamese student would meet them in English. Do not translate code, identifiers, numbers or formulas; if an option is only code or a number, repeat it unchanged in "vi".
- Code in triple backticks with line breaks kept; short code in single backticks; maths in $LaTeX$. Escape backslashes and newlines correctly for JSON.
- "tu": 3 to 6 English words or terms in this question the student should learn, with short Vietnamese meanings.
- NEVER say, mark or hint which option is correct, even if the image shows it.
- If a page is unreadable, return {"so":n,"en":"","vi":"","pa":[],"tu":[]}.`;

export async function goi(lo, { model, chiChu }) {
  const noi = [];
  for (const [n, x] of lo.entries()) {
    noi.push({ type: 'text', text: `PAGE ${n + 1}\nOCR reading (may contain errors):\n${x.chu || '(none)'}` });
    if (chiChu) continue;
    const r = await fetch(x.url, { signal: AbortSignal.timeout(30_000) }); if (!r.ok) throw new Error(`Ảnh ${x.url}: HTTP ${r.status}`);
    const anh = await sharp(Buffer.from(await r.arrayBuffer())).resize({ width: 1100, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    noi.push({ type: 'image', source: { type: 'base64', media_type: 'image/webp', data: anh.toString('base64') } });
  }
  // Thư mục trống và không nạp cài đặt nào: lượt gọi chỉ gồm lời dặn và các trang đề.
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'dich-de-'));
  const dong = await new Promise((ok, loi) => {
    const p = spawn('claude', ['-p', '--model', model, '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--system-prompt', DAN, '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence'], { cwd, stdio: ['pipe', 'pipe', 'pipe'] });
    let ra = ''; let er = ''; const h = setTimeout(() => p.kill(), 600_000); p.stdout.on('data', (x) => { ra += x; }); p.stderr.on('data', (x) => { er += x; });
    p.on('error', loi); p.on('close', (m) => { clearTimeout(h); if (m && !ra.includes('"type":"result"')) loi(new Error(er.slice(0, 400) || `claude thoát mã ${m}`)); else ok(ra.split('\n').filter(Boolean)); });
    p.stdin.end(`${JSON.stringify({ type: 'user', message: { role: 'user', content: noi } })}\n`);
  }).finally(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const kq = dong.map((x) => { try { return JSON.parse(x); } catch { return null; } }).find((x) => x?.type === 'result'); if (!kq || kq.is_error) throw new Error(String(kq?.result ?? 'claude không trả kết quả').slice(0, 300));
  const t = String(kq.result); let ds; try { ds = JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1)); } catch (e) { throw new Error(`JSON hỏng: ${e.message}`); }
  return { ds, usage: kq.usage, tien: kq.total_cost_usd, ms: kq.duration_ms, model: Object.keys(kq.modelUsage ?? {}).join(',') };
}

/** Bản dịch dùng được: có đủ hai thứ tiếng, số phương án khớp số máy đọc đếm được (nếu đếm được). */
export function kiem(b, x) {
  if (!b?.en?.trim() || !b?.vi?.trim()) return 'thiếu chữ'; if (!Array.isArray(b.pa) || b.pa.some((o) => !o?.en || !o?.vi)) return 'phương án thiếu bản dịch';
  const chu = new Set((x.chu.match(/^\s*([A-H])\s?[.)]/gm) ?? []).map((m) => m.trim()[0])); const n = chu.size; if (n >= 2 && chu.has('A') && b.pa.length < n) return `máy đọc thấy ${n} phương án, bản dịch có ${b.pa.length}`;
  if (/đáp án đúng (?:là|:)|đáp án: ?[A-H]\b|correct answer is/i.test(b.vi + b.en)) return 'nói đáp án'; return null;
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const { ds, bo } = await dsTrang(); const mon = gt('--mon', '').split(',').filter(Boolean); const trang = new Set(gt('--trang', '').split(',').filter(Boolean));
  const ra = gt('--ra', path.join(os.homedir(), 'Documents/claude-scratch-ae6/dich-de.jsonl'));
  const xong = new Set(fs.existsSync(ra) ? fs.readFileSync(ra, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((x) => x.ok).map((x) => x.url) : []);
  let can = ds.filter((x) => !xong.has(x.url) && (!mon.length || mon.includes(x.ma)) && (!trang.size || trang.has(`${x.ma}|${x.code}|${x.i}`)));
  console.log(`Còn ${can.length} trang phải dịch (đã có câu chữ ${bo.ghep}, gốc tiếng Việt ${bo.viet}, trùng ${bo.trung}, đã dịch ${xong.size})`);
  if (co('--dem')) { const m = {}; for (const x of can) m[x.ma] = (m[x.ma] ?? 0) + 1; console.log(Object.entries(m).map(([k, v]) => `${k} ${v}`).join('  ')); process.exit(0); }
  if (!mon.length && !trang.size) { console.log('Chọn --mon hoặc --trang. Không tự dịch cả kho.'); process.exit(1); }
  can = can.slice(0, Number(gt('--tran', 20))); const lo = Number(gt('--lo', 5)); const tong = { trang: 0, hong: 0, vao: 0, ra: 0, dem: 0, ms: 0, tien: 0 };
  for (let k = 0; k < can.length; k += lo) {
    const n = can.slice(k, k + lo); let r; try { r = await goi(n, { model: gt('--model', 'haiku'), chiChu: co('--chu') }); }
    catch (e) { console.error('✗', e.message); if (/limit|quota|429|usage/i.test(e.message)) { console.error('Hết lượt của gói, dừng.'); break; } tong.hong += n.length; continue; }
    const u = r.usage ?? {}; tong.vao += u.input_tokens ?? 0; tong.dem += (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0); tong.ra += u.output_tokens ?? 0; tong.ms += r.ms ?? 0; tong.tien += r.tien ?? 0;
    for (const [i, x] of n.entries()) { const b = r.ds.find((y) => y.so === i + 1); const loi = kiem(b, x); if (loi) tong.hong += 1; else tong.trang += 1; fs.appendFileSync(ra, `${JSON.stringify({ ok: !loi, loi, ma: x.ma, code: x.code, i: x.i, url: x.url, trung: x.trung, ban: b ?? null })}\n`); }
    console.log(`${Math.min(k + lo, can.length)}/${can.length}`, JSON.stringify(tong), r.model); await new Promise((f) => setTimeout(f, Number(gt('--nghi', 2)) * 1000));
  }
}
