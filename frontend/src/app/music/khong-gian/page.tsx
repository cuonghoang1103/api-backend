'use client';

import dynamic from 'next/dynamic';
import CongKhongGian from '@/components/khong-gian/CongKhongGian';

// Mã cảnh và ảnh chỉ tải khi vào trang này và đã biết chắc người xem vào được.
const TrangKhongGian = dynamic(() => import('@/components/khong-gian/TrangKhongGian'), { ssr: false, loading: () => <div style={{ position: 'fixed', inset: 0, zIndex: 1100, background: '#0e0c0b' }} /> });

export default function Page() { return <CongKhongGian><TrangKhongGian /></CongKhongGian>; }
