/**
 * XÁC NHẬN DUYỆT bằng hộp thoại NATIVE của hệ điều hành (đợt N, vá lỗ 15/12/2026).
 *
 * Lỗ: cú bấm "Duyệt" trong trang web của app giả lập được qua cổng gỡ lỗi (CDP `Input.dispatchMouseEvent` sinh đúng
 * `input-event` thật) ⇒ agent nào có CDP tự duyệt được. Hộp thoại native (`dialog.showMessageBox` gắn cửa sổ) nằm NGOÀI
 * trang ⇒ CDP không bấm được. Mặc định chọn "Huỷ" (Enter / Esc đều là huỷ).
 *
 * Giấy phép duyệt (`XacNhan`) CHỈ được cấp ở đây, sau khi người bấm nút duyệt trong hộp thoại (+ Touch ID nếu bật), dùng
 * MỘT lần; `HangDang.duyet / dangNgay` đòi giấy này. Chế độ thử (`--mock`) có biến `CTLT_DANG_BAI_TU_DUYET=1` tự trả lời
 * hộp thoại cho test tự động — KHÔNG có `--mock` thì biến bị bỏ qua và hộp thoại vẫn hiện.
 */

export interface HopThoai {
  tieuDe: string;
  message: string;
  detail: string;
  buttons: [string, string];
  defaultId: 0;
  cancelId: 0;
}

export interface PhuThuocXacNhan {
  /** Mở hộp thoại native, trả chỉ số nút được bấm (0 = Huỷ). */
  hoi: (h: HopThoai) => Promise<number>;
  mock: boolean;
  env: NodeJS.ProcessEnv;
  /** Touch ID (tuỳ chọn trong app, mặc định TẮT). Máy không có Touch ID ⇒ bỏ qua. */
  touchId?: { bat: boolean; coDuoc: () => boolean; hoi: (lyDo: string) => Promise<void> };
  ghiLog?: (s: string) => void;
}

export interface MucXacNhan { ten: string; gio: string; nenTang: string[] }

/** Giấy phép một lần — chỉ `hoiXacNhan` tạo được (WeakSet giữ những giấy đã cấp, chưa dùng). */
export interface XacNhan { readonly loai: 'hop-thoai-native'; readonly luc: number }
const conHieuLuc = new WeakSet<object>();

/** Dùng giấy (một lần). Trả false nếu không phải giấy do hộp thoại cấp hoặc đã dùng. */
export function dungXacNhan(x: unknown): boolean {
  if (!x || typeof x !== 'object' || !conHieuLuc.has(x)) return false;
  conHieuLuc.delete(x);
  return true;
}

export const BIEN_TU_DUYET_THU = 'CTLT_DANG_BAI_TU_DUYET';

export function dungHopThoai(loai: 'duyet' | 'dang-ngay', ds: MucXacNhan[]): HopThoai {
  const n = ds.length;
  const nut = loai === 'duyet' ? `Duyệt ${n} bài` : 'Đăng ngay';
  return {
    tieuDe: loai === 'duyet' ? 'Duyệt bài đăng' : 'Tự đăng ngay',
    message: loai === 'duyet' ? `Duyệt ${n} bài để app đăng theo lịch?` : `Đăng NGAY bài "${ds[0]?.ten ?? ''}"?`,
    detail: [
      ...ds.slice(0, 12).map((m) => `• ${m.ten} — ${m.gio} — ${m.nenTang.join(', ')}`),
      ...(n > 12 ? [`… và ${n - 12} bài nữa`] : []),
      '',
      loai === 'duyet'
        ? 'Sau khi duyệt, YouTube / Facebook được tải lên ngay để nền tảng tự đăng đúng giờ; nền tảng khác đăng lúc tới giờ. Sửa bài sau đó ⇒ phải duyệt lại.'
        : 'App đăng luôn lên mọi nền tảng đang bật của bài.',
    ].join('\n'),
    buttons: ['Huỷ', nut],
    defaultId: 0,
    cancelId: 0,
  };
}

export async function hoiXacNhan(loai: 'duyet' | 'dang-ngay', ds: MucXacNhan[], pt: PhuThuocXacNhan): Promise<XacNhan | null> {
  if (!ds.length) return null;
  const h = dungHopThoai(loai, ds);
  const bien = pt.env[BIEN_TU_DUYET_THU];
  let chon: number;
  if (pt.mock && bien === '1') {
    chon = 1;
    pt.ghiLog?.(`[thử] ${BIEN_TU_DUYET_THU}=1 tự trả lời hộp thoại "${h.message}".`);
  } else {
    if (bien !== undefined && !pt.mock) pt.ghiLog?.(`Bỏ qua ${BIEN_TU_DUYET_THU} (chỉ có tác dụng ở --mock) — vẫn hỏi người dùng.`);
    chon = await pt.hoi(h);
  }
  if (chon !== 1) return null;
  if (pt.touchId?.bat && pt.touchId.coDuoc()) {
    try { await pt.touchId.hoi(loai === 'duyet' ? `duyệt ${ds.length} bài đăng` : 'đăng ngay bài này'); } catch { return null; }
  }
  const giay: XacNhan = Object.freeze({ loai: 'hop-thoai-native' as const, luc: Date.now() });
  conHieuLuc.add(giay);
  return giay;
}
