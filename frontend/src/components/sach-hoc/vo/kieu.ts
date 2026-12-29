/**
 * Vỏ trang bài học mới (22/12/2026) — dùng chung cho tiếng Anh ("tập lời" bàn đĩa than) và tiếng Trung (sách khâu chỉ).
 * Mỗi khoá chỉ đưa vào một bộ ÁO: lớp CSS đặt biến `--vo-*`, vài nhãn, vật trang trí và phần luyện riêng. Cách chia trang,
 * thứ tự nút, tiến độ, gia sư, in… nằm ở VoBaiHoc và giống nhau.
 */
import type { ComponentType, ReactNode, RefObject } from 'react';
import type { Course } from '../course';
import type { Block, Day, Lesson } from '../types';
import type { Plan } from '../lichHoc';
import type { TenTieng } from '@/lib/amThanhHoc';

export type KieuLuyen = { ma: string; ten: string; mo: string };
export type KhungLuyenProps = { ma: string; course: Course; day: Day; lessons: Lesson[]; loggedIn: boolean; onDoi: (ma: string) => void; onVe: () => void; /** Phần học kế tiếp, để luyện xong đi thẳng sang. */ tiep?: { ten: string; mo: () => void } | null };

export type Ao = {
  /** Lớp đặt biến --vo-* và hoạ tiết của khoá. */
  lop: string;
  /** Nút về trang tổng quan: "Về bàn đĩa" · "Về tủ chữ". */
  nhanVe: string;
  /** Tab đầu: "Cả ngày" · "Cả bài". */
  nhanNgay: string;
  /** Tên lớn của buổi trên tab đầu. */
  tenNgay: (course: Course, day: Day) => { ten: string; lang?: string; /** Nghĩa tiếng Việt khi `ten` là tiếng nước ngoài. */ nghia?: string };
  /** Tên một phần trên tab, danh sách và nút (mặc định `course.label(kind)`) — bài pinyin của tiếng Trung có năm phần cùng loại. */
  tenPhan?: (course: Course, lesson: Lesson) => string;
  /** Chữ lớn thay số thứ tự của một phần: 会话, 生词… (tiếng Trung). */
  hanPhan?: (course: Course, lesson: Lesson) => string;
  /** Nút "Hỏi CuongMini" nằm dưới mục lục thay vì trên thanh đầu trang (khi cột gia sư đang ẩn). */
  hoiOMucLuc?: boolean;
  /** Hình bìa ở tab "Cả ngày". */
  Bia?: ComponentType<{ course: Course; day: Day }>;
  /** Vật nhỏ phía trên mục lục (chỉ để trang trí). */
  TrangTri?: ComponentType<{ course: Course; day: Day }>;
  /** Phần luyện mở từ cuối mỗi phần; trả [] nếu ngày này không đủ dữ liệu. */
  luyen?: (lessons: Lesson[]) => KieuLuyen[];
  KhungLuyen?: ComponentType<KhungLuyenProps>;
  /** Tiếng động khi một phần vừa được đánh dấu đã học. */
  tiengXong?: TenTieng;
};

/** Thứ CoursePage giao cho vỏ bài. Mọi trạng thái học (đã học, điểm, lịch, gia sư) vẫn do CoursePage giữ. */
export type VoBaiProps = {
  course: Course;
  /** `n` = 0: nhóm bài đứng ngoài các buổi (Bắt đầu tại đây, các mục tra cứu): không có tab đầu. */
  day: Day;
  /** null = đang ở tab "Cả ngày". */
  lesson: Lesson | null;
  /** Bài có nội dung; undefined = đang tải. */
  full?: Lesson;
  /** Nội dung cả buổi nếu đã tải. */
  noiDung?: Lesson[];
  loiTai: boolean;
  onThuLai: () => void;
  done: string[];
  scores: Record<string, number>;
  plan: Plan | null;
  sanSang: boolean;
  loggedIn: boolean;
  onMoBai: (l: Lesson) => void;
  onMoNgay: () => void;
  onVe: () => void;
  onSach: () => void;
  /** Đánh dấu / bỏ đánh dấu đã học. */
  onDanhDau: (id: string, xong: boolean) => void;
  /** CuongMini khen, chỉ phần kế, rủ nghỉ (loiDan.ts); gọi TRƯỚC onDanhDau vì đếm theo sổ cũ */ onMungXong: (id: string, im: boolean) => void;
  /** Có bài đã chấm thì mới đưa. */
  onXoaDiem?: () => void;
  /** Đổi ⇒ dựng lại các bài tập ở trạng thái trống. */
  luotLam: number;
  /** Video + tài liệu riêng, đứng đầu trang đầu tiên. */
  dauBai?: ReactNode;
  /** Video gắn theo mục: nhận vị trí khối `h` trong bài gốc. */
  sauTieuDe?: (i: number) => ReactNode;
  /** Mở đúng trang chứa bài tập này (Huấn luyện › làm lại). */
  onMoBaiTap: (lessonId: string, quizId: string) => void;
  neoBaiTap: string | null;
  /** Báo trang đang mở để gia sư trả lời đúng trang. */
  onTrang: (t: { ten: string; blocks: Block[] } | null) => void;
  rate: number;
  onRate: (r: number) => void;
  /** Cột gia sư (máy tính); null khi người học đã ẩn. Màn hẹp dùng ngăn kéo của CoursePage. */
  giaSu: ReactNode;
  /** Nút ẩn/hiện chữ phụ trên thanh đầu trang (tiếng Trung: pinyin trên chữ, dòng pinyin). */
  nutChu?: { ten: string; doi: () => void }[];
  onHoi: () => void;
  onTuKiem: () => void;
  giayRef: RefObject<HTMLElement>;
  /** Chỗ thứ hai để đổi phong cách học, cuối trang. */
  nutVo?: ReactNode;
  /** Nút "Phong cách học" ở hàng nút trên cùng, nhận lớp nút của vỏ. */
  nutPhongCach?: (lop: string) => ReactNode;
};
