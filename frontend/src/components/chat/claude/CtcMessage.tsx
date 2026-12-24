'use client';

/**
 * Một tin nhắn kiểu Claude.
 *  - Người dùng: bong bóng canh phải; rê chuột hiện Chép · Sửa. Sửa ⇒ khung sửa tại chỗ, "Gửi" cắt hội thoại từ đây và hỏi lại.
 *  - CuongMini: chữ trần (serif), không bong bóng; dưới cùng Chép · 👍 · 👎 · Tạo lại.
 */
import { memo, useEffect, useRef, useState } from 'react';
import { BookOpen, Check, Copy, FileText, Pencil, RotateCcw, Search, ThumbsDown, ThumbsUp } from 'lucide-react';
import { toast } from 'sonner';
import type { ChatMessage } from '@/types';
import { api } from '@/lib/api';
import ChatMarkdown from '../ChatMarkdown';
import ThinkingSteps from '../ThinkingSteps';
import { NguonCards } from '../NguonCards';
import { CuongMiniPanda } from './CuongMiniPanda';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';
import { TheTraLoi } from '@/components/cuongmini/NoiRieng';
import { gonLienKet } from '@/lib/cuongmini/lienKetTraLoi';
import { useL } from '@/components/chat/useL';

/**
 * Chuẩn hoá NFC trước khi vẽ: model (nhất là đường Groq) đôi khi trả tiếng Việt dạng TỔ HỢP (NFD — chữ gốc + dấu
 * rời), font vẽ dấu tách khỏi chữ ("quố c"). NFC gộp lại thành chữ dựng sẵn.
 */
export const nfc = (t: string | undefined | null) => (t ? t.normalize('NFC') : '');

function useCopy() {
  const L = useL();
  const [ok, setOk] = useState(false);
  return {
    ok,
    copy: async (t: string) => {
      try { await navigator.clipboard.writeText(t); setOk(true); setTimeout(() => setOk(false), 1800); }
      catch { toast.error(L('Không chép được', 'Could not copy')); }
    },
  };
}

export function CtcMark({ thinking, writing, size = 28 }: { thinking?: boolean; writing?: boolean; size?: number }) {
  return (
    <span className="ctc-mark" data-spin={!!thinking}>
      <CuongMiniPanda size={size} state={thinking ? 'thinking' : writing ? 'writing' : 'idle'} title="CuongMini" />
    </span>
  );
}

interface UserProps {
  msg: ChatMessage;
  locked: boolean;
  onEdit: (text: string) => void;
}

export const CtcUserMessage = memo(function CtcUserMessage({ msg, locked, onEdit }: UserProps) {
  const L = useL();
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(msg.content);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const { ok, copy } = useCopy();

  useEffect(() => {
    if (!editing) return;
    const ta = taRef.current;
    if (!ta) return;
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
  }, [editing]);
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 360)}px`;
  }, [val, editing]);

  if (editing) {
    const save = () => {
      const t = val.trim();
      if (!t) return;
      setEditing(false);
      onEdit(t);
    };
    return (
      <div className="ctc-msg ctc-msg-user" data-role="user">
        <div className="ctc-edit">
          <textarea
            ref={taRef}
            value={val}
            rows={1}
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); save(); }
              if (e.key === 'Escape') { setEditing(false); setVal(msg.content); }
            }}
            aria-label={L('Sửa tin nhắn', 'Edit message')}
          />
          <div className="ctc-edit-foot">
            <span className="ctc-edit-note">{L('Gửi lại sẽ thay các tin phía sau trong cuộc này.', 'Resending replaces the messages after this one.')}</span>
            <span style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="ctc-btn" onClick={() => { setEditing(false); setVal(msg.content); }}>{L('Huỷ', 'Cancel')}</button>
              <button type="button" className="ctc-btn" data-primary disabled={!val.trim() || locked} onClick={save}>{L('Gửi', 'Send')}</button>
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ctc-msg ctc-msg-user" data-role="user">
      {(msg.images?.length || msg.documentNames?.length) ? (
        <div className="ctc-attach-row">
          {msg.images?.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={src} alt={L('Ảnh đính kèm', 'Attached image')} className="ctc-attach-img" />
          ))}
          {msg.documentNames?.map((n, i) => (
            <div key={`d${i}`} className="ctc-file"><span className="ctc-file-ic"><FileText size={16} /></span><span>{n}</span></div>
          ))}
        </div>
      ) : null}
      {msg.content && <div className="ctc-bubble">{nfc(msg.content)}</div>}
      <div className="ctc-actions">
        <button type="button" className="ctc-icon-btn" data-sm title={ok ? L('Đã chép', 'Copied') : L('Chép', 'Copy')} aria-label={L('Chép', 'Copy')} onClick={() => void copy(msg.content)}>
          {ok ? <Check size={15} /> : <Copy size={15} />}
        </button>
        {msg.content && (
          <button type="button" className="ctc-icon-btn" data-sm title={L('Sửa', 'Edit')} aria-label={L('Sửa', 'Edit')} disabled={locked} onClick={() => { setVal(msg.content); setEditing(true); }}>
            <Pencil size={15} />
          </button>
        )}
      </div>
    </div>
  );
});

interface AiProps {
  msg: ChatMessage;
  streaming: boolean;
  isLast: boolean;
  locked: boolean;
  steps?: Array<{ viec: string; chu: string }>;
  onRegenerate?: () => void;
}

export const CtcAssistantMessage = memo(function CtcAssistantMessage({ msg, streaming, isLast, locked, steps, onRegenerate }: AiProps) {
  const L = useL();
  const { ok, copy } = useCopy();
  const [rated, setRated] = useState<null | 'up' | 'down'>(null);
  const empty = !msg.content?.trim();

  // Nháy "DONE": khi câu trả lời bắt đầu có chữ (đang stream), giữ Gấu giơ biển DONE ~1,3s rồi ẩn.
  const [justDone, setJustDone] = useState(false);
  const wasEmpty = useRef(true);
  useEffect(() => {
    if (!empty && streaming && wasEmpty.current) {
      wasEmpty.current = false;
      setJustDone(true);
      const t = setTimeout(() => setJustDone(false), 1300);
      return () => clearTimeout(t);
    }
    if (empty) wasEmpty.current = true;
  }, [empty, streaming]);

  const rate = async (kind: 'up' | 'down') => {
    if (!msg.dbId || rated) { if (!msg.dbId) toast.info(L('Đăng nhập để gửi đánh giá', 'Log in to rate answers')); return; }
    setRated(kind);
    try {
      await api.post('/ai/feedback', { messageId: msg.dbId, rating: kind === 'up' ? 5 : 1, feedbackType: 'thumbs' });
      toast.success(L('Cảm ơn phản hồi của bạn!', 'Thanks for the feedback!'));
    } catch {
      setRated(null);
      toast.error(L('Không gửi được phản hồi', 'Could not send feedback'));
    }
  };

  return (
    <div className="ctc-msg ctc-msg-ai" data-role="assistant">
      {(msg.reasoning || (steps && steps.length > 0)) && (
        <div className="ctc-steps">
          {steps?.map((b, i) => (
            <div key={i} className="ctc-step">
              {b.viec === 'tim' ? <Search size={13} /> : <BookOpen size={13} />}
              <span>{b.viec === 'tim' ? L('Đang tìm trên web', 'Searching the web') : L('Đang đọc', 'Reading')}</span>
              <em>{b.chu}</em>
            </div>
          ))}
          {msg.reasoning && (
            <ThinkingSteps reasoning={msg.reasoning} streaming={streaming} hasAnswer={!empty} skin="studio" />
          )}
        </div>
      )}

      {streaming && (empty || justDone) && (
        <div className={empty ? 'ctc-wait ctc-wait-big' : 'ctc-done'}>
          <CuongMiniRobot size={84} mood={empty ? 'nghi' : 'noi'} choi={false} title={L('CuongMini đang trả lời', 'CuongMini is answering')} />
          {empty && <span>{L('CuongMini đang suy nghĩ, bạn đợi mình chút nhé…', 'CuongMini is thinking, one moment…')}</span>}
        </div>
      )}
      {!(empty && streaming) && (
        <div className="ctc-prose">
          <ChatMarkdown content={gonLienKet(nfc(msg.content), L('vi', 'en') === 'en')} renderMath={!streaming} />
          {streaming && <span className="ctc-caret" aria-hidden />}
        </div>
      )}

      {!streaming && !empty && <TheTraLoi chu={msg.content} />}
      {msg.nguon?.length ? <NguonCards nguon={msg.nguon} /> : null}

      {/* Đang chảy chữ: linh vật nhún ở đáy câu trả lời (như dấu của Claude). */}
      {streaming && !empty && <div className="ctc-actions" data-last="true"><CtcMark writing size={30} /></div>}

      {!streaming && !empty && (
        <div className="ctc-actions" data-last={isLast}>
          {isLast && <span style={{ marginRight: 6, display: 'inline-flex' }}><CtcMark size={30} /></span>}
          <button type="button" className="ctc-icon-btn" data-sm title={ok ? L('Đã chép', 'Copied') : L('Chép', 'Copy')} aria-label={L('Chép', 'Copy')} onClick={() => void copy(msg.content)}>
            {ok ? <Check size={15} /> : <Copy size={15} />}
          </button>
          <button type="button" className="ctc-icon-btn" data-sm data-on={rated === 'up'} title={L('Câu trả lời tốt', 'Good answer')} aria-label={L('Câu trả lời tốt', 'Good answer')} onClick={() => void rate('up')}>
            <ThumbsUp size={15} />
          </button>
          <button type="button" className="ctc-icon-btn" data-sm data-on={rated === 'down'} title={L('Câu trả lời chưa tốt', 'Poor answer')} aria-label={L('Câu trả lời chưa tốt', 'Poor answer')} onClick={() => void rate('down')}>
            <ThumbsDown size={15} />
          </button>
          {onRegenerate && (
            <button type="button" className="ctc-icon-btn" data-sm title={L('Tạo lại', 'Regenerate')} aria-label={L('Tạo lại', 'Regenerate')} disabled={locked} onClick={onRegenerate}>
              <RotateCcw size={15} />
            </button>
          )}
        </div>
      )}
    </div>
  );
});
