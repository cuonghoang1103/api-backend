/**
 * Cloudflare R2 storage client.
 *
 * R2 is an S3-compatible object storage. We use the official AWS
 * SDK v3 (`@aws-sdk/client-s3`) with the R2 endpoint and a
 * couple of R2-specific tweaks:
 *   - region: "auto"  — R2 ignores the region; required by the SDK
 *   - forcePathStyle: false — R2 prefers virtual-hosted-style URLs
 *
 * The client is created lazily on first use so the app can still
 * boot in environments that don't have R2 credentials (e.g. a
 * contributor's local dev box running only the test suite).
 *
 * Public URL vs signed URL:
 *   - Public bucket objects: served via the custom domain (e.g.
 *     `https://media.cuongthai.com/<key>`) through Cloudflare CDN.
 *     This is what we use for everything that is safe to expose
 *     (avatars, post images, lesson thumbnails, music). The CDN
 *     handles caching, range requests, and global edge delivery.
 *   - Signed URLs: used only for files that should not be world-
 *     readable (e.g. paid course documents behind an enrollment
 *     check). Signed URLs are short-lived (5-10 minutes) and
 *     point at the R2 endpoint, not the CDN.
 */
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, DeleteObjectsCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config } from './env.js';
import { assertNotRealEndpointInTests, sandboxRequestHandler } from './storageSandbox.js';

let cachedClient: S3Client | null = null;

/**
 * Get the S3-compatible R2 client. Throws if R2 isn't configured
 * so callers can fail fast with a clear error instead of a vague
 * "fetch failed" later in the pipeline.
 */
export function getR2Client(): S3Client {
  if (!config.r2.enabled) {
    throw new Error(
      'Cloudflare R2 is not configured. Set R2_BUCKET_NAME, R2_ENDPOINT_URL, ' +
        'R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY in your environment.',
    );
  }
  if (cachedClient) return cachedClient;

  // Đợt 6 — sandbox: SDK vẫn dựng + ký request S3 như thật, nhưng requestHandler giả trả lời từ kho trong RAM /
  // thư mục tạm, không mở socket nào. MinIO (`endpoint`) thì là S3 thật nhưng cục bộ, path-style.
  if (config.r2.sandbox === 'memory' || config.r2.sandbox === 'dir') {
    cachedClient = new S3Client({
      region: 'auto',
      endpoint: config.r2.endpoint,
      credentials: { accessKeyId: config.r2.accessKeyId, secretAccessKey: config.r2.secretAccessKey },
      forcePathStyle: true,
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
      requestHandler: sandboxRequestHandler() as never,
    });
    return cachedClient;
  }
  if (config.r2.sandbox === 'endpoint') {
    cachedClient = new S3Client({
      region: config.r2.region, endpoint: config.r2.endpoint, forcePathStyle: true,
      credentials: { accessKeyId: config.r2.accessKeyId, secretAccessKey: config.r2.secretAccessKey },
    });
    return cachedClient;
  }
  // Chốt chặn cuối: tới đây là client trỏ bucket THẬT — trong lúc test thì không bao giờ được phép.
  assertNotRealEndpointInTests(config.r2.endpoint);

  cachedClient = new S3Client({
    region: config.r2.region,
    endpoint: config.r2.endpoint,
    // R2 credentials are long-lived API tokens, not the rotating
    // IAM keys that AWS uses. The SDK doesn't care; we just pass
    // them through.
    credentials: {
      accessKeyId: config.r2.accessKeyId,
      secretAccessKey: config.r2.secretAccessKey,
    },
    // R2 supports virtual-hosted-style for custom domains; path-
    // style breaks the SDK's URL signer for some operations.
    forcePathStyle: false,
    // 01/11/2026: từ AWS SDK 3.729 mặc định là 'WHEN_SUPPORTED' ⇒ mọi URL ký sẵn PUT
    // (getSignedUploadUrl, hub.routes) mang `x-amz-checksum-crc32=AAAAAA==` — checksum
    // của body RỖNG (đo bằng getSignedUrl, không gọi mạng). Nhà cung cấp kiểm checksum
    // sẽ từ chối mọi tệp thật. Đặt như client sandbox ở trên: chỉ tính khi API bắt buộc.
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
  });

  return cachedClient;
}

/**
 * Upload a buffer to R2 under `key`. Returns the public URL the
 * file can be fetched from (via the CDN, not the R2 endpoint).
 *
 * `contentType` MUST be the proper MIME type. The CDN relies on
 * it for Content-Type negotiation, and browsers will reject
 * <audio>/<video> tags with the wrong type.
 *
 * `cacheControl` is forwarded to the CDN so we can tune cache
 * lifetimes per content type (e.g. 1 year for immutable images,
 * 1 hour for the audio streaming endpoints).
 *
 * `contentDisposition` (tuỳ chọn) được R2 lưu cùng object và trả lại ở mọi
 * lượt GET qua tên miền công khai — `attachment; …` buộc trình duyệt TẢI VỀ
 * thay vì hiển thị (tệp đính kèm Messenger, xem `chatAttachmentPolicy.ts`).
 */
export async function putObject(
  key: string,
  body: Buffer,
  contentType: string,
  cacheControl: string = 'public, max-age=31536000, immutable',
  contentDisposition?: string,
): Promise<{ key: string; url: string; etag?: string }> {
  const client = getR2Client();
  const cmd = new PutObjectCommand({
    Bucket: config.r2.bucketName,
    Key: key,
    Body: body,
    ContentType: contentType,
    CacheControl: cacheControl,
    ...(contentDisposition ? { ContentDisposition: contentDisposition } : {}),
  });
  const res = await client.send(cmd);
  return {
    key,
    url: buildPublicUrl(key),
    etag: res.ETag,
  };
}

/**
 * Presigned PUT URL — lets the browser upload a large file DIRECTLY to R2
 * (r2.cloudflarestorage.com), bypassing the API server and the Cloudflare
 * proxy's 100MB request-body limit. The signature pins bucket + key +
 * content type + deadline; the URL is only valid for `expiresInSeconds`.
 *
 * SECURITY: `signableHeaders` is what actually pins the content type.
 * Without it SigV4 signs only `host` (X-Amz-SignedHeaders: host), and the
 * `ContentType` passed to PutObjectCommand degrades to a mere DEFAULT — a
 * client can take the signed URL and PUT `Content-Type: text/html`, which
 * R2 stores and later serves as HTML from media.cuongthai.com (stored XSS
 * on the media domain). Verified against a real S3 endpoint: with `host`
 * only, a text/html PUT returns 200 and the object comes back
 * `content-type: text/html`; with content-type signed it returns 403.
 *
 * The browser side (`filesApi.uploadVideoDirect` in frontend/src/lib/api.ts)
 * already sends exactly this header — `xhr.setRequestHeader('Content-Type',
 * file.type)` with the same `file.type` it passed to /presign-r2 — so the
 * signature matches. Any new caller MUST send the identical value or the
 * PUT will 403.
 *
 * NOTE: the R2 bucket needs a CORS rule allowing PUT from the site origin
 * for this to work from a browser.
 */
export async function getSignedUploadUrl(
  key: string,
  contentType: string,
  expiresInSeconds: number = 3600,
): Promise<string> {
  const client = getR2Client();
  const cmd = new PutObjectCommand({
    Bucket: config.r2.bucketName,
    Key: key,
    ContentType: contentType,
  });
  return sandboxReachable(key, await getSignedUrl(client, cmd, {
    expiresIn: expiresInSeconds,
    signableHeaders: new Set(['content-type']),
  }));
}

/**
 * HEAD an object — returns size/contentType, or null when it doesn't exist.
 * Used to verify a presigned direct upload actually landed before we hand
 * the public URL back to the client.
 */
export async function headObject(
  key: string,
): Promise<{ size: number; contentType: string } | null> {
  const client = getR2Client();
  try {
    const res = await client.send(
      new HeadObjectCommand({ Bucket: config.r2.bucketName, Key: key }),
    );
    return {
      size: typeof res.ContentLength === 'number' ? res.ContentLength : 0,
      contentType: res.ContentType || 'application/octet-stream',
    };
  } catch {
    return null;
  }
}

/**
 * Read a (small) object as UTF-8 text. Returns null when the object is missing,
 * unreadable or larger than `maxBytes` — callers treat that as "no text", never as an error.
 */
export async function getObjectText(key: string, maxBytes = 512 * 1024): Promise<string | null> {
  const client = getR2Client();
  try {
    const res = await client.send(new GetObjectCommand({ Bucket: config.r2.bucketName, Key: key }));
    if (typeof res.ContentLength === 'number' && res.ContentLength > maxBytes) return null;
    const text = await res.Body?.transformToString('utf-8');
    return text ?? null;
  } catch {
    return null;
  }
}

/**
 * Đọc một object dạng NHỊ PHÂN (ảnh xem trước Vở cho link chỉ-xem / PDF cả cuốn).
 * `null` khi thiếu, lỗi hoặc lớn hơn `maxBytes` — người gọi coi như "không có ảnh".
 */
export async function getObjectBytes(key: string, maxBytes = 4 * 1024 * 1024): Promise<Buffer | null> {
  if (!config.r2.enabled) return null;
  const client = getR2Client();
  try {
    const res = await client.send(new GetObjectCommand({ Bucket: config.r2.bucketName, Key: key }));
    if (typeof res.ContentLength === 'number' && res.ContentLength > maxBytes) return null;
    const bytes = await res.Body?.transformToByteArray();
    if (!bytes || bytes.byteLength > maxBytes) return null;
    return Buffer.from(bytes);
  } catch {
    return null;
  }
}

/**
 * Delete a single object. We don't throw on `NoSuchKey` — the
 * desired end state ("object doesn't exist") is already met, and
 * a missing file shouldn't break the parent operation (e.g. a
 * user deleting a post that already lost its cover image).
 */
export async function deleteObject(key: string): Promise<void> {
  if (!config.r2.enabled) return;
  const client = getR2Client();
  const cmd = new DeleteObjectCommand({
    Bucket: config.r2.bucketName,
    Key: key,
  });
  await client.send(cmd);
}

/**
 * Delete a batch of objects in one round-trip. Used by the
 * "delete a post and all its attachments" cleanup so we don't
 * burn 30 sequential DELETE calls.
 */
export async function deleteObjects(keys: string[]): Promise<void> {
  if (!config.r2.enabled || keys.length === 0) return;
  const client = getR2Client();
  // R2's batch delete is capped at 1000 keys per call. For our
  // workloads (a post rarely has more than 20 attachments) this
  // is plenty, but we chunk defensively in case someone bulk-
  // deletes a course with hundreds of documents.
  const chunks: string[][] = [];
  for (let i = 0; i < keys.length; i += 1000) {
    chunks.push(keys.slice(i, i + 1000));
  }
  for (const chunk of chunks) {
    const cmd = new DeleteObjectsCommand({
      Bucket: config.r2.bucketName,
      Delete: {
        Objects: chunk.map((k) => ({ Key: k })),
        Quiet: true,
      },
    });
    // 14/11/2026: DeleteObjects trả HTTP 200 kể cả khi MỘT SỐ key xoá hỏng
    // (AccessDenied, InternalError…) — lỗi nằm trong `Errors` của body. Trước
    // đây không đọc ⇒ xoá hỏng một phần trôi qua im lặng, tệp mồ côi nằm lại.
    const res = await client.send(cmd);
    const loi = res.Errors ?? [];
    if (loi.length) {
      console.warn(
        `[r2] deleteObjects: ${loi.length}/${chunk.length} key xoá hỏng — ` +
          loi.slice(0, 5).map((e) => `${e.Key} (${e.Code})`).join(', '),
      );
    }
  }
}

/**
 * Check whether an object exists. Returns false on any error
 * (including 404) so callers can treat "file not there" as
 * "nothing to clean up" without try/catch noise.
 */
export async function objectExists(key: string): Promise<boolean> {
  if (!config.r2.enabled) return false;
  const client = getR2Client();
  try {
    await client.send(
      new HeadObjectCommand({
        Bucket: config.r2.bucketName,
        Key: key,
      }),
    );
    return true;
  } catch (err: any) {
    // 404 = không có tệp (bình thường). Lỗi khác (sai khoá 403, mạng…) vẫn
    // trả false như cũ để người gọi không vỡ, nhưng ghi lại — trước 14/11
    // sai khoá trông y hệt "chưa có tệp".
    const ma = err?.$metadata?.httpStatusCode;
    if (ma !== 404 && err?.name !== 'NotFound') {
      console.warn(`[r2] objectExists(${key}): ${err?.name ?? 'lỗi'} ${ma ?? ''} — coi như không có tệp`);
    }
    return false;
  }
}

/**
 * Generate a short-lived signed URL for private content. Used by
 * the course document download endpoint, which gates the file on
 * enrollment BEFORE handing the user a time-limited URL.
 *
 * Default TTL is 5 minutes — long enough for the user to click
 * "Download" without the URL expiring, short enough that a leaked
 * link is useless.
 */
export async function getSignedDownloadUrl(
  key: string,
  expiresInSeconds: number = 300,
  filename?: string,
): Promise<string> {
  const client = getR2Client();
  const cmd = new GetObjectCommand({
    Bucket: config.r2.bucketName,
    Key: key,
    ...(filename
      ? {
          ResponseContentDisposition: `attachment; filename="${filename.replace(/[^\w.-]/g, '_')}"`,
        }
      : {}),
  });
  return sandboxReachable(key, await getSignedUrl(client, cmd, { expiresIn: expiresInSeconds }));
}

/**
 * URL GET ký sẵn, tải về dưới TÊN TIẾNG VIỆT GIỮ NGUYÊN (CT Lồng Tiếng, 18/11/2026).
 *
 * `getSignedDownloadUrl` thay mọi ký tự ngoài [\w.-] bằng `_` ⇒ "Bài 1 [VI].mp4" thành "B_i_1__VI_.mp4". Ở đây
 * gửi cả `filename` (ASCII bỏ dấu, cho trình duyệt cũ) lẫn `filename*=UTF-8''…` (RFC 5987/6266, trình duyệt nay
 * đều ưu tiên cái này).
 */
export async function getSignedAttachmentUrl(
  key: string,
  filename: string,
  expiresInSeconds: number = 3600,
): Promise<string> {
  const ascii = filename
    .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .replace(/[^\w .()[\]+-]/g, '_').trim() || 'tep';
  const utf8 = encodeURIComponent(filename).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  const client = getR2Client();
  const cmd = new GetObjectCommand({
    Bucket: config.r2.bucketName,
    Key: key,
    ResponseContentDisposition: `attachment; filename="${ascii}"; filename*=UTF-8''${utf8}`,
  });
  return sandboxReachable(key, await getSignedUrl(client, cmd, { expiresIn: expiresInSeconds }));
}

/**
 * URL GET CÓ CHỮ KÝ cho nội dung RIÊNG TƯ của người dùng (Vở: nét, ảnh xem
 * trước, nền — 23/10/2026), thay cho `buildPublicUrl` (CDN công khai).
 *
 * Ký theo CỬA SỔ thời gian cố định (`signingDate` làm tròn xuống mốc 30 phút,
 * sống 90 phút ⇒ mọi URL trả ra còn hạn ÍT NHẤT 60 phút): trong cùng một cửa
 * sổ, cùng một khoá ra CÙNG một URL ⇒ trình duyệt/app cache được ảnh thay vì
 * tải lại mỗi lần mở trang (URL ký mới mỗi lượt là mỗi lượt một tệp "mới").
 * Ký là phép tính cục bộ, không gọi mạng.
 */
export async function getSignedReadUrl(key: string, now: Date = new Date()): Promise<string> {
  const CUA_SO_MS = 30 * 60_000;
  const signingDate = new Date(Math.floor(now.getTime() / CUA_SO_MS) * CUA_SO_MS);
  const client = getR2Client();
  const cmd = new GetObjectCommand({ Bucket: config.r2.bucketName, Key: key });
  return sandboxReachable(key, await getSignedUrl(client, cmd, { expiresIn: 90 * 60, signingDate }));
}

/**
 * Sandbox (đợt 6): ký URL vẫn chạy thật (thuần cục bộ, không gọi mạng) — chỉ đổi gốc `https://r2-sandbox.invalid/<bucket>/`
 * sang tuyến `/__r2-sandbox/` của backend local để trình duyệt mở/PUT được. Ngoài sandbox ⇒ giữ nguyên.
 */
function sandboxReachable(key: string, signed: string): string {
  if (config.r2.sandbox !== 'memory' && config.r2.sandbox !== 'dir') return signed;
  // Giữ nguyên đường dẫn ĐÃ MÃ HOÁ của URL ký (khoá có dấu cách/ký tự lạ) — chỉ thay gốc + bucket.
  const u = new URL(signed);
  const prefix = `/${encodeURIComponent(config.r2.bucketName)}/`;
  const path = u.pathname.startsWith(prefix) ? u.pathname.slice(prefix.length) : key.split('/').map(encodeURIComponent).join('/');
  return `${config.r2.publicUrl}/${path}${u.search}`;
}

/**
 * Build the public URL for a key. The CDN (Cloudflare in front
 * of R2) is what users hit — not the raw R2 endpoint — so we
 * always go through the configured public URL.
 *
 * Keys are stored as relative paths (e.g. `images/avatar/abc.jpg`).
 * We never encode the slash; doing so would break the CDN cache
 * key for nested prefixes.
 */
/**
 * Liệt kê object theo tiền tố khoá.
 *
 * Dùng để RÀ SOÁT, không dùng trong đường phục vụ người dùng: nó gọi nhiều
 * lượt mạng và bucket lớn thì tốn thời gian.
 *
 * ⚠️ PHẢI đi hết trang. `ListObjectsV2` trả tối đa 1000 khoá mỗi lượt; ai chỉ
 * đọc trang đầu sẽ tưởng bucket chỉ có 1000 object — và với một script đối
 * chiếu để XOÁ thì đó là kiểu sai tệ nhất: mọi object từ 1001 trở đi trông như
 * "không có trên R2", còn mọi object thật sự mồ côi ở các trang sau thì lọt lưới.
 */
export async function listObjects(
  prefix: string,
): Promise<Array<{ key: string; size: number; lastModified?: Date }>> {
  const client = getR2Client();
  const ra: Array<{ key: string; size: number; lastModified?: Date }> = [];
  let token: string | undefined;
  do {
    const res = await client.send(new ListObjectsV2Command({
      Bucket: config.r2.bucketName,
      Prefix: prefix,
      ContinuationToken: token,
    }));
    for (const o of res.Contents ?? []) {
      if (!o.Key) continue;
      ra.push({ key: o.Key, size: o.Size ?? 0, lastModified: o.LastModified });
    }
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token);
  return ra;
}

export function buildPublicUrl(key: string): string {
  const base = config.r2.publicUrl || '';
  // Defensive: strip any leading slash on the key so we don't
  // produce `//` in the URL.
  return `${base}/${key.replace(/^\/+/, '')}`;
}

/**
 * Extract the R2 key from a public URL. Used when the caller
 * gives us a URL (e.g. from a `coverImage` column) and we need
 * to delete the underlying object. Returns `null` if the URL
 * isn't one of ours (e.g. a YouTube thumbnail, an OAuth avatar).
 */
export function keyFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const base = config.r2.publicUrl;
  if (!base) return null;
  if (!url.startsWith(base + '/')) return null;
  // `?v=3` (đổi bản để khỏi dính bộ nhớ đệm) và `#t=…` không thuộc tên tệp: để lọt vào khoá thì link ký ra 404.
  return url.slice(base.length + 1).split(/[?#]/)[0] || null;
}

/**
 * Test that R2 is reachable. Called from the /health endpoint and
 * from the migration script before it starts uploading thousands
 * of files. Returns a plain `true`/`false` so callers don't have
 * to wrap it in try/catch.
 */
export async function pingR2(): Promise<boolean> {
  if (!config.r2.enabled) return false;
  try {
    const client = getR2Client();
    // HeadBucket is the cheapest "is the bucket there?" call.
    const { HeadBucketCommand } = await import('@aws-sdk/client-s3');
    await client.send(new HeadBucketCommand({ Bucket: config.r2.bucketName }));
    return true;
  } catch {
    return false;
  }
}
