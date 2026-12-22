/**
 * TRẠM CT LỒNG TIẾNG (máy nhà Linux) — hợp đồng: docs/long-tieng-hop-dong.md mục 2–3. Cài đặt: README.md cùng thư mục.
 *
 *   tsx tram.mts            chạy vòng nhận việc (systemd --user vbg-long-tieng.service)
 *   tsx tram.mts --mot      nhận đúng MỘT việc rồi thoát (thử tay)
 *
 * Mỗi 10 s hỏi web một việc; làm 5 bước của bản mẫu `lt.mts` (tach → nghe → dich → doc → tron). Mỗi bước ghi kết quả vào
 * ~/long-tieng/lam/<jobId>/ ⇒ trạm chết / thử lại thì làm tiếp, không làm lại bước đã xong. Xong ⇒ đẩy kết quả lên R2 (URL ký sẵn),
 * báo xong, xoá thư mục việc. GPU: LT_GPU=vast7 (ssh từ máy nhà) hoặc local (GPU nhà, chung khoá ~/video-bai-giang/.khoa-gpu).
 *
 * Chống "giọng vỡ" (lỗi lượt chạy thử 18/11 — docs/so-loi.md): đoạn Whisper > 8 s tách trước khi dịch; câu Việt > 130 ký tự tách
 * trước khi đọc; MỌI mẩu đọc xong được Whisper nghe lại + chấm điểm, < 0,85 hoặc độ dài vô lý ⇒ đọc lại bằng seed khác (tối đa 3 lần).
 */
import { AsyncLocalStorage } from 'node:async_hooks';
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, statfsSync, writeFileSync, appendFileSync, copyFileSync, openSync, writeSync, closeSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import nodeModule from 'node:module';
import { pathToFileURL } from 'node:url';
import { BIEN_PROXY, docDauChan, locDinhDang, loiTuCong, moCongLoc, thamSoCong } from './congLoc.ts';
import { kiemLinkCongKhai, LoiDiaChi } from './diaChiMang.ts';
import {
  banDo, chiaDoan, chuoiAtempo, datChuan, demPhanXa, diemKhop, doDaiKhaNghi, dongSrt, duongBaoGoc, GOC_DUOI_VIET_DB, gopCau, heSoGocKhiNoi, keHoachKeoAm, kheCau, KY_TU_MOI_GIAY,
  lapKeHoach, canDichGon, demAmTiet, doNhip, nganSachDich, nghiSauCau, LECH_KHOP, locGiongGoc, NOI_CHEO, noiCheoDau, tachCauViet, timLechKhop,
  tenKetQua, totHon, banCanDung, chiaLoDich, nguCanhTruoc, mauTuDien, dungLuongCan, type BanDoc, type Cau, type Doan,
} from './thuatToan.ts';

// ─── Cấu hình ──────────────────────────────────────────────────────────────

const HOME = os.homedir();
const DIR = import.meta.dirname;
const PHIEN_BAN = 'tram-long-tieng 1.4 (17/12/2026 · song song; 1.3 câu trọn, nền liền mạch, nghỉ theo ngữ pháp)';
/** 17/12/2026 — làm SONG SONG tối đa LT_SONG_SONG việc (mặc định 2). Bước GPU (tách+nghe, đọc giọng) vẫn qua cổng
 *  LT_GPU_SONG_SONG (mặc định 1) ⇒ tải GPU Colab / GPU nhà y như trước; cái được là phần CPU/mạng của việc sau (tải video,
 *  dịch qua web, kéo hình + trộn + mã hoá, đẩy kết quả) chạy chồng lên bước đọc giọng của việc trước. LT_SONG_SONG=1 = như cũ. */
const SONG_SONG = Math.max(1, Math.floor(Number(process.env.LT_SONG_SONG ?? 2)) || 1);
const GPU_SONG_SONG = Math.max(1, Math.floor(Number(process.env.LT_GPU_SONG_SONG ?? 1)) || 1);
const API = (process.env.LT_API ?? 'https://cuongthai.com/api/v1').replace(/\/$/, '');
const TOKEN = process.env.LT_TOKEN ?? process.env.INTERNAL_API_TOKEN ?? '';
// 14/12/2026: LT_GPU=vast5 (máy thuê đã trả) từng bị đọc NGẦM thành "local" — mà GPU nhà không có venv Demucs/Whisper
// ⇒ việc nào cũng chết ở bước 1 sau khi chờ khoá GPU của dây chuyền sản xuất. Giá trị lạ ⇒ báo to, dùng colab.
const GPU_KHAI = (process.env.LT_GPU ?? 'colab').trim();
const GPU: 'colab' | 'local' | 'vast7' = GPU_KHAI === 'vast7' || GPU_KHAI === 'local' || GPU_KHAI === 'colab' ? GPU_KHAI : 'colab';
/** Colab (14/12): mượn máy ct1/ct2 của làn giọng (đã có F5 + Whisper + model cuong8) — xem phần "Colab" bên dưới. */
const COLAB_MAY = (process.env.LT_COLAB_MAY ?? 'ct1 ct2').split(/\s+/).filter(Boolean);
/** Colab hỏng ⇒ lùi về GPU nhà (cần venv ~/long-tieng/.venv có demucs + faster_whisper). */
const LUI_LOCAL = process.env.LT_LUI_LOCAL !== '0';
/** Cờ ưu tiên cho bộ điều phối làn giọng: có `uu-tien-lt.<máy>` mới (< 15 phút) ⇒ `dieu-colab.sh` thôi giao việc giọng MỚI
 *  cho máy đó (việc đang chạy vẫn chạy xong) ⇒ GPU dần trống cho việc lồng tiếng. Trạm làm mới cờ ở mỗi nhịp tim, xoá khi xong. */
const UU_TIEN_DIR = process.env.LT_UU_TIEN_DIR ?? path.join(HOME, 'agent-nha/colab');
/** Lượt đọc ≥ ngần này mẩu ⇒ chia cho 2 máy Colab chạy song song (L4 nhận phần gấp đôi T4). */
const MAU_CHIA_DOI = Number(process.env.LT_MAU_CHIA_DOI ?? 40);
const LAM_GOC = process.env.LT_LAM ?? path.join(HOME, 'long-tieng/lam');
/** 14/12: giữ một bản kết quả ở máy nhà (R2 xoá sau khi app tải / 7 ngày) — `LT_GIU_RA=0` tắt; tự dọn sau LT_GIU_RA_NGAY ngày. */
const GIU_RA = process.env.LT_GIU_RA === '0' ? null : (process.env.LT_GIU_RA || path.join(HOME, 'long-tieng/ra'));
const GIU_RA_NGAY = Number(process.env.LT_GIU_RA_NGAY ?? 14);
const GIONG = process.env.LT_GIONG_DIR ?? path.join(HOME, 'vbg-dp/giong');
const YTDLP = process.env.LT_YTDLP ?? 'yt-dlp';
// 14/12: yt-dlp 2026.x cần runtime JS cho YouTube (thiếu ⇒ "some formats may be missing"); máy nhà có node, không có deno.
const YTDLP_JS = process.env.LT_YTDLP_JS ?? '--js-runtimes node';
const CHU_KY_MS = Number(process.env.LT_CHU_KY_GIAY ?? 10) * 1000;
const SEEDS = [42, 7, 1234, 99]; // seed đầu + tối đa 3 lần đọc lại (cùng dãy với lam-giong.mts)
/** Lô dịch: ≤ 40 câu VÀ ≤ 2.400 ký tự gốc (video dài: lô đều nhau, model không bỏ sót đuôi). */
/** Tốc độ đọc của giọng (âm tiết/giây) dùng tính ngân sách dịch — đo bản 14/12: cuong8 ≈ 3,2. */
const TOC_GIONG = Number(process.env.LT_AM_TIET_GIAY ?? 3.2);
/** Tốc độ đọc của F5 (tham số `toc`). 0,95 = nhịp bài giảng (≈ 3,2 âm tiết/giây). Muốn 4,5–5,5 âm tiết/giây phải tăng và NGHE THỬ trên trạm thật. */
const TOC_DOC = Number(process.env.LT_TOC_DOC ?? 0.95);
const LO_DICH = { toiDaCau: 40, toiDaKyTu: Number(process.env.LT_LO_DICH_KY_TU ?? 2400) };
/** Ổ trống tối thiểu trước khi tải video (chưa biết cỡ) — sau khi có video thì đo đúng bằng `dungLuongCan`. */
const O_TRONG_TOI_THIEU = Number(process.env.LT_O_TRONG_TOI_THIEU_GB ?? 8) * 1e9;
const SR = 24000;

const MAY = GPU === 'vast7'
  ? {
    ssh: process.env.LT_VAST_HOST ?? 'vast7', vbg: '/root/video-bai-giang', goc: '/root/long-tieng',
    // 18/11: KHÔNG dùng ./gpu.sh (4 khe của làn giọng bài giảng — 8 làn giọng giữ kín khe ⇒ việc lồng tiếng chờ 36 phút ở 12%).
    // Khoá riêng: một việc lồng tiếng một lúc, chạy song song với làn giọng (GPU 24 GB thừa chỗ).
    khoa: process.env.LT_KHOA_GPU ?? 'flock /root/video-bai-giang/.khoa-long-tieng',
    pyDemucs: process.env.LT_PY_DEMUCS ?? '/root/lt-venv/bin/python', pyWhisper: process.env.LT_PY_WHISPER ?? '/root/f5-train/.venv/bin/python',
    pyF5: process.env.LT_PY_F5 ?? '/root/f5-train/.venv/bin/python',
  }
  : {
    ssh: null as string | null, vbg: process.env.LT_VBG ?? path.join(HOME, 'video-bai-giang'), goc: LAM_GOC, khoa: 'flock .khoa-gpu',
    pyDemucs: process.env.LT_PY_DEMUCS ?? path.join(HOME, 'long-tieng/.venv/bin/python'),
    pyWhisper: process.env.LT_PY_WHISPER ?? path.join(HOME, 'long-tieng/.venv/bin/python'),
    pyF5: process.env.LT_PY_F5 ?? path.join(HOME, 'f5-train/.venv/bin/python'),
  };

const log = (s: string) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${s}`);
const ngu = (ms: number) => new Promise((r) => setTimeout(r, ms));
const q = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;

// ─── Việc đang làm (nhịp tim + huỷ) ────────────────────────────────────────

class Huy extends Error { constructor() { super('việc đã bị huỷ / xếp lại trên web'); } }
interface Ctx { uuTien?: Set<string>; id: string; trangThai: 'tai' | 'lam'; buoc: string; phanTram: number; tenVideo?: string; huy: boolean; con: Set<ChildProcess>; theoDoiTep?: { f: string; tong: number; tu: number; den: number } }
// Mỗi việc một Ctx, gắn theo luồng async (AsyncLocalStorage) ⇒ hai việc chạy song song không giẫm tiến độ / huỷ / tiến trình con.
const viecHien = new AsyncLocalStorage<Ctx>();
const dangLam = new Set<Ctx>();
const layCtx = (): Ctx | null => viecHien.getStore() ?? null;
const kiemHuy = () => { if (layCtx()?.huy) throw new Huy(); };

// ─── HTTP tới web ──────────────────────────────────────────────────────────

async function api1(method: string, p: string, body?: unknown): Promise<{ status: number; data: any }> {
  const r = await fetch(`${API}/internal/long-tieng${p}`, {
    method, headers: { 'content-type': 'application/json', 'x-internal-token': TOKEN }, body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(180_000),
  });
  if (r.status === 410) throw new Huy();
  if (r.status === 204) return { status: 204, data: null };
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(`web ${method} ${p}: HTTP ${r.status} ${j?.message ?? ''}`.trim()), { status: r.status });
  return { status: r.status, data: j.data };
}
/** 14/12/2026: cuongthai.com trả 502 / "fetch failed" vài lần mỗi ngày (log trạm). Một cú 502 đúng lúc báo XONG từng là đủ
 *  vứt cả việc vào `loi` sau hàng giờ GPU ⇒ lỗi mạng / 5xx thử lại 4 lần (15 → 30 → 60 → 120 s). 4xx/410 không thử lại. */
async function api(method: string, p: string, body?: unknown): Promise<{ status: number; data: any }> {
  for (let lan = 0; ; lan++) {
    try { return await api1(method, p, body); } catch (e) {
      const st = (e as { status?: number }).status;
      const tam = e instanceof Huy ? false : st === undefined || st >= 500 || st === 429;
      if (!tam || lan >= 4 || p === '/nhan') throw e;
      log(`   (web ${method} ${p} lỗi tạm: ${String((e as Error).message).slice(0, 120)} — thử lại sau ${15 << lan} s)`);
      await ngu((15 << lan) * 1000);
    }
  }
}

async function baoTienDo(trangThai: Ctx['trangThai'], buoc: string, phanTram: number): Promise<void> {
  const ctx = layCtx();
  if (!ctx) return;
  Object.assign(ctx, { trangThai, buoc, phanTram: Math.round(phanTram) });
  log(`   ${ctx.phanTram}% ${buoc}`);
  await nhipTim(ctx);
}
async function nhipTim(ctx: Ctx | null = layCtx()): Promise<void> {
  if (!ctx || ctx.huy) return;
  const t = ctx.theoDoiTep;
  if (t && existsSync(t.f)) ctx.phanTram = Math.round(t.tu + (t.den - t.tu) * Math.min(1, statSync(t.f).size / Math.max(1, t.tong)));
  try {
    await api('POST', `/${ctx.id}/tien-do`, { trangThai: ctx.trangThai, buoc: ctx.buoc, phanTram: ctx.phanTram, ...(ctx.tenVideo ? { tenVideo: ctx.tenVideo } : {}) });
    try { writeFileSync(path.join(LAM_GOC, ctx.id, 'nhip'), String(Date.now())); } catch { /* thư mục đã dọn */ }
    if (ctx.uuTien) for (const s of ctx.uuTien) { try { writeFileSync(path.join(UU_TIEN_DIR, `uu-tien-lt.${s}`), ctx.id); } catch { /* */ } }
  } catch (e) {
    if (e instanceof Huy) {
      ctx.huy = true;
      log('   ⛔ web báo việc đã huỷ/xếp lại ⇒ dừng tiến trình con');
      for (const c of ctx.con) { try { process.kill(-c.pid!, 'SIGTERM'); } catch { /* đã chết */ } }
    } else log(`   (nhịp tim lỗi: ${String((e as Error).message).slice(0, 160)})`);
  }
}

// ─── Chạy lệnh (KHÔNG chặn vòng sự kiện ⇒ nhịp tim vẫn chạy khi chờ GPU) ───

async function chay(cmd: string, o: { input?: string; choPhepMa?: boolean; moiDong?: (l: string) => void; boBien?: string[] } = {}): Promise<{ out: string; code: number; duoi: string }> {
  const ctx = layCtx();
  kiemHuy();
  return new Promise((ok, hong) => {
    const env = { ...process.env };
    for (const b of o.boBien ?? []) delete env[b];
    const p = spawn('bash', ['-c', cmd], { detached: true, stdio: ['pipe', 'pipe', 'pipe'], env });
    ctx?.con.add(p);
    let out = '', duoi = '';
    p.stdout.on('data', (b: Buffer) => { const s = b.toString(); out += s; if (o.moiDong) s.split(/[\r\n]+/).forEach((l) => l.trim() && o.moiDong!(l)); });
    p.stderr.on('data', (b: Buffer) => { const s = b.toString(); duoi = (duoi + s).slice(-3000); if (o.moiDong) s.split(/[\r\n]+/).forEach((l) => l.trim() && o.moiDong!(l)); });
    p.stdin.end(o.input ?? '');
    p.on('error', hong);
    p.on('close', (code) => {
      ctx?.con.delete(p);
      if (ctx?.huy) return hong(new Huy());
      const c = code ?? 1;
      if (c !== 0 && !o.choPhepMa) return hong(new Error(`lệnh hỏng (mã ${c}): ${cmd.slice(0, 140)} … ${duoi.trim().split('\n').slice(-4).join(' | ')}`));
      ok({ out, code: c, duoi });
    });
  });
}

/** Lệnh trên máy GPU: vast7 qua ssh (stderr của vast có banner ⇒ chỉ giữ để báo lỗi), local ⇒ bash thẳng. */
const mayChay = (script: string, o: { choPhepMa?: boolean } = {}) =>
  MAY.ssh ? chay(`ssh -q -o ServerAliveInterval=30 -o ConnectTimeout=30 ${MAY.ssh} bash -s`, { input: script, ...o }) : chay(script, o);

async function dayLen(local: string, remote: string) {
  if (!MAY.ssh) { if (path.resolve(local) !== path.resolve(remote)) copyFileSync(local, remote); return; }
  await chay(`scp -q -o ConnectTimeout=30 ${q(local)} ${MAY.ssh}:${q(remote)}`);
}
async function keoVe(remote: string, local: string) {
  if (!MAY.ssh) { if (path.resolve(local) !== path.resolve(remote)) copyFileSync(remote, local); return; }
  await chay(`scp -q -o ConnectTimeout=30 ${MAY.ssh}:${q(remote)} ${q(local)}`);
}

/** Lệnh dưới khoá GPU, trong thư mục video-bai-giang. Mã 3 (doc.py thiếu VRAM) / 255 (ssh rớt) ⇒ chờ 30 s thử lại. */
async function gpu(cmd: string): Promise<string> {
  for (let lan = 0; ; lan++) {
    const r = await mayChay(`cd ${q(MAY.vbg)} && ${MAY.khoa} ${cmd}`, { choPhepMa: true });
    if (r.code === 0) return r.out;
    if ((r.code === 3 || r.code === 255) && lan < 40) { log(`   … GPU bận / ssh rớt (mã ${r.code}), chờ 30 s`); await ngu(30_000); kiemHuy(); continue; }
    throw new Error(`GPU hỏng (mã ${r.code}): ${r.duoi.trim().split('\n').slice(-4).join(' | ')}`);
  }
}

// ─── Colab (14/12/2026) ────────────────────────────────────────────────────
// GPU nhà (RTX 3060) chạy dây chuyền giọng 24/7 ⇒ việc lồng tiếng xếp sau khoá `.khoa-gpu` hàng giờ. Colab: mượn máy ct1 (L4) /
// ct2 (T4) mà `~/agent-nha/colab/dieu-colab.sh` đang thuê cho làn giọng — đã có F5 + faster-whisper + model cuong8 ở /root;
// L4 24 GB thừa chỗ cạnh 2 khe đọc giọng ⇒ việc lồng tiếng chạy SONG SONG, không xếp hàng (ưu tiên = không phải chờ).
// Mọi thứ của trạm nằm ở /content/lt/<jobId>/ (không đụng tên xong-*/hong-* ở /content mà bộ điều phối quét).
// Bẫy đã biết: việc dài trong VM chạy bằng python Popen(start_new_session) — `nohup … &` trong %%bash làm `colab exec` treo;
// tải lên tệp lớn theo mẩu 64 MB.
class ColabHong extends Error {}
const COLAB_PATH = `export PATH="$HOME/.local/bin:$PATH" PYTHON_KEYRING_BACKEND=keyrings.alt.file.PlaintextKeyring;`;
const MAU_UP = 60 * 1024 * 1024;

/** Chạy một ô %%bash ngắn trên máy Colab ⇒ { out, ma } (ma = mã thoát của lệnh cuối). Không trả lời ⇒ ColabHong. */
async function colabEx(s: string, script: string, giay = 25): Promise<{ out: string; ma: number }> {
  for (let lan = 0; ; lan++) {
    const r = await chay(`${COLAB_PATH} timeout -k 5 ${giay + 15} colab exec -s ${s} --timeout ${giay}`,
      { input: `%%bash\n{\n${script}\n}\necho "__MA=$?"\n`, choPhepMa: true });
    const m = [...r.out.matchAll(/__MA=(\d+)/g)].pop();
    if (m) return { out: r.out.slice(0, m.index), ma: Number(m[1]) };
    if (lan >= 2) throw new ColabHong(`colab exec ${s} không trả lời (mã ${r.code}): ${(r.duoi || r.out).trim().slice(-200)}`);
    await ngu(10_000);
  }
}
async function colabSong(s: string): Promise<boolean> {
  const r = await chay(`${COLAB_PATH} timeout -k 10 90 colab sessions </dev/null`, { choPhepMa: true });
  return new RegExp(`^\\[${s}\\] `, 'm').test(r.out);
}
async function colabUp(s: string, local: string, remote: string) {
  const co = statSync(local).size;
  const len1 = async (f: string, r: string) => {
    for (let k = 0; ; k++) {
      const x = await chay(`${COLAB_PATH} timeout -k 10 600 colab upload -s ${s} ${q(f)} ${q(r)} </dev/null`, { choPhepMa: true });
      if (x.code === 0) return;
      if (k >= 2) throw new ColabHong(`colab upload ${path.basename(f)} hỏng: ${x.duoi.trim().slice(-200)}`);
      await ngu(5000);
    }
  };
  if (co <= MAU_UP) await len1(local, remote);
  else {
    const tam = `${local}.manh`; rmSync(tam, { recursive: true, force: true }); mkdirSync(tam);
    await chay(`split -b 64m -d -a 3 ${q(local)} ${q(`${tam}/m.`)}`);
    const ds = readdirSync(tam).sort();
    for (const f of ds) { kiemHuy(); await len1(path.join(tam, f), `${remote}.${f}`); }
    rmSync(tam, { recursive: true, force: true });
    await colabEx(s, `cat ${ds.map((f) => q(`${remote}.${f}`)).join(' ')} > ${q(remote)} && rm -f ${ds.map((f) => q(`${remote}.${f}`)).join(' ')}`);
  }
  const r = await colabEx(s, `stat -c %s ${q(remote)}`);
  if (Number(r.out.trim()) !== co) throw new ColabHong(`tải lên ${path.basename(local)} lệch cỡ (${r.out.trim()} ≠ ${co})`);
}
async function colabDown(s: string, remote: string, local: string) {
  const r = await colabEx(s, `stat -c %s ${q(remote)}`);
  const co = Number(r.out.trim());
  if (r.ma !== 0 || !co) throw new ColabHong(`trên Colab không có ${remote}`);
  for (let k = 0; ; k++) {
    const x = await chay(`${COLAB_PATH} timeout -k 10 900 colab download -s ${s} ${q(remote)} ${q(local + '.part')} </dev/null`, { choPhepMa: true });
    if (x.code === 0 && existsSync(local + '.part') && statSync(local + '.part').size === co) { renameSync(local + '.part', local); return; }
    if (k >= 2) throw new ColabHong(`colab download ${path.basename(remote)} hỏng: ${x.duoi.trim().slice(-200)}`);
    await ngu(5000);
  }
}
/** Đầu mọi kịch bản chạy trong VM (như tho1.sh): thư viện cuDNN của gói nvidia-* cho ctranslate2 (faster-whisper). */
const COLAB_DAU = `set -eo pipefail
N=$(python3 -c "import nvidia;print(list(nvidia.__path__)[0])" 2>/dev/null || true); [ -n "$N" ] && export LD_LIBRARY_PATH=$(ls -d $N/*/lib 2>/dev/null | tr "\\n" ":")$LD_LIBRARY_PATH
export HF_HUB_DISABLE_PROGRESS_BARS=1`;

/** Chạy NỀN một kịch bản trong VM rồi chờ (hỏi mỗi 15 s; nhịp tim lên web vẫn chạy). Trả mã thoát + đuôi log. */
async function colabNen(s: string, dir: string, tag: string, script: string, o: { gioiHanGiay?: number; moiLan?: (duoi: string) => void; dem?: string } = {}): Promise<{ ma: number; duoi: string }> {
  // Trạm khởi động lại giữa chừng (14/12): bước trong VM vẫn chạy/đã xong ⇒ đón tiếp, không chạy lại từ đầu.
  const cu = await colabEx(s, `cat ${q(`${dir}/${tag}.ma`)} 2>/dev/null | sed 's/^/MA:/'; pgrep -f ${q(`${dir}/${tag}.sh`)} >/dev/null && echo DANG-CHAY; true`).catch(() => null);
  const daXong = cu?.out.match(/^MA:0$/m);
  if (daXong || cu?.out.includes('DANG-CHAY')) log(`   Colab ${s}: bước ${tag} ${daXong ? 'đã xong từ trước' : 'đang chạy dở'} ⇒ đón tiếp`);
  if (daXong) return { ma: 0, duoi: '' };
  if (!cu?.out.includes('DANG-CHAY')) await giaoNen(s, dir, tag, script);
  return choNen(s, dir, tag, o);
}

async function giaoNen(s: string, dir: string, tag: string, script: string) {
  const tamLocal = path.join(os.tmpdir(), `lt-${tag}-${Date.now()}.sh`);
  writeFileSync(tamLocal, `${COLAB_DAU}\ncd ${q(dir)}\n${script}\n`);
  await colabUp(s, tamLocal, `${dir}/${tag}.sh`);
  rmSync(tamLocal, { force: true });
  await colabEx(s, `rm -f ${q(`${dir}/${tag}.ma`)} ${q(`${dir}/${tag}.log`)}`);
  const py = `import subprocess\nsubprocess.Popen(['bash','-c',${JSON.stringify(`bash ${dir}/${tag}.sh > ${dir}/${tag}.log 2>&1; echo $? > ${dir}/${tag}.ma.t; mv ${dir}/${tag}.ma.t ${dir}/${tag}.ma`)}],stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)\nprint('GIAO-OK')\n`;
  // 14/12: `colab exec` thỉnh thoảng TREO dù việc đã chạy trong VM (đo: 6 phút, `timeout` gửi TERM bị lờ) ⇒ -k (KILL) +
  // không tin mỗi chữ GIAO-OK: hỏi thẳng VM xem tệp log của việc đã có chưa.
  for (let lan = 0; ; lan++) {
    const g = await chay(`${COLAB_PATH} timeout -k 5 50 colab exec -s ${s} --timeout 35`, { input: py, choPhepMa: true });
    if (g.out.includes('GIAO-OK')) break;
    const co = await colabEx(s, `test -e ${q(`${dir}/${tag}.log`)} && echo DA-CHAY; true`).catch(() => ({ out: '', ma: 1 }));
    if (co.out.includes('DA-CHAY')) { log(`   (colab exec ${s} không trả lời lúc giao ${tag}, nhưng việc đã chạy trong VM)`); break; }
    if (lan >= 1) throw new ColabHong(`không giao được ${tag} cho ${s}: ${(g.duoi || g.out).trim().slice(-200)}`);
  }
}

async function choNen(s: string, dir: string, tag: string, o: { gioiHanGiay?: number; moiLan?: (duoi: string) => void; dem?: string }): Promise<{ ma: number; duoi: string }> {
  const t0 = Date.now();
  let hong = 0;
  for (;;) {
    await ngu(15_000);
    kiemHuy();
    let r: { out: string; ma: number };
    try { r = await colabEx(s, `cat ${q(`${dir}/${tag}.ma`)} 2>/dev/null | sed 's/^/MA:/'; tail -n 4 ${q(`${dir}/${tag}.log`)} 2>/dev/null;${o.dem ? ` echo "DEM:$(ls ${q(o.dem)} 2>/dev/null | grep -c '\\.wav$')";` : ''} true`); hong = 0; }
    catch (e) { if (++hong >= 8) throw e; continue; }
    const m = r.out.match(/^MA:(\d+)/m);
    const duoi = r.out.replace(/^MA:\d+\n?/m, '').trim();
    if (m) return { ma: Number(m[1]), duoi };
    o.moiLan?.(duoi);
    if (o.gioiHanGiay && Date.now() - t0 > o.gioiHanGiay * 1000) {
      await colabEx(s, `pkill -f ${q(`${dir}/${tag}.sh`)}; true`).catch(() => {});
      throw new ColabHong(`${tag} quá ${Math.round(o.gioiHanGiay / 60)} phút trên ${s}`);
    }
  }
}

/** Chọn máy Colab còn sống + đủ VRAM trống (≥ 7 GB). Không có ⇒ null. */
async function chonColab(bo: Set<string> = new Set()): Promise<string | null> {
  for (const s of COLAB_MAY) {
    if (bo.has(s)) continue;
    try {
      if (!(await colabSong(s))) continue;
      const r = await colabEx(s, 'nvidia-smi --query-gpu=memory.free --format=csv,noheader,nounits | head -1');
      const trong = Number(r.out.trim());
      if (r.ma === 0 && trong >= 7000) return s;
      log(`   Colab ${s}: VRAM trống ${trong} MiB — bỏ qua`);
    } catch (e) { log(`   Colab ${s} không dùng được: ${String((e as Error).message).slice(0, 160)}`); }
  }
  return null;
}

/** Thư mục việc trên VM + cài một lần những gì máy làn giọng chưa có (demucs; lt-remote.py mới). */
async function chuanBiColab(s: string, jobId: string): Promise<string> {
  const dir = `/content/lt/${jobId}`;
  const r = await colabEx(s, `mkdir -p ${q(dir)} && (python3 -c "import demucs" 2>/dev/null || pip install -q demucs >/dev/null 2>&1) && python3 -c "import demucs, faster_whisper, f5_tts; print('SAN-SANG')"`, 600);
  if (!r.out.includes('SAN-SANG')) throw new ColabHong(`máy ${s} thiếu demucs/faster_whisper/f5_tts: ${r.out.slice(-200)}`);
  await colabUp(s, path.join(DIR, 'lt-remote.py'), `${dir}/lt-remote.py`);
  return dir;
}

/** Bước 1+2 trên Colab: tải âm thanh (AAC) lên ⇒ Demucs + Whisper large-v3 trong MỘT lượt ⇒ kéo về vocals/nền + lời gốc. */
async function tachNgheColab(s: string, dir: string, vao: string, LAM: string, lang: string, giongGoc: string, nen: string, loiGoc: string) {
  const ctx = layCtx();
  const am = path.join(LAM, 'goc.m4a');
  const coSan = await colabEx(s, `cat ${q(`${dir}/tach-nghe.ma`)} 2>/dev/null | sed 's/^/MA:/'; pgrep -f ${q(`${dir}/tach-nghe.sh`)} >/dev/null && echo DANG-CHAY; true`).catch(() => null);
  if (!(coSan?.out.match(/^MA:0$/m) || coSan?.out.includes('DANG-CHAY'))) { // trạm khởi động lại ⇒ khỏi tách + gửi lại âm thanh
    await chay(`ffmpeg -nostdin -loglevel error -y -i ${q(vao)} -vn -ac 2 -ar 44100 -c:a aac -b:a 256k ${q(am)}`);
    await baoTienDo('lam', 'Gửi âm thanh lên máy GPU (Colab)', 12);
    await colabUp(s, am, `${dir}/goc.m4a`);
    rmSync(am, { force: true });
  }
  await baoTienDo('lam', `Tách giọng gốc + nghe lời (GPU Colab ${s})`, 15);
  const kq = await colabNen(s, dir, 'tach-nghe', `
ffmpeg -nostdin -loglevel error -y -i goc.m4a -ac 2 -ar 44100 goc.wav
echo "tách giọng…"
python3 lt-remote.py tach goc.wav tach
D=tach/htdemucs/goc
ffmpeg -nostdin -loglevel error -y -i $D/vocals.wav -ac 1 -ar 16000 vocals16.wav
echo "nghe lời gốc…"
python3 lt-remote.py nghe vocals16.wav ${q(lang)} loi-goc.json
ffmpeg -nostdin -loglevel error -y -i $D/vocals.wav -c:a aac -b:a 192k vocals.m4a
ffmpeg -nostdin -loglevel error -y -i $D/no_vocals.wav -c:a aac -b:a 192k nen.m4a
rm -rf tach goc.wav goc.m4a vocals16.wav
echo "TACH-NGHE-XONG"`, {
    gioiHanGiay: 3 * 3600,
    moiLan: (d) => { if (ctx && /nghe lời gốc/.test(d) && ctx.phanTram < 25) { ctx.buoc = `Nghe & chép lời gốc (GPU Colab ${s})`; ctx.phanTram = 25; } },
  });
  if (kq.ma !== 0) throw new Error(`Colab ${s}: tách/nghe hỏng (mã ${kq.ma}): ${kq.duoi.slice(-300)}`);
  for (const [r, l] of [['vocals.m4a', giongGoc], ['nen.m4a', nen]] as const) {
    await colabDown(s, `${dir}/${r}`, `${l}.m4a`);
    await chay(`ffmpeg -nostdin -loglevel error -y -i ${q(`${l}.m4a`)} -c:a flac ${q(`${l}.tmp.flac`)}`);
    rmSync(`${l}.m4a`, { force: true });
  }
  await colabDown(s, `${dir}/loi-goc.json`, loiGoc + '.part');
  renameSync(`${giongGoc}.tmp.flac`, giongGoc); renameSync(`${nen}.tmp.flac`, nen); renameSync(loiGoc + '.part', loiGoc);
  await colabEx(s, `rm -f ${q(`${dir}/vocals.m4a`)} ${q(`${dir}/nen.m4a`)}`).catch(() => {});
}

/** Một lượt đọc trên Colab: F5 cuong8 đọc + Whisper nghe lại ⇒ các .flac vào AM, trả đường tệp nghe cục bộ.
 *  `phan` ('' | 'a' | 'b') = phần của lượt khi chia cho 2 máy. */
async function docLuotColab(s: string, dir: string, vong: number, viecTam: string, AM: string, LAM: string, phan = '',
  baoDem?: (phan: string, n: number, tong: number) => void): Promise<string> {
  const ctx = layCtx();
  // đường của ref trên VM: /home/<user>/… ⇒ /root/… (bo.tar của làn giọng chép y cây thư mục nhà)
  const v = JSON.parse(readFileSync(viecTam, 'utf8'));
  const soMau = (v.cau as unknown[]).length;
  v.ref = String(v.ref).replace(HOME + '/', '/root/');
  const t = `v${vong}${phan}`;
  const fV = path.join(LAM, `viec-colab-${t}.json`);
  writeFileSync(fV, JSON.stringify(v));
  await colabUp(s, fV, `${dir}/viec-${t}.json`);
  const bao = baoDem ?? ((_p: string, n: number, tong: number) => {
    if (ctx) { ctx.buoc = `${vong ? 'Đọc lại' : 'Giọng bạn đang đọc'} ${n}/${tong} mẩu (GPU Colab ${s})`; ctx.phanTram = Math.round(50 + (vong ? 8 * vong : 0) + Math.min(1, n / tong) * (vong ? 6 : 26)); }
  });
  for (let lan = 0; ; lan++) {
    const kq = await colabNen(s, dir, `doc-${t}`, `
rm -rf lo-${t} am-${t}.tar
cd /root/video-bai-giang
set +e; python doc.py ${q(`${dir}/viec-${t}.json`)} ${q(`${dir}/lo-${t}`)} 2>&1 | grep -v Warning | tail -3; M=\${PIPESTATUS[0]}; set -e
[ "$M" = 0 ] || exit $M
cd ${q(dir)}
python3 lt-remote.py nghe-vi lo-${t} lo-${t}/nghe.json
cd lo-${t} && for f in *.wav; do ffmpeg -nostdin -loglevel error -y -i "$f" -c:a flac "\${f%.wav}.flac"; done
tar cf ../am-${t}.tar *.flac nghe.json
cd .. && rm -rf lo-${t}`, {
      gioiHanGiay: 4 * 3600,
      dem: `${dir}/lo-${t}`,
      moiLan: (d) => { const m = d.match(/DEM:(\d+)/); if (m && soMau) bao(phan, Number(m[1]), soMau); },
    });
    if (kq.ma === 0) break;
    if (kq.ma === 3 && lan < 20) { log(`   Colab ${s}: VRAM chật (doc.py mã 3) — chờ 30 s`); await ngu(30_000); continue; }
    throw new Error(`Colab ${s}: F5 đọc hỏng (mã ${kq.ma}): ${kq.duoi.slice(-300)}`);
  }
  bao(phan, soMau, soMau);
  const tar = path.join(LAM, `am-${t}.tar`);
  await colabDown(s, `${dir}/am-${t}.tar`, tar);
  const tamX = path.join(LAM, `am-${t}`); rmSync(tamX, { recursive: true, force: true }); mkdirSync(tamX);
  await chay(`tar xf ${q(tar)} -C ${q(tamX)}`);
  for (const f of readdirSync(tamX)) if (f.endsWith('.flac')) renameSync(path.join(tamX, f), path.join(AM, f));
  const fNghe = path.join(LAM, `nghe-${t}.json`);
  renameSync(path.join(tamX, 'nghe.json'), fNghe);
  rmSync(tamX, { recursive: true, force: true }); rmSync(tar, { force: true });
  await colabEx(s, `rm -f ${q(`${dir}/am-${t}.tar`)}`).catch(() => {});
  return fNghe;
}

/** Trọng số chia việc theo loại GPU (L4/A100 ≈ 2× T4 với F5). */
async function trongSoGpu(s: string): Promise<number> {
  const r = await colabEx(s, 'nvidia-smi --query-gpu=name --format=csv,noheader | head -1').catch(() => null);
  return /T4/.test(r?.out ?? '') ? 1 : 2;
}

/** Máy Colab thứ hai cho việc này (chuẩn bị một lần); không có ⇒ null. */
async function layMayPhu(gj: GpuViec): Promise<{ s: string; dir: string } | null> {
  if (gj.phu) return gj.phu;
  if (!gj.c) return null;
  const s = await chonColab(new Set([gj.c.s, ...gj.daThu]));
  if (!s) return null;
  try { gj.phu = { s, dir: await chuanBiColab(s, gj.jobId) }; danhDauUuTien(s); log(`   GPU phụ: Colab ${s} (chia đôi lượt đọc)`); return gj.phu; } catch (e) {
    if (e instanceof Huy) throw e;
    log(`   Colab ${s} không làm máy phụ được: ${String((e as Error).message).slice(0, 160)}`); gj.daThu.add(s); return null;
  }
}

/** Lượt đọc trên Colab, chia cho 2 máy khi đủ dài. Máy nào rớt giữa chừng ⇒ phần của nó chạy lại trên máy còn lại. */
async function docLuotSongSong(gj: GpuViec, c: { s: string; dir: string }, vong: number, viecTam: string, AM: string, LAM: string): Promise<string> {
  const ctx = layCtx();
  const v = JSON.parse(readFileSync(viecTam, 'utf8'));
  const cau = v.cau as unknown[];
  const phu = cau.length >= MAU_CHIA_DOI ? await layMayPhu(gj) : null;
  if (!phu) return docLuotColab(c.s, c.dir, vong, viecTam, AM, LAM);
  const [wC, wP] = [await trongSoGpu(c.s), await trongSoGpu(phu.s)];
  const k = Math.max(1, Math.min(cau.length - 1, Math.round((cau.length * wC) / (wC + wP))));
  const fA = path.join(LAM, `viec-v${vong}a.json`), fB = path.join(LAM, `viec-v${vong}b.json`);
  writeFileSync(fA, JSON.stringify({ ...v, cau: cau.slice(0, k) }));
  writeFileSync(fB, JSON.stringify({ ...v, cau: cau.slice(k) }));
  log(`   chia lượt đọc ${vong + 1}: ${c.s} ${k} mẩu · ${phu.s} ${cau.length - k} mẩu`);
  const dem: Record<string, number> = { a: 0, b: 0 };
  const bao = (p: string, n: number) => {
    dem[p] = n;
    const tong = dem.a! + dem.b!;
    if (ctx) { ctx.buoc = `${vong ? 'Đọc lại' : 'Giọng bạn đang đọc'} ${tong}/${cau.length} mẩu (2 máy GPU Colab)`; ctx.phanTram = Math.round(50 + (vong ? 8 * vong : 0) + Math.min(1, tong / cau.length) * (vong ? 6 : 26)); }
  };
  const kq = await Promise.allSettled([
    docLuotColab(c.s, c.dir, vong, fA, AM, LAM, 'a', bao),
    docLuotColab(phu.s, phu.dir, vong, fB, AM, LAM, 'b', bao),
  ]);
  const ds: string[] = [];
  for (const [i, r] of kq.entries()) {
    if (r.status === 'fulfilled') { ds.push(r.value); continue; }
    const e = r.reason;
    if (e instanceof Huy || !(e instanceof ColabHong)) throw e;
    // máy của phần này rớt ⇒ chạy lại phần đó trên máy kia
    const [hong, con, f, p] = i === 0 ? [c, phu, fA, 'a'] : [phu, c, fB, 'b'];
    log(`   Colab ${hong.s} rớt giữa lượt đọc (${String(e.message).slice(0, 120)}) ⇒ phần ${p} chạy lại trên ${con.s}`);
    gj.daThu.add(hong.s);
    if (i === 0) { gj.c = phu; } gj.phu = null;
    ds.push(await docLuotColab(con.s, con.dir, vong, f, AM, LAM, p, bao));
  }
  const gop: Record<string, unknown> = {};
  for (const f of ds) Object.assign(gop, JSON.parse(readFileSync(f, 'utf8')));
  const fNghe = path.join(LAM, `nghe-v${vong}.json`);
  writeFileSync(fNghe, JSON.stringify(gop));
  return fNghe;
}

function danhDauUuTien(s: string) {
  const ctx = layCtx();
  if (!ctx) return;
  (ctx.uuTien ??= new Set()).add(s);
  try { writeFileSync(path.join(UU_TIEN_DIR, `uu-tien-lt.${s}`), ctx.id); } catch { /* */ }
}
function boUuTien(ctx: Ctx) {
  // Hai việc có thể cùng đánh dấu một máy: chỉ gỡ dấu khi máy đó không còn việc nào khác của trạm đang giữ.
  for (const s of ctx.uuTien ?? []) {
    const khac = [...dangLam].find((c) => c !== ctx && c.uuTien?.has(s));
    try { if (khac) writeFileSync(path.join(UU_TIEN_DIR, `uu-tien-lt.${s}`), khac.id); else rmSync(path.join(UU_TIEN_DIR, `uu-tien-lt.${s}`), { force: true }); } catch { /* */ }
  }
}

interface GpuViec { jobId: string; c: { s: string; dir: string } | null; phu?: { s: string; dir: string } | null; daThu: Set<string>; local: boolean }
const localSanSang = () => !!MAY.ssh || (existsSync(MAY.pyDemucs) && existsSync(MAY.pyWhisper) && existsSync(MAY.pyF5));
/** Chạy một bước GPU: Colab trước (đổi máy nếu máy đang dùng chết), hết máy ⇒ GPU nhà (nếu đã cài), không thì báo lỗi rõ ràng. */
let gpuDangDung = 0;
/** Cổng GPU của trạm (LT_GPU_SONG_SONG): việc kia đang tách/đọc ⇒ chờ (báo lên web), huỷ được khi chờ. */
async function quaCongGpu<T>(ten: string, f: () => Promise<T>): Promise<T> {
  if (gpuDangDung >= GPU_SONG_SONG) {
    const ctx = layCtx();
    const cu = ctx ? { buoc: ctx.buoc, phanTram: ctx.phanTram } : null;
    if (ctx) await baoTienDo('lam', `Chờ máy GPU (việc khác đang dùng) — bước kế: ${ten}`, ctx.phanTram);
    while (gpuDangDung >= GPU_SONG_SONG) { kiemHuy(); await ngu(2000); }
    if (ctx && cu) Object.assign(ctx, cu);
  }
  gpuDangDung++;
  try { return await f(); } finally { gpuDangDung--; }
}
async function voiGpu<T>(gj: GpuViec, ten: string, fColab: (c: { s: string; dir: string }) => Promise<T>, fLocal: () => Promise<T>): Promise<T> {
  return quaCongGpu(ten, () => voiGpu1(gj, ten, fColab, fLocal));
}
async function voiGpu1<T>(gj: GpuViec, ten: string, fColab: (c: { s: string; dir: string }) => Promise<T>, fLocal: () => Promise<T>): Promise<T> {
  if (GPU === 'colab' && !gj.local) {
    for (;;) {
      if (!gj.c) {
        const s = await chonColab(gj.daThu);
        if (!s) break;
        try { gj.c = { s, dir: await chuanBiColab(s, gj.jobId) }; danhDauUuTien(s); log(`   GPU: Colab ${s}`); } catch (e) {
          if (e instanceof Huy) throw e;
          log(`   Colab ${s} chưa sẵn sàng: ${String((e as Error).message).slice(0, 200)}`); gj.daThu.add(s); continue;
        }
      }
      try { return await fColab(gj.c); } catch (e) {
        if (e instanceof Huy || !(e instanceof ColabHong)) throw e;
        log(`   Colab ${gj.c.s} hỏng giữa bước "${ten}" (${String(e.message).slice(0, 200)}) — đổi máy`);
        gj.daThu.add(gj.c.s); gj.c = null;
      }
    }
    if (!LUI_LOCAL || !localSanSang()) throw new Error('Không có máy GPU Colab nào dùng được (ct1/ct2 tắt, mất phiên hoặc đầy VRAM) và GPU nhà chưa cài Demucs/Whisper — bấm "Thử lại" sau ít phút.');
    log(`   không có máy Colab ⇒ bước "${ten}" lùi về GPU nhà`);
    gj.local = true;
  }
  if (!localSanSang()) throw new Error(`GPU nhà chưa cài đủ Python cho trạm (${MAY.pyDemucs} / ${MAY.pyWhisper}) — xem README trạm.`);
  return fLocal();
}

// ─── Bộ mã hoá H.264 (14/12/2026) ──────────────────────────────────────────
// Fedora cài `ffmpeg-free` — KHÔNG có libx264 (bằng sáng chế). Việc thật đầu tiên (18/11) chết ở 82% "Unknown encoder 'libx264'"
// sau 22 giờ. Dò một lần: libx264 → h264_nvenc (chip mã hoá riêng của card, không ăn CUDA của dây chuyền giọng) → libopenh264.
let _h264: string | null = null;
async function maH264(): Promise<string> {
  if (_h264) return _h264;
  const thu = [
    process.env.LT_H264,
    '-c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p',
    '-c:v h264_nvenc -preset p5 -rc vbr -cq 21 -b:v 0 -pix_fmt yuv420p',
    '-c:v libopenh264 -b:v 6M -pix_fmt yuv420p',
  ].filter(Boolean) as string[];
  for (const t of thu) {
    const r = await chay(`ffmpeg -nostdin -loglevel error -f lavfi -i testsrc=d=0.3:s=640x360:r=30 ${t} -f null -`, { choPhepMa: true });
    if (r.code === 0) { _h264 = t; log(`   bộ mã hoá hình: ${t.split(' ')[1]}`); return t; }
  }
  throw new Error('ffmpeg máy nhà không có bộ mã hoá H.264 nào chạy được (libx264 / h264_nvenc / libopenh264)');
}

const doDai = async (f: string) => Number((await chay(`ffprobe -v error -show_entries format=duration -of csv=p=0 ${q(f)}`)).out.trim()) || 0;
async function fpsCua(f: string): Promise<number> {
  const s = (await chay(`ffprobe -v error -select_streams v:0 -show_entries stream=avg_frame_rate -of csv=p=0 ${q(f)}`, { choPhepMa: true })).out.trim();
  const [a, b] = s.split('/').map(Number);
  const v = b ? a! / b : Number(a);
  return Number.isFinite(v) && v > 5 && v < 121 ? v : 30;
}

// ─── Chữ đọc (đúng đường sản xuất video bài giảng) ─────────────────────────

let chuDocGoc: (s: string) => string;
let docSoTrongChu: ((s: string) => string) | undefined;
async function napPhienAm() {
  const f = path.join(GIONG, 'phienAmBai.ts');
  const m = await import(pathToFileURL(f).href);
  chuDocGoc = m.chuDocGoc;
  docSoTrongChu = m.docSoTrongChu;
  if (typeof chuDocGoc !== 'function') throw new Error(`${f} không có chuDocGoc`);
}

// ─── Một việc ──────────────────────────────────────────────────────────────

interface NhanViec {
  job: { id: string; url: string | null; tep: { ten: string; kichThuoc: number } | null; tenVideo: string | null; lang: string; goc: number; nhip: 'cho-giong' | 'tang-toc';
    /** Bản video xuất ra (web cũ không gửi ⇒ cả hai). */
    banRa?: 'ca-hai' | 'vi' | 'vi-goc';
    nhacNen: { loai: 'goc' | 'thu-vien' | 'tep' | 'khong'; amLuong: number; ten?: string; id?: string } };
  vao?: { url: string };
  nhac?: { url: string };
}
type CauVi = Cau & { vi?: string };

async function lamViec(n: NhanViec) {
  const ctx: Ctx = { id: n.job.id, trangThai: 'tai', buoc: 'Trạm đã nhận việc', phanTram: 0, huy: false, con: new Set() };
  dangLam.add(ctx);
  try { await viecHien.run(ctx, () => lamViec1(n, ctx)); } finally { dangLam.delete(ctx); }
}
async function lamViec1(n: NhanViec, ctx: Ctx) {
  const { job } = n;
  const LAM = path.join(LAM_GOC, job.id);
  mkdirSync(LAM, { recursive: true });
  writeFileSync(path.join(LAM, 'nhan.json'), JSON.stringify(n)); // trạm khởi động lại ⇒ làm tiếp ngay (xem lamTiepViecDo)
  const R = MAY.ssh ? `${MAY.goc}/${job.id}` : LAM;
  const id8 = job.id.slice(0, 8);
  const nhip = setInterval(() => { void nhipTim(ctx); }, 60_000);
  const gj: GpuViec = { jobId: job.id, c: null, daThu: new Set(), local: false };
  log(`▶ việc ${job.id} ${job.url ?? job.tep?.ten ?? ''} · nhịp ${job.nhip} · nhạc ${job.nhacNen.loai} · xuất ${job.banRa ?? 'ca-hai'}`);
  try {
    // ── 0. lấy video + nhạc ──
    kiemO(LAM, O_TRONG_TOI_THIEU, 'trước khi tải video');
    const vao = await layVideo(n, LAM);
    const ten = (job.tenVideo || (existsSync(path.join(LAM, 'tieu-de.txt')) ? readFileSync(path.join(LAM, 'tieu-de.txt'), 'utf8').trim().split('\n')[0] : '') || 'video').trim();
    ctx.tenVideo = ten;
    const nhacTep = path.join(LAM, 'nhac.bin');
    if (n.nhac && !existsSync(nhacTep)) {
      await baoTienDo('tai', 'Tải nhạc nền', 10);
      await chay(`curl -gfsSL --retry 3 -o ${q(nhacTep + '.part')} ${q(n.nhac.url)}`);
      renameSync(nhacTep + '.part', nhacTep);
    }
    const tongDai = await doDai(vao);
    if (!tongDai) throw new Error('Không đọc được độ dài video (tệp hỏng?)');
    // Video dài (1–3 giờ): đo ổ NGAY, chặn sớm với câu rõ ràng thay vì chết giữa chừng ở bước ghép.
    kiemO(LAM, dungLuongCan(tongDai, statSync(vao).size) - statSync(vao).size, `cho video ${(tongDai / 3600).toFixed(1)} giờ`);

    await mayChay(`mkdir -p ${q(R)}`);
    const remotePy = MAY.ssh ? `${R}/lt-remote.py` : path.join(DIR, 'lt-remote.py');
    if (MAY.ssh) await dayLen(path.join(DIR, 'lt-remote.py'), remotePy);

    // ── 1+2. tách giọng gốc / nhạc nền + Whisper chép lời gốc (kèm mốc từng từ) ──
    const giongGoc = path.join(LAM, 'vocals.flac'), nen = path.join(LAM, 'nen.flac');
    const loiGoc = path.join(LAM, 'loi-goc.json');
    const lam12Local = async () => {
      if (!existsSync(nen) || !existsSync(giongGoc)) {
        await baoTienDo('lam', 'Tách giọng gốc khỏi nhạc nền', 12);
        const amGoc = path.join(LAM, 'goc.wav');
        await chay(`ffmpeg -nostdin -loglevel error -y -i ${q(vao)} -vn -ac 2 -ar 44100 ${q(amGoc)}`);
        await dayLen(amGoc, `${R}/goc.wav`);
        await gpu(`${MAY.pyDemucs} ${q(remotePy)} tach ${q(`${R}/goc.wav`)} ${q(`${R}/tach`)} >/dev/null`);
        await mayChay(`cd ${q(`${R}/tach/htdemucs/goc`)} && ffmpeg -nostdin -loglevel error -y -i vocals.wav -c:a flac vocals.flac && ffmpeg -nostdin -loglevel error -y -i no_vocals.wav -c:a flac nen.flac`);
        await keoVe(`${R}/tach/htdemucs/goc/vocals.flac`, giongGoc + '.part');
        await keoVe(`${R}/tach/htdemucs/goc/nen.flac`, nen + '.part');
        renameSync(giongGoc + '.part', giongGoc); renameSync(nen + '.part', nen);
        rmSync(amGoc, { force: true });
        await mayChay(`rm -rf ${q(`${R}/tach`)} ${q(`${R}/goc.wav`)}`);
      }

      if (!existsSync(loiGoc)) {
        await baoTienDo('lam', 'Nghe & chép lời gốc', 25);
        const v16 = path.join(LAM, 'vocals16.wav');
        await chay(`ffmpeg -nostdin -loglevel error -y -i ${q(giongGoc)} -ac 1 -ar 16000 ${q(v16)}`);
        await dayLen(v16, `${R}/vocals16.wav`);
        await gpu(`${MAY.pyWhisper} ${q(remotePy)} nghe ${q(`${R}/vocals16.wav`)} ${q(job.lang)} ${q(`${R}/loi-goc.json`)}`);
        await keoVe(`${R}/loi-goc.json`, loiGoc + '.part');
        renameSync(loiGoc + '.part', loiGoc);
        rmSync(v16, { force: true });
      }
    };
    if (!existsSync(nen) || !existsSync(giongGoc) || !existsSync(loiGoc)) {
      await voiGpu(gj, 'tách + nghe', (c) => tachNgheColab(c.s, c.dir, vao, LAM, job.lang, giongGoc, nen, loiGoc), lam12Local);
    }
    const goc = JSON.parse(readFileSync(loiGoc, 'utf8')) as { lang: string; seg: Doan[] };
    const caus: CauVi[] = gopCau(goc.seg, goc.lang);
    if (!caus.length) throw new Error('Whisper không nghe ra lời nào trong video (video không có lời nói?)');
    log(`   ngôn ngữ ${goc.lang} · ${goc.seg.length} đoạn ⇒ ${caus.length} câu (gom theo câu trọn; câu > 15 s mới tách)`);

    // ── 3. dịch (qua web — trạm không giữ khoá LLM) ──
    await buocDich(job.id, LAM, caus, goc.lang, tongDai);

    // ── 4. giọng cuong8 đọc + nghe lại chấm điểm ──
    const doc = await buocDoc(LAM, R, remotePy, id8, caus, gj);

    // ── 5. canh mốc + kéo dài hình + trộn ──
    const ra = await buocTron(LAM, job, n, vao, nen, giongGoc, caus, doc, tongDai, goc.lang, ten);

    // ── đẩy kết quả ──
    await baoTienDo('lam', 'Đẩy kết quả lên kho', 96);
    const ds = Object.entries(ra.tep).map(([loai, f]) => ({ loai, ten: path.basename(f), kichThuoc: statSync(f).size, kieu: KIEU[loai]! }));
    const len = await api('POST', `/${job.id}/len-ket-qua`, { tep: ds });
    for (const t of len.data.tep as { loai: string; url: string; kieu: string }[]) {
      kiemHuy();
      const f = ra.tep[t.loai]!;
      await chay(`curl -gfsS --retry 3 -X PUT -H ${q(`Content-Type: ${t.kieu}`)} -T ${q(f)} ${q(t.url)} -o /dev/null`);
    }
    await api('POST', `/${job.id}/xong`, { thoiLuong: ra.thoiLuong, ketQua: ds, tenVideo: ten, buoc: ra.tomTat });
    log(`✓ xong ${job.id}: ${ra.tomTat}`);
    if (GIU_RA) {
      try {
        const d = path.join(GIU_RA, `${new Date().toISOString().slice(0, 10)} ${ten.replace(/[\/\\:*?"<>|]+/g, ' ').trim().slice(0, 120)} (${id8})`);
        mkdirSync(d, { recursive: true });
        for (const f of Object.values(ra.tep)) renameSync(f, path.join(d, path.basename(f)));
        const sn = path.join(LAM, 'song-ngu.srt');
        if (existsSync(sn)) renameSync(sn, path.join(d, `${path.basename(ra.tep['srt-vi'] ?? 'video.vi.srt').replace(/\.vi\.srt$/, '')}.song-ngu.srt`));
        log(`   bản lưu ở máy nhà: ${d}`);
      } catch (e) { log(`   (không giữ được bản lưu ở máy nhà: ${String((e as Error).message).slice(0, 160)})`); }
    }
    rmSync(LAM, { recursive: true, force: true });
    if (MAY.ssh) await mayChay(`rm -rf ${q(R)}`, { choPhepMa: true });
    for (const c of [gj.c, gj.phu]) if (c) await colabEx(c.s, `rm -rf ${q(c.dir)}`).catch(() => {});
  } catch (e) {
    if (e instanceof Huy || ctx.huy) {
      log(`⛔ việc ${job.id} đã huỷ trên web ⇒ dọn`);
      rmSync(LAM, { recursive: true, force: true });
      if (MAY.ssh) await chay(`ssh -q ${MAY.ssh} 'pkill -f ${id8} ; rm -rf ${R}'`, { choPhepMa: true }).catch(() => {});
      ctx.huy = false;
      for (const c of [gj.c, gj.phu]) if (c) await colabEx(c.s, `pkill -f ${q(c.dir)}; rm -rf ${q(c.dir)}; true`).catch(() => {});
    } else {
      const loi = String((e as Error)?.message ?? e).slice(-1800);
      log(`✗ lỗi ${job.id}: ${loi}`);
      // Giữ thư mục việc ⇒ "Thử lại" trên web làm tiếp từ bước hỏng.
      await api('POST', `/${job.id}/loi`, { loi }).catch((x) => log(`   (báo lỗi lên web cũng hỏng: ${String(x?.message ?? x)})`));
    }
  } finally {
    clearInterval(nhip);
    boUuTien(ctx);
  }
}

const KIEU: Record<string, string> = { vi: 'video/mp4', 'vi-goc': 'video/mp4', 'srt-vi': 'application/x-subrip', 'srt-goc': 'application/x-subrip', 'thong-tin': 'application/json' };

/** Lệnh bash ghi cổng lọc (đã gỡ kiểu TypeScript ⇒ `node` nào ≥ 18 cũng chạy) vào thư mục hiện tại của máy GPU. */
function congLocChoMayGpu(): string {
  return ['diaChiMang', 'congLoc'].map((t) => {
    const js = nodeModule.stripTypeScriptTypes(readFileSync(path.join(DIR, `${t}.ts`), 'utf8')).replace("'./diaChiMang.ts'", "'./diaChiMang.mjs'");
    return `echo ${Buffer.from(js).toString('base64')} | base64 -d > ${t}.mjs; `;
  }).join('');
}

// ── 0. lấy video ──
async function layVideo(n: NhanViec, LAM: string): Promise<string> {
  const ctx = layCtx();
  const co = readdirSync(LAM).find((f) => /^vao\.(mp4|mkv|webm|mov|m4v|avi|flv|ts)$/i.test(f) || f === 'vao.bin');
  if (co && existsSync(path.join(LAM, 'vao.xong'))) return path.join(LAM, co);
  if (n.vao) {
    const f = path.join(LAM, 'vao.bin');
    await baoTienDo('tai', 'Tải video lên trạm', 0);
    ctx!.theoDoiTep = { f: f + '.part', tong: n.job.tep?.kichThuoc ?? 1, tu: 0, den: 10 };
    await chay(`curl -gfsSL --retry 3 -o ${q(f + '.part')} ${q(n.vao.url)}`);
    ctx!.theoDoiTep = undefined;
    renameSync(f + '.part', f);
    writeFileSync(path.join(LAM, 'vao.xong'), '');
    return f;
  }
  const url = n.job.url!;
  await baoTienDo('tai', 'Tải video từ link', 0);
  // 22/12: mọi kết nối của yt-dlp đi qua cổng lọc (congLoc.ts) — link/chuyển hướng vào mạng nội bộ bị chặn ở TỪNG kết nối.
  await kiemLinkCongKhai(url).catch((e) => {
    if (e instanceof LoiDiaChi && e.ma === 'NOI_BO') throw new Error(loiTuCong([{ ten: new URL(url).hostname, cong: 0, lyDo: 'NOI_BO' }])!.loi);
    if (e instanceof LoiDiaChi && e.ma === 'URL') throw new Error('Link không hợp lệ (phải là link http/https công khai, không kèm tài khoản).');
    // Lỗi tra tên miền ⇒ để yt-dlp thử (nó có thử lại); cổng lọc vẫn kiểm từng kết nối.
  });
  // 1080p là đủ học; ưu tiên mp4 H.264 + m4a ⇒ ghép không cần mã hoá lại (như máy chủ cục bộ của bản mẫu)
  const dinhDang = locDinhDang('bv*[vcodec^=avc1][height<=1080]+ba[ext=m4a]/b[vcodec^=avc1][height<=1080]/bv*[height<=1080][ext=mp4]+ba[ext=m4a]/bv*[height<=1080]+ba/b');
  const thamSo = `--no-playlist -f ${q(dinhDang)} --merge-output-format mp4 --newline --no-part ${YTDLP_JS}`;
  let cuoi = '';
  const cong = await moCongLoc({ link: url }).catch((e) => { throw new Error(`Trạm không mở được cổng lọc mạng nên không tải link (${(e as Error).message}). Bấm Thử lại sau ít phút.`); });
  const khoa = thamSoCong(cong, LAM);
  try {
    await chay(`${YTDLP} ${khoa.thamSo.map(q).join(' ')} ${thamSo} --print-to-file '%(title)s' ${q(path.join(LAM, 'tieu-de.txt'))} -o ${q(path.join(LAM, 'vao.%(ext)s'))} -- ${q(url)}`, {
      boBien: BIEN_PROXY,
      moiDong: (l) => {
        const m = l.match(/\[download\]\s+([\d.]+)%/);
        if (m && ctx) ctx.phanTram = Math.round(+m[1]! * 0.1);
        if (/ERROR/.test(l)) cuoi = l;
      },
    });
  } catch (e) {
    if (e instanceof Huy) throw e;
    const viCong = loiTuCong(cong.chan);
    if (cong.chan.length) log(`   cổng lọc đã chặn: ${cong.chan.slice(0, 5).map((c) => `${c.ten}:${c.cong} ${c.lyDo}`).join(', ')}`);
    if (viCong?.noiBo || (viCong && !MAY.ssh)) throw new Error(viCong.loi);
    if (!MAY.ssh) throw new Error(`Trạm không tải được link này (${(cuoi || String((e as Error).message)).slice(0, 300)}). Hãy tải video trên máy bạn rồi kéo vào app.`);
    // YouTube có thể chặn IP máy nhà ⇒ thử MỘT lần qua máy GPU thuê (không vượt chặn gì thêm).
    log('   yt-dlp ở máy nhà hỏng ⇒ thử qua máy GPU thuê');
    await baoTienDo('tai', 'Tải video từ link (qua máy GPU thuê)', 2);
    const R = `${MAY.goc}/tai-${Date.now()}`;
    // Cùng cổng lọc, chạy như lệnh bọc trên máy đó. Không có node / cổng không mở được ⇒ lệnh dừng TRƯỚC khi gọi yt-dlp.
    const r = await mayChay(`mkdir -p ${q(R)} && cd ${q(R)} && Y=$(command -v yt-dlp || ls /root/lt-venv/bin/yt-dlp 2>/dev/null) && [ -n "$Y" ] && ` +
      `command -v node >/dev/null && { ${congLocChoMayGpu()}} && ` +
      `node congLoc.mjs chay ${q(url)} -- "$Y" ${thamSo} --print-to-file '%(title)s' tieu-de.txt -o 'vao.%(ext)s' -- ${q(url)} >/dev/null && ls vao.*`, { choPhepMa: true });
    const tep = r.out.trim().split('\n').find((x) => x.startsWith('vao.'));
    if (r.code !== 0 || !tep) {
      await mayChay(`rm -rf ${q(R)}`, { choPhepMa: true });
      throw new Error(loiTuCong(docDauChan(r.duoi))?.loi ?? 'Trạm không tải được link này (cả máy nhà lẫn máy GPU thuê). Hãy tải video trên máy bạn rồi kéo vào app.');
    }
    await keoVe(`${R}/${tep}`, path.join(LAM, tep));
    await keoVe(`${R}/tieu-de.txt`, path.join(LAM, 'tieu-de.txt')).catch(() => {});
    await mayChay(`rm -rf ${q(R)}`, { choPhepMa: true });
  } finally {
    khoa.don();
    await cong.dong();
  }
  const f = readdirSync(LAM).find((x) => /^vao\.(mp4|mkv|webm|mov|m4v)$/i.test(x));
  if (!f) throw new Error('yt-dlp chạy xong nhưng không thấy tệp video');
  writeFileSync(path.join(LAM, 'vao.xong'), '');
  return path.join(LAM, f);
}

// ── 3. dịch ──
// Video dài (18/11/2026): (a) TỪ ĐIỂN riêng của việc soạn MỘT lần từ mẫu gọn của cả bản chép (`POST /tu-dien`), lưu
// `tu-dien.json` trong thư mục việc (thử lại không soạn lại), gửi kèm MỌI lô; (b) mỗi lô mang ~6 câu Việt liền trước;
// (c) lô chia theo số câu + SỐ KÝ TỰ; thiếu câu thì CHỈ gửi lại phần thiếu (`choPhepThieu`). Máy chủ cũ không có
// `/tu-dien` / `choPhepThieu` ⇒ vẫn chạy (không từ điển; 502 thiếu câu ⇒ lượt sau chỉ hỏi phần thiếu).
async function layTuDien(jobId: string, LAM: string, caus: CauVi[], lang: string): Promise<unknown[]> {
  const f = path.join(LAM, 'tu-dien.json');
  if (existsSync(f)) return JSON.parse(readFileSync(f, 'utf8')) as unknown[];
  await baoTienDo('lam', 'Lập từ điển thuật ngữ', 35);
  try {
    const r = await api('POST', '/tu-dien', { jobId, ngonNgu: lang, mau: mauTuDien(caus) });
    const td = Array.isArray(r?.data?.tuDien) ? (r.data.tuDien as unknown[]) : [];
    writeFileSync(f, JSON.stringify(td));
    log(`   từ điển: ${td.length} mục`);
    return td;
  } catch (e) {
    if (e instanceof Huy) throw e;
    log(`   không soạn được từ điển (${String((e as Error).message).slice(0, 160)}) — dịch không kèm từ điển`);
    return [];
  }
}

async function buocDich(jobId: string, LAM: string, caus: CauVi[], lang: string, tongDai: number) {
  const f = path.join(LAM, 'dich.json');
  const cu: Record<number, string> = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
  for (const c of caus) if (cu[c.i]) c.vi = cu[c.i];
  if (caus.every((c) => c.vi)) return;
  const tuDien = await layTuDien(jobId, LAM, caus, lang);
  const cacLo = chiaLoDich(caus, LO_DICH);
  for (const [soLo, chiSo] of cacLo.entries()) {
    const lo = chiSo.map((k) => caus[k]!);
    if (lo.every((c) => c.vi)) continue;
    await baoTienDo('lam', `Dịch ${chiSo[0]}/${caus.length} câu`, 35 + (15 * chiSo[0]!) / caus.length);
    const truoc = nguCanhTruoc(caus, chiSo[0]!, 6);
    for (let lan = 0; ; lan++) {
      const can = lo.filter((c) => !c.vi);
      if (!can.length) break;
      // Ngân sách dịch = khe hình TRỪ khoảng nghỉ sau câu, đổi ra âm tiết theo tốc độ đọc của giọng (15/12: trước đó không chừa chỗ nghỉ).
      const cau = can.map((c) => {
        const sau = caus[c.i + 1]?.a ?? tongDai;
        const ns = nganSachDich(Math.max(0.8, sau - c.a), nghiSauCau(c.src, sau - c.b), TOC_GIONG);
        return { i: c.i, giay: ns.giay, toiDa: Math.min(ns.toiDa, Math.round(kheCau(caus, c.i, tongDai) * KY_TU_MOI_GIAY)), amTiet: ns.amTiet, src: c.src };
      });
      try {
        const r = await api('POST', '/dich', { jobId, ngonNgu: lang, cau, truoc, tuDien, choPhepThieu: true });
        for (const d of r.data.ds as { i: number; vi: string }[]) { if (caus[d.i]) { caus[d.i]!.vi = d.vi; cu[d.i] = d.vi; } }
        writeFileSync(f, JSON.stringify(cu));
        const con = lo.filter((c) => !c.vi).length;
        if (!con) break;
        throw new Error(`còn thiếu ${con} câu`);
      } catch (e) {
        if (e instanceof Huy || lan >= 5) throw e;
        log(`   lô dịch ${soLo + 1}/${cacLo.length} lỗi (${String((e as Error).message).slice(0, 160)}) — 10 s nữa chỉ gửi lại câu còn thiếu`);
        await ngu(10_000);
      }
    }
  }
  await dichGon(jobId, f, cu, caus, lang, tongDai, tuDien);
}

/**
 * (a) Thiếu chỗ thì dịch GỌN hơn trước, không nén lời: câu nào dự đoán đọc vượt khe (đã trừ phần nghỉ) > 8 % ⇒ xin dịch lại MỘT lượt
 * với trần âm tiết siết theo khe. Chỉ nhận bản mới khi nó ngắn hơn bản cũ; lỗi thì bỏ qua (bản cũ vẫn dùng được). Tắt: LT_DICH_GON=0.
 */
async function dichGon(jobId: string, f: string, cu: Record<number, string>, caus: CauVi[], lang: string, tongDai: number, tuDien: unknown[]) {
  if (process.env.LT_DICH_GON === '0') return;
  const fGon = f.replace(/dich\.json$/, 'dich-gon.json');
  if (existsSync(fGon)) return;
  const can = canDichGon(caus, tongDai, TOC_GIONG);
  const ghi: Array<{ i: number; coAmTiet: number; amTiet: number; sauAmTiet: number }> = [];
  if (can.length) {
    log(`   ${can.length}/${caus.length} câu Việt dự đoán dài hơn khe ⇒ xin dịch gọn lại`);
    for (let k = 0; k < can.length; k += 40) {
      const lo = can.slice(k, k + 40);
      try {
        const r = await api('POST', '/dich', { jobId, ngonNgu: lang, cau: lo.map((x) => ({ i: x.i, giay: x.giay, toiDa: x.toiDa, amTiet: x.amTiet, gon: true, src: caus[x.i]!.src })), truoc: nguCanhTruoc(caus, lo[0]!.i, 6), tuDien, choPhepThieu: true });
        for (const d of r.data.ds as { i: number; vi: string }[]) {
          const x = lo.find((y) => y.i === d.i);
          if (!x || !caus[d.i] || !d.vi) continue;
          const sau = demAmTiet(d.vi);
          if (sau < x.coAmTiet) { caus[d.i]!.vi = d.vi; cu[d.i] = d.vi; ghi.push({ i: d.i, coAmTiet: x.coAmTiet, amTiet: x.amTiet, sauAmTiet: sau }); }
        }
      } catch (e) {
        if (e instanceof Huy) throw e;
        log(`   dịch gọn lỗi (${String((e as Error).message).slice(0, 120)}) — giữ bản dịch cũ`);
      }
    }
    writeFileSync(f, JSON.stringify(cu));
  }
  writeFileSync(fGon, JSON.stringify(ghi));
}

// ── 4. đọc + nghe lại + đọc lại câu hỏng ──
interface Mau { id: string; cau: number; t: string; doc: string; nghi: number }
type BanDocTep = BanDoc & { file: string; nghe: string };
interface KetQuaDoc { mau: Mau[]; tot: Record<string, BanDocTep>; lan: Record<string, number> }

async function buocDoc(LAM: string, R: string, remotePy: string, id8: string, caus: CauVi[], gj: GpuViec): Promise<KetQuaDoc> {
  const AM = path.join(LAM, 'am'); mkdirSync(AM, { recursive: true });
  const fTrang = path.join(LAM, 'doc.json');
  const mau: Mau[] = caus.flatMap((c) => tachCauViet(c.vi ?? '').map((m, k) => ({
    id: `c${String(c.i).padStart(4, '0')}-${k}`, cau: c.i, t: m.t, doc: chuDocGoc(m.t), nghi: m.nghi,
  })));
  const trang: { tot: Record<string, BanDocTep>; lan: Record<string, number>; daThu: Record<string, number[]> } =
    existsSync(fTrang) ? JSON.parse(readFileSync(fTrang, 'utf8')) : { tot: {}, lan: {}, daThu: {} };
  const ref = JSON.parse(readFileSync(path.join(GIONG, 'ref-el.json'), 'utf8')) as { file: string; text: string };
  const ckpt = readFileSync(path.join(GIONG, 'MO_HINH'), 'utf8').trim();
  log(`   ${caus.length} câu ⇒ ${mau.length} mẩu đọc (câu > 130 ký tự đã tách)`);

  for (let vong = 0; vong < SEEDS.length; vong++) {
    const seed = SEEDS[vong]!;
    const can = mau.filter((m) => !(trang.daThu[m.id] ?? []).includes(seed) && (vong === 0 ? !trang.tot[m.id] : !datChuan(trang.tot[m.id])));
    if (!can.length) continue;
    await baoTienDo('lam', vong === 0 ? `Giọng bạn đang đọc ${mau.length} mẩu` : `Đọc lại ${can.length} mẩu chưa đạt (lượt ${vong + 1})`, 50 + vong * 8);
    const ten = `lt-${id8}-v${vong}`;
    const viecTam = path.join(LAM, `viec-v${vong}.json`);
    writeFileSync(viecTam, JSON.stringify({ ref: ref.file, refText: ref.text, nfe: 64, toc: TOC_DOC, ckpt, nhip: 1, cau: can.map((m) => ({ id: `${m.id}-s${seed}`, doc: m.doc, seed })) }));
    const fNghe = await voiGpu(gj, `đọc lượt ${vong + 1}`, (c) => docLuotSongSong(gj, c, vong, viecTam, AM, LAM), async () => {
      await dayLen(viecTam, `${MAY.vbg}/viec-${ten}.json`);
      await gpu(`bash -c ${q(`rm -rf lo-${ten} && ${MAY.pyF5} doc.py viec-${ten}.json lo-${ten} >/dev/null 2>&1`)}`);
      // nghe lại cả lô một lần (nạp Whisper một lần)
      await gpu(`${MAY.pyWhisper} ${q(remotePy)} nghe-vi ${q(`${MAY.vbg}/lo-${ten}`)} ${q(`${R}/nghe-v${vong}.json`)}`);
      await mayChay(`cd ${q(`${MAY.vbg}/lo-${ten}`)} && for f in *.wav; do ffmpeg -nostdin -loglevel error -y -i "$f" -c:a flac "\${f%.wav}.flac" || exit 9; done`);
      if (MAY.ssh) {
        await chay(`set -o pipefail; ssh -q ${MAY.ssh} ${q(`cd ${MAY.vbg}/lo-${ten} && tar cf - *.flac`)} | tar xf - -C ${q(AM)}`);
      } else {
        for (const f of readdirSync(`${MAY.vbg}/lo-${ten}`).filter((x) => x.endsWith('.flac'))) renameSync(`${MAY.vbg}/lo-${ten}/${f}`, path.join(AM, f));
      }
      const fNghe = path.join(LAM, `nghe-v${vong}.json`);
      await keoVe(`${R}/nghe-v${vong}.json`, fNghe);
      await mayChay(`rm -rf ${q(`${MAY.vbg}/lo-${ten}`)} ${q(`${MAY.vbg}/viec-${ten}.json`)}`, { choPhepMa: true });
      return fNghe;
    });
    const nghe = JSON.parse(readFileSync(fNghe, 'utf8')) as Record<string, { text: string }>;
    for (const m of can) {
      (trang.daThu[m.id] ??= []).push(seed);
      trang.lan[m.id] = (trang.lan[m.id] ?? 0) + 1;
      const file = path.join(AM, `${m.id}-s${seed}.flac`);
      if (!existsSync(file)) continue;
      const giay = await doDai(file);
      const chu = nghe[`${m.id}-s${seed}`]?.text ?? '';
      const ban: BanDocTep = { seed, giay, diem: diemKhop(chu, [m.t, m.doc], docSoTrongChu), khaNghi: doDaiKhaNghi(giay, m.t), file, nghe: chu };
      if (totHon(ban, trang.tot[m.id])) trang.tot[m.id] = ban;
    }
    writeFileSync(fTrang, JSON.stringify(trang));
    const chuaDat = mau.filter((m) => !datChuan(trang.tot[m.id])).length;
    log(`   lượt ${vong + 1} (seed ${seed}): đọc ${can.length} mẩu · còn ${chuaDat} mẩu dưới ngưỡng`);
  }
  const thieu = mau.filter((m) => !trang.tot[m.id]);
  if (thieu.length) throw new Error(`F5 không đọc ra ${thieu.length} mẩu (vd ${thieu[0]!.id}: "${thieu[0]!.t.slice(0, 60)}")`);
  return { mau, tot: trang.tot, lan: trang.lan };
}

// ── 5. canh mốc + trộn ──
async function buocTron(LAM: string, job: NhanViec['job'], n: NhanViec, vao: string, nen: string, giongGoc: string, caus: CauVi[], doc: KetQuaDoc,
  tongDai: number, lang: string, ten: string) {
  const ctx = layCtx();
  await baoTienDo('lam', 'Canh giọng theo hình', 82);
  const CANH = path.join(LAM, 'canh'); rmSync(CANH, { recursive: true, force: true }); mkdirSync(CANH);
  // Ghép các mẩu của mỗi câu (cắt lặng đầu/cuối, chèn lặng nhịp C) ⇒ PCM mono 24 kHz
  const pcmCau: (Int16Array | null)[] = [];
  for (const c of caus) {
    const ms = doc.mau.filter((m) => m.cau === c.i);
    const phan: Int16Array[] = [];
    for (const m of ms) {
      const raw = path.join(CANH, `${m.id}.raw`);
      await chay(`ffmpeg -nostdin -loglevel error -y -i ${q(doc.tot[m.id]!.file)} -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" -ac 1 -ar ${SR} -f s16le ${q(raw)}`);
      const bb = readFileSync(raw);
      phan.push(new Int16Array(bb.buffer, bb.byteOffset, Math.floor(bb.length / 2)));
      if (m.nghi) phan.push(new Int16Array(Math.round(m.nghi * SR)));
    }
    const tong = phan.reduce((s, x) => s + x.length, 0);
    if (!tong) { pcmCau.push(null); continue; }
    const p = new Int16Array(tong); let o = 0; for (const x of phan) { p.set(x, o); o += x.length; }
    pcmCau.push(p);
  }
  const fps = await fpsCua(vao);
  const kh = lapKeHoach(caus, pcmCau.map((p) => (p ? p.length / SR : 0)), tongDai, job.nhip, fps);
  const T = banDo(kh.cuaSo, tongDai);
  const demCl = (x: string) => kh.dat.filter((d) => d.chienLuoc?.includes(x as never)).length;
  log(`   ${kh.dat.length} câu · vừa ${demCl('vua')} · lấn chỗ trống ${demCl('lan')} · giãn hình ${demCl('gian-hinh')} · rút nghỉ ${demCl('nghi-san')} · tăng tốc ${kh.soDocNhanh} · giữ khung ${demCl('giu-khung')} · kéo dài hình +${kh.giayKeoDai.toFixed(1)} s · ${kh.soTre} câu trễ`);

  // Dải giọng Việt theo thời gian RA
  const track = new Int16Array(Math.ceil((T + 2) * SR));
  const srtVi: { a: number; b: number; t: string }[] = [];
  const srtSongNgu: { a: number; b: number; t: string }[] = []; // 14/12: phụ đề song ngữ (Việt + gốc) theo mốc giọng Việt
  for (const d of kh.dat) {
    let p = pcmCau[d.i]!;
    if (d.tempo > 1.0005) {
      const raw = path.join(CANH, `cau-${d.i}.raw`), raw2 = path.join(CANH, `cau-${d.i}-t.raw`);
      writeFileSync(raw, Buffer.from(p.buffer, p.byteOffset, p.byteLength));
      await chay(`ffmpeg -nostdin -loglevel error -y -f s16le -ar ${SR} -ac 1 -i ${q(raw)} -af atempo=${d.tempo.toFixed(4)} -f s16le ${q(raw2)}`);
      const bb = readFileSync(raw2); p = new Int16Array(bb.buffer, bb.byteOffset, Math.floor(bb.length / 2));
    }
    const o = Math.round(d.batDau * SR);
    track.set(p.subarray(0, Math.max(0, track.length - o)), o);
    srtVi.push({ a: d.batDau, b: d.batDau + p.length / SR, t: caus[d.i]!.vi ?? '' });
    srtSongNgu.push({ a: d.batDau, b: d.batDau + p.length / SR, t: `${caus[d.i]!.vi ?? ''}\n${caus[d.i]!.src}` });
  }
  const tho = path.join(LAM, 'giong-vi.wav');
  ghiWav(tho, track, SR); // không Buffer.concat: video 3 giờ = ~0,5 GB PCM, concat là nhân đôi RAM
  const giongVi = path.join(LAM, 'giong-vi-norm.wav');
  await chay(`ffmpeg -nostdin -loglevel error -y -i ${q(tho)} -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 44100 -ac 2 ${q(giongVi)}`);

  // Hình: không kéo dài ⇒ giữ nguyên luồng hình; có ⇒ dựng lại từng đoạn (khớp khung) rồi nối
  let hinh = vao;
  let nenRa = nen, gocRa = giongGoc;
  const ban = banCanDung(job.banRa);
  if (kh.cuaSo.length) {
    const doan = chiaDoan(kh.cuaSo, tongDai);
    const DV = path.join(LAM, 'doan'); rmSync(DV, { recursive: true, force: true }); mkdirSync(DV);
    const ds: string[] = [];
    for (let k = 0; k < doan.length; k++) {
      kiemHuy();
      const w = doan[k]!;
      const L = w.b - w.a;
      const soKhung = Math.max(1, Math.round((L * w.f + w.g) * fps));
      const f = path.join(DV, `${String(k).padStart(4, '0')}.mp4`);
      await chay(`ffmpeg -nostdin -loglevel error -y -ss ${w.a.toFixed(4)} -t ${L.toFixed(4)} -i ${q(vao)} -an -vf "setpts=${w.f.toFixed(5)}*(PTS-STARTPTS),fps=${fps},tpad=stop_mode=clone:stop_duration=${(w.g + 0.5).toFixed(3)}" -frames:v ${soKhung} ${await maH264()} ${q(f)}`);
      ds.push(`file '${f.replace(/'/g, `'\\''`)}'`);
      if (k % 10 === 0 && ctx) { ctx.buoc = `Kéo dài hình ${k + 1}/${doan.length} đoạn`; ctx.phanTram = 84 + (8 * k) / doan.length; }
    }
    writeFileSync(path.join(DV, 'ds.txt'), ds.join('\n'));
    hinh = path.join(LAM, 'hinh-ra.mp4');
    await chay(`ffmpeg -nostdin -loglevel error -y -f concat -safe 0 -i ${q(path.join(DV, 'ds.txt'))} -c copy ${q(hinh)}`);
    nenRa = await keoAm(nen, doan, path.join(LAM, 'nen-ra.flac'), fps);
    // Giọng gốc chỉ cần cho bản song ngữ ⇒ "chỉ giọng Việt" khỏi kéo dải này.
    if (ban.some(([, coGoc]) => coGoc)) gocRa = await keoAm(giongGoc, doan, path.join(LAM, 'goc-ra.flac'), fps);
    rmSync(DV, { recursive: true, force: true });
  }

  // Trộn hai bản
  await baoTienDo('lam', 'Ghép tiếng + xuất video', 92);
  const nhac = job.nhacNen;
  const nhacTep = path.join(LAM, 'nhac.bin');
  const RA = path.join(LAM, 'ra'); mkdirSync(RA, { recursive: true });
  const tenRa = tenKetQua(ten, lang, job.goc);
  const tep: Record<string, string> = {};
  // 18/11: YouTube hay trả AV1/VP9 ⇒ QuickTime/iPad không hiện hình (user: "chỉ có âm thanh"). Không phải H.264 ⇒ mã hoá lại.
  const coDecHinh = (await chay(`ffprobe -v error -select_streams v:0 -show_entries stream=codec_name -of csv=p=0 ${q(hinh)}`)).out.trim();
  const maHinh = coDecHinh === 'h264' ? '-c:v copy' : await maH264();

  const fSrtVi = path.join(RA, tenRa['srt-vi']);
  writeFileSync(fSrtVi, dongSrt(srtVi));
  tep['srt-vi'] = fSrtVi;
  const fSrtGoc = path.join(RA, tenRa['srt-goc']);
  writeFileSync(fSrtGoc, dongSrt(caus.map((c) => ({ a: banDo(kh.cuaSo, c.a), b: banDo(kh.cuaSo, c.b), t: c.src }))));
  tep['srt-goc'] = fSrtGoc;
  // 14/12: phụ đề song ngữ để học — tệp .srt riêng (giữ ở bản lưu máy nhà) + NHÚNG 3 rãnh phụ đề mềm vào mp4
  // (Tiếng Việt / gốc / song ngữ): QuickTime, VLC, IINA… bật tắt trong menu phụ đề; không rãnh nào bật sẵn.
  const fSrtSN = path.join(LAM, 'song-ngu.srt');
  writeFileSync(fSrtSN, dongSrt(srtSongNgu));
  const pd: Array<[string, string, string]> = [[fSrtVi, 'vie', 'Tiếng Việt'], [fSrtGoc, lang === 'zh' ? 'chi' : 'eng', `Gốc (${lang})`], [fSrtSN, 'vie', 'Song ngữ Việt + gốc']];
  // Đường bao giọng gốc (chỉ bản song ngữ): đo độ to dải giọng gốc một lần rồi tính hệ số "khi có tiếng Việt".
  let baoGoc: string | null = null;
  let gocKhiNoi: number | null = null;
  if (ban.some(([, coGoc]) => coGoc) && job.goc > 0) {
    const duoiDb = Number((job as { gocKhiNoiDb?: unknown }).gocKhiNoiDb ?? process.env.LT_GOC_KHI_NOI_DB ?? GOC_DUOI_VIET_DB);
    if (Number.isFinite(duoiDb) && duoiDb > 0) {
      gocKhiNoi = heSoGocKhiNoi(await doLufs(gocRa), job.goc, duoiDb);
      baoGoc = path.join(LAM, 'bao-goc.wav');
      ghiWavFloat(baoGoc, duongBaoGoc(kh.dat, T, job.goc, gocKhiNoi), 1000);
      log(`   giọng gốc: ${Math.round(job.goc * 100)} % ở khoảng nghỉ · ×${gocKhiNoi.toFixed(4)} khi có tiếng Việt (dưới giọng Việt ${duoiDb} dB)`);
    }
  }
  for (const [loai, coGoc] of ban) {
    const vaoAm: string[] = [`-i ${q(giongVi)}`];
    const loc: string[] = [`[1:a]apad=whole_dur=${T.toFixed(3)},volume=1[v0]`];
    const tron: string[] = [];
    let soVao = 2;
    if (nhac.loai === 'goc') {
      vaoAm.push(`-i ${q(nenRa)}`); loc.push(`[${soVao++}:a]volume=${nhac.amLuong}[n]`); tron.push('[n]');
      loc.push('[v0]anull[v]');
    } else if ((nhac.loai === 'thu-vien' || nhac.loai === 'tep') && existsSync(nhacTep)) {
      // lặp/cắt cho đủ dài, vào/ra dần, tự né giọng Việt
      vaoAm.push(`-stream_loop -1 -i ${q(nhacTep)}`);
      loc.push(`[${soVao++}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:${T.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=2,afade=t=out:st=${Math.max(0, T - 3).toFixed(3)}:d=3,volume=${nhac.amLuong}[m0]`);
      loc.push('[v0]asplit=2[v][vs]', '[m0][vs]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=500[n]');
      tron.push('[n]');
    } else {
      loc.push('[v0]anull[v]');
    }
    if (coGoc) {
      // 15/12: giọng gốc giữ mức job.goc ở KHOẢNG NGHỈ, còn khi giọng Việt đang đọc thì lùi xuống ~30 dB dưới giọng Việt
      // (trước đây 15 % suốt bài ⇒ tiếng Anh nghe rõ dưới tiếng Việt 2/3 thời lượng, rối tai).
      vaoAm.push(`-i ${q(gocRa)}`);
      const iGoc = soVao++;
      if (baoGoc) { vaoAm.push(`-i ${q(baoGoc)}`); loc.push(...locGiongGoc(iGoc, soVao++, job.goc)); } else loc.push(...locGiongGoc(iGoc, null, job.goc));
      tron.push('[g]');
    }
    loc.push(tron.length ? `[v]${tron.join('')}amix=inputs=${1 + tron.length}:duration=first:normalize=0[a]` : '[v]anull[a]');
    const f = path.join(RA, tenRa[loai]);
    const soAm = 1 + vaoAm.length;
    const vaoPd = pd.map(([fp]) => `-i ${q(fp)}`).join(' ');
    const mapPd = pd.map((_, k) => `-map ${soAm + k}:s`).join(' ');
    const metaPd = pd.map(([, ng, tieuDe], k) => `-metadata:s:s:${k} language=${ng} -metadata:s:s:${k} title=${q(tieuDe)} -disposition:s:${k} 0`).join(' ');
    await chay(`ffmpeg -nostdin -loglevel error -y -i ${q(hinh)} ${vaoAm.join(' ')} ${vaoPd} -filter_complex ${q(loc.join(';'))} -map 0:v -map "[a]" ${mapPd} ${maHinh} -c:a aac -b:a 192k -c:s mov_text ${metaPd} -t ${T.toFixed(3)} -movflags +faststart ${q(f)}`);
    tep[loai] = f;
  }

  // Điểm từng câu = điểm thấp nhất trong các mẩu; số lần đọc = tổng lượt của các mẩu
  const cauTT = caus.map((c) => {
    const ms = doc.mau.filter((m) => m.cau === c.i);
    const diem = Math.min(...ms.map((m) => doc.tot[m.id]?.diem ?? 0));
    const lan = ms.reduce((s, m) => s + (doc.lan[m.id] ?? 1), 0);
    const khaNghi = ms.map((m) => doc.tot[m.id]?.khaNghi).filter(Boolean);
    const d = kh.dat.find((x) => x.i === c.i);
    return {
      i: c.i, a: c.a, b: c.b, src: c.src, vi: c.vi, manh: ms.length, diem: +diem.toFixed(3), soLanDoc: lan, docLai: lan > ms.length,
      duoiNguong: ms.some((m) => !datChuan(doc.tot[m.id])), ...(khaNghi.length ? { khaNghi } : {}),
      ...(d ? { batDau: +d.batDau.toFixed(3), tempo: +d.tempo.toFixed(3), ketThuc: +(d.batDau + d.giay).toFixed(3), ...(d.nghi !== undefined ? { nghiSau: +d.nghi.toFixed(2), tre: +(d.tre ?? 0).toFixed(2), chienLuoc: d.chienLuoc } : {}) } : {}),
      ...(ms.some((m) => !datChuan(doc.tot[m.id])) ? { ngheLai: ms.map((m) => doc.tot[m.id]?.nghe ?? '') } : {}),
    };
  });
  const soDocLai = cauTT.filter((c) => c.docLai).length;
  const soDuoi = cauTT.filter((c) => c.duoiNguong).length;
  const tomTat = `${caus.length} câu · ${soDocLai} câu đọc lại · ${soDuoi} câu dưới ngưỡng` +
    (kh.cuaSo.length ? ` · kéo dài hình +${kh.giayKeoDai.toFixed(0)} s` : '') + (kh.soDocNhanh ? ` · ${kh.soDocNhanh} câu đọc nhanh` : '');
  const thongTin = {
    phienBanTram: PHIEN_BAN, ngay: new Date().toISOString(), gpu: GPU,
    nguon: job.url ? 'url' : 'tep', link: job.url, tenVideo: ten, ngonNgu: lang,
    thoiLuongGoc: +tongDai.toFixed(3), thoiLuong: +T.toFixed(3), soCau: caus.length, soMauDoc: doc.mau.length,
    nhip: job.nhip, nhacNen: { loai: nhac.loai, ...(nhac.ten ? { ten: nhac.ten } : {}), ...(nhac.id ? { id: nhac.id } : {}), amLuong: nhac.amLuong },
    giongGoc: job.goc, ...(gocKhiNoi !== null ? { giongGocKhiNoi: +gocKhiNoi.toFixed(4) } : {}), banRa: job.banRa ?? 'ca-hai', soCauDocNhanh: kh.soDocNhanh, nhipDo: doNhip(kh.dat.map((d) => ({ a: d.batDau, b: d.batDau + d.giay, vi: caus[d.i]!.vi ?? '', tempo: d.tempo }))), chienLuoc: Object.fromEntries((['vua', 'lan', 'gian-hinh', 'nghi-san', 'tang-toc', 'giu-khung'] as const).map((x) => [x, kh.dat.filter((d) => d.chienLuoc?.includes(x)).length])), soCauTre: kh.soTre, soChoKeoDai: kh.cuaSo.length, giayKeoDai: +kh.giayKeoDai.toFixed(2),
    soCauDocLai: soDocLai, soCauDuoiNguong: soDuoi, nguongDiem: 0.85, tomTat, cau: cauTT,
  };
  const fTT = path.join(RA, 'thong-tin.json');
  writeFileSync(fTT, JSON.stringify(thongTin, null, 1));
  tep['thong-tin'] = fTT;
  return { tep, thoiLuong: T, tomTat };
}

/**
 * Kéo dải âm (nhạc nền / giọng gốc) theo đúng các đoạn của hình — MỘT dải liên tục, không có mẫu 0 do ghép (15/12/2026).
 * Mỗi đoạn kéo bằng atempo cho đủ đúng độ dài hình của nó (kể cả phần giữ khung — trước đây để LẶNG), lấy dư 30 ms để TRỘN CHÉO
 * với đoạn sau; đoạn hụt (cuối tệp, atempo trả thiếu) đệm bằng phản xạ chính đuôi của nó. Xem `keHoachKeoAm` (thuatToan.ts).
 */
async function keoAm(src: string, doan: ReturnType<typeof chiaDoan>, ra: string, fps: number): Promise<string> {
  const SRA = 44100, KENH = 2;
  const nc = Math.round(NOI_CHEO * SRA), lechMax = Math.round(LECH_KHOP * SRA);
  const raw = ra + '.raw';
  writeFileSync(raw, Buffer.alloc(0));
  let duoi: Int16Array | null = null;
  for (const d of keHoachKeoAm(doan, fps, SRA)) {
    kiemHuy();
    const tam = ra + '.doan';
    const af = chuoiAtempo(d.tempo);
    await chay(`ffmpeg -nostdin -loglevel error -y -ss ${d.ss.toFixed(4)} -t ${d.t.toFixed(4)} -i ${q(src)} ${af ? `-af ${af}` : ''} -ac ${KENH} -ar ${SRA} -f s16le ${q(tam)}`);
    const bb = readFileSync(tam);
    // bản sao riêng (Buffer của fs có thể lệch căn 2 byte) rồi đưa về đúng số khung cần + phần dư nối chéo
    let pcm = demPhanXa(new Int16Array(bb.buffer.slice(bb.byteOffset, bb.byteOffset + (bb.byteLength & ~1))), d.mau + nc + lechMax, KENH);
    if (duoi) {
      pcm = pcm.subarray(timLechKhop(duoi, pcm, nc, lechMax, KENH) * KENH); // dời vài ms cho khớp pha với đuôi đoạn trước
      noiCheoDau(duoi, pcm, nc, KENH);
    }
    const chinh = pcm.subarray(0, d.mau * KENH);
    appendFileSync(raw, Buffer.from(chinh.buffer, chinh.byteOffset, chinh.byteLength));
    duoi = pcm.slice(d.mau * KENH);
    rmSync(tam, { force: true });
  }
  await chay(`ffmpeg -nostdin -loglevel error -y -f s16le -ar ${SRA} -ac ${KENH} -i ${q(raw)} -c:a flac ${q(ra)}`);
  rmSync(raw, { force: true });
  return ra;
}

/** Ghi WAV mono float 32-bit (đường bao âm lượng). */
function ghiWavFloat(f: string, pcm: Float32Array, sr: number) {
  const dau = Buffer.alloc(44);
  const n = pcm.byteLength;
  dau.write('RIFF', 0); dau.writeUInt32LE(36 + n, 4); dau.write('WAVEfmt ', 8); dau.writeUInt32LE(16, 16); dau.writeUInt16LE(3, 20); dau.writeUInt16LE(1, 22);
  dau.writeUInt32LE(sr, 24); dau.writeUInt32LE(sr * 4, 28); dau.writeUInt16LE(4, 32); dau.writeUInt16LE(32, 34); dau.write('data', 36); dau.writeUInt32LE(n, 40);
  writeFileSync(f, Buffer.concat([dau, Buffer.from(pcm.buffer, pcm.byteOffset, n)]));
}

/** Độ to tích hợp (LUFS) của một tệp tiếng; NaN nếu không đo được (tệp lặng). */
async function doLufs(f: string): Promise<number> {
  const r = await chay(`ffmpeg -nostdin -hide_banner -i ${q(f)} -af ebur128 -f null - 2>&1 | tail -12`, { choPhepMa: true });
  const m = /I:\s*(-?[\d.]+)\s*LUFS/.exec(r.out + r.duoi);
  return m ? Number(m[1]) : NaN;
}

/** Ghi WAV mono 16-bit: đầu tệp rồi THẲNG vùng nhớ của mảng (không nối thành một Buffer mới — video dài đỡ ~0,5 GB RAM). */
function ghiWav(f: string, pcm: Int16Array, sr: number) {
  const fd = openSync(f, 'w');
  try {
    writeSync(fd, wavHeader(pcm.byteLength, sr, 1));
    const b = Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength);
    for (let o = 0; o < b.length; o += 64 << 20) writeSync(fd, b, o, Math.min(64 << 20, b.length - o));
  } finally { closeSync(fd); }
}

/** Ổ chứa `dir` còn ≥ `can` byte trống không — thiếu ⇒ lỗi rõ ràng (việc giữ thư mục ⇒ dọn ổ rồi bấm Thử lại là chạy tiếp). */
function kiemO(dir: string, can: number, luc: string) {
  let trong: number;
  try { const st = statfsSync(dir); trong = Number(st.bavail) * Number(st.bsize); } catch { return; } // không đo được ⇒ không chặn
  if (trong >= can) return;
  throw new Error(`Ổ máy nhà còn ${(trong / 1e9).toFixed(1)} GB trống, cần khoảng ${(can / 1e9).toFixed(1)} GB ${luc} — dọn bớt ổ rồi bấm Thử lại.`);
}

function wavHeader(bytes: number, sr: number, ch: number): Buffer {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + bytes, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20);
  h.writeUInt16LE(ch, 22); h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 2 * ch, 28); h.writeUInt16LE(2 * ch, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(bytes, 40);
  return h;
}

// ─── Vòng chính ────────────────────────────────────────────────────────────

/** Thư mục việc bỏ dở quá 7 ngày (việc đã xoá trên web) ⇒ dọn. */
function donThuMucCu() {
  if (GIU_RA && existsSync(GIU_RA)) for (const d of readdirSync(GIU_RA)) {
    const p = path.join(GIU_RA, d);
    try { if (Date.now() - statSync(p).mtimeMs > GIU_RA_NGAY * 86400_000) { rmSync(p, { recursive: true, force: true }); log(`dọn bản lưu cũ ${d}`); } } catch { /* bỏ qua */ }
  }
  if (!existsSync(LAM_GOC)) return;
  for (const d of readdirSync(LAM_GOC)) {
    const p = path.join(LAM_GOC, d);
    try { if (Date.now() - statSync(p).mtimeMs > 7 * 86400_000) { rmSync(p, { recursive: true, force: true }); log(`dọn thư mục cũ ${d}`); } } catch { /* bỏ qua */ }
  }
}

/** Trạm vừa khởi động lại (restart / deploy mã mới) mà còn việc dở có nhịp tim < 18 phút ⇒ làm tiếp NGAY từ bước dở.
 *  Trước 14/12 phải chờ web xếp lại việc sau 20 phút mất nhịp tim. Web đã huỷ việc ⇒ nhịp tim đầu tiên nhận 410 ⇒ dọn. */
const dangChay = new Set<Promise<void>>();
/** Chạy một việc trong bể (không chờ). */
function batDauViec(n: NhanViec, nhan = '') {
  const p: Promise<void> = lamViec(n).catch((e) => log(`   việc ${n.job.id}${nhan} hỏng: ${String((e as Error)?.message ?? e).slice(0, 200)}`))
    .finally(() => { dangChay.delete(p); });
  dangChay.add(p);
}

async function lamTiepViecDo() {
  if (!existsSync(LAM_GOC)) return;
  for (const d of readdirSync(LAM_GOC)) {
    const fN = path.join(LAM_GOC, d, 'nhan.json'), fT = path.join(LAM_GOC, d, 'nhip');
    if (!existsSync(fN) || !existsSync(fT) || Date.now() - statSync(fT).mtimeMs > 18 * 60_000) continue;
    while (dangChay.size >= SONG_SONG) await Promise.race(dangChay);
    log(`↻ làm tiếp việc dở ${d} (trạm vừa khởi động lại)`);
    try { batDauViec(JSON.parse(readFileSync(fN, 'utf8')) as NhanViec, ' (làm tiếp)'); } catch (e) { log(`   làm tiếp ${d} hỏng: ${String((e as Error).message).slice(0, 200)}`); }
  }
}

async function main() {
  if (!TOKEN) { console.error('Thiếu LT_TOKEN (= INTERNAL_API_TOKEN của web). Xem README.md.'); process.exit(2); }
  await napPhienAm();
  mkdirSync(LAM_GOC, { recursive: true });
  log(`${PHIEN_BAN} · web ${API} · GPU ${GPU}${MAY.ssh ? ` (${MAY.ssh})` : ` (khoá ${MAY.vbg}/.khoa-gpu)`} · thư mục ${LAM_GOC} · song song ${SONG_SONG} việc (GPU ${GPU_SONG_SONG})`);
  const mot = process.argv.includes('--mot');
  await lamTiepViecDo();
  let lanDon = 0;
  for (;;) {
    try {
      // Bể đầy ⇒ chờ một việc xong (hoặc tối đa một chu kỳ) rồi mới hỏi web việc mới.
      if (dangChay.size >= SONG_SONG) { await Promise.race([...dangChay, ngu(CHU_KY_MS)]); continue; }
      // Dọn thư mục cũ chỉ khi trạm rảnh (không đụng thư mục việc đang chạy).
      if (!dangChay.size && Date.now() - lanDon > 6 * 3600_000) { donThuMucCu(); lanDon = Date.now(); }
      const r = await api('POST', '/nhan');
      if (r.status === 204 || !r.data) {
        if (mot) { if (!dangChay.size) log('không có việc'); await Promise.all(dangChay); return; }
        await ngu(CHU_KY_MS); continue;
      }
      batDauViec(r.data as NhanViec);
      if (mot) { await Promise.all(dangChay); return; }
      // Việc vừa nhận cần vài giây để vào bước tải ⇒ không giành tiếp ngay lập tức.
      await ngu(Math.min(CHU_KY_MS, 5000));
    } catch (e) {
      log(`vòng nhận việc lỗi: ${String((e as Error)?.message ?? e).slice(0, 300)} — thử lại sau 30 s`);
      if (mot) process.exit(1);
      await ngu(30_000);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  for (const sig of ['SIGTERM', 'SIGINT'] as const) process.on(sig, () => {
    log(`nhận ${sig} — dừng (việc đang làm sẽ được web xếp lại sau 20 phút, trạm làm tiếp từ bước dở)`);
    for (const v of dangLam) for (const c of v.con) { try { process.kill(-c.pid!, 'SIGTERM'); } catch { /* */ } }
    process.exit(0);
  });
  await main();
}

/** Cho phép thử khâu trộn ngoài vòng chính (không gọi web/GPU). */
export const _chiDeThu = { layVideo, congLocChoMayGpu, buocTron, keoAm, quaCongGpu, viecHien, layCtx, baoTienDo, kiemHuy, Huy };
