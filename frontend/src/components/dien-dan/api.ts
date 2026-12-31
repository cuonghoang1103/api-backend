/** Diễn đàn tìm nhóm (31/12/2026): kiểu dữ liệu + lời gọi máy chủ. Hợp đồng: src/routes/forum.routes.ts */
import { api } from '@/lib/api';

export const VI_TRI = ['FE', 'BE', 'MOBILE', 'DESIGN', 'MARKETING', 'BA', 'TEST', 'AI', 'OTHER'] as const;
export type ViTri = (typeof VI_TRI)[number];
export const LY_DO = ['SPAM', 'SCAM', 'ABUSE', 'WRONG_PLACE', 'OTHER'] as const;
export type LyDo = (typeof LY_DO)[number];

export interface Nguoi { id: number; username: string; displayName: string | null; fullName: string | null; avatarUrl: string | null; createdAt?: string }
export interface VaiTro { id: number; code: ViTri; name: string | null; slots: number; filled: number; priority: boolean; needs?: string | null }
export interface BaiGon {
  id: number; title: string; subject: string; city: string | null; hours: string | null; status: 'OPEN' | 'CLOSED'; deadline: string | null; replyCount: number; createdAt: string; activeAt: string;
  author: Nguoi; roles: VaiTro[]; co: number; tong: number; con: number; open: boolean; hidden: boolean; have: number;
}
export interface TraLoi { id: number; body: string; createdAt: string; author: Nguoi; hidden: boolean; hiddenReason: string | null; thanks: number; thanked: boolean; canDelete: boolean; authorId: number }
export type TrangThaiDon = 'PENDING' | 'ACCEPTED' | 'DECLINED';
export interface Don { id: number; roleId: number; message: string; status: TrangThaiDon; createdAt: string; user: Nguoi }
export interface BaiDay extends BaiGon {
  authorId: number; meet: string | null; intro: string; teamInfo: string | null; workInfo: string | null; goal: string | null; applyInfo: string | null; hiddenReason: string | null; authorPosts: number;
  thanks: number; thanked: boolean; follow: boolean; saved: boolean; mine: boolean; canManage: boolean; replies: TraLoi[]; applications: Don[] | null; myApplication: Omit<Don, 'user'> | null;
  course: { href: string; title: string; total: number; lessons: { slug: string; title: string }[] } | null; others: BaiGon[];
}
export interface TrangBai { items: BaiGon[]; total: number; page: number; pages: number }
export interface ViTriSoan { id?: number; code: ViTri; name: string; slots: number; priority: boolean; needs: string }
export interface BaiSoan { title: string; subject: string; city: string; hours: string; meet: string; deadline: string; have: number; intro: string; teamInfo: string; workInfo: string; goal: string; applyInfo: string; roles: ViTriSoan[] }
type NguoiGon = Pick<Nguoi, 'id' | 'username' | 'displayName'>;
export interface BaoXau { id: number; topicId: number; reason: LyDo; note: string | null; createdAt: string; user: NguoiGon; topic: { id: number; title: string; intro: string; hiddenAt: string | null; author: NguoiGon }; reply: { id: number; body: string; hiddenAt: string | null; author: NguoiGon } | null }

const G = '/forum';
const lay = async <T,>(p: Promise<{ data: { data: T } }>): Promise<T> => (await p).data.data;
export const dienDan = {
  ds: (q: { can?: string; tim?: string; cua?: string; trang?: number }) => lay<TrangBai>(api.get(`${G}/topics`, { params: Object.fromEntries(Object.entries(q).filter(([, v]) => v)) })),
  bai: (id: number) => lay<BaiDay>(api.get(`${G}/topics/${id}`)),
  dang: (b: BaiSoan) => lay<{ id: number }>(api.post(`${G}/topics`, b)),
  sua: (id: number, b: BaiSoan) => lay<{ id: number }>(api.put(`${G}/topics/${id}`, b)),
  dongMo: (id: number, open: boolean) => lay(api.post(`${G}/topics/${id}/status`, { open })),
  xoa: (id: number) => lay(api.delete(`${G}/topics/${id}`)),
  traLoi: (id: number, body: string) => lay<{ id: number }>(api.post(`${G}/topics/${id}/replies`, { body })),
  xoaTraLoi: (id: number) => lay(api.delete(`${G}/replies/${id}`)),
  camOn: (id: number, replyId?: number) => lay<{ thanked: boolean; thanks: number }>(api.post(`${G}/topics/${id}/thank`, { replyId })),
  danhDau: (id: number, d: { follow?: boolean; saved?: boolean }) => lay<{ follow: boolean; saved: boolean }>(api.post(`${G}/topics/${id}/mark`, d)),
  ungTuyen: (id: number, roleId: number, message: string) => lay(api.post(`${G}/topics/${id}/apply`, { roleId, message })),
  rutDon: (id: number) => lay(api.delete(`${G}/topics/${id}/apply`)),
  quyet: (donId: number, accept: boolean) => lay(api.post(`${G}/applications/${donId}/decide`, { accept })),
  bao: (id: number, d: { replyId?: number; reason: LyDo; note?: string }) => lay(api.post(`${G}/topics/${id}/report`, d)),
  dsBao: () => lay<BaoXau[]>(api.get(`${G}/admin/reports`)),
  xongBao: (id: number) => lay(api.post(`${G}/admin/reports/${id}/resolve`)),
  an: (loai: 'topic' | 'reply', id: number, hide: boolean, reason?: string) => lay(api.post(`${G}/admin/${loai}/${id}/hide`, { hide, reason })),
};
