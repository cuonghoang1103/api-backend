'use client';

/**
 * Danh sách mục của MỘT bài chia theo nhóm học (29/11/2026 — nhomHoc.ts): nhóm có số thứ tự, gập/mở,
 * nhóm hiện tại (chứa mục chưa xong đầu tiên) mở sẵn, nhóm khác gọn một dòng "N mục · x/N xong".
 * Dùng ở mục lục bên trái (CoursePage) và Tổng quan buổi (TongQuan). Màu theo biến `--lh-*` của khoá
 * ⇒ đúng cả nền sáng lẫn `html.theme-dark`.
 */
import type { ReactNode } from 'react';
import { Check, ChevronDown, ChevronRight, PlayCircle } from 'lucide-react';
import { isReady } from './manifest';
import { Inline } from './Blocks';
import { mucHocTiep, type NhomDaXep } from './nhomHoc';
import type { Lesson } from './types';
import s from './course.module.css';
import { useChu } from './chu/useChu';

export function NutHocTiep({ nhom, done, onOpen, gon }: { nhom: NhomDaXep[]; done: string[]; onOpen: (l: Lesson) => void; gon?: boolean }) {
  const cx = useChu();
  const tiep = mucHocTiep(nhom, done, isReady);
  if (!tiep) return <div className={s.nhXongHet}><Check size={14} strokeWidth={3} /> {cx.xongMoiMuc}</div>;
  return (
    <button type="button" className={`${s.nhHocTiep} ${gon ? s.nhHocTiepGon : ''}`} onClick={() => onOpen(tiep.lesson)}>
      <PlayCircle size={gon ? 18 : 20} className={s.nhHocTiepIcon} aria-hidden />
      <span className="min-w-0">
        <span className={s.nhHocTiepNhan}>{cx.hocTiep} · <span className={s.emo} aria-hidden>{tiep.nhom.bieuTuong} </span>{tiep.nhom.ten}</span>
        <span className={s.nhHocTiepTen}><Inline text={tiep.lesson.title} /></span>
      </span>
    </button>
  );
}

export function NhomHocList({ nhom, done, moKey, mo, setMo, activeId, renderItem }: {
  nhom: NhomDaXep[];
  done: string[];
  /** Tiền tố khoá trạng thái gập/mở (vd. số buổi). */
  moKey: string;
  mo: Record<string, boolean>;
  setMo: (m: Record<string, boolean>) => void;
  /** Mục đang mở — nhóm chứa nó cũng mở sẵn. */
  activeId?: string;
  renderItem: (l: Lesson, so: number) => ReactNode;
}) {
  const cx = useChu();
  const xong = new Set(done);
  const hienTai = mucHocTiep(nhom, done, isReady)?.nhom.id;
  return (
    <div className={s.nhDs}>
      {nhom.map((g, i) => {
        const k = `${moKey}:${g.nhom.id}`;
        const coBai = g.lessons.filter(isReady);
        const daXong = coBai.filter((l) => xong.has(l.id)).length;
        const xongNhom = coBai.length > 0 && daXong === coBai.length;
        const moN = mo[k] ?? (g.nhom.id === hienTai || (!!activeId && g.lessons.some((l) => l.id === activeId)));
        return (
          <section key={k} className={`${s.nhNhom} ${moN ? s.nhNhomMo : ''} ${g.nhom.id === hienTai ? s.nhNhomHienTai : ''}`}>
            <button type="button" className={s.nhDau} aria-expanded={moN} onClick={() => setMo({ ...mo, [k]: !moN })}>
              <span className={`${s.nhSo} ${xongNhom ? s.nhSoXong : ''}`} aria-hidden>{xongNhom ? <Check size={13} strokeWidth={3} /> : i + 1}</span>
              <span className={s.nhChu}>
                <span className={s.nhTen}><span className={s.emo} aria-hidden>{g.nhom.bieuTuong} </span>{g.nhom.ten}</span>
                <span className={s.nhDem}>
                  {cx.mucXong(g.lessons.length, daXong, coBai.length)}
                  {g.nhom.id === hienTai && <em className={s.nhDangHoc}>{cx.dangHocThuong}</em>}
                </span>
              </span>
              {moN ? <ChevronDown size={16} className={s.nhMui} aria-hidden /> : <ChevronRight size={16} className={s.nhMui} aria-hidden />}
            </button>
            {moN && (
              <div className={s.nhThan}>
                {g.nhom.moTa && <p className={s.nhMoTa}>{g.nhom.moTa}</p>}
                {g.lessons.map((l, j) => renderItem(l, j + 1))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
