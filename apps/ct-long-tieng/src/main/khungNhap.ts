/**
 * KHUNGDU — khung nháp ĐẦY ĐỦ phần video (cho tự kiểm L3 + So sánh phiên bản L4b) ở những giây mà khung màu thật một clip
 * (`trinhDung.khungMauThat`) chưa đúng bản xuất: giữa chuyển cảnh, có video phủ (PiP / khung tròn / phông xanh / mặt nạ /
 * góc máy multicam), có motion blur. MỘT lượt ffmpeg nhỏ ở cỡ khung nháp (cạnh ngắn 540), dựng bằng CHÍNH bộ lọc của bản
 * xuất theo đúng thứ tự của `dungLenhXuat`:
 *
 *   mỗi bên clip (vừa khung + tự zoom + làm nét + lớp màu J6) ⇒ xfade (tiến độ ở T) / khung GL renderer vẽ ⇒ video phủ
 *   (`locVideoPhu`) ⇒ hiệu ứng thêm của chuyển cảnh + xung nhịp ⇒ tmix (motion blur, N khung) ⇒ màu toàn bài ⇒ look.
 *
 * Kế hoạch (bên nào, giây nguồn nào, tiến độ bao nhiêu) là hàm thuần `shared/khungNhap.ts`. Chữ / lớp hình / phụ đề vẫn do
 * renderer phủ sau bằng `veLopPhu` như trước.
 */
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { viTriTrongChuoi } from '../shared/chuoi';
import { cuCuaDuAn, mocNhipCua } from '../shared/creator';
import { chuanHoaDuAn, kichThuocXuat, type DuAn } from '../shared/duAn';
import { BLEND_FFMPEG, coHieuUngNhip, giaiChuyen, gopXung, locMau, locNhoe, locThemChuyen, locXungTinh } from '../shared/hieuUng';
import { keHoachKhung, khungPhuTai, mauNhoe, oKhung, videoPhuTai, FPS_NHAP, type BenNhap, type MauNhap } from '../shared/khungNhap';
import { cuaSoKhungXuat, locCuaSo, mocTuaXuat, oKhungDau } from '../shared/khungXuat';
import { locVideoPhu, locVua, type VuaKhung } from '../shared/lenhXuat';
import { locLook } from '../shared/look';
import { locVaoNguon, noiLocMau, sangRgb, sangYuv } from '../shared/mau709';
import { locMauLop } from '../shared/mauLop';
import { tamTai } from '../shared/reframe';
import { tongDaiChuoi } from '../shared/chuoi';
import { locTuZoom, zoomCuaClip, zoomRaKhung } from '../shared/tuZoom';
import { chayFfmpeg, doTep } from './doVideo';
import { lechKhungDau } from './khungDau';
import { hanNguon } from '../shared/khungChuoi';
import { tepTrongKho } from './khoStudio';
import { khauMauCuaClip } from './mauLopXuat';
import { tepVideoCua } from './thuVien';
import { chuanBiClip, lookCuaClip } from './trinhDung';

const s3 = (n: number) => String(Math.round(n * 1000) / 1000);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export interface PhuKhungNhap {
  /** Mặt nạ J3 của video phủ (PNG, alpha = vùng giữ) theo id — renderer vẽ bằng cùng bộ vẽ với bản xuất. */
  matNa?: Record<string, Uint8Array>;
  /** Khung chuyển cảnh GL renderer đã vẽ (PNG) cho từng mẫu (cùng thứ tự `canhGL` của lượt trước). */
  gl?: Array<Uint8Array | null>;
}

export interface KetQuaKhungNhap {
  ok: boolean;
  loi?: string;
  url?: string;
  /** Cần renderer vẽ chuyển cảnh GL trước: hai bên chỗ nối (PNG RGB, cỡ khung nháp) + tiến độ, cho từng mẫu. */
  canhGL?: Array<{ j: number; ten: string; p: number; a: string; b: string }>;
  /** Phần còn vẽ gần đúng ở khung này (để báo thật). */
  ghiChu?: string[];
}

interface Dau { args: string[] }

/**
 * Khung nháp phần VIDEO ở giây dựng T (JPEG data URL, cỡ cạnh ngắn 540, RGB BT.709 như khung màu thật).
 */
export async function khungNhapThat(goc: string, mucId: string, v: unknown, T: unknown, phuVao: unknown = {}): Promise<KetQuaKhungNhap> {
  if (typeof T !== 'number' || !Number.isFinite(T)) return { ok: false, loi: 'Thiếu giây.' };
  const d = chuanHoaDuAn(v);
  const phu = (phuVao && typeof phuVao === 'object' ? phuVao : {}) as PhuKhungNhap;
  const cb = await chuanBiClip(goc, { mucId, duAn: d, soKhung: 0, thuMucTam: '', proc: null, huy: false, ra: null });
  if (typeof cb === 'string') return { ok: false, loi: cb };
  const chinh = cb.tepNguon.get('') ?? [...cb.tepNguon.values()][0];
  const k = kichThuocXuat('720p', d.xuat.khung, chinh.rong, chinh.cao);
  const s = 540 / Math.min(k.rong, k.cao);
  const W = Math.round((k.rong * s) / 2) * 2;
  const H = Math.round((k.cao * s) / 2) * 2;
  const tyLe = Math.min(W, H) / (d.xuat.chatLuong === '720p' ? 720 : 1080);
  const dNhoe = { ...d, chuoi: cb.chuoi };
  const tMau = mauNhoe(dNhoe, T);
  const ds = (tMau.length ? tMau : [oKhung(T) / FPS_NHAP]).map((t) => keHoachKhung(cb.clipXuat, t)).filter((x): x is MauNhap => !!x);
  if (!ds.length) return { ok: false, loi: 'Bản dựng trống.' };
  const ghiChu: string[] = [];
  const tam = await fsp.mkdtemp(path.join(os.tmpdir(), 'ctlt-nhap-'));
  try {
    // ── GL: chưa có khung renderer vẽ ⇒ trả hai bên chỗ nối để renderer vẽ shader (như bản xuất) rồi gọi lại.
    const canGL = ds.map((m, j) => (m.loai === 'chuyen' && m.gl ? j : -1)).filter((j) => j >= 0);
    const glCo = (j: number) => { const b = phu.gl?.[canGL.indexOf(j)]; return b instanceof Uint8Array && Buffer.from(b.buffer, b.byteOffset, Math.min(8, b.byteLength)).equals(PNG) ? b : null; };
    if (canGL.length && !Array.isArray(phu.gl)) {
      const kq = await layCanhGL(goc, mucId, d, cb, ds, canGL, W, H, tam);
      return typeof kq === 'string' ? { ok: false, loi: kq } : { ok: true, canhGL: kq };
    }
    const dung = async (cua: boolean) => {
      const dau: Dau[] = [];
      const loc: string[] = [];
      const them = (args: string[]) => { dau.push({ args }); return dau.length - 1; };
      const nhanMau: string[] = [];
      for (let j = 0; j < ds.length; j += 1) {
        const m = ds[j];
        let nhan: string;
        let u = 0;
        if (m.loai === 'mot') nhan = await benClip(d, cb, m.ben, W, H, `${j}m`, cua, them, loc);
        else {
          const a = await benClip(d, cb, m.a, W, H, `${j}a`, cua, them, loc);
          const b = await benClip(d, cb, m.b, W, H, `${j}b`, cua, them, loc);
          // xfade của bản xuất ở tiến độ 1 − u/d: hai khung tĩnh đặt ở pts 0 và u (gốc thời gian chính xác AVTB) ⇒ khung thứ hai.
          u = Math.max(0.001, m.u);
          const giu = (x: string, y: string) => loc.push(`${x}loop=loop=1:size=1,settb=AVTB,setpts=N*${s3(u)}/TB${y}`);
          giu(a, `[xa${j}]`);
          giu(b, `[xb${j}]`);
          loc.push(`[xa${j}][xb${j}]xfade=transition=${m.xfade}:duration=${s3(m.d)}:offset=0,trim=start_frame=1[xf${j}]`);
          nhan = `[xf${j}]`;
          const g = glCo(j);
          if (m.gl && g) {
            const f = path.join(tam, `gl${j}.png`);
            await fsp.writeFile(f, Buffer.from(g.buffer, g.byteOffset, g.byteLength));
            const i = them(['-i', f]);
            loc.push(`[${i}:v]scale=${W}:${H},${sangYuv()},settb=AVTB,setpts=${s3(u)}/TB[gl${j}]`, `${nhan}[gl${j}]overlay=0:0:format=auto[xg${j}]`);
            nhan = `[xg${j}]`;
          }
        }
        // Video phủ: chồng ở pts 0 (một khung mỗi luồng), rồi trả pts về u cho hiệu ứng thêm của chuyển cảnh (biểu thức theo t).
        loc.push(`${nhan}settb=AVTB,setpts=0[z${j}]`);
        nhan = `[z${j}]`;
        const vp = videoPhuTai(d, m.T);
        for (let q = 0; q < vp.length; q += 1) {
          const x = vp[q];
          const tep = await tepVideoCua(goc, x.nguon || mucId, 'vi') ?? await tepVideoCua(goc, x.nguon || mucId, 'viGoc');
          if (!tep) { ghiChu.push(`không tìm thấy video phủ "${x.ten || x.nguon}"`); continue; }
          // Chuỗi video phủ của bản xuất: `-ss a`, setpts=PTS-STARTPTS rồi fps ⇒ lưới khung tính từ khung nguồn đầu tiên.
          const dauPhu = cua ? mocTuaXuat(x.a) + await lechKhungDau(tep, x.a) : x.a;
          const tn = khungPhuTai({ a: dauPhu, batDau: x.batDau }, m.T);
          const cs = cua ? cuaSoKhungXuat(dauPhu, tn) : null;
          const iv = them([...(cs ? ['-ss', cs.ss.toFixed(6), '-t', cs.dai.toFixed(6)] : ['-ss', s3(tn), '-t', '0.5']), '-i', tep]);
          loc.push(`[${iv}:v]${cs ? `${locCuaSo(cs)},reverse,` : ''}trim=end_frame=1,setpts=PTS-STARTPTS[vi${j}_${q}]`);
          let kMat: number | undefined;
          if (x.vungMatNa?.some((y) => !y.an)) {
            const png = phu.matNa?.[x.id];
            if (png instanceof Uint8Array && Buffer.from(png.buffer, png.byteOffset, Math.min(8, png.byteLength)).equals(PNG)) {
              const f = path.join(tam, `mn${j}_${q}.png`);
              await fsp.writeFile(f, Buffer.from(png.buffer, png.byteOffset, png.byteLength));
              kMat = them(['-i', f]);
            } else ghiChu.push(`mặt nạ của video phủ "${x.ten || x.id}" chưa vẽ`);
          }
          const dtp = await doTep(tep);
          const r = locVideoPhu({ tep, a: 0, b: 1e6, batDau: 0, vua: x.vua, x: x.x, y: x.y, rong: x.rong, bo: x.bo, khoaMau: x.khoaMau, ...(x.hinh ? { hinh: x.hinh } : {}), ...(x.vien ? { vien: x.vien } : {}), ...(dtp.hdr ? { hdr: dtp.hdr } : {}), ...(dtp.maTran === '601' ? { maTran: dtp.maTran } : {}) },
            j * 100 + q, `[vi${j}_${q}]`, nhan, W, H, FPS_NHAP, kMat);
          loc.push(...r.loc);
          nhan = r.ra;
        }
        // Hiệu ứng thêm của chuyển cảnh (cửa sổ [0, d] ⇔ pts u) + xung nhịp / mốc ở T — cùng bảng xung với bản xuất.
        const tong = tongDaiChuoi(cb.chuoi);
        const sau = [
          ...(m.loai === 'chuyen' && m.them ? locThemChuyen(m.them, m.d / 2, m.d, tyLe) : []),
          ...locXungTinh(gopXung(coHieuUngNhip(d.hieuUngNhip) ? d.hieuUngNhip : null, mocNhipCua(dNhoe, tong), cuCuaDuAn(d)), m.T, W, H, tyLe),
        ];
        loc.push(`${nhan}setpts=${s3(u)}/TB${sau.length ? `,${noiLocMau(sau)}` : ''},format=yuv420p,setpts=0[p${j}]`);
        nhanMau.push(`[p${j}]`);
      }
      let nhan = nhanMau[0];
      if (nhanMau.length > 1) {
        // Motion blur: trộn N khung liền nhau bằng ĐÚNG bộ lọc của bản xuất; giữ khung cuối (= ô khung của T).
        loc.push(`${nhanMau.join('')}concat=n=${nhanMau.length}:v=1:a=0,${locNhoe(d.hieuUngNhip.nhoe ?? 0).join(',')},reverse,trim=end_frame=1,setpts=0[nh]`);
        nhan = '[nh]';
      }
      // Màu toàn bài + look của clip ở T (cùng thứ tự với bản xuất / khung màu thật).
      const lut = d.mau.lut ? await tepTrongKho(d.mau.lut) : null;
      const lopPhu = d.mau.lopPhu ? await tepTrongKho(d.mau.lopPhu.tep) : null;
      if (lopPhu && d.mau.lopPhu) {
        const ip = them(['-ss', '0.5', '-i', lopPhu]);
        loc.push(...locMau(d.mau, lut, nhan, '[m0]'));
        loc.push(`[${ip}:v]trim=end_frame=1,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},format=gbrp[lp]`, `[m0]${sangRgb('gbrp')}[m1]`, `[m1][lp]blend=all_mode=${BLEND_FFMPEG[d.mau.lopPhu.cheDo]}:all_opacity=${d.mau.lopPhu.doMo},${sangYuv()}[mr]`);
      } else loc.push(...locMau(d.mau, lut, nhan, '[mr]'));
      const vt = viTriTrongChuoi(cb.chuoi, ds[ds.length - 1].T);
      const c = vt ? cb.chuoi[vt.i] : undefined;
      const lk = await lookCuaClip([c?.look ?? d.look]);
      if (typeof lk === 'string') return lk;
      if (lk[0]) loc.push(...locLook(lk[0].look, lk[0].lut, W, H, FPS_NHAP, '[mr]', '[mk]'));
      else loc.push('[mr]null[mk]');
      loc.push(`[mk]${sangRgb('rgb24')}[ra]`);
      const ra = path.join(tam, `ra-${cua ? 1 : 0}.jpg`);
      const args = ['-hide_banner', '-nostdin', '-y', '-v', 'error', ...dau.flatMap((x) => x.args), '-filter_complex', loc.join(';'), '-map', '[ra]', '-frames:v', '1', '-q:v', '3', ra];
      const r = await chayFfmpeg(args, 60_000);
      if (r.ma !== 0) return `ffmpeg: ${r.loi.trim().split('\n').slice(-1)[0] ?? 'lỗi'}`;
      return fsp.readFile(ra).catch(() => 'Không có khung (vượt cuối tệp?).');
    };
    // Cửa sổ khung bản xuất (MAU) rỗng ở nguồn thưa khung ⇒ lùi về `-ss tn` như khung màu thật.
    let r = await dung(true);
    if (typeof r === 'string') r = await dung(false);
    if (typeof r === 'string') return { ok: false, loi: r };
    if (canGL.some((j) => !glCo(j))) ghiChu.push('chuyển cảnh GL chưa vẽ được (WebGL) ⇒ vẽ như mờ chéo');
    return { ok: true, url: `data:image/jpeg;base64,${r.toString('base64')}`, ...(ghiChu.length ? { ghiChu: [...new Set(ghiChu)] } : {}) };
  } finally {
    await fsp.rm(tam, { recursive: true, force: true }).catch(() => undefined);
  }
}

type ChuanBi = Exclude<Awaited<ReturnType<typeof chuanBiClip>>, string>;

/**
 * Một bên clip ở giây nguồn `ben.tn` ⇒ đúng một khung W×H yuv420p (trước màu toàn bài), cùng khâu với khung màu thật:
 * làm nét ở cỡ nguồn ⇒ vừa khung (reframe tĩnh ở tn) + tự zoom ⇒ lớp màu J6 của clip. Cửa sổ khung bản xuất ⇒ khung CUỐI.
 */
async function benClip(d: DuAn, cb: ChuanBi, ben: BenNhap, W: number, H: number, the: string, cua: boolean, them: (a: string[]) => number, loc: string[]): Promise<string> {
  const cx = cb.clipXuat[ben.i];
  const c = cb.chuoi[ben.i];
  const dt = await doTep(cx.tep);
  const rN = dt.rong ?? 1920;
  const cN = dt.cao ?? 1080;
  let vua: VuaKhung = cx.vua.kieu === 'cat' ? { kieu: 'cat', x: cx.vua.x, y: cx.vua.y, rong: cx.vua.rong, cao: cx.vua.cao } : cx.vua;
  const tamR = vua.kieu === 'cat' && !c.tuZoom ? tamTai(c.theo ?? [], ben.tn) : null;
  if (vua.kieu === 'cat' && tamR) {
    vua = { ...vua, x: Math.floor(Math.min(rN - vua.rong, Math.max(0, tamR[0] * rN - vua.rong / 2)) / 2) * 2, y: Math.floor(Math.min(cN - vua.cao, Math.max(0, tamR[1] * cN - vua.cao / 2)) / 2) * 2 };
  }
  const zmT = zoomCuaClip(c, ben.tn);
  const zm = zmT ? locTuZoom(zoomRaKhung([[0, zmT.z, zmT.cx, zmT.cy]], vua, rN, cN).zoom ?? [], W, H) : '';
  const d0 = cua && ben.goc !== null ? await lechKhungDau(cx.tep, ben.goc) : 0;
  const n0 = oKhungDau(d0, FPS_NHAP);
  // KHUNG043 — clip tốc độ không đổi: ô khung + tốc độ (lưới tính từ khung đầu q0 = mốc + d0).
  const tuyToc = ben.v !== undefined && ben.o !== undefined ? { o: ben.o, v: ben.v, d0, han: hanNguon(cx, ben.v, mocTuaXuat(ben.goc ?? cx.a), d0) } : {};
  const cs = cua && ben.goc !== null ? cuaSoKhungXuat(ben.goc, Math.min(ben.tn, cx.b + 30), { n0, moc: mocTuaXuat(ben.goc), fps: FPS_NHAP, ...tuyToc }) : null;
  const i = them([...(cs ? ['-ss', cs.ss.toFixed(6), '-t', cs.dai.toFixed(6)] : ['-ss', s3(Math.max(0, ben.tn)), '-t', '0.5']), '-i', cx.tep]);
  // Mép cửa sổ chặn bằng trim (giờ tính từ -ss): `-t` đo từ khung đầu đọc được nên lọt khung sau mép (LECHKHUNG).
  if (cs) loc.push(`[${i}:v]${locCuaSo(cs)}[c${the}]`);
  const vaoCs = cs ? `[c${the}]` : `[${i}:v]`;
  // HDR / ma trận 601 ⇒ YUV 709 ngay sau đầu vào, như clip của bản xuất (`locVaoNguon`).
  const vaoMau = locVaoNguon(cx);
  const vaoGoc = vaoMau ? `[m${the}]` : vaoCs;
  if (vaoMau) loc.push(`${vaoCs}${vaoMau}${vaoGoc}`);
  const vao = cx.net ? `[n${the}]` : vaoGoc;
  if (cx.net) loc.push(`${vaoGoc}${cx.net}${vao}`);
  const ml = await khauMauCuaClip(d, [c]);
  const coMl = typeof ml !== 'string' && !!ml[0]?.length;
  loc.push(...locVua(vao, vua, W, H, coMl ? `[q${the}]` : `[w${the}]`, `${zm ? `${zm},` : ''}format=yuv420p`));
  if (coMl && typeof ml !== 'string') loc.push(...locMauLop(ml[0]!, W, H, FPS_NHAP, `[q${the}]`, `[w${the}]`, `n${the}_`, (cs?.dai ?? 0.5) + 1 / FPS_NHAP));
  // Cửa sổ khung bản xuất: khung CUỐI của cửa sổ (như `-update 1` của khung màu thật); không cửa sổ: khung đầu. `fps` chỉ
  // để hai bên chỗ nối cùng nhịp khung (xfade đòi), một khung vào ⇒ một khung ra.
  loc.push(`[w${the}]${cs ? 'reverse,' : ''}trim=end_frame=1,setpts=PTS-STARTPTS,fps=${FPS_NHAP},format=yuv420p[b${the}]`);
  return `[b${the}]`;
}

/** Hai bên chỗ nối GL (trước màu, như `layCanh` của bản xuất) ⇒ PNG cho renderer vẽ shader. */
async function layCanhGL(goc: string, mucId: string, d: DuAn, cb: ChuanBi, ds: MauNhap[], canGL: number[], W: number, H: number, tam: string): Promise<KetQuaKhungNhap['canhGL'] | string> {
  const ra: NonNullable<KetQuaKhungNhap['canhGL']> = [];
  for (const j of canGL) {
    const m = ds[j];
    if (m.loai !== 'chuyen' || !m.gl) continue;
    const g = giaiChuyen(cb.clipXuat[m.i].chuyen!.kieu);
    for (const cua of [true, false]) {
      const dau: string[][] = [];
      const loc: string[] = [];
      const them = (a: string[]) => { dau.push(a); return dau.length - 1; };
      const a = await benClip(d, cb, m.a, W, H, `ga${j}`, cua, them, loc);
      const b = await benClip(d, cb, m.b, W, H, `gb${j}`, cua, them, loc);
      loc.push(`${a}${sangRgb('rgb24')}[oa]`, `${b}${sangRgb('rgb24')}[ob]`);
      const fa = path.join(tam, `a${j}.png`);
      const fb = path.join(tam, `b${j}.png`);
      const r = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', ...dau.flat(), '-filter_complex', loc.join(';'), '-map', '[oa]', '-frames:v', '1', fa, '-map', '[ob]', '-frames:v', '1', fb], 60_000);
      const ba = r.ma === 0 ? await fsp.readFile(fa).catch(() => null) : null;
      const bb = r.ma === 0 ? await fsp.readFile(fb).catch(() => null) : null;
      if (ba && bb) { ra.push({ j, ten: m.gl.ten, p: m.gl.k / m.gl.so, a: `data:image/png;base64,${ba.toString('base64')}`, b: `data:image/png;base64,${bb.toString('base64')}` }); break; }
      if (!cua) return `Không lấy được khung hai bên chuyển cảnh GL (${g?.gl ?? ''}): ${r.loi.trim().split('\n').slice(-1)[0] ?? ''}`;
    }
  }
  return ra;
}
