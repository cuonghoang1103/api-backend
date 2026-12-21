/**
 * J3 — xem trước mặt nạ clip trên khung xem: canvas nằm trong `.lop-hinh` ngay trên video chính (dưới video phủ), vẽ
 * phần hình ĐÃ qua hiệu ứng trong từng vùng (làm mờ / ô vuông / tô màu / chỉnh màu) bằng đúng bộ vẽ + thứ tự của bản
 * xuất. Vật roto "trước" được cắt sẵn vào `matNaStore.truoc` để TrinhDung vẽ giữa lớp sau-người và lớp thường. Mặt nạ
 * của video phủ đặt bằng CSS mask lên khung của video phủ đó (`data-vp`).
 */
import { useEffect, useRef } from 'react';
import type { DuAn } from '../../shared/duAn';
import { tiLeKhung } from '../../shared/duAn';
import { viTriTrongChuoi } from '../../shared/chuoi';
import { hopRotoCua, thuTuHieuUng } from '../../shared/lenhMatNa';
import { khoaHieuUng, khungRoto, trangThaiHinh, vungHieuLucTai, type VungMatNa } from '../../shared/matNaClip';
import { khoRotoCua } from './khoRoto';
import { datMatNa, layMatNa, useMatNa } from './matNaStore';
import { khoXoaCua, miengCan, veMiengVa } from './khoXoa';
import { MayMatNa } from './veMatNa';

export function MatNaXem({ duAn, t, dangPhat, video, fw, fh, cw, ch, mucId }: {
  duAn: DuAn; t: number; dangPhat: boolean; video: React.RefObject<HTMLVideoElement>; fw: number; fh: number; cw: number; ch: number; mucId: string;
}) {
  const cv = useRef<HTMLCanvasElement>(null);
  const xemGoc = useMatNa().xemGocXoa;
  const may = useRef<MayMatNa | null>(null);
  const tam = useRef<{ k: HTMLCanvasElement; m: HTMLCanvasElement; tr: HTMLCanvasElement; p: HTMLCanvasElement } | null>(null);
  const khoaPhu = useRef(new Map<string, string>());
  const dRef = useRef(duAn);
  dRef.current = duAn;
  const tRef = useRef(t);
  tRef.current = t;
  const coClip = duAn.chuoi.some((c) => c.vungMatNa?.some((v) => !v.an));
  const coPhu = duAn.videoPhu.some((v) => v.vungMatNa?.some((x) => !x.an));
  const co = coClip || coPhu;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = Math.max(2, Math.round(fw * dpr));
  const H = Math.max(2, Math.round(fh * dpr));

  useEffect(() => {
    if (!co) {
      if (layMatNa().truoc) datMatNa({ truoc: null });
      for (const el of document.querySelectorAll<HTMLElement>('[data-vp]')) { el.style.maskImage = ''; el.style.webkitMaskImage = ''; }
      khoaPhu.current.clear();
      return undefined;
    }
    const c = cv.current;
    if (!c) return undefined;
    may.current ??= new MayMatNa();
    tam.current ??= { k: document.createElement('canvas'), m: document.createElement('canvas'), tr: document.createElement('canvas'), p: document.createElement('canvas') };
    const kho = khoRotoCua(mucId);
    const khoX = khoXoaCua(mucId);
    let dung = false;
    const R = tiLeKhung(dRef.current.xuat.khung, cw, ch);
    const veMot = () => {
      if (dung) return;
      const d = dRef.current;
      const m = may.current!;
      const { k, m: cm, tr, p } = tam.current!;
      const v = video.current;
      if (c.width !== W) c.width = W;
      if (c.height !== H) c.height = H;
      const ra = c.getContext('2d')!;
      ra.clearRect(0, 0, W, H);
      const vt = viTriTrongChuoi(d.chuoi, tRef.current);
      const clip = vt ? d.chuoi[vt.i] : null;
      // Đang phát: giây nguồn lấy thẳng từ video (đúng khung đang hiện); dừng: theo đầu phát.
      const tn = vt ? (dangPhat && v && v.readyState >= 2 && Math.abs(v.currentTime - vt.tn) < 0.5 ? v.currentTime : vt.tn) : 0;
      const vung = (clip?.vungMatNa ?? []).filter((x) => vungHieuLucTai(x, tn));
      const napRoto = (ds: VungMatNa[]) => { for (const h of ds.flatMap((x) => x.matNa)) if (h.roto) { const i = khungRoto(h.roto, tn); if (i >= 0 && !kho.lay(h.roto.id, i)) void kho.nap(h.roto, i, dangPhat ? 24 : 4); else if (i >= 0 && dangPhat && i % 12 === 0) void kho.nap(h.roto, i + 12, 24); } };
      let truoc: HTMLCanvasElement | null = null;
      if (clip && vung.length && v && v.videoWidth) {
        napRoto(vung);
        const hop = hopRotoCua(d, clip, vung, tn, R);
        // Hình gốc của khung này (nền mờ nếu có + video đúng chỗ như khung xem).
        if (k.width !== W) k.width = W;
        if (k.height !== H) k.height = H;
        const ck = k.getContext('2d')!;
        ck.clearRect(0, 0, W, H);
        const nen = (c.parentElement?.querySelector('canvas.nen-mo') as HTMLCanvasElement | null) ?? null;
        if (nen && nen.width > 0) ck.drawImage(nen, 0, 0, W, H);
        const s = W / Math.max(1, fw);
        ck.drawImage(v, v.offsetLeft * s, v.offsetTop * s, v.offsetWidth * s, v.offsetHeight * s);
        for (const hu of thuTuHieuUng(d)) {
          const ds = vung.filter((x) => x.hieuUng.kieu !== 'truoc' && khoaHieuUng(x.hieuUng) === khoaHieuUng(hu));
          if (!ds.length) continue;
          if (hu.kieu === 'xoa') {
            // Xoá & tái tạo nền: dán miếng vá (cùng hàm với bản xuất) vào hình gốc ⇒ hiệu ứng che sau đó áp lên hình đã xoá.
            if (xemGoc) continue;
            for (const x of miengCan(d, clip, ds, tn)) if (!khoX.lay(x.ket.id, x.i)) void khoX.nap(x.ket, x.i, dangPhat ? 24 : 4);
            veMiengVa(ck, d, clip, ds, tn, W, H, R, khoX);
            veMiengVa(ra, d, clip, ds, tn, W, H, R, khoX);
            continue;
          }
          m.veTang(ds, tn, W, H, hop, kho, cm);
          const e = m.veHieuUng(hu, k, W, H);
          const ce = e.getContext('2d')!;
          ce.globalCompositeOperation = 'destination-in';
          ce.drawImage(cm, 0, 0);
          ce.globalCompositeOperation = 'source-over';
          ck.drawImage(e, 0, 0);
          ra.drawImage(e, 0, 0);
        }
        const dsTruoc = vung.filter((x) => x.hieuUng.kieu === 'truoc');
        if (dsTruoc.length) {
          m.veTang(dsTruoc, tn, W, H, hop, kho, cm);
          if (tr.width !== W) tr.width = W;
          if (tr.height !== H) tr.height = H;
          const ct = tr.getContext('2d')!;
          ct.globalCompositeOperation = 'source-over';
          ct.clearRect(0, 0, W, H);
          ct.drawImage(k, 0, 0);
          ct.globalCompositeOperation = 'destination-in';
          ct.drawImage(cm, 0, 0);
          truoc = tr;
        }
      }
      if (truoc || layMatNa().truoc) datMatNa({ truoc });
      // Mặt nạ video phủ: CSS mask cỡ khung, chỉ dựng lại khi trạng thái hình đổi.
      const T = tRef.current;
      for (const vp of d.videoPhu) {
        const el = document.querySelector<HTMLElement>(`[data-vp="${vp.id}"]`);
        if (!el) continue;
        const tnp = vp.a + Math.max(0, T - vp.batDau);
        const ds = (vp.vungMatNa ?? []).filter((x) => vungHieuLucTai(x, tnp));
        const khoa = ds.length ? JSON.stringify([W, H, ds.map((x) => x.matNa.map((h) => trangThaiHinh(h, tnp)))]) : '';
        if (khoaPhu.current.get(vp.id) === khoa) continue;
        khoaPhu.current.set(vp.id, khoa);
        if (!ds.length) { el.style.maskImage = ''; el.style.webkitMaskImage = ''; continue; }
        m.veTang(ds, tnp, W, H, null, null, p);
        const url = `url(${p.toDataURL('image/png')})`;
        el.style.maskImage = url;
        el.style.webkitMaskImage = url;
        el.style.maskSize = '100% 100%';
        el.style.webkitMaskSize = '100% 100%';
      }
    };
    kho.khiNap = veMot;
    khoX.khiNap = veMot;
    Object.assign(window, { __ctltMatNaVe: veMot });
    const v = video.current;
    if (dangPhat && v && 'requestVideoFrameCallback' in v) {
      let h = 0;
      const moi = () => { veMot(); h = v.requestVideoFrameCallback(moi); };
      h = v.requestVideoFrameCallback(moi);
      veMot();
      return () => { dung = true; v.cancelVideoFrameCallback(h); };
    }
    veMot();
    const lai = () => veMot();
    v?.addEventListener('seeked', lai);
    v?.addEventListener('loadeddata', lai);
    const h2 = window.setTimeout(lai, 120);
    return () => { dung = true; window.clearTimeout(h2); v?.removeEventListener('seeked', lai); v?.removeEventListener('loadeddata', lai); };
  }, [co, duAn, dangPhat, dangPhat ? 0 : t, W, H, fw, cw, ch, video, mucId, xemGoc]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!co) return null;
  return <canvas ref={cv} className="phu" aria-label="Xem trước mặt nạ" />;
}
