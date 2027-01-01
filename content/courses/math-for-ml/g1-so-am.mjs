import { h, p, loi, bang, chay, link, hinh } from './_chung.mjs';
import { goc, toiGoc, thu, ds } from './_goc.mjs';

const b11 = link('math-for-ml', 'math-ml-1-1-ky-hieu', 'lesson 1.1', 'bài 1.1');
const b23 = link('math-for-ml', 'math-ml-2-3-tich-vo-huong', 'lesson 2.3', 'bài 2.3');

export const goc1 = goc(1, {
  lead: ['You have $5 and the milk costs $8, so your sister lends you $3. Now your wallet is empty and you still owe her $3. Math writes that whole situation as a single number, −3, and this lesson is entirely about having and owing.',
    'Trong ví còn 5 nghìn, hộp sữa giá 8 nghìn, bạn vay em gái 3 nghìn cho đủ. Mua xong ví rỗng mà vẫn còn nợ 3 nghìn. Toán ghi cả tình cảnh ấy bằng một số duy nhất là −3, và bài này chỉ xoay quanh chuyện có và nợ như vậy.'],
  noiDung: [
    h('Walking along the number line', 'Đi bộ trên trục số'),
    p('Draw a horizontal line and put 0 somewhere in the middle. Money you have is on the right and money you owe is on the left. Adding means walking right and subtracting means walking left. Start at 5, take 8 steps to the left, and you pass 0 and stop at −3.',
      'Vẽ một đường ngang rồi đặt số 0 ở giữa. Bên phải là tiền đang có, bên trái là tiền đang nợ. Cộng thì bước sang phải, trừ thì bước sang trái. Đứng ở 5, bước sang trái 8 bước, ta đi qua 0 và dừng ở −3.'),
    hinh({ x: [-4, 5], y: [0, 2], cao: 150, truc: ['Left of 0: owing. Right of 0: having', 'Bên trái 0: nợ. Bên phải 0: có', '', ''], ve: [
      { mui: [[5, 1], [-3, 1]], chu: ['8 steps left', 'bước sang trái 8 bước'], giua: true, lech: [0, -14] },
      { diem: [[5, 0]], mau: 'la', r: 6 }, { diem: [[-3, 0]], mau: 'cam', r: 6 }] },
    'Start at 5 and walk 8 steps left. You stop at −3.', 'Đứng ở 5, bước sang trái 8 bước thì dừng ở −3.'),
    p('The farther right a number is, the larger it is. That makes −3 larger than −7, just as owing $3 is a lighter burden than owing $7.',
      'Số nào nằm xa hơn về bên phải thì lớn hơn. Vì vậy −3 lớn hơn −7, giống như nợ 3 nghìn thì nhẹ hơn nợ 7 nghìn.'),
    bang([['Calculation', 'Phép tính'], ['As a story', 'Kể thành chuyện'], ['Result', 'Kết quả']],
      ['5 − 8', ['You have 5 and spend 8', 'Có 5, tiêu 8'], '−3'],
      ['−3 + 4', ['You owe 3, receive 4 and pay off the debt', 'Nợ 3, được cho 4, trả nợ xong còn dư'], '1'],
      ['−4 − 5', ['You owe 4 and borrow 5 more', 'Nợ 4, vay thêm 5'], '−9'],
      ['4 − (−2)', ['Someone cancels a debt of 2', 'Được xoá một món nợ 2'], '6']),
    p('The last row looks odd because two minus signs sit side by side. Suppose your wallet holds $6 but you owe $2, so you really own only $4. The lender says, “Forget about it.” Taking away a debt of 2 leaves you 2 richer, back at 6. Subtracting a negative number is therefore the same as adding, so 4 − (−2) = 4 + 2 = 6.',
      'Dòng cuối trông lạ vì hai dấu trừ đứng cạnh nhau. Giả sử ví có 6 nghìn nhưng bạn đang nợ 2 nghìn, vậy thật ra bạn chỉ có 4. Người cho vay bảo thôi khỏi trả. Bớt đi một món nợ 2 thì bạn giàu thêm 2, trở lại thành 6. Vì thế trừ một số âm cũng chính là cộng, 4 − (−2) = 4 + 2 = 6.'),
    thu(['What is −1 − 4?', '−1 − 4 bằng mấy?'], ['You owe 1 and borrow 4 more, so −1 − 4 = −5.', 'Nợ 1, vay thêm 4, nên −1 − 4 = −5.']),
    h('Multiplying by a negative number', 'Nhân với số âm'),
    p('Borrow $2 a day for three days and you owe $6, so 3·(−2) = −6. The raised dot · means multiply, exactly like ×. Math books prefer the dot because × is easy to confuse with the letter x.',
      'Mỗi ngày vay 2 nghìn, sau ba ngày bạn nợ 6 nghìn, vậy 3·(−2) = −6. Dấu chấm · ở giữa dòng nghĩa là nhân, y như dấu ×. Sách toán thích dùng dấu · vì × dễ nhầm với chữ x.'),
    p('What about a negative times a negative? Read the table from top to bottom. The first number drops by 1 on every row. What does the result do?',
      'Còn hai số âm nhân với nhau thì sao? Hãy đọc bảng từ trên xuống. Mỗi hàng, số đứng đầu giảm 1. Kết quả thay đổi thế nào?'),
    bang([['Calculation', 'Phép tính'], ['Result', 'Kết quả']], ['2·(−3)', '−6'], ['1·(−3)', '−3'], ['0·(−3)', '0'], ['(−1)·(−3)', '3'], ['(−2)·(−3)', '6']),
    p('Each step down the table adds 3 to the result. It climbs from −6 to −3 and then to 0, so to keep the same rhythm the next two rows have to be 3 and 6. That is why a negative times a negative is positive. To sum up, two numbers with the same sign give a positive result and two numbers with different signs give a negative one. Division, written with a slash, follows the same rule. We have −6/3 = −2 and (−6)/(−3) = 2.',
      'Cứ xuống một hàng thì kết quả tăng 3. Từ −6 lên −3 rồi lên 0, muốn giữ đúng nhịp ấy thì hai hàng cuối phải là 3 và 6. Đó là lý do hai số âm nhân nhau lại ra số dương. Tóm lại, hai số cùng dấu cho kết quả dương, hai số khác dấu cho kết quả âm. Phép chia, viết bằng gạch chéo, cũng theo luật đó. Ta có −6/3 = −2 và (−6)/(−3) = 2.'),
    h('Which operation goes first?', 'Phép nào làm trước?'),
    p('You buy two T-shirts at $30 each and a bag for $5. The bill is 5 + 2·30. The shirts come to 60, and only then do you add the bag, which makes 65. If you added 5 + 2 first and multiplied by 30 you would get 210, as though you had bought 7 shirts.',
      'Bạn mua 2 cân cam, mỗi cân 30 nghìn, thêm một cái túi 5 nghìn. Hoá đơn là 5 + 2·30. Tiền cam tính xong là 60, rồi mới cộng tiền túi, được 65. Nếu cộng 5 + 2 trước rồi nhân 30 thì ra 210, cứ như bạn đã mua tới 7 cân cam.'),
    p('To make sure everyone reads a calculation the same way, people agreed on one order.', 'Để ai đọc cũng ra cùng một kết quả, mọi người thống nhất một thứ tự.'),
    ds(['Whatever is inside parentheses.', 'Phần trong ngoặc.'], ['Multiplication and division, from left to right.', 'Nhân và chia, lần lượt từ trái sang phải.'], ['Addition and subtraction, from left to right.', 'Cộng và trừ, lần lượt từ trái sang phải.']),
    p('Let’s try it on 10 − 2·(3 − 5), one operation per row.', 'Thử với 10 − 2·(3 − 5), mỗi hàng chỉ làm một phép.'),
    bang([['What we do', 'Làm gì'], ['What is left', 'Còn lại']],
      [['Parentheses first, 3 − 5 = −2', 'Trong ngoặc trước, 3 − 5 = −2'], '10 − 2·(−2)'],
      [['Multiply, 2·(−2) = −4', 'Nhân, 2·(−2) = −4'], '10 − (−4)'],
      [['Subtracting a negative means adding', 'Trừ số âm đổi thành cộng'], '10 + 4'],
      [['Add', 'Cộng'], '14']),
    p('When only additions and subtractions are left, walk from left to right, as in 8 − 5 + 2 = 3 + 2 = 5. Adding 5 + 2 first would give 8 − 7 = 1, which is wrong.',
      'Khi chỉ còn cộng và trừ thì đi từ trái sang phải, chẳng hạn 8 − 5 + 2 = 3 + 2 = 5. Nếu gộp 5 + 2 trước, ta được 8 − 7 = 1, sai.'),
    loi('Many people remember that “two minuses make a plus” and use it everywhere. The rule only works when you multiply or divide two negative numbers, or when you subtract a negative number. In −4 − 5 you owe 4 and then borrow 5 more, so the answer is −9.',
      'Nhiều người nhớ câu “trừ với trừ thành cộng” rồi dùng ở mọi chỗ. Câu đó chỉ đúng khi nhân hoặc chia hai số âm, hoặc khi trừ đi một số âm. Còn −4 − 5 là đang nợ 4 rồi vay thêm 5, nên kết quả là −9.'),
    h('Let the computer check', 'Nhờ máy kiểm lại'),
    chay(`print(5 - 8)
print(4 - (-2))
print((-2) * (-3))
print(5 + 2 * 30)
print((5 + 2) * 30)
print(10 - 2 * (3 - 5))`, `-3
6
6
65
210
14`, 'python'),
    ds(['<code>print(5 - 8)</code> shows the result of whatever is in the parentheses, here −3.', '<code>print(5 - 8)</code> hiện kết quả của phép tính nằm trong ngoặc, ở đây là −3.'],
      ['Subtracting −2 adds 2, so we see 6.', 'Trừ đi −2 là cộng thêm 2, nên ra 6.'],
      ['Python writes multiplication with a star <code>*</code>. Two negatives give 6.', 'Python viết phép nhân bằng dấu sao <code>*</code>. Hai số âm nhân nhau ra 6.'],
      ['Python also multiplies before adding, so the bill is 65.', 'Python cũng nhân trước, cộng sau, nên hoá đơn là 65.'],
      ['Parentheses change the order and the result becomes 210.', 'Thêm ngoặc là đổi thứ tự, kết quả thành 210.'],
      ['The four-row calculation above gives 14 here too.', 'Phép tính bốn hàng ở trên, máy cũng ra 14.']),
  ],
  tuLam: [
    [['3 − 7 = ?', '3 − 7 = ?'], [['Start at 3 and walk 7 steps left. Three steps take you to 0, with 4 still to go.', 'Đứng ở 3, bước sang trái 7 bước. Ba bước đầu đưa bạn về 0, còn 4 bước nữa.'], ['3 − 7 = −4', '3 − 7 = −4']]],
    [['−6 + 10 = ?', '−6 + 10 = ?'], [['You owe 6 and receive 10. After paying the debt you have 4 left.', 'Nợ 6, được cho 10. Trả nợ xong còn 4.'], ['−6 + 10 = 4', '−6 + 10 = 4']]],
    [['It is −2 degrees in the morning. By noon the temperature has risen by 9 degrees, and at night it falls by 10. What is the temperature at night?', 'Buổi sáng trên núi −2 độ. Đến trưa nhiệt độ tăng 9 độ, tới tối giảm 10 độ. Buổi tối bao nhiêu độ?'],
      [['Noon is −2 + 9 = 7', 'Buổi trưa là −2 + 9 = 7'], ['Night is 7 − 10 = −3', 'Buổi tối là 7 − 10 = −3'], ['The night temperature is −3 degrees.', 'Buổi tối −3 độ.']]],
    [['4·(−3) = ? and (−4)·(−3) = ?', '4·(−3) = ? và (−4)·(−3) = ?'], [['Different signs give a negative result, 4·(−3) = −12', 'Khác dấu thì ra âm, 4·(−3) = −12'], ['Same signs give a positive result, (−4)·(−3) = 12', 'Cùng dấu thì ra dương, (−4)·(−3) = 12']]],
    [['20 − 3·4 = ?', '20 − 3·4 = ?'], [['Multiply first, 3·4 = 12', 'Nhân trước, 3·4 = 12'], ['Then subtract, 20 − 12 = 8', 'Rồi trừ, 20 − 12 = 8']]],
    [['5 − (−3) = ?', '5 − (−3) = ?'], [['Subtracting a negative number means adding, 5 − (−3) = 5 + 3', 'Trừ số âm đổi thành cộng, 5 − (−3) = 5 + 3'], ['5 + 3 = 8', '5 + 3 = 8']]],
    [['2·(4 − 7) + 10 = ?', '2·(4 − 7) + 10 = ?'], [['Parentheses first, 4 − 7 = −3', 'Trong ngoặc trước, 4 − 7 = −3'], ['Multiply, 2·(−3) = −6', 'Nhân, 2·(−3) = −6'], ['Add, −6 + 10 = 4', 'Cộng, −6 + 10 = 4']]],
    [['1·2 + (−3)·4 + 5·2 = ?', '1·2 + (−3)·4 + 5·2 = ?'], [['Do the three multiplications, 1·2 = 2 and (−3)·4 = −12 and 5·2 = 10', 'Làm ba phép nhân trước, 1·2 = 2 và (−3)·4 = −12 và 5·2 = 10'], ['Add from left to right, 2 + (−12) = −10', 'Cộng từ trái sang phải, 2 + (−12) = −10'], ['−10 + 10 = 0', '−10 + 10 = 0'], ['You have just done the exact kind of calculation that lesson 2.3 calls a dot product.', 'Bạn vừa làm đúng kiểu phép tính mà bài 2.3 gọi là tích vô hướng.']]],
  ],
  tiep: toiGoc(2),
  dungO: [0, 1].map((i) => (i ? `${b11[1]} khi cộng một dãy số dài, và ${b23[1]} khi nhân từng cặp số rồi cộng lại.` : `${b11[0]}, where you add up long lists of numbers, and ${b23[0]}, where you multiply pairs of numbers and add the results.`)),
});
