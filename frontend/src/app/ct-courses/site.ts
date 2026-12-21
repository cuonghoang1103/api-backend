/**
 * /ct-courses — chọn ngôn ngữ, số liệu thật và metadata theo trạng thái phát hành (22/12/2026). Chữ ở site.vi.ts / site.en.ts.
 *
 * Trang đọc cookie `locale` ở máy chủ (như /courses) ⇒ dựng theo từng lượt; các lời gọi dữ liệu bên trong vẫn có đệm riêng.
 */
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getServerApiBaseUrl } from '@/lib/server-api';
import { layThongTinStore } from '@/components/appsite/store';
import type { AppSite } from '@/components/appsite/types';
import { conSoTuApi } from './conSo';
import { CTCOURSES_EN } from './site.en';
import { CTCOURSES_VI } from './site.vi';

export function ctCoursesSite(nn: 'vi' | 'en'): AppSite {
  return nn === 'vi' ? CTCOURSES_VI : CTCOURSES_EN;
}

/** Bản theo ngôn ngữ người xem đang chọn. */
export function siteNguoiXem(): AppSite {
  return ctCoursesSite(cookies().get('locale')?.value === 'vi' ? 'vi' : 'en');
}

async function layJson(duong: string): Promise<unknown> {
  try {
    const r = await fetch(`${getServerApiBaseUrl()}/api/v1${duong}`, { headers: { accept: 'application/json' }, next: { revalidate: 300 }, signal: AbortSignal.timeout(4000) });
    return r.ok ? ((await r.json()) as { data?: unknown }).data ?? null : null;
  } catch {
    return null;
  }
}

/** Trang chủ app + con số lấy từ ĐÚNG nguồn của /courses và /code-lab. API nào hỏng thì bỏ ô đó, không in số cũ. */
export async function siteCoConSo(): Promise<AppSite> {
  const site = siteNguoiXem();
  const [ct, cl] = await Promise.all([layJson('/courses/chuong-trinh'), layJson('/code-lab/stats')]);
  return { ...site, conSo: conSoTuApi(ct, cl, site.nn ?? 'vi') };
}

const META = {
  '': {
    vi: ['App CT Courses — học IT từ số 0 tới đi làm', 'Academy theo kỳ, khoá học lập trình từ số 0, Code Lab có máy chấm, phòng thi, phỏng vấn thử với AI, CuongMini và vở viết tay Apple Pencil.'],
    en: ['CT Courses app — learn IT from zero', 'Academy by term, programming courses from zero, a Code Lab with auto-graded problems, timed exams, AI mock interviews, CuongMini and Apple Pencil notebooks.'],
  },
  '/tinh-nang': {
    vi: ['Tính năng', 'Mọi tính năng của CT Courses: Academy theo kỳ, khoá học từ số 0, lộ trình nghề, Code Lab, phòng thi, phỏng vấn thử với AI, CuongMini, vở viết tay và ghi chú.'],
    en: ['Features', 'Every CT Courses feature: Academy by term, courses from zero, career roadmaps, Code Lab, exam room, AI mock interviews, CuongMini, notebooks and notes.'],
  },
  '/huong-dan': {
    vi: ['Hướng dẫn sử dụng', 'Hướng dẫn dùng CT Courses từng bước: bắt đầu, học theo kỳ với Academy, làm bài Code Lab, luyện thi, phỏng vấn thử, CuongMini, vở và gói Pro.'],
    en: ['User guide', 'CT Courses step by step: getting started, Academy, Code Lab, exams, mock interviews, CuongMini, notebooks and Pro.'],
  },
  '/pro': {
    vi: ['CT Courses Pro', 'So sánh bản miễn phí và CT Courses Pro: mở khoá toàn bộ bài học, AI chấm bài, CuongMini mạnh hơn, phỏng vấn thử không giới hạn; 49.000 ₫/tháng hoặc 399.000 ₫/năm, 7 ngày dùng thử.'],
    en: ['CT Courses Pro', 'Compare free and CT Courses Pro: all lessons, AI grading, a stronger CuongMini, unlimited mock interviews; 49.000 ₫/month or 399.000 ₫/year, 7-day trial.'],
  },
  '/cong-dong': {
    vi: ['Cộng đồng', 'Cộng đồng CT Courses: thảo luận đề trong Phòng thi, diễn đàn CuongThai, góp ý cho app và quy tắc cộng đồng.'],
    en: ['Community', 'The CT Courses community: paper discussions, the CuongThai forum, app feedback and community rules.'],
  },
  '/cap-nhat': { vi: ['Có gì mới', 'Nhật ký các phiên bản của app CT Courses.'], en: ['What’s new', 'Release notes of the CT Courses app.'] },
  '/tro-giup': {
    vi: ['Trợ giúp', 'Câu hỏi thường gặp về CT Courses: miễn phí, đồng bộ với web, Code Lab, Phòng thi, CuongMini, gói Pro, huỷ thuê bao, liên hệ hỗ trợ.'],
    en: ['Help', 'CT Courses FAQ: pricing, web sync, Code Lab, exam room, CuongMini, Pro, cancelling and support.'],
  },
  '/gioi-thieu': {
    vi: ['Giới thiệu', 'Giới thiệu CT Courses — app học công nghệ thông tin từ số 0 tới đi làm của CuongThai.'],
    en: ['About', 'About CT Courses — CuongThai’s app for learning IT from zero to your first job.'],
  },
} satisfies Record<string, Record<'vi' | 'en', [string, string]>>;

/** Metadata một trang của /ct-courses theo ngôn ngữ người xem (canonical + Open Graph có icon app). */
export async function metaCtCourses(duong: keyof typeof META): Promise<Metadata> {
  const nn = siteNguoiXem().nn ?? 'vi';
  const [ten, description] = META[duong][nn];
  const title = duong && duong !== '/pro' ? `${ten} · CT Courses` : ten;
  const url = `${CTCOURSES_VI.goc}${duong}`;
  const { coTren } = await layThongTinStore(CTCOURSES_VI.appStoreId);
  return {
    title: { absolute: `${title} | CuongThai` },
    description,
    alternates: { canonical: `https://cuongthai.com${url}` },
    openGraph: { title, description, url, images: ['/images/ct-courses/app/icon-512.png'] },
    // Smart App Banner của Safari — chỉ khi app đã có trên store.
    ...(coTren ? { other: { 'apple-itunes-app': `app-id=${CTCOURSES_VI.appStoreId}` } } : {}),
  };
}
