import { ham, modun } from './_rag.mjs';

export default modun('rag-7-3-hien-thi-nguon', '7.3 Show the proof', [
  ham({
    ten: ['Mark the quote in the passage', 'Tô câu trích trong đoạn'], kho: 'MEDIUM', phut: 15, kn: ['html.escape', 'XSS'],
    mo: ['Write `marked(passage, quote)`: HTML in which the quote stands between `<mark>` and `</mark>`. The passage comes from a file that anybody in the company may have written.', 'Viết `marked(passage, quote)`: HTML trong đó câu trích nằm giữa `<mark>` và `</mark>`. Đoạn văn lấy từ một tệp mà ai trong công ty cũng có thể đã viết.'],
    yeu: [['All signs of the passage must appear as text: `<` becomes `&lt;` (`html.escape`).', 'Mọi ký tự của đoạn phải hiện ra như chữ: `<` thành `&lt;` (`html.escape`).'], ['Only the first occurrence is marked, exactly as written.', 'Chỉ tô chỗ xuất hiện đầu tiên, đúng nguyên văn.'], ['The quote does not occur: the escaped passage without a mark.', 'Không thấy câu trích: trả về đoạn đã escape, không tô.']],
    dau: `def marked(passage, quote):
    return passage.replace(quote, "<mark>" + quote + "</mark>")
`,
    giai: `from html import escape


def marked(passage, quote):
    # cut first, escape afterwards: each part for itself
    before, found, after = passage.partition(quote)
    if not found:
        return escape(passage)
    return f"{escape(before)}<mark>{escape(found)}</mark>{escape(after)}"
`,
    ca: [
      ['marked("Kết hôn được nghỉ 5 ngày.", "nghỉ 5 ngày")', ['an ordinary passage', 'đoạn bình thường'], { mong: "'Kết hôn được <mark>nghỉ 5 ngày</mark>.'" }],
      ['marked("Xem <img src=x onerror=alert(1)> rồi nộp.", "rồi nộp")', ['a passage with a trap', 'đoạn có cài bẫy'], { mong: "'Xem &lt;img src=x onerror=alert(1)&gt; <mark>rồi nộp</mark>.'" }],
      ['marked("Dưới 5 kg & trên 2 kg", "5 kg & trên")', ['the quote itself has special signs', 'chính câu trích có ký tự đặc biệt'], { mong: "'Dưới <mark>5 kg &amp; trên</mark> 2 kg'" }],
      ['marked("a < b", "không có")', ['not found', 'không thấy'], { mong: "'a &lt; b'" }],
      ['marked("ngày 5, ngày 6", "ngày")', ['twice: only the first', 'có hai chỗ: chỉ tô chỗ đầu'], { mong: "'<mark>ngày</mark> 5, ngày 6'" }],
      ['marked("AT&T amp", "amp")', ['letters that only arise from escaping', 'chữ chỉ xuất hiện do escape'], { mong: "'AT&amp;T <mark>amp</mark>'" }],
    ], an: 3,
    goiY: [['`str.partition(quote)` cuts into three parts: before, the quote, after.', '`str.partition(quote)` cắt làm ba phần: trước, câu trích, sau.'], ['Whoever escapes first searches in another text than the one the model has read.', 'Ai escape trước thì sẽ tìm trong một đoạn chữ khác với đoạn mô hình đã đọc.']],
    loi: [['Escaping the finished HTML: the user reads `&lt;mark&gt;`.', 'Escape cả đoạn HTML đã xong: người dùng đọc thấy `&lt;mark&gt;`.'], ['Escaping first and replacing afterwards: a quote with `&` is no longer found, and “amp” is found where nobody wrote it.', 'Escape trước rồi mới thay: câu trích có `&` không còn tìm thấy, còn chữ “amp” lại tìm thấy ở chỗ chẳng ai viết.']],
    gt: ['A document is input from outside, like a form. If its text reaches the page as HTML, the author of a notice runs a program in the browser of everybody who opens the source.', 'Tài liệu là đầu vào từ bên ngoài, y như một biểu mẫu. Chữ của nó mà lên trang dưới dạng HTML thì người viết thông báo chạy được chương trình trong trình duyệt của bất cứ ai mở nguồn.'],
    sai: [['không escape', `def marked(passage, quote):
    return passage.replace(quote, f"<mark>{quote}</mark>", 1)
`], ['escape trước rồi thay', `from html import escape


def marked(passage, quote):
    return escape(passage).replace(escape(quote), f"<mark>{escape(quote)}</mark>", 1)
`], ['tô mọi chỗ', `from html import escape


def marked(passage, quote):
    return f"<mark>{escape(quote)}</mark>".join(escape(x) for x in passage.split(quote))
`]],
    dung: [['find', `import html


def marked(passage, quote):
    i = passage.find(quote)
    if i == -1:
        return html.escape(passage)
    j = i + len(quote)
    return html.escape(passage[:i]) + "<mark>" + html.escape(quote) + "</mark>" + html.escape(passage[j:])
`]],
  }),
]);
