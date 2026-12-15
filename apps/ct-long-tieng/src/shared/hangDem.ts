/**
 * HÀNG ĐỢI DỰNG ĐÊM + EX HẰNG NGÀY — phần THUẦN (không fs, không Electron): cấu hình, plist launchd, chọn đoạn Reel /
 * TikTok từ bản chép lời, báo cáo .md/.html. Main (`src/main/hangDem.ts`) lo tệp, launchctl, Whisper, cửa sổ ẩn.
 *
 * Thư mục: `~/Movies/CT-Studio/vao` (thả video) ⇒ `~/Movies/CT-Studio/ra/<ngày>/` (bản dựng nháp + bao-cao.md/html);
 * EX hằng ngày ⇒ `~/Movies/CT-Studio/ex-hang-ngay/<ngày>/<tên>/` (4 sản phẩm).
 */
import type { CauTg } from './duAn';
import { MAU_DU_AN, type MaMauDuAn } from './mauDuAn';
import { PRESET_XUAT, type MaPreset } from './presetXuat';

export interface CauHinhHangDem {
  /** Giờ chạy hằng ngày (launchd StartCalendarInterval). */
  gio: number;
  phut: number;
  /** Mẫu dự án áp cho mỗi video; 'theo-brand' = mẫu mặc định trong brand kit. */
  mau: MaMauDuAn | 'theo-brand';
  preset: MaPreset[];
  /** Áp brand kit sau mẫu. */
  brand: boolean;
  /** Số luồng ffmpeg khi chạy nền (không giành máy). */
  luong: number;
}

export const HANG_DEM_MAC_DINH: CauHinhHangDem = { gio: 1, phut: 0, mau: 'theo-brand', preset: ['reels'], brand: true, luong: 2 };

export function chuanHoaHangDem(v: unknown, cu: CauHinhHangDem = HANG_DEM_MAC_DINH): CauHinhHangDem {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const nguyen = (x: unknown, md: number, a: number, b: number) => (typeof x === 'number' && Number.isInteger(x) ? Math.min(b, Math.max(a, x)) : md);
  const preset = Array.isArray(o.preset) ? [...new Set(o.preset.filter((x): x is MaPreset => typeof x === 'string' && x in PRESET_XUAT))].slice(0, 5) : cu.preset;
  return {
    gio: nguyen(o.gio, cu.gio, 0, 23),
    phut: nguyen(o.phut, cu.phut, 0, 59),
    mau: o.mau === 'theo-brand' || (typeof o.mau === 'string' && o.mau in MAU_DU_AN) ? o.mau as CauHinhHangDem['mau'] : cu.mau,
    preset: preset.length ? preset : cu.preset,
    brand: typeof o.brand === 'boolean' ? o.brand : cu.brand,
    luong: nguyen(o.luong, cu.luong, 1, 8),
  };
}

export const NHAN_LAUNCHD = 'com.cuongthai.ctstudio.hang-dem';

const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * LaunchAgent: chạy `lenh` lúc gio:phut mỗi ngày, ưu tiên NỀN (ProcessType Background ⇒ QoS nền, chỉ nhân tiết kiệm
 * điện; LowPriorityIO; Nice 15). Không RunAtLoad — bật công tắc không tự chạy ngay.
 */
export function taoPlist(o: { nhan: string; lenh: string[]; moiTruong?: Record<string, string>; gio: number; phut: number; nhatKy: string }): string {
  const mt = Object.entries(o.moiTruong ?? {});
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
    '<plist version="1.0">',
    '<dict>',
    `  <key>Label</key><string>${xml(o.nhan)}</string>`,
    '  <key>ProgramArguments</key>',
    '  <array>',
    ...o.lenh.map((x) => `    <string>${xml(x)}</string>`),
    '  </array>',
    ...(mt.length ? ['  <key>EnvironmentVariables</key>', '  <dict>', ...mt.map(([k, v]) => `    <key>${xml(k)}</key><string>${xml(v)}</string>`), '  </dict>'] : []),
    '  <key>StartCalendarInterval</key>',
    `  <dict><key>Hour</key><integer>${o.gio}</integer><key>Minute</key><integer>${o.phut}</integer></dict>`,
    '  <key>RunAtLoad</key><false/>',
    '  <key>ProcessType</key><string>Background</string>',
    '  <key>LowPriorityIO</key><true/>',
    '  <key>LowPriorityBackgroundIO</key><true/>',
    '  <key>Nice</key><integer>15</integer>',
    `  <key>StandardOutPath</key><string>${xml(o.nhatKy)}</string>`,
    `  <key>StandardErrorPath</key><string>${xml(o.nhatKy)}</string>`,
    '</dict>',
    '</plist>',
    '',
  ].join('\n');
}

/** Ngày theo giờ máy: YYYY-MM-DD. */
export function tenNgay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Tệp trong `vao` mà hàng đêm nhận (giống đuôi nhập thư viện). */
export const laVideoVao = (ten: string): boolean => !ten.startsWith('.') && /\.(mp4|mov|m4v|webm|mkv)$/i.test(ten);

/** Tên an toàn làm thư mục/tệp. */
export const tenAnToan = (s: string): string => s.replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'video';

// ── EX hằng ngày: một buổi quay ⇒ 4 sản phẩm (đúng LICH-QUAY.md / PHIEU-QUAY.md) ──

export type MaSanPhamEx = 'ex' | 'youtube' | 'reel' | 'tiktok';
export interface SanPhamEx { ma: MaSanPhamEx; thuMuc: string; ten: string; mau?: MaMauDuAn; preset?: MaPreset }

export const SAN_PHAM_EX: SanPhamEx[] = [
  { ma: 'ex', thuMuc: '1-ex-chuong', ten: 'Video EX gắn vào bài của chương (16:9, lower third, phụ đề mềm)', mau: 'bai-giang', preset: 'youtube' },
  { ma: 'youtube', thuMuc: '2-youtube-en', ten: 'YouTube toàn tiếng Anh (dung.sh: intro/outro/watermark, phụ đề EN, .srt, thumbnail, mô tả)' },
  { ma: 'reel', thuMuc: '3-reel-facebook', ten: 'Reel Facebook — câu mở 40–60 s (9:16, phụ đề động)', mau: 'reel-ex', preset: 'reels' },
  { ma: 'tiktok', thuMuc: '4-tiktok', ten: 'TikTok — đoạn lỗi cố ý 20–40 s (9:16, phụ đề động)', mau: 'reel-ex', preset: 'tiktok' },
];

export interface DoanEx { a: number; b: number; ly: string }

/** Câu báo hiệu đoạn "lỗi cố ý" của phiếu quay (EN + VI). */
// Từ tiếng Việt phải đứng riêng: "hỏng" nằm trong "mô phỏng", "sai" trong "saigon" (đo thật: chọn nhầm câu "phần cứng được mô phỏng").
const TU_LOI = /\b(mistake|wrong|error|oops|leak(ed|ing)?|bug|fail(ed|s)?|don'?t do this|on purpose|ambiguous|unknown)\b|(?<![\p{L}\p{M}])(lỗi|sai|cố ý|nhầm|hỏng)(?![\p{L}\p{M}])/iu;

const tron = (n: number) => Math.round(n * 100) / 100;

/** Gom câu từ chỉ số i tới khi đủ `toiThieu` giây (dừng ở cuối câu), không quá `toiDa`. */
function gom(ds: CauTg[], i: number, tong: number, toiThieu: number, toiDa: number): { a: number; b: number } {
  const a = Math.max(0, ds[i].batDau - 0.3);
  let b = Math.min(tong, ds[i].ketThuc + 0.3);
  for (let j = i + 1; j < ds.length; j += 1) {
    if (b - a >= toiThieu) break;
    if (ds[j].ketThuc + 0.3 - a > toiDa) break;
    b = Math.min(tong, ds[j].ketThuc + 0.3);
  }
  if (b - a > toiDa) b = a + toiDa;
  return { a: tron(a), b: tron(b) };
}

/**
 * Chọn đoạn (giây NGUỒN) cho Reel (câu mở 40–60 s) và TikTok (đoạn lỗi cố ý 20–40 s) từ bản chép lời.
 * Không có câu ⇒ cắt theo thời gian. Video ngắn hơn mức tối thiểu ⇒ lấy cả video.
 */
export function chonDoanEx(cau: CauTg[], tong: number): { reel: DoanEx; tiktok: DoanEx } {
  const ds = cau.filter((c) => c.ketThuc > c.batDau && c.batDau < tong).sort((p, q) => p.batDau - q.batDau);
  if (!ds.length || tong <= 0) {
    return {
      reel: { a: 0, b: tron(Math.min(tong, 60)), ly: 'chưa có bản chép lời — 60 giây đầu' },
      tiktok: { a: tron(Math.max(0, Math.min(tong, 60) - 40)), b: tron(Math.min(tong, Math.max(40, Math.min(tong, 60)))), ly: 'chưa có bản chép lời — theo thời gian' },
    };
  }
  const r = gom(ds, 0, tong, 40, 60);
  const reel = { ...r, ly: r.b - r.a >= 40 ? 'câu mở (40–60 s)' : 'câu mở — video ngắn, lấy tới hết phần nói' };
  const ung = ds.map((c, i) => ({ c, i })).filter((x) => TU_LOI.test(x.c.chu));
  const ngoai = ung.find((x) => x.c.batDau >= reel.b - 1) ?? ung[0];
  let i = ngoai ? ngoai.i : ds.findIndex((c) => c.batDau >= reel.b);
  const trich = (c: string) => { const x = c.trim().replace(/\s+/g, ' '); return x.length <= 60 ? x : `${x.slice(0, 60).replace(/\s+\S*$/, '')}…`; };
  let ly = ngoai ? `đoạn lỗi cố ý: "${trich(ngoai.c.chu)}"` : 'đoạn kế sau câu mở';
  if (i < 0) { i = 0; ly = 'video ngắn — lấy từ đầu'; }
  let t = gom(ds, i, tong, 20, 40);
  // Chưa đủ 20 s ⇒ lùi thêm câu phía trước (vẫn ≤ 40 s).
  for (let j = i - 1; j >= 0 && t.b - t.a < 20; j -= 1) {
    const a = Math.max(0, ds[j].batDau - 0.3);
    if (t.b - a > 40) break;
    t = { a: tron(a), b: t.b };
  }
  return { reel, tiktok: { ...t, ly } };
}

// ── Báo cáo ──

export interface DongBaoCao {
  ten: string;
  mucId?: string;
  /** Giây. */
  daiTruoc?: number;
  daiSau?: number;
  tep: string[];
  buoc: string[];
  loi: string[];
  giay: number;
}

const mmss = (s?: number) => (typeof s === 'number' && Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : '—');

export function baoCaoMd(tieuDe: string, ds: DongBaoCao[], ghiChu: string[] = []): string {
  const loi = ds.filter((x) => x.loi.length).length;
  const out = [`# ${tieuDe}`, '', `${ds.length} video · ${ds.length - loi} xong${loi ? ` · ${loi} có lỗi` : ''}.`, ''];
  for (const g of ghiChu) out.push(`> ${g}`);
  if (ghiChu.length) out.push('');
  if (ds.length) {
    out.push('| Video | Trước | Sau | Thời gian dựng | Kết quả |', '|---|---|---|---|---|');
    for (const x of ds) out.push(`| ${x.ten.replace(/\|/g, '/')} | ${mmss(x.daiTruoc)} | ${mmss(x.daiSau)} | ${Math.round(x.giay)} s | ${x.loi.length ? 'LỖI' : 'xong'} |`);
    out.push('');
  }
  for (const x of ds) {
    out.push(`## ${x.ten}`, '');
    if (x.mucId) out.push(`- Mục thư viện (mở trong app để chỉnh tiếp): \`${x.mucId}\``);
    out.push(`- Độ dài: ${mmss(x.daiTruoc)} → ${mmss(x.daiSau)}`);
    for (const b of x.buoc) out.push(`- ${b}`);
    for (const t of x.tep) out.push(`- Tệp: \`${t}\``);
    for (const l of x.loi) out.push(`- **Lỗi:** ${l}`);
    out.push('');
  }
  return out.join('\n');
}

const html = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Bản .html tự chứa (không tải gì từ mạng), đọc được ngay trên điện thoại. */
export function baoCaoHtml(tieuDe: string, ds: DongBaoCao[], ghiChu: string[] = []): string {
  const dong = ds.map((x) => `<tr><td>${html(x.ten)}</td><td>${mmss(x.daiTruoc)}</td><td>${mmss(x.daiSau)}</td><td>${Math.round(x.giay)} s</td><td class="${x.loi.length ? 'loi' : 'ok'}">${x.loi.length ? 'Lỗi' : 'Xong'}</td></tr>`).join('');
  const chiTiet = ds.map((x) => `<section><h2>${html(x.ten)}</h2><ul>${x.buoc.map((b) => `<li>${html(b)}</li>`).join('')}${x.tep.map((t) => `<li>Tệp: <code>${html(t)}</code></li>`).join('')}${x.loi.map((l) => `<li class="loi">Lỗi: ${html(l)}</li>`).join('')}</ul></section>`).join('');
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${html(tieuDe)}</title>
<style>body{font:15px/1.5 -apple-system,system-ui,sans-serif;background:#111113;color:#e3e3e6;max-width:900px;margin:24px auto;padding:0 16px}h1{font-size:22px}h2{font-size:17px;margin-top:24px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #36363b;padding:6px 8px;text-align:left}code{color:#9d9da5;word-break:break-all}.loi{color:#e5534b}.ok{color:#4cc48a}blockquote{color:#9d9da5;margin:0 0 8px}</style></head>
<body><h1>${html(tieuDe)}</h1>${ghiChu.map((g) => `<blockquote>${html(g)}</blockquote>`).join('')}<table><tr><th>Video</th><th>Trước</th><th>Sau</th><th>Dựng</th><th>Kết quả</th></tr>${dong}</table>${chiTiet}</body></html>
`;
}
