/**
 * PBTAY (16/12/2026) — PHIÊN BẢN CHO SỬA TAY, không làm rác danh sách. Logic thuần (không React) ⇒ test bằng vitest với
 * đồng hồ giả. Một `TheoDoiSuaTay` cho mỗi lần mở trình dựng (TrinhDung tạo qua `useSuaTayPhienBan`):
 *  - ĐẾM lệnh sửa tay: lệnh thành công có khoá KHÔNG phải lượt AI (`luot:` / `ai-`) và không phải Quay về (`phien-ban:`);
 *    kéo liên tục cùng khoá trong 800 ms = MỘT lệnh (đúng như một bước ⌘Z của `ghiLichSu`).
 *  - TỰ LƯU điểm mốc ("Sửa tay (tự lưu)", nguồn `tu-luu`): ≥ 5 lệnh tay kể từ phiên bản gần nhất VÀ ngừng sửa 60 s; hoặc
 *    khi đóng / chuyển dự án / Quay về mà còn sửa tay chưa lưu (bất kể số lệnh).
 *  - KHÔNG PHÌNH: bản tự lưu kế tiếp THAY bản tự lưu trước (truyền `thay`; máy chỉ gỡ khi bản đó vẫn mới nhất) nếu chưa
 *    có lượt AI / công thức / lưu tay nào xen vào. Bản thay giữ `truoc` của bản đầu chuỗi và cộng dồn số lệnh ⇒ So sánh
 *    cho thấy trọn chuỗi sửa tay.
 *  - LƯU TAY ("Sửa tay", nguồn `sua-tay`): nút "Lưu phiên bản" trong danh sách / ⌥⌘S, nhãn tuỳ chọn; có nhãn thì lưu cả khi
 *    không đổi (dấu trang).
 *  - Lượt AI lưu bản của nó ⇒ `daCoPhienBan(sau)` (gọi từ `luuPhienBanLuot`): mốc mới, đếm lại từ 0.
 * Mọi lần lưu chụp dự án NGAY lúc gọi (đồng bộ) rồi xếp hàng tuần tự ⇒ Quay về / đóng dự án ngay sau đó vẫn lưu đúng bản.
 */
import { TIEN_TO_LUOT } from '../../shared/lenh';
import type { DuAn } from '../../shared/duAn';
import type { MetaPhienBan, NguonPhienBan } from '../../shared/phienBan';

export const NGUONG_SUA_TAY = 5;
export const NGHI_TU_LUU_MS = 60_000;
/** Cửa sổ gộp của lịch sử (`ghiLichSu` mặc định 800 ms) — kéo thanh trượt liên tục = một lệnh. */
export const CUA_SO_GOP_MS = 800;

export type LoaiKhoa = 'tay' | 'ai' | 'quay-ve';

/** Phân loại một lệnh theo khoá gộp truyền vào `thucHien`. */
export function loaiKhoa(khoa: string | null | undefined): LoaiKhoa {
  if (!khoa) return 'tay';
  if (khoa.startsWith('phien-ban:')) return 'quay-ve';
  // Cắt multicam trực tiếp lúc phát (Multicam.tsx) mượn khoá lượt để gộp ⌘Z nhưng là thao tác TAY.
  if (khoa.startsWith(`${TIEN_TO_LUOT}mc-phat-`)) return 'tay';
  if (khoa.startsWith(TIEN_TO_LUOT) || khoa.startsWith('ai-')) return 'ai';
  return 'tay';
}

/** Lệnh tay này có mở một bước mới không (khoá gộp giống lệnh trước + trong cửa sổ gộp ⇒ cùng một bước). */
export function laBuocMoi(truoc: { khoa: string | null; luc: number } | null, khoa: string | null, luc: number, cuaSo = CUA_SO_GOP_MS): boolean {
  if (!truoc || !khoa || truoc.khoa !== khoa) return true;
  if (khoa.startsWith(TIEN_TO_LUOT)) return false; // khoá lượt gộp không giới hạn thời gian
  return luc - truoc.luc > cuaSo;
}

export interface VaoLuuTay {
  nguon: Extract<NguonPhienBan, 'sua-tay' | 'tu-luu'>;
  cau: string; truoc: DuAn; sau: DuAn; soLenh: number; soBuoc: number; luc: number;
  thay?: string; choPhepGiong?: boolean;
}
export interface KqLuuTay { ok: boolean; loi?: string; meta?: MetaPhienBan; boQua?: string; daThay?: string }
export type HamLuuTay = (v: VaoLuuTay) => Promise<KqLuuTay>;

export type LyDoTuLuu = 'nghi' | 'dong' | 'quay-ve';
const CAU_TU_LUU: Record<LyDoTuLuu, string> = { nghi: '', dong: 'Khi đóng dự án', 'quay-ve': 'Trước khi quay về phiên bản' };

export interface TrangThaiSuaTay { chuaLuu: number; dangLuu: boolean }

export class TheoDoiSuaTay {
  private goc: DuAn | null = null;
  /**
   * Đếm TĂNG DẦN mọi lệnh tay từ lúc mở + mốc đếm của phiên bản gần nhất ⇒ số chưa lưu = tong − moc. Mốc chỉ dời tới
   * con số CHỤP lúc gọi lưu, nên lệnh tay đến trong lúc đang lưu / ngay sau một lượt AI không bao giờ bị xoá nhầm.
   */
  private tong = 0;
  private moc = 0;
  private get dem(): number { return Math.max(0, this.tong - this.moc); }
  private buocCuoi: { khoa: string | null; luc: number } | null = null;
  /** Có lệnh AI áp kể từ bản tự lưu gần nhất ⇒ bản tự lưu kế tiếp KHÔNG thay bản cũ. */
  private aiXen = false;
  /** Bản tự lưu gần nhất (để thay thế) + `truoc` đầu chuỗi + số lệnh cộng dồn. */
  private tuLuuCuoi: { id: string; truoc: DuAn; soLenh: number } | null = null;
  private hen: ReturnType<typeof setTimeout> | null = null;
  private chuoi: Promise<unknown> = Promise.resolve();
  private dangCho = 0;
  private dong_ = false;
  private nghe_ = new Set<() => void>();
  readonly nguong: number;
  readonly nghiMs: number;

  constructor(private o: { luu: HamLuuTay; duAn: () => DuAn | null | undefined; nguong?: number; nghiMs?: number; bayGio?: () => number }) {
    this.nguong = o.nguong ?? NGUONG_SUA_TAY;
    this.nghiMs = o.nghiMs ?? NGHI_TU_LUU_MS;
  }

  private bayGio(): number { return (this.o.bayGio ?? Date.now)(); }
  private bao(): void { for (const f of this.nghe_) { try { f(); } catch { /* người nghe hỏng không chặn */ } } }
  /** Nghe thay đổi trạng thái (số sửa tay chưa lưu, đang lưu, bản mới). Trả hàm huỷ. */
  nghe(f: () => void): () => void { this.nghe_.add(f); return () => { this.nghe_.delete(f); }; }
  trangThai(): TrangThaiSuaTay { return { chuaLuu: this.dem, dangLuu: this.dangCho > 0 }; }

  /** Mốc đầu: dự án lúc mở (chỉ đặt một lần). */
  datGoc(d: DuAn): void { if (!this.goc) this.goc = d; }

  private huyHen(): void { if (this.hen !== null) { clearTimeout(this.hen); this.hen = null; } }

  /** TrinhDung gọi sau MỖI lệnh áp thành công. */
  ghiLenh(khoa: string | null | undefined, luc: number): void {
    if (this.dong_) return;
    const loai = loaiKhoa(khoa);
    if (loai === 'ai') { this.aiXen = true; return; }
    if (loai === 'quay-ve') return; // Quay về đi qua `quayVe` (tự lưu phần sửa tay trước đó, rồi đặt mốc mới)
    const k = khoa ?? null;
    if (laBuocMoi(this.buocCuoi, k, luc)) { this.tong++; this.bao(); }
    this.buocCuoi = { khoa: k, luc };
    this.huyHen();
    this.hen = setTimeout(() => { this.hen = null; if (this.dem >= this.nguong) void this.tuLuu('nghi'); }, this.nghiMs);
  }

  /** Xếp hàng một lần lưu: chụp dự án + số lệnh NGAY, quyết định thay thế / `truoc` lúc tới lượt (sau lần lưu trước). */
  private xepLuu(nguon: VaoLuuTay['nguon'], cau: string, choPhepGiong: boolean): Promise<KqLuuTay> {
    const sau = this.o.duAn();
    if (!sau) return Promise.resolve({ ok: false, loi: 'Dự án chưa nạp xong.' });
    const tongChup = this.tong;
    const luc = this.bayGio();
    this.dangCho++;
    this.bao();
    const p = this.chuoi.catch(() => undefined).then(async (): Promise<KqLuuTay> => {
      const thay = nguon === 'tu-luu' && !this.aiXen && this.tuLuuCuoi ? this.tuLuuCuoi : null;
      const truoc = thay ? thay.truoc : this.goc ?? sau;
      const soLenh = (thay ? thay.soLenh : 0) + Math.max(0, tongChup - this.moc);
      const r = await this.o.luu({
        nguon, cau, truoc, sau, soLenh, soBuoc: 0, luc,
        ...(thay ? { thay: thay.id } : {}), ...(choPhepGiong ? { choPhepGiong: true } : {}),
      }).catch((e: unknown): KqLuuTay => ({ ok: false, loi: (e as Error).message }));
      if (r.ok && (r.meta || r.boQua)) {
        // Lưu xong (hoặc không có gì khác để lưu) ⇒ mốc mới = bản vừa chụp; lệnh tay đến SAU lúc chụp vẫn được đếm.
        this.goc = sau;
        this.moc = Math.max(this.moc, tongChup);
        if (r.meta) {
          this.tuLuuCuoi = nguon === 'tu-luu' ? { id: r.meta.id, truoc, soLenh } : null;
          this.aiXen = false;
        }
      }
      return r;
    });
    this.chuoi = p;
    void p.finally(() => { this.dangCho--; this.bao(); });
    return p;
  }

  /** Điểm mốc tự lưu (chỉ khi còn sửa tay chưa lưu). */
  tuLuu(lyDo: LyDoTuLuu): Promise<KqLuuTay | null> {
    if (lyDo !== 'nghi') this.huyHen();
    if (this.dem <= 0) return Promise.resolve(null);
    return this.xepLuu('tu-luu', CAU_TU_LUU[lyDo], false);
  }

  /** Người dùng bấm "Lưu phiên bản" / ⌥⌘S. Nhãn rỗng + không đổi ⇒ máy bỏ qua (không thêm bản trùng). */
  luuTay(nhan = ''): Promise<KqLuuTay> {
    this.huyHen();
    const cau = nhan.replace(/\s+/g, ' ').trim().slice(0, 120);
    return this.xepLuu('sua-tay', cau, !!cau);
  }

  /** Một lượt AI / công thức vừa lưu bản của nó (`sau` = dự án sau lượt) ⇒ mốc mới, chuỗi tự lưu đứt. */
  daCoPhienBan(sau: DuAn): void {
    const tongChup = this.tong;
    this.huyHen();
    void this.chuoi.catch(() => undefined).then(() => {
      this.goc = sau;
      this.moc = Math.max(this.moc, tongChup);
      this.tuLuuCuoi = null;
      this.aiXen = false;
      this.bao();
    });
  }

  /**
   * Quay về một phiên bản: còn sửa tay chưa lưu ⇒ tự lưu chúng TRƯỚC (không mất bản đang dựng), chạy `lam` (lệnh
   * quayVePhienBan, ⌘Z được), rồi đặt mốc = dự án sau khi quay về.
   */
  quayVe(lam: () => string | null, cauTruoc?: string): string | null {
    // 21/12 (PBTRUOC): có nhãn ⇒ LUÔN lưu trạng thái hiện tại thành một phiên bản trước khi quay về (cho phép trùng nội
    // dung) — quay nhầm bên vẫn còn đường về. Không nhãn (lời gọi cũ) ⇒ như trước: chỉ khi còn sửa tay chưa lưu.
    if (cauTruoc) { this.huyHen(); void this.xepLuu('sua-tay', cauTruoc.slice(0, 120), true); }
    else if (this.dem > 0) void this.tuLuu('quay-ve');
    const loi = lam();
    if (loi) return loi;
    const d = this.o.duAn();
    const tongChup = this.tong;
    this.buocCuoi = null;
    this.huyHen();
    void this.chuoi.catch(() => undefined).then(() => {
      if (d) this.goc = d;
      this.moc = Math.max(this.moc, tongChup);
      this.tuLuuCuoi = null;
      this.bao();
    });
    return null;
  }

  /** Đóng / chuyển dự án / tải lại: còn sửa tay chưa lưu ⇒ một bản tự lưu. Sau đó bỏ qua mọi lệnh. */
  dong(): Promise<KqLuuTay | null> {
    if (this.dong_) return Promise.resolve(null);
    const p = this.tuLuu('dong');
    this.dong_ = true;
    this.huyHen();
    return p;
  }
}

// ── Sổ đăng ký theo mục: TroLyAi (danh sách phiên bản, lượt AI) tìm bộ theo dõi của trình dựng đang mở ──
const SO = new Map<string, TheoDoiSuaTay>();
export function dangKyTheoDoi(mucId: string, t: TheoDoiSuaTay): () => void {
  SO.set(mucId, t);
  return () => { if (SO.get(mucId) === t) SO.delete(mucId); };
}
export const theoDoiCua = (mucId: string): TheoDoiSuaTay | undefined => SO.get(mucId);

/** Câu báo sau khi lưu tay (toast / dòng trạng thái). */
export function cauKetQuaLuuTay(r: KqLuuTay, gio: (luc: number) => string): string {
  if (!r.ok) return r.loi ?? 'Không lưu được phiên bản.';
  if (r.meta) return `Đã lưu phiên bản ${gio(r.meta.luc)}${r.meta.cau ? ` “${r.meta.cau}”` : ''}.`;
  return r.boQua ?? 'Không có thay đổi để lưu.';
}
