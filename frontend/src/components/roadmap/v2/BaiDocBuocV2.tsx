'use client';

import { isValidElement, type ReactNode } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useTranslation } from '@/context/LocaleContext';
import KhoiCodeV2 from './KhoiCodeV2';
import s from './motLoTrinhV2.module.css';

/** Chữ thuần của cây con React (nội dung khối ```…``` là chuỗi, nhưng phòng trường hợp bị chia mảnh). */
function chuThuan(n: ReactNode): string {
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  if (Array.isArray(n)) return n.map(chuThuan).join('');
  if (isValidElement<{ children?: ReactNode }>(n)) return chuThuan(n.props.children);
  return '';
}

export interface BaiDocBuocV2Props {
  content: string;
}

export default function BaiDocBuocV2({ content }: BaiDocBuocV2Props) {
  const { locale } = useTranslation();
  const nn: 'vi' | 'en' = locale === 'vi' ? 'vi' : 'en';
  return (
    <div className={s.baiDoc}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a({ href, children }) {
            if (!href) return <span>{children}</span>;
            if (href.startsWith('/') && !href.startsWith('//')) {
              return <Link href={href}>{children}</Link>;
            }
            const ngoai = /^https?:\/\//i.test(href) || href.startsWith('//');
            if (ngoai) {
              return (
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {children}
                </a>
              );
            }
            return <a href={href}>{children}</a>;
          },
          pre({ children }) {
            const con = Array.isArray(children) ? children[0] : children;
            const lop = isValidElement<{ className?: string }>(con) ? con.props.className ?? '' : '';
            const lang = /language-([\w#+-]+)/.exec(lop)?.[1] ?? null;
            const code = chuThuan(con).replace(/\n$/, '');
            return <KhoiCodeV2 lang={lang} code={code} nn={nn} />;
          },
          table({ children }) {
            return (
              <div className={s.bangCuon}>
                <table>{children}</table>
              </div>
            );
          },
          th({ children, ...rest }) {
            return (
              <th scope="col" {...rest}>
                {children}
              </th>
            );
          },
          img({ src, alt }) {
            if (!src) return null;
            // eslint-disable-next-line @next/next/no-img-element
            return <img src={src} alt={alt ?? ''} loading="lazy" />;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
