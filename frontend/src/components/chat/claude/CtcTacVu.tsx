'use client';

/**
 * "Tác vụ đã lên lịch" của /chat (10/11/2026) — bố cục theo claude.ai: tab Của bạn | Mẫu, tìm · lọc · sắp xếp,
 * nút "Tác vụ mới" (menu), trạng thái trống có đồng hồ bấm giờ + "Thiết lập thủ công", thẻ mẫu kèm dòng lịch.
 *
 * Máy chủ: src/services/chatTacVu.ts (cron mỗi phút, chạy qua đúng đường chat). Mẫu cần Gmail/Lịch ⇒ "Sắp có".
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarClock, CalendarDays, ChevronDown, Inbox, Lightbulb, Loader2, MessageSquare, Newspaper, Play, Plus, Radar,
  Search, Trash2, X, PenLine, BarChart3,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import type { MauThe } from './ctcCatalog';
import { tuongDoi } from './CtcViews';
import { useL, type HamL } from '@/components/chat/useL';

type MauId = 'tom-tat-ngay' | 'theo-doi' | 'y-tuong' | 'tong-ket-tuan' | 'tu-dat' | 'hop-thu' | 'cuoc-hop';
interface MauTv {
  id: MauId; ten: string; mota: string; icon: typeof Newspaper; mau: MauThe;
  lich: 'ngay' | 'tuan'; gio: number; thu?: number; canChuDe?: boolean; goiYChuDe?: string; sapCo?: string;
}

export const MAU_TAC_VU: MauTv[] = [
  { id: 'tom-tat-ngay', ten: 'Tóm tắt hằng ngày', mota: '5 tin công nghệ & AI nổi bật trong 24 giờ, mỗi tin 2–3 câu kèm nguồn.', icon: Newspaper, mau: 'blue', lich: 'ngay', gio: 7 * 60 + 30 },
  { id: 'hop-thu', ten: 'Phân loại hộp thư đến', mota: 'Đọc thư mới, gom theo mức quan trọng, gợi ý thư cần trả lời.', icon: Inbox, mau: 'teal', lich: 'ngay', gio: 8 * 60, sapCo: 'Cần kết nối Gmail' },
  { id: 'cuoc-hop', ten: 'Chuẩn bị cuộc họp', mota: 'Trước mỗi cuộc họp: tóm tắt người dự, việc cần chốt, câu hỏi nên hỏi.', icon: CalendarDays, mau: 'amber', lich: 'ngay', gio: 8 * 60, sapCo: 'Cần kết nối Lịch' },
  { id: 'tong-ket-tuan', ten: 'Tổng kết hằng tuần', mota: 'Nhìn lại các chủ đề bạn đã hỏi CuongMini trong tuần, điểm cần ôn và 3 việc cho tuần tới.', icon: BarChart3, mau: 'violet', lich: 'tuan', gio: 20 * 60, thu: 0 },
  { id: 'y-tuong', ten: 'Ý tưởng nội dung', mota: '5 ý tưởng bài viết/video về chủ đề bạn chọn, mỗi ý có tiêu đề và hướng triển khai.', icon: Lightbulb, mau: 'rose', lich: 'tuan', gio: 9 * 60, thu: 1, canChuDe: true, goiYChuDe: 'Lập trình web cho sinh viên' },
  { id: 'theo-doi', ten: 'Theo dõi chủ đề', mota: 'Mỗi ngày tìm tin mới nhất về chủ đề bạn quan tâm, có nguồn để kiểm lại.', icon: Radar, mau: 'green', lich: 'ngay', gio: 8 * 60, canChuDe: true, goiYChuDe: 'Next.js' },
];

const THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const hhmm = (p: number) => `${String(Math.floor(p / 60)).padStart(2, '0')}:${String(p % 60).padStart(2, '0')}`;
export const dongLich = (L: HamL, lich: 'ngay' | 'tuan', gio: number, thu?: number | null) =>
  lich === 'ngay' ? L(`Mỗi ngày lúc ${hhmm(gio)}`, `Every day at ${hhmm(gio)}`) : L(`${THU[thu ?? 0]} hằng tuần lúc ${hhmm(gio)}`, `Every ${L(THU[thu ?? 0])} at ${hhmm(gio)}`);

interface TacVu {
  id: string; ten: string; mau: MauId; chuDe: string | null; loiNhac: string; lich: 'ngay' | 'tuan'; gio: number; thu: number | null;
  bat: boolean; sessionId: string | null; lanToi: string; lanCuoi: string | null; loiCuoi: string | null; soLan: number;
}

/** Hình trống: đồng hồ bấm giờ (SVG tự vẽ, theo màu nhấn). */
function DongHoBamGio() {
  return (
    <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden className="ctc-stopwatch">
      <defs>
        <radialGradient id="ctcSw" cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor="var(--ctc-surface)" />
          <stop offset="100%" stopColor="color-mix(in srgb, var(--ctc-accent) 14%, var(--ctc-surface))" />
        </radialGradient>
      </defs>
      <rect x="52" y="8" width="16" height="10" rx="3" fill="var(--ctc-accent)" />
      <rect x="57" y="16" width="6" height="8" fill="var(--ctc-accent)" />
      <rect x="86" y="22" width="12" height="7" rx="3" transform="rotate(40 92 25)" fill="var(--ctc-accent)" opacity=".8" />
      <circle cx="60" cy="68" r="42" fill="url(#ctcSw)" stroke="var(--ctc-accent)" strokeWidth="4" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={60 + Math.sin(a) * 34} y1={68 - Math.cos(a) * 34} x2={60 + Math.sin(a) * (i % 3 ? 31 : 28)} y2={68 - Math.cos(a) * (i % 3 ? 31 : 28)} stroke="var(--ctc-muted)" strokeWidth={i % 3 ? 1.5 : 2.5} strokeLinecap="round" />;
      })}
      <path d="M60 68 L60 40" stroke="var(--ctc-text)" strokeWidth="3.5" strokeLinecap="round" className="ctc-sw-kim" />
      <path d="M60 68 L76 76" stroke="var(--ctc-accent)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="68" r="4.5" fill="var(--ctc-accent)" />
    </svg>
  );
}

function HopTao({ mau, onClose, onDone }: { mau: MauTv | null; onClose: () => void; onDone: (t: TacVu) => void }) {
  const L = useL();
  const m = mau ?? { id: 'tu-dat' as MauId, ten: '', lich: 'ngay' as const, gio: 8 * 60 } as MauTv;
  const [ten, setTen] = useState(mau && !mau.canChuDe ? L(mau.ten) : '');
  const [chuDe, setChuDe] = useState('');
  const [loiNhac, setLoiNhac] = useState('');
  const [lich, setLich] = useState<'ngay' | 'tuan'>(m.lich);
  const [gio, setGio] = useState(hhmm(m.gio));
  const [thu, setThu] = useState(m.thu ?? 1);
  const [dang, setDang] = useState(false);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onClose]);
  const tao = async () => {
    const [h, p] = gio.split(':').map(Number);
    setDang(true);
    try {
      const r = await api.post('/ai/chat/tac-vu', {
        mau: m.id, ten: ten.trim() || undefined, chuDe: chuDe.trim() || undefined, loiNhac: m.id === 'tu-dat' ? loiNhac : undefined,
        lich, gio: h * 60 + p, thu: lich === 'tuan' ? thu : undefined,
      });
      toast.success(L('Đã tạo tác vụ', 'Task created'));
      onDone(r.data.data as TacVu);
    } catch (e) {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? L('Không tạo được tác vụ', 'Could not create the task'));
    } finally { setDang(false); }
  };
  const thieu = (m.canChuDe && !chuDe.trim()) || (m.id === 'tu-dat' && !loiNhac.trim());
  return (
    <div className="ctc-modal-wrap" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ctc-modal ctc-tv-modal" role="dialog" aria-modal="true" aria-label={L('Tác vụ mới', 'New task')}>
        <div className="ctc-modal-head"><b>{mau ? L(mau.ten) : L('Thiết lập thủ công', 'Set up manually')}</b><span style={{ flex: 1 }} /><button type="button" className="ctc-icon-btn" aria-label={L('Đóng', 'Close')} onClick={onClose}><X size={17} /></button></div>
        <div className="ctc-tv-form">
          {mau && <p className="ctc-page-note" style={{ margin: 0 }}>{mau.mota}</p>}
          <label><span>{L('Tên tác vụ', 'Task name')}</span><input value={ten} maxLength={120} onChange={(e) => setTen(e.target.value)} placeholder={mau ? L(mau.ten) : L('Ví dụ: Ôn 10 từ tiếng Nhật mỗi sáng', 'Example: Review 10 Japanese words every morning')} /></label>
          {m.canChuDe && <label><span>{L('Chủ đề', 'Topic')}</span><input value={chuDe} maxLength={200} onChange={(e) => setChuDe(e.target.value)} placeholder={m.goiYChuDe && L(m.goiYChuDe)} autoFocus /></label>}
          {m.id === 'tu-dat' && (
            <label><span>{L('CuongMini cần làm gì mỗi lần chạy?', 'What should CuongMini do each time?')}</span>
              <textarea rows={4} value={loiNhac} maxLength={2000} onChange={(e) => setLoiNhac(e.target.value)} placeholder={L('Ví dụ: Cho mình 10 từ vựng tiếng Nhật N3 kèm cách đọc và ví dụ', 'Example: Give me 10 JLPT N3 words with readings and examples')} autoFocus />
            </label>
          )}
          <div className="ctc-tv-lich">
            <label><span>{L('Lặp lại', 'Repeat')}</span>
              <select className="ctc-select" value={lich} onChange={(e) => setLich(e.target.value as 'ngay' | 'tuan')}><option value="ngay">{L('Hằng ngày', 'Daily')}</option><option value="tuan">{L('Hằng tuần', 'Weekly')}</option></select>
            </label>
            {lich === 'tuan' && (
              <label><span>{L('Vào', 'On')}</span>
                <select className="ctc-select" value={thu} onChange={(e) => setThu(Number(e.target.value))}>{THU.map((t, i) => <option key={i} value={i}>{L(t)}</option>)}</select>
              </label>
            )}
            <label><span>{L('Lúc (giờ VN)', 'At (Vietnam time)')}</span><input type="time" value={gio} onChange={(e) => setGio(e.target.value || '08:00')} /></label>
          </div>
          <p className="ctc-page-note" style={{ margin: 0 }}>{dongLich(L, lich, Number(gio.slice(0, 2)) * 60 + Number(gio.slice(3, 5)), thu)}{L(' · kết quả ghi vào một cuộc trò chuyện riêng · dùng CuongMini 3.11, tính vào hạn mức chat của bạn.', ' · results go to their own chat · uses CuongMini 3.11 and counts toward your chat quota.')}</p>
        </div>
        <div className="ctc-tv-foot">
          <button type="button" className="ctc-btn" onClick={onClose}>{L('Huỷ', 'Cancel')}</button>
          <button type="button" className="ctc-btn" data-primary disabled={thieu || dang} onClick={() => void tao()} data-testid="ctc-tv-tao">
            {dang && <Loader2 size={14} className="animate-spin" />}{L(' Tạo tác vụ', ' Create task')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ScheduledView({ signedIn, onOpenChat }: { signedIn: boolean; onOpenChat: (sessionId: string) => void }) {
  const L = useL();
  const [tab, setTab] = useState<'cua-ban' | 'mau'>('cua-ban');
  const [ds, setDs] = useState<TacVu[] | null>(null);
  const [q, setQ] = useState('');
  const [loc, setLoc] = useState<'tat-ca' | 'bat' | 'tat'>('tat-ca');
  const [sapXep, setSapXep] = useState<'sap-chay' | 'ten' | 'moi'>('sap-chay');
  const [menuMoi, setMenuMoi] = useState(false);
  const [hop, setHop] = useState<{ mau: MauTv | null } | null>(null);
  const [dangChay, setDangChay] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const tai = useCallback(async () => {
    if (!signedIn) { setDs([]); return; }
    try { const r = await api.get('/ai/chat/tac-vu'); setDs((r.data.data as TacVu[]) ?? []); }
    catch { setDs([]); toast.error(L('Không tải được tác vụ', 'Could not load tasks')); }
  }, [signedIn]);
  useEffect(() => { void tai(); }, [tai]);
  useEffect(() => {
    if (!menuMoi) return;
    const close = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuMoi(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menuMoi]);

  const list = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return (ds ?? [])
      .filter((t) => !kw || `${t.ten} ${t.chuDe ?? ''}`.toLowerCase().includes(kw))
      .filter((t) => loc === 'tat-ca' || (loc === 'bat') === t.bat)
      .sort((a, b) => sapXep === 'ten' ? a.ten.localeCompare(b.ten, 'vi') : sapXep === 'moi' ? 0 : new Date(a.lanToi).getTime() - new Date(b.lanToi).getTime());
  }, [ds, q, loc, sapXep]);

  const moTao = (mau: MauTv | null) => {
    if (!signedIn) { toast.info(L('Đăng nhập để tạo tác vụ', 'Log in to create tasks')); return; }
    setMenuMoi(false);
    setHop({ mau });
  };
  const batTat = async (t: TacVu) => {
    setDs((c) => c?.map((x) => (x.id === t.id ? { ...x, bat: !t.bat } : x)) ?? c);
    try { const r = await api.patch(`/ai/chat/tac-vu/${t.id}`, { bat: !t.bat }); setDs((c) => c?.map((x) => (x.id === t.id ? (r.data.data as TacVu) : x)) ?? c); }
    catch { toast.error(L('Không đổi được', 'Could not change it')); void tai(); }
  };
  const xoa = async (t: TacVu) => {
    if (!window.confirm(L(`Xoá tác vụ "${t.ten}"? Cuộc trò chuyện chứa kết quả vẫn còn.`, `Delete the task "${t.ten}"? The chat with its results stays.`))) return;
    try { await api.delete(`/ai/chat/tac-vu/${t.id}`); setDs((c) => c?.filter((x) => x.id !== t.id) ?? c); }
    catch { toast.error(L('Không xoá được', 'Could not delete')); }
  };
  const chay = async (t: TacVu) => {
    setDangChay(t.id);
    try {
      const r = await api.post(`/ai/chat/tac-vu/${t.id}/chay`, {}, { timeout: 180_000 });
      const moi = r.data.data as TacVu;
      setDs((c) => c?.map((x) => (x.id === t.id ? moi : x)) ?? c);
      toast.success(L('Đã chạy xong', 'Finished'), moi.sessionId ? { action: { label: L('Xem kết quả', 'View result'), onClick: () => onOpenChat(moi.sessionId!) } } : undefined);
    } catch (e) {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message ?? L('Chạy hỏng', 'Run failed'));
      void tai();
    } finally { setDangChay(null); }
  };

  return (
    <div className="ctc-page ctc-page-wide">
      <div className="ctc-page-head">
        <h1>{L('Tác vụ đã lên lịch', 'Scheduled tasks')}</h1>
        <div ref={menuRef} style={{ position: 'relative' }}>
          <button type="button" className="ctc-btn" data-primary onClick={() => setMenuMoi((v) => !v)} aria-haspopup="menu" aria-expanded={menuMoi} data-testid="ctc-tv-moi">
            <Plus size={15} />{L(' Tác vụ mới ', ' New task ')}<ChevronDown size={14} />
          </button>
          {menuMoi && (
            <div className="ctc-menu" style={{ right: 0, top: 'calc(100% + 6px)', minWidth: 250 }} role="menu">
              <button type="button" className="ctc-menu-item" onClick={() => moTao(null)}><PenLine size={15} />{L(' Thiết lập thủ công', ' Set up manually')}</button>
              <div className="ctc-menu-sep" />
              <div className="ctc-menu-label">{L('Từ mẫu', 'From a template')}</div>
              {MAU_TAC_VU.map((m) => (
                <button key={m.id} type="button" className="ctc-menu-item" disabled={!!m.sapCo} onClick={() => moTao(m)}>
                  <m.icon size={15} /> {L(m.ten)}{m.sapCo && <span className="ctc-soon">{L('Sắp có', 'Soon')}</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="ctc-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'cua-ban'} data-on={tab === 'cua-ban'} onClick={() => setTab('cua-ban')}>{L('Của bạn', 'Yours')}{ds && ds.length ? ` (${ds.length})` : ''}</button>
        <button type="button" role="tab" aria-selected={tab === 'mau'} data-on={tab === 'mau'} onClick={() => setTab('mau')}>{L('Mẫu', 'Templates')}</button>
      </div>

      {tab === 'cua-ban' ? (
        <>
          {(ds?.length ?? 0) > 0 && (
            <div className="ctc-toolbar">
              <label className="ctc-page-search ctc-toolbar-search"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Tìm tác vụ…', 'Search tasks…')} /></label>
              <select className="ctc-select" value={loc} onChange={(e) => setLoc(e.target.value as typeof loc)} aria-label={L('Lọc', 'Filter')}><option value="tat-ca">{L('Tất cả', 'All')}</option><option value="bat">{L('Đang bật', 'On')}</option><option value="tat">{L('Đã tắt', 'Off')}</option></select>
              <select className="ctc-select" value={sapXep} onChange={(e) => setSapXep(e.target.value as typeof sapXep)} aria-label={L('Sắp xếp', 'Sort')}><option value="sap-chay">{L('Sắp chạy', 'Next run')}</option><option value="ten">{L('Tên A–Z', 'Name A–Z')}</option><option value="moi">{L('Mới tạo', 'Newest')}</option></select>
            </div>
          )}
          {ds === null ? (
            <div className="ctc-empty-big"><Loader2 className="animate-spin" /></div>
          ) : ds.length === 0 ? (
            <div className="ctc-empty-big">
              <DongHoBamGio />
              <h3>{L('Chưa có tác vụ nào', 'No tasks yet')}</h3>
              <p>{L('Để CuongMini tự làm việc theo lịch: tóm tắt tin mỗi sáng, theo dõi một chủ đề, tổng kết tuần học. Kết quả nằm sẵn trong một cuộc trò chuyện.', 'Let CuongMini work on a schedule: a morning news digest, tracking a topic, a weekly study review. Results wait for you in a chat.')}</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                <button type="button" className="ctc-btn" data-primary onClick={() => moTao(null)}><PenLine size={14} />{L(' Thiết lập thủ công', ' Set up manually')}</button>
                <button type="button" className="ctc-btn" onClick={() => setTab('mau')}>{L('Xem mẫu', 'Browse templates')}</button>
              </div>
            </div>
          ) : (
            <div className="ctc-tv-list">
              {list.map((t) => {
                const mau = MAU_TAC_VU.find((m) => m.id === t.mau);
                const Ic = mau?.icon ?? CalendarClock;
                return (
                  <div key={t.id} className="ctc-tv-row" data-off={!t.bat}>
                    <span className="ctc-the-ic" data-mau={mau?.mau ?? 'slate'}><Ic size={18} /></span>
                    <div className="ctc-tv-info">
                      <b>{t.ten}</b>
                      <small>
                        {dongLich(L, t.lich, t.gio, t.thu)}
                        {t.bat ? L(` · lần tới ${new Date(t.lanToi).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}`, ` · next ${new Date(t.lanToi).toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}`) : L(' · đang tắt', ' · off')}
                        {t.lanCuoi && L(` · chạy ${tuongDoi(L, new Date(t.lanCuoi).getTime())}`, ` · ran ${tuongDoi(L, new Date(t.lanCuoi).getTime())}`)}
                      </small>
                      {t.loiCuoi && <small className="ctc-tv-loi">{L('Lần trước hỏng: ', 'Last run failed: ')}{t.loiCuoi}</small>}
                    </div>
                    {t.sessionId && <button type="button" className="ctc-btn" onClick={() => onOpenChat(t.sessionId!)}><MessageSquare size={14} />{L(' Kết quả', ' Result')}</button>}
                    <button type="button" className="ctc-icon-btn" title={L('Chạy ngay', 'Run now')} aria-label={L('Chạy ngay', 'Run now')} disabled={dangChay === t.id} onClick={() => void chay(t)}>
                      {dangChay === t.id ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
                    </button>
                    <button type="button" role="switch" aria-checked={t.bat} aria-label={t.bat ? L('Tắt tác vụ', 'Turn task off') : L('Bật tác vụ', 'Turn task on')} className="ctc-switch" data-on={t.bat} onClick={() => void batTat(t)}><span /></button>
                    <button type="button" className="ctc-icon-btn" title={L('Xoá', 'Delete')} aria-label={L('Xoá', 'Delete')} onClick={() => void xoa(t)}><Trash2 size={16} /></button>
                  </div>
                );
              })}
              {list.length === 0 && <p className="ctc-page-note">{L('Không có tác vụ khớp.', 'No matching tasks.')}</p>}
            </div>
          )}
        </>
      ) : (
        <div className="ctc-the-grid">
          {MAU_TAC_VU.map((m) => (
            <div key={m.id} className="ctc-the" data-soon={!!m.sapCo}>
              <div className="ctc-the-top">
                <span className="ctc-the-ic" data-mau={m.mau}><m.icon size={20} /></span>
                {m.sapCo && <span className="ctc-soon">{L('Sắp có', 'Soon')}</span>}
              </div>
              <b>{L(m.ten)}</b>
              <p>{L(m.mota)}</p>
              <div className="ctc-tv-sched"><CalendarClock size={13} /> {dongLich(L, m.lich, m.gio, m.thu)}</div>
              <div className="ctc-the-foot">
                <small>{L(m.sapCo ?? 'CuongThai')}</small>
                <button type="button" className="ctc-btn" disabled={!!m.sapCo} onClick={() => moTao(m)}>{L('Dùng mẫu', 'Use template')}</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {hop && <HopTao mau={hop.mau} onClose={() => setHop(null)} onDone={(t) => { setHop(null); setDs((c) => [t, ...(c ?? [])]); setTab('cua-ban'); }} />}
    </div>
  );
}
