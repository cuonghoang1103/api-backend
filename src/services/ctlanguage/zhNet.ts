/**
 * CT Language — ✍️ LUYỆN VIẾT CHỮ HÁN TIẾNG TRUNG THEO NÉT (29/11/2026, đủ HSK 1–9 từ 29/12/2026).
 *
 * Dữ liệu nét tĩnh `content/ctlanguage/zh-net/hsk-<cấp>.json` (HSK 3.0 GF0025-2021, 3.000 chữ giản thể), dựng bằng
 * `node scripts/zh-net-tach.mjs` từ `hanzi-writer-data` (Make Me a Hanzi — Arphic Public License, xem NGUON.md).
 * Định dạng mỗi chữ = đúng định dạng của thư viện hanzi-writer: `strokes` (đường bao SVG từng nét, hệ 1024 đơn vị,
 * trục y HƯỚNG LÊN — vẽ cần `scale(1,-1) translate(0,-900)`), `medians` (đường tim từng nét, cùng hệ toạ độ — dùng
 * để chạy hoạt hình và CHẤM nét), `radStrokes` (chỉ số các nét thuộc bộ thủ).
 *
 * Chuẩn gộp chung cấp 7–9 (1.200 chữ) ⇒ mã `7-9-1` … `7-9-4` là bốn PHẦN 300 chữ cho nhẹ, không phải cấp 7, 8, 9.
 *
 * Bộ nhớ: danh sách từng cấp lấy từ `muc-luc.json` (32 KB). Tệp nét 0,6–0,9 MB của một cấp CHỈ mở khi có người viết
 * chữ thuộc cấp đó, và giữ dạng chuỗi JSON từng chữ chứ không giữ cây đối tượng.
 *
 * Pinyin / nghĩa / âm Hán Việt ghép lúc chạy từ Cầu Hán Việt (`content/ctlanguage/han-viet/chu.json`); chữ nhiều âm
 * hoặc gộp nhiều chữ phồn thể (干, 当, 药, 脏…) lấy theo bảng soạn tay `zh-net/am-doc.json`. Nghĩa Việt theo cách dùng
 * tiếng Trung ở `zh-net/nghia.json` (soạn tay) thắng mọi nguồn: nghĩa ở `chu.json` lấy từ khoá tiếng Nhật. Tuyến công
 * khai: `routes/ctlanguage.zhNet.routes.ts`. Hợp đồng iOS: docs/ctl-parity.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { BadRequestError, NotFoundError } from '../../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';
import { napHanViet } from './hanViet.js';
import { laChuHan } from './tuDienChuan.js';

export const THU_MUC_ZH_NET = path.join(process.cwd(), 'content', 'ctlanguage', 'zh-net');
export const CAP_ZH_NET = ['1', '2', '3', '4', '5', '6', '7-9-1', '7-9-2', '7-9-3', '7-9-4'] as const;
export type CapZhNet = (typeof CAP_ZH_NET)[number];

export type NetChu = { strokes: string[]; medians: number[][][]; radStrokes: number[] };
type TepCap = { _banQuyen: string; cap: string; soChu: number; thieu: string[]; chu: Record<string, NetChu> };
type MucLuc = Record<string, { thieu: string[]; chu: [string, number][] }>;
type AmDoc = Record<string, { py: string[]; hv?: string[]; nghia?: string }>;

/** Thông tin hiển thị một chữ trong lưới luyện viết. */
export type MucChuZh = { c: string; soNet: number; py: string[]; hv: string[]; nghia: string | null; en: string | null };

export const GHI_CONG_ZH_NET =
  'Nét chữ: Make Me a Hanzi (hanzi-writer-data) — © Arphic Technology 1999, Arphic Public License.';

/** Nhãn hiện cho người học: `7-9-2` ⇒ "7–9 · phần 2/4". */
export const tenCapZhNet = (cap: CapZhNet): string => (cap.startsWith('7-9-') ? `7–9 · phần ${cap.slice(4)}/4` : cap);

type Kho = {
  thuMuc: string;
  capCua: Map<string, CapZhNet>;
  ds: Map<string, MucChuZh[]>;
  /** Nét từng cấp, nạp khi cần: chữ ⇒ chuỗi JSON của `NetChu`. */
  net: Map<string, Map<string, string>>;
};
let kho: Kho | null = null;

function docTep<T>(thuMuc: string, ten: string, khongCo: T): T {
  try {
    return JSON.parse(fs.readFileSync(path.join(thuMuc, ten), 'utf8')) as T;
  } catch (e) {
    logger.error('[ctl-zh-net] không đọc được tệp', { ten, error: e instanceof Error ? e.message : String(e) });
    return khongCo;
  }
}

/** Nạp MỘT lần phần nhẹ (mục lục + âm đọc). Thiếu tệp ⇒ cấp đó rỗng (tuyến vẫn 200, không làm sập backend). */
export function napZhNet(thuMuc = THU_MUC_ZH_NET): Kho {
  const mucLuc = docTep<MucLuc>(thuMuc, 'muc-luc.json', {});
  const amDoc = docTep<{ chu: AmDoc }>(thuMuc, 'am-doc.json', { chu: {} }).chu;
  const nghiaTrung = docTep<{ chu: Record<string, string> }>(thuMuc, 'nghia.json', { chu: {} }).chu;
  // Ghép pinyin / âm HV / nghĩa từ Cầu Hán Việt. Nhóm có chữ này ở cột `zh` được ưu tiên: 税, 悦, 遥 còn có một nhóm
  // chỉ gồm chữ NHẬT mang cùng khoá, nhóm đó không có pinyin.
  type Am = { py: string[]; hv: string[]; nghia: string | null; en: string | null };
  const hv = new Map<string, Am>();
  const nhom = napHanViet().chu;
  const am = (n: (typeof nhom)[number]): Am => ({ py: n.py ?? [], hv: n.hv ?? [], nghia: n.nghia ?? null, en: n.en ?? null });
  for (const n of nhom) for (const c of n.zh ?? []) if (c && !hv.has(c)) hv.set(c, am(n));
  for (const n of nhom) if (!hv.has(n.k)) hv.set(n.k, am(n));

  const capCua = new Map<string, CapZhNet>();
  const ds = new Map<string, MucChuZh[]>();
  for (const cap of CAP_ZH_NET) {
    const muc = mucLuc[cap];
    if (!muc) continue;
    ds.set(cap, muc.chu.map(([c, soNet]) => {
      if (!capCua.has(c)) capCua.set(c, cap);
      const m = hv.get(c);
      const tay = amDoc[c];
      return {
        c, soNet, py: tay?.py ?? m?.py ?? [], hv: tay?.hv ?? m?.hv ?? [],
        nghia: nghiaTrung[c] ?? tay?.nghia ?? m?.nghia ?? null, en: m?.en ?? null,
      };
    }));
  }
  return { thuMuc, capCua, ds, net: new Map() };
}

const k = (): Kho => (kho ??= napZhNet());
/** Test: nạp lại từ thư mục khác (hoặc null = nạp lại mặc định ở lần gọi sau). */
export function _datKhoZhNet(thuMuc: string | null) { kho = thuMuc ? napZhNet(thuMuc) : null; }
/** Test: những cấp đã mở tệp nét. */
export const _capDaNapNet = (): string[] => [...k().net.keys()];

function netCua(cap: CapZhNet): Map<string, string> {
  const kk = k();
  let m = kk.net.get(cap);
  if (!m) {
    const tep = docTep<TepCap | null>(kk.thuMuc, `hsk-${cap}.json`, null);
    m = new Map(Object.entries(tep?.chu ?? {}).map(([c, d]) => [c, JSON.stringify(d)]));
    if (m.size) kk.net.set(cap, m); // đọc hỏng thì không nhớ, lần sau thử lại
  }
  return m;
}

function capHopLe(v: unknown): CapZhNet {
  const s = String(v ?? '').replace(/^hsk-?/i, '');
  if (!(CAP_ZH_NET as readonly string[]).includes(s)) {
    throw new BadRequestError('Cấp HSK phải là 1 đến 6, hoặc 7-9-1 đến 7-9-4 (bốn phần của nhóm 7–9)', 'CTL_ZH_NET_CAP');
  }
  return s as CapZhNet;
}

/** `GET /` — các cấp + số chữ (smoke-test deploy gọi). */
export function tongQuanZhNet() {
  const { ds } = k();
  return {
    dinhDang: 'hanzi-writer',
    heToaDo: { canh: 1024, yHuongLen: true, bienDoi: 'scale(1,-1) translate(0,-900)' },
    cap: CAP_ZH_NET.map((cap) => ({ cap, ten: tenCapZhNet(cap), soChu: ds.get(cap)?.length ?? 0 })),
    ghiCong: GHI_CONG_ZH_NET,
  };
}

/** `GET /cap/:cap` — danh sách chữ của cấp (đúng thứ tự HSK) + số nét + pinyin + âm HV + nghĩa. */
export function danhSachCapZh(capV: unknown) {
  const cap = capHopLe(capV);
  return { cap, chu: k().ds.get(cap) ?? [], ghiCong: GHI_CONG_ZH_NET };
}

/** `GET /cap/:cap/net` — NGUYÊN tệp của cấp (có `_banQuyen`), cho app tải một lần để luyện ngoại tuyến. */
export function goiNetCapZh(capV: unknown): string {
  const cap = capHopLe(capV);
  try {
    return fs.readFileSync(path.join(k().thuMuc, `hsk-${cap}.json`), 'utf8');
  } catch {
    throw new NotFoundError('Chưa có dữ liệu nét cho cấp này');
  }
}

/** `GET /chu/:chu` — nét một chữ, đúng định dạng `CharacterJson` của hanzi-writer (+ `cap`). */
export function netChuZh(chuV: unknown): NetChu & { cap: CapZhNet } {
  const c = String(chuV ?? '').normalize('NFC').trim();
  if ([...c].length !== 1 || !laChuHan(c)) throw new BadRequestError('Cần đúng MỘT chữ Hán', 'CTL_ZH_NET_CHU');
  const cap = k().capCua.get(c);
  const d = cap ? netCua(cap).get(c) : undefined;
  if (!cap || !d) throw new NotFoundError('Chữ này không có trong bộ luyện viết 3.000 chữ HSK');
  return { ...(JSON.parse(d) as NetChu), cap };
}
