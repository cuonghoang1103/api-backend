/**
 * Lưu trạng thái cuộc trò chuyện Messenger (bảng `fb_bot_threads`) + đếm tin/ngày cả trang (`fb_bot_daily_usage`).
 * Có bản TRONG RAM cho test (`taoKhoRam`) — logic xử lý không biết mình đang chạy với kho nào.
 */
export interface TinLichSu {
  /** u = người nhắn · b = bot · a = admin trả lời tay */
  r: 'u' | 'b' | 'a';
  t: string;
  at: string;
  mid?: string;
}

export interface TrangThaiTro {
  psid: string;
  pausedUntil: Date | null;
  pauseReason: string | null;
  history: TinLichSu[];
  botMids: string[];
  hourWindowStart: Date | null;
  hourCount: number;
  limitNotifiedAt: Date | null;
  lastUserAt: Date | null;
  lastBotAt: Date | null;
}

export interface KhoFb {
  lay(psid: string): Promise<TrangThaiTro>;
  luu(s: TrangThaiTro): Promise<void>;
  /** Tăng đếm tin bot của NGÀY `day` (YYYY-MM-DD) nếu còn dưới `max`. Nguyên tử. Trả false = đã chạm trần. */
  tangNgay(day: string, max: number): Promise<boolean>;
  /** Xoá HẾT dữ liệu đã lưu của một người nhắn (lệnh "xoá dữ liệu của tôi"). */
  xoa(psid: string): Promise<void>;
  /** Xoá cuộc trò chuyện không có hoạt động từ trước `truoc` + đếm ngày cũ. Trả số cuộc đã xoá. */
  donCu(truoc: Date): Promise<number>;
}

/** Thời hạn lưu cuộc trò chuyện không hoạt động — khớp chính sách bảo mật (mục Messenger). */
export const NGAY_GIU_DU_LIEU = 90;

export const SO_TIN_LICH_SU = 10;
export const SO_MID_BOT = 30;

export function trangThaiMoi(psid: string): TrangThaiTro {
  return {
    psid, pausedUntil: null, pauseReason: null, history: [], botMids: [], hourWindowStart: null, hourCount: 0,
    limitNotifiedAt: null, lastUserAt: null, lastBotAt: null,
  };
}

const mang = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

export const khoPrisma: KhoFb = {
  async lay(psid) {
    const { prisma } = await import('../../config/database.js');
    const r = await prisma.fbBotThread.findUnique({ where: { psid } });
    if (!r) return trangThaiMoi(psid);
    return {
      psid: r.psid, pausedUntil: r.pausedUntil, pauseReason: r.pauseReason,
      history: mang<TinLichSu>(r.history), botMids: mang<string>(r.botMids),
      hourWindowStart: r.hourWindowStart, hourCount: r.hourCount, limitNotifiedAt: r.limitNotifiedAt,
      lastUserAt: r.lastUserAt, lastBotAt: r.lastBotAt,
    };
  },
  async luu(s) {
    const { prisma } = await import('../../config/database.js');
    const data = {
      pausedUntil: s.pausedUntil, pauseReason: s.pauseReason,
      history: s.history.slice(-SO_TIN_LICH_SU) as unknown as object, botMids: s.botMids.slice(-SO_MID_BOT),
      hourWindowStart: s.hourWindowStart, hourCount: s.hourCount, limitNotifiedAt: s.limitNotifiedAt,
      lastUserAt: s.lastUserAt, lastBotAt: s.lastBotAt,
    };
    await prisma.fbBotThread.upsert({ where: { psid: s.psid }, create: { psid: s.psid, ...data }, update: data });
  },
  async tangNgay(day, max) {
    const { prisma } = await import('../../config/database.js');
    const ngay = new Date(`${day}T00:00:00.000Z`);
    await prisma.fbBotDailyUsage.upsert({ where: { day: ngay }, create: { day: ngay, botMessages: 0 }, update: {} });
    const r = await prisma.fbBotDailyUsage.updateMany({
      where: { day: ngay, botMessages: { lt: max } },
      data: { botMessages: { increment: 1 } },
    });
    return r.count === 1;
  },
  async xoa(psid) {
    const { prisma } = await import('../../config/database.js');
    await prisma.fbBotThread.deleteMany({ where: { psid } });
  },
  async donCu(truoc) {
    const { prisma } = await import('../../config/database.js');
    const r = await prisma.fbBotThread.deleteMany({ where: { updatedAt: { lt: truoc } } });
    await prisma.fbBotDailyUsage.deleteMany({ where: { day: { lt: truoc } } });
    return r.count;
  },
};

/** Kho trong RAM — cho test. */
export function taoKhoRam(): KhoFb & { tro: Map<string, TrangThaiTro>; ngay: Map<string, number> } {
  const tro = new Map<string, TrangThaiTro>();
  const ngay = new Map<string, number>();
  const sao = (s: TrangThaiTro): TrangThaiTro => ({ ...s, history: [...s.history], botMids: [...s.botMids] });
  return {
    tro, ngay,
    async lay(psid) { const s = tro.get(psid); return s ? sao(s) : trangThaiMoi(psid); },
    async luu(s) { tro.set(s.psid, sao({ ...s, history: s.history.slice(-SO_TIN_LICH_SU), botMids: s.botMids.slice(-SO_MID_BOT) })); },
    async tangNgay(day, max) {
      const n = ngay.get(day) ?? 0;
      if (n >= max) return false;
      ngay.set(day, n + 1);
      return true;
    },
    async xoa(psid) { tro.delete(psid); },
    async donCu(truoc) {
      let n = 0;
      for (const [k, v] of tro) {
        const moc = Math.max(v.lastUserAt?.getTime() ?? 0, v.lastBotAt?.getTime() ?? 0);
        if (moc < truoc.getTime()) { tro.delete(k); n++; }
      }
      return n;
    },
  };
}
