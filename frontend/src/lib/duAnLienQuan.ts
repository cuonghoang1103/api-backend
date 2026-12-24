/** THUẦN: "dự án liên quan" và trước/sau, tính từ danh sách API trả về (đúng thứ tự hiện ở /projects). Không có dữ liệu mẫu: danh sách rỗng thì không hiện gì. */
export interface TheDuAn { id: number; slug: string; title: string; titleEn?: string | null; description?: string | null; descriptionEn?: string | null; thumbnailUrl?: string | null; technologies?: string[]; category?: string | null; difficulty?: string | null }

export function lienQuan<T extends TheDuAn>(ds: readonly T[], slug: string, loai: Pick<TheDuAn, 'category' | 'difficulty'>, toiDa = 3): { lienQuan: T[]; truoc: T | null; sau: T | null } {
  const khac = ds.filter((p) => p.slug !== slug); const i = ds.findIndex((p) => p.slug === slug);
  // Cùng nhóm trước, thiếu thì thêm dự án cùng độ khó.
  const chon = [...khac.filter((p) => !!p.category && p.category === loai.category), ...khac.filter((p) => !!p.difficulty && p.difficulty === loai.difficulty)];
  return { lienQuan: [...new Set(chon)].slice(0, toiDa), truoc: i > 0 ? ds[i - 1]! : null, sau: i >= 0 && i < ds.length - 1 ? ds[i + 1]! : null };
}
