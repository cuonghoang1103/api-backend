/**
 * Lượt hỏi theo model của CuongMini: đọc `GET /ai/luot-model`, giữ một bản dùng chung cho mọi khung (khung nổi, gia sư bài, trang chat).
 * Hợp đồng: docs/cuongmini-luot-model.md. Số lượt luôn lấy từ máy chủ, không ghi cứng ở đây.
 *
 * Máy chủ chưa có tuyến này (404) thì `co === false`: giao diện giữ cách cũ (Pro, Pro 2, Max chỉ cho tài khoản Pro), nên web và máy chủ
 * lên trước hay sau nhau đều không hỏng.
 */
import { create } from 'zustand';
import { api } from '@/lib/api';
import { DEFAULT_CHAT_MODEL_ID, SELECTABLE_CHAT_MODELS, getChatModel } from '@/lib/aiChatModels';
import type { LoiModel } from './loiModel';

export { docLoiModel, type LoiModel, type MaLoiModel } from './loiModel';

export interface MotModel { id: string; gioiHan: number | null; con: number | null; canDangNhap: boolean }
export interface LuotModel { khach: boolean; voHan: boolean; canXacThucEmail: boolean; tinhLaiLuc: string; model: MotModel[]; duLieu: { tienDo: boolean; lichSuThi: boolean } }

/** Bấm vào model này thì sao: hỏi được luôn, phải đăng nhập, phải xác thực email, hay đã hết lượt. */
export type TinhTrang = 'duoc' | 'dangNhap' | 'xacThuc' | 'het';
export function tinhTrang(l: LuotModel | null, id: string): TinhTrang {
  const m = l?.model.find((x) => x.id === id); if (!l || !m) return 'duoc';
  if (m.canDangNhap) return 'dangNhap'; if (l.canXacThucEmail && m.gioiHan !== null) return 'xacThuc'; return m.con !== null && m.con <= 0 ? 'het' : 'duoc';
}
/** Model sẽ thật sự gửi đi. Khách và tài khoản chưa xác thực luôn về mặc định; hết lượt thì VẪN giữ lựa chọn để màn "hết lượt" hỏi người dùng. */
export function modelGui(l: LuotModel | null, co: boolean, chon: string, isPro: boolean): string {
  if (getChatModel(chon).tier === 'default') return DEFAULT_CHAT_MODEL_ID; if (!co) return isPro ? chon : DEFAULT_CHAT_MODEL_ID;
  const t = tinhTrang(l, chon); return t === 'dangNhap' || t === 'xacThuc' ? DEFAULT_CHAT_MODEL_ID : chon;
}
/** Giờ có lại lượt, theo giờ Việt Nam: "0:00 đêm nay" / "midnight tonight". */
export function gioCoLai(iso: string | null, en: boolean, gio: Pick<Date, 'getTimezoneOffset'> = new Date()): string {
  const d = iso ? new Date(iso) : null; if (!d || Number.isNaN(d.getTime())) return en ? 'tomorrow' : 'ngày mai';
  const hm = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh', hourCycle: 'h23' }).format(d);
  const noi = -gio.getTimezoneOffset() === 420 ? '' : en ? ' (Vietnam time)' : ' (giờ Việt Nam)';
  return `${hm === '00:00' ? (en ? 'midnight tonight' : '0:00 đêm nay') : hm.replace(/^0/, '')}${noi}`;
}
/** Còn ít lượt thì mới nói con số ra ngoài nút chọn. */
export const CON_IT = 5;

interface Kho {
  luot: LuotModel | null;
  /** null = chưa biết; false = máy chủ chưa có tuyến này. */
  co: boolean | null;
  luc: number;
  nap: (epBuoc?: boolean) => Promise<void>;
  capNhat: (l: { model: string; con: number | null; gioiHan: number | null } | null | undefined) => void;
}
let dangNap: Promise<void> | null = null;
export const useKhoLuotModel = create<Kho>((set, get) => ({
  luot: null, co: null, luc: 0,
  nap: async (epBuoc) => {
    const { luc, luot } = get(); const qua = luot ? Date.now() >= new Date(luot.tinhLaiLuc).getTime() : false;
    if (!epBuoc && !qua && Date.now() - luc < 60_000) return; if (dangNap) { await dangNap; return; }
    dangNap = api.get('/ai/luot-model').then((r) => { const d = (r.data as { data?: LuotModel })?.data; set(d && Array.isArray(d.model) ? { luot: d, co: true, luc: Date.now() } : { co: false, luc: Date.now() }); })
      .catch((e: { response?: { status?: number } }) => { if (e?.response?.status === 404) set({ luot: null, co: false, luc: Date.now() }); }).finally(() => { dangNap = null; });
    await dangNap;
  },
  capNhat: (l) => { const { luot } = get(); if (!l || !luot) return; set({ luot: { ...luot, model: luot.model.map((m) => (m.id === l.model ? { ...m, con: l.con, gioiHan: l.gioiHan } : m)) } }); },
}));
/** Model còn hỏi được ngay để mời dùng tiếp; có tệp đính kèm thì phải là model đọc được tệp. */
export function modelTiep(l: LoiModel, coTep: boolean): string | null {
  const ds = SELECTABLE_CHAT_MODELS.filter((m) => m.id !== l.model && l.conDung.includes(m.id));
  return (coTep ? ds.find((m) => m.tier !== 'default') : ds.find((m) => m.tier === 'default') ?? ds[0])?.id ?? null;
}
