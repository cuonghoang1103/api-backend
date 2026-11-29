'use client';

/**
 * <GauCT/> — linh vật của CT Language: chú gấu 2D phẳng, vẽ bằng SVG tách lớp, hoạt hình bằng CSS.
 *
 *   <GauCT bieuCam="anMung" dang="nhay" kichThuoc={220} />
 *   <GauCT bieuCam="buon" skin="yukata" />
 *
 * · Hình + bảng số đo: `hinhGau.ts` (nguồn sự thật, iOS dựng lại theo đó).
 * · Lớp phủ đồ: `SkinGau.tsx`.
 * · Chuyển động: `GauCT.module.css`. Đổi `bieuCam`/`dang` KHÔNG gắn lại phần tử nào — chỉ đổi biến CSS và
 *   độ mờ, nên mọi thay đổi đều trượt mượt (mắt, mày, tay, chân) thay vì nhảy hình.
 * · Chớp mắt: hẹn giờ ngẫu nhiên 2,2–5,6 s, thỉnh thoảng chớp đôi; tắt khi mắt đang nhắm, khi `dongDay = false`
 *   và khi máy đặt "giảm chuyển động".
 *
 * Mỗi nhóm có `data-lop="<tên lớp>"` — script xuất SVG từng lớp cho iOS đọc đúng các nhóm đó.
 * Gấu pixel cũ (`GauPixel`) vẫn là mặt của AI chat; con này là linh vật của việc HỌC.
 */
import { useEffect, useId, useRef, type CSSProperties } from 'react';
import {
  BANG_BIEU_CAM,
  BANG_DANG,
  GIAY_MAU,
  HINH,
  KHUNG_GAU,
  MAU_GAU as M,
  MIENG,
  MIENG_GAU,
  TAM,
  TEN_BIEU_CAM,
  elip,
  sao,
  type BieuCamGau,
  type DangGau,
  type MiengGau,
  type SkinGau,
} from './hinhGau';
import { AoThan, MuDau, TayAo, mauTayAo } from './SkinGau';
import s from './GauCT.module.css';

export interface GauCTProps {
  bieuCam?: BieuCamGau;
  dang?: DangGau;
  /** Bề rộng (px). Cao = rộng × 1,05. */
  kichThuoc?: number;
  skin?: SkinGau;
  /** Ép hình miệng (vd. nhép miệng khi đọc mẫu câu) — bỏ trống thì theo biểu cảm. */
  mieng?: MiengGau;
  /** `false` = đứng yên hoàn toàn (ảnh tĩnh, danh sách dài). */
  dongDay?: boolean;
  bongDat?: boolean;
  /** Nhãn cho trình đọc màn hình. Truyền chuỗi rỗng nếu gấu chỉ để trang trí. */
  nhan?: string;
  className?: string;
}

type KieuBien = CSSProperties & Record<`--${string}`, string | number>;
const goc = (t: readonly [number, number]) => `${t[0]}px ${t[1]}px`;

/** Một khối = màu nền + đúng một lớp bóng phẳng: tô cả khối bằng màu bóng, rồi đè bản màu nền lệch (dx, dy),
 *  cắt theo chính khối đó ⇒ còn lại một vành bóng ở phía ngược hướng lệch. */
function Khoi({ id, d, nen, bong, dx = -4, dy = -7 }: { id: string; d: string; nen: string; bong: string; dx?: number; dy?: number }) {
  return (
    <>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={bong} />
      <g clipPath={`url(#${id})`}>
        <path d={d} fill={nen} transform={`translate(${dx} ${dy})`} />
      </g>
    </>
  );
}

function Mat({ id, tam, ben, kieu }: { id: string; tam: readonly [number, number]; ben: 'T' | 'P'; kieu: 'mo' | 'cuoi' | 'nham' }) {
  const [cx, cy] = tam;
  return (
    <g data-lop={`mat-${ben}`}>
      <g className={s.mo} style={{ opacity: kieu === 'mo' ? 1 : 0 }}>
        <g className={s.mat} style={{ transformOrigin: goc(tam) }}>
          <clipPath id={id}>
            <circle cx={cx} cy={cy} r={20} />
          </clipPath>
          <circle cx={cx} cy={cy} r={20} fill={M.trang} data-lop={`mat-${ben}-trong`} />
          <g clipPath={`url(#${id})`}>
            <g className={s.nguoi} style={{ transformOrigin: goc(tam) }} data-lop={`mat-${ben}-con-nguoi`}>
              <circle cx={cx} cy={cy} r={14} fill={M.conNguoi} />
              <circle cx={cx - 5} cy={cy - 6} r={4.6} fill={M.trang} data-lop={`mat-${ben}-cham-sang`} />
              <circle cx={cx + 5.5} cy={cy + 5} r={2} fill={M.trang} opacity={0.85} />
            </g>
            <rect
              className={`${s.mi} ${ben === 'P' ? s.miP : ''}`}
              style={{ transformOrigin: `${cx}px ${cy - 20}px` }}
              x={cx - 34}
              y={cy - 72}
              width={68}
              height={52}
              fill={M.mi}
              data-lop={`mat-${ben}-mi`}
            />
          </g>
        </g>
      </g>
      <g className={s.mo} style={{ opacity: kieu === 'cuoi' ? 1 : 0 }}>
        <path d={ben === 'T' ? HINH.matCuoiT : HINH.matCuoiP} fill="none" stroke={M.conNguoi} strokeWidth={5.5} strokeLinecap="round" />
      </g>
      <g className={s.mo} style={{ opacity: kieu === 'nham' ? 1 : 0 }}>
        <path d={ben === 'T' ? HINH.miNhamT : HINH.miNhamP} fill={M.mi} />
        <path d={ben === 'T' ? HINH.matNhamT : HINH.matNhamP} fill="none" stroke={M.conNguoi} strokeWidth={4.5} strokeLinecap="round" />
      </g>
    </g>
  );
}

function Mieng({ id, dang }: { id: string; dang: MiengGau }) {
  return (
    <g data-lop="mieng">
      {MIENG_GAU.map((ten) => {
        const m = MIENG[ten];
        return (
          <g key={ten} className={s.mo} style={{ opacity: ten === dang ? 1 : 0 }} data-lop={`mieng-${ten}`}>
            {m.net && <path d={m.net} fill="none" stroke={M.mui} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />}
            {m.khoi && (
              <>
                <clipPath id={`${id}-${ten}`}>
                  <path d={m.khoi} />
                </clipPath>
                <path d={m.khoi} fill={M.mieng} />
                <g clipPath={`url(#${id}-${ten})`}>
                  {m.luoi && <path d={m.luoi} fill={M.luoi} />}
                  {m.rang && <rect x={170} y={156} width={60} height={15.5} fill={M.trang} />}
                </g>
              </>
            )}
          </g>
        );
      })}
    </g>
  );
}

const chuZ = (x: number, y: number, c: number) => `M${x} ${y}h${c}l${-c} ${c * 1.15}h${c}`;

export default function GauCT({
  bieuCam = 'vui',
  dang = 'dung',
  kichThuoc = 200,
  skin = 'khong',
  mieng,
  dongDay = true,
  bongDat = true,
  nhan,
  className,
}: GauCTProps) {
  const id = `gau${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const svgRef = useRef<SVGSVGElement>(null);
  const mat = BANG_BIEU_CAM[bieuCam];
  const than = BANG_DANG[dang];

  /* Tay phụ vẽ đè phía trước chỉ hiện khi tay tương ứng đang rảnh. */
  const chongCam = bieuCam === 'suyNghi' && (dang === 'dung' || dang === 'vayChao' || dang === 'chiTay');
  const khoanhTay = bieuCam === 'doi' && dang === 'dung';
  const tayAo = mauTayAo(skin);
  const tayTruoc = tayAo ?? { nen: M.long, bong: M.longBong };

  const nhin = mat.mat === 'mo' && than.nhin ? than.nhin : mat.nguoi;
  const miY = mat.mi.y + (than.nhin ? 7 : 0);
  const mayP = mat.mayP ?? { y: mat.may.y, xoay: -mat.may.xoay };
  const hinhMieng = mieng ?? mat.mieng;
  const coGiayMau = mat.giayMau || than.giayMau;
  const matMo = mat.mat === 'mo';

  /* Chớp mắt: bật/tắt lớp thẳng trên DOM để không vẽ lại cả cây mỗi vài giây. */
  useEffect(() => {
    if (!dongDay || !matMo) return;
    if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let song = true;
    const hen: number[] = [];
    const chop = (lan: number) => {
      const svg = svgRef.current;
      if (!svg || !song) return;
      svg.classList.add(s.chop);
      hen.push(
        window.setTimeout(() => {
          svg.classList.remove(s.chop);
          if (lan > 1) hen.push(window.setTimeout(() => chop(lan - 1), 130));
        }, 120),
      );
    };
    const vong = () => {
      hen.push(
        window.setTimeout(
          () => {
            chop(Math.random() < 0.2 ? 2 : 1);
            vong();
          },
          2200 + Math.random() * 3400,
        ),
      );
    };
    vong();
    return () => {
      song = false;
      hen.forEach((h) => window.clearTimeout(h));
      svgRef.current?.classList.remove(s.chop);
    };
  }, [dongDay, matMo]);

  const bienGoc: KieuBien = {
    width: kichThuoc,
    height: (kichThuoc * KHUNG_GAU.cao) / KHUNG_GAU.rong,
    '--mat-tl': mat.matTyLe,
    '--nx': `${nhin.x}px`,
    '--ny': `${nhin.y}px`,
    '--ns': mat.nguoi.tyLe,
    '--mi-y': `${miY}px`,
    '--mi-xoay': `${mat.mi.xoay}deg`,
    '--ngoi': than.ngoi ? '26px' : '0px',
  };
  const lop = [s.goc, dongDay ? '' : s.tinh, className ?? ''].filter(Boolean).join(' ');
  const nhanDoc = nhan ?? `Gấu CT — ${TEN_BIEU_CAM[bieuCam].toLowerCase()}`;

  const tay = (ben: 'T' | 'P') => {
    const trai = ben === 'T';
    const vai = trai ? TAM.vaiT : TAM.vaiP;
    const an = trai ? chongCam || khoanhTay : khoanhTay;
    const dem = trai ? than.demT : than.demP;
    const lap = than.lap === 'vay' && !trai ? s.vay : than.lap === 'bom' ? s.bom : '';
    return (
      <g
        className={`${s.tay} ${s.mo}`}
        style={{ transformOrigin: goc(vai), '--goc': `${trai ? than.tayT : than.tayP}deg`, '--dai': trai ? than.tayDaiT : than.tayDaiP, opacity: an ? 0 : 1 } as KieuBien}
        data-lop={`tay-${ben}`}
      >
        <g className={lap} style={{ transformOrigin: goc(vai), '--huong': trai ? 1 : -1 } as KieuBien}>
          {!trai && (
            <path className={s.mo} style={{ opacity: than.ngon ? 1 : 0 }} d={HINH.ngonP} fill={M.long} data-lop="tay-P-ngon" />
          )}
          <Khoi id={`${id}-tay${ben}`} d={trai ? HINH.tayT : HINH.tayP} nen={M.long} bong={M.longBong} dx={trai ? 3 : -3} dy={-4} />
          <path className={s.mo} style={{ opacity: dem ? 1 : 0 }} d={trai ? HINH.demT : HINH.demP} fill={M.longBong} data-lop={`tay-${ben}-dem`} />
          <TayAo skin={skin} ben={ben} clip={`${id}-tay${ben}`} />
        </g>
      </g>
    );
  };

  const chan = (ben: 'T' | 'P') => {
    const trai = ben === 'T';
    return (
      <g
        className={s.chan}
        style={{ transformOrigin: goc(trai ? TAM.hongT : TAM.hongP), '--goc': `${trai ? than.chanT : than.chanP}deg`, '--dai': 1 } as KieuBien}
        data-lop={`chan-${ben}`}
      >
        <Khoi id={`${id}-chan${ben}`} d={trai ? HINH.chanT : HINH.chanP} nen={M.long} bong={M.longBong} dx={-4} dy={-5} />
      </g>
    );
  };

  return (
    <svg
      ref={svgRef}
      className={lop}
      style={bienGoc}
      viewBox={`0 0 ${KHUNG_GAU.rong} ${KHUNG_GAU.cao}`}
      role={nhanDoc ? 'img' : 'presentation'}
      aria-label={nhanDoc || undefined}
      aria-hidden={nhanDoc ? undefined : true}
      data-bieu-cam={bieuCam}
      data-dang={dang}
      data-skin={skin}
    >
      {bongDat && (
        <path
          className={`${s.bongDat} ${than.lap === 'nhay' ? s.bongNhay : ''}`}
          style={{ transformOrigin: goc(TAM.dat) }}
          d={HINH.bongDat}
          data-lop="bong-dat"
        />
      )}

      <g className={than.lap === 'nhay' ? s.nhay : undefined} style={{ transformOrigin: goc(TAM.dat) }}>
        <g className={s.mo} style={{ opacity: than.ngoi ? 0 : 1 }} data-lop="chan">
          {chan('T')}
          {chan('P')}
        </g>
        <g className={s.mo} style={{ opacity: than.ngoi ? 1 : 0 }} data-lop="ngoi-dui">
          <Khoi id={`${id}-duiT`} d={HINH.duiT} nen={M.long} bong={M.longBong} dx={2} dy={-5} />
          <Khoi id={`${id}-duiP`} d={HINH.duiP} nen={M.long} bong={M.longBong} dx={-2} dy={-5} />
        </g>

        <g className={s.thanTren}>
          <g className={s.nhip}>
            {tay('T')}
            {tay('P')}
          </g>

          <g className={s.than} style={{ transformOrigin: goc(TAM.than) }} data-lop="than">
            <Khoi id={`${id}-than`} d={HINH.than} nen={M.long} bong={M.longBong} />
            <path d={HINH.bung} fill={M.kem} data-lop="bung" />
            <AoThan skin={skin} clip={`${id}-than`} />
          </g>

          <g className={s.nhip}>
            <g data-lop="khan">
              <g className={s.duoiKhan} style={{ transformOrigin: goc(TAM.duoiKhan) }} data-lop="khan-duoi">
                <Khoi id={`${id}-duoi`} d={HINH.duoiKhan} nen={M.khan} bong={M.khanBong} dx={-5} dy={-3} />
              </g>
              <Khoi id={`${id}-khan`} d={HINH.khan} nen={M.khan} bong={M.khanBong} dx={0} dy={-7} />
              <path d={HINH.ghim} fill={M.sao} stroke={M.sao} strokeWidth={3} strokeLinejoin="round" data-lop="khan-ghim" />
            </g>

            <g className={s.mo} style={{ opacity: than.sach ? 1 : 0 }} data-lop="sach">
              <path d="M150 268L200 278L250 268L255 273L200 284L145 273Z" fill={M.kem} />
              <path d="M145 273L200 284V332L145 321Z" fill="#B25C45" />
              <path d="M255 273L200 284V332L255 321Z" fill="#8F4534" />
              <path d={sao(172, 301, 9, 4.2)} fill={M.lapLanh} />
              <Khoi id={`${id}-banT`} d={elip(145, 302, 15)} nen={M.long} bong={M.longBong} dx={-2} dy={-4} />
              <Khoi id={`${id}-banP`} d={elip(255, 302, 15)} nen={M.long} bong={M.longBong} dx={-2} dy={-4} />
            </g>
          </g>

          <g
            className={s.dau}
            style={{ transformOrigin: goc(TAM.co), '--dau-y': `${than.dauY}px`, '--dau-xoay': `${mat.dau}deg` } as KieuBien}
          >
            <g className={s.nhip}>
              <g className={mat.zzz ? s.guc : undefined} style={{ transformOrigin: goc(TAM.co) }} data-lop="dau">
                <g data-lop="tai-T">
                  <Khoi id={`${id}-taiT`} d={HINH.taiT} nen={M.long} bong={M.longBong} dx={-2} dy={-4} />
                  <path d={HINH.taiTrongT} fill={M.longBong} />
                </g>
                <g data-lop="tai-P">
                  <Khoi id={`${id}-taiP`} d={HINH.taiP} nen={M.long} bong={M.longBong} dx={-2} dy={-4} />
                  <path d={HINH.taiTrongP} fill={M.longBong} />
                </g>
                <g data-lop="dau-nen">
                  <Khoi id={`${id}-dau`} d={HINH.dau} nen={M.long} bong={M.longBong} dx={-3} dy={-8} />
                </g>

                <g className={s.mo} style={{ opacity: mat.ma ? 0.85 : 0 }} data-lop="ma">
                  <path d={HINH.maT} fill={M.ma} />
                  <path d={HINH.maP} fill={M.ma} />
                </g>

                <path
                  className={s.may}
                  style={{ transformOrigin: '160px 96px', '--my': `${mat.may.y}px`, '--mx': `${mat.may.xoay}deg` } as KieuBien}
                  d={HINH.mayT}
                  fill="none"
                  stroke={M.may}
                  strokeWidth={5.5}
                  strokeLinecap="round"
                  data-lop="may-T"
                />
                <path
                  className={s.may}
                  style={{ transformOrigin: '240px 96px', '--my': `${mayP.y}px`, '--mx': `${mayP.xoay}deg` } as KieuBien}
                  d={HINH.mayP}
                  fill="none"
                  stroke={M.may}
                  strokeWidth={5.5}
                  strokeLinecap="round"
                  data-lop="may-P"
                />

                <Mat id={`${id}-matT`} tam={TAM.matT} ben="T" kieu={mat.mat} />
                <Mat id={`${id}-matP`} tam={TAM.matP} ben="P" kieu={mat.mat} />

                <path d={HINH.mom} fill={M.kem} data-lop="mom" />
                <path d={HINH.mui} fill={M.mui} data-lop="mui" />
                <Mieng id={`${id}-mieng`} dang={hinhMieng} />

                {mat.nuocMat && <path className={s.nuocMat} d={HINH.nuocMat} fill={M.nuocMat} data-lop="nuoc-mat" />}
                {mat.lapLanh && (
                  <g fill={M.lapLanh} data-lop="lap-lanh">
                    <path className={s.lapLanh} d={sao(116, 120, 11, 3.4, 4)} />
                    <path className={s.lapLanh} style={{ animationDelay: '.5s' }} d={sao(286, 116, 9, 2.8, 4)} />
                    <path className={s.lapLanh} style={{ animationDelay: '.9s' }} d={sao(298, 150, 6, 2, 4)} />
                  </g>
                )}

                <MuDau skin={skin} />
              </g>
            </g>
          </g>

          <g className={s.nhip} data-lop="tay-truoc">
            <g className={s.mo} style={{ opacity: chongCam ? 1 : 0 }} data-lop="tay-truoc-chong-cam">
              <path d="M150 325Q140 266 188 221" fill="none" stroke={tayTruoc.bong} strokeWidth={40} strokeLinecap="round" />
              <path d="M146 320Q137 262 185 217" fill="none" stroke={tayTruoc.nen} strokeWidth={40} strokeLinecap="round" />
              <Khoi id={`${id}-banCam`} d={elip(188, 214, 21)} nen={M.long} bong={M.longBong} dx={-3} dy={-4} />
            </g>
            <g className={s.mo} style={{ opacity: khoanhTay ? 1 : 0 }} data-lop="tay-truoc-khoanh">
              <path d="M134 268Q170 306 246 298" fill="none" stroke={tayTruoc.bong} strokeWidth={36} strokeLinecap="round" />
              <path d="M132 264Q168 302 244 294" fill="none" stroke={tayTruoc.nen} strokeWidth={36} strokeLinecap="round" />
              <path d={elip(246, 295, 18)} fill={M.long} />
              <path d="M266 268Q230 306 154 298" fill="none" stroke={tayTruoc.bong} strokeWidth={36} strokeLinecap="round" />
              <path d="M268 264Q232 302 156 294" fill="none" stroke={tayTruoc.nen} strokeWidth={36} strokeLinecap="round" />
              <Khoi id={`${id}-banKhoanh`} d={elip(154, 295, 18)} nen={M.long} bong={M.longBong} dx={-2} dy={-4} />
            </g>
          </g>
        </g>

        <g className={s.mo} style={{ opacity: than.ngoi ? 1 : 0 }} data-lop="ngoi-ban-chan">
          <Khoi id={`${id}-bcT`} d={HINH.banChanT} nen={M.long} bong={M.longBong} dx={-2} dy={-4} />
          <Khoi id={`${id}-bcP`} d={HINH.banChanP} nen={M.long} bong={M.longBong} dx={-2} dy={-4} />
          <path d={HINH.demChanT} fill={M.longBong} />
          <path d={HINH.demChanP} fill={M.longBong} />
        </g>
      </g>

      {mat.zzz && (
        <g fill="none" stroke={M.mui} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" data-lop="zzz">
          <path className={s.zzz} d={chuZ(300, 92, 9)} />
          <path className={s.zzz} style={{ animationDelay: '.55s' }} d={chuZ(316, 70, 12)} />
          <path className={s.zzz} style={{ animationDelay: '1.1s' }} d={chuZ(336, 42, 16)} />
        </g>
      )}

      {coGiayMau && (
        <g data-lop="giay-mau">
          {GIAY_MAU.map(([x, y, w, h, xoay, mau, tre]) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${xoay})`}>
              <rect className={s.giay} style={{ animationDelay: `${tre}s` }} x={-w / 2} y={-h / 2} width={w} height={h} rx={1.5} fill={mau} />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
