/**
 * `POST /api/v1/long-tieng/tro-ly/turn` (15/12/2026) — qua HTTP thật trên Postgres cục bộ đã migrate. Không có CSDL ⇒ TỰ
 * BỎ QUA. Động cơ LLM = hàm giả (`_datChayLuotChoTest`) — KHÔNG gọi cổng.
 *   DATABASE_URL=postgresql://…/<csdl test> npx tsx --test src/routes/longTiengTroLy.db.test.ts
 *
 * Phủ: xác thực (không mã 401 · mã sai 401 · JWT người thường 403 · mã ctlt_ của ADMIN 200) · tool lạ khai báo ⇒ 400
 * kèm tên · thân quá lớn ⇒ 413 · SSE: đầu vào tới động cơ (model cm-default, không khả năng, prompt + tool do máy chủ
 * dựng) · lưới thứ hai chặn tool_call ngoài danh sách trắng · công tắc (mặc định bật) + trần $/ngày + GET trang-thai.
 */
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';

import { config } from '../config/env.js';
import { prisma } from '../config/database.js';
import { closeRedis } from '../config/redis.js';
import { errorHandler } from '../middleware/errorHandler.js';
import * as lt from '../services/longTieng.service.js';
import { _datChayLuotChoTest } from '../services/longTiengTroLy.js';
import type { AgentTurnInput } from '../services/agent/turn.js';

async function coCsdl(): Promise<boolean> {
  const url = process.env.DATABASE_URL;
  if (!url) return false;
  try {
    if (!['localhost', '127.0.0.1', '::1', 'postgres'].includes(new URL(url).hostname)) return false;
    await Promise.race([
      prisma.$queryRaw`SELECT 1 FROM "long_tieng_ma_ket_noi" LIMIT 1`,
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000)),
    ]);
    return true;
  } catch {
    return false;
  }
}

const RUN = await coCsdl();
const tag = `ltl${Date.now().toString(36)}`;
const userIds: number[] = [];

describe('Trợ lý CT Studio qua máy chủ (HTTP + DB thật, LLM giả)', { skip: !RUN ? 'không có CSDL cục bộ đã migrate' : false }, () => {
  let base = '';
  let server: import('node:http').Server;
  let maAdmin = '';
  let jwtThuong = '';
  const daNhan: AgentTurnInput[] = [];

  async function mkUser(name: string, isAdmin: boolean): Promise<{ id: number; token: string }> {
    const u = await prisma.user.create({ data: { username: `${tag}_${name}`, email: `${tag}_${name}@example.invalid` } });
    userIds.push(u.id);
    if (isAdmin) {
      const role = await prisma.role.upsert({ where: { name: 'ROLE_ADMIN' }, create: { name: 'ROLE_ADMIN' }, update: {} });
      await prisma.userRole.create({ data: { userId: u.id, roleId: role.id } });
    }
    const token = jwt.sign({ userId: u.id, username: u.username, email: u.email, roles: isAdmin ? ['ADMIN'] : [], roleVersion: Number(u.roleVersion ?? 0) }, config.jwtSecret);
    return { id: u.id, token };
  }

  const TOOLS = [
    { name: 'doc_du_an', description: 'Đọc dự án', inputSchema: { type: 'object', properties: {} } },
    { name: 'thuc_hien_lenh', description: 'Chạy lệnh dựng', inputSchema: { type: 'object', properties: { lenh: {} } } },
  ];
  const THAN = { messages: [{ role: 'user', content: 'Dự án dài bao lâu?' }], tools: TOOLS, huongDan: 'Đọc dự án trước.' };

  async function goi(auth: string | null, body: unknown) {
    const res = await fetch(`${base}/api/v1/long-tieng/tro-ly/turn`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(auth ? { Authorization: `Bearer ${auth}` } : {}) },
      body: JSON.stringify(body),
    });
    const chu = await res.text();
    let json: any = null;
    try { json = JSON.parse(chu); } catch { /* SSE */ }
    const suKien = chu.split('\n\n').map((k) => k.trim()).filter((k) => k.startsWith('data: ')).map((k) => JSON.parse(k.slice(6)));
    return { status: res.status, kieu: res.headers.get('content-type') ?? '', json, suKien };
  }

  before(async () => {
    _datChayLuotChoTest(async (input, emit) => {
      daNhan.push(input);
      emit({ type: 'start', model: 'CuongMini Pro', buoc: 0, tranBuoc: 60 });
      emit({ type: 'text', delta: 'Để mình xem.' });
      emit({ type: 'tool_call', id: 'a', name: 'mcp__ctlt__doc_du_an', args: {} });
      emit({ type: 'tool_call', id: 'b', name: 'run_command', args: { command: 'rm -rf /' } });
      emit({
        type: 'done', stop: 'tool_calls',
        append: [{ role: 'assistant', content: 'Để mình xem.', tool_calls: [{ id: 'a', type: 'function', function: { name: 'mcp__ctlt__doc_du_an', arguments: '{}' } }] }],
        usage: { inputTokens: 1, outputTokens: 1, costUsd: 0 },
        quota: { daDung: 0, tran: 1, phanTram: 0, hoiLucNao: null },
        nguCanh: { kyTu: 1, tran: 1, phanTram: 0, soLuotDaBo: 0 },
      });
    });
    const mod = await import('./longTieng.routes.js');
    const app = express();
    app.use(express.json({ limit: '10mb' }));
    app.use('/api/v1/long-tieng', mod.default);
    app.use(errorHandler);
    server = app.listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const admin = await mkUser('admin', true);
    jwtThuong = (await mkUser('thuong', false)).token;
    maAdmin = (await lt.taoMa(admin.id, 'test trợ lý')).ma;
  });

  after(async () => {
    server?.close();
    _datChayLuotChoTest(null);
    await prisma.user.deleteMany({ where: { id: { in: userIds } } }).catch(() => {});
    await prisma.$disconnect().catch(() => {});
    await closeRedis().catch(() => {});
  });

  it('xác thực: không mã 401 · mã sai 401 · JWT người thường 403 — động cơ không chạy', async () => {
    assert.equal((await goi(null, THAN)).status, 401);
    assert.equal((await goi('ctlt_khongtontaiabcdefghijkl0123', THAN)).status, 401);
    assert.equal((await goi(jwtThuong, THAN)).status, 403);
    assert.equal(daNhan.length, 0);
  });

  it('tool lạ trong danh sách khai ⇒ 400 TRO_LY_CONG_CU_LA kèm tên, không mở SSE', async () => {
    const r = await goi(maAdmin, { ...THAN, tools: [...TOOLS, { name: 'run_command', description: 'x' }] });
    assert.equal(r.status, 400);
    assert.equal(r.json?.code, 'TRO_LY_CONG_CU_LA');
    assert.deepEqual(r.json?.data?.la, ['run_command']);
    assert.equal(daNhan.length, 0);
  });

  it('thân quá lớn ⇒ 413', async () => {
    const r = await goi(maAdmin, { ...THAN, huongDan: 'x'.repeat(9_200_000) });
    assert.equal(r.status, 413);
    assert.equal(r.json?.code, 'TRO_LY_QUA_LON');
  });

  it('mã ctlt_ hợp lệ ⇒ SSE; động cơ nhận đúng chế độ CT Studio; tool_call ngoài danh sách không rời máy chủ', async () => {
    const r = await goi(maAdmin, THAN);
    assert.equal(r.status, 200);
    assert.match(r.kieu, /text\/event-stream/);
    assert.deepEqual(r.suKien.map((e) => e.type), ['start', 'text', 'tool_call', 'done']);
    assert.equal(r.suKien.find((e) => e.type === 'tool_call').name, 'mcp__ctlt__doc_du_an');

    const v = daNhan.at(-1)!;
    assert.equal(v.model, 'cm-default');
    assert.deepEqual(v.capabilities, []);
    assert.equal(v.mucNoLuc, 'cao');
    assert.equal(v.free, undefined, 'ADMIN là Pro ⇒ không đi đường Free');
    assert.deepEqual(v.cheDoRieng!.tools.map((t) => t.name), ['mcp__ctlt__doc_du_an', 'mcp__ctlt__thuc_hien_lenh']);
    assert.ok(v.cheDoRieng!.system.startsWith('Bạn là CuongMini — trợ lý dựng video'));
    assert.match(v.cheDoRieng!.system, /<huong-dan-app>\nĐọc dự án trước\.\n<\/huong-dan-app>/);
    assert.equal(v.cheDoRieng!.dauSo, 'ctlt', 'sổ chi phí mang dấu riêng ⇒ trần $/ngày riêng');
  });

  it('công tắc + trần: mặc định bật · env tắt ⇒ 503 TRO_LY_TAT · trần 0 $ ⇒ 429 · GET trang-thai cho app', async () => {
    const cu = { bat: process.env.CTLT_TRO_LY_BAT, tran: process.env.CTLT_TRO_LY_USD_NGAY };
    const trangThai = async () => (await (await fetch(`${base}/api/v1/long-tieng/tro-ly/trang-thai`, { headers: { Authorization: `Bearer ${maAdmin}` } })).json()) as any;
    try {
      delete process.env.CTLT_TRO_LY_BAT;
      const t0 = await trangThai();
      // Môi trường dev có thể đã có công tắc admin '0' — chỉ khẳng định khi chưa ai đặt.
      if (!(await prisma.appSetting.findUnique({ where: { key: 'ctlt_tro_ly_bat' } }))) assert.equal(t0.data.bat, true);

      const n = daNhan.length;
      process.env.CTLT_TRO_LY_BAT = '0';
      const r = await goi(maAdmin, THAN);
      assert.equal(r.status, 503);
      assert.equal(r.json?.code, 'TRO_LY_TAT');
      assert.match(r.json?.message, /Claude Code/);
      assert.equal((await trangThai()).data.bat, false);
      assert.match((await trangThai()).data.cau, /đang tắt/);

      process.env.CTLT_TRO_LY_BAT = '1';
      process.env.CTLT_TRO_LY_USD_NGAY = '0';
      const r2 = await goi(maAdmin, THAN);
      assert.equal(r2.status, 429);
      assert.equal(r2.json?.code, 'TRO_LY_HET_TRAN_NGAY');
      assert.equal(daNhan.length, n, 'tắt / hết trần ⇒ động cơ không chạy');
    } finally {
      if (cu.bat === undefined) delete process.env.CTLT_TRO_LY_BAT; else process.env.CTLT_TRO_LY_BAT = cu.bat;
      if (cu.tran === undefined) delete process.env.CTLT_TRO_LY_USD_NGAY; else process.env.CTLT_TRO_LY_USD_NGAY = cu.tran;
    }
  });
});
