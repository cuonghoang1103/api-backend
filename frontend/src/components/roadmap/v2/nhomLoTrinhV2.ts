/**
 * Trang danh sách /roadmap: nhóm lộ trình, gợi ý "Nên bắt đầu từ đâu" và tìm kiếm (22/12/2026). Hàm thuần — test ở
 * nhomLoTrinhV2.test.ts. Nhóm lấy từ máy chủ (`nhom`); máy chủ cũ chưa trả thì suy từ `type`.
 */
import type { RoadmapListItemT, RoadmapNhomT } from '@/lib/api';

export const THU_TU_NHOM: readonly RoadmapNhomT[] = ['nen-tang', 'nghe', 'ky-nang', 'di-lam', 'san-pham'];

type Muc = Pick<RoadmapListItemT, 'slug' | 'title' | 'type' | 'description' | 'nhom' | 'titleEn' | 'descriptionEn'>;

/** Tên và mô tả theo ngôn ngữ đang xem; bản kia vẫn giữ lại để ô tìm khớp cả hai. Chưa dịch ⇒ tiếng Việt. */
export function theoNgonNgu<T extends Muc>(r: T, lang: 'vi' | 'en'): T {
  if (lang !== 'en' || !r.titleEn) return r;
  return { ...r, title: r.titleEn, description: r.descriptionEn ?? r.description, titleEn: r.title, descriptionEn: r.description };
}

/** Bài đọc của bước theo ngôn ngữ đang xem; chưa có bản tiếng Anh ⇒ bài tiếng Việt (khung bước tự ghi chú). */
export function baiDocTheoNgu(d: { body?: string | null; bodyEn?: string | null } | null | undefined, lang: 'vi' | 'en'): string {
  return (lang === 'en' ? d?.bodyEn?.trim() : '') || d?.body?.trim() || '';
}

export const nhomCua = (r: Pick<Muc, 'type' | 'nhom'>): RoadmapNhomT => r.nhom ?? (r.type === 'role' ? 'nghe' : 'ky-nang');

/** Bỏ dấu tiếng Việt (kể cả đ), chữ thường, gộp khoảng trắng. */
export function chuanHoaTim(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
}

/** Từ người Việt hay gõ mà tên lộ trình không có. Đã bỏ dấu. */
const TU_KHAC: Record<string, string> = {
  qa: 'kiem thu tester test phan mem',
  'cyber-security': 'bao mat an ninh mang hacker pentest',
  'data-analyst': 'phan tich du lieu',
  'data-engineer': 'ky su du lieu',
  'data-scientist': 'khoa hoc du lieu',
  'ai-engineer': 'tri tue nhan tao ky su ai llm rag agent',
  fde: 'fde ky su trien khai tai khach hang trien khai ai solution engineer implementation automation agent n8n',
  devops: 'trien khai van hanh ci cd ha tang',
  dsa: 'cau truc du lieu giai thuat thuat toan',
  leetcode: 'phong van code giai thuat thuat toan',
  sql: 'co so du lieu database postgresql mysql',
  'game-dev': 'lam game',
  'software-architect': 'kien truc phan mem',
  'cloud-architect': 'aws dam may',
  'system-design': 'thiet ke he thong',
  'vibe-coding': 'code voi ai cursor copilot',
  'sinh-vien-se': 'fpt nam nhat ojt thuc tap do an lo trinh hoc',
  'tu-duy-giai-quyet-van-de': 'logic debug go loi hoc cach hoc iq',
  'lap-trinh-co-ban': 'nhap mon code c python nguoi moi bat dau',
  'linux-co-ban': 'ubuntu bash shell terminal may chu server',
  'mang-may-tinh': 'network tcp ip dns http tls wireshark',
  'go-loi-co-phuong-phap': 'debug bug sua loi stack trace',
  'nguoi-kiem-soat-ai': 'kiem thu testing review bao tri bao mat eval',
  'ky-nang-di-lam': 'ky nang mem giao tiep cv xin viec phong van tieng anh',
  'tu-lam-san-pham': 'startup khoi nghiep kinh doanh mvp doanh thu saas',
  'marketing-san-pham-so': 'quang cao seo facebook google tiktok ads',
  'thuong-hieu-ca-nhan': 'portfolio github linkedin video',
  'kinh-doanh-phap-ly': 'thue hop dong hoa don luat ho kinh doanh cong ty tien',
};

/** Mọi từ trong câu tìm đều phải có mặt (thứ tự nào cũng được, có dấu hay không dấu). */
export function khopTim(r: Muc, cau: string): boolean {
  const tu = chuanHoaTim(cau).split(' ').filter(Boolean);
  if (!tu.length) return true;
  const kho = chuanHoaTim(`${r.title} ${r.slug.replace(/-/g, ' ')} ${r.slug} ${r.description ?? ''} ${r.titleEn ?? ''} ${r.descriptionEn ?? ''} ${TU_KHAC[r.slug] ?? ''}`);
  return tu.every((t) => kho.includes(t));
}

export function chiaNhom<T extends Muc>(ds: readonly T[]): Array<{ id: RoadmapNhomT; items: T[] }> {
  return THU_TU_NHOM.map((id) => ({ id, items: ds.filter((r) => nhomCua(r) === id) })).filter((n) => n.items.length > 0);
}

/** `?nhom=` trên địa chỉ; địa chỉ cũ `?loai=role|skill` vẫn mở đúng chỗ. */
export function nhomTuUrl(search: string): RoadmapNhomT | 'all' {
  const p = new URLSearchParams(search);
  const n = p.get('nhom');
  if (n && (THU_TU_NHOM as readonly string[]).includes(n)) return n as RoadmapNhomT;
  const cu = p.get('loai');
  return cu === 'role' ? 'nghe' : cu === 'skill' ? 'ky-nang' : 'all';
}

export type GoiYId = 'moi-vao' | 'ren-nghi' | 'dung-ai' | 'sap-di-lam';
/** Bốn điểm bắt đầu; chỉ hiện lộ trình có thật và chưa học xong. */
export const GOI_Y: ReadonlyArray<{ id: GoiYId; slug: string }> = [
  { id: 'moi-vao', slug: 'sinh-vien-se' },
  { id: 'ren-nghi', slug: 'tu-duy-giai-quyet-van-de' },
  { id: 'dung-ai', slug: 'nguoi-kiem-soat-ai' },
  { id: 'sap-di-lam', slug: 'ky-nang-di-lam' },
];
export function goiYBatDau<T extends Pick<RoadmapListItemT, 'slug' | 'nodeCount' | 'doneCount'>>(ds: readonly T[]): Array<{ id: GoiYId; r: T }> {
  return GOI_Y.flatMap((g) => {
    const r = ds.find((x) => x.slug === g.slug);
    return r && r.nodeCount > 0 && r.doneCount < r.nodeCount ? [{ id: g.id, r }] : [];
  });
}
