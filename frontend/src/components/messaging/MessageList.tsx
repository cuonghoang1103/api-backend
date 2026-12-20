'use client';

/**
 * Khung tin nhắn của MỘT hội thoại — dùng cho cả trang /messages (hội thoại
 * đang mở) và khung chat nổi (truyền `threadId` + `gon`).
 *
 * ─── Cuộn: luật "DÍNH ĐÁY" (14/10/2026) ───
 * Người dùng báo: mở hội thoại ra thì nằm GIỮA đoạn chat, tin mới về cũng
 * không thấy. Ba nguyên nhân chồng nhau trong bản cũ:
 *   1. Đo "có gần đáy không" SAU khi nội dung đã cao lên (`useEffect` theo
 *      `messages.length`) ⇒ một tin cao hơn 120 px (ảnh, đoạn dài) là đủ để
 *      bị coi như "đang đọc tin cũ" và không cuộn.
 *   2. Ảnh/GIF tải xong SAU lần cuộn xuống đáy ⇒ nội dung nở ra, đáy trôi đi.
 *   3. Socket ghi trước một bộ đệm MỘT tin cho hội thoại chưa mở ⇒ khung dựng
 *      với một tin, cuộn "xuống đáy", rồi 50 tin thật đổ vào phía trên.
 *
 * Nay giữ một cờ `dinhDay` cập nhật THEO THAO TÁC CỦA NGƯỜI DÙNG (cuộn lên ⇒
 * thôi dính; về sát đáy ⇒ dính lại), và một `ResizeObserver` trên NỘI DUNG:
 * hễ nội dung đổi cỡ (tin mới, ảnh tải xong, phản hồi bật lên) mà đang dính
 * thì kéo về đáy. Mở hội thoại ⇒ dính. Mình gửi tin ⇒ dính. Người kia gửi lúc
 * mình đang đọc tin cũ ⇒ KHÔNG giật xuống, hiện nút "N tin nhắn mới ↓".
 *
 * ─── Bố cục kiểu Messenger (21/12/2026) ───
 *   · Mốc giờ ở GIỮA khi hai tin cách nhau > 15 phút (thay hàng giờ dưới mỗi cụm).
 *   · "Đã xem": ảnh nhỏ của người kia dưới tin CUỐI CÙNG họ đã đọc; tin cuối của
 *     mình chưa ai đọc ⇒ "Đã gửi" / "Đang gửi…".
 *   · Đầu hội thoại (hết tin cũ): ảnh lớn + tên + nút trang cá nhân.
 *   · Đang soạn tin: bong bóng ba chấm kèm ảnh người kia.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useMessagingStore } from '@/store/messagingStore';
import { useAuthStore } from '@/store/authStore';
import MessageBubble, { resolveUrl } from './MessageBubble';
import AnhLightbox from './AnhLightbox';
import ChuyenTiepModal from './ChuyenTiepModal';
import AnhDaiDienTin from './AnhDaiDienTin';
import { chuNhieuTin } from '@/lib/tinNhan/chep';
import { anhCuaTin, nhomTin, type CumTin } from '@/lib/tinNhan/nhom';
import { KHOANG_MOC_MS, nhanMocThoiGian, useTuyChinhHoiThoai } from '@/lib/tinNhan/chuDe';
import TypingIndicator from './TypingIndicator';
import { ArrowDown, ArrowClockwise, CaretDown, CheckCircle, Copy, WifiSlash } from './bieuTuong';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import type { MessagingMessage } from '@/lib/api';

/** Cách đáy ≤ chừng này px thì coi như đang ở đáy. */
const NGUONG_DAY = 48;
const KHONG_TIN: MessagingMessage[] = [];

type Muc =
  | { loai: 'moc'; khoa: string; nhan: string }
  | { loai: 'cum'; khoa: string; cum: CumTin<MessagingMessage> };

export default function MessageList({ threadId: threadIdProp, gon = false }: { threadId?: number; gon?: boolean } = {}) {
  const currentThreadId = useMessagingStore((s) => s.currentThreadId);
  const threadId = (threadIdProp ?? currentThreadId)!;
  const laTrangChinh = threadIdProp === undefined;
  const messages = useMessagingStore((s) => s.messagesByThread[threadId] ?? KHONG_TIN);
  const messagesLoading = useMessagingStore((s) => laTrangChinh && s.messagesLoading);
  const messageLoadError = useMessagingStore((s) => (laTrangChinh ? s.messageLoadError : null));
  const hasMore = useMessagingStore((s) => !!s.hasMoreByThread[threadId]);
  const typingMap = useMessagingStore((s) => s.typing.byThread[threadId]);
  const thread = useMessagingStore((s) =>
    s.threads.find((t) => t.id === threadId) ?? (s.currentThread?.id === threadId ? s.currentThread : null),
  );
  const peerOnline = useMessagingStore((s) => (thread?.peer ? !!s.presence.byUserId[thread.peer.id]?.online : false));
  const myId = useAuthStore((s) => s.user?.id);
  const { chuDe } = useTuyChinhHoiThoai(threadId);

  const peer = thread?.peer ?? null;
  const tenNguoiKia = peer?.alias || peer?.displayName || peer?.username || (thread?.type === 'ADMIN' ? 'Hỗ trợ CuongThai' : 'Người dùng');

  const scrollRef = useRef<HTMLDivElement>(null);
  const noiDungRef = useRef<HTMLDivElement>(null);
  const dinhDay = useRef(true);
  const topTruoc = useRef(0);
  const truocKhiTaiThem = useRef<{ h: number; top: number } | null>(null);
  const tinCuoiTruoc = useRef<{ thread: number; id: number | null; dau: number | null }>({ thread: -1, id: null, dau: null });
  const [soTinMoi, datSoTinMoi] = useState(0);
  const [xaDay, datXaDay] = useState(false);

  const [dangChon, setDangChon] = useState(false);
  const [daChon, setDaChon] = useState<Set<number>>(new Set());
  const [chiSoAnh, datChiSoAnh] = useState<number | null>(null);
  const [tinChuyenTiep, datTinChuyenTiep] = useState<MessagingMessage | null>(null);

  const cuonXuongDay = useCallback((muot = false) => {
    const el = scrollRef.current;
    if (!el) return;
    dinhDay.current = true;
    datSoTinMoi(0);
    datXaDay(false);
    // Xa quá thì NHẢY thẳng: cuộn mượt vài nghìn px mất cả giây, và trong
    // lúc đó tin mới về làm đích trôi đi.
    const cach = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (muot && cach < 1200) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    else el.scrollTop = el.scrollHeight;
  }, []);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const cach = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (cach <= NGUONG_DAY) {
      dinhDay.current = true;
      if (soTinMoi) datSoTinMoi(0);
    } else if (el.scrollTop < topTruoc.current - 2) {
      // Người dùng CUỘN LÊN. Nội dung cao lên thì scrollTop không giảm, nên
      // nhánh này chỉ bắt thao tác thật — không bắt nhầm lúc ảnh đang nở.
      dinhDay.current = false;
    }
    topTruoc.current = el.scrollTop;
    datXaDay(cach > 320);
  };

  // Mở hội thoại (hoặc đổi sang hội thoại khác) ⇒ dính đáy, xoá trạng thái cũ.
  useLayoutEffect(() => {
    dinhDay.current = true;
    datSoTinMoi(0);
    setDangChon(false);
    setDaChon(new Set());
    datChiSoAnh(null);
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [threadId]);

  // Danh sách tin đổi: tin mới ở CUỐI hay tin cũ nạp thêm ở ĐẦU?
  useLayoutEffect(() => {
    const el = scrollRef.current;
    const truoc = tinCuoiTruoc.current;
    const cuoi = messages.length ? messages[messages.length - 1]! : null;
    const dau = messages.length ? messages[0]!.id : null;
    tinCuoiTruoc.current = { thread: threadId, id: cuoi?.id ?? null, dau };
    if (!el) return;

    // Nạp thêm tin cũ: giữ nguyên chỗ đang đọc (Safari không có scroll anchoring).
    if (truocKhiTaiThem.current && truoc.thread === threadId && dau !== truoc.dau) {
      const { h, top } = truocKhiTaiThem.current;
      truocKhiTaiThem.current = null;
      el.scrollTop = top + (el.scrollHeight - h);
      topTruoc.current = el.scrollTop;
      return;
    }
    if (truoc.thread !== threadId || dinhDay.current) {
      el.scrollTop = el.scrollHeight;
      return;
    }
    if (cuoi && cuoi.id !== truoc.id) {
      if (cuoi.senderId === myId) {
        cuonXuongDay(); // mình vừa gửi ⇒ luôn xuống đáy
      } else {
        const idx = truoc.id === null ? -1 : messages.findIndex((m) => m.id === truoc.id);
        const moi = idx >= 0 ? messages.length - 1 - idx : 1;
        datSoTinMoi((n) => n + Math.max(1, moi));
      }
    }
  }, [messages, threadId, myId, cuonXuongDay]);

  // Nội dung hoặc khung đổi cỡ (ảnh tải xong, bàn phím iOS bật lên, …) ⇒ nếu
  // đang dính đáy thì giữ ở đáy.
  useEffect(() => {
    const el = scrollRef.current;
    const nd = noiDungRef.current;
    if (!el || !nd || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (dinhDay.current) {
        el.scrollTop = el.scrollHeight;
        topTruoc.current = el.scrollTop;
      }
    });
    ro.observe(nd);
    ro.observe(el);
    return () => ro.disconnect();
  }, [threadId]);

  // Ảnh trong khung tải xong ⇒ cũng kéo về đáy (lưới đỡ khi ResizeObserver
  // chậm một nhịp; sự kiện `load` không nổi bọt nên bắt ở pha capture).
  useEffect(() => {
    const nd = noiDungRef.current;
    if (!nd) return;
    const onLoad = (e: Event) => {
      if ((e.target instanceof HTMLImageElement || e.target instanceof HTMLVideoElement) && dinhDay.current) {
        const el = scrollRef.current;
        if (el) el.scrollTop = el.scrollHeight;
      }
    };
    nd.addEventListener('load', onLoad, true);
    nd.addEventListener('loadedmetadata', onLoad, true);
    return () => {
      nd.removeEventListener('load', onLoad, true);
      nd.removeEventListener('loadedmetadata', onLoad, true);
    };
  }, [threadId]);

  // Ba chấm "đang soạn" hết hạn sau vài giây dù không có sự kiện tắt
  // (người kia đóng tab giữa chừng) — vẽ lại đúng lúc hết hạn.
  const [, datNhip] = useState(0);
  const now = Date.now();
  const typingUserIds = Object.entries(typingMap ?? {})
    .filter(([, until]) => until > now)
    .map(([uid]) => Number(uid))
    .filter((uid) => uid !== myId);
  const hanGoSom = Math.min(...Object.values(typingMap ?? {}).filter((u) => u > now), Infinity);
  useEffect(() => {
    if (!Number.isFinite(hanGoSom)) return;
    const id = window.setTimeout(() => datNhip((n) => n + 1), Math.max(50, hanGoSom - Date.now() + 30));
    return () => window.clearTimeout(id);
  }, [hanGoSom]);

  // Mốc giờ (cách > 15 phút hoặc sang ngày) rồi CỤM người gửi giữa hai mốc.
  const mucs = useMemo<Muc[]>(() => {
    const ds: Muc[] = [];
    let doan: MessagingMessage[] = [];
    const day = () => {
      for (const c of nhomTin(doan, myId)) ds.push({ loai: 'cum', khoa: `c${c.khoa}`, cum: c });
      doan = [];
    };
    let truoc: MessagingMessage | null = null;
    for (const m of messages) {
      const t = new Date(m.createdAt);
      const can = !truoc
        || t.getTime() - new Date(truoc.createdAt).getTime() > KHOANG_MOC_MS
        || t.toDateString() !== new Date(truoc.createdAt).toDateString();
      if (can) {
        day();
        ds.push({ loai: 'moc', khoa: `m${m.id}`, nhan: nhanMocThoiGian(t) });
      }
      doan.push(m);
      truoc = m;
    }
    day();
    return ds;
  }, [messages, myId]);

  // "Đã xem": tin CUỐI của mình mà người kia đã đọc; và trạng thái tin cuối cùng.
  const { idDaXem, gioXem, tinCuoi } = useMemo(() => {
    let id: number | null = null;
    let gio: string | null = null;
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i]!;
      if (m.senderId !== myId || m.id < 0 || m.deleted || m.recalled) continue;
      const doc = (m.readBy ?? []).find((r) => r.userId !== myId);
      if (doc) { id = m.id; gio = doc.readAt; break; }
    }
    // Người kia đã nhắn SAU tin đã-xem đó ⇒ hiển nhiên họ đã đọc; Messenger
    // vẫn chỉ đặt ảnh dưới tin của mình nên giữ nguyên.
    return { idDaXem: id, gioXem: gio, tinCuoi: messages.length ? messages[messages.length - 1]! : null };
  }, [messages, myId]);

  const dsAnh = useMemo(() => messages.flatMap((m) => anhCuaTin(m, resolveUrl)), [messages]);

  const moAnh = useCallback((url: string) => {
    const i = dsAnh.findIndex((a) => a.url === url);
    datChiSoAnh(i >= 0 ? i : null);
  }, [dsAnh]);
  const traLoi = useCallback((m: MessagingMessage) => useMessagingStore.getState().setReplyTo(m), []);
  const batChonNhieu = useCallback((id: number) => { setDangChon(true); setDaChon(new Set([id])); }, []);
  const chuyenTiep = useCallback((m: MessagingMessage) => datTinChuyenTiep(m), []);

  const doiChon = (id: number) => setDaChon((c) => {
    const m = new Set(c);
    if (m.has(id)) m.delete(id); else m.add(id);
    return m;
  });

  const chepDaChon = async () => {
    /* Chép theo ĐÚNG thứ tự hiện trên màn hình, không theo thứ tự bấm chọn. */
    const all = messages.filter((m) => daChon.has(m.id));
    const chu = chuNhieuTin(all, (sid) => (sid === myId
      ? 'Bạn'
      : (all.find((m) => m.senderId === sid)?.sender?.displayName
        ?? all.find((m) => m.senderId === sid)?.sender?.username
        ?? 'Người kia')));
    if (chu === '') return;
    await navigator.clipboard.writeText(chu);
    toast.success(`Đã chép ${all.length} tin`);
    setDangChon(false);
    setDaChon(new Set());
  };

  const taiThem = () => {
    const el = scrollRef.current;
    if (el) truocKhiTaiThem.current = { h: el.scrollHeight, top: el.scrollTop };
    void useMessagingStore.getState().loadMoreMessages(threadId);
  };

  const daTaiXong = messages.length > 0 && !hasMore;

  const trangThaiDuoi = (m: MessagingMessage) => {
    if (m.senderId !== myId) return null;
    if (m.id === idDaXem) {
      return (
        <div className="mt-1 flex justify-end pr-0.5" data-testid="seen-receipt">
          <span title={gioXem ? `Đã xem lúc ${format(new Date(gioXem), 'HH:mm · dd/MM')}` : 'Đã xem'}>
            <AnhDaiDienTin src={peer?.avatarUrl} ten={tenNguoiKia} size={14} />
          </span>
        </div>
      );
    }
    if (tinCuoi && m.id === tinCuoi.id && !m.deleted && !m.recalled) {
      return (
        <div className="mt-1 flex items-center justify-end gap-1 pr-0.5 text-[11px] text-text-muted">
          {m.id < 0 ? 'Đang gửi…' : <><CheckCircle size={13} weight="fill" className="text-[var(--ms-accent)] opacity-70" /> Đã gửi</>}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={cn('relative h-full', chuDe.nen)}>
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        data-testid="message-scroll"
        className={cn('ms-cuon h-full overflow-y-auto pb-2 pt-2', gon ? 'px-2' : 'px-3 md:px-4')}
        style={{ overflowAnchor: 'none' }}
      >
        <div ref={noiDungRef} className="flex min-h-full flex-col justify-end">
          {hasMore && (
            <div className="mb-2 flex justify-center">
              <button
                onClick={taiThem}
                disabled={messagesLoading}
                className="rounded-full bg-[var(--ms-fill-2)] px-3 py-1 text-[12px] font-medium text-text-secondary transition-colors hover:bg-[var(--ms-fill-3)] disabled:opacity-50"
              >
                {messagesLoading ? 'Đang tải…' : 'Xem tin nhắn cũ hơn'}
              </button>
            </div>
          )}

          {/* Đầu hội thoại — như Messenger: ảnh lớn, tên, lối vào trang cá nhân. */}
          {(daTaiXong || (messages.length === 0 && !messagesLoading && !messageLoadError)) && thread && (
            <div className={cn('flex flex-col items-center text-center', gon ? 'pb-4 pt-5' : 'pb-6 pt-10')} data-testid="thread-intro">
              <AnhDaiDienTin src={peer?.avatarUrl} ten={tenNguoiKia} size={gon ? 56 : 72} online={peerOnline} />
              <p className={cn('mt-2 font-semibold text-text-primary', gon ? 'text-[15px]' : 'text-[17px]')}>{tenNguoiKia}</p>
              <p className="mt-0.5 text-[12.5px] text-text-muted">
                {thread.type === 'ADMIN' ? 'Hỗ trợ từ đội ngũ CuongThai' : 'Các bạn đang trò chuyện trên CuongThai'}
              </p>
              {peer && peer.id > 0 && (
                <Link
                  href={`/profile/${peer.id}`}
                  className="mt-2.5 rounded-lg bg-[var(--ms-fill-2)] px-3 py-1.5 text-[13px] font-semibold text-text-primary transition-colors hover:bg-[var(--ms-fill-3)]"
                >
                  Xem trang cá nhân
                </Link>
              )}
              {messages.length === 0 && (
                <p className="mt-4 text-[12.5px] text-text-muted">Hãy gửi lời chào để bắt đầu trò chuyện 👋</p>
              )}
            </div>
          )}

          {messagesLoading && messages.length === 0 && (
            <div className="flex flex-1 flex-col justify-end gap-2 pb-2" aria-label="Đang tải tin nhắn">
              {[60, 40, 72, 52].map((w, i) => (
                <div key={i} className={cn('flex', i % 2 ? 'justify-end' : 'justify-start pl-9')}>
                  <div className="h-8 animate-pulse rounded-[18px] bg-[var(--ms-fill-2)]" style={{ width: `${w}%`, maxWidth: 320 }} />
                </div>
              ))}
            </div>
          )}

          {messageLoadError && !messagesLoading && (
            <div className="m-3 flex flex-col items-center gap-2 rounded-xl bg-[var(--ms-fill-1)] p-4 text-center">
              <WifiSlash size={22} className="text-[var(--ms-danger)]" />
              <p className="text-[13px] leading-relaxed text-text-secondary">{messageLoadError}</p>
              <button
                onClick={() => useMessagingStore.getState().openThread(threadId)}
                className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-[var(--ms-accent)] px-3 py-1.5 text-[13px] font-semibold text-white hover:opacity-90"
              >
                <ArrowClockwise size={14} weight="bold" />
                Thử lại
              </button>
            </div>
          )}

          {mucs.map((muc) => {
            if (muc.loai === 'moc') {
              return (
                <div key={muc.khoa} className="mb-1 mt-4 flex justify-center" data-testid="time-separator">
                  <span className="text-[12px] font-medium text-text-muted">{muc.nhan}</span>
                </div>
              );
            }
            const c = muc.cum;
            return (
              <div key={muc.khoa} data-testid="message-group">
                {c.tins.map(({ tin: m, viTri }) => {
                  const bong = (
                    <MessageBubble
                      message={m}
                      isOwn={c.laCuaToi}
                      viTri={viTri}
                      gon={gon}
                      hienTen={false /* backend chưa có hội thoại nhóm — 1-1 thì tên là thừa */}
                      cheDoChon={dangChon}
                      onReply={dangChon ? undefined : traLoi}
                      onChonNhieu={dangChon || gon ? undefined : batChonNhieu}
                      onMoAnh={dangChon ? undefined : moAnh}
                      onChuyenTiep={dangChon ? undefined : chuyenTiep}
                    />
                  );
                  if (!dangChon) return <div key={m.id}>{bong}{trangThaiDuoi(m)}</div>;
                  /* Ở chế độ chọn, bấm vào ĐÂU trên hàng cũng chọn. */
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => doiChon(m.id)}
                      className={cn(
                        'block w-full rounded-lg px-1 text-left transition-colors',
                        daChon.has(m.id) ? 'bg-[var(--ms-accent-soft)] ring-1 ring-[var(--ms-accent)]' : 'hover:bg-[var(--ms-fill-1)]',
                      )}
                    >
                      {bong}
                    </button>
                  );
                })}
              </div>
            );
          })}

          {typingUserIds.length > 0 && <TypingIndicator ten={tenNguoiKia} anh={peer?.avatarUrl} />}
        </div>
      </div>

      {dangChon && (
        <div className="absolute inset-x-0 bottom-0 z-20 flex items-center gap-2 border-t border-[var(--ms-line)] bg-[var(--ms-bg)] px-3 py-2">
          <span className="mr-auto text-[13px] text-text-muted">Đã chọn {daChon.size} tin</span>
          <button
            type="button"
            disabled={daChon.size === 0}
            onClick={() => void chepDaChon()}
            className="flex items-center gap-1.5 rounded-lg bg-[var(--ms-accent)] px-3 py-1.5 text-[13px] font-semibold text-white hover:opacity-90 disabled:opacity-40"
          >
            <Copy size={14} /> Chép
          </button>
          <button
            type="button"
            onClick={() => { setDangChon(false); setDaChon(new Set()); }}
            className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-text-secondary hover:bg-[var(--ms-fill-2)]"
          >
            Huỷ
          </button>
        </div>
      )}

      {/* Tin mới tới lúc đang đọc tin cũ — không giật xuống, chỉ báo. */}
      {!dangChon && soTinMoi > 0 && (
        <button
          type="button"
          onClick={() => cuonXuongDay(true)}
          data-testid="new-message-pill"
          className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[var(--ms-menu)] px-3.5 py-1.5 text-[13px] font-semibold text-[var(--ms-accent)] shadow-[var(--ms-menu-shadow)] transition-transform hover:scale-105"
        >
          <ArrowDown size={14} weight="bold" />
          {soTinMoi === 1 ? 'Tin nhắn mới' : `${soTinMoi} tin nhắn mới`}
        </button>
      )}
      {!dangChon && soTinMoi === 0 && xaDay && (
        <button
          type="button"
          onClick={() => cuonXuongDay(true)}
          aria-label="Xuống tin nhắn mới nhất"
          data-testid="jump-bottom"
          className="absolute bottom-3 left-1/2 z-10 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-[var(--ms-menu)] text-[var(--ms-accent)] shadow-[var(--ms-menu-shadow)] transition-transform hover:scale-105"
        >
          <CaretDown size={18} weight="bold" />
        </button>
      )}

      {chiSoAnh !== null && dsAnh.length > 0 && (
        <AnhLightbox ds={dsAnh} chiSo={Math.min(chiSoAnh, dsAnh.length - 1)} onDoi={datChiSoAnh} onDong={() => datChiSoAnh(null)} />
      )}
      {tinChuyenTiep && <ChuyenTiepModal tin={tinChuyenTiep} onDong={() => datTinChuyenTiep(null)} />}
    </div>
  );
}
