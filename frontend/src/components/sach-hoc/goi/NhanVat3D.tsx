'use client';

/**
 * CuongMini cỡ lớn ở cuộc gọi gia sư, màn chào mỗi ngày và đầu trang Trò chơi (24/12/2026).
 *
 * Trước đây là con robot trắng dựng bằng three.js (`sanKhau3D.ts`, tải thêm khoảng 600 KB, chiếm một ngữ cảnh WebGL). Chủ web muốn mỗi chỗ đều là CuongMini,
 * nên ruột thay bằng CuongMiniRobot; tên tệp và tham số giữ nguyên để nơi gọi không phải sửa.
 *
 * Miệng nhép ĐÚNG lúc có tiếng phát (bài học, hoặc chính CuongMini), im thì khép. Nghe thì nghiêng đầu, tiếng người học rõ lên là gật và phồng nhẹ theo mức micro.
 * Mức micro đọc qua ref, ghi thẳng vào style: không vẽ lại React theo âm lượng.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type MutableRefObject } from 'react';
import CuongMiniRobot, { type CamXucCuongMini } from '@/components/cuongmini/CuongMiniRobot';
import type { KieuMat, KieuMieng, ViecRobot } from '@/components/cuongmini/dang';
import { layGiam } from '@/components/cuongmini/kichBan';
import { docMuc } from '@/components/cuongmini/mucMay';
import { dangNoiThanhCau } from '@/app/language/linh-vat-sanh/tiengCuongMini';
import { dangPhatTieng } from '../audio';
import s from './nhanVat.module.css';

export type CamXuc = 'cho' | 'chao' | 'noi' | 'nghe' | 'nghi' | 'vui' | 'kha' | 'buon' | 'loi' | 'ngac' | 'tim' | 'ngu' | 'tamBiet';

/** Mỗi cảm xúc thành nét mặt hay trò của CuongMini. `dai`: diễn một lần bấy nhiêu ms rồi về dáng nghỉ, hoặc dáng nói nếu đang có tiếng. Bỏ trống = giữ mãi. */
const DIEN: Record<Exclude<CamXuc, 'cho' | 'noi' | 'nghe'>, { mood?: CamXucCuongMini; viec?: ViecRobot; dai?: number }> = {
  chao: { viec: 'vay', dai: 1900 }, tamBiet: { viec: 'vay' }, vui: { mood: 'vui', dai: 2300 }, kha: { viec: 'nhayMat', dai: 1500 }, tim: { mood: 'mung', dai: 2400 }, ngac: { viec: 'ngacNhien', dai: 1700 },
  buon: { mood: 'lo' }, nghi: { mood: 'nghi' }, loi: { mood: 'boiRoi' }, ngu: { mood: 'ngu' },
};
/** Nói trong lúc đang vui thì mắt cười, còn giảng bài thì mắt thường. */
const NOI_VUI = new Set<CamXuc>(['chao', 'vui', 'kha', 'tim']);
const MUNG_CO_SAO = new Set<CamXuc>(['tim', 'ngac']);
const NHEP: readonly (KieuMieng | null)[] = ['noi', 'nho', 'o', 'noi', 'nho', 'cuoi', 'noi', 'o', 'nho'];

/** Có tiếng đang phát hay không, và miệng đang ở hình nào. Nhịp không đều cho giống người nói. */
function useMieng(can: boolean): { noi: boolean; mieng: KieuMieng | null } {
  const [tt, dat] = useState<{ noi: boolean; mieng: KieuMieng | null }>({ noi: false, mieng: null });
  useEffect(() => {
    if (!can) { dat((x) => (x.noi ? { noi: false, mieng: null } : x)); return undefined; }
    let h = 0; let i = 0;
    const lap = () => { const noi = (dangPhatTieng() || dangNoiThanhCau()) && !document.hidden; if (noi) { i += 1; dat({ noi: true, mieng: NHEP[i % NHEP.length] }); } else dat((x) => (x.noi ? { noi: false, mieng: null } : x)); h = window.setTimeout(lap, noi ? 95 + Math.random() * 75 : 120); };
    lap(); return () => window.clearTimeout(h);
  }, [can]);
  return tt;
}
/** Chớp mắt khi đang giữ một dáng (dáng theo khung thì robot không tự chớp). */
function useChop(can: boolean): boolean {
  const [nham, dat] = useState(false);
  useEffect(() => {
    if (!can) { dat(false); return undefined; } let h = 0;
    const lap = () => { h = window.setTimeout(() => { dat(true); h = window.setTimeout(() => { dat(false); lap(); }, 130); }, 2200 + Math.random() * 2600); };
    lap(); return () => window.clearTimeout(h);
  }, [can]);
  return nham;
}

export default function NhanVat3D({ camXuc, mucRef, phaoSaoKey, chuaTren = 0 }: {
  camXuc: CamXuc;
  /** Mức micro 0–1 — cập nhật mỗi khung hình từ useMicro({ onMuc }), không qua state. */
  mucRef: MutableRefObject<number>;
  /** Đổi giá trị ⇒ bung pháo sao một lần (điểm cao). */
  phaoSaoKey?: number;
  /** Chừa bấy nhiêu px phía trên đầu (cuộc gọi có bong bóng lời ở đó). */
  chuaTren?: number;
}) {
  const cho = useRef<HTMLDivElement>(null); const nguoi = useRef<HTMLDivElement>(null); const [co, datCo] = useState(0);
  useEffect(() => {
    const el = cho.current; if (!el) return undefined; const do_ = () => { const w = el.clientWidth; const h = el.clientHeight; if (h) datCo(Math.round(Math.max(96, Math.min(h * 0.82, h - 14 - chuaTren, w * 0.76, 420)))); };
    do_(); const ro = new ResizeObserver(do_); ro.observe(el); return () => ro.disconnect();
  }, [chuaTren]);

  /* Trò diễn một lần xong thì về dáng nghỉ hoặc dáng nói. */
  const dien = camXuc === 'cho' || camXuc === 'noi' || camXuc === 'nghe' ? null : DIEN[camXuc]; const [het, datHet] = useState(false);
  useEffect(() => { datHet(false); if (!dien?.dai) return undefined; const h = window.setTimeout(() => datHet(true), dien.dai); return () => window.clearTimeout(h); }, [camXuc, dien]);
  const dangDien = !!dien && !het; const nghe = camXuc === 'nghe';
  const { noi, mieng } = useMieng(!nghe && camXuc !== 'nghi' && camXuc !== 'ngu'); const dungNoi = !dangDien && !nghe && (camXuc === 'noi' || noi);

  /* Tay diễn tả: mỗi hơn một giây đổi một điệu, chỉ khi đang có tiếng. */
  const [dieu, datDieu] = useState(0);
  useEffect(() => { if (!dungNoi || !noi) { datDieu(0); return undefined; } const h = window.setInterval(() => datDieu((x) => (x + 1 + Math.floor(Math.random() * 3)) % 4), 1500); return () => window.clearInterval(h); }, [dungNoi, noi]);

  /* Đang nghe: đọc mức micro mười lăm lần một giây, ghi thẳng độ phồng và vòng sáng; tiếng rõ thì gật, im lâu thì đổi bên. */
  const [taiNghe, datTai] = useState(0);
  useEffect(() => {
    const el = nguoi.current; if (!nghe || !el) { datTai(0); el?.style.setProperty('--muc', '0'); return undefined; } let ro = 0; let im = 0; let cu = -1;
    const h = window.setInterval(() => {
      const m = Math.min(1, Math.max(0, mucRef.current)); const lam = Math.round(m * 25) / 25; if (lam !== cu) { cu = lam; el.style.setProperty('--muc', String(lam)); }
      if (m > 0.22) { ro += 1; im = 0; } else { im += 1; ro = Math.max(0, ro - 1); } datTai(ro > 8 && ro % 26 < 13 ? 1 : im > 75 && im % 150 < 75 ? 2 : 0);
    }, 66);
    return () => window.clearInterval(h);
  }, [nghe, mucRef, co]);

  const giuDang = dungNoi || nghe; const chop = useChop(giuDang); const mieng2 = nghe ? undefined : noi ? mieng : dungNoi ? ('cuoi' as const) : undefined;
  const mat: KieuMat | undefined = chop ? 'nham' : (dungNoi && NOI_VUI.has(camXuc)) || (dangDien && (camXuc === 'chao' || camXuc === 'tamBiet')) ? 'cuoi' : undefined; // chào thì cười từ đầu tới cuối cái vẫy
  const net = useMemo<{ mat?: KieuMat; mieng?: KieuMieng | null } | undefined>(() => (mat || mieng2 !== undefined ? { ...(mat && { mat }), ...(mieng2 !== undefined && { mieng: mieng2 }) } : undefined), [mat, mieng2]);

  /* Pháo sao: từ nơi gọi, hoặc tự bung khi được khen. */
  const [sao, datSao] = useState(0); useEffect(() => { if (phaoSaoKey) datSao((x) => x + 1); }, [phaoSaoKey]); useEffect(() => { if (MUNG_CO_SAO.has(camXuc)) datSao((x) => x + 1); }, [camXuc]);

  return (
    <div ref={cho} className={s.cho} aria-hidden="true">
      {co > 0 && (
        <div ref={nguoi} className={s.nguoi} data-nhan-vat={camXuc} data-nghe={nghe || undefined} data-noi={(noi && !dangDien && docMuc() !== 'nhe') || undefined} style={{ width: co, height: Math.round(co * 0.98) }}>
          <i className={s.san} /><i className={s.vong} />
          <span className={s.than}>
            {giuDang ? <CuongMiniRobot size={co} dang={nghe ? 'langNghe' : 'noiChuyen'} khung={nghe ? taiNghe : dieu} chuyen={nghe ? 320 : 380} net={net} />
              : <CuongMiniRobot size={co} mood={dangDien ? dien?.mood ?? 'thuong' : 'thuong'} viecEp={dangDien ? dien?.viec : undefined} choi={camXuc === 'cho'} net={net} />}
          </span>
          {sao > 0 && <PhaoSao key={sao} />}
        </div>
      )}
    </div>
  );
}

const MAU = ['#facc15', '#f472b6', '#67e8f9', '#a78bfa', '#4ade80'];
/** Một chùm sao nhỏ bung ra rồi rơi, chỉ transform và opacity. Máy yếu thì ít sao hơn; giảm chuyển động thì không có. */
function PhaoSao() {
  const [ds] = useState(() => { const n = layGiam() ? 0 : docMuc() === 'nhe' ? 8 : 20; return Array.from({ length: n }, (_, i) => { const g = (i / n) * Math.PI * 2 + Math.random() * 0.3; const r = 52 + Math.random() * 34; return { x: Math.cos(g) * r, y: Math.sin(g) * r * 0.8 - 14, q: Math.round(Math.random() * 300 - 150), c: 9 + Math.round(Math.random() * 9), m: MAU[i % MAU.length], t: Math.round(Math.random() * 120) }; }); });
  return <span className={s.phao}>{ds.map((x, i) => <svg key={i} viewBox="0 0 20 20" width={x.c} height={x.c} style={{ '--x': `${x.x}cqw`, '--y': `${x.y}cqw`, '--q': `${x.q}deg`, animationDelay: `${x.t}ms`, fill: x.m } as CSSProperties}><path d="M10 1.4 12.5 7l6 .6-4.5 4 1.3 5.9L10 14.4l-5.3 3.1L6 11.6l-4.5-4 6-.6z" /></svg>)}</span>;
}
