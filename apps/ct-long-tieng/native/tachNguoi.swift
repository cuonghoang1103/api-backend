// ctlt-tach-nguoi — tách người khỏi nền bằng Apple Vision (VNGeneratePersonSegmentationRequest), chạy hoàn toàn
// trên máy, không mạng.
//
//   ctlt-tach-nguoi <rộng> <cao> [nhanh|vua|ky]
//
// stdin : các khung BGRA liên tiếp, mỗi khung rộng×cao×4 byte (ffmpeg -f rawvideo -pix_fmt bgra -).
// stdout: mặt nạ xám 8 bit cùng cỡ, mỗi khung rộng×cao byte (255 = người).
// Dùng chung một VNSequenceRequestHandler cho cả chuỗi ⇒ Vision làm mượt mặt nạ theo thời gian.
import CoreImage
import CoreVideo
import Foundation
import Vision

let args = CommandLine.arguments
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
