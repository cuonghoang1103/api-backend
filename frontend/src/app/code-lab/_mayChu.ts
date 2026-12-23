import { cache } from 'react';
import { headers } from 'next/headers';
import { getServerApiBaseUrl } from '@/lib/server-api';
import { trangThaiTuMa, type TrangThaiKhoa } from '@/lib/khoaTonTai';
import { ipChuyenTiep } from '@/lib/codelabTonTai';
import { rutDe, rutMon, type DeCongKhai } from '@/lib/codelabCongKhai';
import type { CodeTrack } from '@/types/code-lab';

/**
 * Dữ liệu CÔNG KHAI của Code Lab cho HTML máy chủ (24/12/2026). Không bao giờ gửi cookie của người xem.
 * `cache()` ⇒ metadata và trang dùng chung một lời gọi. Lỗi tạm (5xx, 429, quá giờ) ⇒ `khong-ro`: trang vẫn 200, trình duyệt
 * tự tải như cũ, và Next không nhớ câu trả lời khác 200.
 */
const HET_GIO_MS = 4000;

/** Môn: nhớ 5 phút (75 môn, mỗi bài đều cần để biết bài trước/sau). */
export const layMon = cache(async (slug: string): Promise<{ mon: CodeTrack | null; trangThai: TrangThaiKhoa }> => {
  try {
    const r = await fetch(`${getServerApiBaseUrl()}/api/v1/code-lab/tracks/${encodeURIComponent(slug)}`, {
      headers: { accept: 'application/json' }, next: { revalidate: 300 }, signal: AbortSignal.timeout(HET_GIO_MS),
    });
    const trangThai = trangThaiTuMa(r.status);
    if (trangThai !== 'co') return { mon: null, trangThai };
    const mon = rutMon((await r.json())?.data);
    return { mon, trangThai: mon ? 'co' : 'khong-ro' };
  } catch { return { mon: null, trangThai: 'khong-ro' }; }
});

/**
 * Đề: KHÔNG nhớ. ~12.600 bài, mỗi bài ít người xem ⇒ nhớ chỉ tốn đĩa của container; một lượt là một phép tra theo khoá duy
 * nhất. Nhờ không nhớ mới chuyển tiếp được IP khách (tiêu đề nằm trong khoá cache của Next). `dem=0`: đừng tính lượt xem,
 * trình duyệt sẽ tự gọi lại và đó mới là lượt thật.
 */
export const layDe = cache(async (slug: string): Promise<{ de: DeCongKhai | null; trangThai: TrangThaiKhoa }> => {
  const ip = ipChuyenTiep(headers());
  try {
    const r = await fetch(`${getServerApiBaseUrl()}/api/v1/code-lab/exercises/${encodeURIComponent(slug)}?dem=0`, {
      headers: { accept: 'application/json', ...ip }, cache: 'no-store', signal: AbortSignal.timeout(HET_GIO_MS),
    });
    const trangThai = trangThaiTuMa(r.status);
    if (trangThai !== 'co') return { de: null, trangThai };
    const de = rutDe((await r.json())?.data);
    return { de, trangThai: de ? 'co' : 'khong-ro' };
  } catch { return { de: null, trangThai: 'khong-ro' }; }
});
