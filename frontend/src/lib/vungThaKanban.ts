/**
 * Vùng thả của bảng nhiều cột (WEB-35, 22/12/2026).
 *
 * `closestCorners` của dnd-kit so tổng khoảng cách 4 GÓC. Cột trống mà cao (18 thẻ ở cột bên kéo cả hàng cao
 * theo) có hai góc dưới ở rất xa ⇒ thua một thẻ nhỏ của cột BÊN CẠNH ⇒ thẻ rơi sang cột bên và lưu sai trạng thái.
 *
 * Luật ở đây:
 *  1. Con trỏ nằm trong ô (cột × làn) nào thì vào đúng ô đó; khe hẹp giữa hai cột tính cho cột gần hơn.
 *  2. Rồi mới chọn chỗ chèn, CHỈ trong các thẻ của ô đó.
 *  3. Con trỏ ra ngoài mọi cột (hoặc ngoài khung cuộn đang nhìn thấy) ⇒ không có đích ⇒ huỷ.
 *  4. Bàn phím không có con trỏ ⇒ dùng mép trên của thẻ đang nhấc.
 */
import type { PointerEvent } from 'react';
import {
  PointerSensor, type ClientRect, type Collision, type CollisionDetection, type KeyboardCoordinateGetter,
  type PointerSensorOptions, type UniqueIdentifier,
} from '@dnd-kit/core';

/** Chuột + bút. Ngón tay để `TouchSensor` lo (giữ rồi kéo) — không thì trình duyệt cuộn trang và huỷ lượt kéo. */
export class ChuotSensor extends PointerSensor {
  static activators = [{
    eventName: 'onPointerDown' as const,
    handler: ({ nativeEvent: e }: PointerEvent, { onActivation }: PointerSensorOptions) => {
      if (!e.isPrimary || e.button !== 0 || e.pointerType === 'touch') return false;
      onActivation?.({ event: e });
      return true;
    },
  }];
}

type Diem = { x: number; y: number };
type Khung = Pick<ClientRect, 'left' | 'right' | 'top' | 'bottom'>;

/** Nửa khe giữa hai cột (gap-3 = 12px) — thả vào khe vẫn tính là thả vào cột gần hơn. */
const LE_KHE = 8;
/** Bàn phím: điểm dò nằm ngay dưới mép trên thẻ đang nhấc. */
const LE_PHIM = 4;

const giuaX = (r: Khung) => (r.left + r.right) / 2;
const giuaY = (r: Khung) => (r.top + r.bottom) / 2;
const chua = (r: Khung, p: Diem) => p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom;
function cach(r: Khung, p: Diem): number {
  const dx = Math.max(r.left - p.x, 0, p.x - r.right);
  const dy = Math.max(r.top - p.y, 0, p.y - r.bottom);
  return Math.hypot(dx, dy);
}

interface O { id: UniqueIdentifier; rect: ClientRect }

function oChua(cot: O[], p: Diem, le = LE_KHE): O | undefined {
  const trong = cot.find((c) => chua(c.rect, p));
  if (trong) return trong;
  let gan: O | undefined;
  let min = le;
  for (const c of cot) {
    const d = cach(c.rect, p);
    if (d <= min && (gan === undefined || d < min)) { gan = c; min = d; }
  }
  return gan;
}

/** Thẻ thuộc ô = tâm thẻ nằm trong ô; xếp từ trên xuống. */
const theTrongO = (the: O[], o: O) =>
  the.filter((t) => chua(o.rect, { x: giuaX(t.rect), y: giuaY(t.rect) })).sort((a, b) => a.rect.top - b.rect.top);

export interface TuyChonVungTha {
  laCot: (id: UniqueIdentifier) => boolean;
  /** Khung cuộn đang nhìn thấy — phần cột bị cuộn khuất không nhận thẻ. */
  khung?: () => Khung | null | undefined;
  /** Còn cách ô bao xa thì vẫn tính vào ô (mặc định nửa khe cột). */
  le?: number;
}

export function taoVungThaKanban({ laCot, khung, le }: TuyChonVungTha): CollisionDetection {
  return ({ active, collisionRect, droppableRects, droppableContainers, pointerCoordinates }) => {
    const theoId = new Map(droppableContainers.map((c) => [c.id, c]));
    const cot: O[] = [];
    const the: O[] = [];
    for (const c of droppableContainers) {
      const rect = droppableRects.get(c.id);
      if (rect) (laCot(c.id) ? cot : the).push({ id: c.id, rect });
    }
    const ra = (id: UniqueIdentifier): Collision[] => [{ id, data: { droppableContainer: theoId.get(id), value: 0 } }];

    const banPhim = !pointerCoordinates;
    const p: Diem = pointerCoordinates ?? { x: giuaX(collisionRect), y: collisionRect.top + LE_PHIM };
    if (!banPhim) {
      const k = khung?.();
      if (k && !chua(k, p)) return [];
    }
    const o = oChua(cot, p, le);
    if (!o) return [];

    const ds = theTrongO(the, o);
    if (!ds.length) return ra(o.id);
    const cungO = ds.some((t) => t.id === active.id);
    if (cungO && !banPhim) {
      // Sắp lại trong cột: thẻ có tâm gần con trỏ nhất.
      return ra(ds.reduce((a, b) => (Math.abs(giuaY(b.rect) - p.y) < Math.abs(giuaY(a.rect) - p.y) ? b : a)).id);
    }
    // Sang cột khác: chèn TRƯỚC thẻ đầu tiên còn nằm dưới con trỏ; dưới hết ⇒ trả cột (chèn cuối).
    const duoi = ds.find((t) => giuaY(t.rect) >= p.y);
    return ra(duoi ? duoi.id : cungO ? ds[ds.length - 1].id : o.id);
  };
}

/**
 * Phím mũi tên: ←/→ sang đúng cột KỀ BÊN cùng làn (kể cả cột trống), ↑/↓ đi từng thẻ trong cột.
 * `sortableKeyboardCoordinates` mặc định cũng dùng closestCorners nên nhảy qua cột trống.
 */
export function taoPhimKanban(laCot: (id: UniqueIdentifier) => boolean): KeyboardCoordinateGetter {
  return (event, { context: { active, collisionRect, droppableRects, droppableContainers } }) => {
    const { code } = event;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(code)) return undefined;
    event.preventDefault();
    if (!active || !collisionRect) return undefined;
    const cot: O[] = [];
    const the: O[] = [];
    for (const c of droppableContainers.getEnabled()) {
      const rect = droppableRects.get(c.id);
      if (rect) (laCot(c.id) ? cot : the).push({ id: c.id, rect });
    }
    const p: Diem = { x: giuaX(collisionRect), y: collisionRect.top + LE_PHIM };
    const o = oChua(cot, p);
    if (!o) return undefined;

    if (code === 'ArrowLeft' || code === 'ArrowRight') {
      const huong = code === 'ArrowRight' ? 1 : -1;
      const ke = cot
        .filter((c) => c.id !== o.id && Math.abs(c.rect.top - o.rect.top) < 2 && (c.rect.left - o.rect.left) * huong > 0)
        .sort((a, b) => (a.rect.left - b.rect.left) * huong)[0];
      if (!ke) return undefined;
      const ds = theTrongO(the, ke);
      const dich = ds.find((t) => giuaY(t.rect) >= p.y);
      if (dich) return { x: dich.rect.left, y: dich.rect.top };
      const cuoi = ds[ds.length - 1];
      return cuoi ? { x: cuoi.rect.left, y: cuoi.rect.bottom + 1 } : { x: ke.rect.left + 8, y: ke.rect.top + 8 };
    }
    const ds = theTrongO(the, o);
    if (code === 'ArrowDown') {
      const sau = ds.find((t) => t.rect.top > collisionRect.top + 1);
      if (sau) return { x: sau.rect.left, y: sau.rect.top };
      const cuoi = ds[ds.length - 1];
      const cungO = ds.some((t) => t.id === active.id);
      return cuoi && !cungO && collisionRect.top <= cuoi.rect.top + 1 ? { x: cuoi.rect.left, y: cuoi.rect.bottom + 1 } : undefined;
    }
    const truoc = ds.filter((t) => t.rect.top < collisionRect.top - 1).pop();
    return truoc ? { x: truoc.rect.left, y: truoc.rect.top } : undefined;
  };
}
