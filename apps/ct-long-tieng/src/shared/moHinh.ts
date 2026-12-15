/**
 * Trình quản lý MODEL AI chạy trên máy — danh sách dùng chung main ↔ renderer (main tải / kiểm / xoá ở `main/moHinh.ts`).
 *
 * Mỗi model: tệp tải từ nguồn CHÍNH THỨC, ghim đúng phiên bản (URL có mã commit khi là HuggingFace), kèm sha256 + số byte để
 * kiểm sau khi tải, giấy phép (tên + đường dẫn + văn bản / trích) hiện trong app, và gói Python (nếu cần) để chạy.
 * Cất ở `<dữ liệu app>/models/<id>/`. Không có gì tải ngầm: chỉ tải khi người dùng bấm đồng ý (hộp hỏi kèm dung lượng).
 *
 * THÊM MODEL MỚI (vd K3): tạo `src/shared/moHinh<Nhom>.ts` xuất `MoHinhAi[]`, rồi thêm MỘT dòng spread vào `DANH_SACH_MO_HINH`
 * bên dưới. `moHinh.test.ts` kiểm mọi mục (id hợp lệ, sha256 64 hex, byte > 0, URL https từ host được phép, có giấy phép).
 * Phía main: tính năng gọi `canMoHinh(id)` (không tải) ⇒ thiếu thì trả `{ thieuMoHinh: [id] }` cho renderer hỏi người dùng.
 */
import type { GoiAi } from './congCu';
import { MO_HINH_K3 } from './moHinhK3';

export interface TepMoHinh {
  /** Tên tệp trong `models/<id>/` (không chứa `/`). */
  ten: string;
  /** URL tải chính thức (https). HuggingFace: ghim mã commit `/resolve/<sha>/…`, KHÔNG dùng `main`. */
  url: string;
  sha256: string;
  byte: number;
  /** Giải nén sau khi tải (Python độc lập là .tar.gz). */
  giaiNen?: 'tar.gz';
}

export interface GiayPhepMoHinh {
  /** Tên SPDX / tên thường gọi: "Apache-2.0", "MIT"… */
  ten: string;
  url: string;
  /** Văn bản giấy phép (MIT ngắn thì đủ cả bài) hoặc trích đoạn thông báo chính thức. */
  vanBan: string;
}

export interface MoHinhAi {
  id: string;
  ten: string;
  /** Model này để làm gì trong app (một câu, tiếng Việt). */
  mucDich: string;
  /** Tác giả / chủ sở hữu model. */
  tacGia: string;
  /** Trang dự án chính thức. */
  trangNguon: string;
  tep: TepMoHinh[];
  giayPhep: GiayPhepMoHinh;
  /** Gói thư viện Python (congCuAi › GOI_AI) cần để CHẠY model; null = không cần Python. */
  goi: GoiAi | null;
  /** Phiên bản Python cần (chỉ để hiện). */
  python?: string;
  /** Chỉ chạy được trên nền tảng này (`darwin-arm64` = Mac chip Apple). */
  nenTang?: 'darwin-arm64';
  /** `python` = bản Python độc lập (không phải model) — dùng khi máy không có Python 3.10–3.13. */
  loai?: 'mo-hinh' | 'python';
  /** Dùng mặc định cho tính năng (vd SAM tiny); bản khác là tuỳ chọn. */
  macDinh?: boolean;
}

const APACHE_2 = (chu: string) => `Copyright ${chu}

Licensed under the Apache License, Version 2.0 (the "License"); you may not use this file except in compliance with the
License. You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under the License is distributed on an
"AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific
language governing permissions and limitations under the License.`;

const MIT = (chu: string) => `MIT License

Copyright (c) ${chu}

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy,
modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;

const SAM2_GOC = 'https://dl.fbaipublicfiles.com/segment_anything_2/092824/';
const GP_SAM2: GiayPhepMoHinh = {
  ten: 'Apache-2.0',
  url: 'https://github.com/facebookresearch/sam2/blob/main/LICENSE',
  vanBan: `${APACHE_2('(c) Meta Platforms, Inc. and affiliates.')}

SAM 2 model checkpoints, SAM 2 demo code and SAM 2 training code are licensed under Apache 2.0 (README của dự án).`,
};

/** Model lõi của app (J3 roto, chiều sâu, phụ đề, tách nhạc) + Python độc lập. */
const MO_HINH_LOI: MoHinhAi[] = [
  {
    id: 'sam2.1-tiny', ten: 'SAM 2.1 tiny', macDinh: true,
    mucDich: 'Roto AI: bấm vào một vật, mặt nạ bám vật suốt clip (làm mờ, tách nền, chữ chạy sau vật).',
    tacGia: 'Meta FAIR', trangNguon: 'https://github.com/facebookresearch/sam2',
    tep: [{ ten: 'sam2.1_hiera_tiny.pt', url: `${SAM2_GOC}sam2.1_hiera_tiny.pt`, sha256: '7402e0d864fa82708a20fbd15bc84245c2f26dff0eb43a4b5b93452deb34be69', byte: 156_008_466 }],
    giayPhep: GP_SAM2, goi: 'roto', python: '3.10–3.13',
  },
  {
    id: 'sam2.1-small', ten: 'SAM 2.1 small',
    mucDich: 'Roto AI bản kỹ hơn (chậm hơn tiny ~1,5 lần) — dùng khi vật mảnh, viền tóc.',
    tacGia: 'Meta FAIR', trangNguon: 'https://github.com/facebookresearch/sam2',
    tep: [{ ten: 'sam2.1_hiera_small.pt', url: `${SAM2_GOC}sam2.1_hiera_small.pt`, sha256: '6d1aa6f30de5c92224f8172114de081d104bbd23dd9dc5c58996f0cad5dc4d38', byte: 184_416_285 }],
    giayPhep: GP_SAM2, goi: 'roto', python: '3.10–3.13',
  },
  {
    id: 'depth-anything-v2-small', ten: 'Depth Anything V2 Small (ONNX)', macDinh: true,
    mucDich: 'Ước lượng xa – gần của ảnh tĩnh để làm parallax 2.5D.',
    tacGia: 'Depth Anything (HKU / TikTok), bản ONNX của onnx-community', trangNguon: 'https://github.com/DepthAnything/Depth-Anything-V2',
    tep: [{ ten: 'model.onnx', url: 'https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/4472b7362082ad9968fee890ca0f1e5aca36b93d/onnx/model.onnx', sha256: 'afb6a5c28f3b6bf1618c6e43f02073ef9dfdc70e937502d51603e57b0a1df10c', byte: 99_060_839 }],
    giayPhep: {
      ten: 'Apache-2.0', url: 'https://huggingface.co/depth-anything/Depth-Anything-V2-Small',
      vanBan: `${APACHE_2('(c) Depth Anything authors')}

Chỉ bản Small dùng Apache-2.0; các bản Base / Large / Giant của Depth Anything V2 là CC-BY-NC-4.0 (cấm thương mại) — app KHÔNG dùng các bản đó.`,
    },
    goi: 'do-sau', python: '3.10–3.13',
  },
  {
    id: 'whisper-large-v3-turbo-mlx', ten: 'Whisper large-v3-turbo (MLX)', macDinh: true, nenTang: 'darwin-arm64',
    mucDich: 'Phụ đề tự động: nghe tiếng Việt / Anh / Trung ra phụ đề và mốc từng từ (cắt từ đệm).',
    tacGia: 'OpenAI (Whisper), bản MLX của mlx-community', trangNguon: 'https://github.com/openai/whisper',
    tep: [
      { ten: 'config.json', url: 'https://huggingface.co/mlx-community/whisper-large-v3-turbo/resolve/a4aaeec0636e6fef84abdcbe3544cb2bf7e9f6fb/config.json', sha256: 'b34fc29e4e11e0a25e812775dd67f4dd16fc2c8eb43d28ae25ff7d660ecb6379', byte: 268 },
      { ten: 'weights.safetensors', url: 'https://huggingface.co/mlx-community/whisper-large-v3-turbo/resolve/a4aaeec0636e6fef84abdcbe3544cb2bf7e9f6fb/weights.safetensors', sha256: '951ed3fc1203e6a62467abb2144a96ce7eafca8fa77e3704fdb8635ff3e7f8a6', byte: 1_613_977_612 },
    ],
    giayPhep: { ten: 'MIT', url: 'https://github.com/openai/whisper/blob/main/LICENSE', vanBan: MIT('2022 OpenAI') },
    goi: 'phu-de', python: '3.10–3.13',
  },
  {
    id: 'htdemucs', ten: 'HT Demucs', macDinh: true,
    mucDich: 'Tách giọng nói khỏi nhạc nền.',
    tacGia: 'Meta FAIR (Alexandre Défossez)', trangNguon: 'https://github.com/facebookresearch/demucs',
    tep: [{ ten: '955717e8-8726e21a.th', url: 'https://dl.fbaipublicfiles.com/demucs/hybrid_transformer/955717e8-8726e21a.th', sha256: '8726e21a993978c7ba086d3872e7608d7d5bfca646ca4aca459ffda844faa8b4', byte: 84_141_911 }],
    giayPhep: { ten: 'MIT', url: 'https://github.com/facebookresearch/demucs/blob/main/LICENSE', vanBan: MIT('Meta Platforms, Inc. and affiliates.') },
    goi: 'tach-nhac', python: '3.10–3.13',
  },
  {
    id: 'python-3.13', ten: 'Python 3.13 độc lập', loai: 'python', nenTang: 'darwin-arm64',
    mucDich: 'Chỉ cần khi máy không có Python 3.10–3.13: bản Python dựng sẵn, không cần Homebrew / Xcode, chạy các công cụ AI.',
    tacGia: 'Python Software Foundation; bản dựng python-build-standalone (Astral)', trangNguon: 'https://github.com/astral-sh/python-build-standalone',
    tep: [{ ten: 'python.tar.gz', url: 'https://github.com/astral-sh/python-build-standalone/releases/download/20261211/cpython-3.13.18%2B20261211-aarch64-apple-darwin-install_only_stripped.tar.gz', sha256: '20f92cc152f5aa46ea47acace237833feb7c1b2a538e7845cca186aa69f99041', byte: 22_954_497, giaiNen: 'tar.gz' }],
    giayPhep: {
      ten: 'PSF-2.0 (CPython) · MPL-2.0 (kịch bản dựng)', url: 'https://docs.python.org/3/license.html',
      vanBan: `CPython 3.13 — Copyright (c) 2001 Python Software Foundation. All Rights Reserved.
Phân phối theo PSF License Agreement for Python (PSF-2.0): https://docs.python.org/3/license.html
Bản dựng python-build-standalone: kịch bản dựng theo Mozilla Public License 2.0 (https://github.com/astral-sh/python-build-standalone/blob/main/LICENSE);
các thư viện kèm theo (OpenSSL, SQLite, zlib, libffi, XZ, Tcl/Tk…) giữ giấy phép riêng, liệt kê trong gói tải về.`,
    },
    goi: null,
  },
];

/** Mọi model app biết. Agent khác thêm nhóm của mình bằng MỘT dòng spread ở đây. */
export const DANH_SACH_MO_HINH: readonly MoHinhAi[] = [
  ...MO_HINH_LOI,
  ...MO_HINH_K3,
];

export const moHinhTheoId = (id: unknown): MoHinhAi | null => (typeof id === 'string' ? DANH_SACH_MO_HINH.find((m) => m.id === id) ?? null : null);
export const tongByte = (m: MoHinhAi): number => m.tep.reduce((s, t) => s + t.byte, 0);

/** Host được phép tải (kể cả host chuyển hướng CDN). Phiên tải riêng chặn mọi host khác. */
export const HOST_TAI_DUOC = ['dl.fbaipublicfiles.com', 'huggingface.co', '.huggingface.co', '.hf.co', 'github.com', '.githubusercontent.com'] as const;
export function hostTaiDuoc(url: string): boolean {
  let h: string;
  try { const u = new URL(url); if (u.protocol !== 'https:') return false; h = u.hostname; } catch { return false; }
  return HOST_TAI_DUOC.some((x) => (x.startsWith('.') ? h.endsWith(x) : h === x));
}

/** "156 MB" / "1,6 GB" (thập phân, như Finder). */
export function coDe(byte: number): string {
  if (byte >= 1e9) return `${(byte / 1e9).toFixed(1).replace('.', ',')} GB`;
  if (byte >= 1e6) return `${Math.round(byte / 1e6)} MB`;
  if (byte >= 1e3) return `${Math.round(byte / 1e3)} KB`;
  return `${byte} B`;
}

export type TinhTrangMoHinh = 'co' | 'thieu' | 'dang-tai' | 'loi' | 'khong-ho-tro';

export interface TrangThaiMotMoHinh {
  id: string;
  tinhTrang: TinhTrangMoHinh;
  /** Byte đã tải (đang tải / phần dở `.part` còn giữ để tải tiếp). */
  daTai: number;
  tong: number;
  /** Byte thật trên đĩa của `models/<id>/`. */
  trenDia: number;
  chiTiet?: string;
  loi?: string;
  /** Có bản tải dở để tải tiếp. */
  coPhanDo?: boolean;
  /** Gói Python cần để chạy: trạng thái cài (null = không cần). */
  goi: { id: GoiAi; trangThai: 'chua' | 'dang-cai' | 'xong' | 'loi' } | null;
  /** Nhận ra từ chỗ cũ (trước trình quản lý) — vẫn dùng được, không bắt tải lại. */
  choCu?: string;
}

export interface TrangThaiMoHinh {
  thuMuc: string;
  ds: TrangThaiMotMoHinh[];
  /** Tổng byte trên đĩa của mọi model (không gồm thư viện Python). */
  tongTrenDia: number;
  /** Môi trường Python của app (thư viện torch / mlx…): byte trên đĩa, null = chưa tạo. */
  venvByte: number | null;
  python: { duongDan: string | null; nguon: 'he-thong' | 'doc-lap' | null; loi: string | null };
}

/** Kết quả của tính năng khi thiếu model: renderer mở hộp hỏi tải (`thieuMoHinh` = id cần). */
export interface ThieuMoHinh { ok: false; loi: string; thieuMoHinh: string[] }

/** Lời báo thiếu model dễ hiểu (cho người dùng + Trợ lý). */
export function loiThieu(ids: string[]): string {
  const ds = ids.map(moHinhTheoId).filter((m): m is MoHinhAi => !!m);
  if (!ds.length) return 'Thiếu model AI.';
  return `Cần tải model ${ds.map((m) => `${m.ten} (${coDe(tongByte(m))})`).join(', ')} — mở Cài đặt › Model AI hoặc bấm Tải trong hộp hỏi. Tải một lần, chạy trên máy.`;
}
