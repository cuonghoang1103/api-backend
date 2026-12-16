/**
 * Đợt G1 + G6 — "MỘT CÂU → VIDEO" và "HOOK 3 GIÂY ĐẦU".
 *
 *  - chuan_bi_nguon     nhập thư mục cảnh quay (nếu có) + chép lời nguồn còn thiếu, ĐỢI xong, trả lời nói theo giây nguồn.
 *  - de_xuat_dung       lưu / đọc / xoá BẢN ĐỀ XUẤT có cấu trúc (kịch bản + đoạn + nhạc + chữ) — chưa sửa timeline.
 *  - dung_theo_de_xuat  áp bản đề xuất thành lệnh: dựng lại rãnh chính, cắt từ đệm / lặng, chữ, B-roll, phụ đề động,
 *                       nhạc tự lùi, chuyển cảnh, màu (+ xuất nhiều tỉ lệ). Cả lượt là MỘT bước ⌘Z.
 *  - hook_ab            2–3 cách mở 3 giây đầu: lưu, xuất mỗi phương án một tệp `… [Hook A].mp4` (không đổi timeline),
 *                       hoặc áp một phương án lên timeline.
 *
 * Phần sáng tạo (viết kịch bản, chọn đoạn) do mô hình làm trong lượt của nó; ở đây chỉ có phần chắc chắn.
 * troLyCongCu được nạp ĐỘNG trong hàm (nó nhập sổ đăng ký ⇒ nhập tĩnh sẽ thành vòng lúc khởi tạo).
 */
import type { CauTg, DuAn } from '../../../shared/duAn';
import { apDung, TIEN_TO_LUOT, type KetQuaLenh, type Lenh } from '../../../shared/lenh';
import { cauTheoChuoi, tongDaiChuoi } from '../../../shared/chuoi';
import { docSrt } from '../../../shared/srt';
import { PRESET_XUAT, type MaPreset } from '../../../shared/presetXuat';
import {
  chuanHoaDeXuat, chuanHoaDsHook, daiDeXuat, dungHook, khoangCuaDoan, kieuChuHook, kyTuMoiDong, nhanHook, xuongDong, SU_KIEN_DE_XUAT, type DeXuatDung, type HookDeXuat,
} from '../../../shared/deXuat';
import type { NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';
import { CAU_UOC_LUONG } from '../../../shared/mocTuUoc';

/** Một bản xuất của biến thể (hook A/B): dự án riêng + độ dài + phụ đề trên timeline của riêng nó. */
export interface BanXuatRieng { nhan: string; duAn: DuAn; tong: number; cauVi: CauTg[]; cauGoc: CauTg[]; /** K6: xuất vào mục con (cùng video gốc) thay vì mục đang mở. */ mucId?: string }

/** Báo cho bảng "Bản đề xuất" trong app đọc lại. */
const baoDoi = (): void => { window.dispatchEvent(new CustomEvent(SU_KIEN_DE_XUAT)); };

const tron = (x: number): number => Math.round(x * 100) / 100;
const ngu = (ms: number): Promise<void> => new Promise((r) => { window.setTimeout(r, ms); });
const tl = () => import('../troLyCongCu');
/** Khoá gộp ⌘Z của lượt trợ lý đang chạy (null = gọi lẻ ⇒ công cụ tự mở một lượt riêng). */
const luotDangChay = (m: object): string | null => (m as { layLuotGop?: () => string | null }).layLuotGop?.() ?? null;

/** Mã nguồn mô hình đưa ('' / mã mục / chính mục đang mở) ⇒ mã dùng trong lệnh ('' = video chính). */
const maLenh = (nguon: string, n: NguCanhTroLy): string => (nguon === n.mucId ? '' : nguon);

async function chuanBiNguon(o: Record<string, unknown>, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  const bao: string[] = [];
  let them: string[] = [];
  if (typeof o.thuMuc === 'string' && o.thuMuc.trim()) {
    const r = await window.ctlt.nhapDuong(o.thuMuc.trim());
    if (!r.ok) return { loi: r.loi ?? 'Không nhập được thư mục cảnh quay.' };
    them = r.them;
    bao.push(`Đã nhập ${them.length} video vào thư viện.${r.loi ? ` ${r.loi}` : ''}`);
  }
  const tv = await window.ctlt.thuVien();
  const xin = (Array.isArray(o.nguon) ? o.nguon : typeof o.nguon === 'string' ? [o.nguon] : []).filter((x): x is string => typeof x === 'string').map((x) => x || n.mucId);
  const ids = [...new Set([...them, ...xin])];
  if (!ids.length) ids.push(n.mucId);
  const la = ids.filter((x) => !tv.some((m) => m.id === x));
  if (la.length) return { loi: `Không có trong thư viện: ${la.join(', ')} — lấy mã từ danh_sach_video.` };
  if (ids.length > 12) return { loi: 'Tối đa 12 nguồn mỗi lần gọi.' };
  const ngonNguXin = o.ngonNgu === 'en' || o.ngonNgu === 'zh' || o.ngonNgu === 'auto' || o.ngonNgu === 'vi' ? o.ngonNgu : null;
  // Chép lời nguồn còn thiếu (Whisper trên máy, chạy lần lượt) rồi đợi xong.
  const coLoi = async (id: string): Promise<boolean> => !!(await window.ctlt.docPhuDe(id, 'vi')) || !!(await window.ctlt.docPhuDe(id, 'goc'));
  const coMocThat = async (id: string): Promise<boolean> => !!(await window.ctlt.docMocTu(id))?.length;
  // LOI043: nguồn CÓ phụ đề theo câu (mục lồng tiếng: .srt bản dịch) nhưng KHÔNG có mốc từng từ ⇒ trước đây coi là "đủ",
  // không chạy Whisper ⇒ doc_loi / xoa_theo_loi / phụ đề động ngay sau đó báo "Chưa có mốc từng từ". Nay chạy Whisper để
  // lấy mốc THẬT (ngôn ngữ tự dò — phụ đề sẵn có thể là bản dịch); Whisper không có / lỗi ⇒ vẫn dùng được: mốc ƯỚC LƯỢNG.
  const cho = new Map<string, 'loi' | 'moc'>();
  const hong = new Map<string, string>();
  const khongMoc = new Map<string, string>();
  for (const id of ids) {
    const daCoLoi = await coLoi(id);
    if (daCoLoi && await coMocThat(id)) continue;
    const r = await window.ctlt.taoPhuDe(id, ngonNguXin ?? (daCoLoi ? 'auto' : 'vi'));
    if (r.ok) cho.set(id, daCoLoi ? 'moc' : 'loi');
    else (daCoLoi ? khongMoc : hong).set(id, r.loi ?? 'Không chép lời được.');
  }
  const han = Date.now() + (typeof o.choToiDa === 'number' ? Math.max(10, Math.min(1500, o.choToiDa)) : 900) * 1000;
  while (cho.size && o.cho !== false && Date.now() < han) {
    await ngu(2500);
    const viec = (await window.ctlt.congCu()).viec;
    for (const [id, can] of [...cho]) {
      const v = viec.find((x) => x.id === `phu-de-${id}`);
      const loiViec = v?.giai === 'loi' ? v.loi ?? 'Chép lời lỗi.' : v?.giai === 'dung' ? v.chiTiet ?? 'Đã dừng.' : null;
      if (loiViec) { cho.delete(id); (can === 'moc' ? khongMoc : hong).set(id, loiViec); } else if ((v?.giai === 'xong' || !v) && await (can === 'moc' ? coMocThat(id) : coLoi(id))) cho.delete(id);
    }
  }
  if (cho.size || hong.size || khongMoc.size || them.length) window.dispatchEvent(new CustomEvent('ctlt-phu-de-doi'));
  const ra: unknown[] = [];
  for (const id of ids) {
    const m = tv.find((x) => x.id === id)!;
    const srt = (await window.ctlt.docPhuDe(id, 'vi')) ?? (await window.ctlt.docPhuDe(id, 'goc'));
    const tu = await window.ctlt.docMocTu(id);
    const uoc = !tu?.length && !!srt;
    ra.push({
      nguon: maLenh(id, n), ten: m.tieuDe, thoiLuong: m.thoiLuong, coMocTu: !!tu?.length,
      mocTu: tu?.length ? 'whisper' : uoc ? 'uoc-luong' : 'khong',
      ...(uoc ? { ghiChuMocTu: `${CAU_UOC_LUONG}${cho.get(id) === 'moc' ? ' (Whisper đang chạy nền — gọi lại chuan_bi_nguon sau để có mốc thật.)' : khongMoc.has(id) ? ` (Whisper: ${khongMoc.get(id)})` : ''}` } : {}),
      ...(srt ? { loi: docSrt(srt).slice(0, 400).map((c) => `${tron(c.batDau)}-${tron(c.ketThuc)} ${c.chu}`) }
        : { loi: [], ghiChu: cho.has(id) ? 'Đang chép lời, chưa xong — gọi lại chuan_bi_nguon sau.' : hong.get(id) ?? 'Chưa có lời (video không có tiếng nói?) — dùng xem_khung để chọn cảnh.' }),
    });
  }
  return { ketQua: { nguon: ra, ghiChu: `${bao.join(' ')} "loi" mỗi dòng: "<giây nguồn bắt đầu>-<kết thúc> <câu nói>". Chọn đoạn theo các mốc này (cắt ở đầu / cuối câu), xem_khung {nguon, t} để nhìn hình.`.trim() } };
}

/** Bản đề xuất đang lưu của mục (null = chưa có). */
const docLuu = (n: NguCanhTroLy): Promise<DeXuatDung | null> => window.ctlt.deXuatDoc(n.mucId);

async function luu(d: DeXuatDung, n: NguCanhTroLy): Promise<string | null> {
  const r = await window.ctlt.deXuatGhi(n.mucId, d);
  baoDoi();
  return r.ok ? null : r.loi ?? 'Không lưu được bản đề xuất.';
}

/** Kiểm nguồn + kẹp khúc theo độ dài thật của từng video; trả lỗi nếu có nguồn lạ. */
async function soatNguon(d: DeXuatDung, n: NguCanhTroLy): Promise<{ loi?: string; canhBao: string[] }> {
  const tv = await window.ctlt.thuVien();
  const canhBao: string[] = [];
  const kiem = (k: { nguon: string; a: number; b: number }, ten: string): string | null => {
    const m = tv.find((x) => x.id === (k.nguon || n.mucId));
    if (!m) return `${ten}: nguồn "${k.nguon}" không có trong thư viện`;
    k.nguon = maLenh(k.nguon, n);
    if (typeof m.thoiLuong === 'number' && m.thoiLuong > 0) {
      if (k.a >= m.thoiLuong - 0.1) return `${ten}: a = ${k.a} vượt độ dài nguồn "${m.tieuDe}" (${tron(m.thoiLuong)} s)`;
      if (k.b > m.thoiLuong + 0.05) { canhBao.push(`${ten}: b ${k.b} → ${tron(m.thoiLuong)} (hết video).`); k.b = tron(m.thoiLuong); }
    }
    return null;
  };
  const loi = [
    ...d.doan.map((x, i) => kiem(x, `đoạn ${i + 1}`)),
    ...d.bRoll.map((x, i) => kiem(x, `B-roll ${i + 1}`)),
    ...d.hook.map((h) => (h.canh ? kiem(h.canh, `hook ${h.ma}`) : null)),
  ].filter(Boolean);
  return { ...(loi.length ? { loi: `${loi.join('; ')}. Lấy mã nguồn từ danh_sach_video / chuan_bi_nguon.` } : {}), canhBao };
}

async function deXuatDung(o: Record<string, unknown>, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  const viec = o.hanhDong === 'doc' || o.hanhDong === 'xoa' ? o.hanhDong : o.deXuat ? 'luu' : 'doc';
  if (viec === 'xoa') { const r = await window.ctlt.deXuatGhi(n.mucId, null); baoDoi(); return r.ok ? { ketQua: 'Đã xoá bản đề xuất.' } : { loi: r.loi ?? 'Không xoá được.' }; }
  if (viec === 'doc') { const d = await docLuu(n); return { ketQua: d ?? 'Chưa có bản đề xuất nào cho dự án này.' }; }
  const cu = await docLuu(n);
  const d = chuanHoaDeXuat({ ...(o.deXuat as object), taoLuc: new Date().toISOString(), daDung: undefined });
  if (!d || !d.doan.length) return { loi: 'Bản đề xuất cần doan: [{nguon, a, b, lyDo}] (giây nguồn, b − a ≥ 0,1) — ít nhất một đoạn.' };
  if (!d.hook.length && cu?.hook.length) d.hook = cu.hook;
  const s = await soatNguon(d, n);
  if (s.loi) return { loi: s.loi };
  const l = await luu(d, n);
  if (l) return { loi: l };
  return {
    ketQua: {
      daLuu: true, tieuDe: d.tieuDe, soDoan: d.doan.length, tongGiay: tron(daiDeXuat(d)), khung: d.khung,
      ...(s.canhBao.length ? { canhBao: s.canhBao } : {}),
      ghiChu: 'Đã lưu và hiện trong app (thẻ Trợ lý AI › Bản đề xuất) — CHƯA sửa timeline. Người dùng duyệt / sửa rồi bấm "Dựng theo đề xuất", hoặc gọi dung_theo_de_xuat khi được nhờ dựng ngay.',
    },
  };
}

async function dungTheoDeXuat(o: Record<string, unknown>, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  const d = o.deXuat ? chuanHoaDeXuat(o.deXuat) : await docLuu(n);
  if (!d) return { loi: 'Chưa có bản đề xuất — gọi de_xuat_dung { deXuat } trước (hoặc truyền deXuat vào đây).' };
  if (!d.doan.length) return { loi: 'Bản đề xuất chưa có đoạn nào (chỉ có phương án hook) — thêm doan rồi dựng.' };
  const s = await soatNguon(d, n);
  if (s.loi) return { loi: s.loi };
  const m = await tl();
  const gopCu = luotDangChay(m);
  const gop = gopCu ?? `${TIEN_TO_LUOT}de-xuat-${Date.now()}`;
  m.datLuotGop(gop);
  const bao: string[] = [...s.canhBao];
  const lam = (l: Lenh): KetQuaLenh => { const r = n.thucHien(l, gop); if (r.loi) bao.push(`${l.loai}: ${r.loi}`); return r; };
  const cong = async (ten: string, ts: Record<string, unknown>, nhan: string): Promise<boolean> => {
    const r = await m.xuLyCongCuTroLy(ten, ts, n);
    bao.push(`${nhan}: ${r.loi ?? (typeof r.ketQua === 'string' ? r.ketQua : 'xong')}`);
    return !r.loi;
  };
  try {
    // 1 — Bản nháp mới: gỡ lớp / âm thanh phụ / video phủ / mốc nhịp cũ (o.giuLop = true thì giữ).
    if (o.giuLop !== true) {
      for (const l of n.duAn.lop) lam({ loai: 'xoaLop', id: l.id });
      for (const a of n.duAn.amPhu) lam({ loai: 'xoaAmPhu', id: a.id });
      for (const v of n.duAn.videoPhu) lam({ loai: 'xoaVideoPhu', id: v.id });
      if (n.duAn.danhDau.some((x) => x.loai !== 'tay')) lam({ loai: 'datMocNhip', beat: [], downbeat: [] });
    }
    // 2 — Rãnh chính: chèn các đoạn vào CUỐI rồi bỏ phần cũ ở đầu.
    const tongCu = tongDaiChuoi(n.duAn.chuoi);
    const soCu = n.duAn.chuoi.length;
    const daChen = d.doan.filter((x) => !lam({ loai: 'chenDoan', nguon: x.nguon, a: x.a, b: x.b }).loi);
    if (!daChen.length) return { loi: `Không chèn được đoạn nào: ${bao.join('; ')}` };
    if (n.duAn.chuoi.length > soCu && tongCu > 0.05) lam({ loai: 'catBoDoan', a: 0, b: tongCu });
    lam({ loai: 'datKhung', khung: d.khung, cachVua: 'cat' });
    // 3 — Cắt từ đệm (ờ/à/ừm) và khoảng lặng: mỗi đoạn có thể vỡ thành nhiều clip.
    if (d.catTuDem) await cong('cat_tu_dem', {}, 'Cắt từ đệm');
    if (d.catLang) await cong('cat_khoang_lang', {}, 'Cắt khoảng lặng');
    // 4 — Mỗi đoạn nằm ở đâu trên timeline sau khi cắt.
    const khoang = khoangCuaDoan(n.duAn.chuoi, daChen);
    // 5 — Chuyển cảnh CHỈ ở chỗ nối giữa hai đoạn (không rải vào chỗ vừa cắt từ đệm).
    if (d.chuyen) for (const [i, k] of khoang.entries()) if (i > 0 && k) lam({ loai: 'suaClip', id: k.clip, chuyen: d.chuyen });
    // 6 — Chữ trên màn hình của từng đoạn (đoạn hook: chữ lớn).
    const doc = d.khung === '9:16';
    for (const [i, x] of daChen.entries()) {
      const k = khoang[i];
      if (!x.chu || !k) continue;
      const hook = x.vai === 'hook';
      const kieu = hook ? kieuChuHook(d.khung) : { co: doc ? 66 : 56, dam: true, mau: '#ffffff', x: 0.5, y: doc ? 0.16 : 0.13, nen: { bat: true, mau: '#000000', doMo: 0.55, bo: 14 }, bong: false, hoatHinh: { vao: 'truot-len', ra: 'mo', daiVao: 0.3, daiRa: 0.25 } };
      const r = lam({ loai: 'themChu', noiDung: xuongDong(x.chu, kyTuMoiDong(kieu.co as number)), batDau: k.batDau + (i > 0 ? 0.1 : 0), ketThuc: Math.min(k.ketThuc, k.batDau + (hook ? 3 : 4)), kieu });
      if (r.idMoi) lam({ loai: 'suaLop', id: r.idMoi, thayDoi: { ten: `Chữ đoạn ${i + 1}` } });
    }
    // 7 — B-roll phủ hình lên đoạn (tiếng tắt, giọng rãnh chính vẫn nghe).
    for (const b of d.bRoll) {
      const k = khoang[daChen.indexOf(d.doan[b.tai])];
      if (!k) { bao.push(`B-roll đoạn ${b.tai + 1}: đoạn không còn trên timeline.`); continue; }
      const batDau = Math.min(k.batDau + b.lech, Math.max(k.batDau, k.ketThuc - 0.5));
      lam({ loai: 'themVideoPhu', nguon: b.nguon, a: b.a, b: Math.min(b.b, b.a + (k.ketThuc - batDau)), batDau, vua: 'phu', amLuong: 0, ten: `B-roll ${b.tai + 1}` });
    }
    // 8 — Phụ đề động từng từ.
    if (d.phuDe) await cong('phu_de_dong', { kieu: d.phuDe, nen: true }, 'Phụ đề động');
    // 9 — Nhạc nền từ kho, tự lùi khi có tiếng nói + chuẩn hoá độ to.
    if (d.nhac) {
      const tim = d.nhac.tim ? d.nhac.tim.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase() : '';
      const nhac = n.kho.find((x) => x.id === d.nhac!.khoId) ?? (tim ? n.kho.find((x) => x.loai === 'nhac-nen' && m.timKho(x, tim)) : undefined) ?? (d.nhac.khoId ? undefined : n.kho.find((x) => x.loai === 'nhac-nen'));
      if (!nhac) bao.push(`Nhạc: không thấy trong kho (${d.nhac.khoId ?? d.nhac.tim}).`);
      else if (await cong('them_tu_kho', { id: nhac.id, amLuong: d.nhac.amLuong ?? 0.25 }, `Nhạc "${nhac.tenVi}"`)) {
        const am = n.duAn.amPhu[n.duAn.amPhu.length - 1];
        if (am) lam({ loai: 'suaAmPhu', id: am.id, thayDoi: { moVao: 0.5, moRa: 1.5 } });
      }
    }
    lam({ loai: 'datAmThanh', giamNhacKhiNoi: true, chuanHoa: true });
    // 10 — Màu.
    if (d.mau?.lutId) await cong('them_tu_kho', { id: d.mau.lutId }, 'LUT');
    if (d.mau?.thayDoi) lam({ loai: 'datMau', thayDoi: d.mau.thayDoi });
    const tong = tongDaiChuoi(n.duAn.chuoi);
    const loiLuu = await luu({ ...d, daDung: new Date().toISOString() }, n);
    if (loiLuu) bao.push(loiLuu);
    // 11 — Xuất nhiều tỉ lệ một lần (o.xuat = true ⇒ theo d.xuat; mảng preset ⇒ theo mảng).
    const preset = (Array.isArray(o.xuat) ? o.xuat : o.xuat === true ? d.xuat : []).filter((x): x is MaPreset => typeof x === 'string' && x in PRESET_XUAT);
    if (o.xuat === true && !preset.length) preset.push('youtube', 'tiktok', 'vuong');
    if (preset.length) await cong('mo_xuat', { preset }, 'Xuất');
    return {
      ketQua: {
        daDung: true, tongGiay: tron(tong), khung: d.khung, soClip: n.duAn.chuoi.length, soLop: n.duAn.lop.length,
        doan: daChen.map((x, i) => ({ nguon: x.nguon, a: x.a, b: x.b, ...(khoang[i] ? { tu: tron(khoang[i]!.batDau), den: tron(khoang[i]!.ketThuc) } : { boHet: true }) })),
        bao,
        ghiChu: `Cả lượt dựng là MỘT bước ⌘Z.${preset.length ? ' Đang xuất — gọi cho_xuat_xong để đợi và lấy tên tệp.' : ' Xuất 3 tỉ lệ: mo_xuat { preset: ["youtube","tiktok","vuong"] }.'}`,
      },
    };
  } finally { m.datLuotGop(gopCu); }
}

/** Phụ đề trên timeline của một biến thể (chỉ cần khi dự án bật phụ đề đốt). */
async function cauCuaBienThe(d: DuAn, n: NguCanhTroLy): Promise<{ cauVi: CauTg[]; cauGoc: CauTg[] }> {
  if (!d.phuDe.bat) return { cauVi: [], cauGoc: [] };
  const vi = new Map<string, CauTg[]>();
  const goc = new Map<string, CauTg[]>();
  for (const x of new Set(d.chuoi.map((c) => c.nguon))) {
    const [a, b] = await Promise.all([window.ctlt.docPhuDe(x || n.mucId, 'vi'), window.ctlt.docPhuDe(x || n.mucId, 'goc')]);
    if (a) vi.set(x, docSrt(a));
    if (b) goc.set(x, docSrt(b));
  }
  return { cauVi: cauTheoChuoi(d.chuoi, (x) => vi.get(x)), cauGoc: cauTheoChuoi(d.chuoi, (x) => goc.get(x)) };
}

async function hookAb(o: Record<string, unknown>, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  const m = await tl();
  let luuCu = await docLuu(n);
  let ds: HookDeXuat[] = luuCu?.hook ?? [];
  if (Array.isArray(o.phuongAn)) {
    ds = chuanHoaDsHook(o.phuongAn);
    if (ds.length < 1) return { loi: 'phuongAn: [{ma: "A", chu: "CHỮ LỚN", cau?, canh?: {nguon, a, b}, cach?: chen | phu | ghiDe | chu}] — cần ít nhất chu hoặc canh.' };
    // Kiểm nguồn cảnh mở.
    const tam = chuanHoaDeXuat({ doan: [], hook: ds });
    const s = tam ? await soatNguon(tam, n) : { canhBao: [] as string[] };
    if (s.loi) return { loi: s.loi };
    ds = tam?.hook ?? ds;
    const moi = luuCu ? { ...luuCu, hook: ds } : chuanHoaDeXuat({ doan: [], hook: ds, khung: n.duAn.xuat.khung, phuDe: null, catTuDem: false });
    if (moi) { const l = await luu(moi, n); if (l) return { loi: l }; luuCu = moi; }
  }
  const viec = o.hanhDong === 'xuat' || o.hanhDong === 'ap' || o.hanhDong === 'doc' ? o.hanhDong : 'luu';
  if (!ds.length) return { loi: 'Chưa có phương án hook nào — truyền phuongAn (2–3 cách mở).' };
  const dai = typeof o.dai === 'number' ? Math.max(1, Math.min(8, o.dai)) : 3;
  const chon = (Array.isArray(o.ma) ? o.ma : typeof o.ma === 'string' ? [o.ma] : []).map((x) => String(x).toUpperCase());
  const dung = chon.length ? ds.filter((h) => chon.includes(h.ma)) : ds;
  if (!dung.length) return { loi: `Không có phương án ${chon.join(', ')} — đang có: ${ds.map((h) => h.ma).join(', ')}.` };
  const tomTat = ds.map((h) => ({ ma: h.ma, chu: h.chu, cau: h.cau, ...(h.canh ? { canh: h.canh, cach: h.cach ?? 'chen' } : { cach: 'chu' }) }));
  if (viec === 'luu' || viec === 'doc') {
    return { ketQua: { phuongAn: tomTat, ghiChu: 'Đã lưu — hiện trong app (Trợ lý AI › Bản đề xuất › Hook 3 giây đầu). Xuất mỗi phương án một tệp: hook_ab { hanhDong: "xuat" }; áp một phương án lên timeline: hook_ab { hanhDong: "ap", ma: "A" }.' } };
  }
  if (viec === 'ap') {
    const h = dung[0];
    const gopCu = luotDangChay(m);
    const gop = gopCu ?? `${TIEN_TO_LUOT}hook-${Date.now()}`;
    const loi = dungHook(h, dai, () => n.duAn, (l) => n.thucHien(l, gop));
    return { ketQua: `Đã áp hook ${h.ma} ("${h.chu}") lên ${dai} giây đầu — một bước ⌘Z.${loi.length ? ` Lỗi: ${loi.join('; ')}` : ''}` };
  }
  // Xuất: mỗi phương án là một BIẾN THỂ dựng trong bộ nhớ (apDung thuần) ⇒ timeline đang mở không đổi.
  if (m.trangThaiXuatAi.dang) return { loi: 'Đang có bản xuất chạy — gọi trang_thai_xuat, xong rồi gọi lại.' };
  const preset = typeof o.preset === 'string' && o.preset in PRESET_XUAT ? o.preset as MaPreset : null;
  const tv = await window.ctlt.thuVien();
  const thoiLuong = tv.find((x) => x.id === n.mucId)?.thoiLuong || Infinity;
  const ban: BanXuatRieng[] = [];
  const loiDung: string[] = [];
  for (const h of dung) {
    let d: DuAn = n.duAn;
    if (preset) { const p = PRESET_XUAT[preset]; d = { ...d, xuat: { ...d.xuat, khung: p.khung, chatLuong: p.chatLuong, cachVua: d.xuat.khung === p.khung ? d.xuat.cachVua : 'cat' } }; }
    const loi = dungHook(h, dai, () => d, (l) => { const r = apDung(d, l, thoiLuong); d = r.duAn; return r; });
    if (loi.length) loiDung.push(`Hook ${h.ma}: ${loi.join('; ')}`);
    ban.push({ nhan: nhanHook(h.ma, preset), duAn: d, tong: tongDaiChuoi(d.chuoi), ...(await cauCuaBienThe(d, n)) });
  }
  m.trangThaiXuatAi.dang = true;
  m.trangThaiXuatAi.ban = [];
  window.dispatchEvent(new CustomEvent('ctlt-mo-xuat', { detail: { mucId: n.mucId, tuXuat: true, preset: [], ban } }));
  return {
    ketQua: {
      dangXuat: ban.map((b) => `… [${b.nhan}].mp4 (${tron(b.tong)} s)`),
      ...(loiDung.length ? { loi: loiDung } : {}),
      ghiChu: `Đang xuất ${ban.length} bản hook thành tệp riêng cạnh video gốc — timeline đang mở KHÔNG đổi. Gọi cho_xuat_xong để đợi; khi xong báo người dùng tên từng tệp kèm chữ hook để họ so.`,
    },
  };
}

/** Đợi bản xuất do trợ lý khởi động chạy xong (đỡ phải hỏi trang_thai_xuat nhiều lần). */
async function choXuatXong(o: Record<string, unknown>): Promise<{ ketQua?: unknown; loi?: string }> {
  const m = await tl();
  const tt = m.trangThaiXuatAi;
  if (!tt.dang && !tt.ban.length) return { ketQua: 'Chưa có bản xuất nào do trợ lý khởi động.' };
  const han = Date.now() + (typeof o.toiDa === 'number' ? Math.max(5, Math.min(1500, o.toiDa)) : 900) * 1000;
  while (tt.dang && Date.now() < han) await ngu(1500);
  return { ketQua: { xong: !tt.dang, ban: tt.ban.map((b) => ({ ...b })), ghiChu: tt.dang ? 'Vẫn đang xuất — gọi lại cho_xuat_xong.' : 'Tệp nằm cạnh video gốc của dự án (thư mục mục thư viện).' } };
}

export const CONG_CU_G1: Record<string, XuLyCongCu> = {
  cho_xuat_xong: choXuatXong,
  chuan_bi_nguon: chuanBiNguon,
  de_xuat_dung: deXuatDung,
  dung_theo_de_xuat: dungTheoDeXuat,
  hook_ab: hookAb,
};
