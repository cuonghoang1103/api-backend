'use client';

/**
 * Tab "Lời giải" (đợt 1, 14/10/2026).
 *
 * Hai lớp khoá:
 *  1. KHÁCH chưa đăng nhập: backend không còn gửi lời giải trong payload đề
 *     (cờ `solutionLocked: true` + `hasSolution`) ⇒ nút "Đăng nhập để xem lời giải"
 *     (về /login?redirect=<trang này>).
 *  2. ĐÃ đăng nhập: KHOÁ MỀM — bấm "Tôi muốn xem lời giải" rồi XÁC NHẬN một lần
 *     nữa. Không chặn cứng (chưa có máy chấm / "đã nộp" làm điều kiện — đợt 2),
 *     chỉ thêm một nhịp dừng: mở đề rồi đọc đáp án luôn là mất phần có ích nhất.
 *
 * Người đã đăng nhập vẫn nhận lời giải trong payload (tương thích app desktop đã
 * phát hành). Payload thiếu mà `hasSolution` ⇒ lấy riêng qua
 * `GET /code-lab/exercises/:id/solution` lúc mở (layLoiGiaiUi).
 *
 * 3. KHOÁ THEO KẾT QUẢ (28/10/2026, assignment CodeLearn): đề khai `testsJson.loiGiaiSauKhiDat` ⇒ backend không
 *    gửi lời giải (cờ `solutionGate: 'accepted'`) tới khi người học có một lượt Nộp đạt 100%; API lời giải trả
 *    403 `CODELAB_LOI_GIAI_CAN_DAT`. Vừa Nộp đạt trong phiên này thì bấm mở là lấy được (không cần tải lại trang).
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Loader2, Lock, LogIn } from 'lucide-react';
import type { CodeBlock } from '@/types/code-lab';
import { sanitizeHtml } from '@/lib/sanitizeHtml';
import { layLoiGiaiUi } from '@/lib/codelabUi';
import { CodeViewer } from '@/components/exp-hub/CodeViewer';
import { TEN_NGON, laTepCua, loiGiaiCoNgon, type NgonLam } from './luotNop';
import { useDich } from '@/lib/useDich';

interface Props {
  exerciseId: number;
  lang: 'en' | 'vi';
  /** Lời giải có sẵn trong payload đề (người đã đăng nhập). */
  solution: CodeBlock[];
  explanationHtml: string | null | undefined;
  explanationHtmlVi: string | null | undefined;
  /** Cờ của backend: bài có lời giải chính thức không (khi payload không mang lời giải). */
  hasSolution: boolean;
  /** Khách chưa đăng nhập ⇒ chỉ hiện nút đăng nhập. */
  needLogin: boolean;
  /** Lời giải chỉ mở sau một lượt Nộp đạt 100% (cờ `solutionGate` của backend). */
  gate?: 'accepted';
  loginHref: string;
  revealed: boolean;
  onReveal: (v: boolean) => void;
  /**
   * Đề đa ngôn ngữ (21/12/2026, mục 66): ngôn ngữ đang chọn ở khung Code. Lời giải chính thức của loại đề này thường chỉ có
   * bản JavaScript — trước đây tab Java vẫn mở thẳng `solution.js` mà không nói gì.
   */
  ngon?: NgonLam | null;
}

export function SolutionPanel({
  exerciseId, lang, solution, explanationHtml, explanationHtmlVi, hasSolution, needLogin, gate, loginHref, revealed, onReveal, ngon = null,
}: Props) {
  const tr = useDich();
  const [confirming, setConfirming] = useState(false);
  const [active, setActive] = useState(0);
  // Lời giải lấy riêng (payload đề không mang theo).
  const [fetched, setFetched] = useState<{ code: CodeBlock[]; html: string | null; htmlVi: string | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [loi, setLoi] = useState<'login' | 'gate' | 'other' | null>(null);

  const code = fetched?.code ?? solution;
  const html = fetched ? fetched.html : explanationHtml;
  const htmlVi = fetched ? fetched.htmlVi : explanationHtmlVi;
  const coSan = code.length > 0 || !!html;
  // đổi ngôn ngữ ⇒ mở tệp lời giải của ngôn ngữ đó nếu có
  const tenTep = code.map((b) => b.name).join('|');
  useEffect(() => {
    if (!ngon) return;
    const i = tenTep.split('|').findIndex((name) => laTepCua(ngon)({ name }));
    setActive(i >= 0 ? i : 0);
  }, [ngon, tenTep]);

  const moLoiGiai = async () => {
    setConfirming(false);
    if (!coSan && hasSolution) {
      setBusy(true);
      setLoi(null);
      try {
        const d = await layLoiGiaiUi(exerciseId);
        setFetched({
          code: (d.solutionCodeJson || []).map((b) => ({ name: b.name, language: b.language, code: b.code })),
          html: d.solutionExplanationHtml,
          htmlVi: d.solutionExplanationHtmlVi,
        });
      } catch (e: unknown) {
        const r = (e as { response?: { status?: number; data?: { code?: string } } })?.response;
        setLoi(r?.data?.code === 'CODELAB_LOI_GIAI_CAN_DAT' ? 'gate' : r?.status === 401 || r?.status === 403 ? 'login' : 'other');
        setBusy(false);
        return;
      }
      setBusy(false);
    }
    onReveal(true);
  };

  if (!coSan && !hasSolution) {
    return (
      <div className="cl-pcard cl-pcard-body text-sm" style={{ color: 'var(--text-secondary)' }}>
        {tr('Bài này chưa có lời giải chính thức.', 'This problem has no official solution yet.')}
      </div>
    );
  }

  if (needLogin || loi === 'login') {
    return (
      <div className="cl-pcard cl-pcard-body">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: '#f1f5f9', color: '#475569' }}>
            <Lock size={18} />
          </span>
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold" style={{ color: 'var(--text-primary)' }}>{tr('Lời giải dành cho thành viên', 'The solution is for members')}</h3>
            <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {tr('Đăng nhập (miễn phí) để xem lời giải chính thức, lưu bài làm và theo dõi tiến độ.', 'Log in (free) to see the official solution, save your work and track your progress.')}
            </p>
            <Link href={loginHref} className="cl-btn cl-btn-run mt-3">
              <LogIn size={14} /> {tr('Đăng nhập để xem lời giải', 'Log in to see the solution')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Khoá theo kết quả: chưa có lượt Nộp đạt 100% (payload không mang lời giải). Không hỏi xác nhận —
  // bấm là thử lấy; vừa đạt trong phiên này thì máy chủ trả lời giải ngay.
  if (gate === 'accepted' && !coSan && !revealed) {
    return (
      <div className="cl-pcard cl-pcard-body">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: '#fef3c7', color: '#92400e' }}>
            <Lock size={18} />
          </span>
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold" style={{ color: 'var(--text-primary)' }}>{tr('Lời giải mở sau khi bạn đạt', 'The solution opens after you pass')}</h3>
            <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {tr('Đây là bài làm dần (dự án / assignment): lời giải tham chiếu chỉ mở khi bạn', 'This is a work-in-stages task (project or assignment): the reference solution only opens once you')} <b>{tr('Nộp', 'Submit')}</b> {tr('và đạt', 'and pass')} <b>100% (Accepted)</b>{tr('. Trong lúc làm, dùng', '. While you work, use')} <b>{tr('Gợi ý', 'Hints')}</b> {tr('và tab', 'and the')} <b>{tr('Lỗi hay gặp', 'Common mistakes')}</b> {tr('ở phần Đề.', 'tab in the Problem panel.')}
            </p>
            <button type="button" onClick={() => void moLoiGiai()} disabled={busy} className="cl-btn cl-btn-ghost mt-3">
              {busy ? <Loader2 size={14} className="animate-spin" /> : <Eye size={14} />} {tr('Tôi đã đạt — mở lời giải', 'I have passed — open the solution')}
            </button>
            {loi === 'gate' && (
              <p className="mt-2 text-xs" style={{ color: '#b45309' }}>{tr('Chưa có lượt Nộp nào đạt 100% cho bài này.', 'No submission has passed 100% of this problem yet.')}</p>
            )}
            {loi === 'other' && (
              <p className="mt-2 text-xs" style={{ color: '#b91c1c' }}>{tr('Không tải được lời giải — thử lại sau.', 'Could not load the solution. Try again later.')}</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!revealed) {
    return (
      <div className="cl-pcard cl-pcard-body">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: '#f1f5f9', color: '#475569' }}>
            <Lock size={18} />
          </span>
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold" style={{ color: 'var(--text-primary)' }}>{tr('Lời giải đang được che', 'The solution is hidden')}</h3>
            <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {tr('Thử tự làm trước, kể cả khi chưa xong — vật lộn với đề là lúc bạn học được nhiều nhất. Bí quá thì mở từng gợi ý ở tab', "Try it yourself first, even if you don't finish: wrestling with the problem is when you learn the most. If you are stuck, open the hints one by one in the")} <b>{tr('Đề', 'Problem')}</b>{tr(', hoặc hỏi', ' tab, or ask for an')} <b>{tr('Giải thích AI', 'AI explanation')}</b>.
            </p>
            {!confirming ? (
              <button type="button" onClick={() => setConfirming(true)} disabled={busy} className="cl-btn cl-btn-ghost mt-3">
                {busy ? <Loader2 size={14} className="animate-spin" /> : <Eye size={14} />} {tr('Tôi muốn xem lời giải', 'I want to see the solution')}
              </button>
            ) : (
              <div className="mt-3 rounded-xl border p-3" style={{ borderColor: '#fde68a', background: '#fffbeb' }}>
                <p className="text-sm" style={{ color: '#92400e' }}>{tr('Chắc chưa? Xem lời giải rồi thì nên tự gõ lại từ đầu mà không nhìn.', 'Are you sure? After reading it, type it again from scratch without looking.')}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" onClick={() => void moLoiGiai()} className="cl-btn cl-btn-warn">
                    <Eye size={14} /> {tr('Xem lời giải', 'Show the solution')}
                  </button>
                  <button type="button" onClick={() => setConfirming(false)} className="cl-btn cl-btn-ghost">
                    {tr('Để tôi thử tiếp', 'Let me keep trying')}
                  </button>
                </div>
              </div>
            )}
            {loi === 'other' && (
              <p className="mt-2 text-xs" style={{ color: '#b91c1c' }}>{tr('Không tải được lời giải — thử lại sau.', 'Could not load the solution. Try again later.')}</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const cur = code[Math.min(active, code.length - 1)];
  const giaiThich = (lang === 'vi' && htmlVi) || html;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        {code.length > 1 ? (
          <div className="flex flex-wrap gap-1">
            {code.map((b, i) => (
              <button key={i} type="button" onClick={() => setActive(i)} className="cl-file-tab" data-on={i === active ? 'true' : undefined}>{b.name}</button>
            ))}
          </div>
        ) : <span />}
        <button type="button" onClick={() => onReveal(false)} className="inline-flex shrink-0 items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
          <EyeOff size={13} /> {tr('Che lại', 'Hide it again')}
        </button>
      </div>
      {ngon && code.length > 0 && !loiGiaiCoNgon(code, ngon) && (
        <p className="rounded-lg border px-3 py-2 text-xs leading-relaxed" style={{ borderColor: '#fde68a', background: '#fffbeb', color: '#92400e' }}>
          {tr('Bạn đang làm bằng', 'You are working in')} <b>{TEN_NGON[ngon]}</b>{tr(', nhưng lời giải chính thức của đề này chỉ có bản', ', but the official solution for this problem is only in')}{' '}
          <b>{[...new Set(code.map((b) => (/\.java$/i.test(b.name) ? 'Java' : /\.py$/i.test(b.name) ? 'Python' : 'JavaScript')))].join(' / ')}</b>{' '}
          ({code.map((b) => b.name).join(', ')}{tr('). Thuật toán và các bước giống nhau — đọc ý tưởng rồi tự viết lại bằng', '). The algorithm and steps are the same: read the idea, then write it yourself in')} {TEN_NGON[ngon]}{tr('; bộ kiểm của tab', '. The tests in the')} {TEN_NGON[ngon]} {tr('chấm đúng đề này.', 'tab grade this exact problem.')}
        </p>
      )}
      {cur && <CodeViewer code={cur.code} language={cur.language} filename={cur.name} maxHeight="560px" />}
      {giaiThich && (
        <div className="cl-pcard cl-pcard-body">
          <h3 className="cl-pcard-h">{tr('Giải thích lời giải', 'How the solution works')}</h3>
          <div className="prose-cl cl-pcard-prose" dangerouslySetInnerHTML={{ __html: sanitizeHtml(giaiThich) }} />
        </div>
      )}
    </div>
  );
}
