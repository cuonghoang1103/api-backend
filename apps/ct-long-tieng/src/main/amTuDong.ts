/**
 * K5 — CHỈ MỤC PHỤ ÂM THANH của app: đo từng tệp SFX / nhạc nền trong kho (ffmpeg giải mã PCM mono 22050 Hz ⇒ phân tích thuần JS ở
 * `shared/amTuDong.ts` / `shared/nhacMood.ts`) rồi giữ trong `<userData>/chi-muc-am-thanh.json`, khoá theo cỡ + giờ sửa tệp.
 * KHÔNG ghi vào kho.json (kho chỉ đọc). Đo lại tự động khi tệp đổi; 144 bài nhạc lần đầu ~1–2 phút, sau đó tức thì.
 */
import { spawn } from 'node:child_process';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { app } from 'electron';
import { AM_TAN_SO, phanTichSfx, type ChiMucSfx } from '../shared/amTuDong';
import { phanTichNhac, type ChiMucNhac } from '../shared/nhacMood';
import { layFfmpeg } from './doVideo';
import { docKho, tepTrongKho } from './khoStudio';

const PHIEN_BAN = 1;
type LoaiChiMuc = 'sfx' | 'nhac';
interface MucDem { k: string; v: number; sfx?: ChiMucSfx; nhac?: ChiMucNhac }
interface Tep { v: number; muc: Record<string, MucDem> }

const tepChiMuc = (): string => path.join(app.getPath('userData'), 'chi-muc-am-thanh.json');
let dem: Tep | null = null;
let dangChay: Promise<unknown> = Promise.resolve();

async function docDem(): Promise<Tep> {
  if (dem) return dem;
  try {
    const o = JSON.parse(await fsp.readFile(tepChiMuc(), 'utf8')) as Tep;
    dem = o && o.v === PHIEN_BAN && typeof o.muc === 'object' ? o : { v: PHIEN_BAN, muc: {} };
  } catch { dem = { v: PHIEN_BAN, muc: {} }; }
  return dem;
}

function giaiMa(ff: string, p: string, tran: number): Promise<Float32Array> {
  return new Promise((resolve, reject) => {
    const proc = spawn(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-i', p, '-vn', '-ac', '1', '-ar', String(AM_TAN_SO), '-t', String(tran), '-f', 'f32le', 'pipe:1'], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
    const phan: Buffer[] = [];
    proc.stdout.on('data', (b: Buffer) => phan.push(b));
    proc.on('error', reject);
    proc.on('close', (ma) => {
      const buf = Buffer.concat(phan);
      if (ma !== 0 && !buf.length) { reject(new Error('ffmpeg không giải mã được âm thanh.')); return; }
      const ab = new ArrayBuffer(buf.length - (buf.length % 4));
      new Uint8Array(ab).set(buf.subarray(0, ab.byteLength));
      resolve(new Float32Array(ab));
    });
  });
}

export interface KetQuaChiMuc { ok: boolean; loi?: string; chiMuc?: Record<string, ChiMucSfx | ChiMucNhac>; moi?: number; thieu?: number; giay?: number }

/**
 * Chỉ mục của các tệp `rels` (đường dẫn trong kho) loại `loai`; bỏ `rels` ⇒ cả kho loại đó. Tệp chưa có / đã đổi thì đo (3 tệp song
 * song). Các lần gọi chồng nhau xếp hàng (không đo trùng).
 */
export function chiMucAmKho(loai: unknown, rels?: unknown): Promise<KetQuaChiMuc> {
  const viec = dangChay.then(() => chay(loai === 'nhac' ? 'nhac' : 'sfx', Array.isArray(rels) ? rels.filter((x): x is string => typeof x === 'string').slice(0, 2000) : null));
  dangChay = viec.catch(() => undefined);
  return viec;
}

async function chay(loai: LoaiChiMuc, rels: string[] | null): Promise<KetQuaChiMuc> {
  const bd = Date.now();
  const ff = await layFfmpeg();
  if (!ff) return { ok: false, loi: 'Không tìm thấy ffmpeg.' };
  const kho = await docKho();
  const loaiKho = loai === 'nhac' ? 'nhac-nen' : 'hieu-ung-am-thanh';
  const ds = kho.muc.filter((m) => m.loai === loaiKho && m.duongDan && (!rels || rels.includes(m.duongDan)) && !/^hieu-ung-am-thanh\/meme/.test(m.id));
  const d = await docDem();
  const chiMuc: Record<string, ChiMucSfx | ChiMucNhac> = {};
  let moi = 0; let thieu = 0;
  const hang = [...ds];
  const tho = async () => {
    for (let m = hang.shift(); m; m = hang.shift()) {
      const rel = m.duongDan!;
      const p = await tepTrongKho(rel);
      if (!p) { thieu += 1; continue; }
      let st;
      try { st = await fsp.stat(p); } catch { thieu += 1; continue; }
      const k = `${loai}:${st.size}:${Math.round(st.mtimeMs)}`;
      const cu = d.muc[rel];
      const coSan = cu?.k === k ? (loai === 'nhac' ? cu.nhac : cu.sfx) : undefined;
      if (coSan) { chiMuc[rel] = coSan; continue; }
      try {
        const pcm = await giaiMa(ff, p, loai === 'nhac' ? 600 : 30);
        if (pcm.length < AM_TAN_SO * 0.02) { thieu += 1; continue; }
        const x = loai === 'nhac' ? phanTichNhac(pcm, m.bpm ?? null) : phanTichSfx(pcm);
        d.muc[rel] = { k, v: PHIEN_BAN, ...(loai === 'nhac' ? { nhac: x as ChiMucNhac } : { sfx: x as ChiMucSfx }) };
        chiMuc[rel] = x;
        moi += 1;
        // Nhả vòng sự kiện giữa hai bài (phân tích nhạc chạy thuần JS trên luồng main).
        await new Promise((r) => setImmediate(r));
      } catch { thieu += 1; }
    }
  };
  await Promise.all([tho(), tho(), tho()]);
  if (moi) {
    await fsp.mkdir(path.dirname(tepChiMuc()), { recursive: true });
    const tam = `${tepChiMuc()}.tam`;
    await fsp.writeFile(tam, JSON.stringify(d));
    await fsp.rename(tam, tepChiMuc());
  }
  return { ok: true, chiMuc, moi, thieu, giay: Math.round((Date.now() - bd) / 100) / 10 };
}
