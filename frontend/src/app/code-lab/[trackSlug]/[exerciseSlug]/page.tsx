import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { deCungBaiHoc } from '@/lib/codelabCongKhai';
import { coCookiePhien } from '@/lib/khoaTonTai';
import { layDe, layMon } from '../../_mayChu';
import TrangBaiClient from './TrangBaiClient';

/**
 * Trang một bài (24/12/2026): đề, ví dụ, bài trước/sau nằm sẵn trong HTML cho khách và Google. Trình soạn mã, máy chấm, gợi
 * ý, lời giải vẫn chỉ do trình duyệt tải (danh sách trắng ở `lib/codelabCongKhai.ts`). Người đã đăng nhập nhận
 * `banDau = null` ⇒ y như trước, xem ../page.tsx.
 */

// Người xem đã chọn đọc đề bằng tiếng Việt (nhớ trong máy) thì giữ kín bản EN tới khi trang chạy, tránh nháy EN → VI.
const NHO_NGON_NGU = "try{if(localStorage.getItem('codelab.lessonLang')==='vi')document.documentElement.setAttribute('data-cl-vi','')}catch(e){}";

export default async function TrangBai({ params }: { params: { trackSlug: string; exerciseSlug: string } }) {
  const [{ de, trangThai }, { mon }] = await Promise.all([layDe(params.exerciseSlug), layMon(params.trackSlug)]);
  const coPhien = coCookiePhien(cookies().toString());
  if (trangThai === 'khong-co' && !coPhien) notFound();
  if (!de || coPhien) return <TrangBaiClient banDau={null} />;
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: NHO_NGON_NGU }} />
      <TrangBaiClient banDau={{ de, anhEm: mon ? deCungBaiHoc(mon, de.module?.slug ?? '') : [] }} />
    </>
  );
}
