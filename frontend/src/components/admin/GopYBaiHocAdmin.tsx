'use client';

/**
 * /admin/gop-y?muc=bai-hoc (31/12/2026) — góp ý cho BÀI HỌC của mọi khoá (`course_suggestions`): gửi từ ô dưới bài,
 * từ chat CuongMini, từ đoạn bôi đen và từ trang góp ý của khoá. Mặc định hiện việc CHƯA xử lý.
 * Lưu kết luận ⇒ người gửi nhận thông báo chuông (một lần cho một lần bấm Lưu: trạng thái và câu trả lời đi cùng nhau).
 */
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Loader2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { courseSuggestionsApi } from '@/lib/api';
import {
  CHU_GOP_Y, LOAI, TRANG_THAI, dinhDangMoc, type GopYKhoa, type LoaiGopY, type TongQuanGopYKhoa, type TrangGopYKhoa, type TrangThaiGopY,
} from '@/lib/gopYKhoa';
import { cn, pickLang } from '@/lib/utils';

const t = CHU_GOP_Y.vi;
const CHUA_XU_LY = 'MOI,DANG_DOI_CHIEU';
const MAU: Record<TrangThaiGopY, string> = {
  MOI: 'bg-indigo-500/15 text-indigo-200 border-indigo-500/30',
  DANG_DOI_CHIEU: 'bg-amber-500/15 text-amber-200 border-amber-500/30',
  DA_CO: 'bg-emerald-500/15 text-emerald-200 border-emerald-500/30',
  NEN_BO_SUNG: 'bg-orange-500/15 text-orange-200 border-orange-500/30',
  DA_LEN_KE_HOACH: 'bg-sky-500/15 text-sky-200 border-sky-500/30',
  DA_BO_SUNG: 'bg-emerald-500/15 text-emerald-200 border-emerald-500/30',
  KHONG_CHINH_XAC: 'bg-rose-500/15 text-rose-200 border-rose-500/30',
  TRUNG: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  AN: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
};
const o = 'rounded-xl border border-white/[0.06] bg-white/[0.02]';
const oChon = 'min-h-[36px] max-w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-[13px] text-text-primary';
const ngay = (iso: string) => new Date(iso).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
const vi = (s: string) => pickLang(s, 'vi');

/** Mở đúng bài, đúng mốc video của góp ý. */
export function duongToiBai(g: Pick<GopYKhoa, 'course' | 'lesson' | 'thoiDiemGiay' | 'nguonVideo'>): string {
  if (!g.lesson) return `/courses/${g.course.slug}`;
  const q = new URLSearchParams({ lessonId: String(g.lesson.id) });
  if (g.thoiDiemGiay != null) { q.set('t', String(g.thoiDiemGiay)); if (g.nguonVideo) q.set('track', g.nguonVideo); }
  return `/courses/${g.course.slug}/learn?${q}`;
}

function ChiTiet({ g, onLuu }: { g: GopYKhoa; onLuu: (g: GopYKhoa) => void }) {
  const [trangThai, datTrangThai] = useState(g.trangThai);
  const [traLoi, datTraLoi] = useState(g.ketQuaDoiChieu ?? '');
  const [dang, datDang] = useState(false);
  useEffect(() => { datTrangThai(g.trangThai); datTraLoi(g.ketQuaDoiChieu ?? ''); }, [g.id, g.trangThai, g.ketQuaDoiChieu]);
  const doi = trangThai !== g.trangThai || traLoi.trim() !== (g.ketQuaDoiChieu ?? '');

  const luu = async () => {
    datDang(true);
    try {
      const r = await courseSuggestionsApi.review(g.id, {
        ...(trangThai !== g.trangThai ? { trangThai } : {}),
        ...(traLoi.trim() !== (g.ketQuaDoiChieu ?? '') ? { ketQuaDoiChieu: traLoi.trim() || null } : {}),
      });
      onLuu(r.data.data);
      toast.success('Đã lưu');
    } catch (e) {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Lưu không được, thử lại');
    } finally { datDang(false); }
  };

  return (
    <div className={`${o} space-y-4 p-4`}>
      <div>
        <p className="text-[14px] font-semibold text-text-primary">{g.lesson ? vi(g.lesson.title) : 'Cả khoá'}</p>
        <p className="mt-0.5 text-[12.5px] text-text-muted">{vi(g.course.title)}</p>
        <a href={duongToiBai(g)} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex min-h-[32px] items-center gap-1.5 text-[13px] text-indigo-300 hover:underline">
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />Mở bài{g.thoiDiemGiay != null ? ` ở ${dinhDangMoc(g.thoiDiemGiay)}${g.nguonVideo ? ` (video ${g.nguonVideo})` : ''}` : ''}
        </a>
      </div>
      <p className="whitespace-pre-wrap break-words rounded-lg bg-white/[0.03] p-3 text-[13.5px] leading-relaxed text-text-primary">{g.noiDung}</p>
      {g.tuSai && <p className="text-[13px] text-text-secondary">Đọc sai: <b className="text-text-primary">{g.tuSai}</b>{g.nenDoc && <>, nên đọc <b className="text-text-primary">{g.nenDoc}</b></>}</p>}
      {g.nguon && <a href={g.nguon} target="_blank" rel="noopener noreferrer nofollow" className="block break-all text-[12.5px] text-indigo-300 hover:underline">{g.nguon}</a>}

      <label className="block text-[13px] text-text-secondary">Trạng thái
        <select value={trangThai} onChange={(e) => datTrangThai(e.target.value as TrangThaiGopY)} className={cn(oChon, 'mt-1.5 block w-full')}>
          {TRANG_THAI.map((k) => <option key={k} value={k}>{t.tenTrangThai[k]}</option>)}
        </select>
      </label>
      <label className="block text-[13px] text-text-secondary">Trả lời người gửi (hiện công khai dưới bài)
        <textarea value={traLoi} onChange={(e) => datTraLoi(e.target.value)} rows={4} maxLength={5000}
          placeholder="Đã sửa gì, ở bài nào…"
          className="mt-1.5 w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[13.5px] leading-relaxed text-text-primary placeholder:text-text-muted focus:border-indigo-500/50 focus:outline-none" />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => void luu()} disabled={!doi || dang}
          className="inline-flex min-h-[36px] items-center gap-2 rounded-lg bg-indigo-600 px-4 text-[13px] font-semibold text-white hover:bg-indigo-500 disabled:opacity-40">
          {dang && <Loader2 className="h-3.5 w-3.5 animate-spin" />}Lưu và báo người gửi
        </button>
        {g.nguoiDoiChieu && g.doiChieuLuc && <span className="text-[12px] text-text-muted">Lần trước: {g.nguoiDoiChieu}, {ngay(g.doiChieuLuc)}</span>}
      </div>
    </div>
  );
}

export default function GopYBaiHocAdmin({ onDem }: { onDem?: (n: number) => void }) {
  const [tq, datTq] = useState<TongQuanGopYKhoa | null>(null);
  const [ds, datDs] = useState<TrangGopYKhoa | null>(null);
  const [trangThai, datTrangThai] = useState(CHUA_XU_LY);
  const [loai, datLoai] = useState('');
  const [khoa, datKhoa] = useState('');
  const [trang, datTrang] = useState(1);
  const [chon, datChon] = useState<number | null>(null);
  const [dangTai, datDangTai] = useState(false);
  const [hong, datHong] = useState(false);

  const taiTong = useCallback(async () => {
    try { const r = await courseSuggestionsApi.adminTongQuan(); datTq(r.data.data); onDem?.(r.data.data.chuaXuLy); } catch { /* bảng tổng hỏng thì danh sách vẫn dùng được */ }
  }, [onDem]);
  const tai = useCallback(async () => {
    datDangTai(true);
    try {
      const r = await courseSuggestionsApi.adminList({
        page: trang, limit: 20, ...(trangThai ? { trangThai } : {}), ...(loai ? { loai } : {}), ...(khoa ? { courseSlug: khoa } : {}),
      });
      datDs(r.data.data); datHong(false);
    } catch { datHong(true); } finally { datDangTai(false); }
  }, [trang, trangThai, loai, khoa]);
  useEffect(() => { void tai(); }, [tai]);
  useEffect(() => { void taiTong(); }, [taiTong]);

  const dangChon = ds?.items.find((x) => x.id === chon) ?? null;
  const doiLoc = (f: () => void) => { f(); datTrang(1); datChon(null); };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Lọc trạng thái" value={trangThai} onChange={(e) => doiLoc(() => datTrangThai(e.target.value))} className={oChon}>
          <option value={CHUA_XU_LY}>Chưa xử lý{tq ? ` (${tq.chuaXuLy})` : ''}</option>
          <option value="">Tất cả{tq ? ` (${tq.tong})` : ''}</option>
          {TRANG_THAI.map((k) => <option key={k} value={k}>{t.tenTrangThai[k]}{tq?.theoTrangThai[k] ? ` (${tq.theoTrangThai[k]})` : ''}</option>)}
        </select>
        <select aria-label="Lọc loại" value={loai} onChange={(e) => doiLoc(() => datLoai(e.target.value))} className={oChon}>
          <option value="">Mọi loại</option>
          {LOAI.map((k: LoaiGopY) => <option key={k} value={k}>{t.tenLoai[k]}</option>)}
        </select>
        {!!tq?.khoaConCho.length && (
          <select aria-label="Lọc khoá" value={khoa} onChange={(e) => doiLoc(() => datKhoa(e.target.value))} className={oChon}>
            <option value="">Mọi khoá</option>
            {tq.khoaConCho.map((k) => <option key={k.slug} value={k.slug}>{vi(k.title)} ({k.so})</option>)}
          </select>
        )}
        <button type="button" onClick={() => { void tai(); void taiTong(); }} aria-label="Tải lại"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-text-muted hover:bg-white/[0.05] hover:text-text-primary">
          <RefreshCw className={cn('h-4 w-4', dangTai && 'animate-spin')} />
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="space-y-2">
          {hong ? <p className="p-4 text-[13px] text-rose-300">Không tải được danh sách. Bấm nút tải lại ở trên.</p>
            : !ds ? <div className="flex items-center gap-2 p-4 text-text-muted"><Loader2 className="h-4 w-4 animate-spin" />Đang tải…</div>
              : ds.items.length === 0 ? <p className="p-4 text-[13px] text-text-muted">{trangThai === CHUA_XU_LY && !loai && !khoa ? 'Không còn góp ý nào chờ xử lý.' : 'Không có góp ý nào khớp bộ lọc.'}</p>
                : ds.items.map((g) => (
                  <button key={g.id} type="button" onClick={() => datChon(g.id)} aria-pressed={chon === g.id}
                    className={cn(`${o} block w-full p-3 text-left hover:bg-white/[0.04]`, chon === g.id && 'border-indigo-500/50 bg-indigo-500/[0.06]')}>
                    <span className="flex items-center gap-2 text-[12.5px]">
                      <b className="text-text-primary">{t.tenLoai[g.loai]}</b>
                      {g.soPhieu > 0 && <span className="text-text-muted">{g.soPhieu} người cũng thấy cần</span>}
                      <span className={cn('ml-auto shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold', MAU[g.trangThai])}>{t.tenTrangThai[g.trangThai]}</span>
                    </span>
                    <span className="mt-1 line-clamp-2 break-words text-[13px] text-text-secondary">{g.noiDung}</span>
                    <span className="mt-1 block text-[12px] text-text-muted">{g.lesson ? vi(g.lesson.title) : vi(g.course.title)}</span>
                    <span className="block text-[12px] text-text-muted">{g.nguoiGui?.ten ?? g.tenAi ?? 'Ẩn danh'}, {ngay(g.createdAt)}</span>
                  </button>
                ))}
          {ds && ds.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2 text-[12.5px] text-text-muted">
              <button type="button" aria-label="Trang trước" disabled={trang <= 1} onClick={() => datTrang((n) => n - 1)} className="rounded p-2 hover:bg-white/[0.05] disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
              Trang {trang}/{ds.totalPages}
              <button type="button" aria-label="Trang sau" disabled={trang >= ds.totalPages} onClick={() => datTrang((n) => n + 1)} className="rounded p-2 hover:bg-white/[0.05] disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
            </div>
          )}
        </div>
        <div className="lg:sticky lg:top-4 lg:self-start">
          {dangChon
            ? <ChiTiet g={dangChon} onLuu={(g) => { datDs((cu) => (cu ? { ...cu, items: cu.items.map((x) => (x.id === g.id ? g : x)) } : cu)); void taiTong(); }} />
            : ds && ds.items.length > 0 && <p className={`${o} p-6 text-center text-[13px] text-text-muted`}>Chọn một góp ý để xem và trả lời.</p>}
        </div>
      </div>
    </div>
  );
}
