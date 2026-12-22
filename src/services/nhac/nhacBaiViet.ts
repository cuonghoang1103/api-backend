/**
 * Nhạc gắn BÀI VIẾT (bảng `songs`) — MUS-14, 22/12/2026.
 *
 * `songs` trộn hai nguồn: bài quản trị tải riêng cho bảng tin (ai cũng nghe được) và bài chép từ thư viện trang nhạc
 * (`from-music-track`, cùng link R2) — loại sau phải theo cổng nhạc, không thì chia sẻ một bài là mở luôn link mp3 cho cả
 * mạng. `serializePost` chạy đồng bộ nên mặc định KHOÁ (fail-closed); `moKhoaNhac` hỏi quyền theo lô rồi mở bài được nghe.
 */
import { prisma } from '../../config/database.js';
import { config } from '../../config/env.js';
import { getStorageProvider } from '../../storage/StorageProvider.js';
import { quyenNhac, type NguoiNghe } from '../musicAccess.service.js';
import { CHON_QUYEN, duocNgheTep, maCuaBai, type DongQuyen } from './cachNghe.js';
import { maYouTube } from './nguonPhat.js';
import { taoVe } from './veNghe.js';

export interface DongSong {
  id: number; title: string; artist: string; coverImage?: string | null; audioUrl?: string | null; durationSec?: number | null;
}
export interface NhacBaiViet {
  id: number; title: string; artist: string; coverImage: string | null; audioUrl: string | null;
  durationSeconds: number | null; /** true = người xem chưa được nghe — không có tên, bìa, link. */ khoa?: boolean;
}

const goc = new WeakMap<object, DongSong>();

const nhacKhoa = (id: number): NhacBaiViet => ({
  id, title: 'Bài nhạc của trang nhạc', artist: 'Chỉ người được mở trang nhạc mới nghe được', coverImage: null, audioUrl: null, durationSeconds: null, khoa: true,
});

/** Dùng trong serializePost: trả bản KHOÁ và nhớ dòng gốc để `moKhoaNhac` mở sau. */
export function nhacChoBaiViet(song: DongSong | null | undefined): NhacBaiViet | null {
  if (!song) return null;
  const ra = nhacKhoa(song.id);
  goc.set(ra, song);
  return ra;
}

export function linkSong(songId: number, userId: number | null): string {
  return `${config.publicBaseUrl.replace(/\/+$/, '')}/api/v1/songs/${songId}/phat?ve=${taoVe(userId, `s${songId}`)}`;
}

/** Song nào trong lô là bài CHÉP TỪ thư viện trang nhạc (so link/khoá R2) ⇒ id song → dòng quyền của bài gốc. */
export async function songThuocThuVien(ds: DongSong[]): Promise<Map<number, DongQuyen>> {
  const kho = getStorageProvider();
  const theoKhoa = new Map<string, number[]>();
  const them = (k: string, id: number) => { const m = theoKhoa.get(k); if (m) m.push(id); else theoKhoa.set(k, [id]); };
  for (const s of ds) {
    if (!s.audioUrl) continue;
    them(s.audioUrl, s.id);
    const k = kho.keyFromUrl(s.audioUrl);
    if (k) them(k, s.id);
  }
  if (!theoKhoa.size) return new Map();
  const khoa = [...theoKhoa.keys()];
  const bai = await prisma.musicTrack.findMany({
    where: { OR: [{ localPath: { in: khoa } }, { audioUrl: { in: khoa } }] },
    select: CHON_QUYEN,
  });
  const ra = new Map<number, DongQuyen>();
  for (const b of bai) for (const k of [b.localPath, b.audioUrl]) if (k) for (const id of theoKhoa.get(k) ?? []) ra.set(id, b);
  return ra;
}

const linkMo = (s: DongSong, goc: DongQuyen | undefined, nguoi: NguoiNghe | null, userId: number | null): string | null => {
  if (!s.audioUrl) return null;
  if (maYouTube(s.audioUrl)) return s.audioUrl;
  // Bài của người khác: chỉ quản trị nghe tệp; còn lại nhận link YouTube để mở (không phát nền trong bài viết được).
  if (goc && nguoi && !duocNgheTep(goc, nguoi)) { const ma = maCuaBai(goc); return ma ? `https://www.youtube.com/watch?v=${ma}` : null; }
  return linkSong(s.id, userId);
};
const moMot = (s: DongSong, link: string | null): NhacBaiViet => ({
  id: s.id, title: s.title, artist: s.artist, coverImage: s.coverImage ?? null, audioUrl: link, durationSeconds: s.durationSec ?? null,
});

/** Mở khoá nhạc trong một lô bài viết ĐÃ serialize (sửa tại chỗ, trả lại chính nó). */
export async function moKhoaNhac<T>(bai: T[], userId: number | null | undefined): Promise<T[]> {
  const cho = (bai as Array<{ musicTrack?: NhacBaiViet | null }>).filter((b) => b?.musicTrack && goc.has(b.musicTrack));
  if (!cho.length) return bai;
  const thuVien = await songThuocThuVien(cho.map((b) => goc.get(b.musicTrack!)!));
  const nguoi = thuVien.size ? await quyenNhac(userId) : null;
  for (const b of cho) {
    const s = goc.get(b.musicTrack!)!;
    if (!thuVien.has(s.id) || nguoi?.duoc) b.musicTrack = moMot(s, linkMo(s, thuVien.get(s.id), nguoi, userId ?? null));
  }
  return bai;
}
export async function moKhoaNhacMot<T>(bai: T, userId: number | null | undefined): Promise<T> {
  return (await moKhoaNhac([bai], userId))[0]!;
}

/** Danh sách/kết quả của `/songs`: bỏ bài thư viện nếu người gọi không được nghe, còn lại ký link. */
export async function locSongs<T extends DongSong>(ds: T[], userId: number | null): Promise<T[]> {
  const thuVien = await songThuocThuVien(ds);
  const nguoi = thuVien.size ? await quyenNhac(userId) : null;
  return ds.filter((s) => !thuVien.has(s.id) || nguoi?.duoc).map((s) => ({ ...s, audioUrl: linkMo(s, thuVien.get(s.id), nguoi, userId) }));
}
