/**
 * Diễn đàn "Tìm nhóm đồ án" (31/12/2026). Tuyến: src/routes/forum.routes.ts · luật thuần: forum.luat.ts
 *
 *  - Bài/trả lời bị ẩn: chỉ admin và chính người viết còn thấy (kèm lý do), người khác nhận 404 như không có.
 *  - Lời nhắn ứng tuyển là chuyện riêng: chỉ người đăng bài, người gửi đọc được; không bao giờ nằm trong bài công khai.
 *  - Chỗ còn trống chỉ đổi khi NHẬN đơn, bằng một câu UPDATE có điều kiện (hai lần bấm cùng lúc không nhận quá số chỗ).
 */
import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { AppError } from '../../middleware/errorHandler.js';
import { notifyForum } from '../notification.service.js';
import { baoAdmin } from '../thongBaoAdmin.service.js';
import { demCho, quaHan, TRAN, type BaiVao, type ViTri } from './forum.luat.js';

const NGUOI = { select: { id: true, username: true, displayName: true, fullName: true, avatarUrl: true, createdAt: true } } as const;
const COT_DS = {
  id: true, title: true, subject: true, city: true, hours: true, have: true, status: true, deadline: true, replyCount: true, createdAt: true, activeAt: true, hiddenAt: true,
  author: NGUOI, roles: { orderBy: { position: 'asc' }, select: { id: true, code: true, name: true, slots: true, filled: true, priority: true } },
} as const satisfies Prisma.ForumTopicSelect;

export interface NguoiXem { id: number | null; admin: boolean }
const khongCo = () => new AppError('Bài này không còn hoặc đã được ẩn', 404, 'FORUM_NOT_FOUND');
const cam = (m = 'Bạn không có quyền làm việc này') => new AppError(m, 403, 'FORUM_FORBIDDEN');
const motGio = () => new Date(Date.now() - 3600_000), motNgay = () => new Date(Date.now() - 86_400_000);

/** Được viết: tài khoản còn hoạt động và đã xác thực email (chặn tài khoản ảo đăng tin rác). */
async function duocViet(userId: number): Promise<void> {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { emailVerified: true, kind: true } });
  if (!u || u.kind === 'AGENT') throw cam();
  if (!u.emailVerified) throw new AppError('Bạn xác thực email trước rồi đăng nhé', 403, 'FORUM_VERIFY_EMAIL');
}
async function coChan(a: number, b: number): Promise<boolean> {
  return !!(await prisma.userBlock.findFirst({ where: { OR: [{ blockerId: a, blockedId: b }, { blockerId: b, blockedId: a }] }, select: { id: true } }));
}
const gonDs = <T extends { have: number; roles: { slots: number; filled: number }[]; status: string; deadline: Date | null; hiddenAt: Date | null }>({ hiddenAt, ...b }: T) => {
  const cho = demCho(b.have, b.roles); return { ...b, deadline: b.deadline?.toISOString().slice(0, 10) ?? null, hidden: !!hiddenAt, ...cho, open: b.status === 'OPEN' && cho.con > 0 && !quaHan(b.deadline) };
};

async function layBai(id: number, ai: NguoiXem) {
  const b = await prisma.forumTopic.findUnique({ where: { id }, include: { roles: { orderBy: { position: 'asc' } } } });
  if (!b || (b.hiddenAt && !ai.admin && b.authorId !== ai.id)) throw khongCo();
  return b;
}

export async function danhSach(q: { can?: ViTri; mon?: string; tim?: string; cua?: 'toi' | 'luu'; trang: number }, ai: NguoiXem) {
  const moiTrang = 20, dk: Prisma.ForumTopicWhereInput[] = [];
  if (q.cua === 'toi') dk.push({ authorId: ai.id ?? -1 }); else dk.push({ hiddenAt: null });
  if (q.cua === 'luu') dk.push({ marks: { some: { userId: ai.id ?? -1, saved: true } } });
  if (q.can) dk.push({ status: 'OPEN', roles: { some: { code: q.can, filled: { lt: prisma.forumRole.fields.slots } } } });
  if (q.mon) dk.push({ subject: q.mon.toUpperCase() });
  if (q.tim) dk.push({ OR: [{ title: { contains: q.tim, mode: 'insensitive' } }, { subject: { contains: q.tim, mode: 'insensitive' } }, { city: { contains: q.tim, mode: 'insensitive' } }] });
  if (ai.id && !q.cua) dk.push({ author: { blocksReceived: { none: { blockerId: ai.id } } } } as Prisma.ForumTopicWhereInput);
  const where = { AND: dk };
  const [tong, ds] = await Promise.all([
    prisma.forumTopic.count({ where }),
    // 'OPEN' > 'CLOSED' theo thứ tự chữ ⇒ desc đưa bài còn tuyển lên trước.
    prisma.forumTopic.findMany({ where, select: COT_DS, orderBy: [{ status: 'desc' }, { activeAt: 'desc' }, { id: 'desc' }], skip: (q.trang - 1) * moiTrang, take: moiTrang }),
  ]);
  return { items: ds.map(gonDs), total: tong, page: q.trang, pages: Math.max(1, Math.ceil(tong / moiTrang)) };
}

/** Khoá Academy/Courses đúng mã môn của bài, để cột phải dẫn thẳng tới bài học. */
async function khoaCuaMon(mon: string) {
  const k = await prisma.course.findFirst({
    where: { courseCode: { equals: mon, mode: 'insensitive' }, status: 'PUBLISHED', isPublished: true }, select: { slug: true, title: true, semesterId: true,
      sections: { orderBy: { sortOrder: 'asc' }, select: { lessons: { where: { isPublished: true, NOT: { slug: { contains: '-flm-' } } }, orderBy: { sortOrder: 'asc' }, select: { slug: true, title: true } } } } },
  });
  if (!k) return null;
  const bai = k.sections.map((s) => s.lessons[0]).filter(Boolean);
  // Chương mở đầu thường chỉ nói về cách tính điểm ⇒ lấy bài đầu của 4 chương kế tiếp.
  // Môn của trường (có học kỳ) nằm ở /academy/courses, khoá thường ở /courses: cùng luật với course.routes.
  return { href: `${k.semesterId ? '/academy' : ''}/courses/${k.slug}`, title: k.title, total: k.sections.reduce((t, s) => t + s.lessons.length, 0), lessons: (bai.length > 4 ? bai.slice(1, 5) : bai).map((b) => ({ slug: b.slug, title: b.title })) };
}

export async function chiTiet(id: number, ai: NguoiXem) {
  const b = await layBai(id, ai); const laChu = ai.id === b.authorId;
  const [author, soBai, camOn, traLoi, camOnTL, cuaToi, danhDau, don, donToi, khoa, khac] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: b.authorId }, select: NGUOI.select }),
    prisma.forumTopic.count({ where: { authorId: b.authorId, hiddenAt: null } }),
    prisma.forumThank.count({ where: { topicId: id, replyId: null } }),
    prisma.forumReply.findMany({ where: { topicId: id, ...(ai.admin ? {} : { OR: [{ hiddenAt: null }, ...(ai.id ? [{ authorId: ai.id }] : [])] }) }, orderBy: { id: 'asc' }, take: 300, include: { author: NGUOI } }),
    prisma.forumThank.groupBy({ by: ['replyId'], where: { topicId: id, replyId: { not: null } }, _count: true }),
    ai.id ? prisma.forumThank.findMany({ where: { topicId: id, userId: ai.id }, select: { target: true } }) : [],
    ai.id ? prisma.forumMark.findUnique({ where: { topicId_userId: { topicId: id, userId: ai.id } } }) : null,
    laChu ? prisma.forumApplication.findMany({ where: { topicId: id }, orderBy: { id: 'asc' }, include: { user: NGUOI } }) : null,
    ai.id && !laChu ? prisma.forumApplication.findUnique({ where: { uk_forum_application: { topicId: id, userId: ai.id } }, select: { id: true, roleId: true, message: true, status: true, createdAt: true } }) : null,
    khoaCuaMon(b.subject),
    prisma.forumTopic.findMany({ where: { id: { not: id }, hiddenAt: null, status: 'OPEN' }, orderBy: { activeAt: 'desc' }, take: 4, select: COT_DS }),
  ]);
  const dem = new Map(camOnTL.map((x) => [x.replyId, x._count])), toi = new Set(cuaToi.map((x) => x.target)); const { roles, hiddenAt, hiddenReason, ...goc } = b;
  return {
    ...gonDs({ ...goc, roles, hiddenAt }), hiddenReason: hiddenAt ? hiddenReason : null, author, authorPosts: soBai, thanks: camOn, thanked: toi.has(`t${id}`),
    follow: danhDau?.follow ?? false, saved: danhDau?.saved ?? false, mine: laChu, canManage: laChu || ai.admin,
    replies: traLoi.map(({ hiddenAt: an, hiddenReason: vi, ...r }) => ({ ...r, hidden: !!an, hiddenReason: an ? vi : null, thanks: dem.get(r.id) ?? 0, thanked: toi.has(`r${r.id}`), canDelete: ai.admin || r.authorId === ai.id })),
    applications: don, myApplication: donToi, course: khoa, others: khac.map(gonDs),
  };
}

const cotBai = ({ roles: _r, deadline, ...d }: BaiVao) => ({ ...d, deadline: deadline ? new Date(`${deadline}T00:00:00Z`) : null });

export async function taoBai(userId: number, d: BaiVao) {
  await duocViet(userId);
  if (d.deadline && quaHan(new Date(`${d.deadline}T00:00:00Z`))) throw new AppError('Hạn đăng ký phải từ hôm nay trở đi', 400, 'FORUM_DEADLINE');
  if ((await prisma.forumTopic.count({ where: { authorId: userId, createdAt: { gte: motNgay() } } })) >= TRAN.baiMotNgay) throw new AppError(`Mỗi ngày đăng tối đa ${TRAN.baiMotNgay} bài, mai bạn đăng tiếp nhé`, 429, 'FORUM_LIMIT');
  const b = await prisma.forumTopic.create({ data: { ...cotBai(d), authorId: userId, roles: { create: d.roles.map((r, i) => ({ ...r, position: i })) }, marks: { create: { userId, follow: true } } }, select: { id: true } });
  return b;
}

/** Sửa bài. Vị trí khớp theo id gửi kèm; vị trí đã nhận người thì không xoá được và số chỗ không được ít hơn số đã nhận. */
export async function suaBai(id: number, userId: number, d: BaiVao, idViTri: (number | null)[]) {
  const b = await layBai(id, { id: userId, admin: false }); if (b.authorId !== userId) throw cam('Chỉ người đăng mới sửa được bài');
  const cu = new Map(b.roles.map((r) => [r.id, r])); const giu = new Set(idViTri.filter((x): x is number => !!x && cu.has(x)));
  await prisma.$transaction(async (tx) => {
    // Khoá các vị trí của bài: nhận đơn chạy cùng lúc phải chờ, nên số đã nhận đọc ở đây là số thật.
    const thuc = await tx.$queryRaw<{ id: number; filled: number }[]>`SELECT id, filled FROM forum_roles WHERE topic_id = ${id} FOR UPDATE`; const da = new Map(thuc.map((r) => [r.id, r.filled]));
    for (const r of thuc) if (!giu.has(r.id)) {
      if (r.filled || (await tx.forumApplication.count({ where: { roleId: r.id } }))) throw new AppError('Vị trí đã có người ứng tuyển thì không xoá được, bạn sửa số chỗ thay nhé', 409, 'FORUM_ROLE_USED');
      await tx.forumRole.delete({ where: { id: r.id } });
    }
    for (const [i, r] of d.roles.entries()) {
      const rid = idViTri[i];
      if (rid && giu.has(rid)) { if (r.slots < (da.get(rid) ?? 0)) throw new AppError('Số chỗ không được ít hơn số người đã nhận', 409, 'FORUM_ROLE_USED'); await tx.forumRole.update({ where: { id: rid }, data: { ...r, position: i } }); }
      else await tx.forumRole.create({ data: { ...r, position: i, topicId: id } });
    }
    await tx.forumTopic.update({ where: { id }, data: cotBai(d) });
  });
  return { id };
}

export async function dongMo(id: number, ai: NguoiXem, mo: boolean) {
  const b = await layBai(id, ai); if (b.authorId !== ai.id && !ai.admin) throw cam();
  await prisma.forumTopic.update({ where: { id }, data: { status: mo ? 'OPEN' : 'CLOSED' } }); return { id, status: mo ? 'OPEN' : 'CLOSED' };
}
export async function xoaBai(id: number, userId: number) {
  const b = await layBai(id, { id: userId, admin: false }); if (b.authorId !== userId) throw cam('Chỉ người đăng mới xoá được bài');
  await prisma.forumTopic.delete({ where: { id } }); return { id };
}

export async function traLoi(id: number, userId: number, body: string) {
  await duocViet(userId); const b = await layBai(id, { id: userId, admin: false });
  if (await coChan(b.authorId, userId)) throw cam('Bạn không trả lời được bài này');
  if ((await prisma.forumReply.count({ where: { authorId: userId, createdAt: { gte: motGio() } } })) >= TRAN.traLoiMotGio) throw new AppError('Bạn trả lời hơi nhiều, nghỉ một lát rồi tiếp nhé', 429, 'FORUM_LIMIT');
  const r = await prisma.$transaction(async (tx) => {
    const r = await tx.forumReply.create({ data: { topicId: id, authorId: userId, body }, select: { id: true } });
    await tx.forumTopic.update({ where: { id }, data: { replyCount: { increment: 1 }, activeAt: new Date() } }); return r;
  });
  const theo = await prisma.forumMark.findMany({ where: { topicId: id, follow: true, userId: { not: userId } }, select: { userId: true }, take: 200 });
  void Promise.allSettled(theo.map((t) => notifyForum(t.userId, userId, 'reply', { id, title: b.title }))); return r;
}
export async function xoaTraLoi(replyId: number, userId: number) {
  const r = await prisma.forumReply.findUnique({ where: { id: replyId }, select: { authorId: true, topicId: true, hiddenAt: true } }); if (!r) throw khongCo(); if (r.authorId !== userId) throw cam();
  await prisma.$transaction([prisma.forumReply.delete({ where: { id: replyId } }), ...(r.hiddenAt ? [] : [prisma.forumTopic.update({ where: { id: r.topicId }, data: { replyCount: { decrement: 1 } } })])]); return { id: replyId };
}

export async function camOn(id: number, userId: number, replyId: number | null) {
  const b = await layBai(id, { id: userId, admin: false }); let chu = b.authorId;
  if (replyId) { const r = await prisma.forumReply.findUnique({ where: { id: replyId }, select: { topicId: true, authorId: true, hiddenAt: true } }); if (!r || r.topicId !== id || r.hiddenAt) throw khongCo(); chu = r.authorId; }
  if (chu === userId) throw new AppError('Không tự cảm ơn mình được', 400, 'FORUM_SELF');
  const target = replyId ? `r${replyId}` : `t${id}`, bo = await prisma.forumThank.deleteMany({ where: { userId, target } });
  if (!bo.count) await prisma.forumThank.createMany({ data: [{ userId, topicId: id, replyId, target }], skipDuplicates: true });
  return { thanked: !bo.count, thanks: await prisma.forumThank.count({ where: { target } }) };
}
export async function danhDau(id: number, userId: number, d: { follow?: boolean; saved?: boolean }) {
  await layBai(id, { id: userId, admin: false });
  return prisma.forumMark.upsert({ where: { topicId_userId: { topicId: id, userId } }, create: { topicId: id, userId, ...d }, update: d, select: { follow: true, saved: true } });
}

export async function ungTuyen(id: number, userId: number, d: { roleId: number; message: string }) {
  await duocViet(userId); const b = await layBai(id, { id: userId, admin: false });
  if (b.authorId === userId) throw new AppError('Đây là bài của bạn', 400, 'FORUM_SELF');
  if (await coChan(b.authorId, userId)) throw cam('Bạn không ứng tuyển được bài này');
  const r = b.roles.find((x) => x.id === d.roleId); if (!r) throw new AppError('Vị trí không còn', 404, 'FORUM_ROLE');
  if (b.status !== 'OPEN' || quaHan(b.deadline)) throw new AppError('Nhóm đã ngừng nhận người', 409, 'FORUM_CLOSED');
  if (r.filled >= r.slots) throw new AppError('Vị trí này đã đủ người', 409, 'FORUM_FULL');
  if ((await prisma.forumApplication.count({ where: { userId, createdAt: { gte: motNgay() } } })) >= TRAN.donMotNgay) throw new AppError(`Mỗi ngày ứng tuyển tối đa ${TRAN.donMotNgay} nhóm`, 429, 'FORUM_LIMIT');
  const don = await prisma.forumApplication.create({ data: { topicId: id, userId, ...d }, select: { id: true, status: true } }).catch((e: unknown) => {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') throw new AppError('Bạn đã ứng tuyển nhóm này rồi', 409, 'FORUM_APPLIED'); throw e;
  });
  void notifyForum(b.authorId, userId, 'apply', { id, title: b.title }); return don;
}
export async function rutDon(id: number, userId: number) {
  const n = await prisma.forumApplication.deleteMany({ where: { topicId: id, userId, status: 'PENDING' } }); if (!n.count) throw new AppError('Đơn đã được trả lời nên không rút được', 409, 'FORUM_DECIDED'); return { id };
}
export async function traLoiDon(donId: number, userId: number, nhan: boolean) {
  const d = await prisma.forumApplication.findUnique({ where: { id: donId }, include: { topic: { select: { id: true, authorId: true, title: true } } } });
  if (!d || d.topic.authorId !== userId) throw khongCo();
  await prisma.$transaction(async (tx) => {
    const doi = await tx.forumApplication.updateMany({ where: { id: donId, status: 'PENDING' }, data: { status: nhan ? 'ACCEPTED' : 'DECLINED', decidedAt: new Date() } }); if (!doi.count) throw new AppError('Đơn này đã được trả lời', 409, 'FORUM_DECIDED');
    if (nhan && !(await tx.forumRole.updateMany({ where: { id: d.roleId, filled: { lt: prisma.forumRole.fields.slots } }, data: { filled: { increment: 1 } } })).count) throw new AppError('Vị trí này đã đủ người', 409, 'FORUM_FULL');
  });
  void notifyForum(d.userId, userId, nhan ? 'accepted' : 'declined', d.topic); return { id: donId, status: nhan ? 'ACCEPTED' : 'DECLINED' };
}

export async function baoXau(id: number, userId: number, d: { replyId?: number | null; reason: string; note: string | null }) {
  const bai = await layBai(id, { id: userId, admin: false });
  if (d.replyId && !(await prisma.forumReply.findFirst({ where: { id: d.replyId, topicId: id }, select: { id: true } }))) throw khongCo();
  const target = d.replyId ? `r${d.replyId}` : `t${id}`;
  const moi = await prisma.forumReport.createMany({ data: [{ topicId: id, replyId: d.replyId ?? null, userId, reason: d.reason, note: d.note, target }], skipDuplicates: true });
  // Nhiều người báo cùng một chỗ trong ngày ⇒ admin chỉ nhận một tin.
  if (moi.count) void baoAdmin({ loai: 'BAO_CAO', tieuDe: `Báo xấu ở diễn đàn: ${bai.title}`, noiDung: d.note ?? undefined, duongDan: '/forum?muc=bao-xau', mucDo: 'can_xu_ly', userId, entityId: id, khoaChongTrung: `DIEN_DAN:${target}:${new Date().toISOString().slice(0, 10)}` });
  return { ok: true };
}

/* ── Admin ── */
export async function dsBaoXau(xong: boolean) {
  return prisma.forumReport.findMany({ where: { resolvedAt: xong ? { not: null } : null }, orderBy: { id: 'desc' }, take: 100, include: { user: { select: { id: true, username: true, displayName: true } }, topic: { select: { id: true, title: true, intro: true, hiddenAt: true, author: { select: { id: true, username: true, displayName: true } } } }, reply: { select: { id: true, body: true, hiddenAt: true, author: { select: { id: true, username: true, displayName: true } } } } } });
}
export async function xongBaoXau(rid: number, adminId: number) {
  const n = await prisma.forumReport.updateMany({ where: { id: rid, resolvedAt: null }, data: { resolvedAt: new Date(), resolvedBy: adminId } }); if (!n.count) throw khongCo(); return { id: rid };
}
/** Ẩn/hiện, KHÔNG xoá: bấm nhầm còn mở lại được. */
export async function anHien(loai: 'topic' | 'reply', id: number, an: boolean, lyDo: string | null) {
  const data = { hiddenAt: an ? new Date() : null, hiddenReason: an ? lyDo : null };
  if (loai === 'topic') { const n = await prisma.forumTopic.updateMany({ where: { id, hiddenAt: an ? null : { not: null } }, data }); if (!n.count) throw khongCo(); return { id, hidden: an }; }
  await prisma.$transaction(async (tx) => {
    const n = await tx.forumReply.updateMany({ where: { id, hiddenAt: an ? null : { not: null } }, data }); if (!n.count) throw khongCo();
    const r = await tx.forumReply.findUniqueOrThrow({ where: { id }, select: { topicId: true } }); await tx.forumTopic.update({ where: { id: r.topicId }, data: { replyCount: { [an ? 'decrement' : 'increment']: 1 } } });
  });
  return { id, hidden: an };
}
