/**
 * Chữ của câu chỉ có ảnh trang đề, dùng ở phòng ôn cùng CuongMini (23/12/2026).
 *  - `docMay`: chữ máy đọc sẵn từ ảnh (tiếng Anh gốc), có ngay cho hầu hết câu, có thể sai vài ký tự;
 *  - `banChu`: bản chữ sạch Anh Việt do CuongMini chép và dịch một lần rồi dùng chung cho mọi người.
 * Bản dịch lưu ở app_settings theo ĐƯỜNG ẢNH: seed lại đề thì câu đổi id còn ảnh giữ nguyên. Không bao giờ gửi cho lượt đang thi.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { prisma } from '../../config/database.js';
import { AppError } from '../../middleware/errorHandler.js';
import { llmComplete } from '../interview/llm/index.js';
import { anhDaXoaDapAn } from './anhDe.js';
import { chuTrongAnh } from './deAnh.js';

/** Mọi chuỗi là HTML hai ngôn ngữ "EN|||VI", cùng dạng với câu chữ. */
export interface BanChu { prompt: string; options: string[]; tu: Array<{ en: string; vi: string }>; /** Lấy lại từ câu chữ có sẵn, không phải AI dịch. */ coSan?: boolean }
interface Tho { en: string; vi: string; pa: Array<{ en: string; vi: string }>; tu: Array<{ en: string; vi: string }> }

/** Trang ảnh ứng với câu chữ hai thứ tiếng đã có trong kho đề (scripts/exam-de-anh/ghep-song-ngu.mjs). */
type Ghep = Record<string, Record<string, [string, number, string, string]>>;
let khoGhep: Ghep | null = null;
function docGhep(): Ghep {
  if (!khoGhep) try { khoGhep = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'exams', '_de-anh-song-ngu.json'), 'utf8')) as Ghep; } catch { khoGhep = {}; }
  return khoGhep;
}
/** Chỉ dùng trong test. */
export function datGhep(g: Ghep | null) { khoGhep = g; }
async function chuCoSan(ds: Array<{ id: number; khoa: string; so: number }>): Promise<Map<number, BanChu>> {
  const can = ds.flatMap((d) => { const g = docGhep()[d.khoa]?.[d.so]; return g ? [{ id: d.id, g }] : []; });
  if (!can.length) return new Map();
  const theoDe = new Map<string, number[]>(); for (const { g } of can) theoDe.set(g[0], [...(theoDe.get(g[0]) ?? []), g[1]]);
  const qs = await prisma.examQuestion.findMany({
    where: { kind: 'MCQ', OR: [...theoDe].map(([k, so]) => { const [ma, code] = k.split('|'); return { sortOrder: { in: so }, exam: { code, course: { courseCode: ma } } }; }) },
    select: { sortOrder: true, prompt: true, options: true, exam: { select: { code: true, course: { select: { courseCode: true } } } } },
  });
  const theo = new Map(qs.map((q) => [`${q.exam.course?.courseCode}|${q.exam.code}|${q.sortOrder}`, q]));
  return new Map(can.flatMap(({ id, g }) => {
    const q = theo.get(`${g[0]}|${g[1]}`); const pa = Array.isArray(q?.options) ? (q!.options as Array<{ text?: string }>).map((x) => String(x?.text ?? '')) : [];
    // Câu chữ đã sửa sau lần ghép: thứ tự phương án có thể khác, thôi không dùng.
    if (!q || createHash('sha256').update(q.prompt).digest('hex').slice(0, 8) !== g[3] || [...g[2]].some((x) => !pa[Number(x)])) return [];
    return [[id, { prompt: q.prompt, options: [...g[2]].map((x) => pa[Number(x)]), tu: [], coSan: true }] as [number, BanChu]];
  }));
}

const khoa = (url: string) => `exam_dich:${createHash('sha256').update(url).digest('hex').slice(0, 32)}`;

// ── Chữ máy đọc ──
/** Vết in chìm của trang gốc và nút của phần mềm thi, máy đọc ra thành những dòng ngắn vô nghĩa. */
const RAC = /^(?:[^\s]{0,5}(?:[ezxsé][aаe][mтtn]|ezam|exam|xaт|haт|ram|gem|gan|eam|fsam|zem)[iоono]?|.{0,2}A?W?[KК]|.?[NVJИ][KKA]|>?.?MVH|[EF]?O?S?L?o?a?de?r?|FOSLoader|EOSL?o?a?d?e?r?|EOSLO|SLoader|OSLoader|oices|[OU]A|\(\d+\)|Back(?: Next)?|Next|Zoom (?:In|Out)|Real size|Reading|\d{1,2}:\d{2}|[A-Z]{3}\d{3}[a-z]?|\d{1,2}|am|er|[abcde]:)$/i;
/** Dòng chỉ ghi đáp án: "Answer", "Đáp án: B", "[Key: C]". Dò trên bản đã bỏ khoảng trắng, dòng dài không phải dạng này. */
const DAP_AN = /^[[(_*]?(?:answers?|đápán(?:thamkh[aả]o)?|key)(?:[:=].{0,8})?[\])_*]?$/i;
export function locChuMay(tho: string): string {
  const dong = tho.split('\n').map((x) => x.trim()).filter(Boolean);
  return dong.filter((x) => !(x.length <= 40 && DAP_AN.test(x.replace(/\s/g, ''))) && !(x.length <= 9 && RAC.test(x))).join('\n');
}

const thoat = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Chữ thuần của AI ⇒ HTML: khối ```mã```, `mã` trong dòng, xuống dòng. */
export function chuSangHtml(s: string): string {
  return s.trim().split(/```[a-z0-9+#-]*\n?([\s\S]*?)```/i).map((p, i) => (i % 2 ? `<pre><code>${thoat(p.replace(/\n$/, ''))}</code></pre>` : thoat(p.trim()).replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\n/g, '<br>'))).filter(Boolean).join('');
}
const hai = (x: { en: string; vi: string }) => { const e = chuSangHtml(x.en).replaceAll('|||', '| | |'); const v = chuSangHtml(x.vi).replaceAll('|||', '| | |'); return e === v || !v ? e : `${e}|||${v}`; };
const sangBanChu = (t: Tho): BanChu => ({ prompt: hai(t), options: t.pa.map(hai), tu: t.tu });

function docTho(v: string | null | undefined): Tho | null {
  if (!v) return null;
  const a = v.indexOf('{'); const b = v.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try {
    const j = JSON.parse(v.slice(a, b + 1)) as Record<string, unknown>;
    const chu = (x: unknown, tran = 6000) => (typeof x === 'string' ? x.replace(/\r/g, '').trim().slice(0, tran) : '');
    const cap = (x: unknown, tran: number, dai: number) => (Array.isArray(x) ? x : []).slice(0, tran).map((o) => ({ en: chu((o as Tho)?.en, dai), vi: chu((o as Tho)?.vi, dai) })).filter((o) => o.en || o.vi);
    const t: Tho = { en: chu(j.en), vi: chu(j.vi), pa: cap(j.pa, 8, 2000), tu: cap(j.tu, 12, 200) };
    return t.en && t.vi ? t : null;
  } catch { return null; }
}

export interface ChuCau { docMay: string | null; banChu: BanChu | null }
/** Chữ của các câu ảnh theo mã câu. Câu không phải ảnh, hoặc không còn trong kho, thì không có mặt trong kết quả. */
export async function chuCuaCau(ids: number[], courseCode: string | null | undefined): Promise<Map<number, ChuCau>> {
  const qs = ids.length ? await prisma.examQuestion.findMany({ where: { id: { in: ids.filter((x) => x > 0) }, imageUrl: { not: null } }, select: { id: true, sortOrder: true, imageUrl: true, exam: { select: { code: true } } } }) : [];
  const luu = new Map((qs.length ? await prisma.appSetting.findMany({ where: { key: { in: qs.map((q) => khoa(q.imageUrl!)) } } }) : []).map((r) => [r.key, r.value]));
  const san = await chuCoSan(qs.map((q) => ({ id: q.id, khoa: `${courseCode ?? ''}|${q.exam.code ?? ''}`, so: q.sortOrder })));
  return new Map(qs.map((q) => {
    const m = chuTrongAnh(courseCode, q.exam.code, q.sortOrder); const t = docTho(luu.get(khoa(q.imageUrl!)));
    return [q.id, { docMay: m ? locChuMay(m) || null : null, banChu: san.get(q.id) ?? (t ? sangBanChu(t) : null) }];
  }));
}

const DAN = `You transcribe and translate ONE scanned FPT University exam question for a Vietnamese student who is weak in English.
Look at the image; a noisy OCR reading of it is also given. Output ONLY one JSON object, no code fence, no commentary:
{"en":"question stem in its original language","vi":"natural Vietnamese translation","pa":[{"en":"option A text","vi":"..."}],"tu":[{"en":"key term","vi":"nghĩa ngắn gọn"}]}
Rules:
- "en" is an exact transcription of the stem (keep the original language if it is not English). Fix OCR noise. Drop watermarks, page numbers, toolbar labels.
- "pa" lists the options in the order printed, WITHOUT the leading "A." letters. Empty array if there are none.
- Vietnamese: natural and precise; keep technical terms in English in parentheses when a Vietnamese student would meet them in English. Do not translate code, identifiers, numbers or formulas; if an option is only code or a number, repeat it unchanged in "vi".
- Code goes in triple backticks with line breaks kept; short code in single backticks; maths in $LaTeX$.
- "tu": 3 to 8 English words or terms in this question the student should learn, with short Vietnamese meanings.
- NEVER say, mark or hint which option is correct, even if the image shows it.`;

type GoiDich = (o: { anh: Buffer; chu: string | null; userId: number; signal?: AbortSignal }) => Promise<string>;
const goiThat: GoiDich = async ({ anh, chu, userId, signal }) => (await llmComplete({
  step: 'generation', feature: 'exam', purpose: 'chat_vision', system: DAN, maxTokens: 4000, maxRetries: 1, timeoutMs: 90_000, userId, signal,
  messages: [{ role: 'user', content: [
    { type: 'image', source: { type: 'base64', media_type: 'image/webp', data: anh.toString('base64') } },
    { type: 'text', text: `OCR reading (may contain errors):\n${chu ?? '(none)'}` },
  ] }],
})).text;
let goi: GoiDich = goiThat;
/** Chỉ dùng trong test. */
export function datGoiDich(f: GoiDich | null) { goi = f ?? goiThat; }

const dangDich = new Map<string, Promise<BanChu>>();
/** Chép và dịch một câu ảnh, lưu lại cho mọi người. `truocKhiGoi` kiểm quyền và hạn mức, chỉ chạy khi phải gọi AI. */
export async function dichCauAnh(cauId: number, courseCode: string | null | undefined, userId: number, truocKhiGoi: () => Promise<void>): Promise<BanChu> {
  const co = (await chuCuaCau([cauId], courseCode)).get(cauId);
  if (!co) throw new AppError('Câu này không phải trang ảnh.', 400);
  if (co.banChu) return co.banChu;
  await truocKhiGoi();
  const q = await prisma.examQuestion.findUniqueOrThrow({ where: { id: cauId }, select: { imageUrl: true } });
  const k = khoa(q.imageUrl!);
  let p = dangDich.get(k);
  if (!p) {
    p = (async () => {
      // Người bấm trước có thể vừa dịch xong trong lúc lượt này kiểm quyền: đọc lại rồi mới gọi AI.
      const vua = (await chuCuaCau([cauId], courseCode)).get(cauId)?.banChu; if (vua) return vua;
      const anh = await sharp(await anhDaXoaDapAn(cauId)).resize({ width: 1500, withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
      const t = docTho(await goi({ anh, chu: co.docMay, userId }));
      if (!t) throw new AppError('CuongMini chưa dịch được câu này. Thử lại nhé.', 502);
      const value = JSON.stringify(t);
      await prisma.appSetting.upsert({ where: { key: k }, create: { key: k, value }, update: { value } });
      return sangBanChu(t);
    })().finally(() => dangDich.delete(k));
    dangDich.set(k, p);
  }
  return p;
}
