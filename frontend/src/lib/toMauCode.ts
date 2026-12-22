'use client';

/**
 * Tô màu cú pháp + gắn nút COPY cho mọi khối code trong nội dung bài học.
 *
 * ⚠️ Vì sao cần: nội dung bài (Academy/course/exp-hub/đề thi) được đổ thẳng
 * vào DOM bằng `dangerouslySetInnerHTML`, và **không có gì chạy bộ tô màu**.
 * `globals.css` đã có sẵn bảng màu `.rich-content pre .hljs-*` từ lâu — chú
 * thích trong file còn ghi "future server-side syntax highlighting" — nhưng
 * chưa bao giờ có thẻ `hljs-*` nào được sinh ra, nên toàn bộ code hiện ra
 * **trắng trơn**. Người học phản ánh 19/09/2026: "chỉ có mỗi chữ màu trắng
 * rất khó nhìn".
 *
 * Dùng highlight.js (đã có trong dependencies) chứ không dùng Shiki: các lớp
 * token `hljs-*` khớp sẵn với CSS đang có, và một bài có thể chứa hàng chục
 * khối code — Shiki nặng hơn nhiều cho số lượng đó.
 */

import { useEffect } from 'react';
import { chuDeChep, coLenhTrongPhien } from './chepLenh';

/** Ngôn ngữ cho phép đoán khi khối code KHÔNG khai báo `language-…`. */
const DOAN_TRONG = ['c', 'cpp', 'java', 'python', 'javascript', 'typescript', 'sql', 'bash', 'json', 'xml', 'css'];

let hljsPromise: Promise<typeof import('highlight.js/lib/common').default> | null = null;
function layHljs() {
  // Nạp động để gói highlight.js không nằm trong bundle trang đầu.
  if (!hljsPromise) hljsPromise = import('highlight.js/lib/common').then((m) => m.default);
  return hljsPromise;
}

const NHAN_NGON_NGU: Record<string, string> = {
  cpp: 'C++', c: 'C', csharp: 'C#', java: 'Java', python: 'Python', js: 'JavaScript',
  javascript: 'JavaScript', ts: 'TypeScript', typescript: 'TypeScript', jsx: 'JSX', tsx: 'TSX',
  sql: 'SQL', bash: 'Bash', sh: 'Shell', shell: 'Shell', json: 'JSON', xml: 'XML',
  html: 'HTML', css: 'CSS', yaml: 'YAML', go: 'Go', rust: 'Rust', php: 'PHP', kotlin: 'Kotlin',
};

/** Vỏ lệnh do máy chủ nhận ra (lớp `vo-…`) ⇒ nhãn trên khối. Cùng danh sách với services/course/toMau/voLenh.ts. */
const NHAN_VO: Record<string, string> = {
  terminal: 'Terminal', mongosh: 'mongosh', psql: 'psql', sql: 'SQL', redis: 'redis-cli', python: 'Python', node: 'Node.js', powershell: 'PowerShell', jshell: 'JShell',
};
const voCua = (khoi: HTMLElement) => NHAN_VO[([...khoi.classList].find((c) => c.startsWith('vo-')) ?? '').slice(3)] ?? '';

/** Các lệnh của khối, bỏ dấu nhắc và mọi dòng kết quả; null khi máy chủ không đóng khung lệnh nào. */
export function lenhTrongKhoi(khoi: ParentNode): string | null {
  const ds = [...khoi.querySelectorAll('.mau-dl')].map((l) => [...l.childNodes].map((n) => (n instanceof Element && n.classList.contains('mau-nhac') ? '' : n.textContent ?? '')).join('').replace(/\n$/, ''));
  return ds.length ? ds.join('\n').replace(/\u00a0/g, ' ').replace(/[ \t]+#\s*←[^\n]*/g, '') : null;
}

/** Chữ của khung mà nút chép nằm ngay trong đó (`.out` không có thẻ code bên trong). */
function chuKhongThanh(khung: HTMLElement): string {
  return [...khung.childNodes].filter((n) => !(n instanceof HTMLElement && n.classList.contains('khoi-code-thanh'))).map((n) => n.textContent ?? '').join('');
}

function themNutChep(pre: HTMLElement, code: HTMLElement, nhan: string) {
  if (pre.querySelector('.khoi-code-thanh')) return;
  pre.classList.add('khoi-code');

  // Khối nằm trong nửa tiếng Anh/Việt nào của bài thì nút nói thứ tiếng đó; bài một thứ tiếng thì theo trang.
  const nua = pre.closest('.ml-en, .ml-vi');
  const en = nua ? nua.classList.contains('ml-en') : (pre.closest<HTMLElement>('[data-ml]')?.dataset.ml ?? document.documentElement.lang) === 'en';
  const chuNut = en ? 'Copy' : 'Sao chép';

  const thanh = document.createElement('div');
  thanh.className = 'khoi-code-thanh';

  if (nhan) {
    const ten = document.createElement('span');
    ten.className = 'khoi-code-ngonngu';
    ten.textContent = nhan;
    thanh.appendChild(ten);
  }

  const nut = document.createElement('button');
  nut.type = 'button';
  nut.className = 'khoi-code-chep';
  nut.textContent = chuNut;
  nut.setAttribute('aria-label', en ? 'Copy this code' : 'Sao chép đoạn code');
  nut.addEventListener('click', async () => {
    // textContent lấy đúng code gốc — các thẻ <span> tô màu không ảnh hưởng. Phiên terminal chỉ chép phần lệnh.
    const chu = lenhTrongKhoi(pre) ?? chuDeChep(code === pre ? chuKhongThanh(pre) : code.textContent || '');
    try {
      await navigator.clipboard.writeText(chu);
    } catch {
      // Trình duyệt chặn clipboard (http, quyền, iframe) → lùi về execCommand.
      const ta = document.createElement('textarea');
      ta.value = chu;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch { /* đành chịu */ }
      ta.remove();
    }
    nut.textContent = en ? 'Copied ✓' : 'Đã chép ✓';
    nut.classList.add('da-chep');
    setTimeout(() => { nut.textContent = chuNut; nut.classList.remove('da-chep'); }, 1600);
  });
  thanh.appendChild(nut);
  pre.appendChild(thanh);
}

/** Khối máy chủ đã tô (`mau-xong`, mục 4b): chỉ gắn nút chép, không tải highlight.js và không đoán lại màu. */
function gomKhoiDaTo(goc: HTMLElement) {
  for (const khoi of goc.querySelectorAll<HTMLElement>('.mau-xong')) {
    if (khoi.dataset.daToMau) continue;
    khoi.dataset.daToMau = '1';
    if (khoi.tagName !== 'PRE') {
      const vo = voCua(khoi);
      if (vo || coLenhTrongPhien(khoi.textContent || '')) themNutChep(khoi, khoi, vo);
      continue;
    }
    const code = khoi.querySelector<HTMLElement>(':scope > code');
    if (!code) { themNutChep(khoi, khoi, voCua(khoi)); continue; }
    code.dataset.daToMau = '1';
    const ma = ([...code.classList].find((c) => c.startsWith('language-')) ?? '').slice('language-'.length).toLowerCase();
    themNutChep(khoi, code, voCua(khoi) || NHAN_NGON_NGU[ma] || (ma && ma !== 'text' && ma !== 'plaintext' ? ma.toUpperCase() : ''));
  }
}

/** Tô màu + gắn nút chép cho mọi `<pre><code>` bên trong `goc`. */
export async function toMauTrong(goc: HTMLElement | null) {
  if (!goc) return;
  gomKhoiDaTo(goc);
  const khoi = [...goc.querySelectorAll<HTMLElement>('pre > code')].filter((c) => {
    if (c.dataset.daToMau) return false;
    // ⚠️ Chừa sơ đồ mermaid: nó cũng là <pre><code> nhưng sẽ được mermaid
    // thay bằng SVG. Tô màu vào đó vừa vô ích vừa dễ làm hỏng nguồn sơ đồ.
    if (c.classList.contains('language-mermaid') || c.closest('pre')?.classList.contains('mermaid')) return false;
    return true;
  });
  if (!khoi.length) return;
  // Đánh dấu TRƯỚC khi chờ nạp highlight.js: MutationObserver có thể gọi lần
  // nữa trong lúc chờ, và lần đó không được nhặt lại đúng các khối này.
  for (const c of khoi) c.dataset.daToMau = '1';

  const hljs = await layHljs();
  for (const code of khoi) {
    code.dataset.daToMau = '1';
    const pre = code.parentElement as HTMLPreElement | null;
    if (!pre) continue;

    const lop = [...code.classList].find((c) => c.startsWith('language-'));
    const ma = lop ? lop.slice('language-'.length).toLowerCase() : '';
    const chu = code.textContent || '';

    try {
      if (ma && hljs.getLanguage(ma)) {
        code.innerHTML = hljs.highlight(chu, { language: ma, ignoreIllegals: true }).value;
      } else if (chu.trim().length > 20) {
        const kq = hljs.highlightAuto(chu, DOAN_TRONG);
        // Đoán yếu thì để nguyên còn hơn tô sai màu.
        if (kq.relevance >= 5) code.innerHTML = kq.value;
      }
      code.classList.add('hljs');
    } catch {
      /* khối nào tô hỏng thì để nguyên, KHÔNG làm vỡ cả trang */
    }

    themNutChep(pre, code, NHAN_NGON_NGU[ma] || (ma ? ma.toUpperCase() : ''));
  }
}

/**
 * Chạy lại mỗi khi nội dung đổi (đổi bài, đổi ngôn ngữ hiển thị…).
 * `phuThuoc` là danh sách phụ thuộc giống useEffect.
 */
export function useToMauCode(
  lay: () => HTMLElement | null,
  phuThuoc: unknown[],
) {
  useEffect(() => {
    let huy = false;
    let theoDoi: MutationObserver | null = null;
    let lan = 0;
    // ⚠️ Khung nội dung có thể CHƯA có trong DOM lúc effect chạy: ở trang học,
    // bài đầu tiên đã có `content` ngay khi trang còn hiện vòng xoay tải, nên
    // effect chạy với ref = null rồi không bao giờ chạy lại (id/nội dung không
    // đổi khi khung hiện ra) ⇒ bài mở đầu tiên luôn trắng trơn (báo 30/09/2026).
    // Vì vậy: chờ khung xuất hiện (tối đa ~10 giây), rồi theo dõi khung — React
    // thay innerHTML mà deps không đổi cũng được tô lại.
    const thu = () => {
      if (huy) return;
      const el = lay();
      if (!el) {
        if (++lan < 100) t = setTimeout(thu, 100);
        return;
      }
      void toMauTrong(el);
      theoDoi = new MutationObserver(() => { if (!huy) void toMauTrong(el); });
      theoDoi.observe(el, { childList: true, subtree: true });
    };
    // Đợi một nhịp để `dangerouslySetInnerHTML` gắn xong nội dung.
    let t = setTimeout(thu, 0);
    return () => { huy = true; clearTimeout(t); theoDoi?.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, phuThuoc);
}
