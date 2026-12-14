/**
 * Dựng đối số ffmpeg cho bản xuất — hàm thuần, có test. Main chỉ việc chạy.
 *
 * Đồ thị lọc:
 *   [video] scale → (overlay luồng ảnh phủ từ concat demuxer, thời gian NGUỒN) → split → trim từng đoạn giữ
 *   [âm]    volume → asplit → atrim từng đoạn giữ
 *   → concat (n đoạn) → format=yuv420p
 * `-ss <bu>` trước mọi đầu vào để khỏi giải mã cả phần đầu video khi chỉ giữ đoạn sau; mọi mốc trừ đi `bu`.
 */
import type { Doan } from './duAn';

export interface ThamSoXuat {
  video: string;
  /** Tệp lấy âm thanh (có thể chính là `video`); null = bản xuất không tiếng. */
  amThanh: string | null;
  amLuong: number;
  /** Đoạn NGUỒN giữ lại (đã gộp, tăng dần). */
  giu: Doan[];
  rong: number;
  cao: number;
  /** Cách đưa nguồn vào khung ra: co giãn thẳng (cùng tỉ lệ), cắt một vùng, hoặc thu vừa trên nền mờ. */
  vua: { kieu: 'gian' } | { kieu: 'cat'; x: number; y: number; rong: number; cao: number } | { kieu: 'nen-mo' };
  /** Danh sách concat của luồng ảnh phủ (bắt đầu tại giu[0].a); null = không phủ gì. */
  dsPhu: string | null;
  /** Phụ đề mềm kèm theo (đã đổi thời gian theo bản xuất). */
  phuDeMem: Array<{ duongDan: string; ngonNgu: string; ten: string }>;
  maHoa: 'h264_videotoolbox' | 'libx264';
  chatLuong: '720p' | '1080p';
  ra: string;
}

const s3 = (n: number) => String(Math.round(n * 1000) / 1000);

export function dungLenhXuat(t: ThamSoXuat): string[] {
  if (!t.giu.length) throw new Error('Không còn đoạn nào để xuất — kiểm lại cắt đầu/cuối và các đoạn cắt bỏ.');
  const bu = Math.max(0, t.giu[0].a);
  const args: string[] = ['-hide_banner', '-nostdin', '-y', '-v', 'error', '-progress', 'pipe:1', '-nostats'];
  args.push('-ss', s3(bu), '-i', t.video);
  let iAm = -1;
  if (t.amThanh) {
    if (t.amThanh === t.video) iAm = 0;
    else { args.push('-ss', s3(bu), '-i', t.amThanh); iAm = 1; }
  }
  let iPhu = -1;
  if (t.dsPhu) {
    iPhu = iAm === 1 ? 2 : 1;
    args.push('-f', 'concat', '-safe', '0', '-i', t.dsPhu);
  }
  const iSrt0 = 1 + (iAm === 1 ? 1 : 0) + (iPhu >= 0 ? 1 : 0);
  for (const p of t.phuDeMem) args.push('-i', p.duongDan);

  const n = t.giu.length;
  const loc: string[] = [];
  const W = t.rong;
  const H = t.cao;
  if (t.vua.kieu === 'cat') {
    loc.push(`[0:v]crop=${t.vua.rong}:${t.vua.cao}:${t.vua.x}:${t.vua.y},scale=${W}:${H}:flags=lanczos,setsar=1[nen]`);
  } else if (t.vua.kieu === 'nen-mo') {
    loc.push(`[0:v]split=2[mo0][ro0]`);
    loc.push(`[mo0]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=24:2,eq=brightness=-0.08[mo]`);
    loc.push(`[ro0]scale=${W}:${H}:force_original_aspect_ratio=decrease:flags=lanczos[ro]`);
    loc.push(`[mo][ro]overlay=(W-w)/2:(H-h)/2,setsar=1[nen]`);
  } else {
    loc.push(`[0:v]scale=${W}:${H}:flags=lanczos,setsar=1[nen]`);
  }
  let vao = '[nen]';
  if (iPhu >= 0) {
    loc.push(`[${iPhu}:v]format=rgba,scale=${t.rong}:${t.cao}[phu]`);
    loc.push(`[nen][phu]overlay=0:0:eof_action=pass:format=auto[ghep]`);
    vao = '[ghep]';
  }
  if (n > 1) loc.push(`${vao}split=${n}${t.giu.map((_, i) => `[v${i}]`).join('')}`);
  t.giu.forEach((d, i) => {
    loc.push(`${n > 1 ? `[v${i}]` : vao}trim=start=${s3(d.a - bu)}:end=${s3(d.b - bu)},setpts=PTS-STARTPTS[tv${i}]`);
  });
  if (iAm >= 0) {
    loc.push(`[${iAm}:a]volume=${s3(t.amLuong)},aresample=async=1${n > 1 ? `,asplit=${n}${t.giu.map((_, i) => `[a${i}]`).join('')}` : '[a0]'}`);
    t.giu.forEach((d, i) => loc.push(`[a${i}]atrim=start=${s3(d.a - bu)}:end=${s3(d.b - bu)},asetpts=PTS-STARTPTS[ta${i}]`));
  }
  const vaoConcat = t.giu.map((_, i) => `[tv${i}]${iAm >= 0 ? `[ta${i}]` : ''}`).join('');
  loc.push(`${vaoConcat}concat=n=${n}:v=1:a=${iAm >= 0 ? 1 : 0}[vc]${iAm >= 0 ? '[ac]' : ''}`);
  loc.push('[vc]format=yuv420p[vra]');
  args.push('-filter_complex', loc.join(';'));
  args.push('-map', '[vra]');
  if (iAm >= 0) args.push('-map', '[ac]');
  t.phuDeMem.forEach((_, i) => args.push('-map', `${iSrt0 + i}:s`));

  if (t.maHoa === 'h264_videotoolbox') {
    args.push('-c:v', 'h264_videotoolbox', '-b:v', t.chatLuong === '720p' ? '5M' : '10M', '-profile:v', 'high');
  } else {
    args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', t.chatLuong === '720p' ? '21' : '19');
  }
  if (iAm >= 0) args.push('-c:a', 'aac', '-b:a', '192k');
  if (t.phuDeMem.length) {
    args.push('-c:s', 'mov_text');
    t.phuDeMem.forEach((p, i) => args.push(`-metadata:s:s:${i}`, `language=${p.ngonNgu}`, `-metadata:s:s:${i}`, `title=${p.ten}`));
  }
  args.push('-movflags', '+faststart', '-f', 'mp4', t.ra);
  return args;
}

/** Dòng concat cho luồng ảnh phủ. Mục cuối lặp lại (concat demuxer bỏ qua `duration` của tệp cuối). */
export function vietDsPhu(ds: Array<{ tep: string; dai: number }>): string {
  const dong = ['ffconcat version 1.0'];
  const q = (p: string) => `'${p.replace(/'/g, "'\\''")}'`;
  for (const d of ds) dong.push(`file ${q(d.tep)}`, `duration ${s3(Math.max(0.001, d.dai))}`);
  if (ds.length) dong.push(`file ${q(ds[ds.length - 1].tep)}`);
  return `${dong.join('\n')}\n`;
}

/** `out_time_us=12345678` (dòng -progress) ⇒ giây; null nếu không phải dòng thời gian. */
export function docTienDo(dong: string): number | null {
  const m = /^out_time_(?:us|ms)=(\d+)/.exec(dong.trim());
  return m ? Number(m[1]) / 1e6 : null;
}

/** Đọc thời lượng, kích thước, codec hình, có luồng tiếng không — từ stderr của `ffmpeg -i <tệp>`. */
export function docDacTinh(stderr: string): { thoiLuong: number | null; rong: number | null; cao: number | null; codec: string | null; coAm: boolean } {
  const d = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(stderr);
  const k = /Stream #\d+:\d+[^\n]*Video:[^\n]*?\b(\d{2,5})x(\d{2,5})\b/.exec(stderr);
  const c = /Stream #\d+:\d+[^\n]*Video:\s*([a-z0-9_]+)/i.exec(stderr);
  return {
    thoiLuong: d ? Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]) : null,
    rong: k ? Number(k[1]) : null,
    cao: k ? Number(k[2]) : null,
    codec: c ? c[1].toLowerCase() : null,
    coAm: /Stream #\d+:\d+[^\n]*Audio:/.test(stderr),
  };
}
