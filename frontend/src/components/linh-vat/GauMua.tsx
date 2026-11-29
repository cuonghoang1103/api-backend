'use client';

/**
 * <GauMua/> — Gấu CT theo BỐN MÙA: phụ kiện + hạt rơi (+ nền cảnh nếu `nen`).
 *   xuân: hoa anh đào cài tai · cánh hoa rơi          hè:  kính râm + miếng dưa hấu · mặt trời
 *   thu:  áo len + lá phong trên đầu · lá phong rơi   đông: mũ len · tuyết rơi
 * Mùa tự chọn theo ngày hiện tại (`muaTheoNgay`, lịch miền Bắc VN); ép bằng prop `mua`.
 * Skin theo ngôn ngữ (yukata…) LUÔN thắng áo của mùa — mùa thu khi đó chỉ còn lá phong + lá rơi.
 * Phụ kiện truyền tay (`phuKien`) thắng phụ kiện của mùa (vd. trò Tai thính cần tai nghe).
 */
import { useEffect, useId, useRef, useState } from 'react';
import { BANG_BIEU_CAM, KHUNG_GAU, TEN_MUA, elip, muaTheoNgay, sao, vien, type MuaGau, type PhuKienGau, type SkinGau } from './hinhGau';
import { LopGau, lopGocGau, useChopMat, type KieuBien, type LopGauProps } from './GauCT';
import c from './canh.module.css';

/** Mùa ⇒ đồ của gấu. */
export const DO_THEO_MUA: Record<MuaGau, { phuKien: PhuKienGau; skin?: SkinGau; doCam?: 'duaHau'; hat: 'canhHoa' | 'laPhong' | 'tuyet' | null }> = {
  xuan: { phuKien: 'hoaTai', hat: 'canhHoa' },
  he: { phuKien: 'kinhRam', doCam: 'duaHau', hat: null },
  thu: { phuKien: 'laPhong', skin: 'aoLen', hat: 'laPhong' },
  dong: { phuKien: 'muLen', hat: 'tuyet' },
};

/** Hạt rơi: [x, cỡ, thời lượng (s), trễ (s), lắc ngang, góc xoay cuối, trước gấu?]. Rơi từ y −40 tới 430 rồi lặp. */
export const HAT_ROI: ReadonlyArray<readonly [number, number, number, number, number, number, boolean]> = [
  [36, 1, 5.2, 0, 22, 240, false],
  [84, 0.8, 6.1, 1.4, -18, -200, true],
  [128, 1.1, 4.8, 2.6, 16, 300, false],
  [176, 0.7, 6.6, 0.7, -14, 180, false],
  [222, 1, 5.5, 3.3, 20, -260, false],
  [268, 0.85, 5.9, 1.9, -22, 220, true],
  [312, 1.15, 4.6, 0.3, 14, -180, false],
  [356, 0.75, 6.3, 2.9, -16, 280, true],
  [60, 0.9, 5.7, 4.1, 18, 200, false],
  [338, 1, 5.1, 4.6, -20, -240, false],
];

const MAU_HAT = {
  canhHoa: ['#F9B4CC', '#FBD0DE', '#F28FB1'],
  laPhong: ['#E8612C', '#F5892E', '#D9A326'],
  tuyet: ['#FFFFFF', '#EAF3FB', '#FFFFFF'],
} as const;

function Hat({ loai, i }: { loai: 'canhHoa' | 'laPhong' | 'tuyet'; i: number }) {
  const [x, co, tg, tre, lac, xoay] = HAT_ROI[i];
  const mau = MAU_HAT[loai][i % 3];
  const kieu = { '--tg': `${tg}s`, '--tre': `${-tre}s`, '--lac': `${lac}px`, '--xoay': `${xoay}deg` } as KieuBien;
  return (
    <g transform={`translate(${x} 0) scale(${co})`}>
      {loai === 'canhHoa' && <path className={c.hatRoi} style={kieu} d="M0 -9C7 -7 8 3 0 9C-8 3 -7 -7 0 -9Z" fill={mau} />}
      {loai === 'laPhong' && <path className={c.hatRoi} style={kieu} d="M0 -13L3 -6L10 -8L7 -1L14 2L6 5L7 11L0 8L-7 11L-6 5L-14 2L-7 -1L-10 -8L-3 -6Z" fill={mau} />}
      {loai === 'tuyet' && <path className={c.hatRoi} style={kieu} d={elip(0, 0, 5.5)} fill={mau} stroke="#CFE0F0" strokeWidth={1} />}
    </g>
  );
}

function Nen({ mua, clip }: { mua: MuaGau; clip: string }) {
  return (
    <g clipPath={`url(#${clip})`} data-lop={`mua-${mua}-nen`}>
      {mua === 'xuan' && (
        <>
          <path d="M0 0H400V420H0Z" fill="#DDF1FB" />
          <path d={elip(200, 430, 290, 86)} fill="#BFE3A6" />
          <path d={elip(200, 444, 250, 70)} fill="#A9D68D" />
          <path d="M-10 26Q70 46 150 20" fill="none" stroke="#9A6A4B" strokeWidth={9} strokeLinecap="round" />
          <path d="M70 38Q96 62 108 92" fill="none" stroke="#9A6A4B" strokeWidth={6} strokeLinecap="round" />
          {[[22, 22], [62, 40], [104, 30], [146, 18], [100, 78], [36, 58], [330, 30], [372, 60], [296, 14]].map(([x, y], i) => (
            <g key={i}>
              <path d={elip(x, y, 15)} fill={i % 2 ? '#F9B4CC' : '#FBD0DE'} />
              <path d={elip(x, y, 4.5)} fill="#F6C445" />
            </g>
          ))}
        </>
      )}
      {mua === 'he' && (
        <>
          <path d="M0 0H400V420H0Z" fill="#C4EEF6" />
          <g className={c.tiaNang}>
            <path d={sao(326, 70, 62, 44, 12)} fill="#FFE98A" />
          </g>
          <path d={elip(326, 70, 36)} fill="#FFD84D" />
          <path d="M0 230H400V330H0Z" fill="#4CC3CF" />
          <path d="M30 256h44M250 250h60M120 282h52M300 290h46" fill="none" stroke="#9BE3E8" strokeWidth={5} strokeLinecap="round" />
          <path d="M0 318Q100 300 200 316Q300 332 400 312V420H0Z" fill="#F8DC8C" />
          <path d="M0 356Q120 340 220 356Q320 370 400 352V420H0Z" fill="#F2CD70" />
        </>
      )}
      {mua === 'thu' && (
        <>
          <path d="M0 0H400V420H0Z" fill="#FBE5BC" />
          <path d={elip(40, 40, 96, 70)} fill="#F5A44A" />
          <path d={elip(120, 10, 70, 44)} fill="#F5892E" />
          <path d={elip(366, 36, 90, 64)} fill="#EE7B3A" />
          <path d={elip(290, 4, 60, 40)} fill="#F5A44A" />
          <path d={elip(20, 300, 90, 60)} fill="#F7BE6E" />
          <path d={elip(384, 300, 96, 62)} fill="#F7BE6E" />
          <path d={elip(200, 436, 300, 92)} fill="#F3B45A" />
          <path d={elip(200, 452, 250, 70)} fill="#EBA043" />
        </>
      )}
      {mua === 'dong' && (
        <>
          <path d="M0 0H400V420H0Z" fill="#DCE9F7" />
          <path d={elip(80, 330, 190, 60)} fill="#EEF5FC" />
          <path d={elip(330, 340, 180, 56)} fill="#F6FAFE" />
          <path d={elip(200, 440, 320, 90)} fill="#FFFFFF" />
          {/* Người tuyết nhỏ góc trái */}
          <path d={elip(62, 356, 30)} fill="#FFFFFF" />
          <path d={elip(62, 356, 30)} fill="none" stroke="#DCE9F7" strokeWidth={2} />
          <path d={elip(62, 314, 21)} fill="#FFFFFF" />
          <path d={elip(62, 314, 21)} fill="none" stroke="#DCE9F7" strokeWidth={2} />
          <path d={elip(55, 310, 2.6)} fill="#3B3F52" />
          <path d={elip(69, 310, 2.6)} fill="#3B3F52" />
          <path d="M62 316L80 320L62 323Z" fill="#F5892E" />
          <path d={vien(44, 329, 36, 8, 4)} fill="#E0563F" />
        </>
      )}
    </g>
  );
}

export interface GauMuaProps extends Omit<LopGauProps, 'doCam' | 'hat'> {
  /** Ép mùa; bỏ trống / `tuDong` = theo ngày hiện tại. */
  mua?: MuaGau | 'tuDong';
  /** Vẽ nền cảnh của mùa (thẻ bo góc). Tắt = chỉ gấu + phụ kiện + hạt rơi trên nền trang. */
  nen?: boolean;
  /** Hạt rơi (cánh hoa / lá / tuyết). */
  hatRoi?: boolean;
  kichThuoc?: number;
  dongDay?: boolean;
  nhan?: string;
  className?: string;
}

export function GauMua({
  mua = 'tuDong', nen = false, hatRoi = true, kichThuoc = 220, dongDay = true, nhan, className,
  bieuCam = 'vui', dang = 'vayChao', skin = 'khong', phuKien, mieng, bongDat = true,
}: GauMuaProps) {
  const id = `mua${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const ref = useRef<SVGSVGElement>(null);
  // Mùa tự động chỉ tính SAU khi gắn (ngày của máy người xem) — máy chủ và lần vẽ đầu ra gấu chưa có đồ mùa, không lệch hydrate.
  const [tuDong, setTuDong] = useState<MuaGau | null>(null);
  useEffect(() => { if (mua === 'tuDong') setTuDong(muaTheoNgay()); }, [mua]);
  const m = mua === 'tuDong' ? tuDong : mua;
  const doMua = m ? DO_THEO_MUA[m] : null;
  useChopMat(ref, dongDay && BANG_BIEU_CAM[bieuCam].mat === 'mo');

  const skinDung = skin !== 'khong' ? skin : doMua?.skin ?? 'khong';
  const pkDung = phuKien && phuKien !== 'khong' ? phuKien : doMua?.phuKien ?? 'khong';
  const hat = hatRoi && doMua?.hat ? doMua.hat : null;
  const nhanDoc = nhan ?? `Gấu CT${m ? ` — mùa ${TEN_MUA[m].toLowerCase()}` : ''}`;

  return (
    <svg
      ref={ref}
      className={lopGocGau(dongDay, `${c.mua} ${className ?? ''}`)}
      style={{ width: kichThuoc, height: (kichThuoc * KHUNG_GAU.cao) / KHUNG_GAU.rong, overflow: nen ? 'hidden' : 'visible', borderRadius: nen ? kichThuoc * 0.09 : undefined }}
      viewBox={`0 0 ${KHUNG_GAU.rong} ${KHUNG_GAU.cao}`}
      role={nhanDoc ? 'img' : 'presentation'}
      aria-label={nhanDoc || undefined}
      aria-hidden={nhanDoc ? undefined : true}
      data-mua={m ?? ''}
    >
      {nen && m && (
        <>
          <clipPath id={`${id}-khung`}>
            <path d={vien(0, 0, 400, 420, 36)} />
          </clipPath>
          <Nen mua={m} clip={`${id}-khung`} />
        </>
      )}
      {hat && (
        <g data-lop={`mua-hat-sau-${hat}`}>
          {HAT_ROI.map((h, i) => (h[6] ? null : <Hat key={i} loai={hat} i={i} />))}
        </g>
      )}
      <g transform={nen ? 'translate(40 46) scale(0.8)' : undefined}>
        <LopGau id={id} bieuCam={bieuCam} dang={dang} skin={skinDung} phuKien={pkDung} mieng={mieng} bongDat={bongDat} doCam={doMua?.doCam} />
      </g>
      {hat && (
        <g data-lop={`mua-hat-truoc-${hat}`}>
          {HAT_ROI.map((h, i) => (h[6] ? <Hat key={i} loai={hat} i={i} /> : null))}
        </g>
      )}
    </svg>
  );
}

export default GauMua;
