/**
 * Phụ kiện ĐẦU của Gấu CT (mũ, kính, tai nghe…). Vẽ trong toạ độ khung gấu, nằm trong cụm đầu nên nghiêng/gật theo đầu.
 * Ba tầng (`lop`): `mat` = sát mặt, DƯỚI mày + mắt (mặt nạ) · `mu` = trên mặt (mũ) · `truoc` = trên cùng (kính, kính mũ phi hành).
 * Mũ trùm qua tai (`taiNgoaiMu`) ⇒ GauCT vẽ lại hai tai đè lên mũ để vết khía tai trái luôn lộ.
 */
import { MAU_GAU as M, elip, sao, vien, type PhuKienGau } from './hinhGau';
import { Khoi } from './GauCT';

const TAI_NGOAI: ReadonlySet<PhuKienGau> = new Set(['nonLa', 'muLen', 'muBaoHiem', 'muPhuThuy']);
export const taiNgoaiMu = (ma: PhuKienGau) => TAI_NGOAI.has(ma);

const THAN = '#3B3F52';

export function PhuKienDau({ ma, lop, id }: { ma: PhuKienGau; lop: 'mat' | 'mu' | 'truoc'; id: string }) {
  if (ma === 'khong') return null;

  if (lop === 'mat') {
    if (ma === 'matNa') {
      return (
        <g data-lop="phu-kien-mat-na">
          <Khoi id={`${id}-matna`} d="M106 112Q200 92 294 112Q300 138 290 156Q244 148 200 160Q156 148 110 156Q100 138 106 112Z" nen={M.khan} bong={M.khanBong} dx={-2} dy={-5} />
        </g>
      );
    }
    return null;
  }

  if (lop === 'truoc') {
    if (ma === 'kinhRam') {
      return (
        <g data-lop="phu-kien-kinh-ram">
          <path d={vien(106, 121, 32, 8, 4)} fill={THAN} />
          <path d={vien(262, 121, 32, 8, 4)} fill={THAN} />
          <path d={vien(184, 121, 32, 8, 4)} fill={THAN} />
          <path d={vien(131, 112, 60, 46, 19)} fill="#252836" />
          <path d={vien(209, 112, 60, 46, 19)} fill="#252836" />
          <path d="M150 118h11l-13 34h-11ZM228 118h11l-13 34h-11Z" fill="#FFFFFF" opacity={0.28} />
        </g>
      );
    }
    if (ma === 'muPhiHanh') {
      return (
        <g data-lop="phu-kien-mu-phi-hanh">
          <path d={elip(200, 128, 132)} fill="#BFE6FF" opacity={0.2} />
          <path d={elip(200, 128, 132)} fill="none" stroke="#F4F6FA" strokeWidth={10} />
          <path d="M104 78Q128 34 178 16" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" opacity={0.75} />
          <path d="M92 108Q94 100 97 93" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" opacity={0.75} />
        </g>
      );
    }
    return null;
  }

  switch (ma) {
    case 'nonLa':
      return (
        <g data-lop="phu-kien-non-la">
          <path d="M88 70L200 -8L312 70Q200 88 88 70Z" fill="#F2D48A" />
          <path d="M200 -8L312 70Q256 79 200 79Z" fill="#E2BC62" />
          <path d="M150 27L200 -8L250 27" fill="none" stroke="#C99F45" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />
        </g>
      );
    case 'taiNghe':
      return (
        <g data-lop="phu-kien-tai-nghe">
          <path d="M106 116Q100 30 200 30Q300 30 294 116" fill="none" stroke={THAN} strokeWidth={12} strokeLinecap="round" />
          <Khoi id={`${id}-tnT`} d={vien(86, 102, 34, 60, 17)} nen="#F0676B" bong="#D14C52" dx={-3} dy={-5} />
          <Khoi id={`${id}-tnP`} d={vien(280, 102, 34, 60, 17)} nen="#F0676B" bong="#D14C52" dx={-3} dy={-5} />
        </g>
      );
    case 'muLen':
      return (
        <g data-lop="phu-kien-mu-len" transform="translate(0 -8)">
          <Khoi id={`${id}-mulen`} d="M120 84Q118 12 200 12Q282 12 280 84Q200 66 120 84Z" nen="#E0563F" bong="#BF4230" dx={-4} dy={-6} />
          <Khoi id={`${id}-mulenVanh`} d="M112 70Q200 48 288 70Q293 84 286 96Q200 74 114 96Q107 84 112 70Z" nen="#F27E66" bong="#D9604A" dx={0} dy={-6} />
          <path d="M140 66v20M170 60v20M200 58v20M230 60v20M260 66v20" fill="none" stroke="#D9604A" strokeWidth={3.5} strokeLinecap="round" />
          <Khoi id={`${id}-mulenBong`} d={elip(200, 10, 17)} nen="#FBF3E4" bong="#E3D5BC" dx={-3} dy={-4} />
        </g>
      );
    case 'hoaTai':
      return (
        <g data-lop="phu-kien-hoa-tai">
          {[0, 72, 144, 216, 288].map((g) => (
            <path key={g} d={elip(262, 46, 8.5, 10)} fill="#F9B4CC" transform={`rotate(${g} 262 58)`} />
          ))}
          <path d={elip(262, 58, 5.5)} fill="#F6C445" />
        </g>
      );
    case 'laPhong':
      return (
        <g data-lop="phu-kien-la-phong" transform="translate(244 50) rotate(18)">
          <path d="M0 10V26" fill="none" stroke="#A8451C" strokeWidth={3.4} strokeLinecap="round" />
          <path d="M0 -22L5 -10L16 -14L12 -2L23 3L10 8L12 19L0 13L-12 19L-10 8L-23 3L-12 -2L-16 -14L-5 -10Z" fill="#E8612C" />
          <path d="M0 -22L5 -10L16 -14L12 -2L23 3L10 8L12 19L0 13Z" fill="#D14E1F" />
        </g>
      );
    case 'muBaoHiem':
      return (
        <g data-lop="phu-kien-mu-bao-hiem">
          <Khoi id={`${id}-mubh`} d="M106 102Q98 18 200 18Q302 18 294 102Q200 62 106 102Z" nen="#86CBE3" bong="#5FAECB" dx={-4} dy={-7} />
          <path d="M108 84Q200 42 292 84" fill="none" stroke={THAN} strokeWidth={9} strokeLinecap="round" />
          <path d={vien(186, 46, 28, 9, 4)} fill="#F2F5F7" />
          <path d={vien(148, 36, 50, 32, 14)} fill="#F2F5F7" />
          <path d={vien(202, 36, 50, 32, 14)} fill="#F2F5F7" />
          <path d={vien(154, 42, 38, 20, 9)} fill="#BFE6F5" />
          <path d={vien(208, 42, 38, 20, 9)} fill="#BFE6F5" />
          <path d="M162 45h8l-6 14h-8ZM216 45h8l-6 14h-8Z" fill="#FFFFFF" opacity={0.7} />
        </g>
      );
    case 'vuongMien':
      return (
        <g data-lop="phu-kien-vuong-mien">
          <Khoi id={`${id}-vm`} d="M146 62L136 12L170 36L200 2L230 36L264 12L254 62Q200 50 146 62Z" nen="#F6C445" bong="#D9A326" dx={-4} dy={-5} />
          <path d="M146 62Q200 50 254 62L253 52Q200 40 147 52Z" fill="#FFE07A" />
          <path d={elip(136, 12, 6.5)} fill="#FFE07A" />
          <path d={elip(200, 2, 6.5)} fill="#FFE07A" />
          <path d={elip(264, 12, 6.5)} fill="#FFE07A" />
          <path d="M200 26l7 9l-7 9l-7-9Z" fill="#E0563F" />
        </g>
      );
    case 'muPhuThuy':
      return (
        <g data-lop="phu-kien-mu-phu-thuy">
          <Khoi id={`${id}-mpt`} d="M138 64Q178 36 196 2Q212 -8 242 -2Q224 6 228 20Q242 44 264 64Q200 46 138 64Z" nen="#6B46C1" bong="#54349E" dx={-4} dy={-5} />
          <path d="M146 58Q200 40 256 58L260 66Q200 48 142 66Z" fill="#F6C445" />
          <Khoi id={`${id}-mptVanh`} d="M98 68Q200 34 302 68Q308 80 298 86Q200 56 102 86Q92 80 98 68Z" nen="#7C58D3" bong="#54349E" dx={0} dy={-5} />
          <path d={sao(212, 22, 9, 4)} fill="#FFD84D" />
        </g>
      );
    default:
      return null;
  }
}
