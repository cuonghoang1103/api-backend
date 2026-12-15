/**
 * Tiếng phụ của khung XEM TRƯỚC: nhạc nền / hiệu ứng từ kho, tiếng đã tách của clip. Mỗi âm thanh một <audio> bám theo đầu phát
 * bằng `bamTheo` (chỉnh tốc độ vài % khi lệch nhỏ, chỉ tua khi lệch lớn), âm lượng có to/nhỏ dần như bản xuất.
 */
import { useEffect, useRef } from 'react';
import type { AmPhu } from '../../shared/duAn';
import { bamTheo, DAN_PHAT, heSoMo, lechVong } from '../../shared/bamAm';
import { heSoChuanHoa } from '../../shared/kho';
import { urlKho } from './KhoLuoi';

/** Đưa phần tử đang phát về đúng `muon` (giây của tệp): tua nếu lệch lớn, không thì chỉnh tốc độ quanh `tocNen`. */
export function apBam(el: HTMLMediaElement, muon: number, tocNen = 1, chuKy = 0): void {
  const r = bamTheo(lechVong(el.currentTime, muon, chuKy), tocNen, el.dataset.bam === '1');
  if (r.tua) el.currentTime = muon;
  if (Math.abs(el.playbackRate - r.toc) > 0.001) el.playbackRate = r.toc;
  el.dataset.bam = r.dangChinh ? '1' : '';
}

/** Đang dừng: đặt sẵn vị trí (để lúc phát không phải tua), trả tốc độ về nền. */
export function datSan(el: HTMLMediaElement, muon: number, tocNen = 1): void {
  if (!el.paused) el.pause();
  if (Math.abs(el.currentTime - muon) > 0.02 && el.readyState > 0) el.currentTime = muon;
  if (el.playbackRate !== tocNen) el.playbackRate = tocNen;
  el.dataset.bam = '';
}

/** Phát tệp tiếng đã tách (giọng / nhạc của clip) bám theo giây NGUỒN + tốc độ của video đang xem. */
export function useTiengTach(url: string | null, video: React.RefObject<HTMLVideoElement>, dangPhat: boolean, t: number, amLuong: number): void {
  const a = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    if (!url) { a.current?.pause(); return; }
    if (!a.current || a.current.dataset.url !== url) {
      a.current?.pause();
      a.current = new Audio(url);
      a.current.preload = 'auto';
      a.current.dataset.url = url;
    }
    const au = a.current;
    const v = video.current;
    au.volume = amLuong;
    if (!v) { if (!au.paused) au.pause(); return; }
    // Video đang đổi tệp / đang tua ⇒ giây của nó chưa đáng tin: đứng chờ.
    if (!dangPhat || v.seeking || v.readyState < 2) { datSan(au, v.currentTime, v.playbackRate); return; }
    if (au.paused) { au.playbackRate = v.playbackRate; const dau = v.currentTime + DAN_PHAT * v.playbackRate; if (Math.abs(au.currentTime - dau) > 0.02) au.currentTime = dau; void au.play().catch(() => undefined); }
    else apBam(au, v.currentTime, v.playbackRate);
  }, [url, dangPhat, t, amLuong, video]);
  useEffect(() => () => { a.current?.pause(); }, []);
}

/** Nhạc nền / hiệu ứng từ kho, theo thời gian DỰNG `t`. */
export function useAmPhuXemTruoc(ds: AmPhu[], t: number, dangPhat: boolean): void {
  const the = useRef(new Map<string, HTMLAudioElement>());
  useEffect(() => {
    const m = the.current;
    for (const [id, a] of m) if (!ds.some((x) => x.id === id && a.dataset.tep === x.tep)) { a.pause(); m.delete(id); }
    for (const x of ds) {
      let a = m.get(x.id);
      if (!a) {
        a = new Audio(urlKho(x.tep));
        a.preload = 'auto';
        a.dataset.tep = x.tep;
        m.set(x.id, a);
      }
      const chuKy = x.lapLai && x.thoiLuongTep > 0.5 ? x.thoiLuongTep : 0;
      a.loop = x.lapLai;
      a.volume = Math.max(0, Math.min(1, heSoChuanHoa(x.lufs) * x.amLuong * heSoMo(Math.max(t, x.batDau), x.batDau, x.ketThuc, x.moVao, x.moRa)));
      // Gọi play() sớm DAN_PHAT giây để tiếng ra đúng mốc (xem DAN_PHAT).
      const trong = t >= x.batDau - (dangPhat ? DAN_PHAT : 0) && t < x.ketThuc;
      const taiTep = (T: number) => { const v = x.a + (T - x.batDau); return chuKy ? ((v % chuKy) + chuKy) % chuKy : v; };
      // Chưa tới lượt (hoặc đang dừng): đứng sẵn ở đúng chỗ sẽ phát ⇒ tới lượt là kêu ngay, không trễ vì phải tua.
      if (!dangPhat || !trong) { if (trong || (t < x.batDau && x.batDau - t < 2)) datSan(a, taiTep(Math.max(x.batDau, t))); else if (!a.paused) a.pause(); continue; }
      if (a.paused) { const dau = Math.max(x.a, taiTep(t + DAN_PHAT)); if (Math.abs(a.currentTime - dau) > 0.02) a.currentTime = dau; void a.play().catch(() => undefined); }
      else apBam(a, taiTep(t), 1, chuKy);
    }
  }, [ds, t, dangPhat]);
  useEffect(() => () => { for (const a of the.current.values()) a.pause(); the.current.clear(); }, []);
}
