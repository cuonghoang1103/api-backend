/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/fde-08-4.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('fde-08-4', 'CI/CD when you may not deploy', 'CI/CD khi bạn không được tự deploy', [
  [1, 'CI/CD when you may not deploy', 'CI/CD khi bạn không được tự deploy',
    '<p>Friday 8 January. Hanh wants one thing for Monday: in the first week only Linh sees the drafts.</p>',
    '<p>Thứ Sáu, 8/1, vừa nghiệm thu xong. Chị Hạnh muốn một điều cho thứ Hai: “Tuần đầu chỉ Linh thấy câu nháp thôi.”</p>'],
  [2, 'The pharmacy', 'Quầy thuốc',
    '<p>On GitHub this picture is called an environment with a required reviewer. The idea needs no GitHub: a package that can no longer change, and one page that a tired person can read.</p>',
    '<p>Trên GitHub, hình này gọi là environment có người duyệt bắt buộc. Ý tưởng thì không cần GitHub: chỉ cần một gói không thể đổi được nữa, và một trang giấy mà người đang mệt cũng đọc nổi.</p>'],
  [3, 'Review your own code: three questions', 'Tự soát code của mình: ba câu hỏi',
    '<p>The mistake is ours, and old: it sat in the page since Chapter 6. Dozens of checks and one reviewer had not found it. One question did. The output asks: does Phuc see the draft, and what does the log say?</p>',
    '<p>Lỗi này là của bọn mình, nằm trong trang từ Chương 6. Mấy chục phép kiểm và một người soát đã không tìm ra. Một câu hỏi thì tìm ra.</p>'],
  [4, 'The page for Khoa', 'Trang giấy cho anh Khoa',
    '<p>The output: one file added with 44 lines, one changed, 32 as before, structure of the data unchanged; three tests passed. The program refuses if your folder differs from the package. And write by hand what it cannot know: without the file bac.json nobody sees any draft.</p>',
    '<p>Chương trình từ chối nếu thư mục của bạn khác trong gói. Còn điều nó không biết thì bạn tự viết thêm: chưa có tệp bac.json thì không ai thấy câu nháp nào.</p>'],
  [5, 'A sentence that nobody had checked', 'Một câu chưa từng được kiểm',
    '<p>The output: not usable, so it was switched off again; the page opens but cannot read the tickets: no such column. Even this message is new. Before, it said “started”, while Linh looked at an empty list.</p>',
    '<p>Mà cả thông báo này cũng là mới có. Trước đó nó in “Đã bật bản 1.1”, trong khi Linh nhìn một danh sách trống.</p>'],
  [6, 'Try the way back before you go', 'Thử đường lùi trước khi tiến',
    '<p>Old, new, old again, on the same data, each time with a new ticket and one answer. Do you need the new name? Take two versions: the first only adds, the next one tidies up, when nobody goes back any more.</p>',
    '<p>Bản cũ, bản mới, rồi lại bản cũ, trên cùng một dữ liệu, lần nào cũng có phiếu mới và một câu trả lời. Cần cái tên mới thì làm bằng hai bản: bản đầu chỉ thêm, bản sau nữa mới dọn cột cũ.</p>'],
  [7, 'When he says no', 'Khi anh nói không',
    '<p>Never argue with the number of lines. Ask what happened in September. His no is experience that nobody has written down. ⏸ Practice, 15 minutes: turn “I fixed some things, it should work” into one page for the nephew of the clinic.</p>',
    '<p>Đừng cãi bằng số dòng. Hãy hỏi chuyện hồi tháng Chín là gì. ⏸ Thực hành 15 phút: viết lại phiếu “em sửa vài chỗ, chắc là chạy được” thành một trang cho người cháu của phòng khám. Đạt khi anh ấy quyết được mà không phải gọi cho bạn.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next: 8.5, step by step into use.</p>',
    '<p>Bài tiếp: 8.5, đưa vào dùng từng bước.</p>'],
]);
