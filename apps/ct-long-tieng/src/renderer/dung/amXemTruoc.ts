/**
 * Tiếng phụ của khung XEM TRƯỚC: nhạc nền / hiệu ứng từ kho, tiếng đã tách của clip. Mỗi âm thanh một <audio> bám theo đầu phát
 * bằng `bamTheo` (chỉnh tốc độ vài % khi lệch nhỏ, chỉ tua khi lệch lớn), âm lượng có to/nhỏ dần như bản xuất.
 */
import { useEffect, useRef } from 'react';
import type { AmPhu } from '../../shared/duAn';
import { bamTheo, DAN_PHAT, heSoMo, lechVong } from '../../shared/bamAm';
import { heSoChuanHoa } from '../../shared/kho';
import { heSoKf, kfHieuLuc } from '../../shared/mixer';
import { urlKho } from './KhoLuoi';
import { boThe, datAmLuongThe, dungChe, taoThe, treDoThi, useNgheBat } from './ngheNhuXuat';

/** Đưa phần tử đang phát về đúng `muon` (giây của tệp): tua nếu lệch lớn, không thì chỉnh tốc độ quanh `tocNen`. */
export function apBam(el: HTMLMediaElement, muon: number, tocNen = 1, chuKy = 0, chat = false): void {
  const r = bamTheo(lechVong(el.currentTime, muon, chuKy), tocNen, el.dataset.bam === '1', chat);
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

/**
 * Phát tệp tiếng đã tách (giọng / nhạc của clip) bám theo giây NGUỒN + tốc độ của video đang xem. `anh` (tiếng thay — mic
 * rời đã đồng bộ, I4): giây t của video ⇒ giây `lech + toc·t` của tệp, tốc độ × toc; trước lúc mic bắt đầu ghi thì im.
 */
export function useTiengTach(url: string | null, video: React.RefObject<HTMLVideoElement>, dangPhat: boolean, t: number, amLuong: number, anh: { lech: number; toc: number } | null = null): void {
  const a = useRef<HTMLAudioElement | null>(null);
  // "Nghe như bản xuất" bật/tắt ⇒ thẻ được tạo lại đúng chế độ (qua đồ thị WebAudio / thẻ trần như cũ).
  const nghe = useNgheBat();
  useEffect(() => {
    if (!url) { if (a.current && !dungChe(a.current)) { boThe(a.current); a.current = null; } else a.current?.pause(); return; }
    if (!a.current || a.current.dataset.url !== url || !dungChe(a.current)) {
      if (a.current) boThe(a.current);
      a.current = taoThe(url, 'giong');
      a.current.dataset.url = url;
    }
    const au = a.current;
    const v = video.current;
    datAmLuongThe(au, amLuong);
    if (!v) { if (!au.paused) au.pause(); return; }
    const lech = anh?.lech ?? 0;
    const toc = anh?.toc ?? 1;
    const tep = (tv: number) => lech + toc * tv;
    // Video đang đổi tệp / đang tua ⇒ giây của nó chưa đáng tin: đứng chờ. Mic chưa ghi tới ⇒ im.
    if (!dangPhat || v.seeking || v.readyState < 2 || tep(v.currentTime + DAN_PHAT * v.playbackRate) < 0) { datSan(au, Math.max(0, tep(v.currentTime)), v.playbackRate * toc); return; }
    if (au.paused) { au.playbackRate = v.playbackRate * toc; const dau = tep(v.currentTime + DAN_PHAT * v.playbackRate); if (Math.abs(au.currentTime - dau) > 0.02) au.currentTime = dau; void au.play().catch(() => undefined); }
    // Qua đồ thị "nghe như bản xuất": đi trước đúng độ trễ của đồ thị và bám chặt (đây là tiếng chính, phải khớp hình).
    else { const tre = treDoThi(au); apBam(au, tep(v.currentTime + tre * v.playbackRate), v.playbackRate * toc, 0, tre > 0 || !!anh); }
  }, [url, dangPhat, t, amLuong, video, nghe, anh?.lech, anh?.toc]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (a.current) boThe(a.current); }, []);
}

/** Nhạc nền / hiệu ứng từ kho, theo thời gian DỰNG `t`. */
export function useAmPhuXemTruoc(ds: AmPhu[], t: number, dangPhat: boolean): void {
  const the = useRef(new Map<string, HTMLAudioElement>());
  const nghe = useNgheBat();
  useEffect(() => {
    const m = the.current;
    for (const [id, a] of m) if (!dungChe(a) || !ds.some((x) => x.id === id && a.dataset.tep === x.tep)) { boThe(a); m.delete(id); }
    for (const x of ds) {
      let a = m.get(x.id);
      if (!a) {
        a = taoThe(urlKho(x.tep), x.kieu === 'sfx' ? 'sfx' : 'nhac');
        a.dataset.tep = x.tep;
        m.set(x.id, a);
      }
      const chuKy = x.lapLai && x.thoiLuongTep > 0.5 ? x.thoiLuongTep : 0;
      a.loop = x.lapLai;
      datAmLuongThe(a, heSoChuanHoa(x.lufs) * x.amLuong * heSoMo(Math.max(t, x.batDau), x.batDau, x.ketThuc, x.moVao, x.moRa) * heSoKf(kfHieuLuc(x), Math.max(0, t - x.batDau)));
      // Gọi play() sớm DAN_PHAT giây để tiếng ra đúng mốc (xem DAN_PHAT).
      const trong = t >= x.batDau - (dangPhat ? DAN_PHAT : 0) && t < x.ketThuc;
      const taiTep = (T: number) => { const v = x.a + (T - x.batDau); return chuKy ? ((v % chuKy) + chuKy) % chuKy : v; };
      // Chưa tới lượt (hoặc đang dừng): đứng sẵn ở đúng chỗ sẽ phát ⇒ tới lượt là kêu ngay, không trễ vì phải tua.
      if (!dangPhat || !trong) { if (trong || (t < x.batDau && x.batDau - t < 2)) datSan(a, taiTep(Math.max(x.batDau, t))); else if (!a.paused) a.pause(); continue; }
      if (a.paused) { const dau = Math.max(x.a, taiTep(t + DAN_PHAT)); if (Math.abs(a.currentTime - dau) > 0.02) a.currentTime = dau; void a.play().catch(() => undefined); }
      else apBam(a, taiTep(t), 1, chuKy);
    }
  }, [ds, t, dangPhat, nghe]);
  useEffect(() => () => { for (const a of the.current.values()) boThe(a); the.current.clear(); }, []);
}
