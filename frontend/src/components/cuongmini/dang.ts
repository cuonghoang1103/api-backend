/**
 * BỘ XƯƠNG VÀ DÁNG CỦA CUONGMINI (24/12/2026, sau khi chủ web chê "lệch cả tay, người không đổi tư thế cho đúng").
 * Mỗi dáng khai CHỖ BÀN TAY, BÀN CHÂN, độ nghiêng thân, đầu, hướng quay mặt. Cánh tay tự cong từ vai tới đúng chỗ bàn tay (`canhTay`), nên không bao giờ
 * gãy khớp hay hụt đồ vật; đồ vật đặt theo bàn tay. Tệp này chỉ có số liệu, không JSX: có test, và nơi khác lấy toạ độ tay từ `TAY`.
 *
 * Hệ toạ độ 168×165 như mọi bản vẽ. T = bên TRÁI người xem, P = bên phải. Thân tâm (84,122), vai (47,113) và (121,113), đất ở y=156.
 * `q` quay mặt: -1 nhìn hẳn sang trái, 0 chính diện, 1 sang phải. Bàn tay, bàn chân là toạ độ CUỐI CÙNG trên hình, đã gồm mọi độ nghiêng.
 */
export type Diem = readonly [number, number];
export interface The {
  /** thân: dời, nghiêng (độ, quanh chân), nhún (co theo chiều đứng) */ x: number; y: number; r: number; s: number;
  /** đầu so với thân */ hx: number; hy: number; hr: number; q: number; /** mắt lệch thêm */ lx: number; ly: number;
  tT: Diem; tP: Diem; /** khuỷu cong nhiều hay ít, số âm là cong vào trong */ eT: number; eP: number; cT: readonly [number, number, number]; cP: readonly [number, number, number];
}
export type KieuMat = 'nghi' | 'mo' | 'lim' | 'cui' | 'nham' | 'cuoi' | 'nheo' | 'nhay' | 'chong' | 'gian' | 'buon' | 'lech' | 'ngac' | 'dui' | 'ngai' | 'ngap' | 'che';
export type KieuMieng = 'cuoi' | 'to' | 'o' | 'nho' | 'mim' | 'buon' | 'song' | 'ngap' | 'noi' | 'phung' | 'ngai' | 'tho' | 'le';
export type KieuNguc = 'dau' | 'tim' | 'den' | 'hoi' | 'pin' | 'mang' | 'song' | 'trang';
export interface Vat { ten: string; /** gắn vào giữa hai tay, một tay, hay chỗ cố định */ neo: 'giua' | 'T' | 'P' | 'dat'; x?: number; y?: number; r?: number; /** vẽ đè lên bàn tay */ truoc?: boolean }
export interface Net { mat: KieuMat; mieng: KieuMieng | null; nguc?: KieuNguc; lung?: boolean; /** ngồi: hai bàn chân chìa ra trước, vẽ đè lên thân */ ngoi?: boolean; /** lưỡi trượt dưới chân */ luoi?: boolean; /** mũ đang bay, không vẽ trên đầu */ khongMu?: boolean; /** tay nằm sau thân */ sau?: 'T' | 'P' | 'TP'; /** tay nào vẽ sau đồ vật và đầu */ vat?: readonly Vat[] }
export type Dang = The & Net;

const NEN: Dang = { x: 0, y: 0, r: 0, s: 1, hx: 0, hy: 0, hr: 0, q: 0, lx: 0, ly: 0, tT: [41, 133], tP: [127, 133], eT: 0.5, eP: 0.5, cT: [70, 145, 0], cP: [98, 145, 0], mat: 'nghi', mieng: null };
const d = (o: Partial<Dang>): Dang => ({ ...NEN, ...o });

// ── Hình học ──
const rad = Math.PI / 180;
/** Điểm trên thân sau khi nhún, nghiêng quanh (84,150), dời. */
export function quaThan(t: Pick<The, 'x' | 'y' | 'r' | 's'>, [px, py]: Diem): [number, number] { const y = 150 + (py - 150) * t.s; const c = Math.cos(t.r * rad); const s = Math.sin(t.r * rad); const dx = px - 84; const dy = y - 150; return [84 + dx * c - dy * s + t.x, 150 + dx * s + dy * c + t.y]; }
/** Vai: quay người thì vai gần đi vào giữa, vai xa khuất ra sau. `trong` = đặt khớp vai vào trong thân bao nhiêu px cho liền khối (CuongMini; các bạn khác có thân khác nên để 0). */
export const VAI_TRONG = 5.5;
export function vai(t: The, ben: 'T' | 'P', trong = 0): [number, number] { const q = t.q; const gan = trong ? 14 : 44; const xa = trong ? -3 : 11; const x = ben === 'T' ? 47 + trong + (q > 0 ? gan : -xa) * q : 121 - trong + (q < 0 ? gan : -xa) * q; return quaThan(t, [x, 113]); }
const DAI = 37;
/** Tầm với: vai tới bàn tay xa nhất cho phép. */
export const TAM_VOI = 52;
/** Đường cánh tay: cung mềm từ vai tới bàn tay, khuỷu gập ra ngoài và xuống dưới; tay với xa thì duỗi thẳng dần. */
export function canhTay(t: The, ben: 'T' | 'P', trong = 0): { d: string; tay: Diem; vai: Diem } {
  const [sx, sy] = vai(t, ben, trong); const [hx, hy] = ben === 'T' ? t.tT : t.tP; const e = ben === 'T' ? t.eT : t.eP; const dx = hx - sx; const dy = hy - sy; const dai = Math.hypot(dx, dy) || 1;
  const cong = Math.max(2.5, dai < DAI ? Math.sqrt(DAI * DAI - dai * dai) * 0.62 : 2.5) * e; let nx = -dy / dai; let ny = dx / dai;
  const ngoai = (ben === 'T' ? -1 : 1) * nx * 1.1 + ny * 0.8; if (ngoai < 0) { nx = -nx; ny = -ny; }
  const n = (v: number) => Math.round(v * 10) / 10; return { d: `M${n(sx)} ${n(sy)} Q${n(sx + dx / 2 + nx * cong * 1.25)} ${n(sy + dy / 2 + ny * cong * 1.25)} ${n(hx)} ${n(hy)}`, tay: [hx, hy], vai: [sx, sy] };
}
/** Ống chân: từ hông tới cổ chân, để chân nhấc cao hay duỗi xa vẫn liền với thân. */
export function ongChan(t: The, ben: 'T' | 'P'): string { const [a, b] = quaThan(t, [84 + (ben === 'T' ? -12 : 12) * (1 - Math.abs(t.q) * 0.35), 136]); const c = ben === 'T' ? t.cT : t.cP; const n = (v: number) => Math.round(v * 10) / 10; return `M${n(a)} ${n(b)} L${n(c[0])} ${n(c[1])}`; }
/** Nội suy hai tư thế. */
export function tron(a: The, b: The, k: number): The {
  const f = (x: number, y: number) => x + (y - x) * k; const p = (x: Diem, y: Diem): Diem => [f(x[0], y[0]), f(x[1], y[1])]; const c = (x: The['cT'], y: The['cT']): The['cT'] => [f(x[0], y[0]), f(x[1], y[1]), f(x[2], y[2])];
  return { x: f(a.x, b.x), y: f(a.y, b.y), r: f(a.r, b.r), s: f(a.s, b.s), hx: f(a.hx, b.hx), hy: f(a.hy, b.hy), hr: f(a.hr, b.hr), q: f(a.q, b.q), lx: f(a.lx, b.lx), ly: f(a.ly, b.ly), tT: p(a.tT, b.tT), tP: p(a.tP, b.tP), eT: f(a.eT, b.eT), eP: f(a.eP, b.eP), cT: c(a.cT, b.cT), cP: c(a.cP, b.cP) };
}

// ── Dáng theo khung, cho cảnh mùa lễ, sảnh ngoại ngữ, nút trợ lý ──
const cui = { mat: 'cui' as const };
export const DANG = {
  /* Đắp người tuyết, người tuyết ở bên TRÁI robot. 0-1 ngồi xổm vun · 2-3 lăn quả cầu · 4 bê đầu lên · 5 nhón chân đặt đầu · 6 chỉnh mũ · 7 lùi lại ngắm */
  dapTuyet: [
    d({ x: -6, y: 9, r: -9, s: 0.92, hx: -3, hy: 3, hr: -6, q: -0.62, ly: 3, tT: [16, 144], tP: [58, 149], cT: [62, 147, 0], cP: [106, 146, 0], ...cui }),
    d({ x: -8, y: 10, r: -12, s: 0.91, hx: -3, hy: 4, hr: -7, q: -0.66, ly: 4, tT: [24, 149], tP: [42, 147], cT: [62, 147, 0], cP: [106, 146, 0], ...cui }),
    d({ x: -8, y: 3, r: -13, hx: -2, hy: 1, hr: -2, q: -0.85, ly: 2, tT: [8, 128], tP: [30, 134], cT: [58, 145, 0], cP: [104, 145, 10], ...cui }),
    d({ x: -14, y: 2, r: -16, hx: -2, hy: 1, hr: 0, q: -0.85, ly: 2, tT: [4, 118], tP: [24, 128], cT: [70, 145, 0], cP: [92, 143, 14], ...cui }),
    d({ x: -2, y: 2, r: 3, hx: 0, hy: 0, hr: -2, q: -0.5, ly: 1, tT: [44, 122], tP: [82, 124], ...cui, vat: [{ ten: 'cauDau', neo: 'giua', y: -4 }] }),
    d({ x: -8, y: -8, r: -8, hx: -1, hy: -2, hr: 3, q: -0.7, ly: -3, tT: [14, 84], tP: [34, 96], eP: 0.7, cT: [68, 142, 8], cP: [92, 142, 8], mat: 'mo', vat: [{ ten: 'cauDau', neo: 'T', x: 2, y: -14 }] }),
    d({ x: -7, y: -5, r: -7, hx: -1, hy: -1, hr: 3, q: -0.7, ly: -2, tT: [14, 78], tP: [97, 126], eP: 1.9, cT: [68, 143, 6], cP: [92, 143, 6], mat: 'mo' }),
    d({ x: 8, y: 0, r: 5, hx: 0, hy: 0, hr: -5, q: -0.55, ly: 0, tT: [78, 128], tP: [104, 126], cT: [78, 145, 0], cP: [106, 145, 0], mat: 'cuoi', mieng: 'cuoi' }),
  ],
  /* Trượt băng: 0 hai chân, tay dang · 1 lướt một chân · 2 xoay lưng · 3 phanh */
  truot: [
    d({ y: 2, r: 5, hr: -3, q: 0.3, tT: [28, 108], tP: [146, 106], eT: 0.5, eP: 0.5, cT: [66, 142, 0], cP: [102, 142, 0], mat: 'lim', luoi: true }),
    d({ y: 0, r: 13, hr: -9, q: 0.3, tT: [28, 100], tP: [150, 100], eT: 0.4, eP: 0.4, cT: [84, 142, 0], cP: [44, 131, 34], mat: 'cuoi', mieng: 'cuoi', luoi: true }),
    d({ y: 1, tT: [44, 122], tP: [124, 122], cT: [70, 142, 0], cP: [98, 142, 0], luoi: true, lung: true, mat: 'nham' }),
    d({ x: -3, y: 4, r: -9, hr: 5, q: 0.25, tT: [30, 104], tP: [140, 100], eT: 0.6, eP: 0.6, luoi: true, cT: [70, 141, 12], cP: [104, 141, 12], mat: 'ngac', mieng: 'o' }),
  ],
  /* Ngồi bệt ôm cốc: 0 cầm trên lòng · 1 đưa lên uống */
  ngoi: [
    d({ y: 7, hy: 2, hr: -2, ly: 3, tT: [66, 133], tP: [102, 133], ngoi: true, ...cui, vat: [{ ten: 'coc', neo: 'giua' }] }),
    d({ y: 7, hy: -1, hr: -4, tT: [68, 112], tP: [100, 112], ngoi: true, mat: 'nham', vat: [{ ten: 'coc', neo: 'giua' }] }),
  ],
  /* Hứng tuyết: 0 ngửa mặt chờ · 1 ngứa mũi · 2 hắt xì · 3 choáng */
  hungTuyet: [
    d({ y: 1, r: -2, hy: -2, hr: -7, ly: -4, tT: [32, 112], tP: [136, 112], eT: 0.7, eP: 0.7, mat: 'lim', mieng: 'le' }),
    d({ y: 1, r: -4, hy: -1, hr: -9, tT: [44, 130], tP: [98, 101], mat: 'nheo', mieng: 'song' }),
    d({ y: 5, r: 7, s: 0.96, hy: 4, hr: 9, tT: [28, 128], tP: [142, 130], mat: 'nheo', mieng: 'o', cT: [64, 145, 0], cP: [104, 145, 0] }),
    d({ y: 2, r: -4, hr: -6, tT: [30, 122], tP: [138, 124], mat: 'chong', mieng: 'song' }),
  ],
  /* Ném sang TRÁI: 0 lấy đà, tay sau cầm quả · 1 vung ra trước · 2 theo đà, nhìn theo */
  nem: [
    d({ x: 4, y: 3, r: 10, s: 0.97, hr: -8, q: -0.35, lx: -2, tT: [20, 104], tP: [150, 92], eT: 0.5, eP: 0.7, cT: [60, 145, -8], cP: [104, 145, 0], mat: 'mo', vat: [{ ten: 'cauTay', neo: 'P', x: 3, y: -15 }] }),
    d({ x: -6, y: -1, r: -13, hr: 5, q: -0.7, lx: -2, tT: [32, 132], tP: [30, 100], eP: 0.6, cT: [58, 145, 0], cP: [106, 142, 18], mat: 'mo' }),
    d({ x: -4, y: 2, r: -7, hr: 2, q: -0.6, lx: -2, tT: [40, 134], tP: [56, 134], cT: [58, 145, 0], cP: [102, 145, 6], mat: 'cuoi', mieng: 'cuoi' }),
  ],
  /* Một tay cầm cán (diều, đèn): 0 giơ cao · 1 ngang ngực */
  cam: [d({ r: -2, hr: 5, q: 0.35, lx: 2, ly: -3, tT: [42, 130], tP: [142, 82], eP: 0.6, mat: 'lim', mieng: 'cuoi' }), d({ q: 0.35, hr: 3, lx: 2, ly: 1, tT: [42, 130], tP: [134, 112], ...cui, mieng: 'cuoi' })],
  /* Hai tay ôm vật trước ngực, nơi gọi tự đặt vật vào giữa: 0 đứng · 1 cúi nhìn · 2 cười */
  omVat: [d({ r: -1, tT: [66, 127], tP: [102, 127], eT: 1.1, eP: 1.1, mat: 'lim' }), d({ hy: 2, hr: 3, ly: 4, tT: [66, 127], tP: [102, 127], eT: 1.1, eP: 1.1, ...cui }), d({ y: -1, hr: -4, tT: [66, 125], tP: [102, 125], eT: 1.1, eP: 1.1, mat: 'cuoi', mieng: 'cuoi' })],
  /* Tưới cây ở bên PHẢI, nơi gọi tự vẽ bình (tay phải cầm quai, tay trái đỡ đáy): 0 cầm trước ngực · 1 nghiêng bình, nhìn xuống chỗ tưới · 2 như 1, cười */
  tuoi: [d({ hr: 2, q: 0.25, ly: 2, tT: [76, 130], tP: [112, 122], ...cui }), d({ x: 2, y: 1, r: 8, hr: 5, hy: 1, q: 0.55, lx: 2, ly: 4, tT: [98, 128], tP: [134, 112], eP: 0.8, cT: [70, 145, 0], cP: [102, 145, 0], ...cui }), d({ x: 2, y: 1, r: 7, hr: 2, q: 0.5, lx: 2, ly: 2, tT: [98, 128], tP: [134, 111], eP: 0.8, cT: [70, 145, 0], cP: [102, 145, 0], mat: 'cuoi', mieng: 'cuoi' })],
  /* Quay sang PHẢI, đưa hai tay đón vật ngang ngực: 0 với tới · 1 rụt về, mắt cười */
  nhan: [d({ x: 4, y: 1, r: 9, hr: -2, q: 0.72, lx: 1, ly: 2, tT: [118, 121], tP: [139, 113], eT: 0.8, eP: 0.6, cT: [72, 145, 0], cP: [100, 145, 0], sau: 'P', ...cui }), d({ y: 0, r: 0, hr: 4, q: 0.4, ly: 2, tT: [78, 126], tP: [106, 125], mat: 'cuoi', mieng: 'cuoi', cT: [72, 145, 0], cP: [99, 145, 0] })],
  /* Đi sang PHẢI: 0 và 2 hai chân chạm đất cách nhau 28 · 1 và 3 hai chân qua nhau, thân nhô 3 */
  di: [
    d({ r: 5, hr: -2, q: 0.62, lx: 1, tT: [88, 130], tP: [98, 133], cT: [70, 145, 0], cP: [98, 145, 0], sau: 'P', mat: 'lim', mieng: 'cuoi' }),
    d({ y: -3, r: 5, hr: -1, q: 0.62, lx: 1, tT: [62, 134], tP: [116, 130], cT: [86, 138, 10], cP: [84, 145, 0], sau: 'P', mat: 'lim', mieng: 'cuoi' }),
    d({ r: 5, hr: -2, q: 0.62, lx: 1, tT: [48, 133], tP: [134, 126], cT: [98, 145, 0], cP: [70, 145, 0], sau: 'P', mat: 'lim', mieng: 'cuoi' }),
    d({ y: -3, r: 5, hr: -1, q: 0.62, lx: 1, tT: [62, 134], tP: [116, 130], cT: [84, 145, 0], cP: [86, 138, 10], sau: 'P', mat: 'lim', mieng: 'cuoi' }),
  ],
  /* Đứng nói chuyện (cuộc gọi gia sư, màn chào), nơi gọi tự nhép miệng qua `net`: 0 hai tay hờ trước bụng · 1 xoè tay phải · 2 xoè tay trái · 3 chỉ lên, nhấn ý */
  noiChuyen: [
    d({ hr: 1, tT: [55, 136], tP: [113, 136], eT: 1, eP: 1, mat: 'lim', mieng: 'nho' }), d({ r: 2, hr: 4, q: 0.14, lx: 1, tT: [54, 135], tP: [144, 112], eP: 0.8, mat: 'lim', mieng: 'nho' }),
    d({ r: -2, hr: -4, q: -0.14, lx: -1, tT: [24, 112], tP: [114, 135], eT: 0.8, mat: 'lim', mieng: 'nho' }), d({ y: -2, r: 1, hr: -3, q: 0.08, tT: [53, 134], tP: [139, 92], eP: 0.7, mat: 'mo', mieng: 'nho' }),
  ],
  /* Lắng nghe người học nói: 0 nghiêng đầu, tay để sau tai · 1 nghe rõ, gật · 2 đổi bên, tay chắp */
  langNghe: [
    d({ x: 2, r: 3, hr: 7, q: 0.15, tP: [142, 88], eP: 0.8, mat: 'lim' }), d({ x: 2, y: 1, r: 4, hy: 3, hr: 8, q: 0.15, ly: 2, tP: [142, 90], eP: 0.8, mat: 'cuoi', mieng: 'cuoi' }),
    d({ x: -1, r: -2, hr: -7, q: -0.12, tT: [70, 128], tP: [98, 128], eT: 1.1, eP: 1.1, mat: 'lim' }),
  ],
  /* Quay lưng bước đi xa: 0 và 2 một chân nhấc 7 · 1 và 3 chạm đất, thân nhô 2 */
  vao: [
    d({ r: -2, tT: [40, 126], tP: [126, 133], cT: [70, 138, 0], cP: [98, 145, 0], lung: true, mat: 'nham' }), d({ y: -2, tT: [40, 130], tP: [128, 130], lung: true, mat: 'nham' }),
    d({ r: 2, tT: [42, 133], tP: [128, 126], cT: [70, 145, 0], cP: [98, 138, 0], lung: true, mat: 'nham' }), d({ y: -2, tT: [40, 130], tP: [128, 130], lung: true, mat: 'nham' }),
  ],
  /* Xem người khác làm, vật ở bên PHẢI, thấp hơn mắt: 0 đứng · 1 ngồi · 2 ngồi, trầm trồ */
  xem: [d({ x: 1, r: 6, hr: 5, hy: 1, q: 0.66, lx: 2, ly: 3, tT: [82, 132], tP: [108, 131], ...cui }), d({ y: 7, r: 3, hr: 6, hy: 2, q: 0.66, lx: 2, ly: 3, tT: [70, 138], tP: [106, 138], ngoi: true, ...cui }), d({ y: 7, r: 4, hr: 2, hy: 0, q: 0.66, lx: 2, ly: 2, tT: [88, 122], tP: [108, 120], ngoi: true, mat: 'lim', mieng: 'o' })],
  /* Chạy sang PHẢI: 0 đạp chân · 1 bay · 2 đạp chân kia · 3 bay, ngoái đầu nhìn lại */
  chay: [
    d({ r: 13, y: 1, hr: -6, q: 0.66, lx: 1, tT: [92, 116], tP: [84, 126], cT: [56, 142, 28], cP: [112, 143, -8], sau: 'P', mat: 'ngac', mieng: 'o' }), d({ r: 11, y: -8, hr: -5, q: 0.66, tT: [54, 126], tP: [126, 116], cT: [66, 134, 30], cP: [106, 138, -14], sau: 'P', mat: 'ngac', mieng: 'o' }),
    d({ r: 13, y: 1, hr: -6, q: 0.66, lx: 1, tT: [46, 124], tP: [138, 110], cT: [112, 143, -8], cP: [56, 142, 28], sau: 'P', mat: 'ngac', mieng: 'o' }), d({ r: 9, y: -8, hx: -2, hr: 3, q: -0.55, lx: -2, tT: [30, 104], tP: [138, 104], cT: [106, 138, -14], cP: [64, 134, 30], mat: 'ngac', mieng: 'song' }),
  ],
} as const satisfies Record<string, readonly Dang[]>;
export type DangRobot = keyof typeof DANG;
/** Chỗ hai bàn tay theo dáng và khung, hệ 168×165. Cảnh nào cần đặt đồ vào tay thì lấy ở đây, sửa dáng là đồ đi theo. */
export const TAY = Object.fromEntries(Object.entries(DANG).map(([k, ds]) => [k, ds.map((x) => ({ trai: x.tT, phai: x.tP }))])) as unknown as Record<DangRobot, ReadonlyArray<{ trai: Diem; phai: Diem }>>;

// ── Kịch bản các việc: khung chính theo thứ tự lấy đà, làm, kết, thở ──
/** `ms` thời gian chuyển tới dáng này, `giu` đứng lại bao lâu. */
export interface Khung { d: Dang; ms: number; giu: number }
const k = (ms: number, giu: number, o: Partial<Dang>): Khung => ({ d: d(o), ms, giu });
const VE = k(420, 0, {});
const COC = [{ ten: 'coc', neo: 'giua' }] as const; const SACH = [{ ten: 'sach', neo: 'giua', y: 3 }] as const; const GOI = [{ ten: 'goi', neo: 'giua' }] as const; const MAY = [{ ten: 'may', neo: 'giua' }] as const;
const VO = (x: number, y: number, but = true): readonly Vat[] => [{ ten: 'vo', neo: 'dat', x: 84, y: 148 }, ...(but ? [{ ten: 'but', neo: 'P', x, y, truoc: true } as Vat] : [])];
const viet = (px: number, py: number, o: Partial<Dang> = {}): Partial<Dang> => ({ y: 6, hy: 4, hr: 4, q: 0.1, lx: (px - 104) / 6, ly: 4, tT: [54, 143], tP: [px, py], ngoi: true, ...cui, vat: VO(-4, 6), ...o });
export const KICH_BAN = {
  vay: [k(200, 60, { y: 2, s: 0.97, tP: [134, 126] }), k(260, 60, { r: -3, hr: -5, tP: [146, 88], eP: 0.6, mat: 'cuoi', mieng: 'cuoi' }), k(170, 20, { r: -3, hr: -6, tP: [151, 96], eP: 0.6, mat: 'cuoi', mieng: 'cuoi' }), k(170, 20, { r: -3, hr: -5, tP: [141, 86], eP: 0.6, mat: 'cuoi', mieng: 'cuoi' }), k(170, 20, { r: -3, hr: -6, tP: [151, 96], eP: 0.6, mat: 'cuoi', mieng: 'cuoi' }), k(170, 160, { r: -3, hr: -5, tP: [142, 87], eP: 0.6, mat: 'cuoi', mieng: 'cuoi' }), VE],
  cacao: [k(380, 700, { hy: 2, hr: 3, ly: 4, tT: [66, 131], tP: [102, 131], ...cui, vat: COC }), k(260, 200, { y: 1, hy: 1, tT: [66, 128], tP: [102, 128], mat: 'nham', vat: COC }), k(560, 1100, { r: -2, hy: -2, hr: -6, tT: [68, 108], tP: [100, 108], mat: 'nham', vat: COC }), k(480, 900, { y: 2, s: 0.98, hr: 0, tT: [66, 131], tP: [102, 131], mat: 'nham', mieng: 'cuoi', vat: COC }), VE],
  sach: [k(420, 700, { hy: 3, hr: -2, q: -0.18, lx: -3, ly: 4, tT: [57, 132], tP: [111, 132], ...cui, vat: SACH }), k(900, 500, { hy: 3, hr: 2, q: 0.18, lx: 3, ly: 4, tT: [57, 132], tP: [111, 132], ...cui, vat: SACH }), k(280, 60, { hy: 3, hr: 1, q: 0.05, ly: 4, tT: [57, 132], tP: [92, 122], ...cui, vat: [{ ten: 'sachLat', neo: 'dat', x: 84, y: 135 }] }), k(300, 300, { hy: 3, hr: -2, q: -0.18, lx: -3, ly: 4, tT: [57, 132], tP: [111, 132], ...cui, vat: SACH }), k(900, 900, { hy: 2, hr: 2, q: 0.18, lx: 3, ly: 3, tT: [57, 131], tP: [111, 131], ...cui, mieng: 'cuoi', vat: SACH }), VE],
  viet: [k(420, 200, viet(98, 137)), k(420, 40, viet(110, 134)), k(200, 40, viet(98, 142)), k(460, 60, viet(111, 139)), k(420, 700, viet(106, 124, { hy: 0, hr: -3, lx: 2, ly: -3, mat: 'lim' })), k(360, 60, viet(99, 139)), k(460, 400, viet(110, 137)), VE],
  taiNghe: [k(420, 200, { tT: [31, 88], tP: [137, 88], eT: 0.8, eP: 0.8, mat: 'nham', nguc: 'song', vat: [{ ten: 'taiNghe', neo: 'dat' }] }), ...[-1, 1, -1, 1, -1, 1].map((n) => k(420, 60, { x: n * 1.5, y: n > 0 ? 1.5 : 0, r: n * 3, hr: n * 4, tT: n < 0 ? [31, 88] : [42, 130], tP: n < 0 ? [128, 131] : [137, 88], mat: 'nham', mieng: 'cuoi', nguc: 'song', cP: [98, n > 0 ? 145 : 143, n > 0 ? 0 : -9], vat: [{ ten: 'taiNghe', neo: 'dat' }] })), VE],
  nhunNhay: [k(260, 40, { y: 5, s: 0.93, tT: [34, 124], tP: [134, 124], mat: 'nham', nguc: 'song', vat: [{ ten: 'taiNghe', neo: 'dat' }] }), ...[-1, 1, -1, 1, -1, 1, -1, 1].flatMap((n) => [k(210, 0, { x: n * 6, y: -5, r: n * 7, hr: -n * 3, tT: n < 0 ? [22, 96] : [40, 128], tP: n < 0 ? [128, 128] : [146, 96], mat: 'nham', mieng: 'cuoi', nguc: 'song', cT: [70 + n * 3, n < 0 ? 145 : 139, n * 8], cP: [98 + n * 3, n > 0 ? 145 : 139, n * 8], vat: [{ ten: 'taiNghe', neo: 'dat' }] }), k(190, 20, { x: n * 2, y: 4, s: 0.94, tT: [36, 122], tP: [132, 122], mat: 'nham', mieng: 'cuoi', nguc: 'song', vat: [{ ten: 'taiNghe', neo: 'dat' }] })]), VE],
  ngap: [k(420, 60, { hr: -2, tP: [126, 124], mat: 'lim' }), k(620, 900, { r: -3, s: 1.03, hy: -2, hr: -8, tT: [34, 118], tP: [100, 104], mat: 'ngap', mieng: 'ngap' }), k(500, 300, { y: 2, s: 0.97, hy: 3, hr: 3, tP: [122, 126], mat: 'lim' }), VE],
  nhayMat: [k(220, 60, { y: 2, s: 0.97, tP: [130, 122] }), k(260, 900, { x: 2, r: 4, hr: -8, tP: [138, 88], eP: 0.7, mat: 'nhay', mieng: 'cuoi', vat: [{ ten: 'ngonV', neo: 'P', truoc: true }] }), VE],
  chupAnh: [k(380, 260, { hy: 2, hr: 2, ly: 4, tT: [64, 128], tP: [104, 128], ...cui, vat: MAY }), k(420, 500, { y: 2, r: 3, s: 0.98, hr: -4, tT: [74, 92], tP: [118, 90], mat: 'nhay', vat: MAY }), k(90, 200, { y: 3, r: 3, s: 0.97, hr: -4, tT: [74, 93], tP: [118, 91], mat: 'nhay', vat: [...MAY, { ten: 'chop', neo: 'giua', truoc: true }] }), k(460, 1000, { hy: 3, hr: 4, ly: 4, tT: [64, 126], tP: [104, 126], ...cui, mieng: 'cuoi', vat: MAY }), VE],
  bongBong: [k(380, 200, { hy: 2, hr: 4, lx: -2, ly: 4, tT: [58, 128], tP: [112, 122], ...cui, vat: [{ ten: 'lo', neo: 'T', y: -8, truoc: true }, { ten: 'que', neo: 'P' }] }), k(420, 300, { hr: 2, tT: [54, 130], tP: [110, 106], mat: 'lim', vat: [{ ten: 'lo', neo: 'T', y: -8, truoc: true }, { ten: 'que', neo: 'P' }] }), k(300, 700, { r: 1, hr: 3, tT: [54, 130], tP: [110, 106], mat: 'lim', mieng: 'phung', vat: [{ ten: 'lo', neo: 'T', y: -8, truoc: true }, { ten: 'que', neo: 'P' }, { ten: 'bong1', neo: 'dat' }] }), k(300, 800, { r: 2, hr: 4, tT: [54, 130], tP: [110, 106], mat: 'lim', mieng: 'phung', vat: [{ ten: 'lo', neo: 'T', y: -8, truoc: true }, { ten: 'que', neo: 'P' }, { ten: 'bong2', neo: 'dat' }] }), k(420, 1200, { hy: -2, hr: -6, lx: -3, ly: -4, tT: [54, 130], tP: [124, 124], mat: 'lim', mieng: 'cuoi', vat: [{ ten: 'lo', neo: 'T', y: -8, truoc: true }, { ten: 'que', neo: 'P' }, { ten: 'bong3', neo: 'dat' }] }), VE],
  tuyet: [k(360, 300, { hy: -2, hr: -6, ly: -4, tT: [34, 114], tP: [134, 114], eT: 0.7, eP: 0.7, mat: 'lim' }), k(500, 500, { r: 2, hy: -1, hr: 5, lx: 3, ly: -1, tT: [40, 124], tP: [142, 104], eP: 0.6, mat: 'lim', vat: [{ ten: 'bongTuyet', neo: 'P', y: -14 }] }), k(500, 1100, { hy: 2, hr: 6, q: 0.3, lx: 2, ly: 3, tT: [90, 127], tP: [116, 123], ...cui, mieng: 'cuoi', vat: [{ ten: 'bongTuyet', neo: 'P', y: -12, x: -2 }] }), VE],
  khuya: [k(420, 500, { hy: 1, tT: [62, 131], tP: [106, 131], mat: 'lim', vat: GOI }), k(1100, 300, { y: 1, hy: 6, hr: 7, tT: [62, 133], tP: [106, 133], mat: 'nham', vat: GOI }), k(240, 300, { hy: -1, hr: -1, tT: [62, 131], tP: [106, 131], mat: 'lim', vat: GOI }), k(1200, 1100, { y: 1, hy: 7, hr: 8, tT: [62, 133], tP: [106, 133], mat: 'nham', vat: GOI }), VE],
  nhot: [k(90, 0, { x: -3, r: -5, y: 2, hr: 4, tT: [72, 126], tP: [100, 124], mat: 'nheo', mieng: 'to' }), k(100, 0, { x: 3, r: 5, y: 1, hr: -4, tT: [70, 124], tP: [98, 126], mat: 'nheo', mieng: 'to' }), k(100, 0, { x: -3, r: -5, y: 2, hr: 4, tT: [72, 126], tP: [100, 124], mat: 'nheo', mieng: 'to' }), k(100, 0, { x: 3, r: 5, y: 1, hr: -4, tT: [70, 124], tP: [98, 126], mat: 'nheo', mieng: 'to' }), k(120, 120, { r: 0, y: 2, tT: [71, 125], tP: [99, 125], mat: 'cuoi', mieng: 'cuoi' }), k(240, 0, {})],
  nhay: [k(150, 40, { y: 7, s: 0.9, tT: [36, 126], tP: [132, 126], cT: [68, 146, 0], cP: [100, 146, 0], mat: 'cuoi', mieng: 'cuoi' }), k(210, 60, { y: -18, s: 1.03, tT: [26, 78], tP: [142, 78], cT: [66, 133, 12], cP: [102, 133, -12], mat: 'cuoi', mieng: 'to', nguc: 'tim' }), k(190, 40, { y: 6, s: 0.92, tT: [34, 122], tP: [134, 122], mat: 'cuoi', mieng: 'cuoi', nguc: 'tim' }), k(240, 0, {})],
  ngu: [k(500, 100, { y: 7, hy: 5, hr: 6, tT: [70, 137], tP: [98, 137], ngoi: true, mat: 'nham', nguc: 'trang' }), ...[0, 1, 2, 3].flatMap((i) => [k(1900, 100, { y: 7, s: 1.015, hy: 4.5, hr: i < 2 ? 7 : -6, tT: [70, 136], tP: [98, 136], ngoi: true, mat: 'nham', mieng: 'tho', nguc: 'trang', vat: [{ ten: `z${[1, 2, 3, 0][i]}`, neo: 'dat' }] }), k(2000, 100, { y: 8, s: 0.985, hy: 6.5, hr: i < 2 ? 8 : -7, tT: [70, 138], tP: [98, 138], ngoi: true, mat: 'nham', mieng: 'tho', nguc: 'trang', vat: [{ ten: `z${[1, 2, 3, 0][i]}`, neo: 'dat' }] })])],
  giat: [k(110, 0, { y: 4, s: 0.94, mat: 'ngac' }), k(170, 60, { y: -13, s: 1.03, tT: [28, 98], tP: [140, 98], eT: 0.6, eP: 0.6, cT: [66, 134, 10], cP: [102, 134, -10], mat: 'ngac', mieng: 'o' }), k(180, 80, { y: 5, s: 0.93, tT: [32, 114], tP: [136, 114], mat: 'ngac', mieng: 'o' }), k(200, 0, { mat: 'lim' })],
  dui: [k(260, 0, { hy: 2, hr: -5, tT: [64, 84], mat: 'dui' }), ...[0, 1, 2, 3].map((i) => k(170, 0, { hy: 2, hr: -5, tT: [i % 2 ? 61 : 68, i % 2 ? 86 : 81], mat: 'dui' as const, mieng: 'song' as const })), k(260, 200, { hy: 1, hr: 2, tT: [44, 126], mat: 'lim' }), k(240, 0, {})],
  toMo: [k(320, 0, { x: -2, r: -3, hy: 1, hr: 10, q: -0.35, lx: -2, ly: 4, tT: [62, 132], tP: [102, 104], eP: 1.1, mat: 'lim' })],
  bitMat: [k(260, 0, { y: 2, hy: 3, hr: 2, tT: [64, 80], tP: [104, 80], mat: 'che', mieng: 'cuoi', vat: [{ ten: 'banTay', neo: 'T', truoc: true }, { ten: 'banTay', neo: 'P', truoc: true }] })],
  doi: [k(240, 200, { r: 2, hr: -5, q: -0.55, tT: [88, 125], tP: [80, 130], eT: 1.1, eP: 1.1, mat: 'gian', mieng: 'phung' }), k(220, 60, { y: -2, s: 1.02, r: 3, hr: -8, q: -0.62, tT: [88, 123], tP: [80, 128], mat: 'gian', mieng: 'phung' }), k(200, 900, { y: 2, s: 0.98, r: 2, hr: -6, q: -0.62, tT: [88, 126], tP: [80, 131], mat: 'gian', mieng: 'phung' }), k(300, 700, { r: 1, hr: -2, q: -0.4, lx: 5, tT: [88, 125], tP: [80, 130], mat: 'gian', mieng: 'mim' }), k(420, 0, {})],
  chong: [...[-1, 1, -1, 1, -1].map((n) => k(420, 40, { x: n * 4, y: 2, r: n * 7, hr: n * 5, tT: [30, n < 0 ? 110 : 126], tP: [138, n < 0 ? 126 : 110], eT: 0.6, eP: 0.6, cT: [66, 145, 0], cP: [102, 145, 0], mat: 'chong' as const, mieng: 'song' as const })), k(420, 0, {})],
  ngai: [k(320, 100, { r: 2, hy: 3, hr: 7, q: 0.3, ly: 3, tT: [77, 127], tP: [92, 127], cP: [96, 145, 12], mat: 'ngai', mieng: 'ngai', nguc: 'tim' }), ...[-1, 1, -1, 1].map((n) => k(480, 40, { x: n * 1.5, r: n * 3.5, hy: 3, hr: 6 + n, q: 0.3, tT: [77 + n, 127], tP: [92 + n, 127], cP: [96, 145, 12], mat: 'ngai' as const, mieng: 'ngai' as const, nguc: 'tim' as const })), VE],
  coVu: [k(200, 40, { y: 5, s: 0.94, tT: [34, 118], tP: [134, 118], mat: 'cuoi', mieng: 'cuoi', vat: [{ ten: 'tuaT', neo: 'T' }, { ten: 'tuaP', neo: 'P' }] }), ...[-1, 1, -1, 1, -1, 1].flatMap((n) => [k(190, 30, { y: -7, r: n * 4, hr: -n * 2, tT: n < 0 ? [26, 74] : [22, 100], tP: n < 0 ? [146, 100] : [142, 74], eT: 0.5, eP: 0.5, cT: [68, 141, 0], cP: [100, 141, 0], mat: 'cuoi', mieng: 'to', nguc: 'tim', vat: [{ ten: 'tuaT', neo: 'T' }, { ten: 'tuaP', neo: 'P' }] }), k(170, 0, { y: 4, s: 0.95, tT: [28, 98], tP: [140, 98], eT: 0.6, eP: 0.6, mat: 'cuoi', mieng: 'cuoi', nguc: 'tim', vat: [{ ten: 'tuaT', neo: 'T' }, { ten: 'tuaP', neo: 'P' }] })]), VE],
  ngacNhien: [k(100, 0, { y: 4, s: 0.94, mat: 'ngac' }), k(160, 40, { y: -8, tT: [38, 97], tP: [130, 97], mat: 'ngac', mieng: 'o' }), k(170, 800, { y: 2, s: 0.98, tT: [38, 98], tP: [130, 98], mat: 'ngac', mieng: 'o' }), k(300, 0, {})],
  ruHoc: [k(340, 300, { hr: -5, q: 0.1, tT: [34, 120], tP: [140, 118], mat: 'lim', mieng: 'cuoi', vat: [{ ten: 'sachKhep', neo: 'T', x: -2, y: -8 }] }), ...[0, 1, 0, 1, 0, 1].map((i) => k(260, 30, { r: i ? -3 : -1, hr: i ? -8 : -5, tT: [34, 120], tP: i ? [128, 104] : [146, 92], eP: 0.8, mat: 'lim' as const, mieng: 'cuoi' as const, vat: [{ ten: 'sachKhep', neo: 'T' as const, x: -2, y: -8 }] })), VE],
} as const satisfies Record<string, readonly Khung[]>;
export type ViecRobot = keyof typeof KICH_BAN;

/** Trạng thái kéo dài: lặp từ khung `tu` cho tới khi đổi trạng thái. */
export const LAP: Record<string, { ds: readonly Khung[]; tu: number }> = {
  nghi: { tu: 1, ds: [k(360, 200, { hy: 1, hr: 6, lx: -4, ly: -3, tT: [68, 134], tP: [108, 108], eP: 1.2, nguc: 'den' }), k(1400, 900, { r: 1, hy: 1, hr: 8, lx: -5, ly: -4, tT: [68, 134], tP: [109, 108], eP: 1.2, nguc: 'den' }), k(1200, 700, { hy: 2, hr: 3, lx: 3, ly: -3, tT: [68, 134], tP: [107, 109], eP: 1.2, nguc: 'den' })] },
  noi: { tu: 1, ds: [k(360, 100, { ...viet(98, 137), mieng: 'nho' }), k(420, 40, { ...viet(110, 134), mieng: 'noi' }), k(200, 40, { ...viet(98, 142), mieng: 'nho' }), k(460, 60, { ...viet(111, 139), mieng: 'noi' }), k(220, 60, { ...viet(98, 137), mieng: 'nho' })] },
};
/** Nét mặt đứng yên cho các trạng thái còn lại. */
export const TRANG_THAI = {
  thuong: d({}), nghe: d({ x: 2, r: 3, hr: 6, q: 0.15, tP: [142, 90], eP: 0.8, mat: 'lim' }),
  buon: d({ y: 3, s: 0.98, hy: 5, hr: -4, ly: 3, tT: [44, 134], tP: [124, 134], mat: 'buon', mieng: 'buon', nguc: 'pin' }), matMang: d({ y: 3, s: 0.98, hy: 4, hr: -4, ly: 2, tT: [44, 134], tP: [124, 134], mat: 'buon', mieng: 'buon', nguc: 'mang' }),
  lo: d({ y: 1, hy: 2, hr: -2, tT: [76, 126], tP: [92, 126], mat: 'buon', mieng: 'buon' }), boiRoi: d({ r: -2, hr: -8, lx: 2, ly: -3, tP: [140, 86], eP: 0.8, mat: 'lech', mieng: 'mim', nguc: 'hoi' }),
} as const;
export const VUI: readonly Khung[] = [k(180, 40, { y: 3, s: 0.96, hy: 3, mat: 'cuoi', mieng: 'cuoi', nguc: 'tim' }), k(180, 40, { y: -3, hr: -2, mat: 'cuoi', mieng: 'cuoi', nguc: 'tim' }), ...KICH_BAN.vay.slice(1, -1).map((x) => ({ ...x, d: { ...x.d, nguc: 'tim' as const } })), k(400, 0, { mat: 'cuoi', mieng: 'cuoi', nguc: 'tim' })];
export const MUNG: readonly Khung[] = [...KICH_BAN.nhay.slice(0, -1), ...KICH_BAN.nhay.slice(0, -1), k(300, 0, { mat: 'cuoi', mieng: 'cuoi', nguc: 'tim' })];
/** Tổng thời gian một kịch bản (ms). */
export const daiKichBan = (ds: readonly Khung[]): number => ds.reduce((a, b) => a + b.ms + b.giu, 0);
export const moiDang = (): Array<[string, Dang]> => [...Object.entries(DANG).flatMap(([t, ds]) => ds.map((x, i) => [`${t} ${i}`, x] as [string, Dang])), ...Object.entries({ ...KICH_BAN, nghi: LAP.nghi.ds, noi: LAP.noi.ds, vui: VUI, mung: MUNG }).flatMap(([t, ds]) => (ds as readonly Khung[]).map((x, i) => [`${t} ${i}`, x.d] as [string, Dang])), ...Object.entries(TRANG_THAI).map(([t, x]) => [t, x as Dang] as [string, Dang])];
