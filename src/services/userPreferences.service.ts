/**
 * User preferences service (added 2026-08-08)
 * ===========================================
 *
 * Owns the `users.preferences` JSONB column — the cross-device home for
 * every /settings toggle that doesn't already have its own column.
 *
 * Three rules this module exists to enforce:
 *
 *   1. STRICT ALLOWLIST. The column is JSONB, so without validation a
 *      client could PATCH a 10MB blob of arbitrary keys into every row.
 *      `sanitize()` rebuilds the object from scratch from known keys —
 *      anything unrecognised is dropped, never merged through.
 *
 *   2. DEEP MERGE, NOT REPLACE. The settings UI saves one section at a
 *      time (the appearance page doesn't know or care about sound
 *      settings). A shallow `{...old, ...new}` would wipe `sound` the
 *      moment the appearance page saved `ui`. We merge per-section.
 *
 *   3. LAST WRITE WINS, EXPLICITLY. Every write stamps `updatedAt`. The
 *      client compares it against its own localStorage copy on login and
 *      keeps whichever is newer, so opening a second browser doesn't
 *      silently clobber settings made on the first.
 *
 * Custom notification MP3s are NOT stored here — the blobs stay in the
 * browser's IndexedDB (they're up to 5MB each). Only the file NAME
 * round-trips, so a second device can show "this kind has a custom sound
 * on your other browser" instead of pretending it's the default.
 */

import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';

/** Sound slots the client can play. Mirrors SoundKind in
 *  frontend/src/lib/soundStorage.ts — keep the two in sync. */
export const SOUND_KINDS = [
  'message',
  'notification',
  'admin-notification',
  'login',
  'post',
  'like',
] as const;
export type SoundKind = (typeof SOUND_KINDS)[number];

/** Bell notification categories the user can mute individually.
 *  Superset of NOTIFICATION_TYPES in notification.service.ts — it also
 *  includes ADMIN_ANNOUNCEMENT, which is delivered by broadcast. */
export const NOTIFY_TYPES = [
  'NEW_POST',
  'NEW_REACTION',
  'NEW_COMMENT',
  'NEW_REPLY',
  'NEW_MENTION',
  'NEW_MESSAGE',
  'FRIEND_REQUEST',
  'FRIEND_ACCEPT',
  'NEW_FOLLOW',
  'NOTE_SHARE',
  'NOTE_COMMENT',
  'NOTE_REPLY',
  'NOTE_MENTION',
  'HUB_SHARE',
  'ADMIN_ANNOUNCEMENT',
  // CT Work (23/09/2026) — thiếu ở đây thì tắt tiếng trong cài đặt không lưu được lên server.
  'WORK_INVITE',
  'WORK_ASSIGN',
  'WORK_COMMENT',
  'WORK_MENTION',
  'WORK_ALERT',
  'GAME_INVITE',
  'FORUM',
] as const;
export type NotifyType = (typeof NOTIFY_TYPES)[number];

/** Giọng CuongMini người dùng được chọn. Trùng CAC_GIONG ở frontend/src/components/cuongmini/tieng/boTieng.ts (có test). */
export const GIONG_ROBOT = ['nana', 'viet', 'mochi', 'trung', 'trung-robot'] as const;
export type GiongRobot = (typeof GIONG_ROBOT)[number];
/** Mức hoạt bát của CuongMini. Trùng CAC_MUC ở frontend/src/components/cuongmini/gan/mucVui.ts (có test). */
export const MUC_CUONGMINI = ['vui', 'vua', 'yen'] as const;
export type MucCuongMini = (typeof MUC_CUONGMINI)[number];
/** Chữ trên đầu CuongMini. Trùng CAC_PHU_DE ở boTieng.ts (có test). */
export const PHU_DE = ['vi', 'en', 'tat'] as const;
export type PhuDe = (typeof PHU_DE)[number];

export interface UserPreferences {
  sound: {
    masterEnabled: boolean;
    volume: number;
    enabled: Record<SoundKind, boolean>;
    /** Display-only. The blob itself lives in the browser's IndexedDB. */
    customFileName: Record<SoundKind, string>;
  };
  notify: {
    types: Record<NotifyType, boolean>;
    /** Whether the user opted into Web Notifications (the browser
     *  permission itself is per-device and is NOT stored here). */
    browserPush: boolean;
  };
  ui: {
    locale: 'vi' | 'en';
    reduceMotion: boolean;
    /** Hiện bong bóng trợ lý AI nổi ở góc. Mặc định BẬT. */
    hienTroLy: boolean;
    /** Hiệu ứng khung ảnh + tên của CHÍNH người này (Pro, giảng viên, quản trị). Tắt ⇒ người khác thấy bản đứng yên. */
    hieuUngTen: boolean;
    /** Bong bóng lời nhắn trên đầu CuongMini. Mặc định BẬT. */
    loiNhan: boolean;
    /** Tiếng cảm thán của CuongMini: bật tắt, giọng, to nhỏ 0..1. */
    tiengRobot: boolean;
    giongRobot: GiongRobot;
    amRobot: number;
    mucCuongMini: MucCuongMini;
    phuDe: PhuDe;
  };
  /** Academy onboarding: which FPTU major (and, for SE, which combo) the
   *  student picked, so /academy can show their own curriculum first.
   *  `isStudent: false` = "I'm not an FPTU student" — we stop asking and
   *  send them to /courses. `null` on both ids means "not answered yet".
   *  Values are free-form ids validated on the client against the
   *  curriculum table; the server only enforces shape and length so a new
   *  combo can ship without a backend deploy. */
  academy: {
    isStudent: boolean | null;
    /** Khối ngành ('it' | 'business' | …). ⚠️ Thiếu trường này trong allowlist
     *  thì máy chủ âm thầm bỏ nó, và máy khác đọc về suy ra 'it' từ `major` —
     *  sinh viên Kinh doanh sang máy mới thành "CNTT / bba" và mất sạch môn. */
    faculty: string | null;
    major: string | null;
    combo: string | null;
    /** ISO time the student answered, for "bạn đã chọn ngành này từ …". */
    chosenAt: string | null;
  };
  /** CT Work (/work, cả app desktop): ngôn ngữ GIAO DIỆN mà người dùng chọn cho riêng CT Work
   *  (10/10/2026). `null` = chưa chọn ⇒ CT Work theo ngôn ngữ của site và hỏi một lần lúc vào.
   *  Tách khỏi `ui.locale` vì CT Work từng chốt toàn tiếng Anh: nhóm trưởng chọn Tiếng Việt cho CT Work
   *  không được kéo cả site đổi theo, và ngược lại. */
  work: {
    locale: 'vi' | 'en' | null;
    /** Đợt 8D (19/10/2026): mục GHIM / BỎ GHIM của thanh bên dự án, theo dự án (khoá = id dự án).
     *  `pin` = mục ngoài bộ cốt lõi được kéo lên nhóm chính; `hide` = mục cốt lõi người dùng cất vào "Thêm…".
     *  Vắng khoá = chưa tuỳ chỉnh (dùng bộ cốt lõi theo loại dự án). Rỗng thì KHÔNG ghi (giữ bản ghi cũ y nguyên). */
    navPins?: Record<string, NavPinEntry>;
  };
  /** Phòng thi (23/12/2026): ngày thi người học tự đặt cho từng môn, khoá là mã môn. Vắng = chưa đặt gì. */
  phongThi?: { ngayThi: Record<string, NgayThi>; /** Từ trong đề đã đánh dấu thuộc, dạng "en:matrix". */ tuThuoc?: string[] };
  /** ISO timestamp of the last successful write. Drives the
   *  newest-wins reconciliation on the client. */
  updatedAt: string | null;
}

export interface NgayThi { ngay: string; loai: 'FE' | 'PE' | 'PT' }
const NGAY_THI_TRAN = 40;

/** Gộp theo TỪNG môn: null = bỏ ngày thi của môn đó; ngày sai dạng thì bỏ qua. */
export function gopNgayThi(cu: Record<string, NgayThi> | undefined, vao: unknown): Record<string, NgayThi> {
  const m = new Map(Object.entries(cu ?? {}));
  if (!vao || typeof vao !== 'object' || Array.isArray(vao)) return Object.fromEntries(m);
  for (const [k, v] of Object.entries(vao as Record<string, unknown>)) {
    if (!/^[A-Za-z0-9][A-Za-z0-9-]{1,79}$/.test(k)) continue;
    if (v === null) { m.delete(k); continue; }
    const e = v as { ngay?: unknown; loai?: unknown };
    if (typeof e?.ngay !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(e.ngay) || Number.isNaN(Date.parse(e.ngay))) continue;
    m.set(k, { ngay: e.ngay, loai: e.loai === 'PE' || e.loai === 'PT' ? e.loai : 'FE' });
  }
  // Quá trần thì bỏ môn có ngày thi xa nhất trong quá khứ.
  return Object.fromEntries([...m].sort((a, b) => b[1].ngay.localeCompare(a[1].ngay)).slice(0, NGAY_THI_TRAN));
}

const TU_THUOC_TRAN = 2000;
const laTuThuoc = (x: unknown): x is string => typeof x === 'string' && /^(?:en|ja|zh):.{1,60}$/u.test(x);
/** Bản đã lưu là mảng; yêu cầu ghi là { them, bo } để hai thiết bị không đè mất của nhau. Mảng gửi lên khi đã có bản lưu thì bỏ qua. */
export function gopTuThuoc(cu: string[] | undefined, vao: unknown): string[] {
  if (Array.isArray(vao)) return cu ?? [...new Set(vao.filter(laTuThuoc))].slice(-TU_THUOC_TRAN);
  const v = (vao && typeof vao === 'object' ? vao : {}) as { them?: unknown; bo?: unknown }; const m = new Set(cu ?? []);
  for (const x of Array.isArray(v.them) ? v.them.slice(0, 500) : []) if (laTuThuoc(x)) m.add(x);
  for (const x of Array.isArray(v.bo) ? v.bo.slice(0, 500) : []) m.delete(x as string);
  return [...m].slice(-TU_THUOC_TRAN);
}

export interface NavPinEntry { pin: string[]; hide: string[] }

/** Giới hạn cho mục ghim thanh bên — đủ cho người dùng thật, không thành kho lưu tự do. */
export const NAV_PINS_MAX_PROJECTS = 200;
const NAV_PIN_MAX_ITEMS = 40;
const NAV_PIN_PATH = /^[a-z][a-z0-9-]{0,31}$/;

function asNavPinList(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  const out: string[] = [];
  for (const x of v) {
    if (typeof x === 'string' && NAV_PIN_PATH.test(x) && !out.includes(x)) out.push(x);
    if (out.length >= NAV_PIN_MAX_ITEMS) break;
  }
  return out;
}

/** Gộp `navPins` gửi lên vào bản đang lưu: theo TỪNG dự án (null = bỏ tuỳ chỉnh của dự án đó). Khoá chỉ nhận id số. */
export function mergeNavPins(current: Record<string, NavPinEntry> | undefined, incoming: unknown): Record<string, NavPinEntry> | undefined {
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) return current;
  const next = new Map<string, NavPinEntry>(Object.entries(current ?? {}));
  const touched = new Set<string>();
  for (const [k, v] of Object.entries(incoming as Record<string, unknown>)) {
    if (!/^\d{1,10}$/.test(k)) continue;
    next.delete(k);
    if (v === null || typeof v !== 'object' || Array.isArray(v)) continue;
    const e = v as Record<string, unknown>;
    next.set(k, { pin: asNavPinList(e.pin), hide: asNavPinList(e.hide) });
    touched.add(k);
  }
  // Chạm trần ⇒ bỏ dự án id NHỎ nhất (thường là dự án cũ nhất) — trừ dự án vừa ghi. Khoá số trong object JS luôn
  // xếp theo số, nên không giữ được "thứ tự đụng gần nhất" qua JSON; id là thứ bền nhất có sẵn.
  const keys = [...next.keys()].sort((a, b) => Number(a) - Number(b));
  for (const k of keys) {
    if (next.size <= NAV_PINS_MAX_PROJECTS) break;
    if (!touched.has(k)) next.delete(k);
  }
  return next.size ? Object.fromEntries(next) : undefined;
}

const boolMap = <K extends string>(keys: readonly K[], value: boolean): Record<K, boolean> =>
  Object.fromEntries(keys.map((k) => [k, value])) as Record<K, boolean>;

const strMap = <K extends string>(keys: readonly K[]): Record<K, string> =>
  Object.fromEntries(keys.map((k) => [k, ''])) as Record<K, string>;

export function defaultPreferences(): UserPreferences {
  return {
    sound: {
      masterEnabled: true,
      volume: 0.5,
      enabled: boolMap(SOUND_KINDS, true),
      customFileName: strMap(SOUND_KINDS),
    },
    notify: {
      types: boolMap(NOTIFY_TYPES, true),
      browserPush: false,
    },
    ui: {
      locale: 'vi',
      reduceMotion: false,
      /* ⚠️ Mặc định BẬT. Người dùng cũ chưa có khoá này trong bản ghi; coi
         "thiếu" là tắt thì bản cập nhật làm trợ lý biến mất với tất cả họ. */
      hienTroLy: true,
      hieuUngTen: true,
      loiNhan: true,
      tiengRobot: true,
      giongRobot: 'nana',
      amRobot: 0.7,
      mucCuongMini: 'vui',
      phuDe: 'vi',
    },
    academy: {
      isStudent: null,
      faculty: null,
      major: null,
      combo: null,
      chosenAt: null,
    },
    work: { locale: null },
    updatedAt: null,
  };
}

/* ─── Validation helpers ─────────────────────────────────────────── */

/** Curriculum ids (major / combo). Kept deliberately loose — the client owns
 *  the catalogue — but bounded so the blob can't be used as free storage. */
function asSlug(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  // ⚠️ Phải nhận cả `_`: mọi ngành hẹp ngoài CNTT có mã dạng `bba_mkt`
  // (34/58 mã). Thiếu nó là combo của họ bị lưu thành null, và máy khác
  // đọc về thì không lọc được môn nào.
  return /^[a-z0-9][a-z0-9_-]{0,39}$/i.test(t) ? t : null;
}

function asBool(v: unknown, fallback: boolean): boolean {
  return typeof v === 'boolean' ? v : fallback;
}

function asVolume(v: unknown, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) return fallback;
  // Round to 2dp — the slider has 100 steps, storing 0.5300000000000001
  // just makes the JSON noisy and the newest-wins diff jittery.
  return Math.round(Math.min(1, Math.max(0, n)) * 100) / 100;
}

/** File names are display-only, but they're still user input landing in a
 *  shared column — cap the length and strip control characters. */
function asFileName(v: unknown): string {
  if (typeof v !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  return v.replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 120);
}

function mergeBoolMap<K extends string>(
  keys: readonly K[],
  current: Record<K, boolean>,
  incoming: unknown,
): Record<K, boolean> {
  if (!incoming || typeof incoming !== 'object') return current;
  const src = incoming as Record<string, unknown>;
  const out = { ...current };
  for (const k of keys) {
    if (k in src) out[k] = asBool(src[k], current[k]);
  }
  return out;
}

/**
 * Rebuild a valid preferences object from (possibly hostile) input,
 * layered on top of `base`. Unknown keys are dropped entirely — this is
 * an allowlist, not a filter.
 */
export function sanitize(input: unknown, base: UserPreferences): UserPreferences {
  const out: UserPreferences = {
    sound: { ...base.sound, enabled: { ...base.sound.enabled }, customFileName: { ...base.sound.customFileName } },
    notify: { ...base.notify, types: { ...base.notify.types } },
    ui: { ...base.ui },
    academy: { ...base.academy },
    work: { locale: base.work.locale, ...(base.work.navPins ? { navPins: { ...base.work.navPins } } : {}) },
    ...(base.phongThi ? { phongThi: { ngayThi: { ...base.phongThi.ngayThi }, ...(base.phongThi.tuThuoc ? { tuThuoc: [...base.phongThi.tuThuoc] } : {}) } } : {}),
    updatedAt: base.updatedAt,
  };
  if (!input || typeof input !== 'object') return out;
  const src = input as Record<string, unknown>;

  if (src.sound && typeof src.sound === 'object') {
    const s = src.sound as Record<string, unknown>;
    if ('masterEnabled' in s) out.sound.masterEnabled = asBool(s.masterEnabled, out.sound.masterEnabled);
    if ('volume' in s) out.sound.volume = asVolume(s.volume, out.sound.volume);
    out.sound.enabled = mergeBoolMap(SOUND_KINDS, out.sound.enabled, s.enabled);
    if (s.customFileName && typeof s.customFileName === 'object') {
      const cf = s.customFileName as Record<string, unknown>;
      for (const k of SOUND_KINDS) {
        if (k in cf) out.sound.customFileName[k] = asFileName(cf[k]);
      }
    }
  }

  if (src.notify && typeof src.notify === 'object') {
    const n = src.notify as Record<string, unknown>;
    out.notify.types = mergeBoolMap(NOTIFY_TYPES, out.notify.types, n.types);
    if ('browserPush' in n) out.notify.browserPush = asBool(n.browserPush, out.notify.browserPush);
  }

  if (src.ui && typeof src.ui === 'object') {
    const u = src.ui as Record<string, unknown>;
    if (u.locale === 'vi' || u.locale === 'en') out.ui.locale = u.locale;
    if ('reduceMotion' in u) out.ui.reduceMotion = asBool(u.reduceMotion, out.ui.reduceMotion);
    if ('hienTroLy' in u) out.ui.hienTroLy = asBool(u.hienTroLy, out.ui.hienTroLy);
    if ('hieuUngTen' in u) out.ui.hieuUngTen = asBool(u.hieuUngTen, out.ui.hieuUngTen);
    if ('loiNhan' in u) out.ui.loiNhan = asBool(u.loiNhan, out.ui.loiNhan);
    if ('tiengRobot' in u) out.ui.tiengRobot = asBool(u.tiengRobot, out.ui.tiengRobot);
    if ((GIONG_ROBOT as readonly unknown[]).includes(u.giongRobot)) out.ui.giongRobot = u.giongRobot as GiongRobot;
    if ('amRobot' in u) out.ui.amRobot = asVolume(u.amRobot, out.ui.amRobot);
    if ((MUC_CUONGMINI as readonly unknown[]).includes(u.mucCuongMini)) out.ui.mucCuongMini = u.mucCuongMini as MucCuongMini;
    if ((PHU_DE as readonly unknown[]).includes(u.phuDe)) out.ui.phuDe = u.phuDe as PhuDe;
  }

  if (src.academy && typeof src.academy === 'object') {
    const a = src.academy as Record<string, unknown>;
    if ('isStudent' in a) out.academy.isStudent = typeof a.isStudent === 'boolean' ? a.isStudent : null;
    if ('faculty' in a) out.academy.faculty = asSlug(a.faculty);
    if ('major' in a) out.academy.major = asSlug(a.major);
    if ('combo' in a) out.academy.combo = asSlug(a.combo);
    if ('chosenAt' in a) {
      const t = typeof a.chosenAt === 'string' ? Date.parse(a.chosenAt) : NaN;
      out.academy.chosenAt = Number.isNaN(t) ? null : new Date(t).toISOString();
    }
  }

  if (src.work && typeof src.work === 'object') {
    const w = src.work as Record<string, unknown>;
    // null = "bỏ chọn, theo site"; giá trị lạ bị bỏ qua (giữ giá trị cũ).
    if ('locale' in w && (w.locale === 'vi' || w.locale === 'en' || w.locale === null)) out.work.locale = w.locale;
    if ('navPins' in w) {
      const np = mergeNavPins(out.work.navPins, w.navPins);
      if (np) out.work.navPins = np; else delete out.work.navPins;
    }
  }

  if (src.phongThi && typeof src.phongThi === 'object') {
    const p = src.phongThi as Record<string, unknown>;
    const ngayThi = 'ngayThi' in p ? gopNgayThi(out.phongThi?.ngayThi, p.ngayThi) : out.phongThi?.ngayThi ?? {};
    const tuThuoc = 'tuThuoc' in p ? gopTuThuoc(out.phongThi?.tuThuoc, p.tuThuoc) : out.phongThi?.tuThuoc ?? [];
    if (Object.keys(ngayThi).length || tuThuoc.length) out.phongThi = { ngayThi, ...(tuThuoc.length ? { tuThuoc } : {}) }; else delete out.phongThi;
  }

  // Carry the stored stamp through. Without this, reading a row back
  // through sanitize(stored, defaults) returned defaults.updatedAt = null,
  // so the server copy always looked "never written" — the client's
  // newest-wins check could then never pick the server side, and
  // cross-device sync silently degraded to push-only. Only accept a
  // parseable date; a client is free to send garbage here.
  if (typeof src.updatedAt === 'string') {
    const t = Date.parse(src.updatedAt);
    if (Number.isFinite(t)) out.updatedAt = new Date(t).toISOString();
  }

  return out;
}

/* ─── Read / write ───────────────────────────────────────────────── */

export async function getPreferences(
  userId: number,
): Promise<{ theme: 'dark' | 'light'; preferences: UserPreferences }> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { theme: true, preferences: true },
  });
  if (!user) throw new AppError('User not found', 404, 'USER_NOT_FOUND');

  // A row written before this feature shipped has `preferences: null`;
  // sanitize() over defaults gives the client a complete object either
  // way, so it never has to null-check individual toggles.
  return {
    theme: user.theme === 'light' ? 'light' : 'dark',
    preferences: sanitize(user.preferences, defaultPreferences()),
  };
}

export async function updatePreferences(
  userId: number,
  patch: { theme?: unknown; preferences?: unknown },
): Promise<{ theme: 'dark' | 'light'; preferences: UserPreferences }> {
  const current = await getPreferences(userId);

  let theme = current.theme;
  if (patch.theme !== undefined) {
    if (patch.theme !== 'dark' && patch.theme !== 'light') {
      throw new AppError('Invalid theme value. Must be "dark" or "light"', 400, 'INVALID_THEME');
    }
    theme = patch.theme;
  }

  let next = current.preferences;
  if (patch.preferences !== undefined) {
    if (!patch.preferences || typeof patch.preferences !== 'object' || Array.isArray(patch.preferences)) {
      throw new AppError('preferences must be an object', 400, 'INVALID_PREFERENCES');
    }
    next = sanitize(patch.preferences, current.preferences);
  }

  if (patch.theme === undefined && patch.preferences === undefined) {
    throw new AppError('No preferences provided', 400, 'NO_PREFERENCES');
  }

  next.updatedAt = new Date().toISOString();

  await prisma.user.update({
    where: { id: userId },
    data: { theme, preferences: next as unknown as object },
  });

  return { theme, preferences: next };
}
