import { h, p, loi, bang, chay, link, hinh } from './_chung.mjs';
import { goc, toiGoc, thu, ds, hinhTron } from './_goc.mjs';

const b13 = link('math-for-ml', 'math-ml-1-3-mu-log', 'lesson 1.3', 'bài 1.3');
const b23 = link('math-for-ml', 'math-ml-2-3-tich-vo-huong', 'lesson 2.3', 'bài 2.3');
const oVuong = (n) => [...Array(n - 1)].flatMap((_, i) => [{ doan: [[i + 1, 0], [i + 1, n]], mau: 'xam' }, { doan: [[0, i + 1], [n, i + 1]], mau: 'xam' }]);

export const goc3 = goc(3, {
  lead: ['You send a photo to 2 friends and each of them sends it on to 2 more people. After the third round, 8 new people are looking at it. Multiplying by the same number again and again happens so often that math gave it a shorthand, 2³.',
    'Bạn gửi một tấm ảnh cho hai người bạn, mỗi người lại gửi tiếp cho hai người khác. Tới lượt thứ ba đã có 8 người mới nhận ảnh. Nhân đi nhân lại cùng một số là chuyện gặp hoài, nên toán có cách viết tắt, 2³.'],
  noiDung: [
    h('The small number counts the multiplications', 'Con số nhỏ đếm số lần nhân'),
    p('Write one round per line. The first round reaches 2 people, the second 2·2 = 4 and the third 2·2·2 = 8. Instead of writing three 2s we write 2³, read “2 to the power of 3”. The small raised number only tells you how many 2s are being multiplied.',
      'Viết mỗi lượt một dòng. Lượt đầu có hai người, lượt hai có 2·2 = 4 người, lượt ba có 2·2·2 = 8 người. Thay vì viết ba số 2, ta viết 2³, đọc là “2 mũ 3”. Con số nhỏ nằm trên cao chỉ cho biết có bao nhiêu số 2 nhân với nhau.'),
    hinh({ x: [0, 5], y: [0, 18], cao: 230, tenX: [[1, '2¹'], [2, '2²'], [3, '2³'], [4, '2⁴']], truc: ['Round', 'Lượt gửi', 'New people', 'Người mới nhận'], ve: [{ cot: [[1, 2], [2, 4], [3, 8], [4, 16]], be: 0.6, mau: 'xanh' }, { chu: '2', tai: [1, 2.9] }, { chu: '4', tai: [2, 4.9] }, { chu: '8', tai: [3, 8.9] }, { chu: '16', tai: [4, 16.9] }] },
      'Each round doubles the number of new people, 2, 4, 8 and then 16.', 'Mỗi lượt số người mới tăng gấp đôi, 2 rồi 4, 8 và 16.'),
    p('Powers also add up nicely. Since 2²·2³ = (2·2)·(2·2·2), there are five 2s in a row and 2²·2³ = 2⁵ = 32. Two 2s and three 2s make five 2s, so you add the small numbers.',
      'Luỹ thừa của cùng một số ghép với nhau rất gọn. Vì 2²·2³ = (2·2)·(2·2·2), ta có năm số 2 đứng liền, nên 2²·2³ = 2⁵ = 32. Hai số 2 gặp ba số 2 thành năm số 2, vậy chỉ việc cộng hai số mũ.'),
    h('Squares and roots', 'Bình phương và căn'),
    p('The power you will meet most is 2. A square floor with 5 tiles along each side needs 5·5 = 25 tiles, so 5² = 25 is read “5 squared”. Now turn the question around. You have 25 tiles and want a square floor. How long is each side? The answer is 5, and we write √25 = 5, the square root of 25.',
      'Số mũ gặp nhiều nhất là 2. Nền nhà hình vuông mỗi cạnh 5 viên gạch cần 5·5 = 25 viên, nên 5² = 25, đọc là “5 bình phương”. Giờ hỏi ngược lại. Có 25 viên, muốn lát một nền vuông thì mỗi cạnh mấy viên? Câu trả lời là 5, viết √25 = 5, đọc là “căn bậc hai của 25”.'),
    hinhTron({ x: [-2, 7], y: [-1, 5.4], rong: 380, vuong: true, ve: [{ vung: [[0, 0], [5, 0], [5, 5], [0, 5]], mau: 'xanh' }, { gay: [[0, 0], [5, 0], [5, 5], [0, 5], [0, 0]], mau: 'xanh' }, ...oVuong(5), { chu: ['5 tiles', '5 viên'], tai: [2.5, -0.6], mau: 'den' }, { chu: '5', tai: [-0.5, 2.5], mau: 'den' }] },
      'A 5-by-5 floor uses 25 tiles. The root takes you from 25 back to the side, 5.', 'Nền 5 nhân 5 cần 25 viên. Căn đưa ta từ 25 viên quay về cạnh 5.'),
    p('Not every root is a whole number. For √2 we need a number that gives 2 when multiplied by itself. Since 1.4·1.4 = 1.96 is slightly too small and 1.5·1.5 = 2.25 is too large, the root is a little above 1.4. A calculator gives about 1.414.',
      'Căn có khi là số lẻ. Với √2, ta cần một số mà nhân với chính nó thì được 2. Thử 1,4·1,4 = 1,96 còn hơi thiếu, 1,5·1,5 = 2,25 thì thừa, vậy căn của 2 lớn hơn 1,4 một chút. Bấm máy ra khoảng 1,414.'),
    thu(['What is √36?', '√36 bằng mấy?'], ['Since 6·6 = 36, we have √36 = 6.', 'Vì 6·6 = 36 nên √36 = 6.']),
    h('What could 2⁰ and 2⁻¹ possibly mean?', '2⁰ và 2⁻¹ nghĩa là gì?'),
    p('You cannot write a 2 zero times or −1 times, so follow the pattern instead. Each time the small number drops by 1, the result is cut in half.',
      'Làm sao nhân một số 0 lần, hay −1 lần? Hãy nhìn theo nhịp. Cứ mỗi lần số mũ giảm 1, kết quả lại chia đôi.'),
    bang([['Power', 'Luỹ thừa'], ['Result', 'Kết quả'], ['Compared with the row above', 'So với hàng trên']],
      ['2³', '8', ''], ['2²', '4', '8/2 = 4'], ['2¹', '2', '4/2 = 2'], ['2⁰', '1', '2/2 = 1'], ['2⁻¹', '1/2', ['half of 1', 'một nửa của 1']], ['2⁻²', '1/4', ['half of 1/2', 'một nửa của 1/2']]),
    p('Keep halving and everything falls into place. We get 2⁰ = 1, and a negative power gives a fraction, 2⁻² = 1/2² = 1/4. A minus sign in the power does not make the result negative. It means “divide” rather than “multiply”.',
      'Cứ chia đôi tiếp là mọi thứ vào chỗ. Ta có 2⁰ = 1, còn mũ âm cho ra phân số, 2⁻² = 1/2² = 1/4. Dấu trừ ở số mũ không làm kết quả thành số âm. Nó báo rằng ta chia chứ không nhân.'),
    h('Writing very long numbers in a short way', 'Viết gọn những số rất dài'),
    p('With 10, the small number simply counts zeros. We have 10³ = 1000 with 3 zeros and 10⁶ = 1000000 with 6. Going the other way, 10⁻³ = 1/1000 = 0.001. So 45000 = 4.5·10⁴, because multiplying by 10 moves the decimal point one place to the right and we do it 4 times.',
      'Với số 10, số mũ chính là số chữ số 0. Ta có 10³ = 1000 với 3 chữ số 0 và 10⁶ = 1000000 với 6 chữ số 0. Đi theo chiều kia, 10⁻³ = 1/1000 = 0,001. Nhờ vậy 45000 viết gọn thành 4,5·10⁴, vì mỗi lần nhân 10 thì dấu phẩy dời sang phải một chỗ, và ta dời 4 lần.'),
    bang([['Everyday quantity', 'Số ngoài đời'], ['Written out', 'Viết đầy đủ'], ['Short form', 'Viết gọn'], ['On screen in Python', 'Python hiện ra']],
      [['One million', 'Một triệu'], '1000000', '10⁶', '1e+06'], [['A sheet of paper, in metres', 'Độ dày tờ giấy, tính bằng mét'], ['0.0001', '0,0001'], '10⁻⁴', '0.0001'], [['A very small step when training a model', 'Một bước chỉnh rất nhỏ khi dạy máy'], ['0.00002', '0,00002'], '2·10⁻⁵', '2e-05']),
    p('The letter e on the screen stands for “times 10 to the power of”. When you see 2e-05, read 2·10⁻⁵. You will run into it all the time in machine learning.',
      'Chữ e trên màn hình nghĩa là “nhân 10 mũ”. Thấy 2e-05 thì đọc là 2·10⁻⁵. Học machine learning, bạn sẽ gặp kiểu viết này suốt.'),
    loi('Where the minus sign sits matters. (−3)² = (−3)·(−3) = 9, because the whole number −3 is squared. Without parentheses the power comes first, so −3² = −(3·3) = −9. Powers and roots are done before multiplication, division, addition and subtraction.',
      'Chỗ đứng của dấu trừ rất quan trọng. (−3)² = (−3)·(−3) = 9 vì cả số −3 được bình phương. Bỏ ngoặc đi thì mũ làm trước, nên −3² = −(3·3) = −9. Mũ và căn luôn làm trước nhân, chia, cộng, trừ.'),
    h('Let the computer check', 'Nhờ máy kiểm lại'),
    chay(`print(2**3, 2**5)
print(5**2, 25**0.5)
print((-3)**2, -3**2)
print(2**-1)
print(0.00002)`, `8 32
25 5.0
9 -9
0.5
2e-05`, 'python'),
    ds(['Two stars <code>**</code> mean “to the power of”, so we see 2³ and 2⁵.', 'Hai dấu sao <code>**</code> là phép mũ, nên máy in 2³ rồi 2⁵.'],
      ['Python takes a square root with the power <code>0.5</code>. Multiply 25 to the power 0.5 by itself, add the small numbers 0.5 + 0.5 = 1, and you get 25 back.', 'Python lấy căn bằng cách viết mũ <code>0.5</code>. Lý do là 25 mũ 0,5 nhân với chính nó thì cộng hai số mũ, 0,5 + 0,5 = 1, ra lại đúng 25.'],
      ['With and without parentheses, exactly as in the common mistake above.', 'Có ngoặc và bỏ ngoặc, đúng như lỗi hay gặp ở trên.'],
      ['A power of −1 gives a half.', 'Mũ −1 cho ra một nửa.'],
      ['Python switches to the e notation for very small numbers.', 'Số quá nhỏ thì Python tự chuyển sang cách viết có chữ e.']),
  ],
  tuLam: [
    [['3² = ? (Be careful, it is not 3·2.)', '3² = ? (Để ý, đây không phải 3·2.)'], [['There are two 3s, 3² = 3·3', 'Có hai số 3, 3² = 3·3'], ['3·3 = 9', '3·3 = 9']]],
    [['2⁴ = ?', '2⁴ = ?'], [['2·2 = 4', '2·2 = 4'], ['4·2 = 8', '4·2 = 8'], ['8·2 = 16, so 2⁴ = 16', '8·2 = 16, vậy 2⁴ = 16']]],
    [['√49 = ?', '√49 = ?'], [['Which number times itself gives 49? We know 7·7 = 49.', 'Số nào nhân với chính nó được 49? Ta có 7·7 = 49.'], ['√49 = 7', '√49 = 7']]],
    [['(−4)² = ?', '(−4)² = ?'], [['(−4)² = (−4)·(−4)', '(−4)² = (−4)·(−4)'], ['Same signs give a positive result, 16.', 'Cùng dấu thì ra dương, được 16.']]],
    [['5⁰ = ? and 10⁻² = ?', '5⁰ = ? và 10⁻² = ?'], [['Going down from 5¹ = 5, divide by 5 to get 5⁰ = 1', 'Từ 5¹ = 5, chia cho 5 thì được 5⁰ = 1'], ['10⁻² = 1/100 = 0.01', '10⁻² = 1/100 = 0,01']]],
    [['2·3² = ?', '2·3² = ?'], [['Powers first, 3² = 9', 'Mũ làm trước, 3² = 9'], ['Then multiply, 2·9 = 18', 'Rồi mới nhân, 2·9 = 18']]],
    [['Find √(3² + 4²).', 'Tính √(3² + 4²).'], [['Square each number, 3² = 9 and 4² = 16', 'Bình phương từng số, 3² = 9 và 4² = 16'], ['Add, 9 + 16 = 25', 'Cộng lại, 9 + 16 = 25'], ['Take the root, √25 = 5', 'Lấy căn, √25 = 5'], ['The next lesson uses this very calculation to measure an arrow.', 'Bài kế tiếp dùng đúng phép tính này để đo một mũi tên.']]],
    [['Write 7000 and 0.003 with powers of 10.', 'Viết 7000 và 0,003 bằng 10 mũ.'], [['7000 = 7·1000 = 7·10³', '7000 = 7·1000 = 7·10³'], ['0.003 = 3/1000 = 3·10⁻³', '0,003 = 3/1000 = 3·10⁻³']]],
  ],
  tiep: toiGoc(4),
  dungO: [0, 1].map((i) => (i ? `${b13[1]} khi gặp số mũ và logarit, và ${b23[1]} khi lấy căn để đo độ dài.` : `${b13[0]}, where you meet exponentials and logarithms, and ${b23[0]}, where a square root measures length.`)),
});
