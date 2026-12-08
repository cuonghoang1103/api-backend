/**
 * Computer Vision & OCR ứng dụng — khoá học CuongThai (Courses, GENERAL). KHUNG dựng 08/12/2026 (đợt AI Engineer).
 * Soạn chi tiết SAU bằng làn ~/Documents/claude-scratch-ae6/agy-a-computer-vision-ocr (khuôn agy-a-courses-chung). Xem _chung/khung.mjs.
 * Không trùng: deep-learning (tensor, autograd, vòng huấn luyện, CNN Ch4, transformer Ch6, fine-tune Hugging Face Ch8 — dạy kỹ ở đó)
 * ⇒ ở đây chỉ "↪ đã học ở" rồi dùng chúng cho bài toán ảnh/tài liệu thật; machine-learning (đánh giá mô hình) ⇒ chỉ phần chỉ số riêng
 * của thị giác/OCR (IoU, mAP, CER/WER); fastapi + mlops-llmops (phục vụ, giám sát) ⇒ chỉ phần riêng của mô hình ảnh; llm-apps
 * (gọi LLM) ⇒ chỉ phần LLM đa phương thức đọc tài liệu; privacy-data-law ⇒ dữ liệu CCCD là dữ liệu cá nhân, chỉ nhắc + link.
 * Ảnh bìa: người điều phối dựng (logo simple-icons opencv).
 */
import { khung } from './_chung/khung.mjs';

export default {
  category: { slug: 'ai', name: 'AI & Tự động hoá', icon: 'Sparkles', sortOrder: 6 },
  course: {
    slug: 'computer-vision-ocr',
    title: 'Applied Computer Vision & OCR',
    level: 'INTERMEDIATE',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    isFeatured: false,
    syncOrder: true,
    thumbnailUrl: 'https://media.cuongthai.com/images/course-covers/computer-vision-ocr.png?v=1',
    shortDescription: 'Computer vision you can ship: image preprocessing with OpenCV, classification and detection with pretrained models, OCR with Tesseract and PaddleOCR, extracting fields from invoices and ID cards, measuring accuracy honestly (IoU, mAP, CER), and serving it all behind an API — built on the Deep Learning course, not repeating it.|||Thị giác máy tính dùng được trong sản phẩm: tiền xử lý ảnh với OpenCV, phân loại và phát hiện đối tượng bằng mô hình huấn luyện sẵn, OCR với Tesseract và PaddleOCR, trích trường từ hoá đơn và CCCD, đo độ chính xác trung thực (IoU, mAP, CER), và phục vụ tất cả qua API — dựa trên khoá Deep Learning, không dạy lại.',
    description: 'Khoá dành cho người đã học Deep Learning (CNN, transformer, fine-tune) và muốn làm bài toán ảnh/tài liệu thật — loại việc AI Engineer ở công ty outsourcing hay nhận: số hoá hoá đơn, đọc giấy tờ tuỳ thân khi mở tài khoản (eKYC), kiểm lỗi sản phẩm trên dây chuyền, đếm người/xe từ camera. Bắt đầu từ ảnh là một mảng số (pixel, kênh màu, hệ toạ độ) và tiền xử lý bằng OpenCV — thứ quyết định OCR đúng hay sai nhiều hơn mô hình: xám hoá, ngưỡng thích nghi, khử nhiễu, xoay thẳng, cắt phối cảnh. Rồi dùng mô hình huấn luyện sẵn cho phân loại, phát hiện đối tượng (họ YOLO, DETR) và phân vùng, kèm cách đo đúng (IoU, precision/recall, mAP) và cách gán nhãn dữ liệu của chính mình. Phần OCR đi từ Tesseract (lịch sử, chế độ phân trang, ngôn ngữ tiếng Việt), qua OCR học sâu (phát hiện chữ + nhận dạng chữ, CRNN/CTC, PaddleOCR, TrOCR) tới hiểu tài liệu (bố cục, bảng, Donut, LLM đa phương thức) và trích trường có kiểm tra (regex, đối chiếu, tổng phải khớp) cho hoá đơn và giấy tờ tuỳ thân — với dữ liệu giả, vì ảnh giấy tờ thật là dữ liệu cá nhân. Đo bằng CER/WER và độ chính xác theo trường, phục vụ qua FastAPI, tối ưu bằng ONNX Runtime, giám sát chất lượng khi dữ liệu thật trôi dạt, và các kiểu tấn công lên hệ thị giác (ảnh đối kháng, giấy tờ giả, chèn chữ để thao túng LLM). Kết thúc bằng phỏng vấn và dự án cuối khoá: dịch vụ số hoá giấy tờ cho LabFlow.',
    whatYouLearn: 'Hiểu ảnh dưới dạng mảng số và tiền xử lý thành thạo với OpenCV; chọn và dùng mô hình huấn luyện sẵn cho phân loại, phát hiện, phân vùng; gán nhãn và fine-tune trên dữ liệu nhỏ của mình; đo IoU, mAP, CER/WER và độ chính xác theo trường đúng cách; chạy Tesseract và PaddleOCR cho tiếng Việt và biết lúc nào cái nào thắng; trích trường có cấu trúc từ hoá đơn/giấy tờ kèm kiểm tra hợp lệ; dùng LLM đa phương thức cho tài liệu khó mà vẫn kiểm được; phục vụ mô hình qua API, xuất ONNX cho nhanh; nhận diện rủi ro dữ liệu cá nhân và tấn công lên hệ thị giác; trình bày một dự án CV/OCR trong phỏng vấn AI Engineer.',
    requirements: 'Đã học Python, Machine Learning và Deep Learning trên trang này (ít nhất CNN ở Chương 4 và fine-tune ở Chương 8 của Deep Learning); biết FastAPI ở mức tạo endpoint. Máy có Python 3.11+; GPU không bắt buộc — mọi lab chạy được trên CPU với mô hình nhỏ, phần huấn luyện nặng dùng Google Colab.',
    documentsNote: 'Tài liệu chính: docs.opencv.org (OpenCV-Python tutorials) • pillow.readthedocs.io • tesseract-ocr.github.io/tessdoc • github.com/PaddlePaddle/PaddleOCR • docs.pytorch.org/vision • docs.ultralytics.com • huggingface.co/docs/transformers (TrOCR, Donut) • onnxruntime.ai • bài báo gốc: CRNN (arXiv 1507.05717), YOLO (arXiv 1506.02640), ViT (arXiv 2010.11929), TrOCR (arXiv 2109.10282), Donut (arXiv 2111.15664) • cocodataset.org (định nghĩa mAP) • Khoá Deep Learning, FastAPI, MLOps & LLMOps và Privacy & Data Law trên trang này.',
  },
  sections: khung('cvo', [
    ['Section 0 — Seeing like a machine', 'Mục 0 — Nhìn như một cái máy', 'Thị giác máy tính và OCR giải bài toán gì, và vì sao "đúng 95%" chưa nói lên gì.', [
      ['bat-dau-tai-day', 'Start here (1/2) — What computer vision and OCR are, a short history, and where they run in real products', 'Bắt đầu tại đây (1/2) — Thị giác máy tính và OCR là gì, lịch sử ngắn, và chúng chạy ở đâu trong sản phẩm thật', 'Mốc có nguồn: Tesseract, ImageNet và AlexNet 2012, YOLO, ViT, OCR học sâu · eKYC, số hoá hoá đơn, kiểm lỗi dây chuyền, camera giao thông · Vị trí AI Engineer/Computer Vision Engineer · Câu hỏi phỏng vấn hay gặp'],
      ['bat-dau-khi-khong-co', 'Start here (2/2) — When OCR quietly fails, and how to study this course', 'Bắt đầu tại đây (2/2) — Khi OCR hỏng âm thầm, và cách học khoá này', 'Tình huống: đọc nhầm một chữ số trên hoá đơn là sai tiền · Khi một API OCR có sẵn là đủ, khi nào phải tự làm · Lộ trình: ảnh → tiền xử lý → mô hình → OCR → trích trường → phục vụ · Dự án xuyên suốt: số hoá giấy tờ cho LabFlow'],
      ['cai-dat', 'Setting up: Python, OpenCV, Pillow, Tesseract with Vietnamese, Colab for GPU work', 'Cài đặt: Python, OpenCV, Pillow, Tesseract có tiếng Việt, Colab cho phần cần GPU', 'Cài opencv-python và Pillow · Cài Tesseract và gói ngôn ngữ vie · Kiểm cài đặt bằng một ảnh mẫu · Bộ dữ liệu giả dùng cho cả khoá'],
    ]],
    ['Chapter 1 — Images as numbers', 'Chương 1 — Ảnh là những con số', 'Pixel, kênh màu, toạ độ và định dạng tệp.', [
      ['neu-da-hoc-dl', 'If you took Deep Learning: tensors of images, recapped', 'Nếu đã học Deep Learning: tensor ảnh, nhắc lại', 'Ảnh là tensor H×W×C · Chuẩn hoá đầu vào · Link /courses/deep-learning · Khoá này đi tiếp: xử lý ảnh trước và sau mô hình'],
      ['pixel', 'Pixels, channels, color spaces: RGB, BGR, grayscale, HSV', 'Pixel, kênh, không gian màu: RGB, BGR, xám, HSV', 'OpenCV đọc BGR, Pillow đọc RGB — bẫy kinh điển · uint8 0–255 và tràn số · Khi nào HSV dễ hơn RGB'],
      ['toa-do', 'Coordinates, cropping, resizing and interpolation', 'Toạ độ, cắt, đổi kích thước và nội suy', '(x, y) vs (hàng, cột) · Giữ tỉ lệ khi resize · Nội suy nearest/linear/area · Hộp giới hạn và cách biểu diễn'],
      ['dinh-dang', 'File formats, EXIF orientation and compression artifacts', 'Định dạng tệp, hướng EXIF và vết nén', 'JPEG mất dữ liệu vs PNG · Ảnh điện thoại bị xoay vì EXIF · Ảnh chụp màn hình vs ảnh chụp giấy · Siêu dữ liệu lộ vị trí'],
    ]],
    ['Chapter 2 — Image processing with OpenCV', 'Chương 2 — Xử lý ảnh với OpenCV', 'Phần quyết định OCR đúng hay sai nhiều hơn mô hình.', [
      ['loc', 'Filtering and denoising: blur, median, bilateral', 'Lọc và khử nhiễu: blur, median, bilateral', 'Tích chập với kernel bằng tay · Khử nhiễu muối tiêu · Giữ cạnh chữ khi làm mịn'],
      ['nguong', 'Thresholding: global, Otsu, adaptive', 'Phân ngưỡng: toàn cục, Otsu, thích nghi', 'Ảnh giấy bị bóng đổ · Otsu chọn ngưỡng thế nào · Ngưỡng thích nghi cho ánh sáng không đều'],
      ['histogram', 'Histograms and contrast: equalization, CLAHE, gamma, color segmentation', 'Histogram và độ tương phản: cân bằng histogram, CLAHE, gamma, tách vùng theo màu', 'Đọc histogram để biết ảnh tối/chói · CLAHE cho ảnh chụp giấy · Tách con dấu đỏ theo màu · Đo trước/sau'],
      ['hinh-thai', 'Morphology, edges and contours', 'Hình thái học, cạnh và đường viền', 'Co/giãn/mở/đóng · Canny · Tìm đường viền tờ giấy · Lọc theo diện tích và tỉ lệ'],
      ['phoi-canh', 'Deskewing and perspective correction: from a phone photo to a flat document', 'Xoay thẳng và sửa phối cảnh: từ ảnh điện thoại thành tài liệu phẳng', 'Tìm bốn góc · Biến đổi phối cảnh · Ước lượng góc nghiêng · Kiểm bằng mắt và bằng số'],
      ['dac-trung', 'Keypoints, template matching and homography: finding a known form in a photo', 'Điểm đặc trưng, khớp mẫu và homography: tìm một biểu mẫu đã biết trong ảnh chụp', 'Khớp mẫu đơn giản · ORB/SIFT trực giác · Homography căn ảnh về mẫu chuẩn · Khi nào cách cổ điển thắng học sâu'],
    ]],
    ['Chapter 3 — Classification with pretrained models', 'Chương 3 — Phân loại bằng mô hình huấn luyện sẵn', 'Không huấn luyện lại từ đầu.', [
      ['neu-da-hoc-cnn', 'If you took Deep Learning: CNNs and transfer learning, recapped', 'Nếu đã học Deep Learning: CNN và transfer learning, nhắc lại', 'Lớp tích chập và pooling · Fine-tune lớp cuối · Link Chương 4 khoá deep-learning · Khoá này đi tiếp: chọn mô hình theo ràng buộc sản phẩm'],
      ['chon-mo-hinh', 'Choosing a backbone: ResNet, EfficientNet, ViT — accuracy, size, latency', 'Chọn backbone: ResNet, EfficientNet, ViT — độ chính xác, kích thước, độ trễ', 'Đọc bảng mô hình của torchvision · Đo độ trễ trên CPU · Mô hình nhỏ thắng khi chạy trên điện thoại'],
      ['du-lieu-nho', 'Small data: augmentation, class imbalance, and the leak between train and test', 'Dữ liệu ít: tăng cường, mất cân bằng lớp, và rò rỉ giữa train và test', 'Augment hợp lý với bài toán · Ảnh gần trùng ở cả hai tập · Đo theo từng lớp'],
      ['giai-thich', 'Seeing what the model looks at: Grad-CAM and failure galleries', 'Xem mô hình nhìn vào đâu: Grad-CAM và bộ sưu tập ca hỏng', 'Mô hình học nền thay vì vật · Xem ca sai trước khi xem con số · Ghi chú lỗi theo loại'],
    ]],
    ['Chapter 4 — Detection and segmentation', 'Chương 4 — Phát hiện và phân vùng đối tượng', 'Vật ở đâu, bao nhiêu, hình dạng gì.', [
      ['phat-hien', 'Object detection: boxes, anchors, the YOLO family and DETR at a glance', 'Phát hiện đối tượng: hộp, anchor, họ YOLO và DETR nhìn tổng thể', 'Một lần nhìn (one-stage) vs hai giai đoạn · Đầu ra: hộp + lớp + điểm tin cậy · Giấy phép mô hình khi dùng thương mại'],
      ['iou-nms', 'IoU, non-maximum suppression and confidence thresholds', 'IoU, non-maximum suppression và ngưỡng tin cậy', 'Tính IoU bằng tay · NMS bỏ hộp trùng · Ngưỡng ảnh hưởng precision/recall thế nào'],
      ['map', 'Evaluating detectors: precision–recall curves and mAP', 'Đánh giá bộ phát hiện: đường precision–recall và mAP', 'AP tại IoU 0,5 vs trung bình nhiều ngưỡng (kiểu COCO) · Vì sao mAP cao vẫn hỏng ở sản phẩm · Đo theo cỡ vật'],
      ['phan-vung', 'Segmentation: semantic, instance, and promptable segmentation', 'Phân vùng: ngữ nghĩa, theo thể hiện, và phân vùng theo gợi ý', 'U-Net trực giác · Mask và đo bằng IoU · Khi nào hộp là đủ, khi nào cần mask'],
      ['video', 'Video and cameras: frames, sampling, tracking and counting', 'Video và camera: khung hình, lấy mẫu, theo dõi và đếm', 'Đọc khung hình và lấy mẫu theo thời gian · Theo dõi đối tượng qua các khung (ý tưởng SORT/ByteTrack) · Đếm qua vạch · Riêng tư khi xử lý camera'],
    ]],
    ['Chapter 5 — Your own dataset', 'Chương 5 — Bộ dữ liệu của chính bạn', 'Gán nhãn, chia tập, fine-tune và đo lại.', [
      ['gan-nhan', 'Labeling: tools, guidelines, and agreement between labelers', 'Gán nhãn: công cụ, hướng dẫn gán, và độ đồng thuận giữa người gán', 'Label Studio/CVAT · Viết hướng dẫn gán có ví dụ khó · Hai người gán lệch nhau thì sao'],
      ['dinh-dang-nhan', 'Annotation formats: COCO, YOLO, Pascal VOC — converting without losing boxes', 'Định dạng nhãn: COCO, YOLO, Pascal VOC — chuyển đổi không mất hộp', 'Toạ độ tuyệt đối vs chuẩn hoá · Kiểm nhãn bằng cách vẽ lại · Script chuyển đổi có test'],
      ['fine-tune', 'Fine-tuning a detector on a small dataset (on Colab)', 'Fine-tune một bộ phát hiện trên bộ dữ liệu nhỏ (trên Colab)', 'Cấu hình huấn luyện tối thiểu · Theo dõi loss và mAP · Lưu trọng số và phiên bản dữ liệu'],
    ]],
    ['Chapter 6 — OCR with Tesseract', 'Chương 6 — OCR với Tesseract', 'Công cụ OCR mã nguồn mở kinh điển, dùng cho đúng.', [
      ['tesseract', 'How Tesseract works and its history', 'Tesseract hoạt động thế nào và lịch sử của nó', 'Từ phòng thí nghiệm HP tới mã nguồn mở · Bộ nhận dạng LSTM từ bản 4 · Gói ngôn ngữ và tessdata_best'],
      ['psm', 'Page segmentation modes, languages and configuration that change results', 'Chế độ phân trang, ngôn ngữ và cấu hình làm đổi kết quả', '--psm cho một dòng, một khối, cả trang · -l vie+eng · Danh sách ký tự cho phép · Đầu ra TSV/hOCR có toạ độ và độ tin cậy'],
      ['tien-xu-ly-ocr', 'Preprocessing for OCR: DPI, binarization, removing lines and stamps', 'Tiền xử lý cho OCR: DPI, nhị phân hoá, xoá đường kẻ và con dấu', 'Ảnh quá nhỏ làm hỏng chữ có dấu · Xoá đường kẻ bảng · Đo trước/sau bằng CER'],
      ['tieng-viet', 'Vietnamese OCR: diacritics, Unicode normalization (NFC/NFD), common confusions', 'OCR tiếng Việt: dấu thanh, chuẩn hoá Unicode (NFC/NFD), các nhầm lẫn hay gặp', 'Dấu bị rụng hoặc đặt sai chữ · Hai chuỗi nhìn giống nhau mà so sánh khác · Từ điển và sửa lỗi sau OCR'],
    ]],
    ['Chapter 7 — Deep learning OCR', 'Chương 7 — OCR bằng học sâu', 'Phát hiện chữ, nhận dạng chữ và các bộ công cụ hiện đại.', [
      ['hai-buoc', 'The two-stage pipeline: text detection then text recognition', 'Đường ống hai bước: phát hiện vùng chữ rồi nhận dạng chữ', 'Vì sao tách hai bước · Hộp xoay và đa giác · Thứ tự đọc'],
      ['crnn-ctc', 'CRNN and CTC: reading a line without per-character labels', 'CRNN và CTC: đọc một dòng không cần nhãn từng ký tự', 'CNN + chuỗi + CTC trực giác · Giải mã tham lam vs beam · Ví dụ tay với chuỗi nhỏ'],
      ['paddleocr', 'PaddleOCR, EasyOCR, docTR: choosing a toolkit', 'PaddleOCR, EasyOCR, docTR: chọn bộ công cụ', 'Hỗ trợ tiếng Việt · Tốc độ trên CPU · Giấy phép · So với Tesseract trên cùng bộ ảnh'],
      ['trocr', 'Transformer OCR: TrOCR, and when fine-tuning recognition pays off', 'OCR bằng transformer: TrOCR, và khi nào fine-tune nhận dạng đáng công', 'Encoder ảnh + decoder chữ · Chữ viết tay · Dữ liệu tổng hợp để fine-tune'],
    ]],
    ['Chapter 8 — Document understanding and field extraction', 'Chương 8 — Hiểu tài liệu và trích trường', 'Từ chữ thô tới dữ liệu có cấu trúc kiểm được.', [
      ['bo-cuc', 'Layout analysis: blocks, tables, key–value pairs', 'Phân tích bố cục: khối, bảng, cặp khoá–giá trị', 'Dùng toạ độ từ OCR để ghép dòng/cột · Nhận diện bảng · Thứ tự đọc nhiều cột'],
      ['hoa-don', 'Extracting invoice fields: rules, regex, totals that must add up', 'Trích trường hoá đơn: luật, regex, tổng tiền phải khớp', 'Mã số thuế, ngày, số tiền · Kiểm tổng dòng bằng tổng cộng · Định dạng số kiểu Việt Nam'],
      ['giay-to', 'ID documents with synthetic data: fields, validation, and privacy by design', 'Giấy tờ tuỳ thân với dữ liệu giả: trường, kiểm hợp lệ, và quyền riêng tư từ thiết kế', 'Chỉ dùng ảnh giả/tổng hợp · Kiểm định dạng và đối chiếu chéo · Lưu tối thiểu, che khi log · Link khoá privacy-data-law'],
      ['ma-vach-qr', 'Barcodes and QR codes: reading them reliably and cross-checking printed fields', 'Mã vạch và mã QR: đọc ổn định và đối chiếu với trường in trên giấy', 'Cấu trúc QR và sửa lỗi · Thư viện giải mã · Đối chiếu dữ liệu QR với chữ OCR · Không tin QR mù quáng'],
      ['pdf', 'PDFs: text layer vs scanned pages, rendering pages to images, mixed documents', 'PDF: lớp chữ có sẵn vs trang scan, kết xuất trang thành ảnh, tài liệu lẫn lộn', 'Rút chữ trực tiếp khi có lớp chữ · Phát hiện trang scan · Ghép lại thứ tự trang · Chuyện thật: rút chữ PDF ở backend của cuongthai.com'],
      ['donut-llm', 'OCR-free models and multimodal LLMs: Donut, vision LLMs, and how to verify them', 'Mô hình không cần OCR và LLM đa phương thức: Donut, LLM thị giác, và cách kiểm chúng', 'Đọc thẳng ảnh ra JSON · LLM bịa trường không có trên giấy · Luôn kiểm bằng luật và độ tin cậy · Chi phí mỗi trang'],
    ]],
    ['Chapter 9 — Measuring OCR and vision systems honestly', 'Chương 9 — Đo hệ OCR và thị giác một cách trung thực', 'Con số nào đáng tin, đo trên dữ liệu nào.', [
      ['cer-wer', 'CER and WER: edit distance at character and word level', 'CER và WER: khoảng cách sửa ở mức ký tự và mức từ', 'Levenshtein tính bằng tay · Chuẩn hoá trước khi so · Dấu tiếng Việt tính thế nào'],
      ['theo-truong', 'Field-level accuracy, straight-through rate and human review', 'Độ chính xác theo trường, tỉ lệ tự động hoàn toàn và người duyệt', 'Đúng từng trường quan trọng hơn đúng từng ký tự · Ngưỡng tin cậy đẩy ca khó cho người · Chi phí sai'],
      ['bo-thu', 'Building a test set that looks like production', 'Dựng bộ thử giống dữ liệu thật', 'Ảnh mờ, nghiêng, chói, nhàu · Chia theo nguồn chụp · Bộ thử cố định trước khi đổi mô hình'],
    ]],
    ['Chapter 10 — Serving and operating vision models', 'Chương 10 — Phục vụ và vận hành mô hình thị giác', 'Đưa mô hình ra API, nhanh và theo dõi được.', [
      ['api', 'A vision API with FastAPI: uploads, size limits, async work', 'API thị giác với FastAPI: nhận tệp, giới hạn kích thước, xử lý bất đồng bộ', 'Kiểm loại tệp thật, không tin phần mở rộng · Ảnh lớn ⇒ hàng đợi việc · Link khoá fastapi'],
      ['onnx', 'Faster inference: ONNX export, ONNX Runtime, batching, quantization', 'Suy luận nhanh hơn: xuất ONNX, ONNX Runtime, gom lô, lượng tử hoá', 'Đo độ trễ p50/p95 · CPU vs GPU · Lượng tử hoá đổi độ chính xác lấy tốc độ'],
      ['thiet-bi', 'On-device and edge: mobile, CoreML/TFLite-style export, constraints of cameras at the edge', 'Chạy trên thiết bị và biên: điện thoại, xuất kiểu CoreML/TFLite, ràng buộc của camera tại chỗ', 'Kích thước mô hình và pin · Xử lý trên máy để giữ dữ liệu cá nhân · Đồng bộ kết quả về máy chủ'],
      ['giam-sat', 'Monitoring in production: drift in image quality, confidence, and human corrections', 'Giám sát khi chạy thật: trôi chất lượng ảnh, độ tin cậy, và sửa của người dùng', 'Ảnh từ điện thoại mới khác ảnh huấn luyện · Vòng phản hồi từ người duyệt · Link khoá mlops-llmops'],
    ]],
    ['Chapter 11 — Security and responsibility in vision systems', 'Chương 11 — Bảo mật và trách nhiệm trong hệ thị giác', 'Kẻ xấu cũng đọc được bài báo.', [
      ['doi-khang', 'Adversarial examples and physical attacks', 'Ảnh đối kháng và tấn công vật lý', 'Nhiễu nhỏ đổi kết quả · Miếng dán lừa bộ phát hiện · Phòng thủ có giới hạn — nói thật về điều đó'],
      ['gia-mao', 'Forged documents, replayed photos and liveness at a conceptual level', 'Giấy tờ giả, ảnh chụp lại màn hình và kiểm tra người thật ở mức khái niệm', 'OCR đọc đúng không có nghĩa giấy tờ thật · Kiểm chéo nguồn khác · Khi nào phải có người duyệt'],
      ['khuon-mat', 'Faces in eKYC at a conceptual level: detection, matching, thresholds and legal limits', 'Khuôn mặt trong eKYC ở mức khái niệm: phát hiện, so khớp, ngưỡng và giới hạn pháp lý', 'Phát hiện vs nhận dạng vs so khớp 1:1 · Tỉ lệ chấp nhận sai/từ chối sai · Dữ liệu sinh trắc học là dữ liệu nhạy cảm · Link khoá privacy-data-law'],
      ['prompt-anh', 'Prompt injection through images for vision LLMs', 'Prompt injection qua ảnh với LLM thị giác', 'Chữ trong ảnh ra lệnh cho mô hình · Coi đầu ra là dữ liệu không tin cậy · Link khoá llm-apps'],
      ['cong-bang', 'Bias and privacy: who the model fails on, and what you must not store', 'Thiên lệch và quyền riêng tư: mô hình hỏng với ai, và thứ không được lưu', 'Đo theo nhóm · Gender Shades làm ví dụ có nguồn · Lưu tối thiểu, xoá đúng hạn'],
    ]],
    ['Chapter 12 — Interviews', 'Chương 12 — Phỏng vấn', 'Chuẩn bị cho vị trí AI Engineer / Computer Vision Engineer.', [
      ['cau-hoi', 'Interview questions: preprocessing, IoU/mAP, CTC, OCR vs vision LLMs', 'Câu hỏi phỏng vấn: tiền xử lý, IoU/mAP, CTC, OCR vs LLM thị giác', 'Giải thích mAP cho người không chuyên · Vì sao OCR sai dấu · Chọn Tesseract hay PaddleOCR hay API cloud'],
      ['thiet-ke', 'System design: an invoice digitization service for thousands of pages a day', 'Thiết kế hệ thống: dịch vụ số hoá hoá đơn cho hàng nghìn trang mỗi ngày', 'Hàng đợi, người duyệt, lưu trữ, chi phí mỗi trang · Ước lượng có giả định rõ'],
      ['ho-so', 'A portfolio project with an honest evaluation report', 'Dự án hồ sơ có báo cáo đánh giá trung thực', 'Bộ thử công khai bằng dữ liệu giả · Bảng lỗi theo loại · Demo chạy được'],
    ]],
    ['Chapter 13 — Capstone: document digitization for LabFlow', 'Chương 13 — Dự án cuối khoá: số hoá giấy tờ cho LabFlow', 'Phiếu mượn thiết bị, hoá đơn mua vật tư và thẻ sinh viên giả — từ ảnh tới dữ liệu.', [
      ['du-lieu', 'Data: synthetic forms, labeling, test set and baseline', 'Dữ liệu: biểu mẫu giả, gán nhãn, bộ thử và mốc so sánh', 'Sinh biểu mẫu giả có chữ tiếng Việt · Mốc Tesseract thuần · Tiêu chí đạt'],
      ['duong-ong', 'Pipeline: preprocessing, detection, OCR, field extraction with validation', 'Đường ống: tiền xử lý, phát hiện, OCR, trích trường có kiểm tra', 'So hai cấu hình OCR · Ngưỡng đẩy sang người duyệt · Báo cáo CER và độ chính xác theo trường'],
      ['phuc-vu', 'Serving and handover: API, ONNX, monitoring, privacy checklist', 'Phục vụ và bàn giao: API, ONNX, giám sát, danh sách kiểm quyền riêng tư', 'Đo p95 trên CPU · Log không chứa dữ liệu cá nhân · Tài liệu bàn giao và trình bày 5 phút'],
    ]],
  ]),
};
