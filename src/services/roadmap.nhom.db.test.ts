/**
 * Lộ trình: gộp bước trùng + nhóm chọn một trên CSDL thật (WEB-29).
 *   WORK_DB_TEST=1 DATABASE_URL=…/<csdl tạm> npx tsx --test src/services/roadmap.nhom.db.test.ts
 * Slug phải là `backend` thật (luật khoá theo slug) ⇒ tự bỏ qua nếu CSDL đã có lộ trình này.
 */
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { prisma } from '../config/database.js';
import { getNodeBody, getRoadmap, listRoadmaps, toggleDone } from './roadmap.service.js';

const RUN = process.env.WORK_DB_TEST === '1' && !(await prisma.roadmap.findUnique({ where: { slug: 'backend' } }).catch(() => 1));
const C = 'Chọn MỘT ngôn ngữ';

describe('lộ trình backend rút gọn', { skip: !RUN }, () => {
  let rid = 0;
  let uid = 0;
  const id: Record<string, number> = {};
  before(async () => {
    uid = (await prisma.user.create({ data: { username: `rm_${Date.now()}`, email: `rm_${Date.now()}@test.local` } })).id;
    rid = (await prisma.roadmap.create({ data: { slug: 'backend', title: 'Backend' } })).id;
    let o = 0;
    for (const [chang, ten] of [['Nền tảng Internet', 'HTTP là gì'], [C, 'Node.js'], [C, 'C#'], [C, 'JavaScript (Node.js)'], [C, 'C# / .NET']] as const) {
      const n = await prisma.roadmapNode.create({
        data: { roadmapId: rid, stage: chang === C ? 1 : 0, stageLabel: chang, order: o++, title: ten,
          lessons: [{ href: `/courses/${o}`, ten, kieu: 'slide' }], ...(ten === 'C# / .NET' ? { body: 'bài đọc .NET' } : {}) },
      });
      id[ten] = n.id;
    }
  });
  after(async () => {
    await prisma.roadmap.deleteMany({ where: { id: rid } });
    await prisma.user.deleteMany({ where: { id: uid } });
    await prisma.$disconnect();
  });

  it('dấu cũ ở bước trùng được giữ, tính về bước giữ lại; 2 đơn vị (HTTP + một ngôn ngữ)', async () => {
    await prisma.roadmapDone.createMany({ data: [{ userId: uid, nodeId: id['C# / .NET'] }, { userId: uid, nodeId: id['C#'] }] });
    const d = await getRoadmap('backend', uid);
    assert.equal(d.total, 2);
    assert.deepEqual(d.doneNodeIds, [id['C#']]);
    const nn = d.stages.find((s) => s.stageLabel === C)!.nodes;
    assert.deepEqual(nn.map((n) => n.title), ['Node.js', 'C#']);
    assert.ok(nn.every((n) => n.nhomChon === C && n.lessons!.length === 2));
    assert.equal(nn[1].hasBody, true);
    const l = (await listRoadmaps(uid)).role.find((r) => r.slug === 'backend')!;
    assert.deepEqual([l.nodeCount, l.doneCount, l.linkedCount, l.bodyCount], [2, 1, 2, 1]);
    assert.equal(await prisma.roadmapDone.count({ where: { userId: uid } }), 2, 'đọc không sửa dữ liệu');
  });
  it('mở bước theo id cũ ⇒ bước giữ lại, bài đọc lấy từ bước trùng', async () => {
    const b = await getNodeBody('backend', id['C# / .NET']);
    assert.equal(b.id, id['C#']);
    assert.equal(b.body, 'bài đọc .NET');
    await assert.rejects(getNodeBody('khac', id['C#']));
  });
  it('bỏ dấu xoá cả cụm; đánh dấu lại ghi một dòng', async () => {
    assert.deepEqual(await toggleDone(uid, id['C#']), { nodeId: id['C#'], done: false });
    assert.equal(await prisma.roadmapDone.count({ where: { userId: uid } }), 0);
    assert.deepEqual(await toggleDone(uid, id['C# / .NET']), { nodeId: id['C#'], done: true });
    assert.equal((await getRoadmap('backend', uid)).doneNodeIds.length, 1);
  });
});
