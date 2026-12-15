/**
 * Cổng tới API CHÍNH THỨC của từng nền tảng (không giả lập trình duyệt, không cào):
 *  - YouTube Data API v3: upload resumable (`videos.insert`), `status.privacyStatus=private` + `status.publishAt` ⇒
 *    YouTube tự công khai đúng giờ (Mac tắt cũng được); ảnh bìa `thumbnails.set`. Hết quota ⇒ lùi tới 0h giờ Thái Bình Dương.
 *  - Facebook Page (Graph API): video tải lên theo phiên start/transfer/finish ở graph-video, `published=false` +
 *    `scheduled_publish_time` ⇒ Facebook tự đăng đúng giờ; ảnh bìa `/{video}/thumbnails`.
 *  - Instagram Reels (Graph API, tài khoản Business/Creator nối Trang): container `media_type=REELS` tải lên resumable
 *    (rupload) ⇒ chờ FINISHED ⇒ `media_publish`. KHÔNG có lịch qua API ⇒ máy đăng đúng giờ.
 *  - TikTok Content Posting API: "upload to inbox" — video vào HỘP NHÁP TikTok của người dùng, họ bấm đăng trên điện
 *    thoại (app chưa qua kiểm duyệt của TikTok chỉ được vậy / riêng tư).
 *  - cuongthai.com: tuyến `/api/v1/long-tieng/dang-bai/*` của web nhà mình, xác thực bằng CHÍNH mã kết nối `ctlt_` app đang dùng.
 * 429 / lỗi hạn mức ⇒ `LoiNenTang.tamThoi` + `thuLaiSauMs` ⇒ hàng đợi lùi rồi thử lại. Lỗi trả lên giao diện đã che bí mật.
 */
import fsp from 'node:fs/promises';
import { cheBiMat, chuThich, type ChienLuoc, type NenTang, type NoiDung } from '../../shared/dangBai';
import type { BiMatNhom, KhoBiMat, NhomBiMat } from './biMat';
import { moLoopback, taoPkce, taoState } from './oauth';

export class LoiNenTang extends Error {
  constructor(message: string, public readonly tamThoi: boolean, public readonly thuLaiSauMs = 0) { super(cheBiMat(message)); }
}

// ── Địa chỉ (chế độ --mock trỏ hết về máy chủ giả cục bộ) ──
export const URL_NT = {
  googleAuth: 'https://accounts.google.com/o/oauth2/v2/auth',
  googleToken: 'https://oauth2.googleapis.com/token',
  ytApi: 'https://www.googleapis.com/youtube/v3',
  ytUpload: 'https://www.googleapis.com/upload/youtube/v3',
  fbDialog: 'https://www.facebook.com/v21.0/dialog/oauth',
  graph: 'https://graph.facebook.com/v21.0',
  graphVideo: 'https://graph-video.facebook.com/v21.0',
  ttAuth: 'https://www.tiktok.com/v2/auth/authorize/',
  ttApi: 'https://open.tiktokapis.com',
};
export function datGocGia(goc: string): void {
  Object.assign(URL_NT, {
    googleAuth: `${goc}/google/auth`, googleToken: `${goc}/google/token`, ytApi: `${goc}/yt/api`, ytUpload: `${goc}/yt/upload`,
    fbDialog: `${goc}/fb/dialog`, graph: `${goc}/graph`, graphVideo: `${goc}/graph`, ttAuth: `${goc}/tiktok/auth`, ttApi: `${goc}/tiktok`,
  });
}

export const NHOM_CUA: Record<Exclude<NenTang, 'cuongthai'>, NhomBiMat> = { youtube: 'google', facebook: 'meta', instagram: 'meta', tiktok: 'tiktok' };

const ngu = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const giayRetry = (r: Response): number => { const v = Number(r.headers.get('retry-after')); return Number.isFinite(v) && v > 0 ? v * 1000 : 0; };

/** Gọi HTTP, phân loại lỗi: 429 / 5xx / mạng = tạm (lùi), 4xx khác = hỏng (cần người xem). */
async function goi(url: string, init: RequestInit, tenNt: string): Promise<Response> {
  let r: Response;
  // Trần 10 phút mỗi yêu cầu (khúc tải lên ≤ 10 MB): mạng treo thì thành lỗi tạm, lượt sau thử lại — không treo hàng đợi.
  try { r = await fetch(url, { signal: AbortSignal.timeout(10 * 60_000), ...init, redirect: 'manual' }); } catch (e) { throw new LoiNenTang(`${tenNt}: không kết nối được (${(e as Error).message})`, true); }
  if (r.ok || r.status === 308 || r.status === 302) return r;
  const chu = (await r.text().catch(() => '')).slice(0, 600);
  if (r.status === 429) throw new LoiNenTang(`${tenNt}: quá hạn mức gọi (429) — app tự lùi rồi thử lại.`, true, giayRetry(r) || 60_000);
  if (r.status >= 500) throw new LoiNenTang(`${tenNt}: máy chủ lỗi ${r.status} — thử lại sau.`, true, giayRetry(r));
  if (/quotaExceeded|dailyLimitExceeded/.test(chu)) throw new LoiNenTang(`${tenNt}: hết quota YouTube hôm nay — app thử lại sau 0h giờ Thái Bình Dương.`, true, msToiQuotaReset());
  // Graph: mã 4 / 17 / 32 / 613 = giới hạn tốc độ.
  if (/"code"\s*:\s*(4|17|32|613)\b/.test(chu)) throw new LoiNenTang(`${tenNt}: Graph API giới hạn tốc độ — lùi rồi thử lại.`, true, 15 * 60_000);
  throw new LoiNenTang(`${tenNt}: HTTP ${r.status} ${chu}`, false);
}
const json = async <T>(r: Response): Promise<T> => (await r.json()) as T;

/** Quota YouTube đặt lại lúc 0h giờ Thái Bình Dương ≈ 08:00 UTC (lấy mốc muộn hơn cho chắc). */
function msToiQuotaReset(now = Date.now()): number {
  const d = new Date(now);
  const moc = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 8, 5);
  return (moc > now ? moc : moc + 86_400_000) - now;
}

const form = (o: Record<string, string>) => new URLSearchParams(o);

// ── Kết nối (OAuth) ──

export interface MoiTruongNt {
  kho: KhoBiMat;
  /** Mở trang đăng nhập CHÍNH THỨC trong trình duyệt hệ thống (shell.openExternal). Chế độ thử: tự "bấm đồng ý" ở máy chủ giả. */
  moTrinhDuyet: (url: string) => Promise<void>;
}

function canUngDung(c: BiMatNhom, ten: string): void {
  if (!c.clientId) throw new LoiNenTang(`${ten}: chưa dán Client ID của app developer (Cài đặt kết nối).`, false);
}

export async function ketNoi(nhom: NhomBiMat, mt: MoiTruongNt): Promise<string> {
  const c = mt.kho.doc(nhom);
  const ten = nhom === 'google' ? 'YouTube' : nhom === 'meta' ? 'Meta' : 'TikTok';
  canUngDung(c, ten);
  const state = taoState();
  const pk = taoPkce(nhom === 'tiktok' ? 'hex' : 'b64');
  const lb = await moLoopback(state, nhom === 'google' ? 0 : c.cong ?? 8765);
  try {
    let url: string;
    if (nhom === 'google') {
      url = `${URL_NT.googleAuth}?${form({ client_id: c.clientId!, redirect_uri: lb.redirectUri, response_type: 'code', scope: 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly', access_type: 'offline', prompt: 'consent', state, code_challenge: pk.challenge, code_challenge_method: 'S256' })}`;
    } else if (nhom === 'meta') {
      url = `${URL_NT.fbDialog}?${form({ client_id: c.clientId!, redirect_uri: lb.redirectUri, response_type: 'code', state, code_challenge: pk.challenge, code_challenge_method: 'S256', scope: 'pages_show_list,pages_read_engagement,pages_manage_posts,publish_video,instagram_basic,instagram_content_publish,business_management' })}`;
    } else {
      url = `${URL_NT.ttAuth}?${form({ client_key: c.clientId!, redirect_uri: lb.redirectUri, response_type: 'code', scope: 'user.info.basic,video.upload', state, code_challenge: pk.challenge, code_challenge_method: 'S256' })}`;
    }
    await mt.moTrinhDuyet(url);
    const code = await lb.cho;
    if (nhom === 'google') {
      const t = await json<{ access_token: string; refresh_token?: string; expires_in: number }>(await goi(URL_NT.googleToken, { method: 'POST', body: form({ code, client_id: c.clientId!, client_secret: c.clientSecret ?? '', redirect_uri: lb.redirectUri, grant_type: 'authorization_code', code_verifier: pk.verifier }) }, ten));
      const kenh = await json<{ items?: Array<{ snippet?: { title?: string } }> }>(await goi(`${URL_NT.ytApi}/channels?part=snippet&mine=true`, { headers: { Authorization: `Bearer ${t.access_token}` } }, ten));
      const tenKenh = kenh.items?.[0]?.snippet?.title ?? 'Kênh YouTube';
      await mt.kho.ghi('google', { accessToken: t.access_token, refreshToken: t.refresh_token, hetHan: Date.now() + t.expires_in * 1000, ten: tenKenh });
      return tenKenh;
    }
    if (nhom === 'meta') {
      const q = (o: Record<string, string>) => `${URL_NT.graph}/oauth/access_token?${form(o)}`;
      const ngan = await json<{ access_token: string }>(await goi(q({ client_id: c.clientId!, client_secret: c.clientSecret ?? '', redirect_uri: lb.redirectUri, code, code_verifier: pk.verifier }), {}, ten));
      const dai = await json<{ access_token: string; expires_in?: number }>(await goi(q({ grant_type: 'fb_exchange_token', client_id: c.clientId!, client_secret: c.clientSecret ?? '', fb_exchange_token: ngan.access_token }), {}, ten));
      const tk = await json<{ data?: Array<{ id: string; name: string; access_token: string; instagram_business_account?: { id: string; username?: string } }> }>(
        await goi(`${URL_NT.graph}/me/accounts?${form({ fields: 'id,name,access_token,instagram_business_account{id,username}', access_token: dai.access_token })}`, {}, ten));
      const ds = tk.data ?? [];
      const trang = ds.find((p) => p.instagram_business_account) ?? ds[0];
      if (!trang) throw new LoiNenTang('Meta: tài khoản chưa quản lý Trang Facebook nào (cần Trang để đăng video / Reels).', false);
      await mt.kho.ghi('meta', {
        accessToken: dai.access_token, hetHan: dai.expires_in ? Date.now() + dai.expires_in * 1000 : undefined, ten: trang.name,
        pageId: trang.id, pageTen: trang.name, pageToken: trang.access_token, igId: trang.instagram_business_account?.id, igTen: trang.instagram_business_account?.username,
      });
      return trang.name;
    }
    const t = await json<{ access_token: string; refresh_token: string; expires_in: number; open_id?: string }>(await goi(`${URL_NT.ttApi}/v2/oauth/token/`, { method: 'POST', body: form({ client_key: c.clientId!, client_secret: c.clientSecret ?? '', code, grant_type: 'authorization_code', redirect_uri: lb.redirectUri, code_verifier: pk.verifier }) }, ten));
    const u = await json<{ data?: { user?: { display_name?: string } } }>(await goi(`${URL_NT.ttApi}/v2/user/info/?fields=display_name`, { headers: { Authorization: `Bearer ${t.access_token}` } }, ten));
    const tenTk = u.data?.user?.display_name ?? 'Tài khoản TikTok';
    await mt.kho.ghi('tiktok', { accessToken: t.access_token, refreshToken: t.refresh_token, hetHan: Date.now() + t.expires_in * 1000, ten: tenTk });
    return tenTk;
  } finally { lb.dong(); }
}

/** Access token còn hạn (Google / TikTok tự làm mới bằng refresh token). */
async function tokenSong(nhom: 'google' | 'tiktok', kho: KhoBiMat): Promise<string> {
  const c = kho.doc(nhom);
  const ten = nhom === 'google' ? 'YouTube' : 'TikTok';
  if (c.accessToken && (c.hetHan ?? 0) > Date.now() + 120_000) return c.accessToken;
  if (!c.refreshToken) throw new LoiNenTang(`${ten}: chưa kết nối (hoặc phiên đã hết) — vào Lịch đăng › Kết nối.`, false);
  const t = nhom === 'google'
    ? await json<{ access_token: string; expires_in: number }>(await goi(URL_NT.googleToken, { method: 'POST', body: form({ client_id: c.clientId ?? '', client_secret: c.clientSecret ?? '', refresh_token: c.refreshToken, grant_type: 'refresh_token' }) }, ten))
    : await json<{ access_token: string; expires_in: number; refresh_token?: string }>(await goi(`${URL_NT.ttApi}/v2/oauth/token/`, { method: 'POST', body: form({ client_key: c.clientId ?? '', client_secret: c.clientSecret ?? '', refresh_token: c.refreshToken, grant_type: 'refresh_token' }) }, ten));
  const rt = (t as { refresh_token?: string }).refresh_token;
  await kho.ghi(nhom, { accessToken: t.access_token, hetHan: Date.now() + t.expires_in * 1000, ...(rt ? { refreshToken: rt } : {}) });
  return t.access_token;
}

// ── Đăng ──

export interface ViecDang {
  nt: NenTang;
  tep: string;
  co: number;
  anhBia: string | null;
  noiDung: NoiDung;
  gioDang: number;
  chienLuoc: ChienLuoc;
  shorts: boolean;
  rong: number | null;
  cao: number | null;
  thoiLuong: number | null;
  baoTienDo: (p: number) => void;
}
export interface KetQuaDang { maTuXa: string; link?: string; daLenLich: boolean; ghiChu?: string }

export interface CongCuongThai {
  xinTaiLen(o: { loai: 'video' | 'anh'; ten: string; kieu: string; co: number }): Promise<{ url: string; khoa: string }>;
  taoBai(o: { noiDung: string; video: { khoa: string; rong: number | null; cao: number | null; thoiLuong: number | null; co: number; ten: string }; anhBia?: { khoa: string } | null }): Promise<{ id: number; link: string }>;
}

/** Buffer ⇒ Uint8Array trên ArrayBuffer riêng (kiểu BodyInit / BlobPart của fetch không nhận Buffer). */
const u8 = (b: Buffer): Uint8Array<ArrayBuffer> => { const r = new Uint8Array(b.byteLength); r.set(b); return r; };
const docTep = async (p: string) => u8(await fsp.readFile(p));

async function docKhuc(p: string, a: number, n: number): Promise<Uint8Array<ArrayBuffer>> {
  const fh = await fsp.open(p, 'r');
  try { const b = Buffer.alloc(n); const { bytesRead } = await fh.read(b, 0, n, a); return u8(b.subarray(0, bytesRead)); } finally { await fh.close(); }
}

const KHUC = 8 * 1024 * 1024; // bội của 256 KiB (YouTube) — vừa với giới hạn khúc của Graph / TikTok

async function dangYoutube(v: ViecDang, kho: KhoBiMat): Promise<KetQuaDang> {
  const tk = await tokenSong('google', kho);
  const lich = v.chienLuoc === 'lich-nen-tang';
  const meta = {
    snippet: { title: v.noiDung.tieuDe.slice(0, 100), description: chuThich('youtube', v.noiDung), tags: v.noiDung.hashtag.map((h) => h.replace(/^#/, '')).slice(0, 30), categoryId: '27' },
    status: { privacyStatus: lich ? 'private' : 'public', ...(lich ? { publishAt: new Date(v.gioDang).toISOString() } : {}), selfDeclaredMadeForKids: false },
  };
  const mo = await goi(`${URL_NT.ytUpload}/videos?uploadType=resumable&part=snippet,status`, {
    method: 'POST', body: JSON.stringify(meta),
    headers: { Authorization: `Bearer ${tk}`, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Length': String(v.co), 'X-Upload-Content-Type': 'video/mp4' },
  }, 'YouTube');
  const phien = mo.headers.get('location');
  if (!phien) throw new LoiNenTang('YouTube: không nhận được địa chỉ phiên tải lên.', true);
  let a = 0;
  let id: string | null = null;
  let loiLien = 0;
  while (id === null) {
    const n = Math.min(KHUC, v.co - a);
    let r: Response;
    try {
      r = await goi(phien, { method: 'PUT', body: await docKhuc(v.tep, a, n), headers: { Authorization: `Bearer ${tk}`, 'Content-Range': `bytes ${a}-${a + n - 1}/${v.co}`, 'Content-Type': 'video/mp4' } }, 'YouTube');
    } catch (e) {
      if (!(e instanceof LoiNenTang) || !e.tamThoi || ++loiLien > 5) throw e;
      await ngu(2000 * loiLien);
      // Hỏi máy chủ đã nhận tới đâu rồi tải tiếp (resumable).
      const h = await goi(phien, { method: 'PUT', headers: { Authorization: `Bearer ${tk}`, 'Content-Range': `bytes */${v.co}` } }, 'YouTube');
      if (h.status !== 308) { id = (await json<{ id: string }>(h)).id; break; }
      const m = /bytes=0-(\d+)/.exec(h.headers.get('range') ?? '');
      a = m ? Number(m[1]) + 1 : 0;
      continue;
    }
    loiLien = 0;
    if (r.status === 308) {
      const m = /bytes=0-(\d+)/.exec(r.headers.get('range') ?? '');
      a = m ? Number(m[1]) + 1 : a + n;
      v.baoTienDo(a / v.co);
    } else id = (await json<{ id: string }>(r)).id;
  }
  v.baoTienDo(1);
  let ghiChu: string | undefined;
  if (v.anhBia) {
    try {
      await goi(`${URL_NT.ytUpload}/thumbnails/set?videoId=${encodeURIComponent(id)}`, { method: 'POST', body: await docTep(v.anhBia), headers: { Authorization: `Bearer ${tk}`, 'Content-Type': 'image/jpeg' } }, 'YouTube');
    } catch (e) { ghiChu = `Ảnh bìa chưa đặt được (kênh cần xác minh số điện thoại để dùng ảnh bìa tuỳ chỉnh): ${(e as Error).message.slice(0, 160)}`; }
  }
  return { maTuXa: id, link: v.shorts ? `https://www.youtube.com/shorts/${id}` : `https://youtu.be/${id}`, daLenLich: lich, ghiChu };
}

function canMeta(kho: KhoBiMat, ig: boolean): BiMatNhom {
  const c = kho.doc('meta');
  if (!c.pageToken || !c.pageId) throw new LoiNenTang('Meta: chưa kết nối Trang Facebook — vào Lịch đăng › Kết nối.', false);
  if (ig && !c.igId) throw new LoiNenTang('Instagram: Trang chưa nối tài khoản Instagram Business/Creator.', false);
  return c;
}

async function dangFacebook(v: ViecDang, kho: KhoBiMat): Promise<KetQuaDang> {
  const c = canMeta(kho, false);
  const tk = c.pageToken!;
  const url = `${URL_NT.graphVideo}/${c.pageId}/videos`;
  const fd = (o: Record<string, string | Blob>) => { const f = new FormData(); for (const [k, x] of Object.entries(o)) f.append(k, x); f.append('access_token', tk); return f; };
  const bd = await json<{ upload_session_id: string; video_id: string; start_offset: string; end_offset: string }>(await goi(url, { method: 'POST', body: fd({ upload_phase: 'start', file_size: String(v.co) }) }, 'Facebook'));
  let a = Number(bd.start_offset);
  let z = Number(bd.end_offset);
  while (a < z) {
    const khuc = await docKhuc(v.tep, a, z - a);
    const r = await json<{ start_offset: string; end_offset: string }>(await goi(url, { method: 'POST', body: fd({ upload_phase: 'transfer', upload_session_id: bd.upload_session_id, start_offset: String(a), video_file_chunk: new Blob([khuc], { type: 'video/mp4' }) }) }, 'Facebook'));
    a = Number(r.start_offset);
    z = Number(r.end_offset);
    v.baoTienDo(a / v.co);
  }
  const lich = v.chienLuoc === 'lich-nen-tang';
  await goi(url, { method: 'POST', body: fd({
    upload_phase: 'finish', upload_session_id: bd.upload_session_id, title: v.noiDung.tieuDe.slice(0, 255), description: chuThich('facebook', v.noiDung),
    ...(lich ? { published: 'false', scheduled_publish_time: String(Math.floor(v.gioDang / 1000)) } : {}),
  }) }, 'Facebook');
  let ghiChu: string | undefined;
  if (v.anhBia) {
    try { await goi(`${URL_NT.graph}/${bd.video_id}/thumbnails`, { method: 'POST', body: fd({ is_preferred: 'true', source: new Blob([await docTep(v.anhBia)], { type: 'image/jpeg' }) }) }, 'Facebook'); } catch (e) { ghiChu = `Ảnh bìa Facebook chưa đặt được: ${(e as Error).message.slice(0, 160)}`; }
  }
  return { maTuXa: bd.video_id, link: `https://www.facebook.com/${c.pageId}/videos/${bd.video_id}`, daLenLich: lich, ghiChu };
}

async function dangInstagram(v: ViecDang, kho: KhoBiMat): Promise<KetQuaDang> {
  const c = canMeta(kho, true);
  const tk = c.pageToken!;
  const hop = await json<{ id: string; uri: string }>(await goi(`${URL_NT.graph}/${c.igId}/media`, { method: 'POST', body: form({ media_type: 'REELS', upload_type: 'resumable', caption: chuThich('instagram', v.noiDung), share_to_feed: 'true', access_token: tk }) }, 'Instagram'));
  await goi(hop.uri, { method: 'POST', body: await docTep(v.tep), headers: { Authorization: `OAuth ${tk}`, offset: '0', file_size: String(v.co) } }, 'Instagram');
  v.baoTienDo(0.8);
  for (let i = 0; ; i += 1) {
    const s = await json<{ status_code?: string; status?: string }>(await goi(`${URL_NT.graph}/${hop.id}?${form({ fields: 'status_code,status', access_token: tk })}`, {}, 'Instagram'));
    if (s.status_code === 'FINISHED') break;
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new LoiNenTang(`Instagram: xử lý video lỗi (${s.status ?? s.status_code}).`, false);
    if (i > 120) throw new LoiNenTang('Instagram: xử lý video quá 10 phút — thử lại sau.', true, 5 * 60_000);
    await ngu(5000);
  }
  const pub = await json<{ id: string }>(await goi(`${URL_NT.graph}/${c.igId}/media_publish`, { method: 'POST', body: form({ creation_id: hop.id, access_token: tk }) }, 'Instagram'));
  const pl = await json<{ permalink?: string }>(await goi(`${URL_NT.graph}/${pub.id}?${form({ fields: 'permalink', access_token: tk })}`, {}, 'Instagram')).catch(() => ({} as { permalink?: string }));
  return { maTuXa: pub.id, link: pl.permalink, daLenLich: false, ghiChu: v.anhBia ? 'Instagram: API chỉ nhận ảnh bìa có URL công khai — đổi bìa trong app Instagram nếu cần.' : undefined };
}

async function dangTiktok(v: ViecDang, kho: KhoBiMat): Promise<KetQuaDang> {
  const tk = await tokenSong('tiktok', kho);
  const MIN = 5 * 1024 * 1024;
  const khuc = v.co < MIN ? v.co : 10 * 1024 * 1024;
  const soKhuc = v.co < MIN ? 1 : Math.max(1, Math.floor(v.co / khuc));
  const h = { Authorization: `Bearer ${tk}`, 'Content-Type': 'application/json; charset=UTF-8' };
  const init = await json<{ data?: { publish_id: string; upload_url: string }; error?: { code?: string; message?: string } }>(await goi(`${URL_NT.ttApi}/v2/post/publish/inbox/video/init/`, {
    method: 'POST', headers: h, body: JSON.stringify({ source_info: { source: 'FILE_UPLOAD', video_size: v.co, chunk_size: khuc, total_chunk_count: soKhuc } }),
  }, 'TikTok'));
  if (!init.data) throw new LoiNenTang(`TikTok: ${init.error?.message ?? 'không khởi tạo được'}`, false);
  for (let i = 0; i < soKhuc; i += 1) {
    const a = i * khuc;
    const z = i === soKhuc - 1 ? v.co - 1 : a + khuc - 1;
    await goi(init.data.upload_url, { method: 'PUT', body: await docKhuc(v.tep, a, z - a + 1), headers: { 'Content-Type': 'video/mp4', 'Content-Range': `bytes ${a}-${z}/${v.co}` } }, 'TikTok');
    v.baoTienDo((z + 1) / v.co);
  }
  for (let i = 0; ; i += 1) {
    const s = await json<{ data?: { status?: string; fail_reason?: string } }>(await goi(`${URL_NT.ttApi}/v2/post/publish/status/fetch/`, { method: 'POST', headers: h, body: JSON.stringify({ publish_id: init.data.publish_id }) }, 'TikTok'));
    const st = s.data?.status;
    if (st === 'SEND_TO_USER_INBOX' || st === 'PUBLISH_COMPLETE') break;
    if (st === 'FAILED') throw new LoiNenTang(`TikTok: ${s.data?.fail_reason ?? 'thất bại'}`, false);
    if (i > 60) break;
    await ngu(4000);
  }
  return { maTuXa: init.data.publish_id, daLenLich: false, ghiChu: 'Đã vào HỘP NHÁP TikTok — mở app TikTok trên điện thoại, dán chú thích + hashtag rồi bấm đăng.' };
}

async function dangCuongThai(v: ViecDang, ct: CongCuongThai): Promise<KetQuaDang> {
  const ten = v.tep.split('/').pop() ?? 'video.mp4';
  const tl = await ct.xinTaiLen({ loai: 'video', ten, kieu: 'video/mp4', co: v.co });
  await goi(tl.url, { method: 'PUT', body: await docTep(v.tep), headers: { 'Content-Type': 'video/mp4' } }, 'cuongthai.com');
  v.baoTienDo(0.9);
  let bia: { khoa: string } | null = null;
  if (v.anhBia) {
    const anh = await docTep(v.anhBia);
    const tb = await ct.xinTaiLen({ loai: 'anh', ten: 'bia.jpg', kieu: 'image/jpeg', co: anh.length });
    await goi(tb.url, { method: 'PUT', body: anh, headers: { 'Content-Type': 'image/jpeg' } }, 'cuongthai.com');
    bia = { khoa: tb.khoa };
  }
  const r = await ct.taoBai({ noiDung: chuThich('cuongthai', v.noiDung), video: { khoa: tl.khoa, rong: v.rong, cao: v.cao, thoiLuong: v.thoiLuong, co: v.co, ten }, anhBia: bia });
  return { maTuXa: String(r.id), link: r.link, daLenLich: false };
}

export async function dangLen(v: ViecDang, kho: KhoBiMat, ct: CongCuongThai): Promise<KetQuaDang> {
  if (v.nt === 'youtube') return dangYoutube(v, kho);
  if (v.nt === 'facebook') return dangFacebook(v, kho);
  if (v.nt === 'instagram') return dangInstagram(v, kho);
  if (v.nt === 'tiktok') return dangTiktok(v, kho);
  return dangCuongThai(v, ct);
}
