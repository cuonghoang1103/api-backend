/**
 * Linux & Bash — khoá học CuongThai (Courses, academyType=GENERAL, KHÔNG thuộc kỳ Academy).
 * Giáo trình tự soạn: 23 phần (Mục 0 + Chương 1–22), từ lệnh cd đầu tiên tới vận hành một máy chủ thật, Bash nâng cao, Linux chuyên sâu, macOS/Windows và dự án cuối khoá, song ngữ EN/VI.
 * Sections tách theo file trong ./linux-bash/ cho dễ soạn; seeder chỉ đọc file này.
 *
 * Kiểm trước khi seed:
 *   node scripts/course-content-check.mjs ./content/courses/linux-bash.mjs
 *   node scripts/course-depth-audit.mjs   ./content/courses/linux-bash.mjs
 * Seed: node scripts/course-seed.mjs --file ./content/courses/linux-bash.mjs --apply
 */
import s00 from './linux-bash/s00-intro.mjs';
import s01 from './linux-bash/s01-shell-he-thong-file.mjs';
import s02 from './linux-bash/s02-file-thu-muc.mjs';
import s03 from './linux-bash/s03-van-ban-ong-dan.mjs';
import s04 from './linux-bash/s04-quyen-nguoi-dung.mjs';
import s05 from './linux-bash/s05-tien-trinh-tin-hieu.mjs';
import s06 from './linux-bash/s06-bien-nhay-khai-trien.mjs';
import s07 from './linux-bash/s07-viet-script-production.mjs';
import s08 from './linux-bash/s08-moi-truong-path.mjs';
import s09 from './linux-bash/s09-mang-may-tu-xa.mjs';
import s10 from './linux-bash/s10-dia-goi-log.mjs';
import s11 from './linux-bash/s11-systemd-cron.mjs';
import s12 from './linux-bash/s12-chan-doan-may-chu.mjs';
import s13 from './linux-bash/s13-bash-nang-cao.mjs';
import s14 from './linux-bash/s14-linux-chuyen-sau.mjs';
import s15 from './linux-bash/s15-macos-windows.mjs';
import s16 from './linux-bash/s16-du-an-cuoi-khoa.mjs';
import s17 from './linux-bash/s17-phu-luc.mjs';
import s18 from './linux-bash/s18-kiem-soat-lenh-ai.mjs';
import s19 from './linux-bash/s19-du-an-that-bang-terminal.mjs';
import s20 from './linux-bash/s20-lam-chu-windows.mjs';
import s21 from './linux-bash/s21-kham-va-chua-may.mjs';
import s22 from './linux-bash/s22-cong-cu-co-san.mjs';
import { themLab } from './linux-bash/_lab-bo-sung.mjs';
import { GIANG } from './linux-bash/giang/index.mjs'; // phần "học theo slide" đặt ngay đầu bài

export default {
  category: { slug: 'devops', name: 'DevOps & Vận hành', icon: 'Rocket', sortOrder: 4 },
  course: {
    slug: 'linux-bash',
    title: 'Linux & Bash',
    level: 'BEGINNER',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    isFeatured: true,
    // Thứ tự trong CSDL bám theo thứ tự file (bài N.0 slide chèn ĐẦU chương, bài "Bắt đầu tại đây" đứng trước nó).
    syncOrder: true,
    // Sinh bằng scripts/course-cover.mjs (logo Simple Icons chính thức trên nền
    // bìa dùng chung của CuongThai). Sinh lại, KHÔNG sửa tay:
    //   docker exec cuonghoangdev_backend node scripts/course-cover.mjs \
    //     --slug linux-bash --icon linux --color FCC624 --title "Linux & Bash" --subtitle "Terminal → Server"
    thumbnailUrl: 'https://media.cuongthai.com/images/course-covers/linux-bash.png?v=4',
    shortDescription: 'Go from pasting commands you do not understand to reading any command, writing scripts that fail loudly, and diagnosing a server you have never seen — using nothing but a terminal.|||Đi từ chỗ dán những lệnh không hiểu tới chỗ đọc được mọi lệnh, viết script hỏng thì kêu to, và chẩn đoán một máy chủ chưa từng thấy — chỉ bằng một cái terminal.',
    description: 'Khoá Linux & Bash từ số 0 tới vận hành máy chủ, do CuongThai tự biên soạn. 23 phần đi từ shell và hệ thống file, qua thao tác file, xử lý văn bản bằng ống dẫn, quyền và người dùng, tiến trình và tín hiệu, shell như một ngôn ngữ lập trình, viết script cho production, môi trường và PATH, mạng và máy từ xa, đĩa/gói/log, systemd và cron, cho tới một sách công thức chẩn đoán máy chủ thật; rồi Bash nâng cao (mảng, luồng, chạy song song, script chuyên nghiệp), Linux chuyên sâu (namespaces/cgroups, hiệu năng, LVM, nftables/SELinux), dùng kỹ năng này trên macOS và Windows (zsh, Homebrew, launchd, WSL2, PowerShell), và một dự án cuối khoá dựng–deploy–vận hành một máy chủ thật kèm bài thi 20 câu; cuối cùng là đọc và kiểm soát lệnh do AI đề xuất, làm việc trong một dự án lạ bằng terminal, làm chủ Windows bằng PowerShell, khám chữa một chiếc máy bất kỳ bằng lệnh trên cả ba hệ, và dùng thạo các công cụ có sẵn trên máy. Mỗi chương có bộ slide riêng, code tô màu, bài tập, thuật ngữ và quiz có giải thích. Mọi ví dụ là output terminal chạy thật.',
    whatYouLearn: 'Đọc một lệnh lạ và đoán trước nó làm gì, kể cả khi có ống dẫn và dấu nháy; đọc và kiểm soát lệnh mà AI muốn chạy trên máy mình; tìm mọi file theo tên/kích thước/tuổi/nội dung và tác động lên tất cả trong một dòng; hiểu quyền đủ để sửa "Permission denied" thay vì vớ lấy sudo; nhìn ra tiến trình nào ngốn CPU, cái gì giữ một cổng, vì sao đĩa đầy; viết script shell có kiểm tham số và dọn dẹp khi thoát; chạy ứng dụng dưới systemd, hẹn giờ công việc, đọc log; và chẩn đoán một máy chủ chưa từng thấy.',
    requirements: 'Biết mở một cửa sổ terminal. KHÔNG cần biết Linux trước — Mục 0 dựng cho bạn một môi trường thí nghiệm trên Windows (WSL2), macOS hoặc Linux. KHÔNG cần biết lập trình; Chương 6 dạy shell như một ngôn ngữ từ đầu. Có Docker thì tốt (dùng làm sân tập vứt đi) nhưng không bắt buộc.',
    documentsNote: 'Tài liệu tham chiếu chính: gnu.org/software/bash/manual (sách Bash chuẩn mực) • man7.org/linux/man-pages (trang man trực tuyến) • explainshell.com để mổ xẻ một lệnh lạ • tldr.sh cho ví dụ thực dụng • linuxjourney.com đọc kèm. Phần thực hành đi kèm: track "Linux & Bash" trên Code Lab. Tài nguyên tra cứu: Từ điển lệnh (/tu-dien-lenh) — hơn 700 lệnh Linux, macOS, Windows, git, docker, kubectl, mạng, systemd có ví dụ bấm là chép, output mẫu và lỗi hay gặp.',
  },
  sections: themLab([
    s00,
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
    s17,
    s18,
    s19,
    s20,
    s21,
    s22,
  ]).map((sec) => ({ ...sec, lessons: sec.lessons.map((l) => (GIANG[l.slug] ? { ...l, content: GIANG[l.slug] + l.content } : l)) })),
};
