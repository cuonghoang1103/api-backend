/**
 * Dữ liệu Academy đưa sẵn vào HTML máy chủ (24/12/2026) — THUẦN. Bản API đủ của 9 kỳ nặng ~890 KB, gần hết là mô tả dài mà
 * danh sách không hiện ⇒ chỉ giữ trường cần cho lần vẽ đầu. Trình duyệt vẫn tải bản đủ ngay sau đó (dữ liệu này đánh dấu cũ).
 */
import type { Course, Semester } from '@/types';
import { chiCoKhungFlm } from '@/components/academy/v2/chuAcademyV2';
import { MON_MUA_THI, MON_SE_NOI_BAT } from '@/components/courses/noi-bat/chonNoiBat';

const TRUONG_MON = ['id', 'slug', 'title', 'courseCode', 'thumbnailUrl', 'totalLessons', 'isFree', 'accessType', 'semesterId', 'level', 'price', 'totalStudents', 'mienPhiToi'] as const;
const TRUONG_KY = ['id', 'name', 'code', 'ordinal', 'description', 'isActive'] as const;

type Tho = Record<string, unknown>;
const chon = (o: Tho, ten: readonly string[]): Tho => Object.fromEntries(ten.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const dsObj = (v: unknown): Tho[] => (Array.isArray(v) ? v.filter((x): x is Tho => !!x && typeof x === 'object') : []);

export const rutKy = (v: unknown): Semester[] => dsObj(v).filter((s) => Number(s.id) > 0).map((s) => chon(s, TRUONG_KY)) as unknown as Semester[];

export function rutMonHoc(v: unknown): Course[] {
  return dsObj(v).filter((c) => typeof c.slug === 'string').map((c) => {
    const ma = String(c.courseCode ?? '').trim().toUpperCase();
    return {
      ...chon(c, TRUONG_MON),
      // Mô tả ngắn chỉ hiện ở khu "môn nổi bật".
      shortDescription: MON_SE_NOI_BAT.includes(ma) || MON_MUA_THI.includes(ma) ? c.shortDescription : null,
      // Danh sách nhận ra "môn chỉ có khung" bằng câu này trong mô tả ⇒ giữ dấu, bỏ phần còn lại.
      description: chiCoKhungFlm(c as unknown as Course) ? 'Lessons are not written yet' : null,
    };
  }) as unknown as Course[];
}
