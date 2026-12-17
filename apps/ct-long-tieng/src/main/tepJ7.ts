/**
 * Dựng tệp cho clip CHẠY NGƯỢC / ĐÓNG BĂNG KHUNG (J7) — xem `shared/tepJ7.ts`. Lưu ở thư mục tư liệu
 * (`<dữ liệu app>/tu-lieu/<sha1>.nguoc.mov | .dung.mp4`, KHÔNG ghi vào thư viện), phục vụ qua `ctlt-media://tu-lieu/…`.
 * Xem trước và bản xuất đọc ĐÚNG tệp này ⇒ khớp từng khung.
 *
 * Chạy ngược theo đoạn: bộ lọc `reverse` giữ cả đầu vào trong RAM, nên mỗi lần ffmpeg chỉ đảo một đoạn vừa ngân sách
 * (`doanNguoc`: ~768 MB khung thô — 1080p ≈ 8 s, 4K 10-bit ≈ 1 s), ghi tệp tạm, rồi nối các đoạn theo thứ tự ĐẢO bằng
 * concat (chép luồng, không mã hoá lại). Độ dài đoạn nằm trên lưới khung để tiếng (PCM) và hình không trôi nhau.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { chiaDoan, clipTrenTep, DAI_TEP_DONG, doanNguoc, khoaJ7, TIEN_TO_J7, yeuCauJ7, yeuCauTuKhoa, type YeuCauJ7 } from '../shared/tepJ7';
import type { Clip, DuAn } from '../shared/duAn';
import { locVaoNguon, THE_MAU_709 } from '../shared/mau709';
import { chayFfmpeg, doTep, khoaTepCua } from './doVideo';
import { tepVideoCua } from './thuVien';
import { thuMucTuLieu } from './tuLieu';

export type KetQuaTepJ7 = { ok: true; tep: string; url: string; thoiLuong: number; rong: number; cao: number; coAm: boolean } | { ok: false; loi: string };

const dangDung = new Map<string, Promise<KetQuaTepJ7>>();
const MA_HOA = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', ...THE_MAU_709];

/** fps + độ sâu bit của luồng hình (đọc từ dòng "Stream … Video:" của ffmpeg -i). */
async function docLuong(p: string): Promise<{ fps: number; bit: number }> {
  const r = await chayFfmpeg(['-hide_banner', '-nostdin', '-i', p], 20_000);
  const dong = r.loi.split('\n').find((x) => /Stream #.*Video:/.test(x)) ?? '';
  const fps = Number(/(\d+(?:\.\d+)?) fps/.exec(dong)?.[1] ?? /(\d+(?:\.\d+)?) tbr/.exec(dong)?.[1] ?? 30);
  return { fps: fps > 0 && fps <= 240 ? fps : 30, bit: /p10|p12|10le|12le/.test(dong) ? 10 : 8 };
}

/** Dựng (nếu chưa có) tệp J7 cho yêu cầu `y` của mục `mucId`. Gọi trùng lúc đang dựng ⇒ chờ chung một lượt. */
export function dungTepJ7(goc: string, mucId: string, y: YeuCauJ7): Promise<KetQuaTepJ7> {
  const kh = `${mucId}\u0000${khoaJ7(y)}`;
  const cu = dangDung.get(kh);
  if (cu) return cu;
  const viec = lamTepJ7(goc, mucId, y).catch((e: unknown) => ({ ok: false as const, loi: e instanceof Error ? e.message : String(e) }))
    .finally(() => dangDung.delete(kh));
  dangDung.set(kh, viec);
  return viec;
}

async function lamTepJ7(goc: string, mucId: string, y: YeuCauJ7): Promise<KetQuaTepJ7> {
  const muc = y.nguon || mucId;
  const nguon = await tepVideoCua(goc, muc, y.ban) ?? await tepVideoCua(goc, muc, y.ban === 'vi' ? 'viGoc' : 'vi');
  if (!nguon) return { ok: false, loi: `Không tìm thấy video của nguồn "${y.nguon || '(video chính)'}".` };
  const st = await fsp.stat(nguon);
  const dt = await doTep(nguon);
  // Tệp J7 mang thẻ 709 (MA_HOA) ⇒ nguồn HDR / ma trận 601 phải đổi về 709 ngay đầu vào (`locVaoNguon`), như bản xuất.
  // Khoá chỉ đổi với nguồn cần đổi ⇒ tệp đã dựng của nguồn 709 giữ nguyên, tệp lệch màu cũ tự dựng lại.
  const vaoMau = locVaoNguon(dt);
  const k = crypto.createHash('sha1').update(`${khoaTepCua(nguon, st)}\u0000${khoaJ7(y)}\u0000j7v2${vaoMau ? `\u0000${vaoMau}` : ''}`).digest('hex');
  const ten = `${k}.${y.loai === 'nguoc' ? 'nguoc.mov' : 'dung.mp4'}`;
  const dich = path.join(thuMucTuLieu(), ten);
  const rong = dt.rong ?? 1920;
  const cao = dt.cao ?? 1080;
  const xong = (): KetQuaTepJ7 => ({
    ok: true, tep: dich, url: `ctlt-media://tu-lieu/${ten}`, rong, cao,
    thoiLuong: y.loai === 'nguoc' ? y.b - y.a : DAI_TEP_DONG, coAm: y.loai === 'nguoc' && dt.coAm !== false,
  });
  if (fs.existsSync(dich)) return xong();
  await fsp.mkdir(thuMucTuLieu(), { recursive: true });
  const tam = `${dich}.tam${path.extname(dich)}`;
  const coso = ['-hide_banner', '-nostdin', '-y', '-v', 'error'];
  if (y.loai === 'dong') {
    // Khung tại giây t, giữ YUV (không qua RGB ⇒ không lệch màu), lặp đủ 30 s; xem trước + bản xuất đọc chung tệp này.
    // Đúng khung ĐANG HIỆN ở giây t (khung chứa t = floor(t·fps)); đọc từ nửa khung trước nó vì `-ss t` lấy khung ĐẦU TIÊN ≥ t.
    const { fps } = await docLuong(nguon);
    const vao = Math.max(0, (Math.floor(y.t * fps + 1e-6) - 0.5) / fps);
    const r = await chayFfmpeg([...coso, '-ss', String(vao), '-i', nguon, '-map', '0:v:0', '-an',
      '-vf', `${vaoMau ? `${vaoMau},` : ''}trim=end_frame=1,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=${DAI_TEP_DONG},fps=30,format=yuv420p`,
      '-t', String(DAI_TEP_DONG), ...MA_HOA, '-crf', '10', '-tune', 'stillimage', '-movflags', '+faststart', tam], 120_000);
    if (r.ma !== 0 || !fs.existsSync(tam)) { await fsp.rm(tam, { force: true }); return { ok: false, loi: `Không dựng được khung đứng: ${r.loi.trim().split('\n').pop() ?? ''}` }; }
    await fsp.rename(tam, dich);
    return xong();
  }
  const { fps, bit } = await docLuong(nguon);
  const doan = doanNguoc(rong, cao, fps, bit);
  const ds = chiaDoan(y.a, y.b, doan);
  const thu = `${dich}.doan`;
  await fsp.mkdir(thu, { recursive: true });
  try {
    const coAm = dt.coAm !== false;
    for (let i = 0; i < ds.length; i += 1) {
      const p = ds[i];
      const ra = path.join(thu, `${String(i).padStart(4, '0')}.mov`);
      // Hình đọc lùi NỬA khung + `-frames:v` đúng số khung: khung đầu đoạn có pts đúng bằng mốc cắt, làm tròn số thực có thể
      // làm `-ss` bỏ sót/thừa nó. Đo trên 25 s 1080p (3 đoạn): khung R #257/#258 ↔ nguồn #492/#491 — khớp tuyệt đối chỗ nối.
      // Tiếng đọc đúng mốc (input thứ 2).
      const soKhung = Math.max(1, Math.round(p.dai * fps));
      const r = await chayFfmpeg([...coso, '-ss', String(Math.max(0, p.ss - 0.5 / fps)), '-t', String(p.dai), '-i', nguon,
        ...(coAm ? ['-ss', String(p.ss), '-t', String(p.dai), '-i', nguon] : []),
        '-map', '0:v:0', ...(coAm ? ['-map', '1:a:0'] : []),
        '-vf', `${vaoMau ? `${vaoMau},` : ''}setpts=PTS-STARTPTS,fps=${fps},reverse,format=yuv420p`, '-frames:v', String(soKhung), ...MA_HOA,
        ...(coAm ? ['-af', 'aresample=48000,areverse', '-c:a', 'pcm_s16le', '-ac', '2'] : []),
        ra], 15 * 60_000);
      if (r.ma !== 0) return { ok: false, loi: `Dựng đoạn ngược ${i + 1}/${ds.length} hỏng: ${r.loi.trim().split('\n').pop() ?? ''}` };
    }
    // Nối theo thứ tự ĐẢO: đoạn cuối của nguồn (đã đảo) phát trước.
    const ds2 = ds.map((_, i) => path.join(thu, `${String(i).padStart(4, '0')}.mov`)).reverse();
    const dsTep = path.join(thu, 'ds.txt');
    await fsp.writeFile(dsTep, ds2.map((x) => `file '${x.replace(/'/g, "'\\''")}'`).join('\n'));
    const r = await chayFfmpeg([...coso, '-f', 'concat', '-safe', '0', '-i', dsTep, '-c', 'copy', '-movflags', '+faststart', tam], 10 * 60_000);
    if (r.ma !== 0 || !fs.existsSync(tam)) { await fsp.rm(tam, { force: true }); return { ok: false, loi: `Nối các đoạn ngược hỏng: ${r.loi.trim().split('\n').pop() ?? ''}` }; }
    await fsp.rename(tam, dich);
    return xong();
  } finally {
    await fsp.rm(thu, { recursive: true, force: true });
  }
}

/**
 * Chuỗi clip của bản xuất với clip J7 đã thay bằng clip phát xuôi trên tệp dựng sẵn (dựng nếu chưa có), kèm thông tin
 * tệp cho bảng nguồn của trình xuất. Lỗi ⇒ chuỗi lời báo.
 */
export async function chuoiXuatJ7(goc: string, mucId: string, d: DuAn): Promise<string | { chuoi: Clip[]; tep: Map<string, { tep: string; thoiLuong: number; rong: number; cao: number; coAm: boolean }> }> {
  const tep = new Map<string, { tep: string; thoiLuong: number; rong: number; cao: number; coAm: boolean }>();
  const chuoi: Clip[] = [];
  for (const c of d.chuoi) {
    const y = yeuCauJ7(c, c.nguon === '' && d.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi');
    if (!y) { chuoi.push(c); continue; }
    const r = await dungTepJ7(goc, mucId, y);
    if (!r.ok) return r.loi;
    const m = clipTrenTep(c, y);
    tep.set(m.nguon, { tep: r.tep, thoiLuong: r.thoiLuong, rong: r.rong, cao: r.cao, coAm: r.coAm });
    chuoi.push(m);
  }
  return { chuoi, tep };
}

/**
 * KHUNG047 — chuỗi để TÍNH KHUNG bản xuất (khung xem khi dừng, khung màu thật): clip ngược / đóng băng ⇒ clip phát xuôi trên
 * tệp J7 (như bản xuất), kèm hàm tìm tệp của nguồn `@j7:<khoá>` (renderer có thể gửi sẵn chuỗi PHÁT đã đổi). Tệp chưa có
 * thì dựng (chung lượt với renderer — `dungTepJ7` gộp lời gọi trùng); lỗi ⇒ null (nơi gọi giữ cách cũ).
 */
export function chuoiTinhKhung(chuoi: Clip[], banCua: (nguon: string) => 'vi' | 'viGoc'): Clip[] {
  return chuoi.map((c) => { const y = yeuCauJ7(c, banCua(c.nguon)); return y ? clipTrenTep(c, y) : c; });
}
export async function tepNguonJ7(goc: string, mucId: string, nguon: string): Promise<string | null> {
  if (!nguon.startsWith(TIEN_TO_J7)) return null;
  const y = yeuCauTuKhoa(nguon.slice(TIEN_TO_J7.length));
  if (!y) return null;
  const r = await dungTepJ7(goc, mucId, y);
  return r.ok ? r.tep : null;
}

let rubberband: Promise<boolean> | null = null;
/** ffmpeg trên máy có bộ lọc rubberband không (bản Homebrew mặc định: KHÔNG ⇒ atempo nối tiếp). */
export function coRubberband(): Promise<boolean> {
  // Chạy thử thật một mẩu 0,1 s: `-h filter=rubberband` in "Unknown filter" ra STDOUT và vẫn thoát 0 ⇒ không dùng để dò được.
  rubberband ??= chayFfmpeg(['-hide_banner', '-nostdin', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', '0.1', '-af', 'rubberband=tempo=1.5', '-f', 'null', '-'], 15_000).then((r) => r.ma === 0);
  return rubberband;
}
