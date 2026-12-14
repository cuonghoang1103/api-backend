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
  while true {
    var d = Data(capacity: n)
    while d.count < n { let p = FileHandle.standardInput.readData(ofLength: n - d.count); if p.isEmpty { break }; d.append(p) }
    if d.count < n { break }
    d.copyBytes(to: &buf, count: n)
    guard let pb = taoPb(&buf) else { FileHandle.standardOutput.write("-\n".data(using: .utf8)!); continue }
    var ra = "-\n"
    if che == "--bam", let truoc = bam {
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
