// Dựng công cụ tách người (Apple Vision) cho bản cài macOS: universal arm64 + x86_64 ⇒ resources/bin/ctlt-tach-nguoi.
// Máy không phải macOS / không có swiftc ⇒ bỏ qua (app vẫn chạy, tính năng tách người báo "chưa có").
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const goc = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = path.join(goc, 'native', 'tachNguoi.swift');
const ra = path.join(goc, 'resources', 'bin', 'ctlt-tach-nguoi');
if (process.platform !== 'darwin') { console.log('dung-native: không phải macOS — bỏ qua'); process.exit(0); }
try { execFileSync('swiftc', ['--version'], { stdio: 'ignore' }); } catch { console.log('dung-native: không có swiftc — bỏ qua'); process.exit(0); }
fs.mkdirSync(path.dirname(ra), { recursive: true });
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-native-'));
const phan = [];
for (const arch of ['arm64', 'x86_64']) {
  const o = path.join(tam, arch);
  execFileSync('swiftc', ['-O', '-target', `${arch}-apple-macos12`, '-o', o, src], { stdio: 'inherit' });
  phan.push(o);
}
execFileSync('lipo', ['-create', '-output', ra, ...phan]);
fs.rmSync(tam, { recursive: true, force: true });
console.log('dung-native: xong', ra);
