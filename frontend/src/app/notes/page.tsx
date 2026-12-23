'use client';

// Notes — personal study workspace (per-user).
// Phase 1: load the Subjects→Chapters→Notes tree, full CRUD from
// the sidebar, and a TipTap editor with debounced auto-save +
// image paste. Two-pane on desktop; the sidebar becomes a drawer
// on mobile. Calm, low-distraction design — no animated bg.

import { useCallback, useEffect, useState, useRef } from 'react';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, NotebookPen, Loader2, Search, Paperclip, X, GraduationCap, FileDown, Sun, Moon, FileText, XCircle, ChevronRight, History, MessageCircle, Link2, Share2, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { toast } from 'sonner';
import { notesApi, noteShareApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import type { NoteSubjectTree, NoteRecent, NoteFull, NoteSubjectFull, NoteTab } from '@/types';
import type { NoteSharedFull, NoteSharedSubjectFull } from '@/lib/api';
import NotesSidebar, { type SidebarReveal } from '@/components/notes/NotesSidebar';
import NotesCommandPalette, { rememberOpenedNote } from '@/components/notes/NotesCommandPalette';
import NotesHome from '@/components/notes/NotesHome';
import NotesNewPageDialog from '@/components/notes/NotesNewPageDialog';
import type { NoteSavePatch } from '@/components/notes/NoteEditor';
import SharedNoteViewer from '@/components/notes/SharedNoteViewer';
import NoteResourcePanel from '@/components/notes/NoteResourcePanel';
import VocabTable from '@/components/notes/VocabTable';
import FlashcardReview from '@/components/notes/FlashcardReview';
import SubjectView from '@/components/notes/SubjectView';
import NotesSearch from '@/components/notes/NotesSearch';
import NotesShareManagerModal from '@/components/notes/NotesShareManagerModal';
import NotesSharedWithMe from '@/components/notes/NotesSharedWithMe';
import DeletedNoteView from '@/components/notes/DeletedNoteView';
import VoVietTayPreview, { laTrangVietTay } from '@/components/notes/VoVietTayPreview';
import NoteVersionHistory from '@/components/notes/NoteVersionHistory';
import NoteCommentsPanel from '@/components/notes/NoteCommentsPanel';
import NoteBacklinksPanel from '@/components/notes/NoteBacklinksPanel';
import NoteAssistantPanel from '@/components/notes/NoteAssistantPanel';
import NoteBreadcrumb, { type BreadcrumbEntry } from '@/components/notes/NoteBreadcrumb';
import NotesHelpPanelHost from '@/components/notes/help/NotesHelpPanel';
import { exportNoteAsPdf } from '@/lib/notesPdf';
import { NotesThemeProvider, useNotesTheme } from '@/components/notes/NotesThemeProvider';
import { Sparkles } from 'lucide-react';
import { DndContext, PointerSensor, useSensor, useSensors, closestCenter, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, useSortable, horizontalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useNgonNguDn } from '@/lib/dichKhu';
import { dn } from '@/components/notes/dn';

// Yjs + Hocuspocus are only needed after a user opens an editable page. Keep
// the collaboration protocol out of the initial Notes navigation bundle.
const NoteRealtimeEditor = dynamic(
  () => import('@/components/notes/NoteRealtimeEditor'),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[320px] items-center justify-center" role="status" aria-label={dn('Đang tải editor cộng tác')}>
        <Loader2 className="h-5 w-5 animate-spin text-teal-500 motion-reduce:animate-none" aria-hidden="true" />
      </div>
    ),
  },
);

export default function NotesPage() {
  useNgonNguDn(); // vẽ lại khi người dùng đổi ngôn ngữ web (chữ lấy qua `dn`)
  // Wrap với theme provider để tất cả component con (sidebar,
  // editor, search, modal, ...) có thể đọc theme qua hook
  // useNotesTheme() và Tailwind utility `dark:` hoạt động
  // đúng nhờ class `dark` được thêm vào root wrapper.
  return (
    <NotesThemeProvider>
      <NotesPageInner />
    </NotesThemeProvider>
  );
}

// ─── Tab Persistence ──────────────────────────────────────────────
const TABS_STORAGE_KEY = 'notes-open-tabs';
const ACTIVE_TAB_KEY = 'notes-active-tab';

// Helper to generate unique tab id
function makeTabId(type: 'note' | 'subject', entityId: number): string {
  return `${type}-${entityId}`;
}

// Load persisted tabs from localStorage
function loadPersistedTabs(): { tabs: NoteTab[]; activeTabId: string | null } {
  if (typeof window === 'undefined') return { tabs: [], activeTabId: null };
  try {
    const raw = window.localStorage.getItem(TABS_STORAGE_KEY);
    const activeTabId = window.localStorage.getItem(ACTIVE_TAB_KEY);
    if (raw) {
      const tabs = JSON.parse(raw);
      if (Array.isArray(tabs) && tabs.length > 0) {
        return { tabs, activeTabId: activeTabId || tabs[0]?.id || null };
      }
    }
  } catch {
    // ignore
  }
  return { tabs: [], activeTabId: null };
}

// Save tabs to localStorage
function saveTabsToStorage(tabs: NoteTab[], activeTabId: string | null) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TABS_STORAGE_KEY, JSON.stringify(tabs));
    if (activeTabId) {
      window.localStorage.setItem(ACTIVE_TAB_KEY, activeTabId);
    } else {
      window.localStorage.removeItem(ACTIVE_TAB_KEY);
    }
  } catch {
    // ignore
  }
}

// A single draggable tab in the tab bar. Only the drag handle (left side)
// receives the dnd-kit listeners to prevent keyboard characters like "_"
// from triggering drag activation. The close button and rest of the tab
// only receive click events.
function SortableTab({
  tab, active, onSwitch, onClose,
}: {
  tab: NoteTab; active: boolean; onSwitch: () => void; onClose: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: tab.id });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };
  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSwitch}
      {...attributes}
      className={`group flex cursor-grab items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap min-w-0 ${
        active
          ? 'bg-teal-100 text-teal-800 dark:bg-teal-500/15 dark:text-teal-100'
          : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.05]'
      }`}
    >
      {/* Drag handle — only this gets the dnd-kit keyboard listeners */}
      <div
        {...listeners}
        className="flex items-center gap-1 shrink-0"
      >
        {tab.type === 'subject' ? (
          tab.emoji ? (
            <span className="text-[13px]">{tab.emoji}</span>
          ) : tab.color ? (
            <span className="h-2 w-2 rounded-full" style={{ background: tab.color }} />
          ) : (
            <span className="text-[13px]">📁</span>
          )
        ) : (
          <FileText className="h-3.5 w-3.5" />
        )}
      </div>
      <span className="truncate max-w-[120px]">{tab.title || dn('Không có tiêu đề')}</span>
      <button
        onClick={(e) => { e.stopPropagation(); onClose(); }}
        onPointerDown={(e) => e.stopPropagation()}
        className="ml-1 flex h-5 w-5 items-center justify-center rounded opacity-0 transition-opacity group-hover:opacity-100 hover:bg-slate-200 dark:hover:bg-white/10"
        aria-label={dn('Đóng tab')}
      >
        <XCircle className="h-3 w-3" />
      </button>
    </div>
  );
}

function NotesPageInner() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { theme, setTheme } = useNotesTheme();

  // Resizable desktop sidebar (Notion-style). Persisted to localStorage.
  const [sidebarWidth, setSidebarWidth] = useState(288);
  /*
   * GẬP CỘT SỔ TAY.
   *
   * Cột này chiếm 288px cố định và trước đây chỉ KÉO RỘNG được, không giấu
   * được. Trong app desktop, cửa sổ đã mất 240px cho thanh bên của app rồi, nên
   * người dùng còn lại rất ít chỗ cho chính nội dung ghi chú — họ gửi ảnh
   * 20/08/2026: "nó che gần hết nội dung và diện tích của các mục bên dưới".
   *
   * Nhớ xuống localStorage: gập rồi mà mở lại thấy nó bung ra là phải gập lại
   * mỗi ngày, đúng kiểu khó chịu mà một nút gập sinh ra để tránh.
   */
  const [sidebarGap, setSidebarGap] = useState(false);
  useEffect(() => {
    try { setSidebarGap(window.localStorage.getItem('notes-sidebar-gap') === '1'); } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    try { window.localStorage.setItem('notes-sidebar-gap', sidebarGap ? '1' : '0'); } catch { /* ignore */ }
  }, [sidebarGap]);
  useEffect(() => {
    const raw = window.localStorage.getItem('notes-sidebar-width');
    if (raw) { const n = parseInt(raw, 10); if (!Number.isNaN(n)) setSidebarWidth(Math.min(560, Math.max(240, n))); }
  }, []);
  useEffect(() => {
    try { window.localStorage.setItem('notes-sidebar-width', String(sidebarWidth)); } catch { /* ignore */ }
  }, [sidebarWidth]);
  const startSidebarResize = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    let startW = 288;
    setSidebarWidth((w) => { startW = w; return w; });
    const onMove = (ev: PointerEvent) => {
      const next = Math.min(560, Math.max(240, startW + (ev.clientX - startX)));
      setSidebarWidth(next);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      document.body.style.userSelect = '';
    };
    document.body.style.userSelect = 'none';
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }, []);
  const [tree, setTree] = useState<NoteSubjectTree[]>([]);
  /** Cây đã về lần đầu — trước đó trang chủ sổ tay không được in "0 môn · 0 trang". */
  const [cayDaTai, setCayDaTai] = useState(false);
  const [recent, setRecent] = useState<NoteRecent[]>([]);
  const [selected, setSelected] = useState<NoteFull | null>(null);
  const [subjectView, setSubjectView] = useState<NoteSubjectFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [resourceOpen, setResourceOpen] = useState(false);
  /** Tìm nâng cao (lọc theo môn/thẻ) — hộp NotesSearch cũ, mở từ bảng lệnh. */
  const [searchOpen, setSearchOpen] = useState(false);
  /** Bảng lệnh ⌘K — lối tìm chính. */
  const [paletteOpen, setPaletteOpen] = useState(false);
  /** Hộp "Trang mới…" (trang chủ, bảng lệnh, trang môn). */
  const [newPageFor, setNewPageFor] = useState<{ subjectId: number; chapterId: number | null } | null | undefined>(undefined);
  /** Yêu cầu thanh bên bung + cuộn tới một môn/chương. */
  const [reveal, setReveal] = useState<SidebarReveal | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [trashAction, setTrashAction] = useState<'restore' | 'delete' | null>(null);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [linksOpen, setLinksOpen] = useState(false);
  /** Trợ lý hỏi–đáp trên toàn bộ ghi chú. Nổi ở góc, không chiếm chỗ của trang. */
  const [troLyOpen, setTroLyOpen] = useState(false);
  const [focusCommentId, setFocusCommentId] = useState<number | null>(null);

  // ─── PART 1: Multi-tab state ──────────────────────────────────
  const [openTabs, setOpenTabs] = useState<NoteTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const tabsRestoredRef = useRef(false);

  // Load persisted tabs on mount (only once)
  useEffect(() => {
    if (!isAuthenticated || tabsRestoredRef.current) return;
    const { tabs, activeTabId: savedActiveTabId } = loadPersistedTabs();
    if (tabs.length > 0) {
      setOpenTabs(tabs);
      setActiveTabId(savedActiveTabId);
      tabsRestoredRef.current = true;
    }
  }, [isAuthenticated]);

  // Persist tabs whenever they change
  useEffect(() => {
    if (!tabsRestoredRef.current || openTabs.length === 0) return;
    saveTabsToStorage(openTabs, activeTabId);
  }, [openTabs, activeTabId]);

  // ─── Tab actions ───────────────────────────────────────────────
  const openTab = useCallback((type: 'note' | 'subject', entityId: number, title: string, emoji?: string | null, color?: string | null) => {
    const tabId = makeTabId(type, entityId);
    setOpenTabs(prev => {
      const existing = prev.find(t => t.id === tabId);
      if (existing) {
        return prev; // Already open
      }
      const newTab: NoteTab = { id: tabId, type, entityId, title, emoji, color };
      const next = [...prev, newTab];
      saveTabsToStorage(next, tabId);
      return next;
    });
    setActiveTabId(tabId);
  }, []);

  const closeTab = useCallback((tabId: string) => {
    setOpenTabs(prev => {
      const idx = prev.findIndex(t => t.id === tabId);
      const next = prev.filter(t => t.id !== tabId);
      // If closing active tab, switch to adjacent tab
      if (activeTabId === tabId && next.length > 0) {
        const newActiveIdx = Math.min(idx, next.length - 1);
        const newActiveTab = next[newActiveIdx];
        setActiveTabId(newActiveTab.id);
        saveTabsToStorage(next, newActiveTab.id);
      } else {
        saveTabsToStorage(next, activeTabId);
      }
      return next;
    });
  }, [activeTabId]);

  const switchToTab = useCallback((tabId: string) => {
    setActiveTabId(tabId);
    saveTabsToStorage(openTabs, tabId);
  }, [openTabs]);

  // Drag-to-reorder the open tabs (dnd-kit, horizontal).
  const tabSensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const handleTabDragEnd = useCallback((e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    setOpenTabs((prev) => {
      const oldIndex = prev.findIndex((t) => t.id === active.id);
      const newIndex = prev.findIndex((t) => t.id === over.id);
      if (oldIndex < 0 || newIndex < 0) return prev;
      const next = arrayMove(prev, oldIndex, newIndex);
      saveTabsToStorage(next, activeTabId);
      return next;
    });
  }, [activeTabId]);

  // When a tab is activated by user, update the view
  const activateTabView = useCallback((tab: NoteTab) => {
    if (tab.type === 'note') {
      selectNote(tab.entityId);
    } else {
      openSubject(tab.entityId);
    }
  }, []);

  // Activate tab view when activeTabId changes
  useEffect(() => {
    if (!activeTabId) return;
    const tab = openTabs.find(t => t.id === activeTabId);
    if (tab) {
      activateTabView(tab);
    }
  }, [activeTabId, openTabs, activateTabView]);
  // Phase 3d: sidebar filter pills. `tree` is the default hierarchical
  // view; the other three flatten the matching notes into a single
  // list (favorites / archive / needs-review) so the user can act
  // on them in bulk without drilling into each subject.
  const [filter, setFilter] = useState<'tree' | 'favorites' | 'archive' | 'needs-review' | 'trash'>('tree');
  const [filteredNotes, setFilteredNotes] = useState<import('@/types').NoteSummary[]>([]);

  // Phase 4: Share modal state
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [sharingSubject, setSharingSubject] = useState<NoteSubjectTree | null>(null);

  // Phase 4: Shared with me state
  const [sharedSubject, setSharedSubject] = useState<NoteSharedSubjectFull | null>(null);
  const [sharedSelectedNote, setSharedSelectedNote] = useState<NoteSharedFull | null>(null);

  const handleOpenShare = useCallback((subject: NoteSubjectTree) => {
    setSharingSubject(subject);
    setShareModalOpen(true);
  }, []);

  // Handle opening a shared subject
  const handleOpenSharedSubject = useCallback(async (subjectId: number) => {
    try {
      const res = await noteShareApi.getReceivedSubject(subjectId);
      setSharedSubject(res.data.data);
      setSelected(null);
      setSubjectView(null);
      setSharedSelectedNote(null);
    } catch {
      toast.error(dn('Không tải được nội dung chia sẻ'));
    }
  }, []);

  // Handle opening a note from shared subject - fetch full content
  const handleOpenSharedNote = useCallback(async (subjectId: number, noteId: number) => {
    try {
      // Load full note content from API
      const res = await noteShareApi.getSharedNote(subjectId, noteId);
      setSharedSelectedNote(res.data.data);
    } catch {
      toast.error(dn('Không tải được nội dung ghi chú'));
    }
  }, []);

  const handleShareChanged = useCallback(() => {
    // Refresh will happen naturally when user interacts
  }, []);

  const refreshTree = useCallback(async () => {
    const res = await notesApi.getTree();
    const data = res.data.data;
    setTree(data.tree);
    setCayDaTai(true);
    setRecent(data.recent);
    return data.tree;
  }, []);

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return; }
    refreshTree().finally(() => setLoading(false));
  }, [isAuthenticated, refreshTree]);

  /* Ghi nhanh (component QuickCapture*, nằm ngoài trang này) lưu xong thì báo
   * bằng sự kiện `ghi-nhanh:da-luu` — nạp lại cây để Hộp thư đếm đúng. */
  useEffect(() => {
    if (!isAuthenticated) return;
    const onSaved = () => { void refreshTree().catch(() => {}); };
    // QuickCapture phát `notes:tai-lai-cay`; giữ cả tên cũ cho chắc.
    window.addEventListener('ghi-nhanh:da-luu', onSaved);
    window.addEventListener('notes:tai-lai-cay', onSaved);
    return () => {
      window.removeEventListener('ghi-nhanh:da-luu', onSaved);
      window.removeEventListener('notes:tai-lai-cay', onSaved);
    };
  }, [isAuthenticated, refreshTree]);

  // Phase 3d: when the user picks a filter pill, fetch the flat
  // list. Cached in state so toggling back to "tree" is instant.
  useEffect(() => {
    if (!isAuthenticated || filter === 'tree') return;
    let cancelled = false;
    (async () => {
      try {
        const res = await notesApi.getFilteredNotes(filter);
        if (!cancelled) setFilteredNotes(res.data.data.notes);
      } catch { if (!cancelled) setFilteredNotes([]); }
    })();
    return () => { cancelled = true; };
  }, [filter, isAuthenticated]);

  // ─── Selection ─────────────────────────────────────────────
  /**
   * Đường dẫn trang cha của ghi chú đang mở.
   *
   * Dùng lại endpoint backlinks — nó VỐN ĐÃ trả `breadcrumb` (xem `ancestorsOf`
   * ở backend), trước nay frontend nhận về rồi chỉ lấy id cha và bỏ cả chuỗi.
   * Không thêm endpoint mới cho thứ đã có sẵn trên đường truyền.
   */
  const [breadcrumb, setBreadcrumb] = useState<BreadcrumbEntry[]>([]);
  useEffect(() => {
    const noteId = selected?.id;
    if (!noteId) { setBreadcrumb([]); return; }
    let alive = true;
    notesApi.getBacklinks(noteId)
      .then((res) => { if (alive) setBreadcrumb(res.data.data.breadcrumb ?? []); })
      .catch(() => { if (alive) setBreadcrumb([]); });
    return () => { alive = false; };
  }, [selected?.id]);

  const selectNote = useCallback(async (id: number) => {
    setDrawerOpen(false);
    setHistoryOpen(false);
    setResourceOpen(false);
    setLinksOpen(false);
    setSubjectView(null);
    setSharedSubject(null); // Close shared subject view
    setSharedSelectedNote(null);
    try {
      const res = await notesApi.getNote(id);
      setSelected(res.data.data);
      // Open in tab
      const note = res.data.data;
      openTab('note', id, note.title);
      rememberOpenedNote(id, note.title);
    } catch { /* note may have been deleted; ignore */ }
  }, [openTab]);

  // Bell notifications deep-link to /notes?note=ID&comment=ID.
  const commentDeepLinkHandled = useRef(false);
  useEffect(() => {
    if (!isAuthenticated || loading || commentDeepLinkHandled.current) return;
    const params = new URLSearchParams(window.location.search);
    const noteId = Number(params.get('note'));
    const sharedSubjectId = Number(params.get('sharedSubject'));
    const sharedNoteId = Number(params.get('sharedNote'));
    const commentId = Number(params.get('comment'));
    const isOwnedLink = Number.isInteger(noteId) && noteId > 0;
    const isSharedLink = Number.isInteger(sharedSubjectId) && sharedSubjectId > 0
      && Number.isInteger(sharedNoteId) && sharedNoteId > 0;
    if (!isOwnedLink && !isSharedLink) return;
    commentDeepLinkHandled.current = true;
    const openTarget = isOwnedLink
      ? selectNote(noteId)
      : handleOpenSharedSubject(sharedSubjectId).then(() => handleOpenSharedNote(sharedSubjectId, sharedNoteId));
    void openTarget.then(() => {
      // Chỉ bật panel bình luận khi link thật sự trỏ tới một bình luận —
      // `?note=ID` trơn (vd từ "Đã lưu vào Hộp thư → Mở") chỉ mở trang.
      const coComment = Number.isInteger(commentId) && commentId > 0;
      setFocusCommentId(coComment ? commentId : null);
      if (coComment) setCommentsOpen(true);
    }).catch(() => {
      // The note may have been deleted or the share revoked since the
      // notification was sent. Land on /notes instead of throwing an
      // unhandled rejection into an otherwise working page.
      toast.error(dn('Không mở được ghi chú từ thông báo'));
    });
  }, [isAuthenticated, loading, selectNote, handleOpenSharedSubject, handleOpenSharedNote]);

  const openSubject = useCallback(async (id: number) => {
    setDrawerOpen(false);
    setSelected(null);
    setSharedSubject(null); // Close shared subject view
    setSharedSelectedNote(null);
    try {
      const res = await notesApi.getSubject(id);
      setSubjectView(res.data.data);
      // Open in tab
      const subject = res.data.data;
      openTab('subject', id, subject.name, subject.emoji, subject.color);
    } catch { /* ignore */ }
  }, [openTab]);

  // Re-fetch the open note (after attachment/link changes) so the
  // resource panel reflects the latest without a full tree refresh.
  const refreshSelected = useCallback(async () => {
    if (!selected) return;
    try { const res = await notesApi.getNote(selected.id); setSelected(res.data.data); } catch { /* ignore */ }
  }, [selected]);

  const refreshSubject = useCallback(async () => {
    if (!subjectView) return;
    try { const res = await notesApi.getSubject(subjectView.id); setSubjectView(res.data.data); } catch { /* ignore */ }
  }, [subjectView]);

  /*
   * ⌘K / Ctrl+K — MỘT chỗ bắt duy nhất, mở bảng lệnh.
   *
   * Trước đây có HAI chỗ cùng bắt tổ hợp này (NoteQuickOpen ở pha capture và
   * một listener ở đây mở NotesSearch) nên một cú bấm mở HAI hộp chồng lên
   * nhau. Bắt ở pha CAPTURE vì TipTap nghe phím trên DOM của nó và nuốt mất.
   */
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopPropagation();
        setSearchOpen(false);
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', h, true);
    return () => window.removeEventListener('keydown', h, true);
  }, []);

  // ─── Mutations (refresh tree after structural changes) ─────
  /*
   * TẠO CÓ TÊN — không còn "Môn học mới" / "Chương mới" / "Ghi chú mới".
   *
   * Bản cũ tạo ngay với tên mặc định rồi mới mở ô đổi tên; bấm hụt hay bấm hai
   * lần là thêm một dòng trùng tên (người dùng có hai trang "Ghi chú mới" trong
   * cùng một môn). Nay thanh bên hỏi tên TRƯỚC (kèm cảnh báo trùng), rồi mới gọi
   * mấy hàm này. Lỗi thì báo và ném lại để ô đặt tên giữ nguyên chữ đã gõ.
   */
  const baoLoiTao = (e: unknown, hong: string) => {
    const chiTiet = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
    toast.error(chiTiet ? `${hong}: ${chiTiet}` : hong);
  };

  const createSubject = useCallback(async (name: string) => {
    try {
      const res = await notesApi.createSubject({ name });
      await refreshTree();
      return res.data.data.id;
    } catch (e) { baoLoiTao(e, dn('Không tạo được môn')); throw e; }
  }, [refreshTree]);

  const createChapter = useCallback(async (subjectId: number, title: string) => {
    try {
      const res = await notesApi.createChapter({ subjectId, title });
      await refreshTree();
      return res.data.data.id;
    } catch (e) { baoLoiTao(e, dn('Không tạo được chương')); throw e; }
  }, [refreshTree]);

  const createNote = useCallback(async (subjectId: number, chapterId: number | null, title: string) => {
    try {
      const res = await notesApi.createNote({ subjectId, chapterId, title });
      await refreshTree();
      void selectNote(res.data.data.id);
      return res.data.data.id;
    } catch (e) { baoLoiTao(e, dn('Không tạo được trang')); throw e; }
  }, [refreshTree, selectNote]);

  /** Chuyển trang sang môn/chương khác (menu ⋯ › Di chuyển tới…, Hộp thư › Sắp xếp). */
  const moveNote = useCallback(async (noteId: number, subjectId: number, chapterId: number | null) => {
    try {
      await notesApi.updateNote(noteId, { subjectId, chapterId });
      const dest = tree.find((s) => s.id === subjectId);
      const ch = chapterId ? dest?.chapters.find((c) => c.id === chapterId) : null;
      toast.success(dn('Đã chuyển tới {0}{1}', dest?.name ?? dn('môn'), ch ? ` › ${ch.title}` : ''));
      setSelected((cur) => (cur && cur.id === noteId ? { ...cur, subjectId, chapterId } : cur));
    } catch (e) {
      baoLoiTao(e, dn('Không chuyển được trang'));
    } finally {
      await refreshTree();
    }
  }, [refreshTree, tree]);

  /** Về trang chủ Sổ tay. */
  const goHome = useCallback(() => {
    setSelected(null);
    setSubjectView(null);
    setSharedSubject(null);
    setSharedSelectedNote(null);
    setActiveTabId(null);
    setFilter('tree');
    setDrawerOpen(false);
  }, []);

  const revealInTree = useCallback((subjectId: number, chapterId: number | null) => {
    setReveal({ subjectId, chapterId, nonce: Date.now() });
    setFilter('tree');
    if (typeof window !== 'undefined' && !window.matchMedia('(min-width: 768px)').matches) setDrawerOpen(true);
    else setSidebarGap(false);
  }, []);

  const openQuickCapture = useCallback(() => {
    // Tính năng Ghi nhanh (component QuickCapture*) lắng nghe sự kiện này.
    window.dispatchEvent(new CustomEvent('ghi-nhanh:mo'));
  }, []);

 const renameSubject = useCallback(async (id: number, name: string) => { await notesApi.updateSubject(id, { name }); await refreshTree(); }, [refreshTree]);
 const renameChapter = useCallback(async (id: number, title: string) => { await notesApi.updateChapter(id, { title }); await refreshTree(); }, [refreshTree]);
 const renameNote = useCallback(async (id: number, title: string) => {
 await notesApi.updateNote(id, { title });
 await refreshTree();
 setSelected((s) => (s && s.id === id ? { ...s, title } : s));
 }, [refreshTree]);

  /*
   * ⚠️ XOÁ KHÔNG ĐƯỢC THẤT BẠI IM LẶNG.
   *
   * Người dùng báo 10/09/2026: "khi tôi xoá tôi phải spam 2 lần nó mới xoá
   * được". Đo trong Chromium: MỘT cú bấm ⇒ đúng MỘT `confirm` ⇒ đúng MỘT lời
   * gọi DELETE. Nên đường bấm không sai; thứ sai là mã cũ KHÔNG có `catch`
   * nào — lời gọi hỏng thì `refreshTree()` phía sau cũng không chạy, màn hình
   * đứng y nguyên, và người dùng chỉ còn cách bấm lại.
   *
   * Nay: hỏng thì NÓI RA, và làm mới cây trong `finally` — vì hai kiểu hỏng
   * hay gặp nhất (mục đã bị xoá ở nơi khác, hoặc đã bị xoá kèm theo cha) đều
   * có nghĩa là cây trên màn hình đang CŨ, đúng lúc cần nạp lại nhất.
   */
  const xoaVaBaoLoi = useCallback(async (viec: () => Promise<unknown>, hong: string) => {
    try {
      await viec();
      return true;
    } catch (e) {
      const chiTiet = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(chiTiet ? `${hong}: ${chiTiet}` : hong);
      return false;
    } finally {
      await refreshTree();
    }
  }, [refreshTree]);

  const delSubject = useCallback(async (id: number) => {
    if (!confirm(dn('Xoá môn học này và toàn bộ chương/ghi chú bên trong?'))) return;
    const ok = await xoaVaBaoLoi(() => notesApi.deleteSubject(id), dn('Không xoá được môn học'));
    if (ok) { setSelected((s) => (s?.subjectId === id ? null : s)); toast.success(dn('Đã xoá môn học')); }
  }, [xoaVaBaoLoi]);

  const delChapter = useCallback(async (id: number) => {
    if (!confirm(dn('Xoá chương này? (ghi chú bên trong sẽ chuyển về môn học)'))) return;
    const ok = await xoaVaBaoLoi(() => notesApi.deleteChapter(id), dn('Không xoá được chương'));
    if (ok) toast.success(dn('Đã xoá chương'));
  }, [xoaVaBaoLoi]);

  const delNote = useCallback(async (id: number) => {
    if (!confirm(dn('Đưa ghi chú này vào Thùng rác? Bạn có thể khôi phục trong 30 ngày.'))) return;
    const ok = await xoaVaBaoLoi(() => notesApi.deleteNote(id), dn('Không xoá được ghi chú'));
    if (!ok) return;
    setSelected((s) => (s?.id === id ? null : s));
    closeTab(makeTabId('note', id)); // tab của ghi chú vừa bỏ không được ở lại (WEB-49)
    if (filter !== 'tree') {
      const res = await notesApi.getFilteredNotes(filter);
      setFilteredNotes(res.data.data.notes);
    }
    toast.success(dn('Đã chuyển ghi chú vào Thùng rác'));
  }, [xoaVaBaoLoi, filter, closeTab]);

 const restoreDeleted = useCallback(async () => {
   if (!selected || !selected.deletedAt || trashAction) return;
   setTrashAction('restore');
   try {
     const res = await notesApi.restoreNote(selected.id);
     setSelected(res.data.data);
     await refreshTree();
     const trash = await notesApi.getFilteredNotes('trash');
     setFilteredNotes(trash.data.data.notes);
     setFilter('tree');
     toast.success(dn('Đã khôi phục ghi chú'));
   } catch { toast.error(dn('Không thể khôi phục ghi chú')); }
   finally { setTrashAction(null); }
 }, [selected, trashAction, refreshTree]);

 const deletePermanently = useCallback(async () => {
   if (!selected || !selected.deletedAt || trashAction) return;
   if (!confirm(dn('Xóa vĩnh viễn ghi chú này? Hành động này không thể hoàn tác.'))) return;
   setTrashAction('delete');
   try {
     const id = selected.id;
     await notesApi.permanentlyDeleteNote(id);
     setSelected(null);
     closeTab(makeTabId('note', id));
     const trash = await notesApi.getFilteredNotes('trash');
     setFilteredNotes(trash.data.data.notes);
     toast.success(dn('Đã xóa vĩnh viễn ghi chú'));
   } catch { toast.error(dn('Không thể xóa vĩnh viễn ghi chú')); }
   finally { setTrashAction(null); }
 }, [selected, trashAction, closeTab]);

 // ─── Reorder (Phase 2.5) ──────────────────────────────────
 // Each reorder callback optimistically applies the new order to
 // local state so the UI snaps to the drop position immediately,
 // then asks the server to persist it. If the server rejects (e.g.
 // 401, network error) we fall back to refreshTree() to restore
 // the canonical order from the DB — the user sees a brief jitter
 // but no data is lost. We do NOT block the UI on the API; the
 // server endpoint is idempotent so a duplicate click is safe.
 const reorderSubjectsCb = useCallback(async (orderedIds: number[]) => {
 // Môn KHÔNG có trong danh sách (vd. 📥 Hộp thư, vẽ ở khối riêng) phải được
 // giữ lại ở cuối — `subjectOrderFromIds` chỉ trả về các id được đưa vào.
 setTree((prev) => {
   const ordered = subjectOrderFromIds(prev, orderedIds);
   return [...ordered, ...prev.filter((s) => !orderedIds.includes(s.id))];
 });
 try {
 await notesApi.reorderSubjects(orderedIds);
 } catch { await refreshTree(); }
 }, [refreshTree]);

 const reorderChaptersCb = useCallback(async (subjectId: number, orderedIds: number[]) => {
 setTree((prev) => prev.map((s) => s.id === subjectId
 ? { ...s, chapters: chapterOrderFromIds(s.chapters, orderedIds) }
 : s));
 try {
 await notesApi.reorderChapters(subjectId, orderedIds);
 } catch { await refreshTree(); }
 }, [refreshTree]);

 // Notes can be reordered either at subject-root scope (chapterId
 // null) or inside a chapter. The sidebar sends a flat list of the
 // row ids in the scope that was dragged; we cannot know here which
 // scope it was, so we look up each id in the current tree and
 // update sortOrder for the matching scope. If a note lives at
 // subject-root (chapterId null) it appears in subject.notes;
 // otherwise it appears in some chapter.notes of the same subject.
 // The server's `reorderNotes` updates sortOrder for whatever note
 // ids we send — we update BOTH the local state and the server in
 // the same shape so the optimistic write stays consistent.
 const reorderNotesCb = useCallback(async (orderedIds: number[]) => {
 setTree((prev) => prev.map((s) => {
 // Find which sub-list the orderedIds belong to
 const inSubjectRoot = orderedIds.every((id) => s.notes.some((n) => n.id === id));
 const inSomeChapter = orderedIds.every((id) => s.chapters.some((c) => c.notes.some((n) => n.id === id)));
 if (inSubjectRoot) {
 return { ...s, notes: noteOrderFromIds(s.notes, orderedIds) };
 }
 if (inSomeChapter) {
 return {
 ...s,
 chapters: s.chapters.map((c) => orderedIds.every((id) => c.notes.some((n) => n.id === id))
 ? { ...c, notes: noteOrderFromIds(c.notes, orderedIds) }
 : c),
 };
 }
 return s;
 }));
 try {
 await notesApi.reorderNotes(orderedIds);
 } catch { await refreshTree(); }
 }, [refreshTree]);

  // ─── Editor save ───────────────────────────────────────────
  const saveNote = useCallback(async (patch: NoteSavePatch) => {
    if (!selected) return;
    const res = await notesApi.updateNote(selected.id, patch);
    const updatedAt = res.data.data?.updatedAt ?? new Date().toISOString();
    // Keep every visible page property in sync immediately. Child
    // collections stay on the current object because updateNote does
    // not mutate them and intentionally returns a compact row.
    setSelected((current) => (
      current && current.id === selected.id
        ? { ...current, ...patch, updatedAt }
        : current
    ));
    if (patch.title !== undefined) {
      // Keep the sidebar + selected title in sync without a full refetch.
      const t = patch.title;
      setSelected((s) => (s && s.id === selected.id ? { ...s, title: t } : s));
      setTree((prev) => prev.map((subj) => ({
        ...subj,
        notes: subj.notes.map((n) => (n.id === selected.id ? { ...n, title: t } : n)),
        chapters: subj.chapters.map((ch) => ({ ...ch, notes: ch.notes.map((n) => (n.id === selected.id ? { ...n, title: t } : n)) })),
      })));
      setOpenTabs((prev) => prev.map((tab) => (
        tab.id === makeTabId('note', selected.id) ? { ...tab, title: t } : tab
      )));
    }
  // Phase 3d — keep the open note + tree in sync after a flag toggle.
  // We mutate the local copies so the sidebar's flat list view
  // (favorites / archive / needs-review) updates without a refetch.
  const flagPatch: Partial<Pick<import('@/types').NoteFull, 'isFavorite' | 'isArchived' | 'needsReview'>> = {};
  if (patch.isFavorite !== undefined) flagPatch.isFavorite = patch.isFavorite;
  if (patch.isArchived !== undefined) flagPatch.isArchived = patch.isArchived;
  if (patch.needsReview !== undefined) flagPatch.needsReview = patch.needsReview;
  if (Object.keys(flagPatch).length > 0) {
    setSelected((s) => (s && s.id === selected.id ? { ...s, ...flagPatch } : s));
    setTree((prev) => prev.map((subj) => ({
      ...subj,
      notes: subj.notes.map((n) => (n.id === selected.id ? { ...n, ...flagPatch } : n)),
      chapters: subj.chapters.map((ch) => ({ ...ch, notes: ch.notes.map((n) => (n.id === selected.id ? { ...n, ...flagPatch } : n)) })),
    })));
    // If the active filter hides the newly-archived / un-favourited
    // note, refresh the flat list so the count stays accurate.
    if (filter !== 'tree') {
      try {
        const res = await notesApi.getFilteredNotes(filter);
        setFilteredNotes(res.data.data.notes);
      } catch { /* ignore */ }
    }
  }
  if (patch.subjectId !== undefined || patch.chapterId !== undefined) {
    await refreshTree();
  }
  }, [selected, filter, refreshTree]);

  const saveSharedNote = useCallback(async (patch: NoteSavePatch) => {
    if (!sharedSelectedNote || !sharedSubject) return;
    const editable = {
      ...(patch.title !== undefined ? { title: patch.title } : {}),
      ...(patch.contentJson !== undefined ? { contentJson: patch.contentJson } : {}),
      ...(patch.contentHtml !== undefined ? { contentHtml: patch.contentHtml } : {}),
      ...(patch.tags !== undefined ? { tags: patch.tags } : {}),
    };
    const response = await noteShareApi.updateSharedNote(sharedSubject.id, sharedSelectedNote.id, editable);
    setSharedSelectedNote(response.data.data);
  }, [sharedSelectedNote, sharedSubject]);

  const duplicateSelectedNote = useCallback(async () => {
    if (!selected) return;
    try {
      const res = await notesApi.duplicateNote(selected.id);
      const copy = res.data.data;
      await refreshTree();
      setSelected(copy);
      openTab('note', copy.id, copy.title);
      toast.success(dn('Đã nhân bản đầy đủ ghi chú'));
    } catch (error) {
      toast.error(dn('Không thể nhân bản ghi chú'));
      throw error;
    }
  }, [selected, refreshTree, openTab]);

  // Phase 3d — PDF export. Fetch the canonical HTML from the
  // server (so the editor's in-flight edits stay out of the
  // document) and feed it to the client-side jspdf pipeline.
  const [pdfBusy, setPdfBusy] = useState(false);
  const exportPdf = useCallback(async () => {
    if (!selected || pdfBusy) return;
    setPdfBusy(true);
    try {
      const res = await notesApi.exportNoteHtml(selected.id);
      await exportNoteAsPdf(res.data.data);
    } catch (e) {
      // eslint-disable-next-line no-alert
      alert(dn('Xuất PDF thất bại: ') + (e instanceof Error ? e.message : dn('lỗi không xác định')));
    } finally {
      setPdfBusy(false);
    }
  }, [selected, pdfBusy]);

   // ─── PART 2: Pin callbacks ─────────────────────────────────────
   const togglePinSubject = useCallback(async (id: number, pinned: boolean) => {
     await notesApi.updateSubject(id, { isPinned: pinned });
     await refreshTree();
   }, [refreshTree]);

   const togglePinNote = useCallback(async (id: number, pinned: boolean) => {
     await notesApi.updateNote(id, { isPinned: pinned });
     await refreshTree();
   }, [refreshTree]);

   const togglePinChapter = useCallback(async (id: number, pinned: boolean) => {
     await notesApi.updateChapter(id, { isPinned: pinned });
     await refreshTree();
   }, [refreshTree]);

   // ─── PART 3: Change subject icon ─────────────────────────────────
   const changeSubjectIcon = useCallback(async (id: number, emoji: string) => {
     await notesApi.updateSubject(id, { emoji });
     await refreshTree();
   }, [refreshTree]);

   // Emoji picker is managed in the sidebar component, not here
   const openEmojiPicker = useCallback(async (subjectId: number) => {
     // The emoji picker state is in the sidebar, but we need to get the current emoji
     // from the tree. For now, this is handled by the sidebar component directly.
     // This callback is just a placeholder for potential future use.
   }, []);

   const callbacks = {
    onSelectNote: selectNote,
    onOpenSubject: openSubject,
    onGoHome: goHome,
    onOpenSearch: () => setPaletteOpen(true),
    onCreateSubject: createSubject,
    onCreateChapter: createChapter,
    onCreateNote: createNote,
    onMoveNote: moveNote,
    onRenameSubject: renameSubject,
    onRenameChapter: renameChapter,
    onRenameNote: renameNote,
    onDeleteSubject: delSubject,
    onDeleteChapter: delChapter,
    onDeleteNote: delNote,
    onReorderSubjects: reorderSubjectsCb,
    onReorderChapters: reorderChaptersCb,
    onReorderNotes: reorderNotesCb,
    onChangeFilter: setFilter,
    onShareSubject: handleOpenShare,
    onPinSubject: togglePinSubject,
    onPinChapter: togglePinChapter,
    onPinNote: togglePinNote,
    onChangeSubjectIcon: changeSubjectIcon,
    };

   const treeSubjectFor = (id: number) => tree.find((s) => s.id === id);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#0c0f14] px-6 text-center">
        <div>
          <NotebookPen className="mx-auto mb-3 h-8 w-8 text-teal-400/70" />
          <p className="text-slate-300">{dn('Đăng nhập để dùng Sổ tay học tập của bạn.')}</p>
          <a href="/login?next=/notes" className="mt-4 inline-block rounded-lg border border-teal-500/30 bg-teal-500/10 px-4 py-2 text-sm text-teal-200 hover:bg-teal-500/20">{dn('Đăng nhập')}</a>
        </div>
      </div>
    );
  }

  const sidebar = (
    <div className="flex h-full min-h-0 flex-col">
      {/* Shared-with-me sits ABOVE the notebook so it reads as a
          first-class section, not an afterthought at the bottom. */}
      <NotesSharedWithMe
        onOpenSharedSubject={handleOpenSharedSubject}
        onOpenSharedNote={handleOpenSharedNote}
        selectedNoteId={sharedSelectedNote?.id ?? null}
      />
      <div className="min-h-0 flex-1">
        <NotesSidebar
          tree={tree}
          selectedNoteId={selected?.id ?? null}
          filter={filter}
          filteredNotes={filteredNotes}
          reveal={reveal}
          {...callbacks}
        />
      </div>
    </div>
  );

  return (
    <div className="notes-page h-[calc(100dvh-var(--app-chrome-bottom))] pt-16
      bg-[var(--notes-bg,#ffffff)] text-[var(--notes-text,#1e293b)]
      dark:bg-[#0c0f14] dark:text-slate-200">
      {/* Bảng lệnh ⌘K. Ở cấp trang chứ không trong editor: nó phải mở được cả
          khi chưa chọn trang nào, và đó chính là lúc cần nhất. */}
      <NotesCommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        tree={tree}
        recent={recent}
        onOpenNote={(id) => { void selectNote(id); }}
        onOpenSubject={(id) => { void openSubject(id); revealInTree(id, null); }}
        onRevealChapter={(subjectId, chapterId) => revealInTree(subjectId, chapterId)}
        onQuickCapture={openQuickCapture}
        onNewPage={() => setNewPageFor(null)}
        onAdvancedSearch={() => setSearchOpen(true)}
      />
      <div className="flex h-full">
        {/* Desktop sidebar — resizable (drag the right edge, Notion-style) */}
        {!sidebarGap && (
        <aside
          style={{ width: sidebarWidth }}
          className="relative hidden shrink-0 border-r
          border-[var(--notes-border,#e2e8f0)] bg-[var(--notes-sidebar-bg,#ffffff)]
          md:block
          dark:border-white/[0.06] dark:bg-[#0e1218]">
          {sidebar}
          {/* Resize handle */}
          <div
            onPointerDown={startSidebarResize}
            onDoubleClick={() => setSidebarWidth(288)}
            title={dn('Kéo để đổi rộng (nhấp đúp để về mặc định)')}
            className="absolute -right-0.5 top-0 z-20 h-full w-1.5 cursor-col-resize hover:bg-teal-500/40 active:bg-teal-500/60"
          />
        </aside>
        )}

        {/* Editor pane */}
        <main className="relative min-w-0 flex-1 overflow-y-auto pb-24 sm:pb-0">
          {/* Toolbar (search always; menu + resources contextual) */}
          {/* `flex-wrap` KHÔNG phải trang trí. Hàng này có: nút menu, ô tìm kiếm,
              bộ chọn 3 chủ đề, rồi 4-5 nút icon. Không cho xuống dòng thì ở
              cửa sổ hẹp (app desktop mở cạnh một cửa sổ khác) nửa phải bị đẩy
              ra ngoài và CẮT — người dùng gửi ảnh 20/08/2026 đúng cảnh đó.
              `min-w-0` trên ô tìm để nó chịu co thay vì giữ nguyên bề rộng và
              đẩy mọi thứ khác đi. */}
          <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-[var(--notes-border,#e2e8f0)] bg-[var(--notes-toolbar-bg,#ffffff)]/90 px-3 py-2 backdrop-blur
            dark:border-white/[0.06] dark:bg-[#0c0f14]/90">
            {/* Gập/mở cột Sổ tay. CHỈ hiện trên desktop (`hidden md:flex`) — trên
                mobile cột đó vốn là ngăn kéo, đã có nút Menu ngay bên cạnh. */}
            <button
              onClick={() => setSidebarGap((v) => !v)}
              className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.05] md:flex"
              title={sidebarGap ? dn('Hiện cột Sổ tay') : dn('Ẩn cột Sổ tay cho rộng')}
              aria-label={sidebarGap ? dn('Hiện cột Sổ tay') : dn('Ẩn cột Sổ tay')}
              aria-expanded={!sidebarGap}
            >
              {sidebarGap ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
            </button>
            <button onClick={() => setDrawerOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.05] md:hidden" aria-label={dn('Mở danh sách')}>
              <Menu className="h-5 w-5" />
            </button>
            <button onClick={() => setPaletteOpen(true)} aria-label={dn('Tìm kiếm')} className="flex min-h-[36px] min-w-0 shrink items-center gap-2 rounded-lg border border-slate-200 bg-black/[0.03] dark:bg-white/[0.03] px-3 py-1.5 text-[13px] text-slate-500 hover:bg-black/[0.06] hover:text-slate-800 dark:border-white/[0.08] dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-slate-200">
              <Search className="h-4 w-4" /> <span className="hidden sm:inline">{dn('Tìm kiếm')}</span>
              <kbd className="ml-1 hidden rounded bg-slate-200 px-1.5 text-[10px] text-slate-500 dark:bg-white/[0.06] md:inline">⌘K</kbd>
            </button>
            <div className="flex-1" />
            {/* Theme picker — chọn rõ ràng: Trắng / Tối / Nâu. Dùng nút
                riêng cho từng theme (thay vì 1 nút xoay vòng khó hiểu) để
                người dùng bấm thẳng vào "Trắng" là ra giao diện trắng. */}
            <div className="flex items-center gap-0.5 rounded-lg border border-slate-200 p-0.5 dark:border-white/[0.08]">
              {([
                { key: 'light', label: dn('Trắng'), Icon: Sun },
                { key: 'dark', label: dn('Tối'), Icon: Moon },
                { key: 'brown', label: dn('Nâu'), Icon: Sparkles },
              ] as const).map(({ key, label, Icon }) => (
                <button
                  key={key}
                  onClick={() => setTheme(key)}
                  title={dn('Giao diện {0}', label)}
                  aria-label={dn('Giao diện {0}', label)}
                  aria-pressed={theme === key}
                  className={`flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors ${
                    theme === key
                      ? 'bg-teal-500/15 text-teal-700 dark:text-teal-300'
                      : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </div>
            {(selected && !selected.deletedAt || sharedSelectedNote) && (
              <button
                onClick={() => { setFocusCommentId(null); setCommentsOpen(true); }}
                title={dn('Bình luận và thảo luận')}
                aria-label={dn('Mở bình luận và thảo luận')}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:text-slate-300 dark:hover:bg-white/[0.05]"
              >
                <MessageCircle className="h-[18px] w-[18px]" />
              </button>
            )}
            {selected && !selected.deletedAt && (
              <>
                {/* Chia sẻ ngay trên trang, như Notion.
                    Trước đây nút này CHỈ nằm ở dòng môn học trong thanh bên, và
                    còn bị ẩn tới khi rê chuột vào — người đang đứng ở một ghi
                    chú không có cách nào biết là chia sẻ được. Quyền vẫn gắn
                    với MÔN HỌC (chia sẻ môn thì cả môn dùng chung), nên nút này
                    mở đúng hộp thoại đó, chỉ khác chỗ đặt. */}
                {(() => {
                  const subject = tree.find((item) => item.id === selected.subjectId);
                  if (!subject) return null;
                  return (
                    <button
                      onClick={() => handleOpenShare(subject)}
                      title={dn('Chia sẻ môn "{0}"', subject.name)}
                      aria-label={dn('Chia sẻ môn {0}', subject.name)}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:text-slate-300 dark:hover:bg-white/[0.05]"
                    >
                      <Share2 className="h-[18px] w-[18px]" />
                    </button>
                  );
                })()}
                <button
                  onClick={() => setHistoryOpen(true)}
                  title={dn('Lịch sử phiên bản')}
                  aria-label={dn('Lịch sử phiên bản')}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.05]"
                >
                  <History className="h-[18px] w-[18px]" />
                </button>
                <button
                  onClick={() => setLinksOpen(true)}
                  title={dn('Trang con & liên kết ngược')}
                  aria-label={dn('Trang con và liên kết ngược')}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:text-slate-300 dark:hover:bg-white/[0.05]"
                >
                  <Link2 className="h-[18px] w-[18px]" />
                </button>
                <button
                  onClick={exportPdf}
                  disabled={pdfBusy}
                  title={dn('Xuất PDF')}
                  aria-label={dn('Xuất PDF')}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-white/[0.05]"
                >
                  <FileDown className="h-[18px] w-[18px]" />
                </button>
                <button onClick={() => setResourceOpen(true)} title={dn('Tệp & liên kết')} className="relative flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.05]" aria-label={dn('Tệp & liên kết')}>
                  <Paperclip className="h-[18px] w-[18px]" />
                  {(() => {
                    // Defence-in-depth: child collections should always be
                    // arrays on the server, but a future code path that
                    // forgets to include them would crash the whole page
                    // here. Treat missing as empty instead.
                    const att = selected.attachments?.length ?? 0;
                    const lnk = selected.links?.length ?? 0;
                    return att + lnk > 0 ? (
                      <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-teal-500 px-1 text-[9px] font-bold text-white">{att + lnk}</span>
                    ) : null;
                  })()}
                </button>
              </>
            )}
          </div>

          {/* PART 1: Tab Bar — drag to reorder (dnd-kit, horizontal) */}
          {openTabs.length > 0 && (
            <div className="flex items-center gap-1 border-b border-slate-200 bg-white px-3 py-1.5 overflow-x-auto dark:border-white/[0.06] dark:bg-[#0e1218]">
              <DndContext sensors={tabSensors} collisionDetection={closestCenter} onDragEnd={handleTabDragEnd}>
                <SortableContext items={openTabs.map((t) => t.id)} strategy={horizontalListSortingStrategy}>
                  <div className="flex items-center gap-1">
                    {openTabs.map((tab) => (
                      <SortableTab
                        key={tab.id}
                        tab={tab}
                        active={activeTabId === tab.id}
                        onSwitch={() => switchToTab(tab.id)}
                        onClose={() => closeTab(tab.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </div>
          )}

          {loading ? (
            <div className="flex h-[60vh] items-center justify-center text-slate-500"><Loader2 className="h-5 w-5 animate-spin" /></div>
          ) : sharedSelectedNote ? (
            // Read-only note view for shared notes - full TipTap rendering.
            // ── MUST be checked BEFORE sharedSubject: opening a note from
            // inside a shared-subject view sets sharedSelectedNote while
            // sharedSubject stays non-null (so "back" returns to the list).
            // With the old order the subject list kept rendering and the
            // note never appeared.
            <>
              <button
                onClick={() => setSharedSelectedNote(null)}
                className="sticky top-0 z-10 flex items-center gap-2 px-4 sm:px-6 py-2 text-sm text-slate-500 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400 transition-colors border-b border-slate-200 dark:border-white/[0.06] bg-[var(--notes-bg,#ffffff)] dark:bg-[#0c0f14]"
              >
                <ChevronRight className="h-4 w-4 rotate-180" />
                {dn('Quay lại danh sách')}
              </button>
              {sharedSelectedNote.myPermission === 'editor' || sharedSelectedNote.myPermission === 'owner' ? (
                <>
                  <div className="mx-auto mt-4 max-w-[760px] px-4 sm:px-6">
                    <span className="inline-flex rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">{dn('Bạn có quyền chỉnh sửa · mọi thay đổi được lưu vào lịch sử')}</span>
                  </div>
                  <NoteRealtimeEditor
                    key={`shared-edit-${sharedSelectedNote.id}`}
                    note={sharedSelectedNote}
                    tree={[]}
                    onSave={saveSharedNote}
                    ownerControls={false}
                    contextLabel={sharedSubject?.name ?? dn('Được chia sẻ')}
                  />
                </>
              ) : (
                <>
                  <div className="mx-auto mt-4 max-w-[760px] px-4 sm:px-6">
                    <span className="inline-flex rounded-full border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-300">
                      {sharedSelectedNote.myPermission === 'commenter' ? dn('Bạn có thể xem và bình luận') : dn('Bạn chỉ có quyền xem')}
                    </span>
                  </div>
                  {/* key remounts TipTap when switching shared notes. */}
                  <SharedNoteViewer
                    key={sharedSelectedNote.id}
                    title={sharedSelectedNote.title}
                    contentJson={sharedSelectedNote.contentJson}
                    contentHtml={sharedSelectedNote.contentHtml}
                    isFavorite={sharedSelectedNote.isFavorite}
                    needsReview={sharedSelectedNote.needsReview}
                    isArchived={sharedSelectedNote.isArchived}
                  />
                </>
              )}
            </>
          ) : sharedSubject ? (
            // Shared subject view - full width for better readability
            <div className="w-full px-4 sm:px-6 py-6">
              {/* Back button to close shared view */}
              <button
                onClick={() => { setSharedSubject(null); setSharedSelectedNote(null); }}
                className="mb-4 flex items-center gap-2 text-sm text-slate-500 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400 transition-colors"
              >
                <ChevronRight className="h-4 w-4 rotate-180" />
                {dn('Quay lại Sổ tay của tôi')}
              </button>

              {/* Shared subject header - full width */}
              <div className="mb-6 flex items-center gap-3">
                {sharedSubject.emoji && <span className="text-2xl">{sharedSubject.emoji}</span>}
                {!sharedSubject.emoji && sharedSubject.color && (
                  <span className="h-4 w-4 rounded-full" style={{ background: sharedSubject.color }} />
                )}
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  {sharedSubject.name}
                </h1>
                <span className={`ml-2 rounded-full px-2 py-0.5 text-xs font-medium ${
                  sharedSubject.myPermission === 'editor' || sharedSubject.myPermission === 'owner'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300'
                }`}>
                  {sharedSubject.myPermission === 'editor' || sharedSubject.myPermission === 'owner'
                    ? dn('✏️ Chỉnh sửa')
                    : sharedSubject.myPermission === 'commenter' ? dn('💬 Bình luận') : `👁️ ${dn('Xem')}`}
                </span>
              </div>

              {/* Notes at root level */}
              {(sharedSubject.notes && sharedSubject.notes.length > 0) || (sharedSubject.chapters && sharedSubject.chapters.length > 0) ? (
                <section>
                  {/* Direct notes */}
                  {sharedSubject.notes && sharedSubject.notes.length > 0 && (
                    <div className="mb-7">
                      <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-500">
                        {dn('nhieu|Ghi chú')}
                      </h3>
                      <ul className="space-y-1">
                        {sharedSubject.notes.map((note) => (
                          <li key={note.id}>
                            <button
                              onClick={async () => {
                                await handleOpenSharedNote(sharedSubject.id, note.id);
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-white/[0.04] min-h-[40px]"
                            >
                              <FileText className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-500" />
                              <span className="truncate text-[13px] text-slate-800 dark:text-slate-200">
                                {note.title || dn('Không có tiêu đề')}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Chapters with notes */}
                  {sharedSubject.chapters && sharedSubject.chapters.length > 0 && (
                    <div className="space-y-1">
                      {sharedSubject.chapters.map((chapter) => (
                        <div key={chapter.id} className="pt-1">
                          <div className="px-1 pb-1 text-[11px] font-medium text-slate-500 dark:text-slate-500">
                            {chapter.title}
                          </div>
                          {chapter.notes && chapter.notes.length > 0 ? (
                            <ul className="space-y-1">
                              {chapter.notes.map((note) => (
                                <li key={note.id}>
                                  <button
                                    onClick={async () => {
                                      await handleOpenSharedNote(sharedSubject.id, note.id);
                                    }}
                                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 pl-4 text-left hover:bg-slate-100 dark:hover:bg-white/[0.04] min-h-[40px]"
                                  >
                                    <FileText className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-500" />
                                    <span className="truncate text-[13px] text-slate-800 dark:text-slate-200">
                                      {note.title || dn('Không có tiêu đề')}
                                    </span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="px-1 text-[12px] text-slate-500 dark:text-slate-500 pl-4">
                              {dn('Chưa có ghi chú trong chương này')}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              ) : (
                <div className="flex h-[40vh] flex-col items-center justify-center text-slate-500">
                  <FileText className="mb-3 h-9 w-9 text-slate-400/50" />
                  <p className="text-sm">{dn('Không có ghi chú nào trong mục này')}</p>
                </div>
              )}
            </div>
          ) : subjectView ? (
            <SubjectView subject={subjectView} treeSubject={treeSubjectFor(subjectView.id)} onChanged={refreshSubject} onSelectNote={selectNote} onAddNote={(subjectId, chapterId) => setNewPageFor({ subjectId, chapterId })} />
          ) : selected?.deletedAt ? (
            <DeletedNoteView
              note={selected}
              restoring={trashAction === 'restore'}
              deleting={trashAction === 'delete'}
              onRestore={restoreDeleted}
              onDeletePermanently={deletePermanently}
            />
          ) : selected ? (
            <>
              {/* Đường dẫn trang cha, canh cùng bề rộng với thân ghi chú
                  (max-w-[760px] của editor) để không lệch khỏi cột chữ. */}
              {/* Trang gốc: tên môn/chương đã có ngay trên tiêu đề (NoteEditor) ⇒ chỉ hiện khi có trang cha. */}
              {breadcrumb.length > 0 && (
                <div className="mx-auto w-full max-w-[760px] px-4 pt-4 sm:px-6">
                  <NoteBreadcrumb
                    trail={breadcrumb}
                    onOpen={(id) => { void selectNote(id); }}
                  />
                </div>
              )}
              {laTrangVietTay(selected) && <VoVietTayPreview key={`vo-${selected.id}`} note={selected} />}
              <NoteRealtimeEditor
                key={selected.id}
                note={selected}
                tree={tree}
                onSave={saveNote}
                onDuplicate={duplicateSelectedNote}
              />
            </>
          ) : (
            <NotesHome
              tree={tree}
              dangTai={!cayDaTai}
              recent={recent}
              onSelectNote={(id) => { void selectNote(id); }}
              onOpenSubject={(id) => { void openSubject(id); }}
              onReveal={revealInTree}
              onQuickCapture={openQuickCapture}
              onNewPage={() => setNewPageFor(null)}
              onSearch={() => setPaletteOpen(true)}
              onPinSubject={togglePinSubject}
              onPinChapter={togglePinChapter}
              onPinNote={togglePinNote}
              onMoveNote={moveNote}
              onChangeFilter={(f) => { setFilter(f); if (typeof window !== 'undefined' && !window.matchMedia('(min-width: 768px)').matches) setDrawerOpen(true); else setSidebarGap(false); }}
            />
          )}
        </main>
      </div>

      {/* Note resource drawer (right) — attachments + links */}
      <AnimatePresence>
        {resourceOpen && selected && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setResourceOpen(false)} className="fixed inset-0 z-40 bg-black/55" />
            <motion.aside
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              className="fixed inset-y-0 right-0 z-50 w-[88%] max-w-sm overflow-y-auto border-l border-slate-200 bg-white pt-16 dark:border-white/[0.06] dark:bg-[#0e1218]"
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-white/[0.06]">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">{dn('Tài nguyên')}</h2>
                <button onClick={() => setResourceOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.05]" aria-label={dn('Đóng')}><X className="h-4 w-4" /></button>
              </div>
              <div className="space-y-6 p-4">
                <NoteResourcePanel parent={{ noteId: selected.id }} attachments={selected.attachments} links={selected.links} onChanged={refreshSelected} />
                <section>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <GraduationCap className="h-3.5 w-3.5" /> {dn('Từ vựng')}
                    </h3>
                    <button
                      onClick={() => { setResourceOpen(false); setReviewOpen(true); }}
                      className="flex items-center gap-1.5 rounded-md border border-teal-500/30 bg-teal-500/10 px-2 py-1 text-[11px] font-medium text-teal-700 hover:bg-teal-500/20 dark:text-teal-200"
                      aria-label={dn('Ôn tập thẻ')}
                    >
                      <GraduationCap className="h-3 w-3" /> {dn('Ôn tập')}
                    </button>
                  </div>
                  <VocabTable noteId={selected.id} />
                </section>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {historyOpen && selected && !selected.deletedAt && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <NoteVersionHistory
              note={selected}
              onClose={() => setHistoryOpen(false)}
              onRestored={(restored) => {
                setSelected((current) => current ? { ...current, ...restored } : restored);
                void refreshTree();
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nút nổi mở trợ lý — luôn thấy, không phụ thuộc đang chọn ghi chú nào,
          vì câu hỏi là về CẢ KHO chứ không về một trang. */}
      {!troLyOpen && (
        <button
          type="button"
          onClick={() => setTroLyOpen(true)}
          title={dn('Hỏi về ghi chú của bạn')}
          className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-violet-600 px-4 py-3 text-sm font-medium text-white shadow-xl hover:bg-violet-500"
        >
          <CuongMiniRobot size={24} tinh />
          {dn('Hỏi ghi chú')}
        </button>
      )}
      {troLyOpen && (
        <NoteAssistantPanel
          onDong={() => setTroLyOpen(false)}
          onMoGhiChu={(noteId) => {
            /* Dùng `selectNote` chứ không tự `setSelected`: nó nạp bản ĐẦY ĐỦ
             * của ghi chú và mở tab. Nhét bản tóm tắt lấy từ cây vào state là
             * thiếu nội dung, và TypeScript đã bắt được đúng chỗ đó. */
            void selectNote(noteId);
            setTroLyOpen(false);
          }}
        />
      )}

      <AnimatePresence>
        {linksOpen && selected && !selected.deletedAt && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <NoteBacklinksPanel
              noteId={selected.id}
              noteTitle={selected.title}
              candidateParents={(() => {
                // Every page in the same subject, chapters included. The
                // server rejects the illegal picks (cycles, too deep), so the
                // list deliberately does not try to pre-filter descendants.
                const subject = tree.find((item) => item.id === selected.subjectId);
                if (!subject) return [];
                return [
                  ...subject.notes,
                  ...subject.chapters.flatMap((chapter) => chapter.notes),
                ].map((note) => ({ id: note.id, title: note.title }));
              })()}
              onOpenNote={(id) => { void selectNote(id); }}
              onMoved={() => { void refreshTree(); }}
              onClose={() => setLinksOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {commentsOpen && ((selected && !selected.deletedAt) || sharedSelectedNote) && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <NoteCommentsPanel
              noteId={(sharedSelectedNote ?? selected)!.id}
              noteTitle={(sharedSelectedNote ?? selected)!.title}
              focusCommentId={focusCommentId}
              onClose={() => { setCommentsOpen(false); setFocusCommentId(null); }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Flashcard review (Phase 3b) — full-screen modal */}
      <AnimatePresence>
        {reviewOpen && selected && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex flex-col bg-slate-50 dark:bg-[#0a0e14]"
            role="dialog" aria-modal="true" aria-label={dn('Ôn tập thẻ')}
          >
            <FlashcardReview noteId={selected.id} onClose={() => setReviewOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

  {/* Tìm nâng cao: lọc theo môn + thẻ. Mở từ bảng lệnh ⌘K › "Tìm nâng cao". */}
  <NotesSearch open={searchOpen} onClose={() => setSearchOpen(false)} subjects={tree} onJump={selectNote} />

  {newPageFor !== undefined && (
    <NotesNewPageDialog
      tree={tree}
      defaultTarget={newPageFor ?? (() => {
        // Mặc định: nơi của trang đang mở; không thì Hộp thư/môn đầu tiên (hộp thoại tự chọn).
        if (!selected) return null;
        return { subjectId: selected.subjectId, chapterId: selected.chapterId ?? null };
      })()}
      onCreate={createNote}
      onOpenExisting={(id) => { void selectNote(id); }}
      onClose={() => setNewPageFor(undefined)}
    />
  )}

  {/* Share Modal (Phase 4) */}
  <NotesShareManagerModal
    open={shareModalOpen}
    subject={sharingSubject}
    onClose={() => { setShareModalOpen(false); setSharingSubject(null); }}
    onChanged={handleShareChanged}
  />

  {/* Mobile drawer */}
  <AnimatePresence>
  {drawerOpen && (
  <>
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawerOpen(false)} className="fixed inset-0 z-40 bg-black/55 md:hidden" />
  <motion.aside
  initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
  transition={{ type: 'spring', stiffness: 380, damping: 36 }}
  className="fixed inset-y-0 left-0 z-50 w-[82%] max-w-xs border-r border-slate-200 bg-white pt-16 dark:border-white/[0.06] dark:bg-[#0e1218] md:hidden overflow-y-auto"
  >
   <NotesSharedWithMe
    onOpenSharedSubject={handleOpenSharedSubject}
    onOpenSharedNote={handleOpenSharedNote}
    selectedNoteId={sharedSelectedNote?.id ?? null}
   />
   <NotesSidebar
    tree={tree}
    selectedNoteId={selected?.id ?? null}
    filter={filter}
    filteredNotes={filteredNotes}
    reveal={reveal}
    onClose={() => setDrawerOpen(false)}
    {...callbacks}
   />
  </motion.aside>
  </>
  )}
  </AnimatePresence>

  {/* Trợ giúp Sổ tay — gắn MỘT lần ở đây; mở bằng nút ở sidebar hoặc phím ? */}
  <NotesHelpPanelHost />
  </div>
 );
}

// ─── Optimistic reorder helpers (Phase 2.5) ──────────────────
// Each helper takes the current list and the desired id order, and
// returns a new list with the items reordered. The objects are
// shallow-cloned only when their position changed, so React's
// reconciliation can still see stable references for unchanged
// rows and avoid re-rendering the whole tree.

function subjectOrderFromIds<T extends { id: number }>(items: T[], order: number[]): T[] {
 const map = new Map(items.map((it) => [it.id, it]));
 return order.map((id) => map.get(id)).filter((x): x is T => Boolean(x));
}

function chapterOrderFromIds<T extends { id: number }>(items: T[], order: number[]): T[] {
 return subjectOrderFromIds(items, order);
}

function noteOrderFromIds<T extends { id: number }>(items: T[], order: number[]): T[] {
 return subjectOrderFromIds(items, order);
}
