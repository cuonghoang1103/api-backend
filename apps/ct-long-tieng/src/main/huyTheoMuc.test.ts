import { spawn } from 'node:child_process';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { chayTheoMuc, doiMucCuaSoChinh, huyViecMuc, kiemHuy, theoMuc } from './huyTheoMuc';

const ngu = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Tiến trình con "việc nặng" giả: chạy 30 s, in nhịp mỗi 20 ms. */
const viecNang = () => spawn(process.execPath, ['-e', 'setInterval(() => process.stdout.write("x"), 20); setTimeout(() => {}, 30000)'], { stdio: ['ignore', 'pipe', 'ignore'] });
const ketThuc = (p: ReturnType<typeof spawn>) => new Promise<{ ma: number | null; tinHieu: string | null }>((r) => p.on('close', (ma, tinHieu) => r({ ma, tinHieu })));

afterEach(() => { vi.useRealTimers(); huyViecMuc('A'); huyViecMuc('B'); doiMucCuaSoChinh(null, 0); });

describe('CHEO — huỷ việc nặng ở main khi đổi dự án', () => {
  it('TRƯỚC khi sửa (tiến trình không gắn mục): đổi dự án không dừng được gì — việc vẫn chạy và ghi kết quả về mục cũ', async () => {
    const p = chayTheoMuc('A', () => viecNang());
    await ngu(150);
    huyViecMuc('A');
    await ngu(300);
    expect(p.exitCode).toBeNull();
    expect(p.signalCode).toBeNull();
    p.kill('SIGKILL');
    await ketThuc(p);
  });

  it('SAU khi sửa: theoMuc ⇒ huỷ mục giết tiến trình con, kể cả việc tách rời (IPC đã trả lời)', async () => {
    let p!: ReturnType<typeof spawn>;
    let loiGhi: string | null = null;
    // Mô phỏng `void hangNangChay(...)`: handler trả lời ngay, việc chạy tiếp trong ngữ cảnh mục.
    const traLoi = chayTheoMuc('A', () => {
      void (async () => {
        p = theoMuc(viecNang());
        await ketThuc(p);
        try { kiemHuy(); } catch (e) { loiGhi = (e as Error).message; }
      })();
      return { ok: true };
    });
    expect(traLoi).toEqual({ ok: true });
    await ngu(150);
    expect(p.exitCode).toBeNull();
    const dong = ketThuc(p);
    expect(huyViecMuc('A')).toBe(true);
    expect((await dong).tinHieu).toBe('SIGTERM');
    await ngu(10);
    expect(loiGhi).toMatch(/^Đã dừng vì bạn chuyển khỏi dự án "A" — không lưu kết quả dở\.$/);
  });

  it('chỉ huỷ việc của mục cũ; việc ngoài ngữ cảnh (hàng đợi đêm) và mục khác không bị đụng; mở lại mục có bộ điều khiển mới', async () => {
    const pA = chayTheoMuc('A', () => theoMuc(viecNang()));
    const pB = chayTheoMuc('B', () => theoMuc(viecNang()));
    const pDem = theoMuc(viecNang());
    await ngu(150);
    const dongA = ketThuc(pA);
    huyViecMuc('A');
    await dongA;
    await ngu(100);
    expect(pB.exitCode).toBeNull();
    expect(pDem.exitCode).toBeNull();
    const pA2 = chayTheoMuc('A', () => theoMuc(viecNang()));
    await ngu(100);
    expect(pA2.exitCode).toBeNull();
    for (const p of [pB, pDem, pA2]) p.kill('SIGKILL');
    await Promise.all([ketThuc(pB), ketThuc(pDem), ketThuc(pA2)]);
  });

  it('SIGTERM bị lờ ⇒ SIGKILL sau trễ', async () => {
    const p = chayTheoMuc('A', () => theoMuc(spawn(process.execPath, ['-e', 'process.on("SIGTERM", () => {}); console.log("san"); setTimeout(() => {}, 30000)'], { stdio: ['ignore', 'pipe', 'ignore'] }), 200));
    await new Promise((r) => p.stdout!.once('data', r));
    const dong = ketThuc(p);
    huyViecMuc('A');
    expect((await dong).tinHieu).toBe('SIGKILL');
  });

  it('cửa sổ chính: rời mục ⇒ huỷ sau khoảng chờ; gỡ rồi gắn lại cùng mục (StrictMode) thì KHÔNG huỷ; đổi thẳng sang mục khác thì huỷ', () => {
    vi.useFakeTimers();
    const dkA = chayTheoMuc('A', () => { let s!: boolean; const p = { kill: () => { s = true; return true; }, once: () => undefined, exitCode: null, signalCode: null }; theoMuc(p); return () => s; });
    doiMucCuaSoChinh('A', 1500);
    doiMucCuaSoChinh(null, 1500); // StrictMode gỡ
    vi.advanceTimersByTime(500);
    doiMucCuaSoChinh('A', 1500); // gắn lại
    vi.advanceTimersByTime(3000);
    expect(dkA()).toBeUndefined();
    doiMucCuaSoChinh('B', 1500); // đổi dự án
    vi.advanceTimersByTime(1499);
    expect(dkA()).toBeUndefined();
    vi.advanceTimersByTime(1);
    expect(dkA()).toBe(true);
  });
});
