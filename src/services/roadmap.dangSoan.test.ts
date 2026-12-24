/**
 * Nhãn "khoá đang soạn" ở /roadmap: theo trạng thái thật, không theo danh sách gõ tay.
 *   npx tsx --test src/services/roadmap.dangSoan.test.ts
 *   WORK_DB_TEST=1 DATABASE_URL=…/<csdl tạm> npx tsx --test src/services/roadmap.dangSoan.test.ts   (thêm phần CSDL)
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { after, before, describe, it } from 'node:test';
import { prisma } from '../config/database.js';
import { ganDangSoan, khoaChuaMo, laKhoaMo, moTaEnDangSoan, xoaDemKhoaMo } from './roadmap.dangSoan.js';
import { ROADMAP_SEED } from './roadmap.seed.js';
import { getRoadmap } from './roadmap.service.js';

const buoc = { title: 'Khoá FastAPI', subtitle: 'Tuỳ chọn', description: 'Đóng gói dịch vụ.', linkType: 'course', linkRef: 'fastapi', resources: null as unknown };

describe('luật', () => {
  it('khoá mở = có bài và không còn đang soạn', () => {
    assert.equal(laKhoaMo({ soBai: 80, soBaiDaSoan: 80 }), true);
    assert.equal(laKhoaMo({ soBai: 55, soBaiDaSoan: 2 }), false);
    assert.equal(laKhoaMo({ soBai: 0, soBaiDaSoan: 0 }), false);
    assert.equal(laKhoaMo(undefined), false);
  });
  it('khoá đang mở ⇒ bước y nguyên, còn link vào khoá', () => {
    assert.equal(ganDangSoan(buoc, new Set(['python'])), buoc);
    assert.equal(moTaEnDangSoan(buoc, 'Package a service.', new Set()), 'Package a service.');
  });
  it('khoá chưa mở ⇒ có nhãn, mất link, có nguồn học tạm, EN cũng nói rõ', () => {
    const n = ganDangSoan(buoc, new Set(['fastapi']));
    assert.deepEqual([n.subtitle, n.linkType, n.linkRef], ['Tuỳ chọn · khoá đang soạn', null, null]);
    assert.match(n.description!, /^Đóng gói dịch vụ\. .*đang soạn/);
    assert.ok((n.resources as Array<{ url: string }>).some((r) => r.url.includes('fastapi.tiangolo.com')));
    assert.match(moTaEnDangSoan(buoc, 'Package a service.', new Set(['fastapi']))!, /^Package a service\. .*in progress/);
  });
  it('bước chỉ dẫn tới khoá để đọc thêm ⇒ chỉ bỏ link', () => {
    const n = ganDangSoan({ ...buoc, title: 'Kafka cơ bản' }, new Set(['fastapi']));
    assert.deepEqual([n.linkRef, n.subtitle, n.description], [null, 'Tuỳ chọn', 'Đóng gói dịch vụ.']);
  });
});

it('seed và bản dịch không tự ghi trạng thái: khoá soạn xong không phải sửa tay ở đâu', () => {
  const loi: string[] = [];
  for (const r of ROADMAP_SEED) for (const s of r.stages) for (const n of s.nodes) {
    if (/khoá đang soạn|phần còn lại đang soạn/.test(`${n.subtitle} ${n.description}`)) loi.push(`${r.slug} › ${n.title}`);
    if (n.title.startsWith('Khoá ') && s.label.includes('Học trên cuongthai.com') && n.link?.type !== 'course') loi.push(`${r.slug} › ${n.title}: không có link khoá`);
  }
  for (const f of fs.readdirSync('content/roadmap/_en').filter((x) => x.endsWith('.json'))) if (/opening lessons? (?:on|so far|are)|the rest is in progress/.test(fs.readFileSync(`content/roadmap/_en/${f}`, 'utf8'))) loi.push(`_en/${f}`);
  assert.deepEqual(loi, []);
});

const RUN = process.env.WORK_DB_TEST === '1';
describe('trên CSDL thật', { skip: !RUN }, () => {
  const t = `rmds-${Date.now()}`; const id: number[] = []; let rid = 0;
  const khoa = async (slug: string, isPublished: boolean, dai: number[]) => {
    const c = await prisma.course.create({ data: { slug, title: slug, isPublished, sections: { create: { title: 'C1', lessons: { create: dai.map((d, i) => ({ title: `b${i}`, slug: `${slug}-${i}`, isPublished: true, content: 'x'.repeat(d) })) } } } } });
    id.push(c.id);
  };
  before(async () => {
    await khoa(`${t}-xong`, true, [5000, 6000]); await khoa(`${t}-khung`, true, [5000, ...Array(9).fill(300)]);
    await khoa(`${t}-rong`, true, []); await khoa(`${t}-kin`, false, [5000, 6000]);
    rid = (await prisma.roadmap.create({ data: { slug: t, title: t, nodes: { create: ['xong', 'khung', 'rong', 'kin', 'khong-co'].map((k, i) => ({ stage: 0, stageLabel: 'A', order: i, title: `Khoá ${k}`, linkType: 'course', linkRef: `${t}-${k}` })) } } })).id;
  });
  after(async () => {
    await prisma.roadmap.deleteMany({ where: { id: rid } }); await prisma.course.deleteMany({ where: { id: { in: id } } }); await prisma.$disconnect();
  });
  it('chỉ khoá đã xuất bản, có bài, soạn từ 20% trở lên mới được coi là mở', async () => {
    xoaDemKhoaMo();
    const ra = await khoaChuaMo(['xong', 'khung', 'rong', 'kin', 'khong-co'].map((k) => `${t}-${k}`));
    assert.deepEqual([...ra].map((s) => s.slice(t.length + 1)).sort(), ['khong-co', 'khung', 'kin', 'rong']);
  });
  it('API lộ trình: khoá xong giữ link và không nhãn; soạn xong thêm thì nhãn tự mất', async () => {
    const xem = async () => (await getRoadmap(t)).stages[0].nodes.map((n) => [n.title, n.linkRef !== null, /đang soạn/.test(n.subtitle ?? '')]);
    assert.deepEqual(await xem(), [['Khoá xong', true, false], ['Khoá khung', false, true], ['Khoá rong', false, true], ['Khoá kin', false, true], ['Khoá khong-co', false, true]]);
    await prisma.lesson.updateMany({ where: { section: { course: { slug: `${t}-khung` } } }, data: { content: 'x'.repeat(5000) } });
    xoaDemKhoaMo();
    assert.deepEqual((await xem())[1], ['Khoá khung', true, false]);
  });
});
