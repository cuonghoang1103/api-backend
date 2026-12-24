'use client';
/**
 * Điểm của cái cây. Đã đăng nhập: số bài học đã xong, lấy từ /courses/my có sẵn (không thêm bảng nào), nhớ lại 15 phút. Khách: số ngày ghé, lưu trong
 * trình duyệt. Học xong một bài thì `quenDiemCay` cho lần xem sau đọc lại ngay.
 */
import { useEffect, useMemo, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { nhanNgay } from './lichTet';
import { KHOA_DIEM_CAY } from './quenDiemCay';
import { TRONG, bongMoi, docNho, ghe, type NhoCay } from './lichXuan';

const KHOA = 'leHoi.xuan.ai.', HAN = 15 * 60_000;
const doc = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, ghi = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* chế độ riêng tư */ } };
async function taiDiem(ai: string): Promise<number | null> {
  try { const c = JSON.parse(doc(KHOA_DIEM_CAY) ?? '') as { ai: string; so: number; luc: number }; if (c.ai === ai && Date.now() - c.luc < HAN && Number.isFinite(c.so)) return c.so; } catch { /* chưa có */ }
  try { const r = await fetch('/api/v1/courses/my', { credentials: 'include', headers: { accept: 'application/json' } }); if (!r.ok) return null; const j = (await r.json()) as { data?: { completedLessons?: number }[] }; if (!Array.isArray(j.data)) return null; const so = j.data.reduce((t, x) => t + (Number(x.completedLessons) || 0), 0); ghi(KHOA_DIEM_CAY, JSON.stringify({ ai, so, luc: Date.now() })); return so; } catch { return null; }
}
export interface TrangThaiCay { /** null = đang tải hoặc không tải được, chưa vẽ cây */ diem: number | null; khach: boolean; moi: number; canTuoi: boolean; daTuoi: () => void }
export function useCayXuan(): TrangThaiCay {
  const vao = useAuthStore((x) => x.isAuthenticated), id = useAuthStore((x) => x.user?.id), ai = vao ? String(id ?? 'toi') : 'khach', nay = useMemo(() => nhanNgay(new Date()), []);
  const [tt, setTt] = useState<{ ai: string; diem: number; moi: number; nho: NhoCay } | null>(null);
  useEffect(() => {
    let bo = false; const k = KHOA + ai, nho = ghe(docNho(doc(k)), nay), xong = (diem: number) => { if (bo) return; setTt({ ai, diem, moi: bongMoi(diem, nho.thay), nho }); ghi(k, JSON.stringify({ ...nho, thay: diem })); };
    if (!vao) xong(nho.ngay); else void taiDiem(ai).then((d) => { const cu = d ?? nho.thay; if (cu != null) xong(cu); }); return () => { bo = true; };
  }, [ai, vao, nay]);
  const dung = tt?.ai === ai ? tt : null;
  return { diem: dung?.diem ?? null, khach: !vao, moi: dung?.moi ?? 0, canTuoi: (dung?.nho ?? TRONG).tuoi !== nay, daTuoi: () => ghi(KHOA + ai, JSON.stringify({ ...docNho(doc(KHOA + ai)), tuoi: nay })) };
}
