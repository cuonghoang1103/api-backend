/**
 * CT Studio / CT Lồng Tiếng — LỊCH ĐĂNG BÀI lên feed cuongthai.com (đợt N, 15/12/2026).
 *
 * App đăng nhập bằng CHÍNH mã `ctlt_` (chủ mã là ADMIN — xác thực ở `longTieng.routes.ts`), không có đường đăng nhập
 * mới. Hai bước, không đổi schema:
 *   1. `xinTaiLen` — URL ký sẵn PUT thẳng lên R2, khoá nằm dưới tiền tố CỦA NGƯỜI GỌI (`video/u<id>/long-tieng-dang-bai/…`).
 *   2. `taoBai` — kiểm khoá thuộc người gọi + object có thật ⇒ `createPost` (VIDEO, PUBLIC). Gọi lại cùng khoá video ⇒ trả
 *      đúng bài cũ (app thử lại sau lỗi mạng không đăng trùng).
 * Feed chưa có trường hẹn giờ ⇒ app tự gọi đúng giờ (bài đã được người dùng DUYỆT trong app).
 */
import { config } from '../config/env.js';
import { prisma } from '../config/database.js';
import { buildPublicUrl, getSignedUploadUrl, headObject } from '../config/r2.js';
import { AppError } from '../middleware/errorHandler.js';
import { buildKey } from '../storage/keys.js';
import { keyBelongsToUser } from '../storage/uploadService.js';
import { createPost } from './social.service.js';

export const TIEN_TO_DANG_BAI = 'long-tieng-dang-bai';
const ANH_TOI_DA = 10 * 1024 * 1024;
const NOI_DUNG_TOI_DA = 10_000;
const KIEU_VIDEO = new Set(['video/mp4', 'video/quicktime', 'video/webm']);
const KIEU_ANH = new Set(['image/jpeg', 'image/png', 'image/webp']);

export interface YeuCauTaiLen { loai?: unknown; ten?: unknown; kieu?: unknown; co?: unknown }

export async function xinTaiLen(userId: number, b: YeuCauTaiLen): Promise<{ url: string; khoa: string; het: number }> {
  const anh = b.loai === 'anh';
  if (b.loai !== 'video' && !anh) throw new AppError('loai phải là "video" hoặc "anh".', 400, 'LT_DANG_LOAI');
  const kieu = typeof b.kieu === 'string' ? b.kieu.toLowerCase() : '';
  if (!(anh ? KIEU_ANH : KIEU_VIDEO).has(kieu)) throw new AppError('Kiểu tệp không được nhận.', 400, 'LT_DANG_KIEU');
  const co = Number(b.co);
  const toiDa = anh ? ANH_TOI_DA : config.maxFileSizeVideo;
  if (!Number.isFinite(co) || co <= 0 || co > toiDa) throw new AppError(`Tệp vượt giới hạn ${Math.round(toiDa / 1048576)} MB.`, 400, 'LT_DANG_CO');
  const ten = typeof b.ten === 'string' && b.ten.trim() ? b.ten.trim().slice(0, 120) : anh ? 'bia.jpg' : 'video.mp4';
  const khoa = buildKey(anh ? 'images/post' : 'video', ten, { userId, subPrefix: TIEN_TO_DANG_BAI });
  return { url: await getSignedUploadUrl(khoa, kieu, 3600), khoa, het: Date.now() + 3600_000 };
}

const khoaCuaToi = (khoa: unknown, userId: number, loai: 'video' | 'images/post'): khoa is string =>
  typeof khoa === 'string' && !khoa.includes('..') && khoa.startsWith(`${loai}/u${userId}/${TIEN_TO_DANG_BAI}/`) && keyBelongsToUser(khoa, userId);

const soNguyen = (v: unknown) => { const n = Number(v); return Number.isFinite(n) && n > 0 && n < 100_000 ? Math.round(n) : undefined; };

export interface YeuCauTaoBai {
  noiDung?: unknown;
  video?: { khoa?: unknown; rong?: unknown; cao?: unknown; thoiLuong?: unknown; ten?: unknown } | null;
  anhBia?: { khoa?: unknown } | null;
}

export async function taoBai(userId: number, b: YeuCauTaoBai): Promise<{ id: number; link: string; trung: boolean }> {
  const noiDung = typeof b.noiDung === 'string' ? b.noiDung.trim() : '';
  if (!noiDung) throw new AppError('Thiếu nội dung bài.', 400, 'LT_DANG_NOI_DUNG');
  if (noiDung.length > NOI_DUNG_TOI_DA) throw new AppError(`Nội dung quá ${NOI_DUNG_TOI_DA} ký tự.`, 400, 'LT_DANG_NOI_DUNG');
  const v = b.video ?? {};
  if (!khoaCuaToi(v.khoa, userId, 'video')) throw new AppError('Khoá video không thuộc bạn.', 403, 'LT_DANG_KHOA');
  const anhKhoa = b.anhBia?.khoa;
  if (anhKhoa !== undefined && anhKhoa !== null && !khoaCuaToi(anhKhoa, userId, 'images/post')) throw new AppError('Khoá ảnh bìa không thuộc bạn.', 403, 'LT_DANG_KHOA');
  const url = buildPublicUrl(v.khoa);
  const link = (id: number) => `${config.frontendUrl}/feed?post=${id}`;

  // Thử lại sau lỗi mạng ⇒ không đăng trùng.
  const cu = await prisma.socialMedia.findFirst({ where: { url, post: { authorId: userId } }, select: { postId: true } });
  if (cu) return { id: cu.postId, link: link(cu.postId), trung: true };

  const dau = await headObject(v.khoa);
  if (!dau) throw new AppError('Chưa thấy video trên kho — tải lên chưa xong?', 409, 'LT_DANG_CHUA_TAI');
  if (dau.size > config.maxFileSizeVideo) throw new AppError('Video vượt giới hạn.', 400, 'LT_DANG_CO');
  let thumbnail: string | undefined;
  if (typeof anhKhoa === 'string') {
    if (!(await headObject(anhKhoa))) throw new AppError('Chưa thấy ảnh bìa trên kho.', 409, 'LT_DANG_CHUA_TAI');
    thumbnail = buildPublicUrl(anhKhoa);
  }
  const bai = await createPost({
    authorId: userId,
    content: noiDung,
    visibility: 'PUBLIC',
    type: 'VIDEO',
    media: [{
      type: 'VIDEO',
      url,
      thumbnail,
      width: soNguyen(v.rong),
      height: soNguyen(v.cao),
      duration: soNguyen(v.thoiLuong),
      fileSize: BigInt(dau.size),
      mimeType: dau.contentType || 'video/mp4',
      fileName: typeof v.ten === 'string' ? v.ten.slice(0, 200) : undefined,
    }],
  }) as { id: number };
  return { id: bai.id, link: link(bai.id), trung: false };
}
