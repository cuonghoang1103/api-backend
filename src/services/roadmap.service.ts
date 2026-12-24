/**
 * RoadMap service — standalone roadmap.sh-style learning paths (Role / Skill).
 *
 * Public read (list + detail) + per-user manual "done" toggle + an idempotent
 * seeder for the 8 flagship roadmaps. Fully additive.
 */
import { Prisma } from '@prisma/client';
import { prisma } from '../config/database.js';
import { NotFoundError } from '../middleware/errorHandler.js';
import { ROADMAP_SEED } from './roadmap.seed.js';
import { docNoiDung, khoaBuoc, type BaiHocLienKet } from './roadmap.noiDung.js';
import { demBuoc, LUAT_LO_TRINH, nhomLoTrinh, quyXong } from './roadmap.nhom.js';
import { ganDangSoan, khoaChuaMo, moTaEnDangSoan, slugKhoaCua } from './roadmap.dangSoan.js';
import { baiDocEn, baiEn, buocEn, docEn, taiNguyenEn } from './roadmap.en.js';
import { docHinh, docSoDo, soDoCacBuoc, tenNganChang, TOAN_CANH, toanCanh, tongPhut, type BuocVao, type NhomLoTrinhId, type SoDoBuocDto } from './roadmap.soDo.js';

export interface ResourceItem { type: string; title: string; titleEn?: string; url: string; premium?: boolean; }
export interface RoadmapNodeDto extends SoDoBuocDto {
  id: number; stage: number; stageLabel: string; order: number; side: string; kind: string;
  title: string; subtitle: string | null; icon: string | null; description: string | null;
  linkType: string | null; linkRef: string | null; resources: ResourceItem[] | null;
  /** Chỗ học ngay trên web (nhẹ — đi kèm cả lộ trình để thẻ hiện "Học ngay"). */
  lessons: BaiHocLienKet[] | null;
  /** Có bài đọc tự đủ không — bài đọc tải riêng khi mở bước (GET /:slug/nodes/:id). */
  hasBody: boolean;
  /** Bản tiếng Anh (content/roadmap/_en) — null khi chưa dịch. */
  titleEn: string | null; descriptionEn: string | null; lamDuocEn: string | null;
  /** Nhóm "chọn MỘT": các bước cùng khoá này tính chung 1 bước, xong một là xong nhóm. */
  nhomChon: string | null;
}
export interface RoadmapNodeBodyDto { id: number; body: string | null; /** Bài đọc tiếng Anh; null = chưa dịch. */ bodyEn: string | null; lessons: BaiHocLienKet[] | null; resources: ResourceItem[] | null; }
export interface RoadmapStageDto { stage: number; stageLabel: string; /** Tên ngắn (≤ 28 ký tự) cho sơ đồ. */ tenNgan: string; stageLabelEn: string | null; tenNganEn: string | null; nodes: RoadmapNodeDto[]; }
export interface RoadmapListItem {
  slug: string; title: string; type: string; description: string | null; titleEn: string | null; descriptionEn: string | null;
  icon: string | null; color: string | null; nodeCount: number;
  /** Số chặng · số bước có chỗ học ngay trên web · số bước có bài đọc tự đủ. */
  stageCount: number; linkedCount: number; bodyCount: number;
  /** Số bước người đang xem đã xong (0 khi chưa đăng nhập). */
  doneCount: number;
  /** Sơ đồ toàn cảnh: nhóm, lộ trình nên học trước, tổng phút ước tính của các bước bắt buộc. */
  nhom: NhomLoTrinhId; truoc: string[]; tongPhut: number;
  /** Ảnh bìa (`_bia` của content/roadmap-images/<slug>.json) — không có tệp thì không có trường này. */
  bia?: unknown;
}
export interface RoadmapDetailDto {
  slug: string; title: string; type: string; description: string | null; titleEn: string | null; descriptionEn: string | null;
  icon: string | null; color: string | null;
  stages: RoadmapStageDto[]; doneNodeIds: number[]; total: number;
}

function nodeDto(n: {
  id: number; stage: number; stageLabel: string; order: number; side: string; kind: string;
  title: string; subtitle: string | null; icon: string | null; description: string | null;
  linkType: string | null; linkRef: string | null; resources: unknown; lessons: unknown; hasBody: boolean; nhomChon: string | null;
}, sd: SoDoBuocDto, en: ReturnType<typeof docEn>, chuaMo: ReadonlySet<string> = new Set()): RoadmapNodeDto {
  const goc = n; n = ganDangSoan(n, chuaMo); // khoá còn đang soạn ⇒ nói rõ, thôi trỏ vào khoá
  const chuEn = buocEn(en, n.stageLabel, n.title, sd.lamDuoc);
  return { id: n.id, stage: n.stage, stageLabel: n.stageLabel, order: n.order, side: n.side, kind: n.kind,
    title: n.title, subtitle: n.subtitle, icon: n.icon, description: n.description, linkType: n.linkType, linkRef: n.linkRef,
    resources: taiNguyenEn(Array.isArray(n.resources) ? (n.resources as ResourceItem[]) : null),
    lessons: baiEn(Array.isArray(n.lessons) && n.lessons.length ? (n.lessons as BaiHocLienKet[]) : null),
    hasBody: n.hasBody, nhomChon: n.nhomChon, ...sd, ...chuEn, descriptionEn: moTaEnDangSoan(goc, chuEn.descriptionEn, chuaMo) };
}

/** Gộp danh sách của bước giữ lại với các bước trùng, bỏ mục lặp. */
function gopDanhSach<T>(ds: unknown[], khoa: (x: T) => string): T[] | null {
  const ra = new Map<string, T>();
  for (const d of ds) if (Array.isArray(d)) for (const x of d as T[]) if (!ra.has(khoa(x))) ra.set(khoa(x), x);
  return ra.size ? [...ra.values()] : null;
}

/** Bước + các bước trùng đã ẩn của nó (bước giữ lại đứng đầu). id của bước trùng cũ ⇒ quy về bước giữ lại. */
async function cumBuoc(nodeId: number, slug?: string): Promise<number[]> {
  const n = await prisma.roadmapNode.findFirst({
    where: { id: nodeId, ...(slug !== undefined ? { roadmap: { slug } } : {}) },
    select: { id: true, roadmapId: true, roadmap: { select: { slug: true } } },
  });
  if (!n) throw new NotFoundError('Không tìm thấy mục.');
  if (!LUAT_LO_TRINH[n.roadmap.slug]) return [n.id];
  const buoc = await prisma.roadmapNode.findMany({ where: { roadmapId: n.roadmapId }, select: { id: true, stageLabel: true, title: true } });
  const { ve } = nhomLoTrinh(n.roadmap.slug, buoc);
  const giu = ve.get(n.id) ?? n.id;
  return [giu, ...[...ve].filter(([, g]) => g === giu).map(([cu]) => cu)];
}

const NODE_SELECT = {
  id: true, stage: true, stageLabel: true, order: true, side: true, kind: true, title: true, subtitle: true, icon: true,
  description: true, linkType: true, linkRef: true, resources: true, lessons: true,
} as const;

/** Public: all published roadmaps grouped by type (role / skill), with node counts. */
export async function listRoadmaps(userId?: number): Promise<{ role: RoadmapListItem[]; skill: RoadmapListItem[] }> {
  const rows = await prisma.roadmap.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: [{ type: 'asc' }, { sortOrder: 'asc' }, { title: 'asc' }],
    select: { id: true, slug: true, title: true, type: true, description: true, icon: true, color: true, _count: { select: { nodes: true } } },
  });
  // Đếm chặng / bước có bài học / bước có bài đọc trong MỘT truy vấn gộp (35 lộ trình, ~4k bước).
  const dem = await prisma.$queryRaw<Array<{ roadmap_id: number; chang: bigint; co_bai: bigint; co_doc: bigint }>>`
    SELECT roadmap_id, COUNT(DISTINCT stage) AS chang,
           COUNT(*) FILTER (WHERE lessons IS NOT NULL AND jsonb_array_length(lessons) > 0) AS co_bai,
           COUNT(*) FILTER (WHERE body IS NOT NULL AND body <> '') AS co_doc
    FROM roadmap_nodes GROUP BY roadmap_id`;
  const theoId = new Map(dem.map((d) => [d.roadmap_id, d]));
  const xong = new Map<number, number>();
  if (userId) {
    const ds = await prisma.$queryRaw<Array<{ roadmap_id: number; so: bigint }>>`
      SELECT n.roadmap_id, COUNT(*) AS so FROM roadmap_done d JOIN roadmap_nodes n ON n.id = d.node_id
      WHERE d.user_id = ${userId} GROUP BY n.roadmap_id`;
    for (const d of ds) xong.set(d.roadmap_id, Number(d.so));
  }
  // Lộ trình có nhóm chọn một / bước trùng: đếm lại theo luật (ít lộ trình nên nạp riêng các bước của chúng).
  const coLuat = rows.filter((r) => LUAT_LO_TRINH[r.slug]);
  const demLai = new Map<number, { buoc: number; coBai: number; coDoc: number; xong: number }>();
  if (coLuat.length) {
    const ids = coLuat.map((r) => r.id);
    const [buoc, coBody, daXong] = await Promise.all([
      prisma.roadmapNode.findMany({ where: { roadmapId: { in: ids } }, select: { id: true, roadmapId: true, stageLabel: true, title: true, lessons: true } }),
      prisma.roadmapNode.findMany({ where: { roadmapId: { in: ids }, AND: [{ body: { not: null } }, { body: { not: '' } }] }, select: { id: true } }),
      userId ? prisma.roadmapDone.findMany({ where: { userId, node: { roadmapId: { in: ids } } }, select: { nodeId: true } }) : [],
    ]);
    for (const r of coLuat) {
      const cua = buoc.filter((b) => b.roadmapId === r.id);
      const id = cua.map((b) => b.id);
      const n = nhomLoTrinh(r.slug, cua);
      demLai.set(r.id, {
        buoc: demBuoc(id, n),
        coBai: demBuoc(id, n, quyXong(cua.filter((b) => Array.isArray(b.lessons) && b.lessons.length).map((b) => b.id), n.ve)),
        coDoc: demBuoc(id, n, quyXong(coBody.map((b) => b.id), n.ve)),
        xong: demBuoc(id, n, quyXong(daXong.map((d) => d.nodeId), n.ve)),
      });
    }
  }
  // Phút ước tính: theo bước hiện ra (bước trùng đã ẩn không tính), dữ liệu sơ đồ đọc từ content/roadmap.
  const moiBuoc = await prisma.$queryRaw<Array<{ id: number; roadmap_id: number; stage_label: string; title: string; kind: string; co_bai: boolean }>>`
    SELECT id, roadmap_id, stage_label, title, kind, COALESCE(jsonb_array_length(lessons), 0) > 0 AS co_bai
    FROM roadmap_nodes ORDER BY stage, "order"`;
  const buocCua = new Map<number, typeof moiBuoc>();
  for (const b of moiBuoc) (buocCua.get(b.roadmap_id) ?? buocCua.set(b.roadmap_id, []).get(b.roadmap_id)!).push(b);
  const phut = (r: { id: number; slug: string }): number => {
    const ds = (buocCua.get(r.id) ?? []).map((b) => ({ id: b.id, stageLabel: b.stage_label, title: b.title, kind: b.kind, coBaiWeb: b.co_bai }));
    const n = nhomLoTrinh(r.slug, ds);
    const vao: BuocVao[] = ds.filter((b) => !n.ve.has(b.id)).map((b) => ({ ...b, nhomChon: n.nhom.get(b.id) ?? null }));
    return tongPhut(vao, soDoCacBuoc(vao, docSoDo(r.slug)));
  };
  const coThat = new Set(rows.map((r) => r.slug));
  // Thứ tự trong nhóm = thứ tự khai ở TOAN_CANH (nên học trước đứng trước); lộ trình chưa khai xếp cuối theo sortOrder.
  const thuTu = new Map(Object.keys(TOAN_CANH).map((k, i) => [k, i]));
  rows.sort((a, b) => (thuTu.get(a.slug) ?? 999) - (thuTu.get(b.slug) ?? 999));
  const map = (r: (typeof rows)[number]): RoadmapListItem => {
    const l = demLai.get(r.id);
    const d = theoId.get(r.id);
    return {
      slug: r.slug, title: r.title, type: r.type, description: r.description, titleEn: docEn(r.slug).ten, descriptionEn: docEn(r.slug).moTa, icon: r.icon, color: r.color, nodeCount: l?.buoc ?? r._count.nodes,
      stageCount: Number(d?.chang ?? 0), linkedCount: l?.coBai ?? Number(d?.co_bai ?? 0), bodyCount: l?.coDoc ?? Number(d?.co_doc ?? 0),
      doneCount: l?.xong ?? xong.get(r.id) ?? 0,
      ...toanCanh(r.slug, r.type, coThat), tongPhut: phut(r),
      ...(docHinh(r.slug)?._bia ? { bia: docHinh(r.slug)!._bia } : {}),
    };
  };
  return {
    role: rows.filter((r) => r.type === 'role').map(map),
    skill: rows.filter((r) => r.type === 'skill').map(map),
  };
}

/** Public: full roadmap by slug, grouped into stages (+ the user's done set). */
export async function getRoadmap(slug: string, userId?: number): Promise<RoadmapDetailDto> {
  const roadmap = await prisma.roadmap.findUnique({
    where: { slug: String(slug || '').trim() },
    select: { id: true, slug: true, title: true, type: true, description: true, icon: true, color: true },
  });
  if (!roadmap) throw new NotFoundError('Không tìm thấy lộ trình.');

  // Không kéo `body` (bài đọc, có lộ trình ~300 bước × vài KB) — chỉ hỏi bước nào có.
  const [nodes, coBody] = await Promise.all([
    prisma.roadmapNode.findMany({
      where: { roadmapId: roadmap.id },
      orderBy: [{ stage: 'asc' }, { order: 'asc' }],
      select: NODE_SELECT,
    }),
    prisma.roadmapNode.findMany({ where: { roadmapId: roadmap.id, body: { not: null } }, select: { id: true } }),
  ]);
  const coBodySet = new Set(coBody.map((n) => n.id));

  const nhom = nhomLoTrinh(roadmap.slug, nodes);
  const trungCua = (id: number) => nodes.filter((x) => nhom.ve.get(x.id) === id);

  const tepSoDo = docSoDo(roadmap.slug);
  const hien = nodes.filter((n) => !nhom.ve.has(n.id)); // bước trùng: đã gộp vào bước giữ lại
  const soDo = soDoCacBuoc(hien.map((n) => ({
    id: n.id, stageLabel: n.stageLabel, title: n.title, kind: n.kind,
    coBaiWeb: Array.isArray(n.lessons) && n.lessons.length > 0, nhomChon: nhom.nhom.get(n.id) ?? null,
  })), tepSoDo);

  const chuaMo = await khoaChuaMo(nodes.map(slugKhoaCua).filter((x): x is string => x !== null));
  const en = docEn(roadmap.slug);
  const stages: RoadmapStageDto[] = [];
  for (const n of hien) {
    const trung = trungCua(n.id);
    let s = stages.find((x) => x.stage === n.stage);
    if (!s) { s = { stage: n.stage, stageLabel: n.stageLabel, tenNgan: tepSoDo.chang[n.stageLabel]?.tenNgan ?? tenNganChang(n.stageLabel),
      stageLabelEn: en.chang[n.stageLabel]?.ten ?? null, tenNganEn: en.chang[n.stageLabel]?.tenNgan ?? null, nodes: [] }; stages.push(s); }
    s.nodes.push(nodeDto({
      ...n,
      lessons: gopDanhSach<BaiHocLienKet>([n.lessons, ...trung.map((x) => x.lessons)], (x) => x.href),
      resources: gopDanhSach<ResourceItem>([n.resources, ...trung.map((x) => x.resources)], (x) => x.url),
      hasBody: [n, ...trung].some((x) => coBodySet.has(x.id)),
      nhomChon: nhom.nhom.get(n.id) ?? null,
    }, soDo.get(n.id)!, en, chuaMo));
  }

  let doneNodeIds: number[] = [];
  if (userId) {
    const done = await prisma.roadmapDone.findMany({
      where: { userId, node: { roadmapId: roadmap.id } },
      select: { nodeId: true },
    });
    doneNodeIds = [...quyXong(done.map((d) => d.nodeId), nhom.ve)];
  }

  return {
    slug: roadmap.slug, title: roadmap.title, type: roadmap.type, description: roadmap.description, titleEn: en.ten, descriptionEn: en.moTa,
    icon: roadmap.icon, color: roadmap.color, stages, doneNodeIds, total: demBuoc(nodes.map((n) => n.id), nhom),
    ...(docHinh(roadmap.slug) ? { hinh: docHinh(roadmap.slug)! } : {}),
  };
}

/** Public: bài đọc + chỗ học của MỘT bước (tải khi người học mở bước). */
export async function getNodeBody(slug: string, nodeId: number): Promise<RoadmapNodeBodyDto> {
  const cum = await cumBuoc(nodeId, String(slug || '').trim());
  const ds = await prisma.roadmapNode.findMany({ where: { id: { in: cum } }, select: { id: true, body: true, lessons: true, resources: true, stageLabel: true, title: true, roadmap: { select: { slug: true } } } });
  ds.sort((a, b) => cum.indexOf(a.id) - cum.indexOf(b.id)); // bước giữ lại trước
  const coBai = ds.find((n) => n.body);
  return {
    id: cum[0], body: coBai?.body ?? null, bodyEn: coBai ? baiDocEn(coBai.roadmap.slug, coBai.stageLabel, coBai.title) : null,
    lessons: baiEn(gopDanhSach<BaiHocLienKet>(ds.map((n) => n.lessons), (x) => x.href)),
    resources: taiNguyenEn(gopDanhSach<ResourceItem>(ds.map((n) => n.resources), (x) => x.url)),
  };
}

/** Toggle a node's completion for the current user (bước trùng cũ đi chung với bước giữ lại). */
export async function toggleDone(userId: number, nodeId: number): Promise<{ nodeId: number; done: boolean }> {
  const cum = await cumBuoc(nodeId);
  const { count } = await prisma.roadmapDone.deleteMany({ where: { userId, nodeId: { in: cum } } });
  if (count) return { nodeId: cum[0], done: false };
  await prisma.roadmapDone.create({ data: { userId, nodeId: cum[0] } });
  return { nodeId: cum[0], done: true };
}

/** Idempotent seeder for the 8 flagship roadmaps. `force` rebuilds nodes. */
export async function seedRoadmaps(opts: { force?: boolean } = {}): Promise<Array<{ slug: string; created: number; skipped: boolean }>> {
  const out: Array<{ slug: string; created: number; skipped: boolean }> = [];
  for (let ri = 0; ri < ROADMAP_SEED.length; ri++) {
    const rm = ROADMAP_SEED[ri];
    const existing = await prisma.roadmap.findUnique({ where: { slug: rm.slug }, select: { id: true } });
    if (existing && !opts.force) { out.push({ slug: rm.slug, created: 0, skipped: true }); continue; }

    const roadmap = existing
      ? (await prisma.roadmap.update({
          where: { id: existing.id },
          data: { title: rm.title, type: rm.type, description: rm.description, icon: rm.icon, color: rm.color, sortOrder: ri },
          select: { id: true },
        }))
      : (await prisma.roadmap.create({
          data: { slug: rm.slug, title: rm.title, type: rm.type, description: rm.description, icon: rm.icon, color: rm.color, sortOrder: ri },
          select: { id: true },
        }));

    // ⚠️ KHÔNG deleteMany rồi tạo lại. `RoadmapDone.node` là onDelete: Cascade,
    // nên xoá node là xoá luôn dấu "đã xong" của MỌI người dùng. Thay vào đó
    // khớp node cũ với node mới rồi cập nhật TẠI CHỖ để giữ nguyên id.
    //
    // ⚠️ Khoá khớp là CHẶNG + TIÊU ĐỀ, không phải tiêu đề trần: lộ trình
    // `claude-code` cố ý có 4 tiêu đề lặp ("Skills", "Hooks", "Plugins",
    // "Subagents" — một bước khái niệm ở chặng tổng quan, một chặng chuyên
    // sâu cùng tên). Khoá bằng tiêu đề trần thì mỗi lần seed lại nuốt mất
    // một bước trong mỗi cặp — đo thật: 1535 node tụt còn 1531.
    const cu = existing
      ? await prisma.roadmapNode.findMany({ where: { roadmapId: roadmap.id }, select: { id: true, title: true, stageLabel: true } })
      : [];
    const khoa = (stageLabel: string, title: string) => `${stageLabel}\u0000${title}`;
    const theoTen = new Map(cu.map((n) => [khoa(n.stageLabel, n.title), n.id]));
    const conDung = new Set<number>();

    // Nội dung tự đủ (bài đọc + bài học trên web + tài liệu thêm) — content/roadmap/<slug>.json.
    const noiDung = docNoiDung(rm.slug);

    let created = 0;
    for (let si = 0; si < rm.stages.length; si++) {
      const stage = rm.stages[si];
      for (let ni = 0; ni < stage.nodes.length; ni++) {
        const n = stage.nodes[ni];
        const nd = noiDung[khoaBuoc(stage.label, n.title)];
        // Link ngoài cũ GIỮ NGUYÊN; tài liệu thêm chỉ nối vào sau, bỏ trùng URL.
        const daCoUrl = new Set((n.resources ?? []).map((r) => r.url));
        const taiNguyen = [...(n.resources ?? []), ...(nd?.more ?? []).filter((r) => !daCoUrl.has(r.url))];
        const truong = {
          stage: si, stageLabel: stage.label, order: ni,
          side: n.side ?? 'center', kind: n.kind ?? 'primary', subtitle: n.subtitle ?? null,
          icon: n.icon ?? null, description: n.description ?? null,
          linkType: n.link?.type ?? null, linkRef: n.link?.ref ?? null,
          resources: (taiNguyen.length
            ? (taiNguyen as unknown as Prisma.InputJsonValue)
            : Prisma.DbNull),
          body: nd?.body?.trim() || null,
          lessons: (nd?.lessons?.length ? (nd.lessons as unknown as Prisma.InputJsonValue) : Prisma.DbNull),
        };
        const idCu = theoTen.get(khoa(stage.label, n.title));
        if (idCu !== undefined) {
          conDung.add(idCu);
          await prisma.roadmapNode.update({ where: { id: idCu }, data: truong });
        } else {
          const moi = await prisma.roadmapNode.create({
            data: { roadmapId: roadmap.id, title: n.title, ...truong },
            select: { id: true },
          });
          conDung.add(moi.id);
          created++;
        }
      }
    }
    const thua = cu.filter((n) => !conDung.has(n.id)).map((n) => n.id);
    if (thua.length) await prisma.roadmapNode.deleteMany({ where: { id: { in: thua } } });

    out.push({ slug: rm.slug, created, skipped: false });
  }
  return out;
}
