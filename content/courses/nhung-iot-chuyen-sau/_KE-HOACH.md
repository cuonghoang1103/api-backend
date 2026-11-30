# Kế hoạch — IOT102 đầy đủ + khoá chuyên sâu `nhung-iot-chuyen-sau` (30/11/2026)

## 1. Đối chiếu Academy IOT102 (`content/academy/IOT102.mjs`, 44 bài) với khung FLM (syllabus 12400, 60 buổi, 13 CLO)
Cách đo: map 60 buổi FLM ⇒ bài; grep từ khoá trong nội dung bài (30/11). Phủ tốt: buổi 1–9, 12–14, 16–17, 20–23, 28, 30, 32–33, 38–41, 44–45, 48–51, 55.

**THIẾU hẳn (cần bài mới):**
| FLM | Nội dung | Ghi chú |
|---|---|---|
| B10–11 Programming IoT (slide 6) | thiết bị hạn chế nguồn/tính toán/bộ nhớ, bảng ngôn ngữ IoT, dữ liệu số, converged networks, **Big Data 4V**, real-time vs historic | không bài nào nhắc 4V/big data — CLO1, ra đề FE |
| B26–27 Presentation (10%) | thuyết trình nhóm theo Group Presentation Guide (CLO1+5) | chỉ có ở bài điều kiện qua môn |
| B31/37/43/53 Advanced Labs related to Final Project | lab KIT nâng cao: DHT11/22, relay, PIR, buzzer, ESP8266 Wi-Fi, HC-05… | chỉ được nhắc tên, không có lab |
| B42 ASCII Table | ví dụ ASCIITable (Serial in bảng mã, dec/hex/oct/bin) | 0 bài |
| Mục 0 "Bắt đầu tại đây" 6 ý + dự án xuyên suốt + "🛠 Mốc dự án" cuối chương | chuẩn chung mọi khoá | web chưa có |

**THIẾU một phần (bổ sung vào bài sẵn có):**
- 4.1 `iot102-digital-io`: thiếu lab DigitalReadSerial (B29) — bài không dùng Serial lần nào.
- 5.1 `iot102-analog-io`: thiếu lab AnalogInOutSerial (B15) — không in Serial.
- 1.3 `iot102-ung-dung`: thiếu case study của slide 1b (Barcelona, cầu Sydney, trang trại bò sữa, foot drop…).
- 7.2 `iot102-mang-iot`: thiếu DNS (slide 4); 7.3 `iot102-serial-sau`: thiếu `Serial.available()`/Serial Input (B48) ở mức mã.
- 2.1/2.2: thiếu shield/module (slide 1c #1–13), FTDI/USB-serial (slide 1c #14–23); 7.1: thiếu SoftwareSerial (slide 1c #27).
- 6.6 `iot102-hien-thi`: ma trận 8x8 (B55) mới chạm sơ (2 lần nhắc).
- 11.x: thiếu business plan/USP (slide 12), chuẩn bị báo cáo cuối (B54), rubric On-going 1/2 (B46–47, B56–57).
- Progress test 1/2 (B34, B52): có 4 quiz nhưng chưa gắn nhãn/đúng phạm vi PT1 (CLO5–9) và PT2 (CLO1–13).
- Lab chương có rubric: chưa chương nào có.
Video: theo `~/vbg-dp/KE-HOACH-IOT102.md` (máy nhà) — còn chưa soạn: 6-3, 6-4, 6-5, 11-3, A-1 + mọi bài mới ở trên.

## 2. Khoá chuyên sâu `nhung-iot-chuyen-sau` (content/courses/nhung-iot-chuyen-sau.mjs, prefix `emb`)
Mục 0 + 17 chương, 91 bài khung (+ 1 lab + 1 quiz mỗi chương do dây chuyền thêm ⇒ 127 mục). IOT102 = giáo trình trường; khoá này KHÔNG dạy lại, chỉ "↪ đã học ở IOT102 x.y" rồi đi sâu.
Mục 0 từ cát tới LED (bắt đầu 1/2–2/2, chip được làm thế nào, vì sao chip tính được, bản đồ MCU/MPU/SoC/FPGA) · 1 Điện từ số 0 · 2 Linh kiện · 3 Bán dẫn ·
4 Đọc & lắp mạch (Falstad/Tinkercad/Wokwi, mức logic, KiCad) · 5 Bên trong vi điều khiển · 6 C/C++ nhúng · 7 Timer, ngắt, tiết kiệm điện · 8 Thế giới tương tự ·
9 Cảm biến & cơ cấu chấp hành · 10 Bus (UART/I2C/SPI/CAN/1-Wire) · 11 ESP32 + FreeRTOS + Wi-Fi/BLE/OTA · 12 STM32 (HAL/CMSIS, clock tree, DMA, SWD) ·
13 IoT cloud (MQTT, Node.js + PostgreSQL, dashboard) · 14 Bảo mật & độ tin cậy thiết bị · 15–16 Thang dự án · 17 Nghề & bước tiếp.

**Thang dự án (xuyên suốt khoá, mỗi chương có "🛠 Mốc dự án"):**
1 đèn giao thông có nút người đi bộ (FSM, millis) → 2 thang máy mini (hàng đợi gọi tầng, động cơ bước, công tắc hành trình) → 3 khoá cửa keypad/RFID + EEPROM →
4 trạm thời tiết BME280 + OLED + MQTT + biểu đồ web → 5 nhà thông minh ESP32 + relay + dashboard → 6 xe dò line PID → 7 xe tránh vật cản →
8 robot hai bánh tự cân bằng (IMU + bộ lọc bù + PID) → 9 ô tô tự lái mini có camera (ESP32-CAM/Raspberry Pi + OpenCV/TinyML) → 10 đội thiết bị IoT có OTA ký số + cloud + bảo mật.
Mọi dự án chạy được trên Wokwi trước khi có phần cứng (trừ phần camera).

## 3. Sản xuất nội dung
Dây chuyền Gemini: scratchpad phiên `agy-a-nhung-iot-chuyen-sau/` (HUONG-DAN.txt). Soạn Gemini 4 Neon ⇒ kiem.mjs ⇒ soát agy claude-sonnet-5-5-high ⇒ sửa ⇒ ghep.mjs.
Ảnh AI: chỗ giữ `<!--ANH:ai-emb-…-->` + prompt gom vào `scripts/hinh/ai/nhung-iot.json` (anh-repo.mjs) ⇒ `npx tsx scripts/hinh/ve-ai.mts --nhom nhung-iot` ⇒ ghép lại.
Trước seed: ảnh bìa (`scripts/course-cover-offline.mjs`), link từ IOT102 A.1 đã thêm (404 tới khi khoá được seed).
