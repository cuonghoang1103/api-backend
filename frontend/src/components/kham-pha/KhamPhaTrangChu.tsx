'use client';

/**
 * ════════════════════════════════════════════════════════════════════
 *  KHÁM PHÁ CÙNG CUONGMINI — trang danh sách (/kham-pha)
 * ════════════════════════════════════════════════════════════════════
 *
 * Làm lại 21/12/2026 theo tinh thần nền tảng video thật (YouTube / Netflix):
 *   • Có video đã ra mắt ⇒ băng quảng bá lớn (billboard) cho video nổi bật, rồi các HÀNG CUỘN NGANG: "Tiếp tục xem",
 *     "Mới ra mắt", và theo danh mục (khi đã đủ nhiều video).
 *   • Video chưa ra mắt KHÔNG còn chiếm lưới bìa với nhãn "SẮP RA MẮT" phủ lên mọi thẻ — gom vào MỘT khối "Sắp ra mắt"
 *     gọn (danh sách chữ + nút giữ chỗ). Chưa có video nào ⇒ phần giới thiệu ngắn + khối đó, không khoe số "0".
 *   • Icon danh mục: Phosphor duotone màu riêng (`IconDanhMuc`), thay emoji.
 *
 * Trạng thái lọc sống trên URL (`?dm=`, `?q=`, `?tab=`) để chia sẻ được và nút Back đúng; đổi bằng `history.replaceState`
 * (không điều hướng lại trang, không tải lại dữ liệu). Chỉ ghi URL khi ĐANG ở `/kham-pha` — trong app desktop đường dẫn
 * thật của cửa sổ không phải đường dẫn web, ghi vào là phá router của app.
 *
 * Dữ liệu: trang máy chủ truyền `duLieuDau` (SSR, có SEO). Không có (app desktop, máy chủ lỗi) ⇒ tự gọi API.
 */
import { AnhBiaNho } from '@/components/common/AnhBiaNho';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Bell } from '@phosphor-icons/react/dist/csr/Bell';
import { BellRinging } from '@phosphor-icons/react/dist/csr/BellRinging';
import { BookmarkSimple } from '@phosphor-icons/react/dist/csr/BookmarkSimple';
import { CaretLeft } from '@phosphor-icons/react/dist/csr/CaretLeft';
import { CaretRight } from '@phosphor-icons/react/dist/csr/CaretRight';
import { ClockCounterClockwise } from '@phosphor-icons/react/dist/csr/ClockCounterClockwise';
import { Compass } from '@phosphor-icons/react/dist/csr/Compass';
import { Heart } from '@phosphor-icons/react/dist/csr/Heart';
import { Lightning } from '@phosphor-icons/react/dist/csr/Lightning';
import { MagnifyingGlass } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { Play } from '@phosphor-icons/react/dist/csr/Play';
import { Sparkle } from '@phosphor-icons/react/dist/csr/Sparkle';
import { Trash } from '@phosphor-icons/react/dist/csr/Trash';
import { X } from '@phosphor-icons/react/dist/csr/X';
import { Binoculars } from '@phosphor-icons/react/dist/csr/Binoculars';
import { CaretDown } from '@phosphor-icons/react/dist/csr/CaretDown';
import {
  anhBiaCua, daRaMat, diemTim, dongHo, duongVideo, khamPhaApi, ngayViet,
  type DanhSachKP, type DanhMucKP, type TomTatVideoKP,
} from '@/lib/khamPha';
import { useKhamPhaStore, dangXemDo, useDaGan } from '@/store/khamPhaStore';
import TheVideo, { BiaChu } from './TheVideo';
import IconDanhMuc, { iconDanhMuc } from './IconDanhMuc';
import s from './khamPha.module.css';

export type TabThuVien = '' | 'lich-su' | 'da-thich' | 'xem-sau';
const TAB: { ma: Exclude<TabThuVien, ''>; nhan: string; Icon: typeof Heart }[] = [
  { ma: 'lich-su', nhan: 'Lịch sử', Icon: ClockCounterClockwise },
  { ma: 'da-thich', nhan: 'Đã thích', Icon: Heart },
  { ma: 'xem-sau', nhan: 'Xem sau', Icon: BookmarkSimple },
];

/** Bật hàng theo từng danh mục khi đã có ít nhất chừng này video ra mắt (ít hơn ⇒ hàng "Mới ra mắt" là đủ). */
const NGUONG_HANG_DANH_MUC = 6;

function docUrl(): { dm: string; q: string; tab: TabThuVien } {
  if (typeof window === 'undefined') return { dm: '', q: '', tab: '' };
  const p = new URLSearchParams(window.location.search);
  const tab = p.get('tab') ?? '';
  return { dm: p.get('dm') ?? '', q: p.get('q') ?? '', tab: (['lich-su', 'da-thich', 'xem-sau'].includes(tab) ? tab : '') as TabThuVien };
}

/* ─── Hàng cuộn ngang có nút trái/phải ─── */
function HangNgang({ tieuDe, icon, phu, hanhDong, children }: {
  tieuDe: ReactNode; icon?: ReactNode; phu?: ReactNode; hanhDong?: ReactNode; children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [mep, datMep] = useState({ trai: false, phai: false });
  const doMep = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const trai = el.scrollLeft > 4;
    const phai = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    datMep((cu) => (cu.trai === trai && cu.phai === phai ? cu : { trai, phai }));
  }, []);
  useEffect(() => {
    doMep();
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(doMep);
    ro.observe(el);
    return () => ro.disconnect();
  }, [doMep]);
  const cuon = (huong: 1 | -1) => ref.current?.scrollBy({ left: huong * ref.current.clientWidth * 0.85, behavior: 'smooth' });
  return (
    <section className={s.muc}>
      <div className={s.mucDau}>
        <h2 className={s.mucTen}>{icon}{tieuDe}</h2>
        <div className={s.mucPhai}>
          {phu && <span className={s.mucPhu}>{phu}</span>}
          {hanhDong}
        </div>
      </div>
      <div className={s.hangBoc}>
        {mep.trai && <button type="button" className={`${s.hangNut} ${s.hangNutTrai}`} onClick={() => cuon(-1)} aria-label="Cuộn sang trái"><CaretLeft size={20} weight="bold" /></button>}
        <div ref={ref} className={s.bangNgang} onScroll={doMep}>{children}</div>
        {mep.phai && <button type="button" className={`${s.hangNut} ${s.hangNutPhai}`} onClick={() => cuon(1)} aria-label="Cuộn sang phải"><CaretRight size={20} weight="bold" /></button>}
      </div>
    </section>
  );
}

/* ─── Khối "Sắp ra mắt": danh sách chữ gọn + nút giữ chỗ ─── */
function KhoiSapRa({ ds, bangDm, tieuDe = 'Sắp ra mắt', gioiHan = 9, id }: {
  ds: TomTatVideoKP[]; bangDm: Map<string, DanhMucKP>; tieuDe?: string; gioiHan?: number; id?: string;
}) {
  const daGan = useDaGan();
  const xemSau = useKhamPhaStore((st) => st.xemSau);
  const batXemSau = useKhamPhaStore((st) => st.batXemSau);
  const [moHet, datMoHet] = useState(false);
  if (!ds.length) return null;
  const hien = moHet ? ds : ds.slice(0, gioiHan);
  return (
    <section className={s.muc} id={id}>
      <div className={s.mucDau}>
        <h2 className={s.mucTen}><Sparkle size={19} weight="duotone" className={s.mucIcon} />{tieuDe}</h2>
        <span className={s.mucPhu}>{ds.length} video đang sản xuất · bấm chuông để giữ chỗ</span>
      </div>
      <ul className={s.sapRa}>
        {hien.map((v) => {
          const giu = daGan && !!xemSau[v.slug];
          const { mau } = iconDanhMuc(v.danhMuc);
          return (
            <li key={v.slug} className={s.sapRaMuc}>
              <Link href={duongVideo(v.slug)} className={s.sapRaLink} prefetch={false}>
                <span className={s.sapRaIcon} style={{ ['--m' as string]: mau }}><IconDanhMuc ma={v.danhMuc} size={22} /></span>
                <span className={s.sapRaChu}>
                  <b>{v.tieuDe}</b>
                  <span>{bangDm.get(v.danhMuc)?.ten} · ~{Math.round(v.thoiLuong / 60)} phút · {v.soChuong} chương</span>
                </span>
              </Link>
              <button
                type="button"
                className={`${s.sapRaChuong} ${giu ? s.sapRaChuongBat : ''}`}
                aria-pressed={giu}
                aria-label={giu ? `Bỏ giữ chỗ: ${v.tieuDe}` : `Giữ chỗ: ${v.tieuDe}`}
                title={giu ? 'Đã giữ chỗ — bấm để bỏ' : 'Giữ chỗ: video này vào "Xem sau" khi ra mắt'}
                onClick={() => { const bat = batXemSau(v.slug); toast.success(bat ? 'Đã giữ chỗ — video nằm trong "Xem sau"' : 'Đã bỏ giữ chỗ'); }}
              >
                {giu ? <BellRinging size={18} weight="fill" /> : <Bell size={18} />}
              </button>
            </li>
          );
        })}
      </ul>
      {ds.length > gioiHan && (
        <button type="button" className={`${s.nut} ${s.nutXemHet}`} onClick={() => datMoHet((x) => !x)}>
          {moHet ? 'Thu gọn' : `Xem cả ${ds.length} chủ đề`} <CaretDown size={14} weight="bold" style={{ transform: moHet ? 'rotate(180deg)' : undefined }} />
        </button>
      )}
    </section>
  );
}

/* ─── Băng quảng bá (billboard) cho video nổi bật đã ra mắt ─── */
function BangQuangBa({ v, dm }: { v: TomTatVideoKP; dm?: DanhMucKP | null }) {
  const daGan = useDaGan();
  const xemSau = useKhamPhaStore((st) => !!st.xemSau[v.slug]);
  const batXemSau = useKhamPhaStore((st) => st.batXemSau);
  const anh = anhBiaCua(v);
  return (
    <section className={s.bb} aria-label="Video nổi bật">
      <div className={s.bbNen} aria-hidden>
        {anh
          // eslint-disable-next-line @next/next/no-img-element -- ảnh CDN R2 / i.ytimg.com.
          ? <AnhBiaNho src={anh} className={s.biaAnh} ngay rong="(min-width: 1024px) 600px, 92vw" />
          : <BiaChu v={v} dm={dm} lon />}
      </div>
      <div className={s.bbChu}>
        <span className={s.bbNhan}><IconDanhMuc ma={v.danhMuc} size={15} weight="fill" mau="#fff" /> {dm?.ten ?? 'Khám phá'}{v.ngayRa ? ` · Ra mắt ${ngayViet(v.ngayRa)}` : ''}</span>
        <h1 className={s.bbTieuDe}>{v.tieuDe}</h1>
        <p className={s.bbMoTa}>{v.moTa}</p>
        <div className={s.bbNut}>
          <Link href={duongVideo(v.slug)} className={`${s.heroNut} ${s.heroNutChinh}`}><Play size={18} weight="fill" /> Xem ngay · {dongHo(v.thoiLuong)}</Link>
          <button type="button" className={`${s.heroNut} ${s.heroNutPhu}`} onClick={() => { const bat = batXemSau(v.slug); toast.success(bat ? 'Đã thêm vào Xem sau' : 'Đã bỏ khỏi Xem sau'); }}>
            <BookmarkSimple size={17} weight={daGan && xemSau ? 'fill' : 'regular'} /> {daGan && xemSau ? 'Đã lưu' : 'Xem sau'}
          </button>
        </div>
      </div>
    </section>
  );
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

  const daRa = useMemo(
    () => video.filter(daRaMat).sort((a, b) => (b.ngayRa ?? '').localeCompare(a.ngayRa ?? '') || a.so - b.so),
    [video],
  );
  const soDaRa = daRa.length;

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
  /** Số kết quả của cùng từ khoá ở MỌI danh mục — để báo "trong mục này 0, ở mọi danh mục N" và cho mở rộng giữ từ khoá. */
  const soKhopMoiDm = useMemo(() => {
    if (!q.trim() || !dmDangChon) return 0;
    return video.filter((v) => diemTim(v, bangDm.get(v.danhMuc)?.ten ?? '', q) > 0).length;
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
      .filter((v): v is TomTatVideoKP => !!v && daRaMat(v))
      .slice(0, 12);
  }, [daGan, tienDo, video]);

  const tieuDiem = daRa.find((v) => v.noiBat) ?? daRa[0];
  const hangDanhMuc = useMemo(() => {
    if (soDaRa < NGUONG_HANG_DANH_MUC) return [];
    return (duLieu?.danhMuc ?? [])
      .map((d) => ({ d, ds: daRa.filter((v) => v.danhMuc === d.ma) }))
      .filter((x) => x.ds.length > 0);
  }, [duLieu, daRa, soDaRa]);
  /* Sắp ra mắt: chủ đề nổi bật lên trước, rồi theo thứ tự sản xuất. */
  const sapRaXep = useMemo(
    () => video.filter((v) => !daRaMat(v)).sort((a, b) => Number(b.noiBat) - Number(a.noiBat) || a.so - b.so),
    [video],
  );
  const trangChuTron = !dm && !q.trim() && !tab;

  const chonDm = useCallback((ma: string) => { datDm(ma); datTab(''); window.scrollTo?.({ top: 0, behavior: 'smooth' }); }, []);
  const chonTab = useCallback((t: TabThuVien) => { datTab((cu) => (cu === t ? '' : t)); datQ(''); datDm(''); }, []);
  const soThuVien = (t: Exclude<TabThuVien, ''>) => (!daGan ? 0 : t === 'lich-su' ? Object.keys(tienDo).length : t === 'da-thich' ? Object.keys(daThich).length : Object.keys(xemSau).length);
  const tdOf = (slug: string) => (daGan ? tienDo[slug] : undefined);

  /** Kết quả: video đã ra mắt thành thẻ bìa; chưa ra mắt gom vào danh sách gọn. */
  const ketQuaTach = (ds: TomTatVideoKP[], tieuDeSapRa: string) => {
    const co = ds.filter(daRaMat);
    const chua = ds.filter((v) => !daRaMat(v));
    return (
      <>
        {co.length > 0 && (
          <div className={s.luoi}>
            {co.map((v, i) => <TheVideo key={v.slug} v={v} dm={bangDm.get(v.danhMuc)} tienDo={tdOf(v.slug)} uuTien={i < 4} />)}
          </div>
        )}
        <KhoiSapRa ds={chua} bangDm={bangDm} tieuDe={tieuDeSapRa} gioiHan={co.length ? 6 : 12} />
      </>
    );
  };
  const IconTab = TAB.find((t) => t.ma === tab)?.Icon ?? Heart;

  return (
    <div className={s.goc}>
      {/* ── Thanh đầu ── */}
      <div className={s.dau}>
        <Link href="/kham-pha" className={s.nhan} onClick={() => { datDm(''); datQ(''); datTab(''); }}>
          <span className={s.nhanHuy}><Compass size={22} weight="duotone" /></span>
          <span className={s.nhanChu}><b>Khám phá</b><span>cùng CuongMini</span></span>
        </Link>
        <form className={s.timKhung} role="search" onSubmit={(e) => { e.preventDefault(); oTim.current?.blur(); }}>
          <MagnifyingGlass size={18} className={s.timIcon} />
          <input
            ref={oTim}
            className={s.timO}
            type="search"
            value={q}
            onChange={(e) => { datQ(e.target.value); if (tab) datTab(''); }}
            placeholder="Tìm chủ đề: cáp biển, chip, AI, GPS…"
            aria-label="Tìm video khám phá"
            enterKeyHint="search"
          />
          {q
            ? <button type="button" className={s.timXoa} onClick={() => { datQ(''); oTim.current?.focus(); }} aria-label="Xoá tìm kiếm"><X size={16} /></button>
            : <kbd className={s.timPhim} aria-hidden>/</kbd>}
        </form>
        <div className={s.thuVien}>
          {TAB.map(({ ma, nhan, Icon }) => (
            <button key={ma} type="button" className={`${s.nut} ${tab === ma ? s.nutBat : ''}`} onClick={() => chonTab(ma)} aria-pressed={tab === ma} title={nhan}>
              <Icon size={17} weight={tab === ma ? 'fill' : 'regular'} /> <span className={s.nhanNut}>{nhan}</span>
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
            <IconDanhMuc ma={d.ma} size={17} weight={dm === d.ma ? 'fill' : 'duotone'} mau={dm === d.ma ? 'currentColor' : undefined} />{d.ten}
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
          <Binoculars size={38} weight="duotone" />
          <h3>Chưa tải được danh sách video</h3>
          <p>Kiểm tra kết nối mạng rồi thử lại nhé.</p>
          <button type="button" className={s.nut} onClick={() => { datLoi(false); khamPhaApi.danhSach().then(datDuLieu).catch(() => datLoi(true)); }}>Thử lại</button>
        </div>
      )}

      {duLieu && trangChuTron && (
        <>
          {tieuDiem ? (
            <BangQuangBa v={tieuDiem} dm={bangDm.get(tieuDiem.danhMuc)} />
          ) : (
            /* Chưa có video nào ra mắt: giới thiệu ngắn, không khoe số 0. */
            <section className={s.gioiThieu} aria-label="Giới thiệu">
              <div className={s.gioiThieuChu}>
                <span className={s.gioiThieuNhan}><Lightning size={14} weight="fill" /> Video khám phá 10–15 phút</span>
                <h1 className={s.gioiThieuTieuDe}>Khám phá thế giới công nghệ & khoa học, kể bằng hình</h1>
                <p className={s.gioiThieuMoTa}>
                  Máy tính chạy thế nào, Internet đi qua đáy đại dương ra sao, chip được làm từ cát bằng cách nào… Mỗi video là một câu chuyện
                  đúng kiến thức, kèm chương để tua và khoá học để đi sâu hơn.
                </p>
                <div className={s.gioiThieuSo}>
                  <span><b>{video.length}</b> chủ đề</span>
                  <span><b>{duLieu.danhMuc.length}</b> danh mục</span>
                </div>
              </div>
              <div className={s.gioiThieuLuoi} aria-hidden>
                {duLieu.danhMuc.slice(0, 9).map((d) => (
                  <span key={d.ma} style={{ ['--m' as string]: iconDanhMuc(d.ma).mau }}><IconDanhMuc ma={d.ma} size={26} /></span>
                ))}
              </div>
            </section>
          )}

          {tiepTuc.length > 0 && (
            <HangNgang
              tieuDe="Tiếp tục xem"
              icon={<ClockCounterClockwise size={19} weight="duotone" className={s.mucIcon} />}
              hanhDong={<button type="button" className={s.lienKetNho} onClick={() => chonTab('lich-su')}>Lịch sử</button>}
            >
              {tiepTuc.map((v) => <TheVideo key={v.slug} v={v} dm={bangDm.get(v.danhMuc)} tienDo={tienDo[v.slug]} />)}
            </HangNgang>
          )}

          {soDaRa > 0 && (
            <HangNgang tieuDe="Mới ra mắt" icon={<Play size={18} weight="fill" className={s.mucIcon} />} phu={`${soDaRa} video`}>
              {daRa.slice(0, 16).map((v, i) => <TheVideo key={v.slug} v={v} dm={bangDm.get(v.danhMuc)} tienDo={tdOf(v.slug)} uuTien={i < 4} />)}
            </HangNgang>
          )}

          {hangDanhMuc.map(({ d, ds }) => (
            <HangNgang
              key={d.ma}
              tieuDe={d.ten}
              icon={<IconDanhMuc ma={d.ma} size={20} />}
              hanhDong={<button type="button" className={s.lienKetNho} onClick={() => chonDm(d.ma)}>Xem tất cả</button>}
            >
              {ds.map((v) => <TheVideo key={v.slug} v={v} dm={d} tienDo={tdOf(v.slug)} />)}
            </HangNgang>
          ))}

          <KhoiSapRa ds={sapRaXep} bangDm={bangDm} id="sap-ra" gioiHan={soDaRa ? 6 : 12} />
        </>
      )}

      {/* ── Thư viện cá nhân ── */}
      {duLieu && tab && (
        <section className={s.muc}>
          <div className={s.mucDau}>
            <h2 className={s.mucTen}>{TAB.find((t) => t.ma === tab)?.nhan}</h2>
            {tab === 'lich-su' && thuVien.length > 0 && (
              <button type="button" className={`${s.nut} ${s.nutNho}`} onClick={() => xoaLichSu()}><Trash size={14} /> Xoá lịch sử</button>
            )}
          </div>
          {thuVien.length ? ketQuaTach(thuVien, 'Đang chờ ra mắt') : (
            <div className={s.rong}>
              <IconTab size={38} weight="duotone" />
              <h3>{tab === 'lich-su' ? 'Bạn chưa xem video nào' : tab === 'da-thich' ? 'Chưa có video nào được thích' : 'Danh sách xem sau đang trống'}</h3>
              <p>{tab === 'xem-sau'
                ? 'Bấm chuông ở một video sắp ra mắt — CuongMini giữ chỗ cho bạn ngay trên máy này.'
                : 'Mọi thứ được lưu ngay trên trình duyệt của bạn, không cần đăng nhập.'}</p>
              <button type="button" className={s.nut} onClick={() => datTab('')}>Khám phá chủ đề</button>
            </div>
          )}
        </section>
      )}

      {/* ── Lọc theo danh mục / tìm kiếm ── */}
      {duLieu && !tab && !trangChuTron && (
        <section className={s.muc} id="tat-ca">
          <div className={s.mucDau}>
            <h2 className={s.mucTen}>
              {q.trim()
                ? <>Kết quả cho “{q.trim()}”{dmDangChon ? <> trong {dmDangChon.ten}</> : null}</>
                : dmDangChon ? <><IconDanhMuc ma={dmDangChon.ma} size={22} /> {dmDangChon.ten}</> : 'Tất cả chủ đề'}
            </h2>
            <span className={s.mucPhu}>
              {dmDangChon && !q.trim() ? dmDangChon.moTa : `${ketQua.length} chủ đề`}
              {/* Đang lọc theo danh mục + có từ khoá: nói rõ phạm vi và cho mở rộng mà GIỮ từ khoá. */}
              {dmDangChon && q.trim() && soKhopMoiDm > ketQua.length && (
                <> · <button type="button" className={s.lienKetNho} onClick={() => chonDm('')}>Tìm ở mọi danh mục ({soKhopMoiDm})</button></>
              )}
            </span>
          </div>
          {ketQua.length ? ketQuaTach(ketQua, ketQua.some(daRaMat) ? 'Sắp ra mắt trong mục này' : 'Sắp ra mắt') : (
            <div className={s.rong}>
              <Binoculars size={38} weight="duotone" />
              <h3>{dmDangChon && q.trim() ? `Không có chủ đề nào khớp “${q.trim()}” trong ${dmDangChon.ten}` : 'Chưa có chủ đề nào khớp'}</h3>
              <p>
                {dmDangChon && q.trim() && soKhopMoiDm > 0
                  ? `Ở mọi danh mục có ${soKhopMoiDm} chủ đề khớp từ khoá này.`
                  : 'Thử từ khác ngắn hơn, hoặc hỏi CuongMini — biết đâu đó là chủ đề video tiếp theo.'}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                {/* Trước 21/12: một nút "Xem tất cả" xoá CẢ danh mục LẪN từ khoá — người dùng mất luôn thứ vừa gõ. */}
                {dmDangChon && q.trim() && (
                  <button type="button" className={s.nut} onClick={() => chonDm('')}>Tìm “{q.trim()}” ở mọi danh mục</button>
                )}
                {q.trim() && (
                  <button type="button" className={s.nut} onClick={() => { datQ(''); oTim.current?.focus(); }}>
                    {dmDangChon ? `Xem mọi chủ đề trong ${dmDangChon.ten}` : 'Xoá từ khoá'}
                  </button>
                )}
                {!q.trim() && (
                  <button type="button" className={s.nut} onClick={() => datDm('')}>Xem tất cả chủ đề</button>
                )}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
