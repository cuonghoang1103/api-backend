import api from '@/lib/api';

export interface TapPodcast { id: number; ten: string; loi: string; kieu: 'CHU' | 'THU' | 'CT'; giay: number | null; moc: number[] | null; tieng: string | null; createdAt: string; updatedAt: string }
/** Dòng trong danh sách: chưa có lời và mốc câu, mở tập mới lấy (`docTap`). */
export type TapGon = Omit<TapPodcast, 'loi' | 'moc'>;
export interface KenhPodcast { id: number; ten: string; url: string }
export interface TapRss { id: string; ten: string; url: string; ngay: string | null; giay: number | null; moTa: string }
export interface HomNay { phien: number; phut: number }
type Kq<T> = { data: { data: T } };
const lay = async <T,>(p: Promise<Kq<T>>) => (await p).data.data;
const G = '/khong-gian';

export const khongGianApi = {
  doc: (tu: Date) => lay(api.get(`${G}/`, { params: { tu: tu.toISOString() } }) as Promise<Kq<{ duLieu: unknown; homNay: HomNay }>>),
  luu: (duLieu: unknown) => lay(api.put(`${G}/`, { duLieu }) as Promise<Kq<null>>),
  phien: (p: { batDau: string; phut: number; viec?: string }) => lay(api.post(`${G}/phien`, p) as Promise<Kq<null>>),
  podcast: () => lay(api.get(`${G}/podcast`) as Promise<Kq<{ tap: TapGon[]; kenh: KenhPodcast[] }>>),
  docTap: (id: number) => lay(api.get(`${G}/podcast/tap/${id}`) as Promise<Kq<TapPodcast>>),
  taoTap: (t: { ten: string; loi: string; kieu: TapPodcast['kieu'] }) => lay(api.post(`${G}/podcast/tap`, t) as Promise<Kq<TapPodcast>>),
  suaTap: (id: number, t: { ten: string; loi: string; kieu: TapPodcast['kieu'] }) => lay(api.put(`${G}/podcast/tap/${id}`, t) as Promise<Kq<TapPodcast>>),
  xoaTap: (id: number) => lay(api.delete(`${G}/podcast/tap/${id}`) as Promise<Kq<null>>),
  ganTieng: (id: number, tep: Blob, o: { giay?: number; moc?: number[] }) => {
    const f = new FormData();
    f.set('tieng', tep, 'tieng');
    if (o.giay) f.set('giay', String(o.giay));
    if (o.moc) f.set('moc', JSON.stringify(o.moc));
    return lay(api.post(`${G}/podcast/tap/${id}/tieng`, f, { timeout: 180_000, headers: { 'Content-Type': 'multipart/form-data' } }) as Promise<Kq<TapPodcast>>);
  },
  themKenh: (url: string) => lay(api.post(`${G}/podcast/kenh`, { url }) as Promise<Kq<{ kenh: KenhPodcast; tap: TapRss[] }>>),
  tapKenh: (id: number) => lay(api.get(`${G}/podcast/kenh/${id}`) as Promise<Kq<TapRss[]>>),
  xoaKenh: (id: number) => lay(api.delete(`${G}/podcast/kenh/${id}`) as Promise<Kq<null>>),
};
/** Câu máy chủ nói cho người dùng (tiếng Việt), không có thì null. */
export const cauLoi = (e: unknown): string | null => (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? null;
