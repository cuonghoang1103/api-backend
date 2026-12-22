'use client';
/**
 * Kho chung của Không gian + tiếng nền + đồng hồ học (22/12/2026). Trang Không gian và mục học bài đọc cùng một kho,
 * nên bật tiếng ở bài học rồi mở Không gian thì vẫn đúng mức đó.
 *
 * Nhớ theo NGƯỜI: khoá trên máy có mã tài khoản (đổi tài khoản không dùng dữ liệu của người trước); đăng nhập rồi thì ghi thêm lên
 * máy chủ để máy khác thấy. Khách chỉ lưu trên máy. "Đang bật" KHÔNG được nhớ: mở lại trang luôn im cho tới khi bấm.
 */
import { create } from 'zustand';
import { khongGianApi, type HomNay } from './api';
import { MA_CANH, type MaCanh } from './canhSong';
import { chay, chinh, dangChay, datLai, docDongHo, doiKieu, dongHoMoi, dung, xetHetGio, type DongHo, type KieuDongHo } from './dongHo';
import { bangNhau, coTieng, docMuc, tiengTheo, type MaLop, type Muc } from './lopTieng';
import { datMuc, datTong, giuMay, keu, moMay } from './mayTieng';

export type Tiet = 'quang' | 'mua' | 'tuyet' | 'suong';
export const MA_TIET: Tiet[] = ['quang', 'mua', 'tuyet', 'suong'];
export interface BoCuaMinh { ten: string; muc: Muc }
export interface Viec { t: string; x: boolean }
export interface DuLieu { canh: MaCanh; gio: number; gioThat: boolean; tiet: Tiet; den: boolean; doi: number; muc: Muc; tong: number; chinhTay: boolean; bo: BoCuaMinh[]; viec: Viec[] }

export const MAC_DINH: DuLieu = { canh: 'phong', gio: 18 * 60, gioThat: true, tiet: 'mua', den: true, doi: 0, muc: tiengTheo('phong', 'mua'), tong: 0.8, chinhTay: false, bo: [], viec: [] };
export const HAN_BO = 30, HAN_VIEC = 60;

/** THUẦN: đọc dữ liệu đã lưu (máy hoặc máy chủ), sai chỗ nào về mặc định chỗ đó. */
export function docDuLieu(tho: unknown): DuLieu {
  const o = (tho && typeof tho === 'object' ? tho : {}) as Record<string, unknown>;
  const so = (v: unknown, a: number, b: number, d: number) => (typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b ? v : d), co = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d), chu = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
  return {
    canh: MA_CANH.includes(o.canh as MaCanh) ? (o.canh as MaCanh) : MAC_DINH.canh, tiet: MA_TIET.includes(o.tiet as Tiet) ? (o.tiet as Tiet) : MAC_DINH.tiet,
    gio: so(o.gio, 0, 1440, MAC_DINH.gio), gioThat: co(o.gioThat, true), den: co(o.den, true), doi: so(o.doi, 0, 240, 0), muc: o.muc === undefined ? MAC_DINH.muc : docMuc(o.muc), tong: so(o.tong, 0, 1, MAC_DINH.tong), chinhTay: co(o.chinhTay, false),
    bo: (Array.isArray(o.bo) ? o.bo : []).map((b: { ten?: unknown; muc?: unknown }) => ({ ten: chu(b?.ten, 40), muc: docMuc(b?.muc) })).filter((b) => b.ten && coTieng(b.muc)).slice(0, HAN_BO),
    viec: (Array.isArray(o.viec) ? o.viec : []).map((v: { t?: unknown; x?: unknown }) => ({ t: chu(v?.t, 200), x: v?.x === true })).filter((v) => v.t).slice(0, HAN_VIEC),
  };
}
export const homNayTu = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const khoaNgay = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

/** Tin cho giao diện: hết giờ. */
export interface TinHetGio { viec: 'tap' | 'nghi' | 'dem'; phut: number; nghiPhut: number }

interface Kho extends DuLieu {
  uid: string; napXong: boolean; bat: boolean; loiTieng: boolean; dh: DongHo; homNay: HomNay;
  nap(uid: number | null): Promise<void>;
  sua(o: Partial<DuLieu>): void;
  batTieng(): Promise<boolean>; tatTieng(): void;
  datLop(k: MaLop, v: number): void; datBo(m: Muc): void; luuBo(ten: string): boolean; xoaBo(ten: string): void; datTong(v: number): void;
  doiCanh(k: MaCanh): void; doiTiet(t: Tiet): void;
  dhBam(): void; dhChinh(phut: number): void; dhLai(): void; dhKieu(k: KieuDongHo): void;
}
const K_DL = (u: string) => `ct-kg:v1:${u}`, K_DH = (u: string) => `ct-kg-dh:v1:${u}`, K_HN = (u: string) => `ct-kg-hn:v1:${u}`, K_CHO = (u: string) => `ct-kg-cho:v1:${u}`;
const doc = (k: string): unknown => { try { return JSON.parse(localStorage.getItem(k) ?? 'null'); } catch { return null; } };
const ghi = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* chế độ riêng tư, hết chỗ */ } };

let henLuu: ReturnType<typeof setTimeout> | undefined;
const nguoiNghe = new Set<(t: TinHetGio) => void>();
/** Nghe tin hết giờ. Trang Không gian tự hiện thông báo của nó; nơi khác do thanh nhỏ toàn trang lo. */
export function ngheHetGio(f: (t: TinHetGio) => void): () => void { nguoiNghe.add(f); return () => { nguoiNghe.delete(f); }; }

const layDuLieu = (s: Kho): DuLieu => ({ canh: s.canh, gio: s.gio, gioThat: s.gioThat, tiet: s.tiet, den: s.den, doi: s.doi, muc: s.muc, tong: s.tong, chinhTay: s.chinhTay, bo: s.bo, viec: s.viec });

export const useKhongGian = create<Kho>((set, get) => {
  const luu = () => {
    const s = get(), dl = layDuLieu(s);
    ghi(K_DL(s.uid), dl);
    clearTimeout(henLuu);
    if (s.uid !== 'khach' && s.napXong) henLuu = setTimeout(() => { if (get().uid === s.uid) void khongGianApi.luu(layDuLieu(get())).catch(() => { /* lần sửa sau gửi lại; máy này vẫn nhớ */ }); }, 1500);
  };
  const phatTheo = () => { const s = get(); if (s.bat) datMuc(s.muc); };
  const datDh = (dh: DongHo) => { set({ dh }); ghi(K_DH(get().uid), dh); canGiu(); };
  return {
    ...MAC_DINH, uid: 'khach', napXong: false, bat: false, loiTieng: false, dh: dongHoMoi(), homNay: { phien: 0, phut: 0 },

    async nap(id) {
      const uid = id ? String(id) : 'khach';
      if (get().napXong && get().uid === uid) return;
      clearTimeout(henLuu);
      if (get().napXong) get().tatTieng(); // đổi người
      const co = doc(K_DL(uid)), hn = doc(K_HN(uid)) as { ngay?: string; phien?: number; phut?: number } | null;
      set({ ...docDuLieu(co), uid, dh: docDongHo(doc(K_DH(uid))), homNay: hn?.ngay === khoaNgay() ? { phien: Number(hn.phien) || 0, phut: Number(hn.phut) || 0 } : { phien: 0, phut: 0 }, napXong: uid === 'khach' });
      canGiu(); xet();
      if (uid === 'khach') return;
      try {
        await guiPhienCho(uid);
        const r = await khongGianApi.doc(homNayTu());
        if (get().uid !== uid) return;
        set({ homNay: r.homNay, napXong: true });
        if (r.duLieu) { const bat = get().bat, muc = get().muc; set(docDuLieu(r.duLieu)); if (bat) set({ muc }); ghi(K_DL(uid), layDuLieu(get())); } else if (co) luu();
      } catch { if (get().uid === uid) set({ napXong: true }); }
    },
    sua(o) { set(o); luu(); },

    async batTieng() {
      try { await moMay(); set({ bat: true, loiTieng: false }); const s = get(); if (!coTieng(s.muc)) { s.sua({ muc: { mua: 0.5 } }); } datTong(get().tong); datMuc(get().muc); return true; } catch { set({ loiTieng: true, bat: false }); return false; }
    },
    tatTieng() { if (get().bat) datMuc({}); set({ bat: false }); },
    datLop(k, v) { const muc = { ...get().muc, [k]: Math.round(v * 100) / 100 }; if (v <= 0) delete muc[k]; get().sua({ muc, chinhTay: true }); if (get().bat) phatTheo(); else if (v > 0) void get().batTieng(); },
    datBo(m) { get().sua({ muc: m, chinhTay: true }); if (get().bat) phatTheo(); else void get().batTieng(); },
    luuBo(ten) { const t = ten.trim().slice(0, 40), s = get(); if (!t || !coTieng(s.muc)) return false; const bo = [{ ten: t, muc: s.muc }, ...s.bo.filter((b) => b.ten !== t)]; if (bo.length > HAN_BO) return false; s.sua({ bo }); return true; },
    xoaBo(ten) { get().sua({ bo: get().bo.filter((b) => b.ten !== ten) }); },
    datTong(v) { get().sua({ tong: v }); datTong(v); },

    doiCanh(canh) { const s = get(); s.sua({ canh, ...(s.chinhTay ? {} : { muc: tiengTheo(canh, s.tiet) }) }); phatTheo(); },
    doiTiet(tiet) {
      const s = get(); let muc = s.muc;
      if (!s.chinhTay) muc = tiengTheo(s.canh, tiet);
      s.sua({ tiet, muc }); phatTheo();
    },

    dhBam() { const { dh } = get(), l = Date.now(); if (dangChay(dh)) datDh(dung(dh, l)); else { datDh(chay(dh, l)); void moMay().then(() => { if (!get().bat) datMuc({}); }).catch(() => { /* không có âm thanh thì đồng hồ vẫn chạy */ }); } },
    dhChinh(p) { datDh(chinh(get().dh, p, Date.now())); },
    dhLai() { datDh(datLai(get().dh)); },
    dhKieu(k) { datDh(doiKieu(get().dh, k)); },
  };
});
/** Bộ sẵn / bộ tự lưu đang khớp mức hiện tại không. */
export const dangLaBo = (m: Muc, hienTai: Muc) => bangNhau(m, hienTai);

// ─── Canh giờ ──────────────────────────────────────────────────
// Trình duyệt bóp hẹn giờ của tab ẩn xuống một lần mỗi phút; Worker thì không, nên chuông kêu đúng lúc.
let tho: Worker | null = null;
let hen: ReturnType<typeof setTimeout> | undefined;
let khoaMan: WakeLockSentinel | null = null;

function canGiu() {
  const { dh } = useKhongGian.getState(), chayTa = dangChay(dh);
  clearTimeout(hen); tho?.terminate(); tho = null; giuMay(dh.han !== null);
  if (dh.han !== null) {
    const con = Math.max(0, dh.han - Date.now());
    try {
      const u = URL.createObjectURL(new Blob(['onmessage=e=>setTimeout(()=>postMessage(0),e.data)'], { type: 'text/javascript' }));
      tho = new Worker(u); URL.revokeObjectURL(u); tho.onmessage = xet; tho.postMessage(con);
    } catch { /* không có Worker: dùng hẹn giờ thường */ }
    hen = setTimeout(xet, con + 40);
  }
  if (chayTa) void giuManHinh(); else { void khoaMan?.release().catch(() => { /* đã nhả */ }); khoaMan = null; }
}
async function giuManHinh() {
  if (khoaMan || document.hidden || !('wakeLock' in navigator)) return;
  try { const k = await navigator.wakeLock.request('screen'); if (!dangChay(useKhongGian.getState().dh)) { void k.release(); return; } khoaMan = k; k.addEventListener('release', () => { if (khoaMan === k) khoaMan = null; }); } catch { /* pin yếu hoặc trình duyệt không cho */ }
}
function xet() {
  const s = useKhongGian.getState(), l = Date.now(), k = xetHetGio(s.dh, l);
  if (!k) { if (s.dh.han !== null && s.dh.han <= l + 50) { clearTimeout(hen); hen = setTimeout(xet, 60); } return; }
  const { uid, dh } = s, han = dh.han!;
  // Hai tab cùng tới giờ: tab ghi dấu trước thì kêu và ghi phiên.
  const kReo = `ct-kg-reo:${uid}`, daReo = (() => { try { const x = localStorage.getItem(kReo) === String(han); localStorage.setItem(kReo, String(han)); return x; } catch { return false; } })();
  useKhongGian.setState({ dh: k.sau }); ghi(K_DH(uid), k.sau); canGiu();
  if (daReo) return;
  if (k.phien) {
    const hn = { phien: s.homNay.phien + 1, phut: s.homNay.phut + k.phien.phut };
    useKhongGian.setState({ homNay: hn }); ghi(K_HN(uid), { ngay: khoaNgay(), ...hn });
    if (uid !== 'khach') { const cho = (doc(K_CHO(uid)) as PhienCho[] | null) ?? []; ghi(K_CHO(uid), [...cho, { batDau: k.phien.batDau, phut: k.phien.phut, viec: s.viec.find((v) => !v.x)?.t }].slice(-50)); void guiPhienCho(uid); }
  }
  if (l - han < 90_000) void keu('chuong').catch(() => { /* chưa có quyền phát tiếng: vẫn có thông báo chữ */ });
  nguoiNghe.forEach((f) => f({ viec: k.viec, phut: dh.phut, nghiPhut: k.nghiPhut }));
}
interface PhienCho { batDau: number; phut: number; viec?: string }
let dangGui = false;
/** Gửi các phiên chưa tới được máy chủ (mất mạng thì để lại, lần sau gửi tiếp; máy chủ tự bỏ phiên trùng). */
async function guiPhienCho(uid: string) {
  if (dangGui) return;
  dangGui = true;
  try {
    for (;;) {
      const cho = (doc(K_CHO(uid)) as PhienCho[] | null) ?? [], p = cho[0];
      if (!p) return;
      try { await khongGianApi.phien({ batDau: new Date(p.batDau).toISOString(), phut: p.phut, viec: p.viec }); } catch (e) { const m = (e as { response?: { status?: number } }).response?.status; if (m !== 400) return; }
      ghi(K_CHO(uid), ((doc(K_CHO(uid)) as PhienCho[] | null) ?? []).filter((x) => x.batDau !== p.batDau));
    }
  } finally { dangGui = false; }
}
if (typeof window !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; xet(); if (dangChay(useKhongGian.getState().dh)) void giuManHinh(); });
  // Tab khác đổi đồng hồ ⇒ tab này theo.
  window.addEventListener('storage', (e) => { const s = useKhongGian.getState(); if (s.napXong && e.key === K_DH(s.uid) && e.newValue) { try { useKhongGian.setState({ dh: docDongHo(JSON.parse(e.newValue)) }); canGiu(); } catch { /* bỏ */ } } });
}
if (typeof window !== 'undefined') { document.documentElement.dataset.kgKho = '1'; window.dispatchEvent(new Event('ct-kg:co-kho')); }
