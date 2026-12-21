'use client';

/**
 * Khối code trong bài đọc của bước lộ trình (mục 74 danh sách GPT, 21/12/2026): trước đây code đơn sắc, chữ nhỏ, không
 * nhãn ngôn ngữ, không nút chép. Nay: tô màu cú pháp (highlight.js — chỉ ngữ pháp của exp-hub/hljsCore, nạp lười nên
 * không nặng trang), nhãn ngôn ngữ, nút "Chép" có trạng thái đọc được bằng trình đọc màn hình, khung nhận focus bàn phím
 * để cuộn ngang bằng phím mũi tên. Màu token theo nền code tối (cả hai giao diện) — bảng màu ở motLoTrinhV2.module.css.
 * Khối không ghi ngôn ngữ ⇒ đoán tự động trong các ngữ pháp có sẵn; đoán không ra ⇒ chữ trơn (vẫn đọc được).
 */

import { useEffect, useState } from 'react';
import s from './motLoTrinhV2.module.css';

const TRAN_TO_MAU = 20_000;

const TEN_NGON_NGU: Record<string, string> = {
  js: 'JavaScript', javascript: 'JavaScript', jsx: 'JSX', ts: 'TypeScript', typescript: 'TypeScript', tsx: 'TSX',
  py: 'Python', python: 'Python', java: 'Java', sql: 'SQL', bash: 'Bash', sh: 'Shell', shell: 'Shell', zsh: 'Shell',
  json: 'JSON', yaml: 'YAML', yml: 'YAML', html: 'HTML', xml: 'XML', css: 'CSS', go: 'Go', rust: 'Rust', php: 'PHP',
  ruby: 'Ruby', csharp: 'C#', cs: 'C#', cpp: 'C++', c: 'C', kotlin: 'Kotlin', swift: 'Swift', dart: 'Dart',
  dockerfile: 'Dockerfile', nginx: 'nginx', ini: 'INI', toml: 'TOML', graphql: 'GraphQL', powershell: 'PowerShell',
  markdown: 'Markdown', md: 'Markdown', groovy: 'Groovy', properties: 'Properties',
};

export function tenNgonNgu(lang: string | null): string | null {
  if (!lang) return null;
  return TEN_NGON_NGU[lang.toLowerCase()] ?? lang;
}

export default function KhoiCodeV2({ lang, code, nn }: { lang: string | null; code: string; nn: 'vi' | 'en' }) {
  const [html, setHtml] = useState<string | null>(null);
  const [langDoan, setLangDoan] = useState<string | null>(null);
  const [daChep, setDaChep] = useState<'ok' | 'loi' | null>(null);

  useEffect(() => {
    let conSong = true;
    setHtml(null);
    setLangDoan(null);
    if (!code || code.length > TRAN_TO_MAU) return;
    void import('@/components/exp-hub/hljsCore')
      .then(({ default: hljs }) => {
        if (!conSong) return;
        try {
          if (lang && hljs.getLanguage(lang)) {
            setHtml(hljs.highlight(code, { language: lang, ignoreIllegals: true }).value);
          } else if (!lang) {
            const r = hljs.highlightAuto(code);
            // Độ tin thấp ⇒ chữ trơn, khỏi tô sai màu một đoạn văn bản/đầu ra lệnh.
            if (r.language && r.relevance >= 5) {
              setHtml(r.value);
              setLangDoan(r.language);
            }
          }
        } catch {
          /* ngữ pháp lỗi ⇒ chữ trơn */
        }
      })
      .catch(() => undefined);
    return () => {
      conSong = false;
    };
  }, [code, lang]);

  useEffect(() => {
    if (!daChep) return;
    const t = setTimeout(() => setDaChep(null), 1800);
    return () => clearTimeout(t);
  }, [daChep]);

  const chep = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setDaChep('ok');
    } catch {
      setDaChep('loi');
    }
  };

  const nhan = tenNgonNgu(lang ?? langDoan);
  const chuNut = daChep === 'ok' ? (nn === 'vi' ? 'Đã chép' : 'Copied') : daChep === 'loi' ? (nn === 'vi' ? 'Không chép được' : 'Copy failed') : nn === 'vi' ? 'Chép' : 'Copy';

  return (
    <div className={s.khoiCode}>
      <div className={s.khoiCodeDau}>
        <span className={s.khoiCodeNhan}>{nhan ?? (nn === 'vi' ? 'Mã' : 'Code')}</span>
        <button type="button" onClick={chep} className={s.khoiCodeNut} aria-live="polite">
          {chuNut}
        </button>
      </div>
      <pre tabIndex={0} aria-label={nhan ? `${nn === 'vi' ? 'Đoạn mã' : 'Code'} ${nhan}` : nn === 'vi' ? 'Đoạn mã' : 'Code'}>
        {html ? (
          // HTML do highlight.js sinh — mọi ký tự của mã đã được thoát; không có HTML thô từ nội dung bài.
          <code className="hljs" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <code>{code}</code>
        )}
      </pre>
    </div>
  );
}
