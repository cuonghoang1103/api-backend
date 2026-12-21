/**
 * ============================================================
 * LỚP NGỮ CẢNH TRANG DÙNG CHUNG — trang nói cho CuongMini biết nó đang hiện gì (21/12/2026)
 * ============================================================
 *
 * Trang học gọi `useNguCanhTrang({ loai, tieuDe, buoc, code, … })` mỗi lần render. Hook chỉ giữ GIÁ TRỊ MỚI NHẤT
 * trong một ref (không re-render ai), và chỉ báo kho đổi phiên bản khi NHÃN đổi (tiêu đề/bước) — để chip
 * "📍 Đang xem: …" trong khung chat cập nhật. Khung chat đọc ngữ cảnh lúc bấm Gửi bằng `layNguCanhHienTai()`.
 *
 * Thứ tự ưu tiên khi lấy:
 *   1. Đăng ký có `uuTien` cao nhất, mới nhất (StepPanel của Roadmap uuTien 1 > trang Roadmap uuTien 0).
 *   2. Đang ở trang học khoá (`giaSuBaiStore.bai` — do `CourseTutor` ghi): khoá › bài + mốc video + chương.
 *   3. Mặc định từ DOM (`lib/nguCanhTrangDom.ts`): tiêu đề + H1/H2 + đoạn chữ đang hiện.
 * Cộng thêm đoạn người dùng vừa bôi đen (nếu có) vào bất kỳ ngữ cảnh nào ở trên.
 *
 * ⚠️ Đăng ký `null` = trang tạm không có gì (vd. đang tải) — rơi xuống tầng dưới.
 * ⚠️ Không persist: ngữ cảnh chỉ sống khi component còn gắn.
 */
'use client';

import { useEffect, useRef } from 'react';
import { create } from 'zustand';
import { chuanHoaNguCanh, nguCanhThanhChu, type NguCanhTrang } from '@/lib/nguCanhTrang';
import { docNguCanhTuDom, layDoanChon, ngheVungChon } from '@/lib/nguCanhTrangDom';
import { useGiaSuBaiStore } from './giaSuBaiStore';
import { hoiCuongMini, useHoiCuongMiniStore } from './hoiCuongMiniStore';

interface DangKy {
  id: number;
  uuTien: number;
  lay: () => NguCanhTrang | null;
}

interface NguCanhTrangState {
  dangKy: DangKy[];
  /** Tăng khi danh sách đăng ký hoặc NHÃN của một đăng ký đổi — chip trong khung chat nghe số này. */
  phienBan: number;
  them: (d: DangKy) => void;
  bo: (id: number) => void;
  bao: () => void;
}

export const useNguCanhTrangStore = create<NguCanhTrangState>((set) => ({
  dangKy: [],
  phienBan: 0,
  them: (d) => set((s) => ({ dangKy: [...s.dangKy.filter((x) => x.id !== d.id), d], phienBan: s.phienBan + 1 })),
  bo: (id) => set((s) => ({ dangKy: s.dangKy.filter((x) => x.id !== id), phienBan: s.phienBan + 1 })),
  bao: () => set((s) => ({ phienBan: s.phienBan + 1 })),
}));

let soDangKy = 0;

/**
 * Đăng ký ngữ cảnh của trang đang hiện. Gọi MỖI LẦN RENDER với giá trị hiện tại (rẻ: chỉ gán ref).
 * Truyền `null` khi chưa có gì để nói (đang tải).
 */
export function useNguCanhTrang(nc: NguCanhTrang | null | undefined, uuTien = 0): void {
  const ref = useRef<NguCanhTrang | null>(nc ?? null);
  ref.current = nc ?? null;
  const idRef = useRef<number>(0);
  if (!idRef.current) idRef.current = ++soDangKy;

  useEffect(() => {
    const id = idRef.current;
    useNguCanhTrangStore.getState().them({ id, uuTien, lay: () => ref.current });
    return () => useNguCanhTrangStore.getState().bo(id);
  }, [uuTien]);

  // Nhãn đổi ⇒ báo chip. Chữ dài (nội dung/code) đổi thì KHÔNG cần báo — Gửi luôn đọc ref mới nhất.
  const nhan = nc ? `${nc.loai}|${nc.tieuDe}|${nc.buoc?.slice(0, 120) ?? ''}|${nc.chan ? 1 : 0}` : '';
  useEffect(() => { useNguCanhTrangStore.getState().bao(); }, [nhan]);
}

/** Ngữ cảnh từ trang học khoá (CourseTutor ghi `bai` + `video` vào giaSuBaiStore). */
function nguCanhBaiHoc(): NguCanhTrang | null {
  const { bai, video } = useGiaSuBaiStore.getState();
  if (!bai) return null;
  const muc = [bai.courseTitle, bai.lessonTitle].filter((x): x is string => !!x);
  let buoc: string | undefined;
  if (video && video.lessonId === bai.lessonId) {
    const giay = video.layGiay();
    if (giay != null && giay > 0) {
      const p = [...video.parts].reverse().find((x) => x.t <= giay);
      const mm = `${Math.floor(giay / 60)}:${String(Math.floor(giay % 60)).padStart(2, '0')}`;
      buoc = `Video đang ở ${mm}${p ? ` — chương "${p.ten}"` : ''}`;
    }
  }
  return { loai: 'bai-hoc', tieuDe: bai.lessonTitle || bai.courseTitle || 'Bài học', muc, buoc };
}

/**
 * Ngữ cảnh MỚI NHẤT của trang đang xem (đã chuẩn hoá + cắt). `null` nếu không có gì.
 * Chỉ gọi ở trình duyệt (lúc Gửi / lúc dựng chip).
 */
export function layNguCanhHienTai(pathname: string, en = false): NguCanhTrang | null {
  if (typeof window === 'undefined') return null;
  ngheVungChon();
  const ds = [...useNguCanhTrangStore.getState().dangKy].sort((a, b) => (b.uuTien - a.uuTien) || (b.id - a.id));
  let nc: NguCanhTrang | null = null;
  for (const d of ds) {
    try { nc = d.lay(); } catch { nc = null; }
    if (nc) break;
  }
  if (!nc) {
    const bai = nguCanhBaiHoc();
    if (bai) {
      // Bài học: thêm chữ đang hiện trong khung nhìn (phần bài đọc / slide) từ DOM.
      const dom = docNguCanhTuDom(pathname, en);
      nc = { ...bai, noiDung: dom.noiDung };
    }
  }
  if (!nc) nc = docNguCanhTuDom(pathname, en);
  if (!nc.duongDan) nc = { ...nc, duongDan: `${window.location.pathname}${window.location.search}` };
  if (!nc.chan) {
    const chon = layDoanChon();
    if (chon) nc = { ...nc, doanChon: chon };
  }
  return chuanHoaNguCanh(nc);
}

/**
 * Nút "Hỏi về bước/đoạn này" của trang học: mở khung CuongMini (ngữ cảnh tự đi kèm qua chip) với câu điền sẵn.
 * Khung nổi không mở được (điện thoại ẩn robot, người dùng tắt trợ lý) ⇒ sang `/chat` với ngữ cảnh dạng CHỮ trong
 * câu chờ — trang `/chat` không gửi trường riêng nên phải nhét vào câu. Trả `true` nếu khung nổi mở.
 */
export function hoiVeTrang(cau: string, pathname: string, en = false): boolean {
  if (hoiCuongMini(cau)) return true;
  const chu = nguCanhThanhChu(layNguCanhHienTai(pathname, en), en);
  if (chu) useHoiCuongMiniStore.getState().hoi(`${chu}\n\n${cau}`);
  return false;
}
