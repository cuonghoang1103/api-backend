#!/usr/bin/env node
/**
 * MCP (stdio) của Trợ lý AI trong CT Lồng Tiếng. Chạy bằng chính Electron (ELECTRON_RUN_AS_NODE=1), do `claude -p`
 * khởi động theo --mcp-config mà app sinh ra. Không tự làm gì: mỗi lời gọi công cụ được chuyển về app qua cầu HTTP
 * cục bộ (127.0.0.1 + khoá ngẫu nhiên của phiên) ⇒ app chạy đúng LỚP LỆNH của trình dựng (⌘Z được).
 * Không phụ thuộc thư viện ngoài — JSON-RPC 2.0 tách dòng.
 */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// Trong app (Trợ lý): app truyền thẳng CTLT_CAU + CTLT_KHOA. NGOÀI app (Claude Code ở terminal, "Kết nối Claude Code"
// trong Cài đặt): đọc {url, khoa} từ tệp cầu mà app ghi lúc chạy (CTLT_CAU_TEP) — đọc lại ở MỖI lời gọi nên app khởi
// động lại (cổng/khoá mới) vẫn nối được, và khoá không nằm trong cấu hình của claude.
const CAU_ENV = process.env.CTLT_CAU || '';
const KHOA_ENV = process.env.CTLT_KHOA || '';
const NGOAI = !CAU_ENV;
const TEP_CAU = process.env.CTLT_CAU_TEP || path.join(
  process.platform === 'darwin' ? path.join(os.homedir(), 'Library', 'Application Support')
    : process.platform === 'win32' ? (process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'))
      : (process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config')),
  'ct-long-tieng', 'mcp-ngoai', 'cau.json');
const CHUA_MO_APP = 'App CT Studio (CT Lồng Tiếng) chưa mở, hoặc chưa bật "Kết nối Claude Code" trong Cài đặt của app. Hãy mở app CT Studio, rồi gọi danh_sach_muc và mo_du_an { id } (hoặc tự mở một dự án trong app).';

function docCau() {
  if (!NGOAI) return { url: CAU_ENV, khoa: KHOA_ENV };
  try {
    const o = JSON.parse(fs.readFileSync(TEP_CAU, 'utf8'));
    return o && typeof o.url === 'string' && typeof o.khoa === 'string' ? { url: o.url, khoa: o.khoa } : null;
  } catch { return null; }
}

const CONG_CU = [
  {
    name: 'doc_du_an',
    description: 'Đọc trạng thái dự án dựng đang mở: độ dài, khung xuất, đầu phát, chuỗi clip (id, khúc nguồn, tốc độ, chuyển cảnh), lớp phủ (id, loại, chữ, thời gian, vị trí, hiệu ứng), âm thanh phụ, màu toàn bài, mốc nhịp. Gọi trước khi sửa.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'danh_sach_lenh',
    description: 'Danh sách mọi lệnh của trình dựng kèm mô tả tham số. Đọc trước khi gọi thuc_hien_lenh.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'thuc_hien_lenh',
    description: 'Chạy một lệnh hoặc một mảng lệnh của trình dựng (JSON đúng như danh_sach_lenh mô tả, có trường "loai"). Mỗi lần gọi = một bước hoàn tác. Trả kết quả từng lệnh (lỗi / id lớp mới). Thời gian = giây TRÊN TIMELINE ĐANG XEM (số, hoặc chuỗi "1:05" / "1p05"). Xoá một khoảng liền > 10 s (catBoDoan / catDauCuoi / tachXoa / xoaClip) ⇒ trả canXacNhan + ma, CHƯA làm gì: nhắc lại khoảng cho người dùng, chờ họ đồng ý (tin nhắn sau) rồi gọi lại kèm xacNhan.',
    inputSchema: {
      type: 'object',
      properties: { lenh: { description: 'Một lệnh {loai, ...} hoặc mảng lệnh.', anyOf: [{ type: 'object' }, { type: 'array', items: { type: 'object' } }] }, xacNhan: { type: 'string', description: 'Mã xác nhận xoá dài — chỉ sau khi người dùng đã đồng ý.' } },
      required: ['lenh'],
      additionalProperties: false,
    },
  },
  {
    name: 'doc_phu_de',
    description: 'Đọc phụ đề (lời nói) theo thời gian của bản dựng: [{a, b, chu}] — giây dựng. Dùng để đặt chữ/hiệu ứng đúng lúc nói một câu.',
    inputSchema: { type: 'object', properties: { tu: { type: 'number' }, den: { type: 'number' } }, additionalProperties: false },
  },
  {
    name: 'doc_kho',
    description: 'Liệt kê / TÌM tài nguyên trong kho studio (font, nhạc, LUT, lớp phủ, sticker, chuyển cảnh…). loai = font | nhac | lut | lop-phu | sticker | sfx | chuyen-canh | khung | lottie (hoạt hình Lottie) | mo-hinh-3d (mô hình .glb) | video-stock (B-roll: thành phố, thiên nhiên, gõ phím…) | anh-stock | hdri (ánh sáng môi trường 360° cho lớp 3D); tim = từ khoá (không dấu cũng được, vd "whoosh", "sôi động", "lofi", "teal"). loai meme = bộ Meme & hài (tiếng cười, boom, kèn buồn, gameshow, troll, fail… — nhóm + thẻ trong kết quả). Bỏ cả hai = tóm tắt. Dùng id với them_tu_kho; chuyển cảnh có kieuChuyen để đặt vào suaClip.chuyen.kieu.',
    inputSchema: { type: 'object', properties: { loai: { type: 'string' }, tim: { type: 'string' } }, additionalProperties: false },
  },
  {
    name: 'danh_sach_video',
    description: 'Liệt kê video trong thư viện của người dùng (nguon = mã dùng trong lệnh chenDoan/themVideoPhu; "" = video chính đang dựng), độ dài, đã có bản chép lời chưa. Dùng để chọn clip / B-roll.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'doc_loi_video',
    description: 'Bản chép lời (Whisper) của MỘT video nguồn theo GIÂY NGUỒN: [{a, b, chu}]. nguon = mã từ danh_sach_video ("" = video chính). tu/den để lọc. Dùng để chọn đoạn hay, hook, cắt theo câu.',
    inputSchema: { type: 'object', properties: { nguon: { type: 'string' }, tu: { type: 'number' }, den: { type: 'number' } }, additionalProperties: false },
  },
  {
    name: 'tao_phu_de',
    description: 'Chép lời một video nguồn bằng Whisper chạy trên máy (chạy nền ~1/10 độ dài). Sau đó đọc bằng doc_loi_video; cũng tạo mốc từng từ cho cat_tu_dem.',
    inputSchema: { type: 'object', properties: { nguon: { type: 'string' }, ngonNgu: { type: 'string', enum: ['vi', 'en', 'zh', 'auto'] } }, additionalProperties: false },
  },
  {
    name: 'xem_khung',
    description: 'NHÌN video: trả ảnh khung hình. Không có nguon ⇒ khung THẬT của bản dựng tại giây dựng t (đã áp màu/hiệu ứng/chuyển cảnh, chưa có chữ/sticker). Có nguon ⇒ khung của video nguồn đó tại giây nguồn t. t = số hoặc mảng ≤ 6.',
    inputSchema: { type: 'object', properties: { t: { anyOf: [{ type: 'number' }, { type: 'array', items: { type: 'number' } }] }, nguon: { type: 'string' } }, required: ['t'], additionalProperties: false },
  },
  {
    name: 'cat_khoang_lang',
    description: 'Dò và cắt khoảng lặng trong mọi clip của bản dựng (giữ 0,15 s mỗi đầu). nguong dB (mặc định −35), toiThieu giây (mặc định 0,8).',
    inputSchema: { type: 'object', properties: { nguong: { type: 'number' }, toiThieu: { type: 'number' } }, additionalProperties: false },
  },
  {
    name: 'cat_tu_dem',
    description: 'Cắt từ đệm (ờ, à, ừm, um…) và chỗ ậm ừ. Cần mốc từng từ — chạy tao_phu_de cho nguồn trước.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'mo_xuat',
    description: 'XUẤT video thật bằng ffmpeg trên máy (tệp MỚI cạnh video gốc, không ghi đè). preset = tiktok | reels | shorts | youtube | vuong, hoặc mảng để xuất nhiều tỉ lệ một lần (vd ["tiktok","youtube"]); "am_thanh" = bản CHỈ TIẾNG cho podcast (dinhDangTieng m4a mặc định | mp3 | wav; cùng trộn tiếng + chuẩn LUFS như bản video). Không preset ⇒ theo khung/chatLuong (có thể truyền khung goc|16:9|9:16|1:1, chatLuong 720p|1080p — đổi luôn cài đặt dự án). tuXuat false ⇒ chỉ mở hộp cho người dùng bấm. Trả ngay; theo dõi bằng trang_thai_xuat. Người dùng chưa nói nền tảng / khung ("xuất để đăng") mà dự án chưa đặt khung ⇒ hỏi lại kèm 2–3 phương án đánh số (vd 1) TikTok 9:16 2) YouTube 16:9 3) cả hai) trước khi xuất.',
    inputSchema: { type: 'object', properties: { preset: { anyOf: [{ type: 'string', enum: ['tiktok', 'reels', 'shorts', 'youtube', 'vuong', 'am_thanh'] }, { type: 'array', items: { type: 'string', enum: ['tiktok', 'reels', 'shorts', 'youtube', 'vuong', 'am_thanh'] } }] }, dinhDangTieng: { type: 'string', enum: ['m4a', 'mp3', 'wav'] }, khung: { type: 'string', enum: ['goc', '16:9', '9:16', '1:1'] }, chatLuong: { type: 'string', enum: ['720p', '1080p'] }, tuXuat: { type: 'boolean' } }, additionalProperties: false },
  },
  {
    name: 'trang_thai_xuat',
    description: 'Tiến độ các bản xuất do trợ lý khởi động: [{preset, giai (chuan-bi|nen|ma-hoa|xong|loi), phanTram, tep}].',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'bat_nhip',
    description: 'Bắt nhịp (BPM, beat, downbeat) rồi đặt mốc nhịp lên timeline. Mặc định nhạc nền đầu tiên (hoặc amPhu = id khối nhạc); nguon "video" = tiếng video chính. Sau đó dùng lệnh catTheoNhip / datHieuUngNhip, hoặc đặt cắt/chữ trúng mocNhip (doc_du_an).',
    inputSchema: { type: 'object', properties: { nguon: { type: 'string', enum: ['nhac', 'video'] }, amPhu: { type: 'string' } }, additionalProperties: false },
  },
  {
    name: 'reframe_theo_nguoi',
    description: 'Tự reframe theo người (Apple Vision dò mặt/người, vùng cắt chạy theo khi xuất) cho clip (id hoặc mảng id; bỏ trống = mọi clip, tối đa 20). khung 9:16 | 1:1 | 16:9 đổi khung xuất luôn (vd video ngang ⇒ dọc TikTok). Mất vài giây mỗi clip.',
    inputSchema: { type: 'object', properties: { clip: { anyOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }] }, khung: { type: 'string', enum: ['9:16', '1:1', '16:9'] } }, additionalProperties: false },
  },
  {
    name: 'xoa_phong',
    description: 'Xoá phông sau người (tách người bằng Apple Vision lúc xuất) cho clip (id/mảng; bỏ trống = mọi clip). kieu mo (nền mờ) | den | trang | xanh (phông xanh) | tat.',
    inputSchema: { type: 'object', properties: { clip: { anyOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }] }, kieu: { type: 'string', enum: ['mo', 'den', 'trang', 'xanh', 'tat'] } }, additionalProperties: false },
  },
  {
    name: 'bam_vat',
    description: 'Bám theo vật (motion tracking): lớp (lop = id) đặt lên vật ở giây bắt đầu của lớp ⇒ Vision bám vật dưới tâm lớp ⇒ keyframe vị trí để lớp đi theo vật.',
    inputSchema: { type: 'object', properties: { lop: { type: 'string' } }, required: ['lop'], additionalProperties: false },
  },
  {
    name: 'them_tu_kho',
    description: 'Dùng một mục kho theo id (từ doc_kho): nhạc nền/sfx ⇒ âm thanh phụ (batDau, ketThuc, amLuong; nhạc mặc định phủ cả bài, 0,3); sticker/sticker động/khung ⇒ lớp ảnh (batDau, ketThuc, x, y, rong); LUT (loai mau) ⇒ màu cả bài (manh 0..1); lớp phủ ⇒ phủ cả bài (doMo); chuyển cảnh ⇒ clip (id) hoặc mọi chỗ nối (dai); font ⇒ lớp chữ (lop) hoặc mọi lớp chữ; lottie ⇒ lớp hoạt hình Lottie (batDau, ketThuc, x, y, rong, tocDo 0.1..5, lap true|false); mo-hinh-3d ⇒ lớp mô hình 3D .glb (batDau, ketThuc, x, y, rong, dong khong|xoay|lac|bay-vao|lat|troi, tocDo + lap cho hoạt hoạ glTF nếu tệp có, clipHoatHoa = tên clip (vd "Run") hoặc chỉ số 0.. khi tệp có nhiều clip — kết quả trả danh sách clipHoatHoa để đổi sau bằng suaLop {moHinh: {clip}}). Tự điền độ dài tệp/LUFS/tỉ lệ ảnh. video-stock ⇒ VIDEO PHỦ B-roll phủ kín khung, tiếng tắt (batDau, dai mặc định ≤ 5 s hoặc ketThuc, a = giây bắt đầu trong tệp, vua khung = PiP); anh-stock ⇒ lớp ảnh (batDau, ketThuc, x, y, rong); hdri ⇒ ánh sáng môi trường cho lớp 3D (lop hoặc mọi lớp 3D; sang, xoay). Không biết id ⇒ gửi tim = mô tả (vd "tiếng cười", "boom troll", "kèn buồn", "thành phố") + loai meme|sfx|nhac|sticker|lut|video-stock|anh-stock|hdri: app tự chọn mục khớp nhất (và tự tải nếu mục cần tải). Nguồn CC BY tự ghi khi xuất.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' }, batDau: { type: ['number', 'string'], description: 'Giây dựng hoặc "0:45" / "1p05".' }, ketThuc: { type: ['number', 'string'] }, amLuong: { type: 'number' }, x: { type: 'number' }, y: { type: 'number' }, rong: { type: 'number' }, manh: { type: 'number' }, doMo: { type: 'number' }, clip: { type: 'string' }, dai: { type: 'number' }, lop: { type: 'string' }, tocDo: { type: 'number' }, lap: { type: 'boolean' }, dong: { type: 'string', enum: ['khong', 'xoay', 'lac', 'bay-vao', 'lat', 'troi'] }, clipHoatHoa: { type: ['string', 'number'] }, tim: { type: 'string' }, loai: { type: 'string' }, a: { type: 'number' }, vua: { type: 'string', enum: ['phu', 'khung'] }, sang: { type: 'number' }, xoay: { type: 'number' } }, additionalProperties: false },
  },
  {
    name: 'tu_dung',
    description: 'Chạy công cụ "Tự dựng một lệnh" (dung-video trên máy: chuẩn hoá, cắt lặng, làm sạch tiếng, phụ đề, intro/outro) cho video chính ⇒ ra bản dựng xong RIÊNG (không sửa timeline này). khung ca-hai | doc | ngang, tieuDe, ngonNgu vi|en, nhanh, giuLang, khongPhuDe, nhapThuVien (nhập kết quả vào thư viện). Mất vài phút. Chưa rõ độ dài / nền tảng / phong cách ⇒ hỏi lại bằng 2–3 phương án đánh số trước khi dựng.',
    inputSchema: { type: 'object', properties: { khung: { type: 'string', enum: ['ca-hai', 'doc', 'ngang'] }, tieuDe: { type: 'string' }, ngonNgu: { type: 'string', enum: ['vi', 'en'] }, nhanh: { type: 'boolean' }, giuLang: { type: 'boolean' }, khongPhuDe: { type: 'boolean' }, nhapThuVien: { type: 'boolean' } }, additionalProperties: false },
  },
  {
    name: 'phu_de_dong',
    description: 'Phụ đề động TỪNG TỪ kiểu TikTok/Reels: dựng lớp chữ theo mốc từng từ của phụ đề tự động (khớp cả khi đã cắt / đổi tốc độ), mỗi cụm 3–5 từ một lớp. kieu karaoke | tung-tu | nay-tu | hormozi (IN HOA viền đen 1–3 từ, từ khoá tô màu + phóng) | mrbeast (chữ to nảy, emoji theo từ khoá; emoji false để tắt) — hai kiểu sau nhận tuKhoa [từ cần nhấn, tự chọn từ lời] (thiếu ⇒ máy tự chọn); inHoa; nen (tấm nền tối sau chữ — dễ đọc trên B-roll sáng/nhiều chữ); y (0..1), co (cỡ chữ), toiDa (từ/cụm). Thay cụm cũ, tắt phụ đề đốt thường. Nguồn chưa có mốc từ ⇒ gọi tao_phu_de trước.',
    inputSchema: { type: 'object', properties: { kieu: { type: 'string', enum: ['karaoke', 'tung-tu', 'nay-tu', 'hormozi', 'mrbeast'] }, inHoa: { type: 'boolean' }, nen: { type: 'boolean' }, y: { type: 'number' }, co: { type: 'number' }, toiDa: { type: 'number' }, tuKhoa: { type: 'array', items: { type: 'string' } }, emoji: { type: 'boolean' } }, additionalProperties: false },
  },
  {
    name: 'kieu_phu_de',
    description: 'Áp mẫu kiểu phụ đề đốt vào hình: toi-gian | tiktok-vang | youtube-trang | bai-giang (song ngữ) | tieu-de-tren.',
    inputSchema: { type: 'object', properties: { mau: { type: 'string', enum: ['toi-gian', 'tiktok-vang', 'youtube-trang', 'bai-giang', 'tieu-de-tren'] } }, required: ['mau'], additionalProperties: false },
  },
  {
    name: 'sua_phu_de',
    description: 'Sửa chữ phụ đề tiếng Việt (Whisper nghe nhầm tên riêng/thuật ngữ): sua = [{t: giây NGUỒN nằm trong câu, chu: câu mới}], nguon = mã nguồn (bỏ trống = video chính). Ghi lại .srt + mốc từng từ, bản cũ giữ .bak.',
    inputSchema: { type: 'object', properties: { nguon: { type: 'string' }, sua: { type: 'array', items: { type: 'object', properties: { t: { type: 'number' }, chu: { type: 'string' } }, required: ['t', 'chu'] } } }, required: ['sua'], additionalProperties: false },
  },
  {
    name: 'tao_do_sau',
    description: 'Parallax 2.5D cho một LỚP ẢNH: tính bản đồ chiều sâu trên máy (cach nhanh = tách người, vài trăm ms | ai = Depth Anything, cần gói do-sau) rồi bật thiSai {kieu zoom|lia-ngang|lia-doc|vong|lac, manh 0..1}. Thêm ảnh trước bằng them_tu_kho / thuc_hien_lenh themAnh.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' }, cach: { type: 'string', enum: ['nhanh', 'ai'] }, kieu: { type: 'string', enum: ['zoom', 'lia-ngang', 'lia-doc', 'vong', 'lac'] }, manh: { type: 'number' } }, required: ['id'], additionalProperties: false },
  },
  {
    name: 'ap_mau_du_an',
    description: 'Áp mẫu dự án theo thể loại (một bước ⌘Z): vlog-doc | reel-ex (cắt lặng + từ đệm, phụ đề động, giọng rõ, nhạc lofi tự lùi) | tiktok-xu-huong (nhịp + punch) | youtube-intro | bai-giang. Gồm khung, chữ, màu, âm thanh, nhạc kho, việc trên máy và chuyển cảnh.',
    inputSchema: { type: 'object', properties: { mau: { type: 'string', enum: ['vlog-doc', 'reel-ex', 'tiktok-xu-huong', 'youtube-intro', 'bai-giang'] } }, required: ['mau'], additionalProperties: false },
  },
];

// Công cụ bổ sung theo nhóm (đợt G+): resources/mcp/cong-cu/*.json — mỗi tệp một mảng {name, description, inputSchema, hetGioMs?}.
const HET_GIO_THEM = {};
try {
  const thuMuc = path.join(__dirname, 'cong-cu');
  for (const f of fs.readdirSync(thuMuc).filter((x) => x.endsWith('.json')).sort()) {
    try {
      for (const c of JSON.parse(fs.readFileSync(path.join(thuMuc, f), 'utf8'))) {
        if (!c || typeof c.name !== 'string' || CONG_CU.some((x) => x.name === c.name)) continue;
        if (c.chiNgoai && !NGOAI) continue; // vd mo_du_an: Trợ lý trong app đã ở sẵn trong dự án
        if (typeof c.hetGioMs === 'number') HET_GIO_THEM[c.name] = c.hetGioMs;
        CONG_CU.push({ name: c.name, description: String(c.description || ''), inputSchema: c.inputSchema || { type: 'object', properties: {} } });
      }
    } catch (e) { process.stderr.write(`[ctlt-mcp] bỏ qua ${f}: ${e.message}\n`); }
  }
} catch { /* chưa có thư mục */ }

// mucId TUỲ CHỌN cho mọi công cụ tới trình dựng (CHEO): có ⇒ app kiểm trình dựng đang mở đúng mục đó, lệch thì từ chối.
// Trợ lý trong app: app truyền CTLT_MUC_ID = mục đang mở lúc hỏi ⇒ tự gắn vào lời gọi chưa có mucId.
const MUC_ENV = process.env.CTLT_MUC_ID || '';
const KHONG_MUC = new Set(['trang_thai_app', 'danh_sach_muc', 'mo_du_an']);
for (const c of CONG_CU) {
  const s = c.inputSchema;
  if (KHONG_MUC.has(c.name) || !s || s.type !== 'object') continue;
  s.properties = s.properties || {};
  if (!s.properties.mucId) s.properties.mucId = { type: 'string', description: 'Tuỳ chọn — mã mục (dự án) lệnh này dành cho, lấy từ doc_du_an. Có thì app kiểm trình dựng đang mở đúng mục đó; người dùng đã đổi dự án ⇒ từ chối, không sửa gì.' };
}

// Claude Code NGOÀI app không có lời dặn hệ thống của Trợ lý (troLy.ts › HUONG_DAN) ⇒ gửi kèm initialize.instructions.
let HUONG_DAN_NGOAI = '';
try { HUONG_DAN_NGOAI = fs.readFileSync(path.join(__dirname, 'huong-dan-ngoai.txt'), 'utf8').trim(); } catch { /* không có tệp */ }

/** Công cụ chạy lâu (dò người, tự dựng…) ⇒ chờ lâu hơn. */
const LAU = { reframe_theo_nguoi: 600000, tu_dung: 1800000, bam_vat: 300000, bat_nhip: 180000, xoa_phong: 60000, cat_khoang_lang: 300000, cat_tu_dem: 300000, phu_de_dong: 60000, sua_phu_de: 30000, ap_mau_du_an: 900000, tao_do_sau: 300000 };

function goiMotLan(cau, ten, thamSo, hetGio) {
  return new Promise((resolve) => {
    let u;
    try { u = new URL('/goi', cau.url); } catch { resolve({ loi: NGOAI ? CHUA_MO_APP : 'Thiếu cầu nối tới app.' }); return; }
    // Kèm thời hạn của công cụ để app đợi renderer đủ lâu (trước đây app luôn bỏ cuộc sau 45 giây).
    const body = Buffer.from(JSON.stringify({ ten, thamSo, hetGio }));
    const req = http.request(u, { method: 'POST', headers: { 'content-type': 'application/json', 'content-length': body.length, 'x-ctlt-khoa': cau.khoa }, timeout: hetGio + 15000 }, (res) => {
      let s = '';
      res.setEncoding('utf8');
      res.on('data', (c) => { s += c; });
      res.on('end', () => {
        if (res.statusCode === 403) { resolve({ cam: true, loi: NGOAI ? `Khoá cầu không khớp — app vừa khởi động lại hoặc đã tắt "Kết nối Claude Code". ${CHUA_MO_APP}` : 'Khoá cầu không khớp.' }); return; }
        try { resolve(JSON.parse(s)); } catch { resolve({ loi: `Trả lời lạ (${res.statusCode}).` }); }
      });
    });
    req.on('error', (e) => resolve({ loi: NGOAI && /ECONNREFUSED|ECONNRESET|EHOSTUNREACH/.test(String(e.code || e.message)) ? CHUA_MO_APP : `Không nối được app: ${e.message}` }));
    req.on('timeout', () => { req.destroy(); resolve({ loi: `Công cụ ${ten} chạy quá ${Math.round(hetGio / 60000) || 1} phút mà app chưa trả lời. Việc có thể vẫn đang chạy trong app — xem lại bằng doc_du_an / trang_thai_xuat trước khi gọi lại.` }); });
    req.end(body);
  });
}

async function goiApp(ten, thamSo) {
  const hetGio = LAU[ten] || HET_GIO_THEM[ten] || 60000;
  const cau = docCau();
  if (!cau) return { loi: NGOAI ? CHUA_MO_APP : 'Thiếu cầu nối tới app.' };
  const kq = await goiMotLan(cau, ten, thamSo, hetGio);
  // Khoá cũ (app vừa khởi động lại giữa chừng) ⇒ đọc lại tệp cầu, thử một lần nữa.
  if (kq.cam && NGOAI) { const c2 = docCau(); if (c2 && c2.khoa !== cau.khoa) return goiMotLan(c2, ten, thamSo, hetGio); }
  return kq;
}

function gui(x) { process.stdout.write(`${JSON.stringify(x)}\n`); }

async function xuLy(m) {
  if (m.method === 'initialize') {
    const kq = { protocolVersion: (m.params && m.params.protocolVersion) || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'ctlt', version: '1.0.0' } };
    if (NGOAI) kq.instructions = HUONG_DAN_NGOAI;
    return kq;
  }
  if (m.method === 'tools/list') return { tools: CONG_CU };
  if (m.method === 'ping') return {};
  if (m.method === 'tools/call') {
    const ten = m.params && m.params.name;
    if (!CONG_CU.some((c) => c.name === ten)) return { content: [{ type: 'text', text: `Không có công cụ ${ten}.` }], isError: true };
    const thamSo = { ...((m.params && m.params.arguments) || {}) };
    if (MUC_ENV && !KHONG_MUC.has(ten) && thamSo.mucId === undefined) thamSo.mucId = MUC_ENV;
    const kq = await goiApp(ten, thamSo);
    const text = typeof kq.ketQua === 'string' ? kq.ketQua : JSON.stringify(kq.ketQua ?? kq, null, 0);
    const content = [{ type: 'text', text: (kq.loi ? `LỖI: ${kq.loi}` : text).slice(0, 60000) }];
    // Ảnh khung hình (data URL) ⇒ khối image để mô hình NHÌN được.
    for (const u of Array.isArray(kq.anh) ? kq.anh.slice(0, 6) : []) {
      const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(String(u));
      if (m) content.push({ type: 'image', mimeType: m[1], data: m[2] });
    }
    return { content, isError: !!kq.loi };
  }
  throw Object.assign(new Error(`Không hỗ trợ ${m.method}`), { code: -32601 });
}

let dem = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => {
  dem += c;
  let i;
  while ((i = dem.indexOf('\n')) >= 0) {
    const dong = dem.slice(0, i).trim();
    dem = dem.slice(i + 1);
    if (!dong) continue;
    let m;
    try { m = JSON.parse(dong); } catch { gui({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }); continue; }
    if (m.id === undefined || m.id === null) continue; // thông báo (notifications/initialized…)
    xuLy(m).then((result) => gui({ jsonrpc: '2.0', id: m.id, result }), (e) => gui({ jsonrpc: '2.0', id: m.id, error: { code: e.code || -32603, message: e.message } }));
  }
});
process.stdin.on('end', () => process.exit(0));
