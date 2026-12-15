/**
 * Đọc kho tài nguyên CT Studio (CHỈ ĐỌC — app không bao giờ ghi vào thư mục kho). BA gốc, cùng đường dẫn tương đối:
 *
 *   1. kho NGOÀI  — `~/Documents/ct-studio-kho` (đổi bằng `CTLT_KHO`, để thử trỏ sang thư mục rỗng);
 *   2. bản TẢI VỀ — `<userData>/kho-tai/` (mục không đóng gói có `taiVe`, tải khi người dùng/AI cần);
 *   3. kho LÕI    — `Resources/kho-loi/` trong bản đóng gói (extraResources), bản dev: `~/Documents/ct-studio-kho/_loi`
 *                   (đổi bằng `CTLT_KHO_LOI`). Không mạng, không kho ngoài vẫn dùng được.
 *
 * Gộp theo id (shared/khoLoi.ts › gopHaiKho): trùng id ⇒ kho ngoài nếu tệp có thật. Một đường dẫn tương đối được tra
 * theo thứ tự ngoài → tải về → lõi, nên dự án lưu đường dẫn kho chạy với bất kỳ gốc nào đang có tệp.
 *
 * Đọc lười + bộ đệm theo mtime/cỡ của các kho.json. JSON hỏng (đang ghi dở) ⇒ trả lời nhắn, giữ bản đọc được gần nhất.
 */
import { app, session } from 'electron';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { laDuongKho, laUrlTaiVe, locMucKho, locNguonKho, type MucKho, type NguonKho, type TrangThaiKho } from '../shared/kho';
import { gopHaiKho, gopNguon, type GocKho } from '../shared/khoLoi';

/** Thư mục kho ngoài: `CTLT_KHO` (để thử) hoặc `~/Documents/ct-studio-kho`. */
export function thuMucKho(): string {
  return process.env.CTLT_KHO || path.join(os.homedir(), 'Documents', 'ct-studio-kho');
}

/** Thư mục kho lõi: `CTLT_KHO_LOI` › `Resources/kho-loi` (bản đóng gói) › `_loi` của kho thật (bản dev). */
export function thuMucKhoLoi(): string | null {
  const ung = [
    process.env.CTLT_KHO_LOI,
    process.resourcesPath ? path.join(process.resourcesPath, 'kho-loi') : null,
    app.isPackaged ? null : path.join(os.homedir(), 'Documents', 'ct-studio-kho', '_loi'),
  ];
  for (const d of ung) if (d && fs.existsSync(path.join(d, 'kho.json'))) return d;
  return null;
}

/** Bản tải về của mục không đóng gói (trong dữ liệu app — kho thật vẫn chỉ đọc). */
export const thuMucKhoTai = (): string => path.join(app.getPath('userData'), 'kho-tai');

const cacGoc = (): Array<[GocKho, string]> => {
  const loi = thuMucKhoLoi();
  return [['ngoai', thuMucKho()], ['tai', thuMucKhoTai()], ...(loi ? [['loi', loi] as [GocKho, string]] : [])];
};

/** Đường dẫn tuyệt đối an toàn của `rel` trong `goc` (chặn `..`, đường tuyệt đối, symlink trỏ ra ngoài). */
async function trongGoc(goc: string, rel: string): Promise<string | null> {
  const g = path.resolve(goc);
  const p = path.resolve(g, rel);
  if (!p.startsWith(g + path.sep)) return null;
  try {
    const that = await fsp.realpath(p);
    const gocThat = await fsp.realpath(g);
    if (!that.startsWith(gocThat + path.sep)) return null;
    return (await fsp.stat(that)).isFile() ? that : null;
  } catch { return null; }
}

/** Đường dẫn tuyệt đối của một tệp kho (tra ngoài → tải về → lõi); null nếu tên không hợp lệ / ra ngoài kho / không có. */
export async function tepTrongKho(rel: unknown): Promise<string | null> {
  if (!laDuongKho(rel)) return null;
  for (const [, goc] of cacGoc()) {
    const p = await trongGoc(goc, rel);
    if (p) return p;
  }
  return null;
}

type BanDoc = { khoa: string; muc: MucKho[]; nguon: Record<string, NguonKho>; laKhoLoi: boolean };
const dem = new Map<string, BanDoc>();

/** Đọc một kho.json. `null` = không có; `{loi}` = có mà chưa đọc được (giữ bản cũ nếu có). */
async function docMotKho(thuMuc: string): Promise<BanDoc | { loi: string; cu: BanDoc | null } | null> {
  const tep = path.join(thuMuc, 'kho.json');
  let st;
  try { st = await fsp.stat(tep); } catch { return null; }
  const khoa = `${tep}:${st.mtimeMs}:${st.size}`;
  const cu = dem.get(thuMuc) ?? null;
  if (cu?.khoa === khoa) return cu;
  try {
    const raw = JSON.parse(await fsp.readFile(tep, 'utf8'));
    // `laKhoLoi: true` = cờ CẤP TỆP của _loi/kho.json (bộ lõi do dong_goi_loi.py dựng), không phải của từng mục.
    const ban = { khoa, muc: locMucKho(raw), nguon: locNguonKho(raw), laKhoLoi: (raw as Record<string, unknown>)?.laKhoLoi === true };
    dem.set(thuMuc, ban);
    return ban;
  } catch {
    return { loi: 'Kho đang được cập nhật (kho.json chưa đọc được) — thử lại sau ít phút.', cu };
  }
}

const laBan = (x: unknown): x is BanDoc => !!x && typeof x === 'object' && 'khoa' in x;

export async function docKho(): Promise<TrangThaiKho> {
  const thuMuc = thuMucKho();
  const thuMucLoi = thuMucKhoLoi();
  const [ngoai, loi] = await Promise.all([docMotKho(thuMuc), thuMucLoi ? docMotKho(thuMucLoi) : Promise.resolve(null)]);
  const bNgoai = laBan(ngoai) ? ngoai : ngoai?.cu ?? null;
  const bLoi = laBan(loi) ? loi : loi?.cu ?? null;
  const loiNhan = (ngoai && !laBan(ngoai) ? ngoai.loi : null) ?? (loi && !laBan(loi) ? `Kho lõi trong app hỏng: ${loi.loi}` : null);
  if (!bNgoai && !bLoi) return { coKho: false, thuMuc, loi: loiNhan, muc: [], thuMucLoi, soMucLoi: 0 };
  const goc: Record<GocKho, string | null> = { ngoai: bNgoai ? thuMuc : null, tai: thuMucKhoTai(), loi: thuMucLoi };
  const coTep = (g: GocKho, m: MucKho): boolean => {
    const d = goc[g];
    if (!d || !m.duongDan) return false;
    // Đồng bộ + nhẹ: một stat mỗi mục (≈2000 mục < 50 ms), chỉ chạy khi một kho.json đổi (bộ đệm ở dưới).
    try { return fs.statSync(path.join(d, m.duongDan)).isFile(); } catch { return false; }
  };
  const khoaGop = `${bNgoai?.khoa ?? '-'}|${bLoi?.khoa ?? '-'}|${demTai}`;
  if (demGop?.khoa !== khoaGop) demGop = { khoa: khoaGop, muc: gopHaiKho(bLoi?.muc ?? [], bNgoai?.muc ?? [], coTep) };
  return {
    coKho: true, thuMuc, loi: loiNhan, muc: demGop.muc,
    nguon: gopNguon(bLoi?.nguon ?? {}, bNgoai?.nguon ?? {}),
    thuMucLoi, soMucLoi: bLoi?.muc.length ?? 0, laKhoLoi: bLoi?.laKhoLoi === true,
  };
}
let demGop: { khoa: string; muc: MucKho[] } | null = null;
/** Đổi mỗi lần tải xong một tệp ⇒ lần đọc sau gộp lại (cờ coTep/goc của mục vừa tải). */
let demTai = 0;

/** Văn bản GIAY-PHEP.md (kho lõi trước — đó là thứ được phát hành kèm app — rồi kho ngoài). */
export async function docGiayPhepKho(): Promise<string | null> {
  for (const d of [thuMucKhoLoi(), thuMucKho()]) {
    if (!d) continue;
    try { return (await fsp.readFile(path.join(d, 'GIAY-PHEP.md'), 'utf8')).slice(0, 400_000); } catch { /* thử gốc sau */ }
  }
  return null;
}

const dangTai = new Map<string, Promise<{ ok: boolean; loi?: string }>>();
const TRAN_TAI = 300 * 1024 * 1024;

/**
 * Tải tệp của một mục kho không đóng gói về `<userData>/kho-tai/<duongDan>`. Chỉ URL `taiVe` của CHÍNH kho.json
 * (https + máy chủ trong danh sách trắng) — renderer chỉ đưa id. Ghi `.part` rồi đổi tên; trần 300 MB.
 */
let _phienTai: Electron.Session | null = null;
/** Phiên mạng riêng cho việc tải mục kho: chỉ cho https tới máy trong danh sách trắng (`laUrlTaiVe`). */
function phienTai(): Electron.Session {
  if (_phienTai) return _phienTai;
  const p = session.fromPartition('ctlt-tai-kho');
  p.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !laUrlTaiVe(d.url) }));
  return (_phienTai = p);
}

export async function taiMucKho(id: unknown): Promise<{ ok: boolean; loi?: string; daCo?: boolean }> {
  if (typeof id !== 'string' || !id || id.length > 300) return { ok: false, loi: 'Mã mục không hợp lệ.' };
  const kho = await docKho();
  const m = kho.muc.find((x) => x.id === id);
  if (!m) return { ok: false, loi: 'Không có mục này trong kho.' };
  if (m.coTep !== false) return { ok: true, daCo: true };
  if (!m.duongDan || !laUrlTaiVe(m.taiVe)) return { ok: false, loi: 'Mục này chỉ có trong kho trên máy dựng kho, không có đường tải miễn phí.' };
  const rel = m.duongDan;
  const url = m.taiVe;
  const cu = dangTai.get(id);
  if (cu) return cu;
  const viec = (async () => {
    const goc = path.resolve(thuMucKhoTai());
    const dich = path.resolve(goc, rel);
    if (!dich.startsWith(goc + path.sep)) return { ok: false, loi: 'Đường dẫn kho không hợp lệ.' };
    const tam = `${dich}.part`;
    try {
      await fsp.mkdir(path.dirname(dich), { recursive: true });
      // Mạng Chromium (theo proxy hệ thống) — fetch của Node trong main Electron 33 báo "fetch failed". PHẢI là phiên RIÊNG:
      // phiên mặc định có onBeforeRequest chặn mọi http(s) của renderer (khoaPhien) ⇒ net.fetch bị ERR_BLOCKED_BY_CLIENT.
      // Mọi bước (kể cả chuyển hướng) đi qua bộ lọc của phiên ⇒ ra ngoài danh sách trắng là bị huỷ ngay tại mạng
      // (Response.url của net.fetch có thể rỗng nên không kiểm sau được).
      const r = await phienTai().fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(180_000), headers: { 'User-Agent': 'CT-Studio-app' } })
        .catch((e: Error) => { throw /BLOCKED_BY_CLIENT/.test(e.message) ? new Error('Nguồn chuyển hướng ra ngoài danh sách cho phép.') : e; });
      if (!r.ok || !r.body) return { ok: false, loi: `Máy chủ nguồn trả ${r.status}.` };
      const dai = Number(r.headers.get('content-length') ?? 0);
      if (dai > TRAN_TAI) return { ok: false, loi: 'Tệp quá lớn.' };
      const f = await fsp.open(tam, 'w');
      let n = 0;
      try {
        const doc = r.body.getReader();
        for (;;) {
          const { done, value } = await doc.read();
          if (done) break;
          n += value.byteLength;
          if (n > TRAN_TAI) { await doc.cancel(); throw new Error('Tệp quá lớn.'); }
          await f.write(value);
        }
      } finally { await f.close(); }
      if (n === 0) throw new Error('Tệp rỗng.');
      await fsp.rename(tam, dich);
      demTai += 1;
      return { ok: true };
    } catch (e) {
      await fsp.rm(tam, { force: true }).catch(() => undefined);
      return { ok: false, loi: `Không tải được (${(e as Error).message}). Kiểm tra mạng rồi thử lại.` };
    } finally { dangTai.delete(id); }
  })();
  dangTai.set(id, viec);
  return viec;
}
