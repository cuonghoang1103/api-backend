/**
 * Điện tử, Lập trình nhúng & IoT chuyên sâu — khoá học CuongThai (Courses, GENERAL). KHUNG dựng 30/11/2026 theo yêu cầu người dùng
 * (rất thích IOT102, muốn học ĐẦY ĐỦ và sâu hơn giáo trình trường): chip được làm từ đâu và vì sao nó tính được ⇒ điện tử từ số 0
 * ⇒ linh kiện ⇒ bán dẫn ⇒ vi điều khiển (Arduino/AVR, ESP32, STM32) ⇒ C nhúng ⇒ cảm biến/cơ cấu chấp hành ⇒ bus truyền thông
 * ⇒ IoT cloud + bảo mật ⇒ thang dự án từ đèn giao thông tới xe tự lái mini, robot và hệ IoT có OTA.
 * Quan hệ với Academy IOT102 (/courses/internet-of-things): IOT102 = giáo trình trường (FLM 12400, Arduino UNO + Tinkercad);
 * khoá này = phần CHUYÊN SÂU — KHÔNG dạy lại bài IOT102 đã dạy kỹ, chỉ nhắc "↪ đã học ở IOT102 x.y" rồi đi sâu hơn.
 * Thực hành không cần phần cứng: Wokwi (Arduino UNO/ESP32/Pi Pico/STM32), Tinkercad Circuits, Falstad (mạch tương tự) — chỉ dẫn link,
 * KHÔNG yêu cầu tạo tài khoản; demo chạy thật trong bài = C trên máy tính (clang/gcc) + Node.js mô phỏng tín hiệu/vật lý.
 * Soạn bằng dây chuyền Gemini (scratchpad agy-a-nhung-iot-chuyen-sau/, như agy-a-web-security) ⇒ ghep.mjs ghép từng chương vào
 * nhung-iot-chuyen-sau/sNN-*.mjs + _da-soan.mjs. Khi soạn một chương: GIỮ NGUYÊN slug bài và title chương (seeder neo bằng chúng).
 * Ảnh bìa: chưa dựng (scripts/course-cover-offline.mjs --slug nhung-iot-chuyen-sau trước khi seed).
 */
import { khung } from './_chung/khung.mjs';
import { daSoan } from './nhung-iot-chuyen-sau/_da-soan.mjs';

export default {
  category: { slug: 'cs-fundamentals', name: 'Nền tảng khoa học máy tính', icon: 'Cpu', sortOrder: 9 },
  course: {
    slug: 'nhung-iot-chuyen-sau',
    title: 'Electronics, Embedded Programming & IoT — In Depth',
    level: 'BEGINNER',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    isFeatured: false,
    syncOrder: true,
    thumbnailUrl: 'https://media.cuongthai.com/images/course-covers/nhung-iot-chuyen-sau.png?v=1',
    shortDescription: 'How chips are made and why they compute, electronics from zero, semiconductors, MCUs (Arduino, ESP32, STM32), embedded C, sensors, buses, IoT cloud, security — then projects up to a self-driving mini car.|||Chip được làm thế nào và vì sao tính được, điện tử từ số 0, bán dẫn, vi điều khiển (Arduino, ESP32, STM32), C nhúng, cảm biến, bus, IoT cloud, bảo mật — rồi dự án tới ô tô tự lái mini.',
    description: 'Khoá chuyên sâu nối tiếp môn IOT102: bắt đầu từ câu hỏi "chip được làm từ đâu, làm thế nào, và vì sao nó làm được việc", rồi đi từ điện tử cơ bản ⇒ linh kiện ⇒ mạch ⇒ bán dẫn (diode, transistor, MOSFET, cổng logic) ⇒ bên trong vi điều khiển (thanh ghi, bộ nhớ, xung nhịp, nạp chương trình) ⇒ C nhúng chuyên nghiệp ⇒ GPIO/timer/ngắt/ADC/PWM ⇒ cảm biến và động cơ ⇒ UART/I2C/SPI/CAN ⇒ ESP32 + FreeRTOS + Wi-Fi/BLE ⇒ STM32 + HAL/thanh ghi + DMA + gỡ lỗi SWD ⇒ IoT cloud (MQTT, Node.js, PostgreSQL, dashboard) ⇒ bảo mật và độ tin cậy thiết bị ⇒ thang dự án: đèn giao thông, thang máy mini, nhà thông minh, trạm thời tiết, xe tránh vật cản, robot cân bằng, ô tô tự lái mini, hệ IoT có OTA. Thực hành được ngay cả khi chưa có phần cứng nhờ Wokwi, Tinkercad và Falstad.',
    whatYouLearn: 'Giải thích được chip được sản xuất thế nào (cát ⇒ wafer ⇒ quang khắc ⇒ đóng gói) và vì sao transistor ghép lại thành máy tính; tính và lắp mạch an toàn (Ohm, chia áp, điện trở hạn dòng, transistor làm công tắc, mức logic 3,3 V/5 V); đọc datasheet; lập trình vi điều khiển bằng C/C++ ở cả mức thư viện lẫn mức thanh ghi; dùng timer, ngắt, ADC, PWM, UART/I2C/SPI; điều khiển cảm biến, động cơ, relay; làm ESP32 kết nối Wi-Fi/BLE với FreeRTOS; viết STM32 với HAL và gỡ lỗi bằng SWD; đưa dữ liệu thiết bị lên cloud qua MQTT + Node.js + PostgreSQL; bảo mật thiết bị (TLS, OTA ký số, secure boot); và tự làm một chuỗi dự án từ đèn giao thông tới ô tô tự lái mini.',
    requirements: 'Không cần biết điện tử. Nên học trước (hoặc học song song) Academy IOT102 — Internet of Things và có nền C cơ bản (PRF192). Chưa có phần cứng vẫn học được bằng mô phỏng Wokwi/Tinkercad/Falstad trên trình duyệt; có phần cứng thì một bộ kit Arduino UNO + một board ESP32 là đủ cho phần lớn khoá.',
    documentsNote: 'Tài liệu chính: Arduino Docs (docs.arduino.cc) • ESP-IDF Programming Guide (Espressif) • STM32 reference manual + HAL (st.com) • Datasheet ATmega328P (Microchip) • Wokwi Docs • All About Circuits textbook • SparkFun Learn • MQTT.org • Making Embedded Systems (Elecia White) • The Art of Electronics (Horowitz & Hill).',
  },
  sections: daSoan(khung('emb', [
    ['Section 0 — From sand to a blinking LED', 'Mục 0 — Từ hạt cát tới đèn LED nhấp nháy', 'Chip được làm thế nào, vì sao nó tính được, và học khoá này thế nào khi chưa có phần cứng.', [
      ['bat-dau-tai-day', 'Start here (1/2) — What embedded systems and IoT are, and what this course makes you able to build', 'Bắt đầu tại đây (1/2) — Hệ thống nhúng và IoT là gì, học xong khoá này bạn làm được gì', 'Nhúng là gì + lịch sử (Intel 4004 năm 1971, Arduino 2005, ESP8266/ESP32) · Khác gì IOT102, lập trình web, PLC, embedded Linux · Nền cần trước (IOT102, PRF192) · Nghề nghiệp: firmware, IoT, automotive · Hệ thống thật dùng vi điều khiển (có nguồn) · Bản đồ học kèm khoá nào · Dự án xuyên suốt: thang dự án và đăng ký đề tài'],
      ['bat-dau-khi-khong-co', 'Start here (2/2) — Learning without hardware: Wokwi, Tinkercad, Falstad, and what kit to buy later', 'Bắt đầu tại đây (2/2) — Học khi chưa có phần cứng: Wokwi, Tinkercad, Falstad, và mua kit gì sau này', 'Mở Wokwi chạy Arduino UNO/ESP32 ngay trên trình duyệt · Tinkercad Circuits · Falstad cho mạch tương tự · Danh sách kit theo ngân sách · An toàn điện, pin LiPo, tĩnh điện · Lộ trình học'],
      ['chip-lam-the-nao', 'How a chip is made: sand, wafers, photolithography and packaging', 'Chip được làm thế nào: cát, wafer, quang khắc và đóng gói', 'Silic từ cát thạch anh · Thỏi đơn tinh thể và wafer · Quang khắc (DUV, EUV), khắc, pha tạp, kim loại hoá · Kiểm wafer, cắt die, đóng gói, kiểm thử · Nhà máy (fab) và chuỗi cung ứng toàn cầu · Vì sao chip đắt và khó làm'],
      ['vi-sao-chip-tinh-duoc', 'Why a chip can compute: switch, transistor, logic gate, adder, memory, CPU', 'Vì sao chip tính được: công tắc, transistor, cổng logic, bộ cộng, bộ nhớ, CPU', 'Công tắc điều khiển bằng điện · Transistor MOSFET là công tắc · Cổng NOT/NAND/NOR từ transistor · Bộ cộng nhị phân · Flip-flop nhớ một bit · CPU nhận lệnh và chạy từng nhịp xung'],
      ['ban-do-chip', 'The chip landscape: MCU, MPU, SoC, FPGA — Arduino, ESP32, STM32, Raspberry Pi', 'Bản đồ chip: MCU, MPU, SoC, FPGA — Arduino, ESP32, STM32, Raspberry Pi', 'Vi điều khiển khác vi xử lý thế nào · AVR, Xtensa/RISC-V, ARM Cortex-M · Khi nào chọn board nào · Raspberry Pi chạy Linux khác gì ESP32'],
    ]],
    ['Chapter 1 — Electricity from zero', 'Chương 1 — Điện từ số 0', 'Điện áp, dòng điện, điện trở, công suất và đo đạc an toàn.', [
      ['dien-ap-dong-dien', 'Voltage, current and resistance, pictured as water', 'Điện áp, dòng điện, điện trở — hình dung bằng dòng nước', 'Electron và dòng điện · Điện áp là chênh lệch · Mạch kín, mạch hở, chập mạch · Chiều dòng điện quy ước'],
      ['dinh-luat-ohm', 'Ohm’s law and power: why components burn', 'Định luật Ohm và công suất: vì sao linh kiện cháy', 'V = I × R · P = V × I · Công suất định mức của điện trở · Tính nhanh trong đầu'],
      ['noi-tiep-song-song', 'Series, parallel and the voltage divider', 'Nối tiếp, song song và cầu chia áp', 'Định luật Kirchhoff · Điện trở tương đương · Cầu chia áp và tải làm lệch · Đo pin bằng chia áp'],
      ['nguon-dien', 'Power sources: batteries, USB, regulators and common ground', 'Nguồn điện: pin, USB, ổn áp và mass chung', 'Pin, dung lượng mAh · Ổn áp tuyến tính và buck · Vì sao phải nối mass chung · Cấp nguồn cho động cơ riêng'],
      ['do-dac', 'Measuring safely: the multimeter and what it tells you', 'Đo đạc an toàn: đồng hồ vạn năng nói gì', 'Đo áp, dòng, điện trở, thông mạch · Lỗi đo dòng làm chập · Điện lưới 220 V: không đụng'],
    ]],
    ['Chapter 2 — Components', 'Chương 2 — Linh kiện', 'Đọc hiểu, chọn và tính từng loại linh kiện trong kit.', [
      ['dien-tro', 'Resistors: colour codes, tolerance, power rating', 'Điện trở: vạch màu, sai số, công suất', 'Đọc vạch màu và mã SMD · Dãy E12 · Chọn công suất · Biến trở và chiết áp'],
      ['tu-dien', 'Capacitors: charging curves, filtering, decoupling', 'Tụ điện: đường nạp xả, lọc nguồn, tụ bypass', 'Hằng số thời gian RC · Tụ gốm, tụ hoá, cực tính · Tụ 100 nF cạnh chân nguồn chip · Lọc nhiễu nút bấm'],
      ['cuon-cam-relay', 'Inductors, relays and flyback diodes', 'Cuộn cảm, relay và diode dập xung', 'Cuộn cảm chống đổi dòng · Relay đóng tải lớn · Xung ngược khi ngắt cuộn dây · Diode bảo vệ'],
      ['diode-led', 'Diodes and LEDs: one-way valves and current-limiting resistors', 'Diode và LED: van một chiều và điện trở hạn dòng', 'Điện áp thuận · Tính điện trở cho LED · LED RGB anode/cathode chung · Diode chống cắm ngược nguồn'],
      ['datasheet', 'Reading a datasheet without fear', 'Đọc datasheet không còn sợ', 'Trang đầu, bảng thông số tuyệt đối tối đa · Sơ đồ chân · Đồ thị đặc tính · Mạch ứng dụng mẫu'],
    ]],
    ['Chapter 3 — Semiconductors', 'Chương 3 — Bán dẫn', 'Từ silic pha tạp tới transistor, MOSFET và cổng logic.', [
      ['silic-pha-tap', 'Silicon, doping, n-type and p-type', 'Silic, pha tạp, bán dẫn loại n và loại p', 'Vì sao silic · Electron và lỗ trống · Pha tạp phốt pho, bo · Vùng nghèo'],
      ['tiep-giap-pn', 'The PN junction: how a diode really works', 'Tiếp giáp PN: diode hoạt động thật ra thế nào', 'Phân cực thuận/ngược · Điện áp ngưỡng · LED phát sáng vì sao · Pin mặt trời'],
      ['bjt-cong-tac', 'The BJT transistor as a switch', 'Transistor BJT làm công tắc', 'NPN/PNP · Dòng nền điều khiển dòng góp · Tính điện trở nền · Bão hoà'],
      ['mosfet', 'MOSFETs: switching motors and LED strips from a 3.3 V pin', 'MOSFET: đóng ngắt động cơ, dải LED từ chân 3,3 V', 'Cổng cách điện · Logic-level MOSFET · Low-side switch · Tản nhiệt và Rds(on)'],
      ['cong-logic-cmos', 'CMOS logic gates built from MOSFETs', 'Cổng logic CMOS dựng từ MOSFET', 'Cổng NOT CMOS · NAND là cổng vạn năng · Mức logic và ngưỡng · Vì sao CMOS ít tốn điện'],
      ['op-amp-adc', 'Op-amps and converters: the bridge to the analog world', 'Op-amp và bộ chuyển đổi: cây cầu sang thế giới tương tự', 'Khuếch đại tín hiệu cảm biến · So sánh điện áp · ADC xấp xỉ liên tiếp · DAC'],
    ]],
    ['Chapter 4 — Reading and building circuits', 'Chương 4 — Đọc và lắp mạch', 'Sơ đồ nguyên lý, breadboard, mô phỏng, mức logic và PCB.', [
      ['so-do-nguyen-ly', 'Schematics: symbols and how to read them', 'Sơ đồ nguyên lý: ký hiệu và cách đọc', 'Ký hiệu linh kiện · Nhãn lưới, mass, nguồn · Đọc mạch một board Arduino thật'],
      ['breadboard-han', 'Breadboard, jumper wires and soldering', 'Breadboard, dây cắm và hàn mạch', 'Hàng nối bên trong breadboard · Lỗi cắm hay gặp · Hàn chân, mối hàn tốt/xấu · An toàn mỏ hàn'],
      ['mo-phong-mach', 'Simulating before building: Falstad, Tinkercad, Wokwi', 'Mô phỏng trước khi lắp: Falstad, Tinkercad, Wokwi', 'Falstad cho dòng/áp · Tinkercad lắp Arduino · Wokwi chạy firmware thật · Giới hạn của mô phỏng'],
      ['muc-logic', 'Logic levels: 5 V vs 3.3 V, pull-ups and level shifting', 'Mức logic: 5 V và 3,3 V, điện trở kéo và chuyển mức', 'Ngưỡng HIGH/LOW · Chân thả nổi · Pull-up/pull-down · Nối ESP32 với module 5 V'],
      ['pcb-kicad', 'From breadboard to PCB with KiCad', 'Từ breadboard tới mạch in PCB với KiCad', 'Vẽ sơ đồ, gán footprint · Đi dây, mặt phẳng mass · Kiểm DRC · Đặt làm mạch'],
    ]],
    ['Chapter 5 — Inside a microcontroller', 'Chương 5 — Bên trong vi điều khiển', 'CPU, bộ nhớ, ngoại vi, thanh ghi và đường đi của chương trình vào chip.', [
      ['cau-truc-mcu', 'Anatomy of an MCU: core, Flash, SRAM, peripherals, clock', 'Giải phẫu vi điều khiển: lõi, Flash, SRAM, ngoại vi, xung nhịp', 'Kiến trúc Harvard · Bus nội bộ · Ngoại vi tích hợp · Nguồn xung nhịp và thạch anh'],
      ['thanh-ghi', 'Registers and memory-mapped I/O', 'Thanh ghi và vào/ra ánh xạ bộ nhớ', 'Một địa chỉ = một nhóm chân · DDR/PORT/PIN trên AVR · Đọc bảng thanh ghi trong datasheet'],
      ['nhi-phan-bit', 'Binary, hex and bit masks in C', 'Nhị phân, hex và mặt nạ bit trong C', 'Đổi cơ số · Toán tử & | ^ ~ << >> · Bật/tắt/đảo một bit · Đọc một trường bit'],
      ['build-nap', 'From source to silicon: compile, link, flash, bootloader', 'Từ mã nguồn tới silic: biên dịch, liên kết, nạp, bootloader', 'Trình biên dịch chéo · Tệp ELF/HEX/BIN · Bootloader và ISP/SWD · Đọc kích thước Flash/RAM'],
      ['khoi-dong', 'What happens at power-on: reset vector to loop()', 'Chuyện gì xảy ra khi cấp điện: từ vector reset tới loop()', 'Reset, vector ngắt · Khởi tạo .data/.bss · main() ẩn của Arduino · Brown-out'],
    ]],
    ['Chapter 6 — Embedded C and C++', 'Chương 6 — C và C++ cho nhúng', 'Viết firmware đúng, gọn, an toàn bộ nhớ và kiểm thử được.', [
      ['c-cho-nhung', 'C for embedded: stdint, volatile, const, static', 'C cho nhúng: stdint, volatile, const, static', 'Kiểu cố định độ rộng · volatile và tối ưu hoá · const vào Flash · static trong hàm và tệp'],
      ['thanh-ghi-truc-tiep', 'Driving pins through registers instead of digitalWrite', 'Điều khiển chân bằng thanh ghi thay cho digitalWrite', 'So tốc độ · Mã khó đọc hơn thế nào · Viết lớp bọc mỏng · Khi nào đáng làm'],
      ['bo-nho-han-che', 'Living in 2 KB of RAM: stack, heap, String, PROGMEM', 'Sống trong 2 KB RAM: stack, heap, String, PROGMEM', 'Bản đồ RAM · Phân mảnh heap do String · Chuỗi trong Flash · Đo RAM còn trống'],
      ['may-trang-thai', 'State machines: the backbone of every firmware', 'Máy trạng thái: xương sống của mọi firmware', 'Trạng thái, sự kiện, chuyển trạng thái · switch-case và bảng · Không dùng delay · Vẽ sơ đồ trạng thái'],
      ['cau-truc-du-an', 'Structuring a firmware project with PlatformIO', 'Tổ chức dự án firmware với PlatformIO', 'Chia module, tệp .h/.c · Lớp HAL · platformio.ini · Thư viện và phiên bản'],
      ['kiem-thu-firmware', 'Testing firmware on your laptop', 'Kiểm thử firmware trên máy tính', 'Tách logic khỏi phần cứng · Unit test chạy native · Giả lập phần cứng · CI cho firmware'],
    ]],
    ['Chapter 7 — Timers, interrupts and low power', 'Chương 7 — Timer, ngắt và tiết kiệm điện', 'Làm đúng nhịp, phản ứng tức thì và chạy pin nhiều tháng.', [
      ['gpio-dien', 'GPIO electrically: source, sink and current limits', 'GPIO về mặt điện: cấp dòng, hút dòng và giới hạn', 'Dòng tối đa mỗi chân và cả chip · Kéo tải qua transistor · Chân open-drain'],
      ['timer-pwm', 'Hardware timers and PWM', 'Timer phần cứng và PWM', 'Bộ đếm, prescaler, so sánh · Tần số và độ rộng xung · PWM cho servo, động cơ, LED'],
      ['ngat-isr', 'Interrupts done right: ISR, volatile, critical sections', 'Ngắt làm cho đúng: ISR, volatile, vùng găng', 'ISR ngắn · Biến dùng chung và volatile · Tắt ngắt tạm thời · Lỗi đua dữ liệu'],
      ['watchdog', 'Watchdog timers and recovering from hangs', 'Watchdog và tự hồi phục khi treo', 'Watchdog là gì · Cho chó ăn đúng chỗ · Lưu lý do reset'],
      ['tiet-kiem-dien', 'Sleep modes and battery life', 'Chế độ ngủ và tuổi thọ pin', 'Dòng tiêu thụ từng chế độ · Thức dậy bằng ngắt/timer · Tính tuổi thọ pin · Deep sleep ESP32'],
    ]],
    ['Chapter 8 — The analog world', 'Chương 8 — Thế giới tương tự', 'ADC, lấy mẫu, lọc số, hiệu chuẩn và DAC.', [
      ['adc-sau', 'ADC in depth: resolution, reference, sampling', 'ADC chuyên sâu: độ phân giải, điện áp tham chiếu, lấy mẫu', 'Lượng tử hoá · Vref và sai số · Tần số lấy mẫu, Nyquist · ADC của ESP32 phi tuyến'],
      ['loc-so', 'Digital filtering: moving average, EMA, median', 'Lọc số: trung bình trượt, EMA, trung vị', 'Nhiễu từ đâu ra · Bộ đệm vòng · EMA một dòng code · Lọc trung vị chống gai'],
      ['hieu-chuan', 'Calibrating sensors', 'Hiệu chuẩn cảm biến', 'Bù lệch và hệ số · Hiệu chuẩn hai điểm · Lưu hệ số vào bộ nhớ'],
      ['dac-pwm-rc', 'Making analog outputs: DAC and PWM + RC filter', 'Tạo ngõ ra tương tự: DAC và PWM + bộ lọc RC', 'DAC thật trên ESP32 · PWM qua lọc RC thành điện áp · Gợn sóng'],
    ]],
    ['Chapter 9 — Sensors and actuators', 'Chương 9 — Cảm biến và cơ cấu chấp hành', 'Đo môi trường, chuyển động, khoảng cách và điều khiển động cơ, relay, màn hình.', [
      ['cam-bien-moi-truong', 'Environment sensors: DHT22, BME280, light, gas', 'Cảm biến môi trường: DHT22, BME280, ánh sáng, khí', 'Nhiệt độ, độ ẩm, áp suất · Độ chính xác so với độ phân giải · Thời gian làm nóng cảm biến khí'],
      ['cam-bien-chuyen-dong', 'Motion and orientation: PIR, accelerometer, gyroscope (MPU-6050)', 'Chuyển động và hướng: PIR, gia tốc kế, con quay (MPU-6050)', 'PIR phát hiện người · IMU 6 trục · Trôi của con quay · Bộ lọc bù'],
      ['do-khoang-cach', 'Distance: ultrasonic, infrared, time-of-flight', 'Đo khoảng cách: siêu âm, hồng ngoại, time-of-flight', 'HC-SR04 sâu hơn · Cảm biến ToF VL53L0X · So sánh và chọn'],
      ['dong-co-dc', 'DC motors and H-bridges', 'Động cơ DC và mạch cầu H', 'Đảo chiều bằng cầu H · Driver TB6612/L298N · PWM điều tốc · Dòng khởi động'],
      ['servo-stepper', 'Servos and stepper motors', 'Servo và động cơ bước', 'Servo vị trí và servo quay liên tục · Bước, vi bước · Driver A4988 · Chọn nguồn'],
      ['tai-lon-hien-thi', 'Switching big loads and showing data: relays, SSR, OLED', 'Đóng tải lớn và hiển thị: relay, SSR, OLED', 'Relay cách ly · Tải 220 V và an toàn · Màn OLED SSD1306 · Còi buzzer'],
    ]],
    ['Chapter 10 — Communication buses', 'Chương 10 — Bus truyền thông', 'UART, I2C, SPI, 1-Wire và CAN — thấy từng bit trên dây.', [
      ['uart-sau', 'UART in depth: baud, frames, RS-485', 'UART chuyên sâu: baud, khung, RS-485', 'Start/stop bit, parity · Sai lệch baud · Bộ đệm và mất dữ liệu · RS-485 đi xa'],
      ['i2c', 'I2C: addresses, ACK, pull-ups and bus scanning', 'I2C: địa chỉ, ACK, điện trở kéo và quét bus', 'Hai dây SDA/SCL · Khung START–địa chỉ–ACK–STOP · Trùng địa chỉ · Bus treo'],
      ['spi', 'SPI: modes, chip select and speed', 'SPI: chế độ, chọn chip và tốc độ', 'MOSI/MISO/SCK/CS · CPOL/CPHA · Nhiều thiết bị · Thẻ SD, màn hình'],
      ['logic-analyzer', 'Seeing signals: logic analyzers and oscilloscopes', 'Nhìn thấy tín hiệu: logic analyzer và máy hiện sóng', 'Logic analyzer giá rẻ + PulseView · Giải mã giao thức · Khi nào cần máy hiện sóng'],
      ['can-1wire', 'CAN bus and 1-Wire: how cars and thermometers talk', 'CAN bus và 1-Wire: ô tô và nhiệt kế nói chuyện thế nào', 'CAN vi sai, ưu tiên theo ID · Ô tô và OBD-II · DS18B20 trên 1-Wire'],
    ]],
    ['Chapter 11 — ESP32 and wireless', 'Chương 11 — ESP32 và kết nối không dây', 'Wi-Fi, BLE, FreeRTOS, OTA và deep sleep trên ESP32.', [
      ['esp32-tong-quan', 'ESP32 family: cores, pins to avoid, Arduino vs ESP-IDF', 'Họ ESP32: lõi, chân nên tránh, Arduino hay ESP-IDF', 'ESP32, S3, C3 · Chân strapping và chân chỉ vào · Hai cách lập trình · Nguồn và dòng đỉnh Wi-Fi'],
      ['wifi-http', 'Wi-Fi station and access point, HTTP client and server', 'Wi-Fi station và access point, HTTP client và server', 'Kết nối và tự nối lại · Web server điều khiển LED · Gọi API · Lưu cấu hình Wi-Fi'],
      ['ble', 'Bluetooth Low Energy: services and characteristics', 'Bluetooth Low Energy: service và characteristic', 'GATT · Quảng bá · Điện thoại đọc cảm biến · BLE so với Wi-Fi'],
      ['freertos', 'FreeRTOS: tasks, queues, semaphores', 'FreeRTOS: task, queue, semaphore', 'Vì sao cần RTOS · Hai lõi, độ ưu tiên · Truyền dữ liệu giữa task · Deadlock'],
      ['ota', 'Over-the-air updates', 'Cập nhật firmware qua mạng (OTA)', 'Phân vùng OTA · Quay lại bản cũ khi lỗi · Kiểm phiên bản'],
    ]],
    ['Chapter 12 — STM32 and professional embedded', 'Chương 12 — STM32 và nhúng chuyên nghiệp', 'ARM Cortex-M, HAL và thanh ghi, clock tree, DMA, gỡ lỗi SWD.', [
      ['stm32-cortex-m', 'STM32 and ARM Cortex-M: why industry uses them', 'STM32 và ARM Cortex-M: vì sao công nghiệp dùng', 'Họ F0/F1/F4/G0 · Board Blue Pill, Nucleo · NVIC · So với AVR và ESP32'],
      ['cubeide-hal', 'STM32CubeIDE and HAL vs bare registers (CMSIS)', 'STM32CubeIDE và HAL so với thanh ghi trần (CMSIS)', 'Sinh mã bằng CubeMX · Blink bằng HAL · Blink bằng thanh ghi · Đánh đổi'],
      ['clock-tree', 'The clock tree and peripheral clocks', 'Cây xung nhịp và bật clock ngoại vi', 'HSI/HSE/PLL · Quên bật clock = ngoại vi chết · Tính tần số'],
      ['dma', 'DMA: moving data without the CPU', 'DMA: chuyển dữ liệu không cần CPU', 'ADC + DMA · UART + DMA · Bộ đệm đôi'],
      ['go-loi-swd', 'Debugging with SWD: breakpoints, watch, GDB', 'Gỡ lỗi bằng SWD: breakpoint, theo dõi biến, GDB', 'ST-Link · Breakpoint và từng bước · HardFault và cách đọc · Gỡ lỗi trên Wokwi'],
    ]],
    ['Chapter 13 — IoT cloud', 'Chương 13 — IoT cloud', 'Đưa dữ liệu thiết bị lên server, lưu, vẽ biểu đồ và điều khiển ngược lại.', [
      ['mqtt', 'MQTT: broker, topics, QoS, retained, last will', 'MQTT: broker, topic, QoS, retained, last will', 'Mô hình publish/subscribe · Đặt tên topic · QoS 0/1/2 · Thiết bị mất kết nối'],
      ['backend-node', 'A Node.js backend for devices', 'Backend Node.js cho thiết bị', 'Nhận MQTT, kiểm dữ liệu · Lưu vào PostgreSQL · API điều khiển thiết bị'],
      ['du-lieu-chuoi-thoi-gian', 'Time-series data and dashboards', 'Dữ liệu chuỗi thời gian và dashboard', 'Bảng đo theo thời gian · Gộp theo phút/giờ · Grafana/Node-RED · Cảnh báo'],
      ['http-mqtt-coap', 'HTTP vs MQTT vs CoAP vs LoRaWAN: choosing a protocol', 'HTTP, MQTT, CoAP hay LoRaWAN: chọn giao thức', 'Kích thước gói và điện năng · Tầm xa · Bảng chọn theo bài toán'],
      ['home-assistant', 'Home Assistant and existing ecosystems', 'Home Assistant và hệ sinh thái có sẵn', 'ESPHome · Tích hợp MQTT · Khi nào tự viết, khi nào dùng sẵn'],
    ]],
    ['Chapter 14 — IoT security and reliability', 'Chương 14 — Bảo mật và độ tin cậy thiết bị IoT', 'Thiết bị bị tấn công thế nào và làm sao để nó chạy bền nhiều năm.', [
      ['be-mat-tan-cong', 'The device attack surface: open UART, firmware dumps, default passwords', 'Bề mặt tấn công thiết bị: UART bỏ ngỏ, đọc trộm firmware, mật khẩu mặc định', 'Mirai 2016 · Cổng gỡ lỗi để mở · Khoá bí mật trong firmware · Phòng thế nào'],
      ['tls-thiet-bi', 'TLS and certificates on a microcontroller', 'TLS và chứng chỉ trên vi điều khiển', 'MQTT qua TLS · Ghim chứng chỉ · Đồng hồ thời gian thực và hạn chứng chỉ'],
      ['secure-boot', 'Secure boot, flash encryption and signed OTA', 'Secure boot, mã hoá flash và OTA có chữ ký', 'Chuỗi tin cậy · eFuse trên ESP32 · Ký firmware · Không thể quay lại'],
      ['do-tin-cay', 'Reliability in the field: brown-out, watchdog, remote logs', 'Độ tin cậy ngoài hiện trường: sụt áp, watchdog, log từ xa', 'Thiết bị chạy nhiều năm · Lưu sự cố · Gửi log tối thiểu · Thử nghiệm dài ngày'],
    ]],
    ['Chapter 15 — Project ladder I: from basic to intermediate', 'Chương 15 — Thang dự án I: từ cơ bản tới trung bình', 'Đèn giao thông, thang máy mini, khoá cửa, trạm thời tiết, nhà thông minh.', [
      ['den-giao-thong', 'Traffic light with a pedestrian button (state machine)', 'Đèn giao thông có nút người đi bộ (máy trạng thái)', 'Đặc tả · Sơ đồ trạng thái · millis không delay · Kiểm thử từng trạng thái · Chạy trên Wokwi'],
      ['thang-may-mini', 'Mini elevator: request queue, stepper, limit switches', 'Thang máy mini: hàng đợi yêu cầu, động cơ bước, công tắc hành trình', 'Thuật toán gọi tầng · An toàn cửa · Động cơ bước · Hiển thị tầng'],
      ['khoa-cua', 'Smart door lock: keypad, RFID and EEPROM', 'Khoá cửa thông minh: keypad, RFID và EEPROM', 'Lưu mã trong EEPROM · Thẻ RFID RC522 · Chống dò mã · Servo/khoá điện'],
      ['tram-thoi-tiet', 'Weather station: BME280, OLED, MQTT, chart on the web', 'Trạm thời tiết: BME280, OLED, MQTT, biểu đồ trên web', 'Đọc cảm biến định kỳ · Gửi MQTT · Lưu và vẽ biểu đồ · Chạy pin'],
      ['nha-thong-minh', 'Smart home: ESP32, relays, MQTT and a dashboard', 'Nhà thông minh: ESP32, relay, MQTT và dashboard', 'Đèn, quạt, cảm biến cửa · Lịch hẹn giờ · Điều khiển từ điện thoại · Bảo mật'],
    ]],
    ['Chapter 16 — Project ladder II: robots and self-driving mini cars', 'Chương 16 — Thang dự án II: robot và ô tô tự lái mini', 'PID, xe dò line, xe tránh vật cản, robot cân bằng, xe tự lái có camera, hệ IoT có OTA.', [
      ['pid', 'PID control from zero, seen in a simulation', 'Điều khiển PID từ số 0, thấy trong mô phỏng', 'P, I, D bằng ví dụ đời thường · Mô phỏng chỉnh hệ số · Tích phân bão hoà · Áp vào động cơ'],
      ['xe-do-line', 'Line-following car', 'Xe dò line', 'Mảng cảm biến hồng ngoại · Tính sai lệch · PID lái · Tối ưu tốc độ'],
      ['xe-tranh-vat-can', 'Obstacle-avoiding car', 'Xe tránh vật cản', 'Siêu âm trên servo quét · Máy trạng thái né · Hai động cơ qua cầu H'],
      ['robot-can-bang', 'Two-wheel self-balancing robot', 'Robot hai bánh tự cân bằng', 'IMU + bộ lọc bù · PID góc nghiêng · Điều chỉnh thực tế'],
      ['xe-tu-lai-camera', 'Self-driving mini car with a camera: ESP32-CAM / Raspberry Pi + vision', 'Ô tô tự lái mini có camera: ESP32-CAM / Raspberry Pi + thị giác máy', 'Ảnh ⇒ làn đường · OpenCV nhập môn · TinyML trên vi điều khiển · Giới hạn an toàn'],
      ['he-iot-day-du', 'Capstone: a fleet of devices with OTA, cloud and security', 'Dự án cuối khoá: đội thiết bị có OTA, cloud và bảo mật', 'Cấp phát thiết bị · OTA ký số · Dashboard · Báo cáo và bảo vệ dự án'],
    ]],
    ['Chapter 17 — Careers and next steps', 'Chương 17 — Nghề nghiệp và bước tiếp theo', 'Nghề nhúng/IoT, embedded Linux, edge AI và phỏng vấn.', [
      ['nghe-nhung', 'Embedded and IoT careers: firmware, automotive, IoT platform', 'Nghề nhúng và IoT: firmware, ô tô, nền tảng IoT', 'Các vị trí và kỹ năng · Ô tô: AUTOSAR, MISRA C nhập môn · Hồ sơ dự án nhúng'],
      ['embedded-linux', 'Embedded Linux: Raspberry Pi, device tree, Yocto at a glance', 'Embedded Linux: Raspberry Pi, device tree, Yocto sơ lược', 'Khi nào cần Linux · GPIO trên Linux · Buildroot/Yocto là gì'],
      ['edge-ai', 'Edge AI and TinyML', 'AI ở biên và TinyML', 'Mô hình nhỏ trên chip · Nhận dạng âm thanh/cử chỉ · Giới hạn bộ nhớ'],
      ['phong-van-nhung', 'Embedded interview questions', 'Câu hỏi phỏng vấn nhúng', 'volatile, ngắt, endian, bit · Thiết kế một hệ thống nhỏ · Gỡ lỗi phần cứng'],
    ]],
  ])),
};
