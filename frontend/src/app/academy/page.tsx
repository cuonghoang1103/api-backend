import { HydrationBoundary } from '@tanstack/react-query';
import { layAcademy } from './_mayChu';
import TrangAcademyClient from './TrangAcademyClient';

// Người đã chọn ngành / đã ẩn câu hỏi / mở thẳng một kỳ thì trang sẽ đổi ngay khi chạy ⇒ giữ kín tới lúc đó (như vòng chờ cũ).
// Quá 3 giây (JavaScript hỏng) thì vẫn hiện.
const NHO = "try{if(localStorage.getItem('cuong-academy-profile-v1')||sessionStorage.getItem('academy.v2.anChonNganh')==='1'||/[?&](ky|tuvan)=/.test(location.search))document.documentElement.setAttribute('data-ac-nho','')}catch(e){}";
const KIN = '@keyframes ac-hien{to{visibility:visible}}html[data-ac-nho] [data-ac-cho]{visibility:hidden;animation:ac-hien 0s 3s forwards}';

/** /academy — máy chủ vẽ sẵn chương trình 9 kỳ cho khách; phần tương tác ở TrangAcademyClient (app desktop nạp thẳng tệp đó). */
export default async function TrangAcademy() {
  const san = await layAcademy();
  if (!san) return <TrangAcademyClient />;
  return (
    <HydrationBoundary state={san}>
      <style dangerouslySetInnerHTML={{ __html: KIN }} />
      <script dangerouslySetInnerHTML={{ __html: NHO }} />
      <TrangAcademyClient />
    </HydrationBoundary>
  );
}
