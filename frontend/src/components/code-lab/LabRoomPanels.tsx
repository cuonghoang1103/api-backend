'use client';

/**
 * Bốn tấm của Phòng Lab, theo đúng thứ tự người học đi qua một bài:
 *
 *   GioiThieuBai   giảng đề trước khi gõ dòng đầu tiên
 *   TroGiang       chat kèm trong lúc làm — từng dòng, từng method, từng lớp
 *   NopBai         nộp .zip, AI chấm thay thầy và hỏi vặn
 *   HuongDanReview sau khi đạt: cách trình bày với thầy
 *
 * Cả bốn đều gọi Opus 5 qua cổng riêng, tức MỘT LƯỢT MẤT HÀNG CHỤC GIÂY. Nên
 * mỗi tấm phải nói rõ nó đang chạy và đang chạy CÁI GÌ — một spinner câm trong
 * 90 giây thì người dùng bấm lại, và lượt thứ hai vừa tốn tiền vừa không nhanh
 * hơn.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle, Bot, CheckCircle2, ClipboardCheck, FileUp, Loader2, RefreshCw,
  Send, Sparkles, Trash2, XCircle, Presentation,
} from 'lucide-react';
import { MermaidDiagram } from '@/components/exp-hub/MermaidDiagram';
import { codeLabApi } from '@/lib/code-lab-api';
import type { LabRoom, LabRoomChatTurn, LabRoomGuide, LabRoomIntro, LabRoomItem, LabRoomReview } from '@/types/code-lab';
import Markdown from '@/components/markdown/Markdown';
import { useDich } from '@/lib/useDich';
import { chuMayChu, dich } from '@/lib/dich';

function loiCua(e: unknown, mac: string) {
  const err = e as { response?: { data?: { message?: string } } };
  return chuMayChu(err?.response?.data?.message) || mac;
}

function Khung({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border p-4 sm:p-5" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
      {children}
    </div>
  );
}

function TieuDe({ icon, children, phu }: { icon: React.ReactNode; children: React.ReactNode; phu?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <span style={{ color: 'var(--cl-accent, var(--accent-color))' }}>{icon}</span>
      <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{children}</h3>
      <span className="ml-auto">{phu}</span>
    </div>
  );
}

function DangChay({ viec }: { viec: string }) {
  const dichChu = useDich();
  return (
    <div className="flex items-center gap-2 rounded-xl border px-3 py-3 text-sm"
      style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)', background: 'var(--bg-surface)' }}>
      <Loader2 size={15} className="animate-spin" />
      <span>{viec} {dichChu('— model mạnh nhất, thường mất 30-90 giây. Cứ để yên trang này.', '— our strongest model, usually 30–90 seconds. Just leave this page open.')}</span>
    </div>
  );
}

function Loi({ text }: { text: string }) {
  return (
    <p className="flex items-start gap-2 rounded-xl border px-3 py-2 text-sm"
      style={{ borderColor: 'rgba(220,38,38,0.35)', background: 'rgba(220,38,38,0.08)', color: '#dc2626' }}>
      <AlertTriangle size={15} className="mt-0.5 shrink-0" /> <span>{text}</span>
    </p>
  );
}

// ─── 1. Giới thiệu bài ──────────────────────────────────────────

/** Dải báo cho bản lưu soạn theo luật CŨ (trước tờ checklist giấy 21/09/2026). */
function CuLuat({ viec }: { viec: string }) {
  const dichChu = useDich();
  return (
    <p className="mb-3 flex items-start gap-2 rounded-xl border px-3 py-2 text-xs"
      style={{ borderColor: 'rgba(217,119,6,0.4)', background: 'rgba(217,119,6,0.08)', color: '#b45309' }}>
      <AlertTriangle size={14} className="mt-0.5 shrink-0" />
      <span>{viec} {dichChu('theo luật CŨ, trước tờ checklist giấy của thầy (repository bắt buộc, View nhận ResponseDTO…). Đừng làm theo phần kiến trúc ở dưới — bấm “soạn lại”.', "under the OLD rules, before the lecturer's paper checklist (mandatory repository, View receives a ResponseDTO…). Don't follow the architecture below: press “write again”.")}</span>
    </p>
  );
}

export function GioiThieuBai({ roomId, item, onTai }: {
  roomId: number;
  item: LabRoomItem;
  /** Báo lên trang cha để bảng checklist bên phải tô các mục đề này dễ trượt. */
  onTai?: (intro: LabRoomIntro) => void;
}) {
  const dichChu = useDich();
  const [data, setData] = useState<LabRoomIntro | null>(null);
  const [chay, setChay] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);

  const tai = useCallback(async (lamMoi = false) => {
    setChay(true); setLoi(null);
    try {
      const res = lamMoi
        ? await codeLabApi.regenLabRoomIntro(roomId, item.id)
        : await codeLabApi.labRoomIntro(roomId, item.id);
      setData(res.data.data);
      onTai?.(res.data.data);
    } catch (e) { setLoi(loiCua(e, dich('Chưa soạn được phần giới thiệu.', 'Could not write the introduction.'))); }
    finally { setChay(false); }
    // `onTai` là callback của trang cha; đưa vào deps là mỗi lần cha render lại
    // bài giảng bị tải lại — đúng thứ tốn một lượt Opus cho không.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, item.id]);

  useEffect(() => { setData(null); void tai(false); }, [tai]);

  return (
    <Khung>
      <TieuDe icon={<Sparkles size={16} />} phu={
        data && (
          <button onClick={() => void tai(true)} disabled={chay}
            className="inline-flex items-center gap-1 text-xs underline disabled:opacity-50" style={{ color: 'var(--text-muted)' }}>
            <RefreshCw size={12} /> {dichChu('soạn lại', 'write again')}
          </button>
        )
      }>{dichChu('Giảng đề trước khi bạn gõ dòng đầu tiên', 'The brief explained, before you type the first line')}</TieuDe>

      {chay && !data && <DangChay viec={dichChu('Đang đọc đề và soạn bài giảng', 'Reading the brief and writing the walkthrough')} />}
      {loi && <Loi text={loi} />}

      {data?._cuLuat && <CuLuat viec={dichChu('Bài giảng này soạn', 'This walkthrough was written')} />}

      {data && (
        <div className="space-y-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <p className="leading-relaxed">{data.tongQuan}</p>

          <section>
            <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{dichChu('Đề bắt buộc những gì', 'What the brief requires')}</h4>
            <ul className="space-y-1">
              {(data.yeuCauBatBuoc || []).map((x, i) => (
                <li key={i} className="flex gap-2"><span style={{ color: 'var(--cl-accent, var(--accent-color))' }}>▸</span><span>{x}</span></li>
              ))}
            </ul>
          </section>

          {data.kienTruc && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{dichChu('Kiến trúc nên dùng', 'Recommended architecture')}</h4>
              <div className="space-y-1.5">
                {(data.kienTruc.tang || []).map((t, i) => (
                  <div key={i} className="rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)' }}>
                    <span className="font-mono text-xs font-bold" style={{ color: 'var(--cl-accent, var(--accent-color))' }}>{t.goi}</span>
                    <span className="ml-2 font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{t.file}</span>
                    <p className="mt-0.5">{t.viec}</p>
                  </div>
                ))}
              </div>
              {data.kienTruc.viSao && <p className="mt-2 italic leading-relaxed">{data.kienTruc.viSao}</p>}
            </section>
          )}

          {data.soDo && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{dichChu('Luồng chạy của chương trình', 'How the program flows')}</h4>
              <div className="overflow-x-auto rounded-xl border p-2" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)' }}>
                <MermaidDiagram chart={data.soDo} />
              </div>
            </section>
          )}

          {/* Với đề mà lõi là thuật toán, một bảng lần theo từng vòng trên ví dụ
              nhỏ dạy nhanh hơn mọi đoạn văn — người học thấy mảng đổi thật. */}
          {data.dienTien?.co && (data.dienTien.buoc || []).length > 0 && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                {dichChu('Thuật toán chạy ra sao — lần theo', 'How the algorithm runs, traced on')} <span className="font-mono normal-case">{data.dienTien.viDu}</span>
              </h4>
              <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--border-color)' }}>
                <table className="w-full text-xs">
                  <tbody>
                    {data.dienTien.buoc.map((b, i) => (
                      <tr key={i} style={{ borderTop: i ? '1px solid var(--border-color)' : undefined }}>
                        <td className="whitespace-nowrap px-3 py-1.5 font-semibold" style={{ color: 'var(--text-muted)' }}>{b.vong}</td>
                        <td className="whitespace-nowrap px-3 py-1.5 font-mono" style={{ color: 'var(--cl-accent, var(--accent-color))' }}>{b.trangThai}</td>
                        <td className="px-3 py-1.5">{b.giaiThich}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <section>
            <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{dichChu('Làm theo thứ tự này', 'Work in this order')}</h4>
            <ol className="space-y-1">
              {(data.cacBuoc || []).map((x, i) => (
                <li key={i} className="flex gap-2"><span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>{i + 1}.</span><span>{x}</span></li>
              ))}
            </ol>
          </section>

          {(data.boTest || []).length > 0 && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                {dichChu('Tự chấm trước khi nộp — gõ gì, phải ra gì', 'Check yourself before submitting: what you type and what must come out')}
              </h4>
              <div className="space-y-1.5">
                {(data.boTest || []).map((t, i) => (
                  <div key={i} className="rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)' }}>
                    <div className="flex flex-wrap items-start gap-x-2 gap-y-1 text-xs">
                      <span className="font-bold" style={{ color: 'var(--text-muted)' }}>{dichChu('GÕ', 'TYPE')}</span>
                      <code className="whitespace-pre-wrap font-mono" style={{ color: 'var(--cl-accent, var(--accent-color))' }}>{t.go}</code>
                    </div>
                    <div className="mt-1 flex flex-wrap items-start gap-x-2 gap-y-1 text-xs">
                      <span className="font-bold" style={{ color: 'var(--text-muted)' }}>{dichChu('RA', 'GET')}</span>
                      <code className="whitespace-pre-wrap font-mono">{t.cho}</code>
                    </div>
                    <p className="mt-1 text-xs italic" style={{ color: 'var(--text-muted)' }}>{t.viSao}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(data.khuonMau || []).length > 0 && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{dichChu('Khuôn mẫu thầy quen thấy', 'Patterns the lecturer is used to seeing')}</h4>
              <div className="space-y-1.5">
                {(data.khuonMau || []).map((k, i) => (
                  <div key={i} className="rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)' }}>
                    <span className="text-xs font-bold" style={{ color: 'var(--cl-accent, var(--accent-color))' }}>{k.ten}</span>
                    <pre className="mt-1 overflow-x-auto whitespace-pre-wrap font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>{k.vietSao}</pre>
                    <p className="mt-1 text-xs italic" style={{ color: 'var(--text-muted)' }}>{k.khiNao}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(data.checklistChuY || []).length > 0 && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--cl-accent, var(--accent-color))' }}>
                {dichChu('Mục checklist của thầy mà đề này dễ trượt', 'Checklist items this problem often fails')}
              </h4>
              <ul className="space-y-1">
                {(data.checklistChuY || []).map((c, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="w-9 shrink-0 font-mono text-xs font-bold" style={{ color: 'var(--cl-accent, var(--accent-color))' }}>{c.stt}</span>
                    <span>{c.viSao}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: '#d97706' }}>{dichChu('Bẫy của riêng đề này', 'Traps in this particular problem')}</h4>
            <ul className="space-y-1">
              {(data.bayCanTranh || []).map((x, i) => (
                <li key={i} className="flex gap-2"><AlertTriangle size={14} className="mt-0.5 shrink-0" style={{ color: '#d97706' }} /><span>{x}</span></li>
              ))}
            </ul>
          </section>

          <section>
            <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{dichChu('Thầy sẽ hỏi gì ở bài này', 'What the lecturer will ask about this problem')}</h4>
            <ul className="space-y-1">
              {(data.cauHoiVanDap || []).map((x, i) => <li key={i} className="flex gap-2"><span>❓</span><span>{x}</span></li>)}
            </ul>
          </section>
        </div>
      )}
    </Khung>
  );
}

// ─── 2. Trợ giảng ───────────────────────────────────────────────

const goiY = () => [
  dich('Bắt đầu từ đâu? Liệt kê giúp mình các package và file cần tạo.', 'Where do I start? List the packages and files I need to create.'),
  dich('Viết giúp mình lớp model, đúng đủ 25 mục checklist của thầy.', "Write the model class for me, covering all 25 items on the lecturer's checklist."),
  dich('Repository của bài này giữ dữ liệu gì, có những hàm nào?', 'What data does the repository hold in this problem, and which methods does it have?'),
  dich('View nhận ResponseDTO qua thuộc tính thì viết thế nào?', 'How do I write a View that receives the ResponseDTO through a property?'),
  dich('Soát giúp mình đoạn code mình vừa dán theo tờ checklist.', 'Check the code I just pasted against the checklist.'),
];

export function TroGiang({ roomId, item }: { roomId: number; item: LabRoomItem }) {
  const dichChu = useDich();
  const [turns, setTurns] = useState<LabRoomChatTurn[]>([]);
  const [hoi, setHoi] = useState('');
  const [chay, setChay] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const cuoi = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setTurns([]); setLoi(null);
    codeLabApi.labRoomChatHistory(roomId, item.id)
      .then((r) => setTurns(r.data.data || []))
      .catch(() => { /* phòng mới thì chưa có gì, không phải lỗi */ });
  }, [roomId, item.id]);

  useEffect(() => { cuoi.current?.scrollIntoView({ behavior: 'smooth' }); }, [turns, chay]);

  async function gui(text: string) {
    const q = text.trim();
    if (!q || chay) return;
    setHoi(''); setLoi(null); setChay(true);
    setTurns((cu) => [...cu, { role: 'user', content: q }]);
    try {
      const res = await codeLabApi.labRoomAsk(roomId, item.id, q);
      setTurns((cu) => [...cu, { role: 'assistant', content: res.data.data.answer }]);
    } catch (e) {
      setLoi(loiCua(e, dichChu('AI chưa trả lời được. Thử hỏi lại giúp mình.', 'AI could not answer. Please ask again.')));
      setTurns((cu) => cu.slice(0, -1));
      setHoi(q);
    } finally { setChay(false); }
  }

  return (
    <Khung>
      <TieuDe icon={<Bot size={16} />} phu={
        turns.length > 0 && (
          <button
            onClick={async () => {
              if (!window.confirm(dichChu('Xoá toàn bộ hội thoại của bài này?', 'Clear the whole conversation for this problem?'))) return;
              await codeLabApi.clearLabRoomChat(roomId, item.id);
              setTurns([]);
            }}
            className="inline-flex items-center gap-1 text-xs underline" style={{ color: 'var(--text-muted)' }}>
            <Trash2 size={12} /> {dichChu('xoá hội thoại', 'clear conversation')}
          </button>
        )
      }>{dichChu('Trợ giảng — hỏi bất cứ gì về bài này', 'Tutor — ask anything about this problem')}</TieuDe>

      <div className="mb-3 max-h-[52vh] space-y-3 overflow-y-auto pr-1">
        {turns.length === 0 && !chay && (
          <div className="rounded-xl border px-3 py-3 text-sm" style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)', background: 'var(--bg-surface)' }}>
            {dichChu('Trợ giảng đã đọc đề của bài này, bộ quy tắc và tờ checklist 25 mục của thầy. Hỏi thẳng: cần tạo file nào, method này viết sao, dòng này để làm gì, đoạn này trượt mục nào.', "The tutor has read the brief, the rules and the lecturer's 25-item checklist. Ask directly: which files to create, how to write a method, what a line does, which item a piece of code fails.")}
          </div>
        )}
        {turns.map((t, i) => (
          <div key={i} className={t.role === 'user' ? 'flex justify-end' : ''}>
            <div className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm ${t.role === 'user' ? 'text-white' : ''}`}
              style={t.role === 'user'
                ? { background: 'var(--cl-accent, var(--accent-color))' }
                : { background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              {t.role === 'user' ? <p className="whitespace-pre-wrap">{t.content}</p> : <Markdown mdx={t.content} />}
            </div>
          </div>
        ))}
        {chay && <DangChay viec={dichChu('Trợ giảng đang soạn câu trả lời', 'The tutor is writing an answer')} />}
        <div ref={cuoi} />
      </div>

      {loi && <div className="mb-2"><Loi text={loi} /></div>}

      {turns.length === 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {goiY().map((g) => (
            <button key={g} onClick={() => void gui(g)} disabled={chay}
              className="rounded-full border px-2.5 py-1 text-xs transition-colors hover:bg-[var(--bg-surface-hover)] disabled:opacity-50"
              style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>{g}</button>
          ))}
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); void gui(hoi); }} className="flex items-end gap-2">
        <textarea
          value={hoi} onChange={(e) => setHoi(e.target.value)} rows={2} maxLength={4000}
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void gui(hoi); } }}
          placeholder="Ask the TA… (Ctrl/⌘ + Enter to send)"
          className="min-h-[44px] flex-1 resize-y rounded-xl border px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
        />
        <button type="submit" disabled={chay || !hoi.trim()}
          className="inline-flex h-[44px] items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-white disabled:opacity-50"
          style={{ background: 'var(--cl-accent, var(--accent-color))' }}>
          {chay ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />} {dichChu('Gửi', 'Send')}
        </button>
      </form>
    </Khung>
  );
}

// ─── 3. Nộp bài — AI chấm thay thầy ─────────────────────────────

const MAU_KET: Record<string, { nhan: string; mau: string }> = {
  dat: { get nhan() { return dich('Đạt', 'Pass'); }, mau: '#22c55e' },
  thieu: { get nhan() { return dich('Thiếu', 'Missing'); }, mau: '#d97706' },
  sai: { get nhan() { return dich('Sai', 'Wrong'); }, mau: '#dc2626' },
};

/**
 * Kết quả chấm do TRANG CHA giữ (`ketQua`), không phải tấm này: bảng checklist
 * bên phải cũng vẽ từ nó, và phải thấy kết quả ngay cả khi đang ở tab khác.
 */
export function NopBai({ roomId, item, ketQua, onCham }: {
  roomId: number;
  item: LabRoomItem;
  ketQua: LabRoomReview | null;
  onCham: (kq: LabRoomReview, phong: LabRoom) => void;
}) {
  const dichChu = useDich();
  const [chay, setChay] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const [tenFile, setTenFile] = useState<string | null>(null);
  const input = useRef<HTMLInputElement | null>(null);

  async function nop(file: File) {
    setChay(true); setLoi(null); setTenFile(file.name);
    try {
      const res = await codeLabApi.submitLabRoomZip(roomId, item.id, file);
      onCham(res.data.data.ketQua, res.data.data.phong);
    } catch (e) { setLoi(loiCua(e, dichChu('Chưa chấm được bài nộp.', 'Could not grade your submission.'))); }
    finally { setChay(false); if (input.current) input.current.value = ''; }
  }

  const truot = (ketQua?.checklist || []).filter((r) => r.ket === 'truot');
  const ruiRo = (ketQua?.checklist || []).filter((r) => r.ket === 'ruiRo');

  return (
    <Khung>
      <TieuDe icon={<ClipboardCheck size={16} />}>{dichChu('Nộp project (.zip) — AI chấm thay thầy', 'Submit your project (.zip) — AI grades it for the lecturer')}</TieuDe>

      <p className="mb-3 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
        {dichChu('Nén cả thư mục project NetBeans rồi tải lên. Xoá', 'Zip the whole NetBeans project folder and upload it. Delete')} <code>build/</code> {dichChu('và', 'and')} <code>dist/</code> {dichChu('trước cho nhẹ. File chỉ nằm trong bộ nhớ, không lưu lại ở đâu.', 'first to keep it small. The file stays in memory only and is never stored.')}
      </p>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <input ref={input} type="file" accept=".zip,application/zip" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) void nop(f); }} />
        <button onClick={() => input.current?.click()} disabled={chay}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          style={{ background: 'var(--cl-accent, var(--accent-color))' }}>
          {chay ? <Loader2 size={15} className="animate-spin" /> : <FileUp size={15} />}
          {item.coKetQuaCham ? dichChu('Nộp lại', 'Submit again') : dichChu('Chọn file .zip', 'Choose a .zip file')}
        </button>
        {tenFile && <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{tenFile}</span>}
      </div>

      {chay && <DangChay viec={dichChu('Đang đọc cả project và chấm theo đúng quy tắc của thầy', "Reading the whole project and grading it by the lecturer's rules")} />}
      {loi && <Loi text={loi} />}

      {ketQua && (
        <div className="mt-4 space-y-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <div className="flex flex-wrap items-center gap-3 rounded-xl border px-3 py-3"
            style={{
              borderColor: ketQua.dat ? 'rgba(34,197,94,0.4)' : 'rgba(217,119,6,0.4)',
              background: ketQua.dat ? 'rgba(34,197,94,0.08)' : 'rgba(217,119,6,0.08)',
            }}>
            {ketQua.dat ? <CheckCircle2 size={20} style={{ color: '#22c55e' }} /> : <XCircle size={20} style={{ color: '#d97706' }} />}
            <span className="font-bold" style={{ color: ketQua.dat ? '#22c55e' : '#d97706' }}>
              {ketQua.dat ? dichChu('ĐẠT', 'PASSED') : dichChu('CHƯA ĐẠT', 'NOT PASSED')}
            </span>
            {ketQua.diem != null && <span className="tabular-nums" style={{ color: 'var(--text-primary)' }}>{ketQua.diem}/10</span>}
            {ketQua.chay && (
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {dichChu('biên dịch:', 'compiles:')} {ketQua.chay.bienDichDuoc === true ? dichChu('được', 'yes') : ketQua.chay.bienDichDuoc === false ? dichChu('KHÔNG', 'NO') : dichChu('chưa chắc', 'not sure')}
                {' · '}{dichChu('màn hình:', 'screens:')} {ketQua.chay.khopManHinh === 'khop' ? dichChu('khớp', 'match') : ketQua.chay.khopManHinh === 'lech' ? dichChu('LỆCH', 'DIFFERENT') : dichChu('chưa chắc', 'not sure')}
              </span>
            )}
          </div>

          {(ketQua._cuLuat || !ketQua.checklist?.length) && (
            <p className="flex items-start gap-2 rounded-xl border px-3 py-2 text-xs"
              style={{ borderColor: 'rgba(217,119,6,0.4)', background: 'rgba(217,119,6,0.08)', color: '#b45309' }}>
              <AlertTriangle size={14} className="mt-0.5 shrink-0" />
              <span>{dichChu('Kết quả này chấm theo luật CŨ, trước tờ checklist 25 mục của thầy. Nộp lại để chấm theo tờ giấy.', "This result was graded under the OLD rules, before the lecturer's 25-item checklist. Submit again to be graded against the paper checklist.")}</span>
            </p>
          )}

          <p className="leading-relaxed">{ketQua.nhanXet}</p>

          {!!ketQua.checklist?.length && !ketQua._cuLuat && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: truot.length ? '#dc2626' : '#2563eb' }}>
                {dichChu('Tờ checklist của thầy —', "The lecturer's checklist —")} {ketQua.checklist.length - truot.length - ruiRo.length}{dichChu('/25 đạt', '/25 passed')}
                {truot.length > 0 && dichChu(` · ${truot.length} trượt`, ` · ${truot.length} failed`)}{ruiRo.length > 0 && dichChu(` · ${ruiRo.length} rủi ro`, ` · ${ruiRo.length} risky`)}
              </h4>
              {truot.length === 0 && ruiRo.length === 0 && (
                <p>{dichChu('Đủ 25 “O”. Mở bảng checklist để xem từng mục.', 'All 25 are “O”. Open the checklist to see each item.')}</p>
              )}
              <div className="space-y-1.5">
                {[...truot, ...ruiRo].map((r) => (
                  <div key={r.stt} className="rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)' }}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full px-2 py-0.5 text-[11px] font-bold"
                        style={r.ket === 'truot'
                          ? { color: '#dc2626', background: 'rgba(220,38,38,0.12)' }
                          : { color: '#d97706', background: 'rgba(217,119,6,0.12)' }}>
                        {r.ket === 'truot' ? dichChu('Trượt', 'Fail') : dichChu('Rủi ro', 'Risky')}
                      </span>
                      <span className="font-mono text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{r.stt}</span>
                      <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{r.ngan}</span>
                      {r.file && <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>{r.file}{r.dong ? `:${r.dong}` : ''}</span>}
                    </div>
                    {r.chiTiet && <p className="mt-0.5">{r.chiTiet}</p>}
                    {r.bangChung.length > 1 && (
                      <details className="mt-1">
                        <summary className="cursor-pointer text-xs" style={{ color: 'var(--text-muted)' }}>{r.bangChung.length} {dichChu('chỗ máy đo được', 'measured by the tool')}</summary>
                        <ul className="mt-1 space-y-0.5 text-xs">
                          {r.bangChung.map((b, i) => (
                            <li key={i}><span className="font-mono" style={{ color: 'var(--text-muted)' }}>{b.file}{b.dong ? `:${b.dong}` : ''}</span> {b.ghiChu}</li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {!!ketQua.luongChay?.length && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                {dichChu('Luồng chạy chương trình của bạn — tập kể lại như thế này', 'How your program flows: practise telling it like this')}
              </h4>
              <ol className="space-y-1">
                {ketQua.luongChay.map((b, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="w-20 shrink-0 font-mono text-[11px] font-bold" style={{ color: 'var(--cl-accent, var(--accent-color))' }}>{b.tang}</span>
                    <span>{b.buoc}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {ketQua.danhGiaThietKe && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{dichChu('Đánh giá thiết kế', 'Design review')}</h4>
              <p className="leading-relaxed">{ketQua.danhGiaThietKe}</p>
            </section>
          )}

          {!!ketQua.thieuSoVoiDe?.length && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: '#dc2626' }}>{dichChu('Thiếu so với đề', 'Missing from the brief')}</h4>
              <ul className="space-y-1">{ketQua.thieuSoVoiDe.map((x, i) => <li key={i} className="flex gap-2"><span>✗</span><span>{x}</span></li>)}</ul>
            </section>
          )}

          {!!ketQua.theoQuyTac?.length && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{dichChu('Đối chiếu từng quy tắc', 'Rule by rule')}</h4>
              <div className="space-y-1.5">
                {ketQua.theoQuyTac.map((r, i) => {
                  const m = MAU_KET[r.ket] || MAU_KET.sai!;
                  return (
                    <div key={i} className="rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)' }}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ color: m.mau, background: `color-mix(in srgb, ${m.mau} 14%, transparent)` }}>{m.nhan}</span>
                        <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{r.muc}</span>
                        {r.file && <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>{r.file}{r.dong ? `:${r.dong}` : ''}</span>}
                      </div>
                      <p className="mt-0.5">{r.chiTiet}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {!!ketQua.hieuBaiKhong?.length && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--cl-accent, var(--accent-color))' }}>
                {dichChu('Bạn có hiểu bài không — trả lời thử trước khi mở đáp án', 'Do you understand your own work? Try to answer before opening the key')}
              </h4>
              <div className="space-y-1.5">
                {ketQua.hieuBaiKhong.map((q, i) => (
                  <details key={i} className="rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)' }}>
                    <summary className="cursor-pointer font-semibold" style={{ color: 'var(--text-primary)' }}>{q.hoi}</summary>
                    <p className="mt-1.5 text-xs italic" style={{ color: 'var(--text-muted)' }}>{dichChu('Câu này kiểm:', 'This question checks:')} {q.viSao}</p>
                    <p className="mt-1">{q.traLoiTot}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {!!ketQua.phaiSuaTruocKhiNop?.length && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: '#d97706' }}>{dichChu('Phải sửa trước khi nộp lại', 'Must be fixed before you submit again')}</h4>
              <ol className="space-y-1">
                {ketQua.phaiSuaTruocKhiNop.map((x, i) => (
                  <li key={i} className="flex gap-2"><span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>{i + 1}.</span><span>{x}</span></li>
                ))}
              </ol>
            </section>
          )}

          {!!ketQua.diemManh?.length && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: '#22c55e' }}>{dichChu('Làm tốt', 'Done well')}</h4>
              <ul className="space-y-1">{ketQua.diemManh.map((x, i) => <li key={i} className="flex gap-2"><span>✓</span><span>{x}</span></li>)}</ul>
            </section>
          )}
        </div>
      )}
    </Khung>
  );
}

// ─── 4. Hướng dẫn review với thầy ───────────────────────────────

export function HuongDanReview({ roomId, item }: { roomId: number; item: LabRoomItem }) {
  const dichChu = useDich();
  const [data, setData] = useState<LabRoomGuide | null>(null);
  const [chay, setChay] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);

  const tai = useCallback(async (lamMoi = false) => {
    setChay(true); setLoi(null);
    try {
      const res = lamMoi
        ? await codeLabApi.regenLabRoomGuide(roomId, item.id)
        : await codeLabApi.labRoomGuide(roomId, item.id);
      setData(res.data.data);
    } catch (e) { setLoi(loiCua(e, dich('Chưa soạn được hướng dẫn.', 'Could not write the guide.'))); }
    finally { setChay(false); }
  }, [roomId, item.id]);

  useEffect(() => { setData(null); void tai(false); }, [tai]);

  return (
    <Khung>
      <TieuDe icon={<Presentation size={16} />} phu={
        data && (
          <button onClick={() => void tai(true)} disabled={chay}
            className="inline-flex items-center gap-1 text-xs underline disabled:opacity-50" style={{ color: 'var(--text-muted)' }}>
            <RefreshCw size={12} /> {dichChu('soạn lại', 'write again')}
          </button>
        )
      }>{dichChu('Cách review với thầy cho chuyên nghiệp', 'How to go through the review like a professional')}</TieuDe>

      {chay && !data && <DangChay viec={dichChu('Đang soạn kịch bản trình bày', 'Writing your presentation script')} />}
      {loi && <Loi text={loi} />}
      {data?._cuLuat && <CuLuat viec={dichChu('Kịch bản này soạn', 'This script was written')} />}

      {data && (
        <div className="space-y-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <blockquote className="rounded-xl border-l-4 px-3 py-2 leading-relaxed"
            style={{ borderColor: 'var(--cl-accent, var(--accent-color))', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
            “{data.moDau}”
          </blockquote>

          <section>
            <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{dichChu('Trình bày theo thứ tự này', 'Present in this order')}</h4>
            <ol className="space-y-2">
              {(data.thuTuTrinhBay || []).map((b, i) => (
                <li key={i} className="rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)' }}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: 'var(--cl-accent, var(--accent-color))' }}>{i + 1}</span>
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{b.buoc}</span>
                    {b.moFileNao && <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>{dichChu('mở', 'open')} {b.moFileNao}</span>}
                  </div>
                  <p className="mt-1">“{b.noiGi}”</p>
                  {b.viSao && <p className="mt-1 text-xs italic" style={{ color: 'var(--text-muted)' }}>{b.viSao}</p>}
                </li>
              ))}
            </ol>
          </section>

          {!!data.chiVaoDau?.length && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{dichChu('Thầy hỏi thì mở file nào', 'Which file to open for each question')}</h4>
              <div className="space-y-1.5">
                {data.chiVaoDau.map((c, i) => (
                  <div key={i} className="rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)' }}>
                    <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{c.khiThayHoi}</p>
                    <p className="mt-0.5 font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>{c.moFileNao}</p>
                    <p className="mt-0.5">“{c.noiGi}”</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {!!data.cauHoiChacChanBiHoi?.length && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{dichChu('Chắc chắn bị hỏi', 'You will be asked')}</h4>
              <div className="space-y-1.5">
                {data.cauHoiChacChanBiHoi.map((q, i) => (
                  <details key={i} className="rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)' }}>
                    <summary className="cursor-pointer font-semibold" style={{ color: 'var(--text-primary)' }}>{q.hoi}</summary>
                    <p className="mt-1">{q.traLoiNgan}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {!!data.dungLam?.length && (
            <section>
              <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: '#dc2626' }}>{dichChu('Đừng làm', "Don't")}</h4>
              <ul className="space-y-1">{data.dungLam.map((x, i) => <li key={i} className="flex gap-2"><span>✗</span><span>{x}</span></li>)}</ul>
            </section>
          )}

          {data.chotHa && (
            <blockquote className="rounded-xl border-l-4 px-3 py-2 leading-relaxed"
              style={{ borderColor: '#22c55e', background: 'rgba(34,197,94,0.07)', color: 'var(--text-primary)' }}>
              “{data.chotHa}”
            </blockquote>
          )}
        </div>
      )}
    </Khung>
  );
}
