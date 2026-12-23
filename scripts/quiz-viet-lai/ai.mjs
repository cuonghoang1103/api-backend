// Gọi Gemini (agy) và Claude Code (claude -p) một lượt, trả JSON; mỗi lượt ghi một dòng vào KHO/luot.jsonl để ước tính.
import { spawn } from 'node:child_process';
import { mkdirSync, appendFileSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import path from 'node:path';
import { KHO } from './chung.mjs';
const BIN = path.join(homedir(), '.local/bin');
export const MODEL_VIET = process.env.QUIZ_MODEL_VIET || 'gemini-4-neon-high';
export const MODEL_SOAT = process.env.QUIZ_MODEL_SOAT || 'claude-sonnet-5-6';
if (/carbon/i.test(MODEL_VIET)) throw new Error('Không dùng model Carbon (luật user)');
const TRAN = Number(process.env.QUIZ_TRAN_USD || 0); const TU = process.env.QUIZ_TU || ''; // trần chi phí quy đổi cộng dồn từ mốc QUIZ_TU
export const daTieu = () => { try { return readFileSync(path.join(KHO, 'luot.jsonl'), 'utf8').trim().split('\n').map((x) => JSON.parse(x)).filter((x) => x.luc >= TU).reduce((s, x) => s + (x.usd || 0), 0); } catch { return 0; } };
const rong = mkdtempSync(path.join(tmpdir(), 'quiz-ai-')); // thư mục trống: AI không đọc CLAUDE.md/repo
function chay(lenh, args, vao, giay) {
  return new Promise((xong) => {
    const p = spawn(lenh, args, { cwd: rong, stdio: ['pipe', 'pipe', 'pipe'] }); let ra = ''; let loi = '';
    const h = setTimeout(() => p.kill('SIGTERM'), giay * 1000); // chỉ dừng tiến trình do chính script mở
    p.stdout.on('data', (d) => { ra += d; }); p.stderr.on('data', (d) => { loi += d; });
    p.on('error', (e) => { clearTimeout(h); xong({ ra: '', loi: String(e) }); }); p.on('close', (ma) => { clearTimeout(h); xong({ ra, loi, ma }); });
    p.stdin.end(vao || '');
  });
}
/** Lấy khối JSON đầu tiên phân tích được trong câu trả lời. */
export function layJson(s) {
  const t = String(s || ''); const thu = [t, ...[...t.matchAll(/```(?:json)?\s*([\s\S]*?)```/g)].map((m) => m[1])];
  const a = t.search(/[[{]/); if (a >= 0) thu.push(t.slice(a, Math.max(t.lastIndexOf(']'), t.lastIndexOf('}')) + 1));
  for (const x of thu) { try { return JSON.parse(x); } catch { /* thử tiếp */ } } return null;
}
function ghi(o) { mkdirSync(KHO, { recursive: true }); appendFileSync(path.join(KHO, 'luot.jsonl'), JSON.stringify({ luc: new Date().toISOString(), ...o }) + '\n'); }
/** Soát: model claude-* ⇒ Claude Code; còn lại ⇒ agy (mặc định khi viết bằng Gemini: gemini-helium-high, khác model viết). */
export const soat = (prompt, o) => (MODEL_SOAT.startsWith('claude-') ? claude(prompt, o) : gemini(prompt, { ...o, model: MODEL_SOAT }));
/** Viết: mặc định Gemini. QUIZ_MODEL_VIET=claude-… ⇒ viết bằng Claude Code (tốn hạn mức gói Claude — chỉ dùng khi được phép). */
export const viet = (prompt, o) => (MODEL_VIET.startsWith('claude-') ? claude(prompt, { ...o, model: o.model || MODEL_VIET, giay: 1500 }) : gemini(prompt, o));
const SAN_TUAN = Number(process.env.QUIZ_SAN_TUAN || 0); let kiemLuc = 0; // dừng khi hạn mức tuần (dùng chung với việc khác) xuống dưới sàn này
/** % hạn mức tuần nhóm Gemini còn lại; không đọc được ⇒ null. */
export async function conTuan() { const { ra } = await chay(path.join(BIN, 'agy'), ['usage'], '', 60); const m = /^Gemini Models\tWeekly Limit Remaining\t(\d+)%/m.exec(ra); return m ? Number(m[1]) : null; }
let hetHan = null; // hết hạn mức ⇒ mọi lượt sau dừng ngay, không gõ cửa tiếp
export async function gemini(prompt, { viec, giay = 900, model = MODEL_VIET } = {}) {
  if (hetHan) throw new Error(hetHan);
  if (SAN_TUAN && Date.now() - kiemLuc > 180000) { kiemLuc = Date.now(); const con = await conTuan(); if (con !== null && con < SAN_TUAN) { hetHan = `Hạn mức Gemini tuần còn ${con}% < sàn ${SAN_TUAN}% — dừng để nhường việc khác`; process.exitCode = 3; throw new Error(hetHan); } }
  if (/carbon/i.test(model)) throw new Error('Không dùng model Carbon');
  for (let lan = 1; lan <= 2; lan++) {
    const t0 = Date.now(); const { ra, loi } = await chay(path.join(BIN, 'agy'), ['-p', prompt, '--model', model, '--sandbox', '--print-timeout', `${giay}s`, '--output-format', 'json'], '', giay + 30);
    const d = layJson(ra) || {}; const chu = d.response ?? d.result ?? ''; const kq = layJson(chu);
    ghi({ ai: model, viec, lan, ms: Date.now() - t0, vao: prompt.length, ra: String(chu).length, usage: d.usage, ok: !!kq, loi: kq ? undefined : (String(d.error || '') + loi + String(chu)).slice(0, 300) });
    if (kq) return kq;
    const het = `${d.error || ''}${loi}${chu}${ra.slice(0, 2000)}`.match(/quota reached[^"]*?Resets in ([0-9hms]+)/i); if (het) { hetHan = `HẾT HẠN MỨC Gemini, hồi sau ${het[1]} — dừng, chạy lại lệnh cũ sẽ làm tiếp từ chỗ dở`; process.exitCode = 3; throw new Error(hetHan); }
  }
  throw new Error(`Gemini không trả JSON (${viec}) — xem luot.jsonl`);
}
export async function claude(prompt, { viec, giay = 600, model = MODEL_SOAT } = {}) {
  if (TRAN && daTieu() >= TRAN) throw new Error(`CHẠM TRẦN ${TRAN} $ — dừng`);
  for (let lan = 1; lan <= 2; lan++) {
    const t0 = Date.now(); const { ra, loi } = await chay(path.join(BIN, 'claude'), ['-p', '--model', model, '--output-format', 'json', '--strict-mcp-config', '--tools', '', '--setting-sources', '', '--no-session-persistence'], prompt, giay);
    const d = layJson(ra) || {}; const kq = d.is_error ? null : layJson(d.result);
    ghi({ ai: model, viec, lan, ms: Date.now() - t0, vao: prompt.length, usage: d.usage && { in: d.usage.input_tokens, tao: d.usage.cache_creation_input_tokens, doc: d.usage.cache_read_input_tokens, out: d.usage.output_tokens }, usd: d.total_cost_usd, ok: !!kq, loi: kq ? undefined : (loi + String(d.result || ra)).slice(0, 300) });
    if (kq) return kq;
  }
  throw new Error(`Claude không trả JSON (${viec}) — xem luot.jsonl`);
}
export async function be(viec, n) { const ds = [...viec]; const kq = []; let i = 0; await Promise.all(Array.from({ length: Math.min(n, ds.length) }, async () => { while (i < ds.length) { const k = i++; kq[k] = await ds[k]().catch((e) => ({ loiChay: String(e.message || e) })); } })); return kq; }
