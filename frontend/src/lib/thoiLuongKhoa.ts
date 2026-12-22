/**
 * Giờ video của khoá, một cách nói cho mọi nơi (đầu trang khoá, "Khoá học này gồm", mục lục, thẻ khoá).
 *
 * Số đến từ máy chủ (`src/services/course/thoiLuongVideo.ts`): video MÌNH LÀM = bài giảng tiếng Việt + video tiếng Anh tự
 * quay; YouTube là video tham khảo, không cộng. Còn video chưa đo thì nói "hơn …", không làm như đã đủ.
 */
import type { TongThoiLuong } from '@/types';

type NgonNgu = 'vi' | 'en';

/** "12 giờ 30 phút" · "12 h 30 min"; dưới 1 phút ⇒ chuỗi rỗng. Làm tròn theo phút. */
export function gioPhut(giay: number | null | undefined, nn: NgonNgu): string {
  if (!giay || giay < 60) return '';
  const phut = Math.round(giay / 60);
  const h = Math.floor(phut / 60);
  const m = phut % 60;
  const [gio, ph] = nn === 'en' ? ['h', 'min'] : ['giờ', 'phút'];
  return [h ? `${h}\u00a0${gio}` : '', m ? `${m}\u00a0${ph}` : ''].filter(Boolean).join(' ');
}

const hon = (chu: string, nn: NgonNgu) => (nn === 'en' ? `over ${chu}` : `hơn ${chu}`);

/** "12 giờ 30 phút video", hoặc "hơn 12 giờ 30 phút video" khi còn video chưa đo. Rỗng khi chưa có gì để nói. */
export function chuTongVideo(t: Pick<TongThoiLuong, 'giay' | 'soVideo' | 'soDaDo'> | null | undefined, nn: NgonNgu): string {
  const chu = gioPhut(t?.giay, nn);
  if (!t || !chu) return '';
  const day = nn === 'en' ? `${chu} of video` : `${chu} video`;
  return t.soDaDo < t.soVideo ? hon(day, nn) : day;
}

/** "Bài giảng 12 giờ 30 phút · Video tiếng Anh 1 giờ 5 phút" — chỉ khi khoá có cả hai loại. */
export function chuTachVideo(t: TongThoiLuong | null | undefined, nn: NgonNgu): string {
  const vi = gioPhut(t?.giayVi, nn);
  const en = gioPhut(t?.giayEn, nn);
  if (!vi || !en) return '';
  return nn === 'en' ? `Lectures in Vietnamese ${vi} · Videos in English ${en}` : `Bài giảng ${vi} · Video tiếng Anh ${en}`;
}

/** Chỉ cho người quản trị: "Đã đo 118/120 video". Đủ ⇒ rỗng. */
export function chuThieuDo(t: TongThoiLuong | null | undefined, nn: NgonNgu): string {
  if (!t || t.soDaDo >= t.soVideo) return '';
  return nn === 'en' ? `${t.soDaDo}/${t.soVideo} videos measured` : `Đã đo ${t.soDaDo}/${t.soVideo} video`;
}

/** Thêm "hơn" vào số giờ trên thẻ khoá khi khoá còn video chưa đo. */
export const gioThe = (chu: string, thieu: boolean | undefined, nn: NgonNgu): string => (chu && thieu ? hon(chu, nn) : chu);
