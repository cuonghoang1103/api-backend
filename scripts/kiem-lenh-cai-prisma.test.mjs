/**
 * Lệnh cài Prisma trong content/ phải ghi số phiên bản, và các gói Prisma trong một lệnh phải cùng bản lớn.
 * Vì sao (23/12/2026): Prisma 8 ra ngày 22/12, `npm install prisma` không số là nhận bản 8, không có generate/migrate dev/db push,
 * trong khi các khoá chạy thật bằng bản 6 hoặc 7. Người học gõ đúng lệnh trong bài mà hỏng.
 *     npx tsx --test scripts/kiem-lenh-cai-prisma.test.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const GOC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'content');
const LENH = /\b(?:(?:npm|pnpm|bun) +(?:install|i|add)|yarn +(?:global +)?add) [^\n]{0,300}/g;
const HET_LENH = /&&|&amp;|\|\||;|<|\\n|`|"| # |→|⇒| — |\)|\. |, /;
const GOI = /(?<![\w/@.-])(@prisma\/(?:client|adapter-[a-z0-9-]+|extension-[a-z-]+|config|engines)|prisma)(@[\w.^~-]+)?(?![\w/-])/g;

/** Mọi lệnh cài có gói Prisma: { lenh, goi: [[tên, bản|undefined]…] } */
export function lenhCaiPrisma(chu) {
  return [...chu.matchAll(LENH)].map((m) => m[0].split(HET_LENH)[0].trim())
    .map((lenh) => ({ lenh, goi: [...lenh.replace(/\s\+\s.*/, '').matchAll(GOI)].map((g) => [g[1], g[2]?.slice(1)]) }))
    .filter((x) => x.goi.length);
}
export function loiCua({ goi }) {
  const tran = goi.filter(([, ban]) => !ban || !/\d/.test(ban)).map(([ten]) => ten);
  if (tran.length) return `thiếu số phiên bản: ${tran.join(', ')}`;
  const lon = new Set(goi.filter(([ten]) => !ten.startsWith('@prisma/extension')).map(([, ban]) => ban.match(/\d+/)[0]));
  return lon.size > 1 ? `lệch bản lớn: ${[...lon].join(' và ')}` : null;
}

/** Chỗ cố ý: bài đang CHỈ RA cái bẫy cài không số, hoặc chép nguyên văn output. Thêm dòng ở đây thì ghi lý do. */
const CO_Y = {
  'courses/prisma-orm/_hop-phien-ban.mjs': 'hộp cảnh báo cài nhầm bản 8',
  'courses/prisma-orm/s01-orm.mjs': 'chú thích do chính Prisma 6 sinh trong prisma.config.ts',
  'courses/nodejs/s07-prisma.mjs': 'kể lại lần cài hỏng 01/11/2026, lệnh đúng đứng ngay trên',
  'courses/nodejs/giang/node-07-1.mjs': 'slide kể lại lần cài hỏng 01/11/2026',
  'courses/nestjs/s06/nst-6-1-prisma.mjs': 'kể lại lần cài hỏng 24/11/2026, lệnh đúng đứng ngay dưới',
  'courses/fullstack-project/s02/fp-2-2-prisma-ket-noi.mjs': 'kể lại lần cài hỏng, lệnh đúng là CAI_GHIM',
  'courses/fullstack-project/s02/fp-2-5-quiz.mjs': 'câu hỏi về chính cái bẫy này',
  'courses/fullstack-project/s10/fp-10-1-ci-co-ban.mjs': 'khung nhắc cập nhật trong output của Prisma',
};

function* tep(thuMuc) {
  for (const d of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const p = path.join(thuMuc, d.name);
    if (d.isDirectory()) { if (d.name !== 'lesson-transcripts' && d.name !== 'node_modules') yield* tep(p); } else if (/\.(mjs|md|json|ts|js)$/.test(d.name)) yield p;
  }
}

test('content: lệnh cài Prisma nào cũng ghi phiên bản, cùng bản lớn', () => {
  const loi = [], gap = new Set();
  for (const p of tep(GOC)) {
    const chu = fs.readFileSync(p, 'utf8');
    if (!chu.includes('prisma')) continue;
    const ten = path.relative(GOC, p);
    for (const x of lenhCaiPrisma(chu)) {
      const vi = loiCua(x);
      if (!vi) continue;
      if (CO_Y[ten]) gap.add(ten); else loi.push(`${ten}: ${x.lenh} (${vi})`);
    }
  }
  assert.deepEqual(loi, []);
  assert.deepEqual(Object.keys(CO_Y).filter((t) => !gap.has(t)), [], 'bỏ khỏi CO_Y các tệp không còn cần');
});

test('phép dò nhận đúng lệnh hỏng và lệnh tốt', () => {
  const hong = ['npm install prisma --save-dev', 'npm i -D prisma@latest', 'npm i express @prisma/client zod', 'pnpm add -D prisma',
    'yarn add @prisma/adapter-pg', 'npm i prisma@6 @prisma/client@7', '<pre>npm install -D prisma &amp;&amp; npm test</pre>'];
  const tot = ['npm i -D prisma@6.19.3', 'npm install prisma@7 @prisma/client@^7 @prisma/adapter-pg@7', 'npm ci + prisma generate',
    'npm install chạy postinstall, tức prisma generate', 'npm install + prisma generate', 'npm i @prisma/extension-read-replicas@0.3 (0.4+ needs Prisma 6)', 'npm i prisma-lint', 'npx prisma generate'];
  const xet = (l) => lenhCaiPrisma(l).map(loiCua).filter(Boolean).length;
  assert.deepEqual(hong.filter((l) => !xet(l)), []);
  assert.deepEqual(tot.filter((l) => xet(l)), []);
});
