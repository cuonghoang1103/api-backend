/** Ghi header + đổ luồng tiếng ra HTTP (200 cả tệp / 206 một khoảng). Dùng chung cho bài thư viện và nhạc bài viết. */
import type { Request, Response } from 'express';
import { logger } from '../../utils/logger.js';
import type { StreamResult } from '../music.service.js';

export function guiLuongNhac(req: Request, res: Response, kq: StreamResult, ten: string, coRange: boolean): void {
  res.status(coRange ? 206 : 200);
  res.set({
    'Content-Type': kq.contentType,
    'Content-Length': String(kq.contentLength),
    'Accept-Ranges': kq.acceptRanges,
    ...(coRange ? { 'Content-Range': kq.contentRange } : {}),
    // Link gắn với người nghe ⇒ chỉ trình duyệt của họ được giữ, và chỉ trong lúc vé còn sống.
    'Cache-Control': 'private, max-age=600',
    'Content-Disposition': `inline; filename="${encodeURIComponent(ten)}.mp3"`,
    'X-Accel-Buffering': 'no',
    'Access-Control-Expose-Headers': 'Content-Range,Accept-Ranges,Content-Length',
  });
  if (req.method === 'HEAD') { kq.stream.destroy(); res.end(); return; }
  kq.stream.on('error', (err: Error) => {
    logger.error('MusicStream stream error', { ten, error: err.message });
    if (!res.headersSent) res.status(500);
    if (!res.writableEnded) res.end();
  });
  req.on('close', () => kq.stream.destroy());
  kq.stream.pipe(res);
}
