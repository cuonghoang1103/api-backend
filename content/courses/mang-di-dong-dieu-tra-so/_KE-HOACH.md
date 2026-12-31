# Kế hoạch — khoá `mang-di-dong-dieu-tra-so` (Mạng di động & điều tra số: SIM, sóng vô tuyến, IP, nhà mạng lần theo dấu vết thế nào) — 04/12/2026

Yêu cầu người dùng (04/12 đêm, sau khi hỏi "IP là gì / cảnh sát tra IP thế nào / SIM có phải IP không / tool check số còn sống, định vị"):
**"thêm khoá mạng di động vào danh sách soạn nhé, đầy đủ chi tiết để mình học phần này luôn hoặc có khoá gì khác hay kiến thức khác bổ sung
đầy đủ giúp mình 1 chương riêng"** ⇒ khoá riêng, chi tiết, có MỘT chương bổ sung kiến thức liên quan (Ch. 11).

Trạng thái: **CHỈ KHUNG** — chưa soạn bài, chưa có `mang-di-dong-dieu-tra-so.mjs`, chưa đăng ký khoá.
Soạn khi Gemini (agy) có hạn mức lại (~06–08/12), xếp SAU khoá Log A–Z (16 bài còn thiếu — user chốt soạn trước). KHÔNG soạn bằng Claude.
Khi đăng ký khoá: thêm slug vào nhánh `bao-mat` trong `src/config/bangHoc.ts` (test `bangHoc.test.ts` chặn khoá chưa xếp nhánh).

## Ranh giới nội dung (bắt buộc giữ khi soạn)
Khoá dạy **hiểu + tự bảo vệ + hiểu cách cơ quan chức năng làm việc qua thủ tục pháp lý**. KHÔNG hướng dẫn: theo dõi/định vị người khác,
dùng dịch vụ tra cứu thuê bao trái phép, dựng trạm giả, khai thác SS7, chiếm SIM. Những phần "góc hacker" mô tả **cơ chế + vụ thật đã công bố +
cách phòng**, không phải công thức làm. Mỗi chương có khung "Pháp luật Việt Nam nói gì" (Luật Viễn thông 2023, Luật An ninh mạng 116/2025,
Luật 91/2025 và Nghị định 356/2025 về dữ liệu cá nhân, đối chiếu Chương VII Nghị định 392/2026, BLHS điều 288/290 — kiểm nguồn khi soạn).

## 0. Mục 0 — 6 ý mở đầu (luật feedback_mo_dau_khoa_6_y)
1. **Là gì + lịch sử:** từ 1G analog (1980s) → 2G GSM (1991, SIM ra đời, SMS) → 3G → 4G LTE (toàn IP) → 5G (2019+), VoLTE; VN tắt 2G (2024–2026, kiểm mốc).
2. **Khác công nghệ lân cận:** Wi-Fi (tự quản, không thuê bao), Internet cáp quang nhà (IP tĩnh/động qua router), vệ tinh (Starlink), Bluetooth.
3. **Nền cần trước:** Networking for Developers Ch.2 (IP, NAT) — nhắc + link, không dạy lại; biết đọc log cơ bản (Log A–Z Ch.1).
4. **Học xong làm gì:** hiểu điện thoại thật sự nối mạng thế nào; tự bảo vệ trước SIM swap, lừa đảo OTP, app theo dõi lén; đọc hiểu tin tức
   "công an truy vết"; nền cho nghề an ninh mạng/điều tra số (SOC, DFIR), làm backend có OTP/SMS an toàn hơn.
5. **Hệ thống lớn thật (kiểm nguồn):** mạng Viettel/VNPT/MobiFone, chuẩn 3GPP, GSMA; vụ thật: SIM swap rút tiền ngân hàng (VN + quốc tế),
   lỗ hổng SS7 bị dùng chặn OTP ngân hàng Đức 2017, IMSI catcher bị phát hiện ở các thủ đô, Pegasus (NSO).
6. **Học kèm khoá nào:** Networking for Developers, Log A–Z (Ch.11 log mạng, Ch.14 điều tra), Authentication (OTP/SIM swap), Network Security,
   Web Security; Academy NWC204.

## 1. Khung chương (dự kiến, prefix bài `mdd`)
- **0 Bắt đầu** — 6 ý · bức tranh lớn: "từ lúc bấm gọi tới lúc máy bên kia đổ chuông" (sơ đồ động) · đạo đức & pháp lý.
- **1 Sóng vô tuyến từ số 0** — sóng điện từ, tần số, băng tần (700 MHz đi xa / 3,5 GHz chạy nhanh), vì sao trong thang máy mất sóng,
  điều chế (bật/tắt → QAM), chia sẻ phổ (FDMA/TDMA/CDMA/OFDMA — liên tưởng quán cà phê nhiều bàn nói chuyện). Mô phỏng: kéo tần số xem vùng phủ.
- **2 Tế bào và trạm phát sóng** — cell, BTS/NodeB/eNodeB/gNodeB, sector 3 hướng, cột trên nóc nhà, chuyển vùng khi đi xe (handover),
  vì sao nhà mạng cần biết bạn ở cell nào (paging), Location Area / Tracking Area. Mô phỏng: điện thoại đi qua phố, đổi trạm.
- **3 SIM, IMSI, IMEI, số điện thoại** — SIM là thẻ thông minh (chip, Java Card), IMSI/MSISDN/ICCID, khoá Ki + thuật toán xác thực (khái niệm,
  không công thức), eSIM, IMEI và danh sách đen máy mất cắp, vì sao đổi SIM vẫn nhận ra máy. Lab: đọc ICCID/IMEI trên máy của chính mình (*#06#).
- **4 Lõi mạng — nhà mạng nhìn thấy gì** — HLR/HSS, MSC, EPC/5GC (MME, SGW/PGW, AMF/UPF) mức khái niệm, CDR (bản ghi cuộc gọi), roaming,
  dữ liệu nào nhà mạng giữ và bao lâu. Liên tưởng: tổng đài bưu điện + sổ khách hàng.
- **5 Điện thoại lên Internet: IP của 4G/5G** — APN, PDP/PDN session, IPv4 riêng + **CGNAT** (nối Networking Ch.2), IPv6 trên di động,
  vì sao web thấy "IP nhà mạng", cổng + thời điểm để truy ngược thuê bao. Lab: so IP Wi-Fi nhà vs IP 4G của chính máy mình.
- **6 Định vị: các cách và độ chính xác** — Cell ID, đo thời gian/cường độ tới nhiều trạm, GPS/A-GPS, định vị Wi-Fi/Bluetooth của Google/Apple,
  định vị khẩn cấp (AML khi gọi 112/113/114/115), Find My. Bảng so độ chính xác. Mô phỏng: khoanh vùng từ 1 → 3 trạm.
- **7 Cơ quan chức năng truy vết thế nào (đúng quy trình)** — chuỗi IP → nhà mạng → thuê bao → trạm → địa điểm → thiết bị; yêu cầu dữ liệu theo
  thủ tục tố tụng; CDR, tương quan thời gian; vì sao IMEI quan trọng; tình huống trích từ vụ án đã công bố (đánh bạc online, lừa đảo
  "công an gọi điện"). KHÔNG dạy tự làm.
- **8 Tool "check số còn sống / định vị số" — sự thật** — HLR lookup là gì, ai dùng hợp pháp (lọc danh sách SMS); vì sao "nhập số ra vị trí"
  hầu hết là lừa đảo (link bẫy xin quyền vị trí, đoán theo đầu số); app theo dõi lén (stalkerware) và cách phát hiện trên máy mình.
- **9 Góc hacker & cách phòng** — SIM swap (vụ thật, cách phòng: không lộ CCCD, khoá SIM bằng PIN, bỏ OTP SMS), lỗ hổng SS7/Diameter (khái niệm +
  vụ 2017), IMSI catcher (khái niệm, cách 4G/5G giảm rủi ro), tin nhắn mạo danh brandname qua trạm giả (vụ ở VN), smishing.
- **10 Bảo mật & quyền riêng tư của chính bạn** — quyền vị trí của app, tắt định vị khi không cần, chế độ máy bay, Wi-Fi/Bluetooth quét ngầm,
  2FA bằng app/khoá cứng thay SMS, kiểm tra SIM đứng tên mình (tra cứu chính chủ của nhà mạng — chỉ số của bản thân).
- **11 ⭐ Chương bổ sung: kiến thức liên quan cần có** (theo ý user "1 chương riêng")
  - 11.1 Wi-Fi công cộng và router nhà: ai thấy gì (nối Ch.5).
  - 11.2 VPN, proxy, Tor: che IP tới đâu, KHÔNG che gì (vì sao tội phạm vẫn bị bắt qua dòng tiền, IMEI, sai sót).
  - 11.3 Tên miền, hosting, Cloudflare: tra WHOIS/DNS của một trang lừa đảo — đọc được gì (dữ liệu công khai).
  - 11.4 Dòng tiền: tài khoản ngân hàng, ví điện tử, tiền số — vì sao "follow the money" phá án nhiều nhất.
  - 11.5 Điều tra số (forensics) trên điện thoại: thu giữ, sao chép nguyên trạng, chuỗi bảo quản bằng chứng (khái niệm).
  - 11.6 OSINT có đạo đức: thông tin công khai, giới hạn pháp lý, không doxxing.
  - 11.7 Giải phẫu một vụ lừa đảo trọn vẹn (web cờ bạc giả) từ góc nạn nhân → điều tra → cách tự bảo vệ.
- **12 Dự án cuối khoá** — "Báo cáo điều tra một vụ giả lập": cho sẵn log máy chủ web lừa đảo + log nhà mạng GIẢ LẬP (dữ liệu tự sinh) ⇒
  người học tương quan IP/cổng/thời điểm → thuê bao giả → dòng thời gian → báo cáo kết luận. Nối Log A–Z Ch.14 (dòng thời gian).
- Mỗi chương: lab (trên máy của chính mình / dữ liệu giả lập) + quiz; mỗi bài có liên tưởng đời thường + tình huống thật + video YouTube ngoài.

## 2. Chống trùng
KHÔNG dạy lại: IP/NAT nền (Networking Ch.2 — chỉ nhắc + link), đọc log (Log A–Z), OTP/2FA chi tiết (Authentication — chỉ góc SIM).

## 3. Sản xuất (khi tới lượt)
Khuôn dây chuyền Java Core (`~/Documents/claude-scratch-ae6/agy-a-java-core-chuyen-sau/HUONG-DAN.txt`): Gemini soạn → máy kiểm → Claude soát
(đặc biệt soát ranh giới nội dung + số liệu kỹ thuật/pháp lý có nguồn) → ghép. Video: khuôn chuẩn, nhiều sơ đồ/mô phỏng sóng-trạm-định vị.
Khi bắt đầu: tạo `content/courses/mang-di-dong-dieu-tra-so.mjs` + đăng ký khoá + ảnh bìa (`scripts/course-cover-offline.mjs`) + xếp nhánh bao-mat.
