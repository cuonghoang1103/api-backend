/**
 * Công cụ Trợ lý nhóm KHỐI + VAI (J2 — `shared/khoi.ts`, `shared/vai.ts`): đọc khối / vai, gộp khối (compound clip), thao
 * tác trên khối (tách · dời · cắt · xoá · đổi tên), gán vai, bật/tắt / thu gọn vai, xuất stems theo vai. Mọi thay đổi đi
 * qua lớp lệnh với khoá lượt ⇒ cả lượt AI là một bước ⌘Z. Schema MCP: resources/mcp/cong-cu/khoi-vai.json.
 */
import { TIEN_TO_LUOT, type Lenh } from '../../../shared/lenh';
import { khoiCon, khungKhoi, thanhVien } from '../../../shared/khoi';
import { dsVai, vaiAmPhu, vaiClip, vaiCoTieng, vaiLop, vaiVideoPhu } from '../../../shared/vai';
import { layLuotGop, type NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';

const tron = (x: number) => Math.round(x * 1000) / 1000;
const gop = () => layLuotGop() ?? `${TIEN_TO_LUOT}khoi-${Date.now()}`;

function docKhoiVai(n: NguCanhTroLy) {
  const d = n.duAn;
  const tat = new Set(d.vai?.tat ?? []);
  const dem = new Map<string, number>();
  const c = (v: string) => dem.set(v, (dem.get(v) ?? 0) + 1);
  d.chuoi.forEach((x) => c(vaiClip(d, x)));
  d.lop.forEach((x) => c(vaiLop(d, x)));
  d.videoPhu.forEach((x) => c(vaiVideoPhu(d, x)));
  d.amPhu.forEach((x) => c(vaiAmPhu(d, x)));
  const cay = (cha?: string): unknown[] => khoiCon(d, cha).map((k) => {
    const kh = khungKhoi(d, k.id);
    return { id: k.id, ten: k.ten, tu: kh ? tron(kh.a) : null, den: kh ? tron(kh.b) : null, coClipRanhChinh: !!kh?.coClip, thanhVien: thanhVien(d, k.id), khoiCon: cay(k.id) };
  });
  return {
    khoi: cay(undefined),
    vai: dsVai(d).map((v) => ({ id: v.id, ten: v.ten, bat: !tat.has(v.id), thuGon: (d.vai?.thuGon ?? []).includes(v.id), soMuc: dem.get(v.id) ?? 0 })),
    macDinh: d.vai?.macDinh ?? {},
    vaiCoTieng: vaiCoTieng(d),
  };
}

function chay(n: NguCanhTroLy, lenh: Lenh) {
  const r = n.thucHien(lenh, gop());
  return r.loi ? { loi: r.loi } : { ketQua: { ok: true, ...(r.idMoi ? { idMoi: r.idMoi } : {}), ...docKhoiVai(n) } };
}

const khoiGop: XuLyCongCu = async (o, n) => chay(n, {
  loai: 'gopKhoi',
  ...(Array.isArray(o.ids) ? { ids: o.ids.filter((x): x is string => typeof x === 'string') } : {}),
  ...(typeof o.tu === 'number' ? { tu: o.tu } : {}), ...(typeof o.den === 'number' ? { den: o.den } : {}),
  ...(typeof o.ten === 'string' ? { ten: o.ten } : {}), ...(typeof o.trong === 'string' ? { trong: o.trong } : {}), ...(typeof o.vao === 'string' ? { vao: o.vao } : {}),
});

const khoiThaoTac: XuLyCongCu = async (o, n) => {
  const id = typeof o.id === 'string' ? o.id : '';
  switch (o.hanhDong) {
    case 'tach': return chay(n, { loai: 'tachKhoi', id });
    case 'xoa': return chay(n, { loai: 'xoaKhoi', id });
    case 'cat': return typeof o.t === 'number' ? chay(n, { loai: 'catKhoi', id, t: o.t }) : { loi: 'Cắt khối cần t (giây dựng).' };
    case 'doi': return typeof o.batDau === 'number' || typeof o.dt === 'number'
      ? chay(n, { loai: 'suaKhoi', id, ...(typeof o.batDau === 'number' ? { batDau: o.batDau } : { dt: o.dt as number }) })
      : { loi: 'Dời khối cần batDau hoặc dt (giây).' };
    case 'doiTen': return typeof o.ten === 'string' ? chay(n, { loai: 'suaKhoi', id, ten: o.ten }) : { loi: 'Đổi tên cần ten.' };
    default: return { loi: 'hanhDong phải là tach | doi | cat | xoa | doiTen.' };
  }
};

const vaiGan: XuLyCongCu = async (o, n) => chay(n, { loai: 'ganVai', ids: Array.isArray(o.ids) ? o.ids.filter((x): x is string => typeof x === 'string') : [], vai: typeof o.vai === 'string' ? o.vai : null });

const vaiBatTat: XuLyCongCu = async (o, n) => {
  if (o.them && typeof o.them === 'object') {
    const r = n.thucHien({ loai: 'datVai', them: o.them as { ten: string } }, gop());
    if (r.loi) return { loi: r.loi };
    if (o.vai === undefined) return { ketQua: { ok: true, idMoi: r.idMoi, ...docKhoiVai(n) } };
  }
  if (o.macDinh && typeof o.macDinh === 'object') {
    const r = n.thucHien({ loai: 'datVai', macDinh: o.macDinh as Record<string, string | null> }, gop());
    if (r.loi) return { loi: r.loi };
    if (o.vai === undefined) return { ketQua: { ok: true, ...docKhoiVai(n) } };
  }
  return chay(n, { loai: 'batTatVai', vai: String(o.vai ?? ''), ...(typeof o.bat === 'boolean' ? { bat: o.bat } : {}), ...(typeof o.thuGon === 'boolean' ? { thuGon: o.thuGon } : {}) });
};

const xuatStems: XuLyCongCu = async (o, n) => {
  const vai = Array.isArray(o.vai) ? o.vai.filter((x): x is string => typeof x === 'string') : undefined;
  const r = await window.ctlt.xuatStems(n.mucId, n.duAn, vai);
  if (!r.ok) return { loi: r.loi ?? 'Không xuất được stems.' };
  return { ketQua: { thuMuc: r.thuMuc, tep: r.tep?.map((x) => ({ vai: x.vai, ten: x.ten, tep: x.tep.split(/[\\/]/).pop() })), ...(r.boQua?.length ? { boQua: r.boQua } : {}) } };
};

export const CONG_CU_KHOI_VAI: Record<string, XuLyCongCu> = {
  doc_khoi_vai: async (_o, n) => ({ ketQua: docKhoiVai(n) }),
  khoi_gop: khoiGop,
  khoi_thao_tac: khoiThaoTac,
  vai_gan: vaiGan,
  vai_bat_tat: vaiBatTat,
  xuat_stems: xuatStems,
};
