import { prisma } from '../../config/database.js';
import { BadRequestError } from '../../middleware/errorHandler.js';
import * as k from './kiemTra.js';
import { soHieuBai } from './hieuBai.js';
import { docLich } from './lich.js';
import { mucTieu } from './mucTieu.js';
import { doiNgay, MUI_GIO, ngayDiaPhuong, thuHai } from './ngay.js';
import { chup } from './nhanVat.js';
import { khoaHoSo } from './soDiem.js';
import { guiTin } from './tin.js';
import { luuTuan } from './tuan.js';
import { hoanTatViec, luuViec } from './viec.js';

export const DASH_GHI = ['dash_add', 'dash_edit', 'dash_done', 'dash_undone', 'dash_note', 'dash_review'] as const;

function maViec(id: unknown) {
  const m = /^D([1-9]\d*)$/.exec(String(id));
  if (!m) throw new BadRequestError('Dùng mã việc dạng D12');
  return k.id.parse(Number(m[1]));
}

async function docTuan(userId: number, a: Lenh) {
  const now = new Date();
  const p = await prisma.growthProfile.findUnique({ where: { userId }, select: { timezone: true } });
  const timezone = p?.timezone ?? MUI_GIO;
  if (a.action === 'dash_learned') {
    const from = k.ngay.optional().parse(a.date ?? a.from);
    const to = k.ngay.optional().parse(a.date ?? a.to);
    const ds = await soHieuBai(prisma, { userId, timezone }, { from, to });
    return ds.map(v => ({ ...v, viecId: 'D' + v.viecId }));
  }
  const tu = a.date ?? ngayDiaPhuong(now, timezone);
  const ngay = Array.from({ length: 7 }, (_, i) => doiNgay(tu, i));
  const [{ lich, viec }, goals] = await Promise.all([
    docLich(prisma, { userId, timezone }, ngay, now),
    mucTieu(userId),
  ]);
  const that = new Map(viec.map(v => [v.id + ':' + v.date, v]));
  const dong = [timezone];
  for (const n of lich.ngay) {
    dong.push(n.ngay);
    for (const m of n.muc) {
      const v = m.loai === 'VIEC' ? that.get(m.id + ':' + m.ngay) : undefined;
      const ma = m.loai === 'VIEC' ? 'D' + m.id + (v ? '' : ' (dự kiến)') : m.loai;
      const gio = m.batDau ? m.batDau + (m.ketThuc ? '–' + m.ketThuc : '') : '';
      dong.push([gio, ma, m.trangThai, m.tieuDe, m.phu].filter(Boolean).join(' '));
      if (v?.hocDuoc) dong.push('  Học được: ' + [...v.hocDuoc.replace(/\s+/gu, ' ')].slice(0, 80).join(''));
    }
  }
  dong.push('Mục tiêu', ...goals.filter(g => g.status === 'ACTIVE').map(g => 'G' + g.id + ' ' + g.title));
  return dong.join('\n');
}

type Lenh = {
  action: string; who?: string; id?: number | string; title?: string; date?: string; time?: string;
  minutes?: number; note?: string; repeat?: string; goal?: number | string | null; chu?: string; nhanXetClaude?: string;
  from?: string; to?: string; link?: string | null; remind?: string;
};

export async function nhomBan(userId: number, a: Lenh) {
  const date = k.ngay.optional().parse(a.date);
  if (a.action === 'dash_week' || a.action === 'dash_learned') return docTuan(userId, a);
  const who = k.troLy.parse(a.who);
  if (a.action === 'dash_done' || a.action === 'dash_undone') {
    const id = maViec(a.id);
    const { viec } = await prisma.$transaction(tx => hoanTatViec(tx, userId, id, a.action === 'dash_done'));
    return { ...viec, id: 'D' + id };
  }
  return prisma.$transaction(async tx => {
    const p = await khoaHoSo(tx, userId);
    const now = new Date(), ngay = ngayDiaPhuong(now, p.timezone);
    if (a.action === 'dash_note') {
      const viecId = a.id === undefined ? undefined : maViec(a.id);
      const tin = await guiTin(tx, userId, k.tin.parse({ tu: who, chu: a.chu ?? a.note, viecId }));
      return { ...tin, viecId: viecId ? 'D' + viecId : null };
    }
    if (a.action === 'dash_review') {
      const nhanXetClaude = k.nhanXetClaude.trim().min(1).parse(a.nhanXetClaude ?? a.note);
      const ban = await luuTuan(tx, p, thuHai(date ?? ngay), now, { nhanXetClaude });
      return { tuan: ban.tuan, nhanXetClaude: ban.nhanXetClaude };
    }
    if (a.action !== 'dash_add' && a.action !== 'dash_edit') throw new BadRequestError('Lệnh không hợp lệ');
    const goalId = typeof a.goal === 'string' ? Number(a.goal.replace(/^G/, '')) : a.goal;
    const input = { title: a.title, date, batDau: a.time === '' ? null : a.time, estimateMinutes: a.minutes,
      note: a.note, repeat: a.repeat, goalId, linkUrl: a.link === '' ? null : a.link };
    const sua = a.action === 'dash_edit';
    const data = sua ? k.viec.partial().parse(input) : k.viec.parse(input);
    const remind = a.remind === '' ? '' : k.gio.optional().parse(a.remind);
    const v = await luuViec(tx, p, ngay, data, sua ? maViec(a.id) : undefined, { who, remind });
    await chup(tx, p, now);
    return { ...v, id: 'D' + v.id };
  }, { timeout: 15000 });
}
