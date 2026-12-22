import type { Track } from '@/types';
import type { BaiNhacMo } from '@/lib/api';
import { boVe } from '@/lib/veNhac';
import { useMusicStore } from '@/store/musicStore';

/** Bài giấy phép mở ⇒ Track. Đã có bản trong thư viện thì dùng bản đó (nhanh và bền hơn phát thẳng từ nguồn). */
export function tuBaiMo(b: BaiNhacMo): Track {
  const g = b.durationSeconds ?? 0;
  return {
    id: b.trackId ? String(b.trackId) : `mo-${b.ma}`, title: b.title, artist: b.artist, coverImage: b.coverImage ?? '',
    audioUrl: b.trackId ? boVe(b.linkNghe).replace(/\/nguon-mo\/phat\/.*/, `/stream/${b.trackId}`) : boVe(b.linkNghe),
    durationSeconds: g || undefined, duration: g ? `${Math.floor(g / 60)}:${String(g % 60).padStart(2, '0')}` : '',
    cachNghe: 'tep', giayPhep: b.giayPhep, linkGiayPhep: b.linkGiayPhep, linkNguon: b.linkNguon,
  };
}

/** Phát một danh sách: thay danh sách đang nghe, "Quay về thư viện" lấy lại được danh sách cũ. */
export function phatDanhSach(ds: Track[], tu = 0): void {
  if (!ds.length) return;
  useMusicStore.setState({ tracks: ds, queue: ds, isShuffled: false, smartShufflePool: [] });
  useMusicStore.getState().playTrackAtIndex(tu);
}
