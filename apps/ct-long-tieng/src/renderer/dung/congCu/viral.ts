/**
 * K6 — "LÀM CHO VIRAL" MỘT CHẠM: công cụ Trợ lý `lam_viral` (schema: resources/mcp/cong-cu/viral.json) + hàm dùng chung
 * cho bảng duyệt (BangViral.tsx). Đây là lớp ĐIỀU PHỐI — mọi bước gọi công cụ / lệnh đã có, không viết cách thứ hai:
 *
 *   chuan_bi_nguon (chép lời còn thiếu) → reframe_theo_nguoi (9:16 theo mặt) → cat_khoang_lang + cat_tu_dem (nhịp cắt)
 *   → [mỗi nền tảng] rút gọn theo độ dài (catBoDoan câu yếu) → hook 3 s (dungHook của hook_ab: chèn câu mạnh nhất lên đầu
 *   + chữ lớn) → punch zoom ở chỗ nhảy cắt (hieu_ung_tai) → B-roll theo từ khoá lời (themVideoStock của kho) → caption
 *   (kieu_caption hormozi / mrbeast, phu_de_dong karaoke) → chon_nhac + sfx_tu_dong + ducking → dan_lai_khung (vùng an
 *   toàn + né chồng) → soát dự án (chaySoat) + sửa tự động (suaLoiSoat) → điểm giữ chân ƯỚC LƯỢNG (shared/viral.ts).
 *
 * KHÔNG ĐÈ BẢN DỰNG GỐC: mỗi phiên bản dựng trong một NGỮ CẢNH ẢO (dự án trong bộ nhớ, lệnh qua `apDung` thuần) rồi lưu
 * vào MỤC THƯ VIỆN CON (clone APFS của mục gốc — cơ chế `nhanBanMuc` của EX hằng ngày, main/viral.ts). Timeline đang mở
 * không đổi, không có bước ⌘Z nào. Bộ 3 bản + điểm + hook lưu ở `<mục gốc>/viral.json`.
 *
 * Xuất: mỗi bản xuất vào thư mục mục con (`BanXuatRieng.mucId`), rồi soát tệp (soat_ban_xuat) — lỗi sửa được ⇒ sửa + xuất
 * lại một lần. Đăng: chỉ ĐƯA VÀO HÀNG ĐỢI (đợt N) ở trạng thái chờ duyệt — không bao giờ duyệt / đăng thay người dùng.
 */
import type { CauTg, DuAn } from '../../../shared/duAn';
import { apDung, type Lenh } from '../../../shared/lenh';
import { batDauClip, cauTheoChuoi, tongDaiChuoi } from '../../../shared/chuoi';
import { docSrt } from '../../../shared/srt';
import { tuTrenTimeline, type Tu } from '../../../shared/phuDeDong';
import { dungHook } from '../../../shared/deXuat';
import { chonMucTheoMoTa } from '../../../shared/khoLoi';
import { NEN_TANG, type NenTang } from '../../../shared/dangBai';
import {
  cachChuViral, canhBaoThieuMocTu, lenhNeLowerThird, PHU_DE_DOC, chonCauBo, chonHook, chuDangDuPhong, chuHook, chamCauHook, diemGiuChan, doBanDung, tuKhoaBRoll, CONG_THUC_DIEM, DS_NEN_TANG_VIRAL, MUC_DO_VIRAL,
  NEN_TANG_VIRAL, NHAN_DIEM, SU_KIEN_VIRAL, type BanViral, type BoViral, type HookViral, type MucDoViral, type NenTangViral,
} from '../../../shared/viral';
import type { NguCanhTroLy } from '../troLyCongCu';
import { chaySoat, datKetQuaSoat, ketQuaSoat, suaLoiSoat } from './soat';
import type { LoiSoat } from '../../../shared/soatBanXuat';
import { themVideoStock } from './stock';
import { hopPhuDe } from '../ve';
import { vungAnToanTiLe } from '../../../shared/vungNenTang';
import type { BanXuatRieng } from './g1';
import type { XuLyCongCu } from './index';

type KetQua = { ketQua?: unknown; loi?: string };
const tl = () => import('../troLyCongCu');
const tron = (x: number, k = 2) => Math.round(x * 10 ** k) / 10 ** k;
const ngu = (ms: number) => new Promise<void>((r) => { window.setTimeout(r, ms); });

// ── Tiến độ (bảng duyệt đọc) ──────────────────────────────────────────────────
export interface TienDoViral { dang: boolean; buoc: string; mucId: string | null; loi: string | null }
export const tienDoViral: TienDoViral = { dang: false, buoc: '', mucId: null, loi: null };
const bao = (buoc: string) => { tienDoViral.buoc = buoc; window.dispatchEvent(new CustomEvent(SU_KIEN_VIRAL)); };

// ── Ngữ cảnh ảo: dự án trong bộ nhớ, cùng giao diện với ngữ cảnh Trợ lý ⇒ mọi công cụ sẵn có chạy được trên nó ──
interface NguonLoi { cau: Map<string, CauTg[]>; tu: Map<string, Tu[]> }

async function docNguonLoi(d: DuAn, mucId: string): Promise<NguonLoi> {
  const cau = new Map<string, CauTg[]>();
  const tu = new Map<string, Tu[]>();
  for (const x of new Set(d.chuoi.map((c) => c.nguon))) {
    const srt = (await window.ctlt.docPhuDe(x || mucId, 'vi')) ?? (await window.ctlt.docPhuDe(x || mucId, 'goc'));
    if (srt) cau.set(x, docSrt(srt));
    const w = await window.ctlt.docMocTu(x || mucId);
    if (w?.length) tu.set(x, w);
  }
  return { cau, tu };
}

export type NguCanhAo = NguCanhTroLy & { readonly loiLenh: string[] };
export function nguCanhAo(mucId: string, d0: DuAn, n: Pick<NguCanhTroLy, 'kho' | 'tenNguon'>, nl: NguonLoi, thoiLuong: number): NguCanhAo {
  let d = d0;
  const loiLenh: string[] = [];
  return {
    mucId, kho: n.kho, t: 0, tenNguon: n.tenNguon, loiLenh,
    get duAn() { return d; },
    get cauVi() { return cauTheoChuoi(d.chuoi, (x) => nl.cau.get(x)); },
    thucHien: (l: Lenh) => { const r = apDung(d, l, thoiLuong); if (r.loi) loiLenh.push(`${l.loai}: ${r.loi}`); else d = r.duAn; return r; },
  };
}

/** Gọi một công cụ sẵn có trên ngữ cảnh `c` (cùng đường với MCP). */
async function cong(ten: string, ts: Record<string, unknown>, c: NguCanhTroLy): Promise<KetQua> {
  const m = await tl();
  return m.xuLyCongCuTroLy(ten, ts, c);
}
/** Tóm kết quả một bước; "không có gì để làm" (vd không còn khoảng lặng) không phải lỗi. */
const tomKq = (r: KetQua): string => (r.loi ? (/^Không (có|thấy)/.test(r.loi) ? r.loi : `LỖI ${r.loi}`) : typeof r.ketQua === 'string' ? r.ketQua.slice(0, 160) : 'xong');

// ── Chuẩn bị ───────────────────────────────────────────────────────────────────

/** Khúc nguồn video chính đang dùng trong bản dựng (để chỉ chọn hook từ lời còn trong bản dựng). */
const khucChinh = (d: DuAn): Array<[number, number]> => d.chuoi.filter((c) => c.nguon === '' && !c.tat).map((c) => [c.a, c.b]);

/** Hook do AI chọn (tham số `hook`) — kiểm mốc theo lời thật, bù bằng heuristic cho đủ số bản. */
function hookTuAi(v: unknown, cau: CauTg[]): HookViral[] {
  const ra: HookViral[] = [];
  for (const x of (Array.isArray(v) ? v : []).slice(0, 3)) {
    if (!x || typeof x !== 'object') continue;
    const o = x as Record<string, unknown>;
    let a = typeof o.a === 'number' ? o.a : NaN;
    let b = typeof o.b === 'number' ? o.b : NaN;
    // Chỉ đưa câu (cau) ⇒ tìm câu trong lời.
    if (!(b > a) && typeof o.cau === 'string') { const c = cau.find((y) => y.chu.trim() && (y.chu.includes(o.cau as string) || (o.cau as string).includes(y.chu.trim()))); if (c) { a = c.batDau; b = c.ketThuc; } }
    if (!(b > a) || a < 0) continue;
    b = Math.min(b, a + 3.2);
    if (b - a < 1) continue;
    const goc = cau.find((y) => y.batDau <= a + 0.3 && y.ketThuc > a)?.chu ?? (typeof o.cau === 'string' ? o.cau : '');
    const d = chamCauHook(`${goc} ${typeof o.chu === 'string' ? o.chu : ''}`);
    ra.push({ a: tron(a), b: tron(b), chu: typeof o.chu === 'string' && o.chu.trim() ? o.chu.trim().slice(0, 60) : chuHook(goc), cau: (typeof o.cau === 'string' ? o.cau : goc).slice(0, 300), diem: d.diem, ly: d.ly, nguon: 'ai' });
  }
  return ra;
}

interface KeHoach { nenTang: NenTangViral[]; mucDo: MucDoViral; hook: HookViral[]; cauChinh: CauTg[] }

function lapKeHoach(o: Record<string, unknown>, d: DuAn, nl: NguonLoi): KeHoach | string {
  const nenTang = (Array.isArray(o.nenTang) ? o.nenTang : typeof o.nenTang === 'string' ? [o.nenTang] : DS_NEN_TANG_VIRAL).filter((x): x is NenTangViral => DS_NEN_TANG_VIRAL.includes(x as NenTangViral));
  if (!nenTang.length) return 'nenTang phải là tiktok | reels | shorts.';
  const mucDo: MucDoViral = o.mucDo === 'nhe' || o.mucDo === 'manh' ? o.mucDo : 'vua';
  const cauChinh = nl.cau.get('') ?? [];
  if (!cauChinh.length) return 'Video chính chưa có lời (Whisper) — không chọn được hook theo lời.';
  const ai = hookTuAi(o.hook, cauChinh);
  const heu = chonHook(cauChinh, 3, khucChinh(d)).filter((h) => !ai.some((x) => Math.min(x.b, h.b) > Math.max(x.a, h.a)));
  const hook = [...ai, ...heu].slice(0, 3);
  return { nenTang, mucDo, hook, cauChinh };
}

/** Bản nền chung cho cả 3 nền tảng: 9:16 theo người + cắt khoảng lặng / từ đệm. Bỏ lớp tự động cũ (caption, hook). */
async function dungNen(n: NguCanhTroLy, kh: KeHoach, nl: NguonLoi, thoiLuong: number, buoc: string[]): Promise<DuAn> {
  const md = await window.ctlt.docDuAn(n.mucId);
  const c = nguCanhAo(n.mucId, n.duAn, n, nl, thoiLuong);
  for (const l of c.duAn.lop) if (l.ten.startsWith('Phụ đề động') || l.ten.startsWith('Hook ')) c.thucHien({ loai: 'xoaLop', id: l.id });
  for (const v of c.duAn.videoPhu) if ((v.ten ?? '').startsWith('Hook ')) c.thucHien({ loai: 'xoaVideoPhu', id: v.id });
  const ngang = (md.rong ?? 16) / Math.max(1, md.cao ?? 9) > 1.05;
  if (ngang && !c.duAn.chuoi.every((x) => x.nguon !== '' || x.theo?.length)) {
    bao('Reframe 9:16 theo người…');
    buoc.push(`Reframe 9:16 theo người: ${tomKq(await cong('reframe_theo_nguoi', { khung: '9:16' }, c))}`);
  } else {
    c.thucHien({ loai: 'datKhung', khung: '9:16', cachVua: 'cat' });
    buoc.push(ngang ? 'Khung 9:16 (đã có vệt reframe).' : 'Video dọc sẵn — khung 9:16.');
  }
  const muc = MUC_DO_VIRAL[kh.mucDo];
  bao('Cắt khoảng lặng…');
  buoc.push(`Cắt khoảng lặng ≥ ${muc.langToiThieu} s: ${tomKq(await cong('cat_khoang_lang', { toiThieu: muc.langToiThieu }, c))}`);
  if (muc.tuDem) { bao('Cắt từ đệm…'); buoc.push(`Cắt từ đệm: ${tomKq(await cong('cat_tu_dem', {}, c))}`); }
  return c.duAn;
}

/** Vị trí (giây dựng) của câu nguồn [a, b] trên timeline của `d` (null = câu không còn trong bản dựng). */
function viTriCau(d: DuAn, a: number): number | null {
  const dau = batDauClip(d.chuoi);
  for (const [i, c] of d.chuoi.entries()) if (c.nguon === '' && a >= c.a - 0.05 && a < c.b) return dau[i] + Math.max(0, a - c.a) / (c.toc && c.toc > 0 ? c.toc : 1);
  return null;
}

/** B-roll theo từ khoá của lời: mỗi câu có từ khớp thẻ kho ⇒ một khúc 1,5–2,6 s, cách nhau ≥ cfg.bRollCach, tránh hook. */
async function chenBRoll(c: NguCanhAo, nt: NenTangViral, batDauSau: number): Promise<string> {
  const cfg = NEN_TANG_VIRAL[nt];
  const tong = tongDaiChuoi(c.duAn.chuoi);
  const kho = c.kho.filter((m) => m.loai === 'video-stock');
  if (!kho.length) return 'kho không có video stock';
  const daDung = new Set<string>();
  const dat: string[] = [];
  let cuoi = -Infinity;
  const toiDa = Math.max(1, Math.floor((tong - batDauSau) / cfg.bRollCach));
  for (const cau of c.cauVi) {
    if (dat.length >= toiDa) break;
    const t0 = cau.batDau + 0.15;
    if (t0 < batDauSau || t0 - cuoi < cfg.bRollCach || t0 > tong - 2) continue;
    const q = tuKhoaBRoll(cau.chu);
    if (!q) continue;
    const m = chonMucTheoMoTa(kho.filter((x) => !daDung.has(x.id)), q, ['video-stock']) ?? chonMucTheoMoTa(kho, q, ['video-stock']);
    if (!m) continue;
    const dai = Math.max(1.5, Math.min(2.6, cau.ketThuc - cau.batDau + 0.3, tong - t0 - 1));
    const r = await themVideoStock(m, { batDau: tron(t0), dai: tron(dai), a: 1 }, c, 'viral');
    if (r.loi) continue;
    daDung.add(m.id);
    dat.push(`${tron(t0, 1)} s “${m.tenVi}” (${q})`);
    cuoi = t0 + dai;
  }
  return dat.length ? `${dat.length} khúc: ${dat.join(', ')}` : 'không câu nào có từ khoá khớp kho';
}

/** Dựng MỘT phiên bản trên bản nền ⇒ lưu vào mục con. */
async function dungBan(n: NguCanhTroLy, nt: NenTangViral, i: number, nen: DuAn, kh: KeHoach, nl: NguonLoi, thoiLuong: number, cu: BanViral | undefined, chu: { tieuDe?: string; moTa?: string; hashtag?: string[] }): Promise<BanViral | string> {
  const cfg = NEN_TANG_VIRAL[nt];
  const muc = MUC_DO_VIRAL[kh.mucDo];
  const buoc: string[] = [];
  bao(`${cfg.ten}: tạo mục con…`);
  const mc = await window.ctlt.viralTaoMuc(n.mucId, cfg.nhan, cu?.mucId ?? null);
  if (!mc.ok || !mc.mucId) return mc.loi ?? 'Không tạo được mục con.';
  const c = nguCanhAo(mc.mucId, nen, n, nl, thoiLuong);
  c.thucHien({ loai: 'datXuat', chatLuong: '1080p' });
  // 1 — Độ dài hợp nền tảng: bỏ câu yếu nhất cho tới trần (giữ câu hook).
  const hook = kh.hook.length ? kh.hook[i % kh.hook.length] : null;
  const tong0 = tongDaiChuoi(c.duAn.chuoi);
  const bo = chonCauBo(c.cauVi, tong0, cfg.doDai.tran, (x) => !!hook && x.chu.trim() === hook.cau.trim());
  for (const [a, b] of bo) c.thucHien({ loai: 'catBoDoan', a, b });
  if (bo.length) buoc.push(`Rút gọn ${tron(tong0, 1)} → ${tron(tongDaiChuoi(c.duAn.chuoi), 1)} s (bỏ ${bo.length} câu yếu nhất, trần ${cfg.doDai.tran} s).`);
  // 2 — Hook 3 s: câu mạnh nhất chèn lên đầu (đã ở đầu thì chỉ chữ lớn).
  let hetHook = 0;
  if (hook) {
    const o = viTriCau(c.duAn, hook.a);
    const cach = o !== null && o < 0.6 ? 'chu' : 'chen';
    const loi = dungHook({ ma: String.fromCharCode(65 + i), chu: hook.chu, cau: hook.cau, canh: { nguon: '', a: hook.a, b: hook.b }, cach }, 3, () => c.duAn, c.thucHien);
    hetHook = cach === 'chen' ? hook.b - hook.a : 3;
    buoc.push(`Hook ${tron(hook.b - hook.a, 1)} s (${hook.nguon === 'ai' ? 'AI chọn' : 'heuristic'}${hook.ly.length ? `: ${hook.ly.join(', ')}` : ''}): “${hook.cau.slice(0, 70)}” — chữ lớn “${hook.chu}”, ${cach === 'chen' ? 'chèn lên đầu' : 'câu đã ở đầu, chỉ thêm chữ'}.${loi.length ? ` Lỗi: ${loi.join('; ')}` : ''}`);
  } else buoc.push('Không có câu nào làm hook (lời quá ngắn).');
  // 3 — Jump cut: punch zoom ở chỗ nhảy cắt (mỗi N chỗ một lần).
  if (muc.punchMoi > 0) {
    const dau = batDauClip(c.duAn.chuoi).filter((t) => t > hetHook + 0.3 && t < tongDaiChuoi(c.duAn.chuoi) - 0.5);
    const moc = dau.filter((_, k) => k % muc.punchMoi === 0).slice(0, 24).map((t) => tron(t));
    if (moc.length) buoc.push(`Punch zoom ở ${moc.length}/${dau.length} chỗ nhảy cắt: ${tomKq(await cong('hieu_ung_tai', { moc, kieu: 'punch', manh: 0.45 }, c))}`);
  }
  // 4 — B-roll theo từ khoá.
  bao(`${cfg.ten}: B-roll…`);
  buoc.push(`B-roll theo từ khoá lời: ${await chenBRoll(c, nt, Math.max(3.5, hetHook + 0.5))}`);
  // 5 — Caption theo nền tảng.
  bao(`${cfg.ten}: caption…`);
  // Có mốc từng từ ⇒ caption theo từ của nền tảng. Không có (mục lồng tiếng chỉ có .srt, chưa tải Whisper) hoặc caption
  // hỏng ⇒ ĐỐT phụ đề câu vào hình (PHU_DE_DOC) — TikTok không hiện phụ đề mềm, không có chữ là mất người xem tắt tiếng.
  const coMocTu = c.duAn.chuoi.some((x) => !x.tat && (nl.tu.get(x.nguon)?.length ?? 0) > 0);
  const cach = cachChuViral(coMocTu, c.cauVi.length);
  const rc = cach === 'caption' ? await cong(cfg.caption.cong, cfg.caption.cong === 'phu_de_dong' ? { kieu: cfg.caption.kieu, nen: true } : { kieu: cfg.caption.kieu }, c) : null;
  if (rc) buoc.push(`Caption ${cfg.caption.ten}: ${tomKq(rc)}`);
  if ((cach === 'phu-de' || rc?.loi) && c.cauVi.length) {
    const r = c.thucHien({ loai: 'datPhuDe', thayDoi: PHU_DE_DOC });
    buoc.push(`Phụ đề câu đốt vào hình (chưa có mốc từng từ nên chưa có caption theo từ): ${r.loi ? `LỖI ${r.loi}` : `${c.cauVi.length} câu, chữ có nền, trong vùng an toàn`}`);
    // Lower third (brand) ở góc dưới đè dải phụ đề ⇒ dời cả nhóm lên trên dải, trước dan_lai_khung / soát.
    const W = 1080, H = 1920;
    const tren = Math.min(...c.cauVi.map((x) => hopPhuDe(c.duAn.phuDe, x.chu, null, W, H)?.y0 ?? H)) / H;
    const ne = r.loi || tren >= 1 ? [] : lenhNeLowerThird(c.duAn, c.cauVi, tren, W / H, vungAnToanTiLe(W / H).y0);
    for (const l of ne) c.thucHien(l);
    if (ne.length) buoc.push(`Dời lower third lên trên dải phụ đề (${ne.length} lớp, giữ nguyên nhóm).`);
  } else if (cach === 'khong') buoc.push('Chưa có phụ đề nào — bản này không có chữ lời nói (tạo phụ đề bằng tao_phu_de rồi làm lại).');
  // 6 — Âm thanh: nhạc (mỗi bản một bài) + SFX + ducking + chuẩn hoá −14 LUFS.
  bao(`${cfg.ten}: nhạc + SFX…`);
  buoc.push(`Nhạc: ${tomKq(await cong('chon_nhac', { datNgay: true, seed: i + 1 }, c))}`);
  buoc.push(`SFX: ${tomKq(await cong('sfx_tu_dong', { mucDo: muc.sfx, seed: i + 1 }, c))}`);
  if (c.duAn.amPhu.some((a) => a.kieu !== 'sfx')) buoc.push(`Ducking: ${tomKq(await cong('ducking', {}, c))}`);
  c.thucHien({ loai: 'datAmThanh', giamNhacKhiNoi: true, chuanHoa: true });
  // 7 — Vùng an toàn nền tảng + né chồng, rồi soát dự án và sửa tự động những gì sửa được.
  bao(`${cfg.ten}: vùng an toàn + soát…`);
  await cong('dan_lai_khung', {}, c);
  const sc = await chaySoat(c, null, true);
  if (typeof sc !== 'string') {
    const sd = sc.loi.filter((l) => l.sua.length).length;
    if (sd) buoc.push(`Soát dự án: ${tomKq(await suaLoiSoat(c, null))}`);
    const con = (ketQuaSoat?.loi ?? []).filter((l) => l.muc === 'loi');
    buoc.push(`Soát dự án: ${sc.loi.length} mục (${sd} sửa tự động)${con.length ? `, còn ${con.length} lỗi cần người quyết: ${con.map((l) => l.moTa).slice(0, 3).join('; ')}` : ''}.`);
  }
  // 8 — Điểm + lưu.
  const d = c.duAn;
  const tong = tongDaiChuoi(d.chuoi);
  const tu = tuTrenTimeline(d.chuoi, (x) => nl.tu.get(x));
  const diem = diemGiuChan(doBanDung(d, tu, c.cauVi, tong), nt);
  const luu = await window.ctlt.luuDuAn(mc.mucId, d);
  if (!luu.ok) return luu.loi ?? 'Không lưu được dự án mục con.';
  if (c.loiLenh.length) buoc.push(`Lệnh bị từ chối: ${c.loiLenh.slice(0, 4).join('; ')}`);
  const du = chuDangDuPhong(hook, kh.cauChinh.map((x) => x.chu).join(' '), nt);
  return {
    ma: nt, mucId: mc.mucId, tong: tron(tong), hook, diem, buoc,
    tieuDe: chu.tieuDe?.trim() || du.tieuDe, moTa: chu.moTa?.trim() || du.moTa, hashtag: chu.hashtag?.length ? chu.hashtag : du.hashtag,
    tep: null, soat: null, moc: [tron(Math.min(1.2, tong / 4)), tron(tong * 0.45), tron(tong * 0.8)],
  };
}

/** Chữ đăng AI đưa cho một nền tảng: `tieuDe` có thể là chuỗi (chung) hoặc {tiktok, reels, shorts}. */
function chuCua(o: Record<string, unknown>, nt: NenTangViral): { tieuDe?: string; moTa?: string; hashtag?: string[] } {
  const lay = (v: unknown): unknown => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>)[nt] : v);
  const td = lay(o.tieuDe);
  const mt = lay(o.moTa);
  const ht = lay(o.hashtag);
  return {
    ...(typeof td === 'string' ? { tieuDe: td.slice(0, 150) } : {}),
    ...(typeof mt === 'string' ? { moTa: mt.slice(0, 2000) } : {}),
    ...(Array.isArray(ht) ? { hashtag: ht.filter((x): x is string => typeof x === 'string').slice(0, 15).map((x) => (x.startsWith('#') ? x : `#${x}`)) } : {}),
  };
}

const tomBan = (b: BanViral) => ({
  nenTang: NEN_TANG_VIRAL[b.ma].ten, ma: b.ma, mucCon: b.mucId, giay: b.tong, diemUocLuong: b.diem.tong,
  thanhPhan: b.diem.thanhPhan.map((x) => `${x.ten} ${x.diem}/${x.toiDa} (${x.giaTri})`), hook: b.hook ? { chu: b.hook.chu, cau: b.hook.cau, a: b.hook.a, b: b.hook.b, nguon: b.hook.nguon } : null,
  tieuDe: b.tieuDe, hashtag: b.hashtag, tep: b.tep, soat: b.soat ? `${b.soat.soLoi} lỗi, ${b.soat.soCanhBao} cảnh báo` : 'chưa soát tệp', buoc: b.buoc,
});

async function tao(o: Record<string, unknown>, n: NguCanhTroLy): Promise<KetQua> {
  if (!n.duAn.chuoi.length) return { loi: 'Bản dựng chưa có clip nào.' };
  // Lời của video chính: thiếu thì chép (Whisper trên máy) và đợi — dùng lại chuan_bi_nguon.
  if (!(await window.ctlt.docMocTu(n.mucId))?.length) {
    bao('Chép lời (Whisper)…');
    const r = await cong('chuan_bi_nguon', { cho: true }, n);
    if (r.loi) return { loi: `Chưa có lời để chọn hook: ${r.loi}` };
  }
  // Mục lồng tiếng có phụ đề dịch (.srt) nhưng KHÔNG có mốc từng từ ⇒ chuan_bi_nguon coi là "đã có lời", còn caption /
  // cắt từ đệm cần mốc từ ⇒ chạy tao_phu_de (Whisper trên máy, chạy nền) rồi đợi tệp mốc từ xuất hiện.
  // Không lấy được (chưa tải model Whisper, quá lâu…) ⇒ VẪN dựng 3 bản với phụ đề thường, chỉ thiếu caption theo từng từ
  // + cắt từ đệm — báo rõ lý do + cách bật, không chặn cả lượt.
  let thieuMocTu: string | null = null;
  if (!(await window.ctlt.docMocTu(n.mucId))?.length) {
    bao('Lấy mốc từng từ (Whisper)…');
    const r = await cong('tao_phu_de', {}, n);
    if (r.loi) thieuMocTu = r.loi;
    else {
      const han = Date.now() + 15 * 60 * 1000;
      while (!(await window.ctlt.docMocTu(n.mucId))?.length) {
        if (Date.now() > han) { thieuMocTu = 'Whisper chưa xong sau 15 phút.'; break; }
        await ngu(3000);
      }
    }
  }
  const nl = await docNguonLoi(n.duAn, n.mucId);
  const kh = lapKeHoach(o, n.duAn, nl);
  if (typeof kh === 'string') return { loi: kh };
  if (o.chiDeXuat === true) {
    return {
      ketQua: {
        chiDeXuat: true, mucDo: kh.mucDo, nenTang: kh.nenTang.map((x) => NEN_TANG_VIRAL[x].ten),
        hookUngVien: chonHook(kh.cauChinh, 6, khucChinh(n.duAn)).map((h) => ({ a: h.a, b: h.b, chu: h.chu, cau: h.cau, diem: h.diem, ly: h.ly })),
        loi: kh.cauChinh.slice(0, 120).map((c) => `${tron(c.batDau)}-${tron(c.ketThuc)} ${c.chu}`),
        keHoach: kh.nenTang.map((x, i) => ({ nenTang: NEN_TANG_VIRAL[x].ten, hook: kh.hook[i % Math.max(1, kh.hook.length)]?.cau ?? null, caption: NEN_TANG_VIRAL[x].caption.ten, doDai: NEN_TANG_VIRAL[x].doDai })),
        ghiChu: 'CHƯA dựng. Chọn 3 câu hook (a, b theo "loi"; chu ≤ 6 từ) + tiêu đề rồi gọi lam_viral { hook: [...], tieuDe: {tiktok, reels, shorts} }. Bỏ trống = máy tự chọn theo heuristic.',
      },
    };
  }
  const tv = await window.ctlt.thuVien();
  const thoiLuong = tv.find((x) => x.id === n.mucId)?.thoiLuong || Infinity;
  const cu = await window.ctlt.viralDoc(n.mucId);
  const giuSoat = ketQuaSoat;
  const t0 = performance.now();
  const buocNen: string[] = [];
  const ban: BanViral[] = [];
  const loi: string[] = [];
  try {
    const nen = await dungNen(n, kh, nl, thoiLuong, buocNen);
    for (const [i, nt] of kh.nenTang.entries()) {
      const r = await dungBan(n, nt, i, nen, kh, nl, thoiLuong, cu?.ban.find((b) => b.ma === nt), chuCua(o, nt));
      if (typeof r === 'string') loi.push(`${NEN_TANG_VIRAL[nt].ten}: ${r}`);
      else { r.buoc.unshift(...buocNen); ban.push(r); }
    }
  } finally { datKetQuaSoat(giuSoat); }
  if (!ban.length) return { loi: loi.join('; ') || 'Không dựng được bản nào.' };
  // Bản của lần trước cho nền tảng không làm lại lần này thì giữ.
  const giu = (cu?.ban ?? []).filter((b) => !ban.some((x) => x.ma === b.ma));
  const bo: BoViral = { phienBan: 1, taoLuc: new Date().toISOString(), mucDo: kh.mucDo, nguonHook: kh.hook.some((h) => h.nguon === 'ai') ? 'ai' : 'heuristic', ban: [...ban, ...giu].sort((p, q) => DS_NEN_TANG_VIRAL.indexOf(p.ma) - DS_NEN_TANG_VIRAL.indexOf(q.ma)) };
  const g = await window.ctlt.viralGhi(n.mucId, bo);
  if (!g.ok) loi.push(g.loi ?? 'Không lưu được viral.json.');
  window.dispatchEvent(new CustomEvent(SU_KIEN_VIRAL));
  window.dispatchEvent(new CustomEvent('ctlt-thu-vien-doi'));
  const giay = tron((performance.now() - t0) / 1000, 1);
  let xuat: KetQua | null = null;
  if (o.xuat === true) xuat = await xuatBan({ ma: ban.map((b) => b.ma), cho: o.cho }, n);
  return {
    ketQua: {
      daDung: ban.length, giayDung: giay, nhanDiem: NHAN_DIEM, congThuc: CONG_THUC_DIEM, ban: (await window.ctlt.viralDoc(n.mucId))?.ban.filter((b) => ban.some((x) => x.ma === b.ma)).map(tomBan) ?? ban.map(tomBan),
      ...(loi.length ? { loi } : {}), ...(xuat ? { xuat: xuat.loi ?? xuat.ketQua } : {}),
      ...(thieuMocTu ? { canhBao: canhBaoThieuMocTu(n.cauVi.length, thieuMocTu) } : {}),
      ghiChu: `Bản dựng gốc KHÔNG đổi — mỗi phiên bản là một mục con trong thư viện ("… · Viral TikTok"…), xem ở thẻ Trợ lý AI › Làm cho viral. Điểm là ƯỚC LƯỢNG heuristic (công thức ở congThuc), không phải dự đoán chính xác. ${o.xuat === true ? '' : 'Người dùng chọn bản rồi bấm Xuất / Đưa vào hàng đăng (hoặc lam_viral {hanhDong: "xuat" | "hang_dang", ma}).'} KHÔNG tự đăng: hàng đợi chờ người dùng bấm Duyệt.`,
    },
  };
}

// ── Xuất + soát tệp ────────────────────────────────────────────────────────────

const chonMa = (v: unknown, bo: BoViral): BanViral[] => {
  const ds = (Array.isArray(v) ? v : typeof v === 'string' ? [v] : []).filter((x): x is string => typeof x === 'string');
  return ds.length ? bo.ban.filter((b) => ds.includes(b.ma)) : bo.ban;
};

/** Ngữ cảnh ảo cho một mục con (đọc dự án đã lưu). */
async function nguCanhCon(n: NguCanhTroLy, b: BanViral): Promise<NguCanhAo | string> {
  const md = await window.ctlt.docDuAn(b.mucId);
  if (!md.duAn) return `Không mở được mục con "${b.mucId}" (đã xoá khỏi thư viện?).`;
  const nl = await docNguonLoi(md.duAn, b.mucId);
  return nguCanhAo(b.mucId, md.duAn, n, nl, md.thoiLuong || Infinity);
}

async function banXuat(c: NguCanhAo, b: BanViral): Promise<BanXuatRieng> {
  const d = c.duAn;
  let cauGoc: CauTg[] = [];
  if (d.phuDe.bat) {
    const goc = new Map<string, CauTg[]>();
    for (const x of new Set(d.chuoi.map((y) => y.nguon))) { const s = await window.ctlt.docPhuDe(x || c.mucId, 'goc'); if (s) goc.set(x, docSrt(s)); }
    cauGoc = cauTheoChuoi(d.chuoi, (x) => goc.get(x));
  }
  return { nhan: NEN_TANG_VIRAL[b.ma].nhan, duAn: d, tong: tongDaiChuoi(d.chuoi), cauVi: d.phuDe.bat ? c.cauVi : [], cauGoc, mucId: b.mucId };
}

/** Xuất các bản (vào thư mục mục con), đợi xong; trả tên tệp theo thứ tự. */
async function xuatVaCho(n: NguCanhTroLy, ds: Array<{ c: NguCanhAo; b: BanViral }>): Promise<Array<string | null> | string> {
  const m = await tl();
  if (m.trangThaiXuatAi.dang) return 'Đang có bản xuất chạy — đợi xong (trang_thai_xuat) rồi gọi lại.';
  const ban = await Promise.all(ds.map((x) => banXuat(x.c, x.b)));
  m.trangThaiXuatAi.dang = true;
  m.trangThaiXuatAi.ban = [];
  window.dispatchEvent(new CustomEvent('ctlt-mo-xuat', { detail: { mucId: n.mucId, tuXuat: true, preset: [], ban } }));
  const han = Date.now() + 25 * 60 * 1000;
  while (m.trangThaiXuatAi.dang && Date.now() < han) await ngu(1500);
  if (m.trangThaiXuatAi.dang) return 'Xuất quá lâu — xem trang_thai_xuat.';
  return ds.map((_, i) => m.trangThaiXuatAi.ban[i]?.tep ?? null);
}

/**
 * Sửa mục con theo kết quả soát tệp xuất. Khác "sửa hết" của Soát ở hai chỗ, vì bản viral là video NÓI:
 *  • khung đen/tối (cảnh nguồn tối, lời vẫn chạy) ⇒ PHỦ B-roll lên đoạn đó, không cắt (cắt là mất chữ đang nói);
 *  • đỉnh vỡ khi chuẩn hoá ĐÃ bật (sửa của Soát lặp vô ích) ⇒ hạ SFX chồng lên chỗ vỡ còn 60 %.
 * Lỗi khác đi đúng đường suaLoiSoat. Trả danh sách việc đã làm (rỗng ⇒ không cần xuất lại).
 */
async function suaSauSoat(c: NguCanhAo, loi: LoiSoat[]): Promise<string[]> {
  const ra: string[] = [];
  const den = loi.filter((l) => l.loai === 'khung-den' && l.t !== null && l.den !== undefined);
  const kho = c.kho.filter((m) => m.loai === 'video-stock');
  const daDung = new Set(c.duAn.videoPhu.map((v) => v.khoId).filter(Boolean));
  for (const l of den) {
    const t0 = Math.max(0, (l.t ?? 0) - 0.15);
    const dai = Math.max(1.2, (l.den ?? 0) - (l.t ?? 0) + 0.3);
    const cau = c.cauVi.find((y) => y.batDau <= (l.t ?? 0) + 0.3 && (l.t ?? 0) < y.ketThuc);
    const q = cau ? tuKhoaBRoll(cau.chu) : '';
    const m = (q ? chonMucTheoMoTa(kho.filter((x) => !daDung.has(x.id)), q, ['video-stock']) : null) ?? kho.find((x) => !daDung.has(x.id)) ?? kho[0];
    if (!m) break;
    const r = await themVideoStock(m, { batDau: tron(t0), dai: tron(dai), a: 1 }, c, 'viral');
    if (r.loi) continue;
    daDung.add(m.id);
    ra.push(`phủ B-roll “${m.tenVi}” lên đoạn tối ${tron(l.t ?? 0, 1)}–${tron(l.den ?? 0, 1)} s`);
  }
  const daChuanHoa = c.duAn.amThanh.chuanHoa;
  const vo = daChuanHoa ? loi.filter((l) => l.loai === 'dinh-vo' && l.t !== null) : [];
  const haSfx = new Set<string>();
  for (const l of vo) {
    for (const a of c.duAn.amPhu) {
      if (a.kieu !== 'sfx' || haSfx.has(a.id)) continue;
      const het = a.ketThuc ?? a.batDau + 2;
      if (a.batDau > (l.t ?? 0) + 0.5 || het < (l.t ?? 0) - 1.5) continue;
      const r = c.thucHien({ loai: 'suaAmPhu', id: a.id, thayDoi: { amLuong: tron(a.amLuong * 0.6, 2) } }, 'viral');
      if (!r.loi) { haSfx.add(a.id); ra.push(`hạ SFX “${a.ten}” còn 60 % (đỉnh vỡ ở ${tron(l.t ?? 0, 1)} s)`); }
    }
  }
  const ma = loi.filter((l) => l.sua.length && l.loai !== 'khung-den' && !(l.loai === 'dinh-vo' && daChuanHoa)).map((l) => l.ma);
  if (ma.length) {
    const r = await suaLoiSoat(c, ma);
    ra.push(`Soát tự sửa: ${tomKq(r)}`);
  }
  return ra;
}

async function xuatBan(o: Record<string, unknown>, n: NguCanhTroLy): Promise<KetQua> {
  const bo = await window.ctlt.viralDoc(n.mucId);
  if (!bo) return { loi: 'Chưa có bộ viral — gọi lam_viral {} trước.' };
  const chon = chonMa(o.ma, bo);
  if (!chon.length) return { loi: `Không có bản ${String(o.ma)} — đang có: ${bo.ban.map((b) => b.ma).join(', ')}.` };
  const ds: Array<{ c: NguCanhAo; b: BanViral }> = [];
  for (const b of chon) { const c = await nguCanhCon(n, b); if (typeof c === 'string') return { loi: c }; ds.push({ c, b }); }
  bao(`Xuất ${ds.length} bản…`);
  const tep = await xuatVaCho(n, ds);
  if (typeof tep === 'string') return { loi: tep };
  // Soát từng tệp; lỗi sửa được ⇒ sửa dự án mục con + xuất lại MỘT lần.
  const giuSoat = ketQuaSoat;
  const kq: unknown[] = [];
  const lai: Array<{ c: NguCanhAo; b: BanViral; i: number }> = [];
  try {
    for (const [i, x] of ds.entries()) {
      const t = tep[i];
      if (!t) { kq.push({ nenTang: x.b.ma, loi: 'Xuất lỗi.' }); continue; }
      x.b.tep = t;
      bao(`Soát ${NEN_TANG_VIRAL[x.b.ma].ten}…`);
      const s = await chaySoat(x.c, t, false);
      if (typeof s === 'string') { kq.push({ nenTang: x.b.ma, tep: t, loiSoat: s }); continue; }
      const sua = o.suaTuDong !== false ? await suaSauSoat(x.c, s.loi) : [];
      if (sua.length) {
        x.b.buoc = [...x.b.buoc.filter((y) => !y.startsWith('Sau soát:')), `Sau soát: ${sua.join('; ')}`];
        // Điểm theo bản dựng SAU khi sửa (B-roll phủ thêm, độ dài đổi nếu có cắt).
        const nl = await docNguonLoi(x.c.duAn, x.b.mucId);
        const d = x.c.duAn;
        const tg = tongDaiChuoi(d.chuoi);
        x.b.diem = diemGiuChan(doBanDung(d, tuTrenTimeline(d.chuoi, (y) => nl.tu.get(y)), x.c.cauVi, tg), x.b.ma);
        x.b.tong = tron(tg);
        const l2 = await window.ctlt.luuDuAn(x.b.mucId, x.c.duAn);
        if (l2.ok) lai.push({ ...x, i });
      }
      x.b.soat = { tep: t, soLoi: s.loi.filter((l) => l.muc === 'loi').length, soCanhBao: s.loi.filter((l) => l.muc !== 'loi').length, luc: Date.now(), loi: s.loi.map((l) => `${l.muc === 'loi' ? 'LỖI' : 'cảnh báo'} ${l.moTa}`).slice(0, 20) };
      kq.push({ nenTang: x.b.ma, tep: t, soLoi: x.b.soat.soLoi, soCanhBao: x.b.soat.soCanhBao, suaTuDong: sua.length });
    }
    if (lai.length) {
      bao(`Xuất lại ${lai.length} bản sau khi sửa…`);
      const t2 = await xuatVaCho(n, lai);
      if (typeof t2 !== 'string') {
        for (const [k, x] of lai.entries()) {
          const t = t2[k];
          if (!t) continue;
          x.b.tep = t;
          const s = await chaySoat(x.c, t, false);
          if (typeof s !== 'string') x.b.soat = { tep: t, soLoi: s.loi.filter((l) => l.muc === 'loi').length, soCanhBao: s.loi.filter((l) => l.muc !== 'loi').length, luc: Date.now(), loi: s.loi.map((l) => `${l.muc === 'loi' ? 'LỖI' : 'cảnh báo'} ${l.moTa}`).slice(0, 20) };
          kq[x.i] = { ...(kq[x.i] as object), xuatLai: t, soLoiSauSua: x.b.soat?.soLoi, soCanhBaoSauSua: x.b.soat?.soCanhBao };
        }
      }
    }
  } finally { datKetQuaSoat(giuSoat); }
  await window.ctlt.viralGhi(n.mucId, { ...bo, ban: bo.ban.map((b) => chon.find((x) => x.ma === b.ma) ?? b) });
  window.dispatchEvent(new CustomEvent(SU_KIEN_VIRAL));
  return { ketQua: { ban: kq, ghiChu: 'Tệp nằm trong thư mục mục con. Muốn đăng: lam_viral {hanhDong: "hang_dang", ma} — vào hàng đợi ở trạng thái CHỜ DUYỆT, người dùng tự bấm Duyệt.' } };
}

// ── Đưa vào hàng đợi đăng bài (đợt N) — KHÔNG duyệt, KHÔNG đăng ──────────────────

async function hangDang(o: Record<string, unknown>, n: NguCanhTroLy): Promise<KetQua> {
  let bo = await window.ctlt.viralDoc(n.mucId);
  if (!bo) return { loi: 'Chưa có bộ viral — gọi lam_viral {} trước.' };
  const chon = chonMa(o.ma, bo);
  if (!chon.length) return { loi: 'Chọn ma = tiktok | reels | shorts.' };
  if (chon.some((b) => !b.tep)) {
    const x = await xuatBan({ ma: chon.filter((b) => !b.tep).map((b) => b.ma) }, n);
    if (x.loi) return x;
    bo = (await window.ctlt.viralDoc(n.mucId)) ?? bo;
  }
  const ra: string[] = [];
  for (const b0 of chonMa(o.ma, bo)) {
    if (!b0.tep) { ra.push(`${NEN_TANG_VIRAL[b0.ma].ten}: chưa có bản xuất.`); continue; }
    const r = await window.ctlt.dangBai.themBanXuat([{ mucId: b0.mucId, tep: b0.tep }]);
    if (!r.ok) { ra.push(`${NEN_TANG_VIRAL[b0.ma].ten}: ${r.loi ?? 'không thêm được'}`); continue; }
    const tt = await window.ctlt.dangBai.ds();
    const bai = tt.bai.filter((x) => x.mucId === b0.mucId && x.tep === b0.tep).sort((p, q) => q.taoLuc - p.taoLuc)[0];
    if (bai) {
      const cfg = NEN_TANG_VIRAL[b0.ma];
      const nenTang = Object.fromEntries(NEN_TANG.map((nt: NenTang) => [nt, cfg.dangLen.includes(nt)
        ? { bat: true, noiDung: { tieuDe: b0.tieuDe, moTa: b0.moTa, hashtag: b0.hashtag } } : { bat: false }]));
      const s = await window.ctlt.dangBai.sua(bai.id, { tenHienThi: `${b0.tieuDe || cfg.nhan}`.slice(0, 120), nenTang });
      ra.push(`${cfg.ten}: đã vào hàng đợi (${cfg.dangLen.join(' + ')}) — CHỜ DUYỆT${s.ok ? '' : ` (sửa nháp lỗi: ${s.loi})`}.`);
    } else ra.push(`${NEN_TANG_VIRAL[b0.ma].ten}: ${r.trung ? 'đã có trong hàng đợi.' : 'đã thêm.'}`);
  }
  return { ketQua: { ban: ra, ghiChu: 'Không bài nào lên mạng khi người dùng chưa bấm Duyệt ở trang Lịch đăng (đặt giờ đăng ở đó).' } };
}

const lamViral: XuLyCongCu = async (o, n) => {
  const viec = o.hanhDong === 'doc' || o.hanhDong === 'xuat' || o.hanhDong === 'hang_dang' || o.hanhDong === 'xoa' ? o.hanhDong : 'tao';
  if (viec === 'doc') {
    const bo = await window.ctlt.viralDoc(n.mucId);
    return { ketQua: bo ? { taoLuc: bo.taoLuc, mucDo: bo.mucDo, nhanDiem: NHAN_DIEM, congThuc: CONG_THUC_DIEM, ban: bo.ban.map(tomBan) } : 'Chưa có bộ viral cho dự án này — gọi lam_viral {}.' };
  }
  if (viec === 'xoa') { const r = await window.ctlt.viralGhi(n.mucId, null); window.dispatchEvent(new CustomEvent(SU_KIEN_VIRAL)); return r.ok ? { ketQua: 'Đã bỏ bộ viral khỏi dự án (các mục con vẫn ở thư viện — xoá tay nếu không cần).' } : { loi: r.loi ?? 'Không xoá được.' }; }
  if (tienDoViral.dang) return { loi: `Đang làm viral (${tienDoViral.buoc}) — đợi xong.` };
  Object.assign(tienDoViral, { dang: true, buoc: 'Bắt đầu', mucId: n.mucId, loi: null });
  window.dispatchEvent(new CustomEvent(SU_KIEN_VIRAL));
  try {
    const r = viec === 'xuat' ? await xuatBan(o, n) : viec === 'hang_dang' ? await hangDang(o, n) : await tao(o, n);
    tienDoViral.loi = r.loi ?? null;
    return r;
  } catch (e) {
    tienDoViral.loi = (e as Error).message;
    return { loi: tienDoViral.loi };
  } finally {
    Object.assign(tienDoViral, { dang: false, buoc: '' });
    window.dispatchEvent(new CustomEvent(SU_KIEN_VIRAL));
  }
};

export const CONG_CU_VIRAL: Record<string, XuLyCongCu> = { lam_viral: lamViral };
