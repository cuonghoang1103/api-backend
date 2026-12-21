# Trạm CT Lồng Tiếng (máy nhà `linux-nha`)

Nhận việc lồng tiếng từ `cuongthai.com` (hợp đồng: `docs/long-tieng-hop-dong.md` mục 2–3), chạy 5 bước của bản mẫu
`lt.mts` (tách giọng → nghe → dịch qua web → giọng cuong8 đọc + nghe lại chấm điểm → canh mốc/trộn), đẩy kết quả lên R2.

| Tệp | Việc |
|---|---|
| `tram.mts` | vòng nhận việc + 5 bước, nhịp tim 60 s, dừng khi web báo 410 |
| `thuatToan.ts` (+ `.test.ts`) | phần thuần: gom lời gốc thành CÂU TRỌN (dấu hết câu + khe lặng ≥ 0,8 s; câu > 15 s mới chia), tách câu Việt > 130 ký tự, chấm điểm bản đọc, kế hoạch nhịp `cho-giong`/`tang-toc`, kế hoạch kéo dải nền + nối chéo, đường bao giọng gốc |
| `amThanh.test.ts` + `doAm.ts` | test ĐO trên tệp thật (cần ffmpeg): dải nền kéo theo hình có 0 lỗ im ≥ 2 ms, chỗ nối không sụt mức; giọng gốc ~30 dB dưới giọng Việt khi đang đọc |
| `do-ban.mts` | đo một bản đã xuất: lỗ im trong nền, số đoạn cắt giữa câu, mức giọng gốc so giọng Việt, LUFS — `npx tsx do-ban.mts <thư mục kết quả>` |
| `thu-cuc-bo.mts` | chạy thử bước canh giọng + trộn ngay trên máy (không nhận việc, giọng hệ thống đứng thay cuong8) để so mã cũ ↔ mới |
| `lt-remote.py` | phần chạy bằng Python có GPU: `tach` (Demucs), `nghe` (Whisper large-v3 + mốc từ), `nghe-vi` (chấm bản đọc) |
| `vbg-long-tieng.service` | systemd --user |

## Cài lần đầu (trên `linux-nha`, user Cuong03dx)

```bash
# 1. mã (đồng bộ từ repo; chạy trên Mac)
rsync -a --delete --exclude node_modules --exclude lam --exclude .env --exclude .venv --exclude bin \
  ~/Downloads/api-backend/tools/long-tieng-tram/ linux-nha:long-tieng/

# 2. trên linux-nha
cd ~/long-tieng && npm install                    # chỉ tsx (Node ≥ 20.11)
mkdir -p bin && curl -fsSL -o bin/yt-dlp https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux && chmod +x bin/yt-dlp

# 3. Python cho GPU NHÀ (đường LÙI khi Colab không có máy, hoặc LT_GPU=local) — venv RIÊNG, không đụng venv sản xuất.
#    14/12: cách nhẹ nhất (đang dùng) là venv mượn torch + f5_tts của f5-train qua tệp .pth rồi chỉ cài thêm 2 gói:
#      $(readlink -f ~/f5-train/.venv/bin/python) -m venv ~/long-tieng/.venv
#      ~/f5-train/.venv/bin/python -c "import site;print(site.getsitepackages()[0])" > "$(~/long-tieng/.venv/bin/python -c 'import site;print(site.getsitepackages()[0])')/_f5_train_goc.pth"
#      ~/long-tieng/.venv/bin/pip install faster-whisper demucs
#    (cách cũ dưới đây cài torch riêng ~3 GB)
python3 -m venv ~/long-tieng/.venv
~/long-tieng/.venv/bin/pip install -U pip
~/long-tieng/.venv/bin/pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu124   # chọn bản CUDA hợp driver
~/long-tieng/.venv/bin/pip install demucs faster-whisper
# (Whisper large-v3 ~3 GB + medium ~1,5 GB tự tải ở lượt đầu vào ~/.cache/huggingface)

# 4. cấu hình — quyền 600, KHÔNG commit
cat > ~/long-tieng/.env <<'EOF'
LT_API=https://cuongthai.com/api/v1
LT_TOKEN=<INTERNAL_API_TOKEN của web — lấy trong /opt/cuonghoangdev/.env trên VPS>
LT_GPU=colab            # (mặc định) hoặc local / vast7
EOF
chmod 600 ~/long-tieng/.env

# 5. thử một việc rồi thoát
set -a; . ~/long-tieng/.env; set +a; npx tsx tram.mts --mot

# 6. chạy nền
cp vbg-long-tieng.service ~/.config/systemd/user/
systemctl --user daemon-reload && systemctl --user enable --now vbg-long-tieng
loginctl enable-linger Cuong03dx        # chạy cả khi không đăng nhập (nếu chưa bật)
journalctl --user -u vbg-long-tieng -f
```

Cập nhật mã: lặp lại bước 1 rồi `systemctl --user restart vbg-long-tieng` (việc dở tự làm tiếp từ bước dở).

## Biến môi trường

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `LT_TOKEN` | — (bắt buộc) | `INTERNAL_API_TOKEN` của web (header `x-internal-token`) |
| `LT_API` | `https://cuongthai.com/api/v1` | gốc API |
| `LT_GPU` | `colab` | `colab` (14/12) ⇒ Demucs/Whisper/F5 chạy trên máy Colab của làn giọng (`LT_COLAB_MAY`, qua `colab` CLI ở `~/.local/bin`); hết máy ⇒ lùi GPU nhà (`LT_LUI_LOCAL=0` tắt). `local` ⇒ GPU nhà dưới `flock ~/video-bai-giang/.khoa-gpu` (chung khoá với dây chuyền video bài giảng — xếp hàng rất lâu). `vast7` ⇒ máy thuê cũ (đã trả). Giá trị lạ ⇒ `colab` |
| `LT_COLAB_MAY` | `ct1 ct2` | các phiên Colab được mượn (thứ tự ưu tiên; cần ≥ 7 GB VRAM trống). KHÔNG BAO GIỜ đưa `tr1` (máy huấn luyện của agent khác) |
| `LT_SONG_SONG` | `2` | (17/12) số việc trạm làm CÙNG LÚC — tải video / dịch / kéo hình + trộn / đẩy kết quả của việc sau chạy chồng lên bước đọc giọng của việc trước. `1` = tuần tự như cũ |
| `LT_GPU_SONG_SONG` | `1` | số bước GPU (tách+nghe, đọc giọng) chạy cùng lúc giữa các việc; việc chờ hiện "Chờ máy GPU (việc khác đang dùng)" trên web. Giữ `1` trừ khi đã đo đủ VRAM Colab cho 2 việc |
| `LT_MAU_CHIA_DOI` | `40` | lượt đọc ≥ ngần này mẩu ⇒ chia cho 2 máy Colab song song (L4 nhận phần gấp đôi T4) |
| `LT_UU_TIEN_DIR` | `~/agent-nha/colab` | nơi ghi cờ `uu-tien-lt.<máy>` (làm mới mỗi nhịp tim) ⇒ `dieu-colab.sh` thôi giao việc giọng MỚI cho máy đó tới khi việc lồng tiếng xong |
| `LT_H264` | dò tự động | bộ mã hoá hình (Fedora `ffmpeg-free` không có libx264 ⇒ trạm dò libx264 → h264_nvenc → libopenh264) |
| `LT_GIU_RA` / `LT_GIU_RA_NGAY` | `~/long-tieng/ra` / `14` | giữ một bản kết quả ở máy nhà (`<ngày> <tên> (<id8>)/`), tự dọn sau N ngày; `0` = tắt |
| `LT_YTDLP_JS` | `--js-runtimes node` | yt-dlp ≥ 2026.x cần runtime JS cho YouTube |
| `LT_VAST_HOST` | `vast7` | tên host ssh của máy thuê |
| `LT_PY_DEMUCS` / `LT_PY_WHISPER` / `LT_PY_F5` | xem `tram.mts` | đổi Python từng việc |
| `LT_VBG` | `~/video-bai-giang` | thư mục có `doc.py` + `.khoa-gpu` (GPU nhà) |
| `LT_GIONG_DIR` | `~/vbg-dp/giong` | lấy `ref-el.json`, `MO_HINH` (checkpoint cuong8) và `phienAmBai.ts › chuDocGoc` — đúng đường sản xuất |
| `LT_LAM` | `~/long-tieng/lam` | thư mục việc (mỗi việc một thư mục, xoá khi xong; bỏ dở > 7 ngày tự dọn) |
| `LT_YTDLP` | `yt-dlp` | đường dẫn yt-dlp |
| `LT_WHISPER_VI_MODEL` | `medium` | model nghe lại bản đọc tiếng Việt |
| `LT_CHU_KY_GIAY` | `10` | chu kỳ hỏi việc |
| `LT_LO_DICH_KY_TU` | `2400` | trần ký tự gốc mỗi lô dịch (kèm trần 40 câu) |
| `LT_O_TRONG_TOI_THIEU_GB` | `8` | ổ trống tối thiểu trước khi tải video; sau khi có video thì đo đúng theo độ dài + cỡ tệp |
| `LT_DEMUCS_DOAN_GIAY` | `900` | (máy chạy `lt-remote.py`) video dài hơn 1,5× số này ⇒ Demucs tách từng đoạn rồi nối, khớp từng mẫu |

## Điều cần biết

- **Tiếp tục thay vì làm lại:** mỗi bước ghi tệp vào `lam/<jobId>/` (`vao.*`, `vocals.flac`/`nen.flac`, `loi-goc.json`, `dich.json`
  theo từng lô, `doc.json` + `am/` theo từng lượt seed). Bấm "Thử lại" trên web ⇒ trạm bỏ qua mọi bước đã có tệp.
- **Huỷ trên web** ⇒ nhịp tim kế tiếp nhận 410 ⇒ giết tiến trình con, xoá thư mục việc (và thư mục trên vast7).
- **Âm thanh liền mạch (15/12/2026):** lời gốc gom theo CÂU TRỌN nên giọng không xuống giọng rồi ngừng giữa câu; dải nền / giọng
- **Nhịp nghỉ theo ngữ pháp (15/12/2026, trạm 1.3):** nghỉ sau câu tính từ cuối giọng câu trước (hết câu 0,38 s · phẩy 0,2 s · chuyển ý 0,6 s). Thiếu chỗ: dịch gọn (`dichGon`, tắt `LT_DICH_GON=0`) → lấn chỗ trống → giãn hình ≤ 8 % → rút nghỉ về 0,3 s → tăng tốc ≤ 1,12× → giữ khung; `thong-tin.json` ghi `chienLuoc` từng câu + `nhipDo`. `LT_AM_TIET_GIAY` (mặc định 3,2) = tốc độ đọc của giọng dùng tính ngân sách dịch; `LT_TOC_DOC` (mặc định 0,95) = tham số tốc độ F5. Đo một bản: `npx tsx do-ban.mts <thư mục kết quả>` (mục `nhip`).
  gốc kéo theo hình là MỘT dải liên tục — đoạn kéo dài (kể cả giữ khung) được time-stretch cho đủ, mọi chỗ nối trộn chéo 30 ms có
  khớp pha, không bao giờ đệm mẫu 0; bản song ngữ hạ giọng gốc xuống ~30 dB dưới giọng Việt khi đang đọc, giữ mức đã chọn ở khoảng
  nghỉ (đổi bằng `LT_GOC_KHI_NOI_DB` hoặc trường `gocKhiNoiDb` của việc; ≤ 0 = tắt, giữ một mức suốt bài như cũ).
- **Chống giọng vỡ:** câu gốc > 15 s chia ở dấu câu trước khi dịch; câu Việt > 130 ký tự tách trước khi đọc; mọi mẩu được nghe lại
  (`nghe-vi`), điểm < 0,85 hoặc độ dài vô lý ⇒ đọc lại seed 7 → 1234 → 99, giữ bản tốt nhất. Điểm từng câu nằm trong `thong-tin.json`,
  dòng tóm tắt hiện ở cột "bước" của việc trên web.
- **Nhịp `cho-giong`** (mặc định): đọc nhanh tối đa 1,08×, câu dài hơn khe thì đoạn hình đó chiếu chậm (≤ 2×) rồi giữ khung —
  video ra dài hơn bản gốc, phải mã hoá lại hình (libx264 veryfast, CPU). `tang-toc` = bản mẫu (nhanh tới 1,3×, giữ nguyên hình).
- **Cổng lọc mạng cho link (22/12/2026, `congLoc.ts`):** yt-dlp chỉ chạy kèm một proxy cục bộ sống đúng một lượt tải (127.0.0.1, cổng
  + mật khẩu ngẫu nhiên). Mỗi kết nối — kể cả sau chuyển hướng, từng mảnh HLS, ffmpeg do yt-dlp gọi — được phân giải, kiểm địa chỉ
  công khai rồi nối đúng địa chỉ vừa kiểm. Chỉ cổng 80/443, cổng ≥ 1024 ghi rõ trong link, và CDN Bilibili. Cổng lọc không mở được ⇒
  không tải. Máy GPU chạy cùng mã (cần `node` ≥ 18 trên máy đó; thiếu ⇒ không tải ở đó). `~/.config/yt-dlp` bị bỏ qua. Log khi chặn:
  `cổng lọc đã chặn: …`. `diaChiMang.ts` là bản chép của `src/utils/diaChiMang.ts` (test so từng byte).
- **Link YouTube bị chặn ở máy nhà** ⇒ (nếu `LT_GPU=vast7`) thử một lần qua vast7, không vượt chặn gì thêm; hỏng ⇒ việc lỗi với lời
  nhắn "Hãy tải video trên máy bạn rồi kéo vào app".
- **Video dài (1–3 giờ, 18/11):** trước khi dịch soạn TỪ ĐIỂN riêng của việc một lần (`POST /tu-dien`, mẫu rải đều cả bản
  chép — `mauTuDien`), lưu `tu-dien.json`, gửi kèm mọi lô; lô chia theo câu + ký tự (`chiaLoDich`), mỗi lô mang ~6 câu Việt liền
  trước; thiếu câu thì chỉ gửi lại phần thiếu. Demucs tách theo đoạn 15 phút (đỡ RAM); WAV giọng Việt ghi thẳng không nối Buffer;
  ổ không đủ (`dungLuongCan`) ⇒ việc lỗi NGAY với câu "Ổ máy nhà còn X GB… dọn bớt ổ rồi bấm Thử lại". Ưu tiên GPU KHÔNG đổi
  (vẫn chung `flock .khoa-gpu`, video bài giảng giữ ưu tiên).
- **Colab (14/12):** trạm KHÔNG thuê máy — chỉ mượn máy `dieu-colab.sh` đang giữ. Mỗi việc ở `/content/lt/<jobId>/` trên VM;
  việc dài chạy nền bằng `subprocess.Popen(start_new_session)`, trạng thái là tệp `<bước>.ma`/`.log` trong VM (không tin
  `colab exec` trả về — nó thỉnh thoảng treo). Lần đầu trên một máy: `pip install demucs` (~20 s). Đo 14/12: video 2 phút ⇒ ~15 phút
  (tách+nghe 4 phút, đọc 24 mẩu 7 phút khi L4 đang chạy 2 việc giọng).
- **Trạm khởi động lại giữa việc** (deploy mã mới…) ⇒ việc có nhịp tim < 18 phút (`lam/<id>/nhip`, `nhan.json`) được làm tiếp NGAY,
  bước đang chạy trong VM được đón tiếp (không chạy lại).
- Thử phần thuần: `npm test` (trong thư mục này) hoặc từ repo `npx tsx --test tools/long-tieng-tram/thuatToan.test.ts tools/long-tieng-tram/amThanh.test.ts`.
