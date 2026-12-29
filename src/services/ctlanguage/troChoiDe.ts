/**
 * CT Language — ĐỀ của TRÒ CHƠI (29/11/2026): nội dung TĨNH trong repo, công khai (khách chơi được), không ghi gì.
 *   loaiAnh()      — danh sách loại ảnh `content/ctlanguage/tro-choi/loai-anh.json` (web áp cho Dekiru, iOS áp cho mọi nguồn)
 *   boAnh(nn)      — mọi từ CÓ ẢNH hiện được của kho chủ đề + bộ bổ sung (`hocTuVung.ts › nguonCua`), gom theo bộ, đã lọc
 *   doiDap(nn,cap) — câu trắc nghiệm ngữ pháp ĐÃ SOẠN của thư viện ngữ pháp (`nguPhap.ts`) cho trò Gấu Đối Đáp
 * Luật thuần: `troChoiDeThuan.ts`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { BadRequestError } from '../../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';
import { nguonCua } from './hocTuVung.js';
import { chiTiet, danhMuc } from './nguPhap.js';
import {
  cauDoiDapTuDiem, dungBoLoc, gomBoAnh, kiemLoaiAnh, type BoLocAnh, type CauDoiDap, type DanhSachLoaiAnh,
} from './troChoiDeThuan.js';
import { kiemNnGame, LoiTroChoi, type NnGame } from './troChoiThuan.js';

export const TEP_LOAI_ANH = path.join(process.cwd(), 'content', 'ctlanguage', 'tro-choi', 'loai-anh.json');
const RONG: DanhSachLoaiAnh = { phienBan: '0', anh: [], tu: {}, loaiTu: {} };

let dsLoai: { d: DanhSachLoaiAnh; b: BoLocAnh } | null = null;
function nap(): { d: DanhSachLoaiAnh; b: BoLocAnh } {
  if (dsLoai) return dsLoai;
  let d = RONG;
  try {
    const v = JSON.parse(fs.readFileSync(TEP_LOAI_ANH, 'utf8')) as DanhSachLoaiAnh;
    const loi = kiemLoaiAnh(v);
    if (loi.length) logger.error('[ctl-tro-choi] loai-anh.json sai khuôn — không lọc ảnh', { loi: loi.slice(0, 5) });
    else d = v;
  } catch (e) {
    logger.error('[ctl-tro-choi] không đọc được loai-anh.json', { error: e instanceof Error ? e.message : String(e) });
  }
  dsLoai = { d, b: dungBoLoc(d) };
  return dsLoai;
}
/** Test: nạp lại từ đĩa ở lần gọi tới. */
export function _datLaiTroChoiDe() { dsLoai = null; DEM.clear(); }

export function loaiAnh(): DanhSachLoaiAnh { return nap().d; }

function docNn(v: unknown): NnGame {
  try { return kiemNnGame(v); } catch (e) { if (e instanceof LoiTroChoi) throw new BadRequestError(e.message, e.ma); throw e; }
}

const DEM = new Map<string, unknown>();

export function boAnh(nnV: unknown, khongAnh = false) {
  const nn = docNn(nnV);
  const k = `bo-anh:${nn}:${khongAnh ? 'them' : ''}`;
  const co = DEM.get(k);
  if (co) return co as ReturnType<typeof gomBoAnh> & { phienBan: string };
  const { d, b } = nap();
  const nguon = nguonCua(nn).map((g) => ({ ma: g.ma, ten: g.ten, moTa: g.moTa, anh: g.anh, tu: g.tu }));
  const kq = { ...gomBoAnh(nn, nguon, b, khongAnh), phienBan: d.phienBan };
  DEM.set(k, kq);
  return kq;
}

/**
 * Ảnh của từ theo CHỮ (en chữ thường · ja/zh nguyên chữ) — chỉ từ hợp trò chọn ảnh, ảnh hiện được (đã lọc `loai-anh.json`, có trên R2 vì kho
 * chủ đề/bổ sung trỏ tên ảnh đã tải). Dùng cho bộ "Từ thông dụng" (`GET /tu-dien/:nn/tro-choi`) của app.
 */
export function anhTheoChu(nnV: unknown): Map<string, string> {
  const nn = docNn(nnV);
  const k = `anh-chu:${nn}`;
  const co = DEM.get(k) as Map<string, string> | undefined;
  if (co) return co;
  const m = new Map<string, string>();
  for (const t of boAnh(nn).tu) { const c = nn === 'en' ? t.chu.toLowerCase() : t.chu; if (t.chonAnh && !m.has(c)) m.set(c, t.anh); }
  DEM.set(k, m);
  return m;
}

/** Câu Đối Đáp theo cấp. `cap` bỏ trống ⇒ cấp đầu tiên. Trả kèm danh sách cấp có câu (để sảnh vẽ chip). */
export function doiDap(nnV: unknown, capV: unknown) {
  const nn = docNn(nnV);
  const k = `doi-dap:${nn}`;
  let tatCa = DEM.get(k) as { cap: string; ten: string; cau: CauDoiDap[] }[] | undefined;
  if (!tatCa) {
    tatCa = danhMuc(nn).cap.map((c) => ({
      cap: c.cap, ten: c.ten,
      cau: c.nhom.flatMap((n) => n.diem.flatMap((dm) => {
        const ct = chiTiet(dm.id);
        return cauDoiDapTuDiem({ id: ct.id, cap: ct.cap, tieuDe: ct.tieuDe, quiz: ct.quiz });
      })),
    })).filter((c) => c.cau.length);
    DEM.set(k, tatCa);
  }
  const muon = String(capV ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const chon = muon.length ? tatCa.filter((c) => muon.includes(c.cap)) : tatCa.slice(0, 1);
  if (muon.length && !chon.length) throw new BadRequestError('Cấp không có trong thư viện ngữ pháp.', 'CTL_TC_CAP');
  return {
    nn,
    capCo: tatCa.map((c) => ({ cap: c.cap, ten: c.ten, soCau: c.cau.length })),
    cap: chon.map((c) => c.cap),
    cau: chon.flatMap((c) => c.cau),
  };
}
