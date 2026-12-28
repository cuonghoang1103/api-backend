/**
 * Linux & Bash — Chương 20: Làm chủ Windows bằng dòng lệnh (28/12/2026).
 * Nội dung từng bài ở ./windows/*.mjs, mỗi bài viết một lần cho hai thứ tiếng; output chạy thật trên Windows 11 (PowerShell 5.1 và 7.7.1).
 * Phần chưa chạy thật được nói rõ ngay trong bài.
 */
import b1 from './windows/lnx-20-1-vi-sao-windows-nhieu-cua-so.mjs';
import b2 from './windows/lnx-20-2-ban-do-windows.mjs';
import b3 from './windows/lnx-20-3-powershell-hang-ngay.mjs';
import b4 from './windows/lnx-20-4-script-powershell.mjs';
import b5 from './windows/lnx-20-5-cmd-git-bash.mjs';
import b6 from './windows/lnx-20-6-du-an-tren-windows.mjs';
import b7 from './windows/lnx-20-7-lab-chan-doan-windows.mjs';
import b8 from './windows/lnx-20-8-quiz.mjs';

export default {
  title: 'Chapter 20 — Mastering Windows from the command line|||Chương 20 — Làm chủ Windows bằng dòng lệnh',
  description: "Windows từ cơ bản tới nâng cao cho người đã biết bash: vì sao có nhiều cửa sổ dòng lệnh và nên dùng cái nào, bản đồ Windows, PowerShell hằng ngày, viết script chạy được trên máy người khác, đọc tệp .bat và Git Bash, làm dự án Java và Node; cuối chương là phòng tập chẩn đoán năm sự cố.",
  lessons: [b1, b2, b3, b4, b5, b6, b7, b8],
};
