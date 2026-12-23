'use client';
import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnhNguoiDung, TenNguoiDung, type KieuKhung, type MucHoSo } from '@/components/nguoi-dung';

const KIEU: Array<{ id: KieuKhung; ten: string; mo: string }> = [
  { id: 'aurora', ten: 'A · Cực quang', mo: 'Vòng màu chuyển sắc quay chậm, tên có ánh kim lướt qua.' },
  { id: 'sao-bang', ten: 'B · Sao băng', mo: 'Vòng mảnh, một vệt sáng chạy quanh, tên có gạch chân sáng.' },
  { id: 'huy-chuong', ten: 'C · Huy chương', mo: 'Vòng kim loại dày, vương miện cho gói vĩnh viễn, tên nằm trong khung.' },
];
const NGUOI: Array<{ ten: string; muc: MucHoSo | null; anh?: string }> = [
  { ten: 'Hoàng Nghĩa Cường', muc: 'quan-tri', anh: '/images/logo-avatar-v2.jpg' }, { ten: 'Trần Minh Anh', muc: 'pro' },
  { ten: 'Lê Quốc Bảo', muc: 'vinh-vien' }, { ten: 'Cô Nguyễn Thu Hà', muc: 'giang-vien' }, { ten: 'Phạm Đức Long', muc: null },
];
const CAU = ['Câu này mình chọn B vì đề hỏi "least coupling", không phải hiệu năng.', 'Cho mình hỏi sao đáp án C lại sai vậy ạ?', 'Slide chương 4 có đúng ví dụ này, mọi người mở lại xem.', 'Cảm ơn bạn, mình hiểu rồi.'];

function BinhLuan({ i, kieu }: { i: number; kieu: KieuKhung }) {
  const n = NGUOI[i % NGUOI.length];
  return (
    <li className="flex gap-3">
      <AnhNguoiDung src={n.anh} ten={n.ten} co={36} muc={n.muc} kieu={kieu} />
      <div className="min-w-0 flex-1 rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)' }}>
        <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          <TenNguoiDung ten={n.ten} muc={n.muc} kieu={kieu} /><span className="text-[11px] font-normal" style={{ color: 'var(--text-muted)' }}>{(i % 9) + 1} phút trước</span>
        </div>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>{CAU[i % CAU.length]}</p>
      </div>
    </li>
  );
}

export default function XemThuHieuUngPro() {
  const q = useSearchParams();
  const toi = q.get('nen') === 'toi', ds = Number(q.get('ds') ?? 0);
  useEffect(() => { const c = document.documentElement.classList; c.toggle('theme-dark', toi); c.toggle('theme-light', !toi); }, [toi]);
  if (ds) return <main className="mx-auto max-w-[720px] px-6 py-8"><ul className="space-y-4">{Array.from({ length: ds }, (_, i) => <BinhLuan key={i} i={i} kieu={(q.get('kieu') as KieuKhung) || 'aurora'} />)}</ul></main>;
  return (
    <main className="mx-auto max-w-[1320px] px-8 py-8" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <div className="grid gap-6 lg:grid-cols-3">
        {KIEU.map((k) => (
          <section key={k.id} className="rounded-2xl border p-6" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-card)' }} data-kieu-thu={k.id}>
            <h2 className="text-lg font-bold">{k.ten}</h2><p className="mb-6 mt-1 min-h-[40px] text-sm" style={{ color: 'var(--text-secondary)' }}>{k.mo}</p>
            <div className="mb-7 grid grid-cols-2 gap-x-4 gap-y-8">
              {NGUOI.slice(0, 4).map((n) => (
                <div key={n.ten} className="flex flex-col items-center gap-4 text-center">
                  <AnhNguoiDung src={n.anh} ten={n.ten} co={96} muc={n.muc} kieu={k.id} />
                  <span className="text-[17px] font-bold"><TenNguoiDung ten={n.ten} muc={n.muc} kieu={k.id} huyHieu="khong" /></span>
                </div>
              ))}
            </div>
            <ul className="space-y-4">{[0, 1, 2, 3, 4].map((i) => <BinhLuan key={i} i={i} kieu={k.id} />)}</ul>
          </section>
        ))}
      </div>
    </main>
  );
}
