/** py-06-2 — 6.2 Type hint (slug py-6-2-type-hint). */
import { lamPy, two, box, steps, bg, kw, jsPy } from './_py-chung.mjs';

export const bai = { slug: 'py-6-2-type-hint', ten: ['Type hints', 'Type hint'] };
export const deck = { key: 'py-06-2', code: 'PY 6.2', title: bai.ten[0], sub: 'Lesson 6.2' };
const c = (x) => `<code class="i">${x}</code>`;
const B = lamPy({ so: '6.2', chuong: 6 }, (t, en, K) => [
  { cover: true, t: t('Type hints', 'Type hint'), sub: t('TypeScript for Python, without a build step', 'TypeScript cho Python, không cần bước build'),
    g: t('<p>If you know TypeScript, you know most of this lesson. Watch the places where the two differ.</p>', '<p>Đã biết TypeScript thì bạn biết gần hết bài này. Hãy để ý những chỗ hai bên khác nhau.</p>') },
  { t: t('A hint is a note, not a guard', 'Hint là lời ghi chú, không phải người gác'), body: K.ma('6-2-cu-phap', { sm: true, boChuThich: true, hl: [1, 5, 15] }) + K.out('6-2-cu-phap', { hl: [4] }),
    g: t('<p>The last line puts a float where an int was promised, and nobody complains. ⏸ So who reads the hints? Your editor, pyright, and libraries such as Pydantic.</p>', '<p>Dòng cuối đưa float vào chỗ đã hứa là int, mà không ai kêu. ⏸ Vậy ai đọc hint? Trình soạn thảo, pyright, và những thư viện như Pydantic.</p>') },
  { t: t('Two walls, two enemies', 'Hai bức tường, hai đối thủ'), giua: true, body: two(box(t('📝 Hints', '📝 Hint'), t('protect you <b>from yourself</b>, before the program runs', 'bảo vệ bạn <b>khỏi chính mình</b>, trước khi chương trình chạy'), 'lam'), box(t('🛡️ Checks (Pydantic)', '🛡️ Phép kiểm (Pydantic)'), t('protect you <b>from the world</b>, while it runs', 'bảo vệ bạn <b>khỏi thế giới bên ngoài</b>, lúc đang chạy'), 'xanh')) + jsPy(t, [['string | null', 'str | None'], ['"ok" | "late"', 'Literal["ok", "late"]'], ['Order[]', 'list[Order]'], ['[string, number]', 'tuple[str, int]', t('tuple[int, ...]: any length', 'tuple[int, ...]: dài bao nhiêu cũng được')], ['(x: number) => string', 'Callable[[int], str]'], ['any / unknown', 'Any / object']], { fs: 18 }),
    g: t('<p>Ordinary classes are compared by name, not by shape as in TypeScript. For shapes there is <code>Protocol</code>.</p>', '<p>Class thường được so theo tên, không theo hình dạng như TypeScript. Muốn so hình dạng thì có <code>Protocol</code>.</p>') },
  { t: t('The most valuable hint: X | None', 'Hint đáng giá nhất: X | None'), body: K.ma('6-2-none', { sm: true, dong: [1, 15], boChuThich: true, hl: [6, 10] }) + K.out('6-2-none', { wrap: 110, hl: [3] }),
    g: t('<p>“Perhaps nothing” stands in the type. After <code>if amount is None: return</code> the type is narrower. Without that check, the first unknown code takes down the nightly report.</p>', '<p>“Có thể không có” nằm ngay trong kiểu. Sau <code>if amount is None: return</code> thì kiểu được thu hẹp. Thiếu phép kiểm đó, mã đơn lạ đầu tiên làm sập báo cáo giữa đêm.</p>') },
  { t: t('Accept wide, return exact', 'Nhận rộng, trả hẹp'), body: K.ma('6-2-rong', { sm: true, dong: [4, 22], boChuThich: true, hl: [1, 8, 13, 16] }) + box('', t(`Both mistakes, the state ${c('"lost"')} and the key ${c('"amont"')}, are found <b>without running anything</b>.`, `Cả hai lỗi, trạng thái ${c('"lost"')} và khoá ${c('"amont"')}, đều bị tìm ra <b>mà không cần chạy gì</b>.`), 'xanh'),
    g: t('<p><code>Iterable</code> accepts lists, tuples, sets, generators, even files. The result stays exact: <code>list[Row]</code>.</p>', '<p><code>Iterable</code> nhận list, tuple, set, generator và cả tệp. Kết quả thì chính xác: <code>list[Row]</code>.</p>') },
  { t: t('One function for every type', 'Một hàm cho mọi kiểu'), body: K.ma('6-2-tong-quat', { sm: true, hl: [3, 11] }) + K.out('6-2-tong-quat', { wrap: 110 }) + box('', t(`${c('[T, K]')} plays the part of ${c('&lt;T, K&gt;')}. ${c('reveal_type')} is a question to pyright, not for running.`, `${c('[T, K]')} có vai trò như ${c('&lt;T, K&gt;')}. ${c('reveal_type')} là câu hỏi cho pyright, không phải để chạy.`)),
    g: t('<p>Older code says <code>T = TypeVar("T")</code>. It means the same.</p>', '<p>Mã cũ viết <code>T = TypeVar("T")</code>. Ý nghĩa như nhau.</p>') },
  { t: t('Trap: Any spreads', 'Bẫy: Any lây lan'), giua: true, body: two(box(c('json.loads(text)'), t('returns Any. Everything computed from it is Any. pyright is silent, and you think all is well.', 'trả về Any. Mọi thứ tính từ nó lại là Any. pyright im lặng, còn bạn tưởng mọi thứ ổn.'), 'do2'), box(c('Order.model_validate_json(text)'), t('stops Any at the door: a real type from here on', 'chặn Any ngay ở cửa vào: từ đây là kiểu thật'), 'xanh')) + box(t('🔐 The attacker’s view', '🔐 Góc kẻ xấu'), t(`${c('def refund(amount: int)')} looks safe. The request says ${c('-500000')} or ${c('true')}, and nothing stops it. <b>Hints do not run.</b> At the border, a real check.`, `${c('def refund(amount: int)')} trông an toàn. Yêu cầu gửi ${c('-500000')} hoặc ${c('true')}, và không gì chặn lại. <b>Hint đâu có chạy.</b> Ở ranh giới phải có phép kiểm thật.`), 'lam'),
    g: t('<p>In Python, <code>bool</code> is an <code>int</code>, too. Use Pydantic with <code>strict</code> and <code>gt=0</code>.</p>', '<p>Trong Python, <code>bool</code> cũng là <code>int</code>. Dùng Pydantic với <code>strict</code> và <code>gt=0</code>.</p>') },
  { t: t('Practice: type three functions', 'Thực hành: ghi kiểu cho ba hàm'), giua: true, body: steps([
      t('Add types to all three functions; change nothing else', 'Ghi kiểu cho cả ba hàm; không sửa gì khác'),
      t(`${c('Iterable')} for what is walked through once, ${c('Literal')} for the unit`, `${c('Iterable')} cho thứ chỉ đi qua một lần, ${c('Literal')} cho đơn vị`),
      t('pyright must find exactly the two wrong calls at the end', 'pyright phải tìm ra đúng hai lời gọi sai ở cuối'),
    ]) + K.out('6-2-lab', { dong: [1, 7], wrap: 112 }),
    g: t('<p>Twenty-five minutes. The messages are long; read the first line of each.</p>', '<p>Hai mươi lăm phút. Lời báo khá dài; hãy đọc dòng đầu của mỗi lời.</p>') },
  { t: t('Summary', 'Tóm tắt'), to: true, giua: true, body: `<ul>
    <li>${t('Hints help tools and readers; they <b>stop no wrong value</b>', 'Hint giúp công cụ và người đọc; nó <b>không chặn được giá trị sai</b>')}</li>
    <li>${t(`${c('X | None')} makes “perhaps nothing” visible`, `${c('X | None')} làm lộ ra chuyện “có thể không có”`)}</li>
    <li>${t('Accept wide types, return exact ones', 'Nhận kiểu rộng, trả kiểu chính xác')}</li>
    <li>${t('Stop Any at the door', 'Chặn Any ngay ở cửa vào')}</li></ul>
    <p style="margin:0">${kw('narrowing', t('after a check, the tool knows a smaller type', 'sau một phép kiểm, công cụ biết kiểu hẹp hơn'))}</p>`,
    g: t('<p>Next, Lesson 6.3: two reviewers that never get tired.</p>', '<p>Tiếp theo, Bài 6.3: hai người soát mã không bao giờ mệt.</p>') },
]);
export const slides = B.en, slidesVi = B.vi, giang = B.giang;
