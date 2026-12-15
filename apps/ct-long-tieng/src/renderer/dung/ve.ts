/**
 * Vẽ lớp phủ (chữ, ảnh/logo, hình, nhãn dán, phụ đề đốt cứng) lên canvas — DÙNG CHUNG cho khung xem trước và bản
 * xuất (renderer vẽ PNG trong suốt cỡ khung ra, ffmpeg chồng lên video). Nhờ vậy xem trước đúng y bản xuất, kể cả
 * dấu tiếng Việt và font, không phụ thuộc libass/fontconfig của ffmpeg.
 *
 * Toạ độ: lớp đặt theo TÂM (x, y ∈ 0..1 của khung); cỡ chữ `co` tính ở khung có CẠNH NGẮN 1080 ⇒ nhân `min(W, H) / 1080` (16:9 và 9:16 cùng cỡ chữ so với bề ngang hẹp).
 */
import type { CauTg, DuAn, KieuPhuDe, Lop, LopChu, MatNa } from '../../shared/duAn';
import { khungDong } from './anhDong';
import { mocTu, phongTu, tachTu, trangThaiHinh, trangThaiTu } from '../../shared/hoatHinh';
import { chuDemSo } from '../../shared/baChieu';
import { veLopDong } from './lopDong';
import { veBangDuongMoi, veHinhMoi } from './veHinh';
import type { TrangThaiHinh } from '../../shared/hoatHinh';
import { rongGiuaAnToan, VUNG_UI_DOC_CHUNG } from '../../shared/vungNenTang';

/** Mô-đun three.js (chữ/logo 3D, parallax) nạp ĐỘNG khi dự án có lớp cần — hỏng thì lớp vẽ 2D, app vẫn chạy. */
let m3d: typeof import('./baChieu') | null = null;
let nap3d: Promise<void> | null = null;
// Lớp Lottie / mô hình .glb có đường vẽ riêng (`./lopDong`) — không cần mô-đun chữ 3D chỉ vì chúng.
const can3d = (d: DuAn) => d.lop.some((l) => (l.loai === 'chu' || l.loai === 'anh') && !(l.loai === 'anh' && (l.lottie || l.moHinh)) && (l.baChieu || (l.loai === 'anh' && l.thiSai)));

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
    // Chữ động có từ NHẤN (K4): từ nhấn chiếm chỗ theo cỡ đã phóng ⇒ hộp rộng đúng bằng phần vẽ.
    const nhan = l.chuDong?.nhan?.length ? l.chuDong : null;
    const doDong = (d: string, di: number) => {
      if (!nhan) return c.measureText(d).width;
      const tu = tachTu(l.noiDung);
      const cach = c.measureText(' ').width;
      const cua = tu.map((x, k) => ({ ...x, k })).filter((x) => x.dong === di);
      return cua.reduce((a2, x) => a2 + c.measureText(x.tu).width * phongTu(nhan, x.k), 0) + cach * Math.max(0, cua.length - 1);
    };
    const rong = Math.max(px * 0.5, ...dong.map(doDong));
    const pad = l.nen.bat ? { x: px * 0.4, y: px * 0.2 } : { x: 0, y: 0 };
    return { w: rong + pad.x * 2, h: dong.length * px * 1.22 + pad.y * 2 };
  }
  if (l.loai === 'anh') {
    const w = l.rong * W;
    // Lottie / mô hình 3D: tỉ lệ ghi trong lớp (ô `anh` của chúng chỉ là chỗ giữ, không phải ảnh thật).
    const img = l.lottie || l.moHinh ? undefined : anh?.get(l.tep);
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

/** Màu tối hơn (mặt bên của chữ khối). */
function toiDi(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(v * k);
  return `rgb(${f((n >> 16) & 255)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
}

/** Vẽ nội dung lớp chữ quanh gốc (0, 0), ở giây r tính từ đầu lớp. */
function veChu(c: Ctx, l: LopChu, w: number, h: number, s: number, r: number, W: number, H: number): void {
  const px = l.co * s;
  if (l.nen.bat && l.nen.doMo > 0) {
    c.fillStyle = rgba(l.nen.mau, l.nen.doMo);
    hcnBo(c, -w / 2, -h / 2, w, h, l.nen.bo * s);
    c.fill();
  }
  c.font = fontChu(l, px);
  c.textBaseline = 'middle';
  const lh = px * 1.22;
  const padX = l.nen.bat ? px * 0.4 : 0;
  const canh = l.canh;
  const sau = l.khoi3d ? Math.max(1, Math.round(l.khoi3d * px * 0.18)) : 0;
  const sang = l.phatSang ?? 0;
  /** Vẽ một mẩu chữ (một dòng hoặc một từ) với viền / khối 3D / bóng / phát sáng. */
  const mau1 = (chu: string, x: number, y: number, mau: string) => {
    if (sau) {
      c.fillStyle = toiDi(mau, 0.42);
      for (let k = sau; k >= 1; k -= 1) c.fillText(chu, x + k * 0.55, y + k * 0.8);
    }
    if (l.vien.bat && l.vien.day > 0) {
      c.lineJoin = 'round';
      c.lineWidth = l.vien.day * s * 2;
      c.strokeStyle = l.vien.mau;
      c.strokeText(chu, x, y);
    }
    if (sang > 0) {
      c.shadowColor = mau;
      c.shadowBlur = px * 0.6 * sang;
      c.fillStyle = mau;
      c.fillText(chu, x, y);
      c.shadowBlur = px * 0.25 * sang;
    } else if (l.bong) {
      c.shadowColor = 'rgba(0, 0, 0, 0.55)';
      c.shadowBlur = px * 0.14;
      c.shadowOffsetY = px * 0.05;
    }
    c.fillStyle = mau;
    c.fillText(chu, x, y);
    c.shadowColor = 'transparent';
    c.shadowBlur = 0;
    c.shadowOffsetY = 0;
  };
  const dong = l.noiDung.split('\n');
  if (!l.chuDong) {
    const x0 = canh === 'trai' ? -w / 2 + padX : canh === 'phai' ? w / 2 - padX : 0;
    c.textAlign = canh === 'trai' ? 'left' : canh === 'phai' ? 'right' : 'center';
    dong.forEach((d, i) => mau1(d, x0, -((dong.length - 1) * lh) / 2 + i * lh, l.mau));
    return;
  }
  // Chữ động: dàn từng từ theo dòng, mỗi từ một trạng thái (hiện / nhoè / phóng / karaoke).
  const cd = l.chuDong;
  const tu = tachTu(l.noiDung);
  const moc = mocTu(cd, tu.length, l.ketThuc - l.batDau, tu.map((x) => x.tu));
  const cach = c.measureText(' ').width;
  c.textAlign = 'left';
  let i = 0;
  const minWH = Math.min(W, H);
  dong.forEach((_, di) => {
    const cacTu: Array<{ tu: string; k: number; rong: number }> = [];
    while (i < tu.length && tu[i].dong === di) { cacTu.push({ tu: tu[i].tu, k: i, rong: c.measureText(tu[i].tu).width }); i += 1; }
    // Từ nhấn (K4) chiếm chỗ theo cỡ đã phóng.
    const tong = cacTu.reduce((a2, x) => a2 + x.rong * phongTu(cd, x.k), 0) + cach * Math.max(0, cacTu.length - 1);
    let x = canh === 'trai' ? -w / 2 + padX : canh === 'phai' ? w / 2 - padX - tong : -tong / 2;
    const y = -((dong.length - 1) * lh) / 2 + di * lh;
    for (const t of cacTu) {
      const st = trangThaiTu(cd, moc[t.k], t.k + 1 < moc.length ? moc[t.k + 1] : null, r);
      const ph = phongTu(cd, t.k);
      const mau = ph !== 1 && cd.mauNhan ? cd.mauNhan : cd.mauTu.length ? cd.mauTu[t.k % cd.mauTu.length] : l.mau;
      if (st.hien > 0.001) {
        c.save();
        const cx = x + (t.rong * ph) / 2;
        c.translate(cx, y);
        if (st.tiLe * ph !== 1) c.scale(st.tiLe * ph, st.tiLe * ph);
        c.globalAlpha *= st.hien;
        if (st.nhoe > 0.2) c.filter = `blur(${(st.nhoe / 1000) * minWH}px)`;
        if (cd.kieu === 'karaoke') {
          mau1(t.tu, -t.rong / 2, 0, l.mau);
          if (st.daHat > 0) {
            c.beginPath();
            c.rect(-t.rong / 2 - px, -lh, (t.rong + px) * st.daHat + px * (st.daHat >= 1 ? 1 : 0), lh * 2);
            c.clip();
            mau1(t.tu, -t.rong / 2, 0, ph !== 1 && cd.mauNhan ? cd.mauNhan : cd.mauTu[0] ?? '#f3c26b');
          }
        } else mau1(t.tu, -t.rong / 2, 0, mau);
        c.restore();
      }
      x += t.rong * ph + cach;
    }
  });
}

/** Lớp chữ nghiêng phối cảnh: vẽ ra canvas phụ rồi dàn từng dải ngang co dần (mặt phẳng ngả ra sau). */
let phu: OffscreenCanvas | null = null;
function vePhoiCanh(c: Ctx, k: number, w: number, h: number, ve: (c2: OffscreenCanvasRenderingContext2D) => void): void {
  const bien = Math.max(w, h) * 0.25;
  const cw = Math.ceil(w + bien * 2);
  const ch = Math.ceil(h + bien * 2);
  if (!phu || phu.width < cw || phu.height < ch) phu = new OffscreenCanvas(Math.max(cw, phu?.width ?? 0), Math.max(ch, phu?.height ?? 0));
  const c2 = phu.getContext('2d')!;
  c2.setTransform(1, 0, 0, 1, 0, 0);
  c2.clearRect(0, 0, phu.width, phu.height);
  c2.translate(cw / 2, ch / 2);
  ve(c2);
  const dai = Math.max(1, Math.round(ch / 2));
  for (let j = 0; j < dai; j += 1) {
    const y0 = (j / dai) * ch;
    const u = j / Math.max(1, dai - 1);
    // k > 0: mép trên xa (hẹp), k < 0: mép dưới xa.
    const sc = 1 - Math.abs(k) * 0.55 * (k > 0 ? 1 - u : u);
    const dw = cw * sc;
    const yy = (y0 - ch / 2) * (1 - Math.abs(k) * 0.25);
    c.drawImage(phu, 0, y0, cw, ch / dai + 0.5, -dw / 2, yy, dw, (ch / dai) * (1 - Math.abs(k) * 0.25) + 0.5);
  }
}

/** Hình mặt nạ trong hệ toạ độ của lớp (đã dời/xoay/phóng), hộp w×h, mềm viền bằng blur. */
function veHinhMatNa(c: Ctx, m: MatNa, w: number, h: number): void {
  const mw = w * m.co;
  const mh = h * m.co;
  const mem = m.mem * Math.min(mw, mh) * 0.5;
  if (mem > 0.5) c.filter = `blur(${mem / 2}px)`;
  c.fillStyle = '#fff';
  c.beginPath();
  // Thu vào một nửa độ mềm để viền mềm nằm TRONG hộp (không lấn ra ngoài).
  const iw = Math.max(1, mw - mem);
  const ih = Math.max(1, mh - mem);
  if (m.hinh === 'tron') c.ellipse(0, 0, iw / 2, ih / 2, 0, 0, Math.PI * 2);
  else if (m.hinh === 'chu-nhat') { hcnBo(c, -iw / 2, -ih / 2, iw, ih, Math.min(iw, ih) * 0.12); }
  else if (m.hinh === 'ngang') c.rect(-w * 4, -ih / 2, w * 8, ih);
  else c.rect(-iw / 2, -h * 4, iw, h * 8);
  c.fill();
}

/** Lớp mang giá trị ĐANG HIỆN của cỡ hộp / nét / tô / vẽ dần (khung hoá + biểu thức, J4) — để vẽ và đo hộp. */
function lopHieuDung(l: Lop, st: TrangThaiHinh | null): Lop {
  if (!st) return l;
  if (l.loai === 'anh') return st.rong === undefined || st.rong === l.rong ? l : { ...l, rong: Math.max(0.001, st.rong) };
  if (l.loai !== 'hinh') return l;
  const coVe = st.veTu !== undefined || st.veDen !== undefined;
  return {
    ...l, rong: Math.max(0.001, st.rong ?? l.rong), cao: Math.max(0.001, st.cao ?? l.cao), day: Math.max(0, st.day ?? l.day), doMoNen: Math.min(1, Math.max(0, st.doMoNen ?? l.doMoNen)),
    veDan: coVe ? { tu: st.veTu ?? 0, den: st.veDen ?? 1 } : l.veDan,
  };
}

function veMotLop(c: Ctx, l0: Lop, W: number, H: number, anh: KhoAnh, t?: number, dsLop?: readonly Lop[]): void {
  // Đếm số: nội dung chữ là con số ở đúng giây đang vẽ.
  const l: Lop = l0.loai === 'chu' && l0.demSo && t !== undefined ? { ...l0, noiDung: chuDemSo(l0.demSo, t - l0.batDau, l0.ketThuc - l0.batDau) } : l0;
  const st = t === undefined ? null : trangThaiHinh(l, t, dsLop);
  const le = lopHieuDung(l, st);
  if (l.matNa) {
    // Vẽ lớp ra tấm riêng, khoét bằng mặt nạ (destination-in / -out), rồi dán lại.
    const tam = new OffscreenCanvas(c.canvas.width, c.canvas.height);
    const c2 = tam.getContext('2d')!;
    c2.setTransform(c.getTransform());
    veMotLop(c2, { ...l, matNa: undefined }, W, H, anh, t, dsLop);
    const { w: mw, h: mh } = kichThuocLop(le, W, H, anh);
    const st0 = st;
    c2.save();
    c2.globalCompositeOperation = l.matNa.dao ? 'destination-out' : 'destination-in';
    c2.translate(((st0 ? st0.x + st0.dx : l.x)) * W, ((st0 ? st0.y + st0.dy : l.y)) * H);
    const xoay = st0 ? st0.xoay : l.xoay;
    if (xoay) c2.rotate((xoay * Math.PI) / 180);
    if (st0 && st0.tiLe !== 1) c2.scale(st0.tiLe, st0.tiLe);
    if (l.loai === 'chu' && l.neo) c2.translate(l.neo === 'trai' ? mw / 2 : -mw / 2, 0);
    veHinhMatNa(c2, l.matNa, mw, mh);
    c2.restore();
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(tam, 0, 0);
    c.restore();
    return;
  }
  const s = Math.min(W, H) / 1080;
  const { w, h } = kichThuocLop(le, W, H, anh);
  c.save();
  if (st) {
    c.translate((st.x + st.dx) * W, (st.y + st.dy) * H);
    if (st.xoay) c.rotate((st.xoay * Math.PI) / 180);
    if (st.tiLe !== 1) c.scale(st.tiLe, st.tiLe);
    c.globalAlpha = st.doMo;
    if (st.nhoe > 0.2) c.filter = `blur(${(st.nhoe / 1000) * Math.min(W, H)}px)`;
  } else {
    c.translate(l.x * W, l.y * H);
    if (l.xoay) c.rotate((l.xoay * Math.PI) / 180);
    c.globalAlpha = l.doMo;
  }
  if (c.globalAlpha <= 0.001) { c.restore(); return; }
  // Neo mép: x của lớp là mép trái / phải của chữ (mẫu motion thẳng mép dù chữ dài ngắn).
  if (l.loai === 'chu' && l.neo) c.translate(l.neo === 'trai' ? w / 2 : -w / 2, 0);
  const r3 = (t ?? l.batDau) - l.batDau;
  if (l.loai === 'anh' && (l.lottie || l.moHinh)) {
    // Hoạt hình Lottie / mô hình .glb: đúng khung / tư thế của giây r3 (cùng hàm cho khung xem và bản xuất).
    c.save();
    if (l.lottie && l.bo > 0) { hcnBo(c, -w / 2, -h / 2, w, h, l.bo * s); c.clip(); }
    const ok = veLopDong(c, l, w, h, r3);
    c.restore();
    if (!ok) {
      c.strokeStyle = 'rgba(255,255,255,0.5)';
      c.setLineDash([6 * s, 6 * s]);
      c.strokeRect(-w / 2, -h / 2, w, h);
    }
  } else if (l.loai === 'chu' && l.baChieu && m3d?.ve3d(c, l, w, h, l.co * s, r3, anh)) {
    // chữ 3D thật (three.js) đã vẽ
  } else if (l.loai === 'anh' && l.thiSai && m3d && anh.get(l.thiSai.tep) && anh.get(l.tep)) {
    if (l.bo > 0) { hcnBo(c, -w / 2, -h / 2, w, h, l.bo * s); c.clip(); }
    m3d.veThiSai(c, l, w, h, r3, anh);
  } else if (l.loai === 'anh' && l.baChieu && m3d?.ve3d(c, l, w, h, 0, r3, anh)) {
    // logo 3D đã vẽ
  } else if (l.loai === 'chu') {
    const r = (t ?? l.batDau) - l.batDau;
    if (l.phoiCanh) vePhoiCanh(c, l.phoiCanh, w, h, (c2) => veChu(c2, l, w, h, s, r, W, H));
    else veChu(c, l, w, h, s, r, W, H);
  } else if (l.loai === 'anh') {
    // Sticker động: đúng khung theo thời gian (cùng hàm cho khung xem và bản xuất); ảnh tĩnh ⇒ ảnh đã nạp.
    const img = (t !== undefined ? khungDong(l.tep, t - l.batDau) : null) ?? anh.get(l.tep);
    if (img) {
      if (l.bo > 0) { hcnBo(c, -w / 2, -h / 2, w, h, l.bo * s); c.clip(); }
      c.drawImage(img, -w / 2, -h / 2, w, h);
    } else {
      c.strokeStyle = 'rgba(255,255,255,0.5)';
      c.setLineDash([6 * s, 6 * s]);
      c.strokeRect(-w / 2, -h / 2, w, h);
    }
  } else if (le.loai === 'hinh' && veBangDuongMoi(le)) {
    veHinhMoi(c, le, w, h, s);
  } else if (le.loai === 'hinh') {
    const l = le;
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
  } else if (l.loai === 'nhan') {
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

/**
 * Bố trí phụ đề đốt (dòng đã ngắt + mép trên): cùng một chỗ cho vẽ và cho đo hộp (Soát trước khi giao).
 * `vungAnToan` ⇒ khung dọc giữ trong vùng an toàn TikTok/Reels/Shorts — bảng chung `vungNenTang.ts` (+ đệm 1–2 %: dưới 22 %,
 * trên 13 %, rộng ≤ 70 % giữa khung).
 */
/** Lề ngang (tổng hai bên, px) của khung chữ phụ đề quanh dòng chữ: nền có lề 0,35·px mỗi bên; viền / bóng tính 0,16·px. */
const leNgang = (kieu: KieuPhuDe['kieu'], px: number): number => (kieu === 'nen' ? px * 0.7 : px * 0.16);

function boTriPhuDe(c: Ctx, k: KieuPhuDe, cauVi: string | null, cauGoc: string | null, W: number, H: number): { dong: Array<{ chu: string; px: number; mau: string }>; y: number; tongCao: number } | null {
  const s = Math.min(W, H) / 1080;
  const khoi: Array<{ chu: string; px: number; mau: string }> = [];
  // Phụ đề gốc nhỏ hơn, nằm phía ngoài (trên khi ở dưới; dưới khi ở trên) — mắt đọc tiếng Việt trước.
  if (cauGoc) khoi.push({ chu: cauGoc, px: k.co * s * 0.78, mau: k.mauGoc });
  if (cauVi) khoi.push({ chu: cauVi, px: k.co * s, mau: k.mau });
  if (!khoi.length) return null;
  if (k.viTri === 'tren') khoi.reverse();
  const anToan = !!k.vungAnToan && H > W * 1.3;
  const rongMax = W * (anToan ? rongGiuaAnToan(W / H) : 0.86);
  const dong: Array<{ chu: string; px: number; mau: string }> = [];
  for (const b of khoi) {
    c.font = `600 ${b.px}px "${k.font}", "Be Vietnam Pro", sans-serif`;
    // Ngắt theo bề rộng CẢ khung chữ (nền / viền thêm lề hai bên — đúng số `hopPhuDe` đo) ⇒ hộp nằm trong vùng an toàn.
    for (const d of ngatDong(c, b.chu, Math.max(b.px * 2, rongMax - leNgang(k.kieu, b.px)))) dong.push({ chu: d, px: b.px, mau: b.mau });
  }
  const tongCao = dong.reduce((t, d) => t + d.px * 1.28, 0);
  const y = k.viTri === 'tren' ? H * (anToan ? VUNG_UI_DOC_CHUNG.tren + 0.01 : 0.06) : H * (anToan ? 1 - VUNG_UI_DOC_CHUNG.duoi - 0.02 : 0.94) - tongCao;
  return { dong, y, tongCao };
}

/** Hộp (px) phụ đề đốt của một câu trên khung W×H — null khi không có chữ. */
export function hopPhuDe(k: KieuPhuDe, cauVi: string | null, cauGoc: string | null, W: number, H: number): { x0: number; y0: number; x1: number; y1: number } | null {
  const c = doCtx();
  const b = boTriPhuDe(c, k, cauVi, cauGoc, W, H);
  if (!b) return null;
  let rong = 0;
  for (const d of b.dong) {
    c.font = `600 ${d.px}px "${k.font}", "Be Vietnam Pro", sans-serif`;
    rong = Math.max(rong, c.measureText(d.chu).width + leNgang(k.kieu, d.px));
  }
  return { x0: W / 2 - rong / 2, x1: W / 2 + rong / 2, y0: b.y, y1: b.y + b.tongCao };
}

function vePhuDe(c: Ctx, k: KieuPhuDe, cauVi: string | null, cauGoc: string | null, W: number, H: number): void {
  const bt = boTriPhuDe(c, k, cauVi, cauGoc, W, H);
  if (!bt) return;
  const { dong } = bt;
  const lh = (px: number) => px * 1.28;
  let { y } = bt;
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
  /** Giây dựng đang vẽ (lớp chuyển động cần). */
  t?: number;
  cauVi: string | null;
  cauGoc: string | null;
}

/** Trạng thái hiển thị ở giây nguồn `t` (xem trước). */
export function trangThaiTai(d: DuAn, t: number, cauVi: CauTg[], cauGoc: CauTg[]): TrangThaiVe {
  const tim = (ds: CauTg[]) => ds.find((c) => c.batDau <= t && t < c.ketThuc)?.chu ?? null;
  return {
    t,
    lop: d.lop.filter((l) => !l.an && l.batDau <= t && t < l.ketThuc).map((l) => l.id),
    cauVi: d.phuDe.bat && d.phuDe.nguon !== 'goc' ? tim(cauVi) : null,
    cauGoc: d.phuDe.bat && d.phuDe.nguon !== 'vi' ? tim(cauGoc) : null,
  };
}

/** Vẽ toàn bộ lớp phủ của một trạng thái lên canvas W×H (đã xoá nền trước đó nếu cần). */
export function veLopPhu(c: Ctx, d: DuAn, tt: TrangThaiVe, W: number, H: number, anh: KhoAnh, locLop: (l: Lop) => boolean = () => true, coPhuDe = true): void {
  const dang = new Set(tt.lop);
  for (const l of d.lop) if (dang.has(l.id) && locLop(l)) veMotLop(c, l, W, H, anh, tt.t, d.lop);
  if (coPhuDe) vePhuDe(c, d.phuDe, tt.cauVi, tt.cauGoc, W, H);
}

/** Bảo đảm font đã nạp trước khi vẽ (canvas không tự chờ @font-face). */
export async function choFont(d: DuAn): Promise<void> {
  const can = new Set<string>(['400 20px "Be Vietnam Pro"', '600 20px "Be Vietnam Pro"', '700 20px "Be Vietnam Pro"']);
  for (const l of d.lop) if (l.loai === 'chu') can.add(fontChu(l, 20));
  can.add(`600 20px "${d.phuDe.font}"`);
  await Promise.all([...can].map((f) => document.fonts.load(f, 'Tiếng Việt ạ').catch(() => [])));
  // Lớp 3D: nạp đường viền chữ (TTF) trước — vẽ là đồng bộ nên không chờ được lúc vẽ.
  // HDRI (baChieu.hdri) cũng cần nạp trước — kể cả lớp mô hình 3D (.glb) vốn không qua can3d.
  if (can3d(d) || d.lop.some((l) => (l.loai === 'chu' || l.loai === 'anh') && !!l.baChieu?.hdri)) {
    await (nap3d ??= import('./baChieu').then((m) => { m3d = m; }).catch(() => { nap3d = null; }));
    await m3d?.chuanBi3d(d).catch(() => undefined);
  }
}
