/**
 * BÁM GIỌNG cho máy nhắc chữ: nghe mic TRỰC TIẾP bằng mlx-whisper chạy trên máy (cùng mô hình với phụ đề tự động —
 * `phuDeTuDong.ts`), không dịch vụ trả phí, không gửi tiếng ra mạng.
 *
 * Cửa sổ nhắc chữ thu mic (16 kHz mono f32) và đẩy từng mẩu ~256 ms về đây. Một tiến trình Python sống suốt phiên
 * (nạp mô hình MỘT lần) nhận khúc 3 s mới nhất mỗi ~0,5 s (khi đang có tiếng — im lặng thì không chép, khỏi tốn máy và
 * khỏi bịa) kèm đoạn kịch bản quanh chỗ đang đọc làm gợi ý từ vựng (tên riêng, thuật ngữ). Chữ chép được trả về cửa sổ
 * nhắc; dóng hàng vào kịch bản ở `shared/nhacChu.ts › bamGiong`.
 *
 * Đo 15/12/2026 (M-series, whisper-large-v3-turbo): một khúc 3 s chép mất ~0,45 s ⇒ trễ từ lúc nói tới lúc vị trí
 * nhảy ≈ 1 s (nửa bước + thời gian chép). Máy không có mlx-whisper (Intel / Windows / chưa cài "Phụ đề tự động")
 * ⇒ trạng thái `khong-co`, máy nhắc chạy tay như thường.
 */
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { daCai, pyVenv, thuMucPy } from './congCuAi';
import { MO_HINH_WHISPER } from './phuDeTuDong';

export type TrangThaiNghe = 'tat' | 'dang-nap' | 'dang-nghe' | 'khong-co' | 'loi';

const TAN_SO = 16000;
const CUA_SO = 3 * TAN_SO;          // khúc gửi Whisper
const GIU = 4 * TAN_SO;             // bộ đệm vòng
const BUOC_TOI_THIEU = 0.45 * TAN_SO; // phải có ≥ 0,45 s tiếng MỚI mới chép lại
const NGUONG_RMS = 0.0035;          // ≈ −49 dBFS: dưới mức này ở 0,6 s mới nhất = đang im

const KICH_BAN = `
import sys, json, numpy as np
import mlx_whisper
mo_hinh = sys.argv[1]
mlx_whisper.transcribe(np.zeros(16000, dtype=np.float32), path_or_hf_repo=mo_hinh, language='en', verbose=None)
print('@@SAN@@', flush=True)
vao = sys.stdin.buffer
while True:
    dau = vao.readline()
    if not dau:
        break
    o = json.loads(dau)
    am = np.frombuffer(vao.read(o['n'] * 4), dtype=np.float32)
    try:
        kq = mlx_whisper.transcribe(am, path_or_hf_repo=mo_hinh, language=o.get('lang') or None, verbose=None,
                                    condition_on_previous_text=False, temperature=0.0, no_speech_threshold=0.6, without_timestamps=True,
                                    initial_prompt=o.get('goiY') or None)
        ds = [s for s in kq.get('segments', []) if not (s.get('no_speech_prob', 0) > 0.6 and s.get('avg_logprob', 0) < -1.0)]
        print('@@KQ@@' + json.dumps({'id': o['id'], 'chu': ' '.join(s['text'].strip() for s in ds)}, ensure_ascii=False), flush=True)
    except Exception as e:
        print('@@KQ@@' + json.dumps({'id': o['id'], 'chu': '', 'loi': str(e)[:200]}), flush=True)
`;

export interface KetQuaNghe { chu: string; treMs: number; chepMs: number }

export class NgheTrucTiep {
  private proc: ChildProcessWithoutNullStreams | null = null;
  private dem = new Float32Array(GIU);
  private viet = 0;            // tổng số mẫu đã nhận
  private daChepToi = 0;       // `viet` lúc gửi khúc gần nhất
  private ban = false;
  private hen: NodeJS.Timeout | null = null;
  private soId = 0;
  private gui = new Map<number, { luc: number; cuoi: number }>();
  private ra = '';
  trangThai: TrangThaiNghe = 'tat';
  loi: string | undefined;
  /** Trễ trung bình trượt (ms) từ cuối khúc tiếng tới lúc có chữ. */
  treMs: number | undefined;
  ngonNgu: 'en' | 'vi' = 'en';

  constructor(
    private baoDoi: () => void,
    private khiCoChu: (k: KetQuaNghe) => void,
    private layGoiY: () => string,
  ) {}

  /** Máy này bám giọng được không (mlx-whisper đã cài). */
  static async coThe(): Promise<{ co: boolean; ly?: string }> {
    if (process.platform !== 'darwin' || process.arch !== 'arm64') return { co: false, ly: 'Bám giọng cần máy Mac chip Apple (mlx-whisper) — đang chạy tay.' };
    if (!(await daCai('phu-de'))) return { co: false, ly: 'Chưa cài "Phụ đề tự động" (Dựng → Công cụ AI) — bám giọng dùng chung mô hình Whisper đó. Đang chạy tay.' };
    return { co: true };
  }

  async batDau(): Promise<void> {
    if (this.proc || this.trangThai === 'dang-nap') return;
    const c = await NgheTrucTiep.coThe();
    if (!c.co) { this.dat('khong-co', c.ly); return; }
    this.dat('dang-nap');
    const kb = path.join(thuMucPy(), 'nhac_chu_nghe.py');
    fs.writeFileSync(kb, KICH_BAN);
    const hf = path.join(thuMucPy(), 'hf');
    const coMoHinh = fs.existsSync(path.join(hf, 'hub', `models--${MO_HINH_WHISPER.replace('/', '--')}`));
    const p = spawn(pyVenv(), [kb, MO_HINH_WHISPER], {
      windowsHide: true,
      env: { ...process.env, HF_HOME: hf, HF_HUB_DISABLE_TELEMETRY: '1', TOKENIZERS_PARALLELISM: 'false', ...(coMoHinh ? { HF_HUB_OFFLINE: '1' } : {}) },
    });
    this.proc = p;
    let duoi = '';
    p.stderr.on('data', (b: Buffer) => { duoi = (duoi + b.toString()).slice(-1500); });
    p.stdout.on('data', (b: Buffer) => this.docRa(b.toString()));
    p.on('error', (e) => { this.proc = null; this.dat('loi', e.message); });
    p.on('close', (ma) => {
      const dangChay = this.proc === p;
      this.proc = null;
      this.ban = false;
      this.gui.clear();
      if (dangChay && this.trangThai !== 'tat') this.dat('loi', `Whisper dừng (mã ${ma}): ${duoi.trim().split('\n').slice(-1)[0]?.slice(-200) ?? ''}`);
    });
    // stdin vỡ (tiến trình chết giữa chừng) không được làm sập main.
    p.stdin.on('error', () => undefined);
    if (!this.hen) this.hen = setInterval(() => this.thuChep(), 80);
  }

  dung(): void {
    if (this.hen) { clearInterval(this.hen); this.hen = null; }
    const p = this.proc;
    this.proc = null;
    this.ban = false;
    this.gui.clear();
    if (p) { try { p.stdin.end(); } catch { /* đã đóng */ } setTimeout(() => { if (!p.killed) p.kill(); }, 300); }
    if (this.trangThai !== 'khong-co') this.dat('tat');
  }

  /** Nhận một mẩu tiếng 16 kHz mono. */
  nhan(am: Float32Array): void {
    if (this.trangThai !== 'dang-nghe' && this.trangThai !== 'dang-nap') return;
    for (let i = 0; i < am.length; i += 1) this.dem[(this.viet + i) % GIU] = am[i];
    this.viet += am.length;
  }

  private dat(t: TrangThaiNghe, loi?: string): void {
    this.trangThai = t;
    this.loi = loi;
    this.baoDoi();
  }

  private docRa(s: string): void {
    this.ra += s;
    let i: number;
    while ((i = this.ra.indexOf('\n')) >= 0) {
      const dong = this.ra.slice(0, i).trim();
      this.ra = this.ra.slice(i + 1);
      if (dong === '@@SAN@@') { this.daChepToi = this.viet; this.dat('dang-nghe'); continue; }
      if (!dong.startsWith('@@KQ@@')) continue;
      try {
        const o = JSON.parse(dong.slice(6)) as { id: number; chu: string };
        const g = this.gui.get(o.id);
        this.gui.delete(o.id);
        this.ban = false;
        if (!g) continue;
        const bayGio = Date.now();
        const tre = bayGio - g.cuoi;
        this.treMs = this.treMs == null ? tre : Math.round(this.treMs * 0.8 + tre * 0.2);
        if (o.chu.trim()) this.khiCoChu({ chu: o.chu.trim(), treMs: tre, chepMs: bayGio - g.luc });
      } catch { this.ban = false; }
    }
  }

  private khuc(n: number): Float32Array {
    const m = Math.min(n, this.viet, GIU);
    const ra = new Float32Array(m);
    const dau = this.viet - m;
    for (let i = 0; i < m; i += 1) ra[i] = this.dem[(dau + i) % GIU];
    return ra;
  }

  private thuChep(): void {
    const p = this.proc;
    if (!p || this.ban || this.trangThai !== 'dang-nghe') return;
    if (this.viet - this.daChepToi < BUOC_TOI_THIEU) return;
    // 0,6 s mới nhất im lặng ⇒ người đọc đang ngừng: không chép (đỡ tốn máy, và Whisper hay bịa ở chỗ im).
    const moi = this.khuc(Math.round(0.6 * TAN_SO));
    let tong = 0;
    for (let i = 0; i < moi.length; i += 1) tong += moi[i] * moi[i];
    if (Math.sqrt(tong / Math.max(1, moi.length)) < NGUONG_RMS) { this.daChepToi = this.viet; return; }
    const am = this.khuc(CUA_SO);
    this.daChepToi = this.viet;
    this.ban = true;
    const id = ++this.soId;
    const bayGio = Date.now();
    this.gui.set(id, { luc: bayGio, cuoi: bayGio });
    const goiY = this.layGoiY().slice(-600);
    const dau = `${JSON.stringify({ id, n: am.length, lang: this.ngonNgu, goiY })}\n`;
    try {
      p.stdin.write(dau);
      p.stdin.write(Buffer.from(am.buffer, am.byteOffset, am.byteLength));
    } catch { this.ban = false; }
  }
}
