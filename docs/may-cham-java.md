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
