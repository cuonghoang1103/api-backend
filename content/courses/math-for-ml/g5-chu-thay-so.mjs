import { h, p, loi, bang, chay, link } from './_chung.mjs';
import { goc, toiGoc, thu, ds, hinhTron } from './_goc.mjs';

const b11 = link('math-for-ml', 'math-ml-1-1-ky-hieu', 'lesson 1.1', 'bài 1.1');
const b34 = link('math-for-ml', 'math-ml-3-4-he-phuong-trinh', 'lesson 3.4', 'bài 3.4');
const hop = (x1, y1, x2, y2, mau) => [{ vung: [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], mau }, { gay: [[x1, y1], [x2, y1], [x2, y2], [x1, y2], [x1, y1]], mau }];

export const goc5 = goc(5, {
  lead: ['A taxi charges $10 to get in and $5 for every kilometre. You could work out the price for 3 km, then again for 4 km, then again for 7. Or you could write one rule that works for every trip, and for that you need a letter to hold the place of the distance.',
    'Xe ôm lấy 10 nghìn mở cửa rồi 5 nghìn cho mỗi ki-lô-mét. Bạn có thể tính tiền cho chuyến 3 km, rồi tính lại cho chuyến 4 km, rồi chuyến 7 km. Hoặc viết một quy tắc dùng cho mọi chuyến, và để làm vậy ta cần một chữ cái giữ chỗ cho quãng đường.'],
  noiDung: [
    h('A letter is an empty box', 'Chữ cái là một ô trống'),
    p('For 3 km you pay 10 + 5·3 = 25. For 4 km you pay 10 + 5·4 = 30. Only one number changes from line to line, the distance. Call it x and the rule becomes 10 + 5·x. There is nothing mysterious about x. It is an empty box waiting for a number.',
      'Đi 3 km thì trả 10 + 5·3 = 25. Đi 4 km thì trả 10 + 5·4 = 30. Từ dòng này sang dòng kia chỉ có một số thay đổi, đó là quãng đường. Gọi nó là x, quy tắc thành 10 + 5·x. Chữ x chẳng có gì bí ẩn, nó là một ô trống đang chờ bạn điền số vào.'),
    p('A rule like this is called a formula. People usually drop the dot between a number and a letter and write 10 + 5x. Whenever you see 5x, read “5 times x”.',
      'Một quy tắc như vậy gọi là công thức. Người ta hay bỏ luôn dấu chấm giữa số và chữ, viết gọn thành 10 + 5x. Cứ thấy 5x thì đọc là “5 nhân x”.'),
    bang([['x (km)', 'x (km)'], ['Put the number in the box', 'Điền số vào ô trống'], ['You pay', 'Tiền phải trả']],
      ['0', '10 + 5·0 = 10', '10'], ['1', '10 + 5·1 = 15', '15'], ['3', '10 + 5·3 = 25', '25'], ['10', '10 + 5·10 = 60', '60']),
    p('If the number going into the box is negative, wrap it in parentheses so the signs do not get mixed up. For example, take 3x + 1 with x = −2. We get 3·(−2) + 1 = −6 + 1 = −5.',
      'Nếu số điền vào là số âm, hãy cho nó vào ngoặc để khỏi lẫn dấu. Chẳng hạn tính 3x + 1 khi x = −2. Ta có 3·(−2) + 1 = −6 + 1 = −5.'),
    p('Sometimes one letter is not enough. The prices of three trips can be called x₁, x₂ and x₃. The small number below is just a name tag, like “trip 1” and “trip 2”, and you never calculate with it.',
      'Đôi khi một chữ chưa đủ. Tiền của ba chuyến xe có thể gọi là x₁, x₂, x₃. Số nhỏ nằm phía dưới chỉ là bảng tên, như “chuyến 1”, “chuyến 2”, ta không lấy nó ra tính toán.'),
    thu(['What is 2x + 3 when x = 4?', '2x + 3 bằng mấy khi x = 4?'], ['2·4 + 3 = 8 + 3 = 11', '2·4 + 3 = 8 + 3 = 11']),
    h('Working backwards from the bill', 'Biết tiền, tìm quãng đường'),
    p('This time you know the bill, $45, and want the distance. Write down what you know, 10 + 5x = 45. A line with an equals sign and an unknown is an equation, and solving it means finding the number that belongs in the box.',
      'Lần này bạn biết đã trả 45 nghìn và muốn biết đã đi bao xa. Viết điều mình biết ra giấy, 10 + 5x = 45. Một dòng có dấu bằng và một số chưa biết gọi là phương trình. Giải phương trình là tìm ra số nằm trong ô trống.'),
    hinhTron({ x: [0, 45], y: [0, 4.6], cao: 180, rong: 460, ve: [
      ...hop(0, 2.5, 45, 4.1, 'xanh'), { chu: '45', tai: [22.5, 3.3], mau: 'xanh' },
      ...hop(0, 0.5, 10, 2.1, 'xam'), { chu: '10', tai: [5, 1.3], mau: 'den' },
      ...[0, 1, 2, 3, 4].flatMap((i) => [...hop(10 + 7 * i, 0.5, 17 + 7 * i, 2.1, 'cam'), { chu: 'x', tai: [13.5 + 7 * i, 1.3], mau: 'cam' }])] },
    'The bill of 45 is made of one block of 10 and five equal blocks of x.', 'Hoá đơn 45 nghìn gồm một khúc 10 và năm khúc x bằng nhau.'),
    p('Think of the equals sign as a balance scale. As long as you do the same thing to both sides, it stays level. First remove the 10 from both sides, then share what is left among the five blocks.',
      'Hãy coi dấu bằng như cái cân đang thăng bằng. Làm gì ở bên này thì làm y như vậy ở bên kia, cân vẫn đứng yên. Trước hết bỏ khúc 10 ở cả hai bên, rồi chia phần còn lại cho năm khúc.'),
    bang([['What we do to both sides', 'Làm ở cả hai bên'], ['Left side', 'Bên trái'], ['Right side', 'Bên phải']],
      [['Start', 'Bắt đầu'], '10 + 5x', '45'], [['Subtract 10', 'Trừ 10'], '5x', '45 − 10 = 35'], [['Divide by 5', 'Chia cho 5'], 'x', '35/5 = 7']),
    p('So x = 7, and you travelled 7 km. Always put the answer back into the original line. We have 10 + 5·7 = 10 + 35 = 45, which matches the bill. This check takes ten seconds and means you never have to wonder whether you were right.',
      'Vậy x = 7, bạn đã đi 7 km. Làm xong luôn thay ngược lại vào dòng đầu. Ta có 10 + 5·7 = 10 + 35 = 45, khớp với số tiền đã trả. Bước kiểm này mất mười giây, và nhờ nó bạn tự biết mình đúng mà chẳng cần hỏi ai.'),
    h('When x appears on both sides', 'Khi x có ở cả hai bên'),
    p('Two shops rent bikes. The first charges $3 plus $2 an hour, the second $8 plus $1 an hour. After how many hours do they cost the same? We need 2x + 3 = x + 8. Each side contains at least one x, so take one x away from both and only one side still has the unknown.',
      'Có hai tiệm cho thuê xe đạp. Tiệm đầu lấy 3 nghìn rồi 2 nghìn mỗi giờ, tiệm sau lấy 8 nghìn rồi 1 nghìn mỗi giờ. Thuê mấy giờ thì hai tiệm tính tiền bằng nhau? Ta cần 2x + 3 = x + 8. Bên nào cũng có ít nhất một x, nên bớt mỗi bên một x là chỉ còn một bên có số chưa biết.'),
    bang([['What we do to both sides', 'Làm ở cả hai bên'], ['Left side', 'Bên trái'], ['Right side', 'Bên phải']],
      [['Start', 'Bắt đầu'], '2x + 3', 'x + 8'], [['Subtract x', 'Bớt x'], 'x + 3', '8'], [['Subtract 3', 'Trừ 3'], 'x', '8 − 3 = 5']),
    p('After 5 hours both shops charge the same, 2·5 + 3 = 13 and 5 + 8 = 13.', 'Thuê 5 giờ thì hai tiệm bằng giá, 2·5 + 3 = 13 và 5 + 8 = 13.'),
    loi('In 10 + 5x = 45 many people divide by 5 first but forget to divide the 10, which gives 10 + x = 9. If you divide, every part of both sides has to be divided. It is easier to clear away the lone number first and divide last.',
      'Với 10 + 5x = 45, nhiều người chia cho 5 trước mà quên chia cả số 10, thành ra 10 + x = 9. Đã chia thì mọi phần ở cả hai bên đều phải chia. Dễ hơn là dọn số đứng một mình đi trước, để phép chia lại sau cùng.'),
    h('Let the computer check', 'Nhờ máy kiểm lại'),
    chay(`x = 3
print(10 + 5 * x)
for x in [0, 1, 7]:
    print(x, 10 + 5 * x)
print((45 - 10) / 5)`, `25
0 10
1 15
7 45
7.0`, 'python'),
    ds(['Put 3 in the box named <code>x</code>.', 'Bỏ số 3 vào ô tên là <code>x</code>.'], ['Apply the formula. Python needs the star, because it would read <code>5x</code> as a typing error.', 'Tính theo công thức. Phải viết đủ dấu sao, vì gặp <code>5x</code> Python sẽ báo lỗi.'],
      ['Try 0, then 1, then 7 in the same box.', 'Lần lượt bỏ 0, 1 rồi 7 vào cùng ô ấy.'], ['Print the distance and its price. The last line shows 45 at 7 km.', 'In quãng đường và số tiền. Hàng cuối cho thấy đi 7 km thì hết 45.'],
      ['Work backwards just as we did on paper.', 'Tính ngược từ tiền ra quãng đường, đúng hai bước như trên giấy.']),
  ],
  tuLam: [
    [['What is 2x + 1 when x = 4?', '2x + 1 bằng mấy khi x = 4?'], [['Put 4 in the box, 2·4 + 1', 'Điền 4 vào ô trống, 2·4 + 1'], ['8 + 1 = 9', '8 + 1 = 9']]],
    [['What is a + 2b when a = 3 and b = −2?', 'a + 2b bằng mấy khi a = 3 và b = −2?'], [['3 + 2·(−2)', '3 + 2·(−2)'], ['Multiply first, 2·(−2) = −4', 'Nhân trước, 2·(−2) = −4'], ['3 + (−4) = −1', '3 + (−4) = −1']]],
    [['Solve x + 6 = 10.', 'Tìm x, biết x + 6 = 10.'], [['Subtract 6 from both sides, x = 10 − 6', 'Trừ 6 ở cả hai bên, x = 10 − 6'], ['x = 4', 'x = 4'], ['Check, 4 + 6 = 10', 'Kiểm lại, 4 + 6 = 10']]],
    [['Solve 3x = 21.', 'Tìm x, biết 3x = 21.'], [['Divide both sides by 3, x = 21/3', 'Chia cả hai bên cho 3, x = 21/3'], ['x = 7', 'x = 7'], ['Check, 3·7 = 21', 'Kiểm lại, 3·7 = 21']]],
    [['Solve 2x − 5 = 9.', 'Tìm x, biết 2x − 5 = 9.'], [['Add 5 to both sides, 2x = 14', 'Cộng 5 ở cả hai bên, 2x = 14'], ['Divide by 2, x = 7', 'Chia cho 2, x = 7'], ['Check, 2·7 − 5 = 9', 'Kiểm lại, 2·7 − 5 = 9']]],
    [['Solve 3·(x + 2) = 18.', 'Tìm x, biết 3·(x + 2) = 18.'], [['Divide both sides by 3, x + 2 = 6', 'Chia cả hai bên cho 3, x + 2 = 6'], ['Subtract 2, x = 4', 'Trừ 2, x = 4'], ['Check, 3·(4 + 2) = 18', 'Kiểm lại, 3·(4 + 2) = 18']]],
    [['Solve 4 − x = 6.', 'Tìm x, biết 4 − x = 6.'], [['Add x to both sides, 4 = 6 + x', 'Cộng x ở cả hai bên, 4 = 6 + x'], ['Subtract 6, x = 4 − 6 = −2', 'Trừ 6, x = 4 − 6 = −2'], ['Check, 4 − (−2) = 6. The answer can be negative.', 'Kiểm lại, 4 − (−2) = 6. Đáp số có thể là số âm.']]],
    [['One print shop charges $20 plus $3 per book. Another charges $8 plus $5 per book. For how many books do they cost the same?', 'Tiệm in A lấy 20 nghìn cộng 3 nghìn mỗi cuốn. Tiệm in B lấy 8 nghìn cộng 5 nghìn mỗi cuốn. In mấy cuốn thì hai tiệm bằng giá?'],
      [['Write the equation, 20 + 3x = 8 + 5x', 'Viết phương trình, 20 + 3x = 8 + 5x'], ['Subtract 3x from both sides, 20 = 8 + 2x', 'Bớt 3x ở cả hai bên, 20 = 8 + 2x'], ['Subtract 8, 12 = 2x', 'Trừ 8, 12 = 2x'], ['Divide by 2, x = 6', 'Chia cho 2, x = 6'], ['Check, 20 + 3·6 = 38 and 8 + 5·6 = 38', 'Kiểm lại, 20 + 3·6 = 38 và 8 + 5·6 = 38']]],
  ],
  tiep: toiGoc(6),
  dungO: [0, 1].map((i) => (i ? `${b11[1]} khi đọc công thức có xᵢ, và ${b34[1]} khi tìm hai số chưa biết cùng lúc.` : `${b11[0]}, where formulas contain xᵢ, and ${b34[0]}, where you look for two unknown numbers at the same time.`)),
});
