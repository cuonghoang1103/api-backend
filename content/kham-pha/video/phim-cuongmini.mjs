/**
 * PHIM: CUONGMINI VÀ NHỮNG NGƯỜI BẠN — hoạt hình ngắn, tiếng Nhật, phụ đề Việt in sẵn trên hình (27/12/2026).
 *
 * Khác các chủ đề còn lại: phim ngắn 3 đến 5 phút, kể thành chuyện. Bìa vẽ sẵn ở `frontend/public/images/kham-pha/<slug>-{640,1280}.webp`.
 * ⚠️ Dòng ghi công giọng VOICEVOX trong `moTa` là điều kiện sử dụng giọng, đừng bỏ.
 */
export default [
  {
    slug: 'phim-1-ai-can-dut-internet',
    so: 101,
    tieuDe: 'Ai cắn đứt Internet? CuongMini lặn xuống đáy biển phá án',
    moTa: 'Tin nhắn gửi sang Nhật cứ quay vòng mãi không tới. CuongMini cùng các bạn lặn xuống đáy biển, chui vào sợi thủy tinh mảnh như sợi tóc và gặp một con cá mập đang há miệng cạnh sợi cáp đứt. Có đúng là cá mập làm không? Phim hoạt hình tiếng Nhật, phụ đề tiếng Việt. Giọng nói: VOICEVOX:春歌ナナ (CV:春歌ナナ), VOICEVOX:雨晴はう, VOICEVOX:ずんだもん, VOICEVOX:四国めたん.',
    danhMuc: 'phim',
    the: ['phim', 'hoạt hình', 'cáp quang biển', 'internet', 'tiếng Nhật'],
    thoiLuong: 229,
    trangThai: 'sap-ra',
    bieuTuong: '🎬',
    noiBat: true,
    diemNhan: [
      'Phần lớn dữ liệu giữa các nước chạy bằng ánh sáng trong cáp dưới đáy biển, không bay qua vệ tinh.',
      'Ở biển sâu, sợi cáp chỉ to cỡ ống nước tưới cây.',
      'Thủ phạm làm đứt cáp thường là mỏ neo và lưới đánh cá, không phải cá mập.',
      'Khi một tuyến cáp đứt, dữ liệu đi đường vòng nên mạng chậm lại chứ không mất hẳn.',
    ],
    chuong: [
      { t: 0, ten: 'Cá mập! Nó sắp ăn mất Internet rồi!' },
      { t: 24, ten: 'Tin nhắn sang Nhật đi đường nào?' },
      { t: 56, ten: 'Lặn xuống tìm sợi cáp' },
      { t: 82, ten: 'Chui vào sợi thủy tinh' },
      { t: 119, ten: 'Cáp đứt! Ai là thủ phạm?' },
      { t: 145, ten: 'Mỏ neo, lưới cá và con tàu sửa cáp' },
      { t: 169, ten: 'Đi đường vòng, vì sao mạng chậm' },
      { t: 186, ten: 'Tin nhắn tới Nhật rồi!' },
      { t: 200, ten: 'Nhớ 3 điều, và hé lộ tập sau' },
    ],
    khoa: [
      { href: '/courses/networking-for-developers', ten: 'Networking for Developers', loai: 'khoa-hoc' },
      { href: '/net-lab', ten: 'Net Lab — mô phỏng mạng', loai: 'phong-lab' },
    ],
    cauHoi: [
      'Vì sao dữ liệu đi bằng cáp dưới biển mà không đi qua vệ tinh?',
      'Ánh sáng chạy trong sợi thủy tinh thế nào mà không lọt ra ngoài?',
      'Cáp biển đứt thì người ta sửa ra sao?',
    ],
  },
];
