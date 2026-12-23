import type { Metadata } from 'next';
import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import TrangMotDe from '@/components/phongThi/TrangMotDe';
import TrangMotMon from '@/components/phongThi/TrangMotMon';
import type { MonDau } from '@/lib/phongThi/api';
import { getServerApiBaseUrl } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

/** Một đường dẫn cho hai trang: /exam/1577 là một đề (liên kết cũ), /exam/FER202 hay /exam/docker là trang môn. */
const laSo = (x: string) => /^\d+$/.test(x);

/** Bìa môn lấy từ danh sách tổng hợp, nhớ 5 phút trong tiến trình (trang force-dynamic nên cache của fetch không có tác dụng). */
let nho: { luc: number; ds: MonDau[] } | null = null;
async function layBia(ma: string): Promise<MonDau | null> {
  if (!nho || Date.now() - nho.luc > 300_000) {
    // Hỏng hay quá 1,5 giây thì thôi: trang tự tải bìa cùng danh sách đề như thường.
    try {
      const r = await fetch(`${getServerApiBaseUrl()}/api/v1/exams/subjects`, { cache: 'no-store', signal: AbortSignal.timeout(1500) });
      const ds = r.ok ? ((await r.json()) as { data?: MonDau[] }).data : null;
      if (ds?.length) nho = { luc: Date.now(), ds };
    } catch { /* dùng bản cũ nếu có */ }
  }
  const m = nho?.ds.find((x) => x.ma.toLowerCase() === ma.toLowerCase());
  return m ? { ma: m.ma, ten: m.ten, ky: m.ky, nhom: m.nhom, bia: m.bia ?? null, hoc: m.hoc ?? null, web: m.web, tuKhoa: '', fe: m.fe, pe: m.pe, pt: m.pt } : null;
}

export async function generateMetadata({ params }: { params: { examId: string } }): Promise<Metadata> {
  if (laSo(params.examId)) return { title: 'Đề thi', robots: { index: false, follow: false } };
  const ma = decodeURIComponent(params.examId);
  const b = await layBia(ma); const ten = b?.ten.split('|||').pop() ?? '';
  const nhan = b?.web ? ten : [b?.ma ?? ma, ten].filter(Boolean).join(', ');
  return { title: `${nhan}, phòng thi`, description: `Đề cuối kỳ, thực hành và kiểm tra môn ${nhan}: thi có đồng hồ, luyện theo chương, xem tiến bộ.`, alternates: { canonical: `https://cuongthai.com/exam/${encodeURIComponent(b?.ma ?? ma)}` } };
}

export default async function ExamRoomPage({ params }: { params: { examId: string } }) {
  if (!laSo(params.examId)) {
    const ma = decodeURIComponent(params.examId);
    if (!/^[A-Za-z][A-Za-z0-9-]{1,79}$/.test(ma)) notFound();
    return <Suspense fallback={null}><TrangMotMon key={ma} ma={ma} dau={await layBia(ma)} /></Suspense>;
  }
  if (!cookies().get('backend_token')?.value) redirect(`/login?callbackUrl=${encodeURIComponent(`/exam/${params.examId}`)}`);
  return <TrangMotDe id={Number(params.examId)} />;
}
