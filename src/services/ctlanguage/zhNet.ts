/**
 * CT Language — ✍️ LUYỆN VIẾT CHỮ HÁN TIẾNG TRUNG THEO NÉT (29/11/2026).
 *
 * Dữ liệu nét tĩnh `content/ctlanguage/zh-net/hsk-<cấp>.json` (HSK 3.0 cấp 1–4, 1.200 chữ giản thể), dựng bằng
 * `node scripts/zh-net-tach.mjs` từ `hanzi-writer-data` (Make Me a Hanzi — Arphic Public License, xem NGUON.md).
 * Định dạng mỗi chữ = đúng định dạng của thư viện hanzi-writer: `strokes` (đường bao SVG từng nét, hệ 1024 đơn vị,
 * trục y HƯỚNG LÊN — vẽ cần `scale(1,-1) translate(0,-900)`), `medians` (đường tim từng nét, cùng hệ toạ độ — dùng
 * để chạy hoạt hình và CHẤM nét), `radStrokes` (chỉ số các nét thuộc bộ thủ).
 *
 * Pinyin / nghĩa / âm Hán Việt ghép lúc chạy từ Cầu Hán Việt (`content/ctlanguage/han-viet/chu.json`) — một nguồn
 * sự thật, không chép sang đây. Tuyến công khai: `routes/ctlanguage.zhNet.routes.ts`. Hợp đồng iOS: docs/ctl-parity.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { BadRequestError, NotFoundError } from '../../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';
import { napHanViet } from './hanViet.js';
import { laChuHan } from './tuDienChuan.js';

export const THU_MUC_ZH_NET = path.join(process.cwd(), 'content', 'ctlanguage', 'zh-net');
export const CAP_ZH_NET = ['1', '2', '3', '4'] as const;
export type CapZhNet = (typeof CAP_ZH_NET)[number];

export type NetChu = { strokes: string[]; medians: number[][][]; radStrokes: number[] };
type TepCap = { _banQuyen: string; cap: string; soChu: number; thieu: string[]; chu: Record<string, NetChu> };

/** Thông tin hiển thị một chữ trong lưới luyện viết. */
export type MucChuZh = { c: string; soNet: number; py: string[]; hv: string[]; nghia: string | null; en: string | null };

export const GHI_CONG_ZH_NET =
  'Nét chữ: Make Me a Hanzi (hanzi-writer-data) — © Arphic Technology 1999, Arphic Public License.';

type Kho = {
  tep: Map<string, { tho: string; json: TepCap }>;
  capCua: Map<string, CapZhNet>;
  ds: Map<string, MucChuZh[]>;
};
let kho: Kho | null = null;

function napTep(thuMuc: string, cap: string): { tho: string; json: TepCap } | null {
  try {
    const tho = fs.readFileSync(path.join(thuMuc, `hsk-${cap}.json`), 'utf8');
    return { tho, json: JSON.parse(tho) as TepCap };
  } catch (e) {
    logger.error('[ctl-zh-net] không đọc được dữ liệu nét', { cap, error: e instanceof Error ? e.message : String(e) });
    return null;
  }
}

/** Nạp MỘT lần. Thiếu tệp ⇒ cấp đó rỗng (tuyến vẫn 200, không làm sập backend). */
export function napZhNet(thuMuc = THU_MUC_ZH_NET): Kho {
  const tep = new Map<string, { tho: string; json: TepCap }>();
  const capCua = new Map<string, CapZhNet>();
  for (const cap of CAP_ZH_NET) {
    const t = napTep(thuMuc, cap);
    if (!t) continue;
    tep.set(cap, t);
    for (const c of Object.keys(t.json.chu ?? {})) if (!capCua.has(c)) capCua.set(c, cap);
  }
  // Ghép pinyin / âm HV / nghĩa từ Cầu Hán Việt: chữ giản thể nằm ở `zh` của nhóm (hoặc chính là khoá nhóm).
  const hv = new Map<string, { py: string[]; hv: string[]; nghia: string | null; en: string | null }>();
  for (const n of napHanViet().chu) {
    const muc = { py: n.py ?? [], hv: n.hv ?? [], nghia: n.nghia ?? null, en: n.en ?? null };
    for (const c of [...(n.zh ?? []), n.k]) if (c && !hv.has(c)) hv.set(c, muc);
  }
  const ds = new Map<string, MucChuZh[]>();
  for (const [cap, t] of tep) {
    ds.set(cap, Object.entries(t.json.chu ?? {}).map(([c, d]) => {
      const m = hv.get(c);
      return { c, soNet: d.strokes.length, py: m?.py ?? [], hv: m?.hv ?? [], nghia: m?.nghia ?? null, en: m?.en ?? null };
    }));
  }
  return { tep, capCua, ds };
}

const k = (): Kho => (kho ??= napZhNet());
/** Test: nạp lại từ thư mục khác (hoặc null = nạp lại mặc định ở lần gọi sau). */
export function _datKhoZhNet(thuMuc: string | null) { kho = thuMuc ? napZhNet(thuMuc) : null; }

function capHopLe(v: unknown): CapZhNet {
  const s = String(v ?? '').replace(/^hsk-?/i, '');
  if (!(CAP_ZH_NET as readonly string[]).includes(s)) throw new BadRequestError('Cấp HSK phải là 1, 2, 3 hoặc 4', 'CTL_ZH_NET_CAP');
  return s as CapZhNet;
}

/** `GET /` — các cấp + số chữ (smoke-test deploy gọi). */
export function tongQuanZhNet() {
  const { ds } = k();
  return {
    dinhDang: 'hanzi-writer',
    heToaDo: { canh: 1024, yHuongLen: true, bienDoi: 'scale(1,-1) translate(0,-900)' },
    cap: CAP_ZH_NET.map((cap) => ({ cap, soChu: ds.get(cap)?.length ?? 0 })),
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
  const t = k().tep.get(cap);
  if (!t) throw new NotFoundError('Chưa có dữ liệu nét cho cấp này');
  return t.tho;
}

/** `GET /chu/:chu` — nét một chữ, đúng định dạng `CharacterJson` của hanzi-writer (+ `cap`). */
export function netChuZh(chuV: unknown): NetChu & { cap: CapZhNet } {
  const c = String(chuV ?? '').normalize('NFC').trim();
  if ([...c].length !== 1 || !laChuHan(c)) throw new BadRequestError('Cần đúng MỘT chữ Hán', 'CTL_ZH_NET_CHU');
  const kk = k();
  const cap = kk.capCua.get(c);
  const d = cap ? kk.tep.get(cap)?.json.chu[c] : undefined;
  if (!cap || !d) throw new NotFoundError('Chữ này chưa có trong bộ luyện viết HSK 1–4');
  return { strokes: d.strokes, medians: d.medians, radStrokes: d.radStrokes, cap };
}
