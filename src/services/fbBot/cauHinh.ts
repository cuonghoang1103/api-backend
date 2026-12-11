/**
 * Cấu hình bot Messenger fanpage — đọc env MỖI LẦN gọi (đổi `/opt/cuonghoangdev/.env` + tạo lại container là có hiệu lực,
 * test đặt `process.env` là đủ). Xem docs/fb-messenger-bot.md.
 */
export interface CauHinhFbBot {
  /** `FB_BOT_ENABLED=1|true` — mặc định TẮT. Tắt ⇒ webhook vẫn xác minh được + vẫn 200, nhưng không trả lời ai. */
  batBot: boolean;
  pageToken: string | null;
  appSecret: string | null;
  verifyToken: string | null;
  /** Tuỳ chọn: id app Meta của bot — echo mang `app_id` này là tin của chính bot. */
  appId: string | null;
  /** Tuỳ chọn: id app tự động khác (vd hộp thư tự động của Meta) — echo của chúng KHÔNG coi là admin trả lời tay. */
  appIdBoQua: Set<string>;
  maxMoiGio: number;
  maxMoiNgay: number;
  /** Câu hỏi gợi ý (FAQ) thêm ngoài 4 câu mặc định, ngăn bằng `|`. */
  faqThem: string[];
  /** Giây — echo đến trong khoảng này sau tin người nhắn / tin bot coi là trả lời TỰ ĐỘNG (FAQ, tin chào), không phải admin. */
  graceEchoGiay: number;
}

const so = (v: string | undefined, md: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : md;
};
const chuoi = (v: string | undefined) => (v && v.trim() ? v.trim() : null);

export function docCauHinh(env: NodeJS.ProcessEnv = process.env): CauHinhFbBot {
  const bat = (env.FB_BOT_ENABLED ?? '').trim().toLowerCase();
  return {
    batBot: bat === '1' || bat === 'true' || bat === 'yes',
    pageToken: chuoi(env.FB_PAGE_ACCESS_TOKEN),
    appSecret: chuoi(env.FB_APP_SECRET),
    verifyToken: chuoi(env.FB_VERIFY_TOKEN),
    appId: chuoi(env.FB_APP_ID),
    appIdBoQua: new Set((env.FB_BOT_IGNORE_ECHO_APP_IDS ?? '').split(',').map((s) => s.trim()).filter(Boolean)),
    maxMoiGio: so(env.FB_BOT_MAX_PER_HOUR, 20),
    maxMoiNgay: so(env.FB_BOT_MAX_PER_DAY, 400),
    faqThem: (env.FB_BOT_FAQ_EXTRA ?? '').split('|').map((s) => s.trim()).filter(Boolean),
    graceEchoGiay: so(env.FB_BOT_ECHO_GRACE_SEC, 15),
  };
}

/** Đủ biến để bot thật sự trả lời được. */
export function duDeTraLoi(c: CauHinhFbBot): boolean {
  return c.batBot && !!c.pageToken && !!c.appSecret;
}
