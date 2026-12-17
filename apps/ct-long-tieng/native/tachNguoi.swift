// ctlt-tach-nguoi — tách người khỏi nền bằng Apple Vision (VNGeneratePersonSegmentationRequest), chạy hoàn toàn
// trên máy, không mạng.
//
//   ctlt-tach-nguoi <rộng> <cao> [nhanh|vua|ky] [chinh|tat-ca] [ô cắt cảnh, phẩy ngăn]
//
// stdin : các khung BGRA liên tiếp, mỗi khung rộng×cao×4 byte (ffmpeg -f rawvideo -pix_fmt bgra -).
// stdout: mặt nạ xám 8 bit cùng cỡ, mỗi khung rộng×cao byte (255 = người).
// Dùng chung một VNSequenceRequestHandler cho cả chuỗi ⇒ Vision làm mượt mặt nạ theo thời gian.
// `chinh` (mặc định, macOS 14+): CHỈ người chính (+ người ngang cỡ ở khung đầu cảnh, vd hai người dẫn) — bám theo thời gian
// bằng mặt nạ TỪNG NGƯỜI (VNGeneratePersonInstanceMaskRequest); người đi ngang / người nền nhỏ bị cắt khỏi mặt nạ.
// `tat-ca` = mọi người như cũ (macOS < 14 luôn như vậy). Ô cắt cảnh (số thứ tự khung, từ mốc nối clip của timeline) ⇒ bộ bám
// chọn lại người chính ĐÚNG khung đó thay vì đoán.
//
//   ctlt-tach-nguoi --mat <rộng> <cao>                 mỗi khung một dòng "x y w h" (khuôn mặt lớn nhất, chuẩn 0..1,
//                                                      gốc trên-trái; không có mặt thì lấy người; không có gì: "-")
//   ctlt-tach-nguoi --bam <rộng> <cao> <x> <y> <w> <h>  bám một vùng (khung đầu) qua các khung sau — mỗi khung "x y w h c"
//   ctlt-tach-nguoi --mat-ky <rộng> <cao> [x y]        bám MỘT khuôn mặt (gần điểm x,y chuẩn 0..1 ở khung đầu; bỏ trống = mặt
//                                                      lớn nhất) rồi theo đúng mặt đó: mỗi khung "x y w h nghiêng quay c d"
//                                                      (nghiêng = góc đường nối hai mắt, thuận kim đồng hồ dương; quay = yaw;
//                                                      radian; d = khoảng cách hai mắt / rộng; "-" khi không thấy mặt)
//   ctlt-tach-nguoi --hieu <rộng> <cao> [ocr 1|0]          L1 hiểu video: mỗi khung MỘT dòng JSON {m: mặt [[x y w h]],
//                                                      n: người, c: nhãn phân loại [[tên, độ tin]], o: chữ OCR [[chữ, tin,
//                                                      [x y w h]]], s: vùng nổi bật [x y w h] | null, d: động vật số lượng}
//   ctlt-tach-nguoi --luoi <rộng> <cao> <cột> <ra.jpg> <nhãn…>   L1 contact sheet: đọc N khung BGRA (N = số nhãn), xếp lưới,
//                                                      in nhãn (timecode) góc trên-trái từng ô, ghi JPEG
let cheDoTheo: String? = CommandLine.arguments.count > 1 && CommandLine.arguments[1].hasPrefix("--") ? CommandLine.arguments[1] : nil
import CoreImage
import CoreText
import ImageIO
import CoreVideo
import Foundation
import Vision

let args = cheDoTheo == nil ? CommandLine.arguments : Array(CommandLine.arguments.dropFirst())
guard args.count >= 3, let W = Int(args[1]), let H = Int(args[2]), W > 0, H > 0, W <= 8192, H <= 8192 else {
  FileHandle.standardError.write("cach dung: ctlt-tach-nguoi <rong> <cao> [nhanh|vua|ky]\n".data(using: .utf8)!)
  exit(2)
}
let muc: VNGeneratePersonSegmentationRequest.QualityLevel = {
  switch args.count > 3 ? args[3] : "vua" {
  case "nhanh": return .fast
  case "ky": return .accurate
  default: return .balanced
  }
}()

func taoPb(_ buf: inout [UInt8]) -> CVPixelBuffer? {
  var pb: CVPixelBuffer?
  let st = buf.withUnsafeMutableBytes { p -> CVReturn in
    CVPixelBufferCreateWithBytes(nil, W, H, kCVPixelFormatType_32BGRA, p.baseAddress!, W * 4, nil, nil, nil, &pb)
  }
  return st == kCVReturnSuccess ? pb : nil
}

/// Khung Vision (gốc dưới-trái) ⇒ chuẩn gốc trên-trái.
func dong(_ r: CGRect, _ c: Float? = nil) -> String {
  let s = String(format: "%.4f %.4f %.4f %.4f", r.minX, 1 - r.maxY, r.width, r.height)
  return c == nil ? s + "\n" : s + String(format: " %.3f\n", c!)
}

// ── L1: hiểu khung (mặt / người / nhãn / chữ / nổi bật) + contact sheet ────────────────────────────────────────
func docKhung(_ n: Int) -> Data? {
  var d = Data(capacity: n)
  while d.count < n { let p = FileHandle.standardInput.readData(ofLength: n - d.count); if p.isEmpty { break }; d.append(p) }
  return d.count < n ? nil : d
}
func hop(_ r: CGRect) -> [Double] { [Double(r.minX), Double(1 - r.maxY), Double(r.width), Double(r.height)].map { ($0 * 1000).rounded() / 1000 } }

if cheDoTheo == "--hieu" {
  let n = W * H * 4
  var buf = [UInt8](repeating: 0, count: n)
  let coOcr = !(args.count > 3 && args[3] == "0")
  var ngonNguOcr: [String] = ["en-US"]
  let thuOcr = VNRecognizeTextRequest()
  thuOcr.recognitionLevel = .accurate
  if let ds = try? thuOcr.supportedRecognitionLanguages() {
    let vi = ds.filter { $0.hasPrefix("vi") }
    ngonNguOcr = vi + ["en-US"]
  }
  while let d = docKhung(n) {
    d.copyBytes(to: &buf, count: n)
    guard let pb = taoPb(&buf) else { FileHandle.standardOutput.write("{}\n".data(using: .utf8)!); continue }
    let mat = VNDetectFaceRectanglesRequest()
    let nguoi = VNDetectHumanRectanglesRequest()
    nguoi.upperBodyOnly = false
    let loai = VNClassifyImageRequest()
    let noi = VNGenerateAttentionBasedSaliencyImageRequest()
    let dv = VNRecognizeAnimalsRequest()
    var ds: [VNRequest] = [mat, nguoi, loai, noi, dv]
    let chu = VNRecognizeTextRequest()
    if coOcr {
      chu.recognitionLevel = .accurate
      chu.recognitionLanguages = ngonNguOcr
      chu.usesLanguageCorrection = true
      chu.minimumTextHeight = 0.025
      ds.append(chu)
    }
    try? VNImageRequestHandler(cvPixelBuffer: pb, options: [:]).perform(ds)
    var o: [String: Any] = [:]
    o["m"] = (mat.results ?? []).filter { $0.confidence > 0.5 }.map { hop($0.boundingBox) }
    o["n"] = (nguoi.results ?? []).filter { $0.confidence > 0.5 }.map { hop($0.boundingBox) }
    o["c"] = (loai.results ?? []).filter { $0.confidence >= 0.25 }.prefix(6).map { [$0.identifier, ((Double($0.confidence) * 100).rounded()) / 100] as [Any] }
    o["d"] = (dv.results ?? []).count
    if let s = noi.results?.first?.salientObjects?.max(by: { $0.confidence < $1.confidence }) { o["s"] = hop(s.boundingBox) } else { o["s"] = NSNull() }
    if coOcr {
      o["o"] = (chu.results ?? []).compactMap { r -> [Any]? in
        guard let c = r.topCandidates(1).first, c.confidence >= 0.4 else { return nil }
        return [c.string, ((Double(c.confidence) * 100).rounded()) / 100, hop(r.boundingBox)]
      }
    }
    let j = (try? JSONSerialization.data(withJSONObject: o)) ?? "{}".data(using: .utf8)!
    FileHandle.standardOutput.write(j)
    FileHandle.standardOutput.write("\n".data(using: .utf8)!)
  }
  exit(0)
}

if cheDoTheo == "--luoi" {
  guard args.count >= 6, let cot = Int(args[3]), cot > 0 else { exit(2) }
  let raTep = args[4]
  let nhan = Array(args[5...])
  let hang = (nhan.count + cot - 1) / cot
  let gian = 4
  let CW = cot * W + (cot + 1) * gian, CH = hang * H + (hang + 1) * gian
  let rgb = CGColorSpaceCreateDeviceRGB()
  guard let ctx = CGContext(data: nil, width: CW, height: CH, bitsPerComponent: 8, bytesPerRow: CW * 4, space: rgb,
                            bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue) else { exit(3) }
  ctx.setFillColor(CGColor(red: 0.08, green: 0.08, blue: 0.1, alpha: 1))
  ctx.fill(CGRect(x: 0, y: 0, width: CW, height: CH))
  let n = W * H * 4
  let co = max(11.0, Double(H) * 0.085)
  let font = CTFontCreateWithName("Helvetica-Bold" as CFString, co, nil)
  for (i, ten) in nhan.enumerated() {
    guard let d = docKhung(n) else { break }
    let x = gian + (i % cot) * (W + gian)
    let yTren = gian + (i / cot) * (H + gian)
    let y = CH - yTren - H  // CG gốc dưới-trái
    if let prov = CGDataProvider(data: d as CFData),
       let img = CGImage(width: W, height: H, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: W * 4, space: rgb,
                         bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.noneSkipFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue),
                         provider: prov, decode: nil, shouldInterpolate: true, intent: .defaultIntent) {
      ctx.draw(img, in: CGRect(x: x, y: y, width: W, height: H))
    }
    let thuocTinh: [NSAttributedString.Key: Any] = [NSAttributedString.Key(kCTFontAttributeName as String): font,
                                                    NSAttributedString.Key(kCTForegroundColorAttributeName as String): CGColor(red: 1, green: 1, blue: 1, alpha: 1)]
    let dong = CTLineCreateWithAttributedString(NSAttributedString(string: ten, attributes: thuocTinh))
    let b = CTLineGetBoundsWithOptions(dong, [])
    let pad = co * 0.3
    ctx.setFillColor(CGColor(red: 0, green: 0, blue: 0, alpha: 0.72))
    ctx.fill(CGRect(x: Double(x), y: Double(y + H) - co - 2 * pad, width: b.width + 2 * pad, height: co + 2 * pad))
    ctx.textPosition = CGPoint(x: Double(x) + pad, y: Double(y + H) - co - pad + co * 0.22)
    CTLineDraw(dong, ctx)
  }
  guard let anh = ctx.makeImage(),
        let dich = CGImageDestinationCreateWithURL(URL(fileURLWithPath: raTep) as CFURL, "public.jpeg" as CFString, 1, nil) else { exit(4) }
  CGImageDestinationAddImage(dich, anh, [kCGImageDestinationLossyCompressionQuality: 0.72] as CFDictionary)
  exit(CGImageDestinationFinalize(dich) ? 0 : 5)
}

if let che = cheDoTheo, che != "--thu-chon" {
  let n = W * H * 4
  var buf = [UInt8](repeating: 0, count: n)
  let handler = VNSequenceRequestHandler()
  var bam: VNDetectedObjectObservation? = nil
  if che == "--bam" {
    guard args.count >= 7, let x = Double(args[3]), let y = Double(args[4]), let w = Double(args[5]), let h = Double(args[6]) else { exit(2) }
    bam = VNDetectedObjectObservation(boundingBox: CGRect(x: x, y: 1 - y - h, width: w, height: h))
  }
  var tamTruoc: CGPoint? = nil
  var coTruoc: CGFloat = 0.3
  if che == "--mat-ky", args.count >= 5, let x = Double(args[3]), let y = Double(args[4]) { tamTruoc = CGPoint(x: x, y: 1 - y); coTruoc = 0.5 }
  while true {
    var d = Data(capacity: n)
    while d.count < n { let p = FileHandle.standardInput.readData(ofLength: n - d.count); if p.isEmpty { break }; d.append(p) }
    if d.count < n { break }
    d.copyBytes(to: &buf, count: n)
    guard let pb = taoPb(&buf) else { FileHandle.standardOutput.write("-\n".data(using: .utf8)!); continue }
    var ra = "-\n"
    if che == "--mat-ky" {
      // K3 — bám mặt kèm cỡ + góc nghiêng: chọn mặt GẦN mặt khung trước nhất (không nhảy sang người đi ngang).
      let mat = VNDetectFaceLandmarksRequest()
      try? VNImageRequestHandler(cvPixelBuffer: pb, options: [:]).perform([mat])
      let ds = mat.results ?? []
      var chon: VNFaceObservation? = nil
      if let t = tamTruoc {
        chon = ds.min(by: { hypot($0.boundingBox.midX - t.x, $0.boundingBox.midY - t.y) < hypot($1.boundingBox.midX - t.x, $1.boundingBox.midY - t.y) })
        // Mặt gần nhất mà xa hơn 1,5 lần cỡ mặt cũ ⇒ coi như mất dấu ở khung này (không nhảy).
        if let c = chon, hypot(c.boundingBox.midX - t.x, c.boundingBox.midY - t.y) > 1.5 * coTruoc { chon = nil }
      } else {
        chon = ds.max(by: { $0.boundingBox.width * $0.boundingBox.height < $1.boundingBox.width * $1.boundingBox.height })
      }
      if let f = chon {
        tamTruoc = CGPoint(x: f.boundingBox.midX, y: f.boundingBox.midY)
        coTruoc = max(f.boundingBox.width, f.boundingBox.height)
        let r = f.boundingBox
        // Góc nghiêng đo từ ĐƯỜNG NỐI HAI MẮT (px ảnh, gốc trên-trái, thuận kim đồng hồ là dương) — `roll` của Vision nhiễu ±5°
        // và lệch tới 1,5 lần (đo: xoay ảnh 20° ⇒ báo ~30°). Không có điểm mắt thì lùi về roll. d = khoảng cách hai mắt (chuẩn theo rộng).
        var goc = -(f.roll?.doubleValue ?? 0)
        var d = 0.0
        if let lm = f.landmarks, let tr = lm.leftEye, let ph = lm.rightEye, tr.pointCount > 0, ph.pointCount > 0 {
          let tb = { (v: VNFaceLandmarkRegion2D) -> CGPoint in
            let ps = v.pointsInImage(imageSize: CGSize(width: W, height: H))
            return CGPoint(x: ps.map { $0.x }.reduce(0, +) / CGFloat(ps.count), y: ps.map { $0.y }.reduce(0, +) / CGFloat(ps.count))
          }
          let a = tb(tr), b = tb(ph)
          // Vision: gốc dưới-trái ⇒ đổi dấu y. Hai mắt sắp theo x ảnh để góc nằm trong (−90°, 90°).
          let (p, q) = a.x <= b.x ? (a, b) : (b, a)
          goc = Double(atan2(-(q.y - p.y), q.x - p.x))
          d = Double(hypot(q.x - p.x, q.y - p.y)) / Double(W)
        }
        ra = String(format: "%.4f %.4f %.4f %.4f %.4f %.4f %.3f %.4f\n", r.minX, 1 - r.maxY, r.width, r.height, goc, f.yaw?.doubleValue ?? 0, f.confidence, d)
      }
    } else if che == "--bam", let truoc = bam {
      let r = VNTrackObjectRequest(detectedObjectObservation: truoc)
      r.trackingLevel = .accurate
      if (try? handler.perform([r], on: pb)) != nil, let o = r.results?.first as? VNDetectedObjectObservation {
        if o.confidence > 0.25 { bam = o }
        ra = dong(o.boundingBox, o.confidence)
      }
    } else {
      let mat = VNDetectFaceRectanglesRequest()
      let nguoi = VNDetectHumanRectanglesRequest()
      nguoi.upperBodyOnly = true
      try? VNImageRequestHandler(cvPixelBuffer: pb, options: [:]).perform([mat, nguoi])
      let lon = { (ds: [VNDetectedObjectObservation]) in ds.max(by: { $0.boundingBox.width * $0.boundingBox.height < $1.boundingBox.width * $1.boundingBox.height }) }
      if let f = lon(mat.results ?? []) { ra = dong(f.boundingBox) } else if let p = lon(nguoi.results ?? []) { ra = dong(p.boundingBox) }
    }
    FileHandle.standardOutput.write(ra.data(using: .utf8)!)
  }
  exit(0)
}

// ── MATNGUOI047: chỉ giữ người chính, bám theo thời gian ─────────────────────────────────────────────────────────
// Mặt nạ "accurate" (từng lọn tóc) vẫn lấy từ VNGeneratePersonSegmentationRequest; mặt nạ TỪNG NGƯỜI (thô hơn) chỉ dùng
// làm CỬA: vùng (nới rộng) của người được giữ ⇒ ngoài cửa = 0. Người chính chọn ở khung đầu cảnh theo diện tích × gần tâm;
// người khác ≥ ½ diện tích người chính lúc đó cũng giữ (hai người dẫn). Khung sau: ghép theo IoU với hộp khung trước —
// người MỚI vào (đi ngang) không ghép được ⇒ bị cắt. Mất dấu ≤ 0,5 s ⇒ giữ hộp cũ (nới) làm cửa chữ nhật; khung cắt cảnh
// của timeline (đối số) hoặc ≥ 10 khung liền không ghép được ai trong khi có người ⇒ chọn lại.
let chiChinh = !(args.count > 4 && args[4] == "tat-ca")
let goBam = ProcessInfo.processInfo.environment["CTLT_GO_BAM"] == "1"
let oCat = Set((args.count > 5 ? args[5] : "").split(separator: ",").compactMap { Int($0) })

struct HopNguoi { var x0: Double; var y0: Double; var x1: Double; var y1: Double; var dt: Double; var nhan: Int }
struct BamNguoi { var hop: HopNguoi; var mat: Int }

func iou(_ a: HopNguoi, _ b: HopNguoi) -> Double {
  let ix = max(0, min(a.x1, b.x1) - max(a.x0, b.x0)), iy = max(0, min(a.y1, b.y1) - max(a.y0, b.y0))
  let gi = ix * iy
  let hop = (a.x1 - a.x0) * (a.y1 - a.y0) + (b.x1 - b.x0) * (b.y1 - b.y0) - gi
  return hop > 0 ? gi / hop : 0
}

/// Chọn người giữ ở khung đầu cảnh (thuần, có test qua --thu-chon): người chính = diện tích × (1 − 0,6·khoảng cách tới tâm/0,71);
/// thêm người có diện tích ≥ ½ người chính.
func chonDau(_ ds: [HopNguoi]) -> [HopNguoi] {
  let diem = { (h: HopNguoi) -> Double in
    let cx = (h.x0 + h.x1) / 2 - 0.5, cy = (h.y0 + h.y1) / 2 - 0.5
    return h.dt * (1 - 0.6 * min(1, hypot(cx, cy) / 0.71))
  }
  guard let chinh = ds.max(by: { diem($0) < diem($1) }) else { return [] }
  return ds.filter { $0.nhan == chinh.nhan || $0.dt >= 0.5 * chinh.dt }
}

/// Một bước bám: trả (nhãn giữ ở khung này, hộp chữ nhật giữ tạm cho người mất dấu).
struct BoBam {
  var ds: [BamNguoi] = []
  var khongKhop = 0
  mutating func buoc(_ nguoi: [HopNguoi]) -> (nhan: Set<Int>, tam: [HopNguoi]) {
    if ds.isEmpty {
      ds = chonDau(nguoi).map { BamNguoi(hop: $0, mat: 0) }
      khongKhop = 0
      return (Set(ds.map { $0.hop.nhan }), [])
    }
    var dung = Set<Int>(), nhan = Set<Int>()
    for i in ds.indices {
      var tot = -1.0, chon: HopNguoi? = nil
      for n in nguoi where !dung.contains(n.nhan) {
        let v = iou(ds[i].hop, n)
        if v > tot { tot = v; chon = n }
      }
      if let c = chon, tot >= 0.15 { ds[i].hop = c; ds[i].mat = 0; dung.insert(c.nhan); nhan.insert(c.nhan) } else { ds[i].mat += 1 }
    }
    khongKhop = nhan.isEmpty && !nguoi.isEmpty ? khongKhop + 1 : 0
    ds.removeAll { $0.mat > 15 }
    // ≥ 10 khung (1/3 s) không ghép được ai trong khi có người ⇒ cảnh đã đổi (máy lia, cắt không qua timeline) ⇒ chọn lại.
    // Không đặt ngắn hơn: người đi ngang che người chính vài khung sẽ bị chọn nhầm làm người chính.
    if ds.isEmpty || khongKhop >= 10 { ds = []; return buoc(nguoi) }
    return (nhan, ds.filter { $0.mat > 0 }.map { $0.hop })
  }
}

if cheDoTheo == "--thu-chon" {
  // Kiểm bộ bám không cần Vision: `--thu-chon 1 1 - - <ô cắt>`; stdin mỗi dòng một khung "nhãn x0 y0 x1 y1 dt;…" (trống =
  // không ai) ⇒ stdout nhãn giữ + số hộp tạm "1,2|0".
  var bo = BoBam()
  var k = 0
  while let dongVao = readLine() {
    if oCat.contains(k) { bo = BoBam() }
    k += 1
    let ds = dongVao.split(separator: ";").compactMap { p -> HopNguoi? in
      let s = p.split(separator: " ").compactMap { Double($0) }
      return s.count == 6 ? HopNguoi(x0: s[1], y0: s[2], x1: s[3], y1: s[4], dt: s[5], nhan: Int(s[0])) : nil
    }
    let (n, t) = bo.buoc(ds)
    print(n.sorted().map(String.init).joined(separator: ",") + "|" + String(t.count))
  }
  exit(0)
}

/// Nới vùng (max lọc tách hai chiều, bán kính r ô) — tại chỗ. `nguoc` = co vùng (nới phần nền).
func noiVung(_ a: inout [UInt8], _ w: Int, _ h: Int, _ r: Int, nguoc: Bool = false) {
  if r <= 0 || w == 0 || h == 0 { return }
  let bat: UInt8 = nguoc ? 0 : 255, tat: UInt8 = nguoc ? 255 : 0
  var tg = [UInt8](repeating: tat, count: w * h)
  for y in 0..<h { var con = 0
    for x in 0..<(w + r) {
      if x < w, a[y * w + x] == bat { con = 2 * r + 1 }
      if con > 0 { let xx = x - r; if xx >= 0 && xx < w { tg[y * w + xx] = bat }; con -= 1 }
    }
  }
  for i in 0..<(w * h) { a[i] = tat }
  for x in 0..<w { var con = 0
    for y in 0..<(h + r) {
      if y < h, tg[y * w + x] == bat { con = 2 * r + 1 }
      if con > 0 { let yy = y - r; if yy >= 0 && yy < h { a[yy * w + x] = bat }; con -= 1 }
    }
  }
}

/// Mặt nạ nhãn (OneComponent8, 0 = nền) ⇒ mỗi người: vùng SẠCH + hộp + diện tích (chuẩn 0..1, gốc trên-trái).
/// Mặt nạ từng người của Vision LẤM TẤM: điểm lẻ của nhãn này rải ở góc khung và lẫn vào mép người kia (đo: ảnh hai người,
/// nhãn 1 có điểm ở góc trên-trái và trong vùng nhãn 2 ⇒ hộp nhãn 1 phủ CẢ khung, cửa rò sang người đi ngang). Làm sạch: co 2 ô
/// rồi giữ thành phần liên thông LỚN NHẤT.
struct NhanSach { var w = 0; var h = 0; var ds: [HopNguoi] = []; var vung: [Int: [UInt8]] = [:] }
func docNhan(_ m: CVPixelBuffer) -> NhanSach {
  CVPixelBufferLockBaseAddress(m, .readOnly)
  defer { CVPixelBufferUnlockBaseAddress(m, .readOnly) }
  let w = CVPixelBufferGetWidth(m), h = CVPixelBufferGetHeight(m), bpr = CVPixelBufferGetBytesPerRow(m)
  guard let goc = CVPixelBufferGetBaseAddress(m), w > 0, h > 0 else { return NhanSach() }
  let p = goc.assumingMemoryBound(to: UInt8.self)
  var cac = Set<Int>()
  for y in 0..<h { for x in 0..<w { let v = Int(p[y * bpr + x]); if v != 0 { cac.insert(v) } } }
  var kq = NhanSach(w: w, h: h)
  var nhanO = [Int32](repeating: 0, count: w * h)
  for v in cac.sorted() {
    var b = [UInt8](repeating: 0, count: w * h)
    for y in 0..<h { for x in 0..<w where Int(p[y * bpr + x]) == v { b[y * w + x] = 255 } }
    noiVung(&b, w, h, 2, nguoc: true)
    // Thành phần liên thông (4 hướng) lớn nhất.
    for i in 0..<(w * h) { nhanO[i] = 0 }
    var so: Int32 = 0, tot: Int32 = 0, totDem = 0
    var ngan: [Int] = []
    for i0 in 0..<(w * h) where b[i0] != 0 && nhanO[i0] == 0 {
      so += 1; var dem = 0
      nhanO[i0] = so; ngan.append(i0)
      while let i = ngan.popLast() {
        dem += 1
        let x = i % w, y = i / w
        for (xx, yy) in [(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)] where xx >= 0 && xx < w && yy >= 0 && yy < h {
          let k = yy * w + xx
          if b[k] != 0 && nhanO[k] == 0 { nhanO[k] = so; ngan.append(k) }
        }
      }
      if dem > totDem { totDem = dem; tot = so }
    }
    if totDem < max(8, w * h / 2000) { continue }  // vụn (< 0,05 % khung) ⇒ không phải người
    var x0 = w, y0 = h, x1 = -1, y1 = -1
    var vung = [UInt8](repeating: 0, count: w * h)
    for i in 0..<(w * h) where nhanO[i] == tot {
      vung[i] = 255
      let x = i % w, y = i / w
      if x < x0 { x0 = x }; if x > x1 { x1 = x }; if y < y0 { y0 = y }; if y > y1 { y1 = y }
    }
    kq.ds.append(HopNguoi(x0: Double(x0) / Double(w), y0: Double(y0) / Double(h), x1: Double(x1 + 1) / Double(w), y1: Double(y1 + 1) / Double(h),
                          dt: Double(totDem) / Double(w * h), nhan: v))
    kq.vung[v] = vung
  }
  return kq
}

/// Cửa W×H (0/255): vùng sạch của người giữ (nới ~3 % cạnh dài + 2 ô bù phần co) + hộp tạm (nới 12 %).
func dungCua(_ ns: NhanSach, _ giu: Set<Int>, _ tam: [HopNguoi], _ cua: inout [UInt8]) {
  let w = ns.w, h = ns.h
  if w == 0 || h == 0 { for i in 0..<cua.count { cua[i] = 0 } } else {
    var lo = [UInt8](repeating: 0, count: w * h)
    for v in giu { if let g = ns.vung[v] { for i in 0..<(w * h) where g[i] != 0 { lo[i] = 255 } } }
    noiVung(&lo, w, h, max(2, Int((Double(max(w, h)) * 0.03).rounded())) + 2)
    for yy in 0..<H {
      let sy = min(h - 1, yy * h / H)
      for xx in 0..<W { cua[yy * W + xx] = lo[sy * w + min(w - 1, xx * w / W)] }
    }
  }
  for b in tam {
    let mx = (b.x1 - b.x0) * 0.12, my = (b.y1 - b.y0) * 0.12
    let xa = max(0, Int((b.x0 - mx) * Double(W))), xb = min(W, Int(((b.x1 + mx) * Double(W)).rounded(.up)))
    let ya = max(0, Int((b.y0 - my) * Double(H))), yb = min(H, Int(((b.y1 + my) * Double(H)).rounded(.up)))
    if xa < xb && ya < yb { for y in ya..<yb { for x in xa..<xb { cua[y * W + x] = 255 } } }
  }
}

let req = VNGeneratePersonSegmentationRequest()
req.qualityLevel = muc
req.outputPixelFormat = kCVPixelFormatType_OneComponent8
let seq = VNSequenceRequestHandler()
let ci = CIContext(options: [.useSoftwareRenderer: false])
let coKhung = W * H * 4
var vao = [UInt8](repeating: 0, count: coKhung)
var ra = [UInt8](repeating: 0, count: W * H)
let stdin = FileHandle.standardInput
let stdout = FileHandle.standardOutput
let xam = CGColorSpaceCreateDeviceGray()

func docDu(_ n: Int) -> Data? {
  var d = Data(capacity: n)
  while d.count < n {
    let p = stdin.readData(ofLength: n - d.count)
    if p.isEmpty { return d.isEmpty ? nil : nil }
    d.append(p)
  }
  return d
}

var soKhung = 0
var boBam = BoBam()
var cua = [UInt8](repeating: 0, count: W * H)
while let d = docDu(coKhung) {
  d.copyBytes(to: &vao, count: coKhung)
  if oCat.contains(soKhung) { boBam = BoBam() }
  var pb: CVPixelBuffer?
  let st = vao.withUnsafeMutableBytes { p -> CVReturn in
    CVPixelBufferCreateWithBytes(nil, W, H, kCVPixelFormatType_32BGRA, p.baseAddress!, W * 4, nil, nil, nil, &pb)
  }
  var xong = false
  if st == kCVReturnSuccess, let pb = pb {
    do {
      try seq.perform([req], on: pb)
      if let m = req.results?.first?.pixelBuffer {
        // Mặt nạ của Vision nhỏ hơn khung — phóng về đúng W×H.
        let mi = CIImage(cvPixelBuffer: m)
        let sx = CGFloat(W) / mi.extent.width
        let sy = CGFloat(H) / mi.extent.height
        let to = mi.transformed(by: CGAffineTransform(scaleX: sx, y: sy))
        ra.withUnsafeMutableBytes { p in
          ci.render(to, toBitmap: p.baseAddress!, rowBytes: W, bounds: CGRect(x: 0, y: 0, width: W, height: H), format: .L8, colorSpace: xam)
        }
        xong = true
        if chiChinh, #available(macOS 14.0, *) {
          let rq = VNGeneratePersonInstanceMaskRequest()
          if (try? VNImageRequestHandler(cvPixelBuffer: pb, options: [:]).perform([rq])) != nil, let o = rq.results?.first {
            let ns = docNhan(o.instanceMask)
            let (giu, tam) = boBam.buoc(ns.ds)
            if goBam { FileHandle.standardError.write("k\(soKhung) ds=\(ns.ds.map { String(format: "%ld:%.2f-%.2f,%.2f-%.2f a%.3f", $0.nhan, $0.x0, $0.x1, $0.y0, $0.y1, $0.dt) }) giu=\(giu.sorted()) tam=\(tam.count)\n".data(using: .utf8)!) }
            // Không ai trong mặt nạ từng người và không có ai để giữ ⇒ để nguyên (không đoán).
            if !(giu.isEmpty && tam.isEmpty && ns.ds.isEmpty) {
              dungCua(ns, giu, tam, &cua)
              for i in 0..<ra.count where cua[i] == 0 { ra[i] = 0 }
            }
          } else {
            let (giu, tam) = boBam.buoc([])
            if !giu.isEmpty || !tam.isEmpty { dungCua(NhanSach(), [], tam, &cua); for i in 0..<ra.count where cua[i] == 0 { ra[i] = 0 } }
          }
        }
      }
    } catch {
      FileHandle.standardError.write("loi vision: \(error)\n".data(using: .utf8)!)
    }
  }
  if !xong { for i in 0..<ra.count { ra[i] = 0 } }
  stdout.write(Data(ra))
  soKhung += 1
}
FileHandle.standardError.write("xong \(soKhung) khung\n".data(using: .utf8)!)
