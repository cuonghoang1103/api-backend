/** py-07-1 — 7.1 pytest căn bản (slug py-7-1-pytest-co-ban). */
import { lamPy, two, box, steps, bg, kw, jsPy } from './_py-chung.mjs';

export const bai = { slug: 'py-7-1-pytest-co-ban', ten: ['pytest basics', 'pytest căn bản'] };
export const deck = { key: 'py-07-1', code: 'PY 7.1', title: bai.ten[0], sub: 'Lesson 7.1' };
const c = (x) => `<code class="i">${x}</code>`;
const B = lamPy({ so: '7.1', chuong: 7 }, (t, en, K) => [
  { cover: true, t: t('pytest basics', 'pytest căn bản'), sub: t('One bare assert, and the tool explains what is wrong', 'Chỉ một câu assert, công cụ tự giải thích sai ở đâu'),
    g: t('<p>Why we test and which cases to choose is the subject of the Testing course. Here you meet the Python tool, so comfortable that you will use it even for small scripts.</p>', '<p>Vì sao nên viết test và chọn ca nào là chuyện của khoá Testing. Ở đây bạn làm quen công cụ của Python, tiện tới mức script nhỏ bạn cũng sẽ muốn dùng.</p>') },
  { t: t('Three tests, one of them wrong', 'Ba test, một cái sai'), body: K.ma('7-1-dau', { tep: 'test_fees.py', sm: true, hl: [4, 7, 10] }) + box('', t(`Files ${c('test_*.py')}, functions ${c('test_*')}. No class, no registration, no ${c('describe')}. Run ${c('uv run pytest')}.`, `Tệp ${c('test_*.py')}, hàm ${c('test_*')}. Không class, không đăng ký, không ${c('describe')}. Chạy bằng ${c('uv run pytest')}.`)),
    g: t('<p>⏸ Which of the three will be red? Look for ten seconds.</p>', '<p>⏸ Cái nào trong ba cái sẽ đỏ? Nhìn mười giây.</p>') },
  { t: t('Red, with an explanation', 'Đỏ, kèm lời giải thích'), body: K.out('7-1-dau', { dong: [5, 24], wrap: 100, hl: [3, 9, 14] }) + box('', t('pytest rewrites the assert and shows both sides <b>and the place where they differ</b>.', 'pytest viết lại câu assert, cho thấy cả hai vế <b>và đúng chỗ khác nhau</b>.'), 'xanh'),
    g: t('<p>Two points and an F: two tests passed, one failed. Then the lines with E, the explanation.</p>', '<p>Hai dấu chấm và một chữ F: hai xanh, một đỏ. Rồi tới những dòng có chữ E, là phần giải thích.</p>') },
  { t: t('Errors, broken numbers, output, files', 'Lỗi, số lẻ, chữ in ra, tệp'), body: K.ma('7-1-cong-cu', { tep: 'test_more.py', sm: true, dong: [5, 22], hl: [2, 6, 10, 13], boChuThich: true }) + box('', t(`Only the one line that must fail goes into ${c('pytest.raises')}. ${c('capsys')} and ${c('tmp_path')} are handed over by pytest.`, `Trong ${c('pytest.raises')} chỉ để đúng một dòng phải hỏng. ${c('capsys')} và ${c('tmp_path')} do pytest tự đưa vào.`)),
    g: t('<p>If the preparation is inside the raises block too, a mistake in the preparation turns the test green.</p>', '<p>Để cả phần chuẩn bị vào khối raises thì một lỗi ở phần chuẩn bị cũng làm test xanh.</p>') },
  { t: t('You do not run everything every time', 'Không phải lần nào cũng chạy hết'), giua: true, body: bg([t('Command', 'Lệnh'), t('Runs', 'Chạy gì')], [[c('pytest -k "light or zero"'), t('tests whose name contains the word', 'test có tên chứa chữ đó')], [c('pytest -x --lf'), t('only those that were red, stops at the first', 'chỉ test đỏ lượt trước, dừng ở cái đầu tiên')], [c('pytest --durations=5'), t('the five slowest', 'năm test chậm nhất')], [c('pytest --pdb'), t('stops at the error and lets you look at the variables', 'dừng ngay chỗ lỗi cho bạn xem các biến')]], { fs: 21, hl: [1] }) + box(t('The daily rhythm', 'Nhịp hằng ngày'), t(`${c('pytest -x --lf')} until it is green, then once ${c('pytest')} for everything, then commit.`, `${c('pytest -x --lf')} tới khi xanh, rồi một lượt ${c('pytest')} cho tất cả, rồi commit.`), 'xanh'),
    g: t('<p>Coverage shows lines that no test touches. It does not say that touched lines are right.</p>', '<p>Độ phủ chỉ ra dòng chưa test nào chạm tới. Nó không nói dòng đã chạm là đúng.</p>') },
  { t: t('Settings that catch next year’s bug', 'Cấu hình bắt được lỗi của năm sau'), body: two(K.ma('7-1-cau-hinh', { sm: true, hl: [3, 4], boChuThich: true }), K.out('7-1-cau-hinh', { wrap: 54, hl: [3] })) + jsPy(t, [['expect(a).toEqual(b)', 'assert a == b'], ['expect(f).toThrow(/x/)', 'with pytest.raises(E, match="x"):'], ['toBeCloseTo', 'pytest.approx'], ['test.only, test.skip', '-k, @pytest.mark.skip']], { fs: 18 }),
    g: t('<p>A warning is next year’s error, announced early. Red today means one line to change instead of forty at the next update.</p>', '<p>Cảnh báo là lời báo trước lỗi của năm sau. Hôm nay cho nó đỏ thì sửa một dòng, thay vì sửa bốn mươi dòng ở lần nâng cấp tới.</p>') },
  { t: t('Trap: green without a test', 'Bẫy: xanh mà không có test nào'), giua: true, body: two(box(c('check_fees.py'), t('is not found, and nobody tells you', 'pytest không tìm thấy, mà cũng không ai báo'), 'do2'), box(t('Look at the number', 'Nhìn con số ở cuối'), t('yesterday “41 passed”, today “38 passed”?', 'hôm qua “41 passed”, hôm nay “38 passed”?'), 'xanh')) + box(t('🔐 The attacker’s corner', '🔐 Góc kẻ xấu'), t(`${c('assert (fee(1) == 15_000, "price")')} is a pair. A pair is never empty, so it is <b>always true</b>. It even looks stricter. ${c('filterwarnings = ["error"]')} turns it red.`, `${c('assert (fee(1) == 15_000, "price")')} là một cặp. Cặp thì không bao giờ rỗng, nên <b>luôn đúng</b>. Nhìn còn có vẻ chặt hơn. ${c('filterwarnings = ["error"]')} làm nó đỏ.`), 'lam'),
    g: t('<p>For tests that guard money or rights: break the code on purpose once and see the test turn red.</p>', '<p>Test nào canh tiền hay canh quyền: cố ý làm hỏng mã một lần, và nhìn nó đỏ.</p>') },
  { t: t('Practice: five laws, then break the code', 'Thực hành: năm luật, rồi làm hỏng mã'), giua: true, body: steps([
      t(`${c('amount_of')} from lesson 1.4; at least five tests, every name states a rule`, `${c('amount_of')} của Bài 1.4; ít nhất năm test, tên nào cũng nói lên một luật`),
      t(`Then ${c('len(group) != 3')} becomes ${c('len(group) &gt; 3')}`, `Rồi đổi ${c('len(group) != 3')} thành ${c('len(group) &gt; 3')}`),
      t('At least one test must turn red', 'Ít nhất một test phải đỏ'),
    ]) + K.out('7-1-lab', { wrap: 98 }),
    g: t('<p>Twenty-five minutes. Nothing red? Then a case is missing, and you have just found it.</p>', '<p>Hai mươi lăm phút. Không cái nào đỏ? Vậy là còn thiếu một ca, và bạn vừa tìm ra nó.</p>') },
  { t: t('Summary', 'Tóm tắt'), to: true, giua: true, body: `<ul>
    <li>${t(`${c('test_*.py')}, ${c('test_*')}, a bare assert`, `${c('test_*.py')}, ${c('test_*')}, assert trần`)}</li>
    <li>${t(`${c('raises')} with exactly one line inside`, `${c('raises')} chỉ chứa đúng một dòng`)}</li>
    <li>${t(`${c('-x --lf')} while you repair, everything before the commit`, `${c('-x --lf')} lúc đang sửa, chạy hết trước khi commit`)}</li>
    <li>${t('A test that was never red proves nothing', 'Test chưa từng đỏ thì chưa chứng minh được gì')}</li></ul>
    <p style="margin:0">${kw('collected', t('found by pytest before the run', 'được pytest tìm thấy trước khi chạy'))}</p>`,
    g: t('<p>Next: a test says what it needs, and it is there.</p>', '<p>Bài sau: test chỉ cần nói mình cần gì, thứ đó có sẵn.</p>') },
]);
export const slides = B.en, slidesVi = B.vi, giang = B.giang;
