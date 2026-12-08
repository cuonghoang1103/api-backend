// ve.swift <spec.json> <thư mục ra> — vẽ lớp phủ PNG (540×1174, nền trong suốt) cho từng đoạn video hướng dẫn.
// spec: {"tieuDe": "...", "phuDe": "...", "doan": [{"chu": "...", "viTri": "tren|giua|duoi", "khung": [x,y,w,h] (toạ độ ảnh 1206×2622), "viDu": "..."}]}
import AppKit
import Foundation

let W: CGFloat = 540, H: CGFloat = 1174, K: CGFloat = 540.0 / 1206.0
struct Doan: Decodable { var chu: String; var viTri: String?; var y: CGFloat?; var khung: [[CGFloat]]?; var viDu: String? }
struct Spec: Decodable { var tieuDe: String; var phuDe: String; var mau: String; var doan: [Doan] }

let args = CommandLine.arguments
let spec = try! JSONDecoder().decode(Spec.self, from: Data(contentsOf: URL(fileURLWithPath: args[1])))
let ra = args[2]
try? FileManager.default.createDirectory(atPath: ra, withIntermediateDirectories: true)

func mau(_ hex: String, _ a: CGFloat = 1) -> NSColor {
    var v: UInt64 = 0; Scanner(string: hex.replacingOccurrences(of: "#", with: "")).scanHexInt64(&v)
    return NSColor(srgbRed: CGFloat((v >> 16) & 255) / 255, green: CGFloat((v >> 8) & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: a)
}
let chinh = mau(spec.mau)

func font(_ size: CGFloat, _ w: NSFont.Weight) -> NSFont { NSFont.systemFont(ofSize: size, weight: w) }

/// Vẽ chữ nhiều dòng giữa khung, trả chiều cao thật.
func doCao(_ s: NSAttributedString, rong: CGFloat) -> CGFloat {
    ceil(s.boundingRect(with: NSSize(width: rong, height: 2000), options: [.usesLineFragmentOrigin, .usesFontLeading]).height)
}
func chuCanGiua(_ text: String, _ f: NSFont, _ c: NSColor) -> NSAttributedString {
    let p = NSMutableParagraphStyle(); p.alignment = .center; p.lineSpacing = 2
    return NSAttributedString(string: text, attributes: [.font: f, .foregroundColor: c, .paragraphStyle: p])
}

func luu(_ ten: String, _ ve: (CGContext) -> Void) {
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(W), pixelsHigh: Int(H), bitsPerSample: 8, samplesPerPixel: 4,
                               hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    let g = NSGraphicsContext(bitmapImageRep: rep)!
    NSGraphicsContext.saveGraphicsState(); NSGraphicsContext.current = g
    let cg = g.cgContext
    // Toạ độ kiểu màn hình: gốc trên-trái.
    cg.translateBy(x: 0, y: H); cg.scaleBy(x: 1, y: -1)
    let ctx = NSGraphicsContext(cgContext: cg, flipped: true); NSGraphicsContext.current = ctx
    ve(cg)
    NSGraphicsContext.restoreGraphicsState()
    try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: "\(ra)/\(ten).png"))
}

func theBo(_ r: CGRect, _ nen: NSColor, _ bo: CGFloat = 22, vien: NSColor? = nil) {
    let p = NSBezierPath(roundedRect: r, xRadius: bo, yRadius: bo)
    nen.setFill(); p.fill()
    if let vien { vien.setStroke(); p.lineWidth = 3; p.stroke() }
}

/// Phụ đề: hộp tối, chữ trắng to; số bước ở góc.
@discardableResult func phuDe(_ text: String, viTri: String, y yEp: CGFloat?, buoc: String?) -> CGRect {
    let rong: CGFloat = W - 56
    let s = chuCanGiua(text, font(27, .heavy), .white)
    let h = doCao(s, rong: rong - 36) + 30
    let y: CGFloat = yEp ?? (viTri == "tren" ? 150 : viTri == "giua" ? (H - h) / 2 : H - h - 46)
    let r = CGRect(x: 28, y: y, width: rong, height: h)
    let bong = NSShadow(); bong.shadowColor = NSColor.black.withAlphaComponent(0.35); bong.shadowBlurRadius = 10; bong.shadowOffset = NSSize(width: 0, height: -3)
    NSGraphicsContext.saveGraphicsState(); bong.set()
    theBo(r, NSColor(white: 0.07, alpha: 0.86), 22)
    NSGraphicsContext.restoreGraphicsState()
    // Dải màu trò ở cạnh trái
    theBo(CGRect(x: 28, y: y, width: 9, height: h), chinh, 4)
    s.draw(with: CGRect(x: 46, y: y + 15, width: rong - 36, height: h), options: [.usesLineFragmentOrigin, .usesFontLeading])
    if let buoc {
        let b = NSAttributedString(string: buoc, attributes: [.font: font(15, .heavy), .foregroundColor: NSColor.white])
        let bw = b.size().width + 18
        let br = CGRect(x: W - 28 - bw - 10, y: y - 15, width: bw, height: 28)
        theBo(br, chinh, 14)
        b.draw(at: CGPoint(x: br.minX + 9, y: br.minY + 5))
    }
    return r
}

/// Khung nhấn: viền vàng dày + mũi tên chỉ xuống/lên.
func khungNhan(_ k: [CGFloat]) {
    let r = CGRect(x: k[0] * K, y: k[1] * K, width: k[2] * K, height: k[3] * K).insetBy(dx: -6, dy: -6)
    let p = NSBezierPath(roundedRect: r, xRadius: 16, yRadius: 16)
    NSColor(srgbRed: 1, green: 0.84, blue: 0.04, alpha: 0.18).setFill(); p.fill()
    NSColor(srgbRed: 1, green: 0.84, blue: 0.04, alpha: 1).setStroke(); p.lineWidth = 6; p.stroke()
}

func viDu(_ text: String, canh pd: CGRect, duoi: Bool) {
    let s = chuCanGiua(text, font(34, .heavy), NSColor(white: 0.1, alpha: 1))
    let rong: CGFloat = W - 90
    let h = doCao(s, rong: rong - 30) + 34
    let r = CGRect(x: 45, y: duoi ? pd.maxY + 26 : pd.minY - h - 30, width: rong, height: h)
    let bong = NSShadow(); bong.shadowColor = NSColor.black.withAlphaComponent(0.3); bong.shadowBlurRadius = 14
    NSGraphicsContext.saveGraphicsState(); bong.set()
    theBo(r, NSColor.white, 24, vien: chinh)
    NSGraphicsContext.restoreGraphicsState()
    s.draw(with: CGRect(x: r.minX + 15, y: r.minY + 17, width: rong - 30, height: h), options: [.usesLineFragmentOrigin, .usesFontLeading])
}

// Đoạn mở đầu: thẻ tiêu đề
luu("tieu-de") { _ in
    let tt = chuCanGiua(spec.tieuDe, font(40, .black), .white)
    let pd = chuCanGiua(spec.phuDe, font(22, .bold), NSColor.white.withAlphaComponent(0.95))
    let rong = W - 70
    let h1 = doCao(tt, rong: rong - 40), h2 = doCao(pd, rong: rong - 40)
    let h = h1 + h2 + 64
    let r = CGRect(x: 35, y: 300, width: rong, height: h)
    let bong = NSShadow(); bong.shadowColor = NSColor.black.withAlphaComponent(0.35); bong.shadowBlurRadius = 18
    NSGraphicsContext.saveGraphicsState(); bong.set(); theBo(r, chinh, 30); NSGraphicsContext.restoreGraphicsState()
    let badge = NSAttributedString(string: "▶  CÁCH CHƠI · 30 GIÂY", attributes: [.font: font(15, .heavy), .foregroundColor: chinh])
    let bw = badge.size().width + 26
    theBo(CGRect(x: (W - bw) / 2, y: r.minY - 16, width: bw, height: 32), .white, 16)
    badge.draw(at: CGPoint(x: (W - bw) / 2 + 13, y: r.minY - 9))
    tt.draw(with: CGRect(x: r.minX + 20, y: r.minY + 26, width: rong - 40, height: h1), options: [.usesLineFragmentOrigin])
    pd.draw(with: CGRect(x: r.minX + 20, y: r.minY + 36 + h1, width: rong - 40, height: h2), options: [.usesLineFragmentOrigin])
}

for (i, d) in spec.doan.enumerated() {
    luu(String(format: "d%02d", i)) { _ in
        d.khung?.forEach(khungNhan)
        let pd = phuDe(d.chu, viTri: d.viTri ?? "duoi", y: d.y, buoc: "\(i + 1)/\(spec.doan.count)")
        // Thẻ ví dụ: cạnh phụ đề — phía trên nếu phụ đề nằm nửa dưới, phía dưới nếu nằm nửa trên.
        if let v = d.viDu { viDu(v, canh: pd, duoi: pd.midY < H * 0.42) }
    }
}
print("ok \(spec.doan.count + 1) lớp")
