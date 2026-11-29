'use client';

/**
 * <GauXeMay/> — cảnh Gấu CT cưỡi xe máy cổ màu bạc hà (mũ bảo hiểm + kính, khăn bay, chồng sách và ba lá cờ
 * Nhật · Trung · Anh sau yên). SVG tự vẽ cùng phong cách phẳng của GauCT, hoạt hình bằng CSS: bánh quay, thân xe
 * nhún, khăn + cờ phấp phới, vệt gió và khói trôi về sau.
 *
 *   <GauXeMay kichThuoc={260} />                      // chạy tại chỗ (màn chào, "đang tải")
 *   <XeMayChayNgang onXong={() => setLenCap(false)} /> // chạy ngang màn hình một lượt (lên cấp)
 *   <TaiGau chu="Đang nạp bộ từ…" />                  // khối "đang tải" dùng chung
 *
 * Khung vẽ 560 × 400, xe hướng sang TRÁI. Cụm đầu là `DauGau` nguyên bản (thu 0,62) nên biểu cảm/chớp mắt y như gấu đứng.
 */
import { useEffect, useId, useRef } from 'react';
import { BANG_BIEU_CAM, HINH, MAU_GAU as M, elip, ongCong, sao, vien, type BieuCamGau } from './hinhGau';
import GauCT, { DauGau, Khoi, bienMat, lopGocGau, useChopMat } from './GauCT';
import c from './canh.module.css';

export const KHUNG_XE = { rong: 560, cao: 400 } as const;

const XE = { nen: '#9BD8BF', bong: '#74BFA2', dam: '#5EA98C', kem: '#FBE9C6', kemBong: '#EBCF9A', lop: '#3B3F52', vanh: '#E6EAF0', truc: '#AEB6C2', crom: '#C9CED6' };

/** Hình xe + gấu ngồi (toạ độ khung 560 × 400) — nguồn sự thật cho iOS. */
export const HINH_XE = {
  banhTruoc: [140, 330, 42],
  banhSau: [410, 330, 42],
  yemSau: 'M292 334Q286 262 346 250H432Q478 254 476 312Q476 334 456 334Z',
  sanDeChan: vien(196, 316, 112, 20, 8),
  yen: vien(304, 232, 118, 28, 14),
  yemTruoc: 'M176 204Q170 184 191 180Q211 178 214 196Q218 280 238 334H198Q168 280 176 204Z',
  chanBun: 'M92 326Q96 270 140 268Q184 270 188 326Q140 290 92 326Z',
  tayXa: ongCong([292, 190], [252, 206], [216, 160], 28),
  tayGan: ongCong([304, 198], [264, 224], [224, 170], 30),
  banTay: elip(220, 166, 17),
  chanGan: ongCong([332, 248], [262, 230], [264, 300], 38),
  banChan: elip(254, 310, 27, 15),
  khanBay1: 'M344 162Q384 146 420 158Q442 164 466 148L472 170Q444 186 420 180Q386 172 350 188Z',
  khanBay2: 'M346 178Q380 178 404 192Q420 200 440 194L440 212Q418 220 398 210Q376 198 350 200Z',
} as const;

/** Gấu ngồi = khung gấu 400 × 420 thu 0,62 rồi dời (194, 36): cổ (200,214) rơi vào (318, 168,7). */
const GAU_TRONG_XE = 'translate(194 36) scale(0.62)';

function Banh({ tam }: { tam: readonly [number, number, number] | readonly number[] }) {
  const [x, y, r] = tam as [number, number, number];
  return (
    <g>
      <path d={elip(x, y, r)} fill={XE.lop} />
      <path d={elip(x, y, r - 17)} fill={XE.vanh} />
      <g className={c.banh}>
        <path d={`M${x - r + 19} ${y}H${x + r - 19}M${x} ${y - r + 19}V${y + r - 19}`} fill="none" stroke={XE.truc} strokeWidth={5} strokeLinecap="round" />
        <path d={elip(x, y, r - 17)} fill="none" />
      </g>
      <path d={elip(x, y, 8)} fill={XE.truc} />
    </g>
  );
}

function Co({ y, loai, tre }: { y: number; loai: 'ja' | 'zh' | 'en'; tre: number }) {
  return (
    <g className={c.co} style={{ animationDelay: `${tre}s`, transformOrigin: `502px ${y + 14}px` }} data-lop={`xe-co-${loai}`}>
      {loai === 'ja' && (
        <>
          <path d={vien(502, y, 46, 28, 3)} fill="#FFFFFF" stroke="#D5DBE6" strokeWidth={1.5} />
          <path d={elip(525, y + 14, 8)} fill="#D9372C" />
        </>
      )}
      {loai === 'zh' && (
        <>
          <path d={vien(502, y, 46, 28, 3)} fill="#D9372C" />
          <path d={sao(513, y + 10, 6, 2.6)} fill="#FFD84D" />
        </>
      )}
      {loai === 'en' && (
        <>
          <clipPath id={`co-en-${y}`}>
            <path d={vien(502, y, 46, 28, 3)} />
          </clipPath>
          <g clipPath={`url(#co-en-${y})`}>
            <path d={vien(502, y, 46, 28, 3)} fill="#2C3E73" />
            <path d={`M502 ${y}L548 ${y + 28}M548 ${y}L502 ${y + 28}`} fill="none" stroke="#FFFFFF" strokeWidth={4} />
            <path d={`M525 ${y}V${y + 28}M502 ${y + 14}H548`} fill="none" stroke="#FFFFFF" strokeWidth={8} />
            <path d={`M525 ${y}V${y + 28}M502 ${y + 14}H548`} fill="none" stroke="#D9372C" strokeWidth={4} />
          </g>
        </>
      )}
    </g>
  );
}

export interface GauXeMayProps {
  /** Bề rộng (px). Cao = rộng × 0,714. */
  kichThuoc?: number;
  bieuCam?: BieuCamGau;
  /** Ba lá cờ + chồng sách sau yên. */
  hanhLy?: boolean;
  dongDay?: boolean;
  nhan?: string;
  className?: string;
}

export function GauXeMay({ kichThuoc = 280, bieuCam = 'vui', hanhLy = true, dongDay = true, nhan, className }: GauXeMayProps) {
  const id = `xe${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const ref = useRef<SVGSVGElement>(null);
  const mat = BANG_BIEU_CAM[bieuCam];
  useChopMat(ref, dongDay && mat.mat === 'mo');
  const nhanDoc = nhan ?? 'Gấu CT đi xe máy';
  return (
    <svg
      ref={ref}
      className={lopGocGau(dongDay, `${c.xeMay} ${className ?? ''}`)}
      style={{ width: kichThuoc, height: (kichThuoc * KHUNG_XE.cao) / KHUNG_XE.rong }}
      viewBox={`0 0 ${KHUNG_XE.rong} ${KHUNG_XE.cao}`}
      role={nhanDoc ? 'img' : 'presentation'}
      aria-label={nhanDoc || undefined}
      aria-hidden={nhanDoc ? undefined : true}
      data-canh="xe-may"
    >
      <path className={c.bongXe} d={elip(276, 374, 196, 10)} data-lop="xe-bong-dat" />

      <g data-lop="xe-gio" fill="none" strokeLinecap="round">
        <path className={c.gio} d="M478 268H540" strokeWidth={5} />
        <path className={c.gio} style={{ animationDelay: '.25s' }} d="M492 296H552" strokeWidth={5} />
        <path className={c.gio} style={{ animationDelay: '.5s' }} d="M484 322H524" strokeWidth={5} />
        <path className={c.gio} style={{ animationDelay: '.15s' }} d="M30 250H70" strokeWidth={4} />
        <path className={c.gio} style={{ animationDelay: '.6s' }} d="M16 292H50" strokeWidth={4} />
      </g>
      <g data-lop="xe-khoi">
        <path className={c.khoi} d={elip(492, 350, 12)} />
        <path className={c.khoi} style={{ animationDelay: '.45s' }} d={elip(500, 346, 9)} />
        <path className={c.khoi} style={{ animationDelay: '.9s' }} d={elip(496, 354, 7)} />
      </g>

      <g data-lop="xe-banh-sau"><Banh tam={HINH_XE.banhSau} /></g>
      <g data-lop="xe-banh-truoc"><Banh tam={HINH_XE.banhTruoc} /></g>

      <g className={c.nhun}>
        {hanhLy && (
          <g data-lop="xe-co">
            <path d="M500 84V250" fill="none" stroke={XE.crom} strokeWidth={4.5} strokeLinecap="round" />
            <Co y={88} loai="ja" tre={0} />
            <Co y={122} loai="zh" tre={0.18} />
            <Co y={156} loai="en" tre={0.36} />
          </g>
        )}

        <path d="M140 330L186 212" fill="none" stroke={XE.crom} strokeWidth={9} strokeLinecap="round" data-lop="xe-cang" />

        <g data-lop="xe-yem-sau">
          <Khoi id={`${id}-yemsau`} d={HINH_XE.yemSau} nen={XE.nen} bong={XE.bong} dx={-4} dy={-8} />
          <path d="M428 300h26M428 310h26M428 320h26" fill="none" stroke={XE.dam} strokeWidth={4} strokeLinecap="round" />
          <path d={vien(468, 284, 10, 22, 5)} fill="#E0563F" />
        </g>
        <path d={HINH_XE.sanDeChan} fill={XE.bong} data-lop="xe-san-de-chan" />

        {hanhLy && (
          <g data-lop="xe-sach">
            <path d={vien(426, 244, 78, 7, 3.5)} fill={XE.crom} />
            <path d={vien(434, 226, 62, 18, 4)} fill="#E0563F" />
            <path d="M488 229h8v12h-8Z" fill={XE.kem} />
            <path d={vien(430, 208, 60, 18, 4)} fill="#4F86D9" />
            <path d="M482 211h8v12h-8Z" fill={XE.kem} />
            <path d={vien(438, 190, 54, 18, 4)} fill="#F6C445" />
            <path d="M484 193h8v12h-8Z" fill={XE.kem} />
          </g>
        )}

        <g data-lop="xe-yen">
          <Khoi id={`${id}-yen`} d={HINH_XE.yen} nen={XE.kem} bong={XE.kemBong} dx={-3} dy={-6} />
        </g>

        {/* ── Gấu ngồi ── */}
        <path d={HINH_XE.tayXa} fill={M.longBong} data-lop="xe-gau-tay-xa" />
        <g data-lop="xe-khan-bay">
          <g className={c.khanBay} style={{ transformOrigin: '346px 190px', animationDelay: '.2s' }}>
            <path d={HINH_XE.khanBay2} fill={M.khanBong} />
          </g>
          <g className={c.khanBay} style={{ transformOrigin: '344px 174px' }}>
            <Khoi id={`${id}-khanbay`} d={HINH_XE.khanBay1} nen={M.khan} bong={M.khanBong} dx={0} dy={-6} />
          </g>
        </g>
        <g transform={GAU_TRONG_XE} data-lop="xe-gau-than">
          <Khoi id={`${id}-than`} d={HINH.than} nen={M.long} bong={M.longBong} />
          <g clipPath={`url(#${id}-than)`}>
            <path d={elip(176, 290, 46, 52)} fill={M.kem} />
          </g>
        </g>
        <g data-lop="xe-gau-chan">
          <Khoi id={`${id}-chan`} d={HINH_XE.chanGan} nen={M.long} bong={M.longBong} dx={-3} dy={-5} />
          <Khoi id={`${id}-banchan`} d={HINH_XE.banChan} nen={M.long} bong={M.longBong} dx={-2} dy={-4} />
        </g>
        <g transform={GAU_TRONG_XE}>
          <g data-lop="xe-gau-khan">
            <Khoi id={`${id}-khan`} d={HINH.khan} nen={M.khan} bong={M.khanBong} dx={0} dy={-7} />
            <path d={HINH.ghim} fill={M.sao} stroke={M.sao} strokeWidth={3} strokeLinejoin="round" />
          </g>
          <g style={{ ...bienMat(mat, mat.nguoi, mat.mi.y), transform: 'rotate(-5deg)', transformOrigin: '200px 214px' }} data-lop="xe-gau-dau">
            <DauGau id={id} mat={mat} hinhMieng={mat.mieng} phuKien="muBaoHiem" />
          </g>
        </g>
        <g data-lop="xe-gau-tay-gan">
          <Khoi id={`${id}-tay`} d={HINH_XE.tayGan} nen={M.long} bong={M.longBong} dx={-3} dy={-5} />
        </g>

        {/* ── Đầu xe (che trước tay lái) ── */}
        <g data-lop="xe-dau-xe">
          <Khoi id={`${id}-chanbun`} d={HINH_XE.chanBun} nen={XE.nen} bong={XE.bong} dx={-3} dy={-6} />
          <Khoi id={`${id}-yemtruoc`} d={HINH_XE.yemTruoc} nen={XE.nen} bong={XE.bong} dx={-4} dy={-6} />
          <path d="M204 160L178 118" fill="none" stroke={XE.crom} strokeWidth={4.5} strokeLinecap="round" />
          <path d={elip(174, 110, 13, 16)} fill={XE.crom} />
          <path d={elip(171, 106, 6, 8)} fill="#FFFFFF" opacity={0.7} />
          <path d="M197 188L206 160" fill="none" stroke={XE.crom} strokeWidth={8} strokeLinecap="round" />
          <path d={vien(194, 153, 40, 12, 6)} fill={XE.lop} />
          <path d={elip(166, 200, 27)} fill={XE.crom} />
          <Khoi id={`${id}-den`} d={elip(166, 200, 21)} nen="#FFF6CF" bong="#F6DE8E" dx={-3} dy={-4} />
        </g>
        <g data-lop="xe-gau-ban-tay">
          <Khoi id={`${id}-bantay`} d={HINH_XE.banTay} nen={M.long} bong={M.longBong} dx={-2} dy={-4} />
        </g>
      </g>
    </svg>
  );
}

/** Xe chạy ngang màn hình MỘT lượt (phải → trái) rồi gọi `onXong`. Dùng khi lên cấp / xong chặng. Phủ cố định, không chặn chuột. */
export function XeMayChayNgang({ kichThuoc = 240, giay = 3.2, onXong }: { kichThuoc?: number; giay?: number; onXong?: () => void }) {
  useEffect(() => {
    // Máy đặt "giảm chuyển động": không chạy ngang — báo xong ngay.
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) onXong?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className={c.chayNgang} style={{ animationDuration: `${giay}s` }} onAnimationEnd={(e) => e.target === e.currentTarget && onXong?.()} aria-hidden>
      <GauXeMay kichThuoc={kichThuoc} bieuCam="cuoi" nhan="" />
    </div>
  );
}

/** Khối "đang tải" / "chưa có dữ liệu" dùng chung: xe máy chạy tại chỗ (tải) hoặc gấu ngồi đọc sách (trống). */
export function TaiGau({ chu, kieu = 'xeMay', co = 150, className }: { chu?: string; kieu?: 'xeMay' | 'docSach'; co?: number; className?: string }) {
  return (
    <div className={`${c.taiGau} ${className ?? ''}`} role="status" aria-live="polite">
      {kieu === 'xeMay' ? <GauXeMay kichThuoc={co} hanhLy={false} nhan="" /> : <GauCT bieuCam="vui" dang="docSach" kichThuoc={co} nhan="" />}
      {chu && <span className={c.taiChu}>{chu}</span>}
    </div>
  );
}
