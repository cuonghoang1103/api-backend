'use client';

/**
 * /admin/quyen-khoa-hoc — khoá nào miễn phí, chỉ Pro hay trả phí riêng; miễn phí tới ngày nào; học thử mấy bài (22/12/2026).
 * Sửa gom lại rồi "Xem ảnh hưởng & lưu": hộp xác nhận nói rõ bao nhiêu khoá/người bị đụng TRƯỚC khi ghi. Có hiệu lực ngay, không deploy.
 * Backend: src/routes/quyenKhoaHocAdmin.routes.ts · luật: src/services/course/cheDoQuyen.ts.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { KeyRound, Loader2, ScrollText, SlidersHorizontal } from 'lucide-react';
import { PageHeader, Section } from '@/components/admin/ui';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { api } from '@/lib/api';
import { pickLang } from '@/lib/utils';

type PhamVi = 'courses' | 'academy';
type CheDo = 'CHUNG' | 'FREE' | 'PRO' | 'PAID';
interface Muc { cheDo: CheDo; mienPhiToi?: string | null; soBaiThu?: number | null }
interface Khoa {
  id: number; ten: string; slug: string; ma: string | null; phamVi: PhamVi; gia: number; soGhiDanh: number;
  kieu: 'FREE' | 'PRO' | 'PAID' | 'CODE'; goc: string; nguon: 'KHOA' | 'CSDL' | 'CHUNG'; mienPhiToi: string | null; soBaiThu: number | null; rieng: Muc | null;
}
interface AnhHuong {
  khoaHetMienPhi: number; khoaThanhMienPhi: number; khoaDoiKhac: number; khoaDoiBaiThu: number;
  nguoiGiuQuyen: number; nguoiMatQuyen: number; taiKhoanThuong: number; viDu: string[];
}
interface DuLieu {
  cauHinh: { phienBan: number; giuNguoiCu: boolean; chung: Record<PhamVi, Muc> };
  khoa: Khoa[]; soBaiThuMacDinh: number; tranBaiThu: number;
  nhatKy: Array<{ luc: string; ten: string; doi: Array<{ gi: string; tu: string; sang: string }>; anhHuong: AnhHuong }>;
}
interface Nhap { giuNguoiCu?: boolean; chung: Partial<Record<PhamVi, Muc>>; khoa: Record<string, Muc | null>; gia: Record<string, number> }

const RONG: Nhap = { chung: {}, khoa: {}, gia: {} };
const TEN_KIEU: Record<string, string> = { FREE: 'Miễn phí', PRO: 'Chỉ Pro', PAID: 'Trả phí riêng', CODE: 'Cần mã', CHUNG: 'Theo mức chung' };
const TEN_PV: Record<PhamVi, string> = { courses: 'Courses', academy: 'Academy' };
const O = 'h-10 rounded-lg border border-[var(--a-border,rgba(128,128,128,.35))] bg-transparent px-2.5 text-sm';
const TRANG = 40;

/** Ngày chọn trong lịch ⇒ hết ngày đó theo giờ Việt Nam. */
const ngayToiIso = (d: string) => (d ? new Date(`${d}T23:59:59+07:00`).toISOString() : null);
const isoToiNgay = (s?: string | null) => (s ? new Date(new Date(s).getTime() + 7 * 3600_000).toISOString().slice(0, 10) : '');
const loi = (e: unknown) => (e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Có lỗi, thử lại sau';
const so = (n: number) => n.toLocaleString('vi-VN');

function ChonBaiThu({ v, onDoi, nhan, tran, macDinh }: { v?: number | null; onDoi: (n: number | null) => void; nhan: string; tran: number; macDinh: string }) {
  return (
    <select aria-label={nhan} className={O} value={v ?? ''} onChange={(e) => onDoi(e.target.value === '' ? null : Number(e.target.value))}>
      <option value="">{macDinh}</option>
      {Array.from({ length: tran + 1 }, (_, i) => <option key={i} value={i}>{i === 0 ? 'Không cho thử' : `${i} bài thử`}</option>)}
    </select>
  );
}

export default function QuyenKhoaHocPage() {
  const [d, setD] = useState<DuLieu | null>(null);
  const [nhap, setNhap] = useState<Nhap>(RONG);
  const [tim, setTim] = useState('');
  const [loc, setLoc] = useState<'tat-ca' | PhamVi | 'rieng' | 'khong-free'>('tat-ca');
  const [hien, setHien] = useState(TRANG);
  const [ah, setAh] = useState<AnhHuong | null>(null);
  const [ban, setBan] = useState(false);

  const tai = useCallback(async () => {
    try { setD((await api.get<{ data: DuLieu }>('/admin/quyen-khoa-hoc')).data.data); } catch (e) { toast.error(loi(e)); }
  }, []);
  useEffect(() => { void tai(); }, [tai]);

  const soDoi = (nhap.giuNguoiCu !== undefined ? 1 : 0) + Object.keys(nhap.chung).length + Object.keys(nhap.khoa).length;
  const than = () => ({
    doi: {
      ...(nhap.giuNguoiCu !== undefined ? { giuNguoiCu: nhap.giuNguoiCu } : {}),
      ...(Object.keys(nhap.chung).length ? { chung: nhap.chung } : {}),
      ...(Object.keys(nhap.khoa).length ? { khoa: nhap.khoa } : {}),
      ...(Object.keys(nhap.gia).length ? { gia: nhap.gia } : {}),
    },
    phienBan: d?.cauHinh.phienBan,
  });

  const xem = async () => {
    setBan(true);
    try { setAh((await api.post<{ data: AnhHuong }>('/admin/quyen-khoa-hoc/xem-truoc', than())).data.data); } catch (e) { toast.error(loi(e)); } finally { setBan(false); }
  };
  const luu = async () => {
    setBan(true);
    try {
      await api.put('/admin/quyen-khoa-hoc', than());
      toast.success('Đã lưu. Có hiệu lực ngay.');
      setAh(null); setNhap(RONG);
      await tai();
    } catch (e) { toast.error(loi(e)); } finally { setBan(false); }
  };

  const ds = useMemo(() => {
    const q = tim.trim().toLowerCase();
    return (d?.khoa ?? []).filter((k) => (loc === 'tat-ca' || (loc === 'rieng' ? k.rieng || nhap.khoa[k.id] : loc === 'khong-free' ? k.kieu !== 'FREE' : k.phamVi === loc))
      && (!q || `${k.ten} ${k.slug} ${k.ma ?? ''}`.toLowerCase().includes(q)));
  }, [d, tim, loc, nhap.khoa]);

  if (!d) return <p className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Đang tải…</p>;

  const mucChung = (pv: PhamVi): Muc => nhap.chung[pv] ?? d.cauHinh.chung[pv];
  const doiChung = (pv: PhamVi, x: Partial<Muc>) => {
    const { cheDo, mienPhiToi, soBaiThu } = { ...mucChung(pv), ...x };
    setNhap((n) => ({ ...n, chung: { ...n.chung, [pv]: { cheDo, mienPhiToi: mienPhiToi ?? null, soBaiThu: soBaiThu ?? null } } }));
  };
  const mucKhoa = (k: Khoa): Muc => (k.id in nhap.khoa ? nhap.khoa[k.id] : k.rieng) ?? { cheDo: 'CHUNG' };
  /** Khoá đã là trả phí / cần mã từ trước, admin chưa chọn gì ở đây ⇒ giữ nguyên cho tới khi chọn hẳn một chế độ. */
  const giuCu = (k: Khoa) => k.nguon === 'CSDL' && !k.rieng && !(k.id in nhap.khoa);
  const doiKhoa = (k: Khoa, x: Partial<Muc>) => {
    const { cheDo, mienPhiToi, soBaiThu } = { ...mucKhoa(k), ...x };
    setNhap((n) => {
      const gia = { ...n.gia };
      if (cheDo !== 'PAID') delete gia[k.id];
      return { ...n, gia, khoa: { ...n.khoa, [k.id]: { cheDo, mienPhiToi: cheDo === 'PRO' || cheDo === 'PAID' ? mienPhiToi ?? null : null, soBaiThu: soBaiThu ?? null } } };
    });
  };
  const giuNguoiCu = nhap.giuNguoiCu ?? d.cauHinh.giuNguoiCu;

  return (
    <div className="pb-24">
      <PageHeader eyebrow="HỌC TẬP" title="Quyền học" description="Khoá nào miễn phí khi có tài khoản, khoá nào chỉ Pro, khoá nào trả phí riêng. Khách chưa đăng nhập luôn chỉ xem được các bài học thử." />
      <div className="grid gap-5">
        <Section title="Mức chung" icon={SlidersHorizontal}>
          <div className="grid gap-4 md:grid-cols-2">
            {(['courses', 'academy'] as const).map((pv) => {
              const m = mucChung(pv);
              return (
                <fieldset key={pv} className="grid gap-2">
                  <legend className="mb-1 text-sm font-semibold">{TEN_PV[pv]} · {so(d.khoa.filter((k) => k.phamVi === pv).length)} khoá</legend>
                  <select aria-label={`Mức chung ${TEN_PV[pv]}`} className={O} value={m.cheDo} onChange={(e) => doiChung(pv, { cheDo: e.target.value as CheDo, ...(e.target.value === 'FREE' ? { mienPhiToi: null } : {}) })}>
                    <option value="FREE">Miễn phí khi có tài khoản</option>
                    <option value="PRO">Chỉ Pro</option>
                  </select>
                  {m.cheDo === 'PRO' && (
                    <label className="flex flex-wrap items-center gap-2 text-sm">Vẫn miễn phí tới hết ngày
                      <input type="date" className={O} value={isoToiNgay(m.mienPhiToi)} onChange={(e) => doiChung(pv, { mienPhiToi: ngayToiIso(e.target.value) })} />
                    </label>
                  )}
                  <ChonBaiThu nhan={`Số bài học thử ${TEN_PV[pv]}`} v={m.soBaiThu} tran={d.tranBaiThu} macDinh={`${d.soBaiThuMacDinh} bài thử (mặc định)`} onDoi={(n) => doiChung(pv, { soBaiThu: n })} />
                </fieldset>
              );
            })}
          </div>
          <label className="mt-4 flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1 h-4 w-4" checked={giuNguoiCu} onChange={(e) => setNhap((n) => ({ ...n, giuNguoiCu: e.target.checked }))} />
            <span>Người đã ghi danh trước khi khoá thôi miễn phí vẫn giữ quyền học. Tắt đi thì họ cũng phải có Pro hoặc mua khoá.</span>
          </label>
        </Section>

        <Section title="Từng khoá" icon={KeyRound}>
          <div className="mb-3 flex flex-wrap gap-2">
            <input type="search" aria-label="Tìm khoá" placeholder="Tên, mã hoặc slug" className={`${O} min-w-56 flex-1`} value={tim} onChange={(e) => { setTim(e.target.value); setHien(TRANG); }} />
            <select aria-label="Lọc khoá" className={O} value={loc} onChange={(e) => { setLoc(e.target.value as typeof loc); setHien(TRANG); }}>
              <option value="tat-ca">Tất cả</option><option value="courses">Courses</option><option value="academy">Academy</option>
              <option value="rieng">Có lựa chọn riêng</option><option value="khong-free">Đang không miễn phí</option>
            </select>
          </div>
          <ul className="divide-y divide-[var(--a-border,rgba(128,128,128,.25))]">
            {ds.slice(0, hien).map((k) => {
              const m = mucKhoa(k);
              return (
                <li key={k.id} className="grid gap-2 py-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{pickLang(k.ten, 'vi')}{k.id in nhap.khoa && ' (đã sửa, chưa lưu)'}</p>
                    <p className="text-xs opacity-70">
                      {k.ma ? `${k.ma} · ` : ''}{TEN_PV[k.phamVi]} · đang: {TEN_KIEU[k.kieu]}{k.mienPhiToi ? ` tới ${new Date(k.mienPhiToi).toLocaleDateString('vi-VN')}, sau đó ${TEN_KIEU[k.goc]}` : ''} · {so(k.soGhiDanh)} ghi danh
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select aria-label={`Chế độ của ${pickLang(k.ten, 'vi')}`} className={O} value={giuCu(k) ? '' : m.cheDo} onChange={(e) => { if (e.target.value) doiKhoa(k, { cheDo: e.target.value as CheDo }); }}>
                      {giuCu(k) && <option value="">{TEN_KIEU[k.kieu]} (cài từ trước)</option>}
                      {(['CHUNG', 'FREE', 'PRO', 'PAID'] as const).map((x) => <option key={x} value={x}>{TEN_KIEU[x]}</option>)}
                    </select>
                    {m.cheDo === 'PAID' && (
                      <input type="number" min={1000} step={1000} aria-label="Giá (đ)" placeholder="Giá (đ)" className={`${O} w-32`} value={nhap.gia[k.id] ?? (k.gia || '')}
                        onChange={(e) => { doiKhoa(k, {}); const g = Number(e.target.value); setNhap((n) => ({ ...n, gia: { ...n.gia, [k.id]: g } })); }} />
                    )}
                    {(m.cheDo === 'PRO' || m.cheDo === 'PAID') && (
                      <label className="flex items-center gap-1.5 text-xs">Miễn phí tới
                        <input type="date" className={O} value={isoToiNgay(m.mienPhiToi)} onChange={(e) => doiKhoa(k, { mienPhiToi: ngayToiIso(e.target.value) })} />
                      </label>
                    )}
                    {!giuCu(k) && <ChonBaiThu nhan={`Số bài học thử của ${pickLang(k.ten, 'vi')}`} v={m.soBaiThu} tran={d.tranBaiThu} macDinh="Bài thử: theo chung" onDoi={(n) => doiKhoa(k, { soBaiThu: n })} />}
                  </div>
                </li>
              );
            })}
          </ul>
          {ds.length === 0 && <p className="py-6 text-sm opacity-70">Không có khoá nào khớp.</p>}
          {ds.length > hien && <Button variant="secondary" size="sm" className="mt-3" onClick={() => setHien((n) => n + TRANG)}>Hiện thêm ({so(ds.length - hien)})</Button>}
        </Section>

        <Section title="Nhật ký thay đổi" icon={ScrollText}>
          {d.nhatKy.length === 0 ? <p className="text-sm opacity-70">Chưa có thay đổi nào.</p> : (
            <ul className="grid gap-3 text-sm">
              {d.nhatKy.map((n) => (
                <li key={n.luc}>
                  <p className="font-medium">{new Date(n.luc).toLocaleString('vi-VN')} · {n.ten}</p>
                  {n.doi.map((x, i) => <p key={i} className="opacity-80">{x.gi}: {x.tu} → {x.sang}</p>)}
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      {soDoi > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex flex-wrap items-center justify-end gap-3 border-t border-ct-border bg-ct-surface px-4 py-3 text-ct-text">
          <span className="mr-auto text-sm">{soDoi} thay đổi chưa lưu</span>
          <Button variant="ghost" onClick={() => setNhap(RONG)}>Bỏ thay đổi</Button>
          <Button variant="primary" loading={ban && !ah} onClick={() => void xem()}>Xem ảnh hưởng và lưu</Button>
        </div>
      )}

      <Modal open={!!ah} onClose={() => setAh(null)} title="Lưu thay đổi quyền học?"
        footer={<><Button variant="ghost" onClick={() => setAh(null)}>Quay lại</Button><Button variant="primary" loading={ban} onClick={() => void luu()}>Lưu, có hiệu lực ngay</Button></>}>
        {ah && (
          <ul className="grid gap-2 text-sm">
            {ah.khoaHetMienPhi > 0 && <li><b>{so(ah.khoaHetMienPhi)} khoá</b> thôi miễn phí.</li>}
            {ah.khoaThanhMienPhi > 0 && <li><b>{so(ah.khoaThanhMienPhi)} khoá</b> thành miễn phí.</li>}
            {ah.khoaDoiKhac > 0 && <li><b>{so(ah.khoaDoiKhac)} khoá</b> đổi giữa chỉ Pro và trả phí.</li>}
            {ah.khoaDoiBaiThu > 0 && <li><b>{so(ah.khoaDoiBaiThu)} khoá</b> đổi số bài học thử.</li>}
            {(ah.khoaHetMienPhi > 0 || ah.nguoiMatQuyen > 0 || ah.nguoiGiuQuyen > 0) && (
              <>
                <li><b>{so(ah.nguoiMatQuyen)} người</b> đã ghi danh sẽ mất quyền học, <b>{so(ah.nguoiGiuQuyen)} người</b> giữ quyền.</li>
                <li>{so(ah.taiKhoanThuong)} tài khoản không có Pro sẽ không vào được các khoá này nếu chưa ghi danh.</li>
              </>
            )}
            {ah.viDu.length > 0 && <li className="opacity-80">Ví dụ: {ah.viDu.join(', ')}</li>}
            {ah.khoaHetMienPhi + ah.khoaThanhMienPhi + ah.khoaDoiKhac + ah.khoaDoiBaiThu + ah.nguoiMatQuyen + ah.nguoiGiuQuyen === 0 && <li>Hiện chưa có khoá hay người nào đổi quyền. Lựa chọn vẫn được lưu.</li>}
          </ul>
        )}
      </Modal>
    </div>
  );
}
