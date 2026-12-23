/**
 * Bảng học (03/12/2026) — sổ tay 3 dòng + 3 câu tự kiểm cho từng bài.
 *
 * - Câu tự kiểm: AI đọc nội dung bài, ra 3 câu (hiểu · áp dụng · tình huống lỗi) kèm "ý phải có". Sinh MỘT lần cho mỗi
 *   bài, lưu `lesson_tu_kiem`, dùng chung cho mọi người ⇒ mỗi bài tốn đúng một lượt AI.
 * - Chấm: người học tự viết câu trả lời; AI so với "ý phải có" — đạt khi nắm đúng ý chính bằng lời của mình (không bắt
 *   đúng chữ). Đạt cả 3 ⇒ `tuKiemDatLuc`. "Ý phải có" chỉ lộ ra SAU khi chấm.
 */
import { motThucThe, RE_THUC_THE } from '../../utils/boTheHtml.js';
import { prisma } from '../../config/database.js';
import { BadRequestError, NotFoundError } from '../../middleware/errorHandler.js';
import { llmComplete, checkTokenQuota, isAiAvailable } from '../interview/llm/index.js';
import { tieuDeVi } from './bangHoc.service.js';

export interface CauTuKiem { cau: string; yChinh: string }
export interface KetQuaCau { traLoi: string; dat: boolean; nhanXet: string }

const MAX_DONG = 4000;
const MAX_TRA_LOI = 3000;

/** Rút chữ từ HTML bài học (bỏ thẻ, script/style, gộp khoảng trắng). */
export function rutChu(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>|<\/(p|div|li|h[1-6]|pre|tr)>/gi, '\n')
    .replace(/<[^<>]+>/g, ' ')
    .replace(RE_THUC_THE, motThucThe)
    .replace(/[ \t]+/g, ' ')
    .replace(/(?<! ) *\n */g, '\n')
    .replace(/\n+/g, '\n')
    .trim();
}

/** Lấy khối JSON đầu tiên trong câu trả lời của model (model hay bọc ```json). */
export function layJson<T>(text: string): T | null {
  const m = /[[{][\s\S]*[\]}]/.exec(text.replace(/```(?:json)?/g, ''));
  if (!m) return null;
  try { return JSON.parse(m[0]) as T; } catch { return null; }
}

async function baiHoc(lessonId: number) {
  const l = await prisma.lesson.findFirst({
    where: { id: lessonId, isPublished: true },
    select: { id: true, title: true, content: true, section: { select: { title: true, course: { select: { slug: true, title: true, status: true } } } } },
  });
  if (!l || l.section.course.status !== 'PUBLISHED') throw new NotFoundError('Không tìm thấy bài học');
  return l;
}

function anYChinh(cau: CauTuKiem[]) { return cau.map((c) => ({ cau: c.cau })); }

export async function layBai(userId: number, lessonId: number) {
  await baiHoc(lessonId);
  const [tk, st] = await Promise.all([
    prisma.lessonTuKiem.findUnique({ where: { lessonId } }),
    prisma.lessonSoTay.findUnique({ where: { userId_lessonId: { userId, lessonId } } }),
  ]);
  const cau = (tk?.cauHoi as unknown as CauTuKiem[] | undefined) ?? null;
  const daCham = !!st?.tuKiem;
  return {
    soTay: { hieuGi: st?.hieuGi ?? '', maChot: st?.maChot ?? '', loiGap: st?.loiGap ?? '', capNhat: st?.updatedAt ?? null },
    tuKiem: cau ? {
      cauHoi: daCham ? cau : anYChinh(cau),
      ketQua: (st?.tuKiem as unknown as KetQuaCau[] | null) ?? null,
      datLuc: st?.tuKiemDatLuc ?? null,
    } : null,
  };
}

export async function luuSoTay(userId: number, lessonId: number, b: { hieuGi?: string; maChot?: string; loiGap?: string }) {
  await baiHoc(lessonId);
  const cat = (s?: string) => (s ?? '').slice(0, MAX_DONG);
  const data = { hieuGi: cat(b.hieuGi), maChot: cat(b.maChot), loiGap: cat(b.loiGap) };
  const r = await prisma.lessonSoTay.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    create: { userId, lessonId, ...data },
    update: data,
    select: { updatedAt: true },
  });
  return { capNhat: r.updatedAt };
}

async function sanSangAi(userId: number) {
  if (!isAiAvailable('codelab')) throw new BadRequestError('AI đang tạm nghỉ — thử lại sau ít phút.');
  if (!(await checkTokenQuota(userId))) throw new BadRequestError('Hôm nay bạn đã dùng hết hạn mức AI, sáng mai có lại.');
}

const dangTao = new Map<number, Promise<CauTuKiem[]>>();

/** Tạo (hoặc lấy) 3 câu tự kiểm của bài. Nhiều người bấm cùng lúc ⇒ chỉ một lượt AI. */
export async function taoCauHoi(userId: number, lessonId: number) {
  const co = await prisma.lessonTuKiem.findUnique({ where: { lessonId } });
  if (co) return { cauHoi: anYChinh(co.cauHoi as unknown as CauTuKiem[]) };
  const l = await baiHoc(lessonId);
  const chu = rutChu(l.content ?? '');
  if (chu.length < 400 || /Đang soạn/.test((l.content ?? '').slice(0, 2000)) && chu.length < 1500) {
    throw new BadRequestError('Bài này chưa soạn xong nên chưa có câu tự kiểm.');
  }
  await sanSangAi(userId);
  let p = dangTao.get(lessonId);
  if (!p) {
    p = sinhCauHoi(userId, tieuDeVi(l.title), tieuDeVi(l.section.title), chu.slice(0, 14_000))
      .then(async (cau) => {
        await prisma.lessonTuKiem.upsert({ where: { lessonId }, create: { lessonId, cauHoi: cau as object[] }, update: {} });
        return cau;
      })
      .finally(() => dangTao.delete(lessonId));
    dangTao.set(lessonId, p);
  }
  return { cauHoi: anYChinh(await p) };
}

async function sinhCauHoi(userId: number, tieuDe: string, chuong: string, noiDung: string): Promise<CauTuKiem[]> {
  const res = await llmComplete({
    step: 'generation', feature: 'codelab', purpose: 'course_tutor', maxTokens: 1500, maxRetries: 1, timeoutMs: 90_000, userId,
    system: 'Bạn là giảng viên ra câu hỏi tự kiểm tra cho người học tiếng Việt mới học lập trình. Chỉ dựa vào NỘI DUNG BÀI được đưa. '
      + 'Trả về ĐÚNG một JSON, không thêm chữ nào khác.',
    messages: [{
      role: 'user',
      content: `Chương: ${chuong}\nBài: ${tieuDe}\n\nNỘI DUNG BÀI:\n${noiDung}\n\n`
        + 'Ra đúng 3 câu tự kiểm, trả lời được trong 2–5 câu viết tay, mỗi câu kiểm một kiểu:\n'
        + '1. HIỂU: giải thích khái niệm cốt lõi của bài bằng lời của mình (vì sao cần nó, nó làm gì).\n'
        + '2. ÁP DỤNG: viết/đọc một đoạn code hoặc lệnh ngắn đúng như bài dạy, hoặc nêu các bước làm.\n'
        + '3. TÌNH HUỐNG: một lỗi/tình huống hay gặp liên quan bài — vì sao xảy ra, sửa thế nào.\n'
        + 'Câu hỏi cụ thể theo đúng bài (không chung chung), tiếng Việt, giữ thuật ngữ tiếng Anh khi cần.\n'
        + 'Mỗi câu kèm "yChinh": 2–4 ý phải có trong câu trả lời đạt (để chấm).\n'
        + 'JSON: {"cauHoi":[{"cau":"...","yChinh":"..."},{"cau":"...","yChinh":"..."},{"cau":"...","yChinh":"..."}]}',
    }],
  });
  const j = layJson<{ cauHoi?: CauTuKiem[] }>(res.text || '');
  const cau = (j?.cauHoi ?? []).filter((c) => c && typeof c.cau === 'string' && typeof c.yChinh === 'string').slice(0, 3);
  if (cau.length !== 3) throw new BadRequestError('AI chưa ra được câu hỏi — bấm thử lại nhé.');
  return cau.map((c) => ({ cau: c.cau.trim(), yChinh: c.yChinh.trim() }));
}

export async function cham(userId: number, lessonId: number, traLoi: string[]) {
  const tk = await prisma.lessonTuKiem.findUnique({ where: { lessonId } });
  if (!tk) throw new BadRequestError('Bài chưa có câu tự kiểm — bấm "Tạo câu tự kiểm" trước.');
  const cau = tk.cauHoi as unknown as CauTuKiem[];
  const tl = cau.map((_, i) => String(traLoi[i] ?? '').trim().slice(0, MAX_TRA_LOI));
  if (tl.some((t) => t.length < 10)) throw new BadRequestError('Trả lời đủ cả 3 câu (mỗi câu ít nhất một câu hoàn chỉnh) rồi mới chấm.');
  await sanSangAi(userId);
  const res = await llmComplete({
    step: 'generation', feature: 'codelab', purpose: 'course_tutor', maxTokens: 1200, maxRetries: 1, timeoutMs: 90_000, userId,
    system: 'Bạn chấm câu tự kiểm của người mới học lập trình. Đạt khi câu trả lời nắm ĐÚNG ý chính bằng lời của họ — '
      + 'không bắt đúng chữ, bỏ qua lỗi chính tả. Sai kiến thức hoặc thiếu ý cốt lõi ⇒ chưa đạt. '
      + 'Nhận xét tiếng Việt, tối đa 2 câu, chỉ ra đúng chỗ thiếu/sai. Trả về ĐÚNG một JSON.',
    messages: [{
      role: 'user',
      content: cau.map((c, i) => `Câu ${i + 1}: ${c.cau}\nÝ phải có: ${c.yChinh}\nTrả lời của người học: ${tl[i]}`).join('\n\n')
        + '\n\nJSON: {"ketQua":[{"dat":true,"nhanXet":"..."},{"dat":false,"nhanXet":"..."},{"dat":true,"nhanXet":"..."}]}',
    }],
  });
  const j = layJson<{ ketQua?: Array<{ dat?: boolean; nhanXet?: string }> }>(res.text || '');
  const kq = j?.ketQua ?? [];
  if (kq.length < cau.length) throw new BadRequestError('AI chưa chấm được — bấm chấm lại nhé.');
  const ketQua: KetQuaCau[] = cau.map((_, i) => ({ traLoi: tl[i]!, dat: kq[i]?.dat === true, nhanXet: String(kq[i]?.nhanXet ?? '').slice(0, 600) }));
  const datHet = ketQua.every((k) => k.dat);
  const cu = await prisma.lessonSoTay.findUnique({ where: { userId_lessonId: { userId, lessonId } }, select: { tuKiemDatLuc: true } });
  const datLuc = datHet ? (cu?.tuKiemDatLuc ?? new Date()) : (cu?.tuKiemDatLuc ?? null);
  await prisma.lessonSoTay.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    create: { userId, lessonId, tuKiem: ketQua as unknown as object[], tuKiemDatLuc: datHet ? datLuc : null },
    update: { tuKiem: ketQua as unknown as object[], tuKiemDatLuc: datLuc },
  });
  return { cauHoi: cau, ketQua, datHet, datLuc };
}

/** Sổ tay của tôi (mới nhất trước) — cho tab "Sổ tay" ở /bang-hoc. */
export async function soTayCuaToi(userId: number, trang: number) {
  const SO = 30;
  const [tong, ds] = await Promise.all([
    prisma.lessonSoTay.count({ where: { userId } }),
    prisma.lessonSoTay.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      skip: (trang - 1) * SO,
      take: SO,
      select: {
        lessonId: true, hieuGi: true, maChot: true, loiGap: true, tuKiemDatLuc: true, updatedAt: true,
        lesson: { select: { title: true, section: { select: { course: { select: { slug: true, title: true } } } } } },
      },
    }),
  ]);
  return {
    tong, trang, soTrang: Math.max(1, Math.ceil(tong / SO)),
    muc: ds.map((x) => ({
      lessonId: x.lessonId, baiHoc: tieuDeVi(x.lesson.title), khoaSlug: x.lesson.section.course.slug,
      khoa: tieuDeVi(x.lesson.section.course.title), hieuGi: x.hieuGi ?? '', maChot: x.maChot ?? '', loiGap: x.loiGap ?? '',
      tuKiemDat: !!x.tuKiemDatLuc, capNhat: x.updatedAt,
    })),
  };
}
