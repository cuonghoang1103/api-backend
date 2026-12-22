'use client';

// SubjectView — the "home" of a subject: header + its own
// attachments/links (subject-level resources) + a list of its
// notes for quick navigation. Shown in the main pane when a
// subject is opened from the sidebar.

import { useCallback, useEffect, useState } from 'react';
import { FileText, Plus, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import type { NoteSubjectFull, NoteSubjectTree } from '@/types';
import { noteDatabaseApi, type NoteDatabaseSummary } from '@/lib/api';
import NoteResourcePanel from './NoteResourcePanel';
import NoteDatabaseTable from './NoteDatabaseTable';
import MyTasksPanel from './MyTasksPanel';
import { dn } from '@/components/notes/dn';

interface Props {
  subject: NoteSubjectFull;
  treeSubject?: NoteSubjectTree; // for the note list (from the loaded tree)
  onChanged: () => void;
  onSelectNote: (id: number) => void;
  onAddNote: (subjectId: number, chapterId: number | null) => void;
}

export default function SubjectView({ subject, treeSubject, onChanged, onSelectNote, onAddNote }: Props) {
  const directNotes = treeSubject?.notes ?? [];
  const chapters = treeSubject?.chapters ?? [];

  return (
    <div className="mx-auto w-full max-w-[760px] px-4 sm:px-6 py-6">
      <div className="mb-5 flex items-center gap-3">
        {subject.color && <span className="h-3.5 w-3.5 rounded-full" style={{ background: subject.color }} />}
        {subject.emoji && <span className="text-2xl">{subject.emoji}</span>}
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{subject.name}</h1>
      </div>
      {subject.description && <p className="mb-6 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{subject.description}</p>}

      {/* Notes list */}
      <section className="mb-7">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-500">{dn('nhieu|Ghi chú')}</h3>
          <button onClick={() => onAddNote(subject.id, null)} className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-teal-600 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-500/10 min-h-[32px]">
            <Plus className="h-3.5 w-3.5" /> {dn('Ghi chú mới')}
          </button>
        </div>
        {directNotes.length === 0 && chapters.length === 0 ? (
          <p className="px-1 text-[12px] text-slate-500 dark:text-slate-500 dark:text-slate-600">{dn('Chưa có ghi chú nào trong môn này.')}</p>
        ) : (
          <ul className="space-y-1">
            {directNotes.map((n) => (
              <li key={n.id}>
                <button onClick={() => onSelectNote(n.id)} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-white/[0.04] min-h-[40px]">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-500" />
                  <span className="truncate text-[13px] text-slate-800 dark:text-slate-200">{n.title || dn('Không có tiêu đề')}</span>
                </button>
              </li>
            ))}
            {chapters.map((ch) => (
              <li key={`ch-${ch.id}`} className="pt-1">
                <div className="px-1 pb-1 text-[11px] font-medium text-slate-500 dark:text-slate-500">{ch.title}</div>
                <ul className="space-y-1">
                  {ch.notes.map((n) => (
                    <li key={n.id}>
                      <button onClick={() => onSelectNote(n.id)} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 pl-4 text-left hover:bg-slate-100 dark:hover:bg-white/[0.04] min-h-[40px]">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-500" />
                        <span className="truncate text-[13px] text-slate-800 dark:text-slate-200">{n.title || dn('Không có tiêu đề')}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Typed databases (Phase 5) */}
      <SubjectDatabases subjectId={subject.id} />

      {/* Subject-level resources */}
      <div className="rounded-xl border border-slate-200 dark:border-white/[0.05] bg-slate-100 dark:bg-white/[0.015] p-4">
        <NoteResourcePanel parent={{ subjectId: subject.id }} attachments={subject.attachments} links={subject.links} onChanged={onChanged} />
      </div>
    </div>
  );
}

/**
 * Databases attached to this subject. They inherit the subject's share, so
 * the backend decides who may write; `canEdit` here only controls whether the
 * editing affordances are rendered.
 */
function SubjectDatabases({ subjectId }: { subjectId: number }) {
  const [databases, setDatabases] = useState<NoteDatabaseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    const res = await noteDatabaseApi.listBySubject(subjectId);
    setDatabases(res.data.data);
  }, [subjectId]);

  useEffect(() => {
    setLoading(true);
    load().catch(() => { /* a subject with no access simply shows nothing */ })
      .finally(() => setLoading(false));
  }, [load]);

  const create = async () => {
    if (creating) return;
    setCreating(true);
    try {
      await noteDatabaseApi.create({ subjectId, title: dn('Bảng mới') });
      await load();
      toast.success(dn('Đã tạo bảng mới'));
    } catch { toast.error(dn('Không tạo được bảng')); }
    finally { setCreating(false); }
  };

  /**
   * Dựng cặp bảng Dự án ↔ Công việc.
   *
   * Toàn bộ việc nối cột nằm ở BACKEND (`createTaskWorkspace`): mười mấy bước
   * và thứ tự giữa chúng là bắt buộc — quan hệ cần bảng đích có trước, tổng
   * hợp cần quan hệ có trước, công thức cần tổng hợp có trước. Làm ở client
   * nghĩa là mười mấy lượt gọi mạng, và đứt giữa chừng thì để lại một bộ khung
   * dựng dở mà người dùng không biết thiếu gì.
   */
  /** Danh sách mẫu — `null` nghĩa là chưa mở bộ chọn. */
  const [templates, setTemplates] = useState<{ key: string; title: string; icon: string; description: string }[] | null>(null);

  const openTemplates = () => {
    if (templates !== null) { setTemplates(null); return; }
    // Nạp mỗi lần mở thay vì nhớ lại: danh sách mẫu là hằng số ở backend, nên
    // một lượt gọi nhẹ hơn hẳn việc nuôi thêm một tầng nhớ đệm.
    void noteDatabaseApi.listTemplates()
      .then((res) => setTemplates(res.data.data))
      .catch(() => toast.error(dn('Không tải được danh sách mẫu')));
  };

  const useTemplate = async (key: string) => {
    setCreating(true);
    try {
      await noteDatabaseApi.applyTemplate(subjectId, key);
      setTemplates(null);
      await load();
    } catch {
      toast.error(dn('Không dựng được bảng từ mẫu'));
    } finally { setCreating(false); }
  };

  const createWorkspace = async () => {
    setCreating(true);
    try {
      await noteDatabaseApi.createTaskWorkspace(subjectId);
      await load();
    } catch {
      toast.error(dn('Không dựng được bộ quản lý công việc'));
    } finally { setCreating(false); }
  };

  return (
    <section className="mb-8">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">{dn('Cơ sở dữ liệu')}</h2>
        <button
          onClick={create}
          disabled={creating}
          className="flex min-h-8 items-center gap-1 rounded-md px-2 py-1 text-[11px] text-teal-600 hover:bg-teal-100 disabled:opacity-50 dark:hover:bg-teal-500/10 dark:text-teal-300"
        >
          <Plus className="h-3 w-3" aria-hidden="true" /> {dn('Bảng mới')}
        </button>
        <button
          type="button"
          onClick={openTemplates}
          className="flex min-h-8 items-center gap-1 rounded-md px-2 py-1 text-[11px] text-indigo-600 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
        >
          <Sparkles className="h-3 w-3" aria-hidden="true" /> {dn('Dùng mẫu')}
        </button>
      </div>

      {/* Bộ chọn mẫu. Hiện ngay trong khối này chứ không mở hộp thoại: nó chỉ
          là một danh sách bấm-là-xong, mà hộp thoại thì cần quản lý tiêu điểm,
          phím Esc và lớp phủ — trả giá đó cho một danh sách tám dòng là thừa. */}
      {templates !== null && (
        <div className="mb-3 grid grid-cols-1 gap-1.5 rounded-lg border border-slate-200 p-2 sm:grid-cols-2 dark:border-white/[0.08]">
          {templates.map((tpl) => (
            <button
              key={tpl.key}
              type="button"
              disabled={creating}
              onClick={() => void useTemplate(tpl.key)}
              className="flex items-start gap-2 rounded-md px-2 py-1.5 text-left hover:bg-slate-100 disabled:opacity-50 dark:hover:bg-white/[0.06]"
            >
              <span className="text-base leading-none" aria-hidden>{tpl.icon}</span>
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] font-medium text-slate-800 dark:text-slate-100">{tpl.title}</span>
                <span className="block text-[11px] leading-snug text-slate-500">{tpl.description}</span>
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTemplates(null)}
            className="col-span-full rounded px-2 py-1 text-[11px] text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            {dn('Đóng')}
          </button>
        </div>
      )}

      {/* Bộ khung dựng sẵn — chỉ mời khi môn CHƯA có bảng nào. Sau đó ẩn đi:
          bấm hai lần sẽ ra hai cặp bảng trùng tên và người dùng không biết
          cặp nào là cặp thật. */}
      {!loading && databases.length === 0 && (
        <button
          type="button"
          onClick={createWorkspace}
          disabled={creating}
          className="mb-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-teal-400/60 px-3 py-3 text-[12.5px] text-teal-700 hover:bg-teal-50 disabled:opacity-50 dark:text-teal-300 dark:hover:bg-teal-500/10"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {dn('Dựng sẵn bộ quản lý công việc (Dự án ↔ Công việc, đã nối tiến độ và cảnh báo trễ hạn)')}
        </button>
      )}
      {loading ? (
        <p className="text-[13px] text-slate-500">{dn('Đang tải…')}</p>
      ) : databases.length === 0 ? (
        <p className="text-[13px] text-slate-500">{dn('Chưa có bảng nào trong môn này.')}</p>
      ) : (
        <div className="space-y-4">
          {databases.map((database) => (
            <NoteDatabaseTable
              key={database.id}
              databaseId={database.id}
              canEdit
              onDeleted={() => { void load(); }}
            />
          ))}
        </div>
      )}

      <div className="mt-4">
        <MyTasksPanel />
      </div>
    </section>
  );
}
