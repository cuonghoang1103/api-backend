/**
 * Sổ dấu "DONE" trên thẻ khoá ở /academy và /courses (09/11/2026, chia HAI MÀU từ 30/11/2026 theo yêu cầu chủ trang).
 *
 * - 🟢 `xanh` — khoá XONG 100%: slide (gốc của trường với môn Academy) · bài giảng · video bài giảng GIỌNG MỚI NHẤT cho mọi
 *   bài · Code Lab · quiz từng chương · đề PE / FE / PT (nếu môn có thi). Ngoại lệ: video CHỮA ĐỀ (tạm dừng theo luật 31/10).
 * - 🔴 `do` — mọi bài/chương/kiến thức đã có VIDEO bài giảng GIỌNG MỚI NHẤT + slide; còn thiếu bài tập / đề thi / Code Lab
 *   (bổ sung sau). Không tính các mục hành chính tự đọc được: điều kiện qua môn / cách tính điểm, chuẩn đầu ra (CLO),
 *   danh mục tài liệu, đề thi cuối kỳ, chữa đề.
 * - Khoá đủ mà video còn GIỌNG CŨ (trước cuong8, 16/11/2026 23:19) ⇒ KHÔNG được dấu nào — lồng lại giọng xong mới gắn lại.
 *
 * Soát bằng `scripts/kiem-done-khoa.mjs` (gọi web chậm, nhớ trong ngày; đối chiếu từng bài web ↔ video ↔ thời điểm lồng giọng).
 * 30/11/2026 gỡ 13 khoá từng xanh nhưng còn giọng cũ: introduction-to-databases, web-foundations, git,
 * data-structures-and-algorithms, object-oriented-programming, front-end-web-development-with-react, software-testing,
 * software-requirements, authentication, operating-systems, nodejs, server-side-development-nodejs-express-mongodb, typescript.
 * 15/12/2026 soát lại: 45 khoá đỏ (đủ video giọng mới). GỠ web-development-project (thêm 13 bài nội dung chưa video). Chưa gắn:
 * discrete-mathematics (31 bài chương 1–8 chưa video), multiplatform-mobile-app-development (10), programming-fundamentals (9.0a).
 * 23/12/2026 soát lại, tính cả bài CHỮ chưa có video: thêm java-core-chuyen-sau, linux-bash, operating-systems, prisma-orm, programming-fundamentals, software-testing.
 * 23/12/2026 lên XANH 13 khoá (đếm trên web thật: video giọng mới đủ, mọi chương nội dung có quiz và Code Lab, có đề thi). Cùng ngày thêm object-oriented-programming, testing, api-design (bổ sung Code Lab và đề thi, soát độc lập hai lượt).
 * Lượt mười bốn: thêm kubernetes-admin-cka, MMA301, WDP301, trả lại SWP391 (bài 3.11 đã có video).
 * Lượt mười bốn: GỠ aws-devops-pro (58/60 bài) và cloud-aws (25/98 bài): đủ video nhưng chữ + slide trong bài còn là đề cương; viết xong thì gắn lại.
 * Lượt mười sáu: GỠ linux-bash (thêm Chương 18, bốn bài chưa có video), có video thì gắn lại.
 * 24/12/2026 (lượt mười chín), đếm lại trên web thật sau lượt mười bảy: TRẢ LẠI linux-bash (Chương 18 đủ video) và prn212 (bài 8.1 đã có video), THÊM huong-dan-ct-work.
 * Chưa gắn statistics-and-probability: hai bài giảng 2.7 (Bayes đi sâu) và 7.3 (khoảng tin cậy khi biết σ) còn chưa có video; discrete-mathematics còn 31 bài chữ chưa có video.
 * Lượt mười hai: GỠ software-development-project (bài 3.11 sơ đồ trạng thái mới soạn, chưa video), có video thì gắn lại.
 * GỠ prn212 (bài 8.1 EF Core chưa video). Chưa gắn: discrete-mathematics (còn 29 bài), multiplatform-mobile-app-development (3), web-development-project (2).
 * NGOẠI LỆ statistics-and-probability (23/12/2026): bốn bài LUYỆN ĐỀ mas291-pt1-luyen-de, mas291-pt2-luyen-de, mas291-pt3-luyen-de và mas291-de-fe-mau
 * là video chữa đề, chủ trang tự quay ⇒ KHÔNG tính là thiếu video. Còn thiếu đúng một bài giảng: mas291-hai-ty-le (đang render lại).
 * 24/12/2026 (lượt hai ba), đếm trên cây đã gộp: THÊM bốn khoá đỏ vừa đủ video giọng mới: kubernetes (52), azure-devops (53),
 * statistics-and-probability (65, theo ngoại lệ trên) và introduction-to-computer-science (44). linux-bash đếm lại 97 bài. Không khoá nào phải gỡ.
 * Vẫn CHƯA gắn dù đủ video: aws-devops-pro (59/60 bài chữ là đề cương), cloud-aws (25/98 bài chữ là đề cương), discrete-mathematics (31 bài chữ chưa có video).
 * 25/12/2026 lên XANH python và forward-deployed-engineer, đếm trên cây lượt 27: đủ video giọng mới, mọi chương nội dung có quiz và Code Lab
 * (Chương 11 của Python là dự án, không có quiz riêng), đủ đề PT1–3 / PE / FE (đề có lượt giải độc lập không thấy đáp án).
 * 25/12/2026 (chiều): docker, github-actions, linux-bash, spring-boot, kubernetes-admin-cka lên XANH. Code Lab là bộ chung theo công nghệ (cách tính như khoá git). Đề thi được
 * giải lại độc lập, sửa câu sai, cân độ dài phương án; spring-boot và kubernetes-admin-cka có thêm đủ đề PT1–3 / PE / FE.
 * 26/12/2026: azure-devops và jenkins-gitlab-ci lên XANH: đủ đề PT1–3 / PE / FE, Code Lab riêng của khoá phủ mọi chương (mỗi khoá 50 đề, soát độc lập).
 * Chương 12 của hai khoá là dự án cuối, không có quiz riêng.
 * 26/12/2026 (đêm) GỠ sáu khoá vì thêm bài chưa có video, có video thì gắn lại ĐÚNG MÀU CŨ: front-end-web-development-with-react (xanh; bài 11.6),
 * object-oriented-programming (xanh; bài Java từ số 0), spring-boot (xanh; 3.0, 5.7, 8.7, 9.9, 14.8), introduction-to-databases (xanh; bài sang PostgreSQL),
 * software-requirements (xanh; A.11), software-development-project (đỏ; R.1 tới R.5).
 * 30/12/2026 GỠ linux-bash (xanh): Chương 19, 21 và 22 còn 25 bài giảng chưa có video (19.1–19.7, 21.1–21.10, 22.1–22.8). Đủ video thì gắn lại xanh.
 * 30/12/2026 lên xanh sau khi giải lại đề và soát lời video: rag-vector-search, nginx, deploy-vps, prisma-orm, nextjs (đã có 5 đề Code Lab SEO cho Chương 17).
 * redis xanh từ 30/12 (video 0.3, 4.1, 7.2 đã quay lại đúng số; slide bản v2). tailwind-css xanh từ 30/12 (đã đủ slide Chương 5–11).
 * 30/12/2026 (chiều) TRẢ LẠI xanh năm khoá vừa đủ video: linux-bash (134/134), software-requirements (132/132), front-end-web-development-with-react (45/45), spring-boot (127/127), introduction-to-databases (92/92).
 * 30/12/2026 (tối) TRẢ LẠI đúng màu cũ: object-oriented-programming (xanh, 94/94), software-development-project (đỏ, 72/72). Ba khoá mới đủ video nhưng CHƯA gắn vì bài chữ chưa có slide: infrastructure-as-code, devsecops, web-security.
 * 31/12/2026 THÊM ai-coding (đỏ): đếm trên cây phát hành, 69 bài giảng đều có slide và video giọng mới, 13 chương đều có quiz.
 */
export type MauDone = 'xanh' | 'do';

export interface KhoaDu100 {
  /** xanh = xong 100%; do = đủ video giọng mới + slide, còn thiếu bài tập/đề. */
  mau: MauDone;
  /** Ngày kiểm (dd/mm/yyyy). */
  ngay: string;
  /** Ghi chú ngắn: cái gì đã kiểm (hiện trong tooltip). */
  ghiChu?: string;
}

export const KHOA_DU_100: Readonly<Record<string, KhoaDu100>> = Object.freeze({
  // ── 🟢 XONG 100% (giọng mới nhất) ──
  'linux-bash': { mau: 'xanh', ngay: '30/12/2026', ghiChu: '134/134 bài giảng có video giọng mới · Code Lab · quiz từng chương · đề FE/PE/PT' },
  'software-requirements': { mau: 'xanh', ngay: '30/12/2026', ghiChu: '132/132 bài có video giọng mới · SWR302 · Code Lab 131 bài · quiz 13 · 29 đề FE, 33 đề PE' },
  'front-end-web-development-with-react': { mau: 'xanh', ngay: '30/12/2026', ghiChu: '45/45 bài có video giọng mới · FER202 · Code Lab 132 bài · quiz 18 · 11 đề FE, 25 đề PE' },
  'object-oriented-programming': { mau: 'xanh', ngay: '30/12/2026', ghiChu: '94/94 bài có video giọng mới · PRO192 · Code Lab 52 bài, 155 đề · quiz 22 · 37 đề FE, 28 đề PE' },
  'postgresql': { mau: 'xanh', ngay: '30/11/2026', ghiChu: '86/86 bài có video giọng mới · Code Lab 80 module · quiz 17 chương · PE/FE/PT' },
  'authentication': { mau: 'xanh', ngay: '23/12/2026', ghiChu: '77/77 bài có video giọng mới · Code Lab 77 bài · quiz 13 chương · đề FE/PE/PT' },
  'data-structures-and-algorithms': { mau: 'xanh', ngay: '23/12/2026', ghiChu: '110/110 bài có video giọng mới · CSD201 · Code Lab 66 bài · quiz 19 · 33 đề FE, 55 đề PE' },
  'dsa-interview': { mau: 'xanh', ngay: '23/12/2026', ghiChu: '54/54 bài có video giọng mới · Code Lab 196 đề · quiz 12 chương · đề FE/PE/PT' },
  'git': { mau: 'xanh', ngay: '30/12/2026', ghiChu: '102/102 bài có video giọng mới · Code Lab 400 đề theo bài + 160 đề Git chung · quiz 18 chương · đề FE/PE/PT' },
  'networking-for-developers': { mau: 'xanh', ngay: '23/12/2026', ghiChu: '80/80 bài có video giọng mới · Code Lab ở cả 15 chương · quiz 15 chương · đề FE/PE/PT' },
  'nodejs': { mau: 'xanh', ngay: '23/12/2026', ghiChu: '96/96 bài có video giọng mới · Code Lab 114 bài · quiz 18 chương · đề FE/PE/PT' },
  'server-side-development-nodejs-express-mongodb': { mau: 'xanh', ngay: '23/12/2026', ghiChu: '38/38 bài có video giọng mới · SDN302 · Code Lab 35 bài · quiz 8 chương · 7 đề FE, 25 đề PE' },
  'software-testing': { mau: 'xanh', ngay: '23/12/2026', ghiChu: '95/95 bài có video giọng mới · SWT301 · Code Lab 77 bài · quiz 19 · 25 đề FE, 32 đề PE' },
  'spring-boot': { mau: 'xanh', ngay: '30/12/2026', ghiChu: '127/127 bài giảng có video giọng mới · Code Lab 443 đề (Chương 3–17, 19–21) · quiz 22 chương · đề FE/PE/PT' },
  'introduction-to-databases': { mau: 'xanh', ngay: '30/12/2026', ghiChu: '92/92 bài có video giọng mới · DBI202 · Code Lab 102 bài · quiz 16 · 32 đề FE, 11 đề PE' },
  'typescript': { mau: 'xanh', ngay: '23/12/2026', ghiChu: '86/86 bài có video giọng mới · Code Lab 83 bài · quiz 17 chương · đề FE/PE/PT' },
  'web-foundations': { mau: 'xanh', ngay: '23/12/2026', ghiChu: '92/92 bài có video giọng mới · Code Lab 67 bài · quiz 16 · đề FE/PE/PT' },
  'testing': { mau: 'xanh', ngay: '23/12/2026', ghiChu: '68/68 bài có video giọng mới · Code Lab 60 bài · quiz 13 chương · đề FE/PE/PT' },
  'api-design': { mau: 'xanh', ngay: '23/12/2026', ghiChu: '77/77 bài có video giọng mới · Code Lab 78 bài · quiz 13 chương · đề FE/PE/PT' },
  'operating-systems': { mau: 'xanh', ngay: '23/12/2026', ghiChu: '94/94 bài có video giọng mới · OSG202 · Code Lab 56 bài, 208 đề · quiz 23 · 29 đề FE, 4 đề PE' },
  'python': { mau: 'xanh', ngay: '25/12/2026', ghiChu: '77/77 bài có video giọng mới · Code Lab 63 bài, 110 đề · quiz 12 chương · đề FE/PE/PT' },
  'forward-deployed-engineer': { mau: 'xanh', ngay: '25/12/2026', ghiChu: '93/93 bài có video giọng mới · Code Lab 48 bài, 68 đề · quiz 13 chương · đề FE/PE/PT' },
  'docker': { mau: 'xanh', ngay: '25/12/2026', ghiChu: '98/98 bài có video giọng mới · Code Lab 160 đề · quiz 17 chương · đề FE/PE/PT' },
  'github-actions': { mau: 'xanh', ngay: '25/12/2026', ghiChu: '89/89 bài có video giọng mới · Code Lab 130 đề · quiz 16 chương · đề FE/PE/PT' },
  'kubernetes-admin-cka': { mau: 'xanh', ngay: '25/12/2026', ghiChu: '54/54 bài giảng có video giọng mới · Code Lab Kubernetes 160 đề · quiz 13 chương · đề FE/PE/PT' },
  'azure-devops': { mau: 'xanh', ngay: '26/12/2026', ghiChu: '53/53 bài giảng có video giọng mới · Code Lab 25 bài, 50 đề · quiz 12 chương · đề FE/PE/PT' },
  'jenkins-gitlab-ci': { mau: 'xanh', ngay: '26/12/2026', ghiChu: '53/53 bài giảng có video giọng mới · Code Lab 25 bài, 50 đề · quiz 12 chương · đề FE/PE/PT' },
  'rag-vector-search': { mau: 'xanh', ngay: '30/12/2026', ghiChu: '66/66 bài giảng có video giọng mới · Code Lab 42 đề · quiz 12 chương · đề FE/PE/PT' },
  'nginx': { mau: 'xanh', ngay: '30/12/2026', ghiChu: '60/60 bài giảng có video giọng mới · Code Lab 140 đề · quiz 12 chương · đề FE/PE/PT (đề PE chưa chạy lại trên Nginx thật)' },
  'deploy-vps': { mau: 'xanh', ngay: '30/12/2026', ghiChu: '88/88 bài giảng có video giọng mới · Code Lab 120 đề · quiz 16 chương · đề FE/PE/PT' },
  'prisma-orm': { mau: 'xanh', ngay: '30/12/2026', ghiChu: '65/65 bài giảng có video giọng mới · Code Lab 160 đề · quiz 13 chương · đề FE/PE/PT' },
  'nextjs': { mau: 'xanh', ngay: '30/12/2026', ghiChu: '103/103 bài giảng có video giọng mới · Code Lab 165 đề · quiz 20 chương · 5 đề FE, 10 đề PE, đủ PT' },
  // ── 🔴 Đủ video giọng mới + slide, còn bổ sung bài tập / đề (soát lại toàn bộ 23/12/2026 bằng kiem-done-khoa.mjs + kiểm bài chữ) ──
  'ai-coding': { mau: 'do', ngay: '31/12/2026', ghiChu: '69/69 bài giảng có video giọng mới · slide đủ · quiz 13 chương; chưa có Code Lab và đề thi' },
  'api-gateway': { mau: 'do', ngay: '30/12/2026', ghiChu: '35/35 bài giảng có video giọng mới; chưa có slide, Code Lab, đề' },
  'academic-skills-for-university-success': { mau: 'do', ngay: '23/12/2026', ghiChu: '30/30 bài giảng có video giọng mới' },
  'agile-teamwork': { mau: 'do', ngay: '23/12/2026', ghiChu: '71/71 bài giảng có video giọng mới (đề thi có giờ để sau)' },
  'communication-and-in-group-working-skills': { mau: 'do', ngay: '23/12/2026', ghiChu: '31/31 bài giảng có video giọng mới' },
  'computer-organization-and-architecture': { mau: 'do', ngay: '23/12/2026', ghiChu: '65/65 bài giảng có video giọng mới' },
  'csi106-introduction-to-computer-science': { mau: 'do', ngay: '23/12/2026', ghiChu: '32/32 bài giảng có video giọng mới' },
  'debug-co-phuong-phap': { mau: 'do', ngay: '23/12/2026', ghiChu: '63/63 bài giảng có video giọng mới' },
  'doc-code-cu-va-refactor': { mau: 'do', ngay: '23/12/2026', ghiChu: '49/49 bài giảng có video giọng mới' },
  'internet-of-things': { mau: 'do', ngay: '23/12/2026', ghiChu: '37/37 bài giảng có video giọng mới' },
  'interview-prep': { mau: 'do', ngay: '23/12/2026', ghiChu: '55/55 bài giảng có video giọng mới' },
  'java-web-application-development': { mau: 'do', ngay: '23/12/2026', ghiChu: '104/104 bài giảng có video giọng mới' },
  'multiplatform-mobile-app-development': { mau: 'do', ngay: '23/12/2026', ghiChu: '32/32 bài giảng có video giọng mới' },
  'web-development-project': { mau: 'do', ngay: '23/12/2026', ghiChu: '31/31 bài giảng có video giọng mới' },
  'java-core-chuyen-sau': { mau: 'do', ngay: '23/12/2026', ghiChu: '68/68 bài có video giọng mới' },
  'log-tu-a-den-z': { mau: 'do', ngay: '23/12/2026', ghiChu: '124/124 bài giảng có video giọng mới' },
  'mathematics-for-engineering': { mau: 'do', ngay: '23/12/2026', ghiChu: '33/33 bài giảng có video giọng mới' },
  'redis': { mau: 'xanh', ngay: '30/12/2026', ghiChu: '65/65 bài giảng có video giọng mới · slide đủ · Code Lab 160 đề · quiz 13 chương · đề FE/PE/PT' },
  'background-jobs': { mau: 'do', ngay: '30/12/2026', ghiChu: '44/44 bài giảng có video giọng mới · chưa có Code Lab và đề thi' },
  'mongodb': { mau: 'do', ngay: '23/12/2026', ghiChu: '66/66 bài giảng có video giọng mới' },
  'nestjs': { mau: 'do', ngay: '23/12/2026', ghiChu: '81/81 bài giảng có video giọng mới' },
  'nwc204-computer-networking': { mau: 'do', ngay: '23/12/2026', ghiChu: '47/47 bài giảng có video giọng mới' },
  'object-storage': { mau: 'do', ngay: '23/12/2026', ghiChu: '29/29 bài giảng có video giọng mới' },
  'observability-monitoring': { mau: 'do', ngay: '23/12/2026', ghiChu: '59/59 bài giảng có video giọng mới' },
  'operating-systems-for-developers': { mau: 'do', ngay: '23/12/2026', ghiChu: '100/100 bài giảng có video giọng mới' },
  'programming-fundamentals': { mau: 'do', ngay: '23/12/2026', ghiChu: '59/59 bài giảng có video giọng mới' },
  'react': { mau: 'do', ngay: '23/12/2026', ghiChu: '78/78 bài giảng có video giọng mới' },
  'socket-io': { mau: 'do', ngay: '23/12/2026', ghiChu: '55/55 bài giảng có video giọng mới' },
  'software-architecture-and-design': { mau: 'do', ngay: '23/12/2026', ghiChu: '96/96 bài giảng có video giọng mới' },
  'huong-dan-ct-work': { mau: 'do', ngay: '24/12/2026', ghiChu: '12/12 bài có video giọng mới' },
  'prn212-basis-cross-platform-application-programming-with-net': { mau: 'do', ngay: '24/12/2026', ghiChu: '22/22 bài giảng có video giọng mới' },
  'kubernetes': { mau: 'do', ngay: '24/12/2026', ghiChu: '52/52 bài giảng có video giọng mới' },
  'statistics-and-probability': { mau: 'do', ngay: '24/12/2026', ghiChu: '65/65 bài giảng có video giọng mới · MAS291 (bốn bài luyện đề tự quay)' },
  'introduction-to-computer-science': { mau: 'do', ngay: '24/12/2026', ghiChu: '44/44 bài giảng có video giọng mới · CSI104' },
  'software-development-project': { mau: 'do', ngay: '30/12/2026', ghiChu: '72/72 bài giảng có video giọng mới' },
  'tieng-anh-ky-thuat-di-lam': { mau: 'do', ngay: '23/12/2026', ghiChu: '38/38 bài giảng có video giọng mới' },
  'tailwind-css': { mau: 'xanh', ngay: '30/12/2026', ghiChu: '55/55 bài giảng có video giọng mới · slide đủ 11 chương · Code Lab 160 đề · quiz 12 chương · đề FE/PE/PT' },
});

export function khoaDu100(slug: string | null | undefined): KhoaDu100 | null {
  if (!slug) return null;
  return KHOA_DU_100[slug] ?? null;
}
