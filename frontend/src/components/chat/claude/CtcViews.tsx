'use client';

/**
 * Các màn của thanh bên /chat (11/11/2026) — hiện ở cột chính thay cho hội thoại:
 *   Tất cả cuộc trò chuyện · Dự án (= thư mục chat của máy chủ) · một Dự án · Artifacts · Tác vụ đã lên lịch ·
 *   Tùy chỉnh · và hộp Tìm kiếm nổi.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, Check, Code2, Copy, Eraser, ExternalLink, FolderKanban, FolderPlus, Github, Globe,
  Image as ImageIcon, KanbanSquare, Languages, ListChecks, MessageSquare, Mic, MonitorDown, PenLine, Plug, Plus, Puzzle,
  Search, Sigma, Sparkle, TerminalSquare, Trash2, Workflow, X,
} from 'lucide-react';
import { toast } from 'sonner';
import type { ChatFolder, ChatMessage } from '@/types';
import ChatMarkdown from '../ChatMarkdown';
import { CuongMiniPanda } from './CuongMiniPanda';
import { CtcModelPicker } from './CtcComposer';
import { useCtcPrefs } from './ctcPrefs';
import { KET_NOI, KY_NANG, PLUGIN, type KyNangThe, type MauThe } from './ctcCatalog';
import type { SessionRow } from './CtcSidebar';
import { useL, type HamL } from '@/components/chat/useL';

const thoiGian = (s: SessionRow) => new Date(s.updatedAt ?? s.createdAt).getTime();

export function tuongDoi(L: HamL, ms: number): string {
  const d = Date.now() - ms;
  const m = Math.round(d / 60_000);
  if (m < 1) return L('vừa xong', 'just now');
  if (m < 60) return L(`${m} phút trước`, `${m} min ago`);
  const h = Math.round(m / 60);
  if (h < 24) return L(`${h} giờ trước`, `${h} h ago`);
  const n = Math.round(h / 24);
  if (n < 30) return L(`${n} ngày trước`, n === 1 ? 'yesterday' : `${n} days ago`);
  return new Date(ms).toLocaleDateString(L('vi-VN', 'en-GB'));
}

function Trong({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="ctc-empty-big">
      <CuongMiniPanda size={84} />
      <h3>{title}</h3>
      {children}
    </div>
  );
}

function DongPhien({ s, onOpen }: { s: SessionRow; onOpen: () => void }) {
  const L = useL();
  return (
    <button type="button" className="ctc-list-row" onClick={onOpen}>
      <span className="ctc-list-title">{s.title || L('Cuộc trò chuyện mới', 'New chat')}</span>
      <span className="ctc-list-meta">{L('Tin nhắn cuối ', 'Last message ')}{tuongDoi(L, thoiGian(s))}</span>
    </button>
  );
}

/* ═══ Tất cả cuộc trò chuyện ═══════════════════════════════════════════════ */
export function RecentsView({
  sessions, onOpen, onNew, onDeleteMany, onCleanEmpty, signedIn,
}: {
  sessions: SessionRow[];
  onOpen: (id: string) => void;
  onNew: () => void;
  onDeleteMany: (ids: string[]) => Promise<void> | void;
  onCleanEmpty: () => Promise<void> | void;
  signedIn: boolean;
}) {
  const L = useL();
  const [q, setQ] = useState('');
  const [chon, setChon] = useState<Set<string> | null>(null); // null = không ở chế độ chọn
  const [dangXoa, setDangXoa] = useState(false);
  const list = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return [...sessions].filter((s) => !kw || (s.title || '').toLowerCase().includes(kw)).sort((a, b) => thoiGian(b) - thoiGian(a));
  }, [sessions, q]);
  const tatCaDaChon = !!chon && list.length > 0 && list.every((s) => chon.has(s.sessionId));
  const doiChon = (id: string) => setChon((c) => {
    const n = new Set(c ?? []);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  });

  return (
    <div className="ctc-page">
      <div className="ctc-page-head">
        <h1>{L('Lịch sử trò chuyện', 'Chat history')}</h1>
        <button type="button" className="ctc-btn" data-primary onClick={onNew}><Plus size={15} />{L(' Cuộc trò chuyện mới', ' New chat')}</button>
      </div>
      <label className="ctc-page-search">
        <Search size={16} />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Tìm cuộc trò chuyện…', 'Search chats…')} />
      </label>

      <div className="ctc-recents-bar">
        {chon ? (
          <>
            <label className="ctc-check-all">
              <input type="checkbox" checked={tatCaDaChon} onChange={() => setChon(tatCaDaChon ? new Set() : new Set(list.map((s) => s.sessionId)))} />
              <span>{chon.size > 0 ? L(`Đã chọn ${chon.size}`, `${chon.size} selected`) : L('Chọn tất cả', 'Select all')}</span>
            </label>
            <span style={{ flex: 1 }} />
            <button type="button" className="ctc-btn" onClick={() => setChon(null)}>{L('Huỷ', 'Cancel')}</button>
            <button
              type="button"
              className="ctc-btn"
              data-danger
              disabled={chon.size === 0 || dangXoa}
              data-testid="ctc-bulk-delete"
              onClick={async () => {
                if (!window.confirm(L(`Xoá ${chon.size} cuộc trò chuyện? Không khôi phục được.`, `Delete ${chon.size} chats? This cannot be undone.`))) return;
                setDangXoa(true);
                try { await onDeleteMany([...chon]); setChon(null); } finally { setDangXoa(false); }
              }}
            >
              <Trash2 size={14} />{L(' Xoá', ' Delete')}{chon.size ? ` (${chon.size})` : ''}
            </button>
          </>
        ) : (
          <>
            <span className="ctc-page-note" style={{ margin: 0, flex: 1 }}>{L('Bạn có ', 'You have ')}{sessions.length}{L(' cuộc trò chuyện với CuongMini', ' chats with CuongMini')}</span>
            {signedIn && (
              <button type="button" className="ctc-btn" onClick={() => void onCleanEmpty()} title={L('Xoá các cuộc chưa có tin nhắn nào', 'Delete chats that have no messages')}>
                <Eraser size={14} />{L(' Xoá các cuộc trò chuyện trống', ' Delete empty chats')}
              </button>
            )}
            {sessions.length > 0 && <button type="button" className="ctc-btn" onClick={() => setChon(new Set())} data-testid="ctc-select-mode"><ListChecks size={14} />{L(' Chọn', ' Select')}</button>}
          </>
        )}
      </div>

      <div className="ctc-list">
        {list.map((s) => (chon ? (
          <label key={s.sessionId} className="ctc-list-row ctc-list-check" data-on={chon.has(s.sessionId)}>
            <input type="checkbox" checked={chon.has(s.sessionId)} onChange={() => doiChon(s.sessionId)} />
            <span style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span className="ctc-list-title">{s.title || L('Cuộc trò chuyện mới', 'New chat')}</span>
              <span className="ctc-list-meta">{L('Tin nhắn cuối ', 'Last message ')}{tuongDoi(L, thoiGian(s))}</span>
            </span>
          </label>
        ) : <DongPhien key={s.sessionId} s={s} onOpen={() => onOpen(s.sessionId)} />))}
        {list.length === 0 && <Trong title={q ? L('Không tìm thấy cuộc nào', 'No chats found') : L('Chưa có cuộc trò chuyện nào', 'No chats yet')} />}
      </div>
    </div>
  );
}

/* ═══ Dự án ═════════════════════════════════════════════════════════════════ */
export function ProjectsView({
  folders, signedIn, onOpen, onCreate,
}: { folders: ChatFolder[]; signedIn: boolean; onOpen: (id: string) => void; onCreate: (ten: string) => void }) {
  const L = useL();
  const [q, setQ] = useState('');
  const [taoMoi, setTaoMoi] = useState<string | null>(null);
  const list = folders.filter((f) => !q.trim() || f.ten.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="ctc-page">
      <div className="ctc-page-head">
        <h1>{L('Dự án', 'Projects')}</h1>
        {signedIn && <button type="button" className="ctc-btn" data-primary onClick={() => setTaoMoi('')}><Plus size={15} />{L(' Dự án mới', ' New project')}</button>}
      </div>
      {!signedIn ? (
        <Trong title={L('Đăng nhập để dùng Dự án', 'Log in to use Projects')}>
          <p>{L('Dự án gom các cuộc trò chuyện cùng một việc (một môn học, một đồ án…) để dễ tìm lại.', 'Projects group chats about the same thing (a course, an assignment…) so they are easy to find.')}</p>
        </Trong>
      ) : (
        <>
          {taoMoi !== null && (
            <div className="ctc-new-project">
              <input
                autoFocus
                value={taoMoi}
                maxLength={80}
                placeholder={L('Tên dự án, ví dụ: Đồ án SWP391', 'Project name, e.g. SWP391 project')}
                onChange={(e) => setTaoMoi(e.target.value)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing) return;
                  if (e.key === 'Enter' && taoMoi.trim()) { onCreate(taoMoi.trim()); setTaoMoi(null); }
                  if (e.key === 'Escape') setTaoMoi(null);
                }}
              />
              <button type="button" className="ctc-btn" data-primary disabled={!taoMoi.trim()} onClick={() => { onCreate(taoMoi.trim()); setTaoMoi(null); }}>{L('Tạo', 'Create')}</button>
              <button type="button" className="ctc-btn" onClick={() => setTaoMoi(null)}>{L('Huỷ', 'Cancel')}</button>
            </div>
          )}
          {folders.length > 0 && (
            <label className="ctc-page-search">
              <Search size={16} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Tìm dự án…', 'Search projects…')} />
            </label>
          )}
          <div className="ctc-cards">
            {list.map((f) => (
              <button key={f.id} type="button" className="ctc-card" onClick={() => onOpen(f.id)}>
                <span className="ctc-card-ic" style={f.mau ? { color: f.mau } : undefined}><FolderKanban size={18} /></span>
                <b>{f.ten}</b>
                <small>{f._count?.sessions ?? 0}{L(' cuộc trò chuyện', ' chats')}</small>
              </button>
            ))}
          </div>
          {folders.length === 0 && taoMoi === null && (
            <Trong title={L('Chưa có dự án nào', 'No projects yet')}>
              <p>{L('Tạo một dự án để gom các cuộc trò chuyện cùng chủ đề.', 'Create a project to group chats on the same topic.')}</p>
              <button type="button" className="ctc-btn" data-primary onClick={() => setTaoMoi('')}><FolderPlus size={15} />{L(' Tạo dự án', ' Create project')}</button>
            </Trong>
          )}
        </>
      )}
    </div>
  );
}

export function ProjectView({
  folder, sessions, onBack, onOpen, onStart, onDelete,
}: {
  folder: ChatFolder | undefined;
  sessions: SessionRow[];
  onBack: () => void;
  onOpen: (id: string) => void;
  onStart: () => void;
  onDelete: () => void;
}) {
  const L = useL();
  if (!folder) return <div className="ctc-page"><Trong title={L('Không tìm thấy dự án', 'Project not found')} /></div>;
  const list = sessions.filter((s) => s.folderId === folder.id).sort((a, b) => thoiGian(b) - thoiGian(a));
  return (
    <div className="ctc-page">
      <button type="button" className="ctc-back" onClick={onBack}><ArrowLeft size={15} />{L(' Tất cả dự án', ' All projects')}</button>
      <div className="ctc-page-head">
        <h1><FolderKanban size={26} style={{ color: folder.mau || 'var(--ctc-accent)', flexShrink: 0 }} /><span>{folder.ten}</span></h1>
        <button
          type="button"
          className="ctc-icon-btn"
          title={L('Xoá dự án', 'Delete project')}
          aria-label={L('Xoá dự án', 'Delete project')}
          onClick={() => { if (window.confirm(L(`Xoá dự án "${folder.ten}"? Các cuộc trò chuyện bên trong vẫn còn.`, `Delete the project "${folder.ten}"? Its chats will stay.`))) onDelete(); }}
        >
          <Trash2 size={17} />
        </button>
      </div>
      <button type="button" className="ctc-start-in-project" onClick={onStart}>
        <Plus size={16} />{L(' Bắt đầu cuộc trò chuyện mới trong dự án này', ' Start a new chat in this project')}
      </button>
      <div className="ctc-list">
        {list.map((s) => <DongPhien key={s.sessionId} s={s} onOpen={() => onOpen(s.sessionId)} />)}
        {list.length === 0 && <p className="ctc-page-note">{L('Dự án này chưa có cuộc trò chuyện nào.', 'This project has no chats yet.')}</p>}
      </div>
    </div>
  );
}

/* ═══ Artifacts ═════════════════════════════════════════════════════════════
   Khối code / sơ đồ CuongMini đã viết trong các cuộc trò chuyện đang có ở máy này (đọc từ kho tin nhắn của trang). */
interface Artifact { key: string; lang: string; code: string; sessionId: string; title: string; at: number }

const RE_KHOI = /```([\w+#.-]*)[^\n]*\n([\s\S]*?)```/g;

export function trichArtifacts(messages: Record<string, ChatMessage[]>, sessions: SessionRow[], chuaTen = 'Cuộc trò chuyện'): Artifact[] {
  const ten = new Map(sessions.map((s) => [s.sessionId, s.title || chuaTen]));
  const out: Artifact[] = [];
  for (const [sid, msgs] of Object.entries(messages)) {
    msgs.forEach((m, i) => {
      if (m.role !== 'assistant' || !m.content) return;
      let k = 0;
      for (const r of m.content.matchAll(RE_KHOI)) {
        const code = r[2].replace(/\s+$/, '');
        const lang = (r[1] || 'text').toLowerCase();
        const laHinh = lang === 'svg' || lang === 'mermaid';
        if (!laHinh && code.split('\n').length < 4) continue; // vài dòng lệnh lẻ không phải "artifact"
        out.push({ key: `${sid}:${i}:${k++}`, lang, code, sessionId: sid, title: ten.get(sid) ?? chuaTen, at: new Date(m.createdAt).getTime() });
      }
    });
  }
  return out.sort((a, b) => b.at - a.at);
}

export function ArtifactsView({
  messages, sessions, onOpenChat,
}: { messages: Record<string, ChatMessage[]>; sessions: SessionRow[]; onOpenChat: (id: string) => void }) {
  const L = useL();
  const chuaTen = L('Cuộc trò chuyện', 'Chat');
  const all = useMemo(() => trichArtifacts(messages, sessions, chuaTen), [messages, sessions, chuaTen]);
  const [q, setQ] = useState('');
  const [mo, setMo] = useState<Artifact | null>(null);
  const list = all.filter((a) => !q.trim() || `${a.title} ${a.lang} ${a.code}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="ctc-page ctc-page-wide">
      <div className="ctc-page-head"><h1>Artifacts</h1></div>
      <p className="ctc-page-note">{L('Code và sơ đồ CuongMini đã viết cho bạn trong các cuộc trò chuyện đã mở trên máy này.', 'Code and diagrams CuongMini wrote for you, from chats opened on this device.')}</p>
      {all.length > 0 && (
        <label className="ctc-page-search">
          <Search size={16} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Tìm theo tên, ngôn ngữ, nội dung…', 'Search by name, language or content…')} />
        </label>
      )}
      <div className="ctc-cards ctc-art-grid">
        {list.map((a) => (
          <button key={a.key} type="button" className="ctc-art" onClick={() => setMo(a)}>
            <pre className="ctc-art-pre">{a.code.split('\n').slice(0, 9).join('\n')}</pre>
            <span className="ctc-art-foot">
              <span className="ctc-art-lang">{a.lang === 'svg' || a.lang === 'mermaid' ? <Workflow size={12} /> : <Code2 size={12} />} {a.lang}</span>
              <b>{a.title}</b>
              <small>{tuongDoi(L, a.at)}</small>
            </span>
          </button>
        ))}
      </div>
      {all.length === 0 && (
        <Trong title={L('Chưa có artifact nào', 'No artifacts yet')}>
          <p>{L('Nhờ CuongMini viết code, dựng sơ đồ hay một đoạn SQL — chúng sẽ được gom về đây.', 'Ask CuongMini for code, a diagram or some SQL and it will show up here.')}</p>
        </Trong>
      )}
      {mo && <ArtifactDialog a={mo} onClose={() => setMo(null)} onOpenChat={() => { setMo(null); onOpenChat(mo.sessionId); }} />}
    </div>
  );
}

function ArtifactDialog({ a, onClose, onOpenChat }: { a: Artifact; onClose: () => void; onOpenChat: () => void }) {
  const L = useL();
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onClose]);
  return (
    <div className="ctc-modal-wrap" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ctc-modal ctc-modal-lg" role="dialog" aria-modal="true" aria-label={a.title}>
        <div className="ctc-modal-head">
          <b>{a.title}</b>
          <span className="ctc-art-lang">{a.lang}</span>
          <span style={{ flex: 1 }} />
          <button type="button" className="ctc-btn" onClick={async () => {
            try { await navigator.clipboard.writeText(a.code); setOk(true); setTimeout(() => setOk(false), 1600); } catch { toast.error(L('Không chép được', 'Could not copy')); }
          }}>{ok ? <Check size={14} /> : <Copy size={14} />} {ok ? L('Đã chép', 'Copied') : L('Chép', 'Copy')}</button>
          <button type="button" className="ctc-btn" onClick={onOpenChat}><MessageSquare size={14} />{L(' Mở cuộc trò chuyện', ' Open chat')}</button>
          <button type="button" className="ctc-icon-btn" aria-label={L('Đóng', 'Close')} onClick={onClose}><X size={17} /></button>
        </div>
        <div className="ctc-modal-body ctc-prose">
          <ChatMarkdown content={'```' + a.lang + '\n' + a.code + '\n```'} />
        </div>
      </div>
    </div>
  );
}

/* ═══ Tùy chỉnh ═════════════════════════════════════════════════════════════
   Bố cục theo claude.ai/customize: tab Skills · Trình kết nối · Plugin (+ Cài đặt trả lời), "Của bạn | Khám phá",
   tìm · lọc · sắp xếp · "+ Thêm", banner nổi bật, "Dành cho bạn", "Skills mới". Danh mục: ctcCatalog.ts (chỉ đồ thật). */
function Cong({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className="ctc-switch" data-on={on} onClick={() => onChange(!on)}>
      <span />
    </button>
  );
}

const ICON_THE: Record<string, typeof Code2> = {
  code: Code2, sigma: Sigma, image: ImageIcon, languages: Languages, pen: PenLine, workflow: Workflow, terminal: TerminalSquare,
  mic: Mic, globe: Globe, github: Github, kanban: KanbanSquare, desktop: MonitorDown, vscode: Code2,
};

function IconThe({ icon, mau, size = 20 }: { icon: string; mau: MauThe; size?: number }) {
  if (icon === 'japan') return <span className="ctc-the-ic" data-mau={mau} style={{ fontSize: size * 0.8, fontWeight: 700 }}>あ</span>;
  const I = ICON_THE[icon] ?? Code2;
  return <span className="ctc-the-ic" data-mau={mau}><I size={size} /></span>;
}

type TabTc = 'skills' | 'ket-noi' | 'plugin' | 'cai-dat';

export function CustomizeView({ isPro, onTry, onOpenCode }: { isPro: boolean; onTry: (skillId: string, viDu: string) => void; onOpenCode: () => void }) {
  const L = useL();
  const p = useCtcPrefs();
  const [tab, setTab] = useState<TabTc>('skills');
  const [pham, setPham] = useState<'cua-ban' | 'kham-pha'>('kham-pha');
  const [q, setQ] = useState('');
  const [loc, setLoc] = useState<'tat-ca' | 'ky-nang' | 'cong-cu'>('tat-ca');
  const [sapXep, setSapXep] = useState<'noi-bat' | 'ten'>('noi-bat');
  const [themMo, setThemMo] = useState(false);
  const [moiDayDu, setMoiDayDu] = useState(false);
  const [ten, setTen] = useState(p.tenGoi);
  const hen = useRef<ReturnType<typeof setTimeout>>(undefined);
  const themRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!themMo) return;
    const close = (e: MouseEvent) => { if (themRef.current && !themRef.current.contains(e.target as Node)) setThemMo(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [themMo]);

  // Công cụ luôn bật (không thêm/bớt được); kỹ năng của máy chủ thì thêm vào "Của bạn".
  const daCo = (k: KyNangThe) => k.loai === 'cong-cu' || p.kyNangBat.includes(k.id);
  const batTat = (k: KyNangThe) => {
    if (k.loai === 'cong-cu') return;
    p.set({ kyNangBat: p.kyNangBat.includes(k.id) ? p.kyNangBat.filter((x) => x !== k.id) : [...p.kyNangBat, k.id] });
  };

  const kw = q.trim().toLowerCase();
  const khop = (t: string) => !kw || t.toLowerCase().includes(kw);
  const skills = KY_NANG
    .filter((k) => (pham === 'cua-ban' ? daCo(k) : true))
    .filter((k) => loc === 'tat-ca' || k.loai === loc)
    .filter((k) => khop(`${L(k.ten)} ${L(k.mota)}`))
    .sort((a, b) => (sapXep === 'ten' ? L(a.ten).localeCompare(L(b.ten), 'vi') : 0));
  const moi = KY_NANG.filter((k) => k.moi);

  const theSkill = (k: KyNangThe) => (
    <div key={k.id} className="ctc-the">
      <div className="ctc-the-top">
        <IconThe icon={k.icon} mau={k.mau} />
        <button
          type="button"
          className="ctc-the-add"
          data-on={daCo(k)}
          disabled={k.loai === 'cong-cu'}
          onClick={() => batTat(k)}
          aria-label={daCo(k) ? L(`Bỏ ${k.ten} khỏi của bạn`, `Remove ${L(k.ten)} from yours`) : L(`Thêm ${k.ten}`, `Add ${L(k.ten)}`)}
          title={k.loai === 'cong-cu' ? L('Luôn bật', 'Always on') : daCo(k) ? L('Đã thêm — bấm để bỏ', 'Added — click to remove') : L('Thêm vào của bạn', 'Add to yours')}
        >
          {daCo(k) ? <Check size={15} /> : <Plus size={15} />}
        </button>
      </div>
      <b>{L(k.ten)}{k.canPro && <span className="ctc-lock">Pro</span>}</b>
      <p>{L(k.mota)}</p>
      <div className="ctc-the-foot">
        <small>CuongThai · {k.loai === 'cong-cu' ? L('Công cụ', 'Tools') : L('Kỹ năng', 'Skills')}</small>
        {k.viDu && (
          <button type="button" className="ctc-btn" onClick={() => onTry(k.id, L(k.viDu))} disabled={k.canPro && !isPro}>
            {L('Dùng thử', 'Try it')}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="ctc-page ctc-page-wide">
      <div className="ctc-page-head">
        <h1>{L('Tùy chỉnh', 'Customize')}</h1>
        <div ref={themRef} style={{ position: 'relative' }}>
          <button type="button" className="ctc-btn" data-primary onClick={() => setThemMo((v) => !v)}><Plus size={15} />{L(' Thêm', ' Add')}</button>
          {themMo && (
            <div className="ctc-menu" style={{ right: 0, top: 'calc(100% + 6px)', minWidth: 220 }} role="menu">
              <button type="button" className="ctc-menu-item" onClick={() => { setThemMo(false); setTab('skills'); setPham('kham-pha'); }}><Sparkle size={15} />{L(' Thêm kỹ năng', ' Add a skill')}</button>
              <button type="button" className="ctc-menu-item" onClick={() => { setThemMo(false); setTab('ket-noi'); }}><Plug size={15} />{L(' Thêm trình kết nối', ' Add a connector')}</button>
              <button type="button" className="ctc-menu-item" onClick={() => { setThemMo(false); setTab('plugin'); }}><Puzzle size={15} />{L(' Thêm plugin', ' Add a plugin')}</button>
            </div>
          )}
        </div>
      </div>

      <div className="ctc-tabs" role="tablist">
        {([['skills', 'Skills'], ['ket-noi', L('Trình kết nối', 'Connectors')], ['plugin', 'Plugin'], ['cai-dat', L('Cài đặt trả lời', 'Answer settings')]] as const).map(([v, l]) => (
          <button key={v} type="button" role="tab" aria-selected={tab === v} data-on={tab === v} onClick={() => setTab(v)}>{l}</button>
        ))}
      </div>

      {tab === 'skills' && (
        <>
          <div className="ctc-toolbar">
            <div className="ctc-seg" role="radiogroup" aria-label={L('Phạm vi', 'Scope')}>
              <button type="button" role="radio" aria-checked={pham === 'cua-ban'} data-on={pham === 'cua-ban'} onClick={() => setPham('cua-ban')}>{L('Của bạn', 'Yours')}</button>
              <button type="button" role="radio" aria-checked={pham === 'kham-pha'} data-on={pham === 'kham-pha'} onClick={() => setPham('kham-pha')}>{L('Khám phá', 'Discover')}</button>
            </div>
            <label className="ctc-page-search ctc-toolbar-search">
              <Search size={15} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Tìm kỹ năng…', 'Search skills…')} />
            </label>
            <select className="ctc-select" value={loc} onChange={(e) => setLoc(e.target.value as typeof loc)} aria-label={L('Lọc', 'Filter')}>
              <option value="tat-ca">{L('Tất cả', 'All')}</option>
              <option value="ky-nang">{L('Kỹ năng', 'Skills')}</option>
              <option value="cong-cu">{L('Công cụ', 'Tools')}</option>
            </select>
            <select className="ctc-select" value={sapXep} onChange={(e) => setSapXep(e.target.value as typeof sapXep)} aria-label={L('Sắp xếp', 'Sort')}>
              <option value="noi-bat">{L('Nổi bật', 'Featured')}</option>
              <option value="ten">{L('Tên A–Z', 'Name A–Z')}</option>
            </select>
          </div>

          {pham === 'kham-pha' && !kw && loc === 'tat-ca' && (
            <div className="ctc-banner">
              <div className="ctc-banner-text">
                <span className="ctc-banner-tag">{L('Nổi bật', 'Featured')}</span>
                <h2>{L('Học ngoại ngữ cùng CuongMini', 'Learn languages with CuongMini')}</h2>
                <p>{L('Gia sư tiếng Anh và tiếng Nhật: giải thích bằng tiếng Việt, ví dụ chuẩn bản xứ, sửa từng lỗi trong câu bạn viết.', 'English and Japanese tutors with native-level examples, explanations in Vietnamese, and a fix for every mistake in your sentences.')}</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="ctc-btn" data-primary onClick={() => onTry('tieng-nhat', L(KY_NANG.find((k) => k.id === 'tieng-nhat')!.viDu))}>{L('Dùng thử tiếng Nhật', 'Try Japanese')}</button>
                  <button type="button" className="ctc-btn" onClick={() => onTry('tieng-anh', L(KY_NANG.find((k) => k.id === 'tieng-anh')!.viDu))}>{L('Tiếng Anh', 'English')}</button>
                </div>
              </div>
              <CuongMiniPanda size={118} className="ctc-banner-panda" />
            </div>
          )}

          <h3 className="ctc-sec-title">{pham === 'cua-ban' ? L('Kỹ năng của bạn', 'Your skills') : L('Dành cho bạn', 'For you')}</h3>
          {skills.length > 0
            ? <div className="ctc-the-grid">{skills.map(theSkill)}</div>
            : <p className="ctc-page-note">{pham === 'cua-ban' ? L('Bạn chưa thêm kỹ năng nào — sang Khám phá để thêm.', 'You have not added any skills yet. Find some in Discover.') : L('Không có kỹ năng khớp.', 'No matching skills.')}</p>}

          {pham === 'kham-pha' && !kw && moi.length > 0 && (
            <>
              <div className="ctc-sec-row">
                <h3 className="ctc-sec-title" style={{ margin: 0 }}>{L('Skills mới', 'New skills')}</h3>
                {moi.length > 2 && <button type="button" className="ctc-link" onClick={() => setMoiDayDu((v) => !v)}>{moiDayDu ? L('Thu gọn', 'Collapse') : L('Hiển thị tất cả', 'Show all')}</button>}
              </div>
              <div className="ctc-the-grid">{(moiDayDu ? moi : moi.slice(0, 2)).map(theSkill)}</div>
            </>
          )}
          <p className="ctc-page-note" style={{ marginTop: 18 }}>
            {L('Kỹ năng đã thêm hiện trong nút ＋ của ô soạn để chọn cho từng câu hỏi. Không chọn thì CuongMini ', 'Added skills appear under the ＋ button in the message box, to pick per question. If you pick none, CuongMini ')}{p.kyNangTuDong ? L('tự nhận kỹ năng hợp với câu hỏi', 'picks the skill that fits the question') : L('trả lời bình thường (tự nhận đang tắt ở Cài đặt trả lời)', 'answers normally (auto-pick is off in Answer settings)')}.
          </p>
        </>
      )}

      {tab === 'ket-noi' && (
        <>
          <h3 className="ctc-sec-title">{L('Trình kết nối', 'Connectors')}</h3>
          <div className="ctc-the-grid">
            {KET_NOI.map((k) => (
              <div key={k.id} className="ctc-the">
                <div className="ctc-the-top">
                  <IconThe icon={k.icon} mau={k.mau} />
                  {k.kieu === 'cong-tac' && <Cong on={p.timWeb} onChange={(v) => p.set({ timWeb: v })} label={L(k.ten)} />}
                </div>
                <b>{L(k.ten)}</b>
                <p>{L(k.mota)}</p>
                <div className="ctc-the-foot">
                  <small>{L(k.ghiChu ?? 'CuongThai')}</small>
                  {k.kieu === 'lien-ket' && (k.href === '#code'
                    ? <button type="button" className="ctc-btn" onClick={onOpenCode}>{k.nhanNut && L(k.nhanNut)}</button>
                    : <a className="ctc-btn" href={k.href}>{k.nhanNut && L(k.nhanNut)} <ExternalLink size={13} /></a>)}
                </div>
              </div>
            ))}
          </div>
          <p className="ctc-page-note" style={{ marginTop: 18 }}>{L('Google Drive, Gmail, Lịch: sắp có.', 'Google Drive, Gmail, Calendar: coming soon.')}</p>
        </>
      )}

      {tab === 'plugin' && (
        <>
          <h3 className="ctc-sec-title">{L('Plugin & ứng dụng', 'Plugins & apps')}</h3>
          <div className="ctc-the-grid">
            {PLUGIN.map((k) => (
              <div key={k.id} className="ctc-the">
                <div className="ctc-the-top"><IconThe icon={k.icon} mau={k.mau} /></div>
                <b>{L(k.ten)}</b>
                <p>{L(k.mota)}</p>
                <div className="ctc-the-foot">
                  <small>CuongThai</small>
                  <a className="ctc-btn" href={k.href}>{k.nhanNut && L(k.nhanNut)} <ExternalLink size={13} /></a>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'cai-dat' && (
        <>
          <p className="ctc-page-note">{L('Thiết đặt lưu trên trình duyệt này và áp cho mọi cuộc trò chuyện mới.', 'These settings are saved in this browser and apply to every new chat.')}</p>
          <section className="ctc-set">
            <div className="ctc-set-row">
              <div><b>{L('CuongMini nên gọi bạn là gì?', 'What should CuongMini call you?')}</b><small>{L('Dùng trong lời chào trên màn hình.', 'Used in the on-screen greeting.')}</small></div>
              <input
                className="ctc-set-input"
                value={ten}
                maxLength={40}
                placeholder={L('Để trống = tên tài khoản', 'Blank = account name')}
                onChange={(e) => {
                  setTen(e.target.value);
                  clearTimeout(hen.current);
                  const v = e.target.value.trim();
                  hen.current = setTimeout(() => p.set({ tenGoi: v }), 300);
                }}
              />
            </div>
            <div className="ctc-set-row">
              <div><b>{L('Ngôn ngữ trả lời', 'Answer language')}</b><small>{L('Tự động = trả lời theo ngôn ngữ bạn hỏi.', 'Auto = answers in the language you ask in.')}</small></div>
              <div className="ctc-seg" role="radiogroup" aria-label={L('Ngôn ngữ trả lời', 'Answer language')}>
                {([['auto', L('Tự động', 'Auto')], ['vi', L('Tiếng Việt', 'Vietnamese')], ['en', 'English']] as const).map(([v, l]) => (
                  <button key={v} type="button" role="radio" aria-checked={p.ngonNgu === v} data-on={p.ngonNgu === v} onClick={() => p.set({ ngonNgu: v })}>{l}</button>
                ))}
              </div>
            </div>
            <div className="ctc-set-row">
              <div><b>{L('Tìm trên web', 'Web search')}</b><small>{L('Cho phép CuongMini tìm tin mới khi câu hỏi cần (kèm thẻ nguồn).', 'Lets CuongMini look up recent information when a question needs it (with source cards).')}</small></div>
              <Cong on={p.timWeb} onChange={(v) => p.set({ timWeb: v })} label={L('Tìm trên web', 'Web search')} />
            </div>
            <div className="ctc-set-row">
              <div><b>{L('Kỹ năng tự nhận', 'Auto-pick skills')}</b><small>{L('Không chọn kỹ năng nào thì tự bật cách trả lời hợp việc: code, toán, ảnh, tiếng Anh, tiếng Nhật…', 'When no skill is picked, switches to the right answering style: code, maths, images, English, Japanese…')}</small></div>
              <Cong on={p.kyNangTuDong} onChange={(v) => p.set({ kyNangTuDong: v })} label={L('Kỹ năng tự nhận', 'Auto-pick skills')} />
            </div>
            <div className="ctc-set-row">
              <div><b>{L('Model mặc định', 'Default model')}</b><small>{isPro ? L('Đổi được bất cứ lúc nào ngay dưới ô soạn.', 'You can change it any time under the message box.') : L('Pro, Pro 2 và Max dành cho tài khoản Pro.', 'Pro, Pro 2 and Max are for Pro accounts.')}</small></div>
              <div className="ctc-set-model"><CtcModelPicker isPro={isPro} placement="down" /></div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

/* ═══ Hộp tìm kiếm nổi ═════════════════════════════════════════════════════ */
export function SearchDialog({
  sessions, messages, onClose, onOpen, onNew,
}: {
  sessions: SessionRow[];
  messages: Record<string, ChatMessage[]>;
  onClose: () => void;
  onOpen: (id: string) => void;
  onNew: () => void;
}) {
  const L = useL();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const kq = useMemo(() => {
    const kw = q.trim().toLowerCase();
    const sorted = [...sessions].sort((a, b) => thoiGian(b) - thoiGian(a));
    if (!kw) return sorted.slice(0, 12).map((s) => ({ s, trich: '' }));
    const out: Array<{ s: SessionRow; trich: string }> = [];
    for (const s of sorted) {
      if ((s.title || '').toLowerCase().includes(kw)) { out.push({ s, trich: '' }); continue; }
      const m = (messages[s.sessionId] || []).find((x) => x.content?.toLowerCase().includes(kw));
      if (m) {
        const i = m.content.toLowerCase().indexOf(kw);
        out.push({ s, trich: (i > 30 ? '…' : '') + m.content.slice(Math.max(0, i - 30), i + 70).replace(/\s+/g, ' ') });
      }
      if (out.length >= 30) break;
    }
    return out;
  }, [q, sessions, messages]);
  useEffect(() => { setSel(0); }, [q]);

  return (
    <div className="ctc-modal-wrap" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ctc-modal ctc-search-modal" role="dialog" aria-modal="true" aria-label={L('Tìm kiếm cuộc trò chuyện', 'Search chats')}>
        <label className="ctc-search-head">
          <Search size={18} />
          <input
            autoFocus
            value={q}
            placeholder={L('Tìm kiếm cuộc trò chuyện…', 'Search chats…')}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel((v) => Math.min(v + 1, kq.length)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSel((v) => Math.max(v - 1, 0)); }
              if (e.key === 'Enter') {
                e.preventDefault();
                if (sel === 0) onNew(); else { const r = kq[sel - 1]; if (r) onOpen(r.s.sessionId); }
              }
            }}
          />
          <button type="button" className="ctc-icon-btn" aria-label={L('Đóng', 'Close')} onClick={onClose}><X size={17} /></button>
        </label>
        <div className="ctc-search-list">
          <button type="button" className="ctc-search-item" data-on={sel === 0} onMouseEnter={() => setSel(0)} onClick={onNew}>
            <Plus size={16} /> <span>{L('Cuộc trò chuyện mới', 'New chat')}</span>
          </button>
          {!q.trim() && kq.length > 0 && <div className="ctc-menu-label">{L('Gần đây', 'Recent')}</div>}
          {kq.map(({ s, trich }, i) => (
            <button
              key={s.sessionId}
              type="button"
              className="ctc-search-item"
              data-on={sel === i + 1}
              onMouseEnter={() => setSel(i + 1)}
              onClick={() => onOpen(s.sessionId)}
            >
              <MessageSquare size={16} />
              <span style={{ minWidth: 0, flex: 1 }}>
                <span className="ctc-search-title">{s.title || L('Cuộc trò chuyện mới', 'New chat')}</span>
                {trich && <span className="ctc-search-snip">{trich}</span>}
              </span>
              <small>{tuongDoi(L, thoiGian(s))}</small>
            </button>
          ))}
          {q.trim() && kq.length === 0 && <div className="ctc-empty-side">{L('Không tìm thấy “', 'Nothing found for “')}{q.trim()}”</div>}
        </div>
      </div>
    </div>
  );
}

