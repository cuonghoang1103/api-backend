/**
 * MATNGUOI047 — mặt nạ "chữ sau người / xoá phông" chỉ giữ NGƯỜI CHÍNH, bám theo thời gian (native/tachNguoi.swift).
 * Trước 0.4.7 Vision trả MỌI người trong một mặt nạ ⇒ người đi ngang sau lưng cũng "đứng trước chữ" / được giữ khi xoá phông.
 *
 * Bộ bám (chọn người chính, ghép IoU, giữ hộp khi mất dấu, chọn lại ở ô cắt cảnh) kiểm qua chế độ `--thu-chon` của chính tệp
 * chạy (không cần Vision). Phần Vision thật đo tay 17/12 (ảnh người to giữa khung + bản thu nhỏ đi ngang, 90 khung 640×360):
 * điểm mặt nạ NGOÀI vùng người chính TB 920 ⇒ 20, người chính không đổi ở khung không có người đi ngang; chậm hơn ~33 %.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('electron', () => ({ app: { getAppPath: () => '', getPath: () => os.tmpdir() } }));

const coSwift = process.platform === 'darwin' && (() => { try { execFileSync('swiftc', ['--version'], { stdio: 'ignore' }); return true; } catch { return false; } })();

describe('thamSoNguoi', async () => {
  const { thamSoNguoi } = await import('./tachNguoi');
  it('mặc định người chính; ô cắt cảnh sắp xếp, bỏ trùng / ô 0 / số lẻ', () => {
    expect(thamSoNguoi(true)).toEqual(['chinh']);
    expect(thamSoNguoi(false)).toEqual(['tat-ca']);
    expect(thamSoNguoi(true, [90, 0, 30, 30, 12.5])).toEqual(['chinh', '30,90']);
  });
});

describe.skipIf(!coSwift)('bộ bám người chính (native --thu-chon)', () => {
  const tm = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-bam-'));
  const tep = path.join(tm, 'tn');
  const bam = (khung: string[], cat = ''): string[] => {
    if (!fs.existsSync(tep)) execFileSync('swiftc', ['-O', '-o', tep, path.join(__dirname, '..', '..', 'native', 'tachNguoi.swift')], { timeout: 300_000 });
    return execFileSync(tep, ['--thu-chon', '1', '1', '-', '-', ...(cat ? [cat] : [])], { input: `${khung.join('\n')}\n` }).toString().trim().split('\n');
  };
  const CHINH = (dx = 0, nhan = 1) => `${nhan} ${0.35 + dx} 0.2 ${0.65 + dx} 0.95 0.2`;

  it('người đi ngang (nhỏ, rồi TO hơn người chính) không bao giờ được giữ; nhãn Vision đổi giữa khung vẫn bám đúng', () => {
    expect(bam([
      CHINH(),
      `${CHINH(0.01, 2)};1 0.0 0.4 0.1 0.8 0.03`,
      `${CHINH(0.02)};2 0.1 0.3 0.35 0.98 0.3`,
    ])).toEqual(['1|0', '2|0', '1|0']);
  });

  it('người chính bị che vài khung ⇒ giữ hộp cũ (cửa chữ nhật), KHÔNG chuyển sang người đi ngang; hiện lại ⇒ bám tiếp', () => {
    const che = '2 0.15 0.3 0.4 0.98 0.3';
    expect(bam([CHINH(), che, che, che, che, `${CHINH(0.03)};${che}`])).toEqual(['1|0', '|1', '|1', '|1', '|1', '1|0']);
  });

  it('hai người dẫn ngang cỡ ⇒ giữ cả hai; người nền nhỏ ⇒ bỏ', () => {
    expect(bam(['1 0.05 0.2 0.45 0.95 0.2;2 0.55 0.2 0.95 0.95 0.18;3 0.46 0.5 0.5 0.6 0.01'])).toEqual(['1,2|0']);
  });

  it('ô cắt cảnh của timeline ⇒ chọn lại NGAY người chính cảnh mới; không có ô cắt ⇒ chờ 10 khung mới chọn lại', () => {
    const moi = '1 0.7 0.1 0.9 0.5 0.05';
    expect(bam([CHINH(), CHINH(), moi, moi], '2')).toEqual(['1|0', '1|0', '1|0', '1|0']);
    const r = bam([CHINH(), ...Array(11).fill(moi)]);
    expect(r.slice(1, 10)).toEqual(Array(9).fill('|1'));
    expect(r[10]).toBe('1|0');
  });
}, 400_000);
