/**
 * Chụp ĐỦ màn hình (soát giao diện 0.4.8, 20/12/2026): ngoài trang chủ / thư viện còn trình dựng (chọn video, tour,
 * bàn dựng, clip đang chọn ⇒ bảng thuộc tính, tab Phụ đề / Chữ / Âm thanh, hộp Xuất), Cài đặt, Lịch đăng — sáng + tối.
 * Chỉ chạy ở bản chưa đóng gói + chế độ thử (`CTLT_CHUP_DU=1`, gọi từ chupManHinh). Không bấm nút nào làm thay đổi
 * dữ liệu ngoài dự án mẫu của userData tạm.
 */
import type { BrowserWindow } from 'electron';
import fsp from 'node:fs/promises';
import path from 'node:path';

const cho = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function chupDung(w: BrowserWindow, thuMuc: string): Promise<void> {
  await fsp.mkdir(thuMuc, { recursive: true });
  const js = (s: string) => w.webContents.executeJavaScript(s, true) as Promise<unknown>;
  const chup = async (ten: string) => {
    w.webContents.invalidate();
    await cho(400);
    await fsp.writeFile(path.join(thuMuc, `${ten}.png`), (await w.webContents.capturePage()).toPNG());
  };
  const bam = (bieuThuc: string) => js(`(() => { const b = ${bieuThuc}; if (b) b.click(); return !!b; })()`);
  const nutChu = (chu: string) => `[...document.querySelectorAll('button')].find((x) => x.textContent.trim() === ${JSON.stringify(chu)})`;
  const nutNhan = (nhan: string) => `document.querySelector('button[aria-label=${JSON.stringify(nhan)}]')`;

  await bam(nutNhan('Đóng trình phát'));
  await cho(500);
  w.setSize(1440, 900);
  w.center();
  const mucId = (await js('window.ctlt.thuVien().then((d) => d[0] && d[0].id)')) as string | undefined;

  for (const gd of ['sang', 'toi'] as const) {
    await js(`document.documentElement.dataset.theme = '${gd}'; 0`);
    for (const trang of ['trang-chu', 'thu-vien', 'cai-dat', 'dang-bai'] as const) {
      await js(`location.hash = '#/${trang}'; 0`);
      await cho(1500);
      await chup(`${trang}-${gd}`);
    }
    await js(`location.hash = '#/dung'; 0`);
    await cho(1500);
    await chup(`dung-chon-${gd}`);
    if (!mucId) continue;
    // Tour chỉ chụp một lần (giao diện sáng), sau đó đánh dấu xong để các ảnh sau thấy bàn dựng sạch.
    if (gd === 'sang') await js(`localStorage.removeItem('ct-studio-tour-xong'); 0`);
    else await js(`localStorage.setItem('ct-studio-tour-xong', '1'); 0`);
    await js(`location.hash = '#/dung/${encodeURIComponent(mucId)}'; 0`);
    await cho(3500);
    if (gd === 'sang') {
      await chup(`dung-tour-${gd}`);
      await bam(nutChu('Bỏ qua'));
      await js(`localStorage.setItem('ct-studio-tour-xong', '1'); 0`);
      await cho(600);
    }
    await js(`(() => { const v = document.querySelector('.td video'); if (v) { v.pause(); v.currentTime = 4; } })(); 0`);
    await cho(1200);
    await chup(`dung-ban-${gd}`);
    // Chọn clip đầu ⇒ bảng thuộc tính của clip.
    await js(`(() => { const o = document.querySelector('.o-dai'); if (!o) return; const r = o.getBoundingClientRect();
      const x = r.left + Math.min(40, r.width / 2), y = r.top + r.height / 2;
      for (const k of ['pointerdown', 'pointerup', 'click']) o.dispatchEvent(new PointerEvent(k, { bubbles: true, clientX: x, clientY: y, button: 0, pointerId: 1, isPrimary: true })); })(); 0`);
    await cho(900);
    await chup(`dung-clip-chon-${gd}`);
    for (const [nhan, ten] of [['Phụ đề', 'phu-de'], ['Chữ', 'chu'], ['Âm thanh', 'am-thanh'], ['Look', 'look']] as const) {
      await bam(nutNhan(nhan));
      await cho(900);
      await chup(`dung-tab-${ten}-${gd}`);
    }
    await bam(nutNhan('Media'));
    await bam(nutChu('Trợ lý AI'));
    await cho(900);
    await chup(`dung-tro-ly-${gd}`);
    await bam(nutChu('Thuộc tính'));
    await bam(`document.querySelector('.td-tren .nut.xuat')`);
    await cho(1200);
    await chup(`dung-xuat-${gd}`);
    await js(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); 0`);
    await bam(nutChu('Huỷ'));
    await cho(600);
    // Cửa sổ nhỏ nhất (860×600): chữ có tràn / cắt không.
    w.setSize(860, 640);
    await cho(1200);
    await chup(`dung-nho-${gd}`);
    w.setSize(1440, 900);
    await cho(800);
  }
}
