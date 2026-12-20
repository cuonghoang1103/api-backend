'use client';

/**
 * MỘT tin nhắn trong khung chat — bố cục kiểu Messenger.
 *
 * ─── Luật bố cục (14/10/2026, làm lại giao diện 21/12/2026) ───
 *   · Tin đến: RÃNH TRÁI cố định 28 px cho ảnh đại diện ở MỌI tin ⇒ mọi bong
 *     bóng đến cùng một x. Ảnh chỉ vẽ ở tin CUỐI cụm, đáy ngang đáy bong bóng.
 *   · Góc bo 18 px; góc "trong" (phía người gửi, giữa hai tin cùng cụm) 4 px.
 *   · Bong bóng mình: `.ms-own` = màu/gradient của CHỦ ĐỀ hội thoại. Bong bóng
 *     đến: `.ms-in` (xám nhạt / xám đậm theo giao diện).
 *   · Trả lời: dòng nhỏ "Bạn đã trả lời …" + trích dẫn MỜ nằm TRÊN bong bóng,
 *     bong bóng đè lên mép dưới trích dẫn (trước đây: cả khối trích dẫn to
 *     lồng TRONG bong bóng gradient — người dùng chê nặng, 21/12/2026). Bấm
 *     trích dẫn ⇒ cuộn tới tin gốc và loé sáng.
 *   · Tin chỉ có 1–3 emoji: vẽ to, không bong bóng.
 *   · Thanh công cụ (😊 · ↩ · ⋮) hiện khi rê chuột / nhấn giữ, đặt TUYỆT ĐỐI
 *     cạnh bong bóng ⇒ không xô lệch bố cục.
 *   · Giờ gửi: tooltip trên từng tin; MỐC giờ giữa các cụm và "Đã xem" do
 *     `MessageList` vẽ (không còn hàng giờ dưới mỗi cụm).
 */
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import type { MessagingMessage } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useMessagingStore } from '@/store/messagingStore';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { linkifyToNodes } from '@/lib/linkify';
import { chuMotTin, chepDuoc } from '@/lib/tinNhan/chep';
import { chepAnhVaoClipboard } from '@/lib/tinNhan/anh';
import { luuAnhVeMay } from '@/lib/tinNhan/luuAnh';
import type { ViTriTrongCum } from '@/lib/tinNhan/nhom';
import { ChipCamXuc, ChonCamXuc } from './ReactionBar';
import PopoverNeo from './PopoverNeo';
import AnhDaiDienTin from './AnhDaiDienTin';
import {
  ArrowBendUpLeft, ArrowCounterClockwise, Copy, DotsThreeVertical, DownloadSimple, FileText, Flag, Image as IconAnh,
  ShareFat, Smiley, Trash, CheckCircle,
} from './bieuTuong';
import toast from 'react-hot-toast';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.cuongthai.com';

// Ensure attachment URLs are absolute. Old serializer produced relative
// "/uploads/..." paths; new serializer returns full URLs from the storage
// provider. This guard handles both so cached/old messages still render.
export function resolveUrl(url: string): string {
  if (!url) return url;
  if (/^(https?:|blob:|data:)/.test(url)) return url;
  if (url.startsWith('/')) return `${API_BASE}${url}`;
  return `${API_BASE}/${url}`;
}

const RECALL_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const NHAN_GIU_MS = 450;

/** Tin chỉ gồm 1–3 emoji (không chữ, không số) ⇒ vẽ to như Messenger. */
export function laChiEmoji(chu: string): boolean {
  const s = chu.trim();
  if (!s || s.length > 16 || /\d/.test(s)) return false;
  if (!/^(\p{Extended_Pictographic}|\p{Emoji_Component}|‍|️|\s)+$/u.test(s)) return false;
  const dem = Array.from(s.matchAll(/\p{Extended_Pictographic}/gu)).length;
  return dem >= 1 && dem <= 3;
}

/** Góc bo theo vị trí trong cụm. `ben` = phía người gửi (trái: tin đến). */
function gocBo(viTri: ViTriTrongCum, ben: 'trai' | 'phai'): string {
  const L = ben === 'trai';
  switch (viTri) {
    case 'mot': return 'rounded-[18px]';
    case 'dau': return L ? 'rounded-[18px] rounded-bl-[4px]' : 'rounded-[18px] rounded-br-[4px]';
    case 'giua': return L ? 'rounded-[18px] rounded-l-[4px]' : 'rounded-[18px] rounded-r-[4px]';
    case 'cuoi': return L ? 'rounded-[18px] rounded-tl-[4px]' : 'rounded-[18px] rounded-tr-[4px]';
  }
}

/** Cuộn tới tin gốc trong cùng khung chat rồi loé sáng nó. */
function nhayToiTin(tu: HTMLElement | null, id: number) {
  const khung = tu?.closest('[data-testid="message-scroll"]') ?? document;
  const dich = khung.querySelector<HTMLElement>(`[data-message-id="${id}"]`);
  if (!dich) { toast('Tin gốc nằm xa hơn — kéo lên để tải thêm tin cũ'); return; }
  dich.scrollIntoView({ behavior: 'smooth', block: 'center' });
  dich.classList.remove('ms-loe');
  void dich.offsetWidth;
  dich.classList.add('ms-loe');
  window.setTimeout(() => dich.classList.remove('ms-loe'), 2600);
}

function MessageBubble({
  message,
  isOwn,
  viTri = 'mot',
  hienTen = false,
  cheDoChon = false,
  gon = false,
  onReply,
  onChonNhieu,
  onMoAnh,
  onChuyenTiep,
}: {
  message: MessagingMessage;
  isOwn: boolean;
  /** Vị trí trong cụm tin liên tiếp của cùng người gửi. */
  viTri?: ViTriTrongCum;
  /** Tên người gửi trên tin đầu cụm — CHỈ hội thoại nhóm (1-1 thì thừa). */
  hienTen?: boolean;
  /** Đang ở chế độ chọn nhiều tin: tắt thanh công cụ. */
  cheDoChon?: boolean;
  /** Khung chat nổi (hẹp ~340px): nút nhỏ hơn, bong bóng rộng hơn. */
  gon?: boolean;
  onReply?: (message: MessagingMessage) => void;
  onChonNhieu?: (messageId: number) => void;
  onMoAnh?: (url: string) => void;
  onChuyenTiep?: (message: MessagingMessage) => void;
}) {
  const myId = useAuthStore((s) => s.user?.id);
  const roles = useAuthStore((s) => (s.user as { roles?: string[] } | null)?.roles);
  const [moCamXuc, datMoCamXuc] = useState(false);
  const [moMenu, datMoMenu] = useState(false);
  /** Thanh công cụ GHIM hiện (nhấn giữ trên màn cảm ứng, hoặc đang mở popover). */
  const [ghimCongCu, datGhimCongCu] = useState(false);
  const nutCamXuc = useRef<HTMLButtonElement>(null);
  const nutMenu = useRef<HTMLButtonElement>(null);
  const hang = useRef<HTMLDivElement>(null);
  const hengio = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Chạm ra ngoài hàng thì gỡ thanh công cụ đã ghim bằng nhấn giữ.
  useEffect(() => {
    if (!ghimCongCu || moCamXuc || moMenu) return;
    const ngoai = (e: Event) => {
      if (!hang.current?.contains(e.target as Node)) datGhimCongCu(false);
    };
    document.addEventListener('pointerdown', ngoai, true);
    return () => document.removeEventListener('pointerdown', ngoai, true);
  }, [ghimCongCu, moCamXuc, moMenu]);

  const dongCamXuc = useCallback(() => { datMoCamXuc(false); datGhimCongCu(false); }, []);
  const dongMenu = useCallback(() => { datMoMenu(false); datGhimCongCu(false); }, []);

  const isAdmin = !!roles?.some((r) => ['admin', 'ADMIN', 'ROLE_ADMIN', 'SUPER_ADMIN'].includes(r));
  const orderCodeHref = isAdmin ? (code: string) => `/admin/orders?code=${code}` : undefined;
  const senderName = message.sender?.displayName ?? message.sender?.username ?? 'Người dùng';

  if (message.recalled || message.deleted) {
    const chu = message.recalled
      ? (isOwn ? 'Bạn đã thu hồi một tin nhắn' : `${senderName} đã thu hồi một tin nhắn`)
      : 'Tin nhắn đã bị xoá';
    return (
      <div
        data-testid="message-row"
        data-message-id={message.id}
        className={cn('flex items-end gap-2', viTri === 'mot' || viTri === 'dau' ? 'mt-2' : 'mt-[2px]', isOwn ? 'justify-end' : 'justify-start')}
      >
        {!isOwn && <span className="w-7 shrink-0" />}
        <span className="rounded-[18px] border border-[var(--ms-line)] px-3 py-[7px] text-[13px] italic text-text-muted">
          {chu}
        </span>
      </div>
    );
  }

  const isOptimistic = message.id < 0;
  const ageMs = Date.now() - new Date(message.createdAt).getTime();
  const canRecall = isOwn && !isOptimistic && ageMs < RECALL_WINDOW_MS;
  const laCuoiCum = viTri === 'cuoi' || viTri === 'mot';
  const ben: 'trai' | 'phai' = isOwn ? 'phai' : 'trai';
  const bo = gocBo(viTri, ben);

  const anhDinhKem = (message.attachments ?? []).filter((a) => a.mimeType.startsWith('image/'));
  const videoDinhKem = (message.attachments ?? []).filter((a) => a.mimeType.startsWith('video/'));
  const tepKhac = (message.attachments ?? []).filter((a) => !a.mimeType.startsWith('image/') && !a.mimeType.startsWith('video/'));
  const gif = message.mediaUrl && (message.mediaKind === 'gif' || message.mediaKind === 'image') ? message.mediaUrl : null;
  const sticker = message.mediaUrl && message.mediaKind === 'sticker' ? message.mediaUrl : null;
  const chiEmoji = !!message.content && laChiEmoji(message.content) && tepKhac.length === 0 && !message.postShare;
  const coBong = (!!message.content && !chiEmoji) || tepKhac.length > 0 || !!message.postShare;
  const anhDauTien = anhDinhKem[0] ? resolveUrl(anhDinhKem[0].url) : gif;
  const reactions = message.reactions ?? [];
  const coCamXuc = reactions.some((r) => r.count > 0);
  const gioDayDu = format(new Date(message.createdAt), 'HH:mm · dd/MM/yyyy');

  const toggleReaction = (emoji: string) => {
    dongCamXuc();
    if (isOptimistic) return;
    void useMessagingStore.getState().toggleReaction(message.threadId, message.id, emoji);
  };

  const batDauNhanGiu = (e: React.TouchEvent) => {
    if (cheDoChon || e.touches.length !== 1) return;
    hengio.current = setTimeout(() => {
      datGhimCongCu(true);
      try { navigator.vibrate?.(12); } catch { /* không rung được thì thôi */ }
    }, NHAN_GIU_MS);
  };
  const huyNhanGiu = () => { if (hengio.current) { clearTimeout(hengio.current); hengio.current = null; } };

  const thucHien = async (viec: () => Promise<void> | void) => {
    dongMenu();
    try { await viec(); } catch (e) {
      const err = e as { userFriendlyMessage?: string; message?: string };
      toast.error(err?.userFriendlyMessage ?? err?.message ?? 'Không thực hiện được');
    }
  };

  const nut = cn(
    'flex items-center justify-center rounded-full text-text-muted transition-colors hover:bg-[var(--ms-fill-2)] hover:text-text-primary',
    gon ? 'h-7 w-7' : 'h-8 w-8',
  );
  const coIcon = gon ? 16 : 18;

  const thanhCongCu = !cheDoChon && !isOptimistic && (
    <div
      className={cn(
        'absolute top-1/2 z-10 flex -translate-y-1/2 items-center transition-opacity duration-100',
        isOwn ? 'right-full mr-1 flex-row-reverse' : 'left-full ml-1',
        ghimCongCu || moCamXuc || moMenu
          ? 'opacity-100'
          : 'pointer-events-none opacity-0 group-hover/tin:pointer-events-auto group-hover/tin:opacity-100',
      )}
      data-testid="message-toolbar"
    >
      <button
        ref={nutCamXuc}
        type="button"
        onClick={() => { datMoMenu(false); datMoCamXuc((v) => !v); }}
        className={nut}
        aria-label="Thả cảm xúc"
        title="Bày tỏ cảm xúc"
      >
        <Smiley size={coIcon} />
      </button>
      {onReply && (
        <button
          type="button"
          onClick={() => { dongMenu(); onReply(message); }}
          className={nut}
          aria-label="Trả lời"
          title="Trả lời"
        >
          <ArrowBendUpLeft size={coIcon} />
        </button>
      )}
      <button
        ref={nutMenu}
        type="button"
        onClick={() => { datMoCamXuc(false); datMoMenu((v) => !v); }}
        className={nut}
        aria-label="Tuỳ chọn tin nhắn"
        title="Xem thêm"
        aria-expanded={moMenu}
      >
        <DotsThreeVertical size={coIcon} weight="bold" />
      </button>
    </div>
  );

  const mucMenu = 'flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-[14px] font-medium text-text-primary hover:bg-[var(--ms-fill-2)]';

  // ── Trích dẫn trả lời (nằm TRÊN bong bóng) ──
  const cha = message.parentMessage;
  const chaLaToi = cha ? cha.senderId === myId : false;
  const nhanTraLoi = cha
    ? isOwn
      ? `Bạn đã trả lời ${chaLaToi ? 'chính mình' : cha.senderName}`
      : `${senderName} đã trả lời ${chaLaToi ? 'bạn' : cha.senderId === message.senderId ? 'chính mình' : cha.senderName}`
    : '';

  const media = [
    ...anhDinhKem.map((a) => ({ k: `a${a.id}`, url: resolveUrl(a.url), ten: a.fileName })),
    ...(gif ? [{ k: 'gif', url: gif, ten: 'GIF' }] : []),
  ];

  return (
    <div
      ref={hang}
      data-testid="message-row"
      data-message-id={message.id}
      className={cn('group/tin', viTri === 'mot' || viTri === 'dau' ? (cha ? 'mt-3' : 'mt-2') : 'mt-[2px]', isOptimistic && 'opacity-80')}
      onTouchStart={batDauNhanGiu}
      onTouchEnd={huyNhanGiu}
      onTouchMove={huyNhanGiu}
      onTouchCancel={huyNhanGiu}
      onContextMenu={(e) => {
        // Nhấn giữ trên màn cảm ứng bắn contextmenu — để thanh công cụ của
        // mình thay menu hệ thống.
        if (ghimCongCu) e.preventDefault();
      }}
    >
      {cha && (
        <div className={cn('flex flex-col', isOwn ? 'items-end pr-0.5' : 'items-start pl-9')}>
          <span className="mb-1 flex items-center gap-1 text-[12px] text-text-muted">
            <ArrowBendUpLeft size={12} weight="bold" />
            {nhanTraLoi}
          </span>
          <button
            type="button"
            onClick={(e) => nhayToiTin(e.currentTarget, cha.id)}
            className={cn(
              '-mb-3 max-w-[min(70%,420px)] rounded-[18px] bg-[var(--ms-fill-2)] px-3 pb-4 pt-[7px] text-left text-[13px] leading-snug text-text-muted transition-opacity hover:opacity-80',
              gon && 'max-w-[80%]',
            )}
            title="Xem tin gốc"
          >
            <span className="line-clamp-2 break-words">{cha.content || 'Tệp đính kèm'}</span>
          </button>
        </div>
      )}

      <div className={cn('relative flex items-end gap-2', isOwn ? 'flex-row-reverse pl-10' : gon ? 'pr-8' : 'pr-12', coCamXuc && 'mb-5')}>
        {/* Rãnh ảnh đại diện CỐ ĐỊNH 28 px — có ở mọi tin đến, kể cả khi trống. */}
        {!isOwn && (
          <div className="w-7 shrink-0 self-end" aria-hidden={!laCuoiCum} data-testid={laCuoiCum ? 'avatar-slot-filled' : 'avatar-slot'}>
            {laCuoiCum && <AnhDaiDienTin src={message.sender?.avatarUrl} ten={senderName} size={28} />}
          </div>
        )}

        <div className={cn('relative flex min-w-0 flex-col', gon ? 'max-w-[78%]' : 'max-w-[min(70%,560px)]', isOwn ? 'items-end' : 'items-start')}>
          {hienTen && !isOwn && (viTri === 'dau' || viTri === 'mot') && (
            <span className="mb-0.5 ml-3 text-[12px] text-text-muted">{senderName}</span>
          )}

          <div className="relative max-w-full">
            <div className={cn('flex max-w-full flex-col gap-0.5', isOwn ? 'items-end' : 'items-start')}>
              {chiEmoji && (
                <span className="select-text px-1 text-[40px] leading-[1.15]" title={gioDayDu} data-testid="bubble">
                  {message.content}
                </span>
              )}

              {coBong && (
                <div
                  data-testid="bubble"
                  className={cn(
                    'relative z-[1] max-w-full overflow-hidden text-[15px] leading-[1.34]',
                    bo,
                    isOwn ? 'ms-own' : 'ms-in',
                  )}
                  title={gioDayDu}
                >
                  {message.content && (
                    <p className="whitespace-pre-wrap break-words px-3 py-[7px]">
                      {linkifyToNodes(
                        message.content,
                        isOwn
                          ? {
                              orderCodeHref,
                              linkClassName: 'font-medium underline decoration-1 underline-offset-2 break-all hover:opacity-80 text-inherit',
                              linkStyle: undefined,
                            }
                          : { orderCodeHref },
                      )}
                    </p>
                  )}

                  {tepKhac.length > 0 && (
                    <div className={cn('space-y-1.5 px-2 pb-2', message.content ? '' : 'pt-2')}>
                      {tepKhac.map((a) => {
                        const url = resolveUrl(a.url);
                        /* Tin thoại: nhận ra bằng MIME (Safari `audio/mp4`, Chrome
                           `audio/webm`), `preload="metadata"` để không kéo cả tệp. */
                        if (a.mimeType.startsWith('audio/')) {
                          return <audio key={a.id} src={url} controls preload="metadata" className="h-10 w-[240px] max-w-full" />;
                        }
                        const ext = a.fileName.split('.').pop()?.toUpperCase() ?? '';
                        return (
                          <a
                            key={a.id}
                            href={url}
                            download={a.fileName}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn('flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px]', isOwn ? 'bg-white/15 hover:bg-white/25' : 'bg-[var(--ms-fill-2)] hover:bg-[var(--ms-fill-3)]')}
                          >
                            <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', isOwn ? 'bg-white/20' : 'bg-[var(--ms-fill-3)]')}>
                              <FileText size={18} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-semibold">{a.fileName}</span>
                              <span className="block text-[11px] opacity-75">{ext} · {formatBytes(a.fileSize)}</span>
                            </span>
                            <DownloadSimple size={16} className="shrink-0" />
                          </a>
                        );
                      })}
                    </div>
                  )}

                  {message.postShare && (
                    <a
                      href={`/?post=${message.postShare.postId}`}
                      className={cn('m-1.5 block overflow-hidden rounded-[14px] transition-opacity hover:opacity-90', isOwn ? 'bg-white/10' : 'bg-[var(--ms-bg)]')}
                    >
                      {message.postShare.mediaThumbnail && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={resolveUrl(message.postShare.mediaThumbnail)} alt="" className="h-32 w-full object-cover" loading="lazy" />
                      )}
                      <div className="p-2.5">
                        <p className="mb-1 truncate text-[13px] font-semibold">
                          {message.postShare.authorDisplay || `@${message.postShare.authorUsername}`}
                        </p>
                        <p className="line-clamp-3 text-[13px] leading-relaxed opacity-80">
                          {message.postShare.contentPreview || 'Bài viết đã được chia sẻ'}
                        </p>
                        <p className="mt-1.5 text-[11px] font-semibold opacity-70">Xem bài viết</p>
                      </div>
                    </a>
                  )}
                </div>
              )}

              {/* Ảnh / GIF: đứng riêng, không nền bong bóng; nhiều ảnh ⇒ lưới 2 cột. */}
              {media.length > 0 && (
                <div className={cn('relative z-[1] max-w-[min(300px,100%)] overflow-hidden', media.length > 1 && 'grid grid-cols-2 gap-0.5', coBong ? 'rounded-[18px]' : bo)}>
                  {media.map((h) => (
                    <button
                      key={h.k}
                      type="button"
                      onClick={() => onMoAnh?.(h.url)}
                      className="block overflow-hidden"
                      title={gioDayDu}
                      aria-label={`Xem ảnh ${h.ten}`}
                      data-testid="message-image"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={h.url}
                        alt={h.ten}
                        className={cn(
                          'block bg-[var(--ms-fill-2)] object-cover',
                          media.length > 1 ? 'aspect-square h-full w-full' : 'h-auto max-h-[300px] min-h-[60px] w-auto min-w-[60px] max-w-full',
                        )}
                      />
                    </button>
                  ))}
                </div>
              )}

              {videoDinhKem.map((v) => (
                <video
                  key={v.id}
                  src={resolveUrl(v.url)}
                  controls
                  preload="metadata"
                  className={cn('relative z-[1] max-h-[320px] max-w-[min(320px,100%)] bg-black', bo)}
                  title={gioDayDu}
                />
              ))}

              {sticker && (
                // Nhãn dán đứng "trần" như Messenger — không bong bóng, không mở trình xem ảnh.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={sticker} alt="Nhãn dán" className={gon ? 'h-24 w-24 object-contain' : 'h-28 w-28 object-contain'} title={gioDayDu} />
              )}
            </div>

            {thanhCongCu}

            {coCamXuc && (
              <div className={cn('absolute -bottom-3.5 z-[5]', isOwn ? 'right-2' : 'right-1')}>
                <ChipCamXuc reactions={reactions} myUserId={myId} onClick={() => datMoCamXuc(true)} />
              </div>
            )}
          </div>
        </div>
      </div>

      <PopoverNeo neo={nutCamXuc} mo={moCamXuc} onDong={dongCamXuc} canh="giua" nhan="Chọn cảm xúc">
        <ChonCamXuc reactions={reactions} myUserId={myId} onChon={toggleReaction} />
      </PopoverNeo>

      <PopoverNeo neo={nutMenu} mo={moMenu} onDong={dongMenu} canh={isOwn ? 'phai' : 'trai'} nhan="Tuỳ chọn tin nhắn">
        <div className="w-60 rounded-xl bg-[var(--ms-menu)] p-1.5 shadow-[var(--ms-menu-shadow)]">
          {onReply && (
            <button type="button" className={mucMenu} onClick={() => thucHien(() => onReply(message))}>
              <ArrowBendUpLeft size={18} /> Trả lời
            </button>
          )}
          {onChuyenTiep && (
            <button type="button" className={mucMenu} onClick={() => thucHien(() => onChuyenTiep(message))}>
              <ShareFat size={18} /> Chuyển tiếp
            </button>
          )}
          {chepDuoc(message) && (
            <button
              type="button"
              className={mucMenu}
              onClick={() => thucHien(async () => {
                await navigator.clipboard.writeText(chuMotTin(message));
                toast.success('Đã sao chép');
              })}
            >
              <Copy size={18} /> Sao chép
            </button>
          )}
          {anhDauTien && (
            <>
              <button
                type="button"
                className={mucMenu}
                onClick={() => thucHien(async () => {
                  await chepAnhVaoClipboard(anhDauTien);
                  toast.success('Đã chép ảnh');
                })}
              >
                <IconAnh size={18} /> Chép ảnh
              </button>
              <button type="button" className={mucMenu} onClick={() => thucHien(() => luuAnhVeMay(anhDauTien))}>
                <DownloadSimple size={18} /> Lưu ảnh
              </button>
            </>
          )}
          {onChonNhieu && (
            <button type="button" className={mucMenu} onClick={() => thucHien(() => onChonNhieu(message.id))}>
              <CheckCircle size={18} /> Chọn nhiều tin
            </button>
          )}
          <div className="my-1 border-t border-[var(--ms-line)]" />
          {canRecall && (
            <button
              type="button"
              className={mucMenu}
              onClick={() => thucHien(() => useMessagingStore.getState().recallMessage(message.threadId, message.id))}
            >
              <ArrowCounterClockwise size={18} /> Thu hồi với mọi người
            </button>
          )}
          {isOwn && (
            <button
              type="button"
              className={cn(mucMenu, 'text-[var(--ms-danger)]')}
              onClick={() => thucHien(() => useMessagingStore.getState().deleteMessage(message.threadId, message.id))}
            >
              <Trash size={18} /> Xoá tin nhắn
            </button>
          )}
          {!isOwn && (
            <button
              type="button"
              className={cn(mucMenu, 'text-[var(--ms-danger)]')}
              onClick={() => thucHien(async () => {
                if (!window.confirm('Báo cáo tin nhắn này với quản trị viên?')) return;
                const trich = (message.content || (gif ? '[GIF]' : anhDauTien ? '[Ảnh]' : '[Tệp]')).slice(0, 300);
                await useMessagingStore.getState().reportThread(message.threadId, {
                  reason: `Báo cáo tin nhắn #${message.id} của ${senderName}: "${trich}"`,
                  category: 'other',
                });
                toast.success('Đã gửi báo cáo. Cảm ơn bạn!');
              })}
            >
              <Flag size={18} /> Báo cáo
            </button>
          )}
        </div>
      </PopoverNeo>
    </div>
  );
}

export default memo(MessageBubble);

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
