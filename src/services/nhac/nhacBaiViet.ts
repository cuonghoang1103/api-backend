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
import { quyenNhac } from '../musicAccess.service.js';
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

/** Song nào trong lô là bài CHÉP TỪ thư viện trang nhạc (so link/khoá R2 hoặc mã YouTube). */
export async function songThuocThuVien(ds: DongSong[]): Promise<Set<number>> {
  const kho = getStorageProvider();
  const theoKhoa = new Map<string, number[]>();
  const them = (k: string, id: number) => { const m = theoKhoa.get(k); if (m) m.push(id); else theoKhoa.set(k, [id]); };
  for (const s of ds) {
    if (!s.audioUrl) continue;
    them(s.audioUrl, s.id);
    const k = kho.keyFromUrl(s.audioUrl);
    if (k) them(k, s.id);
  }
  if (!theoKhoa.size) return new Set();
  const khoa = [...theoKhoa.keys()];
  const bai = await prisma.musicTrack.findMany({
    where: { OR: [{ localPath: { in: khoa } }, { audioUrl: { in: khoa } }] },
    select: { localPath: true, audioUrl: true },
  });
  const ra = new Set<number>();
  for (const b of bai) for (const k of [b.localPath, b.audioUrl]) if (k) for (const id of theoKhoa.get(k) ?? []) ra.add(id);
  return ra;
}

const moMot = (s: DongSong, userId: number | null): NhacBaiViet => ({
  id: s.id, title: s.title, artist: s.artist, coverImage: s.coverImage ?? null,
  audioUrl: !s.audioUrl ? null : maYouTube(s.audioUrl) ? s.audioUrl : linkSong(s.id, userId),
  durationSeconds: s.durationSec ?? null,
});

/** Mở khoá nhạc trong một lô bài viết ĐÃ serialize (sửa tại chỗ, trả lại chính nó). */
export async function moKhoaNhac<T>(bai: T[], userId: number | null | undefined): Promise<T[]> {
  const cho = (bai as Array<{ musicTrack?: NhacBaiViet | null }>).filter((b) => b?.musicTrack && goc.has(b.musicTrack));
  if (!cho.length) return bai;
  const thuVien = await songThuocThuVien(cho.map((b) => goc.get(b.musicTrack!)!));
  const duoc = thuVien.size > 0 && (await quyenNhac(userId)).duoc;
  for (const b of cho) {
    const s = goc.get(b.musicTrack!)!;
    if (!thuVien.has(s.id) || duoc) b.musicTrack = moMot(s, userId ?? null);
  }
  return bai;
}
export async function moKhoaNhacMot<T>(bai: T, userId: number | null | undefined): Promise<T> {
  return (await moKhoaNhac([bai], userId))[0]!;
}

/** Danh sách/kết quả của `/songs`: bỏ bài thư viện nếu người gọi không được nghe, còn lại ký link. */
export async function locSongs<T extends DongSong>(ds: T[], userId: number | null): Promise<T[]> {
  const thuVien = await songThuocThuVien(ds);
  const duoc = thuVien.size === 0 || (await quyenNhac(userId)).duoc;
  return ds.filter((s) => duoc || !thuVien.has(s.id)).map((s) => ({ ...s, audioUrl: moMot(s, userId).audioUrl }));
}
