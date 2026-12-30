# Rà soát Linux & Bash

## Bài cần Linux

- Linux 2.2 List nested .ts files in LabFlow with globstar (lnx-2-2-glob-ky-tu-dai-dien)
- Linux 2.4 Atomic release deployment and backup on a Linux server (lnx-2-4-lien-ket-va-nen)
- Linux 4.3 Enable setgid on the shared LabFlow team directory (lnx-4-3-bit-dac-biet)
- Linux 4.3 Audit setuid files in a web server directory tree (lnx-4-3-bit-dac-biet)
- Linux 4.3 Combine setgid and umask 002 for a LabFlow shared directory (lnx-4-3-bit-dac-biet)
- Linux 4.3 Audit and remediate special permission bits on an inherited web server (lnx-4-3-bit-dac-biet)
- Linux 5.2 Yield CPU with nice and adjust priority with renice (lnx-5-2-top-tai-bo-nho)
- Linux 5.4 Survive SIGHUP with nohup and start a new session with setsid (lnx-5-4-job-chay-nen)
- Linux 5.4 Run a build inside a named tmux session and clean it up (lnx-5-4-job-chay-nen)
- Linux 6.3 Measure length and mask order IDs with slicing (Bash 4.2+) (lnx-6-3-khai-trien-tham-so)
- Linux 6.3 Normalize filenames and letter case (Bash 4+) (lnx-6-3-khai-trien-tham-so)
- Linux 7.3 Prevent concurrent runs with flock (lnx-7-3-trap-don-dep)
- Linux 8.1 Diagnose and clear a stale hash entry with hash (lnx-8-1-path)
- Linux 10.2 Verify SHA-256 checksums of downloaded binaries (lnx-10-2-goi-phan-mem)
- Linux 13.1 Read the first 3 orders with mapfile and save array state (lnx-13-1-mang-mang-ket-hop)
- Linux 13.1 Look up LabFlow configuration with an associative array (lnx-13-1-mang-mang-ket-hop)
- Linux 13.1 Pass arrays into functions using namerefs and variable attributes (lnx-13-1-mang-mang-ket-hop)
- Linux 13.1 Pre-deploy port conflict checker for LabFlow (lnx-13-1-mang-mang-ket-hop)
- Linux 13.2 LabFlow deploy script combining global logging, audit fd, dual-file reading, and coproc (lnx-13-2-luong-nang-cao)
- Linux 13.3 Write a wait -n -p job queue to detect corrupt archives (lnx-13-3-song-song-toc-do)
- Linux 13.4 Build a production cron log-cleanup script for Linux (bash 5) (lnx-13-4-script-chuyen-nghiep)
- Linux 17.1 Overwrite and securely remove a temporary secret file with shred (lnx-17-1-tam-lenh-con-thieu)

## Bài cần tạo commit hoặc khóa thử

- Linux 7.5 Build argument parsing and preflight guards for production (lnx-7-5-script-hoan-chinh)
- Linux 12.1 Build an incident timeline from package, sudo, and git logs (lnx-12-1-phuong-phap)
- Linux 14.4 Generate an Ed25519 SSH keypair for deployment (lnx-14-4-bao-mat-sau)
- Linux 15.3 Enforce LF with .gitattributes, renormalize, and verify a Windows clone (lnx-15-3-windows-wsl2)
- Linux 18.2 Create a clean Git commit before calling an AI (lnx-18-2-ai-cham-vao-may)
- Linux 18.2 Write a pre-flight safety check before an AI acts on an order-log project (lnx-18-2-ai-cham-vao-may)
- Linux 18.3 Commit safely without staging .env or running $(...) in double quotes (lnx-18-3-mo-mot-lenh-dai)
- Linux 18.4 Dry-run untracked file cleanup with git clean (lnx-18-4-nam-cau-hoi)
- Linux 18.4 Verify an AI report with Git and restore a deleted file (lnx-18-4-nam-cau-hoi)
- Linux 19.1 From an on-screen error back to the source line (lnx-19-1-du-an-la)
- Linux 19.1 Which commit removed the promo code (lnx-19-1-du-an-la)
- Linux 19.1 Find environment variables missing from the sample file (lnx-19-1-du-an-la)
- Linux 19.3 Unstage a file without losing your edits (lnx-19-3-vong-sua-thu)
- Linux 19.3 Red test: fix one line, make one small commit (lnx-19-3-vong-sua-thu)
- Linux 19.3 Commit the finished part, keep the debug line local (lnx-19-3-vong-sua-thu)
- Linux 19.8 Take .env out of Git but keep it on disk (lnx-19-8-lab)
- Linux 19.8 Final lab: three bugs, three commits (lnx-19-8-lab)
- Linux 21.10 Works on the Mac, "file not found" on Linux (lnx-21-10-mot-du-an-ba-may)

## Điểm cần xem lại trong nguồn

- **4.4 · List human user accounts**. UID từ 1000 là quy ước phân bổ, không chứng minh tài khoản thuộc về người thật. Tài khoản dịch vụ và nobody có thể vượt ngưỡng.
- **5.3 · Check with kill -0 and stop a service gracefully with SIGTERM**. Các tệp PID có thể chưa sẵn sau một giây. Đã gặp lỗi này trên macOS với Python hệ thống, kể cả hai bài kế về HUP và worker. Chạy lại bằng Python Homebrew thì đạt.
- **6.1 · Calculate photo processing progress and next archive month**. Phép chia số nguyên cần tổng khác 0. Nên nói rõ giới hạn đầu vào nếu dùng ví dụ ngoài dữ liệu mẫu.
- **6.2 · Archive and inventory submissions with hostile filenames**. Lời giải bảo vệ dấu cách và ký tự đại diện. Tên bắt đầu bằng dấu gạch ngang có thể bị cp hiểu thành tuỳ chọn, tên có tab hoặc xuống dòng làm hỏng bảng TSV.
- **9.1 · Compare local dig output against 1.1.1.1 to detect stale cache and NXDOMAIN**. Không có bản ghi A cũng có thể là NODATA, SERVFAIL hoặc lỗi truy vấn. Cần đọc trạng thái DNS để kết luận NXDOMAIN. Hai resolver trả IP khác nhau chưa đủ kết luận cache cũ.
- **9.1 · Remove a stale hosts override without changing its inode**. grep -v dùng IP như regex và có thể xoá nhầm dòng chú thích hay IP dài hơn. Nên so chính xác trường đầu.
- **9.2 · Create a secure auth header file for curl -H @**. Tệp được ghi trước rồi mới chmod 600. Với umask 022, có thể có khoảng thời gian tệp đọc được bởi người khác.
- **9.4 · Fix scp and rsync commands for deploying over SSH port 2222**. Lệnh scp thứ hai dùng cổng mặc định. Đề chỉ yêu cầu 2222 ở bước 1 và 3, nhưng tiêu đề dễ khiến người đọc tưởng cả ba bước đều dùng cổng đó.
- **11.1 · Rate-limit section placement và Diagnose incident logs and fix 4 order service units**. Mô phỏng awk chỉ đọc mục Unit. Một số bản systemd vẫn nhận vị trí cũ trong Service để tương thích. Mốc 10 giây là giá trị giả định, có thể thay đổi theo cấu hình máy.
- **11.1 · Restart timing**. Công thức chỉ tính thời gian chờ. Thời gian chạy của từng lần khởi động và các lần khởi động khác cũng ảnh hưởng cửa sổ giới hạn.
- **12.2 · Write bai.sh to triage systemd service failures by exit code**. Phân biệt mã thoát với tín hiệu cần xem cả trạng thái kết thúc. Một chương trình có thể tự thoát với 137 hoặc 143.
- **13.1 · Find the top 3 web server client IPs with awk**. Mức nhanh hơn 30 lần phụ thuộc máy, kích thước tệp và cách đo. Nên ghi rõ đây là kết quả của phép đo trong bài học.
- **14.4 · Generate an Ed25519 SSH keypair for deployment**. Với mật khẩu rỗng, số vòng dẫn xuất không bảo vệ khóa riêng. Nên giữ rõ giới hạn của ví dụ tập luyện.
- **14.4 · Write a sudoers audit script to detect privilege escalation traps**. NOEXEC không bảo đảm vô hiệu hóa mọi lệnh con. Bộ lọc theo văn bản chỉ phù hợp để sàng lọc mẫu.
- **15.2 · Generate a team Brewfile from brew leaves**. Danh sách gói không có gói nào phụ thuộc vào chúng không nhất thiết trùng với những gói nhóm muốn giữ.
- **15.4 · Audit Execution Policy output and suggest safe remediation**. Nếu Restricted đến từ Group Policy, đổi CurrentUser không ghi đè được chính sách ưu tiên cao hơn.
- **16.3 · Write a safe SQLite backup script with integrity check, atomic publish and rotation**. Hai lần sao lưu cùng giây có thể trùng tên và ghi đè nhau.
- **17.1 · Overwrite and securely remove a temporary secret file with shred**. Tên đề hứa xoá an toàn, nhưng SSD, bản chụp và hệ thống copy-on-write có thể giữ bản cũ. Giải thích nguồn đã nêu giới hạn này.
- **18.1 · Write a script to classify failures by exit code and refuser**. Mã 126 không nhất thiết do thiếu bit x. Mã 137 cũng không tự chứng minh kernel đã giết tiến trình.
- **19.2 · Git editor precedence**. Đã đo trên máy hiện tại. TERM=xterm cho vim, TERM=dumb hoặc không có TERM cho nano. Đề cần nêu điều kiện terminal và cấu hình Git.
- **21.3 · Add up the child processes to see who eats RAM**. Cộng RSS có thể đếm nhiều lần vùng nhớ dùng chung. Đây là ước lượng, như giải thích nguồn đã lưu ý.
- **21.5 · A backup script that tells the truth**. Kiểm tra thư mục đích tồn tại không chứng minh ổ ngoài đã được gắn. Thư mục mount trống vẫn có thể tồn tại trên đĩa hệ thống.
- **21.8 · Which ports can the whole network see?**. Loại loopback chỉ cho biết địa chỉ lắng nghe. Tường lửa, định tuyến và mạng đang dùng quyết định khả năng truy cập từ bên ngoài.
