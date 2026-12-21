/**
 * Video tự quay: dò khoảng lặng (ffmpeg silencedetect) và phụ đề tự động bằng Whisper chạy TRÊN MÁY
 * (mlx-whisper — chip Apple; model do trình quản lý model lo: `moHinh.ts`, mục `whisper-large-v3-turbo-mlx`,
 * `<dữ liệu app>/models/<id>/`). Không gửi tiếng đi đâu, không tải ngầm (HF_HUB_OFFLINE).
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { vietSrt } from '../shared/duAn';
import { chiaCauPhuDe, docKhoangLang, timTuDem, type TuNoi } from '../shared/lamSachTieng';
import { clipTimestamps, locCauBia, vungAm, type DoanWhisper } from '../shared/locLoiBia';
import { daCai, datViec, giuCon, hangNangChay, pyVenv, thuMucPy } from './congCuAi';
import { canMoHinh, LoiThieuMoHinh } from './moHinh';
import { chayFfmpeg, doTep, layFfmpeg } from './doVideo';
import { cauDung, kiemHuy, theoMuc } from './huyTheoMuc';
import { TEN_VIEC_HUY } from '../shared/huyMuc';

/** Khoảng lặng của tệp `p` (giây nguồn). `nguong` dB (mặc định −35), `toiThieu` giây (mặc định 0,6). */
export async function khoangLangCua(p: string, nguong = -35, toiThieu = 0.6): Promise<Array<{ a: number; b: number }>> {
  const n = Math.max(-70, Math.min(-10, nguong));
  const d = Math.max(0.2, Math.min(5, toiThieu));
  const r = await chayFfmpeg(['-hide_banner', '-nostdin', '-i', p, '-vn', '-af', `silencedetect=noise=${n}dB:d=${d}`, '-f', 'null', '-'], 900_000);
  const tl = (await doTep(p)).thoiLuong;
  return docKhoangLang(r.loi ?? '', tl);
}

/** Mục trong trình quản lý model (bản MLX của whisper-large-v3-turbo, ghim commit). */
export const MO_HINH_WHISPER = 'whisper-large-v3-turbo-mlx';

// clip_timestamps (argv[4]) = các vùng có tiếng do VAD năng lượng tìm (locLoiBia.vungAm) ⇒ Whisper không nghe chỗ im;
// hallucination_silence_threshold bỏ thêm đoạn im > 2 s quanh câu đáng ngờ (cần word_timestamps). Trả số đo độ tin
// của từng đoạn (no_speech_prob, avg_logprob, compression_ratio, xác suất từng từ) cho bộ lọc câu bịa ở main.
const KICH_BAN = `
import sys, json, math, numpy as np
import mlx_whisper
def so(x, md):
    return float(x) if isinstance(x, (int, float)) and math.isfinite(x) else md
tep, mo_hinh, ngon_ngu = sys.argv[1], sys.argv[2], sys.argv[3]
clip = sys.argv[4] if len(sys.argv) > 4 and sys.argv[4] else '0'
am = np.fromfile(tep, dtype=np.float32)
kq = mlx_whisper.transcribe(am, path_or_hf_repo=mo_hinh, language=None if ngon_ngu == 'auto' else ngon_ngu,
                            verbose=False, condition_on_previous_text=False, no_speech_threshold=0.6, word_timestamps=True,
                            clip_timestamps=clip, hallucination_silence_threshold=2.0)
print('@@KQ@@' + json.dumps({'language': kq.get('language'),
      'segments': [{'start': s['start'], 'end': s['end'], 'text': s['text'], 'no_speech_prob': so(s.get('no_speech_prob'), 0),
                    'avg_logprob': so(s.get('avg_logprob'), -10), 'compression_ratio': so(s.get('compression_ratio'), 0),
                    'words': [{'a': w['start'], 'b': w['end'], 'w': w['word'], 'p': so(w.get('probability'), 0)} for w in s.get('words', [])]}
                   for s in kq.get('segments', [])]}, ensure_ascii=False, allow_nan=False))
`;

/** RMS từng khung 30 ms của tệp f32le mono 16 kHz — đọc theo luồng (video 1 giờ ≈ 230 MB, không nạp trọn). */
async function rmsTepF32(p: string, khung = 0.03): Promise<Float64Array> {
  const n = Math.round(16000 * khung);
  const ra: number[] = [];
  let tong = 0;
  let dem = 0;
  let du: Buffer = Buffer.alloc(0);
  for await (const c of fs.createReadStream(p, { highWaterMark: 1 << 20 })) {
    const b = du.length ? Buffer.concat([du, c as Buffer]) : (c as Buffer);
    const het = b.length - (b.length % 4);
    for (let i = 0; i < het; i += 4) {
      const x = b.readFloatLE(i);
      tong += x * x;
      dem += 1;
      if (dem === n) { ra.push(Math.sqrt(tong / n)); tong = 0; dem = 0; }
    }
    du = b.subarray(het);
  }
  return Float64Array.from(ra);
}

const dangLam = new Set<string>();
// Người chờ kết quả (L1 hiểu video chờ lời xong mới phân tích): gọi trùng khi đang chạy vẫn được báo.
const choXong = new Map<string, Array<(ok: boolean) => void>>();

/**
 * Tạo phụ đề cho video `tepVideo` ⇒ `<tên video>.vi.srt` (tiếng Việt) hoặc `<tên>.<mã>.srt` (ngôn ngữ khác ⇒ phụ đề gốc)
 * cạnh video. Tệp cũ cùng tên được giữ lại dạng `.bak`. Chạy nền; tiến độ ở danh sách việc AI.
 */
export async function taoPhuDe(tepVideo: string, mucId: string, ngonNgu: 'auto' | 'vi' | 'en' | 'zh', xong: (ok: boolean) => void): Promise<{ ok: boolean; loi?: string; thieuMoHinh?: string[] }> {
  if (process.platform !== 'darwin' || process.arch !== 'arm64') return { ok: false, loi: 'Phụ đề tự động (mlx-whisper) cần máy Mac chip Apple.' };
  if (!(await daCai('phu-de'))) return { ok: false, loi: 'Chưa cài phụ đề tự động: cần thư viện mlx-whisper (~0,5 GB) + model Whisper large-v3-turbo (1,6 GB) — bấm Tải ở hộp hỏi hoặc Cài đặt › Model AI.', thieuMoHinh: [MO_HINH_WHISPER] };
  let thuMucMoHinh: string;
  try { thuMucMoHinh = await canMoHinh(MO_HINH_WHISPER); } catch (e) {
    if (e instanceof LoiThieuMoHinh) return { ok: false, loi: e.message, thieuMoHinh: e.ids };
    throw e;
  }
  choXong.set(mucId, [...(choXong.get(mucId) ?? []), xong]);
  if (dangLam.has(mucId)) return { ok: true };
  dangLam.add(mucId);
  const baoXong = (ok: boolean) => { const ds = choXong.get(mucId) ?? []; choXong.delete(mucId); for (const f of ds) { try { f(ok); } catch { /* bỏ */ } } };
  const id = `phu-de-${mucId}`;
  const v = { id, loai: 'phu-de' as const, ten: `Phụ đề tự động — ${mucId.replace(/^\d{4}-\d{2}-\d{2} /, '')}`, phanTram: 0, giai: 'cho' as const, mucId };
  datViec(v);
  void hangNangChay(async () => {
    const tam = path.join(thuMucPy(), `tam-${Date.now()}`);
    try {
      await fsp.mkdir(tam, { recursive: true });
      datViec({ ...v, giai: 'chay', phanTram: 1, chiTiet: 'Lấy tiếng…' });
      const raw = path.join(tam, 'am.f32');
      const ff = await layFfmpeg();
      if (!ff) throw new Error('Không tìm thấy ffmpeg.');
      const r0 = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', '-i', tepVideo, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', raw], 600_000, true);
      if (r0.ma !== 0 || !fs.existsSync(raw)) throw new Error('Video không có tiếng để nghe.');
      const kb = path.join(tam, 'phu_de.py');
      await fsp.writeFile(kb, KICH_BAN);
      // VAD: chỉ đưa Whisper vùng có tiếng (mỗi vùng nói / nhạc chép riêng) ⇒ không bịa lời ở chỗ im.
      const { vung, ler } = vungAm(await rmsTepF32(raw));
      if (!vung.length) throw new Error('Không nghe thấy lời nói nào trong video (toàn im lặng).');
      const ketQua = await new Promise<{ language: string | null; segments: DoanWhisper[] }>((resolve, reject) => {
        // Model là thư mục cục bộ (config.json + weights.safetensors) ⇒ mlx_whisper nạp thẳng, không gọi HuggingFace.
        const proc = theoMuc(giuCon(spawn(pyVenv(), [kb, raw, thuMucMoHinh, ngonNgu, clipTimestamps(vung)], {
          windowsHide: true,
          env: { ...process.env, HF_HOME: path.join(thuMucPy(), 'hf'), HF_HUB_OFFLINE: '1', HF_HUB_DISABLE_TELEMETRY: '1', TOKENIZERS_PARALLELISM: 'false' },
        })));
        let ra = '';
        let duoi = '';
        proc.stdout.on('data', (b: Buffer) => { ra += b.toString(); });
        proc.stderr.on('data', (b: Buffer) => {
          const s = b.toString();
          duoi = (duoi + s).slice(-3000);
          const ds = [...s.matchAll(/(\d{1,3})%\|/g)];
          if (!ds.length) return;
          const pt = Number(ds[ds.length - 1][1]);
          if (/frames\/s|frames/.test(s)) datViec({ ...v, giai: 'chay', phanTram: 20 + pt * 0.78, chiTiet: 'Đang nghe và chép lời…' });
        });
        proc.on('error', (e) => { reject(e); });
        proc.on('close', (ma) => {
          const i = ra.lastIndexOf('@@KQ@@');
          if (ma === 0 && i >= 0) { try { resolve(JSON.parse(ra.slice(i + 6))); return; } catch { /* rơi xuống lỗi */ } }
          reject(new Error(`Whisper lỗi (mã ${ma}): ${duoi.trim().split('\n').slice(-2).join(' | ').slice(-400)}`));
        });
      });
      // Bỏ câu Whisper bịa (chỗ im / nhạc / mẫu "Hãy subscribe…") TRƯỚC khi chia câu + ghi mốc từ.
      const loc = locCauBia(ketQua.segments, vung, ler);
      if (loc.bo.length) console.log(`[phu-de] bỏ ${loc.bo.length} câu bịa:`, loc.bo.map((x) => `${x.start.toFixed(1)}–${x.end.toFixed(1)} [${x.lyDo}] ${x.text.trim()}`).join(' | '));
      const tuGiu: TuNoi[] = loc.giu.flatMap((x) => (x.words ?? []).map((w) => ({ a: w.a, b: w.b, w: w.w })));
      const cau = chiaCauPhuDe(loc.giu);
      if (!cau.length) throw new Error(loc.bo.length ? `Không nghe thấy lời nói nào trong video (đã bỏ ${loc.bo.length} câu Whisper bịa ở đoạn im / nhạc).` : 'Không nghe thấy lời nói nào trong video.');
      const ma = (ketQua.language ?? (ngonNgu === 'auto' ? 'vi' : ngonNgu)).toLowerCase();
      const goc = tepVideo.replace(/\.[^./\\]+$/, '');
      const dich = `${goc}.${ma === 'vi' ? 'vi' : ma}.srt`;
      kiemHuy(TEN_VIEC_HUY.phuDe);
      if (fs.existsSync(dich)) await fsp.copyFile(dich, `${dich}.bak`);
      await fsp.writeFile(dich, vietSrt(cau));
      // Mốc từng từ (cắt từ đệm, phụ đề từng từ) — cạnh phụ đề, cùng mã ngôn ngữ.
      if (tuGiu.length) await fsp.writeFile(dich.replace(/\.srt$/, '.tu.json'), JSON.stringify(tuGiu.map((w) => ({ a: +w.a.toFixed(3), b: +w.b.toFixed(3), w: w.w }))));
      datViec({ ...v, giai: 'xong', phanTram: 100, chiTiet: `${cau.length} câu (${ma === 'vi' ? 'tiếng Việt' : ma})${loc.bo.length ? `, bỏ ${loc.bo.length} câu bịa ở đoạn im / nhạc` : ''} ⇒ ${path.basename(dich)}` });
      baoXong(true);
    } catch (e) {
      const dung = cauDung(TEN_VIEC_HUY.phuDe);
      datViec(dung ? { ...v, giai: 'dung', chiTiet: dung } : { ...v, giai: 'loi', loi: (e as Error).message });
      baoXong(false);
    } finally {
      dangLam.delete(mucId);
      await fsp.rm(tam, { recursive: true, force: true }).catch(() => undefined);
    }
  });
  return { ok: true };
}

/**
 * Chỗ ngập ngừng của tệp `p` (giây nguồn): đọc mốc từng từ `<tên>.*.tu.json` (do phụ đề tự động ghi) + dò chỗ im ngắn.
 * `null` = chưa có mốc từ (phải chạy Phụ đề tự động trước).
 */
export async function tuDemCua(p: string): Promise<Array<{ a: number; b: number; ly: 'tu' | 'ngap' }> | null> {
  const goc = path.basename(p).replace(/\.[^./\\]+$/, '');
  const thuMuc = path.dirname(p);
  const ds = (await fsp.readdir(thuMuc).catch(() => [] as string[])).filter((f) => f.startsWith(`${goc}.`) && f.endsWith('.tu.json'));
  if (!ds.length) return null;
  ds.sort((x, y) => (x.endsWith('.vi.tu.json') ? -1 : 0) - (y.endsWith('.vi.tu.json') ? -1 : 0));
  let tu: TuNoi[] = [];
  try { tu = (JSON.parse(await fsp.readFile(path.join(thuMuc, ds[0]), 'utf8')) as TuNoi[]).filter((x) => typeof x.a === 'number' && typeof x.b === 'number' && typeof x.w === 'string'); } catch { return null; }
  // Đoạn nhỏ hơn mức tiếng nói (−30 dB, từ 0,08 s): thở / đuôi từ / nền — phần còn lại là tiếng to.
  const r = await chayFfmpeg(['-hide_banner', '-nostdin', '-i', p, '-vn', '-af', 'silencedetect=noise=-30dB:d=0.08', '-f', 'null', '-'], 900_000);
  return timTuDem(tu, docKhoangLang(r.loi ?? '', (await doTep(p)).thoiLuong));
}
