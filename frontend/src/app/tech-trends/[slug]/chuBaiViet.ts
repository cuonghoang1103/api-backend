/** Chữ giao diện trang bài viết — hai ngôn ngữ (22/12/2026). Nội dung bài giữ nguyên ngôn ngữ tác giả viết. */
const VI = {
  ngay: 'vi-VN',
  loai: { TechNews: 'Bản tin', FixBug: 'Sửa lỗi', Experience: 'Kinh nghiệm', Interviews: 'Phỏng vấn', DeepDive: 'Chuyên sâu' } as Record<string, string>,
  khongThay: 'Không tìm thấy bài viết', khongThayMoTa: 'Bài viết này không tồn tại ở đây (có thể đã chuyển sang mục khác).',
  loiTai: 'Chưa tải được bài viết', loiTaiMoTa: 'Máy chủ đang trục trặc. Bạn thử lại sau ít phút nhé.',
  tatCa: 'Xem tất cả bài viết', docXem: (phut: number, xem: number) => `${phut} phút đọc · ${xem} lượt xem`,
  aiTongHop: '📰 Bản tin AI tổng hợp',
  aiMoTa: (n: number) => `Viết tự động từ ${n} thông báo chính thức. Mỗi mục đều dẫn link tới bài gốc — hãy đọc nguồn khi cần chính xác tuyệt đối.`,
  truoc: 'Trước · Lỗi', sau: 'Sau · Cách sửa', rutRa: 'Rút ra:', dangCapNhat: 'Nội dung đang được cập nhật.', mucLuc: 'Mục lục', lienQuan: 'Bài liên quan',
  // ArticleActions
  daLuu: 'Đã lưu', luu: 'Lưu', luuBai: 'Lưu bài viết', boLuu: 'Bỏ lưu', tbLuu: 'Đã lưu bài viết', tbBoLuu: 'Đã bỏ lưu',
  chiaSe: 'Chia sẻ', daChep: 'Đã sao chép', tbChep: 'Đã sao chép link bài viết', loiChep: 'Không thể sao chép link',
  // ReaderAiTools
  aiDoc: 'Trợ lý AI đọc bài', aiDocMoTa: 'Tóm tắt nhanh (TL;DR), hỏi đáp dựa trên blog và giải thích code — dành cho tài khoản Pro.', moKhoa: 'Mở khoá với Pro',
  aiTen: 'Trợ lý AI', tomTat: 'Tóm tắt nhanh (TL;DR)', giaiThichCode: 'Giải thích đoạn code', hoiVe: 'Hỏi về blog (trả lời dựa trên các bài đã đăng)',
  viDuHoi: 'VD: Làm sao để video trong feed không bị viền đen?', oHoi: 'Câu hỏi của bạn', hoi: 'Hỏi', nguon: 'Nguồn:', aiCoTheSai: '⚠️ AI có thể sai — hãy kiểm chứng lại thông tin quan trọng.',
  loiTomTat: 'Không tạo được tóm tắt', loiCode: 'Không giải thích được code', nhapHoi: 'Nhập câu hỏi trước', loiHoi: 'Không trả lời được',
  // ArticleComments
  binhLuan: 'Bình luận', vietBl: 'Viết bình luận…', gui: 'Gửi', dangNhap: 'Đăng nhập', deThamGia: ' để tham gia bình luận.', dangTaiBl: 'Đang tải bình luận…', chuaCoBl: 'Chưa có bình luận nào. Hãy là người đầu tiên!',
  nguoiDung: 'Người dùng', daSua: 'đã sửa', thich: 'Thích', traLoi: 'Trả lời', traLoiAi: (x: string) => `Trả lời ${x}…`, sua: 'Sửa', xoa: 'Xoá', huy: 'Huỷ', luuSua: 'Lưu',
  hoiXoa: 'Xoá bình luận này?', loiGui: 'Gửi bình luận thất bại', canDangNhapThich: 'Đăng nhập để thích bình luận', loiThich: 'Không thể thích', loiSua: 'Sửa thất bại', loiXoa: 'Xoá thất bại',
  vuaXong: 'vừa xong', phutTruoc: (n: number) => `${n} phút trước`, gioTruoc: (n: number) => `${n} giờ trước`, ngayTruoc: (n: number) => `${n} ngày trước`,
};

const EN: typeof VI = {
  ngay: 'en-GB',
  loai: { TechNews: 'News', FixBug: 'Bug fixes', Experience: 'Experience', Interviews: 'Interviews', DeepDive: 'Deep dive' },
  khongThay: 'Article not found', khongThayMoTa: 'This article is not here (it may have moved to another section).',
  loiTai: 'Could not load this article', loiTaiMoTa: 'The server is having trouble. Please try again in a few minutes.',
  tatCa: 'See all articles', docXem: (phut, xem) => `${phut} min read · ${xem} views`,
  aiTongHop: '📰 AI-compiled bulletin',
  aiMoTa: (n) => `Written automatically from ${n} official announcement${n === 1 ? '' : 's'}. Every item links to the original — read the source when accuracy matters.`,
  truoc: 'Before · Error', sau: 'After · Solution', rutRa: 'Takeaway:', dangCapNhat: 'This article is being updated.', mucLuc: 'Contents', lienQuan: 'Related articles',
  daLuu: 'Saved', luu: 'Save', luuBai: 'Save article', boLuu: 'Remove from saved', tbLuu: 'Article saved', tbBoLuu: 'Removed from saved',
  chiaSe: 'Share', daChep: 'Copied', tbChep: 'Article link copied', loiChep: 'Could not copy the link',
  aiDoc: 'AI reading assistant', aiDocMoTa: 'A quick summary (TL;DR), answers based on the blog and code explanations — for Pro accounts.', moKhoa: 'Unlock with Pro',
  aiTen: 'AI assistant', tomTat: 'Quick summary (TL;DR)', giaiThichCode: 'Explain the code', hoiVe: 'Ask the blog (answers come from published articles)',
  viDuHoi: 'e.g. How do I handle letterboxed video in a feed?', oHoi: 'Your question', hoi: 'Ask', nguon: 'Sources:', aiCoTheSai: '⚠️ AI can be wrong — double-check anything important.',
  loiTomTat: 'Could not create a summary', loiCode: 'Could not explain the code', nhapHoi: 'Type a question first', loiHoi: 'Could not answer',
  binhLuan: 'Comments', vietBl: 'Write a comment…', gui: 'Send', dangNhap: 'Log in', deThamGia: ' to join the discussion.', dangTaiBl: 'Loading comments…', chuaCoBl: 'No comments yet. Be the first!',
  nguoiDung: 'User', daSua: 'edited', thich: 'Like', traLoi: 'Reply', traLoiAi: (x) => `Reply to ${x}…`, sua: 'Edit', xoa: 'Delete', huy: 'Cancel', luuSua: 'Save',
  hoiXoa: 'Delete this comment?', loiGui: 'Could not post your comment', canDangNhapThich: 'Log in to like comments', loiThich: 'Could not like this', loiSua: 'Could not save the edit', loiXoa: 'Could not delete',
  vuaXong: 'just now', phutTruoc: (n) => `${n} min ago`, gioTruoc: (n) => `${n} h ago`, ngayTruoc: (n) => `${n} day${n === 1 ? '' : 's'} ago`,
};

export type ChuBaiViet = typeof VI;
export const CHU_BAI_VIET: Record<'vi' | 'en', ChuBaiViet> = { vi: VI, en: EN };
export const EMOJI_LOAI: Record<string, string> = { TechNews: '📰', FixBug: '🐛', Experience: '💼', Interviews: '🎯', DeepDive: '📖' };
