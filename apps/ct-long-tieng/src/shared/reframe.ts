/**
 * Reframe theo người (9:16 từ video ngang…) + bám vật: làm mượt vệt tâm mà Vision trả về, nội suy tại một giây,
 * và dựng biểu thức ffmpeg cho vùng cắt chạy theo thời gian.
 */

/** Một mẫu thô: giây nguồn + khung (x, y, w, h chuẩn 0..1, gốc trên-trái) hoặc null (không thấy). */
export interface MauThe { t: number; r: [number, number, number, number] | null }

/**
 * Vệt tâm mượt [t, cx, cy]: lấp chỗ trống bằng mẫu gần nhất, làm mượt hai chiều (không trễ pha), vùng chết nhỏ để
 * khung không rung theo từng cử động đầu. Không có mẫu nào ⇒ [].
 */
export function lamMuotTheo(ds: MauThe[], manh = 0.65, vungChet = 0.02): Array<[number, number, number]> {
  const co = ds.filter((m) => m.r);
  if (!co.length) return [];
  let cuoi = co[0].r!;
  const tam = ds.map((m) => { if (m.r) cuoi = m.r; return [m.t, cuoi[0] + cuoi[2] / 2, cuoi[1] + cuoi[3] * 0.45] as [number, number, number]; });
  const loc = (k: 1 | 2) => {
    for (let i = 1; i < tam.length; i += 1) tam[i][k] = manh * tam[i - 1][k] + (1 - manh) * tam[i][k];
    for (let i = tam.length - 2; i >= 0; i -= 1) tam[i][k] = manh * tam[i + 1][k] + (1 - manh) * tam[i][k];
  };
  loc(1);
  loc(2);
  // Vùng chết: chỉ dời khi lệch đủ xa so với chỗ đang đứng.
  let gx = tam[0][1];
  let gy = tam[0][2];
  for (const p of tam) {
    if (Math.abs(p[1] - gx) > vungChet) gx = p[1] - Math.sign(p[1] - gx) * vungChet;
    if (Math.abs(p[2] - gy) > vungChet) gy = p[2] - Math.sign(p[2] - gy) * vungChet;
    p[1] = Math.round(gx * 1e4) / 1e4;
    p[2] = Math.round(gy * 1e4) / 1e4;
  }
  return tam;
}

/** Tâm ở giây nguồn t (nội suy tuyến tính, kẹp hai đầu). */
export function tamTai(theo: Array<[number, number, number]>, t: number): [number, number] | null {
  if (!theo.length) return null;
  if (t <= theo[0][0]) return [theo[0][1], theo[0][2]];
  for (let i = 1; i < theo.length; i += 1) {
    if (t <= theo[i][0]) {
      const a = theo[i - 1];
      const b = theo[i];
      const u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    }
  }
  const z = theo[theo.length - 1];
  return [z[1], z[2]];
}

/** Rút gọn còn ≤ `toiDa` điểm (giữ đầu/cuối, lấy đều) — biểu thức ffmpeg không nên quá dài. */
export function rutGon<T>(ds: T[], toiDa: number): T[] {
  if (ds.length <= toiDa) return ds;
  const ra: T[] = [];
  for (let i = 0; i < toiDa; i += 1) ra.push(ds[Math.round((i * (ds.length - 1)) / (toiDa - 1))]);
  return ra;
}

/** Biểu thức ffmpeg (biến `t`) nội suy tuyến tính qua các điểm (t, v); dấu phẩy đã thoát cho filtergraph. */
export function bieuThucTheo(diem: Array<{ t: number; v: number }>): string {
  const r = (n: number) => String(Math.round(n * 1000) / 1000);
  if (!diem.length) return '0';
  if (diem.length === 1) return r(diem[0].v);
  let e = r(diem[diem.length - 1].v);
  for (let i = diem.length - 1; i >= 1; i -= 1) {
    const a = diem[i - 1];
    const b = diem[i];
    const k = (b.v - a.v) / Math.max(1e-6, b.t - a.t);
    e = `if(lt(t\\,${r(b.t)})\\,${r(a.v)}+(t-${r(a.t)})*${r(k)}\\,${e})`;
  }
  return `if(lt(t\\,${r(diem[0].t)})\\,${r(diem[0].v)}\\,${e})`;
}
