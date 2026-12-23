'use client';

/**
 * Thẻ hồ sơ khi rê chuột vào tên/ảnh đại diện (desktop) hoặc NHẤN GIỮ ảnh đại diện (điện thoại) — 20/12/2026.
 *
 * 21/12/2026 (chủ web giao Claude quyết, chọn cách của Facebook): trên điện thoại CHẠM ảnh ⇒ vào thẳng trang hồ sơ như
 * mọi nơi khác; NHẤN GIỮ ~450 ms mới mở tấm trượt đáy. Lý do: chạm-để-mở-thẻ bắt người dùng chạm hai lần mới tới trang
 * hồ sơ — trái thói quen Facebook/Instagram, và trên điện thoại không có "rê chuột" để xem nhanh nên thẻ chỉ là phụ.
 *
 * Ý tưởng học từ thẻ thành viên của diễn đàn XenForo (fuexam.me): MỘT khung gọn chứa ảnh, tên, hàng nhãn vai trò,
 * danh hiệu, ngày tham gia, trạng thái, rồi một dải chỉ số và hai nút. Cái làm nó trông "thật" là mật độ + chữ thường
 * (400) cho nội dung, nhãn nhỏ (dt mờ / dd rõ) — không phải hiệu ứng. Làm lại theo kiểu của cuongthai.com, hệ tím.
 *
 * Quyền riêng tư (user chốt 20/12/2026): CHỈ hiện "Đang online" (chấm xanh) — KHÔNG hiện giờ online lần cuối, KHÔNG
 * hiện "đang xem gì". `isOnline` từ `GET /users/:id` đã qua `presenceFor()` ở server (người kia tắt "Hiển thị trạng
 * thái online" ở /settings/privacy, chặn nhau, không quen nhau… ⇒ luôn false), nên ở đây không cần tự lọc thêm;
 * `lastActiveAt` server có trả nhưng thẻ CỐ Ý không đọc.
 *
 * Chỉ bật dưới `html.ui-v2` — người dùng `?ui=v1` thấy y như cũ (component trả nguyên `children`).
 * Dữ liệu: `GET /users/:id` (optionalAuth, có sẵn), nạp LƯỜI khi bắt đầu rê chuột, đệm 60 s theo react-query.
 */

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Loader2, MessageCircle, X } from 'lucide-react';
import { socialUserApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useUiV2 } from '@/lib/useUiV2';
import { AnhNguoiDung, HuyHieuMuc, TenNguoiDung, docMuc, type MucHoSo } from '@/components/nguoi-dung';
import { DauTichXacMinh, NhanVaiTro, vaiTroTu } from './NhanVaiTro';
import { getBot } from '@/lib/botRegistry';

/** Phần của `GET /users/:id` mà thẻ dùng. */
export interface HoSoTomTat {
  id: number;
  username: string;
  fullName?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  jobTitle?: string | null;
  workplace?: string | null;
  roles?: string[];
  isPro?: boolean;
  muc?: MucHoSo;
  tinh?: true;
  isOnline?: boolean;
  createdAt?: string;
  followerCount?: number;
  followingCount?: number;
  /** Có từ nhánh này (backend follow.service) — bản backend cũ chưa trả thì thẻ chỉ hiện 2 ô. */
  postCount?: number;
}

const TRE_MO_MS = 380;
/** Nhấn giữ bao lâu (điện thoại) thì mở tấm trượt đáy — gần ngưỡng long-press của iOS/Android (~500 ms). */
const NHAN_GIU_MS = 450;
/** Ngón tay xê dịch quá chừng này (px) ⇒ đang cuộn, không phải nhấn giữ. */
const NHAN_GIU_LECH = 10;
const TRE_DONG_MS = 160;
const RONG = 340;

function soGon(n: number | undefined): string {
  const v = n ?? 0;
  return v.toLocaleString('vi-VN');
}

function thangThamGia(iso?: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return null;
  return `tháng ${d.getMonth() + 1}/${d.getFullYear()}`;
}

/** Nội dung thẻ — dùng chung cho khung nổi (desktop) và tấm trượt đáy (điện thoại). Export để trang xem thử dựng được. */
export function NoiDungTheHoSo({ hoSo, dangTai, loi }: { hoSo?: HoSoTomTat; dangTai?: boolean; loi?: boolean }) {
  const toiId = useAuthStore((s) => s.user?.id ?? null);
  if (dangTai || (!hoSo && !loi)) {
    return (
      <div className="ct-the-hs__tai" aria-busy="true">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Đang tải hồ sơ…
      </div>
    );
  }
  if (!hoSo) return <div className="ct-the-hs__tai">Không tải được hồ sơ.</div>;

  const ten = hoSo.displayName || hoSo.fullName || hoSo.username;
  const vaiTro = vaiTroTu(hoSo.roles, hoSo.isPro, !!getBot(hoSo.username));
  const laAdmin = vaiTro.includes('admin');
  const muc = getBot(hoSo.username) ? null : docMuc(hoSo);
  const anh = hoSo.avatarUrl || null; // giống PostCard: avatarUrl lưu sẵn URL đầy đủ
  const danhHieu = hoSo.jobTitle
    ? hoSo.workplace ? `${hoSo.jobTitle} · ${hoSo.workplace}` : hoSo.jobTitle
    : hoSo.bio?.split('\n')[0]?.slice(0, 90) || null;
  const thamGia = thangThamGia(hoSo.createdAt);
  const laToi = toiId != null && toiId === hoSo.id;
  const hrefHoSo = laToi ? '/profile' : `/profile/${hoSo.id}`;

  return (
    <>
      <div className="ct-the-hs__dau">
        <Link href={hrefHoSo} className="ct-the-hs__anh" aria-label={`Trang cá nhân của ${ten}`}>
          {anh ? (
            // eslint-disable-next-line @next/next/no-img-element
            muc ? <AnhNguoiDung src={anh} ten={ten} co={68} muc={muc} tinh={hoSo.tinh} anDau /> : <img src={anh} alt="" width={68} height={68} loading="lazy" decoding="async" />
          ) : (
            <span className="ct-the-hs__chu-dau" aria-hidden>{ten.trim().charAt(0).toUpperCase()}</span>
          )}
          {hoSo.isOnline && <span className="ct-the-hs__cham" title="Đang online" />}
        </Link>
        <div className="ct-the-hs__thong-tin">
          <div className="ct-the-hs__ten-dong">
            <Link href={hrefHoSo} className="ct-the-hs__ten"><TenNguoiDung ten={ten} muc={muc} tinh={hoSo.tinh} huyHieu="khong" /></Link>
            {laAdmin && <DauTichXacMinh cao={16} />}
          </div>
          <div className="ct-the-hs__user">@{hoSo.username}</div>
          <div className="ct-the-hs__nhan">
            {muc ? <HuyHieuMuc muc={muc} /> : vaiTro.map((v) => <NhanVaiTro key={v} vaiTro={v} />)}
          </div>
          {danhHieu && <div className="ct-the-hs__danh-hieu">{danhHieu}</div>}
          <dl className="ct-the-hs__cap">
            {thamGia && (
              <div><dt>Tham gia</dt><dd>{thamGia}</dd></div>
            )}
            {hoSo.isOnline && (
              <div className="ct-the-hs__online"><dt className="sr-only">Trạng thái</dt><dd><span aria-hidden className="ct-the-hs__cham-nho" />Đang online</dd></div>
            )}
          </dl>
        </div>
      </div>
      <dl className="ct-the-hs__so" data-o={hoSo.postCount != null ? 3 : 2}>
        {hoSo.postCount != null && <div><dt>Bài viết</dt><dd>{soGon(hoSo.postCount)}</dd></div>}
        <div><dt>Người theo dõi</dt><dd>{soGon(hoSo.followerCount)}</dd></div>
        <div><dt>Đang theo dõi</dt><dd>{soGon(hoSo.followingCount)}</dd></div>
      </dl>
      <div className="ct-the-hs__nut">
        <Link href={hrefHoSo} className="ct-the-hs__btn">Trang cá nhân</Link>
        {!laToi && toiId != null && (
          <Link href={`/messages?peer=${hoSo.id}`} className="ct-the-hs__btn">
            <MessageCircle aria-hidden className="h-3.5 w-3.5" /> Nhắn tin
          </Link>
        )}
      </div>
    </>
  );
}

function useHoSo(userId: number | null | undefined, bat: boolean) {
  return useQuery({
    queryKey: ['the-ho-so', userId],
    queryFn: async () => {
      const res = await socialUserApi.getProfile(userId as number);
      return ((res.data as { data?: HoSoTomTat })?.data ?? null) as HoSoTomTat | null;
    },
    enabled: bat && userId != null && userId > 0,
    staleTime: 60_000,
    retry: 1,
  });
}

/**
 * Bọc quanh ảnh đại diện / tên. Desktop: rê chuột 380 ms ⇒ hiện thẻ; rời ra 160 ms ⇒ đóng (rê sang thẻ thì giữ).
 * Bàn phím: tab tới link bên trong ⇒ hiện; Esc ⇒ đóng. Điện thoại: chạm ⇒ link chạy như thường (vào trang cá nhân);
 * chỉ khi `chamDeMo` (đặt cho ẢNH) thì NHẤN GIỮ ⇒ mở tấm trượt đáy (và chặn cú "click" sinh ra sau khi nhấc tay).
 */
export function TheHoSo({
  userId,
  children,
  className,
  chamDeMo = false,
}: {
  userId: number | null | undefined;
  children: ReactNode;
  className?: string;
  chamDeMo?: boolean;
}) {
  const uiV2 = useUiV2();
  const neo = useRef<HTMLSpanElement>(null);
  const the = useRef<HTMLDivElement>(null);
  const hen = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [muon, setMuon] = useState(false); // đã có ý định ⇒ bắt đầu nạp dữ liệu
  const [mo, setMo] = useState<'noi' | 'day' | null>(null);
  const [vt, setVt] = useState<{ top: number; left: number; tren: boolean } | null>(null);
  const idThe = useId();
  // Nhấn giữ (điện thoại): hẹn giờ + toạ độ lúc chạm + cờ "vừa mở bằng nhấn giữ" để nuốt cú click theo sau.
  const giu = useRef<{ t: ReturnType<typeof setTimeout>; x: number; y: number } | null>(null);
  const vuaGiu = useRef(false);
  const huyGiu = () => { if (giu.current) { clearTimeout(giu.current.t); giu.current = null; } };
  const q = useHoSo(userId, muon);

  const huyHen = () => { if (hen.current) { clearTimeout(hen.current); hen.current = null; } };
  const dong = useCallback(() => { huyHen(); setMo(null); }, []);

  const henMo = () => {
    huyHen();
    setMuon(true);
    hen.current = setTimeout(() => setMo('noi'), TRE_MO_MS);
  };
  const henDong = () => {
    huyHen();
    hen.current = setTimeout(() => setMo((m) => (m === 'noi' ? null : m)), TRE_DONG_MS);
  };

  // Đặt vị trí khung nổi: dưới neo nếu đủ chỗ, không thì lên trên; kẹp trong màn hình.
  useLayoutEffect(() => {
    if (mo !== 'noi' || !neo.current) return;
    const r = neo.current.getBoundingClientRect();
    const rong = Math.min(RONG, window.innerWidth - 16);
    const cao = the.current?.offsetHeight ?? 260;
    const tren = r.bottom + 8 + cao > window.innerHeight && r.top - 8 - cao > 0;
    setVt({
      top: tren ? r.top - 8 - cao : r.bottom + 8,
      left: Math.max(8, Math.min(r.left, window.innerWidth - rong - 8)),
      tren,
    });
  }, [mo, q.data, q.isLoading]);

  useEffect(() => {
    if (!mo) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') dong(); };
    const onScroll = () => { if (mo === 'noi') dong(); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, { capture: true } as EventListenerOptions);
    };
  }, [mo, dong]);

  useEffect(() => () => { huyHen(); huyGiu(); }, []);

  if (!uiV2 || userId == null || userId <= 0) return <>{children}</>;

  const trongNeo = (t: EventTarget | null) => !!t && !!neo.current?.contains(t as Node);
  const laChuot = (e: React.PointerEvent) => e.pointerType === 'mouse' || e.pointerType === 'pen';

  return (
    <span
      ref={neo}
      className={className ?? 'inline-flex flex-shrink-0'}
      onPointerEnter={(e) => { if (laChuot(e)) henMo(); }}
      onPointerLeave={(e) => { if (laChuot(e)) henDong(); }}
      // Sự kiện từ bên trong thẻ (portal) vẫn nổi bọt qua cây React tới đây ⇒ chỉ xử lý khi nó thật sự xảy ra trên neo.
      onFocus={(e) => { if (trongNeo(e.target) && (e.target as HTMLElement).matches?.(':focus-visible')) henMo(); }}
      onBlur={(e) => { if (trongNeo(e.target)) henDong(); }}
      onPointerDown={(e) => {
        if (!chamDeMo || e.pointerType !== 'touch' || !trongNeo(e.target)) return;
        huyGiu();
        vuaGiu.current = false;
        setMuon(true); // nạp sẵn dữ liệu trong lúc ngón tay còn đặt
        giu.current = {
          x: e.clientX,
          y: e.clientY,
          t: setTimeout(() => {
            giu.current = null;
            vuaGiu.current = true;
            try { navigator.vibrate?.(8); } catch { /* trình duyệt không hỗ trợ rung */ }
            setMo('day');
          }, NHAN_GIU_MS),
        };
      }}
      onPointerMove={(e) => {
        const g = giu.current;
        if (g && (Math.abs(e.clientX - g.x) > NHAN_GIU_LECH || Math.abs(e.clientY - g.y) > NHAN_GIU_LECH)) huyGiu();
      }}
      onPointerUp={huyGiu}
      onPointerCancel={huyGiu}
      onContextMenu={(e) => {
        // Android bắn `contextmenu` khi nhấn giữ — chặn menu "mở liên kết trong tab mới" đè lên tấm trượt.
        if (chamDeMo && (vuaGiu.current || giu.current)) e.preventDefault();
      }}
      onClickCapture={(e) => {
        // Nhấc tay sau khi nhấn giữ ⇒ trình duyệt vẫn bắn click ⇒ nuốt nó để không chuyển trang. Chạm thường ⇒ để yên.
        if (!vuaGiu.current) return;
        vuaGiu.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      style={chamDeMo ? { WebkitTouchCallout: 'none' } : undefined}
      aria-describedby={mo === 'noi' ? idThe : undefined}
    >
      {children}
      {mo === 'noi' && typeof document !== 'undefined' && createPortal(
        <div
          ref={the}
          id={idThe}
          role="dialog"
          aria-label="Thẻ hồ sơ"
          className="ct-the-hs ct-the-hs--noi"
          style={{ top: vt?.top ?? -9999, left: vt?.left ?? -9999, width: Math.min(RONG, typeof window !== 'undefined' ? window.innerWidth - 16 : RONG) }}
          data-tren={vt?.tren ? '1' : undefined}
          onPointerEnter={huyHen}
          onPointerLeave={henDong}
        >
          <NoiDungTheHoSo hoSo={q.data ?? undefined} dangTai={q.isLoading} loi={q.isError} />
        </div>,
        document.body,
      )}
      {mo === 'day' && typeof document !== 'undefined' && createPortal(
        <div className="ct-the-hs-man" onClick={dong}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Thẻ hồ sơ"
            className="ct-the-hs ct-the-hs--day"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ct-the-hs__tay-cam" aria-hidden />
            <button type="button" className="ct-the-hs__dong" onClick={dong} aria-label="Đóng">
              <X className="h-4 w-4" aria-hidden />
            </button>
            <NoiDungTheHoSo hoSo={q.data ?? undefined} dangTai={q.isLoading} loi={q.isError} />
          </div>
        </div>,
        document.body,
      )}
    </span>
  );
}
