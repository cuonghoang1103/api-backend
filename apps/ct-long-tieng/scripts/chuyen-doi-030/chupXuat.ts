/**
 * Chụp đối số ffmpeg mà `xuatMo` + `xuatChay` (main/trinhDung.ts) dựng cho một dự án — dùng cho CẢ bản 0.3.0 (lúc sinh
 * fixture) lẫn HEAD (test chuyển đổi). Không phụ thuộc phiên bản: nhận module trình dựng + bộ ghi `spawn` qua tham số.
 * Tệp test gọi phải mock `node:child_process` (spawn ghi đối số vào `daChup`), `electron`, `./doVideo`, `./khoStudio`,
 * `./congCuAi`, `./tachNguoi` (xem sinh.test.ts / chuyenDoi030.test.ts).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export interface ModTrinhDung {
  xuatMo: (goc: string, mucId: string, c: unknown) => Promise<{ ok: boolean; loi?: string; phien?: string }>;
  xuatChay: (goc: string, id: unknown, doan: unknown, bao: (t: { giai: string; loi?: string }) => void, ...con: unknown[]) => Promise<{ ok: boolean; loi?: string }>;
}

/** Nguồn giả: mã mục ⇒ đặc tính (doTep mock đọc bảng này theo tên tệp). */
export const NGUON_GIA: Record<string, { thoiLuong: number; rong: number; cao: number; coAm: boolean }> = {
  'muc-chinh': { thoiLuong: 60, rong: 1920, cao: 1080, coAm: true },
  'muc-khac': { thoiLuong: 30, rong: 1280, cao: 720, coAm: true },
  'mic-roi': { thoiLuong: 62, rong: 0, cao: 0, coAm: true },
  'goc-2': { thoiLuong: 58, rong: 1920, cao: 1080, coAm: true },
  'muc-doc': { thoiLuong: 40, rong: 1080, cao: 1920, coAm: true },
};

export function dacTinhGia(tep: string): { thoiLuong: number | null; rong: number | null; cao: number | null; coAm: boolean; codec: string; hdr: null } {
  const muc = path.basename(path.dirname(tep));
  const n = NGUON_GIA[muc] ?? { thoiLuong: 20, rong: 1920, cao: 1080, coAm: true };
  return { thoiLuong: n.thoiLuong, rong: n.rong || null, cao: n.cao || null, coAm: n.coAm, codec: 'h264', hdr: null };
}

/** Thư viện giả: mỗi mục một tệp video rỗng `<mục> [VI].mp4` (doTep đã mock nên không cần nội dung). */
export function taoThuVienGia(): string {
  const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-chuyen-tv-'));
  for (const muc of Object.keys(NGUON_GIA)) {
    fs.mkdirSync(path.join(goc, muc));
    fs.writeFileSync(path.join(goc, muc, `${muc} [VI].mp4`), '');
  }
  return goc;
}

/** Thay mọi đường dẫn tạm (thư viện, thư mục phiên xuất, userData) bằng nhãn cố định để so được giữa hai lần chạy. */
export function chuanDuongDan(args: string[], goc: string, them: string[] = []): string[] {
  const tmp = os.tmpdir().replace(/\/$/, '');
  const thay: Array<[string, string]> = [[fs.realpathSync(goc), '<TV>'], [goc, '<TV>'], ...them.map((x, i) => [x, `<UD${i}>`] as [string, string]), [fs.realpathSync(tmp), '<TMP>'], [tmp, '<TMP>']];
  return args.map((a) => {
    let s = a;
    for (const [tu, den] of thay) s = s.split(tu).join(den);
    return s.replace(/[^\s'"=:,;]*ctlt-xuat-[A-Za-z0-9]+/g, '<PHIEN>').replace(/[0-9a-f]{40,64}\.cube/g, '<CUBE>.cube');
  });
}

/**
 * Chạy xuatMo + xuatChay, chờ tới khi mọi lượt ffmpeg đã spawn (giả) và việc nền báo xong/lỗi; trả từng lượt đối số.
 * `daChup` là mảng spawn mock đẩy đối số vào (được làm rỗng trước khi chạy).
 */
export async function chupLenhXuat(td: ModTrinhDung, goc: string, mucId: string, duAn: unknown, daChup: string[][]): Promise<{ luot: string[][]; ketThuc: string; loi?: string }> {
  daChup.length = 0;
  const mo = await td.xuatMo(goc, mucId, { duAn, soKhung: 0 });
  if (!mo.ok) return { luot: [], ketThuc: 'loi-mo', loi: mo.loi };
  let ketThuc = '';
  let loi: string | undefined;
  const r = await td.xuatChay(goc, mo.phien, [], (t) => { if (t.giai === 'xong' || t.giai === 'loi' || t.giai === 'huy') { ketThuc = t.giai; loi = t.loi; } }, [], [], 'phan-mem');
  if (!r.ok) return { luot: [], ketThuc: 'loi-chay', loi: r.loi };
  for (let i = 0; i < 400 && !ketThuc; i += 1) await new Promise((res) => setTimeout(res, 10));
  return { luot: daChup.map((a) => [...a]), ketThuc, ...(loi ? { loi } : {}) };
}
