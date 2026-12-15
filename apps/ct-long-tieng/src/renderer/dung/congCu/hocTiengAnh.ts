/**
 * Đợt I5 — "Công cụ video học tiếng Anh" cho Trợ lý + bảng "Học tiếng Anh" (cùng một đường, cùng ⌘Z):
 *
 *  - phu_de_song_ngu  doc (câu EN + bản dịch, từ vựng, kiểu) · ghi {vi} · dich (Claude Code trên máy dịch hộ) ·
 *                     dung (dựng lớp "Song ngữ EN/VI n" + thẻ "Từ mới n"; kieu đổi font/cỡ/màu từng dòng) · xoa ·
 *                     xuat {dinhDang srt|vtt, ngon ca-hai|en|vi}
 *  - danh_dau_tu      {tu, nghia, ipa?} / {ds:[…]} / {tu, xoa:true} / {goiY: n} (AI chọn từ đáng học) — tự dựng lại lớp
 *  - xuat_tu_vung     {dinhDang csv|anki} ⇒ tệp cạnh video (từ, IPA, nghĩa, câu ví dụ, mốc)
 *  - cham_phat_am     {kichBan?, tu?, den?} ⇒ Whisper chép bản thu (không prompt, temperature 0) ⇒ căn hàng với kịch
 *                     bản ⇒ điểm % theo câu + cả bài, từ sai / thiếu / nghi, ngập ngừng — lưu để bảng tô màu.
 *
 * Dữ liệu học: `hoc-tieng-anh.json` của MỤC (nguồn) — câu tiếng Anh lấy từ phụ đề Whisper `.en.srt` của mục đó.
 */
import { cauTheoChuoi } from '../../../shared/chuoi';
import { chamPhatAm, tomTatCham } from '../../../shared/chamPhatAm';
import { tiLeKhung, type CauTg, type DuAn } from '../../../shared/duAn';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { tuTrenTimeline } from '../../../shared/phuDeDong';
import {
  chuanHoaKieuSongNgu, chuanHoaTuVung, dongBoCau, hocAnhMoi, lenhSongNgu, SU_KIEN_HOC_ANH, TEN_LOP_EN, TEN_LOP_THE, TEN_LOP_VI, themTuVung,
  vatCanDuoi, xuatPhuDeSongNgu, xuatTuVung, type CauSongNgu, type HocTiengAnh, type NgonXuat, type TuVung,
} from '../../../shared/songNgu';
import { docSrt } from '../../../shared/srt';
import type { NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';

type Kq = { ketQua?: unknown; loi?: string };

const tl = () => import('../troLyCongCu');
const luotDangChay = (m: object): string | null => (m as { layLuotGop?: () => string | null }).layLuotGop?.() ?? null;
const baoDoi = (): void => { window.dispatchEvent(new CustomEvent(SU_KIEN_HOC_ANH)); };
const tron = (x: number) => Math.round(x * 100) / 100;

/** Câu tiếng Anh của một mục từ phụ đề Whisper (`.en.srt` = vai "gốc"; mục chỉ có một bản chép thì lấy bản đó). */
async function cauEnCua(id: string): Promise<Array<{ a: number; b: number; en: string }> | null> {
  const s = (await window.ctlt.docPhuDe(id, 'goc')) ?? null;
  if (!s) return null;
  return docSrt(s).map((c) => ({ a: c.batDau, b: c.ketThuc, en: c.chu.replace(/\s*\n\s*/g, ' ').trim() })).filter((c) => c.en);
}

/** Dữ liệu học của mục, câu đồng bộ với phụ đề tiếng Anh hiện tại (giữ bản dịch câu không đổi). Không có phụ đề EN ⇒ null. */
export async function docHocAnhMuc(id: string): Promise<{ d: HocTiengAnh; coPhuDeEn: boolean }> {
  const d = (await window.ctlt.hocAnhDoc(id)) ?? hocAnhMoi();
  const en = await cauEnCua(id);
  if (en?.length) d.cau = dongBoCau(d.cau, en);
  return { d, coPhuDeEn: !!en?.length };
}

async function ghi(id: string, d: HocTiengAnh): Promise<string | null> {
  const r = await window.ctlt.hocAnhGhi(id, d);
  baoDoi();
  return r.ok ? null : r.loi ?? 'Không lưu được dữ liệu học.';
}

const maMuc = (nguon: unknown, n: NguCanhTroLy): string => (typeof nguon === 'string' && nguon ? nguon : n.mucId);

/** Tỉ lệ khung xuất (khung gốc ⇒ đo video đang hiện trong khung xem). */
function tiLe(d: DuAn): number {
  const v = document.querySelector('video');
  return tiLeKhung(d.xuat.khung, v?.videoWidth ?? 0, v?.videoHeight ?? 0);
}

/** Câu (giây dựng) của mọi nguồn trong bản dựng có dữ liệu học / phụ đề EN. */
async function cauTrenTimeline(n: NguCanhTroLy): Promise<{ cau: CauSongNgu[]; thieu: string[] }> {
  const nguon = [...new Set(n.duAn.chuoi.map((c) => c.nguon))];
  const theo = new Map<string, CauSongNgu[]>();
  const thieu: string[] = [];
  for (const x of nguon) {
    const { d, coPhuDeEn } = await docHocAnhMuc(x || n.mucId);
    if (coPhuDeEn && d.cau.length) theo.set(x, d.cau); else thieu.push(x || '(video chính)');
  }
  // Mã câu = "nguồn#chỉ số" ⇒ đổi về câu song ngữ sau khi cauTheoChuoi đặt lên timeline.
  const tg = cauTheoChuoi(n.duAn.chuoi, (x): CauTg[] | undefined => theo.get(x)?.map((c, i) => ({ batDau: c.a, ketThuc: c.b, chu: `${x}#${i}` })));
  const cau = tg.flatMap((c) => {
    const k = c.chu.lastIndexOf('#');
    const g = theo.get(c.chu.slice(0, k))?.[Number(c.chu.slice(k + 1))];
    return g ? [{ a: c.batDau, b: c.ketThuc, en: g.en, vi: g.vi }] : [];
  });
  return { cau, thieu };
}

/** Xoá lớp song ngữ / thẻ từ cũ rồi dựng lại theo dữ liệu hiện tại. Cả việc là MỘT bước ⌘Z. */
async function dungLop(n: NguCanhTroLy, d: HocTiengAnh): Promise<Kq> {
  const { cau, thieu } = await cauTrenTimeline(n);
  if (!cau.length) return { loi: `Chưa có phụ đề tiếng Anh trên timeline — gọi tao_phu_de {ngonNgu: "en"} cho: ${thieu.join(', ') || '(video chính)'} rồi đợi xong.` };
  const tuMap = new Map<string, Array<{ a: number; b: number; w: string }>>();
  for (const x of new Set(n.duAn.chuoi.map((c) => c.nguon))) { const v = await window.ctlt.docMocTu(x || n.mucId); if (v?.length) tuMap.set(x, v); }
  const tu = tuTrenTimeline(n.duAn.chuoi, (x) => tuMap.get(x));
  const tk = tiLe(n.duAn);
  const r = lenhSongNgu({ cau, tu, tuVung: d.tuVung, kieu: d.kieu, tiLe: tk, vatCan: vatCanDuoi(n.duAn.lop as unknown as Array<Record<string, unknown>>, tk) });
  const m = await tl();
  const gop = luotDangChay(m) ?? `${TIEN_TO_LUOT}song-ngu-${Date.now()}`;
  for (const l of n.duAn.lop) if (l.ten.startsWith(TEN_LOP_EN) || l.ten.startsWith(TEN_LOP_VI) || l.ten.startsWith(TEN_LOP_THE)) n.thucHien({ loai: 'xoaLop', id: l.id }, gop);
  let loi = 0;
  for (const x of r.lop) {
    const k = n.thucHien(x.lenh, gop);
    if (k.idMoi) n.thucHien({ loai: 'suaLop', id: k.idMoi, thayDoi: { ten: x.ten } }, gop); else loi += 1;
  }
  if (n.duAn.phuDe.bat) n.thucHien({ loai: 'datPhuDe', thayDoi: { bat: false } }, gop);
  const thieuVi = cau.filter((c) => !c.vi).length;
  return {
    ketQua: {
      soCau: r.soCau, soThe: r.soThe, soTuTo: r.soTuTo, ...(loi ? { loiLenh: loi } : {}),
      ghiChu: [
        `Đã dựng ${r.soCau} câu song ngữ${d.kieu.hienVi ? '' : ' (chỉ dòng tiếng Anh)'} + ${r.soThe} thẻ từ mới (${r.soTuTo} lần tô màu từ vựng). Phụ đề đốt thường đã tắt để khỏi trùng.`,
        thieuVi && d.kieu.hienVi ? `${thieuVi} câu CHƯA có bản dịch — phu_de_song_ngu {hanhDong:"doc"} rồi ghi {hanhDong:"ghi", vi:[{i, vi}]} và dựng lại.` : '',
        !tu.length && r.soThe ? 'Không có mốc từng từ ⇒ thẻ từ hiện ở đầu câu (chạy tao_phu_de để có mốc từ).' : '',
        thieu.length ? `Nguồn chưa có phụ đề tiếng Anh: ${thieu.join(', ')}.` : '',
      ].filter(Boolean).join(' '),
    },
  };
}

const coLopSongNgu = (d: DuAn) => d.lop.some((l) => l.ten.startsWith(TEN_LOP_EN));

async function phuDeSongNgu(o: Record<string, unknown>, n: NguCanhTroLy): Promise<Kq> {
  const hd = typeof o.hanhDong === 'string' ? o.hanhDong : 'doc';
  const id = maMuc(o.nguon, n);
  const { d, coPhuDeEn } = await docHocAnhMuc(id);
  if (o.kieu && typeof o.kieu === 'object') d.kieu = chuanHoaKieuSongNgu(o.kieu, d.kieu);
  if (hd === 'doc') {
    if (!coPhuDeEn) return { loi: 'Mục chưa có phụ đề tiếng Anh — gọi tao_phu_de {ngonNgu: "en"} rồi đợi xong.' };
    return { ketQua: { cau: d.cau.map((c, i) => ({ i, a: tron(c.a), b: tron(c.b), en: c.en, vi: c.vi })), tuVung: d.tuVung, kieu: d.kieu, ghiChu: 'Dịch các câu còn vi rỗng rồi gọi {hanhDong:"ghi", vi:[{i, vi}]}; sau đó {hanhDong:"dung"}.' } };
  }
  if (hd === 'ghi' || hd === 'dich') {
    if (!coPhuDeEn) return { loi: 'Mục chưa có phụ đề tiếng Anh.' };
    let dem = 0;
    if (hd === 'dich') {
      const can = d.cau.map((c, i) => ({ c, i })).filter((x) => o.tatCa === true || !x.c.vi);
      for (let k = 0; k < can.length; k += 60) {
        const lo = can.slice(k, k + 60);
        const r = await window.ctlt.hocAnhAi('dich', { cau: lo.map((x) => x.c.en), ngCanh: typeof o.ngCanh === 'string' ? o.ngCanh : undefined });
        if (!r.ok) { if (dem) await ghi(id, d); return { loi: `${r.loi ?? 'Không dịch được.'}${dem ? ` (đã dịch ${dem} câu)` : ''}` }; }
        const ds = Array.isArray(r.ketQua) ? r.ketQua : [];
        if (ds.length !== lo.length) return { loi: `AI trả ${ds.length}/${lo.length} câu — thử lại.` };
        lo.forEach((x, j) => { if (typeof ds[j] === 'string' && ds[j].trim()) { d.cau[x.i].vi = String(ds[j]).trim().slice(0, 600); dem += 1; } });
      }
    } else {
      const vi = Array.isArray(o.vi) ? o.vi : [];
      vi.forEach((x, j) => {
        const i = typeof x === 'string' ? j : x && typeof x === 'object' && typeof (x as { i?: unknown }).i === 'number' ? (x as { i: number }).i : -1;
        const s = typeof x === 'string' ? x : x && typeof x === 'object' ? (x as { vi?: unknown }).vi : null;
        if (i >= 0 && i < d.cau.length && typeof s === 'string') { d.cau[i].vi = s.trim().slice(0, 600); dem += 1; }
      });
      if (!dem && !o.kieu) return { loi: 'Cần vi: ["câu 0", "câu 1", …] hoặc [{i, vi}] (i theo phu_de_song_ngu doc).' };
    }
    const l = await ghi(id, d);
    if (l) return { loi: l };
    const thieu = d.cau.filter((c) => !c.vi).length;
    const dung = o.dung === true || (o.dung !== false && coLopSongNgu(n.duAn));
    const kq = dung ? await dungLop(n, d) : null;
    return { ketQua: { daGhi: dem, conThieu: thieu, ...(kq?.ketQua ? { dung: kq.ketQua } : kq?.loi ? { loiDung: kq.loi } : { ghiChu: 'Gọi {hanhDong:"dung"} để dựng lớp song ngữ.' }) } };
  }
  if (hd === 'dung') {
    if (o.kieu) { const l = await ghi(id, d); if (l) return { loi: l }; }
    return dungLop(n, d);
  }
  if (hd === 'xoa') {
    const m = await tl();
    const gop = luotDangChay(m) ?? `${TIEN_TO_LUOT}song-ngu-xoa-${Date.now()}`;
    const ds = n.duAn.lop.filter((l) => l.ten.startsWith(TEN_LOP_EN) || l.ten.startsWith(TEN_LOP_VI) || l.ten.startsWith(TEN_LOP_THE));
    for (const l of ds) n.thucHien({ loai: 'xoaLop', id: l.id }, gop);
    return { ketQua: `Đã xoá ${ds.length} lớp song ngữ / thẻ từ.` };
  }
  if (hd === 'xuat') {
    const dinhDang = o.dinhDang === 'vtt' ? 'vtt' : 'srt';
    const ngon = (o.ngon === 'en' || o.ngon === 'vi' ? o.ngon : 'ca-hai') as NgonXuat;
    const { cau } = await cauTrenTimeline(n);
    if (!cau.length) return { loi: 'Chưa có phụ đề tiếng Anh trên timeline.' };
    const ten = `${(n.tenNguon('') || n.mucId).replace(/^\d{4}-\d{2}-\d{2} /, '').slice(0, 80)} [${ngon === 'ca-hai' ? 'song ngữ' : ngon.toUpperCase()}].${dinhDang}`;
    const r = await window.ctlt.hocAnhTep(n.mucId, ten, xuatPhuDeSongNgu(cau, dinhDang, ngon));
    return r.ok ? { ketQua: { tep: r.ten, duong: r.duong, soCau: cau.length, ghiChu: 'Mốc theo bản dựng (đã cắt) — khớp bản xuất.' } } : { loi: r.loi ?? 'Không ghi được tệp.' };
  }
  return { loi: 'hanhDong: doc | ghi | dich | dung | xoa | xuat.' };
}

async function danhDauTu(o: Record<string, unknown>, n: NguCanhTroLy): Promise<Kq> {
  const { d } = await docHocAnhMuc(n.mucId);
  const bao: string[] = [];
  if (typeof o.goiY === 'number' || o.goiY === true) {
    const { cau } = await cauTrenTimeline(n);
    if (!cau.length) return { loi: 'Chưa có phụ đề tiếng Anh để chọn từ.' };
    const r = await window.ctlt.hocAnhAi('goi-y', { cau: cau.map((c) => c.en), soTu: typeof o.goiY === 'number' ? o.goiY : 8 });
    if (!r.ok) return { loi: r.loi ?? 'AI không gợi ý được.' };
    for (const x of Array.isArray(r.ketQua) ? r.ketQua : []) { const t = chuanHoaTuVung(x); if (t) { d.tuVung = themTuVung(d.tuVung, t); bao.push(t.tu); } }
  }
  const ds = Array.isArray(o.ds) ? o.ds : typeof o.tu === 'string' ? [o] : [];
  for (const x of ds.slice(0, 100)) {
    const r = x as Record<string, unknown>;
    if (r.xoa === true && typeof r.tu === 'string') {
      const k = r.tu.trim().toLowerCase();
      const truoc = d.tuVung.length;
      d.tuVung = d.tuVung.filter((y) => y.tu.toLowerCase() !== k);
      if (d.tuVung.length < truoc) bao.push(`bỏ "${r.tu}"`);
      continue;
    }
    let t = chuanHoaTuVung(r);
    if (!t) continue;
    if (!t.nghia && !d.tuVung.some((y) => y.tu.toLowerCase() === t!.tu.toLowerCase())) {
      // Không có nghĩa ⇒ nhờ AI tra đúng ngữ cảnh câu chứa từ.
      const c = d.cau.find((y) => y.en.toLowerCase().includes(t!.tu.toLowerCase()));
      const rr = await window.ctlt.hocAnhAi('tra-tu', { tu: t.tu, cau: c?.en ?? '' });
      const tt = rr.ok ? chuanHoaTuVung({ ...(rr.ketQua as object), tu: t.tu }) : null;
      if (tt) t = { ...tt, ipa: t.ipa ?? tt.ipa };
    }
    d.tuVung = themTuVung(d.tuVung, t);
    bao.push(t.tu);
  }
  if (!bao.length) return { loi: 'Cần {tu, nghia, ipa?} hoặc ds: [{tu, nghia, ipa?}] hoặc {tu, xoa: true} hoặc {goiY: số từ}.' };
  const l = await ghi(n.mucId, d);
  if (l) return { loi: l };
  const dung = o.dung === true || (o.dung !== false && coLopSongNgu(n.duAn));
  const kq = dung ? await dungLop(n, d) : null;
  return {
    ketQua: {
      daCapNhat: bao, tuVung: d.tuVung,
      ...(kq?.ketQua ? { dung: kq.ketQua } : { ghiChu: 'Đã lưu danh sách từ. phu_de_song_ngu {hanhDong:"dung"} để tô màu + thẻ từ trên video.' }),
    },
  };
}

async function xuatTuVungCC(o: Record<string, unknown>, n: NguCanhTroLy): Promise<Kq> {
  const dinhDang = o.dinhDang === 'csv' ? 'csv' : o.dinhDang === 'anki' || o.dinhDang === 'tsv' ? 'anki' : null;
  if (!dinhDang) return { loi: 'dinhDang: csv | anki.' };
  const { d } = await docHocAnhMuc(n.mucId);
  if (!d.tuVung.length) return { loi: 'Dự án chưa có từ vựng nào — danh_dau_tu trước.' };
  const { cau } = await cauTrenTimeline(n);
  const ten = `${(n.tenNguon('') || n.mucId).replace(/^\d{4}-\d{2}-\d{2} /, '').slice(0, 80)} [từ vựng${dinhDang === 'anki' ? ' Anki' : ''}].${dinhDang === 'csv' ? 'csv' : 'tsv'}`;
  const r = await window.ctlt.hocAnhTep(n.mucId, ten, xuatTuVung(d.tuVung, cau.length ? cau : d.cau, dinhDang));
  if (!r.ok) return { loi: r.loi ?? 'Không ghi được tệp.' };
  return { ketQua: { tep: r.ten, duong: r.duong, soTu: d.tuVung.length, ghiChu: dinhDang === 'anki' ? 'Anki: File › Import… chọn tệp — cột tự nhận (Tu, IPA, Nghia, ViDu, ViDuViet, Moc).' : 'Mở bằng Excel / Google Sheets (UTF-8).' } };
}

export async function chamPhatAmCC(o: Record<string, unknown>, n: NguCanhTroLy): Promise<Kq> {
  const id = maMuc(o.nguon, n);
  const { d } = await docHocAnhMuc(id);
  const kb = typeof o.kichBan === 'string' && o.kichBan.trim() ? o.kichBan.trim().slice(0, 50_000) : d.kichBan ?? (await kichBanNhacChu());
  if (!kb) return { loi: 'Cần kichBan (văn bản người dùng định đọc) — dán vào ô "Kịch bản" của bảng Học tiếng Anh hoặc truyền {kichBan}.' };
  const r = await window.ctlt.hocAnhAsr(id, typeof o.tu === 'number' ? o.tu : undefined, typeof o.den === 'number' ? o.den : undefined);
  if (!r.ok || !r.tu) return { loi: r.loi ?? 'Không chép được bản thu.' };
  const k = chamPhatAm(kb, r.tu);
  d.kichBan = kb;
  d.cham = { luc: new Date().toISOString(), nguon: id, ketQua: k };
  const l = await ghi(id, d);
  if (l) return { loi: l };
  return {
    ketQua: {
      ...tomTatCham(k), sai: k.sai, thieu: k.thieu, nghi: k.nghi, ngapNgung: k.ngap, lap: k.lap, thua: k.thua,
      ghiChu: 'Mốc = giây trong bản thu. Giới hạn: Whisper là máy chép lời — từ đọc lệch âm nhưng vẫn ra đúng từ (ví dụ trọng âm sai) thường KHÔNG bị bắt; "nghi" = Whisper không chắc. Bảng Học tiếng Anh tô đỏ / vàng từng từ, bấm từ để nghe lại.',
    },
  };
}

/** Kịch bản đang mở / gần nhất của máy nhắc chữ (đợt I2) nếu app có — không có thì null. */
async function kichBanNhacChu(): Promise<string | null> {
  const c = window.ctlt as unknown as Record<string, unknown>;
  const f = c.nhacChuKichBan ?? c.nhacChuDsKichBan;
  if (typeof f !== 'function') return null;
  try {
    const v = await (f as () => Promise<unknown>)();
    const ds = Array.isArray(v) ? v : [v];
    const x = ds.find((y) => y && typeof y === 'object' && typeof (y as { chu?: unknown }).chu === 'string') as { chu: string } | undefined;
    return x?.chu.trim() || null;
  } catch { return null; }
}

export const CONG_CU_HOC_ANH: Record<string, XuLyCongCu> = {
  phu_de_song_ngu: phuDeSongNgu,
  danh_dau_tu: danhDauTu,
  xuat_tu_vung: xuatTuVungCC,
  cham_phat_am: chamPhatAmCC,
};

export type { TuVung };
