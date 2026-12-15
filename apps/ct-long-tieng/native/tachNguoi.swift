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
let cheDoTheo: String? = CommandLine.arguments.count > 1 && CommandLine.arguments[1].hasPrefix("--") ? CommandLine.arguments[1] : nil
import CoreImage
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
