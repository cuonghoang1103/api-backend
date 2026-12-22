'use client';
/** Gắn ở layout gốc, gần như không tốn gì: đợi tới khi kho tiếng nền được nạp (người dùng đã bấm) hoặc đồng hồ còn dở từ trước rồi mới tải phần thật. */
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const ThanhTiengNen = dynamic(() => import('./ThanhTiengNen'), { ssr: false });

export default function ChoTiengNen() {
  const [can, setCan] = useState(false);
  useEffect(() => {
    const f = () => setCan(true);
    document.documentElement.dataset.kgCho = '1';
    window.addEventListener('ct-kg:co-kho', f);
    try { if (document.documentElement.dataset.kgKho || Object.keys(localStorage).some((k) => k.startsWith('ct-kg-dh:') && /"(han|bamTu)":\d/.test(localStorage.getItem(k) ?? ''))) setCan(true); } catch { /* chế độ riêng tư */ }
    return () => { delete document.documentElement.dataset.kgCho; window.removeEventListener('ct-kg:co-kho', f); };
  }, []);
  return can ? <ThanhTiengNen /> : null;
}
