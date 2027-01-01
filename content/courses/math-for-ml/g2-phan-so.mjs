import { h, p, loi, bang, chay, link } from './_chung.mjs';
import { goc, toiGoc, thu, ds, hinhTron } from './_goc.mjs';

const b24 = link('math-for-ml', 'math-ml-2-4-chieu', 'lesson 2.4', 'bài 2.4');
const b81 = link('math-for-ml', 'math-ml-8-1-neu-da-hoc-ml-ch2', 'lesson 8.1', 'bài 8.1');
const o = (x1, y1, x2, y2) => [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
const khungO = (x1, y1, x2, y2) => ({ gay: [...o(x1, y1, x2, y2), [x1, y1]], mau: 'xam', day: 1.6 });
const vachDoc = (ds, y1, y2) => ds.map((x) => ({ doan: [[x, y1], [x, y2]], mau: 'xam' }));

export const goc2 = goc(2, {
  lead: ['A pizza is cut into 8 slices and you eat 2 of them. One friend says you ate 2/8 of the pizza, another says 1/4, and a third says 25%. All three describe the same amount of pizza. This lesson is about moving between those three ways of saying it.',
    'Cái pizza cắt thành 8 miếng, bạn ăn 2 miếng. Người này bảo bạn ăn 2/8 cái bánh, người kia bảo 1/4, người nữa bảo 25 %. Ba cách nói, cùng một phần bánh, và bài này học cách đổi qua lại giữa ba cách ấy.'],
  noiDung: [
    h('What a fraction says', 'Phân số nói điều gì?'),
    p('In 2/8 the bottom number says the pizza was cut into 8 equal slices, and the top number says you took 2 of them. Now imagine gluing the slices together in pairs. The pizza has 4 big slices and you ate 1, so 2/8 = 1/4.',
      'Trong 2/8, số dưới cho biết cái bánh chia thành 8 phần bằng nhau, số trên cho biết bạn lấy hai phần. Giờ tưởng tượng dán từng đôi miếng lại với nhau. Cái bánh còn 4 miếng to và bạn ăn một miếng, vậy 2/8 = 1/4.'),
    hinhTron({ x: [0, 8], y: [0, 4.4], cao: 190, ve: [
      { vung: o(0, 2.4, 2, 4), mau: 'cam' }, khungO(0, 2.4, 8, 4), ...vachDoc([1, 2, 3, 4, 5, 6, 7], 2.4, 4),
      { vung: o(0, 0.3, 2, 1.9), mau: 'cam' }, khungO(0, 0.3, 8, 1.9), ...vachDoc([2, 4, 6], 0.3, 1.9),
      { chu: '2/8', tai: [1.5, 3.2], mau: 'cam' }, { chu: '1/4', tai: [1, 1.1], mau: 'cam' }] },
    'The shaded part is the same size in both bars, 2 of 8 slices or 1 of 4.', 'Phần tô màu ở hai thanh dài bằng nhau, 2 trên 8 miếng hay 1 trên 4 miếng.'),
    p('On paper we divided the top and the bottom by 2. Doing the same thing to both leaves the amount of pizza unchanged.', 'Trên giấy, dán đôi như thế là chia cả số trên lẫn số dưới cho 2. Làm như nhau ở cả hai chỗ thì phần bánh vẫn y nguyên.'),
    h('The same number in three outfits', 'Một số, ba cách viết'),
    p('The slash is also a division sign. Work out 1 divided by 4 and you get 0.25. A percentage counts parts out of 100, so 0.25 = 25/100 = 25%. To turn a decimal into a percentage, multiply by 100. To go back, divide by 100.',
      'Gạch chéo cũng là dấu chia. Lấy 1 chia 4 ta được 0,25. Phần trăm là số phần trong 100 phần, nên 0,25 = 25/100 = 25 %. Muốn đổi số thập phân ra phần trăm thì nhân với 100. Muốn đổi ngược lại thì chia cho 100.'),
    bang([['Fraction', 'Phân số'], ['Decimal', 'Số thập phân'], ['Percentage', 'Phần trăm']],
      ['1/2', ['0.5', '0,5'], ['50%', '50 %']], ['1/4', ['0.25', '0,25'], ['25%', '25 %']], ['3/4', ['0.75', '0,75'], ['75%', '75 %']], ['1/5', ['0.2', '0,2'], ['20%', '20 %']], ['1/10', ['0.1', '0,1'], ['10%', '10 %']], ['1/100', ['0.01', '0,01'], ['1%', '1 %']]),
    h('“Of” means multiply', 'Chữ “của” là phép nhân'),
    p('If 25% of 80 visitors arrive late, how many is that? Read “of” as multiplication and you have 0.25·80 = 20. You can check it another way, because 25% is a quarter and 80/4 = 20.',
      'Có 80 khách, 25 % của số đó tới muộn là mấy người? Gặp chữ “của” thì nhân, 0,25·80 = 20. Kiểm lại bằng cách khác cũng được, vì 25 % là một phần tư và 80/4 = 20.'),
    p('A ratio compares two groups with each other. If a class has 3 girls for every 1 boy, we write 3:1. To find what share of the whole class is girls, the bottom number has to count everyone, 3 + 1 = 4, so girls make up 3/4 of the class.',
      'Tỉ số thì so hai nhóm với nhau. Lớp học cứ 3 bạn nữ có 1 bạn nam, ta viết 3:1. Muốn biết nữ chiếm mấy phần cả lớp thì số dưới phải đếm hết mọi người, 3 + 1 = 4, nên nữ chiếm 3/4 lớp.'),
    thu(['What is 10% of 50?', '10 % của 50 là mấy?'], ['0.1·50 = 5', '0,1·50 = 5']),
    h('Adding, multiplying and dividing', 'Cộng, nhân và chia phân số'),
    p('To add 1/2 and 1/4 of a pizza you need slices of the same size. Cut the half into two and it becomes 2/4. Now every slice is a quarter and you can count them, 2/4 + 1/4 = 3/4.',
      'Muốn cộng 1/2 cái bánh với 1/4 cái bánh thì các miếng phải cùng cỡ. Cắt đôi nửa cái bánh, nó thành 2/4. Giờ miếng nào cũng là một phần tư nên đếm được, 2/4 + 1/4 = 3/4.'),
    p('Multiplying is easier. Half of a quarter of a pizza is 1/2·1/4. In the picture one column is a quarter. Take half of that column and you have 1 box out of 8, so 1/2·1/4 = 1/8. Multiply the tops, then multiply the bottoms.',
      'Nhân thì dễ hơn. Một nửa của một phần tư cái bánh là 1/2·1/4. Trên hình, một cột là một phần tư. Lấy nửa cột ấy, ta được một ô trong 8 ô, vậy 1/2·1/4 = 1/8. Chỉ cần lấy trên nhân trên, dưới nhân dưới.'),
    hinhTron({ x: [0, 4], y: [0, 2], rong: 340, cao: 180, ve: [
      { vung: o(0, 0, 1, 2), mau: 'xanh' }, { vung: o(0, 1, 1, 2), mau: 'cam' }, { vung: o(0, 1, 1, 2), mau: 'cam' }, khungO(0, 0, 4, 2), ...vachDoc([1, 2, 3], 0, 2), { doan: [[0, 1], [4, 1]], mau: 'xam' },
      { chu: '1/8', tai: [0.5, 1.5], mau: 'cam' }] },
    'One column is a quarter. Half of that column is 1 box out of 8.', 'Một cột là một phần tư. Nửa cột ấy là một ô trong 8 ô.'),
    p('Dividing asks how many times one amount fits into another. How many quarter pizzas fit into half a pizza? Two. So (1/2)/(1/4) = 2, which is the same as 1/2·4 = 2. Dividing by 1/4 means multiplying by 4.',
      'Chia là hỏi phần này chứa được mấy lần phần kia. Trong nửa cái bánh có mấy miếng một phần tư? Có hai miếng. Vậy (1/2)/(1/4) = 2, cũng bằng 1/2·4 = 2. Chia cho 1/4 chính là nhân với 4.'),
    h('Sharing equally gives the average', 'Chia đều ra số trung bình'),
    p('A shop gets 2, 4 and 6 customers on three days. If every day had been the same, how many would it have been? Add first, then divide by the number of days, (2 + 4 + 6)/3 = 12/3 = 4. This result is called the average, or mean. Notice that a fraction bar works like parentheses, so you finish the top before you divide.',
      'Ba ngày quán có 2, 4 và 6 khách. Nếu chia đều thì mỗi ngày mấy khách? Cộng lại trước rồi chia cho số ngày, (2 + 4 + 6)/3 = 12/3 = 4. Kết quả ấy gọi là số trung bình. Để ý rằng vạch phân số cũng giống dấu ngoặc, tính xong phần trên rồi mới chia.'),
    loi('When adding fractions, it is tempting to add the tops and add the bottoms, turning 1/2 + 1/4 into 2/6. Look at the size of that answer. Since 2/6 = 1/3, it is smaller than the half pizza you started with, so it cannot be right.',
      'Khi cộng phân số, ta hay lấy trên cộng trên, dưới cộng dưới, biến 1/2 + 1/4 thành 2/6. Thử nhìn độ lớn của kết quả. Vì 2/6 = 1/3, nó còn nhỏ hơn cả nửa cái bánh lúc đầu, nên chắc chắn sai.'),
    h('Let the computer check', 'Nhờ máy kiểm lại'),
    chay(`print(2 / 8)
print(0.25 * 80)
print(1/2 + 1/4)
print((1/2) * (1/4))
print((2 + 4 + 6) / 3)`, `0.25
20.0
0.75
0.125
4.0`, 'python'),
    ds(['2 divided by 8 is 0.25. Division in Python always gives a decimal number.', '2 chia 8 được 0,25. Python dùng dấu chấm cho phần lẻ, nên 0,25 trong bài là <code>0.25</code> trên máy.'],
      ['25% of 80. Python prints <code>20.0</code> with a decimal point, but it is the same number as 20.', '25 % của 80. Máy in <code>20.0</code>, có thêm phần lẻ nhưng vẫn là số 20.'],
      ['A half plus a quarter is 0.75, which is 3/4.', 'Một nửa cộng một phần tư được 0,75, tức là 3/4.'],
      ['Half of a quarter is 0.125, which is 1/8.', 'Nửa của một phần tư là 0,125, tức là 1/8.'],
      ['The parentheses make Python finish the sum before dividing by 3.', 'Dấu ngoặc bắt máy cộng xong rồi mới chia cho 3.']),
  ],
  tuLam: [
    [['A bag has 10 apples and 3 are bruised. Write the bruised share as a fraction, a decimal and a percentage.', 'Túi có 10 quả táo, 3 quả bị dập. Viết phần bị dập bằng phân số, số thập phân và phần trăm.'],
      [['As a fraction it is 3/10', 'Phân số là 3/10'], ['3/10 = 0.3', '3/10 = 0,3'], ['0.3·100 = 30, so 30%', '0,3·100 = 30, vậy là 30 %']]],
    [['Simplify 6/8.', 'Rút gọn 6/8.'], [['Divide the top by 2, 6/2 = 3', 'Chia số trên cho 2, 6/2 = 3'], ['Divide the bottom by 2, 8/2 = 4', 'Chia số dưới cho 2, 8/2 = 4'], ['6/8 = 3/4', '6/8 = 3/4']]],
    [['Write 3/5 as a percentage.', 'Viết 3/5 thành phần trăm.'], [['Make the bottom 100 by multiplying both numbers by 20', 'Đưa số dưới về 100 bằng cách nhân cả trên lẫn dưới với 20'], ['3/5 = 60/100', '3/5 = 60/100'], ['That is 60%.', 'Tức là 60 %.']]],
    [['What is 20% of 150?', '20 % của 150 là mấy?'], [['Write 20% as a decimal, 20/100 = 0.2', 'Viết 20 % thành số thập phân, 20/100 = 0,2'], ['“Of” means multiply, 0.2·150 = 30', 'Chữ “của” là nhân, 0,2·150 = 30']]],
    [['1/2 + 1/8 = ?', '1/2 + 1/8 = ?'], [['Turn the half into eighths, 1/2 = 4/8', 'Đổi một nửa ra phần tám, 1/2 = 4/8'], ['4/8 + 1/8 = 5/8', '4/8 + 1/8 = 5/8']]],
    [['(2/3)·(3/4) = ?', '(2/3)·(3/4) = ?'], [['Multiply the tops, 2·3 = 6', 'Trên nhân trên, 2·3 = 6'], ['Multiply the bottoms, 3·4 = 12', 'Dưới nhân dưới, 3·4 = 12'], ['6/12 = 1/2', '6/12 = 1/2']]],
    [['Three shifts had 2, 5 and 8 visitors. What is the average?', 'Ba ca có 2, 5 và 8 khách. Trung bình mỗi ca mấy khách?'], [['Add them up, 2 + 5 + 8 = 15', 'Cộng lại, 2 + 5 + 8 = 15'], ['Divide by three shifts, 15/3 = 5', 'Chia cho ba ca, 15/3 = 5']]],
    [['An alarm went off 30 times and 18 of those were real. There were 20 real incidents in all. Which two percentages can you compute with the number 18?', 'Chuông báo kêu 30 lần, trong đó 18 lần là có chuyện thật. Cả tháng có 20 chuyện thật. Với số 18, bạn tính được hai tỉ lệ nào?'],
      [['Out of all the alarms, 18/30 = 0.6, so 60% were real.', 'So với số lần chuông kêu, 18/30 = 0,6, tức 60 % lần kêu là thật.'], ['Out of all the real incidents, 18/20 = 0.9, so 90% were caught.', 'So với số chuyện thật, 18/20 = 0,9, tức 90 % chuyện thật được báo.'], ['The top number is the same but the bottom number changes the question. Always ask what the bottom number is counting.', 'Số trên giống nhau, số dưới khác thì câu hỏi cũng khác. Hãy luôn hỏi số dưới đang đếm cái gì.']]],
  ],
  tiep: toiGoc(3),
  dungO: [0, 1].map((i) => (i ? `${b24[1]} khi chia để biết bóng của mũi tên dài mấy phần, và ${b81[1]} khi đọc xác suất.` : `${b24[0]}, where a division tells you how long an arrow’s shadow is, and ${b81[0]}, where you read probabilities.`)),
});
