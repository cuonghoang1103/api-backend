/**
 * Dựng ảnh biểu tượng từ SVG bằng CHÍNH Electron (không thêm thư viện vẽ ảnh nào):
 *   build/icon.svg  → build/icon.png (1024) + resources/icon.png (512, cửa sổ Linux)
 *   khay macOS (ảnh "template" đen trên nền trong): resources/trayTemplate.png (16) + @2x (32)
 *   khay Windows/Linux (màu): resources/tray.png (32)
 *
 *   npm run icon     # = electron scripts/lam-icon.mjs
 */
import { app, BrowserWindow } from 'electron';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const goc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const svgIcon = fs.readFileSync(path.join(goc, 'build/icon.svg'), 'utf8');

// Khay macOS: cùng hình khung + vạch sóng của biểu tượng, một màu đen (macOS tự tô theo sáng/tối).
const svgKhay = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-linecap="round">
  <rect x="2.5" y="4" width="19" height="16" rx="2.5" stroke-width="2"/>
  <path d="M7.5 10v4M10.5 8v8M13.5 9.5v5M16.5 11v2" stroke-width="2.2"/>
</svg>`;
const svgKhayMau = svgIcon;

async function ve(svg, co, ra) {
  const w = new BrowserWindow({ width: co, height: co, show: false, transparent: true, frame: false, webPreferences: { offscreen: true } });
  const html = `<html><body style="margin:0;background:transparent"><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" width="${co}" height="${co}"></body></html>`;
  await w.loadURL(`data:text/html;base64,${Buffer.from(html).toString('base64')}`);
  await new Promise((r) => setTimeout(r, 300));
  const anh = await w.webContents.capturePage({ x: 0, y: 0, width: co, height: co });
  fs.mkdirSync(path.dirname(ra), { recursive: true });
  fs.writeFileSync(ra, anh.resize({ width: co, height: co }).toPNG());
  w.destroy();
  console.log('✓', path.relative(goc, ra));
}

app.disableHardwareAcceleration();
app.on('window-all-closed', () => { /* đừng thoát giữa các lượt vẽ */ });
app.whenReady().then(async () => {
  await ve(svgIcon, 1024, path.join(goc, 'build/icon.png'));
  await ve(svgIcon, 512, path.join(goc, 'resources/icon.png'));
  await ve(svgKhay, 16, path.join(goc, 'resources/trayTemplate.png'));
  await ve(svgKhay, 32, path.join(goc, 'resources/trayTemplate@2x.png'));
  await ve(svgKhayMau, 32, path.join(goc, 'resources/tray.png'));
  app.quit();
});
