/**
 * Nhận ra LINK YouTube người dùng dán vào ô tìm nhạc (web + app desktop).
 *
 * Hàm thuần, không phụ thuộc gì — `frontend/src/lib/linkYouTube.ts` là bản chép
 * cho trình duyệt, và `frontend/src/lib/linkYouTube.test.ts` kiểm HAI bản ra
 * cùng kết quả trên cùng một bộ link (lệch nhau là web hiện "link video" mà máy
 * chủ lại tìm theo chữ ⇒ ra bài khác).
 */

function moUrl(q: string): URL | null {
  const s = q.trim();
  if (!s || /\s/.test(s)) return null;
  try {
    return new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
  } catch {
    return null;
  }
}

function hostYouTube(u: URL): string {
  return u.hostname.toLowerCase().replace(/^(www|m|music)\./, '');
}

/**
 * Lấy mã video (11 ký tự) từ một link YouTube bất kỳ:
 * watch?v=, youtu.be/, shorts/, live/, embed/, music.youtube.com, m.youtube.com,
 * kể cả đuôi `?si=…&t=…&list=…`. Không phải link video YouTube ⇒ null.
 */
export function layIdVideoYouTube(q: string): string | null {
  const u = moUrl(q);
  if (!u) return null;
  const host = hostYouTube(u);
  const hopLe = (id: string | null | undefined) => (id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null);
  if (host === 'youtu.be') return hopLe(u.pathname.split('/')[1]);
  if (host !== 'youtube.com' && host !== 'youtube-nocookie.com') return null;
  if (u.pathname === '/watch') return hopLe(u.searchParams.get('v'));
  const m = /^\/(?:shorts|live|embed|v)\/([^/?#]+)/.exec(u.pathname);
  return hopLe(m?.[1]);
}

/**
 * Mã danh sách phát từ link `youtube.com/playlist?list=…` (cả music./m.).
 * Link `watch?v=…&list=…` KHÔNG tính là danh sách — người dán đang xem ĐÚNG một
 * bài, nên trả null để nơi gọi lấy video (layIdVideoYouTube) như cũ.
 * Bỏ các "danh sách" tự sinh không mở được bằng API (RD… = mix, LL = đã thích, WL = xem sau).
 */
export function layIdPlaylistYouTube(q: string): string | null {
  const u = moUrl(q);
  if (!u) return null;
  const host = hostYouTube(u);
  if (host !== 'youtube.com') return null;
  if (u.pathname !== '/playlist') return null;
  const id = u.searchParams.get('list');
  if (!id || !/^[A-Za-z0-9_-]{10,64}$/.test(id)) return null;
  if (/^(RD|LL$|WL$)/.test(id)) return null;
  return id;
}
