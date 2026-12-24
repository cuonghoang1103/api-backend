import type { Metadata } from 'next'
import { CTWORK_APP_STORE, CTLANGUAGE_APP_STORE } from '@/lib/appLinks'

// Trang "link in bio" (12/12/2026) — một địa chỉ duy nhất đặt ở tiểu sử TikTok /
// Instagram / X, dẫn tới mọi kênh và sản phẩm. Tự làm thay Linktree: không tốn
// tiền, nằm trên tên miền của mình, cùng ảnh pixel với bìa fanpage.
// Toàn tiếng Anh (hồ sơ mạng xã hội chốt 11/12 là EN). KHÔNG đăng mục tiêu cá nhân.

export const metadata: Metadata = {
  title: 'Cuong Hoang — Links',
  description: 'Software · AI · Security · DevOps. Everything I build and share, in one place.',
  alternates: { canonical: 'https://cuongthai.com/links' },
  openGraph: {
    title: 'Cuong Hoang — Links',
    description: 'Software · AI · Security · DevOps. Everything I build and share, in one place.',
    url: 'https://cuongthai.com/links',
    siteName: 'CuongThai',
    type: 'profile',
  },
}

type Muc = { nhan: string; phu: string; href: string; bieuTuong: string }

const SAN_PHAM: Muc[] = [
  { nhan: 'cuongthai.com', phu: 'My site: notes, Code Lab, projects', href: 'https://cuongthai.com', bieuTuong: '🌐' },
  { nhan: 'CT Work', phu: 'Project & team workspace · App Store', href: CTWORK_APP_STORE, bieuTuong: '🗂️' },
  { nhan: 'CT Language', phu: 'Learn English, Japanese, Chinese · App Store', href: CTLANGUAGE_APP_STORE, bieuTuong: '🗣️' },
]

const KENH: Muc[] = [
  { nhan: 'YouTube', phu: '@CuongHoangTech', href: 'https://www.youtube.com/@CuongHoangTech', bieuTuong: '▶️' },
  { nhan: 'Facebook', phu: 'Cuong Hoang Tech', href: 'https://www.facebook.com/cuonghoangtech', bieuTuong: '📘' },
  { nhan: 'TikTok', phu: '@cuonghoangtech', href: 'https://www.tiktok.com/@cuonghoangtech', bieuTuong: '🎵' },
  { nhan: 'LinkedIn', phu: 'Cuong Hoang', href: 'https://www.linkedin.com/in/cuong-hoang-843a37258/', bieuTuong: '💼' },
  { nhan: 'GitHub', phu: 'cuonghoang1103', href: 'https://github.com/cuonghoang1103', bieuTuong: '🐙' },
]

const LIEN_HE: Muc[] = [
  { nhan: 'Message me', phu: 'Messenger', href: 'https://m.me/cuonghoangtech', bieuTuong: '💬' },
]

function Nut({ m }: { m: Muc }) {
  return (
    <a
      href={m.href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 rounded-xl border-2 border-[#2b2420] bg-white px-4 py-3 text-left shadow-[3px_3px_0_#2b2420] transition-transform hover:-translate-y-0.5 hover:shadow-[4px_5px_0_#2b2420] active:translate-y-0 active:shadow-[1px_1px_0_#2b2420]"
    >
      <span className="text-2xl leading-none" aria-hidden>{m.bieuTuong}</span>
      <span className="flex min-w-0 flex-col">
        <span className="font-bold text-[#2b2420]">{m.nhan}</span>
        <span className="truncate text-sm text-[#5a4d42]">{m.phu}</span>
      </span>
      <span className="ml-auto text-[#5a4d42]" aria-hidden>↗</span>
    </a>
  )
}

function Nhom({ tieuDe, ds }: { tieuDe: string; ds: Muc[] }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#1d7f86]">{tieuDe}</h2>
      {ds.map((m) => <Nut key={m.href} m={m} />)}
    </section>
  )
}

export default function TrangLienKet() {
  return (
    <main className="min-h-screen bg-[#f0e4d0] px-4 py-10">
      <div className="mx-auto flex max-w-md flex-col gap-7">
        <header className="flex flex-col items-center gap-3 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/og/avatar-cuong.jpg"
            alt="Cuong Hoang"
            width={112}
            height={112}
            className="h-28 w-28 rounded-full border-4 border-[#2b2420] object-cover shadow-[4px_4px_0_#2b2420]"
          />
          <h1 className="text-2xl font-extrabold text-[#2b2420]">Cuong Hoang</h1>
          <p className="font-semibold text-[#1d7f86]">Software Engineer · Node.js · DevOps</p>
          <p className="max-w-xs text-sm text-[#5a4d42]">
            Software, AI, security &amp; DevOps. I build cuongthai.com, CT Work and CT Language, and share what I learn along the way.
          </p>
        </header>

        <Nhom tieuDe="Products" ds={SAN_PHAM} />
        <Nhom tieuDe="Follow" ds={KENH} />
        <Nhom tieuDe="Contact" ds={LIEN_HE} />

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/og/og-bia-pixel.jpg"
          alt="Pixel art: Cuong Hoang shaking hands with the CuongMini bear"
          width={1200}
          height={630}
          className="w-full rounded-xl border-2 border-[#2b2420]"
        />
        <p className="text-center text-xs text-[#5a4d42]">© {new Date().getFullYear()} Cuong Hoang · cuongthai.com</p>
      </div>
    </main>
  )
}
