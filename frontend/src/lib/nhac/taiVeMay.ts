import type { Track } from '@/types';
import { getMediaUrl } from '@/lib/utils';
import { linkCoVe, veConHan, xinVe } from '@/lib/veNhac';
import { luuTepMay } from './khoMay';

/** Giữ một bản trong trình duyệt để nghe khi mất mạng. Chỉ bài nghe bằng TỆP (không bao giờ là bài YouTube). false = hết chỗ hoặc rớt mạng. */
export async function taiVeMay(t: Track): Promise<boolean> {
  if (t.cachNghe !== 'tep') return false;
  try {
    if (!veConHan()) await xinVe();
    const r = await fetch(linkCoVe(getMediaUrl(t.localPath, t.audioUrl, t.id)));
    if (!r.ok) return false;
    const tep = await r.blob();
    if (!tep.size || !/^(audio|application\/(ogg|octet))/.test(tep.type)) return false;
    await luuTepMay({ id: t.id, ten: t.title, caSi: t.artist, giay: t.durationSeconds ?? 0, co: tep.size, luc: Date.now(), bia: t.coverImage || undefined, tep, ghiCong: t.giayPhep });
    return true;
  } catch { return false; }
}
