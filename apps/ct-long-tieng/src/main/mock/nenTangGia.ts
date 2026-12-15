/**
 * Máy chủ GIẢ của 4 nền tảng (chế độ `--mock`, đợt N): nói đúng hình dạng API thật mà `main/dangBai/nenTang.ts` gọi —
 * OAuth (trang đồng ý tự chuyển về loopback, KIỂM PKCE S256 / hex của TikTok), YouTube resumable (308 + Range) +
 * thumbnails.set, Graph (Trang: start/transfer/finish + thumbnails; IG: container REELS + rupload + status + publish +
 * permalink), TikTok inbox (init + PUT khúc + status). Không chạm mạng thật. `CTLT_GIA_429=1` ⇒ lần publish IG đầu trả
 * 429 (thử đường lùi). `GET /__gia/da-dang` liệt kê bài đã nhận.
 */
import { createHash, randomUUID } from 'node:crypto';
import http from 'node:http';

const b64url = (b: Buffer) => b.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export async function moNenTangGia(): Promise<{ goc: string; dong: () => void }> {
  const challenge = new Map<string, { c: string; hex: boolean }>();
  const token = new Set<string>();
  const ytPhien = new Map<string, { tong: number; da: number; meta: Record<string, unknown> }>();
  const fbPhien = new Map<string, { tong: number; da: number; videoId: string; page: string }>();
  const igHop = new Map<string, { ig: string; da: boolean; caption: string }>();
  const ttPhien = new Map<string, { tong: number; da: number }>();
  const daDang: Array<Record<string, unknown>> = [];
  let lan429 = process.env.CTLT_GIA_429 === '1';
  let goc = '';

  const server = http.createServer((req, res) => {
    const u = new URL(req.url ?? '/', 'http://x');
    const p = u.pathname;
    const cs: Buffer[] = [];
    req.on('data', (c: Buffer) => cs.push(c));
    req.on('end', () => {
      const than = Buffer.concat(cs);
      const json = (ma: number, o: unknown, h: Record<string, string> = {}) => { res.writeHead(ma, { 'Content-Type': 'application/json', ...h }); res.end(JSON.stringify(o)); };
      const tham = (): URLSearchParams => {
        const ct = String(req.headers['content-type'] ?? '');
        if (ct.includes('application/x-www-form-urlencoded')) return new URLSearchParams(than.toString());
        if (ct.includes('multipart/form-data')) {
          // Đọc trường chữ + đo cỡ trường tệp (video_file_chunk / source) của multipart.
          const ranh = /boundary=(.+)$/.exec(ct)?.[1] ?? '';
          const q = new URLSearchParams();
          for (const phan of than.toString('latin1').split(`--${ranh}`)) {
            const m = /name="([^"]+)"(?:; filename="[^"]*")?\r\n(?:[^\r\n]+\r\n)*\r\n([\s\S]*)\r\n$/.exec(phan);
            if (m) q.set(m[1], /filename=/.test(phan) ? `__tep:${Buffer.byteLength(m[2], 'latin1')}` : Buffer.from(m[2], 'latin1').toString('utf8'));
          }
          return q;
        }
        return u.searchParams;
      };
      const auth = () => { const t = /^(?:Bearer|OAuth) (.+)$/.exec(String(req.headers.authorization ?? ''))?.[1] ?? tham().get('access_token') ?? u.searchParams.get('access_token'); return !!t && token.has(t); };
      const capToken = (tienTo: string) => { const t = `${tienTo}${randomUUID().replace(/-/g, '')}`; token.add(t); return t; };
      const kiemPkce = (code: string, verifier: string | null) => {
        const c = challenge.get(code);
        if (!c || !verifier) return false;
        const h = createHash('sha256').update(verifier).digest();
        return (c.hex ? h.toString('hex') : b64url(h)) === c.c;
      };

      // ── OAuth: trang "đồng ý" tự chuyển về redirect_uri (giả người dùng bấm Cho phép) ──
      const mAuth = /^\/(google\/auth|fb\/dialog|tiktok\/auth)$/.exec(p);
      if (mAuth) {
        const code = `code-${randomUUID()}`;
        const cc = u.searchParams.get('code_challenge');
        if (!cc || u.searchParams.get('code_challenge_method') !== 'S256') return json(400, { error: 'thiếu PKCE' });
        challenge.set(code, { c: cc, hex: mAuth[1] === 'tiktok/auth' });
        res.writeHead(302, { Location: `${u.searchParams.get('redirect_uri')}?code=${code}&state=${encodeURIComponent(u.searchParams.get('state') ?? '')}` });
        return res.end();
      }
      if (p === '/google/token' || p === '/tiktok/v2/oauth/token/') {
        const q = tham();
        if (q.get('grant_type') === 'refresh_token') return json(200, { access_token: capToken(p.startsWith('/google') ? 'ya29.gia-' : 'act.gia-'), expires_in: 3600 });
        if (!kiemPkce(q.get('code') ?? '', q.get('code_verifier'))) return json(400, { error: 'invalid_grant (PKCE sai)' });
        return json(200, { access_token: capToken(p.startsWith('/google') ? 'ya29.gia-' : 'act.gia-'), refresh_token: `rt-${randomUUID()}`, expires_in: 3600 });
      }
      if (p === '/graph/oauth/access_token') {
        const q = u.searchParams;
        if (q.get('grant_type') === 'fb_exchange_token') return token.has(q.get('fb_exchange_token') ?? '') ? json(200, { access_token: capToken('EAAGIAdai'), expires_in: 5_184_000 }) : json(400, { error: { code: 190 } });
        if (!kiemPkce(q.get('code') ?? '', q.get('code_verifier'))) return json(400, { error: { message: 'PKCE sai', code: 100 } });
        return json(200, { access_token: capToken('EAAGIAngan') });
      }
      if (p === '/graph/me/accounts') {
        if (!auth()) return json(401, { error: { code: 190 } });
        return json(200, { data: [{ id: 'page-gia-1', name: 'Trang thử CT Studio', access_token: capToken('EAAGIApage'), instagram_business_account: { id: 'ig-gia-1', username: 'ctstudio.thu' } }] });
      }
      if (p === '/yt/api/channels') return auth() ? json(200, { items: [{ id: 'UC-gia', snippet: { title: 'Kênh thử CT Studio' } }] }) : json(401, {});
      if (p === '/tiktok/v2/user/info/') return auth() ? json(200, { data: { user: { display_name: 'tiktok.thu' } } }) : json(401, {});

      // ── YouTube ──
      if (p === '/yt/upload/videos' && req.method === 'POST') {
        if (!auth()) return json(401, { error: { message: 'Invalid Credentials' } });
        const id = randomUUID();
        ytPhien.set(id, { tong: Number(req.headers['x-upload-content-length']), da: 0, meta: JSON.parse(than.toString() || '{}') as Record<string, unknown> });
        res.writeHead(200, { Location: `${goc}/yt/phien/${id}` });
        return res.end();
      }
      const mYt = /^\/yt\/phien\/(.+)$/.exec(p);
      if (mYt && req.method === 'PUT') {
        const s = ytPhien.get(mYt[1]);
        if (!s) return json(404, {});
        const cr = /bytes (\d+)-(\d+)\/(\d+)/.exec(String(req.headers['content-range'] ?? ''));
        if (cr && Number(cr[1]) === s.da) s.da = Number(cr[2]) + 1;
        if (s.da < s.tong) { res.writeHead(308, s.da ? { Range: `bytes=0-${s.da - 1}` } : {}); return res.end(); }
        const vid = `YTgia${randomUUID().slice(0, 6)}`;
        daDang.push({ nt: 'youtube', id: vid, co: s.tong, ...s.meta });
        return json(200, { id: vid, status: (s.meta as { status?: unknown }).status });
      }
      if (p === '/yt/upload/thumbnails/set') { daDang.push({ nt: 'youtube-bia', videoId: u.searchParams.get('videoId'), co: than.length }); return auth() ? json(200, { items: [{}] }) : json(401, {}); }

      // ── Facebook Trang ──
      const mFb = /^\/graph\/(page-gia-1)\/videos$/.exec(p);
      if (mFb && req.method === 'POST') {
        const q = tham();
        if (!token.has(q.get('access_token') ?? '')) return json(400, { error: { code: 190, message: 'token' } });
        const ph = q.get('upload_phase');
        if (ph === 'start') { const sid = randomUUID(); const tong = Number(q.get('file_size')); fbPhien.set(sid, { tong, da: 0, videoId: `fbv${Date.now()}`, page: mFb[1] }); return json(200, { upload_session_id: sid, video_id: fbPhien.get(sid)!.videoId, start_offset: '0', end_offset: String(Math.min(tong, 4 * 1024 * 1024)) }); }
        const s = fbPhien.get(q.get('upload_session_id') ?? '');
        if (!s) return json(400, { error: { code: 100 } });
        if (ph === 'transfer') { const n = Number((q.get('video_file_chunk') ?? '__tep:0').slice(6)); s.da = Number(q.get('start_offset')) + n; return json(200, { start_offset: String(s.da), end_offset: String(Math.min(s.tong, s.da + 4 * 1024 * 1024)) }); }
        if (ph === 'finish') { daDang.push({ nt: 'facebook', id: s.videoId, co: s.da, title: q.get('title'), published: q.get('published'), scheduled_publish_time: q.get('scheduled_publish_time') }); return json(200, { success: true }); }
      }
      if (/^\/graph\/fbv\d+\/thumbnails$/.test(p)) return json(200, { success: true });

      // ── Instagram ──
      if (p === '/graph/ig-gia-1/media' && req.method === 'POST') {
        const q = tham();
        if (!token.has(q.get('access_token') ?? '') || q.get('media_type') !== 'REELS') return json(400, { error: { code: 100 } });
        const id = `igc${Date.now()}`;
        igHop.set(id, { ig: 'ig-gia-1', da: false, caption: q.get('caption') ?? '' });
        return json(200, { id, uri: `${goc}/rupload/${id}` });
      }
      const mRu = /^\/rupload\/(.+)$/.exec(p);
      if (mRu) { const h = igHop.get(mRu[1]); if (!h || !auth() || Number(req.headers.file_size) !== than.length) return json(400, { debug_info: { message: 'rupload sai' } }); h.da = true; return json(200, { success: true }); }
      const mSt = /^\/graph\/(igc\d+)$/.exec(p);
      if (mSt) return json(200, { status_code: igHop.get(mSt[1])?.da ? 'FINISHED' : 'IN_PROGRESS' });
      if (p === '/graph/ig-gia-1/media_publish') {
        if (lan429) { lan429 = false; return json(429, { error: { code: 4, message: 'Application request limit reached' } }, { 'Retry-After': '1' }); }
        const h = igHop.get(tham().get('creation_id') ?? '');
        if (!h?.da) return json(400, { error: { code: 9007, message: 'Media chưa sẵn sàng' } });
        const id = `igm${Date.now()}`;
        daDang.push({ nt: 'instagram', id, caption: h.caption });
        return json(200, { id });
      }
      const mPl = /^\/graph\/(igm\d+)$/.exec(p);
      if (mPl) return json(200, { permalink: `https://www.instagram.com/reel/${mPl[1]}/` });

      // ── TikTok ──
      if (p === '/tiktok/v2/post/publish/inbox/video/init/') {
        if (!auth()) return json(401, { error: { code: 'access_token_invalid' } });
        const o = JSON.parse(than.toString()) as { source_info: { video_size: number } };
        const id = `v_inbox_${Date.now()}`;
        ttPhien.set(id, { tong: o.source_info.video_size, da: 0 });
        return json(200, { data: { publish_id: id, upload_url: `${goc}/tiktok/tai/${id}` }, error: { code: 'ok' } });
      }
      const mTt = /^\/tiktok\/tai\/(.+)$/.exec(p);
      if (mTt && req.method === 'PUT') { const s = ttPhien.get(mTt[1]); if (!s) return json(404, {}); s.da += than.length; res.writeHead(s.da >= s.tong ? 201 : 206); return res.end(); }
      if (p === '/tiktok/v2/post/publish/status/fetch/') {
        const id = (JSON.parse(than.toString()) as { publish_id: string }).publish_id;
        const s = ttPhien.get(id);
        if (s && s.da >= s.tong && !daDang.some((x) => x.id === id)) daDang.push({ nt: 'tiktok', id, co: s.da });
        return json(200, { data: { status: s && s.da >= s.tong ? 'SEND_TO_USER_INBOX' : 'PROCESSING_UPLOAD' }, error: { code: 'ok' } });
      }

      if (p === '/__gia/da-dang') return json(200, daDang);
      json(404, { error: 'không có tuyến giả' });
    });
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const ad = server.address();
  goc = `http://127.0.0.1:${typeof ad === 'object' && ad ? ad.port : 0}`;
  console.log(`[mock] nền tảng giả (YouTube/Meta/TikTok) ở ${goc}`);
  return { goc, dong: () => server.close() };
}

/** Tuyến giả cho cuongthai.com (`/api/v1/long-tieng/dang-bai/*`) — gắn vào máy chủ giả của API (mayChuGia). */
const baiCt: Array<Record<string, unknown>> = [];
export function xuLyCuongThaiGia(duong: string, phuongThuc: string, body: Record<string, unknown>, host: string, gui: (ma: number, du?: unknown) => void): boolean {
  if (duong === '/dang-bai/tai-len' && phuongThuc === 'POST') {
    const loai = body.loai === 'anh' ? 'image' : 'video';
    const khoa = `${loai}/long-tieng-dang-bai/1/${randomUUID()}.${loai === 'image' ? 'jpg' : 'mp4'}`;
    gui(200, { url: `http://${host}/__tai-len/${encodeURIComponent(khoa)}`, khoa, het: Date.now() + 3600_000 });
    return true;
  }
  if (duong === '/dang-bai/bai' && phuongThuc === 'POST') {
    const id = baiCt.length + 1;
    baiCt.push({ id, ...body });
    gui(201, { id, link: `https://gia.invalid/feed?post=${id}` });
    return true;
  }
  if (duong === '/dang-bai/bai' && phuongThuc === 'GET') { gui(200, baiCt); return true; }
  return false;
}
