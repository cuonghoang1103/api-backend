/**
 * PBMCP (16/12/2026) — PHIÊN BẢN CHO CLAUDE CODE NGOÀI APP. Trợ lý trong app lưu một phiên bản khi lượt kết thúc
 * (`TroLyAi.ketThucLuotNay`); Claude Code chạy ở terminal nối vào MCP của app (cầu HTTP ⇒ `onTroLyGoi`) thì KHÔNG có
 * ranh giới lượt ⇒ trước đây sửa bao nhiêu cũng không có bản nào để So sánh / Quay về.
 *
 * Cách gom: dùng đúng CHUỖI mà `luotNgoai.ts` đã gom cho ⌘Z (lời gọi liền nhau, nghỉ ≤ 90 s ⇒ chung khoá `luot:mcp-…`)
 * ⇒ một chuỗi = MỘT bước ⌘Z = MỘT phiên bản (nguồn `mcp-ngoai`, chip "Claude Code").
 *  - Chỉ lời gọi CÓ GHI (bộ đếm lệnh của khoá tăng trong lúc gọi) mới tính; chuỗi chỉ đọc ⇒ không có bản nào.
 *  - `truoc` = dự án ngay trước lời gọi ghi ĐẦU TIÊN của chuỗi (sửa tay lúc Claude mới đọc không lọt vào "Trước").
 *  - Lưu sớm: hết lời gọi đang chạy + lặng `HOAN_LUU_MS` ⇒ lưu; lời gọi ghi sau đó trong CÙNG chuỗi ⇒ lưu lại và THAY
 *    bản trước (`thay`, máy chỉ gỡ khi bản đó vẫn mới nhất và cùng nguồn) ⇒ danh sách hiện bản gần như ngay, không phình.
 *  - Chuỗi mới bắt đầu / đóng trình dựng ⇒ lưu nốt phần chưa lưu của chuỗi cũ.
 * Lớp `GomPhienBanNgoai` thuần (phụ thuộc truyền vào) ⇒ test bằng vitest với đồng hồ giả; `taoGomPhienBanNgoai` nối vào máy.
 */
import type { DuAn } from '../../shared/duAn';
import type { MetaPhienBan } from '../../shared/phienBan';
import { boDemLuot, soLenhLuot } from './phienBanDung';
import { theoDoiCua } from './phienBanTay';
import { SU_KIEN_PB_MOI } from './useSuaTayPhienBan';

/** Lặng bao lâu sau lời gọi ghi cuối thì lưu (chuỗi vẫn mở; lời gọi ghi sau đó thay bản này). */
export const HOAN_LUU_MS = 3_000;
/** Số tên công cụ tối đa ghi vào tiêu đề bản. */
const TRAN_TEN = 4;

export interface VaoLuuNgoai {
  nguon: 'mcp-ngoai'; cau: string; truoc: DuAn; sau: DuAn; soLenh: number; soBuoc: number; luc: number; thay?: string;
}
export interface KqLuuNgoai { ok: boolean; loi?: string; meta?: MetaPhienBan; boQua?: string }

export interface PhuThuocGom {
  duAn: () => DuAn | null | undefined;
  /** Số lệnh lớp lệnh đã áp với khoá này (`soLenhLuot` của phienBanDung). */
  soLenh: (khoa: string) => number;
  luu: (v: VaoLuuNgoai) => Promise<KqLuuNgoai>;
  /** Lưu xong một bản (đặt mốc sửa tay, báo danh sách đọc lại). */
  daLuu?: (meta: MetaPhienBan, sau: DuAn) => void;
  /** Chuỗi kết thúc ⇒ bỏ bộ đếm lệnh của khoá. */
  boDem?: (khoa: string) => void;
  hoanMs?: number;
  bayGio?: () => number;
}

interface Chuoi {
  khoa: string;
  truoc: DuAn | null;
  congCu: string[];
  soGoiGhi: number;
  dangChay: number;
  /** Có lời gọi ghi chưa lưu. */
  ban: boolean;
  idBan: string | null;
  hen: ReturnType<typeof setTimeout> | null;
}

/** "Claude Code ngoài app: thuc_hien_lenh, them_tu_kho +2". */
export function cauChuoiNgoai(congCu: readonly string[]): string {
  const ten = congCu.slice(0, TRAN_TEN).join(', ');
  const them = congCu.length > TRAN_TEN ? ` +${congCu.length - TRAN_TEN}` : '';
  return ten ? `Claude Code ngoài app: ${ten}${them}` : 'Claude Code ngoài app';
}

export class GomPhienBanNgoai {
  private c: Chuoi | null = null;
  private chuoiLuu: Promise<unknown> = Promise.resolve();
  private dong_ = false;
  constructor(private o: PhuThuocGom) {}

  private bayGio(): number { return (this.o.bayGio ?? Date.now)(); }
  private huyHen(c: Chuoi): void { if (c.hen !== null) { clearTimeout(c.hen); c.hen = null; } }

  /** `luotNgoai.batDauGoi`: một lời gọi ngoài bắt đầu với khoá `khoa`. Trả hàm gọi khi lời gọi xong. */
  batDauGoi(khoa: string, ten: string): () => void {
    if (this.dong_) return () => undefined;
    if (!this.c || this.c.khoa !== khoa) {
      void this.ketThucChuoi();
      this.c = { khoa, truoc: null, congCu: [], soGoiGhi: 0, dangChay: 0, ban: false, idBan: null, hen: null };
    }
    const c = this.c;
    const truoc = this.o.duAn() ?? null;
    const dem = this.o.soLenh(khoa);
    c.dangChay++;
    this.huyHen(c);
    let xong = false;
    return () => {
      if (xong) return;
      xong = true;
      c.dangChay = Math.max(0, c.dangChay - 1);
      if (this.o.soLenh(khoa) > dem) {
        if (!c.truoc && truoc) c.truoc = truoc;
        c.soGoiGhi++;
        c.ban = true;
        if (!c.congCu.includes(ten)) c.congCu.push(ten);
      }
      if (c === this.c && !this.dong_ && c.ban && c.dangChay === 0) {
        this.huyHen(c);
        c.hen = setTimeout(() => { c.hen = null; void this.luu(c); }, this.o.hoanMs ?? HOAN_LUU_MS);
      }
    };
  }

  /** Chụp dự án + số lệnh NGAY (đồng bộ), lưu tuần tự sau lần lưu trước (để biết id bản cần thay). */
  private luu(c: Chuoi): Promise<KqLuuNgoai | null> {
    this.huyHen(c);
    const sau = this.o.duAn();
    if (!c.ban || !c.truoc || !sau) return Promise.resolve(null);
    c.ban = false;
    const v = { cau: cauChuoiNgoai(c.congCu), truoc: c.truoc, sau, soLenh: this.o.soLenh(c.khoa), soBuoc: c.soGoiGhi, luc: this.bayGio() };
    const p = this.chuoiLuu.catch(() => undefined).then(async (): Promise<KqLuuNgoai> => {
      const r = await this.o.luu({ nguon: 'mcp-ngoai', ...v, ...(c.idBan ? { thay: c.idBan } : {}) })
        .catch((e: unknown): KqLuuNgoai => ({ ok: false, loi: (e as Error).message }));
      if (r.ok && r.meta) {
        c.idBan = r.meta.id;
        try { this.o.daLuu?.(r.meta, sau); } catch { /* người nghe hỏng không chặn */ }
      }
      return r;
    });
    this.chuoiLuu = p;
    return p;
  }

  /** Chuỗi hiện hành kết thúc (chuỗi mới / đóng): lưu nốt phần chưa lưu rồi bỏ bộ đếm khoá. */
  private ketThucChuoi(): Promise<KqLuuNgoai | null> {
    const c = this.c;
    if (!c) return Promise.resolve(null);
    this.c = null;
    const p = this.luu(c);
    this.o.boDem?.(c.khoa);
    return p;
  }

  /** Đóng trình dựng / chuyển dự án: lưu nốt, sau đó bỏ qua mọi lời gọi. */
  dong(): Promise<KqLuuNgoai | null> {
    if (this.dong_) return Promise.resolve(null);
    const p = this.ketThucChuoi();
    this.dong_ = true;
    return p;
  }

  /** Cho test: đợi mọi lần lưu đang xếp hàng. */
  doi(): Promise<unknown> { return this.chuoiLuu.catch(() => undefined); }
}

/**
 * Nối bộ gom vào máy cho một lần mở trình dựng: lưu qua `window.ctlt.phienBanLuu`, lưu xong ⇒ mốc mới cho bộ theo dõi
 * sửa tay (PBTAY) + phát `SU_KIEN_PB_MOI` để danh sách phiên bản đọc lại.
 */
export function taoGomPhienBanNgoai(mucId: string, layDuAn: () => DuAn | null | undefined): GomPhienBanNgoai {
  return new GomPhienBanNgoai({
    duAn: layDuAn,
    soLenh: soLenhLuot,
    boDem: boDemLuot,
    luu: (v) => window.ctlt.phienBanLuu(mucId, v),
    daLuu: (_m, sau) => {
      theoDoiCua(mucId)?.daCoPhienBan(sau);
      window.dispatchEvent(new CustomEvent(SU_KIEN_PB_MOI, { detail: { mucId } }));
    },
  });
}
