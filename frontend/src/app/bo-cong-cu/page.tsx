import type { Metadata } from 'next';
import { getServerApiBaseUrl } from '@/lib/server-api';
import type { TongBoCongCu } from '@/lib/boCongCu';
import TrangBoCongCu from '@/components/bo-cong-cu/TrangBoCongCu';

/** 🧰 /bo-cong-cu (23/12/2026) — SSR để máy tìm kiếm thấy đủ link; backend chưa sẵn sàng thì client tự gọi lại. */
export const dynamic = 'force-dynamic';
const URL_TRANG = 'https://cuongthai.com/bo-cong-cu';
export const metadata: Metadata = {
  title: 'Bộ công cụ cho người học lập trình: cần cài gì, tải ở đâu',
  description: 'VS Code, IntelliJ, Docker, PostgreSQL, SQL Server, MongoDB Compass, Postman… Link tải chính thức cho Windows, macOS, Linux, lệnh cài, cách kiểm và lỗi hay gặp, xếp theo hướng học.',
  alternates: { canonical: URL_TRANG },
  openGraph: { title: 'Bộ công cụ cho người học lập trình | CuongThai', description: 'Cần cài gì trước khi học, tải ở đâu, kiểm thế nào.', url: URL_TRANG, type: 'website' },
};

async function lay(): Promise<TongBoCongCu | null> {
  try {
    const r = await fetch(`${getServerApiBaseUrl()}/api/v1/bo-cong-cu`, { headers: { accept: 'application/json' }, next: { revalidate: 600 }, signal: AbortSignal.timeout(4000) });
    return r.ok ? (((await r.json())?.data as TongBoCongCu) ?? null) : null;
  } catch { return null; }
}
export default async function Page() { return <TrangBoCongCu duLieu={await lay()} />; }
