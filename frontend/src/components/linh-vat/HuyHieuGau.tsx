'use client';

/**
 * <HuyHieuGau/> — huy chương tròn có Gấu CT (bán thân) cho 6 thành tích. Một SVG khung 240 × 264: vòng huy chương
 * tâm (120,146) R112, lòng R98; gấu = khung gấu thu 0,6 dời (0, 56,8), cắt theo nửa DƯỚI của lòng (phía trên để hở cho
 * mũ/vương miện/lửa trồi ra khỏi vòng — như huy chương đúc nổi).
 *
 *   <HuyHieuGau loai="chuoi7" kichThuoc={96} />        <HuyHieuGau loai="tu1000" khoa />   // chưa đạt: xám
 */
import { useId, useRef } from 'react';
import { BANG_BIEU_CAM, TEN_HUY_HIEU, elip, sao, vien, type BieuCamGau, type HuyHieuGauMa, type PhuKienGau, type SkinGau } from './hinhGau';
import { Khoi, LopGau, lopGocGau, useChopMat } from './GauCT';
import c from './canh.module.css';

export const KHUNG_HUY_HIEU = { rong: 240, cao: 264 } as const;

export const BANG_HUY_HIEU: Record<HuyHieuGauMa, {
  vong: string; vongBong: string; long: string; bieuCam: BieuCamGau; skin: SkinGau; phuKien: PhuKienGau; chu: string | null;
}> = {
  chuoi7: { vong: '#F5892E', vongBong: '#D96B1C', long: '#FFE7B0', bieuCam: 'vui', skin: 'khong', phuKien: 'khong', chu: '7 ngày' },
  giaiTuan: { vong: '#F6C445', vongBong: '#D9A326', long: '#FFEDB3', bieuCam: 'cuoi', skin: 'khong', phuKien: 'vuongMien', chu: 'Hạng 1' },
  bai100: { vong: '#9FB1D4', vongBong: '#7C90B8', long: '#1F2A5C', bieuCam: 'vui', skin: 'phiHanhGia', phuKien: 'muPhiHanh', chu: '100 bài' },
  totNghiep: { vong: '#C9D6EA', vongBong: '#9DB4D6', long: '#6EA8EC', bieuCam: 'cuoi', skin: 'totNghiep', phuKien: 'khong', chu: null },
  tu1000: { vong: '#B79AE8', vongBong: '#8E6DD0', long: '#3C2670', bieuCam: 'vui', skin: 'phuThuy', phuKien: 'muPhuThuy', chu: '1000 từ' },
  diemTuyetDoi: { vong: '#F6A93B', vongBong: '#D98A1F', long: '#FFD84D', bieuCam: 'vui', skin: 'sieuAnhHung', phuKien: 'matNa', chu: '100%' },
};

/** Chữ dưới chân huy chương và tên đọc ở giao diện tiếng Anh. */
const HUY_HIEU_EN: Record<HuyHieuGauMa, { chu: string | null; ten: string }> = {
  chuoi7: { chu: '7 days', ten: '7-day streak' }, giaiTuan: { chu: 'Rank 1', ten: 'Weekly champion' }, bai100: { chu: '100 lessons', ten: '100 lessons' },
  totNghiep: { chu: null, ten: 'Course complete' }, tu1000: { chu: '1000 words', ten: '1000 words' }, diemTuyetDoi: { chu: '100%', ten: 'Perfect score' },
};

const SAO_TROI: ReadonlyArray<readonly [number, number, number, number]> = [
  [52, 104, 5, 0], [70, 190, 3.5, 0.4], [190, 84, 4, 0.8], [196, 196, 5, 0.2], [44, 150, 3, 1.1], [150, 62, 3, 0.6], [92, 66, 4, 1.3],
];

function LongHuyHieu({ loai, id }: { loai: HuyHieuGauMa; id: string }) {
  if (loai === 'chuoi7') {
    return (
      <g className={c.lua} data-lop="huy-hieu-lua">
        <path d="M120 18C152 54 200 90 196 150C194 204 158 240 120 240C82 240 46 204 44 150C42 108 68 94 80 64C88 90 100 100 108 94C100 66 108 40 120 18Z" fill="#F26B3A" />
        <path d="M120 84C142 110 170 134 168 172C166 210 144 234 120 234C96 234 74 210 72 172C71 146 86 136 94 118C100 134 110 140 114 134C110 116 114 100 120 84Z" fill="#FFC93C" />
      </g>
    );
  }
  if (loai === 'giaiTuan' || loai === 'diemTuyetDoi') {
    return (
      <g clipPath={`url(#${id}-long)`} data-lop={`huy-hieu-tia-${loai === 'giaiTuan' ? 'vang' : 'no'}`}>
        <g className={c.tiaNang}>
          <path d={sao(120, 146, 150, loai === 'giaiTuan' ? 40 : 66, loai === 'giaiTuan' ? 10 : 14)} fill={loai === 'giaiTuan' ? '#FFF6D6' : '#FFEC99'} />
        </g>
      </g>
    );
  }
  if (loai === 'bai100' || loai === 'tu1000') {
    return (
      <g data-lop={`huy-hieu-sao-${loai === 'bai100' ? 'vu-tru' : 'phep'}`}>
        {SAO_TROI.map(([x, y, r, tre]) => (
          <path key={`${x}-${y}`} className={c.nhapNhay} style={{ animationDelay: `${tre}s` }} d={sao(x, y, r * 1.6, r * 0.5, 4)} fill={loai === 'bai100' ? '#FFFFFF' : '#FFD84D'} />
        ))}
        {loai === 'bai100' && (
          <>
            <path d={elip(188, 110, 13)} fill="#F5892E" />
            <path d="M168 114Q188 100 208 106" fill="none" stroke="#FFD84D" strokeWidth={3.5} strokeLinecap="round" />
          </>
        )}
      </g>
    );
  }
  return null;
}

function TruocHuyHieu({ loai }: { loai: HuyHieuGauMa }) {
  if (loai === 'totNghiep') {
    return (
      <g transform="rotate(-24 172 214)" data-lop="huy-hieu-bang">
        <path d={vien(146, 204, 56, 20, 10)} fill="#FBF3E4" />
        <path d={vien(146, 204, 12, 20, 6)} fill="#E3D5BC" />
        <path d={vien(170, 202, 9, 24, 3)} fill="#E0563F" />
      </g>
    );
  }
  if (loai === 'tu1000') {
    return (
      <g data-lop="huy-hieu-dua-phep">
        <path d="M184 236L204 186" fill="none" stroke="#8F5A3C" strokeWidth={6} strokeLinecap="round" />
        <path className={c.nhapNhay} d={sao(206, 178, 14, 6)} fill="#FFD84D" />
      </g>
    );
  }
  if (loai === 'bai100') {
    return (
      <g transform="rotate(38 52 214)" data-lop="huy-hieu-ten-lua">
        <path d="M40 232L52 246L64 232Z" fill="#FFC93C" />
        <path d="M34 206L40 232H64L70 206Z" fill="#E0563F" />
        <path d="M40 188Q52 160 64 188V232H40Z" fill="#F4F6FA" />
        <path d={elip(52, 200, 6.5)} fill="#4FB6E3" />
      </g>
    );
  }
  return null;
}

export interface HuyHieuGauProps {
  loai: HuyHieuGauMa;
  /** Bề rộng (px). Cao = rộng × 1,1. */
  kichThuoc?: number;
  /** Chưa đạt: xám + mờ, đứng yên. */
  khoa?: boolean;
  /** Ẩn bảng chữ dưới chân huy chương. */
  khongChu?: boolean;
  dongDay?: boolean;
  nhan?: string;
  /** Ngôn ngữ của chữ trên huy chương. */
  tieng?: 'vi' | 'en';
  className?: string;
}

export function HuyHieuGau({ loai, kichThuoc = 120, khoa = false, khongChu = false, dongDay = true, nhan, tieng = 'vi', className }: HuyHieuGauProps) {
  const id = `hh${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const ref = useRef<SVGSVGElement>(null);
  const b = BANG_HUY_HIEU[loai];
  const dong = dongDay && !khoa;
  useChopMat(ref, dong && BANG_BIEU_CAM[b.bieuCam].mat === 'mo');
  const en = tieng === 'en' ? HUY_HIEU_EN[loai] : null;
  const chu = en ? en.chu : b.chu;
  const nhanDoc = nhan ?? (en ? `Badge: ${en.ten}${khoa ? ' (not earned yet)' : ''}` : `Huy hiệu ${TEN_HUY_HIEU[loai]}${khoa ? ' (chưa đạt)' : ''}`);
  const rongChu = chu ? Math.max(58, chu.length * 11 + 26) : 0;

  return (
    <svg
      ref={ref}
      className={lopGocGau(dong, `${c.huyHieu} ${khoa ? c.khoa : ''} ${className ?? ''}`)}
      style={{ width: kichThuoc, height: (kichThuoc * KHUNG_HUY_HIEU.cao) / KHUNG_HUY_HIEU.rong }}
      viewBox={`0 0 ${KHUNG_HUY_HIEU.rong} ${KHUNG_HUY_HIEU.cao}`}
      role={nhanDoc ? 'img' : 'presentation'}
      aria-label={nhanDoc || undefined}
      aria-hidden={nhanDoc ? undefined : true}
      data-huy-hieu={loai}
    >
      <clipPath id={`${id}-long`}>
        <path d={elip(120, 146, 98)} />
      </clipPath>
      <clipPath id={`${id}-ban-than`}>
        <path d="M22 -60H218V146A98 98 0 0 1 22 146Z" />
      </clipPath>

      <g data-lop="huy-hieu-vong">
        <Khoi id={`${id}-vong`} d={elip(120, 146, 112)} nen={b.vong} bong={b.vongBong} dx={-3} dy={-5} />
        <path d={elip(120, 146, 98)} fill={b.long} />
      </g>
      <LongHuyHieu loai={loai} id={id} />

      <g clipPath={`url(#${id}-ban-than)`} data-lop="huy-hieu-gau">
        <g transform="translate(0 56.8) scale(0.6)">
          <LopGau id={id} bieuCam={b.bieuCam} dang="dung" skin={b.skin} phuKien={b.phuKien} bongDat={false} hat={false} />
        </g>
      </g>
      <TruocHuyHieu loai={loai} />

      {chu && !khongChu && (
        <g data-lop="huy-hieu-bang-chu">
          <path d={vien(120 - rongChu / 2, 232, rongChu, 30, 15)} fill={b.vongBong} />
          <path d={vien(120 - rongChu / 2, 230, rongChu, 28, 14)} fill="#FFFFFF" />
          <text className={c.chuHuyHieu} x={120} y={250} fill={b.vongBong}>{chu}</text>
        </g>
      )}
    </svg>
  );
}

export default HuyHieuGau;
