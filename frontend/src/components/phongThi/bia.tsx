'use client';

/** Bìa môn (đúng ảnh và đúng component của Academy, thêm nhãn EXAM), biểu tượng, màu học kỳ và vòng tiến độ của phòng thi. */
import type { ReactNode } from 'react';
import { ClipboardCheck, Flower2, GraduationCap, Laptop, Leaf, ListChecks, Sun, Timer, BookOpenCheck, type LucideIcon } from 'lucide-react';
import { AnhBia } from '@/components/courses/chuong-trinh/KhoaHoc';
import type { LoaiDe, MonDau } from '@/lib/phongThi/api';
import { chu, ten, type L } from './dungChung';
import b from './bia.module.css';

export function BiaMon({ m, L, className, children }: { m: Pick<MonDau, 'ma' | 'ten' | 'web' | 'bia'>; L: L; className?: string; children?: ReactNode }) {
  return (
    <div className={`${b.bia} ${className ?? ''}`}>
      <AnhBia m={{ thumbnailUrl: m.bia, courseCode: m.web ? null : m.ma }} ten={ten(m.ten, L)} rong="280px" className={b.anh} />
      <span className={b.exam} aria-hidden="true">EXAM<i /><i data-to /><i /><i /></span>
      {children}
    </div>
  );
}

/** Ba việc của phòng thi, mỗi việc một biểu tượng và một màu ở mọi trang (lớp g.thi, g.on, g.hoc). */
export const BtThi = () => <Timer size={16} strokeWidth={1.7} aria-hidden="true" />;
export const BtOn = () => <BookOpenCheck size={16} strokeWidth={1.7} aria-hidden="true" />;
export const BtHoc = () => <GraduationCap size={17} strokeWidth={1.7} aria-hidden="true" />;

const BT_LOAI: Record<LoaiDe, LucideIcon> = { FE: ListChecks, PE: Laptop, PT: ClipboardCheck };
export function BtLoai({ loai, co = 18 }: { loai: LoaiDe; co?: number }) { const X = BT_LOAI[loai]; return <X size={co} strokeWidth={1.6} aria-hidden="true" />; }

export type MuaThi = 'SP' | 'SU' | 'FA';
export const muaCua = (ky: string | null | undefined): MuaThi | undefined => (/^(SP|SU|FA)/.exec(ky ?? '')?.[1] as MuaThi | undefined);
const BT_MUA: Record<MuaThi, LucideIcon> = { SP: Flower2, SU: Sun, FA: Leaf };
export function BtMua({ mua, co = 18 }: { mua: MuaThi; co?: number }) { const X = BT_MUA[mua]; return <X size={co} strokeWidth={1.6} aria-hidden="true" />; }
export const tenKy = (ky: string, L: L) => { const m = muaCua(ky); const nam = `20${ky.slice(2)}`; return m ? { SP: chu(L)(`Xuân ${nam}`, `Spring ${nam}`), SU: chu(L)(`Hè ${nam}`, `Summer ${nam}`), FA: chu(L)(`Thu ${nam}`, `Fall ${nam}`) }[m] : ky; };

/** Vòng tiến độ có số ở giữa. `phan` từ 0 tới 1. */
export function Vong({ phan, kieu, co = 46, children }: { phan: number; kieu?: 'dat' | 'chua' | 'do'; co?: number; children?: ReactNode }) {
  const r = 20; const c = 2 * Math.PI * r;
  return (
    <span className={b.vong} data-kieu={kieu} style={{ width: co, height: co }}>
      <svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r={r} /><circle cx="23" cy="23" r={r} pathLength={c} strokeDasharray={`${Math.max(0, Math.min(1, phan)) * c} ${c}`} /></svg>
      <span>{children}</span>
    </span>
  );
}
