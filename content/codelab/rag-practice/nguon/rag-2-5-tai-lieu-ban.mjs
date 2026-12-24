import { ham, modun } from './_rag.mjs';

export default modun('rag-2-5-tai-lieu-ban', '2.5 Heads of pages in the middle of a sentence', [
  ham({
    ten: ['Take the page heads out', 'Gỡ đầu trang'], kho: 'HARD', phut: 25, kn: ['cleaning text', 'regular expressions', 'counting'],
    mo: ['A gazette repeats the same line at the top of each page: `CÔNG BÁO/Số 131 + 132/Ngày 25-01-2021  17`. Read page by page, it lands in the middle of a sentence. Write `clean(pages)`: `pages` is a list of texts, one for each page. Remove the heads and join the pages to one text.', 'Công báo lặp lại cùng một dòng ở đầu mỗi trang: `CÔNG BÁO/Số 131 + 132/Ngày 25-01-2021  17`. Đọc từng trang thì dòng đó rơi vào giữa câu. Viết `clean(pages)`: `pages` là danh sách chữ, mỗi phần tử một trang. Bỏ các đầu trang và nối các trang thành một đoạn chữ.'],
    yeu: [['A line is a head if it is the **first** line of a page and, without its digits and outer spaces, is the first line of **at least half** of the pages (and of at least two).', 'Một dòng là đầu trang nếu nó là dòng **đầu tiên** của trang và, sau khi bỏ chữ số cùng dấu cách hai đầu, nó là dòng đầu của **ít nhất một nửa** số trang (và ít nhất hai trang).'], ['All other lines stay exactly as they are; pages are joined with `\\n`.', 'Mọi dòng khác giữ nguyên; các trang nối bằng `\\n`.'], ['Empty pages are left out and do not count.', 'Trang trống thì bỏ qua, không tính vào số trang.']],
    dau: `def clean(pages):
    return "\\n".join(pages)
`,
    giai: `import re
from collections import Counter


def plain(line):
    return re.sub(r"\\d+", "", line).strip()


def clean(pages):
    pages = [p.splitlines() for p in pages if p.strip()]
    seen = Counter(plain(p[0]) for p in pages)

    def is_head(line):
        n = seen[plain(line)]
        return n >= 2 and 2 * n >= len(pages)

    # only the first line may go: the same words inside a page are text
    kept = [p[1:] if is_head(p[0]) else p for p in pages]
    return "\\n".join(line for p in kept for line in p)
`,
    ca: [
      ['clean(["CÔNG BÁO/Số 131  16\\nNgười lao động được nghỉ", "CÔNG BÁO/Số 131  17\\nviệc riêng 03 ngày."])', ['two heads with different page numbers', 'hai đầu trang khác số trang'], { mong: "'Người lao động được nghỉ\\nviệc riêng 03 ngày.'" }],
      ['clean(["Điều 1\\na", "Điều 2\\nb", "c\\nd", "e\\nf", "g"])', ['two of five are not half', 'hai trên năm chưa tới một nửa'], { mong: "'Điều 1\\na\\nĐiều 2\\nb\\nc\\nd\\ne\\nf\\ng'" }],
      ['clean(["Chỉ một trang\\nchữ"])', ['a single page', 'chỉ một trang'], { mong: "'Chỉ một trang\\nchữ'" }],
      ['clean(["H 1\\nx\\nH 1", "", "H 2\\ny"])', ['the same words inside a page; an empty page', 'cùng chữ đó nằm giữa trang; một trang trống'], { mong: "'x\\nH 1\\ny'" }],
      ['clean(["H 1\\n  thụt vào", "H 2\\nb", "c", "d"])', ['exactly half; the indent stays', 'đúng một nửa; giữ nguyên thụt đầu dòng'], { mong: "'  thụt vào\\nb\\nc\\nd'" }],
      ['clean([])', ['nothing', 'không có gì'], { mong: "''" }],
    ], an: 2,
    goiY: [['Page numbers differ, so compare the lines without digits: `re.sub(r"\\d+", "", line)`.', 'Số trang mỗi trang một khác, nên so các dòng sau khi bỏ chữ số: `re.sub(r"\\d+", "", line)`.'], ['Count first, over all pages; decide afterwards, page by page.', 'Đếm trước, qua mọi trang; quyết định sau, từng trang một.']],
    loi: [['Removing the line wherever it occurs: a sentence in the text that looks like a head disappears.', 'Xoá dòng đó ở mọi chỗ: câu nào trong bài trông giống đầu trang cũng biến mất.'], ['A fixed pattern for one gazette: in Chapter 10 the next law had another head, and 75 articles kept it.', 'Viết mẫu cố định cho một số Công báo: ở Chương 10, luật kế tiếp có đầu trang khác, và 75 điều còn dính rác.']],
    gt: ['Counting is better than knowing: what stands on top of half of the pages is a head, whatever it says. The digits have to go before counting, otherwise each line is unique. And the rule stays careful: first line only, at least two pages.', 'Đếm thì tốt hơn biết trước: dòng nào nằm trên cùng của một nửa số trang thì là đầu trang, bất kể nó viết gì. Phải bỏ chữ số trước khi đếm, không thì dòng nào cũng là duy nhất. Và luật vẫn dè dặt: chỉ dòng đầu, ít nhất hai trang.'],
    sai: [['so cả chữ số', `from collections import Counter


def clean(pages):
    pages = [p.splitlines() for p in pages if p.strip()]
    seen = Counter(p[0] for p in pages)
    kept = [p[1:] if seen[p[0]] >= 2 and 2 * seen[p[0]] >= len(pages) else p for p in pages]
    return "\\n".join(x for p in kept for x in p)
`], ['xoá ở mọi chỗ', `import re
from collections import Counter


def clean(pages):
    f = lambda x: re.sub(r"\\d+", "", x).strip()
    pages = [p.splitlines() for p in pages if p.strip()]
    seen = Counter(f(p[0]) for p in pages)
    bad = {k for k, n in seen.items() if n >= 2 and 2 * n >= len(pages)}
    return "\\n".join(x for p in pages for x in p if f(x) not in bad)
`], ['luôn bỏ dòng đầu', `def clean(pages):
    return "\\n".join(x for p in pages for x in p.splitlines()[1:])
`]],
    dung: [['dict đếm tay', `import re


def clean(pages):
    real = [p.split("\\n") for p in pages if p.strip()]
    heads = [re.sub("[0-9]", "", p[0]).strip() for p in real]
    out = []
    for head, page in zip(heads, real):
        n = heads.count(head)
        out += page[1:] if n > 1 and n / len(real) >= 0.5 else page
    return "\\n".join(out)
`]],
  }),
]);
