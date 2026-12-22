import { api } from '@/lib/api';
import type { NN, ToDu } from './chu';

export interface DangIn { courseId: number; slug: string; title: string; maMon: string | null; theoMonFptu: boolean; tongBai: number; xongBai: number; phanTram: number; hocTiep: string; quiz?: { tong: number; dat: number; conThieu: { ten: string; phanTram: number }[] } }
export interface ChungChiNgoai { id: number; ten: string; noiCap: string | null; ngayCap: string | null; ngayHetHan: string | null; conNgay: number | null; duongDan: string | null; tep: { ten: string | null; loai: string | null; co: number | null } | null; trongCv: boolean }
export interface TongQuan {
  ten: string; nguongQuiz: number; soKhoaDangHoc: number; daCo: (ToDu & { id: number })[]; dangIn: DangIn[];
  ngoai: ChungChiNgoai[]; batDau: { slug: string; title: string; soBai: number }[]; onThi: { slug: string; title: string; soBai: number }[];
}
const goc = '/certificates'; const TEP = { timeout: 120_000 }; const m = encodeURIComponent;
export const cnApi = {
  tongQuan: async (): Promise<TongQuan> => (await api.get(`${goc}/tong-quan`)).data.data,
  cuaToi: async (ma: string): Promise<ToDu> => (await api.get(`${goc}/cua-toi/${m(ma)}`)).data.data,
  sua: async (ma: string, d: { hienThi?: 'CONG_KHAI' | 'RIENG_TU'; choTimKiem?: boolean; daXem?: true }): Promise<ToDu> => (await api.patch(`${goc}/cua-toi/${m(ma)}`, d)).data.data,
  cv: async (ma: string, co: boolean, nn: NN): Promise<{ trongCv: boolean }> => (await api.put(`${goc}/cua-toi/${m(ma)}/cv`, { co, nn })).data.data,
  ngoai: async (): Promise<ChungChiNgoai[]> => (await api.get(`${goc}/ngoai`)).data.data,
  luuNgoai: async (id: number | null, f: FormData): Promise<ChungChiNgoai> => (await (id == null ? api.post(`${goc}/ngoai`, f, TEP) : api.patch(`${goc}/ngoai/${id}`, f, TEP))).data.data,
  xoaNgoai: async (id: number): Promise<void> => { await api.delete(`${goc}/ngoai/${id}`); },
  cvNgoai: async (id: number, co: boolean): Promise<{ trongCv: boolean }> => (await api.put(`${goc}/ngoai/${id}/cv`, { co })).data.data,
  xinCap: async (courseId: number, nn: NN): Promise<{ certificateNumber: string }> => (await api.post(`${goc}/xin-cap/${courseId}`, { nn })).data.data,
};
export const tepNgoai = (id: number) => `/api/v1/certificates/ngoai/${id}/tep`;
/** Câu lỗi của máy chủ viết dạng "tiếng Việt / tiếng Anh" ⇒ lấy đúng nửa. */
export function cauLoi(e: unknown, nn: NN, khac: string): string {
  const m = (e as { response?: { data?: { message?: unknown } } })?.response?.data?.message; if (typeof m !== 'string') return khac;
  const i = m.lastIndexOf(' / '); return i < 0 ? khac : nn === 'vi' ? m.slice(0, i) : m.slice(i + 3);
}
