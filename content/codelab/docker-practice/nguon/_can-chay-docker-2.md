# Chương 4–6 · Chờ thu trên Docker Engine 29

Chưa chạy Docker. Chỉ dùng alpine:3.20 và nginx:1.27-alpine đã có trong mẫu. Dùng BuildKit mặc định, kho ảnh containerd, seccomp mặc định, cổng 127.0.0.1:28471 còn trống và curl trên máy cho c47a. Không sử dụng mạng ngoài cho lab. Bài 6.5 dùng dữ liệu do bài tự tạo, không giả làm kết quả quét.

Từ thư mục docker-practice, chạy `bash nguon/_thu-docker.sh c{4,5,6}{1,2,3,4,5,7}{a,b}` trên máy đã có ảnh. Đối chiếu từng khối rồi chạy lại các phép kiểm. Đừng chép dự đoán dưới đây vào `ra/`.

## Khối đọc · dự đoán để đối chiếu

- **c41a#doc · 4.1/1** live theo thứ tự tệp đầu; lệnh dựng dùng -f ctx/ops/Pack ctx.
  - `docker build --progress=plain --label dkp.lab=c41a -t dkp-c41a:ok -f ctx/ops/Pack ctx`
  - `cat ctx/ops/Pack`
  - `cat ctx/rate ctx/ops/rate`
  - `docker run --rm --pull=never --name dkp-c41a-run --label dkp.lab=c41a dkp-c41a:ok`
- **c42a#doc · 4.2/1** keep chứa cards.tar, open chứa card.
  - `cat ctx/Dockerfile`
  - `docker run --rm --pull=never --name dkp-c42a-run --label dkp.lab=c42a dkp-c42a:ok`
- **c43a#doc · 4.3/1** CMD echo nhận $SHIFT nguyên văn, ENV có SHIFT=early.
  - `docker image inspect dkp-c43a:ok --format '{{json .Config.Cmd}} {{json .Config.Env}}'`
  - `docker run --rm --pull=never --name dkp-c43a-run --label dkp.lab=c43a -e SHIFT=late dkp-c43a:ok`
- **c44a#doc · 4.4/1** 8 rồi hall, ENV chứa DISPLAY=desk.
  - `cat ctx/Dockerfile`
  - `docker image inspect dkp-c44a:ok --format '{{json .Config.Env}}'`
  - `docker run --rm --pull=never --name dkp-c44a-run --label dkp.lab=c44a -e DISPLAY=hall dkp-c44a:ok`
- **c45b#doc · 4.5/1** hai cặp cấu hình giống nhau.
  - `cat ctx/Dockerfile`
  - `docker image inspect nginx:1.27-alpine dkp-c45b:ok --format '{{json .Config.Entrypoint}} {{json .Config.Cmd}}'`
- **c51a#doc · 5.1/1** COPY list CACHED, kiểm mã việc.
  - `touch ctx/list`
  - `cat ctx/Dockerfile`
  - `docker build --progress=plain --label dkp.lab=c51a -t dkp-c51a:one ctx`
- **c52a#doc · 5.2/1** COPY cả thư mục và sort chạy lại.
  - `printf '%s\n' 'sale' > ctx/notes`
  - `cat ctx/Dockerfile`
  - `docker build --progress=plain --label dkp.lab=c52a -t dkp-c52a:ok ctx`
- **c53a#doc · 5.3/1** không thấy /work/result.
  - `cat ctx/Dockerfile`
  - `docker run --rm --pull=never --name dkp-c53a-run --label dkp.lab=c53a dkp-c53a:ok ls -l /work/result`
- **c54a#doc · 5.4/1** index.json, blobs, có thể thêm oci-layout.
  - `docker build --progress=plain --label dkp.lab=c54a -t dkp-c54a:ok --cache-to type=local,dest=dkp-c54a-cache,mode=max ctx`
  - `ls dkp-c54a-cache`
- **c55a#doc · 5.5/1** UndefinedVar tại COPY, mã dự kiến 1.
  - `cat ctx/Dockerfile`
  - `docker build --progress=plain --label dkp.lab=c55a -t dkp-c55a:ok --check ctx`
  - `echo $?`
- **c61a#doc · 6.1/1** prep và stage cuối chạy, test bị bỏ qua.
  - `cat ctx/Dockerfile`
  - `docker build --progress=plain --label dkp.lab=c61a -t dkp-c61a:ok --no-cache ctx`
- **c62a#doc · 6.2/1** thiếu trình nạp, lỗi khởi động dù /tool đã được chép.
  - `cat ctx/Dockerfile`
  - `docker run --rm --pull=never --name dkp-c62a-run --label dkp.lab=c62a dkp-c62a:ok /tool echo ready`
- **c63a#doc · 6.3/1** tầng dd có khoảng 256 KiB dữ liệu, tầng rm nhỏ.
  - `cat ctx/Dockerfile`
  - `docker history dkp-c63a:ok --format '{{.Size}} {{.CreatedBy}}'`
- **c64a#doc · 6.4/1** UID/GID 10001, CapEff toàn 0, NoNewPrivs 1, Seccomp 2 trên Linux có lọc.
  - `docker run --rm --pull=never --name dkp-c64a-run --label dkp.lab=c64a --cap-drop=ALL --security-opt no-new-privileges dkp-c64a:ok`
- **c65a#doc · 6.5/1** hai dòng tiny ở /app và /tools, dữ liệu bài tập tự tạo.
  - `cat ctx/list`
  - `docker run --rm --pull=never --name dkp-c65a-run --label dkp.lab=c65a dkp-c65a:ok`

## Khối xem sau khi trả lời

- **c43b#shell · 4.3/2** Dựng ENTRYPOINT dạng shell rồi chạy `docker run --rm --pull=never --name dkp-c43b-run --label dkp.lab=c43b dkp-c43b:ok monthly`. Dự kiến in daily.
- **c44b#scope · 4.4/2** `docker build --progress=plain --label dkp.lab=c44b -t dkp-c44b:ok --no-cache ctx`. Dự kiến final= rỗng dù stage draft thấy blue.
- **c51b#arg · 5.1/2** Dựng với STAMP=one rồi `docker build --progress=plain --label dkp.lab=c51b -t dkp-c51b:ok --build-arg STAMP=two ctx`. Trên bộ dựng mới, dự kiến COPY list trúng cache, RUN sort và COPY footer trượt.
- **c55b#parallel · 5.5/2** `time docker build --progress=plain --label dkp.lab=c55b -t dkp-c55b:ok --no-cache ctx`. Dự kiến hai lần chờ 3 giây trùng nhau. So thời gian thực và log, không ấn định số giây cho toàn lượt dựng.
- **c61b#inherit · 6.1/2** Dựng dev và prod, chạy `docker run --rm --pull=never --name dkp-c61b-run --label dkp.lab=c61b dkp-c61b:dev ls /kit` rồi lặp với tag prod. Dự kiến chỉ dev có sample.

## Bài máy · chờ khối kiem

Mỗi dòng dưới đây áp dụng cho cả hai lab. Lệnh thu là `bash nguon/_thu-docker.sh <lab>`. Mỗi lab chạy `bash setup.sh`, `bash check.sh` (phải trượt), `bash solution.sh`, `bash check.sh` (dự kiến ĐẠT) rồi dọn bằng `bash cleanup.sh --yes`. Đối chiếu lệnh cụ thể trong `solution.sh` và `check.sh` tương ứng.

- **c41a, c41b** · 4.1/4–5. Giá live từ ctx và chỉ còn public/open.
- **c42a, c42b** · 4.2/4–5. Tar nguyên gói và phiếu đã bung. Lượt dựng thiếu list phải hỏng, sau khi thêm list có biên nhận.
- **c43a, c43b** · 4.3/4–5. SHIFT khai triển và kiểm nguyên tham số, stderr.
- **c44a, c44b** · 4.4/4–5. ISSUE cố định, DISPLAY ghi đè được. Secret giả chỉ có lúc dựng.
- **c45a, c45b** · 4.5/4–5. Scratch có hai tầng. Nginx trả trang chính và CSS đúng đường dẫn.
- **c51a, c51b** · 5.1/4–5. Quyền 644 rồi 755, nhãn rev=3.
- **c52a, c52b** · 5.2/4–5. Sort giữ kết quả khi đổi ghi chú. Lộ trình và dấu ngày mới cùng có mặt.
- **c53a, c53b** · 5.3/4–5. Danh sách nằm ngoài cache. Hai lần gắn cùng ID đọc được từ đã lưu.
- **c54a, c54b** · 5.4/4–5. Xuất OCI mode=max và nhập từ thư mục riêng, kiểm dòng importing cache.
- **c55a, c55b** · 5.5/4–5. Build --check sạch sau khi khai biến. Hai stage không còn phụ thuộc.
- **c61a, c61b** · 6.1/4–5. Target test phải hỏng, mặc định vẫn dựng. Dev có sample, prod không có.
- **c62a, c62b** · 6.2/4–5. BusyBox chạy được sau khi thêm đúng loader. Chốt mô phỏng từ chối marker thiếu hoặc sai.
- **c63a, c63b** · 6.3/4–5. Một RUN giữ biên nhận. Ngưỡng bằng số byte đo được qua, thấp hơn một byte trượt.
- **c64a, c64b** · 6.4/4–5. UID/GID, CapEff, NoNewPrivs, Seccomp. Tmpfs, giới hạn và log trang in.
- **c65a, c65b** · 6.5/4–5. Đúng hai bản tiny. Chốt mô phỏng trả 1 với HIGH hoặc CRITICAL đã có bản vá.
- **c47a, c47b** · 4.7/1–2. Nginx healthy, curl trả nội dung duyệt. Script bàn giao nguyên tham số và giữ số kỳ.
- **c57a, c57b** · 5.7/1–2. RUN sort DONE rồi CACHED hai lần. Từ điển đổi sang green và nhãn job=two.
- **c67a, c67b** · 6.7/1–2. Bản prod không mang tệp thử. Công cụ scratch in UID và ghi danh mục đúng ID.

## Chỗ cần đối chiếu khi duyệt

- 4.2 có câu cuối nói VOLUME làm mất tệp ghi sau nó, trái với phần đo BuildKit ngay trong bài. Đề 4.2/2 theo phần đo.
- 4.4 có đoạn nói tệp tạo rồi xoá trong cùng RUN vẫn nằm trong tar. Với tệp mới tạo rồi xoá trước khi ghi tầng, rủi ro ở đây là ARG trong lịch sử hoặc log.
- 5.2 ví dụ bind mount gắn vào /src nhưng lệnh cài phải chạy ở đúng thư mục có bản khai. Gắn cả kho vẫn đưa nội dung kho vào khoá cache.
- 5.3 ví dụ dùng apk add --no-cache cùng cache mount cần đo lại khả năng giữ gói. Tuỳ chọn --no-cache bỏ qua cache cục bộ của apk.
- 6.2 nói pip luôn biên dịch mọi gói trên Alpine, trong khi 4.5 đã ghi nhận wheel musllinux. Đề 6.2/6 giới hạn rõ gói chỉ có manylinux.
- 6.4 cần kiểm chính sách cổng thấp trên máy thật. Đề 6.4/2 ghi rõ giả định.
- 6.3 kiểm .Size trên đúng máy chạy cổng chặn. Không giả định mọi máy Docker 29 báo cùng một cột.
- `_soat.mjs` vẫn cố định số đề Chương 1–3, yêu cầu mọi module có 7–8 đề và đánh dấu cả RUN --mount trong Dockerfile. Cần duyệt riêng 3 bài tổng hợp và các lab c44b, c53a, c53b, c57b. Các điểm gắn này chỉ dùng lúc dựng.
- Sau khi thu, chạy `_dung.mjs`, xuất JSON, kiểm `--kho` và `_soat.mjs`. Đối chiếu 220 đề, 97 câu chọn, 66 bài máy và 56 khối mới. Vị trí đáp án toàn bộ dự kiến 25/24/24/24.
