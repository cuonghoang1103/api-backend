'use client';

/**
 * Hàng chờ phát (bài người dùng tự xếp) — KÉO THẢ để đổi thứ tự (08/12/2026).
 *
 * Ba cách đổi chỗ, cùng ra một hành động `reorderManualQueue` của store:
 *  - Chuột / cảm ứng: kéo tay nắm ⠿ (dnd-kit PointerSensor; tay nắm `touch-none` để vuốt trên
 *    điện thoại không bị trang cuộn mất).
 *  - Bàn phím kiểu dnd-kit: Tab tới tay nắm ⇒ Space/Enter nhấc ⇒ ↑/↓ ⇒ Space thả, Esc huỷ.
 *  - Nút ↑ / ↓ trên từng dòng (luôn hiện trên điện thoại) và phím tắt Alt + ↑/↓ khi đang đứng ở
 *    một dòng — cách đơn giản nhất cho người dùng bàn phím và trình đọc màn hình.
 * Mỗi lần đổi chỗ có câu thông báo cho trình đọc màn hình (aria-live), tiếng Việt.
 * Dùng @dnd-kit có sẵn trong repo (cùng thư viện với QueuePopover của GlobalMusicPlayer).
 */
import { useCallback, useMemo, useState } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, ChevronUp, GripVertical, X } from 'lucide-react';
import { useMusicStore } from '@/store/musicStore';
import type { Track } from '@/types';

function laAnhHopLe(url: unknown): url is string {
  return typeof url === 'string' && (url.startsWith('http') || url.startsWith('/uploads/'));
}

/** Phát ngay một bài trong hàng chờ (rút nó khỏi hàng). */
function phatNgay(t: Track) {
  const st = useMusicStore.getState();
  st.removeFromManualQueue(t.id);
  const idx = st.tracks.findIndex((x) => x.id === t.id);
  if (idx >= 0) st.playTrackAtIndex(idx); else st.playTrack(t);
}

interface DongProps {
  track: Track;
  viTri: number;
  tong: number;
  onDoi: (tu: number, toi: number) => void;
  onBo: () => void;
}

function DongHangCho({ track, viTri, tong, onDoi, onBo }: DongProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: track.id,
    attributes: { roleDescription: 'bài kéo thả được' },
  });
  const dauTien = viTri === 0;
  const cuoiCung = viTri === tong - 1;

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="nhac-hang-dong group"
      data-dang-keo={isDragging || undefined}
      onKeyDown={(e) => {
        // Alt + ↑/↓: đổi chỗ nhanh khi đang đứng ở bất kỳ nút nào của dòng.
        if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
        e.preventDefault();
        if (e.key === 'ArrowUp' && !dauTien) onDoi(viTri, viTri - 1);
        if (e.key === 'ArrowDown' && !cuoiCung) onDoi(viTri, viTri + 1);
      }}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="nhac-hang-nam touch-none"
        aria-label={`Kéo để đổi chỗ “${track.title}” (vị trí ${viTri + 1} / ${tong})`}
        title="Kéo để đổi chỗ (hoặc Space rồi ↑/↓)"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-3.5 w-3.5" aria-hidden />
      </button>
      <button
        type="button"
        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
        onClick={() => phatNgay(track)}
        title={`Phát ngay: ${track.title}`}
      >
        <span className="h-8 w-8 shrink-0 overflow-hidden rounded-md nhac-bg-phu">
          {laAnhHopLe(track.coverImage) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={track.coverImage}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
              onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
            />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-semibold nhac-c1">{track.title}</span>
          <span className="block truncate text-[11px] nhac-c3">{track.artist}</span>
        </span>
      </button>
      <div className="nhac-hang-nut">
        <button
          type="button"
          aria-disabled={dauTien}
          onClick={() => { if (!dauTien) onDoi(viTri, viTri - 1); }}
          aria-label={`Đưa “${track.title}” lên trên`}
          title="Lên trên (Alt + ↑)"
        >
          <ChevronUp className="h-3.5 w-3.5" aria-hidden />
        </button>
        <button
          type="button"
          aria-disabled={cuoiCung}
          onClick={() => { if (!cuoiCung) onDoi(viTri, viTri + 1); }}
          aria-label={`Đưa “${track.title}” xuống dưới`}
          title="Xuống dưới (Alt + ↓)"
        >
          <ChevronDown className="h-3.5 w-3.5" aria-hidden />
        </button>
        <button
          type="button"
          onClick={onBo}
          aria-label={`Bỏ “${track.title}” khỏi hàng chờ`}
          title="Bỏ khỏi hàng chờ"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>
    </li>
  );
}

export default function HangChoKeoTha({ hang }: { hang: Track[] }) {
  const reorderManualQueue = useMusicStore((s) => s.reorderManualQueue);
  const removeFromManualQueue = useMusicStore((s) => s.removeFromManualQueue);
  const clearManualQueue = useMusicStore((s) => s.clearManualQueue);
  const [thongBao, setThongBao] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const ids = useMemo(() => hang.map((t) => t.id), [hang]);
  const ten = useCallback((id: UniqueIdentifier) => hang.find((t) => t.id === id)?.title ?? 'bài', [hang]);
  const viTriCua = useCallback((id: UniqueIdentifier) => ids.indexOf(String(id)) + 1, [ids]);

  const doiCho = useCallback((tu: number, toi: number) => {
    if (tu === toi || tu < 0 || toi < 0 || tu >= hang.length || toi >= hang.length) return;
    reorderManualQueue(arrayMove(ids, tu, toi));
    setThongBao(`Đã chuyển “${hang[tu].title}” tới vị trí ${toi + 1} / ${hang.length}.`);
  }, [hang, ids, reorderManualQueue]);

  const onDragEnd = useCallback((e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    reorderManualQueue(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  }, [ids, reorderManualQueue]);

  const announcements: Announcements = useMemo(() => ({
    onDragStart: ({ active }) => `Đã nhấc “${ten(active.id)}”, đang ở vị trí ${viTriCua(active.id)} / ${ids.length}. Mũi tên lên/xuống để di chuyển, Space để thả, Esc để huỷ.`,
    onDragOver: ({ active, over }) => (over ? `“${ten(active.id)}” sẽ tới vị trí ${viTriCua(over.id)} / ${ids.length}.` : `“${ten(active.id)}” đang ở ngoài danh sách.`),
    onDragEnd: ({ active, over }) => (over ? `Đã thả “${ten(active.id)}” vào vị trí ${viTriCua(over.id)} / ${ids.length}.` : `Đã thả “${ten(active.id)}”, thứ tự giữ nguyên.`),
    onDragCancel: ({ active }) => `Đã huỷ, “${ten(active.id)}” về chỗ cũ.`,
  }), [ids.length, ten, viTriCua]);

  if (hang.length === 0) return null;

  return (
    <div className="mb-2">
      <div className="mb-1 flex items-center justify-between gap-2">
        <p className="text-[11px] nhac-c3">
          Hàng chờ của bạn · {hang.length} bài
          <span className="hidden sm:inline"> — kéo ⠿ hoặc dùng ↑↓ để đổi thứ tự</span>
        </p>
        <button
          type="button"
          className="rounded px-1.5 py-0.5 text-[11px] nhac-c3 nhac-hover-phu"
          onClick={() => { clearManualQueue(); setThongBao('Đã xoá hết hàng chờ.'); }}
          title="Bỏ mọi bài khỏi hàng chờ"
        >
          Xoá hết
        </button>
      </div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable: 'Nhấn Space hoặc Enter để nhấc bài lên, mũi tên lên/xuống để đổi chỗ, Space để thả, Esc để huỷ. Hoặc dùng Alt + mũi tên lên/xuống.',
          },
        }}
      >
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <ol className="nhac-hang-ds" aria-label="Hàng chờ phát — đổi thứ tự được">
            {hang.map((t, i) => (
              <DongHangCho
                key={t.id}
                track={t}
                viTri={i}
                tong={hang.length}
                onDoi={doiCho}
                onBo={() => { removeFromManualQueue(t.id); setThongBao(`Đã bỏ “${t.title}” khỏi hàng chờ.`); }}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
      <p className="sr-only" aria-live="polite">{thongBao}</p>
    </div>
  );
}
