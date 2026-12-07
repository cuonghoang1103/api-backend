'use client';

/**
 * Thao tác ADMIN ngay trên trang /music (08/12/2026): "Lưu về R2" và "Xoá bài".
 *
 * Trước đây hai việc này phải qua /admin/music. Quyền nằm ở MÁY CHỦ — mọi tuyến dùng ở đây
 * đều `requireRole('ADMIN')` (+ step-up MFA, interceptor của `api` tự bật hộp nhập mã);
 * `laAdmin` ở đây chỉ để ẩn nút với người thường.
 *
 * Trạng thái để trong một store nhỏ (không phải state của từng component) vì ô tìm, danh
 * sách bài và thanh tiến trình cùng đọc: máy chủ chỉ rút MỘT bài một lúc, nên giao diện cũng
 * chỉ cho một việc chạy và mọi nút "Lưu về R2" khác tự khoá trong lúc đó.
 */
import { useCallback } from 'react';
import { create } from 'zustand';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { useMusicStore } from '@/store/musicStore';
import { musicApi } from '@/lib/api';
import { maVideoCuaBai } from '@/lib/linkYouTube';
import { musicKeys, normalizeTrack } from '@/hooks/useMusicQueries';
import type { Track } from '@/types';

export function laVaiAdmin(roles: unknown): boolean {
  return Array.isArray(roles) && roles.some((r) => /^(ROLE_)?(SUPER_)?ADMIN$/i.test(String(r)));
}

export function useLaAdminNhac(): boolean {
  return useAuthStore((s) => laVaiAdmin((s.user as { roles?: unknown } | null)?.roles));
}

/** Bài đã có bản âm thanh trên R2 (không còn phụ thuộc YouTube). */
export function daLuuR2(t: Pick<Track, 'localPath' | 'audioUrl'>): boolean {
  return !!t.localPath && !/^https?:\/\//.test(t.localPath);
}

/** Bài còn phát qua YouTube (chưa rút). */
export function laBaiYouTube(t: Pick<Track, 'localPath' | 'audioUrl'>): boolean {
  return !daLuuR2(t) && /youtube\.com|youtu\.be/.test(t.audioUrl ?? '');
}

export interface ViecNhac {
  /** id bài (chuỗi) hoặc `yt-<videoId>` — để đúng dòng đó hiện vòng quay. */
  khoa: string;
  ten: string;
  loai: 'luu-r2' | 'them';
  batDau: number;
}

interface NhacAdminState {
  viec: ViecNhac | null;
  /** Bài đang chờ xác nhận xoá (hộp thoại của web, không dùng window.confirm). */
  choXoa: Track | null;
  dangXoa: boolean;
  /** Kết quả lần làm gần nhất — thanh tiến trình hiện vài giây rồi tự tắt. */
  ketQua: { ten: string; ok: boolean; loiNhan: string } | null;
}

export const useNhacAdminStore = create<NhacAdminState>(() => ({
  viec: null,
  choXoa: null,
  dangXoa: false,
  ketQua: null,
}));

function loiCua(e: unknown, macDinh: string): string {
  const x = e as { response?: { data?: { message?: string } }; userFriendlyMessage?: string; message?: string };
  return x?.response?.data?.message || x?.userFriendlyMessage || macDinh;
}

/** Thay một bài trong mọi danh sách của store (không đụng bài ĐANG PHÁT — đổi nguồn giữa chừng là phát lại từ đầu). */
function thayBaiTrongStore(idCu: string, moi: Track) {
  useMusicStore.setState((s) => {
    const thay = (t: Track) => (String(t.id) === idCu ? { ...t, ...moi } : t);
    const co = s.tracks.some((t) => String(t.id) === idCu || String(t.id) === moi.id);
    return {
      tracks: co ? s.tracks.map(thay) : [moi, ...s.tracks],
      allTracks: s.allTracks.map(thay),
      savedAllTracks: s.savedAllTracks.map(thay),
      queue: s.queue.map(thay),
    };
  });
}

function hetKetQuaSau(ms = 6000) {
  setTimeout(() => {
    const kq = useNhacAdminStore.getState().ketQua;
    if (kq) useNhacAdminStore.setState({ ketQua: null });
  }, ms);
}

export function useNhacAdmin() {
  const laAdmin = useLaAdminNhac();
  const qc = useQueryClient();

  const lamMoi = useCallback(() => {
    void qc.invalidateQueries({ queryKey: musicKeys.tracks() });
  }, [qc]);

  /**
   * "Lưu về R2": bài đã có trong thư viện (id số) ⇒ rút; bài YouTube chưa có dòng (id `yt-…`)
   * ⇒ thêm + rút trong một lượt. Trả bài đã cập nhật (hoặc null nếu hỏng).
   */
  const luuVeR2 = useCallback(async (track: Track): Promise<Track | null> => {
    if (!laAdmin) return null;
    const st = useNhacAdminStore.getState();
    if (st.viec) {
      toast('Đang lưu một bài khác về R2 — đợi xong đã nhé (máy chủ chỉ tải một bài một lúc).');
      return null;
    }
    const idSo = Number(track.id);
    const videoId = maVideoCuaBai(track) ?? (String(track.id).startsWith('yt-') ? String(track.id).slice(3) : null);
    if (!(Number.isFinite(idSo) && idSo > 0) && !videoId) {
      toast.error('Bài này không có link YouTube để lưu về R2');
      return null;
    }
    useNhacAdminStore.setState({ viec: { khoa: String(track.id), ten: track.title, loai: 'luu-r2', batDau: Date.now() }, ketQua: null });
    try {
      let raw: Record<string, unknown>;
      let ghiChu = '';
      if (Number.isFinite(idSo) && idSo > 0) {
        const r = await musicApi.adminLuuR2(idSo);
        raw = r.data.data.track;
        if (r.data.data.daCo) ghiChu = ' (đã có sẵn trên R2)';
      } else {
        const r = await musicApi.adminTuYouTube({
          videoId: videoId!,
          title: track.title,
          artist: track.artist,
          durationSeconds: track.durationSeconds || undefined,
          luuR2: true,
        });
        raw = r.data.data.track;
        if (!r.data.data.daLuuR2) {
          thayBaiTrongStore(String(track.id), normalizeTrack(raw as never));
          lamMoi();
          throw Object.assign(new Error(r.data.data.loiR2 || 'Chưa lưu được về R2'), {
            userFriendlyMessage: `Đã thêm vào thư viện nhưng chưa lưu được về R2: ${r.data.data.loiR2 ?? ''}`.trim(),
          });
        }
      }
      const moi = normalizeTrack(raw as never);
      thayBaiTrongStore(String(track.id), moi);
      lamMoi();
      toast.success(`Đã lưu “${track.title}” về R2${ghiChu} — giờ nghe nền / khoá màn hình được.`);
      useNhacAdminStore.setState({ ketQua: { ten: track.title, ok: true, loiNhan: `Đã lưu về R2${ghiChu}` } });
      hetKetQuaSau();
      return moi;
    } catch (e) {
      const m = loiCua(e, 'Lưu về R2 thất bại');
      toast.error(m);
      useNhacAdminStore.setState({ ketQua: { ten: track.title, ok: false, loiNhan: m } });
      hetKetQuaSau(10000);
      return null;
    } finally {
      useNhacAdminStore.setState({ viec: null });
    }
  }, [laAdmin, lamMoi]);

  /** Mở hộp xác nhận xoá. */
  const yeuCauXoa = useCallback((track: Track) => {
    if (!laAdmin) return;
    const idSo = Number(track.id);
    if (!Number.isFinite(idSo) || idSo <= 0) {
      toast('Bài này chưa nằm trong thư viện — không có gì để xoá.');
      return;
    }
    useNhacAdminStore.setState({ choXoa: track });
  }, [laAdmin]);

  /** Xoá thật (gọi từ hộp xác nhận). */
  const xacNhanXoa = useCallback(async () => {
    const track = useNhacAdminStore.getState().choXoa;
    if (!track || !laAdmin) return;
    useNhacAdminStore.setState({ dangXoa: true });
    try {
      await musicApi.xoaBai(Number(track.id));
      useMusicStore.getState().deleteTrack(String(track.id));
      useMusicStore.setState((s) => ({
        manualQueue: s.manualQueue.filter((t) => t.id !== track.id),
        savedAllTracks: s.savedAllTracks.filter((t) => t.id !== track.id),
      }));
      lamMoi();
      void qc.invalidateQueries({ queryKey: musicKeys.likedTracks() });
      void qc.invalidateQueries({ queryKey: musicKeys.all });
      toast.success(`Đã xoá “${track.title}” khỏi thư viện`);
      useNhacAdminStore.setState({ choXoa: null });
    } catch (e) {
      toast.error(loiCua(e, 'Xoá bài thất bại'));
    } finally {
      useNhacAdminStore.setState({ dangXoa: false });
    }
  }, [laAdmin, lamMoi, qc]);

  const huyXoa = useCallback(() => {
    if (useNhacAdminStore.getState().dangXoa) return;
    useNhacAdminStore.setState({ choXoa: null });
  }, []);

  return { laAdmin, luuVeR2, yeuCauXoa, xacNhanXoa, huyXoa };
}
