'use client';

/**
 * Thanh tương tác của thẻ bài kiểu Facebook News Feed (21/12/2026).
 *
 *   ┌───────────────────────────────────────────────────────────┐
 *   │ 👍❤️😆 128                         24 bình luận · 3 lượt chia sẻ │  ← hàng đếm (ẩn khi mọi số = 0)
 *   ├───────────────────────────────────────────────────────────┤
 *   │   👍 Thích      │   💬 Bình luận    │   ↗ Chia sẻ    │  🔖  │  ← hàng nút
 *   └───────────────────────────────────────────────────────────┘
 *
 * • Thích: bấm = Thích/bỏ; RÊ CHUỘT (máy có chuột, trễ 0,4 s) hoặc GIỮ 0,45 s (cảm ứng) ⇒ thanh 6 cảm xúc.
 *   Giữ xong thì KHÔNG tính là một cú bấm (không vô tình Thích khi chỉ muốn mở thanh cảm xúc).
 * • Chia sẻ: menu nhỏ — Gửi qua Messenger · Đăng lại lên bảng tin · Sao chép liên kết.
 * • Lưu: nút gọn cuối hàng (popover bộ sưu tập do PostCard sở hữu, chỉ nhận ref).
 *
 * Mọi trạng thái/handler đến từ PostCard (cùng hợp đồng props với PostActionsBar cũ) — tệp này chỉ là giao diện.
 */
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThumbsUp } from '@phosphor-icons/react/dist/csr/ThumbsUp';
import { ChatCircle } from '@phosphor-icons/react/dist/csr/ChatCircle';
import { ShareFat } from '@phosphor-icons/react/dist/csr/ShareFat';
import { BookmarkSimple } from '@phosphor-icons/react/dist/csr/BookmarkSimple';
import { PaperPlaneTilt } from '@phosphor-icons/react/dist/csr/PaperPlaneTilt';
import { Repeat } from '@phosphor-icons/react/dist/csr/Repeat';
import { LinkSimple } from '@phosphor-icons/react/dist/csr/LinkSimple';
import type { ReactionType, ExtendedReactionType } from '@/types/social';
import { REACTION_META, WOW_META } from '@/types/social';
import './xaHoi.css';

export interface ThanhHanhDongFBProps {
  myReaction: ReactionType | null | undefined;
  breakdown?: Partial<Record<ReactionType, number>>;
  safeLikesCount: number;
  handleReact: (r: ReactionType) => void;
  showReactions: boolean;
  setShowReactions: (v: boolean) => void;
  pickerOrder: ExtendedReactionType[];
  showComments: boolean;
  safeCommentsCount: number;
  handleToggleComments: () => void;
  handleCopyLink: () => void;
  handleRepost: () => void;
  isShared: boolean;
  sharesCount: number;
  showShareMenu: boolean;
  setShowShareMenu: (v: boolean) => void;
  openMessengerPicker: () => void;
  safeIsSaved: boolean;
  safeSavesCount: number;
  saveButtonRef: React.RefObject<HTMLButtonElement>;
  handleSaveClick: () => void;
  savedFolder?: string | null;
  saveOpen: boolean;
}

const so = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')} Tr` : n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K` : String(n));

export default function ThanhHanhDongFB(p: ThanhHanhDongFBProps) {
  const henMo = useRef<ReturnType<typeof setTimeout> | null>(null);
  const henDong = useRef<ReturnType<typeof setTimeout> | null>(null);
  const daGiu = useRef(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [nhanBay, datNhanBay] = useState<string | null>(null);

  const xoaHen = () => {
    if (henMo.current) { clearTimeout(henMo.current); henMo.current = null; }
    if (henDong.current) { clearTimeout(henDong.current); henDong.current = null; }
  };
  useEffect(() => xoaHen, []);

  /* Đóng menu Chia sẻ khi bấm ra ngoài / Esc. */
  useEffect(() => {
    if (!p.showShareMenu) return;
    const ngoai = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) p.setShowShareMenu(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') p.setShowShareMenu(false); };
    document.addEventListener('mousedown', ngoai);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', ngoai); document.removeEventListener('keydown', esc); };
  }, [p.showShareMenu, p]);

  const reactionKeys = (Object.keys(REACTION_META) as ReactionType[])
    .filter((k) => (p.breakdown?.[k] ?? 0) > 0)
    .sort((a, b) => (p.breakdown?.[b] ?? 0) - (p.breakdown?.[a] ?? 0))
    .slice(0, 3);
  const coDem = p.safeLikesCount > 0 || p.safeCommentsCount > 0 || p.sharesCount > 0;
  const my = p.myReaction ? REACTION_META[p.myReaction] : null;
  const moTaCamXuc = reactionKeys.map((k) => `${REACTION_META[k].label}: ${p.breakdown?.[k]}`).join(' · ');

  return (
    <div className="ct-hd select-none">
      {coDem && (
        <div className="ct-hd__dem">
          {p.safeLikesCount > 0 ? (
            <span className="ct-hd__camxuc" title={moTaCamXuc || undefined}>
              <span className="ct-hd__chong" aria-hidden>
                {(reactionKeys.length ? reactionKeys : (['LIKE'] as ReactionType[])).map((k) => (
                  <span key={k} className="ct-hd__bong">{REACTION_META[k].emoji}</span>
                ))}
              </span>
              <span className="tabular-nums">
                {p.myReaction && p.safeLikesCount > 1 ? `Bạn và ${so(p.safeLikesCount - 1)} người khác` : p.myReaction ? 'Bạn' : so(p.safeLikesCount)}
              </span>
            </span>
          ) : <span />}
          <span className="ct-hd__phai">
            {p.safeCommentsCount > 0 && (
              <button type="button" className="ct-hd__lienket" onClick={p.handleToggleComments}>{so(p.safeCommentsCount)} bình luận</button>
            )}
            {p.sharesCount > 0 && <span>{so(p.sharesCount)} lượt chia sẻ</span>}
          </span>
        </div>
      )}

      <div className="ct-hd__hang">
        {/* ── Thích + thanh cảm xúc ── */}
        <div
          className="relative flex flex-1"
          onMouseEnter={() => {
            if (!window.matchMedia('(hover: hover)').matches) return;
            xoaHen();
            henMo.current = setTimeout(() => p.setShowReactions(true), 400);
          }}
          onMouseLeave={() => {
            xoaHen();
            henDong.current = setTimeout(() => p.setShowReactions(false), 280);
          }}
        >
          <button
            type="button"
            className={`ct-hd__nut ${my ? 'ct-hd__nut--bat' : ''}`}
            style={my ? { color: my.color } : undefined}
            aria-pressed={!!my}
            aria-label={my ? `Bỏ cảm xúc ${my.label}` : 'Thích bài viết (giữ để chọn cảm xúc)'}
            onTouchStart={() => {
              daGiu.current = false;
              xoaHen();
              henMo.current = setTimeout(() => { daGiu.current = true; p.setShowReactions(true); navigator.vibrate?.(12); }, 450);
            }}
            onTouchEnd={(e) => { if (henMo.current) { clearTimeout(henMo.current); henMo.current = null; } if (daGiu.current) e.preventDefault(); }}
            onTouchMove={() => { if (henMo.current) { clearTimeout(henMo.current); henMo.current = null; } }}
            onContextMenu={(e) => e.preventDefault()}
            onClick={() => {
              if (daGiu.current) { daGiu.current = false; return; }
              p.handleReact(p.myReaction ?? 'LIKE');
            }}
          >
            {my ? (
              <motion.span key={p.myReaction} initial={{ scale: 0.5, rotate: -14 }} animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 520, damping: 14 }} className="text-[18px] leading-none">{my.emoji}</motion.span>
            ) : <ThumbsUp size={20} />}
            <span>{my ? my.label : 'Thích'}</span>
          </button>

          <AnimatePresence>
            {p.showReactions && (
              <motion.div
                key="cam-xuc"
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.92, transition: { duration: 0.12 } }}
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                className="ct-hd__camxuc-thanh"
                role="toolbar"
                aria-label="Chọn cảm xúc"
                onMouseEnter={xoaHen}
              >
                {p.pickerOrder.map((k, i) => {
                  const meta = k === 'WOW' ? WOW_META : REACTION_META[k];
                  const chon = k !== 'WOW' && p.myReaction === k;
                  return (
                    <motion.button
                      key={k}
                      type="button"
                      initial={{ opacity: 0, y: 8, scale: 0.5 }}
                      animate={{ opacity: 1, y: 0, scale: chon ? 1.12 : 1, transition: { delay: i * 0.035, type: 'spring', stiffness: 460, damping: 18 } }}
                      whileHover={{ scale: 1.38, y: -8 }}
                      whileTap={{ scale: 1.1 }}
                      onMouseEnter={() => datNhanBay(meta.label)}
                      onMouseLeave={() => datNhanBay(null)}
                      onClick={() => { daGiu.current = false; p.handleReact(k === 'WOW' ? 'LIKE' : k); }}
                      className="ct-hd__emoji"
                      aria-label={meta.label}
                      title={meta.label}
                    >
                      {meta.emoji}
                      {nhanBay === meta.label && <span className="ct-hd__emoji-nhan">{meta.label}</span>}
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Bình luận ── */}
        <button type="button" className={`ct-hd__nut flex-1 ${p.showComments ? 'ct-hd__nut--mo' : ''}`} onClick={p.handleToggleComments}
          data-comments-toggle="1" aria-pressed={p.showComments}>
          <ChatCircle size={20} /> <span>Bình luận</span>
        </button>

        {/* ── Chia sẻ ── */}
        <div className="relative flex flex-1" ref={menuRef}>
          <button type="button" className={`ct-hd__nut ${p.isShared ? 'ct-hd__nut--chiase' : ''}`} aria-haspopup="menu" aria-expanded={p.showShareMenu}
            onClick={() => p.setShowShareMenu(!p.showShareMenu)}>
            <ShareFat size={20} weight={p.isShared ? 'fill' : 'regular'} /> <span>Chia sẻ</span>
          </button>
          <AnimatePresence>
            {p.showShareMenu && (
              <motion.div
                role="menu"
                initial={{ opacity: 0, y: -4, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.97, transition: { duration: 0.1 } }}
                transition={{ duration: 0.14 }}
                className="ct-hd__menu"
              >
                <button type="button" role="menuitem" onClick={() => { p.setShowShareMenu(false); p.openMessengerPicker(); }}>
                  <PaperPlaneTilt size={19} /> <span><b>Gửi qua Messenger</b><small>Gửi cho bạn bè hoặc nhóm chat</small></span>
                </button>
                <button type="button" role="menuitem" onClick={() => { p.setShowShareMenu(false); p.handleRepost(); }}>
                  <Repeat size={19} /> <span><b>{p.isShared ? 'Huỷ đăng lại' : 'Đăng lại lên bảng tin'}</b><small>{p.isShared ? 'Gỡ khỏi trang của bạn' : 'Bạn bè của bạn sẽ thấy bài này'}</small></span>
                </button>
                <button type="button" role="menuitem" onClick={() => { p.setShowShareMenu(false); p.handleCopyLink(); }}>
                  <LinkSimple size={19} /> <span><b>Sao chép liên kết</b><small>Dán vào bất kỳ đâu</small></span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Lưu ── */}
        <button
          ref={p.saveButtonRef}
          type="button"
          className={`ct-hd__nut ct-hd__nut--gon ${p.safeIsSaved ? 'ct-hd__nut--luu' : ''}`}
          onClick={p.handleSaveClick}
          title={p.safeIsSaved ? `Đã lưu${p.savedFolder ? ` vào "${p.savedFolder}"` : ''}` : 'Lưu bài viết'}
          aria-label={p.safeIsSaved ? 'Đã lưu bài viết' : 'Lưu bài viết'}
          aria-haspopup="dialog"
          aria-expanded={p.saveOpen}
        >
          <BookmarkSimple size={20} weight={p.safeIsSaved ? 'fill' : 'regular'} />
          {p.safeSavesCount > 0 && <span className="tabular-nums text-[12px]">{so(p.safeSavesCount)}</span>}
        </button>
      </div>
    </div>
  );
}
