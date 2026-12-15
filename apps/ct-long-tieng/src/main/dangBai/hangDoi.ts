/**
 * HÀNG ĐỢI ĐĂNG (main) — lưu `userData/dang-bai/hang.json` (KHÔNG chứa token: token ở kho bí mật riêng).
 *
 * Duyệt: chỉ qua `duyet` / `dangNgay` với (1) PHIẾU DUYỆT do `moPhieu` cấp lúc màn duyệt mở — ghi băm nội dung người
 * dùng ĐANG NHÌN; nội dung đổi sau đó (kể cả agent sửa nháp giữa chừng) ⇒ bài đó bị từ chối, phải xem lại; và (2)
 * bằng chứng thao tác THẬT của người (main đo sự kiện chuột/phím vào cửa sổ — index.ts truyền vào). Không có lời gọi
 * MCP / agent nào tới hai hàm này.
 *
 * Đăng: `dangMot` gọi `kiemDuocDang` NGAY TRƯỚC khi đẩy lên mạng — lời gọi nào (hẹn giờ, launchd, thử lại, kể cả code
 * main khác) mà bài chưa duyệt / băm lệch đều bị ném lỗi, cổng nền tảng không được gọi. Đăng tuần tự một việc một lúc.
 *
 * Không nhập electron (test được): mọi thứ cần máy do index.ts cắm vào qua `PhuThuocHang`.
 */
import { dungXacNhan } from './xacNhan';
import { randomBytes, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import {
  bamNenTang, chonChienLuoc, chuanHoaHangDang, chuyen, daDay, denLuot, duyetBai, duyetDangNgay, kiemCaBai, kiemDuocDang, laShorts,
  NEN_TANG, SO_LAN_THU_TU_DONG, suaBai, taoBai, thoiGianLui, type BaiDang, type NenTang, type ThayDoiBai,
} from '../../shared/dangBai';
import type { KetQuaDang, ViecDang } from './nenTang';
import { LoiNenTang } from './nenTang';

export interface PhuThuocHang {
  thuMuc: string;
  now?: () => number;
  /** Tệp bản xuất trong thư viện ⇒ đường dẫn tuyệt đối + cỡ (null = không còn). */
  tepCua: (mucId: string, tep: string) => Promise<{ p: string; co: number } | null>;
  /** Ảnh bìa (`muc:` / `app:`) ⇒ đường dẫn tuyệt đối an toàn (null = không có). */
  anhCua: (mucId: string, anh: string | null) => string | null;
  dang: (v: ViecDang) => Promise<KetQuaDang>;
  baoDoi?: () => void;
  ghiLog?: (s: string) => void;
}

export interface PhieuDuyet { ma: string; het: number; bam: Record<string, string> }

/** Băm cả bài (mọi nền tảng) — so phiếu duyệt với hiện tại. */
const bamCaBai = (b: BaiDang): string => NEN_TANG.map((nt) => bamNenTang(b, nt)).join('.');

const PHUT_MS = 60_000;

export class HangDang {
  private ds: BaiDang[] = [];
  private phieu = new Map<string, PhieuDuyet>();
  private dangChay: Promise<void> | null = null;
  private dangChayTu = 0;
  private soLuot = 0;
  private now: () => number;

  constructor(private readonly pt: PhuThuocHang) {
    this.now = pt.now ?? Date.now;
    try { this.ds = chuanHoaHangDang(JSON.parse(fs.readFileSync(this.tep(), 'utf8'))); } catch { this.ds = []; }
  }

  private tep(): string { return path.join(this.pt.thuMuc, 'hang.json'); }
  private chuoiLuu: Promise<void> = Promise.resolve();
  private soLuu = 0;
  /** Ghi tuần tự (một chuỗi) + tên tạm riêng từng lần: hai lần ghi chồng nhau từng làm `rename` ném ENOENT. */
  private luu(): Promise<void> {
    const viec = this.chuoiLuu.then(async () => {
      await fsp.mkdir(this.pt.thuMuc, { recursive: true });
      const tam = `${this.tep()}.${process.pid}.${++this.soLuu}.tam`;
      await fsp.writeFile(tam, JSON.stringify(this.ds, null, 1));
      await fsp.rename(tam, this.tep());
      this.pt.baoDoi?.();
    });
    this.chuoiLuu = viec.catch(() => undefined);
    return viec;
  }

  danhSach(): BaiDang[] { return this.ds.map((b) => structuredClone(b)); }
  lay(id: string): BaiDang | null { const b = this.ds.find((x) => x.id === id); return b ? structuredClone(b) : null; }
  private datBai(b: BaiDang): void { const i = this.ds.findIndex((x) => x.id === b.id); if (i >= 0) this.ds[i] = b; }

  /** Thêm bản xuất vào hàng (bỏ trùng: cùng tệp chưa đăng xong ở mọi nền tảng). */
  async them(vao: Array<{ mucId: string; tep: string; ten?: string; rong?: number | null; cao?: number | null; thoiLuong?: number | null }>): Promise<{ them: BaiDang[]; trung: number }> {
    const ra: BaiDang[] = [];
    let trung = 0;
    for (const v of vao.slice(0, 100)) {
      if (!/\.mp4$/i.test(v.tep) || /[\\/]/.test(v.tep)) continue;
      if (this.ds.some((b) => b.mucId === v.mucId && b.tep === v.tep && NEN_TANG.some((nt) => b.nenTang[nt].bat && b.nenTang[nt].trangThai !== 'da-dang'))) { trung += 1; continue; }
      const b = taoBai({ id: `b-${randomUUID().slice(0, 12)}`, mucId: v.mucId, tep: v.tep, tenHienThi: v.ten ?? v.tep.replace(/\.mp4$/i, ''), rong: v.rong, cao: v.cao, thoiLuong: v.thoiLuong }, this.now());
      this.ds.push(b);
      ra.push(b);
    }
    if (ra.length) await this.luu();
    return { them: ra, trung };
  }

  /** Sửa nháp (người hoặc agent). Chạm tới thứ sẽ lên mạng ⇒ về "chờ duyệt". */
  async sua(id: string, td: ThayDoiBai, nguon: 'tay' | 'ai' = 'tay'): Promise<{ ok: boolean; loi?: string; veChoDuyet?: boolean; bai?: BaiDang }> {
    const b = this.ds.find((x) => x.id === id);
    if (!b) return { ok: false, loi: 'Không có bài này trong hàng.' };
    const r = suaBai(b, td, this.now());
    if (r.loi) return { ok: false, loi: r.loi };
    r.bai.canhBao = kiemCaBai(r.bai);
    if (nguon === 'ai' && r.bai.nguonNhap === 'trong') r.bai.nguonNhap = 'ai';
    this.datBai(r.bai);
    await this.luu();
    return { ok: true, veChoDuyet: r.veChoDuyet, bai: structuredClone(r.bai) };
  }

  async xoa(id: string): Promise<{ ok: boolean; loi?: string }> {
    const b = this.ds.find((x) => x.id === id);
    if (!b) return { ok: true };
    if (NEN_TANG.some((nt) => b.nenTang[nt].trangThai === 'dang-dang')) return { ok: false, loi: 'Bài đang tải lên — đợi xong rồi xoá.' };
    this.ds = this.ds.filter((x) => x.id !== id);
    await this.luu();
    return { ok: true };
  }

  /** Màn duyệt mở ⇒ phiếu ghi băm đúng nội dung đang hiện. Hết hạn 30 phút. */
  moPhieu(ids: string[]): PhieuDuyet {
    const bam: Record<string, string> = {};
    for (const id of ids) { const b = this.ds.find((x) => x.id === id); if (b) bam[id] = bamCaBai(b); }
    const p: PhieuDuyet = { ma: randomBytes(16).toString('hex'), het: this.now() + 30 * 60_000, bam };
    for (const [k, v] of this.phieu) if (v.het < this.now()) this.phieu.delete(k);
    this.phieu.set(p.ma, p);
    return p;
  }

  /**
   * `xacNhan` = giấy phép một lần do `xacNhan.ts › hoiXacNhan` cấp SAU KHI người bấm nút duyệt trong hộp thoại native
   * (CDP / script trong trang không bấm được hộp thoại đó). Phiếu `ma` = ảnh chụp băm nội dung lúc mở màn duyệt.
   */
  private kiemPhieu(ma: string, xacNhan: unknown): PhieuDuyet {
    if (!dungXacNhan(xacNhan)) throw new Error('Duyệt phải được xác nhận trong hộp thoại của app (người bấm nút duyệt).');
    const p = this.phieu.get(ma);
    if (!p || p.het < this.now()) throw new Error('Phiếu duyệt hết hạn — mở lại màn duyệt.');
    return p;
  }

  /** DUYỆT LÔ (thao tác người). Trả bài đã duyệt + bài bị từ chối kèm lý do. */
  async duyet(maPhieu: string, ids: string[], xacNhan: unknown): Promise<{ daDuyet: string[]; tuChoi: Array<{ id: string; loi: string }> }> {
    const p = this.kiemPhieu(maPhieu, xacNhan);
    const daDuyet: string[] = [];
    const tuChoi: Array<{ id: string; loi: string }> = [];
    for (const id of ids) {
      const b = this.ds.find((x) => x.id === id);
      if (!b) { tuChoi.push({ id, loi: 'Không còn trong hàng.' }); continue; }
      if (!p.bam[id] || p.bam[id] !== bamCaBai(b)) { tuChoi.push({ id, loi: 'Nội dung đã đổi sau khi mở màn duyệt — xem lại rồi duyệt.' }); continue; }
      const r = duyetBai({ ...b, cheDo: 'lich' }, this.now());
      if (r.loi.length) { tuChoi.push({ id, loi: r.loi.join(' ') }); continue; }
      this.datBai(r.bai);
      daDuyet.push(id);
      this.pt.ghiLog?.(`Người dùng duyệt bài ${id} (${b.tenHienThi}).`);
    }
    this.phieu.delete(maPhieu);
    if (daDuyet.length) { await this.luu(); void this.chay(); }
    return { daDuyet, tuChoi };
  }

  /** "TỰ ĐĂNG NGAY" (thao tác người, sau hộp xác nhận hiện đủ nội dung) = duyệt + đăng luôn. */
  async dangNgay(maPhieu: string, id: string, xacNhan: unknown): Promise<{ ok: boolean; loi?: string }> {
    const p = this.kiemPhieu(maPhieu, xacNhan);
    const b = this.ds.find((x) => x.id === id);
    if (!b) return { ok: false, loi: 'Không còn trong hàng.' };
    if (!p.bam[id] || p.bam[id] !== bamCaBai(b)) return { ok: false, loi: 'Nội dung đã đổi sau khi mở hộp xác nhận — xem lại.' };
    const r = duyetDangNgay(b, this.now());
    if (r.loi.length) return { ok: false, loi: r.loi.join(' ') };
    this.phieu.delete(maPhieu);
    this.datBai(r.bai);
    this.pt.ghiLog?.(`Người dùng bấm "Tự đăng ngay" bài ${id}.`);
    await this.luu();
    void this.chay();
    return { ok: true };
  }

  async thuLai(id: string, nt: NenTang): Promise<{ ok: boolean; loi?: string }> {
    const b = this.ds.find((x) => x.id === id);
    if (!b || b.nenTang[nt].trangThai !== 'loi') return { ok: false, loi: 'Không có lỗi để thử lại.' };
    if (kiemDuocDang(b, nt) !== null) {
      b.nenTang[nt] = chuyen(b.nenTang[nt], 'cho-duyet', this.now());
      await this.luu();
      return { ok: false, loi: 'Nội dung không còn khớp lúc duyệt — bài về "Chờ duyệt", duyệt lại rồi đăng.' };
    }
    b.nenTang[nt] = { ...b.nenTang[nt], soLanThu: 0 };
    delete b.nenTang[nt].thuLaiSau;
    await this.luu();
    void this.chay();
    return { ok: true };
  }

  /**
   * ĐĂNG MỘT nền tảng của một bài. CỔNG: `kiemDuocDang` — chưa duyệt / băm lệch ⇒ NÉM LỖI, không gọi nền tảng.
   * Công khai để test chứng minh: kể cả gọi thẳng từ main cũng không lách được.
   */
  async dangMot(id: string, nt: NenTang): Promise<void> {
    const b = this.ds.find((x) => x.id === id);
    if (!b) throw new Error('Không có bài này.');
    const lyDo = kiemDuocDang(b, nt);
    if (lyDo) throw new Error(`Từ chối đăng: ${lyDo}`);
    const now = this.now();
    const chienLuoc = chonChienLuoc(nt, b.gioDang!, now);
    const tep = await this.pt.tepCua(b.mucId, b.tep);
    if (!tep) {
      b.nenTang[nt] = chuyen(chuyen(b.nenTang[nt], 'dang-dang', now), 'loi', now, { loi: 'Không còn tệp bản xuất trong thư viện.', soLanThu: SO_LAN_THU_TU_DONG });
      await this.luu();
      return;
    }
    b.nenTang[nt] = chuyen(b.nenTang[nt], 'dang-dang', now, { chienLuoc, tienDo: 0 });
    await this.luu();
    let henBao = 0;
    try {
      const kq = await this.pt.dang({
        nt, tep: tep.p, co: tep.co, anhBia: this.pt.anhCua(b.mucId, b.nenTang[nt].noiDung.anhBia), noiDung: b.nenTang[nt].noiDung,
        gioDang: b.gioDang!, chienLuoc, shorts: laShorts(b.rong, b.cao, b.thoiLuong), rong: b.rong, cao: b.cao, thoiLuong: b.thoiLuong,
        baoTienDo: (x) => { const c = this.ds.find((y) => y.id === id); if (!c) return; c.nenTang[nt] = { ...c.nenTang[nt], tienDo: Math.round(x * 100) / 100 }; if (Date.now() - henBao > 800) { henBao = Date.now(); this.pt.baoDoi?.(); } },
      });
      const c = this.ds.find((y) => y.id === id)!;
      c.nenTang[nt] = chuyen(c.nenTang[nt], kq.daLenLich ? 'da-len-lich' : 'da-dang', this.now(), { maTuXa: kq.maTuXa, ...(kq.link ? { link: kq.link } : {}), ...(kq.ghiChu ? { ghiChu: kq.ghiChu } : {}) });
      this.pt.ghiLog?.(`Đăng ${nt} bài ${id}: ${kq.daLenLich ? 'đã lên lịch trên nền tảng' : 'đã đăng'} ${kq.link ?? ''}`);
    } catch (e) {
      const c = this.ds.find((y) => y.id === id)!;
      const tam = e instanceof LoiNenTang && e.tamThoi;
      const soLan = c.nenTang[nt].soLanThu + 1;
      c.nenTang[nt] = chuyen(c.nenTang[nt], 'loi', this.now(), {
        loi: (e as Error).message.slice(0, 400),
        soLanThu: tam ? soLan : SO_LAN_THU_TU_DONG,
        ...(tam ? { thuLaiSau: this.now() + thoiGianLui(soLan, e instanceof LoiNenTang ? e.thuLaiSauMs : 0) } : {}),
      });
      this.pt.ghiLog?.(`Lỗi đăng ${nt} bài ${id}: ${(e as Error).message.slice(0, 200)}`);
    }
    await this.luu();
  }

  /** Một lượt hẹn giờ: đánh dấu bài đã-lên-lịch tới giờ là đã đăng; đăng các nền tảng đến lượt — TUẦN TỰ. */
  chay(): Promise<void> {
    // Lưới an toàn: một lượt treo quá 30 phút (mạng treo…) không được khoá hẹn giờ mãi mãi.
    if (this.dangChay && this.now() - this.dangChayTu < 30 * PHUT_MS) return this.dangChay;
    if (this.dangChay) this.pt.ghiLog?.('Lượt hẹn giờ trước treo quá 30 phút — mở lượt mới.');
    const so = ++this.soLuot;
    this.dangChayTu = this.now();
    const luot = (async () => {
      await Promise.resolve();
      try {
        let doi = false;
        for (const b of this.ds) for (const nt of NEN_TANG) {
          const p = b.nenTang[nt];
          if (p.trangThai === 'da-len-lich' && b.gioDang !== null && this.now() >= b.gioDang + 60_000) { b.nenTang[nt] = chuyen(p, 'da-dang', this.now()); doi = true; }
        }
        if (doi) await this.luu();
        for (;;) {
          const now = this.now();
          const viec = this.ds.flatMap((b) => NEN_TANG.filter((nt) => denLuot(b, nt, now)).map((nt) => ({ id: b.id, nt })))[0];
          if (!viec) break;
          try { await this.dangMot(viec.id, viec.nt); } catch (e) { this.pt.ghiLog?.(`Lượt hẹn giờ dừng ở ${viec.nt} bài ${viec.id}: ${(e as Error).message.slice(0, 300)}`); break; }
        }
      } finally { if (this.soLuot === so) this.dangChay = null; }
    })();
    this.dangChay = luot;
    return luot;
  }

  /** Còn việc nào chờ máy đăng (để tiến trình nền launchd biết có cần chạy). */
  conViecMay(): boolean { return this.ds.some((b) => NEN_TANG.some((nt) => b.nenTang[nt].bat && !daDay(b.nenTang[nt]) && b.nenTang[nt].duyet)); }
}
