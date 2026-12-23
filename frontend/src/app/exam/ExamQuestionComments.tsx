'use client';

// Bình luận theo câu hỏi Exam Room — mở cho MỌI tài khoản (không cần Pro).
// 1 cấp trả lời. Bình luận của bot "cuongmini" (isAi=true) là câu CuongMini
// tự đăng lại sau khi trả lời trong panel chat — gắn nhãn riêng để phân biệt
// với bình luận người thật. Theo đúng mẫu ArticleComments.tsx (Tech Trends).

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { MessageSquare, Loader2, Pencil, Trash2, Send, X, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { examApi, type ExamQuestionComment } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import ChatMarkdown from '@/components/chat/ChatMarkdown';

/** Ngôn ngữ của phòng thi (nút EN/VI của trang), không phải ngôn ngữ chung. App desktop không truyền ⇒ tiếng Việt như cũ. */
const NgonNgu = createContext(true);

function timeAgo(iso: string, vi: boolean): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return vi ? 'vừa xong' : 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} ${vi ? 'phút trước' : 'min ago'}`;
  if (s < 86400) return `${Math.floor(s / 3600)} ${vi ? 'giờ trước' : 'h ago'}`;
  if (s < 604800) return `${Math.floor(s / 86400)} ${vi ? 'ngày trước' : 'd ago'}`;
  try { return new Date(iso).toLocaleDateString(vi ? 'vi-VN' : 'en-GB'); } catch { return ''; }
}

function name(a: ExamQuestionComment['author']): string {
  return a.displayName || a.fullName || a.username || 'Người dùng';
}

function errMsg(err: unknown, fallback: string): string {
  const r = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
  return r || fallback;
}

/** `nhung`: nằm trong cột phải của phòng ôn, luôn mở, danh sách cuộn riêng, ô viết ở đáy. */
export default function ExamQuestionComments({ questionId, vi = true, nhung = false, khiDem }: { questionId: number; vi?: boolean; nhung?: boolean; khiDem?: (n: number) => void }) {
  const user = useAuthStore((s) => s.user);
  const isAuthed = useAuthStore((s) => s.isAuthenticated);
  const myId = user?.id ? Number(user.id) : null;

  const [comments, setComments] = useState<ExamQuestionComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [draft, setDraft] = useState('');
  const [open, setOpen] = useState(nhung);
  // Đang có lượt thi chưa nộp chứa câu này ⇒ máy chủ chỉ trả số bình luận.
  const [khoa, setKhoa] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const r = await examApi.listQuestionComments(questionId);
      setComments(r.data.data);
      setKhoa(r.data.dangThi ? r.data.soBinhLuan ?? 0 : null);
    } catch { /* leave empty */ } finally { setLoading(false); }
  }, [questionId]);

  useEffect(() => { if (open) load(); }, [open, load]);

  const total = comments.reduce((n, c) => n + 1 + c.replies.length, 0);
  useEffect(() => { if (!loading) khiDem?.(khoa ?? total); }, [loading, total, khoa, khiDem]);

  const post = async (content: string, parentId: number | null, after?: () => void) => {
    if (!content.trim()) return;
    setPosting(true);
    try {
      await examApi.addQuestionComment(questionId, content.trim(), parentId);
      after?.();
      await load();
    } catch (err) {
      toast.error(errMsg(err, vi ? 'Gửi bình luận thất bại' : 'Could not post the comment'));
    } finally { setPosting(false); }
  };

  return (
    <NgonNgu.Provider value={vi}>
    <div className={nhung ? 'flex min-h-0 flex-1 flex-col' : 'mt-4 rounded-xl border'} style={{ borderColor: 'var(--border-color)' }}>
      {!nhung && <button type="button" onClick={() => setOpen((v) => !v)}
        className="flex min-h-[44px] w-full items-center gap-2 px-4 py-3 text-sm font-semibold"
        style={{ color: 'var(--text-secondary)' }}>
        <MessageSquare className="h-4 w-4" /> {vi ? 'Bình luận' : 'Comments'}{total > 0 && !open ? ` (${total})` : ''}
      </button>}

      {open && (
        <div className={nhung ? 'flex min-h-0 flex-1 flex-col-reverse' : 'border-t px-4 py-4'} style={{ borderColor: 'var(--border-color)' }}>
          {khoa != null ? null : isAuthed ? (
            <div className={nhung ? 'flex gap-2 border-t px-4 py-3' : 'mb-5 flex gap-2'} style={{ borderColor: 'var(--border-color)' }}>
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2}
                placeholder={vi ? 'Bình luận, hỏi, hoặc chia sẻ cách bạn hiểu câu này…' : 'Comment, ask, or share how you read this question…'}
                className="flex-1 resize-y rounded-lg border px-3 py-2 text-sm outline-none"
                style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }} />
              <button onClick={() => post(draft, null, () => setDraft(''))} disabled={posting || !draft.trim()}
                className="inline-flex shrink-0 items-center gap-1.5 self-end rounded-lg px-3 py-2 min-h-[44px] text-sm font-semibold text-[var(--bg-card)] disabled:opacity-50"
                style={{ background: 'var(--text-primary)' }}>
                {posting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {vi ? 'Gửi' : 'Send'}
              </button>
            </div>
          ) : (
            <div className={`rounded-lg border px-3 py-2 text-sm ${nhung ? 'm-4' : 'mb-5'}`} style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
              <Link href="/login" className="underline" style={{ color: 'var(--text-primary)' }}>{vi ? 'Đăng nhập' : 'Log in'}</Link> {vi ? 'để bình luận.' : 'to comment.'}
            </div>
          )}

          <div className={nhung ? 'min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4' : undefined}>
          {loading ? (
            <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}><Loader2 className="h-4 w-4 animate-spin" /> {vi ? 'Đang tải…' : 'Loading…'}</div>
          ) : khoa != null ? (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {vi ? `Bình luận mở sau khi nộp bài${khoa ? ` (${khoa} bình luận)` : ''}.` : `Comments open after you submit${khoa ? ` (${khoa} ${khoa === 1 ? 'comment' : 'comments'})` : ''}.`}
            </p>
          ) : comments.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{vi ? 'Chưa có bình luận nào cho câu này. Hãy là người đầu tiên!' : 'No comments on this question yet. Be the first!'}</p>
          ) : (
            <ul className="space-y-4">
              {comments.map((c) => (
                <CommentItem key={c.id} comment={c} myId={myId} isAuthed={isAuthed} onChanged={load} onReply={post} posting={posting} />
              ))}
            </ul>
          )}
          </div>
        </div>
      )}
    </div>
    </NgonNgu.Provider>
  );
}

function Avatar({ author, isAi }: { author: ExamQuestionComment['author']; isAi: boolean }) {
  if (isAi) {
    return (
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--bg-card)]" style={{ background: 'var(--text-primary)' }}>
        <Sparkles className="h-4 w-4" />
      </div>
    );
  }
  return author.avatarUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={author.avatarUrl} alt={name(author)} className="h-8 w-8 shrink-0 rounded-full object-cover" />
  ) : (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-[var(--text-primary)]" style={{ background: 'var(--bg-surface-hover, var(--border-color))' }}>
      {name(author).slice(0, 1).toUpperCase()}
    </div>
  );
}

// Ngưỡng "dài" tính theo SỐ KÝ TỰ, quyết định ngay lúc render — không đo
// scrollHeight của DOM sau khi mount. Bản đo DOM (useEffect + ref) từng gãy
// thật: KaTeX render công thức bằng font web riêng (KaTeX_Math…), font đó
// TẢI SAU khi component đã mount và đo xong — đo trước lúc font vào làm
// chiều cao đo được sai (nhỏ hơn thật), người dùng bấm "Xem thêm" thì bung
// đúng theo maxHeight đã bỏ, nhưng layout font mới lúc đó lại đẩy nội dung
// cao thêm khiến CẢM GIÁC vẫn còn bị cắt — phải bấm thêm lần nữa mới "thấy
// đủ". Đếm ký tự tính được ngay lúc render đầu, không phụ thuộc font/ảnh
// tải xong lúc nào — bấm 1 lần là bỏ hẳn maxHeight, hiện đủ ngay lập tức.
const LONG_CONTENT_CHARS = 480;

/**
 * Bình luận CuongMini là markdown+LaTeX thô (giống câu trả lời trong panel
 * chat) — render bằng ChatMarkdown thay vì hiện chữ trần, và bọc `chat-studio`
 * để nó ăn theo theme sáng/tối của trang thay vì màu cứng cho nền tối
 * (xem quy ước ở ChatMarkdown.tsx + globals.css `.chat-studio`).
 */
function CollapsibleContent({ content, fadeTo }: { content: string; fadeTo: string }) {
  const vi = useContext(NgonNgu);
  const [expanded, setExpanded] = useState(false);
  const long = content.length > LONG_CONTENT_CHARS;
  const MAX_PX = 220;

  return (
    <div className="chat-studio" style={{ background: 'transparent' }}>
      <div
        className="relative overflow-hidden text-sm leading-relaxed"
        style={{ maxHeight: long && !expanded ? MAX_PX : undefined }}
      >
        <ChatMarkdown content={content} />
        {long && !expanded && (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12"
            style={{ background: `linear-gradient(to bottom, transparent, ${fadeTo})` }}
          />
        )}
      </div>
      {long && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
          style={{ color: 'var(--text-primary)' }}
        >
          {expanded ? <>{vi ? 'Thu gọn' : 'Show less'} <ChevronUp className="h-3 w-3" /></> : <>{vi ? 'Xem thêm' : 'Show more'} <ChevronDown className="h-3 w-3" /></>}
        </button>
      )}
    </div>
  );
}

function CommentItem({ comment, myId, isAuthed, onChanged, onReply, posting }: {
  comment: ExamQuestionComment;
  myId: number | null;
  isAuthed: boolean;
  onChanged: () => void;
  onReply: (content: string, parentId: number | null, after?: () => void) => void;
  posting: boolean;
}) {
  const vi = useContext(NgonNgu);
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);

  const mine = myId != null && comment.author.id === myId;

  const saveEdit = async () => {
    if (!editText.trim()) return;
    try {
      await examApi.editQuestionComment(comment.id, editText.trim());
      setEditing(false);
      onChanged();
    } catch (err) { toast.error(errMsg(err, vi ? 'Sửa thất bại' : 'Could not save the edit')); }
  };

  const remove = async () => {
    if (!window.confirm(vi ? 'Xoá bình luận này?' : 'Delete this comment?')) return;
    try {
      await examApi.deleteQuestionComment(comment.id);
      onChanged();
    } catch (err) { toast.error(errMsg(err, vi ? 'Xoá thất bại' : 'Could not delete')); }
  };

  return (
    <li className="flex gap-2.5">
      <Avatar author={comment.author} isAi={comment.isAi} />
      <div className="min-w-0 flex-1">
        <div className="rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)' }}>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{comment.isAi ? 'CuongMini' : name(comment.author)}</span>
            {comment.isAi && (
              <span className="rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--bg-card)]" style={{ background: 'var(--text-primary)' }}>AI</span>
            )}
            <span className="text-[12.5px]" style={{ color: 'var(--text-secondary)' }}>{timeAgo(comment.createdAt, vi)}{comment.isEdited ? (vi ? ' · đã sửa' : ' · edited') : ''}</span>
          </div>
          {editing ? (
            <div className="mt-2 flex gap-2">
              <textarea value={editText} onChange={(e) => setEditText(e.target.value)} rows={2}
                className="flex-1 resize-y rounded-lg border px-2.5 py-1.5 text-sm outline-none"
                style={{ borderColor: 'var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-primary)' }} />
              <div className="flex flex-col gap-1">
                <button onClick={saveEdit} className="rounded-lg p-1.5" style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}><Send className="h-3.5 w-3.5" /></button>
                <button onClick={() => { setEditing(false); setEditText(comment.content); }} className="rounded-lg p-1.5" style={{ color: 'var(--text-muted)' }}><X className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ) : (
            <div className="mt-1" style={{ color: 'var(--text-secondary)' }}>
              <CollapsibleContent content={comment.content} fadeTo="var(--bg-surface)" />
            </div>
          )}
        </div>

        <div className="mt-0.5 flex items-center gap-3 pl-1 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
          {isAuthed && (
            <button onClick={() => setReplying((v) => !v)} className="min-h-[32px] hover:underline max-md:min-h-[44px]">{vi ? 'Trả lời' : 'Reply'}</button>
          )}
          {mine && !editing && (
            <>
              <button onClick={() => setEditing(true)} className="inline-flex min-h-[32px] items-center gap-1 hover:underline max-md:min-h-[44px]"><Pencil className="h-3 w-3" /> {vi ? 'Sửa' : 'Edit'}</button>
              <button onClick={remove} className="inline-flex min-h-[32px] items-center gap-1 hover:underline max-md:min-h-[44px]"><Trash2 className="h-3 w-3" /> {vi ? 'Xoá' : 'Delete'}</button>
            </>
          )}
        </div>

        {replying && (
          <div className="mt-2 flex gap-2">
            <input value={replyText} onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) onReply(replyText, comment.id, () => { setReplyText(''); setReplying(false); }); }}
              placeholder={`${vi ? 'Trả lời' : 'Reply to'} ${comment.isAi ? 'CuongMini' : name(comment.author)}…`}
              className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm outline-none"
              style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }} />
            <button onClick={() => onReply(replyText, comment.id, () => { setReplyText(''); setReplying(false); })}
              disabled={posting || !replyText.trim()}
              className="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50"
              style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
              {vi ? 'Gửi' : 'Send'}
            </button>
          </div>
        )}

        {comment.replies.length > 0 && (
          <ul className="mt-3 space-y-3 border-l pl-3" style={{ borderColor: 'var(--border-color)' }}>
            {comment.replies.map((r) => (
              <CommentItem key={r.id} comment={r} myId={myId} isAuthed={isAuthed} onChanged={onChanged} onReply={onReply} posting={posting} />
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}
