import { api } from '@/lib/api';
import type { NN, ToDu } from './chu';

export interface DangIn { courseId: number; slug: string; title: string; maMon: string | null; theoMonFptu: boolean; tongBai: number; xongBai: number; phanTram: number; hocTiep: string; quiz?: { tong: number; dat: number; conThieu: { ten: string; phanTram: number }[] } }
export interface TongQuan {
  ten: string; nguongQuiz: number; soKhoaDangHoc: number; daCo: (ToDu & { id: number })[]; dangIn: DangIn[];
  batDau: { slug: string; title: string; soBai: number }[]; onThi: { slug: string; title: string; soBai: number }[];
}
const goc = '/certificates'; const m = encodeURIComponent;
export const cnApi = {
  tongQuan: async (): Promise<TongQuan> => (await api.get(`${goc}/tong-quan`)).data.data,
  cuaToi: async (ma: string): Promise<ToDu> => (await api.get(`${goc}/cua-toi/${m(ma)}`)).data.data,
  sua: async (ma: string, d: { hienThi?: 'CONG_KHAI' | 'RIENG_TU'; choTimKiem?: boolean; daXem?: true }): Promise<ToDu> => (await api.patch(`${goc}/cua-toi/${m(ma)}`, d)).data.data,
  cv: async (ma: string, co: boolean, nn: NN): Promise<{ trongCv: boolean }> => (await api.put(`${goc}/cua-toi/${m(ma)}/cv`, { co, nn })).data.data,
  xinCap: async (courseId: number, nn: NN): Promise<{ certificateNumber: string }> => (await api.post(`${goc}/xin-cap/${courseId}`, { nn })).data.data,
};
