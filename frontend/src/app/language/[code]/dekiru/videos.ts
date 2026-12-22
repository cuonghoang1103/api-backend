/**
 * 🎬 Video bài giảng tiếng Nhật (mp4 tự làm trên R2) gắn vào ĐÚNG MỤC của bài Dekiru.
 *
 * ⚠️ TỆP SINH TỰ ĐỘNG bởi dự án video: `~/Documents/video-bai-giang/xuat/gan-sach.mts`
 * (đọc `~/Videos/CuongThai-KhoaHoc/<khoá>/<chương>/<bài>/thong-tin.json` có `r2Url` + `neo`). Sửa tay sẽ bị
 * ghi đè ở lần gắn sau — muốn đổi chỗ gắn thì sửa `neo` trong thong-tin.json rồi chạy lại.
 *
 * Dạng: `{ [lessonId]: { [neo]: VideoMuc[] } }` (VideoNeoMap, components/sach-hoc/types.ts)
 *  - `lessonId` = id bài, đúng `?bai=…` (vd `b6-ngu-phap`, `b0-hiragana`, `bat-dau`, `de-luyen-b6-7`).
 *  - `neo` = `'dau-bai'` (ngay dưới "Mục tiêu") hoặc `'#<đầu tiêu đề mục>'` (vd `'#ポイント 48'`,
 *    `'#2. Bảng 46 chữ'`, `'#Thể て'`) — video hiện NGAY DƯỚI tiêu đề đó. Đầu bài tự có mục
 *    "🎬 Video của bài" liệt kê mọi video, bấm nhảy tới mục.
 * Không phải đụng tệp nội dung bài (baiN.ts) hay manifest.
 */
import type { VideoNeoMap } from '@/components/sach-hoc/types';

export const VIDEO_NEO: VideoNeoMap = {
  "s113-b1-01-chao-hoi-ten": {
    "dau-bai": [
      { id: "jp-s113-b1-01", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/03-bai-1/03-01-chao-lan-dau-noi-ten-hoi-ten-4df83421.mp4", tieuDe: "Tự giới thiệu: chào lần đầu, nói tên, hỏi tên", thoiLuongGiay: 574 },
    ],
  },
  "s113-b1-02-nuoc-nguoi": {
    "dau-bai": [
      { id: "jp-s113-b1-02", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/03-bai-1/03-02-ten-nuoc-nguoi-nuoc-nao-khong-phai-00f1e709.mp4", tieuDe: "Tên nước, người nước nào và cách trả lời không phải", thoiLuongGiay: 550 },
    ],
  },
  "s113-b1-03-truong-nghe": {
    "dau-bai": [
      { id: "jp-s113-b1-03", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/03-bai-1/03-03-truong-hoc-nghe-nghiep-no-0c359b83.mp4", tieuDe: "Trường học, nghề nghiệp và trợ từ no: sinh viên của trường nào", thoiLuongGiay: 530 },
    ],
  },
  "s113-b1-04-tuoi-ngay-sinh": {
    "dau-bai": [
      { id: "jp-s113-b1-04", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/03-bai-1/03-04-tuoi-thang-ngay-sinh-nhat-c078bbee.mp4", tieuDe: "Tuổi, tháng, ngày và hỏi sinh nhật", thoiLuongGiay: 631 },
    ],
  },
  "s113-b1-05-so-thich": {
    "dau-bai": [
      { id: "jp-s113-b1-05", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/03-bai-1/03-05-so-thich-to-mo-giong-nhau-73bbf9c0.mp4", tieuDe: "Sở thích, trợ từ to (và) và mo (cũng)", thoiLuongGiay: 488 },
    ],
  },
  "s113-b1-06-tong-hop-noi-han": {
    "dau-bai": [
      { id: "jp-s113-b1-06", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/03-bai-1/03-06-tu-gioi-thieu-day-du-khuon-thi-noi-37aebda7.mp4", tieuDe: "Tự giới thiệu đầy đủ bảy câu và khuôn đề thi nói Bài 1", thoiLuongGiay: 602 },
    ],
  },
  "s113-b2-01-noi-chon-toa-nha": {
    "dau-bai": [
      { id: "jp-s113-b2-01", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/04-bai-2/04-01-hoi-cho-toa-nha-tang-may-24fae58e.mp4", tieuDe: "Hỏi chỗ trong toà nhà: ở đâu, tầng mấy", thoiLuongGiay: 533 },
    ],
  },
  "s113-b2-02-do-vat-gan-xa": {
    "dau-bai": [
      { id: "jp-s113-b2-02", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/04-bai-2/04-02-do-vat-gan-xa-kore-sore-are-5f6e3f05.mp4", tieuDe: "Chỉ đồ vật: cái này, cái đó, cái kia", thoiLuongGiay: 500 },
    ],
  },
  "s113-b2-03-so-va-gia-tien": {
    "dau-bai": [
      { id: "jp-s113-b2-03", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/04-bai-2/04-03-so-dem-va-gia-tien-2737422c.mp4", tieuDe: "Số và giá tiền: đọc hàng chục, trăm, nghìn, vạn và hỏi bao nhiêu tiền", thoiLuongGiay: 610 },
    ],
  },
  "s113-b2-04-sieu-thi-mua-do": {
    "dau-bai": [
      { id: "jp-s113-b2-04", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/04-bai-2/04-04-sieu-thi-wo-kudasai-dem-tsu-a729eda6.mp4", tieuDe: "Mua đồ ở siêu thị: cho tôi ~ và cách đếm tsu", thoiLuongGiay: 491 },
    ],
  },
  "s113-b2-05-nha-hang-goi-mon": {
    "dau-bai": [
      { id: "jp-s113-b2-05", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/04-bai-2/04-05-nha-hang-goi-mon-nan-no-doko-no-1d6324c1.mp4", tieuDe: "Nhà hàng: gọi món, hỏi món gì và của nước nào", thoiLuongGiay: 526 },
    ],
  },
  "s113-b2-06-cua-ai-tieng-gi-tong-hop": {
    "dau-bai": [
      { id: "jp-s113-b2-06", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/04-bai-2/04-06-cua-ai-tieng-gi-tong-hop-bai-2-984a8eec.mp4", tieuDe: "Của ai, tiếng gì và tổng hợp Bài 2 cùng khuôn đề thi nói", thoiLuongGiay: 570 },
    ],
  },
  "s113-b3-01-doc-gio-hoi-gio-mo-cua": {
    "dau-bai": [
      { id: "jp-s113-b3-01", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/05-bai-3/05-01-doc-gio-phut-hoi-gio-mo-cua-952fbcf6.mp4", tieuDe: "Đọc giờ, phút và hỏi giờ mở cửa", thoiLuongGiay: 609 },
    ],
  },
  "s113-b3-02-thu-thang-ngay-lich-nam": {
    "dau-bai": [
      { id: "jp-s113-b3-02", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/05-bai-3/05-02-thu-thang-ngay-lich-nam-61f20ffb.mp4", tieuDe: "Thứ, tháng, ngày: đọc ngày đặc biệt và hỏi bao giờ", thoiLuongGiay: 674 },
    ],
  },
  "s113-b3-03-dong-tu-masu-he-wo": {
    "dau-bai": [
      { id: "jp-s113-b3-03", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/05-bai-3/05-03-dong-tu-masu-tro-tu-e-o-750dcbf1.mp4", tieuDe: "Động từ đuôi masu, phủ định masen và hai trợ từ e (đi đâu), o (làm gì)", thoiLuongGiay: 664 },
    ],
  },
  "s113-b3-04-ni-gio-de-noi-ke-mot-ngay": {
    "dau-bai": [
      { id: "jp-s113-b3-04", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/05-bai-3/05-04-tro-tu-ni-de-ke-mot-ngay-2ee9007a.mp4", tieuDe: "Trợ từ ni (mốc giờ) và de (nơi làm việc): kể một ngày của mình", thoiLuongGiay: 564 },
    ],
  },
  "s113-b3-05-ya-nado-nanimo-dokoemo": {
    "dau-bai": [
      { id: "jp-s113-b3-05", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/05-bai-3/05-05-ya-nado-nani-mo-doko-e-mo-7f3deb1d.mp4", tieuDe: "Liệt kê vài thứ với ya, nado và nói không gì cả, không đâu cả", thoiLuongGiay: 664 },
    ],
  },
  "s113-b3-06-chu-han-gio-thu-buoi": {
    "dau-bai": [
      { id: "jp-s113-b3-06", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/05-bai-3/05-06-chu-han-gio-thu-buoi-b3d1fa87.mp4", tieuDe: "Chữ Hán Bài 3: giờ, thứ, buổi trong ngày (11 chữ)", thoiLuongGiay: 827 },
    ],
  },
  "s113-b3-07-on-bai-3-thi-noi-lesson-3": {
    "dau-bai": [
      { id: "jp-s113-b3-07", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/05-bai-3/05-07-on-bai-3-luyen-thi-noi-jpd113-68af7282.mp4", tieuDe: "Ôn Bài 3 và luyện thi nói JPD113: khuôn đề, cách chấm, 10 dạng câu hỏi", thoiLuongGiay: 531 },
    ],
  },
  "b4-hoi-thoai": {
    "dau-bai": [
      { id: "jp-b4-0", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/06-bai-4/06-01-hoi-thoai-que-ban-o-dau-553f59c1.mp4", tieuDe: "Hội thoại Bài 4: quê bạn ở đâu, là nơi thế nào", thoiLuongGiay: 734 },
    ],
  },
  "b4-tu-vung": {
    "dau-bai": [
      { id: "jp-b4-tv1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/06-bai-4/06-02-tu-vung-huong-tau-xe-canh-vat-a64c4161.mp4", tieuDe: "Từ vựng Bài 4 (1): phương hướng, tàu xe, cảnh vật", thoiLuongGiay: 593 },
    ],
    "#5. Tính từ đuôi い": [
      { id: "jp-b4-tv2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/06-bai-4/06-03-tu-vung-tinh-tu-thoi-tiet-mui-vi-1e132f38.mp4", tieuDe: "Từ vựng Bài 4 (2): tính từ, thời tiết, mùi vị", thoiLuongGiay: 663 },
    ],
  },
  "b4-ngu-phap": {
    "#ポイント 24": [
      { id: "jp-b4-chia", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/06-bai-4/06-04-bang-chia-tinh-tu-i-na-7f8d6692.mp4", tieuDe: "Bảng chia tính từ đuôi i và đuôi na: khẳng định, phủ định", thoiLuongGiay: 485 },
    ],
    "#ポイント 25": [
      { id: "jp-b4-p1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/06-bai-4/06-05-diem-24-27-ta-noi-chon-mua-muc-do-0cf9e971.mp4", tieuDe: "Điểm 24–27: tả nơi chốn, tính từ trước danh từ, mùa, rất – hơi – không lắm", thoiLuongGiay: 668 },
    ],
    "#ポイント 28": [
      { id: "jp-b4-p2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/06-bai-4/06-06-diem-28-31-co-gi-o-dau-bao-lau-0aa2a34a.mp4", tieuDe: "Điểm 28–31: ở đâu có gì, nằm ở đâu, đi bao lâu, bằng gì", thoiLuongGiay: 704 },
    ],
    "#ポイント 32": [
      { id: "jp-b4-p3", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/06-bai-4/06-07-diem-32-36-the-nao-va-nhung-nhi-9784eabe.mp4", tieuDe: "Điểm 32–36: như thế nào, thấy sao, và, nhưng, nhỉ", thoiLuongGiay: 583 },
    ],
  },
  "b4-han-lop": {
    "dau-bai": [
      { id: "jp-b4-kj", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/06-bai-4/06-08-chu-han-lop-bai-4-670d6898.mp4", tieuDe: "Chữ Hán của lớp Bài 4: Đông, Kinh, Quốc, Khu, Thị, Danh, Tiền, Nam, Nữ", thoiLuongGiay: 600 },
    ],
  },
  "b4-noi": {
    "dau-bai": [
      { id: "jp-b4-noi", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/06-bai-4/06-09-noi-gioi-thieu-que-toi-cau-thi-7ddc9687.mp4", tieuDe: "Luyện nói: giới thiệu quê tôi và câu hỏi thi Bài 4", thoiLuongGiay: 499 },
    ],
  },
  "b5-hoi-thoai": {
    "dau-bai": [
      { id: "jp-b5-0", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/07-bai-5/07-01-hoi-thoai-cuoi-tuan-da-lam-gi-9365e05f.mp4", tieuDe: "Hội thoại Bài 5: cuối tuần đã làm gì, thấy thế nào, kỳ nghỉ tới", thoiLuongGiay: 778 },
    ],
  },
  "b5-tu-vung": {
    "dau-bai": [
      { id: "jp-b5-tv1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/07-bai-5/07-02-tu-vung-thoi-gian-noi-chon-viec-lam-ba3570ba.mp4", tieuDe: "Từ vựng Bài 5 (1): thời gian, nơi chốn, người đi cùng, việc làm", thoiLuongGiay: 746 },
    ],
    "#4. Đồ vật": [
      { id: "jp-b5-tv2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/07-bai-5/07-03-tu-vung-do-vat-cam-tuong-thich-muon-d8e2a91c.mp4", tieuDe: "Từ vựng Bài 5 (2): đồ vật, tính từ cảm tưởng, thích – muốn – tại sao", thoiLuongGiay: 583 },
    ],
  },
  "b5-ngu-phap": {
    "#Bảng tổng": [
      { id: "jp-b5-chia", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/07-bai-5/07-04-bang-chia-qua-khu-4-loai-tu-5ca3605c.mp4", tieuDe: "Bảng chia quá khứ: động từ, tính từ đuôi i, đuôi na, danh từ", thoiLuongGiay: 602 },
    ],
    "#ポイント 37": [
      { id: "jp-b5-p1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/07-bai-5/07-05-diem-37-38-da-lam-gi-the-nao-231bd763.mp4", tieuDe: "Điểm 37–38: đã làm gì, thấy thế nào", thoiLuongGiay: 626 },
    ],
    "#ポイント 39": [
      { id: "jp-b5-p2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/07-bai-5/07-06-diem-39-43-thich-muon-di-de-lam-65654606.mp4", tieuDe: "Điểm 39–43: thích, muốn có, muốn làm, đi để làm gì", thoiLuongGiay: 737 },
    ],
    "#ポイント 44": [
      { id: "jp-b5-p3", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/07-bai-5/07-07-diem-44-47-tai-sao-sau-do-voi-ai-4f4434ee.mp4", tieuDe: "Điểm 44–47: tại sao, sau đó, với ai, vì… nên + tổng hợp trợ từ", thoiLuongGiay: 699 },
    ],
  },
  "b5-han-lop": {
    "dau-bai": [
      { id: "jp-b5-kj", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/07-bai-5/07-08-chu-han-lop-bai-5-c40d2643.mp4", tieuDe: "Chữ Hán của lớp Bài 5: Tiên, Chu, Mỗi, Ngọ, Hậu, Kiến, Thực, Ẩm, Mãi, Vật, Hành, Hưu", thoiLuongGiay: 820 },
    ],
  },
  "b5-noi": {
    "dau-bai": [
      { id: "jp-b5-noi", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/07-bai-5/07-09-noi-cuoi-tuan-cua-toi-cau-thi-e9295d0f.mp4", tieuDe: "Luyện nói: cuối tuần của tôi và câu hỏi thi Bài 5", thoiLuongGiay: 664 },
    ],
  },
  "b6-hoi-thoai": {
    "dau-bai": [
      { id: "jp-b6-0", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/08-bai-6/08-01-hoi-thoai-ru-di-choi-chon-cho-hen-gap-4f8010f8.mp4", tieuDe: "Hội thoại Bài 6: rủ đi chơi, chọn chỗ, hẹn gặp", thoiLuongGiay: 780 },
    ],
  },
  "b6-tu-vung": {
    "dau-bai": [
      { id: "jp-b6-tv1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/08-bai-6/08-02-tu-vung-thoi-gian-giai-tri-do-an-92c9fc7d.mp4", tieuDe: "Từ vựng Bài 6 (1): kế hoạch, giải trí, đồ vật, ăn uống", thoiLuongGiay: 719 },
    ],
    "#E. Tính từ & từ so sánh": [
      { id: "jp-b6-tv2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/08-bai-6/08-03-tu-vung-so-sanh-pho-tu-cau-giao-tiep-fdf83742.mp4", tieuDe: "Từ vựng Bài 6 (2): so sánh, phó từ, câu giao tiếp, 8 câu mẫu", thoiLuongGiay: 676 },
    ],
  },
  "b6-ngu-phap": {
    "#ポイント 48": [
      { id: "jp-b6-p1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/08-bai-6/08-04-diem-48-49-ru-nhan-loi-tu-choi-c2c5ec16.mp4", tieuDe: "Điểm 48–49: rủ, nhận lời, từ chối khéo", thoiLuongGiay: 705 },
    ],
    "#ポイント 50": [
      { id: "jp-b6-p2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/08-bai-6/08-05-diem-50-52-co-hen-su-kien-may-ve-2a7dbc95.mp4", tieuDe: "Điểm 50–52: có hẹn, có sự kiện ở đâu, có mấy vé", thoiLuongGiay: 819 },
    ],
    "#ポイント 53": [
      { id: "jp-b6-p3", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/08-bai-6/08-06-diem-53-56-nhat-hon-chon-mot-trong-hai-1e88fed3.mp4", tieuDe: "Điểm 53–56: nhất, hơn, chọn một trong hai", thoiLuongGiay: 742 },
    ],
    "#ポイント 57": [
      { id: "jp-b6-p4", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/08-bai-6/08-07-diem-57-60-da-chua-goi-y-ne-yo-4b694852.mp4", tieuDe: "Điểm 57–60: đã… chưa, gợi ý, đuôi câu ne và yo", thoiLuongGiay: 642 },
    ],
  },
  "b6-han-lop": {
    "dau-bai": [
      { id: "jp-b6-kj", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/08-bai-6/08-08-chu-han-lop-bai-6-cabeee7a.mp4", tieuDe: "Chữ Hán của lớp Bài 6: Lai, Quy, Hội, Xã, Văn, Độc, Thư, Kim, Thoại", thoiLuongGiay: 768 },
    ],
  },
  "b6-noi": {
    "dau-bai": [
      { id: "jp-b6-noi", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/08-bai-6/08-09-noi-ru-chon-hen-cau-thi-a5ac3dd5.mp4", tieuDe: "Luyện nói: rủ, chọn, hẹn và câu hỏi thi Bài 6", thoiLuongGiay: 666 },
    ],
  },
  "b7-hoi-thoai": {
    "dau-bai": [
      { id: "jp-b7-0", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09-bai-7/09-01-hoi-thoai-hoi-duong-chuan-bi-tiec-651be1a2.mp4", tieuDe: "Hội thoại Bài 7: hỏi đường, chuẩn bị tiệc, vui tiệc", thoiLuongGiay: 839 },
    ],
  },
  "b7-tu-vung": {
    "dau-bai": [
      { id: "jp-b7-tv1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09-bai-7/09-02-tu-vung-vi-tri-duong-pho-bep-e20238c7.mp4", tieuDe: "Từ vựng Bài 7 (1): vị trí, đường phố, gọi điện, nhà bếp", thoiLuongGiay: 726 },
    ],
    "#E.": [
      { id: "jp-b7-tv2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09-bai-7/09-03-tu-vung-dong-tu-chuan-bi-tiec-o-bua-tiec-4876b145.mp4", tieuDe: "Từ vựng Bài 7 (2): động từ chuẩn bị tiệc, ở bữa tiệc, 5 câu mẫu", thoiLuongGiay: 736 },
    ],
  },
  "b7-ngu-phap": {
    "#Thể て": [
      { id: "jp-b7-chia", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09-bai-7/09-04-the-te-ba-nhom-dong-tu-118410a4.mp4", tieuDe: "Thể te: ba nhóm động từ và bài hát quy tắc", thoiLuongGiay: 789 },
    ],
    "#ポイント 61": [
      { id: "jp-b7-p1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09-bai-7/09-05-diem-61-62-o-dau-o-do-co-gi-8b16b273.mp4", tieuDe: "Điểm 61–62: ai ở đâu, ở đó có gì", thoiLuongGiay: 548 },
    ],
    "#ポイント 63": [
      { id: "jp-b7-p2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09-bai-7/09-06-diem-63-66-71-nho-cach-lam-bang-gi-b01bfdb5.mp4", tieuDe: "Điểm 63, 66, 71: nhờ làm, cách làm, làm bằng gì", thoiLuongGiay: 669 },
    ],
    "#ポイント 64": [
      { id: "jp-b7-p3", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09-bai-7/09-07-diem-64-65-dang-lam-de-toi-giup-c934cac8.mp4", tieuDe: "Điểm 64–65: đang làm gì, để tôi giúp nhé", thoiLuongGiay: 539 },
    ],
    "#ポイント 67": [
      { id: "jp-b7-p4", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09-bai-7/09-08-diem-67-70-con-het-ai-cai-nao-1bff6cab.mp4", tieuDe: "Điểm 67–70: còn hay hết, ai làm, cái nào", thoiLuongGiay: 632 },
    ],
  },
  "chia-dong-tu": {
    "dau-bai": [
      { id: "jp-b7-chia", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09-bai-7/09-04-the-te-ba-nhom-dong-tu-118410a4.mp4", tieuDe: "Thể te: ba nhóm động từ và bài hát quy tắc", thoiLuongGiay: 789 },
    ],
  },
  "b7-han-lop": {
    "dau-bai": [
      { id: "jp-b7-kj", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09-bai-7/09-09-chu-han-lop-bai-7-6b342c17.mp4", tieuDe: "Chữ Hán của lớp Bài 7: Ngôn, Bối, Điền, Lực, Môn, Tự, Nhục, Liệu, Lý, Dã, Bán, Đại, Tiểu", thoiLuongGiay: 861 },
    ],
  },
  "b7-noi": {
    "dau-bai": [
      { id: "jp-b7-noi", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09-bai-7/09-10-noi-vi-tri-dang-lam-nho-va-cau-thi-bfc829c0.mp4", tieuDe: "Luyện nói: vị trí, đang làm gì, nhờ vả và câu hỏi thi Bài 7", thoiLuongGiay: 652 },
    ],
  },
  "slot-01-l4-1-vi-tri-thoi-gian-di-duong": {
    "dau-bai": [
      { id: "jp-s45-s01", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09a-slide-lop-b4-5/01-slot-01-que-o-dau-di-mat-bao-lau-c16cc762.mp4", tieuDe: "Slot 1: quê bạn ở đâu, đi mất bao lâu", thoiLuongGiay: 775 },
    ],
  },
  "slot-02-l4-2-tinh-tu-kanji-4": {
    "dau-bai": [
      { id: "jp-s45-s02", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09a-slide-lop-b4-5/02-slot-02-tinh-tu-i-na-va-9-chu-han-37ffb2c1.mp4", tieuDe: "Slot 2: tính từ đuôi i, đuôi na và 9 chữ Hán Bài 4", thoiLuongGiay: 900 },
    ],
  },
  "slot-03-l4-2-tiep-l4-3-aru-soshite-ga-thoi-tiet": {
    "dau-bai": [
      { id: "jp-s45-s03", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09a-slide-lop-b4-5/03-slot-03-co-gi-o-do-va-thoi-tiet-563ae067.mp4", tieuDe: "Slot 3: ở đó có gì, và, nhưng, thời tiết", thoiLuongGiay: 804 },
    ],
  },
  "slot-04-l4-3-tiep-on-tap-b4": {
    "dau-bai": [
      { id: "jp-s45-s04", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09a-slide-lop-b4-5/04-slot-04-tong-on-bai-4-thoi-tiet-do-an-b2145412.mp4", tieuDe: "Slot 4: tổng ôn Bài 4 — thời tiết, vị giác, món ăn", thoiLuongGiay: 607 },
    ],
  },
  "slot-09-kanji-5-on-tap-l5-chua-b5": {
    "dau-bai": [
      { id: "jp-s45-s09", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09a-slide-lop-b4-5/05-slot-09-on-chu-han-5-va-tong-on-bai-5-83fe91ca.mp4", tieuDe: "Slot 9: ôn chữ Hán Bài 5 và tổng ôn ngữ pháp Bài 5", thoiLuongGiay: 465 },
    ],
  },
  "bt-b45-tu-vung-ngu-phap-dap-an": {
    "#A. BT từ vựng Bài 4": [
      { id: "jp-s45-bt1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09a-slide-lop-b4-5/06-chua-bt-tu-vung-ngu-phap-bai-4-6ab2f65c.mp4", tieuDe: "Chữa bài tập của môn: từ vựng và ngữ pháp Bài 4", thoiLuongGiay: 694 },
    ],
    "#C. BT từ vựng Bài 5": [
      { id: "jp-s45-bt2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09a-slide-lop-b4-5/07-chua-bt-tu-vung-ngu-phap-bai-5-75a41378.mp4", tieuDe: "Chữa bài tập của môn: từ vựng và ngữ pháp Bài 5", thoiLuongGiay: 706 },
    ],
  },
  "on-giua-ky-b4-5-dap-an": {
    "#PHẦN TRẮC NGHIỆM — I. Chữ Hán": [
      { id: "jp-s45-gk1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09a-slide-lop-b4-5/08-on-giua-ky-trac-nghiem-chu-han-ngu-phap-c0071a3a.mp4", tieuDe: "Ôn giữa kỳ B4–5: phần trắc nghiệm chữ Hán và ngữ pháp", thoiLuongGiay: 755 },
    ],
    "#PHẦN VIẾT — I. Điền trợ từ": [
      { id: "jp-s45-gk2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09a-slide-lop-b4-5/09-on-giua-ky-phan-viet-va-kanji-mid-05b46546.mp4", tieuDe: "Ôn giữa kỳ B4–5: phần viết và đọc Kanji Mid", thoiLuongGiay: 608 },
    ],
  },
  "slot-10-on-kanji5-l6-1": {
    "dau-bai": [
      { id: "jp-s67-s10", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/01-slot-10-on-han-tu-5-roi-ban-di-choi-f13edd38.mp4", tieuDe: "Slot 10: chữ Hán Bài 5 và rủ bạn đi chơi", thoiLuongGiay: 665 },
    ],
  },
  "slot-11-test1-l6-1-tiep": {
    "dau-bai": [
      { id: "jp-s67-s11", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/02-slot-11-su-kien-de-ga-arimasu-va-dem-ve-50502727.mp4", tieuDe: "Slot 11: sự kiện, phân biệt ni và de, đếm vé", thoiLuongGiay: 484 },
    ],
  },
  "slot-12-l6-2-docchi": {
    "dau-bai": [
      { id: "jp-s67-s12", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/03-slot-12-so-sanh-nhat-hon-hoi-chon-01d51acb.mp4", tieuDe: "Slot 12: so sánh nhất, hơn, chọn một trong hai", thoiLuongGiay: 455 },
    ],
  },
  "slot-13-l6-3-yakusoku": {
    "dau-bai": [
      { id: "jp-s67-s13", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/04-slot-13-hen-ngay-gio-mou-mada-yo-ne-81d48af7.mp4", tieuDe: "Slot 13: hẹn ngày giờ với mou, mada, yo, ne", thoiLuongGiay: 501 },
    ],
  },
  "slot-15-on-kanji6-l7-1": {
    "dau-bai": [
      { id: "jp-s67-s15", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/05-slot-15-vi-tri-arimasu-imasu-va-hoi-duong-bd04f787.mp4", tieuDe: "Slot 15: vị trí, arimasu và imasu, hỏi đường", thoiLuongGiay: 525 },
    ],
  },
  "slot-16-l7-2-chuan-bi-tiec": {
    "dau-bai": [
      { id: "jp-s67-s16", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/06-slot-16-nhom-dong-tu-the-te-kudasai-de-00f1bf84.mp4", tieuDe: "Slot 16: nhóm động từ, thể te, te kudasai và trợ từ de", thoiLuongGiay: 536 },
    ],
  },
  "slot-17-l7-2-tiep-kanji7": {
    "dau-bai": [
      { id: "jp-s67-s17", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/07-slot-17-cach-lam-dono-dore-chu-han-bai-7-ced2b83b.mp4", tieuDe: "Slot 17: cách làm, dono và dore, chữ Hán Bài 7", thoiLuongGiay: 497 },
    ],
  },
  "slot-18-l7-3-tiec": {
    "dau-bai": [
      { id: "jp-s67-s18", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/08-slot-18-dang-lam-gi-de-toi-giup-ai-lam-con-het-0e874d53.mp4", tieuDe: "Slot 18: đang làm gì, để tôi giúp, ai làm, còn hay hết", thoiLuongGiay: 455 },
    ],
  },
  "slide-tong-hop-b6": {
    "dau-bai": [
      { id: "jp-s67-on6", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/09-on-thi-bai-6-13-diem-chu-han-trac-nghiem-459f08af.mp4", tieuDe: "Ôn kiểm tra Bài 6: 13 điểm, chữ Hán, trắc nghiệm", thoiLuongGiay: 466 },
    ],
  },
  "slot-14-kanji6-on-l6-chua-b6": {
    "#Phần 2": [
      { id: "jp-s67-on6", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/09-on-thi-bai-6-13-diem-chu-han-trac-nghiem-459f08af.mp4", tieuDe: "Ôn kiểm tra Bài 6: 13 điểm, chữ Hán, trắc nghiệm", thoiLuongGiay: 466 },
    ],
  },
  "slide-tong-hop-b7": {
    "dau-bai": [
      { id: "jp-s67-on7", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/10-on-thi-bai-7-the-te-11-diem-chu-han-1e65d22f.mp4", tieuDe: "Ôn kiểm tra Bài 7: thể te, 11 điểm, chữ Hán", thoiLuongGiay: 539 },
    ],
  },
  "chia-the-te-bt-bai-7": {
    "dau-bai": [
      { id: "jp-s67-on7", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/10-on-thi-bai-7-the-te-11-diem-chu-han-1e65d22f.mp4", tieuDe: "Ôn kiểm tra Bài 7: thể te, 11 điểm, chữ Hán", thoiLuongGiay: 539 },
      { id: "jp-s67-bttete", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/13-chua-bai-tap-chia-the-te-49-dong-tu-1d87db1a.mp4", tieuDe: "Chữa bài chia thể te: cách làm 49 động từ", thoiLuongGiay: 292 },
    ],
  },
  "slot-19-on-kanji7-on-l7-chua-bt7": {
    "#Phần 2": [
      { id: "jp-s67-on7", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/10-on-thi-bai-7-the-te-11-diem-chu-han-1e65d22f.mp4", tieuDe: "Ôn kiểm tra Bài 7: thể te, 11 điểm, chữ Hán", thoiLuongGiay: 539 },
    ],
  },
  "bt-tu-vung-ngu-phap-b6-7": {
    "#A. BT Từ vựng Bài 6": [
      { id: "jp-s67-bt6", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/11-chua-bai-tap-bai-6-tu-vung-va-ngu-phap-7c4e7a0b.mp4", tieuDe: "Chữa bài tập Bài 6: cách làm từng dạng và đáp án", thoiLuongGiay: 402 },
    ],
    "#B. BT Ngữ pháp Bài 6": [
      { id: "jp-s67-bt6", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/11-chua-bai-tap-bai-6-tu-vung-va-ngu-phap-7c4e7a0b.mp4", tieuDe: "Chữa bài tập Bài 6: cách làm từng dạng và đáp án", thoiLuongGiay: 402 },
    ],
    "#C. BT Từ vựng Bài 7": [
      { id: "jp-s67-bt7", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/12-chua-bai-tap-bai-7-tu-vung-va-ngu-phap-298fa595.mp4", tieuDe: "Chữa bài tập Bài 7: cách làm từng dạng và đáp án", thoiLuongGiay: 339 },
    ],
    "#D. BT Ngữ pháp Bài 7": [
      { id: "jp-s67-bt7", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/09b-slide-lop-b6-7/12-chua-bai-tap-bai-7-tu-vung-va-ngu-phap-298fa595.mp4", tieuDe: "Chữa bài tập Bài 7: cách làm từng dạng và đáp án", thoiLuongGiay: 339 },
    ],
  },
  "b8-hoi-thoai": {
    "dau-bai": [
      { id: "jp-b8-0", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/10-bai-8/10-01-hoi-thoai-gia-dinh-ban-be-qua-tang-c2473044.mp4", tieuDe: "Hội thoại Bài 8: gia đình, bạn bè, tả người và quà tặng", thoiLuongGiay: 1530 },
    ],
  },
  "b8-tu-vung": {
    "dau-bai": [
      { id: "jp-b8-tv1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/10-bai-8/10-02-tu-vung-gia-dinh-nghe-dem-nguoi-f1741f1f.mp4", tieuDe: "Từ vựng Bài 8 (1): gia đình, nghề nghiệp, đếm người và con vật", thoiLuongGiay: 933 },
    ],
    "#E. 8-2 · Cơ thể (8 từ)": [
      { id: "jp-b8-tv2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/10-bai-8/10-03-tu-vung-co-the-tinh-tu-qua-tang-9ad20eb0.mp4", tieuDe: "Từ vựng Bài 8 (2): cơ thể, tính từ tả người, quà tặng và cho nhận", thoiLuongGiay: 1140 },
    ],
  },
  "b8-ngu-phap": {
    "#ポイント 72": [
      { id: "jp-b8-p1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/10-bai-8/10-04-diem-72-73-79-80-song-o-lam-nghe-dem-nguoi-156f0473.mp4", tieuDe: "Điểm 72–73, 79–80: sống ở đâu, làm nghề gì, đếm người", thoiLuongGiay: 930 },
    ],
    "#ポイント 74": [
      { id: "jp-b8-p2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/10-bai-8/10-05-diem-74-75-ta-nguoi-noi-hai-y-85940958.mp4", tieuDe: "Điểm 74–75: tả người và nối hai ý", thoiLuongGiay: 787 },
    ],
    "#ポイント 76": [
      { id: "jp-b8-p3", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/10-bai-8/10-06-diem-76-78-cho-nhan-agemasu-moraimasu-kuremasu-cb705114.mp4", tieuDe: "Điểm 76–78: ba động từ cho và nhận quà tặng", thoiLuongGiay: 808 },
    ],
  },
  "b8-kanji": {
    "dau-bai": [
      { id: "jp-b8-kj", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/10-bai-8/10-07-chu-han-bai-8-de89bf1c.mp4", tieuDe: "Chữ Hán Bài 8: gia đình, cơ thể, tả người và quà tặng", thoiLuongGiay: 1077 },
    ],
  },
  "b8-noi": {
    "dau-bai": [
      { id: "jp-b8-noi", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/10-bai-8/10-08-noi-gia-dinh-nguoi-than-qua-tang-a06d8adc.mp4", tieuDe: "Luyện nói: gia đình, người thân, quà tặng và câu hỏi thi Bài 8", thoiLuongGiay: 1062 },
    ],
  },
  "b9-hoi-thoai": {
    "dau-bai": [
      { id: "jp-b9-0", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-bai-9/11-01-hoi-thoai-so-thich-lam-duoc-cuoi-tuan-f0db488e.mp4", tieuDe: "Hội thoại Bài 9: sở thích, làm được, cuối tuần", thoiLuongGiay: 1222 },
    ],
  },
  "b9-tu-vung": {
    "dau-bai": [
      { id: "jp-b9-tv1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-bai-9/11-02-tu-vung-so-thich-dem-tan-suat-d65b5c81.mp4", tieuDe: "Từ vựng Bài 9 (1): sở thích, đơn vị đếm, tần suất", thoiLuongGiay: 855 },
    ],
    "#E. Bảng thông báo: sự kiện, CLB, lớp học (7 từ)": [
      { id: "jp-b9-tv2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-bai-9/11-03-tu-vung-su-kien-clb-thu-tuc-fee37fea.mp4", tieuDe: "Từ vựng Bài 9 (2): sự kiện, câu lạc bộ, thủ tục và đi lại", thoiLuongGiay: 905 },
    ],
  },
  "b9-ngu-phap": {
    "#ポイント 81": [
      { id: "jp-b9-p1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-bai-9/11-04-the-tu-dien-diem-81-82-so-thich-kha-nang-50ef561d.mp4", tieuDe: "Thể từ điển và điểm 81–82: nói sở thích, việc làm được", thoiLuongGiay: 975 },
    ],
    "#ポイント 83": [
      { id: "jp-b9-p2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-bai-9/11-05-diem-83-85-ke-nhieu-viec-tan-suat-e79953fc.mp4", tieuDe: "Điểm 83–85: kể chuỗi việc, số lần và mức thường xuyên", thoiLuongGiay: 842 },
    ],
    "#ポイント 85": [
      { id: "jp-b9-p3", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-bai-9/11-06-diem-85-87-tan-suat-cach-lam-nhung-on-bai-9-b909f6a7.mp4", tieuDe: "Điểm 85–87: tần suất, hỏi cách làm, nhưng và ôn Bài 9", thoiLuongGiay: 778 },
    ],
  },
  "b9-kanji": {
    "dau-bai": [
      { id: "jp-b9-kj", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-bai-9/11-08-chu-han-bai-9-040020b7.mp4", tieuDe: "Chữ Hán Bài 9: 66 chữ theo từ ghép, 15 chữ viết tay và mẹo đọc không furigana", thoiLuongGiay: 889 },
    ],
  },
  "b9-noi": {
    "dau-bai": [
      { id: "jp-b9-noi", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-bai-9/11-08-noi-so-thich-lam-duoc-cuoi-tuan-cach-di-f0e5695d.mp4", tieuDe: "Luyện nói: sở thích, làm được, cuối tuần, cách đi và câu hỏi thi Bài 9", thoiLuongGiay: 938 },
    ],
  },
  "cuoi-ky-cau-truc": {
    "dau-bai": [
      { id: "jp-ck-01", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-on-cuoi-ky-jpd123/11-01-de-cuoi-ky-co-gi-diem-va-chien-luoc-32a515d5.mp4", tieuDe: "Đề cuối kỳ có gì? Bản đồ bài thi viết, thi nói và chiến lược từng phần", thoiLuongGiay: 571 },
    ],
  },
  "cuoi-ky-ngu-phap": {
    "#E.": [
      { id: "jp-ck-02", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-on-cuoi-ky-jpd123/11-02-tro-tu-nhin-dong-tu-chon-nhan-84515128.mp4", tieuDe: "Trợ từ: nhìn động từ cuối câu để chọn nhãn dán đúng", thoiLuongGiay: 487 },
    ],
    "#F.": [
      { id: "jp-ck-03", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-on-cuoi-ky-jpd123/11-03-tu-de-hoi-nhin-cau-tra-loi-1a6eb5c7.mp4", tieuDe: "Từ để hỏi: nhìn câu trả lời để đoán câu hỏi", thoiLuongGiay: 426 },
    ],
    "#A2.": [
      { id: "jp-ck-10", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-on-cuoi-ky-jpd123/11-10-bang-chia-tinh-tu-va-qua-khu-092f4060.mp4", tieuDe: "Bảng chia tính từ và quá khứ: mô phỏng máy chia bốn dạng", thoiLuongGiay: 413 },
    ],
  },
  "cuoi-ky-chia-dong-tu": {
    "dau-bai": [
      { id: "jp-ck-04", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-on-cuoi-ky-jpd123/11-04-chia-dong-tu-ba-buoc-b64b3248.mp4", tieuDe: "Chia động từ: ba bước — nhận nhóm, đổi đuôi, kiểm bằng bài hát", thoiLuongGiay: 443 },
    ],
  },
  "cuoi-ky-chu-han": {
    "dau-bai": [
      { id: "jp-ck-05", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-on-cuoi-ky-jpd123/11-05-chu-han-bai-4-7-va-chu-nhieu-7da75c24.mp4", tieuDe: "Chữ Hán Bài 4–7: học theo từ và phân biệt chữ na ná", thoiLuongGiay: 493 },
    ],
  },
  "cuoi-ky-noi": {
    "#4. Câu hỏi KHÔNG tranh": [
      { id: "jp-ck-06", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-on-cuoi-ky-jpd123/11-06-thi-noi-hoi-dap-khong-tranh-038b28e0.mp4", tieuDe: "Thi nói: hỏi đáp không tranh — khung trả lời cho Bài 4 đến Bài 7", thoiLuongGiay: 471 },
    ],
    "#5. Câu hỏi CÓ tranh": [
      { id: "jp-ck-07", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-on-cuoi-ky-jpd123/11-07-thi-noi-cau-hoi-co-tranh-c8a952a6.mp4", tieuDe: "Thi nói: câu hỏi có tranh — sáu bức tranh luyện", thoiLuongGiay: 405 },
    ],
    "#6. Reading": [
      { id: "jp-ck-08", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-on-cuoi-ky-jpd123/11-08-thi-noi-doc-to-45-diem-5a41337a.mp4", tieuDe: "Thi nói: đọc to 45 điểm — 20 giây chuẩn bị và ba quy tắc đọc", thoiLuongGiay: 368 },
    ],
  },
  "cuoi-ky-de-luyen": {
    "dau-bai": [
      { id: "jp-ck-09", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-on-cuoi-ky-jpd123/11-09-chua-de-luyen-chon-chia-doc-hieu-dich-f025b567.mp4", tieuDe: "Chữa đề luyện cuối kỳ: chọn đáp án, chia từ, đọc hiểu, dịch", thoiLuongGiay: 434 },
    ],
  },
  "cuoi-ky-nghe": {
    "dau-bai": [
      { id: "jp-ck-11", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/11-on-cuoi-ky-jpd123/11-11-luyen-nghe-4-bay-kinh-dien-a090bafc.mp4", tieuDe: "Luyện nghe: cách nghe, số giờ hay nghe sai và bốn bẫy kinh điển", thoiLuongGiay: 366 },
    ],
  },
  "b10-tu-vung": {
    "dau-bai": [
      { id: "jp-b10-tv1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/12-bai-10/12-02-tu-vung-chi-duong-nghe-nhin-noi-cong-cong-83bab310.mp4", tieuDe: "Từ vựng Bài 10 (1): chỉ đường, nghe nhìn, nơi công cộng", thoiLuongGiay: 948 },
    ],
    "#E. Sở thú": [
      { id: "jp-b10-tv2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/12-bai-10/12-03-tu-vung-so-thu-cam-giac-tu-them-a64b3c55.mp4", tieuDe: "Từ vựng Bài 10 (2): sở thú, cảm giác cơ thể và từ thêm", thoiLuongGiay: 879 },
    ],
  },
  "b10-ngu-phap": {
    "#ポイント 88": [
      { id: "jp-b10-p1", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/12-bai-10/12-04-diem-88-90-the-nai-nhac-nho-xin-phep-ccc08a0e.mp4", tieuDe: "Điểm 88–90: thể nai, xin đừng làm, xin phép và tả cảnh đang diễn ra", thoiLuongGiay: 859 },
    ],
    "#ポイント 91": [
      { id: "jp-b10-p2", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/12-bai-10/12-05-diem-91-94-chua-di-ve-co-the-thay-nghe-bf54e521.mp4", tieuDe: "Điểm 91–94: chưa làm, đi rồi về, có thể, thấy và nghe", thoiLuongGiay: 831 },
    ],
    "#ポイント 95": [
      { id: "jp-b10-p3", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/12-bai-10/12-06-diem-95-97-tro-nen-chi-duong-nhan-manh-on-bai-10-c51a762e.mp4", tieuDe: "Điểm 95–97 và ôn Bài 10: trở nên, chỉ đường, nhấn mạnh", thoiLuongGiay: 814 },
    ],
  },
  "b10-kanji": {
    "dau-bai": [
      { id: "jp-b10-kj", src: "https://media.cuongthai.com/videos/bai-giang/tieng-nhat-dekiru/12-bai-10/12-07-chu-han-bai-10-0413d49e.mp4", tieuDe: "Chữ Hán Bài 10: âm On, âm Kun, từ ghép và thứ tự nét", thoiLuongGiay: 956 },
    ],
  },
};
