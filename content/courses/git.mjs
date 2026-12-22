/**
 * Git & GitHub — khoá học CuongThai (Courses, academyType=GENERAL, KHÔNG thuộc kỳ Academy).
 * Giáo trình tự soạn: Mục 0 + Khởi động nhanh + 17 chương (Chương 1–16 và 18; 09–10/2026: thêm slide git-NN mỗi chương, thực hành/thuật ngữ/tóm tắt
 * mỗi bài, quiz có giải thích, Ch14–16 mới), zero → dự án nhóm thật, song ngữ EN/VI. Luật soạn: ./git/_HOP-DONG.md
 * Sections tách theo file trong ./git/ cho dễ soạn; seeder chỉ đọc file này.
 *
 * Kiểm trước khi seed:
 *   node scripts/course-content-check.mjs ./content/courses/git.mjs
 *   node scripts/course-depth-audit.mjs   ./content/courses/git.mjs
 * Seed: node scripts/course-seed.mjs --file ./content/courses/git.mjs --apply
 */
import s00 from './git/s00-intro.mjs';
// 10/2026: chương thực chiến "Khởi động nhanh" (slug git-kd-*), đặt NGAY SAU Mục 0 — nhóm mới lên GitHub lần đầu.
import s17 from './git/s17-nhom-tu-so-0.mjs';
import s01 from './git/s01-mo-hinh.mjs';
import s02 from './git/s02-doc-lich-su.mjs';
import s03 from './git/s03-nhanh-hop-nhat.mjs';
import s04 from './git/s04-hoan-tac.mjs';
import s05 from './git/s05-remote-github.mjs';
import s06 from './git/s06-pull-request.mjs';
import s07 from './git/s07-quy-trinh-nhom.mjs';
import s08 from './git/s08-viet-lai-lich-su.mjs';
import s09 from './git/s09-ruot-gan.mjs';
import s10 from './git/s10-kho-lon.mjs';
import s11 from './git/s11-nen-tang-github.mjs';
import s12 from './git/s12-hook-ky.mjs';
import s13 from './git/s13-cuu-ho.mjs';
import s14 from './git/s14-cong-cu-hang-ngay.mjs';
import s15 from './git/s15-github-sinh-vien.mjs';
import s16 from './git/s16-du-an-nhom.mjs';
// 10/2026: Chương 18 "Tai nạn Git thật của nhóm" (slug git-18-*) — lab nhiều người ở ./git/lab18/.
import s18 from './git/s18-tai-nan-nhom.mjs';
// 21/11/2026: Dự án xuyên suốt khoá (docs/du-an-hop-dong.md v1) — dữ liệu `duAn` + bài mốc git-moc-N dựng từ ./git/_du-an.mjs;
// phần cuối (đề tổng hợp kiểu FE tiếng Anh + bài bảo vệ git-bao-ve-du-an) ở ./git/s19-du-an-cuoi-khoa.mjs.
import duAn from './git/_du-an.mjs';
import s19 from './git/s19-du-an-cuoi-khoa.mjs';

export default {
  category: { slug: 'devops', name: 'DevOps & Vận hành', icon: 'Rocket', sortOrder: 4 },
  course: {
    slug: 'git',
    title: 'Git & GitHub',
    level: 'BEGINNER',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    isFeatured: true,
    // Bài N.0 (slide) mới chèn ĐẦU chương — thiếu cờ này seeder đẩy nó xuống cuối chương.
    syncOrder: true,
    // Sinh bằng scripts/course-cover.mjs (logo Simple Icons chính thức trên nền
    // bìa dùng chung của CuongThai). Sinh lại, KHÔNG sửa tay:
    //   docker exec cuonghoangdev_backend node scripts/course-cover.mjs \
    //     --slug git --icon git --color F05032 --title "Git & GitHub" --subtitle "Zero → Production"
    thumbnailUrl: 'https://media.cuongthai.com/images/course-covers/git.png?v=4',
    shortDescription: 'Master the tool you touch every day: what a commit really is, branching and merging without fear, undoing anything, pull requests and code review, rewriting history safely, and recovering work you thought was gone.|||Làm chủ công cụ bạn chạm vào mỗi ngày: một commit thật sự là gì, tạo nhánh và hợp nhất mà không sợ, hoàn tác được mọi thứ, pull request và code review, viết lại lịch sử an toàn, và cứu lại việc bạn tưởng đã mất.',
    description: 'Khoá Git & GitHub từ số 0 tới mức cứu được một kho mã tưởng đã hỏng, do CuongThai tự biên soạn. Mục 0, chương Khởi động nhanh (cả nhóm lên GitHub từ số 0 trên Windows + Mac) và 17 chương đánh số (1–16 và 18; số 17 là chính chương Khởi động nhanh, được đưa lên đầu khoá), mỗi chương có bộ slide màu vẽ đồ thị commit/ba cây/sơ đồ, mỗi bài có bài tập nhỏ, bảng thuật ngữ Anh–Việt và tóm tắt, mỗi chương một bài kiểm tra 10 câu có giải thích. Đi từ mô hình ba cây và bản chất của một commit, qua đọc lịch sử (log, blame, bisect), nhánh và hợp nhất, mọi cách hoàn tác an toàn, remote và GitHub, pull request và code review, chiến lược nhánh cho nhóm, viết lại lịch sử, ruột gan kho đối tượng, kho mã lớn (worktree, submodule, LFS, monorepo), nền tảng GitHub, hook và ký commit, một sách công thức cứu hộ, Git trong VS Code và công cụ đồ hoạ, GitHub cho sinh viên (hồ sơ, Pages, Student Pack, mã nguồn mở), một dự án nhóm mô phỏng trọn một sprint cùng bài thi cuối khoá 20 câu, và Chương 18 về những tai nạn Git thật của một nhóm làm Java web (lỡ commit build/, xung đột web.xml, push bị từ chối, làm nhầm trên main, tự merge, hoàn tác merge) — mỗi tai nạn tự tái hiện trong một lab ba người rồi tự sửa. Mọi ví dụ là output terminal chạy thật. Xuyên suốt khoá là một dự án thật: bạn chọn một repo (nhóm SWP391, đồ án môn, thư viện nhỏ, repo tài liệu, monorepo hay đóng góp mã nguồn mở) và vận hành nó qua 18 mốc, rồi bảo vệ trước hội đồng; mỗi chương có thêm 10 câu tiếng Anh kiểu đề FE và cuối khoá có đề tổng hợp 50 câu.',
    whatYouLearn: 'Hiểu ba cây (thư mục làm việc, index, HEAD) và đoán trước được mọi lệnh sẽ làm gì; giải quyết xung đột hợp nhất một cách bình tĩnh; dùng rebase tương tác để dọn lịch sử trước khi review; lấy lại commit/nhánh đã "mất" bằng reflog; tìm commit gây lỗi bằng bisect; chạy quy trình GitHub chuyên nghiệp với nhánh bảo vệ, CODEOWNERS và kiểm tra bắt buộc; gỡ một khoá API bị lộ khỏi toàn bộ lịch sử; và biết chính xác khi nào một thao tác trở nên nguy hiểm cho người khác.',
    requirements: 'Biết mở terminal và gõ lệnh cơ bản (cd, ls, mkdir). KHÔNG cần biết Git trước — Chương 1 dựng lại từ đầu. KHÔNG cần biết một ngôn ngữ lập trình cụ thể nào; ví dụ dùng file văn bản và JavaScript ở mức đọc hiểu được. Máy tính cài được Git 2.30 trở lên.',
    documentsNote: 'Tài liệu tham chiếu chính: git-scm.com/book (Pro Git, miễn phí, tiếng Anh) • git-scm.com/docs (sách tra cứu lệnh) • docs.github.com cho phần nền tảng • conventionalcommits.org cho quy ước lời nhắn. Phần thực hành đi kèm: track "Git" trên Code Lab. Tài nguyên tra cứu: Từ điển lệnh Git (/tu-dien-lenh/nhom/git) để tra nhanh cú pháp, ví dụ bấm là chép, output mẫu và lỗi hay gặp • Từ điển lệnh đầy đủ (/tu-dien-lenh) cho hơn 700 lệnh Linux, macOS, Windows, git, docker, cloud.',
  },
  sections: [
    s00,
    s17,
    s01,
    s02,
    s03,
    s04,
    s05,
    s06,
    s07,
    s08,
    s09,
    s10,
    s11,
    s12,
    s13,
    s14,
    s15,
    s16,
    s18,
    s19,
  ],
  duAn,
};
