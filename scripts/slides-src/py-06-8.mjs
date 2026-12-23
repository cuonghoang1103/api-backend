/** py-06-8 — 6.8 Lab: biến script thành công cụ đồng nghiệp cài được (slug py-6-8-lab). */
import { lamPy, two, box, steps, bg } from './_py-chung.mjs';

export const bai = { slug: 'py-6-8-lab', ten: ['Lab: turn a script into a tool', 'Lab: biến script thành công cụ'] };
export const deck = { key: 'py-06-8', code: 'PY 6.8', title: bai.ten[0], sub: 'Lesson 6.8' };
const c = (x) => `<code class="i">${x}</code>`;
const CU = `import csv, datetime
t = {}
for r in csv.reader(open("day.csv"), delimiter=";"):
    if r[0] == "code": continue
    try:
        t[r[1]] = t.get(r[1], 0) + int(r[2])
    except: pass
print("REPORT", datetime.datetime.now())
for c in t: print(c, t[c])`;
const B = lamPy({ so: '6.8', chuong: 6 }, (t, en, K) => [
  { cover: true, t: t('Lab: turn a script<br>into a tool', 'Lab: biến script<br>thành công cụ'), sub: t('Nine lines that work on one laptop only, on a good day', 'Chín dòng chỉ chạy trên một laptop, và chỉ vào ngày đẹp trời'),
    g: t('<p>A colleague wrote it in ten minutes, and the office has used it for two years. On Friday he leaves. Two hours.</p>', '<p>Một đồng nghiệp viết nó trong mười phút, và văn phòng đã dùng hai năm. Thứ Sáu anh ấy nghỉ việc. Bạn có hai tiếng.</p>') },
  { t: t('⏸ What is wrong with it?', '⏸ Nó sai ở đâu?'), body: two(K.tho(CU, 'report.py'), K.ma('6-8-lab', { tep: 'day.csv', sm: true })) + box('', t('Find at least five things before you go on. <b>Two of them cost the company money, and nobody notices.</b>', 'Tìm ít nhất năm chỗ rồi mới đọc tiếp. <b>Hai trong số đó làm công ty mất tiền mà không ai hay.</b>'), 'do2'),
    g: t('<p>Take a sheet of paper. Naming the mistakes of the old program is half of the new one.</p>', '<p>Lấy một tờ giấy. Gọi tên được lỗi của chương trình cũ là xong một nửa chương trình mới.</p>') },
  { t: t('The two expensive ones', 'Hai chỗ tốn tiền'), giua: true, body: two(box(c('except: pass'), t('throws orders away without a word. The sum is smaller, and it looks like a sum.', 'vứt đơn đi mà không nói một lời. Tổng nhỏ đi, mà nhìn vẫn giống một cái tổng.'), 'do2'), box(c('open("day.csv")'), t('takes the file of the folder where you happen to stand. Perhaps yesterday’s.', 'lấy tệp của thư mục mình tình cờ đang đứng. Có khi là tệp hôm qua.'), 'do2')) + box(t('And the others', 'Và những chỗ khác'), t('no encoding, the file is never closed, a time without a zone, names of one letter, nothing can be tested', 'không ghi mã hoá, tệp không đóng, giờ không có múi giờ, tên một chữ cái, không thử được gì')),
    g: t('<p>The dangerous mistakes are the quiet ones.</p>', '<p>Lỗi nguy hiểm là lỗi im lặng.</p>') },
  { t: t('What you build', 'Bạn dựng cái gì'), giua: true, body: bg([t('Command', 'Lệnh'), t('Does', 'Làm gì')], [[c('dayreport total FILE… [--city HN]'), t('sum per city; says on standard error how many rows it left out', 'tổng theo thành phố; bỏ bao nhiêu dòng thì nói ra ở đầu ra lỗi')], [c('dayreport check FILE…'), t(`lists the broken rows as ${c('day.csv:3: amount \'see mail\'')}`, `liệt kê dòng hỏng dạng ${c('day.csv:3: amount \'see mail\'')}`)], [c('dayreport --version'), t(`the number from ${c('pyproject.toml')}`, `con số lấy từ ${c('pyproject.toml')}`)]], { fs: 21 }) + bg([t('Exit code', 'Mã thoát'), '0', '1', '2', '3'], [[t('means', 'nghĩa là'), t('good', 'ổn'), t('broken rows found', 'có dòng hỏng'), t('wrong call', 'gọi sai cách'), t('no such file', 'không có tệp')]], { fs: 21 }),
    g: t('<p>This table goes into the README, five lines in all.</p>', '<p>Bảng này vào README, tổng cộng năm dòng.</p>') },
  { t: t('Core and edge', 'Lõi và rìa'), giua: true, body: two(box(c('core.py'), t('rows in, sums and lines out. No file, no print. Tested without a file.', 'dòng vào, tổng và chữ ra. Không đọc tệp, không print. Thử được mà không cần tệp.'), 'xanh'), box(c('cli.py'), t('files, options, two outputs, exit codes', 'tệp, tuỳ chọn, hai đầu ra, mã thoát'), 'lam')) + steps([
      t(`First ${c('exclude-newer = "7 days"')}, then ${c('uv add --dev ruff pyright')}`, `Ghi ${c('exclude-newer = "7 days"')} trước, rồi mới ${c('uv add --dev ruff pyright')}`),
      t(`City names in ${c('cities.csv')} inside the package, read with ${c('importlib.resources')}`, `Tên thành phố ở ${c('cities.csv')} trong package, đọc bằng ${c('importlib.resources')}`),
      t(`${c('csv.DictReader(…, restval="")')} fills the missing column of row 6`, `${c('csv.DictReader(…, restval="")')} điền cột bị thiếu của dòng 6`),
    ]),
    g: t('<p>⏸ Stop here and write it. Two hours, with breaks. The solution follows.</p>', '<p>⏸ Dừng ở đây và viết. Hai tiếng, có nghỉ. Lời giải ở phía sau.</p>') },
  { t: t('The heart of the solution', 'Phần lõi của lời giải'), body: K.ma('6-8-lab', { tep: 'src/dayreport/core.py', sm: true, dong: [5, 26], hl: [9, 14] }),
    g: t('<p>One question, asked in one place: <code>is_good</code>. Both commands use it, so they can never disagree.</p>', '<p>Một câu hỏi, đặt ở đúng một chỗ: <code>is_good</code>. Cả hai lệnh dùng chung, nên không bao giờ nói khác nhau.</p>') },
  { t: t('On the colleague’s computer', 'Trên máy của đồng nghiệp'), body: K.out('6-8-lab', { dong: [8, 31], wrap: 100, hl: [8, 17, 18, 19] }),
    g: t('<p>An empty folder, a new environment, one wheel. 200,000 with a warning is worth more than 200,000 without one.</p>', '<p>Thư mục trống, môi trường mới, một wheel. 200.000 kèm lời báo đáng giá hơn 200.000 trơ trọi.</p>') },
  { t: t('Points', 'Thang điểm'), giua: true, body: bg([t('Question', 'Câu hỏi'), t('Points', 'Điểm')], [[t('All commands print the expected result, also in the new environment', 'Các lệnh in đúng, cả trong môi trường mới'), '3'], [t('Exit codes right, two outputs separated', 'Mã thoát đúng, hai đầu ra tách đúng'), '2'], [t(`${c('core.py')} can be tested without files`, `${c('core.py')} thử được mà không cần tệp`), '2'], [t('ruff and pyright strict silent, no exceptions', 'ruff và pyright strict im lặng, không ngoại lệ'), '2'], [t('Somebody else can install it with the README alone', 'Có người khác chỉ đọc README mà cài được'), '1']], { fs: 21 }) + box(t('A question for the office', 'Một câu cho văn phòng'), t('Should total stop with code 1 when rows are missing? Some need a number at any price, others want none before all rows are there. <b>Ask them.</b>', 'Thiếu dòng thì total có nên thoát với mã 1 không? Nơi thì cần con số bằng mọi giá, nơi thì còn thiếu dòng là không nhận. <b>Hãy hỏi họ.</b>'), 'lam'),
    g: t('<p>The last point is the hardest: give the README to somebody and say nothing.</p>', '<p>Điểm cuối là khó nhất: đưa README cho một người và đừng nói gì.</p>') },
  { t: t('Summary', 'Tóm tắt'), to: true, giua: true, body: `<ul>
    <li>${t('Name the mistakes of the old program first', 'Gọi tên lỗi của chương trình cũ trước')}</li>
    <li>${t('<b>Quiet mistakes</b> cost money', '<b>Lỗi im lặng</b> mới tốn tiền')}</li>
    <li>${t('A tool is finished when somebody else can install it', 'Công cụ chỉ xong khi có người khác cài được nó')}</li></ul>`,
    g: t('<p>Then the quiz: ten situations. In Chapter 7, your computer checks your work every time you save.</p>', '<p>Rồi tới quiz: mười tình huống. Sang Chương 7, máy sẽ kiểm bài giúp bạn mỗi lần lưu.</p>') },
]);
export const slides = B.en, slidesVi = B.vi, giang = B.giang;
