import { ham as hamPy } from '../../python-practice/nguon/_py.mjs';
import khoa from '../../../courses/machine-learning.mjs';

export const baiHoc = khoa.sections.flatMap(s => s.lessons.filter(l => l.type === 'LESSON'));
export function modun(slug, ...de) {
  const bai = baiHoc.find(l => l.slug === slug);
  const ten = bai.title.split('|||')[0].replace(' — ', ' ');
  return { slug, ten, khoa: khoa.course.slug, baiHoc: slug, de };
}

function hai(s) {
  const pair = s.split('|');
  if (pair.length !== 2 || !pair.every(Boolean)) throw Error('Thiếu bản dịch ' + s);
  return pair;
}

// Mỗi dòng của đặc tả thành một gạch đầu dòng riêng trong đề.
function dong(spec) {
  const [en, vi] = hai(spec).map(t => t.split('\n').map(d => d.trim()).filter(Boolean));
  if (en.length !== vi.length) throw Error('Lệch số dòng ' + spec);
  return en.map((d, i) => [d, vi[i]]);
}

const PHIEN_BAN = {numpy: 'numpy 2.4.6', pandas: 'pandas 3.0.2', 'scikit-learn': 'scikit-learn 1.8.0'};
function goiCo(goi) {
  if (goi.join() === 'scikit-learn') {
    return ['Use the installed packages scikit-learn with scikit-learn 1.8.0.',
      'Bạn dùng các gói scikit-learn đã cài sẵn, với scikit-learn 1.8.0.'];
  }
  const ds = goi.map(g => PHIEN_BAN[g]);
  if (ds.some(x => !x)) throw Error('Chưa ghi phiên bản ' + goi);
  return ['Already installed: ' + ds.join(', ') + '.', 'Đã cài sẵn ' + ds.join(', ') + '.'];
}

function thay(code, [cu, moi]) {
  if (!code.includes(cu) || cu === moi) throw Error('Không thay được ' + cu);
  return code.replace(cu, moi);
}

function ham({ten, mo, yeu, dau, giai, ca, sai, dung, goiY, gt, kho, phut, goi = []}) {
  if (sai.length < 2 || !dung || ca.length < 3 || !ca.every(c => c[1])) throw Error(ten);
  const file = code => ({'main.py': code});
  const de = hamPy({
    ten: hai(ten), mo: hai(mo), yeu, kho, phut, tepChinh: 'main.py', can: goi,
    dau: file(dau), giai: file(giai), gt: hai(gt), goiY, loi: sai.map(([loi]) => hai(loi)),
    sai: sai.map(([loi, code]) => [hai(loi)[1], file(code)]),
    dung: [['Cách khác', file(dung)]],
    ca: ca.map(([call, mong, note]) => [
      call, (note ?? goiY[0]).map(hint => call + ' · ' + hint), {mong, saiSo: 1e-8}
    ]),
  });
  de.the = ['machine-learning', 'python'];
  de.viDu = ca.slice(0, 3).map(([input, output]) => ({input, output}));
  return de;
}

// Mỗi biểu thức được chạy độc lập trên cùng dữ liệu. Người học điền dự đoán theo thứ tự.
export function doc(ten, mo, setup, expressions, answers, errors, hint, gt, options = {}) {
  const code = expr => setup + '\n\ndef predict():\n    return (' + expr.join(', ') + ')\n';
  const cases = expressions.map((expr, i) => [
    'predict()[' + i + ']', answers[i], hai(hint).map(h => expr + ' · ' + h)
  ]);
  const tuple = '(' + answers.join(', ') + ')';
  const show = expressions.map(expr => '`' + expr + '`').join(', ');
  const de = ham({
    ten, mo, kho: 'EASY', phut: 6,
    yeu: [
      ['Use the data in `main.py`. Predict the results of ' + show + ' in that order. Return a tuple of 3 values from `predict()`. Keep the types and apply only the rounding shown.',
       'Từ dữ liệu trong `main.py`, bạn đoán kết quả của ' + show + ' theo thứ tự này. Hàm `predict()` trả tuple gồm 3 giá trị, giữ nguyên kiểu và chỉ làm tròn theo biểu thức đã cho.'],
      ['On your machine, save `main.py` and run `python3 -c "from main import predict; print(predict())"` to check the tuple.',
       'Trên máy mình, bạn lưu `main.py` rồi chạy `python3 -c "from main import predict; print(predict())"` để xem tuple vừa điền.']
    ],
    dau: setup + '\n\ndef predict():\n    pass\n', giai: code(answers), dung: code(expressions),
    ca: [...cases, ['predict()', tuple]], gt, goi: options.goi,
    goiY: [hai(hint), hai('Check the type of each result before you put it in the tuple.|Bạn kiểm kiểu của từng kết quả trước khi đặt vào tuple.')],
    sai: errors.map(([label, index, value]) => [label, code(answers.map((x, i) => i === index ? value : x))]),
  });
  // Ví dụ minh hoạ cách ghi, tránh in sẵn đáp án của ba biểu thức trong đề.
  de.viDu = [{
    input: '1 + 1, 3 / 2, 5 > 6', output: '(2, 1.5, False)',
    explanation: {en: 'Keep the order and type of each result.', vi: 'Giữ thứ tự và kiểu của từng kết quả.'},
  }];
  return de;
}

// Các ca đều có kết quả tính riêng. Hai lỗi là hai thay đổi độc lập trên lời giải.
export function viet(ten, mo, spec, signature, body, cases, errors, alternative, hint, gt, options = {}) {
  const code = b => 'def ' + signature + ':\n' +
    b.split('\n').map(line => '    ' + line).join('\n') + '\n';
  const name = signature.split('(')[0];
  const ca = cases.map(([args, result, note]) => [name + '(' + args + ')', result, note && hai(note)]);
  const [call, result] = ca[0];
  const cmd = 'python3 -c "from main import ' + name + '; print(' + call + ')"';
  const yeu = [
    ['Write `' + signature + '` in `main.py`. ' + dong(spec)[0][0], 'Bạn viết `' + signature + '` trong `main.py`. ' + dong(spec)[0][1]],
    ...dong(spec).slice(1),
    options.round ? hai(options.round) : hai('Keep full precision. Return plain Python values.|Bạn giữ nguyên độ chính xác và trả về giá trị Python thông thường.'),
    ['On your machine, save `main.py` and run `' + cmd + '`. Expect `' + result + '`.',
     'Trên máy mình, bạn lưu `main.py` rồi chạy `' + cmd + '`. Kết quả cần thấy là `' + result + '`.']
  ];
  if (options.goi?.length) {
    yeu.splice(dong(spec).length, 0, goiCo(options.goi));
  }
  const goiY = [hai(hint), hai(options.tip ?? 'Trace the first call, then try a smaller input.|Bạn lần theo lời gọi đầu tiên rồi thử với dữ liệu ít hơn.')];
  const imports = body.split('\n').filter(line => /^(from |import )/.test(line));
  return ham({
    ten, mo, yeu, ca, goiY, gt, goi: options.goi,
    kho: options.long ? 'HARD' : options.de ? 'EASY' : 'MEDIUM', phut: options.long ? 30 : options.de ? 9 : 14,
    dau: code([...imports, 'pass'].join('\n')), giai: code(body), dung: code(alternative),
    sai: errors.map(([label, cu, moi]) => [label, code(thay(body, [cu, moi]))]),
  });
}

export const sk = {goi: ['scikit-learn']};
export const dai = {...sk, long: true};
export const np = {goi: ['numpy']};
export const pd = {goi: ['pandas']};
export const de = {de: true};
export const tron = {
  round: 'Round floats at the end with round(x, 3). Return plain Python values.|Bạn làm tròn các số thực ở cuối bằng round(x, 3) rồi trả giá trị Python thông thường.'
};
