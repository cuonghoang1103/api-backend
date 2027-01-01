import { ham as hamPy } from '../../python-practice/nguon/_py.mjs';
import khoa from '../../../courses/math-for-ml.mjs';

/**
 * math-for-ml-practice — bộ dựng gọn, theo _ml.mjs của machine-learning-practice.
 * Chữ hai thứ tiếng viết liền 'EN¦VI' (dấu ¦, không phải |, để đề được viết |x|).
 *   doc   đoán 3 giá trị từ dữ liệu có sẵn
 *   viet  viết một hàm · ca: [tham số, kết quả, gợi ý?]
 *         kết quả '~2.718'  ⇒ số lẻ dài, _dung-track.mjs so với JSON sau khi xuất (lệch ≤ 1e-6)
 *         tham số '=biểu thức' ⇒ chấm tính chất (vector riêng, SVD…), không so từng số
 * Có đủ mọi bài lý thuyết, từ Mục 0 đến Chương 13.
 */
export const baiHoc = khoa.sections.flatMap(s => s.lessons.filter(l => l.type === 'LESSON' && /^math-ml-\d+-/.test(l.slug)));
export function modun(slug, ...de) {
  const bai = baiHoc.find(l => l.slug === slug);
  if (!bai) throw Error('Không có bài ' + slug);
  return { slug, ten: bai.title.split('|||')[0].replace(' — ', ' '), khoa: khoa.course.slug, baiHoc: slug, de };
}

function hai(s) {
  const pair = String(s).split('¦').map(x => x.trim());
  if (pair.length !== 2 || !pair.every(Boolean)) throw Error('Thiếu bản dịch ' + s);
  return pair;
}
function thay(code, cu, moi) {
  if (!code.includes(cu) || cu === moi) throw Error('Không thay được ' + cu);
  return code.replace(cu, moi);
}
const ham = (ten, b) => 'def ' + ten + ':\n' + b.trim().split('\n').map(d => (d ? '    ' + d : d)).join('\n') + '\n';
const PHIEN_BAN = { numpy: 'numpy 2.4.6', scipy: 'scipy 1.18.0' };
const TRONG_MO_HINH = ['Where this lives in a real model: ', 'Trong một mô hình thật: '];

function dung({ ten, mo, yeu, dau, giai, ca, sai, khac, goiY, gt, mau, kho, phut, goi, truoc }) {
  if (sai.length < 2 || !khac || ca.length < 3 || !mau) throw Error('Thiếu phần ở ' + ten);
  const file = code => ({ 'main.py': code });
  const [gtHai, mauHai] = [hai(gt), hai(mau)];
  const de = hamPy({
    ten: hai(ten), mo: hai(mo), yeu, kho, phut, tepChinh: 'main.py', can: goi,
    dau: file(dau), giai: file(giai), goiY, loi: sai.map(([loi]) => hai(loi)),
    gt: gtHai.map((g, i) => g + '\n' + TRONG_MO_HINH[i] + mauHai[i]),
    sai: sai.map(([loi, code]) => [hai(loi)[0], file(code)]), dung: [['Another way', file(khac)]],
    ca: ca.map(({ goi: call, mong, ghi, thuong }) => [call, ghi.map(g => call + ' · ' + g), {
      saiSo: 1e-8, ...(truoc && thuong === false ? { truoc } : {}), ...(mong.startsWith('~') ? {} : { mong }),
    }]),
  });
  de.the = ['math-for-ml', 'python'];
  de.gan = ca.filter(c => c.mong.startsWith('~')).map(c => [c.goi, c.mong.slice(1)]);
  return de;
}

/** Ba biểu thức trên cùng dữ liệu, người học đoán trước rồi điền. sai: [nhãn, vị trí, giá trị sai]. */
export function doc({ ten, mo, setup, hoi, dap, sai, goiY, tip, gt, mau, goi, phut = 6 }) {
  const code = ds => setup.trim() + '\n\ndef predict():\n    return (' + ds.join(', ') + ')\n';
  const show = hoi.map(x => '`' + x + '`').join(', ');
  // Kết quả là danh sách/tuple: nói rõ để người học không nộp tổng của nó thay cho cả danh sách.
  const nhieu = hoi.filter((_, i) => /^[[(]/.test(dap[i])).map(x => '`' + x + '`');
  const de = dung({
    ten, mo, gt, mau, goi, kho: 'EASY', phut,
    yeu: [
      [`Read the data and code in \`main.py\`. Work out ${show} by hand, in that order, and return the 3 results as a tuple from \`predict()\`.`,
        `Bạn đọc dữ liệu và mã trong \`main.py\`, tính tay ${show} theo đúng thứ tự này rồi cho \`predict()\` trả về tuple gồm 3 kết quả.`],
      ...(nhieu.length ? [[`${nhieu.join(' and ')} ${nhieu.length > 1 ? 'hold' : 'holds'} several values. Put all of them, brackets included, in ${nhieu.length > 1 ? 'their own place' : 'that one place'} of the tuple.`,
        `${nhieu.join(' và ')} gồm nhiều giá trị. Bạn đặt tất cả, kèm dấu ngoặc, vào đúng ${nhieu.length > 1 ? 'chỗ của từng cái' : 'một chỗ đó'} trong tuple.`]] : []),
      ['Keep the type of each result: `2` is an int, `2.0` is a float. A float passes when it is within 0.00000001 of the real result.',
        'Bạn giữ đúng kiểu của từng kết quả: `2` là số nguyên, `2.0` là số thực. Số thực lệch không quá 0,00000001 vẫn được tính là đúng.'],
      ['On your machine, save `main.py` and run `python3 -c "from main import predict; print(predict())"`. You should see your tuple of 3 values.',
        'Trên máy mình, bạn lưu `main.py` rồi chạy `python3 -c "from main import predict; print(predict())"`. Màn hình phải hiện tuple 3 giá trị bạn vừa điền.'],
    ],
    dau: setup.trim() + '\n\ndef predict():\n    pass\n', giai: code(dap), khac: code(hoi),
    ca: [...hoi.map((x, i) => ({ goi: `predict()[${i}]`, mong: dap[i], ghi: hai(goiY).map(g => x + ' · ' + g) })),
      { goi: 'predict()', mong: '(' + dap.join(', ') + ')', ghi: hai('Check the order and the type of the 3 values.¦Bạn xem lại thứ tự và kiểu của 3 giá trị.') }],
    goiY: [hai(goiY), hai(tip ?? 'Write each small step on paper before you type the result.¦Bạn viết từng bước nhỏ ra giấy rồi mới gõ kết quả.')],
    sai: sai.map(([nhan, vt, gia]) => [nhan, code(dap.map((x, i) => (i === vt ? gia : x)))]),
  });
  de.viDu = [{ input: '1 + 1, 3 / 2, 5 > 6', output: '(2, 1.5, False)',
    explanation: { en: 'Keep the order and type of each result.', vi: 'Giữ thứ tự và kiểu của từng kết quả.' } }];
  return de;
}

export function viet({ ten, mo, spec, ham: chuKy, giai, ca, sai, khac, goiY, tip, gt, mau, goi, tron, truoc, may, de: deDe, dai, phut, dau }) {
  const name = chuKy.split('(')[0];
  const cac = ca.map(([thamSo, mong, ghi]) => ({
    goi: thamSo.startsWith('=') ? thamSo.slice(1) : `${name}(${thamSo})`, thuong: !thamSo.startsWith('='), mong, ghi: hai(ghi ?? goiY),
  }));
  const [lenh, ra] = may ?? [cac[0].goi, cac[0].mong];
  const cmd = `python3 -c "from main import ${name}; print(${lenh})"`;
  if (/"/.test(lenh)) throw Error('Lệnh mẫu có nháy kép: ' + lenh);
  const gan = ra.startsWith('~');
  const mayTron = spec.some(s => /`check\(/.test(s)); // máy chấm gọi check(...) và tự làm tròn ở đó
  const daTron = spec.some(s => /`round\(/.test(s)); // lời đề đã bắt làm tròn thì không in thêm câu "đừng làm tròn"
  const coLe = cac.some(c => /\d\.\d|~/.test(c.mong));
  const yeu = [
    [`Write \`${chuKy}\` in \`main.py\`.`, `Bạn viết \`${chuKy}\` trong \`main.py\`.`],
    ...spec.map(hai),
    ...(goi ? [[`Already installed: ${goi.map(g => PHIEN_BAN[g]).join(', ')}.`, `Đã cài sẵn ${goi.map(g => PHIEN_BAN[g]).join(', ')}.`]] : []),
    ...(tron ? [hai(tron)] : mayTron ? [['Do not round inside your own function. `check` does the rounding.',
      'Trong hàm của mình, bạn đừng làm tròn. `check` lo việc đó.']] : coLe ? [[`${daTron ? '' : 'Do not round. '}A float passes when it is within 0.00000001 of the expected value.`,
      `${daTron ? '' : 'Bạn đừng làm tròn. '}Số thực lệch không quá 0,00000001 so với kết quả mong đợi vẫn được tính là đúng.`]] : []),
    [`On your machine, save \`main.py\` and run \`${cmd}\`. You should see ${gan ? 'about ' : ''}\`${ra.replace('~', '')}\`.`,
      `Trên máy mình, bạn lưu \`main.py\` rồi chạy \`${cmd}\`. Màn hình phải hiện ${gan ? 'xấp xỉ ' : ''}\`${ra.replace('~', '')}\`.`],
  ];
  const imports = giai.trim().split('\n').filter(d => /^(from |import )/.test(d));
  const de = dung({
    ten, mo, yeu, gt, mau, goi, truoc, ca: cac,
    goiY: [hai(goiY), hai(tip ?? 'Trace the first call on paper, then compare with your code.¦Bạn tính tay lời gọi đầu tiên rồi so với mã của mình.')],
    kho: dai ? 'HARD' : deDe ? 'EASY' : 'MEDIUM', phut: phut ?? (dai ? 30 : deDe ? 9 : 15),
    dau: ham(chuKy, dau ?? [...imports, 'pass'].join('\n')), giai: ham(chuKy, giai), khac: ham(chuKy, khac),
    sai: sai.map(([nhan, cu, moi]) => [nhan, ham(chuKy, thay(giai.trim(), cu, moi))]),
  });
  de.viDu = cac.filter(c => c.thuong).slice(0, 3).map(c => ({ input: c.goi, output: c.mong.replace('~', '≈ ') }));
  if (!de.viDu.length) de.viDu = [{ input: lenh, output: ra.replace('~', '≈ ') }];
  return de;
}
export const np = ['numpy'];
