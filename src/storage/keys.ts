/**
 * Centralised "where in the bucket does this file go?" logic.
 *
 * Putting every key prefix in one place means a refactor
 * (e.g. moving avatars to `users/<id>/avatar/` instead of
 * `images/avatar/`) is a one-line change. It also keeps the
 * bucket layout documented and reviewable.
 *
 * Key rules:
 *   - lowercase ASCII only, forward slashes for nesting
 *   - no leading slash (would produce `//` in public URLs)
 *   - no trailing slash
 *   - extension is preserved on the final segment
 *   - random suffix prevents collisions and makes enumeration
 *     harder
 */
import path from 'path';
import { randomBytes } from 'crypto';

const SAFE_RANDOM_BYTES = 6; // 12 hex chars, plenty for collision avoidance

function randomSuffix(): string {
  // 6 bytes = 12 hex chars. crypto.randomBytes is sync-block-cheap
  // and avoids the Math.random predictability footgun.
  return randomBytes(SAFE_RANDOM_BYTES).toString('hex');
}

/** Always use forward slashes in keys, regardless of host OS. */
function normalize(key: string): string {
  return key.replace(/\\/g, '/').replace(/^\/+/, '').replace(/(?<!\/)\/+$/, '');
}

/** Build a key under the given category. `originalName` is used
 *  to preserve the extension; the basename is replaced with a
 *  timestamp + random suffix to avoid collisions and obscure
 *  the original filename. */
export function buildKey(
  category: StorageCategory,
  originalName: string,
  options: { userId?: number; subPrefix?: string } = {},
): string {
  const ext = path.extname(originalName).toLowerCase().slice(0, 16) || '';
  const stamp = Date.now();
  const suffix = randomSuffix();
  const filename = `${stamp}-${suffix}${ext}`;
  const sub = options.subPrefix ? `${options.subPrefix}/` : '';
  // SECURITY: embed the uploader id as a `u<id>` path segment so
  // ownership can be verified later (e.g. the orphan-media cleanup
  // endpoint only deletes keys belonging to the caller). See
  // `keyBelongsToUser` in uploadService. Existing keys without the
  // segment keep working — only new uploads carry it.
  const owner =
    options.userId != null && Number.isInteger(options.userId)
      ? `u${options.userId}/`
      : '';
  return normalize(`${category}/${owner}${sub}${filename}`);
}

/**
 * Convert an HTTP file upload category to a bucket prefix. The
 * R2 layout follows the original local layout 1:1 so the
 * migration script can copy files with `cp -r` semantics.
 */
export type StorageCategory =
  | 'images/avatar'
  | 'images/cover'
  | 'images/post'
  | 'images/chat'
  | 'images/sticker'
  | 'images/project'
  | 'images/playlist-covers'
  | 'images/thumbnails'
  | 'audio/songs'
  | 'nhac-rieng'
  | 'audio/notifications'
  // Tiếng của tập podcast tự viết (Không gian): riêng tư, chỉ trả link ký có hạn.
  | 'audio/podcast'
  | 'video'
  | 'videos/lesson'
  | 'documents/lesson'
  | 'documents/chat'
  // Bản build firmware cho Maker Lab. Bo tải về qua HTTPS công khai —
  // đó là chủ ý: ESP32 không mang theo được khoá bí mật nào để xác
  // thực, và một bản .bin lộ ra không nguy hiểm (nó là mã, không phải
  // dữ liệu). Cái phải bảo vệ là tính TOÀN VẸN, và việc đó do SHA-256
  // trong manifest lo — bo từ chối nạp nếu băm không khớp.
  | 'firmware';

/** Helper for the audio path — pre-pends `songs/` per the spec. */
export function buildAudioKey(originalName: string, options: { userId?: number } = {}): string {
  const ext = path.extname(originalName).toLowerCase().slice(0, 16) || '.mp3';
  const stamp = Date.now();
  const suffix = randomSuffix();
  // 05/10/2026: có userId ⇒ thêm đoạn `u<id>/` để keyBelongsToUser nhận ra người rút/tải
  // bài — DELETE /music/tracks/:id/audio cho chính người đó gỡ bản R2 của mình.
  const u = Number.isInteger(options.userId) && (options.userId as number) > 0 ? `u${options.userId}/` : '';
  return normalize(`audio/songs/${u}${stamp}-${suffix}${ext}`);
}

/**
 * Khoá cho tệp của TRANG NHẠC (22/12/2026). Tách khỏi `audio/songs/` vì tiền tố đó còn chứa tiếng bài nghe ngoại ngữ, vốn
 * phải mở công khai. `nhac-rieng/` không chỗ nào trong web dùng link công khai ⇒ chủ máy chặn được cả tiền tố bằng một luật
 * Cloudflare, và 24 ký tự ngẫu nhiên khiến không đoán được đường dẫn kể cả khi chưa chặn.
 */
export function buildMusicKey(originalName: string, options: { userId?: number } = {}): string {
  const ext = path.extname(originalName).toLowerCase().slice(0, 16) || '.mp3';
  const u = Number.isInteger(options.userId) && (options.userId as number) > 0 ? `u${options.userId}/` : '';
  return normalize(`nhac-rieng/${u}${randomBytes(12).toString('hex')}${ext}`);
}

/** Helper for notification sounds — small files, fixed prefix. */
export function buildNotificationSoundKey(originalName: string): string {
  const ext = path.extname(originalName).toLowerCase().slice(0, 16) || '.mp3';
  const stamp = Date.now();
  const suffix = randomSuffix();
  return normalize(`audio/notifications/${stamp}-${suffix}${ext}`);
}

/** Helper for chat attachments — keeps the original extension. */
export function buildChatAttachmentKey(
  originalName: string,
  options: { userId?: number } = {},
): string {
  return buildKey('documents/chat', originalName, options);
}
