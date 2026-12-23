// Đọc chữ các mẩu ảnh phương án. stdin: mã\tđường dẫn\tngôn ngữ (phẩy)\t0|1 sửa chính tả → stdout: JSON {id, d: [[y, x, cao, chữ, độ tin]]}.
import Vision
import Foundation
import ImageIO
while let l = readLine() {
  autoreleasepool {
    let p = l.components(separatedBy: "\t"); if p.count < 4 { return }
    var o: [String: Any] = ["id": p[0], "d": [[Any]]()]
    if let d = FileManager.default.contents(atPath: p[1]), let s = CGImageSourceCreateWithData(d as CFData, nil), let img = CGImageSourceCreateImageAtIndex(s, 0, nil) {
      let r = VNRecognizeTextRequest(); r.recognitionLevel = .accurate; r.usesLanguageCorrection = p[3] == "1"; r.recognitionLanguages = p[2].components(separatedBy: ","); r.minimumTextHeight = 0
      try? VNImageRequestHandler(cgImage: img, options: [:]).perform([r])
      o["d"] = (r.results ?? []).compactMap { x -> [Any]? in guard let c = x.topCandidates(1).first else { return nil }; return [Double(1 - x.boundingBox.maxY), Double(x.boundingBox.minX), Double(x.boundingBox.height), c.string, Double(c.confidence), Double(x.boundingBox.width)] }
    }
    if let j = try? JSONSerialization.data(withJSONObject: o), let s = String(data: j, encoding: .utf8) { print(s); fflush(stdout) }
  }
}
