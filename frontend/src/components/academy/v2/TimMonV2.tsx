'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, Search, X } from 'lucide-react';
import type { Course } from '@/types';
import { AnhBia } from '@/components/courses/chuong-trinh/KhoaHoc';
import { cn, pickLang } from '@/lib/utils';
import { giaiMa, type BoChuAcademyV2, type NgonNgu } from './chuAcademyV2';
import s from './academyV2.module.css';

export interface TimMonV2Props {
  allCourses: Course[];
  soKhoaCu: number;
  hienKhoaCu: boolean;
  doiHienKhoaCu: () => void;
  nn: NgonNgu;
  c: BoChuAcademyV2;
}

export default function TimMonV2({
  allCourses,
  soKhoaCu,
  hienKhoaCu,
  doiHienKhoaCu,
  nn,
  c,
}: TimMonV2Props) {
  const router = useRouter();
  const inputId = useId();
  const listboxId = useId();

  const [query, setQuery] = useState('');
  const [moPanel, setMoPanel] = useState(false);
  const [chiSoChon, setChiSoChon] = useState(-1);

  const hopTimRef = useRef<HTMLDivElement>(null);
  const danhSachRef = useRef<HTMLDivElement>(null);

  const ketQua = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allCourses
      .filter(
        (item) =>
          (item.courseCode || '').toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          giaiMa(item.title).toLowerCase().includes(q),
      )
      .sort((a, b) => {
        const ac = (a.courseCode || '').toLowerCase();
        const bc = (b.courseCode || '').toLowerCase();
        const aExact = ac === q ? 0 : 1;
        const bExact = bc === q ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
        return ac.localeCompare(bc);
      })
      .slice(0, 12);
  }, [query, allCourses]);

  const hienDropdown = moPanel && query.trim().length > 0;

  useEffect(() => {
    setChiSoChon(-1);
  }, [query]);

  useEffect(() => {
    if (!hienDropdown) return;
    const onPointerDown = (e: MouseEvent) => {
      if (hopTimRef.current && !hopTimRef.current.contains(e.target as Node)) {
        setMoPanel(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [hienDropdown]);

  useEffect(() => {
    if (!hienDropdown || chiSoChon < 0) return;
    const muc = ketQua[chiSoChon];
    if (!muc || !danhSachRef.current) return;
    const opt = danhSachRef.current.querySelector<HTMLElement>(`[data-opt-idx="${chiSoChon}"]`);
    opt?.scrollIntoView({ block: 'nearest' });
  }, [chiSoChon, hienDropdown, ketQua]);

  const xoaTim = () => {
    setQuery('');
    setMoPanel(false);
    setChiSoChon(-1);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      if (query || moPanel) {
        e.preventDefault();
        xoaTim();
      }
      return;
    }

    if (!query.trim()) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setMoPanel(true);
      if (ketQua.length > 0) {
        setChiSoChon((prev) => (prev + 1) % ketQua.length);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setMoPanel(true);
      if (ketQua.length > 0) {
        setChiSoChon((prev) => (prev <= 0 ? ketQua.length - 1 : prev - 1));
      }
      return;
    }

    if (e.key === 'Enter' && hienDropdown && ketQua.length > 0) {
      const dich = ketQua[chiSoChon >= 0 ? chiSoChon : 0];
      if (dich) {
        e.preventDefault();
        xoaTim();
        router.push(`/courses/${dich.slug}`);
      }
    }
  };

  const idDangChon =
    hienDropdown && chiSoChon >= 0 && ketQua[chiSoChon]
      ? `${listboxId}-opt-${ketQua[chiSoChon]!.id}`
      : undefined;

  return (
    <div className="mt-6 flex flex-col gap-2 sm:mt-8 lg:flex-row lg:items-center lg:justify-between">
      {/* Khung tìm kiếm: tuyệt đối không đặt trong tổ tiên overflow-hidden */}
      <div ref={hopTimRef} className="relative w-full lg:w-96">
        <label htmlFor={inputId} className="sr-only">
          {c.timKiemNhan}
        </label>
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ct-text-3"
        />
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={hienDropdown}
          aria-controls={listboxId}
          aria-activedescendant={idDangChon}
          autoComplete="off"
          value={query}
          onFocus={() => setMoPanel(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setMoPanel(true);
          }}
          onKeyDown={onKeyDown}
          placeholder={c.timKiemGoiY}
          className="ct-anim h-10 w-full rounded-ct-sm border border-ct-border bg-ct-surface pl-9 pr-9 text-ct-sm text-ct-text transition-colors duration-[120ms] placeholder:text-ct-text-3 hover:border-ct-border-strong focus:border-ct-accent focus:outline-none focus:ring-2 focus:ring-ct-accent-soft"
        />
        {query && (
          <button
            type="button"
            onClick={xoaTim}
            aria-label={c.xoaTimKiem}
            className="ct-anim ct-focus absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-ct-xs text-ct-text-3 transition-colors duration-[120ms] hover:bg-ct-surface-2 hover:text-ct-text max-lg:right-0 max-lg:h-10 max-lg:w-10"
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}

        {hienDropdown && (
          <div
            id={listboxId}
            ref={danhSachRef}
            role="listbox"
            aria-label={c.timKiemNhan}
            className="absolute left-0 right-0 z-30 mt-2 max-h-[420px] overflow-y-auto rounded-ct-lg border border-ct-border bg-ct-surface py-1 shadow-ct-3"
          >
            {ketQua.length === 0 ? (
              <div
                role="option"
                aria-disabled="true"
                aria-selected={false}
                className="px-4 py-5 text-center text-ct-sm text-ct-text-2"
              >
                {c.khongKhopTim(query.trim())}
              </div>
            ) : (
              ketQua.map((course, idx) => {
                const tenMon = giaiMa(pickLang(course.title, nn));
                const dangChon = idx === chiSoChon;
                return (
                  <Link
                    id={`${listboxId}-opt-${course.id}`}
                    key={course.id}
                    data-opt-idx={idx}
                    href={`/courses/${course.slug}`}
                    role="option"
                    aria-selected={dangChon}
                    onMouseEnter={() => setChiSoChon(idx)}
                    onClick={xoaTim}
                    className={cn(
                      'ct-anim ct-focus flex items-center gap-3 px-3 py-2 transition-colors duration-[120ms] hover:bg-ct-surface-2',
                      dangChon && 'bg-ct-surface-2',
                    )}
                  >
                    <div className="relative h-9 w-16 shrink-0 overflow-hidden rounded-ct-xs border border-ct-border bg-ct-surface-2">
                      <AnhBia
                        m={{
                          thumbnailUrl: course.thumbnailUrl ?? null,
                          courseCode: course.courseCode ?? null,
                        }}
                        ten={tenMon}
                        className={`${s.anhBia} ${s.anhBiaNho} absolute inset-0 h-full w-full object-cover`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-ct-xs font-semibold tabular-nums text-ct-text-3">
                        {course.courseCode || c.maMonMacDinh}
                      </p>
                      <p className="truncate text-ct-sm text-ct-text">{tenMon}</p>
                    </div>
                    <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-ct-text-3" />
                  </Link>
                );
              })
            )}
          </div>
        )}
      </div>

      {soKhoaCu > 0 && (
        <button
          type="button"
          role="switch"
          aria-checked={hienKhoaCu}
          title={c.hienMaMonCuGiaiThich}
          onClick={doiHienKhoaCu}
          className="ct-anim ct-focus inline-flex min-h-10 items-center gap-2.5 self-start rounded-ct-sm py-1 text-ct-sm text-ct-text-2 transition-colors duration-[120ms] hover:text-ct-text lg:self-auto"
        >
          <span
            aria-hidden="true"
            className={cn(
              'ct-anim relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-[120ms]',
              hienKhoaCu ? 'bg-ct-accent' : 'bg-ct-surface-3',
            )}
          >
            <span
              className={cn(
                'ct-anim inline-block h-4 w-4 rounded-full bg-ct-surface shadow-ct-1 transition-transform duration-[120ms]',
                hienKhoaCu ? 'translate-x-4.5' : 'translate-x-0.5',
              )}
            />
          </span>
          <span className="tabular-nums">{c.hienMaMonCu(soKhoaCu)}</span>
        </button>
      )}
    </div>
  );
}
