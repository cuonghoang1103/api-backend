/** Đạo diễn của làng: ai diễn emote gì, trò nhóm nào, ai đứng đâu. Thuần số liệu, có test; AgentScene chỉ việc cho họ đi tới chỗ và diễn. */
import { KICH_BAN, type Khung } from '@/components/cuongmini/dang';
import { NGHE, RIENG } from '@/components/cuongmini/ban/kichBanBan';
import { canhNhom, type Canh, type TroNhom } from '@/components/cuongmini/ban/troNhom';
import type { AgentKind } from './agents';

/** Hình vẽ trong khung 168, chân ở y=156: phóng hình lên một chút cho cao bằng ô của nhân vật. */
export const TI_LE = 1.12;
export const coHinh = (sz: number) => Math.round(sz * TI_LE);
const cua = (id: AgentKind): { nghe: readonly Khung[]; rieng: readonly Khung[] } => (id === 'panda' ? { nghe: KICH_BAN.sach, rieng: KICH_BAN.bongBong } : { nghe: NGHE[id], rieng: RIENG[id] });
/** Emote lúc rảnh: phần lớn là nghề của mình. */
export function emoteRanh(id: AgentKind, ngau = Math.random()): readonly Khung[] {
  const c = cua(id); if (id === 'buddy') return ngau < 0.72 ? c.nghe : c.rieng; if (id === 'panda') { const ds = [KICH_BAN.sach, KICH_BAN.cacao, KICH_BAN.chupAnh, KICH_BAN.bongBong, KICH_BAN.nhayMat]; return ds[Math.min(ds.length - 1, Math.floor(ngau * ds.length))]; }
  return ngau < 0.5 ? c.nghe : ngau < 0.78 ? c.rieng : ngau < 0.9 ? KICH_BAN.ngap : KICH_BAN.nhay;
}
/** Được chạm: chào, rồi khoe nghề của mình trong lúc bong bóng gợi ý đang mở. */
export const chaoVaKhoe = (id: AgentKind): readonly Khung[] => [...KICH_BAN.vay.slice(0, -1), ...cua(id).nghe];

export interface NguoiDay { id: AgentKind; x: number; lane: 0 | 1; ngoi: boolean }
export interface VaiCanh { id: AgentKind; /** tâm nhân vật phải đứng */ x: number; lat: boolean; ds: readonly Khung[]; /** đang ngồi sẵn ở đó, không phải đi */ taiCho?: boolean }
export interface CanhLang { tro: TroNhom; canh: Canh; vai: VaiCanh[]; /** mép trái của cảnh, để đặt đồ vật; `null` = trò không có đồ vật chung */ trai: number | null; lane: 0 | 1 }
/** Xếp một trò cho những người đang có mặt. `null` = lúc này không xếp được, để sau. `k` = px mỗi đơn vị theo hàng. */
export function xepCanh(tro: TroNhom, o: { nguoi: readonly NguoiDay[]; k: readonly [number, number]; rong: number; le: number; lua: number; ngau?: () => number }): CanhLang | null {
  const ngau = o.ngau ?? Math.random; const trongSan = (x: number) => x >= o.le && x <= o.rong - o.le;
  if (tro === 'nhay') { const c = canhNhom('nhay', 4); if (o.nguoi.length < 2) return null; return { tro, canh: c, trai: null, lane: 0, vai: o.nguoi.map((p, i) => ({ id: p.id, x: p.x, lat: false, ds: c.cho[i % 2].ds, taiCho: true })) }; }
  if (tro === 'suoiLua') {
    const phai = o.nguoi.find((p) => p.id === 'buddy'); const trai = o.nguoi.filter((p) => p.lane === 0 && !p.ngoi && p.x < o.lua).sort((a, b) => b.x - a.x).slice(0, 2); if (!trai.length) return null; const n = trai.length + 1; const c = canhNhom('suoiLua', Math.max(2, n)); const lua = c.do[0].x; const k = o.k[0];
    const vai: VaiCanh[] = trai.map((p, i) => { const cho = c.cho[trai.length - 1 - i]; return { id: p.id, x: o.lua + (cho.x + 84 - lua) * k, lat: false, ds: cho.ds }; }); if (vai.some((v) => !trongSan(v.x))) return null; if (phai) vai.push({ id: 'buddy', x: phai.x, lat: true, ds: c.cho[c.cho.length - 1].ds, taiCho: true });
    return { tro, canh: c, vai, trai: null, lane: 0 };
  }
  /* Hai người cùng hàng, đứng gần nhau nhất có thể; hẹn nhau ở giữa đường. */
  const cap: Array<[NguoiDay, NguoiDay]> = []; for (const l of [0, 1] as const) { const h = o.nguoi.filter((p) => p.lane === l && !p.ngoi).sort((a, b) => a.x - b.x); for (let i = 0; i + 1 < h.length; i += 1) if (h[i + 1].x - h[i].x < 460) cap.push([h[i], h[i + 1]]); }
  if (!cap.length) return null; const [a, b] = cap[Math.min(cap.length - 1, Math.floor(ngau() * cap.length))]; const k = o.k[a.lane]; const c = canhNhom(tro, 2); const cach = (c.cho[1].x - c.cho[0].x) * k; let xa = (a.x + b.x - cach) / 2; xa = Math.max(o.le, Math.min(o.rong - o.le - cach, xa)); if (!trongSan(xa) || !trongSan(xa + cach)) return null;
  return { tro, canh: c, lane: a.lane, trai: xa - 84 * k, vai: [{ id: a.id, x: xa, lat: false, ds: c.cho[0].ds }, { id: b.id, x: xa + cach, lat: true, ds: c.cho[1].ds }] };
}
/** Trò kế tiếp, lần lượt; ném tuyết chỉ mùa đông. */
export const troLang = (lan: number, dong: boolean): TroNhom => { const ds: TroNhom[] = dong ? ['dapTay', 'suoiLua', 'nemTuyet', 'nhay'] : ['dapTay', 'nhay', 'suoiLua']; return ds[lan % ds.length]; };

export interface NhanTen { id: AgentKind; x: number; /** bề ngang nhãn (px) */ rong: number; lane: 0 | 1; /** số lớn = vẽ đè lên trên */ truoc: number }
/** Nhãn được nép sang bên tối đa chừng này px, xa hơn thì không còn biết là tên của ai. */
export const NEP = 22;
/** Xếp nhãn tên cho khỏi đè nhau. Hai nhãn cùng hàng chạm nhau thì cùng nép sang hai bên; hết chỗ nép thì nhãn của bạn đứng SAU ẩn đi. `cu` = đang ẩn, phải dư chỗ mới hiện lại, cho khỏi chớp. */
export function xepNhan(ds: readonly NhanTen[], cu: ReadonlySet<AgentKind>): { an: Set<AgentKind>; lech: Map<AgentKind, number> } {
  const an = new Set<AgentKind>(); const lech = new Map<AgentKind, number>();
  for (const lane of [0, 1] as const) {
    let h = ds.filter((n) => n.lane === lane).sort((a, b) => a.x - b.x);
    for (;;) {
      const l = h.map(() => 0); const thieu = (i: number) => (h[i].rong + h[i + 1].rong) / 2 + (cu.has(h[i].id) || cu.has(h[i + 1].id) ? 16 : 6) - (h[i + 1].x + l[i + 1] - h[i].x - l[i]);
      for (let v = 0; v < 6; v += 1) for (let i = 0; i + 1 < h.length; i += 1) { const t = thieu(i); if (t > 0) { l[i] = Math.max(-NEP, l[i] - t / 2); l[i + 1] = Math.min(NEP, l[i + 1] + t / 2); } }
      let bo = -1; for (let i = 0; i + 1 < h.length; i += 1) if (thieu(i) > 3) { const sau = h[i].truoc < h[i + 1].truoc ? i : i + 1; if (bo < 0 || h[sau].truoc < h[bo].truoc) bo = sau; }
      if (bo < 0) { h.forEach((n, i) => lech.set(n.id, Math.round(l[i]))); break; }
      an.add(h[bo].id); h = h.filter((_, i) => i !== bo);
    }
  }
  return { an, lech };
}
