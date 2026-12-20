'use client';

/**
 * Ô soạn tin kiểu Messenger — dùng cho trang /messages VÀ khung chat nổi
 * (truyền `threadId` + `gon`), nên hai nơi có cùng tính năng: trả lời, dán ảnh,
 * kéo-thả tệp, nhãn dán, GIF, emoji, tin thoại, nút cảm xúc nhanh.
 *
 *   [🎤] [⊕ tệp] [🖼 ảnh] [nhãn dán] [GIF]  ( Aa ……………… 😊 )  [👍 | ➤]
 *
 * Đang gõ chữ ⇒ bốn nút bên trái thu lại thành một nút ›, ô chữ rộng ra (như
 * Messenger). Ô trống ⇒ nút cảm xúc nhanh (mặc định 👍, đổi trong "Tuỳ chỉnh
 * đoạn chat"); có chữ/tệp ⇒ nút gửi. Enter gửi, Shift+Enter xuống dòng.
 *
 * ⚠️ Nhãn trợ năng của các nút do bộ kiểm app desktop chốt
 * (`desktop/src/renderer/features/messages/gan.test.tsx`): "Đính kèm…",
 * "Emoji", "Nhãn dán", "GIF", "…thoại" — mỗi nhãn đúng MỘT phần tử.
 */
import { useState, useRef, useEffect, useCallback } from 'react';
import { useMessagingStore } from '@/store/messagingStore';
import { useAuthStore } from '@/store/authStore';
import { messagingApi } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import EmojiPickerPopover from './EmojiPickerPopover';
import GifPicker from './GifPicker';
import StickerPicker from './StickerPicker';
import { dongHo, GIAY_TOI_DA, useGhiAm } from './useGhiAm';
import { kiemTepGui } from '@/lib/tinNhan/tepDinhKem';
import { useTuyChinhHoiThoai } from '@/lib/tinNhan/chuDe';
import { cn } from '@/lib/utils';
import {
  CaretRight, FileText, Gif, Image as IconAnh, Microphone, PaperPlaneRight, PlusCircle, Smiley, Sticker, ThumbsUp, Trash, X,
} from './bieuTuong';

type ActivePicker = 'emoji' | 'gif' | 'sticker' | null;

interface PendingAttachment {
  id: string;
  file: File;
  previewUrl?: string;
  fileId?: number;
  url?: string;
  uploading: boolean;
  error?: string;
}

const MAX_FILES = 5;
/* Loại tệp: KHÔNG lọc theo `file.type` nữa (13/11/2026) — Windows để MIME RỖNG cho
   .md/.rar/.7z… nên danh sách trắng theo MIME chặn gần hết tệp thường. Luật mới
   (chặn tệp chạy được theo đuôi + trần cỡ) ở `lib/tinNhan/tepDinhKem.ts`; máy chủ
   kiểm lại y hệt và quyết Content-Type + buộc tải về. */

export default function MessageInput({
  disabled = false,
  threadId: threadIdProp,
  gon = false,
  tuDongFocus = false,
}: {
  disabled?: boolean;
  /** Khung chat nổi truyền hội thoại của nó; trang chính dùng hội thoại đang mở. */
  threadId?: number;
  gon?: boolean;
  tuDongFocus?: boolean;
}) {
  const currentThreadId = useMessagingStore((s) => s.currentThreadId);
  const threadId = (threadIdProp ?? currentThreadId)!;
  const replyToAll = useMessagingStore((s) => s.replyTo);
  const replyTo = replyToAll && replyToAll.threadId === threadId ? replyToAll : null;
  const setReplyTo = useMessagingStore((s) => s.setReplyTo);
  const { camXuc } = useTuyChinhHoiThoai(threadId);
  const myId = useAuthStore((s) => s.user?.id);
  const [text, setText] = useState('');
  const [pending, setPending] = useState<PendingAttachment[]>([]);
  const [sending, setSending] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [activePicker, setActivePicker] = useState<ActivePicker>(null);
  const [moRong, setMoRong] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const anhInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const emojiRef = useRef<HTMLButtonElement>(null);
  const gifRef = useRef<HTMLButtonElement>(null);
  const stickerRef = useRef<HTMLButtonElement>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      pending.forEach((p) => p.previewUrl && URL.revokeObjectURL(p.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (tuDongFocus) window.setTimeout(() => textareaRef.current?.focus(), 200);
  }, [tuDongFocus]);

  // Bấm "Trả lời" ⇒ đưa con trỏ vào ô soạn ngay (Messenger).
  useEffect(() => {
    if (replyTo) textareaRef.current?.focus();
  }, [replyTo]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, gon ? 96 : 132)}px`;
  }, [text, gon]);

  const coChu = text.trim().length > 0;
  useEffect(() => { if (!coChu) setMoRong(false); }, [coChu]);

  const ingestFiles = useCallback(async (files: FileList | File[]) => {
    const list = Array.from(files);
    let dem = pending.length;
    for (const file of list) {
      if (dem >= MAX_FILES) {
        toast.error(`Tối đa ${MAX_FILES} tệp mỗi tin nhắn`);
        break;
      }
      const kiem = kiemTepGui(file);
      if (!kiem.ok) {
        toast.error(kiem.lyDo);
        continue;
      }
      dem += 1;
      const id = `${file.name}-${file.size}-${Date.now()}-${Math.random()}`;
      const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
      const entry: PendingAttachment = { id, file, previewUrl, uploading: true };
      setPending((p) => [...p, entry]);
      try {
        const res = await messagingApi.uploadAttachment(file);
        const data = res.data.data;
        setPending((p) =>
          p.map((x) => (x.id === id ? { ...x, fileId: data.fileId, url: data.url, uploading: false } : x)),
        );
      } catch (e: any) {
        setPending((p) =>
          p.map((x) => (x.id === id ? { ...x, uploading: false, error: 'Tải lên thất bại' } : x)),
        );
        // Nói rõ máy chủ từ chối vì sao (tệp chạy được, quá cỡ…) thay vì "thất bại" chung chung.
        const lyDo = e?.response?.data?.message ?? e?.userFriendlyMessage;
        toast.error(`${file.name}: ${typeof lyDo === 'string' && lyDo ? lyDo : 'tải lên thất bại'}`);
      }
    }
  }, [pending.length]);

  const handleFiles = async (files: FileList | null, input?: HTMLInputElement | null) => {
    if (!files) return;
    await ingestFiles(files);
    if (input) input.value = '';
  };

  const handleRemove = (id: string) => {
    setPending((p) => {
      const target = p.find((x) => x.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return p.filter((x) => x.id !== id);
    });
  };

  // ── Drag & drop ─────────────────────────────────────────
  const handleDragOver = (e: React.DragEvent) => {
    if (disabled) return;
    if (e.dataTransfer.types.includes('Files')) {
      e.preventDefault();
      setDragOver(true);
    }
  };
  const handleDragLeave = (e: React.DragEvent) => {
    if (e.currentTarget === e.target) setDragOver(false);
  };
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled) return;
    if (e.dataTransfer.files?.length) {
      await ingestFiles(e.dataTransfer.files);
    }
  };

  // ── Paste images from clipboard ───────────────────────
  const handlePaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (disabled) return;
    const items = e.clipboardData?.items;
    if (!items) return;
    const files: File[] = [];
    for (const it of Array.from(items)) {
      if (it.kind === 'file') {
        const f = it.getAsFile();
        if (f) files.push(f);
      }
    }
    if (files.length === 0) return;
    e.preventDefault();
    await ingestFiles(files);
  };

  const setTyping = (on: boolean) => useMessagingStore.getState().setTyping(threadId, on);

  const handleTextChange = (v: string) => {
    setText(v);
    if (v.length > 0) {
      setTyping(true);
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => setTyping(false), 3000);
    } else {
      setTyping(false);
    }
  };

  const ghi = useGhiAm();

  /**
   * Dừng ghi rồi GỬI NGAY, không đưa vào hàng đính kèm: một tin thoại là một
   * tin nhắn trọn vẹn — bắt người dùng ghi → chờ tải → bấm gửi là ba nhịp cho
   * một việc đáng lẽ một nhịp.
   */
  const guiThoai = async () => {
    const tep = await ghi.ketThuc();
    if (!tep) return;
    setSending(true);
    try {
      const res = await messagingApi.uploadAttachment(tep);
      const fileId = res.data.data?.fileId;
      if (!fileId) throw new Error('Máy chủ không trả về mã tệp.');
      await useMessagingStore.getState().sendMessage(threadId, '', [fileId], replyTo?.id ?? null);
      if (replyTo) setReplyTo(null);
    } catch (e: any) {
      toast.error(e?.userFriendlyMessage ?? e?.message ?? 'Gửi tin thoại thất bại');
    } finally {
      setSending(false);
    }
  };

  const guiNoiDung = async (noiDung: string, fileIds: number[]) => {
    const parentMessageId = replyTo?.id ?? null;
    setSending(true);
    try {
      await useMessagingStore.getState().sendMessage(
        threadId,
        noiDung,
        fileIds.length ? fileIds : undefined,
        parentMessageId,
      );
      return true;
    } catch (e: any) {
      toast.error(e?.userFriendlyMessage ?? e?.message ?? 'Gửi thất bại');
      return false;
    } finally {
      setSending(false);
    }
  };

  const handleSend = async () => {
    const trimmed = text.trim();
    const fileIds = pending.filter((p) => p.fileId).map((p) => p.fileId!);
    if (!trimmed && fileIds.length === 0) return;
    if (sending) return;
    // Xoá ô NGAY (lạc quan) — gửi hỏng thì trả chữ lại.
    const giuChu = text;
    const giuTep = pending;
    setText('');
    setPending([]);
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    setTyping(false);
    const ok = await guiNoiDung(trimmed, fileIds);
    if (ok) {
      giuTep.forEach((p) => p.previewUrl && URL.revokeObjectURL(p.previewUrl));
      if (replyTo) setReplyTo(null);
    } else {
      setText(giuChu);
      setPending(giuTep);
    }
  };

  const guiCamXucNhanh = async () => {
    if (disabled || sending) return;
    const ok = await guiNoiDung(camXuc, []);
    if (ok && replyTo) setReplyTo(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Bộ gõ tiếng Nhật/Trung/Hàn đang dựng chữ thì Enter là phím CHỐT chữ
    // (watashi → わたし → 私), không phải lệnh gửi. Gửi lúc đó là tin nhắn
    // đứt giữa chừng, mất đúng chữ vừa gõ.
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    } else if (e.key === 'Escape' && replyTo) {
      setReplyTo(null);
    }
  };

  // Insert an emoji at the current caret position in the textarea.
  const insertEmoji = (emoji: string) => {
    const el = textareaRef.current;
    if (!el) { setText((t) => t + emoji); return; }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const next = text.slice(0, start) + emoji + text.slice(end);
    setText(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + emoji.length;
      el.setSelectionRange(pos, pos);
    });
  };

  // Send a GIF or sticker immediately (no text needed). Reuses the
  // store's optimistic send path.
  const sendMedia = async (url: string, kind: 'gif' | 'sticker') => {
    if (disabled) return;
    setActivePicker(null);
    try {
      await useMessagingStore.getState().sendMessage(threadId, '', undefined, replyTo?.id ?? null, undefined, { url, kind });
      if (replyTo) setReplyTo(null);
    } catch (e: any) {
      toast.error(e?.userFriendlyMessage ?? e?.message ?? 'Gửi thất bại');
    }
  };

  const togglePicker = (p: ActivePicker) => setActivePicker((cur) => (cur === p ? null : p));

  const hasReadyAttachments = pending.some((p) => p.fileId);
  const hasContent = coChu || hasReadyAttachments;
  const hienNut = !coChu || moRong;
  const nut = cn(
    'flex shrink-0 items-center justify-center rounded-full text-[var(--ms-accent)] transition-colors hover:bg-[var(--ms-fill-2)] disabled:cursor-not-allowed disabled:opacity-40',
    gon ? 'h-8 w-8' : 'h-9 w-9',
  );
  const co = gon ? 20 : 22;
  const tenTraLoi = replyTo
    ? replyTo.senderId === myId ? 'chính mình' : (replyTo.sender?.displayName ?? replyTo.sender?.username ?? 'người kia')
    : '';

  return (
    <div
      // pb-[max(...)] giữ ô soạn trên vạch Home của iPhone khi khung chat mobile
      // phủ toàn màn hình; md+ thì env() = 0.
      className={cn(
        'relative shrink-0',
        gon ? 'px-1.5 pb-2 pt-1.5' : 'px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 md:pb-3',
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      data-testid="composer"
    >
      {/* Bảng chọn — neo vào nút, vẽ qua portal (không bị khung chat nổi cắt). */}
      <EmojiPickerPopover open={activePicker === 'emoji'} anchorRef={emojiRef} onClose={() => setActivePicker(null)} onPick={(e) => insertEmoji(e)} />
      <GifPicker open={activePicker === 'gif'} anchorRef={gifRef} onClose={() => setActivePicker(null)} onPick={(url) => sendMedia(url, 'gif')} />
      <StickerPicker open={activePicker === 'sticker'} anchorRef={stickerRef} onClose={() => setActivePicker(null)} onPick={(url) => sendMedia(url, 'sticker')} />

      {/* Đang trả lời — như Messenger: "Đang trả lời X" + trích ngắn + nút đóng. */}
      <AnimatePresence>
        {replyTo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mb-2 flex items-start gap-2 border-b border-[var(--ms-line)] px-1 pb-2">
              <div className="min-w-0 flex-1">
                <p className="text-[13px] text-text-primary">
                  Đang trả lời <span className="font-semibold">{tenTraLoi}</span>
                </p>
                <p className="truncate text-[12px] text-text-muted">
                  {replyTo.content || (replyTo.mediaKind === 'sticker' ? 'Nhãn dán' : replyTo.mediaKind ? 'GIF' : 'Tệp đính kèm')}
                </p>
              </div>
              <button
                onClick={() => setReplyTo(null)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-text-muted hover:bg-[var(--ms-fill-2)] hover:text-text-primary"
                aria-label="Huỷ trả lời"
              >
                <X size={16} weight="bold" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lớp thả tệp */}
      <AnimatePresence>
        {dragOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-1.5 z-10 flex items-center justify-center rounded-2xl border-2 border-dashed border-[var(--ms-accent)] bg-[var(--ms-bg)]"
          >
            <p className="text-[14px] font-semibold text-[var(--ms-accent)]">Thả tệp vào đây để gửi</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tệp chờ gửi */}
      <AnimatePresence>
        {pending.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-2 flex gap-2 overflow-x-auto px-1 pt-1"
          >
            {pending.map((p) => (
              <div key={p.id} className="relative shrink-0" title={p.file.name}>
                {p.previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.previewUrl} alt={p.file.name} className={cn('h-14 w-14 rounded-xl object-cover', (p.uploading || p.error) && 'opacity-50')} />
                ) : (
                  <div className={cn('flex h-14 w-[140px] items-center gap-2 rounded-xl bg-[var(--ms-fill-2)] px-2.5', p.error && 'opacity-60')}>
                    <FileText size={20} className="shrink-0 text-text-muted" />
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-semibold text-text-primary">{p.file.name}</p>
                      <p className="text-[11px] text-text-muted">{p.error ? <span className="text-[var(--ms-danger)]">{p.error}</span> : formatBytes(p.file.size)}</p>
                    </div>
                  </div>
                )}
                {p.uploading && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--ms-accent)] border-t-transparent" />
                  </span>
                )}
                <button
                  onClick={() => handleRemove(p.id)}
                  className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--ms-menu)] text-text-secondary shadow ring-1 ring-[var(--ms-line)] hover:text-text-primary"
                  aria-label="Bỏ tệp"
                >
                  <X size={11} weight="bold" />
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {ghi.loi && <p className="mb-1.5 px-1 text-[12.5px] text-[var(--ms-danger)]">{ghi.loi}</p>}

      <input ref={fileInputRef} type="file" className="hidden" multiple onChange={(e) => handleFiles(e.target.files, e.target)} />
      <input ref={anhInputRef} type="file" className="hidden" multiple accept="image/*,video/*" onChange={(e) => handleFiles(e.target.files, e.target)} />

      {/* Đang ghi âm: thay cả hàng bằng thanh ghi (huỷ · đồng hồ · gửi). */}
      {ghi.trangThai !== 'roi' ? (
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={ghi.huy} className={nut} aria-label="Huỷ ghi âm" title="Huỷ ghi âm">
            <Trash size={co - 2} />
          </button>
          <div className="flex h-9 min-w-0 flex-1 items-center gap-2.5 rounded-full px-3 text-white" style={{ background: 'var(--ms-own)' }}>
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-70" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
            </span>
            <span className="text-[13px] font-semibold tabular-nums">{ghi.trangThai === 'dang-xu-ly' ? 'Đang xử lý…' : dongHo(ghi.giay)}</span>
            <span className="ml-auto truncate text-[11px] opacity-80">tối đa {dongHo(GIAY_TOI_DA)}</span>
          </div>
          <button
            type="button"
            onClick={() => void guiThoai()}
            disabled={sending || ghi.trangThai === 'dang-xu-ly'}
            className={nut}
            aria-label="Gửi tin thoại"
            title="Gửi tin thoại"
          >
            <PaperPlaneRight size={co} weight="fill" />
          </button>
        </div>
      ) : (
        <div className="flex items-end gap-0.5">
          {hienNut ? (
            <>
              <button
                type="button"
                onClick={() => void ghi.batDau()}
                disabled={disabled || sending}
                className={nut}
                aria-label="Ghi tin thoại"
                title="Ghi tin nhắn thoại"
              >
                <Microphone size={co} weight="fill" />
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={disabled}
                className={nut}
                aria-label="Đính kèm file"
                title="Đính kèm tệp (hoặc kéo-thả, dán ảnh)"
              >
                <PlusCircle size={co} weight="fill" />
              </button>
              <button
                type="button"
                onClick={() => anhInputRef.current?.click()}
                disabled={disabled}
                className={nut}
                aria-label="Gửi ảnh hoặc video"
                title="Ảnh / video"
              >
                <IconAnh size={co} weight="fill" />
              </button>
              <button
                ref={stickerRef}
                type="button"
                onClick={() => togglePicker('sticker')}
                disabled={disabled}
                className={nut}
                aria-label="Nhãn dán"
                title="Nhãn dán"
              >
                <Sticker size={co} weight="fill" />
              </button>
              {!gon && (
                <button
                  ref={gifRef}
                  type="button"
                  onClick={() => togglePicker('gif')}
                  disabled={disabled}
                  className={nut}
                  aria-label="GIF"
                  title="GIF"
                >
                  <Gif size={co + 2} weight="fill" />
                </button>
              )}
            </>
          ) : (
            <button type="button" onClick={() => setMoRong(true)} className={nut} aria-label="Hiện thêm tuỳ chọn" title="Thêm">
              <CaretRight size={co} weight="bold" />
            </button>
          )}

          <div className={cn('ml-1 flex min-w-0 flex-1 items-end rounded-[20px] bg-[var(--ms-field)] pl-3 pr-1', gon ? 'min-h-[34px]' : 'min-h-[36px]')}>
            <textarea
              ref={textareaRef}
              rows={1}
              value={text}
              onChange={(e) => handleTextChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onFocus={() => coChu && setMoRong(false)}
              disabled={disabled}
              placeholder={disabled ? 'Đang kết nối…' : 'Aa'}
              aria-label="Nhập tin nhắn"
              className={cn(
                'ms-cuon max-h-[132px] min-w-0 flex-1 resize-none border-0 bg-transparent py-[7px] text-base leading-[1.35] text-text-primary placeholder:text-text-muted focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 md:text-[15px]',
              )}
            />
            {gon && (
              <button
                ref={gifRef}
                type="button"
                onClick={() => togglePicker('gif')}
                disabled={disabled}
                className="mb-[3px] flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--ms-accent)] hover:bg-[var(--ms-fill-2)] disabled:opacity-40"
                aria-label="GIF"
                title="GIF"
              >
                <Gif size={20} weight="fill" />
              </button>
            )}
            <button
              ref={emojiRef}
              type="button"
              onClick={() => togglePicker('emoji')}
              disabled={disabled}
              className="mb-[3px] flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--ms-accent)] hover:bg-[var(--ms-fill-2)] disabled:opacity-40"
              aria-label="Emoji"
              title="Biểu tượng cảm xúc"
            >
              <Smiley size={20} weight="fill" />
            </button>
          </div>

          {hasContent ? (
            <button
              type="button"
              onClick={() => void handleSend()}
              disabled={sending || disabled}
              className={cn(nut, 'ml-0.5')}
              aria-label="Gửi"
              title="Gửi (Enter)"
            >
              <PaperPlaneRight size={co} weight="fill" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void guiCamXucNhanh()}
              disabled={disabled || sending || pending.some((p) => p.uploading)}
              className={cn(nut, 'ml-0.5 text-[22px] leading-none transition-transform active:scale-90')}
              aria-label={`Gửi ${camXuc}`}
              title={`Gửi ${camXuc}`}
            >
              {camXuc === '👍' ? <ThumbsUp size={co + 1} weight="fill" /> : <span className={gon ? 'text-[20px]' : 'text-[22px]'}>{camXuc}</span>}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
