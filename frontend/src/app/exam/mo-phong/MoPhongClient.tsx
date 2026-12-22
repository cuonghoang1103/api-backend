'use client';

/** App máy tính vẫn mở phòng thi qua đường /exam/mo-phong; web đã chuyển hướng sang /exam và /exam/<mã môn>. */
import { useSearchParams } from 'next/navigation';
import TrangMonThi from '@/components/phongThi/TrangMonThi';
import TrangMotMon from '@/components/phongThi/TrangMotMon';

export default function MoPhongClient() {
  const ma = (useSearchParams().get('course') ?? '').trim();
  return ma ? <TrangMotMon key={ma} ma={ma} /> : <TrangMonThi />;
}
