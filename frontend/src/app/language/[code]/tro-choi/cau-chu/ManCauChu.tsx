'use client';

/**
 * 🎣 GẤU CÂU CHỮ — bản web của `Modules/TroChoi/CauChu` (iOS). Cùng mã game `cau-chu`, cùng luật điểm với máy chủ
 * (`GAME_CTL['cau-chu']`: 10 + combo×2 (trần +10) + 5 câu nhanh (còn > 60% giờ) + 15 cá vàng ⇒ tối đa 40/câu; qua chặng k +20×k).
 *
 * Động cơ: một đối tượng `E` trong ref, `requestAnimationFrame` gọi `buoc(dt)`; vị trí cá / lưỡi câu / dây ghi THẲNG vào DOM
 * mỗi khung (không setState mỗi khung). React chỉ dựng lại khi HUD, đề hoặc danh sách cá đổi.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Gau, { type TamTrangGau } from '../Gau';
import { ChuNhat, noi, imTieng, tieng } from '../Chung';
import {
  SinhSo, TEN_CHU, anhTu, chonMoi, coKanji, docSoNho, ghiTraLoi, maVanMoi, xepTheoSoNho,
  type MucTroChoi, type NnGame,
} from '../khung';
import type { ManProps } from '../TrangGame';
import s from './cauchu.module.css';
import { useTranslation } from '@/context/LocaleContext';
import { CHU } from '../chu';
import { chuLuc } from '../../../chuLuc';

type TrangThaiCa = 'boi' | 'cuon' | 'giay' | 'tron' | 'sang';
type Ca = {
  id: number; muc: MucTroChoi; chinh: string; phu?: string; nhat: boolean; rong: number; cao: number;
  x: number; y: number; yGoc: number; v: number; mau: number; laDich: boolean; vang: boolean; pha: number; hien: number;
  tt: TrangThaiCa; tg: number; tuX: number; tuY: number; daBan: boolean;
};
type Day = { k: 'nghi' } | { k: 'tha'; id: number } | { k: 'cuon'; id: number } | { k: 'dut'; t: number };
type Cau = { muc: MucTroChoi; vang: boolean; so: number };
type Hud = {
  pha: 'dem' | 'choi' | 'chuyen' | 'ket'; dem: number; diem: number; tim: number; combo: number; chang: number; giay: number;
  cau: Cau | null; lo: boolean; bao: string | null; gau: TamTrangGau; tienChang: number; gio: number; tamDung: boolean;
};
type HieuUng = { id: number; loai: 'chu' | 'nuoc' | 'gon'; x: number; y: number; chu?: string; mau?: string };

const MAU_CA = 6;

/** Cảnh hồ (trang trí thuần CSS/SVG) — dùng cho cả sảnh lẫn màn chơi. */
export function CanhHo({ children, className, canhRef }: { children?: ReactNode; className?: string; canhRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div className={`${s.canh} ${className ?? ''}`} ref={canhRef}>
      <div className={s.troi}>
        <div className={s.matTroi} />
        <div className={`${s.may} ${s.may1}`} /><div className={`${s.may} ${s.may2}`} /><div className={`${s.may} ${s.may3}`} />
        <i className={s.sao} style={{ left: '12%', top: '18%' }} /><i className={s.sao} style={{ left: '31%', top: '9%' }} />
        <i className={s.sao} style={{ left: '58%', top: '22%' }} /><i className={s.sao} style={{ left: '77%', top: '8%' }} />
        <i className={s.sao} style={{ left: '90%', top: '30%' }} /><i className={s.sao} style={{ left: '45%', top: '34%' }} />
        <svg className={s.nui} viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden>
          <path className={s.nuiXa} d="M0 200 L0 150 Q120 110 230 140 Q330 60 420 40 L455 52 L490 40 Q590 70 690 140 Q820 100 1000 150 L1000 200 Z" />
          <path className={s.nuiTuyet} d="M346 66 L374 54 L420 40 L455 52 L490 40 L540 57.5 L570 70 L548 72 L528 62 L505 78 L482 64 L455 82 L430 66 L408 80 L388 66 L366 74 Z" />
          <path className={s.nuiGan} d="M0 200 L0 172 Q150 140 300 174 Q480 150 640 178 Q820 150 1000 172 L1000 200 Z" />
        </svg>
        <svg className={s.torii} viewBox="0 0 80 70" aria-hidden>
          <path d="M4 12 Q40 2 76 12 L74 19 Q40 10 6 19 Z" /><rect x="10" y="24" width="60" height="5" rx="1" />
          <rect x="17" y="14" width="6" height="56" /><rect x="57" y="14" width="6" height="56" />
        </svg>
      </div>
      <div className={s.nuoc}>
        <svg className={s.song} viewBox="0 0 1200 24" preserveAspectRatio="none" aria-hidden>
          <path d="M0 12 Q50 0 100 12 T200 12 T300 12 T400 12 T500 12 T600 12 T700 12 T800 12 T900 12 T1000 12 T1100 12 T1200 12 V24 H0 Z" />
        </svg>
        <div className={s.tia} />
        {[8, 22, 37, 55, 71, 88].map((l, i) => <i key={l} className={s.bot} style={{ left: `${l}%`, animationDelay: `${i * 1.3}s`, animationDuration: `${6 + (i % 3) * 2}s` }} />)}
        <svg className={s.rong} viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden>
          {[40, 150, 310, 520, 700, 860, 950].map((x, i) => (
            <path key={x} className={s.rongLa} style={{ animationDelay: `${i * 0.4}s` }} d={`M${x} 120 Q${x - 14} ${80 - (i % 3) * 14} ${x + 4} ${50 - (i % 3) * 16} Q${x + 18} ${84 - (i % 2) * 10} ${x + 10} 120 Z`} />
          ))}
          <path className={s.day} d="M0 120 L0 104 Q200 90 420 106 Q640 92 820 104 Q920 96 1000 104 L1000 120 Z" />
        </svg>
      </div>
      <div className={s.ben}>
        <i /><i /><i />
      </div>
      {children}
    </div>
  );
}

function CaTrangTri({ x, y, chu, mau, trai }: { x: string; y: string; chu: string; mau: number; trai?: boolean }) {
  return (
    <div className={`${s.ca} ${s.caTinh}`} data-mau={mau} data-dir={trai ? 'l' : 'r'} style={{ left: x, top: y }}>
      <div className={s.caThan}><i className={s.caDuoi} /><i className={s.caVay} /><i className={s.caMat} /></div>
      <div className={s.caChu}><b>{chu}</b></div>
    </div>
  );
}

/** Ảnh xem thử ở sảnh. */
const CA_XEM_THU: Record<NnGame, [string, string, string]> = { ja: ['さかな', '学生', 'ねこ'], zh: ['鱼', '学生', '猫'], en: ['fish', 'student', 'cat'] };
export function CanhHoXemThu({ nn = 'ja' }: { nn?: NnGame }) {
  const [a, b, c] = CA_XEM_THU[nn];
  return (
    <CanhHo className={s.canhSanh}>
      <div className={s.gauSanh}><Gau phuKien="non" tamTrang="vui" size={104} /></div>
      <CaTrangTri x="46%" y="52%" chu={a} mau={1} />
      <CaTrangTri x="70%" y="72%" chu={b} mau={3} trai />
      <CaTrangTri x="24%" y="78%" chu={c} mau={5} />
    </CanhHo>
  );
}

export default function ManCauChu({ nn, luaChon, de: deGoc, onXong, onThoat }: ManProps) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const de = deGoc as MucTroChoi[];
  const tinhGio = luaChon.cheDo !== 'vuot-chang';
  const cach = luaChon.cachHien;
  const canhRef = useRef<HTMLDivElement>(null);
  const caEls = useRef(new Map<number, HTMLDivElement>());
  const mocEl = useRef<HTMLDivElement>(null);
  const dayEl = useRef<SVGPathElement>(null);
  const canEl = useRef<SVGPathElement>(null);
  const gioEl = useRef<HTMLDivElement>(null);
  const [dsCa, setDsCa] = useState<Ca[]>([]);
  const [hieuUng, setHieuUng] = useState<HieuUng[]>([]);
  const [gio, setGio] = useState<MucTroChoi[]>([]);
  const [hud, setHud] = useState<Hud>({ pha: 'dem', dem: 3, diem: 0, tim: 3, combo: 0, chang: 1, giay: 60, cau: null, lo: false, bao: null, gau: 'cho', tienChang: 0, gio: 0, tamDung: false });
  const xongRef = useRef(onXong); xongRef.current = onXong;

  // Động cơ — dựng một lần cho mỗi ván.
  const E = useRef<ReturnType<typeof taoDongCo> | null>(null);

  function taoDongCo() {
    const seed = SinhSo.seedMoi();
    const rng = new SinhSo(seed);
    return {
      rng, w: 800, h: 600, t: 0, pha: 'dem' as Hud['pha'], dem: 3, tgChoi: 0, chang: 1, cauTrongChang: 0, tim: 3, diem: 0, combo: 0, comboMax: 0,
      dung: 0, sai: 0, changQua: 0, de: xepTheoSoNho(de, docSoNho(nn), rng), kho: de, viTri: 0, ca: [] as Ca[], day: { k: 'nghi' } as Day,
      mocX: 0, mocY: 0, conGio: 1, tongGio: 10, choCauMoi: 0, cau: null as Cau | null, hetLuc: 0, tuSai: [] as MucTroChoi[], tuDung: [] as MucTroChoi[],
      idKe: 1, soCau: 0, giuGau: 0, giuBao: 0, gau: 'cho' as TamTrangGau, bao: null as string | null, lo: false, tamDung: false, daXong: false, ly: '',
      giayHien: 60, maVan: maVanMoi(), hieuUngId: 1,
    };
  }

  const dongBo = useCallback(() => {
    const e = E.current; if (!e) return;
    setHud({
      pha: e.pha, dem: Math.max(1, Math.ceil(e.dem)), diem: e.diem, tim: e.tim, combo: e.combo, chang: e.chang, giay: e.giayHien, cau: e.cau, lo: e.lo,
      bao: e.bao, gau: e.gau, tienChang: tinhGio ? 0 : Math.min(1, e.cauTrongChang / (4 + e.chang)), gio: e.dung, tamDung: e.tamDung,
    });
  }, [tinhGio]);

  const them = useCallback((h: Omit<HieuUng, 'id'>) => {
    const e = E.current; if (!e) return;
    const id = e.hieuUngId++;
    setHieuUng((a) => [...a, { ...h, id }]);
    window.setTimeout(() => setHieuUng((a) => a.filter((x) => x.id !== id)), h.loai === 'chu' ? 1300 : 800);
  }, []);

  useEffect(() => {
    const e = taoDongCo();
    E.current = e;
    const canh = canhRef.current!;
    const doKichThuoc = () => { const r = canh.getBoundingClientRect(); e.w = r.width; e.h = r.height; };
    doKichThuoc();
    const ro = new ResizeObserver(doKichThuoc);
    ro.observe(canh);

    // ── Hình học ──
    const matY = () => e.h * 0.36;
    const dauCan = () => ({ x: e.w * (lon() ? 0.36 : 0.3) + (lon() ? 40 : 26), y: matY() - Math.min(120, e.h * 0.17) });
    const tayCan = () => ({ x: Math.max(86, e.w * 0.11 + 40), y: matY() - 36 });
    const mocNghi = () => ({ x: dauCan().x + 6, y: matY() + 26 + Math.sin(e.t * 2.2) * 3 });
    const dayNuoc = () => e.h - 58;
    const lon = () => e.w >= 700;
    const tiLe = () => Math.min(2.2, Math.max(1, e.w / 390));

    // ── Luật (khớp DongCoCauChuCTL) ──
    const canChang = () => 4 + e.chang;
    const soCa = () => (tinhGio ? 3 + Math.min(3, Math.floor(e.tgChoi / 15)) : Math.min(6, 3 + Math.floor(e.chang / 2)));
    const tocDo = () => (tinhGio ? 34 + Math.min(1, e.tgChoi / 60) * 34 : Math.min(84, 30 + 7 * (e.chang - 1))) * (0.7 + 0.3 * tiLe());
    const gioMotCau = () => (tinhGio ? 10 - 3.5 * Math.min(1, e.tgChoi / 60) : Math.max(5.5, 11.5 - 0.75 * (e.chang - 1)));
    // Từ khó ⇒ cá vàng: Nhật kana ≥ 5 hoặc chữ ≥ 4 · Trung ≥ 3 chữ · Anh ≥ 9 chữ cái.
    const kho = (m: MucTroChoi) => (nn === 'ja' ? m.doc.length >= 5 || m.chu.length >= 4 : nn === 'zh' ? m.chu.length >= 3 : m.chu.length >= 9);

    const bao = (c: string, giu: number) => { e.bao = c; e.giuBao = giu; };
    const datGau = (g: TamTrangGau, giu: number) => { e.gau = g; e.giuGau = giu; };
    const capDs = () => setDsCa(e.ca.slice());

    const ke = (): MucTroChoi => {
      if (e.viTri >= e.de.length) { e.de = xepTheoSoNho(e.kho, docSoNho(nn), e.rng); e.viTri = 0; }
      return e.de[e.viTri++]!;
    };

    const nhan = (m: MucTroChoi): { chinh: string; phu?: string; nhat: boolean } =>
      (cach === 'nghia' ? { chinh: m.chu, phu: luaChon.kana && nn !== 'en' && coKanji(m.chu) ? m.doc : undefined, nhat: true } : { chinh: m.nghia, nhat: false });

    const doRong = (n: ReturnType<typeof nhan>) => {
      const co = n.nhat ? (lon() ? 25 : 20) : (lon() ? 17 : 15);
      // Chữ La-tinh (tiếng Anh) hẹp hơn chữ Nhật/Hán.
      const chinh = n.nhat && nn !== 'en' ? n.chinh.length * co : n.chinh.length * (n.nhat ? co * 0.62 : co * 0.56);
      const phu = n.phu ? n.phu.length * 12 : 0;
      return Math.min(Math.max(chinh, phu) + (lon() ? 72 : 58), Math.min(e.w * 0.66, n.nhat ? 420 : 300));
    };

    function cauMoi() {
      if (!e.de.length) return;
      const dich = ke();
      const vang = (kho(dich) && e.rng.so() < 0.45) || e.rng.so() < 0.06;
      e.soCau += 1;
      e.cau = { muc: dich, vang, so: e.soCau };
      e.lo = false;
      e.tongGio = gioMotCau() * (vang ? 1.15 : 1);
      e.conGio = 1;
      for (const c of e.ca) if (c.tt === 'boi' || c.tt === 'sang') { c.tt = 'tron'; c.v = (c.v >= 0 ? 1 : -1) * 460; }
      const n = Math.min(soCa(), Math.max(2, e.kho.length));
      const chon = e.rng.xao([dich, ...chonMoi(dich, e.kho, n - 1, e.rng)]);
      const tren = matY() + (lon() ? 84 : 70), duoi = dayNuoc() - 30;
      const buocLan = (duoi - tren) / Math.max(1, chon.length - 1);
      const lan = e.rng.xao(chon.map((_, i) => i));
      chon.forEach((m, k) => {
        const nh = nhan(m);
        const rong = doRong(nh);
        const y = chon.length === 1 ? (tren + duoi) / 2 : tren + lan[k]! * buocLan;
        const x = Math.min(Math.max(rong * 0.6 + 8, (0.14 + 0.72 * e.rng.so()) * e.w), e.w - rong * 0.6 - 8);
        const laDich = m.k === dich.k;
        const v = (e.rng.so() < 0.5 ? -1 : 1) * tocDo() * (0.8 + e.rng.so() * 0.4) * (laDich && vang ? 1.25 : 1);
        e.ca.push({
          id: e.idKe++, muc: m, ...nh, rong, cao: lon() ? 66 : 56, x, y, yGoc: y, v, mau: e.rng.nguyen(MAU_CA), laDich, vang: laDich && vang,
          pha: e.rng.so() * 6, hien: 0, tt: 'boi', tg: 0, tuX: 0, tuY: 0, daBan: false,
        });
      });
      capDs();
      if (cach !== 'chu') noi(dich);
      if (vang) bao(chuLuc(CHU).caVang, 1.3);
      dongBo();
    }

    function trung(c: Ca) {
      const cau = e.cau!;
      const diem = 10 + Math.min(10, e.combo * 2) + (e.conGio > 0.6 ? 5 : 0) + (c.vang ? 15 : 0);
      e.combo += 1; e.comboMax = Math.max(e.comboMax, e.combo);
      e.diem += diem; e.dung += 1; e.cauTrongChang += 1;
      e.tuDung.push(cau.muc);
      const hop = ghiTraLoi(nn, cau.muc.k, true);
      c.tt = 'cuon'; c.tg = 0; c.tuX = c.x; c.tuY = c.y;
      e.day = { k: 'cuon', id: c.id };
      e.lo = true;
      tieng.dung(e.combo);
      datGau(e.combo >= 5 ? 'wow' : 'vui', 1);
      them({ loai: 'chu', x: c.x, y: c.y - 30, chu: `+${diem}${e.combo >= 3 ? ` · ×${e.combo}` : ''}`, mau: c.vang ? 'vang' : 'tot' });
      bao(`${cau.muc.chu}${nn !== 'en' && coKanji(cau.muc.chu) ? `（${cau.muc.doc}）` : ''} = ${cau.muc.nghia}${hop >= 3 ? chuLuc(CHU).nhoKha : ''}`, 1.2);
      if (cach === 'chu') noi(cau.muc);
      setGio((g) => [...g.slice(-11), cau.muc]);
      e.choCauMoi = 0.95;
      dongBo();
    }

    function matLuot(c: Ca | null, ly: string) {
      const cau = e.cau; if (!cau) return;
      e.sai += 1; e.combo = 0;
      e.tuSai.push(cau.muc);
      ghiTraLoi(nn, cau.muc.k, false);
      // Gặp lại ngay trong ván: chèn sau 3 từ nữa.
      e.de.splice(Math.min(e.de.length, e.viTri + 3), 0, cau.muc);
      if (!tinhGio) e.tim -= 1;
      if (c) { c.tt = 'giay'; c.tg = 0; }
      const dung = e.ca.find((x) => x.laDich && x.tt === 'boi');
      if (dung) dung.tt = 'sang';
      e.day = { k: 'dut', t: 0 };
      e.lo = true;
      tieng.sai();
      datGau('buon', 1.6);
      bao(chuLuc(CHU).dapAn(ly, cau.muc.chu, nn !== 'en' && coKanji(cau.muc.chu) ? `（${cau.muc.doc}）` : '', cau.muc.nghia), 2.2);
      noi(cau.muc);
      e.choCauMoi = tinhGio ? 1.7 : 2.1;
      dongBo();
    }

    function ket(ly: string) {
      if (e.pha === 'ket') return;
      e.pha = 'ket'; e.ly = ly; e.hetLuc = 1.2;
      bao(ly, 3);
      dongBo();
    }

    function xong() {
      if (e.daXong) return;
      e.daXong = true;
      imTieng();
      xongRef.current({
        game: 'cau-chu', nn, cheDo: luaChon.cheDo, diem: e.diem, dung: e.dung, sai: e.sai, chang: e.changQua,
        thoiGianMs: tinhGio ? Math.min(60_000, e.tgChoi * 1000) : e.tgChoi * 1000, comboMax: e.comboMax, tuSai: e.tuSai, tuDung: e.tuDung, maVan: e.maVan, ly: e.ly,
      });
    }

    function buoc(dt: number) {
      e.t += dt;
      if (e.giuGau > 0) { e.giuGau -= dt; if (e.giuGau <= 0) { e.gau = 'cho'; dongBo(); } }
      if (e.giuBao > 0) { e.giuBao -= dt; if (e.giuBao <= 0) { e.bao = null; dongBo(); } }

      // ── Cá ──
      let doiDs = false;
      for (const c of e.ca) {
        c.hien = Math.min(1, c.hien + dt * 3.5);
        if (c.tt === 'boi' || c.tt === 'sang') {
          const biNham = e.day.k === 'tha' && e.day.id === c.id;
          c.x += c.v * dt * (biNham ? 0.25 : c.tt === 'sang' ? 0.3 : 1);
          const le = c.rong * 0.55 + 6;
          if (c.x < le) { c.x = le; c.v = Math.abs(c.v); }
          if (c.x > e.w - le) { c.x = e.w - le; c.v = -Math.abs(c.v); }
          c.y = c.yGoc + Math.sin(e.t * 1.6 + c.pha) * 6;
        } else if (c.tt === 'tron') {
          c.x += c.v * dt; c.hien = Math.max(0, c.hien - dt * 2.2);
        } else if (c.tt === 'giay') {
          c.tg += dt; c.x += Math.sin(c.tg * 60) * 3;
          if (c.tg > 0.55) { c.tt = 'tron'; c.v = (c.v >= 0 ? 1 : -1) * 460; }
        } else if (c.tt === 'cuon') {
          c.tg += dt / 0.75;
          const dc = dauCan(), gio_ = { x: tayCan().x + 34, y: matY() - 22 };
          if (c.tg < 0.55) {
            const k = c.tg / 0.55, kk = 1 - (1 - k) * (1 - k);
            c.x = c.tuX + (dc.x - c.tuX) * kk; c.y = c.tuY + (matY() - 30 - c.tuY) * kk;
            if (!c.daBan && c.y < matY() + 10) { c.daBan = true; tieng.nuoc(); them({ loai: 'nuoc', x: c.x, y: matY() }); them({ loai: 'gon', x: c.x, y: matY() }); }
          } else {
            const k = Math.min(1, (c.tg - 0.55) / 0.45);
            c.x = dc.x + (gio_.x - dc.x) * k; c.y = matY() - 30 + (gio_.y - (matY() - 30)) * k - Math.sin(k * Math.PI) * 70;
            c.hien = 1 - k * 0.75;
          }
          e.mocX = c.x; e.mocY = c.y;
        }
      }
      const truoc = e.ca.length;
      e.ca = e.ca.filter((c) => !((c.tt === 'tron' && (c.x < -c.rong || c.x > e.w + c.rong || c.hien <= 0)) || (c.tt === 'cuon' && c.tg >= 1)));
      if (e.ca.length !== truoc) doiDs = true;

      // ── Dây câu ──
      const nghi = mocNghi();
      if (e.day.k === 'tha') {
        const dayId = e.day.id;
        const c = e.ca.find((x) => x.id === dayId);
        if (!c || (c.tt !== 'boi' && c.tt !== 'sang')) e.day = { k: 'nghi' };
        else {
          const dx = c.x - e.mocX, dy = c.y - e.mocY, d = Math.hypot(dx, dy), di = 1250 * tiLe() * 0.7 * dt;
          if (d <= Math.max(14, di)) {
            e.mocX = c.x; e.mocY = c.y;
            if (c.laDich) trung(c); else matLuot(c, chuLuc(CHU).nhamCa);
          } else { e.mocX += (dx / d) * di; e.mocY += (dy / d) * di; }
        }
      } else if (e.day.k === 'cuon') {
        const dayId = e.day.id;
        if (!e.ca.some((x) => x.id === dayId)) e.day = { k: 'nghi' };
      } else if (e.day.k === 'dut') {
        e.day.t += dt;
        e.mocX += (nghi.x - e.mocX) * Math.min(1, dt * 5); e.mocY += (nghi.y - e.mocY) * Math.min(1, dt * 5);
        if (e.day.t > 0.6) e.day = { k: 'nghi' };
      } else {
        e.mocX += (nghi.x - e.mocX) * Math.min(1, dt * 8); e.mocY += (nghi.y - e.mocY) * Math.min(1, dt * 8);
      }
      if (doiDs) capDs();

      // ── Pha ──
      if (e.pha === 'dem') {
        const n = Math.ceil(e.dem);
        e.dem -= dt;
        if (e.dem <= 0) { e.pha = 'choi'; tieng.cham(); cauMoi(); } else if (Math.ceil(e.dem) !== n) { tieng.cham(); dongBo(); }
        return;
      }
      if (e.pha === 'ket') { e.hetLuc -= dt; if (e.hetLuc <= 0) xong(); return; }
      if (e.pha === 'chuyen') {
        e.hetLuc -= dt;
        if (e.hetLuc <= 0) { e.chang += 1; e.cauTrongChang = 0; e.pha = 'choi'; cauMoi(); }
        return;
      }
      e.tgChoi += dt;
      if (tinhGio) {
        const con = Math.max(0, 60 - e.tgChoi);
        if (Math.ceil(con) !== e.giayHien) { e.giayHien = Math.ceil(con); if (e.giayHien <= 5 && e.giayHien > 0) tieng.cham(); dongBo(); }
        if (con <= 0) { ket(chuLuc(CHU).hetGio); return; }
      }
      if (e.choCauMoi > 0) {
        e.choCauMoi -= dt;
        if (e.choCauMoi <= 0) {
          if (!tinhGio && e.tim <= 0) { ket(chuLuc(CHU).hetTim); return; }
          if (!tinhGio && e.cauTrongChang >= canChang()) {
            e.changQua = e.chang; e.diem += 20 * e.chang;
            if (e.chang % 3 === 0) e.tim = Math.min(3, e.tim + 1);
            e.pha = 'chuyen'; e.hetLuc = 1.9; e.cau = null;
            for (const c of e.ca) { c.tt = 'tron'; c.v = (c.v >= 0 ? 1 : -1) * 460; }
            tieng.qua(); datGau('wow', 1.8);
            dongBo();
          } else cauMoi();
        }
        return;
      }
      if (e.cau && e.day.k === 'nghi') {
        e.conGio = Math.max(0, e.conGio - dt / e.tongGio);
        if (e.conGio <= 0) matLuot(null, chuLuc(CHU).caChan);
      }
    }

    function ve() {
      for (const c of e.ca) {
        const el = caEls.current.get(c.id); if (!el) continue;
        const sc = c.tt === 'cuon' ? c.hien : 0.6 + 0.4 * c.hien;
        el.style.transform = `translate3d(${(c.x - c.rong / 2).toFixed(1)}px, ${(c.y - c.cao / 2).toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
        el.style.opacity = c.tt === 'cuon' ? '1' : String(Math.min(1, c.hien * 1.4));
        const dir = c.tt === 'cuon' ? 'u' : c.v >= 0 ? 'r' : 'l';
        if (el.dataset.dir !== dir) el.dataset.dir = dir;
        if (el.dataset.tt !== c.tt) el.dataset.tt = c.tt;
      }
      if (mocEl.current) {
        mocEl.current.style.transform = `translate3d(${(e.mocX - 9).toFixed(1)}px, ${(e.mocY - 9).toFixed(1)}px, 0)`;
        mocEl.current.dataset.an = e.day.k === 'cuon' ? '1' : '0';
        mocEl.current.dataset.dut = e.day.k === 'dut' ? '1' : '0';
      }
      const tc = tayCan(), dc = dauCan();
      canEl.current?.setAttribute('d', `M${tc.x} ${tc.y} Q${(tc.x + dc.x) / 2} ${dc.y - 24} ${dc.x} ${dc.y}`);
      if (dayEl.current) {
        const cang = e.day.k === 'tha' || e.day.k === 'cuon';
        const mx = (dc.x + e.mocX) / 2 + (cang ? 0 : 10), my = (dc.y + e.mocY) / 2 + (cang ? 0 : 26);
        dayEl.current.setAttribute('d', `M${dc.x} ${dc.y} Q${mx} ${my} ${e.mocX} ${e.mocY}`);
        dayEl.current.style.opacity = e.day.k === 'dut' ? '0.25' : '1';
      }
      if (gioEl.current) {
        gioEl.current.style.transform = `scaleX(${e.conGio.toFixed(3)})`;
        gioEl.current.dataset.gap = e.conGio < 0.3 ? '1' : '0';
      }
    }

    const m0 = mocNghi(); e.mocX = m0.x; e.mocY = m0.y;
    let raf = 0, truoc = 0;
    const nhip = (now: number) => {
      raf = requestAnimationFrame(nhip);
      if (!truoc) { truoc = now; return; }
      const dt = Math.min(1 / 20, (now - truoc) / 1000);
      truoc = now;
      if (!e.tamDung && !e.daXong) buoc(dt);
      ve();
    };
    raf = requestAnimationFrame(nhip);
    const an = () => { if (document.hidden && !e.daXong && e.pha === 'choi') { e.tamDung = true; dongBo(); } };
    document.addEventListener('visibilitychange', an);
    dongBo();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', an); imTieng(); E.current = null; };
    // Một ván = một lần dựng (component được `key` theo ván).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chamCa = (id: number) => {
    const e = E.current;
    if (!e || e.tamDung || e.pha !== 'choi' || e.day.k !== 'nghi' || !e.cau || e.choCauMoi > 0) return;
    const c = e.ca.find((x) => x.id === id);
    if (!c || c.tt !== 'boi') return;
    e.day = { k: 'tha', id };
    tieng.cham();
  };
  const datTamDung = (b: boolean) => { const e = E.current; if (!e || e.daXong) return; e.tamDung = b; if (b) imTieng(); dongBo(); };

  const cau = hud.cau;
  return (
    <div className={s.khung}>
      <CanhHo className={s.canhChoi} canhRef={canhRef}>
        {/* Cần + dây */}
        <svg className={s.lopDay} aria-hidden>
          <path ref={canEl} className={s.canCau} />
          <path ref={dayEl} className={s.dayCau} />
        </svg>
        <div className={s.gauChoi}><Gau phuKien="non" tamTrang={hud.gau} size={104} /></div>
        <div className={s.gio} title={tx.gioCa}>
          <span>🧺</span><b>{hud.gio}</b>
          <div className={s.gioCa}>{gio.slice(-5).map((m, i) => <i key={`${m.k}-${i}`} lang={nn}>{m.chu.slice(0, nn === 'en' ? 5 : 3)}</i>)}</div>
        </div>
        <div ref={mocEl} className={s.moc}><i /></div>

        {/* Cá */}
        {dsCa.map((c) => (
          <div
            key={c.id}
            ref={(el) => { if (el) caEls.current.set(c.id, el); else caEls.current.delete(c.id); }}
            className={`${s.ca} ${c.vang ? s.caVang : ''}`}
            data-mau={c.mau}
            style={{ width: c.rong, height: c.cao }}
            role="button"
            tabIndex={0}
            aria-label={c.chinh}
            onPointerDown={(ev) => { ev.preventDefault(); chamCa(c.id); }}
            onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') chamCa(c.id); }}
          >
            <div className={s.caThan}><i className={s.caDuoi} /><i className={s.caVay} /><i className={s.caMat} /></div>
            <div className={`${s.caChu} ${c.nhat ? '' : s.caChuViet}`} lang={c.nhat ? nn : 'vi'}>
              {c.phu && <small>{c.phu}</small>}
              <b>{c.chinh}</b>
            </div>
          </div>
        ))}

        {/* Hiệu ứng */}
        {hieuUng.map((h) => (h.loai === 'chu'
          ? <div key={h.id} className={s.chuBay} data-mau={h.mau} style={{ left: h.x, top: h.y }}>{h.chu}</div>
          : h.loai === 'nuoc'
            ? <div key={h.id} className={s.banNuoc} style={{ left: h.x, top: h.y }}>{[0, 1, 2, 3, 4, 5, 6].map((i) => <i key={i} style={{ ['--i' as string]: i }} />)}</div>
            : <div key={h.id} className={s.gon} style={{ left: h.x, top: h.y }} />))}

        {/* HUD */}
        <div className={s.hud}>
          <div className={s.hudO}><small>{tx.diem}</small><b>{hud.diem}</b></div>
          {hud.combo >= 2 && <div className={`${s.hudO} ${s.hudCombo}`} key={hud.combo}><small>Combo</small><b>×{hud.combo}</b></div>}
          <div className={s.hudGian} />
          {tinhGio
            ? <div className={`${s.hudO} ${hud.giay <= 10 ? s.hudGap : ''}`}><small>{tx.con}</small><b>{hud.giay}s</b></div>
            : (
              <>
                <div className={s.hudO}><small>{tx.chang(hud.chang)}</small><div className={s.thanhChang}><i style={{ width: `${hud.tienChang * 100}%` }} /></div></div>
                <div className={s.hudO} aria-label={tx.soTim(hud.tim)}><small>{tx.tim}</small><b className={s.tim}>{[1, 2, 3].map((i) => <span key={i} data-con={i <= hud.tim ? '1' : '0'}>♥</span>)}</b></div>
              </>
            )}
          <button type="button" className={s.hudNut} onClick={() => datTamDung(true)} aria-label={tx.tamDung}>❚❚</button>
        </div>

        {/* Thẻ đề */}
        {cau && hud.pha === 'choi' && (
          <div className={`${s.de} ${cau.vang ? s.deVang : ''}`} key={cau.so}>
            {cach === 'nghia' && (
              <>
                {/* Ảnh vẽ sẵn chữ đáp án (loai-anh.json) ⇒ chỉ hiện nghĩa. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {cau.muc.hienAnh && <img className={s.deAnh} src={anhTu(cau.muc.anh)} alt="" draggable={false} />}
                <div className={s.deChu}>
                  <small>{tx.cauChuCua(TEN_CHU(lg)[nn])}</small>
                  <b>{cau.muc.nghia}</b>
                </div>
              </>
            )}
            {cach === 'chu' && (
              <div className={s.deChu}>
                <small>{tx.cauNghiaCua}</small>
                <b className={s.deNhat}><ChuNhat jp={cau.muc.jp} kana={luaChon.kana} /></b>
                {hud.lo && <em>{cau.muc.ro}</em>}
              </div>
            )}
            {cach === 'nghe' && (
              <div className={s.deChu}>
                <small>{tx.ngheCau}</small>
                {hud.lo ? <b className={s.deNhat}><ChuNhat jp={cau.muc.jp} /></b> : <b className={s.deAn}>？？？</b>}
              </div>
            )}
            <button type="button" className={`${s.deLoa} ${cach === 'nghe' ? s.deLoaTo : ''}`} onClick={() => noi(cau.muc)} aria-label={tx.ngheLai} disabled={cach === 'chu' && !hud.lo}>🔊</button>
            <div className={s.deGio}><div ref={gioEl} /></div>
          </div>
        )}

        {hud.bao && <div className={s.bao} key={hud.bao}>{hud.bao}</div>}

        {hud.pha === 'dem' && <div className={s.phu}><div className={s.demSo} key={hud.dem}>{hud.dem}</div><p>{tx.chamCa}</p></div>}
        {hud.pha === 'chuyen' && <div className={s.phu}><div className={s.quaChang}>{tx.quaChang(hud.chang)}{' '}<small>{tx.thuongDiem(20 * hud.chang, hud.chang % 3 === 0 ? ' · +1 ♥' : '')}</small></div></div>}
        {hud.tamDung && (
          <div className={`${s.phu} ${s.phuMo}`}>
            <div className={s.hop}>
              <h3>{tx.tamDung}</h3>
              <button type="button" className={s.nutTo} onClick={() => datTamDung(false)}>{tx.choiTiep}</button>
              <button type="button" className={s.nutNho} onClick={onThoat}>{tx.thoatSanh}</button>
            </div>
          </div>
        )}
      </CanhHo>
    </div>
  );
}
