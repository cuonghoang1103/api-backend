/**
 * Bản EN của mô tả khoá qua HTTP + CSDL thật.
 *   WORK_DB_TEST=1 npx tsx --test src/routes/course.moTaEn.db.test.ts
 */
import './work.ctw5b.testenv.js';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { prisma } from '../config/database.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { bamCau, xoaDemMoTaEn } from '../services/course/moTaEn.js';

const tag = `mten-${randomBytes(3).toString('hex')}`;

describe('GET /courses — bản EN của mô tả', { skip: process.env.WORK_DB_TEST !== '1' }, () => {
  const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'mten-'));
  let server: import('node:http').Server;
  let base = '';
  let khoa = { id: 0, bai: 0 };
  let admin = { id: 0, tk: '' };
  const goi = async (p: string, tk?: string) => {
    const r = await fetch(`${base}/api/v1/courses${p}`, { headers: tk ? { Authorization: `Bearer ${tk}` } : {} });
    return { status: r.status, d: ((await r.json()) as any).data };
  };

  before(async () => {
    process.env.COURSES_EN_DIR = thuMuc;
    fs.writeFileSync(path.join(thuMuc, `${tag}.json`), JSON.stringify({
      [bamCau('Mô tả khoá')]: 'About the course', [bamCau('Biết Git')]: 'Know Git', [bamCau('Mô tả chương')]: 'About the chapter', [bamCau('Mô tả bài')]: 'About the lesson',
    }));
    xoaDemMoTaEn();
    const app = express();
    app.use('/api/v1/courses', (await import('./course.routes.js')).default);
    app.use(errorHandler);
    server = app.listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const role = await prisma.role.upsert({ where: { name: 'ROLE_ADMIN' }, update: {}, create: { name: 'ROLE_ADMIN' } });
    const u = await prisma.user.create({ data: { username: tag.replace('-', '_'), email: `${tag}@example.com`, password: 'x', roles: { create: { roleId: role.id } } } });
    admin = { id: u.id, tk: jwt.sign({ userId: u.id, username: u.username, email: u.email, roles: [], roleVersion: 0 }, config.jwtSecret) };
    const c = await prisma.course.create({
      data: {
        slug: tag, title: 'Course|||Khoá', shortDescription: 'Short|||Ngắn', description: 'Mô tả khoá', requirements: 'Biết  Git\n', status: 'PUBLISHED', isPublished: true, accessType: 'FREE', isFree: true,
        sections: { create: [{ title: 'C', description: 'Mô tả chương', sortOrder: 0, lessons: { create: [{ title: 'B', slug: `${tag}-b`, description: 'Mô tả bài', content: 'x'.repeat(5000), sortOrder: 0, isPublished: true }] } }] },
      } as any,
      include: { sections: { include: { lessons: true } } },
    });
    khoa = { id: c.id, bai: c.sections[0].lessons[0].id };
  });
  after(async () => {
    server?.close();
    delete process.env.COURSES_EN_DIR;
    fs.rmSync(thuMuc, { recursive: true, force: true });
    await prisma.course.deleteMany({ where: { id: khoa.id } }).catch(() => {});
    await prisma.userRole.deleteMany({ where: { userId: admin.id } }).catch(() => {});
    await prisma.user.deleteMany({ where: { id: admin.id } }).catch(() => {});
    await prisma.$disconnect();
  });

  it('khoá và chương luôn có EN; EN của bài chỉ khi ?en=1; trường tiếng Việt không đổi', async () => {
    for (const gon of ['', 'gon=1&']) {
      const a = (await goi(`/${tag}?${gon}`)).d;
      assert.equal(a.description, 'Mô tả khoá');
      assert.equal(a.descriptionEn, 'About the course');
      assert.equal(a.requirementsEn, 'Know Git');
      assert.ok(!('shortDescriptionEn' in a), 'đã song ngữ trong CSDL');
      assert.equal(a.sections[0].descriptionEn, 'About the chapter');
      assert.equal(a.sections[0].lessons[0].descriptionEn, undefined);
      const b = (await goi(`/${tag}?${gon}en=1`)).d;
      assert.equal(b.coEnBai, true);
      assert.equal(b.sections[0].lessons[0].descriptionEn, 'About the lesson');
      assert.equal(b.sections[0].lessons[0].description, 'Mô tả bài');
    }
  });

  it('một bài: có EN, không lộ quan hệ nội bộ', async () => {
    const { status, d } = await goi(`/${khoa.id}/lessons/${khoa.bai}`);
    assert.equal(status, 200);
    assert.equal(d.descriptionEn, 'About the lesson');
    assert.ok(!('section' in d));
  });

  it('màn soạn của admin nhận đúng dữ liệu gốc, không có trường EN', async () => {
    const { status, d } = await goi(`/admin/${khoa.id}`, admin.tk);
    assert.equal(status, 200);
    assert.ok(!JSON.stringify(d).includes('About the'));
  });
});
