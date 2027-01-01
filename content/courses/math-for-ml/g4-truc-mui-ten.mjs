import { h, p, loi, bang, chay, link, hinh } from './_chung.mjs';
import { goc, toiGoc, thu, ds, viSao, hinhTron } from './_goc.mjs';

const b21 = link('math-for-ml', 'math-ml-2-1-vector-la-gi', 'lesson 2.1', 'bài 2.1');
const b23 = link('math-for-ml', 'math-ml-2-3-tich-vo-huong', 'lesson 2.3', 'bài 2.3');

export const goc4 = goc(4, {
  lead: ['A friend asks how to get to your favourite noodle stall. “From the market gate, go 3 blocks right and 4 blocks up.” Those two numbers are enough to find one exact spot on the map, and the same two numbers will soon describe an arrow.',
    'Một người bạn hỏi đường tới quán phở quen. “Từ cổng chợ, đi sang phải 3 ô phố rồi đi lên 4 ô.” Chỉ hai con số ấy đủ tìm ra đúng một chỗ trên bản đồ, và lát nữa cũng hai con số ấy sẽ vẽ ra một mũi tên.'],
  noiDung: [
    h('Two numbers point to one place', 'Hai con số chỉ đúng một chỗ'),
    p('Put the market gate at the crossing of a horizontal line and a vertical line. That crossing is called the origin and it is written (0, 0). The stall is at (3, 4). The first number is always the sideways move and the second is always the move up or down.',
      'Đặt cổng chợ ở chỗ một đường ngang cắt một đường dọc. Chỗ cắt ấy gọi là gốc toạ độ, viết (0, 0). Quán phở nằm ở (3, 4). Số đầu luôn là đi ngang, số sau luôn là đi lên hay xuống.'),
    hinh({ x: [-3, 6], y: [-3, 5], vuong: true, truc: ['Sideways', 'Đi ngang', 'Up or down', 'Lên xuống'], ve: [
      { mui: [[0, 0], [3, 0]], mau: 'xam', net: 'dut' }, { mui: [[3, 0], [3, 4]], mau: 'xam', net: 'dut' },
      { diem: [[3, 4]], mau: 'cam', chu: 'A (3, 4)', r: 5 }, { diem: [[4, 3]], mau: 'xanh', chu: 'B (4, 3)', r: 5, lech: [20, 18] }, { diem: [[-2, 1]], mau: 'la', chu: 'C (−2, 1)', r: 5, lech: [6, -9] }, { diem: [[1, -2]], mau: 'tim', chu: 'D (1, −2)', r: 5, lech: [6, 18] }] },
    'To reach A, go 3 right and then 4 up. Swapping the two numbers leads to B.', 'Muốn tới A thì sang phải 3 rồi lên 4. Đổi chỗ hai số là lạc sang B.'),
    p('Order matters. (3, 4) and (4, 3) use the same digits but they are two different places, A and B in the picture. What about negative numbers? They work just as they did on the number line. A negative first number means go left and a negative second number means go down. So C (−2, 1) is 2 left and 1 up, while D (1, −2) is 1 right and 2 down.',
      'Thứ tự rất quan trọng. (3, 4) và (4, 3) cùng hai chữ số nhưng là hai chỗ khác nhau, điểm A và điểm B trên hình. Còn số âm thì sao? Nó làm y như trên trục số. Số đầu âm là sang trái, số sau âm là đi xuống. Vậy C (−2, 1) là sang trái 2, lên 1, còn D (1, −2) là sang phải 1, xuống 2.'),
    thu(['How do you walk to (−3, −2)?', 'Đi tới (−3, −2) thế nào?'], ['From the origin go 3 left and then 2 down.', 'Từ gốc toạ độ sang trái 3 rồi đi xuống 2.']),
    h('An arrow tells you how to move', 'Mũi tên kể lại cách đi'),
    p('Now you are standing at P (1, 2) and want to get to Q (4, 6). How should you move? Subtract where you are from where you are going, one direction at a time.',
      'Giờ bạn đang đứng ở P (1, 2) và muốn tới Q (4, 6). Phải đi thế nào? Lấy chỗ đến trừ chỗ đứng, làm riêng từng chiều.'),
    bang([['Direction', 'Chiều'], ['End minus start', 'Chỗ đến trừ chỗ đứng'], ['Meaning', 'Nghĩa là']],
      [['Sideways', 'Ngang'], '4 − 1 = 3', ['3 to the right', 'sang phải 3']], [['Up or down', 'Lên xuống'], '6 − 2 = 4', ['4 up', 'lên 4']]),
    p('So the arrow from P to Q is (3, 4). That is the same move as walking from the market gate to the noodle stall. Look at the two orange and blue arrows. They start in different places, yet they have the same length and the same direction. An arrow remembers only how to move, never where you started.',
      'Vậy mũi tên từ P tới Q là (3, 4), đúng bằng cách đi từ cổng chợ tới quán phở. Hãy nhìn hai mũi tên cam và xanh. Chúng bắt đầu ở hai chỗ khác nhau nhưng dài như nhau và cùng chỉ một hướng. Mũi tên chỉ nhớ cách đi, nó chẳng nhớ bạn đã xuất phát từ đâu.'),
    hinh({ x: [-1, 7], y: [-1, 7], rong: 400, vuong: true, truc: ['Sideways', 'Đi ngang', 'Up or down', 'Lên xuống'], ve: [
      { mui: [[0, 0], [3, 4]], mau: 'xanh', chu: '(3, 4)', giua: true, lech: [34, 14] }, { mui: [[1, 2], [4, 6]], mau: 'cam', chu: '(3, 4)', giua: true, lech: [-34, -8] },
      { diem: [[1, 2]], mau: 'den', chu: 'P', lech: [-12, 2] }, { diem: [[4, 6]], mau: 'den', chu: 'Q', lech: [12, -4] }] },
    'Two arrows with the same move, 3 right and 4 up, drawn from different starting points.', 'Hai mũi tên cùng một cách đi, sang phải 3 và lên 4, vẽ từ hai chỗ khác nhau.'),
    h('How long is the arrow?', 'Mũi tên dài bao nhiêu?'),
    p('Walking along the streets you cover 3 + 4 = 7 blocks. A bird flies straight along the arrow, so its trip is shorter. To find it, square each number, add the squares and take the root.',
      'Đi theo đường phố, bạn đi hết 3 + 4 = 7 ô. Con chim bay thẳng theo mũi tên nên đường ngắn hơn. Muốn biết ngắn còn bao nhiêu, ta bình phương từng số, cộng lại rồi lấy căn.'),
    bang([['Step', 'Bước'], ['Calculation', 'Phép tính']],
      [['Square each number', 'Bình phương từng số'], ['3² = 9 and 4² = 16', '3² = 9 và 4² = 16']], [['Add', 'Cộng lại'], '9 + 16 = 25'], [['Take the root', 'Lấy căn'], '√25 = 5']),
    p('The bird flies 5 blocks. Books write the length of an arrow with two bars on each side, ‖(3, 4)‖ = 5, and this rule is known as the Pythagorean theorem. Minus signs disappear when you square, so the arrow (−3, 4) is also 5 long. It simply leans the other way.',
      'Con chim bay 5 ô. Trong sách, độ dài mũi tên được viết giữa hai cặp gạch đứng, ‖(3, 4)‖ = 5, và quy tắc này có tên là định lý Pythagoras. Bình phương xong thì dấu trừ biến mất, nên mũi tên (−3, 4) cũng dài 5, chỉ là nó ngả về phía bên kia.'),
    viSao(
      p('Draw a large square with sides of 7. In each corner place a triangle with one side 3 and the other 4. Each triangle covers half of a 3-by-4 rectangle, so its area is 3·4/2 = 6.',
        'Vẽ một hình vuông lớn cạnh 7. Mỗi góc đặt một tam giác có hai cạnh là 3 và 4. Mỗi tam giác bằng nửa hình chữ nhật 3 nhân 4, diện tích 3·4/2 = 6.'),
      hinhTron({ x: [-0.5, 7.5], y: [-0.8, 7.5], rong: 360, vuong: true, ve: [
        { vung: [[3, 0], [7, 3], [4, 7], [0, 4]], mau: 'cam' }, { gay: [[3, 0], [7, 3], [4, 7], [0, 4], [3, 0]], mau: 'cam' }, { gay: [[0, 0], [7, 0], [7, 7], [0, 7], [0, 0]], mau: 'xam' },
        { chu: '25', tai: [3.5, 3.5], mau: 'cam' }, { chu: '6', tai: [1, 1.2], mau: 'den' }, { chu: '6', tai: [6, 1], mau: 'den' }, { chu: '6', tai: [5.9, 5.8], mau: 'den' }, { chu: '6', tai: [1.2, 6], mau: 'den' }, { chu: '3', tai: [1.5, -0.5], mau: 'xam' }, { chu: '4', tai: [5, -0.5], mau: 'xam' }] },
      'A square with side 7, four triangles of area 6 and a tilted square left over.', 'Hình vuông cạnh 7, bốn tam giác diện tích 6 và phần giữa là một hình vuông nghiêng.'),
      p('The large square has area 7·7 = 49 and the four triangles take 4·6 = 24. What is left in the middle is a tilted square with area 49 − 24 = 25. Each side of it is one of our arrows, so the arrow has length √25 = 5.',
        'Hình vuông lớn có diện tích 7·7 = 49, bốn tam giác chiếm 4·6 = 24. Phần còn lại ở giữa là một hình vuông nghiêng, diện tích 49 − 24 = 25. Mỗi cạnh của nó chính là một mũi tên của ta, nên mũi tên dài √25 = 5.')),
    loi('It is easy to subtract in the wrong order. Start minus end gives (−3, −4), an arrow that takes you from Q back to P. To check, add the arrow to your starting point. From P (1, 2), we get 1 + 3 = 4 and 2 + 4 = 6, which is exactly Q.',
      'Rất dễ trừ ngược. Lấy chỗ đứng trừ chỗ đến sẽ ra (−3, −4), tức mũi tên dẫn từ Q quay về P. Cách kiểm là cộng mũi tên vào chỗ xuất phát. Từ P (1, 2), ta được 1 + 3 = 4 và 2 + 4 = 6, đúng là Q.'),
    h('Let the computer check', 'Nhờ máy kiểm lại'),
    chay(`start = [1, 2]
end = [4, 6]
right = end[0] - start[0]
up = end[1] - start[1]
print(right, up)
print((right**2 + up**2)**0.5)`, `3 4
5.0`, 'python'),
    ds(['<code>start</code> holds point P, first sideways and then up.', '<code>start</code> giữ điểm P, số đi ngang trước, số đi lên sau.'], ['<code>end</code> holds point Q.', '<code>end</code> giữ điểm Q.'],
      ['Python starts counting at 0, so <code>[0]</code> is the first number. This line is 4 − 1.', 'Python đếm từ 0, nên <code>[0]</code> là số đứng đầu. Dòng này tính 4 − 1.'], ['<code>[1]</code> is the second number, so this is 6 − 2.', '<code>[1]</code> là số thứ hai, dòng này tính 6 − 2.'],
      ['Print the arrow.', 'In mũi tên ra màn hình.'], ['Square both, add, and take the root with the power 0.5.', 'Bình phương, cộng lại rồi lấy căn bằng mũ 0,5.']),
  ],
  tuLam: [
    [['Describe the walk from the origin to (2, 5).', 'Từ gốc toạ độ, đi tới (2, 5) thế nào?'], [['The first number is sideways, so go 2 right.', 'Số đầu là đi ngang, nên sang phải 2.'], ['The second number is vertical, so go 5 up.', 'Số sau là lên xuống, nên đi lên 5.']]],
    [['Which point is farther to the right, (−3, 1) or (3, −1)?', 'Điểm nào nằm bên phải hơn, (−3, 1) hay (3, −1)?'], [['Left and right depend only on the first number.', 'Trái phải chỉ xem số đầu.'], ['3 is larger than −3, so (3, −1) is farther right. It is also lower, because its second number is −1.', '3 lớn hơn −3 nên (3, −1) nằm bên phải hơn. Nó cũng thấp hơn vì số sau là −1.']]],
    [['Where is the point (0, 4)?', 'Điểm (0, 4) nằm ở đâu?'], [['Going 0 sideways means you stay on the vertical line.', 'Đi ngang 0 nghĩa là vẫn đứng trên trục dọc.'], ['Go 4 up, so the point is on the vertical axis.', 'Lên 4, vậy điểm nằm ngay trên trục dọc.']]],
    [['Find the arrow from (2, 1) to (5, 3).', 'Tìm mũi tên từ (2, 1) tới (5, 3).'], [['Sideways, 5 − 2 = 3', 'Chiều ngang, 5 − 2 = 3'], ['Up, 3 − 1 = 2', 'Chiều dọc, 3 − 1 = 2'], ['The arrow is (3, 2).', 'Mũi tên là (3, 2).']]],
    [['Find the arrow from (4, 5) to (1, 7).', 'Tìm mũi tên từ (4, 5) tới (1, 7).'], [['Sideways, 1 − 4 = −3, so 3 to the left', 'Chiều ngang, 1 − 4 = −3, tức sang trái 3'], ['Up, 7 − 5 = 2', 'Chiều dọc, 7 − 5 = 2'], ['The arrow is (−3, 2).', 'Mũi tên là (−3, 2).']]],
    [['You stand at (1, 1) and follow the arrow (2, −3). Where do you end up?', 'Bạn đứng ở (1, 1) và đi theo mũi tên (2, −3). Bạn tới đâu?'], [['Sideways, 1 + 2 = 3', 'Chiều ngang, 1 + 2 = 3'], ['Vertically, 1 + (−3) = −2', 'Chiều dọc, 1 + (−3) = −2'], ['You end up at (3, −2).', 'Bạn tới (3, −2).']]],
    [['How long is the arrow (6, 8)?', 'Mũi tên (6, 8) dài bao nhiêu?'], [['Square each number, 6² = 36 and 8² = 64', 'Bình phương từng số, 6² = 36 và 8² = 64'], ['Add, 36 + 64 = 100', 'Cộng lại, 36 + 64 = 100'], ['Take the root, √100 = 10', 'Lấy căn, √100 = 10']]],
    [['Do the arrows (5, 0) and (−3, 4) have the same length?', 'Mũi tên (5, 0) và (−3, 4) có dài bằng nhau không?'], [['For the first, 5² + 0² = 25 and √25 = 5', 'Mũi tên đầu, 5² + 0² = 25 và √25 = 5'], ['For the second, (−3)² + 4² = 9 + 16 = 25 and √25 = 5', 'Mũi tên sau, (−3)² + 4² = 9 + 16 = 25 và √25 = 5'], ['They have the same length but point in different directions.', 'Hai mũi tên dài bằng nhau nhưng chỉ hai hướng khác nhau.']]],
  ],
  tiep: toiGoc(5),
  dungO: [0, 1].map((i) => (i ? `${b21[1]}, nơi mũi tên có tên mới là vector, và ${b23[1]} khi đo độ dài với góc giữa hai mũi tên.` : `${b21[0]}, where an arrow gets a new name, vector, and ${b23[0]}, where you measure lengths and the angle between two arrows.`)),
});
