# Chương 4–6 · Đối chiếu với bài giảng Docker

Mỗi dòng ghi số đề trong bài. Thứ tự chung là đọc, dự đoán, xếp, hai bài máy, sự cố, phỏng vấn. Mục .7 là hai bài tổng hợp gắn với slide .0 vì khoá chỉ có bài giảng .1–.5 và quiz .6.

- **4.1** 1,4 Tên ảnh, Dockerfile, dấu chấm, -f, đường dẫn COPY và WORKDIR. 2,5 Đo ngữ cảnh, BuildKit gửi theo nhu cầu, .dockerignore, mẫu phủ định, tệp phát sinh. 3,7 Vòng dựng, chạy, kiểm, thay container. 6 Lockfile và npm ci. 4.7 Ôn EXPOSE, -p, log, kiểm HTTP.
- **4.2** 1,4 ADD tar, COPY, đích có dấu /, nội dung thư mục. 2 VOLUME và volume vô danh. 3,5 RUN, WORKDIR, heredoc, SHELL, pipefail, syntax. 6 ONBUILD. 7 USER, --chmod, --chown, copy-up, LABEL, STOPSIGNAL, HEALTHCHECK. 4.7 metadata. URL và checksum ở 1 và 6.5/7.
- **4.3** 1,4 Dạng exec, JSON, khai triển, shell, CMD cuối. 2 ENTRYPOINT shell và tham số. 3,5 Ghi đè, script chuẩn bị, stderr, set -e, exec "$@", PID 1. 6 CRLF. 7 npm, tín hiệu và chi phí. 4.7 Kiểm điều kiện, CMD kế thừa.
- **4.4** 1,4 ARG, ENV, mặc định, --build-arg, -e, lịch sử. 2 Phạm vi, kế thừa stage. 3 Biến nền tảng, proxy. 5 Secret mount. 6 Gõ sai, kiểm test -n, ENV thắng ARG. 7 NODE_ENV và devDependencies. 4.5/2 NEXT_PUBLIC_*.
- **4.5** 1,5 Nginx, CMD kế thừa, SPA, tài nguyên. 2,6 Next standalone, public, static, HOSTNAME, NEXT_PUBLIC. 3 Node TS, deps, build, Prisma. 4 Go tĩnh, scratch, CA, distroless. 7 Python slim, libpq, buffering, wheel, bind.
- **4.7** 1 Từ ngữ cảnh đến HTTP, EXPOSE, nhãn, healthcheck, tín hiệu dừng, quyền, log. 2 ARG, ENV, chờ điều kiện, script, lệnh thay thế.
- **5.1** 1,4 Khoá nội dung, mtime, chmod, CACHED/DONE, mã việc, stderr. 2,5 ARG và lan truyền, digest nền. 3 --no-cache-filter, --pull. 6 apt. 7 builder du, cache riêng, CI.
- **5.2** 1,4 Thứ tự COPY, thay đổi tài liệu, mã nguồn, tài nguyên tĩnh. 2,5 Lược đồ, tệp sinh tự động. 3 Workspace. 6 bind mount. 7 Gộp RUN, mức thay đổi, đo. 5.7 Đo khi sửa, cache theo đầu vào.
- **5.3** 1,4 Cache mount tạm và kết quả. 2,5 npm khi miss, id, target. 3 apt, docker-clean, locked. 6 UID/GID. 7 shared, private, dung lượng, cache lạnh.
- **5.4** 1,4 Xuất local, OCI, min/max. 2,5 Cache mount không xuất, nhập local, kiểm builder. 3 Registry, quyền ghi, tag riêng. 6 gha, scope, hạn mức. 7 inline, driver, đo chi phí, CI.
- **5.5** 1,4 --check, cảnh báo, mã thoát. 2,5 DAG, chạy song song. 3 Đo nguội, ấm, sửa, plain, stderr. 6 Giả lập. 7 Bảy dấu hiệu, chi phí xuất ảnh, thời gian thực.
- **5.7** 1 Đo nguội, ấm, sửa, khoá theo nội dung, đối chiếu log. 2 Thư mục tải, cache riêng, tệp đầu ra, thời điểm khai ARG.
- **6.1** 1,4 COPY --from, stage độc lập, --target. 2,5 Kế thừa, test. 3 dev, prod, debug. 6 Cây thư viện. 7 Bí mật, cache, OCI. 6.7 Kiểm tầng và kiểm thử.
- **6.2** 1,4 Trình nạp, ENOENT, kiến trúc. 2,5 Kiểm engine Prisma, libc và openssl. 3 Ghim digest, nền, đo. 6 Wheel và module native. 7 Alpine, slim, distroless, scratch, DNS, kích thước, CVE.
- **6.3** 1,4 history, dấu xoá, dọn cùng RUN. 2,5 Đo .Size theo máy, ngưỡng. 3 du, tầng, dive. 6 devOptional và Prisma. 7 Ưu tiên, Python, squash, build nhiều stage.
- **6.4** 1,4 CapEff, NoNewPrivs, seccomp, --cap-drop. 2 Quyền cổng, NET_BIND_SERVICE. 3,5 UID cao, chmod, tmpfs, chỉ đọc, diff, giới hạn. 6 Quyền socket và đặc quyền. 7 Bảo vệ, ping, NET_RAW, SYS_ADMIN, loopback.
- **6.5** 1,4 SBOM, gói theo đường dẫn, nền và app. 2,5 Trivy, lọc HIGH/CRITICAL, exit code và theo dõi. 3 Ký, xác minh, provenance, SBOM. 6 .trivyignore. 7 Độ với tới, lịch quét, cập nhật nền, checksum, bot, Grype, Scout.
- **6.7** 1 Stage test, tách công cụ, kiểm lịch sử, quyền số, chỉ đọc. 2 Nền tối giản với loader, kiểm nhãn, giới hạn, kiểm chứng sản phẩm.
