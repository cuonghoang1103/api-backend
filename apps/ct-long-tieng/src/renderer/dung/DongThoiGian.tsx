/**
 * Timeline nhiều rãnh (thời gian DỰNG): thước + mốc, rãnh lớp phủ (trên cùng = vẽ sau cùng), RÃNH VIDEO CHÍNH là chuỗi
 * clip (dải ảnh thu nhỏ, kéo mép = đổi khúc dùng, kéo thân = đổi thứ tự), rãnh phụ đề, rãnh âm thanh có sóng âm.
 * Điểm kéo "hít" vào đầu phát, mốc, mép lớp, chỗ nối clip (giữ ⌥ để tắt). Mọi thay đổi là LỆNH — kéo liên tục chỉ
 * một bước hoàn tác. Dải ảnh + sóng âm chỉ vẽ phần đang nhìn thấy (video 30 phút phóng to vẫn nhẹ).
 *
 * HIỆU NĂNG (đợt H5 — dự án 200 clip + 100 lớp): mỗi nhóm rãnh là một khối JSX `useMemo` KHÔNG phụ thuộc đầu phát
 * `t`, nên lúc phát / kéo đầu phát (60–120 lần/giây) React chỉ dời đúng một vạch. Rãnh lớp phủ được ẢO HOÁ theo
 * chiều dọc (chỉ dựng hàng đang thấy) và mọi khối ngoài cửa sổ ngang (lượng tử 256 px) bị bỏ qua. Tay kéo đọc số
 * liệu sống qua `S.current` — nhờ vậy JSX đã nhớ không bao giờ cầm closure cũ.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { batDauClip, daiClip } from '../../shared/chuoi';
import { buocToc, nguonTai } from '../../shared/toc';
import { hetVideoPhu, type AmPhu, type CauTg, type Clip, type DuAn, type Lop, type VideoPhu } from '../../shared/duAn';
import type { TuLieu } from '../../shared/ipc';
import { Icon } from '../Hinh';
import { tgChinhXac, type ThucHien } from './TrinhDung';
import { DuongAmLuong } from './DuongAmLuong';
import { HangMulticam, TenRanhMulticam } from './RanhMulticam';
import { HangKhoi, TenRanhKhoi, ThanhKhoi } from './RanhKhoi';
import { useUi04 } from '../ui04';
import { DaiKenhRanh } from './DaiKenh';
import type { KenhId } from '../../shared/mixer';

const CAO_THUOC = 24;
/** Rãnh tiếng: đủ cao để sóng âm đọc được. Rãnh lớp phủ 24px đặt ở CSS (.ranh). */
const CAO_RANH = 40;
const CAO_VIDEO = 52;
const BUOC_VACH = [0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1200];
const PPS_MAX = 240;
/** Cao một rãnh lớp phủ (px): thường / gọn — khớp `.ranh` và `.dong-tg.gon .ranh-phu` trong CSS. */
const CAO_PHU = 24;
const CAO_PHU_GON = 15;
/** Cửa sổ ngang dựng khối được lượng tử theo bước này ⇒ cuộn trong một bước không dựng lại gì. */
const O_CUON = 256;
/** Clip hẹp hơn mức này (px) không dựng chữ nhãn: 200 clip × dàn chữ có dấu ba chấm là phần đắt nhất mỗi nấc phóng. */
const RONG_CO_NHAN = 36;

/** Giây dựng (tính từ đầu clip) ⇒ giây nguồn, không cấp phát mỗi lần gọi (vòng vẽ sóng âm gọi theo từng px). */
function taoNguonTai(c: Clip): (x: number) => number {
  const bt = buocToc(c);
  if (bt.length === 1) { const { a, v } = bt[0]; const b = c.b; return (x) => Math.min(b, a + Math.max(0, x) * v); }
  return (x) => nguonTai(c, x);
}
/** N vạch dọc 1px trong MỘT phần tử (nền nhiều lớp) — xem ghi chú `.vach-gop` trong CSS. `ds` = toạ độ px nội dung. */
function VachGop({ lop, ds, tu, den }: { lop: string; ds: number[]; tu: number; den: number }) {
  const trong = ds.filter((v) => v >= tu && v <= den);
  if (!trong.length) return null;
  return (
    <div
      className={`vach-gop ${lop}`}
      style={{
        left: tu, width: den - tu + 1,
        backgroundImage: trong.map(() => 'linear-gradient(var(--mau-vach), var(--mau-vach))').join(','),
        backgroundPosition: trong.map((v) => `${Math.round(v - tu)}px 0`).join(','),
      }}
    />
  );
}
/** Màu sóng âm theo class + giao diện (getComputedStyle ép tính lại style — không gọi mỗi lần vẽ). */
const boMauSong = new Map<string, string>();

const tenVach = (s: number, buoc: number) => {
  const m = Math.floor(s / 60);
  const g = s - m * 60;
  return buoc < 1 ? `${m}:${g.toFixed(1).padStart(4, '0')}` : `${m}:${String(Math.round(g)).padStart(2, '0')}`;
};

const TEN_LOP = (l: Lop) => l.ten || (l.loai === 'chu' ? l.noiDung.split('\n')[0] : l.loai === 'nhan' ? l.kyTu : l.loai === 'anh' ? 'Ảnh' : 'Hình');

/** Giải base64 sóng âm một lần cho mỗi chuỗi. */
const boDemSong = new Map<string, Uint8Array>();
function songAmCua(tl: TuLieu | undefined): { tocDo: number; du: Uint8Array } | null {
  if (!tl?.songAm) return null;
  let u = boDemSong.get(tl.songAm.du);
  if (!u) {
    const s = atob(tl.songAm.du);
    u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i += 1) u[i] = s.charCodeAt(i);
    if (boDemSong.size > 20) boDemSong.clear();
    boDemSong.set(tl.songAm.du, u);
  }
  return { tocDo: tl.songAm.tocDo, du: u };
}

export function DongThoiGian({ duAn, tong, t, tua, chon, datChon, thucHien, io, cauVi, cauGoc, tuLieuCua, tenNguon, tenAm }: {
  duAn: DuAn; tong: number; t: number; tua: (t: number) => void; chon: string | null; datChon: (id: string | null) => void;
  thucHien: ThucHien; io: { vao: number | null; ra: number | null }; cauVi: CauTg[]; cauGoc: CauTg[];
  tuLieuCua: (c: Clip) => TuLieu | undefined; tenNguon: (nguon: string) => string; tenAm: string;
}) {
  const cuon = useRef<HTMLDivElement>(null);
  const dau = useRef<HTMLDivElement>(null);
  const ui04 = useUi04();
  const songCv = useRef<HTMLCanvasElement>(null);
  const [rongNhin, datRongNhin] = useState(800);
  const [caoNhin, datCaoNhin] = useState(300);
  const [cuonX, datCuonX] = useState(0);
  /** Hàng lớp phủ đầu tiên đang thấy (ảo hoá dọc) — chỉ đổi khi cuộn qua một hàng. */
  const [hang0, datHang0] = useState(0);
  /** Vị trí cuộn chờ áp sau khi đổi mức phóng (áp trong layout effect ⇒ một lần vẽ, không giật). */
  const cuonCho = useRef<number | null>(null);
  const [zoom, datZoom] = useState(0);
  const [hit, datHit] = useState(true);
  // Lớp phủ gọn: null = tự động (gọn khi > 5 rãnh phủ), true/false = người dùng chọn — nhớ giữa các lần mở.
  const [gonTay, datGonTay] = useState<boolean | null>(() => { const v = localStorage.getItem('td-tl-gon'); return v === '1' ? true : v === '0' ? false : null; });
  const [keoClip, datKeoClip] = useState<{ id: string; x: number; viTri: number } | null>(null);
  const dai = Math.max(1, tong);

  useLayoutEffect(() => {
    const el = cuon.current;
    if (!el) return undefined;
    const do_ = () => {
      datRongNhin(el.clientWidth);
      datCaoNhin(el.clientHeight);
      // Cột tên rãnh phải cao đúng bằng vùng nhìn của khung cuộn (trừ thanh cuộn ngang) thì nhóm ghim đáy mới thẳng hàng.
      if (dau.current) dau.current.style.marginBottom = `${el.offsetHeight - el.clientHeight}px`;
    };
    const ro = new ResizeObserver(do_);
    ro.observe(el);
    do_();
    return () => ro.disconnect();
  }, []);

  const ppsVua = Math.max(0.02, (rongNhin - 24) / dai);
  const pps = ppsVua * Math.pow(Math.max(1, PPS_MAX / ppsVua), zoom);
  const rongTong = dai * pps + 24;
  const buoc = BUOC_VACH.find((b) => b * pps >= 72) ?? 1200;
  // Cửa sổ ngang (px nội dung) được dựng: vùng nhìn nới mỗi bên ≥ 1 bước, lượng tử theo O_CUON.
  const winA = Math.max(0, Math.floor(cuonX / O_CUON) * O_CUON - O_CUON);
  const winB = Math.floor(cuonX / O_CUON) * O_CUON + Math.ceil(rongNhin / O_CUON) * O_CUON + 2 * O_CUON;
  const t0 = Math.max(0, winA / pps - buoc);
  const t1 = winB / pps + buoc;
  const chuoi0 = duAn.chuoi;
  const dauClip0 = useMemo(() => batDauClip(chuoi0), [chuoi0]);
  const moc = useMemo(() => [0, dai, ...dauClip0, ...duAn.danhDau.map((d) => d.t)], [dauClip0, duAn.danhDau, dai]);
  // Số liệu SỐNG cho tay kéo: JSX đã nhớ (useMemo) giữ hàm cũ, nhưng hàm luôn đọc giá trị mới nhất ở đây.
  const S = useRef({ t, pps, hit, moc, lop: duAn.lop, chuoi: chuoi0, dauClip: dauClip0, dai, tua, thucHien, datChon });
  S.current = { t, pps, hit, moc, lop: duAn.lop, chuoi: chuoi0, dauClip: dauClip0, dai, tua, thucHien, datChon };
  // Đổi mức phóng: áp vị trí cuộn mới TRƯỚC khi vẽ (trước đây chờ rAF ⇒ mỗi nấc phóng vẽ hai lần, lần đầu lệch chỗ).
  useLayoutEffect(() => {
    const el = cuon.current;
    if (el && cuonCho.current !== null) { el.scrollLeft = cuonCho.current; cuonCho.current = null; }
  }, [pps]);

  useEffect(() => {
    // So với số đã nhớ (cuonX, rongNhin) chứ không đọc DOM: đọc scrollLeft/clientWidth ở mỗi nhịp đầu phát là ép trình
    // duyệt tính lại bố cục 60–120 lần/giây.
    const el = cuon.current;
    if (!el || cuonCho.current !== null) return;
    const x = t * pps;
    if (x < cuonX || x > cuonX + rongNhin - 20) el.scrollLeft = Math.max(0, x - rongNhin * 0.15);
  }, [t, pps]); // eslint-disable-line react-hooks/exhaustive-deps

  const chuoi = chuoi0;
  const dauClip = dauClip0;
  const doiZoom = (z: number) => {
    const el = cuon.current;
    const zz = Math.max(0, Math.min(1, z));
    if (zz === zoom) return;
    const ppsMoi = ppsVua * Math.pow(Math.max(1, PPS_MAX / ppsVua), zz);
    datZoom(zz);
    if (el) {
      // Giữ đầu phát đứng yên trên màn hình; đặt luôn `cuonX` để lượt vẽ đầu tiên đã đúng cửa sổ.
      const moi = Math.round(Math.max(0, Math.min(dai * ppsMoi + 24 - el.clientWidth, t * ppsMoi - (t * pps - el.scrollLeft))));
      cuonCho.current = moi;
      datCuonX(moi);
    }
  };

  /** Hít `x` (giây dựng) vào mốc gần nhất trong 8 px. */
  const hitVao = (x: number, boQua: string | null, ev: PointerEvent) => {
    const s = S.current;
    if (!s.hit || ev.altKey) return x;
    const nguong = 8 / s.pps;
    let tot = x;
    let kc = nguong;
    const xet = (m: number) => { const d = Math.abs(m - x); if (d < kc) { kc = d; tot = m; } };
    xet(s.t);
    for (const m of s.moc) xet(m);
    for (const l of s.lop) if (l.id !== boQua) { xet(l.batDau); xet(l.ketThuc); }
    return tot;
  };

  const xTuChuot = (cx: number) => {
    const el = cuon.current!;
    const r = el.getBoundingClientRect();
    return (cx - r.left + el.scrollLeft) / S.current.pps;
  };

  const tuaTheoChuot = (e: React.PointerEvent) => {
    const tg = (cx: number) => Math.max(0, Math.min(S.current.dai, xTuChuot(cx)));
    S.current.tua(tg(e.clientX));
    const di = (ev: PointerEvent) => S.current.tua(tg(ev.clientX));
    const tha = () => { window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', tha); };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };

  const keoLop = (e: React.PointerEvent, l: Lop, kieu: 'giua' | 'trai' | 'phai') => {
    e.stopPropagation();
    e.preventDefault();
    const { datChon, thucHien, pps } = S.current;
    datChon(l.id);
    const x0 = e.clientX;
    const { batDau: a0, ketThuc: b0 } = l;
    const khoa = `tl-${l.id}-${kieu}`;
    let daDi = false;
    const di = (ev: PointerEvent) => {
      const d = (ev.clientX - x0) / pps;
      if (!daDi && Math.abs(ev.clientX - x0) < 3) return;
      daDi = true;
      if (kieu === 'giua') {
        let a = Math.max(0, a0 + d);
        const aHit = hitVao(a, l.id, ev);
        const bHit = hitVao(a + (b0 - a0), l.id, ev);
        a = aHit !== a ? aHit : bHit !== a + (b0 - a0) ? bHit - (b0 - a0) : a;
        a = Math.max(0, a);
        thucHien({ loai: 'suaLop', id: l.id, thayDoi: { batDau: a, ketThuc: a + (b0 - a0) } }, khoa);
      } else if (kieu === 'trai') {
        const a = Math.max(0, Math.min(b0 - 0.1, hitVao(a0 + d, l.id, ev)));
        thucHien({ loai: 'suaLop', id: l.id, thayDoi: { batDau: a } }, khoa);
      } else {
        const b = Math.max(a0 + 0.1, hitVao(b0 + d, l.id, ev));
        thucHien({ loai: 'suaLop', id: l.id, thayDoi: { ketThuc: b } }, khoa);
      }
    };
    const tha = () => { window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', tha); };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };

  /** Kéo khối âm thanh phụ: thân = dời, mép trái = cắt đầu (đổi cả `a` để tiếng không trượt), mép phải = độ dài. */
  const keoAm = (e: React.PointerEvent, m: AmPhu, kieu: 'giua' | 'trai' | 'phai') => {
    e.stopPropagation();
    e.preventDefault();
    const { datChon, thucHien, pps } = S.current;
    datChon(m.id);
    const x0 = e.clientX;
    const khoa = `am-${m.id}-${kieu}`;
    let daDi = false;
    const di = (ev: PointerEvent) => {
      if (!daDi && Math.abs(ev.clientX - x0) < 3) return;
      daDi = true;
      const d = (ev.clientX - x0) / pps;
      if (kieu === 'giua') {
        let a = Math.max(0, hitVao(m.batDau + d, null, ev));
        a = Math.max(0, a);
        thucHien({ loai: 'suaAmPhu', id: m.id, thayDoi: { batDau: a, ketThuc: a + (m.ketThuc - m.batDau) } }, khoa);
      } else if (kieu === 'trai') {
        const a = Math.max(m.batDau - m.a, Math.min(m.ketThuc - 0.1, hitVao(m.batDau + d, null, ev)));
        thucHien({ loai: 'suaAmPhu', id: m.id, thayDoi: { batDau: Math.max(0, a), a: m.a + (Math.max(0, a) - m.batDau) } }, khoa);
      } else {
        thucHien({ loai: 'suaAmPhu', id: m.id, thayDoi: { ketThuc: Math.max(m.batDau + 0.1, hitVao(m.ketThuc + d, null, ev)) } }, khoa);
      }
    };
    const tha = () => { window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', tha); };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };

  /** Kéo video phủ: thân = dời (hít mốc/chỗ nối), mép trái/phải = đổi khúc dùng của nguồn. */
  const keoVp = (e: React.PointerEvent, v: VideoPhu, kieu: 'giua' | 'trai' | 'phai') => {
    e.stopPropagation();
    e.preventDefault();
    const { datChon, thucHien, pps } = S.current;
    datChon(v.id);
    const x0 = e.clientX;
    const khoa = `vp-${v.id}-${kieu}`;
    let daDi = false;
    const di = (ev: PointerEvent) => {
      if (!daDi && Math.abs(ev.clientX - x0) < 3) return;
      daDi = true;
      const d = (ev.clientX - x0) / pps;
      if (kieu === 'giua') thucHien({ loai: 'suaVideoPhu', id: v.id, thayDoi: { batDau: Math.max(0, hitVao(v.batDau + d, null, ev)) } }, khoa);
      else if (kieu === 'trai') {
        const moi = Math.max(v.batDau - v.a, Math.min(hetVideoPhu(v) - 0.1, hitVao(v.batDau + d, null, ev)));
        thucHien({ loai: 'suaVideoPhu', id: v.id, thayDoi: { batDau: Math.max(0, moi), a: Math.max(0, v.a + (moi - v.batDau)) } }, khoa);
      } else thucHien({ loai: 'suaVideoPhu', id: v.id, thayDoi: { b: Math.max(v.a + 0.1, v.b + (hitVao(hetVideoPhu(v) + d, null, ev) - hetVideoPhu(v))) } }, khoa);
    };
    const tha = () => { window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', tha); };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };

  /** Kéo mép clip: đổi khúc dùng của nguồn (phần sau dồn theo). Kéo thân: đổi thứ tự (thả ⇒ một lệnh). */
  const keoClipF = (e: React.PointerEvent, i: number, kieu: 'giua' | 'trai' | 'phai') => {
    e.stopPropagation();
    e.preventDefault();
    const { datChon, thucHien, pps, chuoi, dauClip, dai, tua } = S.current;
    const c = chuoi[i];
    datChon(c.id);
    const x0 = e.clientX;
    const khoa = `clip-${c.id}-${kieu}`;
    let daDi = false;
    let viTri = i;
    const di = (ev: PointerEvent) => {
      if (!daDi && Math.abs(ev.clientX - x0) < 3) return;
      daDi = true;
      const d = (ev.clientX - x0) / pps;
      const r = (c.b - c.a) / Math.max(0.01, daiClip(c)); // giây nguồn / giây dựng (tốc độ trung bình)
      if (kieu === 'trai') thucHien({ loai: 'suaClip', id: c.id, a: Math.max(0, Math.min(c.b - 0.1, c.a + d * r)) }, khoa);
      else if (kieu === 'phai') {
        // Hít mép phải vào mốc theo thời gian dựng.
        const cuoiT = hitVao(dauClip[i] + daiClip(c) + d, null, ev);
        thucHien({ loai: 'suaClip', id: c.id, b: Math.max(c.a + 0.1, c.a + (cuoiT - dauClip[i]) * r) }, khoa);
      } else {
        const x = xTuChuot(ev.clientX);
        viTri = chuoi.length;
        for (let j = 0; j < chuoi.length; j += 1) if (x < dauClip[j] + daiClip(chuoi[j]) / 2) { viTri = j; break; }
        datKeoClip({ id: c.id, x, viTri });
      }
    };
    const tha = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', di);
      window.removeEventListener('pointerup', tha);
      datKeoClip(null);
      if (!daDi) { tua(Math.max(0, Math.min(dai, xTuChuot(ev.clientX)))); return; }
      if (kieu === 'giua') {
        const dich = viTri > i ? viTri - 1 : viTri;
        if (dich !== i) thucHien({ loai: 'doiThuTuClip', id: c.id, viTri: dich });
      }
    };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };

  // Sóng âm: một canvas phủ đúng vùng đang nhìn của rãnh âm thanh.
  const dpr = window.devicePixelRatio || 1;
  useEffect(() => {
    const cv = songCv.current;
    if (!cv) return;
    const W = Math.max(1, Math.round(rongNhin * dpr));
    const H = Math.round(CAO_RANH * dpr);
    if (cv.width !== W) cv.width = W;
    if (cv.height !== H) cv.height = H;
    const g = cv.getContext('2d')!;
    g.clearRect(0, 0, W, H);
    if (duAn.amThanh.ranh === 'tat') return;
    const khoaMau = `${cv.className}|${document.documentElement.dataset.theme ?? ''}`;
    let mauSong = boMauSong.get(khoaMau);
    if (!mauSong) { mauSong = getComputedStyle(cv).color || '#5fdc9f'; boMauSong.set(khoaMau, mauSong); }
    g.fillStyle = mauSong;
    const giua = H / 2;
    for (let i = 0; i < chuoi.length; i += 1) {
      const c = chuoi[i];
      const x0 = dauClip[i] * pps - cuonX;
      if (x0 > rongNhin) break;
      const x1 = (i + 1 < chuoi.length ? dauClip[i + 1] : dai) * pps - cuonX;
      if (x1 < 0) continue;
      const s = songAmCua(tuLieuCua(c));
      if (!s || c.tat) {
        g.globalAlpha = 0.25;
        g.fillRect(Math.max(0, x0) * dpr, giua - dpr / 2, (Math.min(rongNhin, x1) - Math.max(0, x0)) * dpr, dpr);
        g.globalAlpha = 1;
        continue;
      }
      const hs = Math.min(1, duAn.amThanh.amLuong * c.amLuong);
      const nt = taoNguonTai(c);
      let tb = nt((Math.max(0, Math.floor(x0)) - x0) / pps);
      for (let px = Math.max(0, Math.floor(x0)); px < Math.min(rongNhin, x1); px += 1) {
        const ta = tb;
        tb = nt((px + 1 - x0) / pps);
        let dinh = 0;
        for (let k = Math.floor(ta * s.tocDo); k <= Math.floor(tb * s.tocDo) && k < s.du.length; k += 1) if (s.du[k] > dinh) dinh = s.du[k];
        const h = Math.max(dpr, (dinh / 255) * hs * (H - 4 * dpr));
        g.fillRect(px * dpr, giua - h / 2, Math.max(1, dpr * 0.8), h);
      }
    }
  }, [chuoi, dauClip, dai, pps, cuonX, rongNhin, dpr, tuLieuCua, duAn.amThanh]);

  const lopTren = useMemo(() => [...duAn.lop].reverse(), [duAn.lop]);
  // Hai nhóm rãnh, như storyline của Final Cut: lớp phủ cuộn phía trên; video chính + phụ đề + tiếng + nhạc
  // là nhóm CHÍNH, ghim ở đáy khung cuộn (sticky) nên không bao giờ bị 9 lớp chữ đẩy khuất.
  const soRanhPhu = lopTren.length + (duAn.videoPhu.length ? 1 : 0);
  const gon = gonTay ?? soRanhPhu > 5;
  const doiGon = () => { const v = !gon; datGonTay(v); localStorage.setItem('td-tl-gon', v ? '1' : '0'); };
  const ranhChinh: Array<{ k: string; ten: string; mau: string; cao?: number; kenh?: KenhId }> = [
    { k: 'video', ten: `Video · ${chuoi.length} clip`, mau: 'var(--clip-video)', cao: CAO_VIDEO },
    ...(cauVi.length ? [{ k: 'pd-vi', ten: 'Phụ đề Việt', mau: 'var(--viet)' }] : []),
    ...(cauGoc.length ? [{ k: 'pd-goc', ten: 'Phụ đề gốc', mau: 'var(--goc)' }] : []),
    { k: 'am', ten: tenAm, mau: duAn.amThanh.ranh === 'tat' ? 'var(--chu-mo)' : 'var(--viet)', cao: CAO_RANH, kenh: 'giong' as KenhId },
    ...(duAn.amPhu.some((m) => m.kieu === 'nhac') ? [{ k: 'r-nhac', ten: 'Nhạc nền', mau: 'var(--goc)', kenh: 'nhac' as KenhId }] : []),
    ...(duAn.amPhu.some((m) => m.kieu === 'sfx') ? [{ k: 'r-sfx', ten: ui04 ? 'Hiệu ứng' : 'Hiệu ứng âm', mau: 'var(--clip-hinh)', kenh: 'sfx' as KenhId }] : []),
  ];
  // Cột tên rãnh phải cao đúng bằng vùng nhìn của khung cuộn (trừ thanh cuộn ngang) thì nhóm ghim đáy mới thẳng hàng.
  // Chỉ đo lại khi thanh cuộn có thể xuất hiện/biến mất — trước đây đo ở MỌI lần vẽ ⇒ ép tính bố cục 60–120 lần/giây.
  const coCuonNgang = rongTong > rongNhin + 1;
  useLayoutEffect(() => {
    const c = cuon.current; const d = dau.current;
    if (c && d) d.style.marginBottom = `${c.offsetHeight - c.clientHeight}px`;
  }, [coCuonNgang, gon, soRanhPhu, ranhChinh.length]);
  const x = (s: number) => s * pps;
  const ioA = io.vao !== null && io.ra !== null ? Math.min(io.vao, io.ra) : null;
  const ioB = io.vao !== null && io.ra !== null ? Math.max(io.vao, io.ra) : null;
  const clipChon = chuoi.find((c) => c.id === chon) ?? null;

  // ── Ảo hoá dọc rãnh lớp phủ: chỉ dựng hàng [h0, h1) + hai khối đệm giữ nguyên chiều cao cuộn ──
  const caoPhu = gon ? CAO_PHU_GON : CAO_PHU;
  const nLop = lopTren.length;
  /** UI04 — chưa có gì trên timeline ngoài video chính (hoặc chưa có cả clip) ⇒ một câu chỉ đường. */
  const tlTrong = ui04 && (chuoi.length === 0 || (nLop === 0 && !duAn.videoPhu.length && !duAn.amPhu.length));
  const h0 = Math.max(0, Math.min(hang0, nLop) - 3);
  const h1 = Math.min(nLop, Math.max(h0, hang0) + Math.ceil(caoNhin / caoPhu) + 3);
  const trongCua = (a: number, b: number) => b * pps >= winA && a * pps <= winB;
  // Lưu ý cho các useMemo dưới đây: tay kéo (keoLop, tuaTheoChuot…) đọc S.current nên KHÔNG cần nằm trong danh sách phụ thuộc.
  const tenLopPhu = useMemo(() => (
    <>
      {h0 > 0 && <div style={{ height: h0 * caoPhu }} />}
      {lopTren.slice(h0, h1).map((l) => (
        <div key={l.id} className="ten-ranh phu" aria-selected={l.id === chon} onClick={() => S.current.datChon(l.id)} data-goi-y={TEN_LOP(l)}>
          <i style={{ background: l.loai === 'chu' ? 'var(--clip-chu)' : l.loai === 'anh' ? 'var(--clip-anh)' : 'var(--clip-hinh)' }} /><span>{TEN_LOP(l)}</span>
        </div>
      ))}
      {h1 < nLop && <div style={{ height: (nLop - h1) * caoPhu }} />}
    </>
  ), [lopTren, h0, h1, caoPhu, chon]);

  const hangLop = useMemo(() => (
    <>
      {h0 > 0 && <div style={{ height: h0 * caoPhu }} />}
      {lopTren.slice(h0, h1).map((l) => (
        <div key={l.id} className="ranh ranh-phu" onPointerDown={(e) => { if (e.target === e.currentTarget) { S.current.datChon(null); tuaTheoChuot(e); } }}>
          {trongCua(l.batDau, l.ketThuc) && (
            <div
              className={`khoi-tl ${l.loai}${l.an ? ' an' : ''}`}
              aria-selected={l.id === chon}
              style={{ left: x(l.batDau), width: Math.max(4, x(l.ketThuc - l.batDau)) }}
              onPointerDown={(e) => keoLop(e, l, 'giua')}
              data-goi-y={`${TEN_LOP(l)} · ${tgChinhXac(l.batDau)} – ${tgChinhXac(l.ketThuc)}`}
            >
              {l.loai === 'chu' && l.chuDong ? Icon.chu(11) : l.hoatHinh ? Icon.chuyenCanh(11) : null}{l.sauNguoi ? Icon.nguoi(11) : null}<span>{TEN_LOP(l)}</span>
              {l.khoa?.map((kh) => <b key={kh.t} className="khoa-tl" style={{ left: x(kh.t) }} aria-hidden />)}
              <i className="mep trai" onPointerDown={(e) => keoLop(e, l, 'trai')} />
              <i className="mep phai" onPointerDown={(e) => keoLop(e, l, 'phai')} />
            </div>
          )}
        </div>
      ))}
      {h1 < nLop && <div style={{ height: (nLop - h1) * caoPhu }} />}
    </>
  ), [lopTren, h0, h1, caoPhu, chon, pps, winA, winB]);

  const hangVideoPhu = useMemo(() => (duAn.videoPhu.length > 0 ? (
    <div className="ranh ranh-phu" onPointerDown={(e) => { if (e.target === e.currentTarget) { S.current.datChon(null); tuaTheoChuot(e); } }}>
      {duAn.videoPhu.map((v) => (
        <div
          key={v.id}
          className={`khoi-tl video-phu${v.an ? ' an' : ''}`}
          aria-selected={v.id === chon}
          style={{ left: x(v.batDau), width: Math.max(4, x(hetVideoPhu(v) - v.batDau)) }}
          onPointerDown={(e) => keoVp(e, v, 'giua')}
          data-goi-y={`${v.ten || 'Video phủ'} · ${tgChinhXac(v.batDau)} – ${tgChinhXac(hetVideoPhu(v))}${v.vua === 'khung' ? ' · khung nhỏ' : ''}${v.khoaMau ? ' · tách phông' : ''}`}
        >
          {Icon.anh(11)}<span>{v.ten || 'Video phủ'}</span>
          <i className="mep trai" onPointerDown={(e) => keoVp(e, v, 'trai')} />
          <i className="mep phai" onPointerDown={(e) => keoVp(e, v, 'phai')} />
        </div>
      ))}
    </div>
  ) : null), [duAn.videoPhu, chon, pps]);

  const vachThuoc = useMemo(() => {
    const ra: React.ReactNode[] = [];
    for (let sg = Math.floor(t0 / buoc) * buoc; sg <= Math.min(dai, t1); sg += buoc) {
      ra.push(<span key={`v${sg}`} className="vach lon" style={{ left: x(sg) }} />, <span key={`s${sg}`} className="so-tg" style={{ left: x(sg) }}>{tenVach(sg, buoc)}</span>);
      const nho = buoc / 5;
      if (nho * pps >= 8) for (let n = 1; n < 5; n += 1) ra.push(<span key={`n${sg}-${n}`} className="vach" style={{ left: x(sg + n * nho) }} />);
    }
    return ra;
  }, [buoc, pps, winA, winB, dai]);

  const mocThuoc = useMemo(() => duAn.danhDau.map((d) => (
    <span
      key={d.t}
      className={`moc-dd ${d.loai}`}
      style={{ left: x(d.t) }}
      data-goi-y={`${d.ten || (d.loai === 'tay' ? 'Mốc' : d.loai === 'downbeat' ? 'Phách mạnh' : 'Nhịp')} ${tgChinhXac(d.t)} — nhấp đúp để xoá`}
      onPointerDown={(e) => { e.stopPropagation(); S.current.tua(d.t); }}
      onDoubleClick={(e) => { e.stopPropagation(); S.current.thucHien({ loai: 'xoaDanhDau', t: d.t, saiSo: 0.001 }); }}
    />
  )), [duAn.danhDau, pps]);
  const vachMoc = useMemo(() => (['tay', 'beat', 'downbeat'] as const).map((loai) => (
    <VachGop key={loai} lop={loai} ds={duAn.danhDau.filter((d) => d.loai === loai).map((d) => x(d.t))} tu={winA} den={winB} />
  )), [duAn.danhDau, pps, winA, winB]);

  // Clip trong cửa sổ ngang: [c0, c1). `dauClip` tăng dần ⇒ dò một lượt, dừng khi qua mép phải.
  let c0 = 0;
  while (c0 < chuoi.length - 1 && dauClip[c0 + 1] * pps < winA - 50) c0 += 1;
  let c1 = c0;
  while (c1 < chuoi.length && dauClip[c1] * pps <= winB + 50) c1 += 1;
  const idDangKeo = keoClip?.id ?? null;
  const khoiClip = useMemo(() => chuoi.slice(c0, c1).map((c, k0) => {
    const i = c0 + k0;
    const l = x(dauClip[i]);
    const w = Math.max(6, x(daiClip(c)));
    const tl = tuLieuCua(c);
    const da = tl?.daiAnh;
    // Dải ảnh: ô cao bằng rãnh, chỉ dựng ô trong cửa sổ ngang.
    const o: React.ReactNode[] = [];
    if (da) {
      const caoO = CAO_VIDEO - 8;
      const rongO = (da.rongO / da.caoO) * caoO;
      const k0o = Math.max(0, Math.floor((winA - l) / rongO));
      const k1o = Math.min(Math.ceil(w / rongO), Math.ceil((winB - l) / rongO) + 1);
      const nt = taoNguonTai(c);
      for (let k = k0o; k < k1o; k += 1) {
        const tn = nt(((k + 0.5) * rongO) / pps);
        const n = Math.min(da.soAnh - 1, Math.max(0, Math.floor(tn / da.buoc)));
        o.push(
          <span
            key={k}
            className="o-dai"
            style={{
              left: k * rongO, width: rongO, height: caoO,
              backgroundImage: `url("${da.url}")`,
              backgroundSize: `${da.cot * rongO}px ${da.hang * caoO}px`,
              backgroundPosition: `${-(n % da.cot) * rongO}px ${-Math.floor(n / da.cot) * caoO}px`,
            }}
          />,
        );
      }
    }
    const nhan = c.nguon ? tenNguon(c.nguon) : 'Video chính';
    return (
      <div
        key={c.id}
        className={`khoi-clip${c.nguon ? ' khac' : ''}${idDangKeo === c.id ? ' dang-keo' : ''}`}
        aria-selected={c.id === chon}
        style={{ left: l, width: w }}
        onPointerDown={(e) => keoClipF(e, i, 'giua')}
        data-goi-y={`${nhan} · nguồn ${tgChinhXac(c.a)}–${tgChinhXac(c.b)} · kéo để đổi chỗ, kéo mép để cắt`}
      >
        <div className="dai-anh">{o}</div>
        <span className="ten-clip">{w < RONG_CO_NHAN ? null : <>{c.chuyen ? <span className="the-clip">{Icon.chuyenCanh(10)}</span> : null}{(c.toc ?? 1) !== 1 || c.duongCong ? <span className="the-clip so">{c.duongCong ? 'cong ' : ''}{(c.toc ?? 1).toString().replace('.', ',')}×</span> : null}{nhan}{tl?.tienDoProxy != null ? ` · proxy ${tl.tienDoProxy}%` : ''}</>}</span>
        <i className="mep trai" onPointerDown={(e) => keoClipF(e, i, 'trai')} />
        <i className="mep phai" onPointerDown={(e) => keoClipF(e, i, 'phai')} />
      </div>
    );
  }), [chuoi, dauClip, c0, c1, pps, winA, winB, chon, idDangKeo, tuLieuCua, tenNguon]);

  const ranhAm = duAn.amThanh.ranh;
  const khoiAm = useMemo(() => chuoi.slice(c0, c1).map((c, k0) => (
    <div key={c.id} className={`khoi-am ${ranhAm === 'tat' || c.tat ? 'tat' : c.nguon ? 'viet' : ranhAm === 'viGoc' ? 'goc' : 'viet'}`} style={{ left: x(dauClip[c0 + k0]), width: Math.max(4, x(daiClip(c))) }}>
      <DuongAmLuong id={c.id} kf={c.kfAm} dai={daiClip(c)} chon={c.id === chon} thucHien={(l, k) => S.current.thucHien(l, k)} />
    </div>
  )), [chuoi, dauClip, c0, c1, pps, ranhAm, chon]);
  const choNoi = useMemo(() => <VachGop lop="noi" ds={dauClip.slice(Math.max(1, c0), c1 + 1).map((sg) => x(sg))} tu={winA} den={winB} />, [dauClip, c0, c1, pps, winA, winB]);

  const hangPhuDe = (ds: CauTg[], lop: 'viet' | 'goc') => (ds.length > 0 ? (
    <div className="ranh" onPointerDown={tuaTheoChuot}>
      {ds.filter((c) => c.ketThuc >= t0 && c.batDau <= t1).map((c) => (
        <div key={`${c.batDau}-${c.ketThuc}`} className={`cau-tl ${lop}`} style={{ left: x(c.batDau), width: Math.max(2, x(c.ketThuc - c.batDau) - 1) }} data-goi-y={c.chu}>{c.chu}</div>
      ))}
    </div>
  ) : null);
  const hangPdVi = useMemo(() => hangPhuDe(cauVi, 'viet'), [cauVi, pps, winA, winB, buoc]);
  const hangPdGoc = useMemo(() => hangPhuDe(cauGoc, 'goc'), [cauGoc, pps, winA, winB, buoc]);

  const hangAmPhu = useMemo(() => (['nhac', 'sfx'] as const).filter((kieu) => duAn.amPhu.some((m) => m.kieu === kieu)).map((kieu) => (
    <div key={kieu} className="ranh" data-ranh={`r-${kieu}`} onPointerDown={(e) => { if (e.target === e.currentTarget) { S.current.datChon(null); tuaTheoChuot(e); } }}>
      {duAn.amPhu.filter((m) => m.kieu === kieu).map((m) => (
        <div
          key={m.id}
          className={`khoi-tl am-phu ${kieu}`}
          aria-selected={m.id === chon}
          style={{ left: x(m.batDau), width: Math.max(4, x(m.ketThuc - m.batDau)) }}
          onPointerDown={(e) => keoAm(e, m, 'giua')}
          data-goi-y={`${m.ten} · ${tgChinhXac(m.batDau)} – ${tgChinhXac(m.ketThuc)}${m.lapLai ? ' · lặp' : ''}`}
        >
          {kieu === 'nhac' ? Icon.nhac(11) : Icon.loa(11)}<span>{m.ten}</span>
          <DuongAmLuong id={m.id} kf={m.kfAm} kfTu={m.kfTuDong} dai={m.ketThuc - m.batDau} chon={m.id === chon} thucHien={(l, k) => S.current.thucHien(l, k)} />
          <i className="mep trai" onPointerDown={(e) => keoAm(e, m, 'trai')} />
          <i className="mep phai" onPointerDown={(e) => keoAm(e, m, 'phai')} />
        </div>
      ))}
    </div>
  )), [duAn.amPhu, chon, pps]);

  return (
    <section className={`dong-tg${gon ? ' gon' : ''}`} aria-label="Dòng thời gian">
      <div className="cong-cu-tl">
        <span className="ui04-nhan-vung ui04-chi">Dòng thời gian</span>
        <button className="nut trong nho" data-goi-y="Tách clip tại đầu phát (S hoặc ⌘B)" onClick={() => thucHien({ loai: 'catTai', t })}>{Icon.keo(13)} Tách</button>
        <button className="nut trong nho" data-goi-y="Bỏ phần trước đầu phát (Q)" onClick={() => thucHien({ loai: 'tachXoa', t, phia: 'truoc' })}>Cắt trước</button>
        <button className="nut trong nho" data-goi-y="Bỏ phần sau đầu phát (W)" onClick={() => thucHien({ loai: 'tachXoa', t, phia: 'sau' })}>Cắt sau</button>
        <button className="nut trong nho" disabled={!clipChon || chuoi.length < 2} data-goi-y="Xoá clip đang chọn, phần sau dồn lên (⌫)" onClick={() => { if (clipChon) { thucHien({ loai: 'xoaClip', id: clipChon.id }); datChon(null); } }}>{Icon.xoa(13)} Xoá clip</button>
        <span className="duong-ke" style={{ width: 1, height: 16 }} />
        <button className="nut trong nho" data-goi-y="Đặt mốc (M)" onClick={() => thucHien({ loai: 'themDanhDau', t })}>{Icon.moc(13)} Mốc</button>
        <button className="nut trong nho" aria-pressed={hit} data-goi-y="Hít vào đầu phát, mốc, chỗ nối clip, mép lớp (giữ ⌥ khi kéo để tạm tắt)" onClick={() => datHit(!hit)}>Hít</button>
        <ThanhKhoi duAn={duAn} chon={chon} datChon={datChon} thucHien={thucHien} io={io} t={t} />
        {io.vao !== null && <span className="goi-y so">Vào {tgChinhXac(io.vao)}{io.ra !== null ? ` · Ra ${tgChinhXac(io.ra)} — X để cắt bỏ` : ' — O đặt điểm ra'}</span>}
        <span className="gian" />
        <div className="zoom">
          <button className="nut trong nho vuong" aria-label="Thu nhỏ" onClick={() => doiZoom(zoom - 0.1)}>−</button>
          <input type="range" min={0} max={1000} value={Math.round(zoom * 1000)} onChange={(e) => doiZoom(Number(e.target.value) / 1000)} aria-label="Thu phóng timeline" />
          <button className="nut trong nho vuong" aria-label="Phóng to" onClick={() => doiZoom(zoom + 0.1)}>+</button>
          <button className="nut trong nho" onClick={() => doiZoom(0)} data-goi-y="Xem cả bản dựng">Vừa</button>
        </div>
      </div>

      <div className="dau-ranh" ref={dau}>
        <div className="o-thuoc">
          {soRanhPhu > 0 && (
            <button className="nut-gon" aria-pressed={gon} onClick={doiGon} data-goi-y={gon ? 'Mở rộng rãnh lớp phủ' : 'Thu gọn rãnh lớp phủ — nhóm video chính luôn ghim ở dưới'}>
              <span className="so">{soRanhPhu}</span> lớp phủ {gon ? Icon.xuong(10) : Icon.len(10)}
            </button>
          )}
        </div>
        {tenLopPhu}
        {duAn.videoPhu.length > 0 && (
          <div className="ten-ranh phu" data-goi-y="Video phủ"><i style={{ background: 'var(--clip-phu)' }} /><span>Video phủ</span></div>
        )}
        <TenRanhMulticam duAn={duAn} />
        <TenRanhKhoi duAn={duAn} />
        {tlTrong && <div className="ui04-tl-trong-dem" aria-hidden />}
        <div className="nhom-chinh">
          {ranhChinh.map((r) => (
            <div key={r.k} className={ui04 && r.kenh ? 'ten-ranh ui04-co-dai' : 'ten-ranh'} data-ranh={r.k} style={r.cao ? { height: r.cao } : undefined} data-goi-y={r.ten}>
              <i style={{ background: r.mau }} /><span>{r.ten}</span>
              {ui04 && r.kenh && <DaiKenhRanh kenh={r.kenh} duAn={duAn} thucHien={thucHien} coSolo={ranhChinh.filter((x) => x.kenh).length > 1} />}
            </div>
          ))}
        </div>
      </div>

      <div
        className="cuon-tl"
        ref={cuon}
        data-pps={pps}
        onScroll={(e) => {
          const el = e.currentTarget;
          datCuonX(el.scrollLeft);
          datHang0(Math.floor(el.scrollTop / caoPhu));
          if (dau.current) dau.current.scrollTop = el.scrollTop;
        }}
        onWheel={(e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); doiZoom(zoom - e.deltaY * 0.002); } }}
      >
        <div className="noi-tl" style={{ width: rongTong }}>
          <div className="thuoc" onPointerDown={tuaTheoChuot}>
            {vachThuoc}
            {mocThuoc}
          </div>

          <div className="nhom-phu">
            {tlTrong && (
              <div className="ui04-tl-trong" role="note">{chuoi.length === 0 ? 'Kéo clip vào đây để bắt đầu' : 'Kéo clip, chữ hoặc nhạc vào đây để bắt đầu'}</div>
            )}
            {hangLop}
            {hangVideoPhu}
            <HangMulticam duAn={duAn} pps={pps} tua={tua} thucHien={thucHien} />
            <HangKhoi duAn={duAn} pps={pps} chon={chon} datChon={datChon} tua={tua} thucHien={thucHien} />
          </div>
          <div className="nhom-chinh">
            <div className="ranh ranh-video" style={{ height: CAO_VIDEO }} onPointerDown={(e) => { if (e.target === e.currentTarget) { datChon(null); tuaTheoChuot(e); } }}>
              {khoiClip}
              {keoClip && (
                <div className="cho-tha" style={{ left: x(keoClip.viTri < chuoi.length ? dauClip[keoClip.viTri] : dai) }} />
              )}
            </div>
            {hangPdVi}
            {hangPdGoc}
            <div className="ranh ranh-am" style={{ height: CAO_RANH }} onPointerDown={tuaTheoChuot}>
              {khoiAm}
              <canvas className={`song-am ${duAn.amThanh.ranh === 'viGoc' ? 'goc' : 'viet'}`} ref={songCv} style={{ left: cuonX, width: rongNhin, height: CAO_RANH }} />
            </div>
            {hangAmPhu}
          </div>

          {choNoi}
          {ioA !== null && ioB !== null && <div className="moc-io" style={{ left: x(ioA), width: Math.max(1, x(ioB - ioA)), top: CAO_THUOC }} />}
          {io.vao !== null && io.ra === null && <div className="moc-io" style={{ left: x(io.vao), width: 1, top: CAO_THUOC }} />}
          {vachMoc}
          <div className="dau-phat" style={{ transform: `translateX(${x(t)}px)` }} />
        </div>
      </div>
    </section>
  );
}
