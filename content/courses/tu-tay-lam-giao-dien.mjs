/**
 * Tự tay làm giao diện đẹp — khoá Courses (GENERAL), khung dựng 26/12/2026 theo yêu cầu chủ trang.
 * Kế hoạch và luật từng bài: Skydive/KHOA-TU-TAY-GIAO-DIEN.md. Trạng thái DRAFT: chưa hiện với người học; đổi sang PUBLISHED khi chủ trang duyệt.
 *
 * Ranh giới: web-foundations 3.x, 12.x (Flexbox, Grid, transition căn bản), tailwind-css, react, nextjs (cú pháp công cụ), ux-ui-for-developers
 * (nghiên cứu người dùng, Figma, design system của đội) không dạy lại, chỉ dẫn liên kết. Khoá này dạy đôi mắt và đôi tay: nhìn ra vì sao đẹp,
 * dựng lại được, làm nó cử động, chạy mượt, rồi ra phong cách riêng. HTML, CSS, JavaScript thuần; React chỉ ở Chương 10. Lab không dùng AI.
 * Chương 5 chuyển từ Chương 13 cũ của ux-ui-for-developers (uxui-13-N ⇒ ttg-5-N, chưa từng lên web dưới slug cũ).
 */
import { khung } from './_chung/khung.mjs';
import { ghepBai } from './tu-tay-lam-giao-dien/_ghep.mjs';

export default {
  category: { slug: 'frontend', name: 'Frontend', icon: 'Layout', sortOrder: 2 },
  course: {
    slug: 'tu-tay-lam-giao-dien',
    title: 'Handmade Interfaces|||Tự tay làm giao diện đẹp',
    level: 'BEGINNER',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    isFeatured: false,
    syncOrder: true,
    thumbnailUrl: 'https://media.cuongthai.com/images/course-covers/v3-2612/tu-tay-lam-giao-dien.png',
    shortDescription: 'Train your eye, then your hands: rebuild real interfaces from an empty file, add material, motion and character with plain HTML, CSS, SVG and Canvas, keep it smooth on weak machines, and explain every choice without leaning on AI.|||Luyện con mắt rồi luyện đôi tay: dựng lại giao diện thật từ tệp trống, thêm chất liệu, chuyển động và nhân vật bằng HTML, CSS, SVG, Canvas thuần, giữ mượt trên máy yếu, và giải thích được từng lựa chọn mà không dựa vào AI.',
    description: 'Khoá này dành cho người viết được HTML, CSS nhưng giao diện làm ra vẫn "thiếu gì đó". Mỗi bài đi theo một nhịp: nhìn mẫu, đoán cách làm, tự gõ, so với mẫu, sửa, rồi nói lại vì sao. Bạn học thứ bậc, khoảng trắng, chữ, màu; chép tay từng nút, từng thẻ cho giống từng điểm ảnh; làm bóng, giấy, kim loại bằng CSS; làm nút bấm có hồn; vẽ một con robot bằng SVG; thả tuyết và pháo hoa bằng Canvas; đo và giữ cho mọi thứ mượt trên máy yếu. Lab không dùng AI, có ba nấc gợi ý và lời giải mở sau cùng. Mỗi chương thêm một mảnh vào sản phẩm của riêng bạn, để cuối khoá có một trang mang phong cách của mình và một cuốn nhật ký thiết kế để mở ra khi phỏng vấn.',
    whatYouLearn: 'Nhìn một giao diện và gọi tên được vì sao nó đẹp; dựng lại nó từ tệp trống cho giống từng điểm ảnh; chọn chữ, màu, khoảng cách theo hệ thống của riêng mình; làm bóng, vật liệu, hình khối bằng CSS; tạo chuyển động có hồn và có lý do; vẽ và cho cử động một nhân vật SVG; làm hiệu ứng hạt bằng Canvas; đo và giữ trang mượt trên máy yếu; gói lại thành component React có tài liệu; nói về giao diện của mình trong hai phút khi phỏng vấn.',
    requirements: 'Viết được HTML, CSS cơ bản (Flexbox, Grid) và một chút JavaScript. Chưa cần React cho tới Chương 10, chưa cần Blender cho tới Chương 9. Không cần năng khiếu vẽ. Nên học xong hoặc học song song khoá Nền tảng Web.',
    documentsNote: 'Tài liệu chính: developer.mozilla.org (CSS, SVG, Canvas API, Web Animations) • web.dev (rendering performance, animations) • w3.org/TR/css-color-4 và w3.org/TR/css-easing-2 • w3.org/WAI/WCAG22 • "Refactoring UI" (Wathan & Schoger) • "The Illusion of Life" (Frank Thomas, Ollie Johnston) • threejs.org/docs • docs.blender.org.',
  },
  sections: ghepBai(khung('ttg', [
    ['Section 0 — Before the first line of code', 'Mục 0 — Trước dòng mã đầu tiên', 'Khoá này là gì, học thế nào khi không dựa vào AI, chuẩn bị dụng cụ, và bắt đầu tập nhìn.', [
      ['bat-dau-tai-day', 'Start here (1/2) — Where a beautiful interface comes from', 'Bắt đầu tại đây (1/2) — Giao diện đẹp do đâu mà có', 'Không phải năng khiếu: đẹp là nhiều quyết định nhỏ đúng cùng lúc · So một trang trước và sau khi sửa năm quyết định · Khoá này khác UX/UI, Tailwind, đồ hoạ ở đâu · Chuyện thật: tay con robot của trang này phải sửa nhiều vòng'],
      ['bat-dau-hoc-xong', 'Start here (2/2) — What you will make, and how to learn without AI doing it', 'Bắt đầu tại đây (2/2) — Học xong làm được gì, và học thế nào khi AI không làm hộ', 'Nhịp học: nhìn, đoán, gõ, so, sửa, nói lại · Ba nấc gợi ý và khi nào mới mở lời giải · Sản phẩm riêng lớn dần qua từng chương · Dùng AI trung thực: hỏi lại sau khi đã tự làm'],
      ['dung-cu', 'Your tools: editor, DevTools, pen and paper', 'Dụng cụ: trình soạn mã, DevTools, bút và giấy', 'Một thư mục, ba tệp, không cần cài khung nào · DevTools: đo khoảng cách, đọc phông thật, sửa thử tại chỗ · Chụp màn hình đúng cỡ để so · Phác bằng giấy trước khi gõ'],
      ['tap-nhin', 'Learning to look: dissecting five websites', 'Tập nhìn: mổ năm trang web', 'Bảng ghi: cỡ chữ, độ đậm, màu, khoảng cách, bo góc, bóng · Đoán số trước rồi mới đo · Tìm con số lặp lại: thang của họ · Viết một câu vì sao trang này dễ chịu'],
      ['so-mau', 'Keeping your own swatch book', 'Lập sổ mẫu của mình', 'Sổ mẫu khác kho ảnh đẹp ở chỗ có ghi vì sao · Một tệp HTML chứa mẫu tự gõ lại · Cách đặt tên và gắn thẻ · Mỗi tuần thêm ba mẫu'],
    ]],
    ['Chapter 1 — The eye', 'Chương 1 — Đôi mắt', 'Nhìn ra vì sao một màn hình đẹp hay rối: thứ bậc, khoảng trắng, chữ, màu, tương phản.', [
      ['thu-bac', 'Hierarchy: where the eye lands first', 'Thứ bậc: mắt nhìn đâu trước', 'Thử nheo mắt và làm mờ ảnh · Bốn đòn bẩy: cỡ, đậm, màu, chỗ trống quanh nó · Hạ thứ phụ trước khi nâng thứ chính · Một màn một điểm neo'],
      ['khoang-trang', 'White space and the 4/8 rhythm', 'Khoảng trắng và nhịp 4/8', 'Gần thì cùng nhóm, xa thì khác nhóm · Thang 4, 8, 12, 16, 24, 32, 48, 64 · Khoảng trong nhỏ hơn khoảng ngoài · Chỉnh bằng mắt sau khi tính bằng số'],
      ['hai-phong', 'Choosing and pairing two typefaces, with Vietnamese marks', 'Chọn và phối hai phông chữ, có dấu tiếng Việt', 'Đọc tính cách một phông: nét, độ mở, chiều cao chữ thường · Phối bằng tương phản, không phối hai phông na ná · Thử chuỗi chữ khó có dấu · Khi nào một phông là đủ'],
      ['mau-tu-mot-goc', 'A whole palette from one colour with OKLCH', 'Cả bảng màu từ một màu gốc với OKLCH', 'Sáng, đậm, sắc: ba nút vặn dễ hiểu · Dựng thang trung tính có pha màu gốc · Màu nhấn dùng ít mà đúng chỗ · Kéo thử và thấy bảng màu đổi'],
      ['tuong-phan', 'Contrast in light and dark', 'Tương phản ở nền sáng và nền tối', 'Đo tỉ lệ bằng mã của mình · Nền tối không phải đảo màu · Chữ phụ nhạt tới đâu thì còn đọc được · Chữ trên ảnh'],
      ['giong-ai-lam', 'Why so many interfaces look machine-made, and how to avoid it', 'Vì sao nhiều giao diện trông như máy làm, và cách tránh', 'Dấu hiệu: hộp lồng hộp, chuyển màu tím xanh, bóng dày, biểu tượng rải khắp · Nguyên nhân: chọn mặc định ở mọi quyết định · Cách tránh: một ý chính, ít hộp, chi tiết có lý do · Sửa một trang mẫu trong hai mươi phút'],
    ]],
    ['Chapter 2 — Learning by copying', 'Chương 2 — Chép tay để học', 'Dựng lại giao diện thật từ tệp trống cho giống từng điểm ảnh, rồi tự chấm.', [
      ['mot-cai-nut', 'Rebuilding one button, pixel for pixel', 'Dựng lại một cái nút cho giống từng điểm ảnh', 'Một nút có bao nhiêu quyết định: đệm, bo góc, viền, bóng, chữ · Đo rồi gõ · Sáu trạng thái: thường, rê, nhấn, chọn bằng phím, khoá, đang chờ · Lệch một điểm ảnh thì mắt thấy gì'],
      ['the-khoa-hoc', 'Rebuilding a course card', 'Dựng lại thẻ khoá học', 'Mổ thẻ thành các lớp: ảnh bìa, tên, mô tả, thông tin phụ, tiến độ · Tỉ lệ ảnh cố định và chữ dài ngắn khác nhau · Bo góc trong nhỏ hơn bo góc ngoài · Thẻ xấu có bảy lỗi để tự tìm'],
      ['thanh-tren-cung', 'Rebuilding a top bar', 'Dựng lại thanh trên cùng', 'Căn giữa theo mắt, không chỉ theo số · Mục đang chọn, mục rê chuột · Thu gọn ở điện thoại · Dính trên đầu mà không che nội dung'],
      ['o-nhap', 'Input fields and every state they need', 'Ô nhập và mọi trạng thái của nó', 'Nhãn, gợi ý, lỗi, thành công · Viền, vòng sáng khi chọn, tự điền của trình duyệt · Báo lỗi không chỉ bằng màu · Ô mật khẩu, ô tìm kiếm'],
      ['trang-dau', 'A home page, on a phone and on a desktop', 'Một trang đầu, cỡ điện thoại và máy tính', 'Từ ảnh chụp ra khung lưới · Cỡ chữ co giãn có giới hạn · Đổi bố cục chứ không chỉ thu nhỏ · Kiểm ở 390 và 1280'],
      ['tu-cham', 'Grading yourself by overlaying screenshots', 'Tự chấm bằng cách chồng ảnh', 'Chụp cùng cỡ, chồng hai ảnh, xem phần lệch · Viết công cụ so ảnh bằng Canvas · Lệch nào đáng sửa, lệch nào bỏ qua · Ghi điểm qua từng vòng'],
    ]],
    ['Chapter 3 — Materials in CSS', 'Chương 3 — Chất liệu bằng CSS', 'Bóng, ánh sáng, giấy, kim loại, neon: làm bề mặt có cảm giác thật mà không dùng ảnh.', [
      ['bong-nhieu-lop', 'Layered shadows that look like light', 'Bóng đổ nhiều lớp, trông như ánh sáng thật', 'Vì sao một lớp bóng trông giả · Bóng gần sắc, bóng xa mờ · Một nguồn sáng cho cả trang · Bóng ở nền tối'],
      ['chuyen-mau-nhieu', 'Gradients and grain', 'Chuyển màu và hạt nhiễu', 'Vệt sọc từ đâu ra và cách làm mượt · Chuyển màu trong không gian OKLCH · Hạt nhiễu bằng SVG filter · Khi nào không nên chuyển màu'],
      ['vien-kinh-mo', 'Borders, frosted glass, and what they cost', 'Viền, kính mờ và giá phải trả', 'Viền sáng một phía · Kính mờ gồm những lớp nào · Đo giá khi cuộn trên máy yếu · Bản thay thế gần giống mà rẻ'],
      ['hinh-khoi', 'Shapes with clip-path and mask', 'Hình khối với clip-path và mask', 'Cắt bằng đa giác, bằng đường cong · Mask làm mép mờ và mép rách · Cho hình đổi dạng · Bóng của hình đã cắt'],
      ['chu-hieu-ung', 'Text with effects that stay readable', 'Chữ có hiệu ứng mà vẫn đọc được', 'Chữ đổ ảnh, chữ viền, chữ khắc · Hiện từng chữ một mà trình đọc màn hình vẫn đọc đúng · Chỉ dùng cho tiêu đề ngắn · Bản dự phòng'],
      ['vat-lieu', 'Making paper, metal and neon', 'Làm giấy, kim loại và neon', 'Hỏi ba câu: sáng từ đâu, nhám hay bóng, mép ra sao · Giấy: hạt, mép, bóng mềm · Kim loại: dải sáng hẹp · Neon: lõi sáng và quầng'],
    ]],
    ['Chapter 4 — Motion with a soul', 'Chương 4 — Chuyển động có hồn', 'Từ nguyên tắc hoạt hình tới lò xo tự viết: cho giao diện cử động có lý do.', [
      ['muoi-hai-nguyen-tac', 'Twelve animation principles on one button', 'Mười hai nguyên tắc hoạt hình trên một nút bấm', 'Lấy đà, vọt quá, dẹt và giãn, theo sau · Nguyên tắc nào hợp giao diện, nguyên tắc nào không · Cùng một nút, ba tính cách · Dừng lại trước khi quá tay'],
      ['duong-cong', 'Timing curves, and making your own cubic-bezier', 'Đường cong thời gian, và tự chế cubic-bezier', 'Đọc đường cong như đọc tốc độ · Kéo hai điểm điều khiển · Vào chậm dần, ra nhanh dần · Bộ ba đường cong của riêng mình'],
      ['lo-xo', 'Springs from the formula up', 'Lò xo, từ công thức trở lên', 'Độ cứng, độ cản, khối lượng · Viết lò xo trong hai mươi dòng · Ngắt giữa chừng vẫn mượt · Khi nào lò xo hơn đường cong'],
      ['phan-hoi-nho', 'Small responses to a touch', 'Phản hồi nhỏ khi chạm', 'Dưới 100 ms thì thấy tức thì · Lún, nảy, đổi màu, gợn · Công tắc, dấu tích, nút thích · Cảm ứng không có rê chuột'],
      ['chuoi-chuyen-dong', 'Choreography: several things moving together', 'Chuỗi chuyển động: nhiều thứ cùng cử động', 'Ai đi trước, ai theo sau, cách nhau bao lâu · Từ danh sách sang chi tiết mà mắt không lạc · Kỹ thuật FLIP tự viết · Tổng thời gian không quá dài'],
      ['cuon-ke-chuyen', 'Telling a story with scroll', 'Cuộn trang kể chuyện', 'Hiện dần khi tới gần · Ghim một cảnh trong lúc cuộn · Tiến độ cuộn điều khiển hình · Không cướp quyền cuộn của người đọc'],
      ['khi-nao-khong-dong', 'When not to animate', 'Khi nào không cho động', 'Bốn câu hỏi trước khi thêm chuyển động · Người dễ chóng mặt và prefers-reduced-motion · Việc lặp lại trăm lần một ngày · Gỡ bớt và so trước sau'],
    ]],
    ['Chapter 5 — Smooth on every machine', 'Chương 5 — Mượt trên mọi máy', 'Trình duyệt vẽ một khung thế nào, vì sao trang giật, đo ra thủ phạm và làm cho mượt cả trên máy yếu.', [
      ['mot-khung-hinh', 'How the browser draws one frame, and the 16.7 ms budget', 'Trình duyệt vẽ một khung hình thế nào, và ngân sách 16,7 ms', 'Phim lật và giật là gì · JS → style → layout → paint → composite, bước nào chạy lại khi đổi cái gì · Màn 60, 120, 30 Hz thì mỗi khung có bao lâu · Khung rớt trông thế nào, vì sao mắt nhận ra · Luồng chính và luồng hợp thành: vì sao cuộn vẫn êm khi JS bận, và khi nào thì không · Mô phỏng: tự làm tràn ngân sách một khung và nhìn khung rớt'],
      ['re-va-dat', 'Cheap and expensive properties: why transform and opacity', 'Thuộc tính rẻ và đắt: vì sao nên động transform và opacity', 'So left/top với transform, height với scale hoặc grid-template-rows, box-shadow với opacity của lớp bóng · filter và backdrop-filter đắt ở đâu · Lớp (layer) tốn bộ nhớ: will-change dùng đúng chỗ rồi gỡ · content-visibility, contain · Bảng tra: muốn hiệu ứng X thì động thuộc tính nào'],
      ['raf-dong-ho', 'requestAnimationFrame and one shared clock', 'requestAnimationFrame và một đồng hồ chung', 'Vì sao setInterval sai · Tính theo thời gian trôi qua, không theo số khung (màn 120 Hz chạy nhanh gấp đôi là lỗi kinh điển) · Đọc hết rồi mới ghi, tránh layout thrashing · Nhiều hiệu ứng chung một đồng hồ (ca thật 3) · Dừng khi tab ẩn, khi ra khỏi màn hình (IntersectionObserver) · Khi nào để CSS hoặc Web Animations API lo'],
      ['do-performance', 'Measuring smoothness with the Performance panel', 'Đo độ mượt bằng tab Performance', 'Quy trình đo: đo trước, giấu từng thứ một, đo lại · Ghi một lượt cuộn, đọc dải khung, luồng chính, ô tím và ô xanh, long task · Paint flashing, layer borders, FPS meter ở tab Rendering · Giả lập CPU chậm 4 và 6 lần, và vì sao chừng đó chưa đủ: thử tắt tăng tốc phần cứng · Tự viết bộ đếm khung chậm 20 dòng · INP là gì'],
      ['ca-that-lop-mo', 'A real case: the blurred header that made our own site stutter', 'Ca thật: thanh menu mờ làm chính trang này cuộn giật', 'Kể lại ca LOPMO2512 đúng số trong so-do-do-muot.md: ai cũng nghi tuyết và robot, thủ phạm là backdrop-filter blur 16px dính trên đầu · Vì sao lớp mờ phải tính lại mỗi khung khi cuộn · Vì sao máy có card đồ hoạ không thấy lỗi · Cách tìm: giấu từng thứ · Ba cách thay thế: nền đặc, nền gần đặc, chỉ mờ khi đứng yên · Ca thật 2 làng pixel: dựng 600 phần tử đúng lúc cuộn, :has() ở body'],
      ['dieu-tiet', 'Adapting to the device: quality levels and reduced motion', 'Điều tiết theo máy: chia nấc hiệu ứng và tôn trọng người không muốn chuyển động', 'Mặc định đủ cho mọi người, chỉ hạ khi ĐO thấy giật, không đoán theo số nhân · Bốn nấc: mỗi nấc bớt thứ ít ai nhận ra nhất · Hạ nhanh, nâng chậm, nhớ cho lần sau, không nhấp nháy giữa hai nấc (đọc luatMuot.ts, viết lại bản nhỏ dễ hiểu) · Nhận ra máy vẽ bằng phần mềm · prefers-reduced-motion: thay chuyển động bằng mờ dần, không phải xoá hết · Cho người dùng tự chọn, và lựa chọn của họ thắng'],
      ['chuyen-dong-co-nghia', 'Motion with a purpose: duration, easing, choreography', 'Chuyển động có nghĩa: thời lượng, đường cong, thứ tự', 'Chuyển động trả lời câu hỏi nào: từ đâu tới, đang làm gì, xong chưa · Thời lượng theo quãng đường và cỡ phần tử (khoảng 100–300 ms cho giao diện) · ease-out khi vào, ease-in khi ra, không linear, lò xo dùng khi nào · Một khoảnh khắc chính, đừng để mọi thứ cùng bay vào · Khung xương và phản hồi dưới 100 ms · Khi nào KHÔNG động · Bảng token chuyển động cho dự án'],
      ['lab-giat-thanh-muot', 'Lab: turn a stuttering page into a smooth one', 'Lab: biến một trang giật thành trang mượt', 'Một trang có năm lỗi thật: lớp mờ dính, động left/top, đọc ghi xen kẽ, dựng nghìn phần tử lúc cuộn, setInterval không dừng · Đo từng lỗi, sửa từng lỗi, ghi bảng trước/sau · Phiếu tự kiểm trước khi gửi pull request · Câu tiếng Anh trình bày kết quả đo'],
    ]],
    ['Chapter 6 — Drawing characters with SVG', 'Chương 6 — SVG, vẽ nhân vật', 'Từ vài hình cơ bản tới một nhân vật biết chớp mắt, vẫy tay, đổi nét mặt.', [
      ['he-toa-do', 'Coordinates and viewBox', 'Hệ toạ độ và viewBox', 'Tờ giấy kẻ ô của mình · viewBox phóng to thu nhỏ thế nào · Sáu hình cơ bản · Nét và tô'],
      ['duong-path', 'Paths and hand-drawn Bézier curves', 'Đường path và đường cong Bézier vẽ tay', 'Đọc M, L, C, Q, A như đọc lời chỉ đường · Kéo tay cầm để thấy đường cong · Vẽ nét mềm, tránh gãy khúc · Từ phác giấy ra path'],
      ['nhom-khop-xoay', 'Groups, joints and pivots', 'Nhóm, khớp và tâm xoay', 'Gom bộ phận thành cây: thân, vai, khuỷu, bàn tay · Tâm xoay đặt ở khớp, không ở giữa hình · Xoay cha thì con đi theo · Lỗi tay rời khỏi vai'],
      ['ve-robot', 'Drawing a robot from circles and rectangles', 'Vẽ một con robot từ hình tròn và chữ nhật', 'Phác bằng khối trước, chi tiết sau · Tỉ lệ đầu, mình, mắt quyết định tính cách · Ánh sáng bằng hai sắc độ · Robot xấu có bảy lỗi để tự tìm'],
      ['mat-chop-nhin', 'Eyes that blink and follow the pointer', 'Mắt chớp và nhìn theo con trỏ', 'Chớp không đều mới giống sống · Giới hạn con ngươi trong tròng mắt · Nhìn trễ một nhịp · Dừng khi tab ẩn'],
      ['tay-mem', 'Soft arms', 'Tay mềm', 'Tay cứng trông như que · Uốn bằng đường cong Bézier theo điểm bàn tay · Khuỷu tay gập đúng chiều · Chuyện thật: sửa nhiều vòng mới ra'],
      ['doi-bieu-cam', 'Changing expression smoothly', 'Đổi biểu cảm cho mượt', 'Miệng và mày là vài con số · Trộn giữa hai nét mặt · Vui, buồn, ngạc nhiên, nghĩ · Đổi ý giữa chừng không giật'],
      ['gon-va-tro-nang', 'Small files and accessible drawings', 'Tệp gọn và hình ai cũng hiểu', 'Bớt số lẻ, gộp path, dùng lại bằng use · Khi nào đặt tên cho hình, khi nào ẩn khỏi trình đọc màn hình · Màu theo sáng tối · Đo cỡ trước và sau'],
    ]],
    ['Chapter 7 — Canvas: small worlds', 'Chương 7 — Canvas, thế giới nhỏ', 'Tuyết, gió, pháo hoa: hàng nghìn hạt mà vẫn mượt.', [
      ['vong-lap-ve', 'The drawing loop', 'Vòng lặp vẽ', 'Xoá, tính, vẽ, lặp lại · Canvas nét trên màn hình mật độ cao · Bước thời gian không phụ thuộc màn hình · Khác SVG ở đâu'],
      ['tuyet', 'Particles: snow', 'Hạt: tuyết', 'Một hạt là vài con số · Lớp xa nhỏ và chậm, lớp gần to và nhanh · Lắc theo gió · Tái dùng hạt rơi khỏi màn'],
      ['trong-luc-gio', 'Gravity and wind', 'Trọng lực và gió', 'Vận tốc và gia tốc bằng phép cộng · Gió đổi dần, không giật · Lực cản · Vẽ mũi tên lực để hiểu'],
      ['phao-hoa', 'Fireworks', 'Pháo hoa', 'Bay lên, nổ, rơi, tàn · Vệt sáng bằng cách không xoá hẳn · Màu cộng sáng · Giới hạn số hạt'],
      ['va-cham', 'Collisions and touch', 'Va chạm và chạm tay', 'Khoảng cách giữa hai hình tròn · Nảy và mất năng lượng · Chạm, kéo, ném · Không để hạt chui vào nhau'],
      ['nghin-hat', 'Thousands of particles, still smooth', 'Hàng nghìn hạt mà vẫn mượt', 'Đo trước: vẽ hay tính tốn chậm · Vẽ sẵn một hạt rồi dán lại · Chia ô để tìm hàng xóm · Tự giảm số hạt khi máy yếu'],
      ['don-dep', 'Cleaning up when leaving the page', 'Dọn dẹp khi rời trang', 'Vòng lặp chạy ngầm ăn pin · Huỷ khung, gỡ bộ nghe, trả bộ nhớ · Dừng khi khuất màn hình · Phiếu kiểm trước khi đưa lên web'],
    ]],
    ['Chapter 8 — Emotion and personality', 'Chương 8 — Cảm xúc và cá tính', 'Nhân vật, lời văn, âm thanh, ngày lễ: giao diện có người ở trong.', [
      ['bang-trang-thai', 'A character with a temperament: the state table', 'Nhân vật có tính cách: bảng trạng thái', 'Viết tính cách bằng ba câu · Bảng: chuyện gì xảy ra thì làm gì · Ưu tiên khi nhiều chuyện cùng tới · Rảnh thì làm gì cho sống động'],
      ['trong-loi-cho-thang', 'Empty, error, waiting, winning', 'Lúc trống, lúc lỗi, lúc chờ, lúc thắng', 'Bốn khoảnh khắc hay bị bỏ quên · Lúc lỗi thì bình tĩnh và chỉ đường · Lúc chờ thì nói thật còn bao lâu · Ăn mừng vừa đủ'],
      ['am-thanh-nho', 'Small sounds, with an off switch', 'Âm thanh nhỏ, có nút tắt', 'Tạo tiếng bằng Web Audio, không cần tệp · Trình duyệt chỉ cho phát sau khi chạm · Nhỏ, ngắn, không bắt buộc · Nhớ lựa chọn của người dùng'],
      ['loi-van', 'The words of the interface', 'Lời văn của giao diện', 'Giọng nói của sản phẩm trong năm câu mẫu · Nút là động từ · Báo lỗi không đổ lỗi · Đọc to lên để kiểm'],
      ['mua-ngay-le', 'Seasons and holidays', 'Mùa và ngày lễ', 'Lớp trang trí tách khỏi nội dung · Bật tắt theo ngày và theo ý người dùng · Tết, Trung thu, Giáng sinh với chi tiết riêng · Gỡ sạch khi hết mùa'],
      ['dung-lam-phien', 'Not being annoying', 'Đừng làm phiền', 'Lần đầu thú vị, lần thứ mười thì sao · Giảm dần theo số lần gặp · Đang gõ, đang đọc thì im · Một nút tắt hết'],
    ]],
    ['Chapter 9 — Depth and 3D', 'Chương 9 — Chiều sâu và 3D', 'Từ thẻ nghiêng bằng CSS tới một vật xoay được, và biết khi nào chỉ cần ảnh dựng sẵn.', [
      ['3d-bang-css', '3D with CSS alone', '3D chỉ bằng CSS', 'Phối cảnh và khoảng cách mắt · Lật thẻ hai mặt · Dựng khối hộp từ sáu mặt · Nghiêng theo con trỏ, có giới hạn'],
      ['thi-sai', 'Parallax', 'Thị sai', 'Gần đi nhanh, xa đi chậm · Tách cảnh thành lớp · Theo cuộn và theo con trỏ · Nhẹ tay để không chóng mặt'],
      ['anh-sang-bong', 'Light and shadow', 'Ánh sáng và bóng', 'Ba nguồn sáng cơ bản · Bóng tiếp xúc làm vật đứng xuống đất · Màu của bóng không phải đen · Giữ một hướng sáng'],
      ['blender-can-ban', 'Blender basics: a small house', 'Blender căn bản: dựng một căn nhà nhỏ', 'Di chuyển, xoay, co giãn, đùn khối · Từ hộp ra nhà · Vật liệu đơn giản · Đèn và máy ảnh'],
      ['xuat-anh-nhieu-lop', 'Rendering layers for the web', 'Xuất ảnh, dựng cảnh nhiều lớp', 'Xuất nền trong suốt từng lớp · Nén và chọn cỡ · Ghép lại bằng CSS · Bản sáng và bản tối'],
      ['three-js', 'Three.js: one object you can spin', 'Three.js: một vật xoay được', 'Cảnh, máy ảnh, đèn, vật · Nạp mô hình từ Blender · Kéo để xoay, thả thì trôi · Dọn bộ nhớ'],
      ['anh-hay-3d-that', 'Pre-rendered images or real 3D?', 'Chọn ảnh dựng sẵn hay 3D thật', 'Bảng so: cỡ tải, pin, chất lượng, công sức · Đo trên máy yếu · Phần lớn trường hợp ảnh là đủ · Tải sau khi trang đã dùng được'],
    ]],
    ['Chapter 10 — Into the product', 'Chương 10 — Đưa vào sản phẩm', 'Gói thứ đẹp thành thứ dùng lại được: token, component React, sáng tối, hai thứ tiếng, tài liệu.', [
      ['token-rieng', 'Your own tokens', 'Token của riêng mình', 'Đặt tên theo vai trò, không theo màu · Chữ, màu, khoảng cách, bo góc, bóng, nhịp · Một tệp cho cả trang · Đổi phong cách bằng một tệp'],
      ['tach-component', 'Splitting into React components', 'Tách thành component React', 'Cắt theo việc, không theo hình · Thuộc tính ít mà rõ · Hiệu ứng nằm trong hook riêng · Dọn dẹp khi gỡ khỏi trang'],
      ['trang-thai-ban-phim', 'States and keyboard access', 'Trạng thái và bàn phím', 'Mọi thứ bấm được đều tới được bằng Tab · Vòng chọn đẹp mà vẫn rõ · Hộp thoại giữ và trả tiêu điểm · Nói cho trình đọc màn hình biết'],
      ['sang-toi-viet-anh', 'Light and dark, Vietnamese and English', 'Sáng và tối, Việt và Anh', 'Hai bảng giá trị, một bộ tên · Không nháy trắng lúc tải · Chữ dài hơn thì bố cục chịu sao · Ảnh và SVG đổi theo'],
      ['kiem-anh-chup', 'Testing with screenshots', 'Kiểm bằng ảnh chụp', 'Chụp tự động nhiều cỡ và hai nền · So với ảnh chuẩn, đặt ngưỡng lệch · Tắt chuyển động khi chụp · Đọc báo cáo lệch'],
      ['tai-lieu', 'Documentation others can reuse', 'Viết tài liệu để dùng lại', 'Một trang cho mỗi mảnh: dùng khi nào, đừng dùng khi nào · Ví dụ chạy được · Ghi lý do của quyết định · Lịch sử thay đổi'],
    ]],
    ['Chapter 11 — A style of my own', 'Chương 11 — Phong cách của tôi', 'Từ chép mẫu sang có gu: gom, chọn, đặt luật, làm lại nhiều lần.', [
      ['gom-so-mau', 'Reading your swatch book to find your taste', 'Đọc lại sổ mẫu để tìm gu', 'Xếp mẫu thành nhóm mình thích · Tìm điểm chung bằng số đo · Viết ra ba tính từ và ba điều không · Gu khác bắt chước ở đâu'],
      ['nam-luat', 'Writing five design rules of your own', 'Đặt năm luật thiết kế của mình', 'Luật phải kiểm được bằng mắt hoặc bằng số · Ví dụ: một màu nhấn, không bóng, chữ to · Luật nào cũng có ngoại lệ ghi rõ · Áp thử lên một trang'],
      ['ba-phong-cach', 'One page in three styles', 'Một trang, ba phong cách', 'Giữ nội dung, đổi cảm giác · Tĩnh lặng, vui nhộn, trang trọng · Thay token trước, thay hình sau · Chọn bản nào và vì sao'],
      ['gop-y', 'Taking and giving feedback', 'Nhận và cho góp ý', 'Hỏi câu cụ thể thay vì "đẹp không" · Tách ý kiến khỏi vấn đề · Góp ý theo mục tiêu · Ghi lại, chọn, rồi mới sửa'],
      ['sua-vong-hai-ba', 'Round two, round three', 'Sửa vòng hai, vòng ba', 'Để qua đêm rồi nhìn lại · Mỗi vòng một chủ đề: bố cục, chữ, màu, chi tiết · Biết lúc nào dừng · So bốn bản cạnh nhau'],
    ]],
    ['Chapter 12 — Final project and interviews', 'Chương 12 — Dự án cuối và phỏng vấn', 'Một trang cá nhân tự tay làm từ tệp trống, kèm nhật ký thiết kế, và cách nói về nó.', [
      ['trang-ca-nhan', 'Your personal site from an empty file', 'Trang cá nhân từ tệp trống', 'Đề bài, phạm vi, bốn mốc · Phác giấy, chọn năm luật, đặt token · Dựng ở 390 trước · Không dùng AI trong phần chấm điểm'],
      ['nhat-ky', 'A design journal with pictures and small commits', 'Nhật ký thiết kế có ảnh và commit nhỏ', 'Mỗi buổi một ảnh, một quyết định, một lý do · Commit nhỏ có tên rõ · Ghi cả bản bỏ đi · Dùng làm bằng chứng khi phỏng vấn'],
      ['nhan-vat-rieng', 'A character of your own', 'Một nhân vật của riêng bạn', 'Không chép nhân vật có sẵn · Tính cách trước, hình sau · Ba trạng thái và một cử chỉ · Đặt vào trang mà không làm phiền'],
      ['do-muot-tro-nang', 'Measuring smoothness and accessibility', 'Đo độ mượt và khả năng tiếp cận', 'Đo cuộn và hiệu ứng trên máy giả lập yếu · Bàn phím, trình đọc màn hình, tương phản · Bảng số trước và sau · Sửa thứ tệ nhất trước'],
      ['noi-hai-phut', 'Talking about your interface in two minutes', 'Nói về giao diện của mình trong hai phút', 'Khung: vấn đề, quyết định, đánh đổi, kết quả đo · Mở nhật ký đúng trang · Câu tiếng Anh ngắn mà đủ · Tập và thu lại'],
      ['ai-lam-a', 'Answering "Did AI make this?"', 'Trả lời câu "cái này AI làm à?"', 'Nói thật phần nào có AI, phần nào tự tay · Mở commit và nhật ký · Sửa trực tiếp trước mặt người hỏi · Vì sao nói dối luôn thiệt'],
    ]],
  ])),
};
