// OCR đề ảnh bằng Vision của macOS (chạy tại máy, không tốn tiền). stdin: ma\tcode\tso\turl\tduongdan  → stdout: JSON mỗi dòng.
import Vision
import Foundation
import ImageIO
while let l = readLine() {
  autoreleasepool {
    let p = l.components(separatedBy: "\t"); if p.count < 4 { return }
    var data: Data? = nil
    if p.count > 4 && !p[4].isEmpty { data = FileManager.default.contents(atPath: p[4]) }
    if data == nil { for _ in 0..<3 { data = try? Data(contentsOf: URL(string: p[3])!); if data != nil { break }; sleep(2) } }
    var o: [String: Any] = ["ma": p[0], "code": p[1], "so": Int(p[2])!]
    if let d = data, let s = CGImageSourceCreateWithData(d as CFData, nil), let img = CGImageSourceCreateImageAtIndex(s, 0, nil) {
      let r = VNRecognizeTextRequest(); r.recognitionLevel = .accurate; r.usesLanguageCorrection = false; r.recognitionLanguages = ["en-US", "vi-VN"]
      try? VNImageRequestHandler(cgImage: img, options: [:]).perform([r])
      let ds = (r.results ?? []).compactMap { x -> [Any]? in guard let c = x.topCandidates(1).first else { return nil }; return [Int((1 - x.boundingBox.maxY) * Double(img.height)), Int(x.boundingBox.minX * Double(img.width)), c.string, Int(x.boundingBox.width * Double(img.width)), Int(x.boundingBox.height * Double(img.height))] }
      o["w"] = img.width; o["h"] = img.height
      o["t"] = ds.sorted { ($0[0] as! Int) < ($1[0] as! Int) }
    } else { o["loi"] = 1 }
    if let j = try? JSONSerialization.data(withJSONObject: o), let s = String(data: j, encoding: .utf8) { print(s); fflush(stdout) }
  }
}
