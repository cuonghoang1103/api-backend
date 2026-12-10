/**
 * Đọc / GỘP các tệp danh mục riêng (đã mã hoá) trên R2 — dùng chung cho các script tải lên sách riêng.
 * ─────────────────────────────────────────────────────────────────────────
 * Danh mục tài liệu (`tai-lieu.bin`) và bản chép nghe (`nghe.bin`) là MỘT tệp chung cho nhiều môn (JPD113 + JPD123).
 * Script của môn nào cũng chỉ được THAY phần của mình và GIỮ NGUYÊN phần còn lại — trước 10/12/2026 cả hai script
 * ghi đè cả tệp, nên chạy lại script JPD123 sẽ xoá sạch JPD113 và ngược lại.
 *
 * `docMaHoaR2` phân biệt "chưa có tệp" (null) với "đọc hỏng" (ném lỗi): `getObjectBytes` của r2.ts nuốt mọi lỗi
 * thành null, mà coi một lỗi mạng là "danh mục rỗng" rồi ghi đè thì mất hết dữ liệu cũ.
 */
import { GetObjectCommand } from '@aws-sdk/client-s3';
import { config } from '../../src/config/env.js';
import { getR2Client } from '../../src/config/r2.js';
import { giaiMa } from '../../src/services/sachRieng/maHoa.js';
import type { DanhMucTaiLieu, TrackNghe } from '../../src/services/sachRieng/sachRieng.service.js';

export async function docMaHoaR2(key: string, khoa: Buffer): Promise<Buffer | null> {
  try {
    const res = await getR2Client().send(new GetObjectCommand({ Bucket: config.r2.bucketName, Key: key }));
    return giaiMa(Buffer.from(await res.Body!.transformToByteArray()), khoa);
  } catch (e) {
    const ten = (e as { name?: string }).name;
    if (ten === 'NoSuchKey' || ten === 'NotFound') return null;
    throw e;
  }
}

export async function docDanhMuc(key: string, khoa: Buffer): Promise<DanhMucTaiLieu> {
  const b = await docMaHoaR2(key, khoa);
  if (!b) return { taiLieu: [], lienNgoai: [], track: [] };
  const dm = JSON.parse(b.toString('utf8')) as DanhMucTaiLieu;
  return { taiLieu: dm.taiLieu ?? [], lienNgoai: dm.lienNgoai ?? [], track: dm.track ?? [] };
}

export async function docNghe(key: string, khoa: Buffer): Promise<TrackNghe[]> {
  const b = await docMaHoaR2(key, khoa);
  return b ? (JSON.parse(b.toString('utf8')) as TrackNghe[]) : [];
}

/**
 * Gộp danh mục: tài liệu có id trong `moi` thay bản cũ cùng id, phần còn lại của `cu` giữ nguyên thứ tự;
 * track = hợp hai tập; link ngoài gộp theo url. Ném lỗi nếu bản gộp làm mất bất kỳ id / track cũ nào.
 */
export function gopDanhMuc(cu: DanhMucTaiLieu, moi: DanhMucTaiLieu): DanhMucTaiLieu {
  const idMoi = new Set(moi.taiLieu.map((d) => d.id));
  const taiLieu = [...cu.taiLieu.filter((d) => !idMoi.has(d.id)), ...moi.taiLieu];
  const track = [...new Set([...cu.track, ...moi.track])].sort((a, b) => a - b);
  const url = new Set(moi.lienNgoai.map((l) => l.url));
  const lienNgoai = [...cu.lienNgoai.filter((l) => !url.has(l.url)), ...moi.lienNgoai];
  const kq = { taiLieu, lienNgoai, track };
  const conId = new Set(kq.taiLieu.map((d) => d.id));
  const matId = cu.taiLieu.map((d) => d.id).filter((id) => !conId.has(id));
  const matTrack = cu.track.filter((t) => !kq.track.includes(t));
  if (matId.length || matTrack.length) throw new Error(`Gộp danh mục làm mất dữ liệu cũ: id ${matId.join(',')} · track ${matTrack.join(',')}`);
  return kq;
}

/** Gộp bản chép nghe theo số track: track trong `moi` thay bản cũ cùng số, còn lại giữ nguyên. */
export function gopNghe(cu: TrackNghe[], moi: TrackNghe[]): TrackNghe[] {
  const trung = moi.map((t) => t.track).filter((t, k, a) => a.indexOf(t) !== k);
  if (trung.length) throw new Error(`track trùng trong nguồn: ${trung.join(', ')}`);
  const soMoi = new Set(moi.map((t) => t.track));
  const kq = [...cu.filter((t) => !soMoi.has(t.track)), ...moi].sort((a, b) => a.track - b.track);
  const mat = cu.map((t) => t.track).filter((t) => !kq.some((x) => x.track === t));
  if (mat.length) throw new Error(`Gộp bản chép làm mất track cũ: ${mat.join(', ')}`);
  return kq;
}

/** Đếm theo nhóm để in trước/sau. */
export function demTheo<T>(ds: T[], f: (x: T) => string | number): string {
  const m = new Map<string | number, number>();
  for (const x of ds) m.set(f(x), (m.get(f(x)) ?? 0) + 1);
  return [...m].sort((a, b) => String(a[0]).localeCompare(String(b[0]), 'vi', { numeric: true })).map(([k, n]) => `${k}:${n}`).join(' ');
}
