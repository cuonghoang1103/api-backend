/**
 * Kho BÍ MẬT của lịch đăng bài — mỗi nhóm nền tảng MỘT tệp mã hoá riêng (`dang-bai/bi-mat-<nhóm>.bin`, quyền 600) qua
 * `safeStorage` (Keychain macOS). Chứa: Client ID / secret của app developer (người dùng tự dán), access / refresh
 * token, page token. KHÔNG BAO GIỜ: ghi dạng thô ra tệp, log, hay gửi sang renderer — renderer chỉ nhận `tomTat()`
 * (đã kết nối chưa, tên kênh/trang, có app developer chưa). Không mã hoá được (Linux thiếu kho khoá) ⇒ chỉ giữ trong RAM.
 *
 * Không nhập electron ở đây (để test được): `MaHoa` do index.ts cắm `safeStorage` vào.
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';

export type NhomBiMat = 'google' | 'meta' | 'tiktok';
export const NHOM_BI_MAT: NhomBiMat[] = ['google', 'meta', 'tiktok'];

export interface BiMatNhom {
  clientId?: string;
  clientSecret?: string;
  /** Cổng loopback cố định (Meta / TikTok bắt đăng ký redirect URI chính xác). Không phải bí mật nhưng đi cùng app developer. */
  cong?: number;
  accessToken?: string;
  refreshToken?: string;
  hetHan?: number;
  /** Tên hiển thị của tài khoản / kênh đã kết nối. */
  ten?: string;
  pageId?: string;
  pageTen?: string;
  pageToken?: string;
  igId?: string;
  igTen?: string;
}

export interface TomTatKetNoi { coUngDung: boolean; ketNoi: boolean; ten: string | null; phu: string | null; cong: number | null; luuDuoc: boolean }

export interface MaHoa { coDuoc(): boolean; ma(s: string): Buffer; giai(b: Buffer): string }

export class KhoBiMat {
  private ram = new Map<NhomBiMat, BiMatNhom>();
  constructor(private readonly thuMuc: string, private readonly maHoa: MaHoa) {}

  private tep(n: NhomBiMat): string { return path.join(this.thuMuc, `bi-mat-${n}.bin`); }

  doc(n: NhomBiMat): BiMatNhom {
    const r = this.ram.get(n);
    if (r) return { ...r };
    if (!this.maHoa.coDuoc()) return {};
    try {
      const o = JSON.parse(this.maHoa.giai(fs.readFileSync(this.tep(n)))) as BiMatNhom;
      this.ram.set(n, o);
      return { ...o };
    } catch { return {}; }
  }

  async ghi(n: NhomBiMat, vao: Partial<BiMatNhom>): Promise<void> {
    const moi: BiMatNhom = { ...this.doc(n), ...vao };
    for (const k of Object.keys(moi) as Array<keyof BiMatNhom>) if (moi[k] === undefined || moi[k] === '') delete moi[k];
    this.ram.set(n, moi);
    if (!this.maHoa.coDuoc()) return;
    await fsp.mkdir(this.thuMuc, { recursive: true });
    const p = this.tep(n);
    await fsp.writeFile(`${p}.tam`, this.maHoa.ma(JSON.stringify(moi)), { mode: 0o600 });
    await fsp.rename(`${p}.tam`, p);
  }

  /** Ngắt kết nối: xoá token, GIỮ app developer (Client ID/secret) để kết nối lại không phải dán lại. */
  async ngat(n: NhomBiMat): Promise<void> {
    const c = this.doc(n);
    this.ram.delete(n);
    await fsp.rm(this.tep(n), { force: true });
    if (c.clientId) await this.ghi(n, { clientId: c.clientId, clientSecret: c.clientSecret, cong: c.cong });
  }

  /** Thứ DUY NHẤT về kết nối được phép sang renderer. */
  tomTat(n: NhomBiMat): TomTatKetNoi {
    const c = this.doc(n);
    const ketNoi = !!(c.accessToken || c.refreshToken || c.pageToken);
    return {
      coUngDung: !!c.clientId, ketNoi, ten: ketNoi ? c.pageTen ?? c.ten ?? null : null,
      phu: ketNoi && n === 'meta' ? (c.igTen ? `Instagram: ${c.igTen}` : 'Trang chưa nối Instagram Business') : null,
      cong: c.cong ?? null, luuDuoc: this.maHoa.coDuoc(),
    };
  }
}
