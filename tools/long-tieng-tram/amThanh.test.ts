/**
 * Trạm CT Lồng Tiếng — kiểm ÂM THANH bằng số đo trên tệp thật (ffmpeg): dải nền kéo theo hình không có lỗ im, mọi chỗ nối liền
 * mạch; giọng gốc nằm ~30 dB dưới giọng Việt khi đang đọc. Thiếu ffmpeg ⇒ bỏ qua.
 *   Test: npx tsx --test tools/long-tieng-tram/amThanh.test.ts
 */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { chiaDoan, duongBaoGoc, heSoGocKhiNoi, locGiongGoc, type CuaSo } from './thuatToan.ts';
import { _chiDeThu } from './tram.mts';
import { demLoIm, docMono, mucDb } from './doAm.ts';

const coFf = spawnSync('ffmpeg', ['-version']).status === 0;
const ff = (a: string[]) => execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y', ...a], { maxBuffer: 1 << 28 });

test('keoAm: dải nền kéo theo 10 chỗ kéo dài hình — 0 lỗ im ≥ 2 ms, đúng độ dài, không có bước nhảy ở chỗ nối', { skip: !coFf }, async () => {
  const tm = mkdtempSync(path.join(os.tmpdir(), 'lt-am-'));
  try {
    // "Nhạc nền" giả: hai tiếng sin + ồn nhẹ, không bao giờ im ⇒ mọi mẫu 0 kéo dài đều là do GHÉP.
    const nen = path.join(tm, 'nen.flac');
    ff(['-f', 'lavfi', '-i', "aevalsrc='0.25*sin(2*PI*220*t)+0.15*sin(2*PI*331*t)':s=44100:d=126.5", '-f', 'lavfi', '-i', 'anoisesrc=d=126.5:c=pink:r=44100:a=0.05', '-filter_complex', 'amix=inputs=2:normalize=0', '-ac', '2', '-c:a', 'flac', nen]);
    // Đúng các cửa sổ của lượt "Docker in 100 Seconds" 14/12 (đầu câu, đầu câu sau, độ kéo) + một chỗ giữ khung.
    const cuaSo: CuaSo[] = [
      { a: 12.666667, b: 16.6, f: 1.2203, g: 0 }, { a: 16.6, b: 20.833333, f: 1.1339, g: 0 }, { a: 25.333333, b: 30.333333, f: 1.0733, g: 0 },
      { a: 40.166667, b: 44.7, f: 1.1176, g: 0 }, { a: 44.7, b: 49.033333, f: 1.0538, g: 0 }, { a: 74.766667, b: 78.966667, f: 1.1032, g: 0 },
      { a: 86.633333, b: 90.6, f: 1.0336, g: 0 }, { a: 95.166667, b: 99.766667, f: 1.0942, g: 0 }, { a: 99.766667, b: 103.966667, f: 1.0159, g: 0 },
      { a: 110, b: 111, f: 2, g: 0.7 },
    ];
    const doan = chiaDoan(cuaSo, 126.5);
    const ra = await _chiDeThu.keoAm(nen, doan, path.join(tm, 'nen-ra.flac'), 30);
    const x = docMono(ra, 44100);
    const mong = doan.reduce((s, w) => s + Math.max(1, Math.round(((w.b - w.a) * w.f + w.g) * 30)) / 30, 0);
    assert.ok(Math.abs(x.length / 44100 - mong) < 0.002, `độ dài ${x.length / 44100} so với hình ${mong}`);
    assert.equal(demLoIm(x, 44100, 0.002).length, 0, `còn lỗ im: ${JSON.stringify(demLoIm(x, 44100, 0.002).slice(0, 5))}`);
    // Mức ở cửa sổ 10 ms quanh từng chỗ nối không được sụt quá 6 dB so với mức chung (bản cũ: sụt tới −84 dB).
    const chung = mucDb(x, 0, x.length);
    let t = 0;
    for (const w of doan.slice(0, -1)) {
      t += Math.max(1, Math.round(((w.b - w.a) * w.f + w.g) * 30)) / 30;
      for (let d = -0.03; d <= 0.03; d += 0.005) {
        const m = mucDb(x, Math.round((t + d) * 44100), 441);
        assert.ok(m > chung - 6, `chỗ nối ${t.toFixed(3)} s (${(d * 1000).toFixed(0)} ms): ${m.toFixed(1)} dB so với ${chung.toFixed(1)} dB`);
      }
    }
  } finally { rmSync(tm, { recursive: true, force: true }); }
});

test('giọng gốc trong bản song ngữ: ~30 dB dưới giọng Việt khi đang đọc, mức 15 % ở khoảng nghỉ', { skip: !coFf }, () => {
  const tm = mkdtempSync(path.join(os.tmpdir(), 'lt-am-'));
  try {
    // Giọng Việt giả 1 kHz (−16 LUFS sau loudnorm ≈ sin biên độ ~0,2) nói ở 2–5 s và 6–8 s; giọng gốc giả 3 kHz liên tục.
    const viet = path.join(tm, 'viet.wav'), goc = path.join(tm, 'goc.flac'), bao = path.join(tm, 'bao.wav'), ra = path.join(tm, 'ra.wav');
    ff(['-f', 'lavfi', '-i', "aevalsrc='0.22*sin(2*PI*1000*t)*(between(t,2,5)+between(t,6,8))':s=44100:d=10", '-ac', '2', viet]);
    ff(['-f', 'lavfi', '-i', "aevalsrc='0.3*sin(2*PI*3000*t)':s=44100:d=10", '-ac', '2', '-c:a', 'flac', goc]);
    const lufs = (f: string, af = 'ebur128') => Number(/I:\s*(-?[\d.]+)\s*LUFS/.exec(spawnSync('ffmpeg', ['-nostdin', '-hide_banner', '-i', f, '-af', af, '-f', 'null', '-']).stderr.toString().split('Summary:').pop() ?? '')?.[1] ?? NaN);
    const lufsViet = lufs(viet, 'atrim=2:5,ebur128');
    const khiNoi = heSoGocKhiNoi(lufs(goc), 0.15, 30, lufsViet);
    const env = duongBaoGoc([{ batDau: 2, giay: 3 }, { batDau: 6, giay: 2 }], 10, 0.15, khiNoi, 1000);
    const dau = Buffer.alloc(44); const n = env.byteLength;
    dau.write('RIFF', 0); dau.writeUInt32LE(36 + n, 4); dau.write('WAVEfmt ', 8); dau.writeUInt32LE(16, 16); dau.writeUInt16LE(3, 20); dau.writeUInt16LE(1, 22);
    dau.writeUInt32LE(1000, 24); dau.writeUInt32LE(4000, 28); dau.writeUInt16LE(4, 32); dau.writeUInt16LE(32, 34); dau.write('data', 36); dau.writeUInt32LE(n, 40);
    writeFileSync(bao, Buffer.concat([dau, Buffer.from(env.buffer, env.byteOffset, n)]));
    ff(['-i', viet, '-i', goc, '-i', bao, '-filter_complex', [...locGiongGoc(1, 2, 0.15), '[0:a][g]amix=inputs=2:duration=first:normalize=0[a]'].join(';'), '-map', '[a]', ra]);
    const x = docMono(ra, 44100);
    const tan = (f: number, t0: number, t1: number) => { // Goertzel, dB đỉnh
      const i0 = Math.round(t0 * 44100), m = Math.round((t1 - t0) * 44100), c = 2 * Math.cos((2 * Math.PI * f) / 44100);
      let s1 = 0, s2 = 0; for (let i = 0; i < m; i++) { const s0 = x[i0 + i]! + c * s1 - s2; s2 = s1; s1 = s0; }
      return 20 * Math.log10((2 * Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - c * s1 * s2))) / m + 1e-9);
    };
    const vietKhiNoi = tan(1000, 3, 4), gocKhiNoi = tan(3000, 3, 4), gocNghi = tan(3000, 0.5, 1.5), gocGiua = tan(3000, 5.35, 5.65);
    // Cùng dạng sóng sin ⇒ chênh mức đỉnh = chênh LUFS trừ phần cân K (3 kHz được cộng ~+3 dB so với 1 kHz) ⇒ cho ±4 dB.
    assert.ok(Math.abs(vietKhiNoi - gocKhiNoi - 30) < 4, `giọng gốc dưới giọng Việt ${(vietKhiNoi - gocKhiNoi).toFixed(1)} dB (mong ~30)`);
    assert.ok(Math.abs(gocNghi - 20 * Math.log10(0.3 * 0.15)) < 0.5, `mức nghỉ ${gocNghi.toFixed(1)} dB`);
    assert.ok(Math.abs(gocGiua - gocNghi) < 1, 'khoảng nghỉ 1 s giữa hai câu: giọng gốc lên lại mức 15 %');
    assert.ok(Math.abs(tan(1000, 3, 4) - 20 * Math.log10(0.22)) < 0.3, 'giọng Việt không bị đụng tới');
  } finally { rmSync(tm, { recursive: true, force: true }); }
});
