'use client';
/**
 * MÀN CHÀO MỖI NGÀY của CuongMini (05/10/2026).
 *
 * Người dùng: "lần đầu tiên trong ngày từ 5h sáng, khi ấn vào IELTS/JP/CH để học, robot hiện
 * to ra giữa màn hình, cute, chào mừng quay trở lại… cả chữ và giọng, QUAN TRỌNG là học
 * ngôn ngữ nào thì nói bằng ngôn ngữ ấy… thông báo chuỗi (pháo hoa, 3D)… báo cáo tiến độ
 * tóm gọn… rồi tự thu nhỏ về góc màn hình".
 *
 * - "Ngày" bắt đầu lúc 5:00 sáng giờ máy (học tới 1 giờ sáng vẫn tính hôm trước).
 * - Mỗi khoá chào riêng (IELTS, JP, CH mỗi khoá một lần/ngày) — nhớ ở localStorage.
 * - Lời chính bằng NGÔN NGỮ ĐANG HỌC, do CHÍNH CUONGMINI nói bằng giọng gốc của nó ở tiếng ấy (tệp thu sẵn, 29/12/2026; trước đó là giọng đọc giáo trình). Phụ đề nhỏ bên dưới.
 * - Chuỗi ngày học lấy từ máy chủ (`GET /ielts/chuoi`), pháo hoa vẽ canvas 2D nhẹ.
 * - Chữ Nhật, Trung chỉ xuống dòng ở ranh giới cụm: câu ghi sẵn dấu `|` giữa các cụm (今日も không bị tách thành 今日 và も). Lời đọc thì bỏ dấu này.
 * - Trong lúc màn chào mở: lớp mùa, cảnh lễ và CuongMini ở góc đều nhường (useManDay).
 * - Kết thúc: cả khối thu nhỏ bay về góc dưới phải — chỗ robot nổi của app đứng.
 */
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Play, X, Trophy } from 'lucide-react';
import api from '@/lib/api';
import { useManDay } from '@/components/cuongmini/nutNoiStore';
import NutLoaRobot from '@/components/cuongmini/tieng/NutLoa';
import { useTranslation } from '@/context/LocaleContext';
import NhanVat3D, { type CamXuc } from './goi/NhanVat3D';
import { dangTat, dung as dungNoi, phat } from '@/app/language/linh-vat-sanh/tiengCuongMini';
import { NguonGiong } from '@/app/language/linh-vat-sanh/NguonGiong';
import { stopAudio } from './audio';
import { noiChao } from './chaoNoi';
import { boHinh, buoiChao, DA_THU, laKyLuc, loiChao, loiChuoi, loiTienDo, type Chuoi, type NgonNgu } from './chaoCau';
import { ghiDaChao, tatChao } from './chaoNgay';
import s from './course.module.css';
import { useChu } from './chu/useChu';
import { Dam } from './chu/nen';

/** Vẽ câu, cho phép xuống dòng đúng ở ranh giới cụm. */
const TheoCum = ({ x }: { x: string }) => <>{x.split('|').map((c, i) => <Fragment key={i}>{i > 0 && <wbr />}{c}</Fragment>)}</>;
const TEN_NUT: Record<NgonNgu, string> = { en: "Let's go!", ja: 'はじめよう！', zh: '开始吧！' };

/* ── Pháo hoa canvas 2D ── */
function PhaoHoa({ ban }: { ban: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || !ban || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = (c.width = c.clientWidth * dpr), H = (c.height = c.clientHeight * dpr);
    type H2 = { x: number; y: number; vx: number; vy: number; song: number; mau: string; co: number };
    const hat: H2[] = [];
    const MAU = ['#f472b6', '#facc15', '#22d3ee', '#a78bfa', '#4ade80', '#fb923c', '#f87171'];
    const no = (x: number, y: number) => {
      const mau = MAU[Math.floor(Math.random() * MAU.length)]!;
      const n = 46 + Math.floor(Math.random() * 20);
      for (let i = 0; i < n; i++) {
        const g = (Math.PI * 2 * i) / n, v = (2.2 + Math.random() * 2.8) * dpr;
        hat.push({ x, y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, song: 1, mau: Math.random() < 0.2 ? '#fff' : mau, co: (1.6 + Math.random() * 1.6) * dpr });
      }
    };
    let dem = 0, raf = 0;
    const ve = () => {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      if (dem < 150 && dem % 22 === 0) no(W * (0.15 + Math.random() * 0.7), H * (0.12 + Math.random() * 0.35));
      for (const p of hat) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.045 * dpr; p.vx *= 0.985; p.vy *= 0.985; p.song -= 0.012;
        if (p.song <= 0) continue;
        ctx.globalAlpha = p.song;
        ctx.fillStyle = p.mau;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.co, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (let i = hat.length - 1; i >= 0; i--) if (hat[i]!.song <= 0) hat.splice(i, 1);
      dem++;
      if (dem < 320 || hat.length) raf = requestAnimationFrame(ve);
    };
    raf = requestAnimationFrame(ve);
    return () => cancelAnimationFrame(raf);
  }, [ban]);
  return <canvas ref={ref} className={s.chaoPhao} aria-hidden />;
}

export default function ChaoBuoiSang({ stage, nn, tenKhoa, xong, tong, baiTiep, daHoc, onDong, onMoBai }: {
  stage: string; nn: NgonNgu; tenKhoa: string;
  xong: number; tong: number;
  baiTiep: { id: string; title: string; ngay: string } | null;
  /** Vài bài học gần đây (tên) — tóm gọn "đã học". */
  daHoc: string[];
  onDong: () => void;
  onMoBai: (id: string) => void;
}) {
  const cx = useChu(); useManDay(); const en = useTranslation().locale !== 'vi';
  const [chuoi, setChuoi] = useState<Chuoi | null>(null);
  const [camXuc, setCamXuc] = useState<CamXuc>('chao');
  const [buoc, setBuoc] = useState(0);
  const [thuNho, setThuNho] = useState(false);
  const [demSo, setDemSo] = useState(0);
  const mucRef = useRef(0);
  const xongRef = useRef(false);
  const noiRef = useRef<ReturnType<typeof noiChao> | null>(null);
  const gio = useMemo(() => new Date().getHours(), []);

  useEffect(() => { void api.get('/ielts/chuoi', { params: { stage } }).then((r) => setChuoi(r.data?.data ?? null)).catch(() => setChuoi({ chuoi: 0, kyLuc: 0, tongNgay: 0, daHocHomNay: false, ngay: [] })); }, [stage]);

  const cau = useMemo(() => (chuoi ? [loiChao(nn, gio), loiChuoi(nn, chuoi), loiTienDo(nn, xong)] : []), [chuoi, nn, gio, xong]);

  // Đếm số chuỗi chạy lên.
  useEffect(() => {
    if (!chuoi || buoc < 1) return;
    let n = 0;
    const t = setInterval(() => { n++; setDemSo(Math.min(n, chuoi.chuoi)); if (n >= chuoi.chuoi) clearInterval(t); }, Math.max(40, 600 / Math.max(1, chuoi.chuoi)));
    return () => clearInterval(t);
  }, [chuoi, buoc]);

  const dong = (moBai?: string) => {
    if (xongRef.current) return;
    xongRef.current = true;
    noiRef.current?.thoi();
    ghiDaChao(stage);
    setCamXuc('tamBiet');
    setThuNho(true);
    window.setTimeout(() => { onDong(); if (moBai) onMoBai(moBai); }, 720);
  };

  // CuongMini nói từng câu, chuyển bước theo câu; xong thì chờ 5 giây rồi tự thu nhỏ. Tiếng hỏng hay bị chặn thì chữ vẫn chạy (chaoNoi.ts).
  useEffect(() => {
    if (!cau.length) return undefined;
    stopAudio(); let henDong = 0;
    const may = noiChao(cau, nn, { phat: (id, noi) => DA_THU[nn] && phat(id, noi, undefined, true), dung: dungNoi, hen: (f, ms) => window.setTimeout(f, ms), huy: (h) => window.clearTimeout(h as number), nay: () => Date.now(), tat: dangTat }, {
      buoc: (i) => { window.clearTimeout(henDong); setBuoc(i); setCamXuc(i === 1 ? (chuoi && chuoi.chuoi > 0 ? 'tim' : 'vui') : i === 2 ? 'noi' : 'chao'); },
      xong: () => { henDong = window.setTimeout(() => dong(), 5000); },
    });
    noiRef.current = may;
    // Chưa chạm trang thì trình duyệt chặn tiếng: cú chạm đầu tiên (không phải bấm nút) nói câu đang hiện.
    const cham = (e: Event) => { if (e.target instanceof Element && e.target.closest('button, a')) return; window.removeEventListener('pointerup', cham); window.setTimeout(() => { if (!xongRef.current && !dangTat() && DA_THU[nn]) may.cham(); }, 60); };
    window.addEventListener('pointerup', cham);
    return () => { window.removeEventListener('pointerup', cham); window.clearTimeout(henDong); may.thoi(); noiRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cau]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') dong(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tatHan = () => { tatChao(); dong(); };

  return (
    <div className={`${s.chao} ${thuNho ? s.chaoThuNho : ''}`} role="dialog" aria-modal="true" aria-label={cx.chaoLai}>
      <PhaoHoa ban={chuoi && chuoi.chuoi > 0 && buoc >= 1 ? 1 : 0} />
      <div className={s.chaoKhoi}>
        <button type="button" className={s.chaoDong} onClick={() => dong()} aria-label={cx.dong}><X size={18} /></button>
        <NutLoaRobot en={en} lop={`${s.chaoDong} ${s.chaoLoa}`} co={18} />
        <div className={s.chaoNhanVat}><NhanVat3D camXuc={camXuc} mucRef={mucRef} phaoSaoKey={buoc >= 1 && chuoi?.chuoi ? 1 : 0} /></div>
        <div className={s.chaoNoiDung}>
          <p className={s.chaoKhoa}>{tenKhoa}</p>
          {cau.length === 0 ? <p className={s.chaoCau}>…</p> : (
            <>
              <p className={s.chaoCau} lang={nn}><TheoCum x={cau[Math.min(buoc, cau.length - 1)]!.noi} /></p>
              <p className={s.chaoVi}>{buoc < 1 ? cx.chaoPhu[nn][buoiChao(gio)] : buoc < 2 ? cx.chuoiPhu(nn, chuoi?.chuoi ?? 0, !!chuoi?.daHocHomNay, !!chuoi && laKyLuc(chuoi)) : cx.tienDoPhu(nn, xong)}</p>
            </>
          )}
          {chuoi && (
            <div className={s.chaoHang}>
              <div className={s.chaoChuoi} data-chay={chuoi.chuoi > 0 || undefined}>
                <Flame size={30} />
                <b>{buoc >= 1 ? demSo : 0}</b>
                <span>{nn === 'ja' ? '日連続' : nn === 'zh' ? '天连续' : '-day streak'}<small>{cx.chuoiNho(nn, chuoi.kyLuc)}</small></span>
                {laKyLuc(chuoi) && <i className={s.chaoKyLuc}><Trophy size={12} /> {cx.kyLuc}</i>}
              </div>
              <div className={s.chaoTuan} aria-label={cx.tuan14}>
                {chuoi.ngay.map((d, k) => <span key={d.day} data-co={d.viec > 0 || undefined} data-nay={k === chuoi.ngay.length - 1 || undefined} title={d.day} />)}
              </div>
            </div>
          )}
          <div className={s.chaoTom}>
            <div className={s.chaoVach}><i style={{ width: `${tong ? (xong / tong) * 100 : 0}%` }} /></div>
            <p><Dam t={cx.daHocBai(xong, tong)} /></p>
            {baiTiep && <p>{cx.homNay}: <b>{baiTiep.ngay}</b>, {boHinh(baiTiep.title)}</p>}
            {daHoc.length > 0 && <div className={s.chaoGan}><span>{cx.ganDay}</span><ul>{daHoc.slice(0, 3).map((t) => <li key={t}>{boHinh(t)}</li>)}</ul></div>}
          </div>
          <div className={s.chaoNut}>
            {baiTiep && <button type="button" className={s.btn} onClick={() => dong(baiTiep.id)}><Play size={15} fill="currentColor" /> {TEN_NUT[nn]} <small>· {cx.hocTiep.toLowerCase()}</small></button>}
            <button type="button" className={s.btnGhost} onClick={() => dong()}>{cx.deSau}</button>
            <button type="button" className={s.chaoTat} onClick={tatHan}>{cx.tatChao}</button>
          </div>
          {nn !== 'en' && DA_THU[nn] && <NguonGiong chi={nn} lop={s.chaoNguon} />}
        </div>
      </div>
    </div>
  );
}
