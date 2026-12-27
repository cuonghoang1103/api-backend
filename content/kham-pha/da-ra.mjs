/**
 * Khám phá cùng CuongMini — LỚP "ĐÃ RA MẮT": slug → thông tin video thật sau khi render + đẩy R2.
 *
 * Tách khỏi tệp chủ đề (`video/*.mjs`) để script hậu kỳ GHI ĐÈ CẢ TỆP này bằng JSON.stringify mà không phải sửa mã
 * nguồn viết tay bằng regex. `index.mjs` trộn lớp này lên chủ đề cùng slug:
 *   • có `videoUrl` hoặc `youtubeId` ⇒ trangThai thành 'co-video';
 *   • chỉ có `anhBia` (ảnh bìa Gemini đã lên R2 trước khi video xong) ⇒ vẫn 'sap-ra', nhưng thẻ dùng ảnh thật.
 *
 * Trường nhận: videoUrl · youtubeId (id hoặc link YouTube) · anhBia · phuDeUrl · thoiLuong (giây thật) · chuong (mốc thật từ thoigian.json) · ngayRa.
 * ⚠️ CHỈ ghi URL khi tệp ĐÃ nằm trên R2 (HEAD 200) — CDN media.cuongthai.com cache cả 404.
 *
 * Đừng sửa tay nếu không cần: `node scripts/kham-pha-dang.mjs --help` ghi tệp này giúp (giữ nguyên chú thích đầu tệp).
 *
 * Ví dụ:
 *   'internet-di-qua-day-dai-duong': {
 *     videoUrl: 'https://media.cuongthai.com/videos/bai-giang/kham-pha/02-internet/02-04-internet-di-qua-day-dai-duong-1a2b3c4d.mp4',
 *     anhBia: 'https://media.cuongthai.com/hoc/kham-pha/bia/internet-di-qua-day-dai-duong.webp',
 *     thoiLuong: 873, ngayRa: '2026-12-10',
 *     chuong: [{ t: 0, ten: 'Mở đầu: …' }, …],
 *   },
 */
export default {
  "phim-1-ai-can-dut-internet": {
    "videoUrl": "https://media.cuongthai.com/videos/kham-pha/phim-1-ai-can-dut-internet-3962c3dd3f.mp4",
    "thoiLuong": 229,
    "ngayRa": "2026-12-27"
  }
};
