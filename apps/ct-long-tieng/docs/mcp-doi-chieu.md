# Đối chiếu thao tác giao diện ↔ công cụ MCP (đợt L4, 16/12/2026)

Mục tiêu L4: Claude Code (MCP ngoài app) và CuongMini / Trợ lý trong app làm được MỌI thao tác người dùng làm trên giao
diện dựng. Bảng này rà từng thao tác (theo tệp giao diện) và ghi công cụ tương ứng.

**Cách đọc cột "MCP":**
- **Có** — đã có. Mọi thao tác SỬA DỰ ÁN trong giao diện đều đi qua lớp lệnh `shared/lenh.ts` (`thucHien` ⇒ `apDung`,
  ⌘Z được), nên đều gọi được bằng `thuc_hien_lenh {lenh: {loai: …}}` — cột "Tên" ghi `lệnh:<loai>`. Đã kiểm: không bảng
  nào sửa dự án bằng đường khác (`grep datLs|datDuAn` chỉ ra lịch sử ⌘Z của TrinhDung).
- **Mới** — thêm ở L4 (công cụ `thao_tac`, `congCu/thaoTac.ts` + `resources/mcp/cong-cu/thao-tac.json`).
- **Thiếu** — chưa có, kèm lý do.
- **Cố ý không** — không cho AI làm (an toàn / quyền máy / tài khoản).
- **Chỉ giao diện** — trạng thái hiển thị, không có nghĩa với AI (zoom timeline, đang chọn mục nào…).

Trần mục lục công cụ: tuyến OpenAI (bậc lùi cuối của CuongMini) nhận tối đa **128** tool ⇒ `TRAN_SO_CONG_CU` ở
`src/services/longTiengTroLy.ts` + test `longTiengTroLy.test.ts` chặn. Sau L4: **107** tool khai (24 gốc trong
`tro-ly-mcp.cjs` + 83 trong `cong-cu/*.json`; Trợ lý trong app thấy 106 vì `mo_du_an` chỉ cho Claude Code ngoài app).
Tool mới nên gộp vào `hanhDong` của tool sẵn có.

## 1. Phím tắt (TrinhDung.tsx, RanhKhoi.tsx)

| Thao tác | MCP | Tên | Ghi chú |
|---|---|---|---|
| ⌘Z hoàn tác / ⇧⌘Z, ⌘Y làm lại | Thiếu | — | Để đợt "undo theo lượt" (cả lượt AI đã là MỘT bước ⌘Z; AI tự hoàn tác giữa lượt sẽ đụng khoá gộp `luot:`). Hướng dẫn: nhắc người dùng bấm ⌘Z |
| Trợ lý: Phiên bản theo lượt — danh sách, So sánh trước/sau (L4b) | Mới | thao_tac `phien_ban` {id?} | Chỉ đọc: liệt kê bản (`<mục>/.phien-ban/`), so sánh một bản (khác biệt, vùng sửa, giây xem_khung, so với hiện tại) |
| Trợ lý: Quay về phiên bản này (L4b) | Cố ý không | lệnh:quayVePhienBan (bị chặn với AI) | Thay CẢ dự án ⇒ chỉ người dùng bấm, có xác nhận; ⌘Z được. `thuc_hien_lenh` từ chối, `danh_sach_lenh` ẩn |
| ⌘D nhân bản lớp | Có | lệnh:nhanBanLop | |
| ⌘B / S tách clip tại đầu phát | Có | lệnh:catTai | |
| Space phát / dừng | Thiếu | — | Phát thật trên màn hình người dùng; AI xem bằng `xem_khung` / `hieu_video`. Ít giá trị, để sau |
| ← → (±1 s, ⇧ ±10 s, ⌥ ±1 khung), Home, End | Mới | thao_tac `tua` | |
| , chèn / . ghi đè nguồn đang chọn | Có | lệnh:chenDoan, lệnh:chenDoanCon | |
| I / O đặt điểm vào / ra | Chỉ giao diện | — | AI đưa thẳng khoảng vào `xoa_doan`, `khoi_gop {tu, den}` |
| X xoá khoảng I–O | Có | xoa_doan, lệnh:catBoDoan | > 10 s ⇒ `canXacNhan` + mã |
| Q / W bỏ phần trước / sau đầu phát | Có | lệnh:tachXoa | > 10 s ⇒ `canXacNhan` |
| M đặt mốc | Có | lệnh:themDanhDau | |
| T chèn chữ | Có | lệnh:themChu | |
| ⌫ xoá mục đang chọn (clip / âm / video phủ / lớp) | Có | lệnh:xoaClip, xoaAmPhu, xoaVideoPhu, xoaLop | |
| ⌫ / S / ⌘B trên khối | Có | khoi_thao_tac (xoa, cat) | |
| Esc bỏ chọn | Chỉ giao diện | — | |

## 2. Dòng thời gian (DongThoiGian.tsx, RanhKhoi.tsx, RanhMulticam.tsx, DuongAmLuong.tsx)

| Thao tác | MCP | Tên | Ghi chú |
|---|---|---|---|
| Nút Tách / Cắt trước / Cắt sau / Xoá clip / Mốc | Có | lệnh:catTai, tachXoa, xoaClip, themDanhDau | |
| Kéo lớp (dời, kéo mép đầu / cuối) | Có | lệnh:suaLop {batDau, ketThuc} | |
| Kéo âm thanh phụ (dời, cắt mép) | Có | lệnh:suaAmPhu {batDau, ketThuc, a} | |
| Kéo video phủ (dời, cắt mép) | Có | lệnh:suaVideoPhu {batDau, a, b} | |
| Kéo mép clip (trim) | Có | lệnh:suaClip {a, b} | |
| Kéo đổi thứ tự clip | Có | lệnh:doiThuTuClip | |
| Nháy đúp xoá mốc | Có | lệnh:xoaDanhDau | |
| Đường âm lượng (thêm / kéo / chuột phải xoá điểm) | Có | lệnh:datKeyframeAm, mixer | |
| Kéo / gộp / tách / dời khối | Có | khoi_gop, khoi_thao_tac, lệnh:gopKhoi/tachKhoi/suaKhoi | |
| Multicam: kéo điểm chuyển góc, chuột phải đổi góc đoạn | Có | multicam_chuyen, lệnh:datCatMulticam, chuyenGoc | |
| Thu phóng timeline, Hít (snap), Vừa, kéo chiều cao | Chỉ giao diện | — | |

## 3. Bảng Công cụ (BangCongCu.tsx — các thẻ)

| Thao tác | MCP | Tên | Ghi chú |
|---|---|---|---|
| Media: chèn / ghi đè / thêm cuối / chỉ dùng đoạn con | Có | lệnh:chenDoan, chenDoanCon, dungDoanCon | |
| Media: chọn logo / ảnh từ máy (hộp chọn tệp) | Mới | thao_tac `nhap_anh` | Theo ĐƯỜNG DẪN người dùng nói; main kiểm (`main/duongDanNhap.ts`: tuyệt đối, không thư mục ẩn, tệp thật) + `chepAnhVaoMuc` kiểm nội dung; rồi lệnh:themAnh / themLottie / themMoHinh3d (⌘Z) |
| Âm thanh: rãnh (Việt / Việt + gốc / không tiếng), âm lượng | Có | lệnh:datAmThanh | |
| Chữ: chèn mẫu chữ (tiêu đề, chú thích, karaoke, 3D…) | Có | lệnh:themChu, themChu3d, mau_motion | |
| Sticker: nhãn emoji, hình trang trí | Có | lệnh:themNhan, themHinh, them_hinh | |
| Phụ đề: đốt / ngôn ngữ / kiểu / vị trí / font / cỡ / màu | Có | lệnh:datPhuDe, kieu_phu_de, phu_de_dong | |
| Phụ đề: tạo tự động (Whisper) | Có | tao_phu_de | |
| Cắt: cắt khoảng lặng / từ đệm / theo nhịp | Có | cat_khoang_lang, cat_tu_dem, cat_theo_nhip | |
| Cắt: bắt đầu / kết thúc ở đây, đặt lại cắt | Có | lệnh:tachXoa, catDauCuoi, datLaiCat | |
| Khung: 16:9 / 9:16 / 1:1, cắt cho đầy / nền mờ, vị trí cắt | Có | lệnh:datKhung | |
| Ảnh bìa: nhúng, chọn khung | Có | lệnh:datAnhBia | |
| Hiệu ứng nhịp, kiểu dựng sẵn (Sôi động / Vlog điện ảnh) | Có | lệnh:datHieuUngNhip, datMau, bat_nhip | |
| Chuyển cảnh: một chỗ / mọi chỗ / bỏ hết / xem thử | Có | chuyen_canh, lệnh:chuyenCanhTatCa | "Xem chuyển cảnh thật" = chỉ giao diện |
| Bộ lọc LUT, lớp phủ, điều chỉnh màu | Có | lệnh:datMau | |
| Look điện ảnh | Có | ap_look, lệnh:apLook, datLook | |
| Màu nhiều lớp, khớp màu, kính đo | Có | lop_mau, khop_mau, do_kinh | |

## 4. Bảng Thuộc tính (BangThuocTinh.tsx) + bảng chuyên sâu

| Thao tác | MCP | Tên | Ghi chú |
|---|---|---|---|
| Lớp: nội dung, font, màu, viền, nền, vị trí, xoay, độ mờ, hiệu ứng vào / ra | Có | lệnh:suaLop | |
| Lớp: lên / xuống, nhân bản, xoá, dời tới đầu phát, hiện suốt video | Có | lệnh:doiThuTuLop, nhanBanLop, xoaLop, suaLop | |
| Clip: tốc độ, đường cong tốc độ, chuyển cảnh, Ken Burns, xoá phông, âm lượng, tắt tiếng | Có | lệnh:suaClip, xoa_phong, toc_do | |
| Clip: Tách giọng / nhạc | Mới | thao_tac `tach_giong_nhac` | Chạy nền, gọi lại xem tiến độ; xong ⇒ lệnh:suaClip {amNguon} |
| Clip: tiếng Gốc / Chỉ giọng / Chỉ nhạc | Có | lệnh:suaClip {amNguon} | |
| Video phủ: phủ kín / PiP, vị trí, viền, hút màu phông xanh | Có | lệnh:suaVideoPhu {khoaMau} | Hút màu = chỉ giao diện (AI đưa `mau`) |
| Âm thanh phụ: sửa, xoá | Có | lệnh:suaAmPhu, xoaAmPhu | |
| Chuyển động / keyframe (BangChuyenDong) | Có | lệnh:datKhoa, xoaKhoa, suaLop | |
| Bám theo vật (BangChuyenDong) | Có | bam_vat, bam_theo | |
| Hình + vẽ dần + biểu thức (BangHinh) | Có | them_hinh, khoanh, ve_dan, bieu_thuc | |
| 3D: chữ 3D, logo 3D, độ sâu ảnh (Bang3d, ChonHdri) | Có | lệnh:themChu3d, suaLop.baChieu, tao_do_sau, dat_hdri | |
| Mặt nạ, roto, bám mặt nạ (BangMatNa) | Có | mat_na, lam_mo_vung, roto, bam_mat_na | |
| Xoá kết quả roto đã lưu | Thiếu | — | Chỉ dọn bộ đệm trên đĩa, không đổi bản dựng; ít dùng |
| Làm nét / khử nhiễu, vệt bám (BangHinhAi) | Có | lam_net, bam_theo | |
| Tốc độ, đóng băng, chạy ngược (BangTocDo) | Có | toc_do, dong_bang, chay_nguoc | |
| Velocity, hiệu ứng tại mốc, nhoè (BangCreator) | Có | velocity_theo_nhac, hieu_ung_tai, hieu_ung_creator | |
| Mẫu motion (BangMauMotion) | Có | mau_motion | |
| Meme, video / ảnh stock (BangMeme, KhoStock, KhoLuoi) | Có | them_tu_kho, doc_kho, tai_kho | |
| Mixer, preset kênh, đo âm (BangMixer) | Có | mixer, do_am | |
| Làm sạch tiếng thu (BangLamSach) | Có | lam_sach_tieng, doc_lam_sach | |
| SFX tự động, ducking (AmThanhTuDong) | Có | sfx_tu_dong, ducking, chon_nhac | |
| Phụ đề nâng cao: sửa chữ câu (PhuDeNangCao) | Có | sua_phu_de | |
| Sửa theo lời (SuaTheoLoi) | Có | doc_loi, xoa_theo_loi, bo_cau_quay_lai | |
| Học tiếng Anh (HocTiengAnh) | Có | phu_de_song_ngu, danh_dau_tu, xuat_tu_vung, cham_phat_am | |
| Tự zoom con trỏ (TuZoomConTro) | Có | tu_zoom_con_tro, lệnh:xoaTuZoom | |
| Viral (BangViral) | Có | lam_viral | |
| Trạng thái hiểu video (TrangThaiHieu) | Có | hieu_video | |

## 5. Hộp thoại (Hop*.tsx) + xuất

| Thao tác | MCP | Tên | Ghi chú |
|---|---|---|---|
| Đồng bộ nguồn, thay tiếng mic, thêm góc máy (HopDongBo) | Có | dong_bo_nguon | |
| Multicam tạo / gỡ (HopMulticam) | Có | multicam_tao, lệnh:xoaMulticam | |
| Vai: gán, bật / tắt, thêm / đổi tên / xoá vai, xuất stems (HopVai) | Có | vai_gan, vai_bat_tat, lệnh:datVai, xuat_stems | |
| Vai: mở thư mục stems | Mới | thao_tac `hien_tep` | |
| Tự dựng một lệnh (HopTuDung) | Có | tu_dung | |
| Huỷ tự dựng đang chạy | Thiếu | — | Phiên chỉ nằm trong HopTuDung (giao diện, đợt UI 0.4 đang sửa) |
| Xuất: preset, khung, chất lượng, phụ đề mềm, ảnh bìa, chỉ tiếng (HopXuat, ChonXuatTieng) | Có | mo_xuat, trang_thai_xuat, lệnh:datXuat, datAnhBia | |
| Xuất: bộ mã hoá Tự động / x264 / HEVC (ChonMaHoa) | Mới | thao_tac `ma_hoa` | Lưu theo máy, như hộp Xuất |
| Xuất: Hiện trong Finder | Mới | thao_tac `hien_tep` | |
| Xuất: Huỷ đang xuất | Thiếu | — | Phiên xuất chỉ HopXuat giữ (giao diện, không sửa ở L4) |
| Xuất: Soát trước khi giao, ghi nguồn | Có | soat_ban_xuat, sua_loi_soat, ghi_nguon_du_an | |
| Đề xuất dựng (DeXuatDung) | Có | de_xuat_dung, dung_theo_de_xuat | |

## 6. Trợ lý, công thức, brand, hàng đêm

| Thao tác | MCP | Tên | Ghi chú |
|---|---|---|---|
| Chạy công thức (chip) | Có | danh_sach_cong_thuc, chay_cong_thuc | |
| Lưu "Công thức của tôi" | Mới | thao_tac `luu_cong_thuc` | Không ghi đè tên trùng; chip hiện sau khi mở lại khung chat |
| Sửa / xoá / đổi thứ tự / nhập / xuất tệp công thức | Thiếu | — | Xoá = phá huỷ, nhập / xuất cần hộp chọn tệp; để người dùng làm |
| Gói đăng bài | Có | goi_dang_bai | |
| Brand kit: đọc / sửa / áp | Có | doc_brand, sua_brand, ap_brand | |
| Brand: chọn logo bằng hộp chọn tệp | Thiếu | — | Tạm: `nhap_anh` chèn logo vào dự án; ghi vào brand cần kênh riêng |
| Hàng dựng đêm, EX hằng ngày (NutBrandEx, BangHangDem) | Có | hang_dem, ex_hang_ngay | |
| Chọn bộ não Trợ lý (ChonNaoTroLy) | Cố ý không | — | Cấu hình tài khoản của người dùng |

## 7. Ngoài trình dựng

| Thao tác | MCP | Tên | Ghi chú |
|---|---|---|---|
| Thư viện: liệt kê, mở dự án | Có | danh_sach_muc, mo_du_an (chỉ Claude Code ngoài), danh_sach_video | |
| Nhập video / thư mục cảnh quay | Có | chuan_bi_nguon | |
| Lịch đăng: xem, thêm bản xuất, sửa nháp, giờ đăng | Có | hang_dang_bai (xem, them, sua) | |
| Lịch đăng: Duyệt, Tự đăng ngay, xếp lịch tự động | Cố ý không | — | Luật: agent không bao giờ duyệt / đăng |
| Lịch đăng: xoá bài khỏi hàng | Thiếu | — | Phá huỷ; cần cơ chế `canXacNhan` ở `main/dangBai/mcp.ts` — để đợt sau |
| Kết nối nền tảng (OAuth), đăng xuất | Cố ý không | — | Tài khoản |
| Quay màn hình / camera / micro | Cố ý không | trang_thai_quay (chỉ đọc) | Quyền máy, người dùng tự bấm |
| Máy nhắc chữ | Có | nap_kich_ban_nhac_chu | |
| Model AI: tải / huỷ / xoá | Cố ý không | trang_thai_mo_hinh (mở hộp hỏi) | App không tự tải |
| Lồng tiếng: tạo việc từ link / tệp, huỷ, thử lại (TrangChu) | Thiếu | — | Ngoài trình dựng, tải mạng + tốn máy lâu; để đợt sau |
| Cài đặt app (thư mục tải, nhạc nền lồng tiếng…) | Thiếu | — | Cấu hình máy; để người dùng |

## Tổng

Rà **99** dòng thao tác (một dòng có thể gom vài nút cùng loại): **74** có sẵn · **7** mới ở L4 (`thao_tac`: tua,
tach_giong_nhac, nhap_anh, luu_cong_thuc, ma_hoa, hien_tep — hien_tep phủ 2 chỗ) · **10** còn thiếu (lý do ở trên) ·
**5** cố ý không · **3** chỉ giao diện. Mọi thao tác SỬA DỰ ÁN đều có lệnh (lớp lệnh phủ đủ); phần thiếu nằm ở việc
ngoài dự án (hoàn tác, huỷ phiên đang chạy, tệp / cấu hình, lồng tiếng từ link).
