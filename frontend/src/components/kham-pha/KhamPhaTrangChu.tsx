'use client';

/**
 * ════════════════════════════════════════════════════════════════════
 *  KHÁM PHÁ CÙNG CUONGMINI — trang danh sách (/kham-pha)
 * ════════════════════════════════════════════════════════════════════
 *
 * Lưới video kiểu nền tảng video quen tay: tìm kiếm, chip danh mục, "Tiếp tục xem", nổi bật, thư viện cá nhân
 * (lịch sử / đã thích / xem sau — localStorage, xem `khamPhaStore`).
 *
 * Trạng thái lọc sống trên URL (`?dm=`, `?q=`, `?tab=`) để chia sẻ được và nút Back đúng; đổi bằng `history.replaceState`
 * (không điều hướng lại trang, không tải lại dữ liệu). Chỉ ghi URL khi ĐANG ở `/kham-pha` — trong app desktop đường dẫn
 * thật của cửa sổ không phải đường dẫn web, ghi vào là phá router của app.
 *
 * Dữ liệu: trang máy chủ truyền `duLieuDau` (SSR, có SEO). Không có (app desktop, máy chủ lỗi) ⇒ tự gọi API.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Compass, Search, X, History, Heart, Clock, Sparkles, Play, ListVideo, Trash2, Telescope } from 'lucide-react';
import GauCT from '@/components/linh-vat/GauCT';
import { khamPhaApi, diemTim, duongVideo, type DanhSachKP, type DanhMucKP, type TomTatVideoKP } from '@/lib/khamPha';
import { useKhamPhaStore, dangXemDo, useDaGan } from '@/store/khamPhaStore';
import TheVideo, { BiaVideo, dongPhu } from './TheVideo';
import s from './khamPha.module.css';

export type TabThuVien = '' | 'lich-su' | 'da-thich' | 'xem-sau';
const TAB: { ma: Exclude<TabThuVien, ''>; nhan: string; Icon: typeof History }[] = [
  { ma: 'lich-su', nhan: 'Lịch sử', Icon: History },
  { ma: 'da-thich', nhan: 'Đã thích', Icon: Heart },
  { ma: 'xem-sau', nhan: 'Xem sau', Icon: Clock },
];

function docUrl(): { dm: string; q: string; tab: TabThuVien } {
  if (typeof window === 'undefined') return { dm: '', q: '', tab: '' };
  const p = new URLSearchParams(window.location.search);
  const tab = p.get('tab') ?? '';
  return { dm: p.get('dm') ?? '', q: p.get('q') ?? '', tab: (['lich-su', 'da-thich', 'xem-sau'].includes(tab) ? tab : '') as TabThuVien };
}

export default function KhamPhaTrangChu({ duLieuDau = null, dmDau, qDau, tabDau }: {
  duLieuDau?: DanhSachKP | null;
  dmDau?: string;
  qDau?: string;
  tabDau?: TabThuVien;
}) {
  const [duLieu, datDuLieu] = useState<DanhSachKP | null>(duLieuDau);
  const [loi, datLoi] = useState(false);
  const [dm, datDm] = useState(dmDau ?? '');
  const [q, datQ] = useState(qDau ?? '');
  const [tab, datTab] = useState<TabThuVien>(tabDau ?? '');
  const oTim = useRef<HTMLInputElement>(null);
  const daGan = useDaGan();

  const tienDo = useKhamPhaStore((st) => st.tienDo);
  const daThich = useKhamPhaStore((st) => st.daThich);
  const xemSau = useKhamPhaStore((st) => st.xemSau);
  const xoaLichSu = useKhamPhaStore((st) => st.xoaLichSu);

  /* App desktop / không SSR: không có props ⇒ đọc lọc từ URL + tự tải. */
  useEffect(() => {
    if (dmDau === undefined && qDau === undefined && tabDau === undefined) {
      const u = docUrl();
      datDm(u.dm); datQ(u.q); datTab(u.tab);
    }
    if (duLieuDau) return;
    let huy = false;
    khamPhaApi.danhSach().then((d) => { if (!huy) datDuLieu(d); }).catch(() => { if (!huy) datLoi(true); });
    return () => { huy = true; };
  }, [duLieuDau, dmDau, qDau, tabDau]);

  /* Ghi lọc lên URL (không điều hướng). */
  useEffect(() => {
    if (typeof window === 'undefined' || !/^\/kham-pha\/?$/.test(window.location.pathname)) return;
    const p = new URLSearchParams();
    if (dm) p.set('dm', dm);
    if (q.trim()) p.set('q', q.trim());
    if (tab) p.set('tab', tab);
    const moi = `${window.location.pathname}${p.toString() ? `?${p}` : ''}`;
    if (moi !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(window.history.state, '', moi);
  }, [dm, q, tab]);

  /* Phím "/" ⇒ ô tìm kiếm (như các trang video quen thuộc). */
  useEffect(() => {
    const nghe = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key !== '/' || e.metaKey || e.ctrlKey || t?.closest('input, textarea, [contenteditable="true"]')) return;
      e.preventDefault();
      oTim.current?.focus();
    };
    window.addEventListener('keydown', nghe);
    return () => window.removeEventListener('keydown', nghe);
  }, []);

  const bangDm = useMemo(() => new Map<string, DanhMucKP>((duLieu?.danhMuc ?? []).map((d) => [d.ma, d])), [duLieu]);
  const video = useMemo(() => duLieu?.video ?? [], [duLieu]);
  const dmDangChon = dm ? bangDm.get(dm) ?? null : null;

  const ketQua = useMemo(() => {
    let ds = video;
    if (dmDangChon) ds = ds.filter((v) => v.danhMuc === dmDangChon.ma);
    if (q.trim()) {
      ds = ds
        .map((v) => ({ v, d: diemTim(v, bangDm.get(v.danhMuc)?.ten ?? '', q) }))
        .filter((x) => x.d > 0)
        .sort((a, b) => b.d - a.d)
        .map((x) => x.v);
    }
    return ds;
  }, [video, dmDangChon, q, bangDm]);

  const thuVien = useMemo(() => {
    if (!daGan || !tab) return [];
    const theoSlug = new Map(video.map((v) => [v.slug, v]));
    const nguon: Record<string, number> = tab === 'lich-su'
      ? Object.fromEntries(Object.entries(tienDo).map(([k, t]) => [k, t.luc]))
      : tab === 'da-thich' ? daThich : xemSau;
    return Object.entries(nguon)
      .sort((a, b) => b[1] - a[1])
      .map(([slug]) => theoSlug.get(slug))
      .filter((v): v is TomTatVideoKP => !!v);
  }, [daGan, tab, video, tienDo, daThich, xemSau]);

  const tiepTuc = useMemo(() => {
    if (!daGan) return [];
    const theoSlug = new Map(video.map((v) => [v.slug, v]));
    return Object.entries(tienDo)
      .filter(([, t]) => dangXemDo(t))
      .sort((a, b) => b[1].luc - a[1].luc)
      .map(([slug]) => theoSlug.get(slug))
      .filter((v): v is TomTatVideoKP => !!v && v.trangThai === 'co-video')
      .slice(0, 12);
  }, [daGan, tienDo, video]);

  const noiBat = useMemo(() => video.filter((v) => v.noiBat), [video]);
  const soDaRa = video.filter((v) => v.trangThai === 'co-video').length;
  const tieuDiem = noiBat.find((v) => v.trangThai === 'co-video') ?? noiBat[0] ?? video[0];
  const trangChuTron = !dm && !q.trim() && !tab;

  const chonDm = useCallback((ma: string) => { datDm(ma); datTab(''); window.scrollTo?.({ top: 0, behavior: 'smooth' }); }, []);
  const chonTab = useCallback((t: TabThuVien) => { datTab((cu) => (cu === t ? '' : t)); datQ(''); datDm(''); }, []);
  const soThuVien = (t: Exclude<TabThuVien, ''>) => (!daGan ? 0 : t === 'lich-su' ? Object.keys(tienDo).length : t === 'da-thich' ? Object.keys(daThich).length : Object.keys(xemSau).length);

  return (
    <div className={s.goc}>
      {/* ── Thanh đầu ── */}
      <div className={s.dau}>
        <Link href="/kham-pha" className={s.nhan} onClick={() => { datDm(''); datQ(''); datTab(''); }}>
          <span className={s.nhanHuy}><Compass size={21} strokeWidth={2.3} /></span>
          <span className={s.nhanChu}><b>Khám phá</b><span>cùng CuongMini</span></span>
        </Link>
        <form className={s.timKhung} role="search" onSubmit={(e) => { e.preventDefault(); oTim.current?.blur(); }}>
          <Search size={18} className={s.timIcon} />
          <input
            ref={oTim}
            className={s.timO}
            type="search"
            value={q}
            onChange={(e) => { datQ(e.target.value); if (tab) datTab(''); }}
            placeholder="Tìm chủ đề: cáp biển, chip, AI, GPS…  (phím /)"
            aria-label="Tìm video khám phá"
            enterKeyHint="search"
          />
          {q && <button type="button" className={s.timXoa} onClick={() => { datQ(''); oTim.current?.focus(); }} aria-label="Xoá tìm kiếm"><X size={16} /></button>}
        </form>
        <div className={s.thuVien}>
          {TAB.map(({ ma, nhan, Icon }) => (
            <button key={ma} type="button" className={`${s.nut} ${tab === ma ? s.nutBat : ''}`} onClick={() => chonTab(ma)} aria-pressed={tab === ma} title={nhan}>
              <Icon size={16} /> <span className={s.nhanNut}>{nhan}</span>
              {soThuVien(ma) > 0 && <span className={s.soDem}>{soThuVien(ma)}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* ── Chip danh mục ── */}
      <nav className={s.chipHang} aria-label="Danh mục">
        <button type="button" className={`${s.chip} ${!dm && !tab ? s.chipBat : ''}`} onClick={() => { chonDm(''); }}>Tất cả</button>
        {(duLieu?.danhMuc ?? []).map((d) => (
          <button key={d.ma} type="button" className={`${s.chip} ${dm === d.ma ? s.chipBat : ''}`} onClick={() => chonDm(dm === d.ma ? '' : d.ma)} aria-pressed={dm === d.ma}>
            <span aria-hidden>{d.bieuTuong}</span>{d.ten}{d.soVideo ? <span className={s.chipSo}>{d.soVideo}</span> : null}
          </button>
        ))}
      </nav>

      {!duLieu && !loi && (
        <div className={s.luoi} aria-busy="true" aria-label="Đang tải">
          {Array.from({ length: 8 }, (_, i) => <div key={i} className={s.xuong} />)}
        </div>
      )}
      {loi && !duLieu && (
        <div className={s.rong}>
          <Telescope size={34} />
          <h3>Chưa tải được danh sách video</h3>
          <p>Kiểm tra kết nối mạng rồi thử lại nhé.</p>
          <button type="button" className={s.nut} onClick={() => { datLoi(false); khamPhaApi.danhSach().then(datDuLieu).catch(() => datLoi(true)); }}>Thử lại</button>
        </div>
      )}

      {duLieu && trangChuTron && tieuDiem && (
        <>
          {/* ── Hero ── */}
          <section className={s.hero} aria-label="Giới thiệu">
            <span className={s.heroSao} aria-hidden />
            <div className={s.heroChu}>
              <span className={s.heroNhan}><Sparkles size={13} /> Video khám phá 10–15 phút</span>
              <h1 className={s.heroTieuDe}>Khám phá thế giới <em>cùng CuongMini</em></h1>
              <p className={s.heroMoTa}>
                Máy tính chạy thế nào, Internet đi qua đáy đại dương ra sao, chip được làm từ cát bằng cách nào…
                Mỗi video kể một câu chuyện bằng hình, đúng kiến thức, rồi dẫn bạn sang khoá học để đi sâu hơn.
              </p>
              <div className={s.heroSo}>
                <div><b>{video.length}</b><span>chủ đề</span></div>
                <div><b>{duLieu.danhMuc.length}</b><span>danh mục</span></div>
                <div><b>{soDaRa}</b><span>đã ra mắt</span></div>
              </div>
              <div className={s.heroHanhDong}>
                <Link href={duongVideo(tieuDiem.slug)} className={`${s.heroNut} ${s.heroNutChinh}`}>
                  <Play size={16} fill="currentColor" /> {tieuDiem.trangThai === 'co-video' ? 'Xem ngay' : 'Xem chủ đề đầu tiên'}
                </Link>
                <a href="#tat-ca" className={`${s.heroNut} ${s.heroNutPhu}`}><ListVideo size={16} /> Mọi chủ đề</a>
              </div>
            </div>
            <div className={s.heroPhai}>
              <GauCT className={s.heroGau} skin="phiHanhGia" dang="vayChao" bieuCam="cuoi" kichThuoc={150} nhan="Gấu CT phi hành gia" />
              <Link href={duongVideo(tieuDiem.slug)} className={`${s.the} ${s.heroThe}`} prefetch={false}>
                <BiaVideo v={tieuDiem} dm={bangDm.get(tieuDiem.danhMuc)} uuTien />
                <div className={s.theChu}>
                  <h3 className={s.ten}>{tieuDiem.tieuDe}</h3>
                  <span className={s.phu}>{dongPhu(tieuDiem, bangDm.get(tieuDiem.danhMuc))}</span>
                </div>
              </Link>
            </div>
          </section>

          {tiepTuc.length > 0 && (
            <section className={s.muc}>
              <div className={s.mucDau}>
                <h2 className={s.mucTen}><History size={18} /> Tiếp tục xem</h2>
                <button type="button" className={s.lienKetNho} onClick={() => chonTab('lich-su')}>Xem lịch sử</button>
              </div>
              <div className={s.bangNgang}>
                {tiepTuc.map((v) => <TheVideo key={v.slug} v={v} dm={bangDm.get(v.danhMuc)} tienDo={tienDo[v.slug]} />)}
              </div>
            </section>
          )}

          {noiBat.length > 1 && (
            <section className={s.muc}>
              <div className={s.mucDau}>
                <h2 className={s.mucTen}><Sparkles size={18} /> Nổi bật</h2>
                <span className={s.mucPhu}>Những câu chuyện nên xem đầu tiên</span>
              </div>
              <div className={s.bangNgang}>
                {noiBat.map((v) => <TheVideo key={v.slug} v={v} dm={bangDm.get(v.danhMuc)} tienDo={daGan ? tienDo[v.slug] : undefined} />)}
              </div>
            </section>
          )}
        </>
      )}

      {/* ── Thư viện cá nhân ── */}
      {duLieu && tab && (
        <section className={s.muc}>
          <div className={s.mucDau}>
            <h2 className={s.mucTen}>{TAB.find((t) => t.ma === tab)?.nhan}</h2>
            {tab === 'lich-su' && thuVien.length > 0 && (
              <button type="button" className={`${s.nut} ${s.nutNho}`} onClick={() => xoaLichSu()}><Trash2 size={14} /> Xoá lịch sử</button>
            )}
          </div>
          {thuVien.length ? (
            <div className={s.luoi}>
              {thuVien.map((v) => <TheVideo key={v.slug} v={v} dm={bangDm.get(v.danhMuc)} tienDo={tienDo[v.slug]} />)}
            </div>
          ) : (
            <div className={s.rong}>
              <GauCT skin="phiHanhGia" bieuCam="suyNghi" kichThuoc={120} nhan="" dongDay={false} />
              <h3>{tab === 'lich-su' ? 'Bạn chưa xem video nào' : tab === 'da-thich' ? 'Chưa có video nào được thích' : 'Danh sách xem sau đang trống'}</h3>
              <p>{tab === 'xem-sau'
                ? 'Bấm "Xem sau" ở một video sắp ra mắt — CuongMini giữ chỗ cho bạn ngay trên máy này.'
                : 'Mọi thứ được lưu ngay trên trình duyệt của bạn, không cần đăng nhập.'}</p>
              <button type="button" className={s.nut} onClick={() => datTab('')}>Khám phá chủ đề</button>
            </div>
          )}
        </section>
      )}

      {/* ── Lưới chính ── */}
      {duLieu && !tab && (
        <section className={s.muc} id="tat-ca">
          <div className={s.mucDau}>
            <h2 className={s.mucTen}>
              {q.trim() ? <>Kết quả cho “{q.trim()}”</> : dmDangChon ? <><span aria-hidden>{dmDangChon.bieuTuong}</span> {dmDangChon.ten}</> : 'Tất cả chủ đề'}
            </h2>
            <span className={s.mucPhu}>{dmDangChon && !q.trim() ? dmDangChon.moTa : `${ketQua.length} video`}</span>
          </div>
          {ketQua.length ? (
            <div className={s.luoi}>
              {ketQua.map((v, i) => <TheVideo key={v.slug} v={v} dm={bangDm.get(v.danhMuc)} tienDo={daGan ? tienDo[v.slug] : undefined} uuTien={i < 4} />)}
            </div>
          ) : (
            <div className={s.rong}>
              <GauCT skin="phiHanhGia" bieuCam="ngacNhien" kichThuoc={120} nhan="" dongDay={false} />
              <h3>Chưa có chủ đề nào khớp</h3>
              <p>Thử từ khác ngắn hơn, hoặc hỏi CuongMini — biết đâu đó là chủ đề video tiếp theo.</p>
              <button type="button" className={s.nut} onClick={() => { datQ(''); datDm(''); }}>Xem tất cả</button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
