/**
 * Xuất STEMS theo vai (J2): mỗi vai có tiếng (Thoại, Nhạc, Hiệu ứng, B-roll, vai riêng…) ra MỘT tệp WAV riêng trong
 * thư mục `<Tên> [stems]/` cạnh video gốc — để đem sang phần mềm trộn tiếng khác.
 *
 * Mỗi stem dựng bằng ĐÚNG chuỗi trộn tiếng của bản xuất video (`chuanBiClip` + `dungLenhXuat` của trình dựng) trên
 * `duAnStem(d, vai)` — dự án chỉ còn tiếng của vai đó — nên mốc thời gian / tốc độ / chuyển cảnh / mở-tắt dần khớp từng
 * mẫu với bản xuất. Phần hình vẫn được giải mã (cần cho đồng bộ chuỗi) nhưng ở khung 160×90 rồi đổ vào `nullsink`.
 * Stem là tiếng THÔ: không chuẩn hoá −14 LUFS, không hạ nhạc khi nói (những thứ đó trộn chung mới có nghĩa); xử lý
 * giọng (khử nhiễu / làm sạch / làm rõ) vẫn giữ như bản xuất.
 */
import fsp from 'node:fs/promises';
import path from 'node:path';
import { chuanHoaDuAn, type DuAn } from '../shared/duAn';
import { heSoChuanHoa } from '../shared/kho';
import { kfHieuLuc } from '../shared/mixer';
import { dungLenhXuat, type AmPhuXuat } from '../shared/lenhXuat';
import { lenhChiTiengWav } from '../shared/lenhStem';
import { dsVai, duAnStem, tenTepVai, vaiCoTieng } from '../shared/vai';
import { chuanBiClip, tenGoc } from './trinhDung';
import { tepTrongKho } from './khoStudio';
import { chayFfmpeg, doTep } from './doVideo';
import { duongDanMuc, tepVideoCua } from './thuVien';

export interface KetQuaStems {
  ok: boolean;
  loi?: string;
  /** Thư mục chứa các stem (tuyệt đối). */
  thuMuc?: string;
  tep?: Array<{ vai: string; ten: string; tep: string }>;
  /** Vai được yêu cầu nhưng không có tiếng nào trong bản dựng. */
  boQua?: string[];
}

let dangChay = false;

export async function xuatStems(goc: string, mucId: string, duAnVao: unknown, chonVai?: unknown): Promise<KetQuaStems> {
  if (dangChay) return { ok: false, loi: 'Đang xuất stems — chờ lượt trước xong.' };
  dangChay = true;
  try {
    const d: DuAn = chuanHoaDuAn(duAnVao);
    const coTieng = vaiCoTieng(d);
    const yeuCau = Array.isArray(chonVai) && chonVai.length ? chonVai.filter((x): x is string => typeof x === 'string') : coTieng;
    const vai = yeuCau.filter((v) => coTieng.includes(v));
    const boQua = yeuCau.filter((v) => !coTieng.includes(v));
    if (!vai.length) return { ok: false, loi: 'Không vai nào có tiếng để xuất (vai đang tắt cũng bị bỏ qua).', boQua };
    const tm = duongDanMuc(goc, mucId);
    if (!tm) return { ok: false, loi: 'Không tìm thấy mục thư viện.' };
    const ten = (id: string) => dsVai(d).find((v) => v.id === id)?.ten ?? id;
    let thuMuc = '';
    const ra: NonNullable<KetQuaStems['tep']> = [];
    for (const v of vai) {
      const ds = duAnStem(d, v);
      const cb = await chuanBiClip(goc, { duAn: ds, mucId } as unknown as Parameters<typeof chuanBiClip>[1]);
      if (typeof cb === 'string') return { ok: false, loi: cb };
      const { tong, clipXuat, video } = cb;
      if (!thuMuc) {
        const base = `${tenGoc(video)} [stems]`;
        const co = new Set(await fsp.readdir(tm));
        let t = base;
        for (let i = 2; co.has(t); i += 1) t = `${base} ${i}`;
        thuMuc = path.join(tm, t);
        await fsp.mkdir(thuMuc, { recursive: true });
      }
      // Âm phụ + tiếng của video phủ — cùng quy tắc với xuatChay (trinhDung.ts).
      const amPhu: AmPhuXuat[] = [];
      for (const m of ds.amPhu) {
        const dai = Math.min(m.ketThuc, tong) - m.batDau;
        if (dai < 0.05 || m.amLuong <= 0) continue;
        const tep = await tepTrongKho(m.tep);
        if (!tep) return { ok: false, loi: `Không tìm thấy "${m.ten || m.tep}" trong kho CT Studio.` };
        amPhu.push({ tep, a: m.a, batDau: m.batDau, dai, lapLai: m.lapLai, heSo: heSoChuanHoa(m.lufs) * m.amLuong, moVao: m.moVao, moRa: m.moRa, kieu: m.kieu, ...(kfHieuLuc(m) ? { kfAm: kfHieuLuc(m) } : {}) });
      }
      for (const x of ds.videoPhu) {
        if (x.an || x.amLuong <= 0 || x.batDau >= tong - 0.05) continue;
        const muc = x.nguon || mucId;
        const tep = await tepVideoCua(goc, muc, 'vi') ?? await tepVideoCua(goc, muc, 'viGoc');
        if (!tep) return { ok: false, loi: `Không tìm thấy video của video phủ "${x.ten || x.nguon || 'video chính'}".` };
        const dt = await doTep(tep);
        const b = Math.min(x.b, dt.thoiLuong ?? x.b, x.a + (tong - x.batDau));
        if (b - x.a < 0.05 || dt.coAm === false) continue;
        amPhu.push({ tep, a: x.a, batDau: x.batDau, dai: b - x.a, lapLai: false, heSo: x.amLuong, moVao: 0, moRa: 0, kieu: 'sfx' });
      }
      const coGiong = ds.amThanh.ranh !== 'tat' && clipXuat.some((c) => c.amLuong > 0 && c.coAm);
      if (!coGiong && !amPhu.length) { boQua.push(v); continue; }
      const tep = path.join(thuMuc, `${tenTepVai(ten(v))}.wav`);
      const args = lenhChiTiengWav(dungLenhXuat({
        clip: clipXuat, amPhu, rong: 160, cao: 90, fps: 30, coTieng: coGiong, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra: `${tep}.part`,
        xuLyAm: { khuNhieu: ds.amThanh.khuNhieu, giamNhacKhiNoi: false, lufs: null, lamRoGiong: !!ds.amThanh.lamRoGiong, ...(ds.amThanh.lamSach ? { lamSach: ds.amThanh.lamSach } : {}), ...(ds.amThanh.mixer ? { mixer: ds.amThanh.mixer } : {}) }, // J5: stem đi qua dải kênh của mixer
      }), `${tep}.part`);
      const r = await chayFfmpeg(args, Math.max(120_000, tong * 20_000));
      if (r.ma !== 0) {
        await fsp.rm(`${tep}.part`, { force: true });
        return { ok: false, loi: `ffmpeg lỗi khi xuất stem "${ten(v)}": ${r.loi.trim().split('\n').slice(-2).join(' | ')}`, thuMuc, tep: ra };
      }
      await fsp.rename(`${tep}.part`, tep);
      ra.push({ vai: v, ten: ten(v), tep });
    }
    if (!ra.length) {
      if (thuMuc) await fsp.rm(thuMuc, { recursive: true, force: true });
      return { ok: false, loi: 'Không vai nào thật sự có tiếng trong bản dựng.', boQua };
    }
    return { ok: true, thuMuc, tep: ra, ...(boQua.length ? { boQua } : {}) };
  } finally {
    dangChay = false;
  }
}
