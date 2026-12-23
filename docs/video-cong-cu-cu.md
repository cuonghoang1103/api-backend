# Video còn nói công cụ đã ngừng hoặc đã đổi tên

Rà ngày 23/12/2026 trên phụ đề của mọi video đang phát (`content/lesson-transcripts`). Chữ của bài đã sửa; video chưa làm lại.
Lần tới dựng lại tập nào trong bảng thì sửa luôn câu này.

## Nên sửa trước: người xem làm theo sẽ sai hoặc chọn nhầm công cụ

| Khoá | Bài (slug) | Phút | Video đang nói | Đúng bây giờ |
|---|---|---|---|---|
| observability-monitoring | `obs-2-3-trinh-thu-log` | 2:53 | Promtail "đúng nếu bạn đã chạy Grafana" | Promtail hết vòng đời 02/03/2026, dùng Grafana Alloy |
| observability-monitoring | `obs-2-4-logql` | 1:21 | pipeline Promtail của sổ tay, không nói đã ngừng | như trên; luật về nhãn vẫn đúng |
| nodejs | `nodejs-15-3-chi-phi-va-tim-kiem` | 16:00 | bộ thu "như Vector, Promtail hay Fluent Bit" | thay Promtail bằng Grafana Alloy |
| server-side-development-nodejs-express-mongodb | `sdn302-6-1-react-deploy` | 11:17 | BaaS "như Firebase, Supabase hay Atlas App Services" | Atlas App Services không còn đăng nhập, Data API, Device Sync; chỉ còn trigger CSDL và hàm của trigger |

## Chỉ lệch tên, nghe vẫn hiểu và làm được

| Khoá | Bài (slug) | Phút | Video đang nói | Đúng bây giờ |
|---|---|---|---|---|
| introduction-to-databases | `dbi202-cai-dat`, `dbi202-cai-dat-ket-noi` (một video) | 9:29 | Azure Data Studio "đang bị khai tử" | đã ngừng hẳn 28/02/2026; phần SQL Edge ở 8:39 đã nói đúng |
| spring-boot | `sb-0-1-cai-dat` | 14:54 | IntelliJ "bản Community miễn phí" | từ 2025.3 chỉ còn một bản tải, lõi miễn phí |
| java-web-application-development | `prj301-cai-dat`, `prj301-cai-moi-truong` (một video) | 6:56 | "bản Community thì không có Tomcat" | như trên: phần miễn phí không có Tomcat |
| object-oriented-programming | `pro192-cai-moi-truong`, `pro192-slide-pro2-1` (một video) | 5:59 | IntelliJ IDEA Community | như trên |
| debug-co-phuong-phap | `dbg-4-1-co-ban` | 4:06 | "Bản Community không có cấu hình Tomcat" | như trên |
| software-testing | `swt301-tai-lieu-cong-cu` (chung video với `swt301-books-guide`, `swt301-how-to-study`) | 2:37 | SonarLint | nay là SonarQube for IDE |
| software-testing | `swt301-static-analysis` | 3:16 | SonarLint | như trên |
| software-testing | `swt301-lab2-guide-process` | 18:58 | SonarLint | như trên |
| software-testing | `swt301-lab2-how-to-write-pcl` | 13:14 | SonarLint | như trên |
| software-testing | `swt301-lab25-cong-cu` | 0:27 | SonarLint | như trên |
| software-testing | `swt301-tools-by-activity`, `swt301-tdd-bdd` | 6:37, 4:10 | OWASP ZAP | nay là ZAP, rời OWASP từ 2023 |
| devsecops | `dso-0-1-lab`, `dso-1-2-ban-do` | 11:18, 3:09 | OWASP ZAP | như trên |
| nestjs | `nst-7-1-jwt-guard` | 12:15 | Azure AD | nay là Microsoft Entra ID |
| docker | `dk-14-2-kho-du-lieu-mot-lenh` | 7:22 | MinIO "không còn chỗ nào kéo được", đổi sang RustFS | còn kéo được ở `cgr.dev/chainguard/minio`; RustFS vẫn dùng được |

## Đã kiểm, không cần sửa

- Các bài chuyên sâu DBI202 (`dbi202-slide-cs1-2` đến `cs7-2`) và PRJ301 nhắc SQL Edge để giải thích vì sao số của bài khác số trong video.
- Kaniko (AWS DevOps Pro 1.4), Blue Ocean (Jenkins 2.3), Promtail (Log 15.1, 15.2), Bitnami (Docker 3), SonarLint (đọc code cũ 4.4, SWT301 Lab 1), Azure AD (khoá Azure, Kiến trúc đám mây): video đã nói đã ngừng hoặc đã đổi tên.
- MinIO ở Object Storage, Node.js 10, Next.js 16, CKA, Kubernetes 5.4, Log 15 và 16: video nói về máy chủ, không đọc tên ảnh cũ. Bản mẫu Velero hiện dùng `bitnamilegacy/minio`.

## Slide trong bài còn chữ cũ (ảnh đã dựng, chưa đổi)

`dk-14` slide 9 và 14 (quay.io), `sdn-06-1` slide 18, `node-15-3`, `sb-00-1` slide 16. Nguồn ở `scripts/slides-src/`.
