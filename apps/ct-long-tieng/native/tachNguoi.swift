// ctlt-tach-nguoi — tách người khỏi nền bằng Apple Vision (VNGeneratePersonSegmentationRequest), chạy hoàn toàn
// trên máy, không mạng.
//
//   ctlt-tach-nguoi <rộng> <cao> [nhanh|vua|ky]
//
// stdin : các khung BGRA liên tiếp, mỗi khung rộng×cao×4 byte (ffmpeg -f rawvideo -pix_fmt bgra -).
// stdout: mặt nạ xám 8 bit cùng cỡ, mỗi khung rộng×cao byte (255 = người).
// Dùng chung một VNSequenceRequestHandler cho cả chuỗi ⇒ Vision làm mượt mặt nạ theo thời gian.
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

if let che = cheDoTheo {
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
while let d = docDu(coKhung) {
  d.copyBytes(to: &vao, count: coKhung)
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
