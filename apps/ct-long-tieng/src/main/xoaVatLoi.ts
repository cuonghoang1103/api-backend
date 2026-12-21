/**
 * XOÁ VẬT & TÁI TẠO NỀN — lõi chạy ffmpeg (không phụ thuộc Electron ⇒ test được bằng ffmpeg-static).
 *
 * Hai lượt đọc khúc nguồn:
 *  1. ảnh xám nhỏ (cạnh ngắn 256) ⇒ độ dời toàn khung giữa các khung liền nhau (bỏ vùng vật) + chỗ đổi cảnh;
 *  2. khung RGB cỡ gốc, chỉ GIỮ cửa sổ quanh vùng xoá của các khung trong ±K khung (đọc dòng chảy, có áp lực ngược ⇒
 *     RAM ≈ (2K+1) cửa sổ, không phải cả khúc) ⇒ `lapKhung` từng khung ⇒ miếng vá RGBA cỡ cố định ⇒ ffmpeg ghi PNG.
 * Toạ độ miếng vá (px nguồn) trả về trong `viTri` — main ghi vào meta.json cạnh chuỗi PNG.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { sangRgb } from '../shared/mau709';
import { bamMat, hopBao, hopGop, lapKhung, noHop, R_KHOP, tichLuyDich, uocLuongDich, type Hop, type KhungXoa, type MatHop } from '../shared/taiTaoNen';

export interface ThamSoMiengVa {
  ff: string;
  tep: string;
  /** Giây nguồn đầu khúc, số khung / giây, số khung. */
  a: number; F: number; N: number;
  rN: number; cN: number;
  /** Vùng cần lấp (đã nở) của khung i, px nguồn; null = khung không có vùng. */
  matTai: (i: number) => MatHop | null;
  /** Dải mềm ngoài vùng lấp (px nguồn). */
  vien: number;
  chiKhongGian: boolean;
  /** Thư mục ghi `%05d.png` (phải tồn tại, rỗng). */
  ra: string;
  /** Bán kính cửa sổ thời gian (khung); thiếu ⇒ tự chọn theo RAM. */
  K?: number;
  bao?: (chiTiet: string, phanTram: number) => void;
  boc?: (p: ChildProcess) => ChildProcess;
  conChay?: () => boolean;
}

export interface KetQuaMiengVa {
  n: number; pw: number; ph: number;
  viTri: Array<[number, number]>;
  /** Điểm lõi lấp theo thời gian / không gian (cộng mọi khung). */
  thoiGian: number; khongGian: number;
  soCanh: number;
  /** Độ dời lớn nhất đo được giữa hai khung liền (px nguồn) — cho biết có bù chuyển động máy quay không. */
  dichLonNhat: number;
  K: number;
  giay: number;
}

const NGAN_NHO = 256;
const NGAN_SACH_RAM = 450 * 1024 * 1024;

/** Đọc luồng rawvideo thành từng khung (có áp lực ngược nhờ for-await). */
async function* docKhung(p: ChildProcess, co: number): AsyncGenerator<Buffer> {
  let du: Buffer[] = [];
  let dai = 0;
  for await (const c of p.stdout as AsyncIterable<Buffer>) {
    du.push(c);
    dai += c.length;
    while (dai >= co) {
      const gop = du.length === 1 ? du[0] : Buffer.concat(du, dai);
      yield gop.subarray(0, co);
      const con = gop.subarray(co);
      du = con.length ? [Buffer.from(con)] : [];
      dai = con.length;
    }
  }
}

function choXong(p: ChildProcess): Promise<{ ma: number | null; loi: string }> {
  let loi = '';
  p.stderr?.on('data', (b: Buffer) => { loi = (loi + b.toString()).slice(-2000); });
  return new Promise((res) => { p.on('close', (ma) => res({ ma, loi })); p.on('error', (e) => res({ ma: -1, loi: e.message })); });
}

export async function taoMiengVa(o: ThamSoMiengVa): Promise<KetQuaMiengVa> {
  const t0 = Date.now();
  const { rN, cN, N, F } = o;
  const boc = o.boc ?? ((p: ChildProcess) => p);
  const conChay = o.conChay ?? (() => true);
  const V = Math.max(0, Math.ceil(o.vien));
  const dai = N / F;
  // Vùng lấp từng khung.
  const lap: Array<MatHop | null> = [];
  let tongMat = 0;
  for (let i = 0; i < N; i += 1) {
    const m = o.matTai(i);
    lap.push(m);
    tongMat += m ? m.m.length : 0;
    if (tongMat > 600 * 1024 * 1024) throw new Error('Vùng xoá quá lớn so với độ dài khúc — rút ngắn khoảng vào/ra hoặc vẽ vùng nhỏ lại.');
  }
  const hop = lap.map((m) => (m ? hopBao(m) : null));
  if (!hop.some(Boolean)) throw new Error('Vùng xoá rỗng trong khoảng này (hình nằm ngoài hình video?).');

  // ── Lượt 1: chuyển động toàn khung ──
  let off: Array<[number, number]> = Array.from({ length: N }, () => [0, 0]);
  let canh: number[] = new Array(N).fill(0);
  let dichLonNhat = 0;
  if (!o.chiKhongGian) {
    const s1 = Math.min(1, NGAN_NHO / Math.min(rN, cN));
    const w1 = Math.max(16, Math.round((rN * s1) / 2) * 2);
    const h1 = Math.max(16, Math.round((cN * s1) / 2) * 2);
    const kx = w1 / rN;
    const ky = h1 / cN;
    const loaiNho = (i: number): Uint8Array | null => {
      const hh = hop[i];
      if (!hh) return null;
      const m = new Uint8Array(w1 * h1);
      const x0 = Math.max(0, Math.floor(hh.x * kx) - 2);
      const y0 = Math.max(0, Math.floor(hh.y * ky) - 2);
      const x1 = Math.min(w1, Math.ceil((hh.x + hh.w) * kx) + 2);
      const y1 = Math.min(h1, Math.ceil((hh.y + hh.h) * ky) + 2);
      for (let y = y0; y < y1; y += 1) m.fill(1, y * w1 + x0, y * w1 + x1);
      return m;
    };
    const p1 = boc(spawn(o.ff, ['-hide_banner', '-nostdin', '-v', 'error', '-ss', String(o.a), '-t', String(dai + 0.5 / F), '-i', o.tep,
      '-vf', `fps=${F},scale=${w1}:${h1}:flags=area,format=gray`, '-frames:v', String(N), '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], { stdio: ['ignore', 'pipe', 'pipe'] }));
    const xong1 = choXong(p1);
    const dich: Array<{ dx: number; dy: number; sai: number }> = [];
    let truoc: Buffer | null = null;
    let i = 0;
    for await (const k of docKhung(p1, w1 * h1)) {
      if (!conChay()) { p1.kill('SIGKILL'); throw new Error('Đã huỷ.'); }
      const cur = Buffer.from(k);
      if (!truoc) dich.push({ dx: 0, dy: 0, sai: 0 });
      else dich.push(uocLuongDich(truoc, cur, w1, h1, loaiNho(i - 1), loaiNho(i), 32));
      truoc = cur;
      i += 1;
      if (i % 10 === 0) o.bao?.(`Đo chuyển động… khung ${i} / ${N}`, 5 + (i / N) * 25);
      if (i >= N) break;
    }
    p1.stdout?.resume();
    const r1 = await xong1;
    if (!dich.length) throw new Error(`Không đọc được khung hình: ${r1.loi.trim().split('\n').slice(-1)[0] ?? ''}`);
    while (dich.length < N) dich.push({ dx: 0, dy: 0, sai: 0 });
    const tl = tichLuyDich(dich);
    off = tl.off.map(([x, y]) => [x / kx, y / ky]);
    canh = tl.canh;
    dichLonNhat = Math.max(...dich.map((d) => Math.hypot(d.dx / kx, d.dy / ky)));
  }

  // ── Cửa sổ cần giữ của từng khung ──
  const dienTich = hop.filter(Boolean).reduce((s, h) => s + (h!.w + 2 * (V + 2 + R_KHOP)) * (h!.h + 2 * (V + 2 + R_KHOP)), 0) / Math.max(1, hop.filter(Boolean).length);
  const K = o.chiKhongGian ? 0 : Math.max(4, Math.min(o.K ?? 90, Math.floor(NGAN_SACH_RAM / (dienTich * 3 * 4 * 2 + 1))));
  const cua: Array<Hop | null> = [];
  for (let s = 0; s < N; s += 1) {
    let c: Hop | null = hop[s] ? noHop(hop[s]!, V + 2, rN, cN) : null;
    for (let t = Math.max(0, s - K); t <= Math.min(N - 1, s + K); t += 1) {
      if (t === s || !hop[t] || canh[t] !== canh[s]) continue;
      const dx = Math.round(off[s][0] - off[t][0]);
      const dy = Math.round(off[s][1] - off[t][1]);
      // + R_KHOP: lapKhung có thể tự khớp lại độ dời trong ±R_KHOP px quanh dự đoán.
      const h = noHop(hop[t]!, V + 2 + R_KHOP, rN, cN);
      c = hopGop(c, { x: h.x + dx, y: h.y + dy, w: h.w, h: h.h });
    }
    cua.push(c ? noHop({ x: c.x, y: c.y, w: c.w, h: c.h }, 0, rN, cN) : null);
  }
  const bam = lap.map((m) => bamMat(m));
  // Cỡ cố định của miếng vá = hộp lớn nhất (giống hệt cách lapKhung tính hộp).
  let pw = 1;
  let ph = 1;
  for (const h of hop) if (h) { const q = noHop(h, V + 1, rN, cN); pw = Math.max(pw, q.w); ph = Math.max(ph, q.h); }
  pw += pw % 2;
  ph += ph % 2;

  // ── Lượt 2: đọc khung gốc, lấp, ghi PNG ──
  const ghi = boc(spawn(o.ff, ['-hide_banner', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${pw}x${ph}`, '-framerate', String(F), '-i', '-',
    '-start_number', '0', '-compression_level', '3', path.join(o.ra, '%05d.png')], { stdio: ['pipe', 'ignore', 'pipe'] }));
  const xongGhi = choXong(ghi);
  const viet = (b: Uint8Array) => new Promise<void>((res, rej) => {
    if (!ghi.stdin!.write(b, (e) => (e ? rej(e) : undefined))) ghi.stdin!.once('drain', () => res()); else res();
  });
  const p2 = boc(spawn(o.ff, ['-hide_banner', '-nostdin', '-v', 'error', '-ss', String(o.a), '-t', String(dai + 0.5 / F), '-i', o.tep,
    '-vf', `fps=${F},scale=${rN}:${cN},setsar=1,${sangRgb('rgb24')}`, '-frames:v', String(N), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { stdio: ['ignore', 'pipe', 'pipe'] }));
  const xong2 = choXong(p2);
  const kho = new Map<number, KhungXoa>();
  const viTri: Array<[number, number]> = [];
  let thoiGian = 0;
  let khongGian = 0;
  let daXuLy = 0;
  const trong = new Uint8Array(pw * ph * 4);
  const xuLy = async (t: number) => {
    const k = kho.get(t);
    let anh: Uint8Array = trong;
    let vt: [number, number] = [0, 0];
    if (k && k.lap) {
      const tu = Math.max(0, t - K);
      const den = Math.min(N - 1, t + K);
      const ds: KhungXoa[] = [];
      let iT = 0;
      for (let s = tu; s <= den; s += 1) { const x = kho.get(s); if (x) { if (s === t) iT = ds.length; ds.push(x); } }
      const r = lapKhung(ds, iT, rN, cN, V, o.chiKhongGian);
      if (r.hop && r.rgba) {
        anh = new Uint8Array(pw * ph * 4);
        for (let y = 0; y < r.hop.h; y += 1) anh.set(r.rgba.subarray(y * r.hop.w * 4, (y + 1) * r.hop.w * 4), y * pw * 4);
        vt = [r.hop.x, r.hop.y];
        thoiGian += r.thoiGian;
        khongGian += r.khongGian;
      }
    }
    viTri.push(vt);
    await viet(anh);
    daXuLy += 1;
    if (daXuLy % 5 === 0) o.bao?.(`Tái tạo nền… khung ${daXuLy} / ${N}`, 30 + (daXuLy / N) * 68);
    for (const s of [...kho.keys()]) if (s < t - K + 1) kho.delete(s);
  };
  let s = 0;
  for await (const f of docKhung(p2, rN * cN * 3)) {
    if (!conChay()) { p2.kill('SIGKILL'); ghi.kill('SIGKILL'); throw new Error('Đã huỷ.'); }
    if (s >= N) break;
    const c = cua[s];
    let rgb = new Uint8Array(0);
    if (c && c.w > 0 && c.h > 0) {
      rgb = new Uint8Array(c.w * c.h * 3);
      for (let y = 0; y < c.h; y += 1) rgb.set(f.subarray(((c.y + y) * rN + c.x) * 3, ((c.y + y) * rN + c.x + c.w) * 3), y * c.w * 3);
    }
    kho.set(s, { cua: c ?? { x: 0, y: 0, w: 0, h: 0 }, rgb, lap: lap[s], off: off[s], canh: canh[s], bam: bam[s] });
    if (s - K >= 0) await xuLy(s - K);
    s += 1;
  }
  p2.stdout?.resume();
  const r2 = await xong2;
  if (s === 0) { ghi.kill('SIGKILL'); throw new Error(`Không đọc được khung hình gốc: ${r2.loi.trim().split('\n').slice(-1)[0] ?? ''}`); }
  for (let t = Math.max(0, s - K); t < N; t += 1) await xuLy(t);
  ghi.stdin!.end();
  const rg = await xongGhi;
  if (rg.ma !== 0) throw new Error(`Ghi miếng vá lỗi: ${rg.loi.trim().split('\n').slice(-1)[0] ?? ''}`);
  const soPng = (await fsp.readdir(o.ra)).filter((x) => x.endsWith('.png')).length;
  if (soPng !== N) throw new Error(`Chỉ ghi được ${soPng}/${N} miếng vá.`);
  return { n: N, pw, ph, viTri, thoiGian, khongGian, soCanh: (canh[N - 1] ?? 0) + 1, dichLonNhat: Math.round(dichLonNhat * 10) / 10, K, giay: Math.round((Date.now() - t0) / 100) / 10 };
}
