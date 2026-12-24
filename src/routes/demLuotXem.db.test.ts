/** `?dem=0`: hỏi trang có thật không mà không tính một lượt xem (WEB-59). WORK_DB_TEST=1 npx tsx --test src/routes/demLuotXem.db.test.ts */
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';

const BAT = process.env.WORK_DB_TEST === '1';
process.env.NODE_ENV = process.env.NODE_ENV || 'test';
const { default: express } = await import('express');
const { prisma } = await import('../config/database.js');
const { errorHandler } = await import('../middleware/errorHandler.js');
const tag = `dlx${Date.now().toString(36)}`;

describe('Đọc với ?dem=0 không cộng lượt xem', { skip: !BAT ? 'đặt WORK_DB_TEST=1' : false }, () => {
  let base = ''; let server: import('node:http').Server; let uid = 0; let suCo = 0; let nhom = 0;
  before(async () => {
    uid = (await prisma.user.create({ data: { username: tag, email: `${tag}@example.invalid` } })).id;
    await prisma.post.create({ data: { title: tag, slug: tag, content: 'x', authorId: uid, status: 'PUBLISHED' } as any });
    nhom = (await prisma.snippetCategory.create({ data: { name: tag, slug: tag } as any })).id;
    await prisma.snippet.create({ data: { title: tag, slug: tag, categoryId: nhom, authorId: uid, language: 'bash', code: 'ls' } as any });
    suCo = (await prisma.codeLabIncident.create({ data: { title: tag, userId: uid, context: 'x' } as any })).id;
    const app = express(); app.use(express.json());
    for (const [p, f] of [['blog', './blog.routes.js'], ['snippets', './snippets.routes.js'], ['code-lab', './codeLab.routes.js']] as const) app.use(`/api/v1/${p}`, (await import(f)).default);
    app.use(errorHandler); server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/v1`;
  });
  after(async () => {
    await prisma.codeLabIncident.deleteMany({ where: { userId: uid } }); await prisma.snippet.deleteMany({ where: { slug: tag } }); await prisma.snippetCategory.deleteMany({ where: { id: nhom } });
    await prisma.post.deleteMany({ where: { slug: tag } }); await prisma.user.deleteMany({ where: { id: uid } });
    server?.closeAllConnections(); server?.close(); await prisma.$disconnect();
  });
  it('bài blog, snippet, sự cố: dem=0 giữ nguyên số, đọc thường thì +1', async () => {
    const dem = async () => [
      (await prisma.post.findFirstOrThrow({ where: { slug: tag } })).viewCount, (await prisma.snippet.findFirstOrThrow({ where: { slug: tag } })).viewCount, (await prisma.codeLabIncident.findUniqueOrThrow({ where: { id: suCo } })).viewCount];
    const doc = async (q: string) => { for (const p of [`blog/posts/by-slug/${tag}`, `snippets/slug/${tag}`, `code-lab/incidents/${suCo}`]) assert.equal((await fetch(`${base}/${p}${q}`)).status, 200, p); await new Promise((r) => setTimeout(r, 300)); };
    const dau = await dem(); await doc('?dem=0'); assert.deepEqual(await dem(), dau); await doc(''); assert.deepEqual(await dem(), dau.map((n) => n + 1));
  });
});
