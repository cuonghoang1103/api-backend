/**
 * Docker — khoá học CuongThai (Courses, academyType=GENERAL, KHÔNG thuộc kỳ Academy).
 * Giáo trình tự soạn: 17 phần (Mục 0 + Chương 1–16), zero → vận hành production → nâng cao + dự án cuối khoá,
 * song ngữ EN/VI. 09/2026: slide dk-NN mỗi chương, đào sâu từng bài, 🧪/🗂/📌, quiz có giải thích,
 * 2 bài "Bắt đầu tại đây". Luật soạn: ./docker/_HOP-DONG.md Sections tách theo file trong ./docker/ cho dễ soạn;
 * seeder chỉ đọc file này.
 *
 * Kiểm trước khi seed:
 *   node scripts/course-content-check.mjs ./content/courses/docker.mjs
 *   node scripts/course-depth-audit.mjs   ./content/courses/docker.mjs
 * Seed: node scripts/course-seed.mjs --file ./content/courses/docker.mjs --apply
 */
import s00 from './docker/s00-intro.mjs';
import s01 from './docker/s01-mo-hinh.mjs';
import s02 from './docker/s02-chay-container.mjs';
import s03 from './docker/s03-anh-registry.mjs';
import s04 from './docker/s04-dockerfile.mjs';
import s05 from './docker/s05-cache.mjs';
import s06 from './docker/s06-anh-nho-an-toan.mjs';
import s07 from './docker/s07-du-lieu.mjs';
import s08 from './docker/s08-mang.mjs';
import s09 from './docker/s09-compose.mjs';
import s10 from './docker/s10-stack-that.mjs';
import s11 from './docker/s11-production.mjs';
import s12 from './docker/s12-chan-doan.mjs';
import s13 from './docker/s13-phat-trien.mjs';
import s14 from './docker/s14-moi-viec.mjs';
import s15 from './docker/s15-nang-cao.mjs';
import s16 from './docker/s16-du-an-cuoi-khoa.mjs';

export default {
  category: { slug: 'devops', name: 'DevOps & Vận hành', icon: 'Rocket', sortOrder: 4 },
  course: {
    slug: 'docker',
    title: 'Docker',
    level: 'BEGINNER',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    isFeatured: true,
    // Bài N.0 (slide) mới chèn ĐẦU chương — thiếu cờ này seeder đẩy nó xuống cuối chương.
    syncOrder: true,
    // Sinh bằng scripts/course-cover.mjs (logo Simple Icons chính thức trên nền
    // bìa dùng chung của CuongThai). Sinh lại, KHÔNG sửa tay:
    //   docker exec cuonghoangdev_backend node scripts/course-cover.mjs \
    //     --slug docker --icon docker --color 2496ED --title "Docker" --subtitle "Container → Production"
    thumbnailUrl: 'https://media.cuongthai.com/images/course-covers/docker.png?v=4',
    shortDescription: 'From "it works on my machine" to images you can ship: what a container really is, Dockerfiles that build fast and small, volumes and networks that behave, Compose for a whole stack, and running it all in production without surprises.|||Từ "máy tôi chạy được mà" tới những ảnh đem đi đâu cũng chạy: container thật sự là gì, Dockerfile dựng nhanh và nhẹ, volume và mạng chạy đúng ý, Compose cho cả một hệ thống, và vận hành tất cả trên production mà không có bất ngờ.',
    description: 'Khoá Docker từ số 0 tới mức vận hành được một hệ thống thật trên máy chủ, do CuongThai tự biên soạn. Mở đầu bằng hai bài "Bắt đầu tại đây" (Docker là gì, ra đời thế nào, vì sao quan trọng, những sự cố thật khi thiếu nó, cách học không nản). Mỗi chương có bộ slide 30–40 tấm vẽ tầng ảnh, mạng, volume, dòng thời gian bằng số đo thật; mỗi bài có phần chạy thử từng bước, bài tập nhỏ làm ngay trên máy, bảng thuật ngữ Anh–Việt và tóm tắt; mỗi chương một bài kiểm tra 10 câu tình huống có giải thích. 17 phần đi từ container và image thực chất là gì (namespace, cgroup, tầng ảnh), qua chạy container và mọi cờ đáng biết, registry và tag, Dockerfile từ cơ bản tới thành thạo, cache và multi-stage để build nhanh, ảnh nhỏ và an toàn (alpine/slim/distroless, musl với glibc, chạy không phải root), dữ liệu với volume và bind mount, mạng và DNS nội bộ, Docker Compose cho cả stack, tới vận hành production (restart policy, giới hạn tài nguyên, xoay vòng log, healthcheck, CI/CD, dọn đĩa), một sách công thức chẩn đoán, rồi Docker trong vòng lặp phát triển hằng ngày (Dev Containers, hot reload, debug, CSDL thật cho test, Mac/Windows), Docker cho mọi việc (công cụ không cần cài, CSDL một lệnh, tự host, GPU và AI), phần nâng cao (buildx bake, rootless/Podman, Swarm, Kubernetes) và một dự án cuối khoá đóng gói trọn một ứng dụng thật lên production kèm bài thi cuối khoá 20 câu. Mọi ví dụ là output chạy thật.',
    whatYouLearn: 'Giải thích được container khác máy ảo ở chỗ nào và vì sao điều đó quan trọng; viết Dockerfile dựng lại trong vài giây thay vì vài phút nhờ hiểu cache theo tầng; cắt một ảnh Node từ 1,2GB xuống dưới 200MB bằng multi-stage; giữ dữ liệu sống sót qua mọi lần thay container; cho nhiều container gọi nhau bằng TÊN thay vì địa chỉ IP; dựng cả một hệ thống (web + API + Postgres + Redis + nginx) bằng một file Compose và một câu lệnh; chạy nó trên VPS với healthcheck, giới hạn RAM và log không làm đầy đĩa; và chẩn đoán một container chết trong im lặng chỉ bằng mã thoát của nó.',
    requirements: 'Biết dùng terminal ở mức cơ bản (cd, ls, đường dẫn, biến môi trường) — khoá "Linux & Bash" trên trang này là phần chuẩn bị lý tưởng nhưng không bắt buộc. KHÔNG cần biết Docker trước. Có một máy cài được Docker Engine hoặc Docker Desktop (Linux, macOS, hoặc Windows với WSL2), và khoảng 10GB đĩa trống để thoải mái thử.',
    documentsNote: 'Tài liệu tham chiếu chính: docs.docker.com (sổ tay chính thức, gồm cả Dockerfile reference và Compose specification) • github.com/docker/awesome-compose cho ví dụ stack thật • hub.docker.com cho ảnh nền chính thức • docs.docker.com/build/cache cho phần cache của BuildKit. Phần thực hành đi kèm: track "Docker" trên Code Lab. Tài nguyên tra cứu: Từ điển lệnh Docker (/tu-dien-lenh/nhom/docker) để tra nhanh cú pháp, ví dụ bấm là chép, output mẫu và lỗi hay gặp • Từ điển lệnh đầy đủ (/tu-dien-lenh) cho hơn 700 lệnh Linux, macOS, Windows, git, docker, cloud.',
  },
  sections: [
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
  ],
};
