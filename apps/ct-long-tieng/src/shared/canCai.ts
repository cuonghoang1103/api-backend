/**
 * CANCAI2112 — trước khi tải công cụ AI chạy trên máy (Whisper, Demucs…): nói rõ TỪNG phần cần có, đã có chưa, nặng bao
 * nhiêu, tải từ đâu (báo cáo GPT 21/12: "đề xuất hiển thị rõ dung lượng, nguồn tải, trạng thái cài và lỗi nếu thiếu công cụ").
 * Hàm thuần — thẻ "Cần tải" (CongCuAi.tsx › CanGoi) và hộp hỏi tải (MoHinhAi.tsx) dùng chung.
 */
import { GOI_AI, type GoiAi } from './congCu';

/** Nguồn tải dễ đọc từ URL: "huggingface.co · mlx-community/whisper-large-v3-turbo", "dl.fbaipublicfiles.com". */
export function nguonTuUrl(url: string): string {
  try {
    const u = new URL(url);
    const p = u.pathname.split('/').filter(Boolean);
    if (/(^|\.)huggingface\.co$/.test(u.hostname) && p.length >= 2) return `${u.hostname} · ${p[0]}/${p[1]}`;
    if (u.hostname === 'github.com' && p.length >= 2) return `github.com · ${p[0]}/${p[1]}`;
    return u.hostname;
  } catch { return 'không rõ'; }
}

export const NGUON_PIP = 'pypi.org qua pip — phiên bản ghim sẵn trong app, kiểm sha256 từng gói';

export type TinhTrangCanCai = 'co' | 'thieu' | 'dang' | 'loi' | 'khong-ho-tro';
export interface DongCanCai { ten: string; tinhTrang: TinhTrangCanCai; dungLuong?: string; nguon?: string; ghiChu?: string }

export const NHAN_CAN_CAI: Record<TinhTrangCanCai, string> = {
  co: 'Đã có', thieu: 'Chưa có', dang: 'Đang tải / cài', loi: 'Lỗi', 'khong-ho-tro': 'Máy này không chạy được',
};

export interface VaoCanCai {
  goi: GoiAi;
  trangThaiGoi: 'chua' | 'dang-cai' | 'xong' | 'loi';
  loiGoi?: string;
  python: string | null;
  pythonLoi: string | null;
  moHinh?: { ten: string; url: string; dungLuong: string; tinhTrang: 'co' | 'thieu' | 'dang-tai' | 'loi' | 'khong-ho-tro'; chiTiet?: string; loi?: string } | null;
}

export function dongCanCai(v: VaoCanCai): DongCanCai[] {
  const g = GOI_AI[v.goi];
  const ds: DongCanCai[] = [];
  if (v.trangThaiGoi !== 'xong') {
    ds.push(v.python
      ? { ten: 'Python 3.10–3.13', tinhTrang: 'co', ghiChu: v.python }
      : { ten: 'Python 3.10–3.13', tinhTrang: 'thieu', ghiChu: v.pythonLoi ?? 'Máy chưa có Python 3.10–3.13.' });
  }
  ds.push({
    ten: `Thư viện Python: ${g.pip.join(', ')}`,
    tinhTrang: v.trangThaiGoi === 'xong' ? 'co' : v.trangThaiGoi === 'dang-cai' ? 'dang' : v.trangThaiGoi === 'loi' ? 'loi' : 'thieu',
    dungLuong: g.dungLuong.replace(/ \+ .*$/, ''),
    nguon: NGUON_PIP,
    ...(v.trangThaiGoi === 'loi' && v.loiGoi ? { ghiChu: v.loiGoi } : {}),
  });
  if (v.moHinh) {
    const m = v.moHinh;
    ds.push({
      ten: `Model ${m.ten}`,
      tinhTrang: m.tinhTrang === 'dang-tai' ? 'dang' : m.tinhTrang,
      dungLuong: m.dungLuong,
      nguon: nguonTuUrl(m.url),
      ...(m.tinhTrang === 'khong-ho-tro' && m.chiTiet ? { ghiChu: m.chiTiet } : m.tinhTrang === 'loi' && m.loi ? { ghiChu: m.loi } : {}),
    });
  }
  return ds;
}

/** Câu chặn: thứ gì khiến bấm Tải cũng vô ích (null = tải được). */
export function lyDoKhongTaiDuoc(ds: DongCanCai[]): string | null {
  const k = ds.find((d) => d.tinhTrang === 'khong-ho-tro');
  return k ? `${k.ten}: ${k.ghiChu ?? NHAN_CAN_CAI['khong-ho-tro']}` : null;
}
