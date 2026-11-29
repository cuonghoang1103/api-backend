/**
 * Skin (lớp phủ đồ) của Gấu CT. Mỗi skin tối đa BA mảnh, mỗi mảnh gắn vào đúng một lớp của gấu nên tự chuyển
 * động theo lớp đó — không skin nào phải biết về dáng hay biểu cảm:
 *   · `AoThan`  — vẽ TRONG nhóm thân, cắt theo đường thân (thở cùng thân).
 *   · `TayAo`   — vẽ TRONG nhóm tay, toạ độ tay buông thẳng (xoay cùng tay).
 *   · `MuDau`   — vẽ TRONG nhóm đầu, trên cùng (nghiêng/gật cùng đầu).
 * Khăn xanh ngọc + ghim sao LUÔN nằm trên áo: đó là dấu nhận dạng, skin không được che.
 *
 * Thêm skin mới: thêm mã vào `SKIN_GAU` (hinhGau.ts) rồi thêm nhánh ở ba hàm dưới + `mauTayAo`.
 */
import { HINH, elip, sao, vien, type SkinGau } from './hinhGau';

const YUKATA = { nen: '#3F4FA0', bong: '#2F3C80', hoa: '#93A4EE', co: '#F6F0E1', obi: '#E0563F', obiBong: '#BF4230' };
const LE_HOI = { nen: '#D9372C', bong: '#B32820', vang: '#F6C445', vangBong: '#D9A326' };
const HOC_SINH = { nen: '#2C3E73', bong: '#1F2D57', ve: '#3D5396', somi: '#F8FAFC', caVat: '#D9372C', vang: '#F6C445' };
const TOT_NGHIEP = { nen: '#2A3553', bong: '#1B2440', vang: '#F6C445' };

/** Skin "áo trơn": thân một màu + tay áo có cổ tay — chi tiết riêng vẽ thêm trong `AoThan`. */
const AO_TRON: Partial<Record<SkinGau, { nen: string; bong: string; coTay: string; ten: string }>> = {
  totNghiep: { nen: TOT_NGHIEP.nen, bong: TOT_NGHIEP.bong, coTay: TOT_NGHIEP.vang, ten: 'totnghiep' },
  aoLen: { nen: '#E8743B', bong: '#C95A28', coTay: '#F6C99A', ten: 'aolen' },
  phiHanhGia: { nen: '#F4F6FA', bong: '#D3D9E5', coTay: '#F0676B', ten: 'phihanhgia' },
  phuThuy: { nen: '#6B46C1', bong: '#54349E', coTay: '#F6C445', ten: 'phuthuy' },
  sieuAnhHung: { nen: '#E0483E', bong: '#BC362E', coTay: '#FFD84D', ten: 'sieuanhhung' },
};

/** Màu tay áo — tay phụ vẽ đè phía trước (chống cằm, khoanh tay) dùng để khớp với áo. `null` = tay trần. */
export function mauTayAo(skin: SkinGau): { nen: string; bong: string } | null {
  if (skin === 'yukata') return { nen: YUKATA.nen, bong: YUKATA.bong };
  if (skin === 'leHoi') return { nen: LE_HOI.nen, bong: LE_HOI.bong };
  if (skin === 'hocSinh') return { nen: HOC_SINH.nen, bong: HOC_SINH.bong };
  const tron = AO_TRON[skin];
  if (tron) return { nen: tron.nen, bong: tron.bong };
  return null;
}

const HOA_YUKATA: ReadonlyArray<readonly [number, number]> = [
  [142, 268], [172, 322], [150, 338], [258, 318], [232, 342], [262, 268], [204, 330],
];

export function AoThan({ skin, clip }: { skin: SkinGau; clip: string }) {
  if (skin === 'yukata') {
    return (
      <g clipPath={`url(#${clip})`} data-lop="skin-yukata-than">
        <path d={HINH.than} fill={YUKATA.bong} />
        <g transform="translate(-4 -7)">
          <path d={HINH.than} fill={YUKATA.nen} />
        </g>
        {HOA_YUKATA.map(([x, y]) => (
          <g key={`${x}-${y}`} fill={YUKATA.hoa}>
            <path d={elip(x - 4, y, 3.2)} />
            <path d={elip(x + 4, y, 3.2)} />
            <path d={elip(x, y - 4, 3.2)} />
            <path d={elip(x, y + 4, 3.2)} />
          </g>
        ))}
        {/* Cổ áo bắt chéo: vạt phải màn hình đè lên (đúng chiều mặc yukata — vạt trái của người mặc ở trên). */}
        <path d="M144 246L160 240L206 290L190 290Z" fill={YUKATA.co} />
        <path d="M256 246L240 240L188 290L204 290Z" fill={YUKATA.co} />
        <path d="M110 286H290V310H110Z" fill={YUKATA.obi} />
        <path d="M110 303H290V310H110Z" fill={YUKATA.obiBong} />
      </g>
    );
  }
  if (skin === 'leHoi') {
    return (
      <g clipPath={`url(#${clip})`} data-lop="skin-lehoi-than">
        <path d={HINH.than} fill={LE_HOI.bong} />
        <g transform="translate(-4 -7)">
          <path d={HINH.than} fill={LE_HOI.nen} />
        </g>
        <path d="M110 342H290V362H110Z" fill={LE_HOI.vang} />
        <path d="M110 354H290V362H110Z" fill={LE_HOI.vangBong} />
        <path d={vien(197.5, 250, 5, 94, 2.5)} fill={LE_HOI.vang} />
        {[274, 298, 322].map((y) => (
          <g key={y} fill={LE_HOI.vang}>
            <path d={vien(184, y - 3, 32, 6, 3)} />
            <path d={elip(200, y, 5.5)} fill={LE_HOI.vangBong} />
          </g>
        ))}
      </g>
    );
  }
  if (skin === 'hocSinh') {
    return (
      <g clipPath={`url(#${clip})`} data-lop="skin-hocsinh-than">
        <path d={HINH.than} fill={HOC_SINH.bong} />
        <g transform="translate(-4 -7)">
          <path d={HINH.than} fill={HOC_SINH.nen} />
        </g>
        <path d="M170 240H230L200 306Z" fill={HOC_SINH.somi} />
        <path d="M194 252H206L209 288L200 300L191 288Z" fill={HOC_SINH.caVat} />
        <path d="M162 242L176 240L203 304L196 314Z" fill={HOC_SINH.ve} />
        <path d="M238 242L224 240L197 304L204 314Z" fill={HOC_SINH.ve} />
        <path d={elip(200, 326, 4.5)} fill={HOC_SINH.vang} />
        <path d={elip(200, 343, 4.5)} fill={HOC_SINH.vang} />
        <path d={vien(144, 300, 24, 5, 2.5)} fill={HOC_SINH.ve} />
      </g>
    );
  }
  const tron = AO_TRON[skin];
  if (tron) {
    return (
      <g clipPath={`url(#${clip})`} data-lop={`skin-${tron.ten}-than`}>
        <path d={HINH.than} fill={tron.bong} />
        <g transform="translate(-4 -7)">
          <path d={HINH.than} fill={tron.nen} />
        </g>
        {skin === 'totNghiep' && (
          <>
            <path d="M172 240H228L200 296Z" fill="#F8FAFC" />
            <path d="M164 242L178 240L204 296L196 306Z" fill={TOT_NGHIEP.vang} />
            <path d="M236 242L222 240L196 296L204 306Z" fill={TOT_NGHIEP.vang} />
          </>
        )}
        {skin === 'aoLen' && (
          <>
            <path d="M110 340H290V362H110Z" fill={tron.coTay} />
            <path d="M132 340v22M154 340v22M176 340v22M198 340v22M220 340v22M242 340v22M264 340v22" fill="none" stroke="#E2AC74" strokeWidth={3} />
            <path d="M150 276l12 10l12-10M188 276l12 10l12-10M226 276l12 10l12-10M169 306l12 10l12-10M207 306l12 10l12-10" fill="none" stroke="#F6A46E" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {skin === 'phiHanhGia' && (
          <>
            <path d={vien(166, 268, 68, 46, 10)} fill="#D3D9E5" />
            <path d={elip(182, 284, 6)} fill="#F0676B" />
            <path d={elip(200, 284, 6)} fill="#FFD84D" />
            <path d={elip(218, 284, 6)} fill="#4FB6E3" />
            <path d={vien(176, 298, 48, 7, 3.5)} fill="#8FA3C8" />
            <path d="M110 336H290V346H110Z" fill="#F0676B" />
          </>
        )}
        {skin === 'phuThuy' && (
          <>
            <path d={sao(160, 300, 10, 4.4)} fill="#FFD84D" />
            <path d={sao(240, 286, 7, 3.2)} fill="#FFD84D" />
            <path d={sao(214, 330, 8, 3.6)} fill="#FFD84D" />
            <path d="M110 348H290V362H110Z" fill={tron.coTay} />
          </>
        )}
        {skin === 'sieuAnhHung' && (
          <>
            <path d={elip(200, 292, 30)} fill="#FFD84D" />
            <path d={sao(200, 292, 20, 9)} fill="#E0483E" />
            <path d="M110 330H290V344H110Z" fill="#FFD84D" />
          </>
        )}
      </g>
    );
  }
  return null;
}

/** `ben` = trái/phải MÀN HÌNH. Toạ độ viết cho tay trái rồi lật qua trục x = 200 cho tay phải. */
export function TayAo({ skin, ben, clip }: { skin: SkinGau; ben: 'T' | 'P'; clip: string }) {
  const lat = ben === 'P' ? 'translate(400 0) scale(-1 1)' : undefined;
  if (skin === 'yukata') {
    // Tay áo rộng, KHÔNG cắt theo tay — rủ rộng hơn cánh tay là dáng riêng của yukata.
    return (
      <g transform={lat} data-lop={`skin-yukata-tay-${ben}`}>
        <path d="M107 235A25 25 0 0 1 157 235L166 284Q132 296 98 284Z" fill={YUKATA.nen} />
        <path d="M99.5 276L98 284Q132 296 166 284L164.5 276Q132 287 99.5 276Z" fill={YUKATA.co} />
      </g>
    );
  }
  if (skin === 'leHoi' || skin === 'hocSinh') {
    const m = skin === 'leHoi' ? { nen: LE_HOI.nen, co: LE_HOI.vang } : { nen: HOC_SINH.nen, co: HOC_SINH.somi };
    return (
      <g clipPath={`url(#${clip})`} data-lop={`skin-${skin === 'leHoi' ? 'lehoi' : 'hocsinh'}-tay-${ben}`}>
        <g transform={lat}>
          <path d="M104 206H160V284H104Z" fill={m.nen} />
          <path d={skin === 'leHoi' ? 'M104 274H160V284H104Z' : 'M104 279H160V284H104Z'} fill={m.co} />
        </g>
      </g>
    );
  }
  const tron = AO_TRON[skin];
  if (tron) {
    return (
      <g clipPath={`url(#${clip})`} data-lop={`skin-${tron.ten}-tay-${ben}`}>
        <g transform={lat}>
          <path d="M104 206H160V284H104Z" fill={tron.nen} />
          <path d="M104 275H160V284H104Z" fill={tron.coTay} />
        </g>
      </g>
    );
  }
  return null;
}

export function MuDau({ skin }: { skin: SkinGau }) {
  if (skin === 'totNghiep') {
    return (
      <g data-lop="skin-totnghiep-mu">
        <path d="M160 40V64Q200 80 240 64V40Z" fill={TOT_NGHIEP.bong} />
        <path d="M200 12L270 36L200 60L130 36Z" fill={TOT_NGHIEP.nen} />
        <path d={elip(200, 36, 5)} fill={TOT_NGHIEP.vang} />
        <path d="M200 36L256 41V70" fill="none" stroke={TOT_NGHIEP.vang} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
        <path d={vien(251, 66, 10, 18, 4)} fill={TOT_NGHIEP.vang} />
      </g>
    );
  }
  if (skin === 'leHoi') {
    // Mũ quả dưa đỏ nhỏ có núm vàng — đủ gợi lễ hội mà không che tai khía.
    return (
      <g data-lop="skin-lehoi-mu">
        <path d="M158 62Q160 30 200 30Q240 30 242 62Q200 50 158 62Z" fill={LE_HOI.nen} />
        <path d="M158 62Q200 50 242 62L241 54Q200 42 159 54Z" fill={LE_HOI.vang} />
        <path d={elip(200, 28, 7)} fill={LE_HOI.vang} />
      </g>
    );
  }
  return null;
}

/** Mảnh SAU LƯNG (áo choàng) — vẽ trước cả hai tay, trong cụm thân trên. */
export function SauLung({ skin, id }: { skin: SkinGau; id: string }) {
  if (skin === 'sieuAnhHung') {
    const d = 'M152 224Q84 296 70 376Q136 396 200 382Q264 396 330 376Q316 296 248 224Z';
    return (
      <g data-lop="skin-sieuanhhung-ao-choang">
        <clipPath id={`${id}-choang`}>
          <path d={d} />
        </clipPath>
        <path d={d} fill="#2A52B8" />
        <g clipPath={`url(#${id}-choang)`}>
          <path d={d} fill="#3D6BE0" transform="translate(-6 -6)" />
        </g>
      </g>
    );
  }
  return null;
}
