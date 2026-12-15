/**
 * Đợt I5 — "Công cụ video học tiếng Anh", phần TRÊN MÁY:
 *  - đọc / ghi dữ liệu học `hoc-tieng-anh.json` cạnh video (chuẩn hoá lại ở đây — renderer không được tin);
 *  - ghi tệp xuất (.srt / .vtt / .csv / .tsv) vào thư mục mục;
 *  - Whisper CHẤM PHÁT ÂM: chép lời bản thu KHÔNG prompt, temperature 0, mỗi từ kèm xác suất (đo 15/12: đưa kịch bản
 *    làm prompt khiến Whisper "sửa hộ" talk/tool/computer đọc sai thành đúng — xem shared/chamPhatAm.mau.ts);
 *  - AI dịch / tra từ / gợi ý từ: `claude -p` CÓ SẴN trên máy (tài khoản Claude của người dùng, không công cụ nào,
 *    bỏ ANTHROPIC_API_KEY khỏi môi trường ⇒ không gọi API trả phí). Không có Claude Code ⇒ báo dùng Trợ lý (CuongMini).
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { app } from 'electron';
import type { TuAsr } from '../shared/chamPhatAm';
import { chuanHoaHocAnh, TEP_HOC_ANH, type HocTiengAnh } from '../shared/songNgu';
import { daCai, datViec, hangNangChay, pyVenv, thuMucPy } from './congCuAi';
import { chayFfmpeg } from './doVideo';
import { MO_HINH_WHISPER } from './phuDeTuDong';
import { duongDanMuc } from './thuVien';
import { timClaude } from './troLy';

export async function docHocAnh(goc: string, mucId: string): Promise<HocTiengAnh | null> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc) return null;
  try { return chuanHoaHocAnh(JSON.parse(await fsp.readFile(path.join(thuMuc, TEP_HOC_ANH), 'utf8'))); } catch { return null; }
}

export async function ghiHocAnh(goc: string, mucId: string, v: unknown): Promise<{ ok: boolean; loi?: string }> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc || !fs.existsSync(thuMuc)) return { ok: false, loi: 'Mã mục không hợp lệ.' };
  const tep = path.join(thuMuc, TEP_HOC_ANH);
  try {
    const s = JSON.stringify(chuanHoaHocAnh(v), null, 1);
    if (s.length > 20_000_000) return { ok: false, loi: 'Dữ liệu học quá lớn.' };
    await fsp.writeFile(`${tep}.part`, s, 'utf8');
    await fsp.rename(`${tep}.part`, tep);
    return { ok: true };
  } catch (e) { return { ok: false, loi: (e as Error).message }; }
}

/** Ghi một tệp xuất vào thư mục mục: chỉ tên tệp trần, đuôi .srt .vtt .csv .tsv .txt. Trả đường dẫn đầy đủ. */
/** Thư mục con (trong mục thư viện) chứa phụ đề song ngữ / danh sách từ đã xuất. */
export const THU_MUC_XUAT_HOC_ANH = 'Học tiếng Anh';

export async function ghiTepHocAnh(goc: string, mucId: string, ten: unknown, noiDung: unknown): Promise<{ ok: boolean; loi?: string; duong?: string; ten?: string }> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc || !fs.existsSync(thuMuc)) return { ok: false, loi: 'Mã mục không hợp lệ.' };
  if (typeof ten !== 'string' || typeof noiDung !== 'string' || noiDung.length > 20_000_000) return { ok: false, loi: 'Tệp không hợp lệ.' };
  const t = ten.replace(/[\\/:\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
  if (!/^[^.].*\.(srt|vtt|csv|tsv|txt)$/i.test(t)) return { ok: false, loi: 'Chỉ ghi được .srt .vtt .csv .tsv .txt.' };
  // Thư mục con riêng: thư viện coi MỌI `.srt` ở gốc mục (trừ .vi.srt) là phụ đề nguồn ⇒ một tệp song ngữ xuất ra
  // nằm ở gốc sẽ bị đọc lại làm phụ đề EN (câu "EN VI" dính nhau, đo thật 15/12).
  const dich = path.join(thuMuc, THU_MUC_XUAT_HOC_ANH);
  await fsp.mkdir(dich, { recursive: true });
  const duong = path.join(dich, t);
  await fsp.writeFile(`${duong}.part`, noiDung, 'utf8');
  await fsp.rename(`${duong}.part`, duong);
  return { ok: true, duong, ten: `${THU_MUC_XUAT_HOC_ANH}/${t}` };
}

// ── Whisper chấm phát âm ────────────────────────────────────────────────────

const KICH_BAN_CHAM = `
import sys, json, math, numpy as np
import mlx_whisper
def so(x, md):
    return float(x) if isinstance(x, (int, float)) and math.isfinite(x) else md
tep, mo_hinh, ngon_ngu = sys.argv[1], sys.argv[2], sys.argv[3]
am = np.fromfile(tep, dtype=np.float32)
kq = mlx_whisper.transcribe(am, path_or_hf_repo=mo_hinh, language=ngon_ngu, verbose=False, temperature=0.0,
                            condition_on_previous_text=False, word_timestamps=True, hallucination_silence_threshold=2.0)
print('@@KQ@@' + json.dumps([{'a': w['start'], 'b': w['end'], 'w': w['word'], 'p': so(w.get('probability'), 0)}
                             for s in kq.get('segments', []) for w in s.get('words', [])], ensure_ascii=False, allow_nan=False))
`;

const dangCham = new Set<string>();

/**
 * Chép lời bản thu để chấm (giây trong video gốc; `tu`/`den` = chỉ một khúc). Nhớ đệm theo kích thước + giờ sửa tệp
 * cạnh video (`.cham-asr.json`), chấm lại kịch bản khác không phải nghe lại.
 */
export async function asrChamPhatAm(tepVideo: string, mucId: string, tu?: number, den?: number): Promise<{ ok: boolean; loi?: string; tu?: TuAsr[]; daNho?: boolean }> {
  if (!(await daCai('phu-de'))) return { ok: false, loi: 'Chưa cài công cụ phụ đề tự động (Whisper) — bật ở thẻ Phụ đề › Tạo phụ đề.' };
  if (process.platform !== 'darwin' || process.arch !== 'arm64') return { ok: false, loi: 'Chấm phát âm (mlx-whisper) cần máy Mac chip Apple.' };
  const a = typeof tu === 'number' && Number.isFinite(tu) && tu > 0 ? tu : 0;
  const b = typeof den === 'number' && Number.isFinite(den) && den > a ? den : null;
  const st = await fsp.stat(tepVideo).catch(() => null);
  if (!st) return { ok: false, loi: 'Không thấy tệp video.' };
  const khoa = `${st.size}:${Math.round(st.mtimeMs)}:${a}:${b ?? ''}:${MO_HINH_WHISPER}:t0`;
  const tepNho = tepVideo.replace(/\.[^./\\]+$/, '.cham-asr.json');
  try {
    const nho = JSON.parse(await fsp.readFile(tepNho, 'utf8')) as { khoa?: string; tu?: TuAsr[] };
    if (nho.khoa === khoa && Array.isArray(nho.tu)) return { ok: true, tu: nho.tu, daNho: true };
  } catch { /* chưa có */ }
  if (dangCham.has(mucId)) return { ok: false, loi: 'Đang chấm bản thu này, đợi xong.' };
  dangCham.add(mucId);
  const id = `cham-${mucId}`;
  const v = { id, loai: 'phu-de' as const, ten: `Chấm phát âm — ${mucId.replace(/^\d{4}-\d{2}-\d{2} /, '')}`, phanTram: 0, giai: 'cho' as const, mucId };
  datViec(v);
  try {
    return await hangNangChay(async () => {
      const tam = path.join(thuMucPy(), `cham-${Date.now()}`);
      try {
        await fsp.mkdir(tam, { recursive: true });
        datViec({ ...v, giai: 'chay', phanTram: 5, chiTiet: 'Lấy tiếng…' });
        const raw = path.join(tam, 'am.f32');
        const r0 = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', ...(a ? ['-ss', String(a)] : []), '-i', tepVideo, ...(b ? ['-t', String(b - a)] : []), '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', raw], 600_000);
        if (r0.ma !== 0 || !fs.existsSync(raw) || (await fsp.stat(raw)).size < 16000 * 4 * 0.3) throw new Error('Bản thu không có tiếng để chấm.');
        const kb = path.join(tam, 'cham.py');
        await fsp.writeFile(kb, KICH_BAN_CHAM);
        const ds = await new Promise<TuAsr[]>((resolve, reject) => {
          const proc = spawn(pyVenv(), [kb, raw, MO_HINH_WHISPER, 'en'], {
            windowsHide: true,
            env: { ...process.env, HF_HOME: path.join(thuMucPy(), 'hf'), HF_HUB_DISABLE_TELEMETRY: '1', TOKENIZERS_PARALLELISM: 'false' },
          });
          let ra = '';
          let duoi = '';
          proc.stdout.on('data', (x: Buffer) => { ra += x.toString(); });
          proc.stderr.on('data', (x: Buffer) => {
            const s = x.toString();
            duoi = (duoi + s).slice(-3000);
            const m = [...s.matchAll(/(\d{1,3})%\|/g)];
            if (m.length) datViec({ ...v, giai: 'chay', phanTram: 10 + Number(m[m.length - 1][1]) * 0.88, chiTiet: 'Đang nghe bản thu…' });
          });
          proc.on('error', reject);
          proc.on('close', (ma) => {
            const i = ra.lastIndexOf('@@KQ@@');
            if (ma === 0 && i >= 0) { try { resolve(JSON.parse(ra.slice(i + 6)) as TuAsr[]); return; } catch { /* rơi xuống lỗi */ } }
            reject(new Error(`Whisper lỗi (mã ${ma}): ${duoi.trim().split('\n').slice(-2).join(' | ').slice(-300)}`));
          });
        });
        const tuRa = ds.filter((x) => x.w.trim()).map((x) => ({ a: +(x.a + a).toFixed(3), b: +(x.b + a).toFixed(3), w: x.w.trim(), p: +(x.p ?? 0).toFixed(3) }));
        await fsp.writeFile(tepNho, JSON.stringify({ khoa, tu: tuRa })).catch(() => undefined);
        datViec({ ...v, giai: 'xong', phanTram: 100, chiTiet: `${tuRa.length} từ` });
        return { ok: true, tu: tuRa };
      } finally {
        await fsp.rm(tam, { recursive: true, force: true }).catch(() => undefined);
      }
    });
  } catch (e) {
    datViec({ ...v, giai: 'loi', loi: (e as Error).message });
    return { ok: false, loi: (e as Error).message };
  } finally {
    dangCham.delete(mucId);
  }
}

// ── AI (Claude Code trên máy): dịch, tra từ, gợi ý từ ──────────────────────

export type ViecAiHocAnh = 'dich' | 'tra-tu' | 'goi-y';

/** Trích khối JSON đầu tiên (mảng hoặc đối tượng) trong câu trả lời của mô hình. */
export function trichJson(s: string): unknown {
  const bo = s.replace(/```(?:json)?/g, '');
  for (const [mo, dong] of [['[', ']'], ['{', '}']] as const) {
    const i = bo.indexOf(mo);
    const j = bo.lastIndexOf(dong);
    if (i >= 0 && j > i) { try { return JSON.parse(bo.slice(i, j + 1)); } catch { /* thử kiểu kia */ } }
  }
  return null;
}

function loiNhac(viec: ViecAiHocAnh, d: Record<string, unknown>): string | null {
  if (viec === 'dich') {
    const cau = (Array.isArray(d.cau) ? d.cau : []).filter((x): x is string => typeof x === 'string').slice(0, 80).map((x) => x.replace(/\s+/g, ' ').slice(0, 500));
    if (!cau.length) return null;
    return [
      'Dịch các câu phụ đề tiếng Anh sau sang tiếng Việt TỰ NHIÊN, ngắn gọn, dễ hiểu cho người mới học tiếng Anh (giữ thuật ngữ IT phổ biến như Docker, container nếu người Việt vẫn dùng nguyên).',
      'Giữ ĐÚNG số câu và thứ tự. Chỉ trả về một mảng JSON các chuỗi tiếng Việt, không giải thích.',
      ...(typeof d.ngCanh === 'string' && d.ngCanh ? [`Chủ đề video: ${d.ngCanh.slice(0, 200)}`] : []),
      JSON.stringify(cau),
    ].join('\n');
  }
  if (viec === 'tra-tu') {
    const tu = typeof d.tu === 'string' ? d.tu.slice(0, 80) : '';
    if (!tu) return null;
    return `Từ/cụm tiếng Anh "${tu}" trong câu: "${typeof d.cau === 'string' ? d.cau.slice(0, 400) : ''}". Trả về DUY NHẤT JSON {"tu": dạng gốc (từ điển) của từ, "ipa": phiên âm IPA kiểu Mỹ không có dấu /, "nghia": nghĩa tiếng Việt ngắn (≤ 6 từ) ĐÚNG ngữ cảnh câu}.`;
  }
  const cau = (Array.isArray(d.cau) ? d.cau : []).filter((x): x is string => typeof x === 'string').slice(0, 300).join(' ').slice(0, 12_000);
  if (!cau) return null;
  const so = typeof d.soTu === 'number' ? Math.max(1, Math.min(20, Math.round(d.soTu))) : 8;
  return `Đây là lời nói trong một video tiếng Anh. Chọn ${so} từ/cụm từ ĐÁNG HỌC nhất cho người Việt mới học (bỏ từ quá dễ như the, is, you; ưu tiên từ thông dụng trong công việc, cụm động từ). Từ phải XUẤT HIỆN NGUYÊN VĂN trong lời. Trả về DUY NHẤT mảng JSON [{"tu": đúng như trong lời (dạng gốc nếu có thể), "ipa": IPA kiểu Mỹ không dấu /, "nghia": nghĩa tiếng Việt ngắn đúng ngữ cảnh}].\n\n${cau}`;
}

export async function aiHocAnh(viec: unknown, duLieu: unknown, model?: unknown): Promise<{ ok: boolean; loi?: string; ketQua?: unknown; chuaCo?: boolean }> {
  if (viec !== 'dich' && viec !== 'tra-tu' && viec !== 'goi-y') return { ok: false, loi: 'Việc không hợp lệ.' };
  const claude = timClaude();
  if (!claude) return { ok: false, chuaCo: true, loi: 'Máy chưa có Claude Code — nhờ Trợ lý AI (CuongMini) làm việc này: "dịch phụ đề song ngữ" / "gợi ý từ mới".' };
  const p = loiNhac(viec, (duLieu && typeof duLieu === 'object' ? duLieu : {}) as Record<string, unknown>);
  if (!p) return { ok: false, loi: 'Thiếu dữ liệu.' };
  const thu = path.join(app.getPath('userData'), 'tro-ly');
  await fsp.mkdir(thu, { recursive: true });
  const md = typeof model === 'string' && /^[a-z0-9.-]{2,40}$/i.test(model) ? model : viec === 'dich' ? 'sonnet' : 'haiku';
  const env: NodeJS.ProcessEnv = { ...process.env, PATH: [path.dirname(claude), '/opt/homebrew/bin', '/usr/local/bin', path.join(os.homedir(), '.local', 'bin'), process.env.PATH ?? ''].join(path.delimiter) };
  for (const k of ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ELECTRON_RUN_AS_NODE']) delete env[k];
  const args = ['-p', p, '--output-format', 'json', '--tools', '', '--strict-mcp-config', '--permission-mode', 'dontAsk', '--disable-slash-commands', '--setting-sources', 'local', '--model', md];
  return new Promise((resolve) => {
    const proc = spawn(claude, args, { cwd: thu, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let ra = '';
    let loi = '';
    const hen = setTimeout(() => proc.kill('SIGTERM'), 240_000);
    proc.stdout.on('data', (x: Buffer) => { ra += x.toString(); });
    proc.stderr.on('data', (x: Buffer) => { loi = `${loi}${x.toString()}`.slice(-1500); });
    proc.on('error', (e) => { clearTimeout(hen); resolve({ ok: false, loi: e.message }); });
    proc.on('close', (ma) => {
      clearTimeout(hen);
      let o: { result?: string; is_error?: boolean } = {};
      try { o = JSON.parse(ra) as typeof o; } catch { /* không phải JSON */ }
      if (ma !== 0 || o.is_error || typeof o.result !== 'string') {
        const t = (o.result ?? loi.trim().split('\n').slice(-2).join(' ')) || `claude thoát mã ${ma}.`;
        resolve({ ok: false, loi: /log ?in|auth|credential/i.test(t) ? 'Claude Code chưa đăng nhập — mở Terminal, gõ "claude" một lần.' : t.slice(0, 300) });
        return;
      }
      const kq = trichJson(o.result);
      if (kq === null) { resolve({ ok: false, loi: 'AI trả về không đúng định dạng — thử lại.' }); return; }
      resolve({ ok: true, ketQua: kq });
    });
  });
}
