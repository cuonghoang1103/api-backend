/**
 * Vẽ lớp phủ (chữ, ảnh/logo, hình, nhãn dán, phụ đề đốt cứng) lên canvas — DÙNG CHUNG cho khung xem trước và bản
 * xuất (renderer vẽ PNG trong suốt cỡ khung ra, ffmpeg chồng lên video). Nhờ vậy xem trước đúng y bản xuất, kể cả
 * dấu tiếng Việt và font, không phụ thuộc libass/fontconfig của ffmpeg.
 *
 * Toạ độ: lớp đặt theo TÂM (x, y ∈ 0..1 của khung); cỡ chữ `co` tính ở khung có CẠNH NGẮN 1080 ⇒ nhân `min(W, H) / 1080` (16:9 và 9:16 cùng cỡ chữ so với bề ngang hẹp).
 */
import type { CauTg, DuAn, KieuPhuDe, Lop, LopChu } from '../../shared/duAn';

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export type KhoAnh = Map<string, CanvasImageSource & { width: number; height: number }>;

const FONT_EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

let ctxDo: OffscreenCanvasRenderingContext2D | null = null;
function doCtx(): OffscreenCanvasRenderingContext2D {
  ctxDo ??= new OffscreenCanvas(8, 8).getContext('2d')!;
  return ctxDo;
}

const fontChu = (l: Pick<LopChu, 'nghieng' | 'dam' | 'font'>, px: number) => `${l.nghieng ? 'italic ' : ''}${l.dam ? 700 : 400} ${px}px "${l.font}", "Be Vietnam Pro", sans-serif`;

function rgba(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

function hcnBo(c: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath();
  c.moveTo(x + rr, y);
  c.arcTo(x + w, y, x + w, y + h, rr);
  c.arcTo(x + w, y + h, x, y + h, rr);
  c.arcTo(x, y + h, x, y, rr);
  c.arcTo(x, y, x + w, y, rr);
  c.closePath();
}

/** Kích thước (px, chưa xoay) của lớp trong khung W×H — dùng cho vẽ và cho ô chọn trên khung xem. */
export function kichThuocLop(l: Lop, W: number, H: number, anh?: KhoAnh): { w: number; h: number } {
  const s = Math.min(W, H) / 1080;
  if (l.loai === 'chu') {
    const c = doCtx();
    const px = l.co * s;
    c.font = fontChu(l, px);
    const dong = l.noiDung.split('\n');
    const rong = Math.max(px * 0.5, ...dong.map((d) => c.measureText(d).width));
    const pad = l.nen.bat ? { x: px * 0.4, y: px * 0.2 } : { x: 0, y: 0 };
    return { w: rong + pad.x * 2, h: dong.length * px * 1.22 + pad.y * 2 };
  }
  if (l.loai === 'anh') {
    const w = l.rong * W;
    const img = anh?.get(l.tep);
    const tl = img && img.width && img.height ? img.width / img.height : l.tiLe;
    return { w, h: w / tl };
  }
  if (l.loai === 'hinh') {
    const w = l.rong * W;
    if (l.kieu === 'gach') return { w, h: Math.max(2, l.day * s) };
    return { w, h: l.cao * H };
  }
  const px = l.co * s;
  return { w: px * 1.25, h: px * 1.25 };
}

function veMotLop(c: Ctx, l: Lop, W: number, H: number, anh: KhoAnh): void {
  const s = Math.min(W, H) / 1080;
  const { w, h } = kichThuocLop(l, W, H, anh);
  c.save();
  c.translate(l.x * W, l.y * H);
  if (l.xoay) c.rotate((l.xoay * Math.PI) / 180);
  c.globalAlpha = l.doMo;
  if (l.loai === 'chu') {
    const px = l.co * s;
    if (l.nen.bat && l.nen.doMo > 0) {
      c.fillStyle = rgba(l.nen.mau, l.nen.doMo);
      hcnBo(c, -w / 2, -h / 2, w, h, l.nen.bo * s);
      c.fill();
    }
    c.font = fontChu(l, px);
    c.textBaseline = 'middle';
    const dong = l.noiDung.split('\n');
    const lh = px * 1.22;
    const padX = l.nen.bat ? px * 0.4 : 0;
    const x0 = l.canh === 'trai' ? -w / 2 + padX : l.canh === 'phai' ? w / 2 - padX : 0;
    c.textAlign = l.canh === 'trai' ? 'left' : l.canh === 'phai' ? 'right' : 'center';
    dong.forEach((d, i) => {
      const y = -((dong.length - 1) * lh) / 2 + i * lh;
      if (l.vien.bat && l.vien.day > 0) {
        c.lineJoin = 'round';
        c.lineWidth = l.vien.day * s * 2;
        c.strokeStyle = l.vien.mau;
        c.strokeText(d, x0, y);
      }
      if (l.bong) {
        c.shadowColor = 'rgba(0, 0, 0, 0.55)';
        c.shadowBlur = px * 0.14;
        c.shadowOffsetY = px * 0.05;
      }
      c.fillStyle = l.mau;
      c.fillText(d, x0, y);
      c.shadowColor = 'transparent';
    });
  } else if (l.loai === 'anh') {
    const img = anh.get(l.tep);
    if (img) {
      if (l.bo > 0) { hcnBo(c, -w / 2, -h / 2, w, h, l.bo * s); c.clip(); }
      c.drawImage(img, -w / 2, -h / 2, w, h);
    } else {
      c.strokeStyle = 'rgba(255,255,255,0.5)';
      c.setLineDash([6 * s, 6 * s]);
      c.strokeRect(-w / 2, -h / 2, w, h);
    }
  } else if (l.loai === 'hinh') {
    const day = l.day * s;
    if (l.kieu === 'chu-nhat' || l.kieu === 'khung') {
      hcnBo(c, -w / 2 + day / 2, -h / 2 + day / 2, w - day, h - day, l.bo * s);
      if (l.kieu === 'chu-nhat' && l.doMoNen > 0) { c.fillStyle = rgba(l.mau, l.doMoNen); c.fill(); }
      if (day > 0) { c.lineWidth = day; c.strokeStyle = l.mauVien; c.stroke(); }
    } else if (l.kieu === 'tron') {
      c.beginPath();
      c.ellipse(0, 0, Math.max(1, w / 2 - day / 2), Math.max(1, h / 2 - day / 2), 0, 0, Math.PI * 2);
      if (l.doMoNen > 0) { c.fillStyle = rgba(l.mau, l.doMoNen); c.fill(); }
      if (day > 0) { c.lineWidth = day; c.strokeStyle = l.mauVien; c.stroke(); }
    } else if (l.kieu === 'gach') {
      hcnBo(c, -w / 2, -h / 2, w, h, h / 2);
      c.fillStyle = l.mau;
      c.fill();
    } else {
      // Mũi tên chỉ sang phải trong hộp w×h: thân dày `day`, đầu cao bằng hộp.
      const than = Math.max(2, Math.min(day, h * 0.6));
      const dau = Math.min(w * 0.45, h * 0.9);
      c.beginPath();
      c.moveTo(-w / 2, -than / 2);
      c.lineTo(w / 2 - dau, -than / 2);
      c.lineTo(w / 2 - dau, -h / 2);
      c.lineTo(w / 2, 0);
      c.lineTo(w / 2 - dau, h / 2);
      c.lineTo(w / 2 - dau, than / 2);
      c.lineTo(-w / 2, than / 2);
      c.closePath();
      c.fillStyle = l.mau;
      c.fill();
    }
  } else {
    c.font = `${l.co * s}px ${FONT_EMOJI}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(l.kyTu, 0, l.co * s * 0.05);
  }
  c.restore();
}

/** Ngắt dòng theo từ cho vừa `rongMax`. */
function ngatDong(c: Ctx, chu: string, rongMax: number): string[] {
  const ra: string[] = [];
  for (const doan of chu.split('\n')) {
    let dong = '';
    for (const tu of doan.split(/\s+/).filter(Boolean)) {
      const thu = dong ? `${dong} ${tu}` : tu;
      if (dong && c.measureText(thu).width > rongMax) { ra.push(dong); dong = tu; } else dong = thu;
    }
    if (dong) ra.push(dong);
  }
  return ra;
}

function vePhuDe(c: Ctx, k: KieuPhuDe, cauVi: string | null, cauGoc: string | null, W: number, H: number): void {
  const s = Math.min(W, H) / 1080;
  const khoi: Array<{ chu: string; px: number; mau: string }> = [];
  // Phụ đề gốc nhỏ hơn, nằm phía ngoài (trên khi ở dưới; dưới khi ở trên) — mắt đọc tiếng Việt trước.
  if (cauGoc) khoi.push({ chu: cauGoc, px: k.co * s * 0.78, mau: k.mauGoc });
  if (cauVi) khoi.push({ chu: cauVi, px: k.co * s, mau: k.mau });
  if (!khoi.length) return;
  if (k.viTri === 'tren') khoi.reverse();
  const rongMax = W * 0.86;
  const dong: Array<{ chu: string; px: number; mau: string }> = [];
  for (const b of khoi) {
    c.font = `600 ${b.px}px "${k.font}", "Be Vietnam Pro", sans-serif`;
    for (const d of ngatDong(c, b.chu, rongMax)) dong.push({ chu: d, px: b.px, mau: b.mau });
  }
  const lh = (px: number) => px * 1.28;
  const tongCao = dong.reduce((t, d) => t + lh(d.px), 0);
  let y = k.viTri === 'tren' ? H * 0.06 : H * 0.94 - tongCao;
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (const d of dong) {
    c.font = `600 ${d.px}px "${k.font}", "Be Vietnam Pro", sans-serif`;
    const cy = y + lh(d.px) / 2;
    const w = c.measureText(d.chu).width;
    if (k.kieu === 'nen') {
      c.fillStyle = 'rgba(0, 0, 0, 0.72)';
      hcnBo(c, W / 2 - w / 2 - d.px * 0.35, y, w + d.px * 0.7, lh(d.px), d.px * 0.18);
      c.fill();
    } else if (k.kieu === 'vien') {
      c.lineJoin = 'round';
      c.lineWidth = d.px * 0.16;
      c.strokeStyle = '#000';
      c.strokeText(d.chu, W / 2, cy);
    } else {
      c.shadowColor = 'rgba(0, 0, 0, 0.9)';
      c.shadowBlur = d.px * 0.25;
      c.shadowOffsetY = d.px * 0.06;
    }
    c.fillStyle = d.mau;
    c.fillText(d.chu, W / 2, cy);
    c.shadowColor = 'transparent';
    y += lh(d.px);
  }
  c.restore();
}

export interface TrangThaiVe {
  /** Mã các lớp đang hiện, theo thứ tự vẽ của dự án. */
  lop: string[];
  cauVi: string | null;
  cauGoc: string | null;
}

/** Trạng thái hiển thị ở giây nguồn `t` (xem trước). */
export function trangThaiTai(d: DuAn, t: number, cauVi: CauTg[], cauGoc: CauTg[]): TrangThaiVe {
  const tim = (ds: CauTg[]) => ds.find((c) => c.batDau <= t && t < c.ketThuc)?.chu ?? null;
  return {
    lop: d.lop.filter((l) => !l.an && l.batDau <= t && t < l.ketThuc).map((l) => l.id),
    cauVi: d.phuDe.bat && d.phuDe.nguon !== 'goc' ? tim(cauVi) : null,
    cauGoc: d.phuDe.bat && d.phuDe.nguon !== 'vi' ? tim(cauGoc) : null,
  };
}

/** Vẽ toàn bộ lớp phủ của một trạng thái lên canvas W×H (đã xoá nền trước đó nếu cần). */
export function veLopPhu(c: Ctx, d: DuAn, tt: TrangThaiVe, W: number, H: number, anh: KhoAnh): void {
  const dang = new Set(tt.lop);
  for (const l of d.lop) if (dang.has(l.id)) veMotLop(c, l, W, H, anh);
  vePhuDe(c, d.phuDe, tt.cauVi, tt.cauGoc, W, H);
}

/** Bảo đảm font đã nạp trước khi vẽ (canvas không tự chờ @font-face). */
export async function choFont(d: DuAn): Promise<void> {
  const can = new Set<string>(['400 20px "Be Vietnam Pro"', '600 20px "Be Vietnam Pro"', '700 20px "Be Vietnam Pro"']);
  for (const l of d.lop) if (l.loai === 'chu') can.add(fontChu(l, 20));
  can.add(`600 20px "${d.phuDe.font}"`);
  await Promise.all([...can].map((f) => document.fonts.load(f, 'Tiếng Việt ạ').catch(() => [])));
}
