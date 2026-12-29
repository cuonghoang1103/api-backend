'use client';

/**
 * Tiến độ một khoá học kiểu sách (IELTS, tiếng Nhật…): bài đã học, điểm từng bài tập, kế hoạch học.
 *
 * Hai lớp lưu:
 *  - localStorage — để trang mở ra là có ngay, và vẫn chạy khi chưa đăng nhập;
 *  - `/api/v1/ielts/tien-do` (stage `sach1`) — người dùng học cả trên laptop
 *    lẫn iPad, tiến độ chỉ nằm trong một trình duyệt thì mỗi máy một kiểu.
 * Lúc tải: gộp hai nguồn (bài đã học = hợp; điểm và kế hoạch lấy bản server).
 */
import { useCallback, useEffect, useState } from 'react';
import api from '@/lib/api';
import type { Plan } from './lichHoc';
import { ghiHoc } from '@/lib/mucTieuNgonNgu';

export * from './lichHoc';

type State = { done: string[]; scores: Record<string, number>; plan: Plan | null };

const EMPTY: State = { done: [], scores: {}, plan: null };

function readLocal(KEY: string, legacyDoneKey?: string): State {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && Array.isArray(v.done)) return { ...EMPTY, ...v };
    // Bản đầu chỉ lưu mảng bài đã học ở khoá cũ.
    const old = legacyDoneKey ? JSON.parse(localStorage.getItem(legacyDoneKey) || '[]') : [];
    return { ...EMPTY, done: Array.isArray(old) ? old : [] };
  } catch {
    return EMPTY;
  }
}

function writeLocal(KEY: string, s: State) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* chế độ riêng tư — vẫn còn bản trên server nếu đã đăng nhập */
  }
}

type Row = { kind: string; muc: string; xong: boolean; diem: number | null; ghiChu?: string | null };

/** `STAGE`: mã khoá trên máy chủ (sach1, dekiru1…); `storageKey`: tiền tố localStorage. */
export function useTienDo(loggedIn: boolean, STAGE: string, storageKey: string) {
  const KEY = `${storageKey}:state`;
  const [st, setSt] = useState<State>(EMPTY);
  const [synced, setSynced] = useState(false);
  /** Đã đọc bản trên máy · đã hỏi xong máy chủ (kể cả hỏng) — trang tổng quan chờ hai mốc này rồi mới hiện số. */
  const [daDoc, setDaDoc] = useState(false);
  const [daHoi, setDaHoi] = useState(false);

  useEffect(() => {
    // Khoá IELTS bản đầu chỉ lưu mảng bài đã học — vẫn đọc để không mất tiến độ cũ.
    setSt(readLocal(KEY, storageKey === 'ielts-v2' ? 'ielts-v2:done' : undefined));
    setDaDoc(true);
  }, [KEY, storageKey]);

  useEffect(() => {
    if (!loggedIn) return;
    let alive = true;
    api.get('/ielts/tien-do', { params: { stage: STAGE } })
      .then((res) => {
        if (!alive) return;
        const rows: Row[] = res.data?.data?.items ?? [];
        setSt((cur) => {
          const done = new Set(cur.done);
          const scores = { ...cur.scores };
          let plan = cur.plan;
          for (const r of rows) {
            if (r.kind === 'bai' && r.xong) done.add(r.muc);
            if (r.kind === 'baitap' && r.diem != null) scores[r.muc] = r.diem;
            if (r.kind === 'kehoach' && r.ghiChu) {
              try { plan = JSON.parse(r.ghiChu); } catch { /* bản hỏng thì giữ bản máy */ }
            }
          }
          const next = { done: [...done], scores, plan };
          writeLocal(KEY, next);
          return next;
        });
        setSynced(true);
      })
      .catch(() => { /* mất mạng: dùng bản máy, lần sau đồng bộ lại */ })
      .finally(() => { if (alive) setDaHoi(true); });
    return () => { alive = false; };
  }, [loggedIn, STAGE, KEY]);

  const push = useCallback((items: { kind: string; muc: string; xong?: boolean; diem?: number | null; ghiChu?: string }[]) => {
    if (!loggedIn) return;
    api.post('/ielts/tien-do', { items: items.map((i) => ({ stage: STAGE, ...i })) }).catch(() => {});
  }, [loggedIn, STAGE]);

  const setDone = useCallback((id: string, on: boolean) => {
    setSt((cur) => {
      const done = on ? [...new Set([...cur.done, id])] : cur.done.filter((x) => x !== id);
      const next = { ...cur, done };
      writeLocal(KEY, next);
      return next;
    });
    if (on) { ghiHoc(STAGE); push([{ kind: 'bai', muc: id, xong: true }]); }
    else if (loggedIn) api.delete(`/ielts/tien-do/${STAGE}/bai/${encodeURIComponent(id)}`).catch(() => {});
  }, [push, loggedIn, STAGE, KEY]);

  const report = useCallback((quizId: string, pct: number) => {
    setSt((cur) => {
      const next = { ...cur, scores: { ...cur.scores, [quizId]: pct } };
      writeLocal(KEY, next);
      return next;
    });
    ghiHoc(STAGE);
    push([{ kind: 'baitap', muc: quizId, diem: pct }]);
  }, [push, STAGE, KEY]);

  /** Xoá điểm của các bài tập này, cả trên máy lẫn máy chủ (WEB-51: bỏ dấu "Đã học xong" không xoá điểm). */
  const clearScores = useCallback((ids: string[]) => {
    setSt((cur) => {
      const scores = { ...cur.scores };
      for (const id of ids) delete scores[id];
      const next = { ...cur, scores };
      writeLocal(KEY, next);
      return next;
    });
    if (loggedIn) for (const id of ids) api.delete(`/ielts/tien-do/${STAGE}/baitap/${encodeURIComponent(id)}`).catch(() => {});
  }, [loggedIn, STAGE, KEY]);

  const savePlan = useCallback((plan: Plan | null) => {
    setSt((cur) => {
      const next = { ...cur, plan };
      writeLocal(KEY, next);
      return next;
    });
    if (plan) push([{ kind: 'kehoach', muc: 'ke-hoach', ghiChu: JSON.stringify(plan) }]);
    else if (loggedIn) api.delete(`/ielts/tien-do/${STAGE}/kehoach/ke-hoach`).catch(() => {});
  }, [push, loggedIn, STAGE, KEY]);

  return { ...st, synced, sanSang: daDoc && (!loggedIn || daHoi), setDone, report, clearScores, savePlan };
}
