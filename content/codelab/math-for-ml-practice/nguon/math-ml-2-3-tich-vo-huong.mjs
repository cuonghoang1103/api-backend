import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-2-3-tich-vo-huong',
  doc({
    ten: 'The circus shopping bill¦Hoá đơn mua đồ của gánh xiếc',
    mo: `A circus buys 3 hoops and returns 4 broken torches, so its order is \`[3, -4]\`. Multiply each amount by its price and add: that is the dot product, written \`a · b\`, and it is the bill.
The length of a vector can be measured in several ways, called norms. L1 adds the sizes without signs: \`|3| + |-4|\`. L2 is the ruler distance: \`√(3² + 4²)\`. L∞ keeps only the largest size.¦Gánh xiếc mua 3 cái vòng và trả lại 4 cây đuốc hỏng, nên đơn hàng là \`[3, -4]\`. Nhân từng số lượng với giá của nó rồi cộng lại: đó là tích vô hướng, viết là \`a · b\`, và cũng chính là hoá đơn.
Độ dài của vector đo được bằng vài cách, gọi là các chuẩn. L1 cộng độ lớn, bỏ dấu: \`|3| + |-4|\`. L2 là khoảng cách đo bằng thước: \`√(3² + 4²)\`. L∞ chỉ giữ độ lớn nhất.`,
    setup: `
from math import sqrt

order = [3, -4]
price = [10, 2]

bill = sum(q * p for q, p in zip(order, price))
l1 = sum(abs(q) for q in order)
l2 = sqrt(sum(q * q for q in order))`,
    hoi: ['bill', 'l1', 'l2'],
    dap: ['22', '7', '5.0'],
    sai: [['The returned torches lower the bill.¦Đuốc trả lại thì hoá đơn phải giảm.', 0, '38'],
      ['L1 drops the minus sign before adding.¦L1 bỏ dấu trừ rồi mới cộng.', 1, '-1'],
      ['L2 needs the square root at the end.¦L2 còn phải lấy căn ở bước cuối.', 2, '25.0']],
    goiY: 'Keep the minus sign for the bill, drop it for the two lengths.¦Tính hoá đơn thì giữ dấu trừ, đo độ dài thì bỏ.',
    gt: 'The bill is 3 × 10 + (-4) × 2 = 22. L1 is 3 + 4 = 7, L2 is √25 = 5. L∞ would be 4. Three rulers, three lengths, one vector.¦Hoá đơn là 3 × 10 + (-4) × 2 = 22. L1 là 3 + 4 = 7, L2 là √25 = 5. L∞ thì sẽ là 4. Ba cây thước, ba độ dài, cùng một vector.',
    mau: 'the bill is what one neuron computes, with weights as prices. L1 and L2 appear again as penalties that keep the weights small.¦hoá đơn này là thứ một nơ-ron tính ra, với trọng số đóng vai giá tiền. L1 và L2 quay lại lần nữa trong vai mức phạt giữ cho trọng số nhỏ.',
  }),
  viet({
    ten: 'Two cats with the same taste¦Hai con mèo cùng khẩu vị',
    mo: `Mun and Vện eat from the same bowls: fish, chicken, pumpkin. Vện eats three times as much, so the plain dot product says more about his appetite than about his taste. Cosine similarity removes the size: divide the dot product by both lengths, \`cos = (a · b) / (‖a‖ × ‖b‖)\`. The double bars mean the L2 length, the square root of the sum of squares.
The result is 1 when both point the same way, 0 when they share nothing, and -1 when they are opposite.¦Mun và Vện ăn chung các bát: cá, gà, bí đỏ. Vện ăn nhiều gấp ba nên tích vô hướng để nguyên nói về sức ăn nhiều hơn là khẩu vị. Độ giống cosine bỏ phần to nhỏ đi: lấy tích vô hướng chia cho cả hai độ dài, \`cos = (a · b) / (‖a‖ × ‖b‖)\`. Hai gạch đứng là độ dài L2, tức căn bậc hai của tổng các bình phương.
Kết quả là 1 khi hai vector cùng hướng, là 0 khi không có gì chung, là -1 khi ngược hướng.`,
    spec: ['`a` and `b` are lists of numbers with the same length, at least 1.¦`a` và `b` là hai danh sách số dài bằng nhau, ít nhất 1 phần tử.',
      'Return (a · b) / (‖a‖ × ‖b‖) as a float.¦Bạn trả về (a · b) / (‖a‖ × ‖b‖), kiểu số thực.',
      'A vector full of zeros has length 0 and no direction. If either one is like that, return `None`.¦Vector toàn số 0 có độ dài 0 và không có hướng. Một trong hai như vậy thì bạn trả `None`.',
      'By hand: [3, 4] and [4, 3] give 24 / (5 × 5) = 0.96.¦Tính tay: [3, 4] và [4, 3] cho ra 24 / (5 × 5) = 0,96.'],
    ham: 'cosine(a, b)', de: true,
    giai: `
from math import sqrt
dot = sum(x * y for x, y in zip(a, b))
length_a = sqrt(sum(x * x for x in a))
length_b = sqrt(sum(y * y for y in b))
if length_a == 0 or length_b == 0:
    return None
return dot / (length_a * length_b)`,
    ca: [['[3, 4], [4, 3]', '0.96'], ['[1, 2, 2], [3, 6, 6]', '1.0', 'Three times the appetite, the same taste.¦Ăn gấp ba nhưng khẩu vị y hệt.'], ['[2, 0], [0, 5]', '0.0'], ['[0, 0], [1, 1]', 'None', 'A bowl nobody touched has no direction.¦Bát chưa ai đụng tới thì không có hướng.'], ['[3, 4], [-6, -8]', '-1.0'], ['[1, 1], [1, 0]', '~0.7071067812']],
    sai: [['Divide by both lengths, not by one.¦Bạn chia cho cả hai độ dài.', '(length_a * length_b)', '(length_a * length_a)'],
      ['A length is the root of the sum of squares.¦Độ dài là căn của tổng bình phương.', 'length_a = sqrt(sum(x * x for x in a))', 'length_a = sum(x * x for x in a)'],
      ['The dot product keeps the signs.¦Tích vô hướng giữ nguyên dấu.', 'x * y for x, y', 'abs(x * y) for x, y']],
    khac: `
import math
na, nb = math.hypot(*a), math.hypot(*b)
if not (na and nb):
    return None
ua = [x / na for x in a]
ub = [y / nb for y in b]
return math.fsum(x * y for x, y in zip(ua, ub))`,
    goiY: 'Compute three numbers first: the dot product and the two lengths.¦Bạn tính ba con số trước: tích vô hướng và hai độ dài.',
    gt: '[1, 2, 2] and [3, 6, 6] get exactly 1 because one is the other times 3. The dot product would grow with the appetite, cosine does not. For the empty bowl, 0 / 0 has no meaning, so None is the honest answer.¦[1, 2, 2] và [3, 6, 6] được đúng 1 vì cái này bằng cái kia nhân 3. Tích vô hướng thì lớn theo sức ăn, cosine thì không. Với cái bát trống, 0 chia cho 0 vô nghĩa nên trả None là nói thật.',
    mau: 'search engines over embeddings rank documents with this number. They normalise every vector to length 1 in advance, so that a plain dot product already is the cosine.¦công cụ tìm kiếm trên embedding xếp hạng tài liệu bằng con số này. Họ chuẩn hoá sẵn mọi vector về độ dài 1 để tích vô hướng để nguyên cũng chính là cosine.',
  }),
  viet({
    ten: 'The fishing shop that always suggests nets¦Tiệm đồ câu lúc nào cũng gợi ý lưới',
    mo: `A fishing shop describes each customer and each product with the same kind of vector: river, sea, night. It suggests the product with the largest dot product \`customer · product\`. Everybody gets the same big net, because the numbers of the net are simply larger.
You try the second ruler: divide the dot product by the length of the product. The length of the customer does not matter here, it is the same for every product.¦Tiệm đồ câu mô tả khách và món hàng bằng cùng một kiểu vector: sông, biển, đêm. Tiệm gợi ý món có tích vô hướng \`customer · product\` lớn nhất. Ai vào cũng được mời đúng tấm lưới to, chỉ vì các con số của tấm lưới vốn đã lớn.
Bạn thử cây thước thứ hai: chia tích vô hướng cho độ dài của món hàng. Độ dài vector của khách không ảnh hưởng gì vì món nào cũng so với cùng một khách.`,
    spec: ['`customer` is a list of numbers. `products` is a non-empty dict from a name to a vector of the same length. No product is all zeros.¦`customer` là danh sách số. `products` là dict không rỗng từ tên món tới vector dài bằng `customer`. Không có món nào toàn số 0.',
      'Return `(by_dot, by_angle)`: the name with the largest dot product, and the name with the largest dot product divided by the L2 length of the product.¦Bạn trả về `(by_dot, by_angle)`: tên món có tích vô hướng lớn nhất, và tên món có tích vô hướng chia cho độ dài L2 của món đó lớn nhất.',
      'The L2 length is the square root of the sum of squares. There are no ties in the tests.¦Độ dài L2 là căn bậc hai của tổng các bình phương. Bộ chấm không có trường hợp bằng nhau.',
      'By hand: customer [1, 0], net [6, 8]: dot 6, length 10, second score 0.6. Hook [2, 0]: dot 2, length 2, second score 1.¦Tính tay: khách [1, 0], lưới [6, 8]: tích là 6, độ dài 10, điểm thứ hai 0,6. Lưỡi câu [2, 0]: tích là 2, độ dài 2, điểm thứ hai là 1.'],
    ham: 'suggest(customer, products)',
    giai: `
from math import sqrt
def dot(a, b):
    return sum(x * y for x, y in zip(a, b))
def fair(name):
    v = products[name]
    return dot(customer, v) / sqrt(dot(v, v))
by_dot = max(products, key=lambda name: dot(customer, products[name]))
return by_dot, max(products, key=fair)`,
    ca: [["[1, 0], {'net': [6, 8], 'hook': [2, 0]}", "('net', 'hook')"], ["[2, 1, 0], {'lamp': [0, 0, 9], 'boat': [5, 5, 5], 'rod': [2, 1, 0]}", "('boat', 'rod')", 'The boat is large in every column, so its dot product is large for everyone.¦Con thuyền lớn ở mọi cột nên tích với ai cũng lớn.'],
      ["[0, 3], {'a': [1, 4], 'b': [4, 1]}", "('a', 'a')"], ["[1, 1], {'cold': [-1, -1], 'far': [-9, -8]}", "('cold', 'far')", 'All scores are negative here; the largest one is the closest to 0.¦Mọi điểm đều âm, điểm lớn nhất là điểm gần 0 nhất.']],
    sai: [['The second score divides by the length of the product.¦Điểm thứ hai phải chia cho độ dài của món hàng.', 'dot(customer, v) / sqrt(dot(v, v))', 'dot(customer, v)'],
      ['Divide by the length of the product, not of the customer.¦Bạn chia cho độ dài của món hàng, đừng chia cho độ dài của khách.', 'sqrt(dot(v, v))', 'sqrt(dot(customer, customer))'],
      ['Shorter is not better by itself: the direction must fit the customer.¦Ngắn hơn chưa chắc hợp hơn, hướng phải khớp với khách.', 'key=fair', 'key=lambda n: -dot(products[n], products[n])']],
    khac: `
import math
best_dot, best_fair = None, None
for name, v in products.items():
    d = 0
    for i, x in enumerate(customer):
        d += x * v[i]
    f = d / math.hypot(*v)
    if best_dot is None or d > best_dot[0]:
        best_dot = (d, name)
    if best_fair is None or f > best_fair[0]:
        best_fair = (f, name)
return best_dot[1], best_fair[1]`,
    goiY: 'Make a small table with two columns, dot and dot divided by length, then pick the largest in each.¦Bạn lập bảng nhỏ hai cột, tích vô hướng và tích chia độ dài, rồi chọn số lớn nhất ở mỗi cột.',
    gt: 'The boat wins by size and the rod wins by direction. Neither ruler is wrong. A long vector often means a popular product, and some shops want that signal; they should decide it, not get it by accident.¦Con thuyền thắng nhờ to, cây cần thắng nhờ đúng hướng. Không cây thước nào sai cả. Vector dài thường là món bán chạy, có tiệm muốn giữ tín hiệu đó, nhưng phải là do họ chọn chứ đừng để nó tự lọt vào.',
    mau: 'recommenders score millions of products with a dot product. Whether the vectors are normalised first decides how much popular items dominate the list.¦hệ gợi ý chấm điểm hàng triệu món bằng tích vô hướng. Có chuẩn hoá vector trước hay không sẽ quyết định món bán chạy lấn át danh sách tới đâu.',
  }));
