import { permanentRedirect } from 'next/navigation';
import { duongCu } from '@/lib/phongThi/duongCu';

export const dynamic = 'force-dynamic';

/** Trang "PEA + EOS" cũ: đã gộp vào /exam (22/12/2026). */
export default function MoPhongPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  permanentRedirect(duongCu(searchParams) ?? '/exam');
}
