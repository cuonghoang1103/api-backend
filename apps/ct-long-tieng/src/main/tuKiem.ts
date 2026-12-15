/**
 * L3 — tự kiểm: Apple Vision (`ctlt-tach-nguoi --hieu W H 0`, không OCR) trên các khung NỀN của bản nháp mà renderer
 * đã dựng (khung màu thật + video phủ, CHƯA phủ chữ) ⇒ mặt / người / vùng nổi bật từng khung, chuẩn 0..1 gốc trên-trái.
 * Luật phát hiện lỗi nằm ở `shared/tuKiem.ts` (thuần); renderer gom (`renderer/dung/congCu/tuKiem.ts`).
 * Ngoài macOS ⇒ trả lỗi rõ ràng, phần tự kiểm còn lại vẫn chạy (không dò được chữ che mặt).
 */
import { spawn } from 'node:child_process';
import { layTachNguoi } from './tachNguoi';
import type { KhungVisionTuKiem } from '../shared/ipc';

const TRAN_KHUNG = 64;

export async function visionKhungTuKiem(ds: unknown, W: unknown, H: unknown): Promise<{ ok: boolean; loi?: string; khung?: KhungVisionTuKiem[] }> {
  if (typeof W !== 'number' || typeof H !== 'number' || !Number.isInteger(W) || !Number.isInteger(H) || W < 16 || H < 16 || W > 2048 || H > 2048) return { ok: false, loi: 'Cỡ khung không hợp lệ.' };
  const n = W * H * 4;
  const khung = (Array.isArray(ds) ? ds : []).slice(0, TRAN_KHUNG).filter((x): x is Uint8Array => x instanceof Uint8Array && x.byteLength === n);
  if (!khung.length) return { ok: false, loi: 'Không có khung (BGRA đúng cỡ) nào.' };
  const vis = await layTachNguoi();
  if (!vis.p) return { ok: false, loi: vis.loi ?? 'Không có Apple Vision.' };
  return new Promise((res) => {
    const p = spawn(vis.p!, ['--hieu', String(W), String(H), '0'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
    const ra: KhungVisionTuKiem[] = [];
    let du = '';
    let loi = '';
    let docDuoc = 0;
    const hetGio = setTimeout(() => p.kill('SIGKILL'), 20_000 + khung.length * 3_000);
    p.stdout.on('data', (c: Buffer) => {
      du += c.toString();
      let i: number;
      while ((i = du.indexOf('\n')) >= 0) {
        const d = du.slice(0, i);
        du = du.slice(i + 1);
        let o: { m?: number[][]; n?: number[][]; s?: number[] | null } = {};
        try { o = JSON.parse(d); docDuoc += 1; } catch { /* khung lỗi ⇒ rỗng */ }
        const hop = (x: unknown): x is [number, number, number, number] => Array.isArray(x) && x.length === 4 && x.every((v) => typeof v === 'number');
        ra.push({ mat: (o.m ?? []).filter(hop), nguoi: (o.n ?? []).filter(hop), noiBat: hop(o.s) ? o.s : null });
      }
    });
    p.stderr.on('data', (c: Buffer) => { loi = (loi + c.toString()).slice(-2000); });
    p.stdin.on('error', () => undefined);
    p.on('error', (e) => { clearTimeout(hetGio); res({ ok: false, loi: e.message }); });
    p.on('close', (ma) => {
      clearTimeout(hetGio);
      if (!ra.length) { res({ ok: false, loi: `Apple Vision không chạy được (${loi.trim().split('\n').slice(-1)[0] || `mã ${ma}`}).` }); return; }
      if (!docDuoc) { res({ ok: false, loi: 'Công cụ Apple Vision (ctlt-tach-nguoi) là bản cũ chưa có chế độ hiểu khung — dựng lại: node scripts/dung-native.mjs.' }); return; }
      res({ ok: true, khung: ra });
    });
    for (const k of khung) p.stdin.write(Buffer.from(k.buffer, k.byteOffset, k.byteLength));
    p.stdin.end();
  });
}
