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

/** Trạng thái một bài trong lượt "Lưu tất cả về R2". */
export type TrangThaiMucLoat = 'cho' | 'dang' | 'ok' | 'co-san' | 'loi' | 'huy';

export interface MucLoat {
  khoa: string;
  ten: string;
  trangThai: TrangThaiMucLoat;
  loi?: string;
}

/**
 * Lượt "Lưu tất cả về R2" của một danh sách phát (08/12/2026). Chạy TUẦN TỰ: máy chủ chỉ rút
 * một bài một lúc (`youtubeAudio.service › extractionInProgress`, gọi chồng ⇒ 409 BUSY), nên
 * song song chỉ đổi lấy lỗi. Bài đã ở R2 bỏ qua ngay ở máy khách; lỗi một bài ghi lại rồi đi tiếp.
 */
export interface LoatR2 {
  muc: MucLoat[];
  dangChay: boolean;
  /** Người bấm "Dừng" — bài đang rút dở vẫn chạy xong, các bài sau chuyển "huy". */
  dungYeuCau: boolean;
  batDau: number;
}

interface NhacAdminState {
  viec: ViecNhac | null;
  loat: LoatR2 | null;
  /** Bài đang chờ xác nhận xoá (hộp thoại của web, không dùng window.confirm). */
  choXoa: Track | null;
  dangXoa: boolean;
  /** Kết quả lần làm gần nhất — thanh tiến trình hiện vài giây rồi tự tắt. */
  ketQua: { ten: string; ok: boolean; loiNhan: string } | null;
}

export const useNhacAdminStore = create<NhacAdminState>(() => ({
  viec: null,
  loat: null,
  choXoa: null,
  dangXoa: false,
  ketQua: null,
}));

function loiCua(e: unknown, macDinh: string): string {
  const x = e as { response?: { data?: { message?: string } }; userFriendlyMessage?: string; message?: string };
  return x?.response?.data?.message || x?.userFriendlyMessage || macDinh;
}

function maLoiCua(e: unknown): { status?: number; code?: string } {
  const x = e as { response?: { status?: number; data?: { code?: string } } };
  return { status: x?.response?.status, code: x?.response?.data?.code };
}

const ngu = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Mã video của một bài, kể cả bài tạm `yt-<id>` chưa có dòng trong thư viện. */
function maVideoHoacTam(track: Track): string | null {
  return maVideoCuaBai(track) ?? (String(track.id).startsWith('yt-') ? String(track.id).slice(3) : null);
}

type KetQuaLuu =
  | { ok: true; track: Track; daCo: boolean }
  | { ok: false; loi: string; status?: number; code?: string };

/**
 * Lõi "lưu MỘT bài về R2" — dùng chung cho nút từng bài và lượt cả danh sách. Không toast;
 * người gọi tự báo. Bài đã có dòng (id số) ⇒ `luu-r2`; bài YouTube chưa có ⇒ `tu-youtube`.
 */
async function luuMotBai(track: Track, lamMoi: () => void): Promise<KetQuaLuu> {
  const idSo = Number(track.id);
  const videoId = maVideoHoacTam(track);
  if (!(Number.isFinite(idSo) && idSo > 0) && !videoId) {
    return { ok: false, loi: 'Bài này không có link YouTube để lưu về R2' };
  }
  try {
    let raw: Record<string, unknown>;
    let daCo = false;
    if (Number.isFinite(idSo) && idSo > 0) {
      const r = await musicApi.adminLuuR2(idSo);
      raw = r.data.data.track;
      daCo = !!r.data.data.daCo;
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
        return { ok: false, loi: `Đã thêm vào thư viện nhưng chưa lưu được về R2${r.data.data.loiR2 ? `: ${r.data.data.loiR2}` : ''}` };
      }
    }
    const moi = normalizeTrack(raw as never);
    thayBaiTrongStore(String(track.id), moi);
    lamMoi();
    return { ok: true, track: moi, daCo };
  } catch (e) {
    return { ok: false, loi: loiCua(e, 'Lưu về R2 thất bại'), ...maLoiCua(e) };
  }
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
    if (st.viec || st.loat?.dangChay) {
      toast('Đang lưu một bài khác về R2 — đợi xong đã nhé (máy chủ chỉ tải một bài một lúc).');
      return null;
    }
    useNhacAdminStore.setState({ viec: { khoa: String(track.id), ten: track.title, loai: 'luu-r2', batDau: Date.now() }, ketQua: null, loat: null });
    try {
      const kq = await luuMotBai(track, lamMoi);
      if (!kq.ok) {
        toast.error(kq.loi);
        useNhacAdminStore.setState({ ketQua: { ten: track.title, ok: false, loiNhan: kq.loi } });
        hetKetQuaSau(10000);
        return null;
      }
      const ghiChu = kq.daCo ? ' (đã có sẵn trên R2)' : '';
      toast.success(`Đã lưu “${track.title}” về R2${ghiChu} — giờ nghe nền / khoá màn hình được.`);
      useNhacAdminStore.setState({ ketQua: { ten: track.title, ok: true, loiNhan: `Đã lưu về R2${ghiChu}` } });
      hetKetQuaSau();
      return kq.track;
    } finally {
      useNhacAdminStore.setState({ viec: null });
    }
  }, [laAdmin, lamMoi]);

  /**
   * "Lưu tất cả về R2" cho cả danh sách phát đang xem. Tuần tự, bỏ qua bài đã ở R2, lỗi một bài
   * không dừng cả lượt. Máy chủ bận (409 BUSY — có người khác đang rút) ⇒ đợi rồi thử lại vài lần.
   * Hết hạn xác minh MFA mà người dùng đóng hộp nhập mã ⇒ dừng (các bài sau cũng sẽ 403 y hệt).
   */
  const luuTatCaVeR2 = useCallback(async (ds: Track[]) => {
    if (!laAdmin || ds.length === 0) return;
    const st = useNhacAdminStore.getState();
    if (st.viec || st.loat?.dangChay) {
      toast('Đang có việc lưu về R2 chạy — đợi xong đã nhé.');
      return;
    }
    const muc: MucLoat[] = ds.map((t) => ({
      khoa: String(t.id),
      ten: t.title,
      trangThai: daLuuR2(t) ? 'co-san' : 'cho',
    }));
    useNhacAdminStore.setState({ loat: { muc, dangChay: true, dungYeuCau: false, batDau: Date.now() }, ketQua: null });
    const datMuc = (i: number, sua: Partial<MucLoat>) => useNhacAdminStore.setState((s) => (s.loat ? {
      loat: { ...s.loat, muc: s.loat.muc.map((m, k) => (k === i ? { ...m, ...sua } : m)) },
    } : {}));

    try {
      for (let i = 0; i < ds.length; i++) {
        if (muc[i].trangThai === 'co-san') continue;
        if (useNhacAdminStore.getState().loat?.dungYeuCau) {
          for (let k = i; k < ds.length; k++) if (muc[k].trangThai === 'cho') datMuc(k, { trangThai: 'huy' });
          break;
        }
        const t = ds[i];
        datMuc(i, { trangThai: 'dang' });
        useNhacAdminStore.setState({ viec: { khoa: String(t.id), ten: t.title, loai: 'luu-r2', batDau: Date.now() } });
        let kq = await luuMotBai(t, lamMoi);
        for (let lan = 0; !kq.ok && kq.code === 'BUSY' && lan < 5 && !useNhacAdminStore.getState().loat?.dungYeuCau; lan++) {
          await ngu(6000);
          kq = await luuMotBai(t, lamMoi);
        }
        useNhacAdminStore.setState({ viec: null });
        if (kq.ok) {
          datMuc(i, { trangThai: kq.daCo ? 'co-san' : 'ok' });
        } else {
          datMuc(i, { trangThai: 'loi', loi: kq.loi });
          if (kq.code === 'MFA_REQUIRED' || kq.code === 'MFA_SETUP_REQUIRED') {
            for (let k = i + 1; k < ds.length; k++) if (muc[k].trangThai === 'cho') datMuc(k, { trangThai: 'huy' });
            toast.error('Chưa xác minh mã 2 lớp — đã dừng lượt lưu.');
            break;
          }
        }
      }
    } finally {
      useNhacAdminStore.setState((s) => ({ viec: null, loat: s.loat ? { ...s.loat, dangChay: false } : null }));
      const cuoi = useNhacAdminStore.getState().loat?.muc ?? [];
      const dem = (tt: TrangThaiMucLoat) => cuoi.filter((m) => m.trangThai === tt).length;
      const loi = dem('loi');
      const tom = `Lưu ${dem('ok')} bài mới về R2 · ${dem('co-san')} bài có sẵn${loi ? ` · ${loi} bài lỗi` : ''}${dem('huy') ? ` · ${dem('huy')} bài chưa làm` : ''}`;
      if (loi) toast.error(tom); else toast.success(tom);
    }
  }, [laAdmin, lamMoi]);

  const dungLoat = useCallback(() => {
    useNhacAdminStore.setState((s) => (s.loat?.dangChay ? { loat: { ...s.loat, dungYeuCau: true } } : {}));
  }, []);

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

  return { laAdmin, luuVeR2, luuTatCaVeR2, dungLoat, yeuCauXoa, xacNhanXoa, huyXoa };
}
