import { spawn } from 'node:child_process';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cauDung, chayTheoMuc, datBaoDung, datTimTenMuc, doiMucCuaSoChinh, huyViecMuc, kiemHuy, theoMuc } from './huyTheoMuc';
import { layCauDung, TEN_VIEC_HUY } from '../shared/huyMuc';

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
        try { kiemHuy(TEN_VIEC_HUY.roto); } catch (e) { loiGhi = (e as Error).message; }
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
    expect(loiGhi).toBe('Đã dừng Roto AI vì bạn chuyển sang dự án khác — mở lại dự án "A" để chạy lại.');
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

  it('câu báo: tên dự án người dùng thấy (không mucId); chưa huỷ / ngoài ngữ cảnh ⇒ null (lỗi thật giữ câu cũ)', async () => {
    datTimTenMuc(async (m) => (m === '2026-12-15 CHEO T' ? 'Vlog Đà Lạt' : null));
    try {
      let truoc: string | null = 'x';
      let sau: string | null = null;
      const xong = chayTheoMuc('2026-12-15 CHEO T', async () => {
        truoc = cauDung(TEN_VIEC_HUY.bamTheo);
        await ngu(50);
        sau = cauDung(TEN_VIEC_HUY.bamTheo);
      });
      await ngu(10);
      huyViecMuc('2026-12-15 CHEO T');
      await xong;
      expect(truoc).toBeNull();
      expect(sau).toBe('Đã dừng Bám theo vì bạn chuyển sang dự án khác — mở lại dự án "Vlog Đà Lạt" để chạy lại.');
      expect(cauDung(TEN_VIEC_HUY.bamTheo)).toBeNull();
      expect(() => kiemHuy(TEN_VIEC_HUY.nhip)).not.toThrow();
      // Không tra được tên ⇒ bỏ ngày khỏi mã mục.
      datTimTenMuc(null);
      const r = await chayTheoMuc('2026-12-15 CHEO U', async () => { huyViecMuc('2026-12-15 CHEO U'); return cauDung(TEN_VIEC_HUY.phuDe); });
      expect(r).toBe('Đã dừng Phụ đề tự động vì bạn chuyển sang dự án khác — mở lại dự án "CHEO U" để chạy lại.');
    } finally { datTimTenMuc(null); }
  });

  it('layCauDung tách câu dù bị bọc tiền tố; câu lỗi thường ⇒ null', () => {
    const c = 'Đã dừng Roto AI vì bạn chuyển sang dự án khác — mở lại dự án "A" để chạy lại.';
    expect(layCauDung(`Roto lỗi: ${c}`)).toBe(c);
    expect(layCauDung('SAM 2 lỗi (mã null): killed')).toBeNull();
    expect(layCauDung(undefined)).toBeNull();
  });

  it('báo cửa sổ chính MỘT lần cho mỗi việc bị dừng (kiemHuy + catch cùng gọi cauDung)', async () => {
    const bao: string[] = [];
    datBaoDung((c) => bao.push(c));
    try {
      await chayTheoMuc('2026-12-15 V', async () => {
        huyViecMuc('2026-12-15 V');
        try { kiemHuy(TEN_VIEC_HUY.roto); } catch { /* như site */ }
        cauDung(TEN_VIEC_HUY.roto);
        cauDung(TEN_VIEC_HUY.nhip);
      });
      expect(bao).toEqual([
        'Đã dừng Roto AI vì bạn chuyển sang dự án khác — mở lại dự án "V" để chạy lại.',
        'Đã dừng Bắt nhịp vì bạn chuyển sang dự án khác — mở lại dự án "V" để chạy lại.',
      ]);
    } finally { datBaoDung(null); }
  });
});

