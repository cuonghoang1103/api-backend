'use client';

import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import s from './motLoTrinhV2.module.css';

export interface BaiDocBuocV2Props {
  content: string;
}

export default function BaiDocBuocV2({ content }: BaiDocBuocV2Props) {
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
