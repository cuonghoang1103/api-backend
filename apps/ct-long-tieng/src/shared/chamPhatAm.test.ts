import { describe, expect, it } from 'vitest';
import { canHang, chamPhatAm, chiaCauKichBan, chuanTuEn, soThanhChu, tomTatCham, type TuAsr } from './chamPhatAm';
import { KICH_BAN_DO, daniel, dung, linh, phatAm, sai, saiCoPrompt } from './chamPhatAm.mau';

const asr = (ds: Array<[number, number, string, number]>): TuAsr[] => ds.map(([a, b, w, p]) => ({ a, b, w, p }));

describe('chuẩn hoá từ', () => {
  it('chữ thường, bỏ dấu câu, rút gọn, số', () => {
    expect(chuanTuEn('Docker.')).toEqual(['docker']);
    expect(chuanTuEn('-package')).toEqual(['package']);
    expect(chuanTuEn("Don't")).toEqual(['do', 'not']);
    expect(chuanTuEn('can’t')).toEqual(['can', 'not']);
    expect(chuanTuEn("we're")).toEqual(['we', 'are']);
    expect(chuanTuEn('100')).toEqual(['one', 'hundred']);
    expect(chuanTuEn('1,250')).toEqual(['one', 'thousand', 'two', 'hundred', 'fifty']);
    expect(chuanTuEn('3rd')).toEqual(['third']);
    expect(chuanTuEn('20th')).toEqual(['twentieth']);
    expect(chuanTuEn('docker-compose')).toEqual(['docker', 'compose']);
    expect(chuanTuEn('—')).toEqual([]);
    expect(soThanhChu(123)).toBe('one hundred twenty three');
  });
  it('chia câu không cắt e.g. / 3.5', () => {
    expect(chiaCauKichBan('Hi. Use tools, e.g. Docker. Version 3.5 is out!\nNew line')).toEqual(['Hi.', 'Use tools, e.g. Docker.', 'Version 3.5 is out!', 'New line']);
  });
});

describe('căn hàng', () => {
  it('từ ghép Whisper tách đôi, một nửa không chắc ⇒ không báo "nghi"', () => {
    const k = chamPhatAm('Write a Dockerfile.', [{ a: 0, b: 0.3, w: 'Write', p: 0.99 }, { a: 0.3, b: 0.4, w: 'a', p: 0.99 }, { a: 0.4, b: 0.7, w: 'Docker', p: 0.45 }, { a: 0.7, b: 1, w: 'file.', p: 0.95 }]);
    expect(k.tu.map((x) => x.loai)).toEqual(['dung', 'dung', 'dung']);
  });
  it('ghép 2↔1 và thay từ gần giống', () => {
    const b = canHang(['write', 'a', 'dockerfile'], ['write', 'a', 'docker', 'file']);
    expect(b.map((x) => x.k)).toEqual(['khop', 'khop', 'khop']);
    const c = canHang(['tool', 'that', 'packages', 'your'], ['two', 'package', 'is', 'your']);
    expect(c.map((x) => x.k)).toEqual(['thay', 'thieu', 'thay', 'chen', 'khop']);
  });
  it('ừm không bị coi là từ đọc sai', () => {
    const b = canHang(['today', 'i'], ['um', 'today', 'i']);
    expect(b.map((x) => x.k)).toEqual(['chen', 'khop', 'khop']);
  });
});

describe('chấm trên số đo thật (giọng say + Whisper turbo)', () => {
  it('đọc đúng: 100 điểm, không báo nhầm từ nào (Samantha, Daniel, đọc lệch âm)', () => {
    for (const ds of [dung, daniel, phatAm]) {
      const k = chamPhatAm(KICH_BAN_DO, asr(ds));
      expect(k.tu.filter((x) => x.loai !== 'dung').map((x) => x.goc)).toEqual([]);
      expect(k.diem).toBe(100);
      expect(k.chen).toEqual([]);
    }
  });
  it('đọc sai: bắt từ đọc thành từ khác, bỏ sót, ngập ngừng, lặp', () => {
    const k = chamPhatAm(KICH_BAN_DO, asr(sai));
    const loi = Object.fromEntries(k.tu.filter((x) => x.loai !== 'dung').map((x) => [x.goc, x.loai]));
    // Lỗi THẬT trong bản đọc: talk→walk, tool→two, bỏ "that", needs→need, computer→commuter, bỏ "First,", write→ride,
    // bỏ hai "and". Whisper chép "ride" thành "write" (sửa hộ) ⇒ không bắt được; "packages" đọc đúng nhưng Whisper nghe
    // "package is" ⇒ báo nhầm 1 từ.
    expect(loi).toMatchObject({ talk: 'sai', tool: 'sai', that: 'thieu', 'needs.': 'sai', 'computer.': 'sai', 'First,': 'thieu', packages: 'sai' });
    expect(k.tu.filter((x) => x.goc === 'and' && x.loai === 'thieu')).toHaveLength(2);
    expect(k.tu.find((x) => x.goc === 'write')?.loai).toBe('dung');
    expect(k.chen.map((x) => `${x.w}:${x.loai}`)).toEqual(['Um.:ngap', 'is:thua', 'Ah.:ngap', 'you.:lap']);
    expect(k.cau[0].diem).toBe(100);
    expect(k.diem).toBeLessThan(85);
    // Bấm từ thiếu vẫn có mốc để nghe chỗ đó.
    expect(k.tu.find((x) => x.goc === 'that')?.a).toBeGreaterThan(4);
    expect(tomTatCham(k).canLuyen.some((s) => s.includes('"talk" nghe thành "walk"'))).toBe(true);
  });
  it('đưa kịch bản làm prompt: Whisper "sửa hộ" (talk/tool/computer chép đúng) nhưng xác suất tụt ⇒ chỉ còn "nghi"', () => {
    const k = chamPhatAm(KICH_BAN_DO, asr(saiCoPrompt));
    expect(k.tu.find((x) => x.goc === 'talk')?.loai).toBe('nghi');
    expect(k.tu.find((x) => x.goc === 'computer.')?.loai).toBe('nghi');
    expect(k.sai).toBeLessThan(chamPhatAm(KICH_BAN_DO, asr(sai)).sai);
  });
  it('giọng Việt đọc tiếng Anh: nhiều từ bị báo, câu cuối vẫn đúng', () => {
    const k = chamPhatAm(KICH_BAN_DO, asr(linh));
    expect(k.diem).toBeLessThan(80);
    expect(k.cau[k.cau.length - 1].diem).toBe(100);
  });
});
