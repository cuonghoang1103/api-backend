'use client';
/**
 * My Language — Sổ tay ngôn ngữ (Language Notebook).
 * Per-user, per-language, nested folders. Left: folder tree. Right: entries in
 * the selected folder + a markdown viewer/editor. Save AI explanations here.
 */
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import { motion, AnimatePresence } from 'framer-motion';
import { DndContext, PointerSensor, useSensor, useSensors, useDroppable, closestCenter, type DragEndEvent } from '@dnd-kit/core';
// (useDraggable removed — entries are useSortable now)
import { SortableContext, useSortable, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  NotebookPen, Folder, FolderPlus, ChevronRight, ChevronDown, Plus, Pencil, Trash2, X, Loader2, Layers, FileText, Download, Flame,
} from 'lucide-react';
import { toast } from 'sonner';
import { notebookApi, type NotebookFolder, type NotebookEntrySummary, type NotebookEntry, type NotebookLanguage, type NotebookTree } from '@/lib/language-api';
import { SpeakerButton, BackButton } from '@/components/language/primitives';
import { downloadPdf } from '@/lib/chatExport';

const KIND_LABEL: Record<string, string> = {
  note: 'Ghi chú', explanation: 'Giải thích AI', vocab: 'Từ vựng', grammar: 'Ngữ pháp', pronunciation: 'Phát âm', writing: 'Bài viết',
};

export default function NotebookPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-24"><Loader2 className="mx-auto h-6 w-6 animate-spin text-neon-violet" /></div>}>
      <NotebookInner />
    </Suspense>
  );
}

function NotebookInner() {
  const initialCode = useSearchParams().get('code') ?? '';
  const [languages, setLanguages] = useState<NotebookLanguage[]>([]);
  const [code, setCode] = useState(initialCode);
  const [tree, setTree] = useState<NotebookTree | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<number | 'all' | 'root'>('all');
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [openEntry, setOpenEntry] = useState<NotebookEntry | null>(null);
  const [editing, setEditing] = useState<{ id: number | null; title: string; body: string } | null>(null);
  const [review, setReview] = useState<{ cards: NotebookEntry[]; index: number; flipped: boolean } | null>(null);
  const [busyBulk, setBusyBulk] = useState(false);

  useEffect(() => {
    notebookApi.languages().then((r) => {
      const langs = r.data.data ?? [];
      setLanguages(langs);
      setCode((c) => c || langs[0]?.code || '');
    }).catch(() => {});
  }, []);

  const loadTree = useCallback(async (c: string) => {
    if (!c) return;
    setLoading(true);
    try {
      const r = await notebookApi.tree(c);
      setTree(r.data.data ?? null);
    } catch {
      setTree(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { if (code) void loadTree(code); }, [code, loadTree]);

  const childrenOf = useMemo(() => {
    const map = new Map<number | null, NotebookFolder[]>();
    (tree?.folders ?? []).forEach((f) => {
      const arr = map.get(f.parentId) ?? [];
      arr.push(f);
      map.set(f.parentId, arr);
    });
    return map;
  }, [tree]);

  const entries = useMemo(() => {
    const all = tree?.entries ?? [];
    if (selected === 'all') return all;
    if (selected === 'root') return all.filter((e) => e.folderId == null);
    return all.filter((e) => e.folderId === selected);
  }, [tree, selected]);

  const refresh = useCallback(() => loadTree(code), [code, loadTree]);

  // ── Folder actions (prompt-based for compactness) ──
  const addFolder = async (parentId: number | null) => {
    const name = window.prompt('Tên thư mục mới:')?.trim();
    if (!name) return;
    try { await notebookApi.createFolder({ code, name, parentId }); toast.success('Đã tạo thư mục'); if (parentId != null) setExpanded((s) => new Set(s).add(parentId)); refresh(); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const renameFolder = async (f: NotebookFolder) => {
    const name = window.prompt('Đổi tên thư mục:', f.name)?.trim();
    if (!name || name === f.name) return;
    try { await notebookApi.renameFolder(f.id, { name }); refresh(); } catch (e) { toast.error(errMsg(e)); }
  };
  const removeFolder = async (f: NotebookFolder) => {
    if (!window.confirm(`Xoá thư mục "${f.name}" và các thư mục con? (Mục bên trong sẽ chuyển ra ngoài, không mất)`)) return;
    try { await notebookApi.deleteFolder(f.id); if (selected === f.id) setSelected('all'); refresh(); toast.success('Đã xoá thư mục'); }
    catch (e) { toast.error(errMsg(e)); }
  };

  // ── Entry actions ──
  const openViewer = async (id: number) => {
    try { const r = await notebookApi.entry(id); setOpenEntry(r.data.data ?? null); } catch (e) { toast.error(errMsg(e)); }
  };
  const saveEntry = async () => {
    if (!editing) return;
    const title = editing.title.trim();
    const body = editing.body.trim();
    if (!title || !body) { toast.info('Cần tiêu đề và nội dung'); return; }
    try {
      if (editing.id == null) await notebookApi.createEntry({ code, folderId: selected === 'all' || selected === 'root' ? null : selected, kind: 'note', title, body });
      else await notebookApi.updateEntry(editing.id, { title, body });
      setEditing(null);
      setOpenEntry(null);
      refresh();
      toast.success('Đã lưu');
    } catch (e) { toast.error(errMsg(e)); }
  };
  const removeEntry = async (id: number) => {
    if (!window.confirm('Xoá mục này?')) return;
    try { await notebookApi.deleteEntry(id); setOpenEntry(null); refresh(); toast.success('Đã xoá'); } catch (e) { toast.error(errMsg(e)); }
  };
  const moveEntry = async (id: number, folderId: number | null) => {
    try { await notebookApi.moveEntry(id, folderId); setOpenEntry(null); refresh(); } catch (e) { toast.error(errMsg(e)); }
  };

  // Fetch full bodies for a set of entries (list only has summaries).
  const fetchFull = async (list: NotebookEntrySummary[]): Promise<NotebookEntry[]> => {
    const rs = await Promise.all(list.map((e) => notebookApi.entry(e.id).then((r) => r.data.data).catch(() => null)));
    return rs.filter(Boolean) as NotebookEntry[];
  };
  const exportAll = async (fmt: 'md' | 'pdf') => {
    if (!entries.length) { toast.info('Chưa có mục nào'); return; }
    setBusyBulk(true);
    try {
      const full = await fetchFull(entries);
      const md = `# Sổ tay ${tree?.language.name ?? code}\n\n` + full.map(entryMd).join('\n---\n\n');
      if (fmt === 'pdf') await downloadPdf(md, `so-tay-${code}.pdf`);
      else downloadMd(`so-tay-${code}`, md);
    } catch { toast.error('Không xuất được'); } finally { setBusyBulk(false); }
  };

  // Cards due for review: never reviewed (null) or nextReviewAt in the past.
  const dueEntries = useMemo(() => {
    const now = Date.now();
    return entries.filter((e) => !e.nextReviewAt || new Date(e.nextReviewAt).getTime() <= now);
  }, [entries]);

  const startReview = async (dueOnly: boolean) => {
    const list = dueOnly ? dueEntries : entries;
    if (!list.length) { toast.info('Không có thẻ để ôn'); return; }
    setBusyBulk(true);
    try {
      const cards = await fetchFull(list);
      for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
      setReview({ cards, index: 0, flipped: false });
    } catch { toast.error('Không tải được'); } finally { setBusyBulk(false); }
  };

  // Drag an entry card onto a FOLDER → move; onto another ENTRY → reorder.
  const dndSensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const entryId = (active.data.current as { entryId?: number } | undefined)?.entryId;
    if (entryId == null) return;
    const target = over.data.current as { folderId?: number | null } | undefined;
    if (target && 'folderId' in target) {
      // Dropped on a folder droppable → move (unless same folder).
      const cur = entries.find((e) => e.id === entryId);
      const dest = target.folderId ?? null;
      if (cur && (cur.folderId ?? null) === dest) return;
      void moveEntry(entryId, dest);
      return;
    }
    // Dropped on another entry → reorder within the current view.
    const overId = Number(String(over.id).replace('entry-', ''));
    if (!overId || overId === entryId) return;
    const viewIds = entries.map((e) => e.id);
    const oldIdx = viewIds.indexOf(entryId);
    const newIdx = viewIds.indexOf(overId);
    if (oldIdx < 0 || newIdx < 0) return;
    const reorderedView = arrayMove(viewIds, oldIdx, newIdx);
    const viewSet = new Set(viewIds);
    // Slot the reordered subset back into the full entries list, keeping others put.
    setTree((t) => {
      if (!t) return t;
      let k = 0;
      const merged = t.entries.map((e) => (viewSet.has(e.id) ? t.entries.find((x) => x.id === reorderedView[k++])! : e));
      void notebookApi.reorderEntries(merged.map((e) => e.id)).catch(() => refresh());
      return { ...t, entries: merged };
    });
  };

  const flatFolders = tree?.folders ?? [];

  return (
    <div className="mx-auto max-w-6xl px-3 pb-16 pt-20 sm:px-5 sm:pt-24">
      <div className="mb-4 flex items-center gap-2 text-sm text-text-muted">
        <BackButton />
        <Link href="/language" className="inline-flex items-center gap-1 hover:text-neon-violet">My Language</Link>
      </div>
      <h1 className="mb-4 flex items-center gap-2.5 font-heading text-2xl font-bold text-text-primary sm:text-3xl">
        <NotebookPen className="text-neon-violet" /> Sổ tay ngôn ngữ
      </h1>

      {/* Language chips */}
      <div className="mb-5 flex flex-wrap gap-2">
        {languages.map((l) => (
          <button
            key={l.code}
            onClick={() => { setCode(l.code); setSelected('all'); }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition ${l.code === code ? 'bg-neon-violet/20 text-neon-violet ring-neon-violet/40' : 'bg-[var(--bg-surface)] text-text-secondary ring-[var(--border-color)] hover:text-text-primary'}`}
          >
            <span>{l.flagEmoji}</span> {l.name}
            {l.entryCount > 0 && <span className="text-xs text-text-muted">({l.entryCount})</span>}
            {l.dueCount > 0 && <span className="rounded-full bg-neon-orange/20 px-1.5 py-0.5 text-[10px] font-bold text-neon-orange">{l.dueCount} đến hạn</span>}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin text-neon-violet" /></div>
      ) : (
        <DndContext sensors={dndSensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <div className="grid gap-4 md:grid-cols-[minmax(220px,280px)_1fr]">
          {/* Folder tree */}
          <aside className="card h-max p-3 shadow-[var(--shadow-md)]">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-text-muted">Thư mục</span>
              <button onClick={() => addFolder(null)} title="Tạo thư mục" className="rounded-lg p-1.5 text-text-muted hover:bg-[var(--bg-surface)] hover:text-neon-violet"><FolderPlus size={16} /></button>
            </div>
            <button onClick={() => setSelected('all')} className={`mb-1 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${selected === 'all' ? 'bg-neon-violet/15 text-neon-violet' : 'text-text-secondary hover:bg-[var(--bg-surface)]'}`}>
              <Layers size={15} /> Tất cả <span className="ml-auto text-xs text-text-muted">{tree?.entries.length ?? 0}</span>
            </button>
            <DropZone folderId={null}>
              {(isOver) => (
                <button onClick={() => setSelected('root')} className={`mb-1 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${isOver ? 'bg-neon-violet/20 ring-1 ring-neon-violet/50' : selected === 'root' ? 'bg-neon-violet/15 text-neon-violet' : 'text-text-secondary hover:bg-[var(--bg-surface)]'}`}>
                  <FileText size={15} /> Chưa phân loại
                </button>
              )}
            </DropZone>
            <div className="mt-1 space-y-0.5">
              {(childrenOf.get(null) ?? []).map((f) => (
                <FolderNode key={f.id} folder={f} depth={0} childrenOf={childrenOf} expanded={expanded} setExpanded={setExpanded} selected={selected} setSelected={setSelected} onAdd={addFolder} onRename={renameFolder} onDelete={removeFolder} entries={tree?.entries ?? []} />
              ))}
              {flatFolders.length === 0 && <p className="px-2 py-2 text-xs text-text-muted">Chưa có thư mục. Bấm ＋ để tạo.</p>}
            </div>
          </aside>

          {/* Entries */}
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-text-primary">{entries.length} mục</h2>
              <div className="flex flex-wrap gap-2">
                {entries.length > 0 && (
                  <>
                    {dueEntries.length > 0 && (
                      <button onClick={() => startReview(true)} disabled={busyBulk} className="inline-flex items-center gap-1.5 rounded-full bg-neon-orange/15 px-3 py-1.5 text-sm font-medium text-neon-orange ring-1 ring-neon-orange/30 transition hover:bg-neon-orange/25 disabled:opacity-60"><Flame size={15} /> Ôn tập đến hạn ({dueEntries.length})</button>
                    )}
                    <button onClick={() => startReview(false)} disabled={busyBulk} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-text-secondary ring-1 ring-[var(--border-color)] transition hover:text-neon-violet disabled:opacity-60"><Layers size={15} /> Ôn tất cả</button>
                    <button onClick={() => exportAll('md')} disabled={busyBulk} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-text-secondary ring-1 ring-[var(--border-color)] transition hover:text-neon-violet disabled:opacity-60"><Download size={15} /> .md</button>
                    <button onClick={() => exportAll('pdf')} disabled={busyBulk} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-text-secondary ring-1 ring-[var(--border-color)] transition hover:text-neon-violet disabled:opacity-60"><FileText size={15} /> PDF</button>
                  </>
                )}
                <button onClick={() => setEditing({ id: null, title: '', body: '' })} className="inline-flex items-center gap-1.5 rounded-full bg-neon-violet/15 px-3 py-1.5 text-sm font-medium text-neon-violet ring-1 ring-neon-violet/30 hover:bg-neon-violet/25"><Plus size={15} /> Mục mới</button>
              </div>
            </div>
            {entries.length === 0 ? (
              <div className="card flex flex-col items-center gap-2 py-16 text-center shadow-[var(--shadow-md)]">
                <NotebookPen className="text-text-muted" size={32} />
                <p className="text-sm text-text-secondary">Chưa có mục nào.</p>
                <p className="max-w-sm text-xs text-text-muted">Lưu giải thích từ AI (nút "Lưu vào sổ tay") hoặc tạo mục thủ công.</p>
              </div>
            ) : (
              <SortableContext items={entries.map((e) => `entry-${e.id}`)} strategy={verticalListSortingStrategy}>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {entries.map((e) => (
                    <SortableEntryCard key={e.id} e={e} onOpen={() => openViewer(e.id)} />
                  ))}
                </ul>
              </SortableContext>
            )}
          </section>
        </div>
        </DndContext>
      )}

      {/* Entry viewer */}
      <AnimatePresence>
        {openEntry && !editing && (
          <EntryViewer
            entry={openEntry}
            code={code}
            folders={flatFolders}
            onClose={() => setOpenEntry(null)}
            onEdit={() => setEditing({ id: openEntry.id, title: openEntry.title, body: openEntry.body })}
            onDelete={() => removeEntry(openEntry.id)}
            onMove={(fid) => moveEntry(openEntry.id, fid)}
          />
        )}
      </AnimatePresence>

      {/* Entry editor */}
      <AnimatePresence>
        {editing && (
          <EntryEditor value={editing} onChange={setEditing} onSave={saveEntry} onClose={() => setEditing(null)} />
        )}
      </AnimatePresence>

      {/* Flashcard review (SRS) */}
      <AnimatePresence>
        {review && review.cards.length > 0 && (
          <ReviewDeck review={review} setReview={setReview} code={code} onClose={() => { setReview(null); refresh(); }} />
        )}
      </AnimatePresence>
    </div>
  );
}

function SortableEntryCard({ e, onOpen }: { e: NotebookEntrySummary; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: `entry-${e.id}`, data: { entryId: e.id } });
  const due = !e.nextReviewAt || new Date(e.nextReviewAt).getTime() <= Date.now();
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={isDragging ? 'opacity-40' : ''}>
      <button onClick={onOpen} {...listeners} {...attributes} className="card flex w-full flex-col items-start gap-1 p-3 text-left touch-none transition hover:-translate-y-0.5 shadow-[var(--shadow-md)]">
        <div className="flex w-full items-center gap-2">
          <span className="min-w-0 flex-1 truncate font-medium text-text-primary">{e.title}</span>
          {due && e.nextReviewAt && <span className="h-2 w-2 shrink-0 rounded-full bg-neon-orange" title="Đến hạn ôn" />}
          <span className="shrink-0 rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] text-text-muted ring-1 ring-[var(--border-color)]">{KIND_LABEL[e.kind] ?? e.kind}</span>
        </div>
        {e.reading && <span className="text-xs text-text-muted">{e.reading}</span>}
      </button>
    </li>
  );
}

function DropZone({ folderId, children }: { folderId: number | null; children: (isOver: boolean) => React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: folderId == null ? 'nb-drop-root' : `nb-drop-${folderId}`, data: { folderId } });
  return <div ref={setNodeRef}>{children(isOver)}</div>;
}

function ReviewDeck({ review, setReview, code, onClose }: {
  review: { cards: NotebookEntry[]; index: number; flipped: boolean };
  setReview: (r: { cards: NotebookEntry[]; index: number; flipped: boolean } | null) => void;
  code: string; onClose: () => void;
}) {
  const forceLang = code === 'ja' ? 'ja-JP' : code === 'zh' ? 'zh-CN' : code === 'en' ? 'en-US' : undefined;
  const card = review.cards[review.index];
  const advance = () => {
    if (review.index >= review.cards.length - 1) { onClose(); return; }
    setReview({ ...review, index: review.index + 1, flipped: false });
  };
  const rate = async (quality: number) => {
    try { await notebookApi.reviewEntry(card.id, quality); } catch { /* schedule best-effort */ }
    advance();
  };
  const RATINGS: { label: string; q: number; cls: string }[] = [
    { label: 'Lại', q: 2, cls: 'bg-neon-pink/20 text-neon-pink ring-neon-pink/40' },
    { label: 'Khó', q: 3, cls: 'bg-neon-orange/20 text-neon-orange ring-neon-orange/40' },
    { label: 'Được', q: 4, cls: 'bg-neon-cyan/20 text-neon-cyan ring-neon-cyan/40' },
    { label: 'Dễ', q: 5, cls: 'bg-neon-green/20 text-neon-green ring-neon-green/40' },
  ];
  // Bàn phím (mục 85): Space/Enter lật · 1–4 tự đánh giá · Esc đóng.
  // Không mảng phụ thuộc: gắn lại mỗi lần vẽ để luôn dùng đúng thẻ/trạng thái hiện tại.
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
      if (e.key === 'Escape') { onClose(); return; }
      if (!review.flipped && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); setReview({ ...review, flipped: true }); return; }
      if (review.flipped && ['1', '2', '3', '4'].includes(e.key)) { e.preventDefault(); void rate([2, 3, 4, 5][Number(e.key) - 1]); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[220] flex flex-col bg-black/85 backdrop-blur-sm p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label="Ôn tập thẻ">
      {/* 21/12/2026 (mục 85): thiếu `min-h-0` ⇒ cột flex cao theo NỘI DUNG, mặt sau dài tràn khỏi đáy màn hình, vùng cuộn
          bên trong không bao giờ cuộn và các nút tự đánh giá nằm ngoài tầm nhìn. Nay cột bị giới hạn trong khung
          nhìn: chỉ thân thẻ cuộn, thanh tiêu đề + nút đánh giá luôn thấy được. */}
      <div className="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between text-sm text-white/80">
          <span>Ôn tập · {review.index + 1}/{review.cards.length}</span>
          <button onClick={onClose} className="rounded-full p-1.5 text-white/70 hover:bg-white/10" aria-label="Đóng ôn tập"><X size={18} /></button>
        </div>
        {/* Card. Front = tap to flip (centered). Back = a real scroll area
            (top-aligned) so long explanations scroll instead of being clipped by
            flex centering — and tapping the text no longer flips it back. */}
        <div className="card flex min-h-0 flex-1 flex-col overflow-hidden">
          {!review.flipped ? (
            <button onClick={() => setReview({ ...review, flipped: true })} className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <span className="text-2xl font-bold text-text-primary">{card.title}</span>
              {card.reading && <span className="text-sm text-text-muted">{card.reading}</span>}
              <SpeakerButton text={card.title} reading={card.reading} forceLang={forceLang} />
              <span className="mt-2 text-xs text-text-muted">Chạm để lật</span>
            </button>
          ) : (
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-6" tabIndex={0} aria-label={`Mặt sau thẻ ${card.title}`}>
              <div className="mb-3 flex items-center gap-2 border-b border-[var(--border-color)] pb-2">
                <span className="text-lg font-bold text-text-primary">{card.title}</span>
                {card.reading && <span className="text-sm text-text-secondary">{card.reading}</span>}
              </div>
              <div className="note-prose lang-prose max-w-full break-words text-left text-sm leading-relaxed text-text-secondary">
                {/* Some saved explanations stored newlines as the literal two-char
                    sequence "\n" — turn those back into real breaks before markdown. */}
                <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>{card.body.replace(/\\n/g, '\n')}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
        {review.flipped ? (
          <div className="mt-3 shrink-0">
            <div className="grid grid-cols-4 gap-2">
              {RATINGS.map((r, k) => (
                <button key={r.q} onClick={() => void rate(r.q)} className={`rounded-xl py-2.5 text-sm font-semibold ring-1 transition hover:opacity-85 ${r.cls}`}>
                  {r.label}<span className="ml-1 text-xs opacity-70">({k + 1})</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-center text-xs text-white/70">Phím 1–4 để tự đánh giá · Esc để thoát (thẻ chưa đánh giá giữ nguyên lịch)</p>
          </div>
        ) : (
          <p className="mt-3 shrink-0 text-center text-xs text-white/70">Lật thẻ (chạm hoặc phím cách) rồi tự đánh giá để lên lịch ôn lại</p>
        )}
      </div>
    </motion.div>
  );
}

function FolderNode({ folder, depth, childrenOf, expanded, setExpanded, selected, setSelected, onAdd, onRename, onDelete, entries }: {
  folder: NotebookFolder; depth: number; childrenOf: Map<number | null, NotebookFolder[]>;
  expanded: Set<number>; setExpanded: (s: Set<number>) => void;
  selected: number | 'all' | 'root'; setSelected: (s: number | 'all' | 'root') => void;
  onAdd: (parentId: number | null) => void; onRename: (f: NotebookFolder) => void; onDelete: (f: NotebookFolder) => void;
  entries: NotebookEntrySummary[];
}) {
  const kids = childrenOf.get(folder.id) ?? [];
  const isOpen = expanded.has(folder.id);
  const count = entries.filter((e) => e.folderId === folder.id).length;
  const toggle = () => { const n = new Set(expanded); if (n.has(folder.id)) n.delete(folder.id); else n.add(folder.id); setExpanded(n); };
  const { setNodeRef, isOver } = useDroppable({ id: `nb-drop-${folder.id}`, data: { folderId: folder.id } });
  return (
    <div>
      <div ref={setNodeRef} className={`group flex items-center gap-1 rounded-lg pr-1 ${isOver ? 'bg-neon-violet/20 ring-1 ring-neon-violet/50' : selected === folder.id ? 'bg-neon-violet/15' : 'hover:bg-[var(--bg-surface)]'}`} style={{ paddingLeft: depth * 12 }}>
        <button onClick={kids.length ? toggle : undefined} className="p-1 text-text-muted">
          {kids.length ? (isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />) : <span className="inline-block w-[14px]" />}
        </button>
        <button onClick={() => setSelected(folder.id)} className={`flex min-w-0 flex-1 items-center gap-1.5 py-1.5 text-left text-sm ${selected === folder.id ? 'text-neon-violet' : 'text-text-secondary'}`}>
          <Folder size={15} className="shrink-0" />
          <span className="min-w-0 truncate">{folder.icon ? `${folder.icon} ` : ''}{folder.name}</span>
          {count > 0 && <span className="text-xs text-text-muted">({count})</span>}
        </button>
        <div className="flex shrink-0 opacity-0 transition group-hover:opacity-100">
          <button onClick={() => onAdd(folder.id)} title="Thư mục con" className="rounded p-1 text-text-muted hover:text-neon-violet"><Plus size={13} /></button>
          <button onClick={() => onRename(folder)} title="Đổi tên" className="rounded p-1 text-text-muted hover:text-neon-cyan"><Pencil size={12} /></button>
          <button onClick={() => onDelete(folder)} title="Xoá" className="rounded p-1 text-text-muted hover:text-neon-pink"><Trash2 size={12} /></button>
        </div>
      </div>
      {isOpen && kids.map((k) => (
        <FolderNode key={k.id} folder={k} depth={depth + 1} childrenOf={childrenOf} expanded={expanded} setExpanded={setExpanded} selected={selected} setSelected={setSelected} onAdd={onAdd} onRename={onRename} onDelete={onDelete} entries={entries} />
      ))}
    </div>
  );
}

function EntryViewer({ entry, code, folders, onClose, onEdit, onDelete, onMove }: {
  entry: NotebookEntry; code: string; folders: NotebookFolder[]; onClose: () => void; onEdit: () => void; onDelete: () => void; onMove: (folderId: number | null) => void;
}) {
  const forceLang = code === 'ja' ? 'ja-JP' : code === 'zh' ? 'zh-CN' : code === 'en' ? 'en-US' : undefined;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[200] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <motion.div initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="card flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl">
        <div className="flex items-center gap-2 border-b border-[var(--border-color)] px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading text-base font-semibold text-text-primary">{entry.title}</p>
            {entry.reading && <p className="truncate text-xs text-text-muted">{entry.reading}</p>}
          </div>
          <SpeakerButton text={entry.title} reading={entry.reading} forceLang={forceLang} size={16} className="h-8 w-8" />
          <button onClick={onClose} className="rounded-full p-1.5 text-text-muted hover:bg-[var(--bg-surface)]"><X size={18} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          <div className="note-prose lang-prose max-w-full break-words text-sm leading-relaxed text-text-secondary">
            <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>{entry.body.replace(/\\n/g, '\n')}</ReactMarkdown>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-color)] px-4 py-3">
          <select value={entry.folderId ?? ''} onChange={(e) => onMove(e.target.value ? Number(e.target.value) : null)} className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-2 py-1.5 text-xs text-text-primary outline-none">
            <option value="">📂 Chưa phân loại</option>
            {folders.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
          <div className="ml-auto flex gap-2">
            <button onClick={() => downloadMd(entry.title, entryMd(entry))} title="Tải .md" className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-text-secondary ring-1 ring-[var(--border-color)] hover:text-neon-violet"><Download size={14} /> .md</button>
            <button onClick={() => downloadPdf(entryMd(entry), `${entry.title.replace(/[\\/:*?"<>|]+/g, '_').slice(0, 60)}.pdf`)} title="Tải PDF" className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-text-secondary ring-1 ring-[var(--border-color)] hover:text-neon-violet"><FileText size={14} /> PDF</button>
            <button onClick={onEdit} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-text-secondary ring-1 ring-[var(--border-color)] hover:text-neon-violet"><Pencil size={14} /> Sửa</button>
            <button onClick={onDelete} className="inline-flex items-center gap-1.5 rounded-full bg-neon-pink/10 px-3 py-1.5 text-sm text-neon-pink ring-1 ring-neon-pink/30 hover:bg-neon-pink/20"><Trash2 size={14} /> Xoá</button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function EntryEditor({ value, onChange, onSave, onClose }: {
  value: { id: number | null; title: string; body: string }; onChange: (v: { id: number | null; title: string; body: string }) => void; onSave: () => void; onClose: () => void;
}) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[210] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <motion.div initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="card flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-color)] px-4 py-3">
          <p className="font-heading font-semibold text-text-primary">{value.id == null ? 'Mục mới' : 'Sửa mục'}</p>
          <button onClick={onClose} className="rounded-full p-1.5 text-text-muted hover:bg-[var(--bg-surface)]"><X size={18} /></button>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
          <input value={value.title} onChange={(e) => onChange({ ...value, title: e.target.value })} placeholder="Title" className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-text-primary outline-none focus:border-neon-violet/60" />
          <textarea value={value.body} onChange={(e) => onChange({ ...value, body: e.target.value })} placeholder="Content (Markdown supported)…" rows={10} className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-text-primary outline-none focus:border-neon-violet/60" />
        </div>
        <div className="flex justify-end gap-2 border-t border-[var(--border-color)] px-4 py-3">
          <button onClick={onClose} className="rounded-full bg-[var(--bg-surface)] px-4 py-2 text-sm text-text-secondary ring-1 ring-[var(--border-color)]">Hủy</button>
          <button onClick={onSave} className="rounded-full bg-neon-violet px-4 py-2 text-sm font-medium text-white hover:opacity-90">Lưu</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function errMsg(e: unknown): string {
  return (e as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Có lỗi, thử lại sau.';
}

function entryMd(e: { title: string; reading?: string | null; body: string }): string {
  return `# ${e.title}\n${e.reading ? `*${e.reading}*\n` : ''}\n${e.body.replace(/\\n/g, '\n')}\n`;
}
function downloadMd(name: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(name || 'note').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 80)}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
