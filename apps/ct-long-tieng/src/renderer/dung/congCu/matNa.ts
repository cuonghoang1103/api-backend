/**
 * Công cụ Trợ lý nhóm MẶT NẠ + ROTO (J3): mat_na, lam_mo_vung, roto, bam_mat_na. Mỗi lượt gọi = MỘT bước ⌘Z. Đi qua
 * lệnh themMatNa / suaMatNa / datKhoaMatNa / xoaMatNa (shared/lenhMatNa.ts) — cùng đường với bảng thuộc tính và công cụ
 * vẽ trên khung xem. Schema MCP: resources/mcp/cong-cu/mat-na.json.
 */
import { batDauClip, viTriTrongChuoi } from '../../../shared/chuoi';
import type { DuAn } from '../../../shared/duAn';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { doiTuongMatNa, giayNguonCua } from '../../../shared/lenhMatNa';
import { hinhTai, type VungMatNa } from '../../../shared/matNaClip';
import { daiDung } from '../../../shared/toc';
import { bamHinh, chayRoto } from '../BangMatNa';
import { layLuotGop } from '../troLyCongCu';
import type { XuLyCongCu } from './index';

const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const tron = (x: number) => Math.round(x * 1000) / 1000;
const gop = (ten: string) => layLuotGop() ?? `${TIEN_TO_LUOT}mat-na-${ten}-${Date.now()}`;

/** Đối tượng đích: id clip / video phủ, hoặc clip rãnh chính tại giây `t` (mặc định đầu phát). */
function dich(d: DuAn, o: Record<string, unknown>, tMacDinh: number): { id: string; t: number } | string {
  const t = so(o.t) ? Math.max(0, o.t) : tMacDinh;
  if (typeof o.clip === 'string' && o.clip) {
    if (!doiTuongMatNa(d, o.clip)) return `Không có clip / video phủ "${o.clip}" (xem id ở doc_du_an).`;
    if (giayNguonCua(d, o.clip, t) !== null) return { id: o.clip, t };
    // Giây không nằm trên đối tượng ⇒ lấy đầu đối tượng.
    const i = d.chuoi.findIndex((c) => c.id === o.clip);
    if (i >= 0) { const dau = batDauClip(d.chuoi)[i]; return so(o.t) ? `Giây ${t} không nằm trên clip ${o.clip} (clip chiếm ${tron(dau)}–${tron(dau + daiDung(d.chuoi[i]))} s).` : { id: o.clip, t: dau }; }
    const v = d.videoPhu.find((x) => x.id === o.clip)!;
    return so(o.t) ? `Giây ${t} không nằm trên video phủ ${o.clip}.` : { id: o.clip, t: v.batDau };
  }
  const vt = viTriTrongChuoi(d.chuoi, t);
  return vt ? { id: d.chuoi[vt.i].id, t } : 'Không có clip nào ở giây này.';
}

function tomTat(d: DuAn, id: string): unknown {
  const dt = doiTuongMatNa(d, id);
  return (dt?.vung ?? []).map((v: VungMatNa) => ({
    vung: v.id, ...(v.ten ? { ten: v.ten } : {}), hieuUng: v.hieuUng, ...(v.an ? { an: true } : {}),
    hinh: v.matNa.map((m) => ({ id: m.id, kieu: m.kieu, phep: m.phep, x: tron(m.x), y: tron(m.y), rong: tron(m.rong), cao: tron(m.cao), ...(m.xoay ? { xoay: m.xoay } : {}), mem: m.mem, ...(m.no ? { no: m.no } : {}), ...(m.dao ? { dao: true } : {}), ...(m.doMo < 1 ? { doMo: m.doMo } : {}), ...(m.khoa?.length ? { soKhoa: m.khoa.length } : {}), ...(m.roto ? { roto: { khung: m.roto.n, fps: m.roto.fps } } : {}) })),
  }));
}

function hieuUngTu(o: Record<string, unknown>): Record<string, unknown> | undefined {
  const h = o.hieuUng;
  if (typeof h === 'string') return { kieu: h, ...(so(o.manh) ? { manh: o.manh, co: o.manh } : {}), ...(typeof o.mau === 'string' ? { mau: o.mau } : {}) };
  return h && typeof h === 'object' ? (h as Record<string, unknown>) : undefined;
}

const TRUONG = ['x', 'y', 'rong', 'cao', 'xoay', 'bo', 'mem', 'no', 'doMo'] as const;
function thuocTinhHinh(o: Record<string, unknown>): Record<string, unknown> {
  const r: Record<string, unknown> = {};
  for (const k of TRUONG) if (so(o[k])) r[k] = o[k];
  for (const k of ['dao', 'cong'] as const) if (typeof o[k] === 'boolean') r[k] = o[k];
  if (typeof o.phep === 'string') r.phep = o.phep;
  return r;
}

export const CONG_CU_MAT_NA: Record<string, XuLyCongCu> = {
  async mat_na(o, n) {
    const x = dich(n.duAn, o, n.t);
    if (typeof x === 'string') return { loi: x };
    const g = gop('mat-na');
    const hanhDong = typeof o.hanhDong === 'string' ? o.hanhDong : 'them';
    if (hanhDong === 'doc') return { ketQua: { clip: x.id, matNa: tomTat(n.duAn, x.id) } };
    if (hanhDong === 'xoa') {
      const r = n.thucHien({ loai: 'xoaMatNa', doiTuong: x.id, ...(typeof o.vung === 'string' ? { vung: o.vung } : {}), ...(typeof o.hinhId === 'string' ? { hinh: o.hinhId } : {}) }, g);
      return r.loi ? { loi: r.loi } : { ketQua: { clip: x.id, matNa: tomTat(r.duAn, x.id) } };
    }
    let vung = typeof o.vung === 'string' ? o.vung : undefined;
    let hinhId = typeof o.hinhId === 'string' ? o.hinhId : undefined;
    let d = n.duAn;
    if (hanhDong === 'sua') {
      if (!vung) return { loi: 'Sửa cần vung (và hinhId nếu sửa hình) — xem bằng hanhDong "doc".' };
      const hu = hieuUngTu(o);
      const td = thuocTinhHinh(o);
      const r = n.thucHien({ loai: 'suaMatNa', doiTuong: x.id, vung, ...(hinhId && Object.keys(td).length ? { hinh: hinhId, thayDoi: td } : {}), ...(hu ? { hieuUng: hu } : {}), ...(typeof o.an === 'boolean' ? { an: o.an } : {}) }, g);
      if (r.loi) return { loi: r.loi };
      d = r.duAn;
    } else {
      const kieu = o.hinh === 'elip' || o.hinh === 'duong' ? o.hinh : 'chu-nhat';
      const diem = Array.isArray(o.diem) ? (o.diem as unknown[]).filter((p): p is [number, number] => Array.isArray(p) && so(p[0]) && so(p[1])) : [];
      if (kieu === 'duong' && diem.length < 3) return { loi: 'hinh "duong" cần diem: [[x,y],…] ít nhất 3 điểm (toạ độ khung 0..1).' };
      const hu = hieuUngTu(o);
      const r = n.thucHien({ loai: 'themMatNa', doiTuong: x.id, ...(vung ? { vung } : {}), hinh: { kieu, ...thuocTinhHinh(o) }, ...(kieu === 'duong' ? { diemKhung: diem } : {}), ...(hu && !vung ? { hieuUng: hu } : {}), ...(typeof o.ten === 'string' ? { ten: o.ten } : {}) }, g);
      if (r.loi || !r.idMoi) return { loi: r.loi ?? 'Không thêm được mặt nạ.' };
      [vung, hinhId] = r.idMoi.split('/');
      d = r.duAn;
    }
    // Khoá hình dạng / vị trí: [{t (giây dựng), x?, y?, rong?, cao?, xoay?, diem?}]
    if (Array.isArray(o.khoa) && vung && hinhId) {
      for (const k of o.khoa as Array<Record<string, unknown>>) {
        if (!k || !so(k.t)) return { loi: 'Mỗi khoá cần t (giây dựng).' };
        const td: Record<string, unknown> = {};
        for (const f of ['x', 'y', 'rong', 'cao', 'xoay'] as const) if (so(k[f])) td[f] = k[f];
        if (Array.isArray(k.diem)) td.diemKhung = k.diem;
        const r = n.thucHien({ loai: 'datKhoaMatNa', doiTuong: x.id, vung, hinh: hinhId, t: k.t, thayDoi: td }, g);
        if (r.loi) return { loi: `Khoá ở giây ${k.t}: ${r.loi}` };
        d = r.duAn;
      }
    }
    return { ketQua: { clip: x.id, vung, hinh: hinhId, matNa: tomTat(d, x.id), goiY: 'Kiểm bằng xem_khung (khung xem = bản xuất).' } };
  },

  async lam_mo_vung(o, n) {
    const x = dich(n.duAn, o, n.t);
    if (typeof x === 'string') return { loi: x };
    if (doiTuongMatNa(n.duAn, x.id)?.phu) return { loi: 'lam_mo_vung chỉ áp cho clip rãnh chính.' };
    if (!so(o.x) || !so(o.y)) return { loi: 'Cần x, y (tâm vùng, toạ độ khung 0..1) — xem_khung trước để biết mặt / biển số ở đâu.' };
    const kieu = o.kieu === 'o-vuong' ? 'o-vuong' : o.kieu === 'den' ? 'mau' : 'mo';
    const g = gop('lam-mo');
    const hinh = { kieu: o.hinh === 'chu-nhat' ? 'chu-nhat' : 'elip', x: o.x, y: o.y, rong: so(o.rong) ? o.rong : 0.18, cao: so(o.cao) ? o.cao : 0.14, mem: so(o.mem) ? o.mem : 24, ...(so(o.xoay) ? { xoay: o.xoay } : {}) };
    const hu = kieu === 'mo' ? { kieu, manh: so(o.manh) ? o.manh : 30 } : kieu === 'o-vuong' ? { kieu, co: so(o.manh) ? o.manh : 36 } : { kieu, mau: '#000000' };
    const r = n.thucHien({ loai: 'themMatNa', doiTuong: x.id, hinh, hieuUng: hu, ten: typeof o.ten === 'string' ? o.ten : 'Làm mờ' }, g);
    if (r.loi || !r.idMoi) return { loi: r.loi ?? 'Không thêm được vùng làm mờ.' };
    const [vung, hinhId] = r.idMoi.split('/');
    let bam: unknown;
    if (o.bam !== false) {
      const b = await bamHinh(n.mucId, r.duAn, n.thucHien, { clip: x.id, vung, hinh: hinhId, t: x.t, khoaGop: g });
      bam = b.ok ? { soKhoa: b.soKhoa, denGiayNguon: b.den } : { loi: b.loi, ghiChu: 'Vùng vẫn được thêm nhưng đứng yên — đặt khoá tay bằng mat_na {hanhDong:"sua", khoa:[…]} nếu vật di chuyển.' };
    }
    return { ketQua: { clip: x.id, vung, hinh: hinhId, hieuUng: hu, bam, matNa: tomTat(n.duAn, x.id) } };
  },

  async roto(o, n) {
    const x = dich(n.duAn, o, n.t);
    if (typeof x === 'string') return { loi: x };
    if (doiTuongMatNa(n.duAn, x.id)?.phu) return { loi: 'roto chỉ áp cho clip rãnh chính.' };
    const diem = (Array.isArray(o.diem) ? o.diem : []).filter((p): p is number[] => Array.isArray(p) && so(p[0]) && so(p[1]));
    if (!diem.length) return { loi: 'Cần diem: [[x, y]] — 1–3 điểm bấm VÀO vật (toạ độ khung 0..1; thêm phần tử thứ ba 0 = điểm KHÔNG thuộc vật). xem_khung trước để biết vật ở đâu.' };
    const dung = typeof o.dung === 'string' ? o.dung : 'truoc';
    const hu = dung === 'mo' ? { kieu: 'mo' as const, manh: so(o.manh) ? o.manh : 30 } : dung === 'o-vuong' ? { kieu: 'o-vuong' as const, co: so(o.manh) ? o.manh : 36 } : dung === 'mau' ? { kieu: 'mau' as const, mau: typeof o.mau === 'string' ? o.mau : '#000000' } : dung === 'chinh' ? { kieu: 'chinh' as const, sang: so(o.sang) ? o.sang : 1.15, tuongPhan: 1, baoHoa: so(o.baoHoa) ? o.baoHoa : 1.2 } : { kieu: 'truoc' as const };
    const r = await chayRoto(n.mucId, n.duAn, n.thucHien, { clip: x.id, t: x.t, diem, ...(o.moHinh === 'small' ? { moHinh: 'small' as const } : {}), hieuUng: hu, khoaGop: gop('roto') });
    if (!r.ok) return { loi: r.chuaCai ? `${r.loi} (Người dùng bấm "Cài Roto AI" trong bảng Mặt nạ của clip; chưa cài thì dùng mat_na / lam_mo_vung.)` : r.loi };
    const [vung, hinhId] = r.id.split('/');
    return { ketQua: { clip: x.id, vung, hinh: hinhId, dung, soKhung: r.roto.n, fps: r.roto.fps, do: r.do, goiY: dung === 'truoc' ? 'Vật này giờ đứng TRƯỚC mọi lớp có sauNguoi: true (sua_lop {id, sauNguoi: true} cho chữ cần chạy sau vật). Kiểm bằng xem_khung.' : 'Kiểm bằng xem_khung.' } };
  },

  async bam_mat_na(o, n) {
    const x = dich(n.duAn, o, n.t);
    if (typeof x === 'string') return { loi: x };
    if (typeof o.vung !== 'string' || typeof o.hinhId !== 'string') return { loi: 'Cần vung + hinhId (xem bằng mat_na {hanhDong: "doc"}).' };
    const b = await bamHinh(n.mucId, n.duAn, n.thucHien, { clip: x.id, vung: o.vung, hinh: o.hinhId, t: x.t, khoaGop: gop('bam') });
    if (!b.ok) return { loi: b.loi };
    const m = doiTuongMatNa(n.duAn, x.id)?.vung.find((v) => v.id === o.vung)?.matNa.find((h) => h.id === o.hinhId);
    const cuoi = m ? hinhTai(m, b.den) : null;
    return { ketQua: { clip: x.id, vung: o.vung, hinh: o.hinhId, soKhoa: b.soKhoa, denGiayNguon: b.den, ...(cuoi ? { viTriCuoi: [tron(cuoi.x), tron(cuoi.y)] } : {}) } };
  },
};
