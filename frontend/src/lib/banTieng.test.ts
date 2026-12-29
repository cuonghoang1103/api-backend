import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { it, mock } from 'node:test';

import { baoCho, banTieng, CHO_TOI_DA, khiBanTieng, phaThe, phaTieng, themNguonTieng, type Pha, type TrangThaiTieng } from './banTieng';

const the = (x: Partial<HTMLMediaElement> = {}) => ({ paused: false, ended: false, error: null, muted: false, networkState: 1, readyState: 4, currentSrc: 'a', ...x }) as HTMLMediaElement;
it('thẻ audio: chờ tải, phát, dừng, hết, lỗi tệp, không có nguồn, câm', () => {
  assert.deepEqual([the({ readyState: 0, networkState: 2 }), the(), the({ paused: true }), the({ ended: true }), the({ error: {} as MediaError, readyState: 0 }), the({ networkState: 3, readyState: 0 }), the({ muted: true })].map(phaThe), ['cho', 'phat', 'im', 'im', 'im', 'im', 'im'] as Pha[]);
});
it('chờ và phát đều là bận; gỡ bộ phát (chuyển trang) hay bộ phát ném lỗi thì hết bận', () => {
  let t: TrangThaiTieng = { pha: 'cho', luot: 1 }; const go = themNguonTieng(() => t); assert.equal(phaTieng(), 'cho'); assert.ok(banTieng()); t = { pha: 'phat' }; assert.equal(phaTieng(), 'phat'); t = { pha: 'im' }; assert.equal(phaTieng(), 'im'); t = { pha: 'phat' }; go(); assert.equal(phaTieng(), 'im');
  const go2 = themNguonTieng(() => { throw new Error('hỏng'); }); assert.equal(phaTieng(), 'im'); go2();
});
it('chờ mãi không ra tiếng thì hết hạn, không bắt CuongMini im luôn; sang câu khác thì tính lại; đang phát thật thì không có hạn', () => {
  let t: TrangThaiTieng = { pha: 'cho', luot: 1 }; const go = themNguonTieng(() => t); assert.equal(phaTieng(1000), 'cho'); assert.equal(phaTieng(1000 + CHO_TOI_DA), 'cho'); assert.equal(phaTieng(1001 + CHO_TOI_DA), 'im'); t = { pha: 'cho', luot: 2 }; assert.equal(phaTieng(1002 + CHO_TOI_DA), 'cho');
  t = { pha: 'phat' }; assert.equal(phaTieng(9e9), 'phat'); go();
});
it('hỏi máy chủ lấy tệp: bận tới khi lời hứa xong, kể cả khi hỏng', async () => {
  let xong!: () => void; let hong!: (e: Error) => void; const a = baoCho(new Promise<void>((r) => { xong = r; })); assert.equal(phaTieng(), 'cho'); xong(); await a; await Promise.resolve(); assert.equal(phaTieng(), 'im');
  const b = baoCho(new Promise<void>((_, r) => { hong = r; })); assert.equal(phaTieng(), 'cho'); hong(new Error('mạng')); await assert.rejects(b); assert.equal(phaTieng(), 'im');
});
it('đang nói mà bài học bấm loa thì nhường đúng một lần, không canh tiếp', () => {
  mock.timers.enable({ apis: ['setInterval', 'Date'] }); try { let t: TrangThaiTieng = { pha: 'im' }; const go = themNguonTieng(() => t); let n = 0; khiBanTieng(() => { n += 1; }); mock.timers.tick(400); assert.equal(n, 0); t = { pha: 'cho' }; mock.timers.tick(80); assert.equal(n, 1); mock.timers.tick(800); assert.equal(n, 1); const thoi = khiBanTieng(() => { n += 1; }); thoi(); mock.timers.tick(400); assert.equal(n, 1); go(); } finally { mock.timers.reset(); }
});

/* ── Quét mã: tệp nào trong khu ngoại ngữ phát tiếng mà không ai biết thì đỏ ── */
const GOC = new URL('../', import.meta.url); const KHU = ['app/language', 'components/language', 'components/sach-hoc'];
/** Thẻ <audio>, <video> viết trong trang thì banTieng.ts tự thấy; speechSynthesis cũng vậy. Chỉ thẻ tạo bằng new Audio() và Web Audio là phải báo. */
const MO_TAY = /new Audio\b|createElement\(\s*['"](?:audio|video)['"]|createOscillator\(|createBufferSource\(/; const DA_BAO = /theoDoiThe\(new Audio\(|themNguonTieng\(/;
const NGOAI_LE: Record<string, string> = {
  'app/language/linh-vat-sanh/tiengCuongMini.ts': 'chính là tiếng của CuongMini: bên phải nhường, không phải bên được nhường',
  'app/language/[code]/tro-choi/Chung.tsx': 'tiếng tít đúng, sai của trò chơi, dưới nửa giây, không phải lời đọc',
  'components/language/mascot/mascot.tsx': 'tiếng chíp của CuongMini, tự hỏi banTieng() trước khi kêu',
  'components/sach-hoc/vo/khung-canh/amNen.ts': 'tiếng mưa, sóng, gió làm nền: vốn để nghe cùng, tính là bận thì CuongMini câm suốt buổi',
  'components/sach-hoc/wav.ts': 'đổi định dạng bản thu bằng OfflineAudioContext, không ra loa',
};
const boChu = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
it('mọi bộ phát tiếng trong khu ngoại ngữ đều báo; ngoại lệ có ghi lý do và còn dùng tới', () => {
  const thieu: string[] = []; const dung = new Set<string>();
  for (const k of KHU) for (const f of readdirSync(new URL(k + '/', GOC), { recursive: true }) as string[]) {
    if (!/\.tsx?$/.test(f) || /\.test\.tsx?$/.test(f)) continue; const ten = `${k}/${f}`; const ma = boChu(readFileSync(new URL(ten.split('/').map(encodeURIComponent).join('/'), GOC), 'utf8')); if (!MO_TAY.test(ma)) continue;
    if (ten in NGOAI_LE) { dung.add(ten); continue; } if (!DA_BAO.test(ma)) thieu.push(ten);
  }
  assert.deepEqual(thieu, [], 'phát tiếng mà không báo banTieng'); assert.deepEqual(Object.keys(NGOAI_LE).filter((x) => !dung.has(x)), [], 'ngoại lệ thừa');
});
it('mọi new Audio() ở những tệp ấy được bọc, trừ thẻ chỉ để tải trước; bộ đọc dùng chung và CuongMini đều hỏi đúng chỗ', () => {
  const doc = (f: string) => readFileSync(new URL(f.split('/').map(encodeURIComponent).join('/'), GOC), 'utf8');
  for (const f of ['components/language/primitives.tsx', 'components/language/PronunciationTrainer.tsx', 'components/language/ctl/LuyenPhatAm.tsx', 'app/language/[code]/ielts/thi-may/PhongNoi.tsx']) { const ma = boChu(doc(f)); assert.equal((ma.match(/new Audio\(/g) ?? []).length, (ma.match(/theoDoiThe\(new Audio\(/g) ?? []).length, f); }
  assert.match(doc('components/sach-hoc/audio.ts'), /themNguonTieng\(trangThaiDoc\)/); assert.match(doc('lib/giongEl.ts'), /theoDoiThe\(a\)\.play\(\)/); assert.match(doc('lib/notesTts.ts'), /baoCho\(/);
  const p = doc('components/cuongmini/tieng/phatTieng.ts'); assert.match(p, /const coTiengKhac = [^\n]*banTieng\(\)/); assert.equal((p.match(/toi !== lan \|\| document\.hidden \|\| banTieng\(\)/g) ?? []).length, 2); assert.equal((p.match(/canhBaiHoc\(\);/g) ?? []).length, 2);
  const t = doc('app/language/linh-vat-sanh/tiengCuongMini.ts'); assert.equal((t.match(/dangThuAm\(\) \|\| banTieng\(\)/g) ?? []).length, 3); assert.match(t, /khiBanTieng\(haNhoRoiThoi\)/); assert.match(doc('components/language/mascot/mascot.tsx'), /mascotMuted\(\) \|\| banTieng\(\)/);
});
