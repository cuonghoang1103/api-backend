'use client';

/**
 * Code Lab — "Luyện phỏng vấn" kiểu LeetCode (07/12/2026).
 *
 * Một trang cho người luyện thuật toán đều đặn (sinh viên SE nhắm thực tập Java/Spring, Node):
 *   • Bài hôm nay (máy chủ chọn tất định theo ngày giờ VN) + chuỗi ngày + lịch 12 tuần.
 *   • Bảng mọi đề của bộ phỏng vấn (và CSD201): trạng thái, dạng, độ khó, tỉ lệ đạt, thời gian —
 *     lọc/tìm/sắp xếp/phân trang, nút "Bài ngẫu nhiên". Trạng thái lọc nằm trên URL (chia sẻ được).
 *   • Lộ trình theo dạng (kiểu NeetCode) + thống kê theo độ khó, dạng mạnh/yếu.
 * Dữ liệu: MỘT lời gọi `GET /code-lab/phong-van` (codeLab.phongVan.service.ts) — không bảng mới.
 * Khách xem được hết danh sách; trạng thái/streak cần đăng nhập (lượt nộp của khách không lưu).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowDown, ArrowUp, CheckCircle2, ChevronLeft, ChevronRight, CircleDot, Circle, List, Map as MapIcon, Search, Shuffle, X,
} from 'lucide-react';
import { codeLabApi } from '@/lib/code-lab-api';
import { thamSoVe } from '@/lib/codelabPractice';
import { docTruyVan, ghiTruyVan } from '@/components/sach-hoc/moiTruong';
import { useAuthStore } from '@/store/authStore';
import type { CodeDifficulty, PvDe, PvGoi } from '@/types/code-lab';
import {
  LOC_RONG, NHAN_DO_KHO, chonNgauNhien, locDe, loTrinh, sapXep, tenDangNgan, thongKe, trangThaiCua,
  type BoLoc, type ChieuSapXep, type KhoaSapXep, type TrangThai,
} from '@/components/code-lab/phong-van/logic';
import { BaiHomNay, ChuoiNgay } from '@/components/code-lab/phong-van/HangTren';
import { ThongKePanel } from '@/components/code-lab/phong-van/ThongKePanel';
import { LoTrinhView } from '@/components/code-lab/phong-van/LoTrinhView';

const MOI_TRANG = 50;
const VE = thamSoVe('/code-lab/phong-van', 'Luyện phỏng vấn');
const duongDe = (p: Pick<PvDe, 'trackSlug' | 'slug'>) => `/code-lab/${p.trackSlug}/${p.slug}?${VE}`;
const TEN_BO: Record<string, { ten: string; phu: string }> = {
  'dsa-interview-practice': { ten: 'Phỏng vấn DSA', phu: 'JavaScript · chấm tự động' },
  'csd201-practice': { ten: 'CSD201', phu: 'Java · tự chấm trên máy' },
};
const KHOA_SX: KhoaSapXep[] = ['thuTu', 'ten', 'doKho', 'tiLe', 'phut'];

function TrangThaiIcon({ s }: { s: TrangThai }) {
  const nhan = s === 'SOLVED' ? 'Đã đạt' : s === 'IN_PROGRESS' ? 'Đang làm' : 'Chưa làm';
  return (
    <span className="pv-st" data-s={s} title={nhan} aria-label={nhan}>
      {s === 'SOLVED' ? <CheckCircle2 size={18} /> : s === 'IN_PROGRESS' ? <CircleDot size={18} /> : <Circle size={16} />}
    </span>
  );
}

export default function PhongVanPage() {
  const router = useRouter();
  const isAuthed = useAuthStore((s) => s.isAuthenticated);
  const [goi, setGoi] = useState<PvGoi | null>(null);
  const [loi, setLoi] = useState(false);
  const [loc, setLoc] = useState<BoLoc>(LOC_RONG);
  const [khoa, setKhoa] = useState<KhoaSapXep>('thuTu');
  const [chieu, setChieu] = useState<ChieuSapXep>('tang');
  const [trang, setTrang] = useState(1);
  const [xem, setXem] = useState<'ds' | 'lt'>('ds');
  const [daDocUrl, setDaDocUrl] = useState(false);

  useEffect(() => {
    let huy = false;
    codeLabApi.getPhongVan()
      .then((r) => { if (!huy) { setGoi(r.data.data); setLoi(false); } })
      .catch(() => { if (!huy) setLoi(true); });
    return () => { huy = true; };
  }, [isAuthed]);

  // URL → trạng thái (một lần, sau khi có dữ liệu để biết bộ mặc định)
  useEffect(() => {
    if (!goi || daDocUrl) return;
    const q = docTruyVan();
    const bo = q.get('bo');
    const kho = q.get('kho') as CodeDifficulty | null;
    const tt = q.get('tt') as TrangThai | null;
    const sx = q.get('sx') as KhoaSapXep | null;
    setLoc({
      bo: bo === 'tat-ca' ? '' : bo && goi.tracks.some((t) => t.slug === bo) ? bo : (goi.tracks[0]?.slug ?? ''),
      q: q.get('q') ?? '',
      dang: q.get('dang') ? Number(q.get('dang')) || null : null,
      doKho: kho && ['EASY', 'MEDIUM', 'HARD'].includes(kho) ? kho : '',
      trangThai: tt && ['SOLVED', 'IN_PROGRESS', 'TODO'].includes(tt) ? tt : '',
    });
    if (sx && KHOA_SX.includes(sx)) setKhoa(sx);
    if (q.get('chieu') === 'giam') setChieu('giam');
    if (q.get('xem') === 'lo-trinh') setXem('lt');
    setTrang(Math.max(1, Number(q.get('trang')) || 1));
    setDaDocUrl(true);
  }, [goi, daDocUrl]);

  // trạng thái → URL (replaceState, không thêm lịch sử)
  useEffect(() => {
    if (!daDocUrl || !goi) return;
    ghiTruyVan((q) => {
      const dat = (k: string, v: string | null | undefined) => { if (v) q.set(k, v); else q.delete(k); };
      dat('bo', loc.bo === (goi.tracks[0]?.slug ?? '') ? null : loc.bo || 'tat-ca');
      dat('q', loc.q.trim() || null);
      dat('dang', loc.dang != null ? String(loc.dang) : null);
      dat('kho', loc.doKho || null);
      dat('tt', loc.trangThai || null);
      dat('sx', khoa === 'thuTu' ? null : khoa);
      dat('chieu', chieu === 'giam' ? 'giam' : null);
      dat('xem', xem === 'lt' ? 'lo-trinh' : null);
      dat('trang', trang > 1 ? String(trang) : null);
    });
  }, [loc, khoa, chieu, trang, xem, daDocUrl, goi]);

  const me = goi?.me ?? null;
  const tenModule = useMemo(() => new Map((goi?.patterns ?? []).map((m) => [m.id, m.name])), [goi]);
  const thuTuGoc = useMemo(() => new Map((goi?.problems ?? []).map((p, i) => [p.id, i])), [goi]);
  // Số thứ tự kiểu LeetCode: theo thứ tự lộ trình TRONG từng bộ
  const soThuTu = useMemo(() => {
    const dem = new Map<string, number>();
    const out = new Map<number, number>();
    for (const p of goi?.problems ?? []) {
      const n = (dem.get(p.trackSlug) ?? 0) + 1;
      dem.set(p.trackSlug, n);
      out.set(p.id, n);
    }
    return out;
  }, [goi]);

  const daLoc = useMemo(() => (goi ? sapXep(locDe(goi.problems, loc, me), khoa, chieu, thuTuGoc) : []), [goi, loc, me, khoa, chieu, thuTuGoc]);
  const soTrang = Math.max(1, Math.ceil(daLoc.length / MOI_TRANG));
  const trangNay = Math.min(trang, soTrang);
  const hang = daLoc.slice((trangNay - 1) * MOI_TRANG, trangNay * MOI_TRANG);

  const boLoTrinh = loc.bo || goi?.tracks[0]?.slug || '';
  const chuongs = useMemo(() => (goi ? loTrinh(goi, boLoTrinh) : []), [goi, boLoTrinh]);
  const tk = useMemo(() => (goi ? thongKe(goi, loc.bo) : null), [goi, loc.bo]);
  const deNgay = useMemo(() => goi?.problems.find((p) => p.id === goi.daily) ?? null, [goi]);
  // Đề kế tiếp theo lộ trình của bộ đầu: đề đầu tiên chưa đạt (khác bài hôm nay)
  const deTiep = useMemo(() => {
    if (!goi) return null;
    const bo = goi.tracks[0]?.slug;
    const p = goi.problems.find((x) => x.trackSlug === bo && x.id !== goi.daily && trangThaiCua(x.id, goi.me) !== 'SOLVED');
    return p ? { de: p, href: duongDe(p), tenDang: tenDangNgan(tenModule.get(p.moduleId) ?? '') } : null;
  }, [goi, tenModule]);
  const dangTrongBo = useMemo(() => (goi?.patterns ?? []).filter((m) => (!loc.bo || m.trackSlug === loc.bo) && goi!.problems.some((p) => p.moduleId === m.id)), [goi, loc.bo]);

  const sua = useCallback((p: Partial<BoLoc>) => { setLoc((l) => ({ ...l, ...p })); setTrang(1); }, []);
  const chonDang = useCallback((id: number) => {
    const m = goi?.patterns.find((x) => x.id === id);
    setLoc((l) => ({ ...l, dang: id, bo: m ? m.trackSlug : l.bo }));
    setTrang(1);
    setXem('ds');
    requestAnimationFrame(() => document.getElementById('pv-bang')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }, [goi]);
  const bamSapXep = (k: KhoaSapXep) => {
    if (k === khoa) setChieu((c) => (c === 'tang' ? 'giam' : 'tang'));
    else { setKhoa(k); setChieu(k === 'tiLe' ? 'giam' : 'tang'); }
    setTrang(1);
  };
  const ngauNhien = () => {
    const p = chonNgauNhien(daLoc.length ? daLoc : goi?.problems ?? [], me);
    if (p) router.push(duongDe(p));
  };
  const loginHref = `/login?redirect=${encodeURIComponent('/code-lab/phong-van')}`;
  const coLoc = !!(loc.q || loc.dang != null || loc.doKho || loc.trangThai);

  const th = (k: KhoaSapXep, children: React.ReactNode, className = '') => (
    <th key={k} className={`pv-th ${className}`} aria-sort={khoa === k ? (chieu === 'tang' ? 'ascending' : 'descending') : 'none'} scope="col">
      <button type="button" onClick={() => bamSapXep(k)}>
        {children}
        {khoa === k && (chieu === 'tang' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
      </button>
    </th>
  );

  return (
    <div className="pv-root">
      <nav className="pv-crumbs" aria-label="Vị trí">
        <Link href="/code-lab">Code Lab</Link><ChevronRight size={13} aria-hidden /><span style={{ color: 'var(--c-text)' }}>Luyện phỏng vấn</span>
      </nav>
      <header className="pv-head">
        <div>
          <h1 className="pv-title">Luyện phỏng vấn</h1>
          <p className="pv-sub">
            Thuật toán theo <b>dạng bài</b> như LeetCode — mỗi ngày một đề, giữ chuỗi ngày, học theo lộ trình từ hash map tới quy hoạch động.
            Máy chấm chạy ngay trong trình duyệt, có ca ẩn và kiểm hiệu năng.
          </p>
        </div>
        {goi && goi.tracks.length > 1 && (
          <div className="pv-seg" role="group" aria-label="Bộ đề">
            {goi.tracks.map((t) => (
              <button key={t.slug} type="button" aria-pressed={loc.bo === t.slug} onClick={() => sua({ bo: t.slug, dang: null })}>
                {TEN_BO[t.slug]?.ten ?? t.name} <small>{TEN_BO[t.slug]?.phu}</small>
              </button>
            ))}
            <button type="button" aria-pressed={loc.bo === ''} onClick={() => sua({ bo: '', dang: null })}>Tất cả</button>
          </div>
        )}
      </header>

      {loi && (
        <div className="pv-card pv-empty">Không tải được danh sách đề. <button type="button" className="pv-clear" onClick={() => window.location.reload()}>Thử lại</button></div>
      )}

      {!goi && !loi && (
        <>
          <div className="pv-top"><div className="pv-skel" style={{ height: 200 }} /><div className="pv-skel" style={{ height: 200 }} /></div>
          <div className="pv-main"><div className="pv-skel" style={{ height: 560 }} /><div className="pv-skel pv-hide-md" style={{ height: 360 }} /></div>
        </>
      )}

      {goi && tk && (
        <>
          <div className="pv-top">
            <BaiHomNay de={deNgay} tenDang={deNgay ? tenDangNgan(tenModule.get(deNgay.moduleId) ?? '') : ''} me={me} href={deNgay ? duongDe(deNgay) : '#'} homNay={goi.homNay} tiep={deTiep} />
            <ChuoiNgay me={me} homNay={goi.homNay} loginHref={loginHref} />
          </div>

          <div className="pv-main">
            <section id="pv-bang" className="pv-card" style={{ scrollMarginTop: 72, overflow: 'clip' }} aria-label="Danh sách đề">
              <div className="pv-tools">
                <div className="pv-seg" role="group" aria-label="Kiểu xem">
                  <button type="button" aria-pressed={xem === 'ds'} onClick={() => setXem('ds')}><List size={14} /> Danh sách</button>
                  <button type="button" aria-pressed={xem === 'lt'} onClick={() => setXem('lt')}><MapIcon size={14} /> Lộ trình</button>
                </div>
                {xem === 'ds' && (
                  <>
                    <label className="pv-search">
                      <Search size={16} style={{ color: 'var(--c-text-3)' }} aria-hidden />
                      <input value={loc.q} onChange={(e) => sua({ q: e.target.value })} placeholder="Tìm tên đề…" aria-label="Tìm tên đề" />
                      {loc.q && <button type="button" onClick={() => sua({ q: '' })} aria-label="Xoá tìm kiếm"><X size={15} style={{ color: 'var(--c-text-3)' }} /></button>}
                    </label>
                    <select className="pv-select is-dang" value={loc.dang ?? ''} onChange={(e) => sua({ dang: e.target.value ? Number(e.target.value) : null })} aria-label="Dạng bài">
                      <option value="">Mọi dạng</option>
                      {dangTrongBo.map((m) => <option key={m.id} value={m.id}>{m.name.length > 48 ? `${m.name.slice(0, 46)}…` : m.name}</option>)}
                    </select>
                    <select className="pv-select" value={loc.doKho} onChange={(e) => sua({ doKho: e.target.value as CodeDifficulty | '' })} aria-label="Độ khó">
                      <option value="">Mọi độ khó</option>
                      <option value="EASY">Dễ</option>
                      <option value="MEDIUM">Vừa</option>
                      <option value="HARD">Khó</option>
                    </select>
                    {me && (
                      <select className="pv-select" value={loc.trangThai} onChange={(e) => sua({ trangThai: e.target.value as TrangThai | '' })} aria-label="Trạng thái">
                        <option value="">Mọi trạng thái</option>
                        <option value="TODO">Chưa làm</option>
                        <option value="IN_PROGRESS">Đang làm</option>
                        <option value="SOLVED">Đã đạt</option>
                      </select>
                    )}
                    <button type="button" className="pv-btn is-ghost is-sm" onClick={ngauNhien} title="Mở một đề ngẫu nhiên trong danh sách đang lọc (ưu tiên đề chưa đạt)">
                      <Shuffle size={15} /> Bài ngẫu nhiên
                    </button>
                  </>
                )}
              </div>

              {xem === 'lt' ? (
                <>
                  <div className="pv-tools-meta">
                    <span>Học theo thứ tự chặng — bấm một dạng để xem các đề của nó.</span>
                    {!loc.bo && <span>Đang hiện lộ trình của <b>{TEN_BO[boLoTrinh]?.ten ?? boLoTrinh}</b></span>}
                  </div>
                  <LoTrinhView chuongs={chuongs} onChonDang={chonDang} />
                </>
              ) : (
                <>
                  <div className="pv-tools-meta">
                    <span className="pv-num">
                      {daLoc.length.toLocaleString('vi-VN')} đề
                      {me && <> · <span style={{ color: 'var(--c-success)' }}>{daLoc.filter((p) => trangThaiCua(p.id, me) === 'SOLVED').length} đã đạt</span></>}
                    </span>
                    {coLoc && (
                      <span className="flex flex-wrap items-center gap-1.5">
                        {loc.dang != null && (
                          <span className="pv-active-chip">{tenDangNgan(tenModule.get(loc.dang) ?? '')}
                            <button type="button" onClick={() => sua({ dang: null })} aria-label="Bỏ lọc dạng"><X size={12} /></button>
                          </span>
                        )}
                        <button type="button" className="pv-clear" onClick={() => sua({ q: '', dang: null, doKho: '', trangThai: '' })}>Xoá bộ lọc</button>
                      </span>
                    )}
                  </div>
                  {hang.length === 0 ? (
                    <div className="pv-empty">Không có đề nào khớp bộ lọc.</div>
                  ) : (
                    <div style={{ overflowX: 'auto' }}>
                      <table className="pv-table">
                        <thead>
                          <tr>
                            <th className="pv-th" scope="col"><span><span className="sr-only">Trạng thái</span></span></th>
                            {th('thuTu', '#')}
                            {th('ten', 'Tên đề')}
                            <th className="pv-th pv-hide-sm" scope="col"><span>Dạng</span></th>
                            {th('doKho', 'Độ khó')}
                            {th('tiLe', 'Tỉ lệ đạt', 'pv-c-r pv-hide-sm')}
                            {th('phut', 'Thời gian', 'pv-c-r pv-hide-md')}
                          </tr>
                        </thead>
                        <tbody>
                          {hang.map((p) => {
                            const st = trangThaiCua(p.id, me);
                            const dang = tenModule.get(p.moduleId) ?? '';
                            return (
                              <tr key={p.id}>
                                <td className="pv-c-st"><TrangThaiIcon s={st} /></td>
                                <td className="pv-c-no pv-num">{soThuTu.get(p.id)}</td>
                                <td className="pv-c-title">
                                  <Link href={duongDe(p)}>{p.title}</Link>
                                  {p.id === goi.daily && <span className="pv-tag is-daily">Hôm nay</span>}
                                  {!p.graded && <span className="pv-tag" title="Đề chạy & tự chấm trên máy bạn (node cham.mjs)">Tự chấm</span>}
                                  {p.kind !== 'practice' && <span className="pv-tag">{p.kind === 'pe' ? 'PE' : p.kind === 'lab' ? 'Lab' : p.kind}</span>}
                                  <div className="pv-under">
                                    {tenDangNgan(dang)}
                                    {p.acceptance != null && <> · <span className="pv-num">{p.acceptance.toLocaleString('vi-VN')}%</span></>}
                                    {p.minutes != null && <> · <span className="pv-num">{p.minutes}′</span></>}
                                  </div>
                                </td>
                                <td className="pv-c-dang pv-hide-sm">
                                  <button type="button" onClick={() => chonDang(p.moduleId)} title={`Lọc dạng: ${dang}`}>{tenDangNgan(dang)}</button>
                                </td>
                                <td><span className="pv-diff" data-d={p.difficulty}>{NHAN_DO_KHO[p.difficulty]}</span></td>
                                <td className="pv-c-r pv-num pv-hide-sm" title={p.submissions ? `${p.submissions} lượt nộp` : 'Chưa có lượt nộp'}>
                                  {p.acceptance != null ? `${p.acceptance.toLocaleString('vi-VN')}%` : '—'}
                                </td>
                                <td className="pv-c-r pv-num pv-hide-md">{p.minutes != null ? `${p.minutes} phút` : '—'}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {soTrang > 1 && (
                    <nav className="pv-pg" aria-label="Phân trang">
                      <span className="pv-num">{(trangNay - 1) * MOI_TRANG + 1}–{Math.min(trangNay * MOI_TRANG, daLoc.length)} / {daLoc.length}</span>
                      <div className="pv-pg-btns">
                        <button type="button" disabled={trangNay <= 1} onClick={() => setTrang(trangNay - 1)} aria-label="Trang trước"><ChevronLeft size={16} /></button>
                        {Array.from({ length: soTrang }, (_, i) => i + 1)
                          .filter((n) => n === 1 || n === soTrang || Math.abs(n - trangNay) <= 1)
                          .map((n, i, arr) => (
                            <span key={n} className="contents">
                              {i > 0 && n - arr[i - 1] > 1 && <span className="px-1">…</span>}
                              <button type="button" aria-current={n === trangNay ? 'page' : undefined} onClick={() => setTrang(n)}>{n}</button>
                            </span>
                          ))}
                        <button type="button" disabled={trangNay >= soTrang} onClick={() => setTrang(trangNay + 1)} aria-label="Trang sau"><ChevronRight size={16} /></button>
                      </div>
                    </nav>
                  )}
                </>
              )}
            </section>

            <aside className="pv-side" aria-label="Thống kê và lộ trình">
              <ThongKePanel tk={tk} dangNhap={!!me} loginHref={loginHref} onChonDang={chonDang} />
              <section className="pv-card pv-panel" aria-labelledby="pv-lt-h">
                <div className="pv-panel-h">
                  <span id="pv-lt-h" className="inline-flex items-center gap-2"><MapIcon size={16} /> Lộ trình theo dạng</span>
                  <button type="button" className="pv-clear" onClick={() => { setXem('lt'); document.getElementById('pv-bang')?.scrollIntoView({ behavior: 'smooth' }); }}>Xem đủ</button>
                </div>
                <div className="flex flex-col gap-2.5">
                  {chuongs.map((c, i) => (
                    <div key={`${c.so}-${i}`}>
                      <div className="pv-bar-h"><span className="truncate">{c.so != null ? `${c.so}. ` : ''}{c.ten}</span><span className="pv-num pv-muted">{c.dat}/{c.tong}</span></div>
                      <div className="pv-bar"><span style={{ width: `${c.tong ? (c.dat * 100) / c.tong : 0}%` }} /></div>
                    </div>
                  ))}
                </div>
              </section>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
