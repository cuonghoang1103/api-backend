'use client';

/**
 * ════════════════════════════════════════════════════════════════════
 *  KHÁM PHÁ CÙNG CUONGMINI — trang xem (/kham-pha/<slug>)
 * ════════════════════════════════════════════════════════════════════
 *
 * Cột chính: trình phát (hoặc sân khấu "Sắp ra mắt") · dải chương · tiêu đề + hành động (Thích / Xem sau / Chia sẻ /
 * Hỏi CuongMini) · hộp mô tả · chương · khoá học liên quan. Cột bên: video đề xuất.
 *
 * Trình phát là `<video>` gốc phát mp4 trên R2 — cùng cách `phong-video/TrinhPhatVideo.tsx` (tua chờ `loadedmetadata`
 * vì Safari bỏ qua `currentTime` đặt sớm). Phụ đề: `<track>` VTT khi dữ liệu có `phuDeUrl`.
 * ⚠️ `crossOrigin="anonymous"` CHỈ bật khi có phụ đề: `<track>` khác origin bắt buộc CORS; bật thường trực mà CDN
 * không trả header CORS thì chính video cũng không tải được.
 *
 * "Hỏi CuongMini" dùng trợ lý SẴN CÓ qua `hoiCuongMiniStore` (khung robot nổi, hoặc `/chat` khi robot bị ẩn) — câu hỏi
 * mang kèm tên video, mô tả và đoạn đang xem; người dùng tự bấm Gửi.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft';
import { BookOpen } from '@phosphor-icons/react/dist/csr/BookOpen';
import { Check } from '@phosphor-icons/react/dist/csr/Check';
import { CheckCircle } from '@phosphor-icons/react/dist/csr/CheckCircle';
import { BookmarkSimple } from '@phosphor-icons/react/dist/csr/BookmarkSimple';
import { Compass } from '@phosphor-icons/react/dist/csr/Compass';
import { Copy } from '@phosphor-icons/react/dist/csr/Copy';
import { Flask } from '@phosphor-icons/react/dist/csr/Flask';
import { Heart } from '@phosphor-icons/react/dist/csr/Heart';
import { ListNumbers } from '@phosphor-icons/react/dist/csr/ListNumbers';
import { ShareFat } from '@phosphor-icons/react/dist/csr/ShareFat';
import { Sparkle } from '@phosphor-icons/react/dist/csr/Sparkle';
import { Binoculars } from '@phosphor-icons/react/dist/csr/Binoculars';
import { Wrench } from '@phosphor-icons/react/dist/csr/Wrench';
import { X } from '@phosphor-icons/react/dist/csr/X';
import { YoutubeLogo } from '@phosphor-icons/react/dist/csr/YoutubeLogo';
import IconDanhMuc, { iconDanhMuc } from './IconDanhMuc';
import GauCT from '@/components/linh-vat/GauCT';
import {
  chuongTai, dongHo, khamPhaApi, nhanThoiLuong, ngayViet, DUONG_KHAM_PHA, type ChiTietKP, type LienKetKP,
} from '@/lib/khamPha';
import { useKhamPhaStore, dangXemDo, useDaGan } from '@/store/khamPhaStore';
import { useHoiCuongMiniStore } from '@/store/hoiCuongMiniStore';
import { useGiaSuBaiStore } from '@/store/giaSuBaiStore';
import TheVideo from './TheVideo';
import s from './khamPha.module.css';

const ICON_LIEN_KET: Record<LienKetKP['loai'], typeof BookOpen> = { 'khoa-hoc': BookOpen, 'phong-lab': Flask, 'cong-cu': Wrench };
const NHAN_LIEN_KET: Record<LienKetKP['loai'], string> = { 'khoa-hoc': 'Khoá học', 'phong-lab': 'Phòng lab', 'cong-cu': 'Công cụ' };

function giayTuUrl(): number {
  if (typeof window === 'undefined') return 0;
  const t = new URLSearchParams(window.location.search).get('t') ?? '';
  const m = /^(?:(\d+)m)?(\d+)s?$/.exec(t);
  return m ? (Number(m[1] ?? 0) * 60 + Number(m[2])) : 0;
}

export default function KhamPhaXem({ duLieuDau = null, slug: slugProp }: { duLieuDau?: ChiTietKP | null; slug?: string }) {
  const params = useParams<{ slug?: string }>();
  const slug = slugProp ?? String(params?.slug ?? '');
  const router = useRouter();
  const [duLieu, datDuLieu] = useState<ChiTietKP | null>(duLieuDau);
  const [trangThaiTai, datTrangThaiTai] = useState<'xong' | 'dang' | 'khong-co' | 'loi'>(duLieuDau ? 'xong' : 'dang');
  const daGan = useDaGan();

  const tienDo = useKhamPhaStore((st) => st.tienDo);
  const daThich = useKhamPhaStore((st) => !!st.daThich[slug]);
  const xemSau = useKhamPhaStore((st) => !!st.xemSau[slug]);
  const { ghiTienDo, ghiDaMo, batThich, batXemSau } = useKhamPhaStore.getState();

  /* Tải khi không có dữ liệu máy chủ (app desktop) hoặc khi đổi sang video khác ở client. */
  useEffect(() => {
    if (duLieuDau && duLieuDau.video.slug === slug) { datDuLieu(duLieuDau); datTrangThaiTai('xong'); return; }
    if (!slug) return;
    let huy = false;
    datTrangThaiTai('dang');
    khamPhaApi.chiTiet(slug)
      .then((d) => { if (huy) return; datDuLieu(d); datTrangThaiTai(d ? 'xong' : 'khong-co'); })
      .catch(() => { if (!huy) datTrangThaiTai('loi'); });
    return () => { huy = true; };
  }, [slug, duLieuDau]);

  useEffect(() => { if (duLieu?.video.slug) ghiDaMo(duLieu.video.slug); }, [duLieu?.video.slug, ghiDaMo]);

  const v = duLieu?.video ?? null;
  const dm = duLieu?.danhMuc ?? null;
  const coVideo = v?.trangThai === 'co-video' && !!v.videoUrl;
  /* Video chỉ có trên YouTube (chưa có mp4 R2) ⇒ khung youtube-nocookie; tua chương = nạp lại khung với `start`. */
  const coYoutube = !coVideo && v?.trangThai === 'co-video' && !!v.youtubeId;
  const [ytMoc, datYtMoc] = useState<{ t: number; phat: boolean }>({ t: 0, phat: false });
  useEffect(() => { datYtMoc({ t: giayTuUrl(), phat: false }); }, [slug]);

  /* ── Trình phát ── */
  const vRef = useRef<HTMLVideoElement | null>(null);
  const choTua = useRef<number | null>(null);
  const lanGhi = useRef(0);
  const [giay, datGiay] = useState(0);
  const [thoiLuongThat, datThoiLuongThat] = useState(0);

  useEffect(() => { datGiay(0); datThoiLuongThat(0); choTua.current = null; }, [slug]);

  const tuaToi = useCallback((g: number, phat = true) => {
    if (coYoutube) { datYtMoc({ t: Math.floor(g), phat }); return; }
    const el = vRef.current;
    if (!el) return;
    if (el.readyState < 1) choTua.current = g; else el.currentTime = g;
    if (phat) void el.play().catch(() => { /* trình duyệt chặn tự phát */ });
  }, [coYoutube]);

  const luuTienDo = useCallback((ep = false) => {
    const el = vRef.current;
    if (!el || !v || !el.duration || !Number.isFinite(el.duration)) return;
    const bay = Date.now();
    if (!ep && bay - lanGhi.current < 5000) return;
    lanGhi.current = bay;
    ghiTienDo(v.slug, el.ended ? el.duration : el.currentTime, el.duration);
  }, [v, ghiTienDo]);

  useEffect(() => () => { luuTienDo(true); }, [luuTienDo]);

  const khiCoMetadata = useCallback(() => {
    const el = vRef.current;
    if (!el || !v) return;
    datThoiLuongThat(el.duration || 0);
    const tuUrl = giayTuUrl();
    const daLuu = useKhamPhaStore.getState().tienDo[v.slug];
    const g = choTua.current ?? (tuUrl > 0 ? tuUrl : dangXemDo(daLuu) ? daLuu!.giay : 0);
    choTua.current = null;
    if (g > 0 && g < (el.duration || Infinity)) {
      el.currentTime = g;
      if (!tuUrl && daLuu && g === daLuu.giay) {
        toast(`Tiếp tục từ ${dongHo(g)}`, { action: { label: 'Xem từ đầu', onClick: () => tuaToi(0) } });
      }
    }
  }, [v, tuaToi]);

  const tongGiay = thoiLuongThat || v?.thoiLuong || 0;
  const chuongHienTai = v ? chuongTai(v.chuong, giay) : 0;

  /* ── Hỏi CuongMini (trợ lý sẵn có) ── */
  const hoi = useCallback((cau: string) => {
    if (!v) return;
    const doan = coVideo && giay > 0 && v.chuong[chuongHienTai]
      ? `\nMình đang xem tới [${dongHo(giay)}] — phần "${v.chuong[chuongHienTai]!.ten}".`
      : '';
    const ngu = `Mình đang xem video "${v.tieuDe}" trong mục Khám phá cùng CuongMini (cuongthai.com${DUONG_KHAM_PHA}/${v.slug}).`
      + `\nNội dung video: ${v.moTa}${doan}\n\n${cau || 'Câu hỏi của mình: '}`;
    vRef.current?.pause();
    // Chỉ đụng ĐÚNG hai trường mà bên nhận (FloatingAIAssistant / ChatModal / /chat) đọc — xem hoiCuongMiniStore.ts.
    useHoiCuongMiniStore.setState((st) => ({ cauCho: ngu, yeuCau: st.yeuCau + 1 }));
    if (!useGiaSuBaiStore.getState().robotSan) router.push('/chat');
  }, [v, coVideo, giay, chuongHienTai, router]);

  /* ── Chia sẻ ── */
  const [moChiaSe, datMoChiaSe] = useState(false);
  const [kemMoc, datKemMoc] = useState(false);
  const link = useMemo(() => {
    const goc = typeof window !== 'undefined' ? window.location.origin.replace(/^app:\/\/[^/]+/, 'https://cuongthai.com') : 'https://cuongthai.com';
    return `${goc}${DUONG_KHAM_PHA}/${slug}${kemMoc && giay > 0 ? `?t=${Math.floor(giay)}` : ''}`;
  }, [slug, kemMoc, giay]);
  const saoChep = useCallback(async () => {
    try { await navigator.clipboard.writeText(link); toast.success('Đã sao chép đường dẫn'); } catch { toast.error('Không sao chép được — hãy chọn và sao chép tay.'); }
  }, [link]);
  const chiaSeHeThong = useCallback(async () => {
    try { await navigator.share({ title: v?.tieuDe, text: 'Khám phá cùng CuongMini', url: link }); datMoChiaSe(false); } catch { /* người dùng huỷ */ }
  }, [link, v?.tieuDe]);

  const [moRong, datMoRong] = useState(false);
  const bangDm = useMemo(() => new Map((duLieu?.dsDanhMuc ?? []).map((d) => [d.ma, d])), [duLieu]);

  if (trangThaiTai === 'dang' && !v) {
    return (
      <div className={s.goc}>
        <div className={s.xem}>
          <div className={s.cotChinh}><div className={s.xuong} /></div>
          <div className={s.cotBen}>{Array.from({ length: 5 }, (_, i) => <div key={i} className={s.xuong} style={{ aspectRatio: '4 / 1' }} />)}</div>
        </div>
      </div>
    );
  }
  if (!v) {
    return (
      <div className={s.goc}>
        <div className={s.rong}>
          <Binoculars size={38} weight="duotone" />
          <h3>{trangThaiTai === 'khong-co' ? 'Không tìm thấy video này' : 'Chưa tải được video'}</h3>
          <p>{trangThaiTai === 'khong-co' ? 'Có thể đường dẫn đã cũ. Quay lại danh sách để chọn chủ đề khác nhé.' : 'Kiểm tra kết nối mạng rồi thử lại.'}</p>
          <Link href={DUONG_KHAM_PHA} className={s.nut}><ArrowLeft size={16} /> Về Khám phá</Link>
        </div>
      </div>
    );
  }

  const [a, b] = dm?.mau ?? ['#0f766e', '#1e1b4b'];
  const tongChuong = v.chuong.length;

  return (
    <div className={s.goc}>
      <div className={s.dau}>
        <Link href={DUONG_KHAM_PHA} className={s.nhan}>
          <span className={s.nhanHuy}><Compass size={22} weight="duotone" /></span>
          <span className={s.nhanChu}><b>Khám phá</b><span>cùng CuongMini</span></span>
        </Link>
      </div>

      <div className={s.xem}>
        <div className={s.cotChinh}>
          {/* ── Trình phát / sân khấu sắp ra mắt ── */}
          <div className={s.khungPhat}>
            {coYoutube ? (
              <iframe
                key={`${v.youtubeId}-${ytMoc.t}-${ytMoc.phat}`}
                src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?rel=0&modestbranding=1&playsinline=1${ytMoc.t ? `&start=${ytMoc.t}` : ''}${ytMoc.phat ? '&autoplay=1' : ''}`}
                title={v.tieuDe}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : coVideo ? (
              <video
                key={v.videoUrl}
                ref={vRef}
                src={v.videoUrl}
                poster={v.anhBia}
                controls
                playsInline
                preload="metadata"
                {...(v.phuDeUrl ? { crossOrigin: 'anonymous' as const } : {})}
                onLoadedMetadata={khiCoMetadata}
                onTimeUpdate={(e) => {
                  const g = Math.floor(e.currentTarget.currentTime || 0);
                  datGiay((cu) => (cu === g ? cu : g));
                  luuTienDo();
                }}
                onPause={() => luuTienDo(true)}
                onEnded={() => luuTienDo(true)}
              >
                {v.phuDeUrl && <track kind="subtitles" srcLang="vi" label="Tiếng Việt" src={v.phuDeUrl} default />}
              </video>
            ) : (
              <div className={s.sanKhau}>
                <div className={s.sanKhauNen} style={{ background: `radial-gradient(90% 120% at 85% 20%, ${a}d9 0%, transparent 60%), linear-gradient(135deg, ${a} 0%, ${b} 100%)` }} aria-hidden>
                  <span className={s.heroSao} />
                  <span className={s.biaLuoi} />
                </div>
                <div className={s.sanKhauChu}>
                  <span className={s.sanKhauNhan}>Sắp ra mắt</span>
                  <p className={s.sanKhauTieuDe}><IconDanhMuc ma={v.danhMuc} size={26} weight="fill" mau="#fff" /> {dm?.ten ?? 'Khám phá'}</p>
                  <p className={s.sanKhauMoTa}>
                    Video đang được sản xuất (~{Math.round(v.thoiLuong / 60)} phút, {tongChuong} chương). Trong lúc chờ, xem dàn ý bên dưới,
                    học khoá liên quan hoặc hỏi CuongMini trước.
                  </p>
                  <div className={s.sanKhauNut}>
                    <button type="button" className={`${s.heroNut} ${s.heroNutChinh}`} onClick={() => { const bat = batXemSau(v.slug); toast.success(bat ? 'Đã thêm vào Xem sau — CuongMini giữ chỗ cho bạn' : 'Đã bỏ khỏi Xem sau'); }}>
                      {daGan && xemSau ? <Check size={16} weight="bold" /> : <BookmarkSimple size={16} />} {daGan && xemSau ? 'Đã giữ chỗ' : 'Giữ chỗ xem sau'}
                    </button>
                    <button type="button" className={`${s.heroNut} ${s.heroNutPhu}`} onClick={() => hoi('Tóm tắt trước giúp mình những ý chính video này sẽ nói, kèm ví dụ dễ hiểu.')}>
                      <Sparkle size={16} weight="fill" /> Hỏi CuongMini trước
                    </button>
                  </div>
                </div>
                <GauCT className={s.sanKhauGau} skin="phiHanhGia" dang="docSach" bieuCam="suyNghi" kichThuoc={170} nhan="Gấu CT đang chuẩn bị video" />
              </div>
            )}
          </div>

          {/* ── Dải chương ── */}
          {tongChuong > 1 && (
            <>
              <div className={s.daiChuong} role="group" aria-label="Các chương">
                {v.chuong.map((c, i) => {
                  const den = v.chuong[i + 1]?.t ?? tongGiay;
                  const p = coVideo ? Math.max(0, Math.min(1, (giay - c.t) / Math.max(1, den - c.t))) : 0;
                  return (
                    <button
                      key={c.t}
                      type="button"
                      style={{ ['--w' as string]: String(Math.max(1, den - c.t)), ['--p' as string]: `${p * 100}%` }}
                      title={`${dongHo(c.t)} · ${c.ten}`}
                      aria-label={`Chương ${i + 1}: ${c.ten}`}
                      onClick={() => { if (coVideo || coYoutube) tuaToi(c.t); else document.getElementById(`chuong-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}
                    ><i /></button>
                  );
                })}
              </div>
              {coVideo && (
                <div className={s.chuongDangXem}>
                  <ListNumbers size={15} /> Chương {chuongHienTai + 1}/{tongChuong}: <b>{v.chuong[chuongHienTai]?.ten}</b>
                </div>
              )}
            </>
          )}

          <h1 className={s.tieuDeXem}>{v.tieuDe}</h1>

          {/* ── Hàng hành động ── */}
          <div className={s.hangHanhDong}>
            <Link href={`${DUONG_KHAM_PHA}?dm=${v.danhMuc}`} className={s.kenh}>
              <span className={s.kenhAvatar} style={{ background: `color-mix(in srgb, ${iconDanhMuc(v.danhMuc).mau} 15%, transparent)` }} aria-hidden><IconDanhMuc ma={v.danhMuc} size={22} /></span>
              <span className={s.kenhChu}><b>{dm?.ten ?? 'Khám phá'}</b><span>Khám phá cùng CuongMini</span></span>
            </Link>
            <div className={s.nhomNut}>
              <button type="button" className={`${s.nut} ${daGan && daThich ? s.nutBat : ''}`} aria-pressed={daGan && daThich}
                onClick={() => { const bat = batThich(v.slug); if (bat) toast.success('Đã thêm vào Đã thích'); }}>
                <Heart size={16} weight={daGan && daThich ? 'fill' : 'regular'} /> {daGan && daThich ? 'Đã thích' : 'Thích'}
              </button>
              <button type="button" className={`${s.nut} ${daGan && xemSau ? s.nutBat : ''}`} aria-pressed={daGan && xemSau}
                onClick={() => { const bat = batXemSau(v.slug); toast.success(bat ? 'Đã thêm vào Xem sau' : 'Đã bỏ khỏi Xem sau'); }}>
                <BookmarkSimple size={16} weight={daGan && xemSau ? 'fill' : 'regular'} /> Xem sau
              </button>
              <div className={s.chiaSe}>
                <button type="button" className={s.nut} aria-expanded={moChiaSe} onClick={() => datMoChiaSe((x) => !x)}><ShareFat size={16} /> Chia sẻ</button>
                {moChiaSe && (
                  <div className={s.hopChiaSe} role="dialog" aria-label="Chia sẻ video">
                    <div className={s.benDau}>
                      <b style={{ fontSize: 14.5 }}>Chia sẻ video</b>
                      <button type="button" className={s.timXoa} style={{ position: 'static', transform: 'none' }} onClick={() => datMoChiaSe(false)} aria-label="Đóng"><X size={16} /></button>
                    </div>
                    <input className={s.oLink} readOnly value={link} onFocus={(e) => e.currentTarget.select()} style={{ marginTop: 10 }} aria-label="Đường dẫn" />
                    {coVideo && giay > 0 && (
                      <label><input type="checkbox" checked={kemMoc} onChange={(e) => datKemMoc(e.target.checked)} /> Bắt đầu tại {dongHo(giay)}</label>
                    )}
                    <div className={s.hangNutChiaSe}>
                      <button type="button" className={`${s.nut} ${s.nutChinh}`} onClick={saoChep}><Copy size={15} /> Sao chép</button>
                      {typeof navigator !== 'undefined' && 'share' in navigator && (
                        <button type="button" className={s.nut} onClick={chiaSeHeThong}><ShareFat size={15} /> Gửi qua ứng dụng…</button>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <button type="button" className={`${s.nut} ${s.nutChinh}`} onClick={() => hoi('')}><Sparkle size={16} weight="fill" /> Hỏi CuongMini</button>
            </div>
          </div>

          {/* ── Hộp mô tả ── */}
          <div className={s.hopMoTa}>
            <div className={s.hopMeta}>
              <span>{v.trangThai === 'co-video' ? dongHo(tongGiay) : `Dự kiến ${nhanThoiLuong(v)}`}</span>
              {coYoutube && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><YoutubeLogo size={15} weight="fill" color="#ff0033" /> Phát từ YouTube</span>}
              <span>{tongChuong} chương</span>
              <span>{v.trangThai === 'co-video' ? (v.ngayRa ? `Ra mắt ${ngayViet(v.ngayRa)}` : 'Đã ra mắt') : 'Đang sản xuất'}</span>
            </div>
            <p>{v.moTa}</p>
            {(moRong || v.diemNhan.length <= 2) ? (
              <>
                {v.diemNhan.length > 0 && (
                  <>
                    <b style={{ display: 'block', marginTop: 12 }}>Xem xong bạn sẽ biết</b>
                    <ul className={s.biet}>{v.diemNhan.map((d) => <li key={d}><CheckCircle size={17} weight="fill" />{d}</li>)}</ul>
                  </>
                )}
                <div className={s.dsThe}>
                  {v.the.map((t) => <Link key={t} href={`${DUONG_KHAM_PHA}?q=${encodeURIComponent(t)}`}>#{t.replace(/\s+/g, '')}</Link>)}
                </div>
                {v.diemNhan.length > 2 && <button type="button" className={s.moThem} onClick={() => datMoRong(false)}>Ẩn bớt</button>}
              </>
            ) : (
              <button type="button" className={s.moThem} onClick={() => datMoRong(true)}>…xem thêm</button>
            )}
          </div>

          {/* ── Chương ── */}
          <section className={s.khoi} aria-labelledby="kp-chuong">
            <h2 className={s.khoiTen} id="kp-chuong"><ListNumbers size={19} weight="duotone" /> Chương {!coVideo && <small>dàn ý dự kiến — mốc thời gian có thể xê dịch khi ra mắt</small>}</h2>
            <ol className={s.dsChuong}>
              {v.chuong.map((c, i) => {
                const noiDung = (
                  <>
                    <span className={s.chuongMoc}>{dongHo(c.t)}</span>
                    <span className={s.chuongTen}>{c.ten}{c.y && <span className={s.chuongY}>{c.y}</span>}</span>
                  </>
                );
                return (
                  <li key={c.t} id={`chuong-${i}`}>
                    {coVideo || coYoutube ? (
                      <button type="button" className={coVideo && i === chuongHienTai && giay > 0 ? s.chuongBat : ''} onClick={() => { tuaToi(c.t); document.querySelector(`.${s.khungPhat}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}>{noiDung}</button>
                    ) : <div>{noiDung}</div>}
                  </li>
                );
              })}
            </ol>
          </section>

          {/* ── Hỏi CuongMini ── */}
          {v.cauHoi.length > 0 && (
            <section className={s.hopHoi} aria-label="Hỏi CuongMini về video này">
              <GauCT skin="phiHanhGia" bieuCam="vui" kieu="dau" kichThuoc={64} nhan="" dongDay={false} />
              <div>
                <h3>Hỏi CuongMini về video này</h3>
                <p>Chưa rõ chỗ nào? Bấm một câu gợi ý — CuongMini nhận sẵn ngữ cảnh video{coVideo ? ' và đoạn bạn đang xem' : ''}, bạn chỉ cần bấm Gửi.</p>
                <div className={s.dsCauHoi}>
                  {v.cauHoi.map((c) => <button key={c} type="button" className={s.cauHoi} onClick={() => hoi(c)}>{c}</button>)}
                </div>
              </div>
            </section>
          )}

          {/* ── Khoá liên quan ── */}
          {v.khoa.length > 0 && (
            <section className={s.khoi} aria-labelledby="kp-khoa">
              <h2 className={s.khoiTen} id="kp-khoa"><BookOpen size={19} weight="duotone" /> Học sâu hơn trên CuongThai</h2>
              <div className={s.dsKhoa}>
                {v.khoa.map((k) => {
                  const Icon = ICON_LIEN_KET[k.loai];
                  return (
                    <Link key={k.href} href={k.href} className={s.theKhoa}>
                      <span className={s.theKhoaIcon}><Icon size={20} weight="duotone" /></span>
                      <span><b>{k.ten}</b><span>{NHAN_LIEN_KET[k.loai]}</span></span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* ── Cột đề xuất ── */}
        <aside className={s.cotBen} aria-label="Video đề xuất">
          <div className={s.benDau}>
            <h2>Tiếp theo</h2>
            <Link href={DUONG_KHAM_PHA} className={s.lienKetNho}>Tất cả chủ đề</Link>
          </div>
          {duLieu!.deXuat.map((x) => (
            <TheVideo key={x.slug} v={x} gon dm={bangDm.get(x.danhMuc) ?? null} tienDo={daGan ? tienDo[x.slug] : undefined} />
          ))}
        </aside>
      </div>
    </div>
  );
}
