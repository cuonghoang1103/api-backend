# Máy chấm Java cho Code Lab — kiến trúc + KẾ HOẠCH NỐI VPS (07/12/2026, CHƯA bật trên VPS)

Spec đề đa ngôn ngữ: `docs/codelab-authoring/DA-NGON-NGU.md`. Mã: `may-cham/` (dịch vụ ở máy nhà),
`src/services/codeLab.mayChu.ts` (backend gọi), `frontend/src/components/code-lab/cham/daNgon.mjs` (harness + so sánh).

```
trình duyệt ──POST /api/v1/code-lab/exercises/:id/cham-may-chu──► backend (VPS, container)
   (đăng nhập, 20 lượt/5 phút, 300/ngày)                            │ HMAC-SHA256 (khoá chung), dò /suc-khoe 4 s
                                                                     ▼
                                    http://172.18.0.1:18110  ══ đường hầm ssh -R ══►  máy nhà 127.0.0.1:8110
                                                                                      ct-cham-java.service (node)
                                                                                      └ 2 container docker ẤM (khe)
                                                                                        javac + java, nobody, không mạng
```

## 1. Đã chạy ở máy nhà (07/12/2026)

- `ct-cham-java.service` (systemd **user**, linux-nha) — `~/ct-cham/app/`, khoá `~/ct-cham/.khoa` (600, tạo trên máy nhà,
  chưa từng in ra). Cài lại/cập nhật: `bash may-cham/cai-dat.sh` từ Mac.
- Hộp cát: `eclipse-temurin:21-jdk-alpine`, `--network none --read-only` (tmpfs /tmp 64 MB) `--memory 768m --cpus 1
  --pids-limit 128 --cap-drop ALL --security-opt no-new-privileges`, bài làm chạy bằng `docker exec -u 65534` (nobody),
  dọn `kill -9 -1` + xoá /tmp sau mỗi bài. Đáp án KHÔNG vào container (so ở ngoài).
- Số đo (tải máy 25–38 do hàng render): container lạnh 21–30 s (lý do dùng container ấm), container ấm sẵn sàng sau ~16 s
  từ lúc khởi động dịch vụ; một lượt chấm = javac ~1,0 s + chạy 0,15–0,45 s ⇒ **1,1–2,3 s**; qua backend (Mac ⇄ máy nhà) 1,4 s.
- Thử thật: `node may-cham/tao-ca-thu.mjs > thu-ca.json` → scp → `ssh linux-nha 'cd ~/ct-cham/app && node thu-that.mjs thu-ca.json'`
  — 22/22 ca đúng mong đợi (đúng/sai/O(n²) quá giờ/lỗi biên dịch/sai chữ ký/vòng lặp vô hạn/mở mạng ⇒ Network unreachable/
  tải URL ⇒ treo tới quá giờ/ghi /in, /etc ⇒ Read-only/shell: uid nobody, wget unreachable/bom luồng ⇒ pids/2 GB ⇒ OOM/
  System.exit/tiến trình nền bị dọn/ListNode/TreeNode/kiểm hiệu năng gọi nhiều lần), 3 song song qua hàng đợi, chữ ký sai ⇒ 401.

## 1b. Kiểu thứ hai: nhiều tệp, đọc bàn phím, so chữ in ra (`java-vao-ra`, 30/12/2026)

Cho đề dựng theo khuôn `cham.mjs` của PRO192, CSD201. Kiểu gọi hàm (`ngon: 'java'`) giữ nguyên từng dòng.

- Mã: `may-cham/vaoRa.mjs` (chấm), `may-cham/luat.mjs` (luật mã nguồn, chép y `cham.mjs`, `luat.test.mjs` chạy song song hai bên),
  `src/services/codeLab.mayChu.ts › chamJavaVaoRa`, `frontend/src/components/code-lab/cham/loiMayCham.ts` (câu báo khi chưa chấm được).
- Đề: `testsJson = { loai: 'java', javaVao: { main, release?, chung? }, kiem: [{ kiem: 'chay', nhap, mongDoi, an?, tep? } | { kiem: 'luat', luat }] }`,
  `gradeKind = 'java'`. Kiểm ẩn, tệp dữ liệu dùng chung và nội dung luật không bao giờ ra khỏi máy chủ.
- So như `cham.mjs`: bỏ khoảng trắng cuối dòng và dòng trống cuối, còn lại đúng từng chữ.
- Cách ly: cùng hộp cát ở mục 1. Mỗi ca một JVM (heap 384 MB, 8 giây), cả bài tối đa 55 giây, quá giờ hai ca thì dừng. Chữ in ra
  tối đa 2 MB. Yêu cầu chỉ nhận `src/**.java` và `cham/**.java`, tên là chữ, số, gạch dưới, sâu tối đa 7 tầng, không `..`; tối đa 80 tệp,
  100 KB một tệp, 200 KB cả bài. Lớp kiểm trong `cham/` lấy từ đề, bản người học sửa bị bỏ. Chữ mong đợi không vào container.
- Giới hạn đã biết: bài làm chạy cùng người dùng `nobody` với tệp `.class` vừa dịch nên nó tự sửa được lớp của chính nó giữa hai ca.
  Chỉ ảnh hưởng kết quả của chính người nộp, không đọc được đáp án.
- Đề nào giữ tự chạy: `content/codelab/<bộ>/_thu-cong.json` (`{ "<id đề>": "lý do" }`). Bộ có tệp này thì `codelab-xuat-de.mjs` tự gắn phần chấm máy.
- Kiểm thật bằng Java trên máy: `node scripts/kiem-java-vao-ra.mjs --bo <tên bộ hoặc đường dẫn>[,…] [--ghi] [--song 2]`: lời giải mẫu chạy hai
  lần đều đạt và in ra giống nhau, code khởi đầu phải trượt. Số đo 30/12: PRO192 138 trên 155 đề, CSD201 236 trên 236, 1.106 ca (613 ẩn), 322 luật.
- Thử trong hộp cát ở máy nhà bằng bản riêng (30/12, đã xoá): 56 yêu cầu đúng mong đợi, mỗi bài 1,0–3,4 s; vòng lặp vô tận, in vô tận, ăn hết
  bộ nhớ, bom luồng, mở mạng, ghi ra ngoài đều bị chặn. Kiểu gọi hàm 22/22 như cũ. Bản riêng chạy bằng `CT_CHAM_TEN`, `CT_CHAM_GOC`,
  `CT_CHAM_CONG`, `CT_CHAM_KHOA`, `CT_CHAM_SO_KHE=1`, `CT_CHAM_KHONG_TAI=1` (không kéo ảnh) nên không đụng container đang phục vụ.

### Phát hành (CHƯA làm, chờ duyệt)

Làm máy chấm trước, web sau.

1. Giữ bản cũ: `ssh linux-nha 'cp -a ~/ct-cham/app ~/ct-cham/app.truoc-3012'`.
2. `bash may-cham/cai-dat.sh` từ Mac, ở đúng commit sẽ deploy. Máy chấm dựng lại hai container, Java ngưng chấm khoảng 16–30 giây.
3. `ssh linux-nha 'curl -s 127.0.0.1:8110/suc-khoe'` phải có `"ok":true` và `"kieu":["java","java-vao-ra"]`. Rồi `cd ~/ct-cham/app && node thu-that.mjs thu-ca.json`, 22/22.
4. Deploy web như thường lệ. Không có migration, không có biến môi trường mới, không sửa nginx. Bước seed nội dung đổi 374 đề sang `gradeKind = 'java'` và ghi đè tên, mô tả hai bộ (cờ `capNhatMoTa` trong `_track.json`).
5. Vào một đề PRO192 và một đề CSD201: Chạy thử, Nộp code khởi đầu (trượt), dán lời giải rồi Nộp (đạt).

| Web | Máy chấm | Đề DSA (gọi hàm) | Đề PRO192, CSD201 |
|---|---|---|---|
| cũ | mới | như cũ | như cũ, tự chạy |
| mới | cũ | như cũ | báo "Chưa chấm được… máy chấm đang chạy bản cũ", không lưu lượt nộp, không báo sai; hiện lại khung dán kết quả và nút tự đánh dấu |
| mới | tắt | "đang tắt" | như dòng trên, câu báo là "đang tắt" |
| mới | mới | như cũ | chấm |

### Lùi

- Chỉ máy chấm: `ssh linux-nha 'cd ~/ct-cham && rm -rf app && mv app.truoc-3012 app && systemctl --user restart ct-cham-java'`. Web tự báo "chưa chấm được", đề DSA không ảnh hưởng.
- Cả web: `git revert` commit này rồi deploy, bước seed đưa 374 đề về `manual`. Lượt nộp đã lưu và bài đã giải vẫn còn nguyên.
- Một đề chấm oan: thêm id và lý do vào `_thu-cong.json`, chạy `node scripts/codelab-xuat-de.mjs --track <bộ>`, sửa số trong `_track.json`, deploy.

## 2. KẾ HOẠCH thay đổi — CẦN DUYỆT (chưa làm gì trên VPS)

### 2.1 Đường hầm (máy nhà) — chọn MỘT

**A (khuyên dùng): hầm riêng** `may-cham/ct-cham-ham.service` — không đụng `tunnel-vps.service` (restart hầm chung làm rơi
2222). VPS đã cho bind `172.18.0.1` (GatewayPorts clientspecified — 18080/18092/18100/18101 đang chạy kiểu này).
```bash
scp may-cham/ct-cham-ham.service linux-nha:.config/systemd/user/
ssh linux-nha 'systemctl --user daemon-reload && systemctl --user enable --now ct-cham-ham.service && systemctl --user status ct-cham-ham --no-pager | head -5'
ssh root@160.187.1.208 'ss -ltn | grep 18110'          # phải thấy 172.18.0.1:18110
```
**B: thêm vào hầm chung** — sửa `~/.config/systemd/user/tunnel-vps.service` thêm `-R 172.18.0.1:18110:127.0.0.1:8110`
rồi `systemctl --user daemon-reload && systemctl --user restart tunnel-vps` (rơi 2222 + TTS/LLM vài giây).

### 2.2 Biến môi trường backend (VPS) — khoá đi thẳng máy-nhà ⇒ VPS, không hiện ra màn hình
```bash
ssh linux-nha 'cat ~/ct-cham/.khoa' | ssh root@160.187.1.208 \
  'k=$(cat); grep -q "^CODELAB_CHAM_KHOA=" /opt/cuonghoangdev/.env || { printf "CODELAB_CHAM_URL=http://172.18.0.1:18110\nCODELAB_CHAM_KHOA=%s\n" "$k" >> /opt/cuonghoangdev/.env; }; grep -c "^CODELAB_CHAM_" /opt/cuonghoangdev/.env'
```
`docker-compose.yml` đã `env_file: /opt/cuonghoangdev/.env` cho backend ⇒ KHÔNG sửa compose. Có hiệu lực ở lần deploy kế
tiếp, hoặc ngay: `ssh root@… "cd /home/deployer/repo && set -a && . /opt/cuonghoangdev/.env; set +a; docker compose -p cuonghoangdev up -d --no-build backend"`.
GitHub secrets: không cần (CI không gọi máy chấm). Tuỳ chọn: `CODELAB_CHAM_TRAN_NGAY` (mặc định 300).

### 2.3 Kiểm sau khi bật
```bash
ssh root@160.187.1.208 'docker exec cuonghoangdev_backend curl -s -m 4 http://172.18.0.1:18110/suc-khoe'   # {"ok":true,"khe":[…san…]}
curl -s -o /dev/null -w "%{http_code}" -X POST https://cuongthai.com/api/v1/code-lab/exercises/1/cham-may-chu   # 401 = route đã gắn
```
Rồi vào một đề DSA (vd "Voucher pairs"), chọn Java, Chạy thử + Nộp. KHÔNG cần sửa nginx (route nằm dưới /api/v1 sẵn có),
không thêm route vào smoke-test (POST-only).

### 2.4 Tắt khẩn
`ssh linux-nha 'systemctl --user stop ct-cham-ham ct-cham-java'` ⇒ trang bài báo "Máy chấm Java đang tắt…" (503, < 4 s);
JS/Python không ảnh hưởng. Gỡ hẳn: thêm `disable`, xoá 2 unit + `~/ct-cham/`, bỏ 2 dòng `CODELAB_CHAM_*` trong `.env`.

## 3. Ghi chú vận hành
- Máy nhà đang render (RAM < 4 GB trống): 2 container chỉ ~1 MB khi rảnh, mỗi bài ≤ 768 MB, 1 CPU, `Nice=5` cho node.
- `ct-cham-java` restart ⇒ dựng lại 2 container (~16–30 s); trong lúc đó `/suc-khoe` ok=false ⇒ backend báo "đang khởi động lại".
- Kiểm hiệu năng của đề (`du.sinh`): dịch vụ chạy `goi` (mã JS của đề, từ CSDL, yêu cầu có chữ ký) bằng `node:vm` có trần
  15 s để sinh đầu vào/rút gọn kết quả — tin được vì chỉ backend ký được yêu cầu.
- Toàn vẹn: Java là ngôn ngữ duy nhất có kết quả do máy chủ xác nhận (chữ ký HMAC). JS/Python vẫn do trình duyệt báo.
