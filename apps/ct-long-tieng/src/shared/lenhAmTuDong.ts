/**
 * K5 — ba lệnh "âm thanh tự động" (cắm vào `lenh.ts`): mỗi lệnh = MỘT bước ⌘Z dù đổi nhiều mục.
 *   sfxTuDong    — đặt danh sách SFX (thường là kết quả `deXuatSfx`) vào kênh sfx; mặc định THAY các SFX tự động cũ (id `tdsfx…`),
 *                  không đụng SFX người dùng tự đặt.
 *   duckingNhac  — keyframe âm lượng ducking cho MỌI nhạc nền từ các đoạn có lời (+ SFX lớn của dự án); tắt bộ ducking sidechain cũ
 *                  (`giamNhacKhiNoi`) để khỏi hạ hai lần. `tat: true` ⇒ bỏ đường ducking, bật lại sidechain. Đường ducking nằm ở
 *                  `kfTuDong` (riêng), CỘNG dB với keyframe tay `kfAm` khi dựng tiếng ⇒ chạy lại / tắt không bao giờ đụng keyframe tay.
 *                  Cấu hình ghi vào `amThanh.ducking` (tat xoá) ⇒ trình dựng TỰ chạy lại khi sửa clip / nhạc / SFX (`duckingTuDong.ts`).
 *   datNhacNen   — đặt MỘT bài nền với điểm vào / mờ cuối (kết quả `diemVaoRa`), mặc định thay nhạc nền cũ.
 */
import { chuanHoaAmPhu, chuanHoaDuAn, type AmPhu, type DuAn } from './duAn';
import { tongDaiChuoi } from './chuoi';
import { chuanHoaDucking, doanSfxLon, duongDucking, gopDoanAm, kfDucking, laSfxTuDong, TIEN_TO_SFX_TU_DONG, type Doan } from './amTuDong';
import type { DiemAm } from './mixer';

export interface SfxDat { khoId: string; tep: string; ten?: string; batDau: number; a?: number; ketThuc?: number; thoiLuongTep: number; lufs?: number | null; amLuong?: number; moVao?: number }

export type LenhAmTuDong =
  | { loai: 'sfxTuDong'; dat: SfxDat[]; thay?: boolean }
  | { loai: 'duckingNhac'; loi?: Array<[number, number]>; muc?: number; tanCong?: number; nha?: number; sfx?: number; tat?: boolean }
  | { loai: 'datNhacNen'; khoId: string; tep: string; ten?: string; thoiLuongTep: number; lufs?: number | null; a?: number; batDau?: number; ketThuc?: number; moVao?: number; moRa?: number; lapLai?: boolean; amLuong?: number; thay?: boolean };

export const MO_TA_LENH_AM_TU_DONG: Record<LenhAmTuDong['loai'], string> = {
  sfxTuDong: 'Đặt nhiều SFX một lần (một bước ⌘Z) vào kênh hiệu ứng: dat [{khoId, tep, batDau, a?, ketThuc?, thoiLuongTep, lufs?, amLuong?, moVao?}] — thường lấy từ công cụ sfx_tu_dong; thay (mặc định true) = bỏ các SFX tự động cũ (id tdsfx…) trước, SFX tự đặt giữ nguyên; dat rỗng + thay = xoá hết SFX tự động.',
  duckingNhac: 'Ducking nâng cao bằng keyframe trên MỌI nhạc nền: loi [[giây dựng đầu, cuối]…] = đoạn có lời (công cụ ducking tự đo); muc dB hạ khi có lời (mặc định −12), tanCong ms (hạ xong đúng lúc lời bắt đầu, mặc định 250), nha ms (trả lên, mặc định 600), sfx dB hạ thêm khi có SFX lớn (mặc định −4). Ghi vào đường ducking tự động riêng (kfTuDong, CỘNG dB với keyframe tay kfAm — keyframe tay giữ nguyên) + tắt "nhạc lùi khi nói" kiểu cũ. tat true = bỏ đường ducking tự động, bật lại kiểu cũ.',
  datNhacNen: 'Đặt một bài nhạc nền từ kho: khoId, tep, thoiLuongTep, lufs?, a = giây trong bài bắt đầu phát (nên là phách mạnh), batDau/ketThuc giây dựng (mặc định cả video), moVao/moRa giây, lapLai, amLuong (mặc định 0,3); thay (mặc định true) = bỏ nhạc nền cũ. Thường lấy từ công cụ chon_nhac.',
};

const so = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
type KQ = { duAn: DuAn; loi?: string; idMoi?: string };

/** Dạng mức của đường ducking 0.3.0: mọi mức ≤ 0, có mức âm, các mức âm ⊆ {m, s, m+s} (lời / SFX lớn / cả hai) — bỏ hai đầu
 *  (kfDucking lấy giá trị đường TẠI đầu / cuối khối, có thể rơi giữa dốc). */
function dangDucking(kf: DiemAm[]): boolean {
  const giua = kf.length > 2 ? kf.slice(1, -1) : kf;
  if (kf.some((p) => p[1] > 0.05)) return false;
  const am = [...new Set(giua.map((p) => Math.round(p[1] * 10) / 10).filter((v) => v < -0.05))].sort((x, y) => y - x);
  if (!am.length || am.length > 3) return false;
  return am.length < 3 || Math.abs(am[0] + am[1] - am[2]) < 0.15;
}

/**
 * CHUYEN — dự án tạo bằng 0.3.0: `duckingNhac` khi đó ghi đường ducking THẲNG vào `kfAm` của nhạc (+ tắt giamNhacKhiNoi),
 * chưa có `amThanh.ducking` / `kfTuDong`. Ở 0.3.1 chạy lại hay `tat` mà coi đường đó là keyframe tay thì nhạc bị hạ HAI lần
 * (−20 dB thay vì −10; tắt thì còn −10 + sidechain bật lại). Nhận đúng dấu vết đó ⇒ lần chạy lại / tắt THAY đường cũ, như
 * chính 0.3.0 vẫn làm. Dự án 0.3.1 luôn có `ducking` khi đang ducking, và tắt ducking thì bật lại giamNhacKhiNoi ⇒ không lọt.
 */
export function laDuckingCu030(d: DuAn): boolean {
  if (d.amThanh.ducking || d.amThanh.giamNhacKhiNoi !== false) return false;
  const nhac = d.amPhu.filter((a) => a.kieu !== 'sfx');
  if (nhac.some((a) => a.kfTuDong?.length)) return false;
  const co = nhac.filter((a) => a.kfAm?.length);
  return co.length > 0 && co.every((a) => dangDucking(a.kfAm!));
}

function idMoi(co: Set<string>, tienTo: string): string {
  let n = 1;
  while (co.has(`${tienTo}${n}`)) n += 1;
  co.add(`${tienTo}${n}`);
  return `${tienTo}${n}`;
}

export function apLenhAmTuDong(d: DuAn, lenh: LenhAmTuDong): KQ {
  switch (lenh.loai) {
    case 'sfxTuDong': {
      if (!Array.isArray(lenh.dat)) return { duAn: d, loi: 'dat phải là mảng SFX.' };
      const giu = lenh.thay === false ? d.amPhu : d.amPhu.filter((a) => !laSfxTuDong(a));
      if (giu.length + lenh.dat.length > 200) return { duAn: d, loi: `Tối đa 200 âm thanh phụ (đang có ${giu.length}, thêm ${lenh.dat.length}).` };
      const co = new Set(giu.map((a) => a.id));
      const moi: AmPhu[] = [];
      for (const [i, s] of lenh.dat.entries()) {
        if (!s || typeof s !== 'object' || !so(s.batDau) || !so(s.thoiLuongTep)) return { duAn: d, loi: `SFX thứ ${i + 1} thiếu batDau / thoiLuongTep.` };
        const a = so(s.a) ? Math.max(0, s.a) : 0;
        const x = chuanHoaAmPhu({
          id: idMoi(co, TIEN_TO_SFX_TU_DONG), khoId: s.khoId, tep: s.tep, ten: s.ten ?? '', kieu: 'sfx', batDau: Math.max(0, s.batDau), a,
          ketThuc: so(s.ketThuc) && s.ketThuc > s.batDau ? s.ketThuc : s.batDau + Math.max(0.1, s.thoiLuongTep - a), thoiLuongTep: s.thoiLuongTep,
          lapLai: false, amLuong: so(s.amLuong) ? s.amLuong : 0.6, lufs: s.lufs ?? null, moVao: so(s.moVao) ? s.moVao : 0, moRa: 0,
        }, giu.length + i);
        if (!x) return { duAn: d, loi: `SFX thứ ${i + 1} không hợp lệ (cần khoId + tep là đường dẫn trong kho).` };
        moi.push(x);
      }
      if (!moi.length && giu.length === d.amPhu.length) return { duAn: d, loi: 'Không có SFX nào để đặt hay xoá.' };
      return { duAn: { ...d, amPhu: [...giu, ...moi] }, ...(moi[0] ? { idMoi: moi[0].id } : {}) };
    }
    case 'duckingNhac': {
      const nhac = d.amPhu.filter((a) => a.kieu !== 'sfx');
      if (!nhac.length) return { duAn: d, loi: 'Dự án chưa có nhạc nền để ducking.' };
      // Đường ducking 0.3.0 nằm trong kfAm ⇒ bỏ cùng lúc với đường tự động (laDuckingCu030).
      const cu030 = laDuckingCu030(d);
      const boKfCu = (a: AmPhu): AmPhu => { if (!cu030 || !a.kfAm) return a; const { kfAm: _cu, ...con } = a; return con; };
      if (lenh.tat) {
        const amPhu = d.amPhu.map((a) => { if (a.kieu === 'sfx') return a; const b = boKfCu(a); if (!b.kfTuDong) return b; const { kfTuDong: _bo, ...con } = b; return con; });
        const { ducking: _tat, ...am } = d.amThanh;
        return { duAn: chuanHoaDuAn({ ...d, amPhu, amThanh: { ...am, giamNhacKhiNoi: true } }) };
      }
      if (!Array.isArray(lenh.loi)) return { duAn: d, loi: 'Cần loi = [[đầu, cuối]…] (giây dựng) — dùng công cụ ducking để đo đoạn có lời.' };
      const loi: Doan[] = gopDoanAm(lenh.loi.filter((x): x is [number, number] => Array.isArray(x) && so(x[0]) && so(x[1])).map((x) => [Math.max(0, x[0]), x[1]] as Doan));
      const cfg = chuanHoaDucking(lenh);
      const duong = duongDucking(loi, doanSfxLon(d), cfg, tongDaiChuoi(d.chuoi));
      const amPhu = d.amPhu.map((a) => {
        if (a.kieu === 'sfx') return a;
        const { kfTuDong: _bo, ...con } = boKfCu(a);
        const kf = kfDucking(duong, a);
        return kf ? { ...con, kfTuDong: kf } : con;
      });
      return { duAn: chuanHoaDuAn({ ...d, amPhu, amThanh: { ...d.amThanh, giamNhacKhiNoi: false, ducking: cfg } }) };
    }
    case 'datNhacNen': {
      const tong = tongDaiChuoi(d.chuoi);
      const giu = lenh.thay === false ? d.amPhu : d.amPhu.filter((a) => a.kieu === 'sfx');
      if (giu.length >= 200) return { duAn: d, loi: 'Tối đa 200 âm thanh phụ.' };
      const co = new Set(giu.map((a) => a.id));
      const batDau = so(lenh.batDau) ? Math.max(0, lenh.batDau) : 0;
      const tl = so(lenh.thoiLuongTep) ? lenh.thoiLuongTep : 0;
      const a = so(lenh.a) ? Math.max(0, lenh.a) : 0;
      const ketThuc = so(lenh.ketThuc) && lenh.ketThuc > batDau ? lenh.ketThuc : Math.max(batDau + 1, tong);
      const x = chuanHoaAmPhu({
        id: idMoi(co, 'nhac'), khoId: lenh.khoId, tep: lenh.tep, ten: lenh.ten ?? '', kieu: 'nhac', batDau, ketThuc, a, thoiLuongTep: tl,
        lapLai: lenh.lapLai ?? (tl > 0 && tl - a < ketThuc - batDau), amLuong: so(lenh.amLuong) ? lenh.amLuong : 0.3, lufs: lenh.lufs ?? null,
        moVao: so(lenh.moVao) ? lenh.moVao : 0, moRa: so(lenh.moRa) ? lenh.moRa : Math.min(3, (ketThuc - batDau) / 4),
      }, giu.length);
      if (!x) return { duAn: d, loi: 'Bài nhạc không hợp lệ (cần khoId + tep là đường dẫn trong kho).' };
      return { duAn: { ...d, amPhu: [...giu, x] }, idMoi: x.id };
    }
    default:
      return { duAn: d, loi: 'Lệnh âm thanh tự động lạ.' };
  }
}
