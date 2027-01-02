import { z } from 'zod';
import { isValidIsoDate } from '../../utils/dashboard.js';
import { muiGioHopLe } from './ngay.js';

export const id = z.number().int().positive().max(2147483647);
export const ngay = z.string().refine(isValidIsoDate);
export const thang = z.string().refine(v => isValidIsoDate(v + '-01'));
export const timezone = z.string().max(64).refine(muiGioHopLe);
export const gio = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const moc = z.string().datetime({ offset: true }).refine(v => isValidIsoDate(v.slice(0, 10)) && Number.isFinite(Date.parse(v))).transform(v => new Date(v));
const chu = (n: number) => z.string().trim().min(1).max(n);
const title = chu(200);
const sortOrder = z.number().int().min(0).max(2147483647).optional();
export const language = z.enum(['en', 'ja', 'zh']);
export const skill = z.enum(['VOCAB', 'LISTEN', 'SPEAK', 'READ', 'WRITE']);
const category = z.enum(['WORK', 'SCHOOL', 'LANGUAGE', 'HEALTH', 'MONEY', 'CUSTOM']);
const ngonNgu = { language: language.nullish(), skill: skill.nullish() };
export const link = z.string().max(300).refine(s => {
  if (/[\s\\\u0000-\u001f]/u.test(s)) return false;
  if (/^\/(?!\/)/.test(s)) return true;
  return /^https:\/\/[^/]/.test(s) && URL.canParse(s);
});

export const hoSo = z.object({
  gioNgu: gio.nullish(), gioDay: gio.nullish(),
  companion: z.enum(['cuongmini', 'kodo', 'hunto', 'lysi', 'akili']).optional(),
  avatarName: chu(40).nullish(), dreamText: chu(200).nullish(), dreamOutfit: chu(24).nullish(), outfit: chu(24).nullish(),
  timezone: timezone.optional(), remindersOn: z.boolean().optional(), remindFrom: gio.optional(), remindTo: gio.optional(),
  snoozedUntil: moc.nullish(), financeVisible: z.boolean().optional(), pushOn: z.boolean().optional(),
  room: z.record(chu(40), z.object({ x: z.number().finite(), y: z.number().finite() }).strict()).refine(r => Object.keys(r).length <= 20).optional(),
}).strict();

export const troLy = z.enum(['claude', 'claude-duet', 'gpt', 'cuongmini']);
export const tin = z.object({ tu: troLy, chu: chu(400), viecId: id.optional() }).strict();

export const ngayNay = z.object({ energy: z.number().int().min(1).max(3).nullish(), answer: z.string().max(4000).nullish(),
  learned: z.string().max(4000).nullish(), closed: z.boolean().optional() }).strict();

export const hieuBai = z.object({
  hocDuoc: z.string().trim().max(4000).nullish(), conMo: z.string().trim().max(1000).nullish(),
}).strict();
export const viec = z.object({
  ...hieuBai.shape,
  batDau: gio.nullish(),
  title: chu(500), date: ngay.optional(), priority: z.number().int().min(0).max(3).optional(),
  repeat: z.enum(['none', 'daily', 'weekly', 'monthly']).optional(), dueAt: moc.nullish(), remindAt: moc.nullish(),
  goalId: id.nullish(), milestoneId: id.nullish(), noteId: id.nullish(), category: category.nullish(), ...ngonNgu,
  linkUrl: link.nullish(), linkLabel: chu(600).nullish(), estimateMinutes: id.max(1440).nullish(),
  note: z.string().max(5000).nullish(),
  activityKey: chu(120).regex(/^(?:(?:lesson|study):[1-9]\d{0,9}|lang:[\w:.-]{1,104})$/).nullish(),
}).strict();
export const nhanXetClaude = z.string().max(10000);
export const tuan = z.object({
  tuHao: z.string().max(4000).nullish(), vuong: z.string().max(4000).nullish(),
  tuanSau: chu(500).nullish(), nhanXetClaude: nhanXetClaude.nullish(),
  dong: z.boolean().optional(),
}).strict();
export const mucTieu = z.object({ title, why: z.string().max(4000).nullish(), category, categoryName: chu(60).nullish(),
  horizon: z.enum(['DREAM', 'LONG', 'SHORT']), ...ngonNgu, status: z.enum(['ACTIVE', 'PAUSED', 'DONE', 'DROPPED']).optional(),
  targetDate: ngay.nullish(), sortOrder }).strict();
export const cotMoc = z.object({ title, dueDate: ngay.nullish(), done: z.boolean().optional(), sortOrder }).strict();
export const ghiChu = z.object({ kind: z.enum(['STRENGTH', 'IMPROVE']), text: chu(300), smallAction: chu(200).nullish(),
  status: z.enum(['ACTIVE', 'RESOLVED']).optional() }).strict();
export const buoi = z.object({ language, skill, title: chu(300), minutes: id.max(1440), clientId: chu(100).regex(/^[\w:.-]+$/) }).strict();

export const viecCu = z.object({ id, chon: z.enum(['HOM_NAY', 'DE_SAU', 'CAT']), ngay: ngay.optional() }).strict();
export const thu = z.object({
  body: chu(10000), openOn: ngay.nullish(), openLevel: id.nullish(),
  afterDays: z.union([z.literal(30), z.literal(90), z.literal(365)]).optional(),
}).strict().refine(x => [x.openOn, x.openLevel, x.afterDays].filter(v => v != null).length === 1);
