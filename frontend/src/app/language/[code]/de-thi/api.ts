/** Gọi `/ctlanguage/thi/*`. Lỗi giữ nguyên dáng axios để trang phân biệt mất mạng với hết lượt. */
import api from '@/lib/api';
import type { CauNoi } from './phien';
import type { ChamCau, DanhMuc, DeNoi, DeThi, KetQuaNoi, LuotCu, NnThi, PhieuMayChu, TomTatNoi, TraLoi } from './kieu';

const G = '/ctlanguage/thi';
const lay = async <T>(p: Promise<{ data: { data: T } }>): Promise<T> => (await p).data.data;

export const apiThi = {
  danhMuc: (nn: NnThi) => lay<DanhMuc>(api.get(`${G}/danh-muc`, { params: { nn } })),
  de: (id: string) => lay<DeThi>(api.get(`${G}/de/${encodeURIComponent(id)}`)),
  batDau: (id: string) => lay<{ luotId: number }>(api.post(`${G}/de/${encodeURIComponent(id)}/bat-dau`)),
  nop: (luotId: number, traLoi: TraLoi) => lay<PhieuMayChu>(api.post(`${G}/luot/${luotId}/nop`, { traLoi })),
  lichSu: (nn: NnThi) => lay<{ items: LuotCu[] }>(api.get(`${G}/lich-su`, { params: { nn } })),
  danhMucNoi: (nn: NnThi) => lay<{ items: TomTatNoi[] }>(api.get(`${G}/noi/danh-muc`, { params: { nn } })),
  deNoi: (id: string) => lay<DeNoi>(api.get(`${G}/noi/de/${encodeURIComponent(id)}`)),
  batDauNoi: (id: string) => lay<{ luotId: number }>(api.post(`${G}/noi/de/${encodeURIComponent(id)}/bat-dau`)),
  chamNoi: (luotId: number, banGhi: CauNoi[]) => lay<{ ketQua: KetQuaNoi | null; lyDo?: string }>(api.post(`${G}/noi/luot/${luotId}/cham`, { banGhi }, { timeout: 150_000 })),
  chamCau: (b: { deId: string; buoc: number; traLoi: string; giay: number }) => lay<ChamCau>(api.post(`${G}/noi/cau/cham`, b, { timeout: 150_000 })),
  /** Chép lời đoạn ghi âm; máy nghe không ra tiếng người thì trả chuỗi rỗng. Bản ghi chỉ nằm trong bộ nhớ máy chủ đúng lần gọi này. */
  chepLoi: async (blob: Blob, nn: NnThi) => {
    const fd = new FormData();
    fd.append('audio', blob, `cau.${/mp4|aac/.test(blob.type) ? 'mp4' : /ogg/.test(blob.type) ? 'ogg' : 'webm'}`);
    fd.append('language', nn);
    return (await lay<{ text: string }>(api.post('/ai/stt', fd, { timeout: 90_000, headers: { 'Content-Type': 'multipart/form-data' } }))).text ?? '';
  },
};

type Loi = { response?: { status?: number; data?: { code?: string } } };
export const hetLuot = (e: unknown) => (e as Loi)?.response?.data?.code === 'CTL_THI_HET_LUOT';
export const maLoi = (e: unknown) => (e as Loi)?.response?.status;
