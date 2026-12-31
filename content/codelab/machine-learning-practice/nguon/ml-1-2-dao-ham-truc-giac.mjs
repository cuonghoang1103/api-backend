import { modun, doc, viet, de } from './_ml.mjs';

export default modun('ml-1-2-dao-ham-truc-giac',
  doc('The slope of a salty soup|Độ dốc của nồi nước dùng',
    'A noodle stall guesses how many spoons of salt a pot needs. The right amount is 8 and the loss is the squared error. The slope at a point compares the loss half a spoon to each side.|Quán mì đoán số thìa muối cho một nồi nước dùng. Lượng đúng là 8 thìa và độ sai là bình phương khoảng lệch. Độ dốc tại một điểm so độ sai ở hai bên, mỗi bên cách nửa thìa.',
    `def loss(t):
    return (t - 8)**2
def slope(t, h=0.5):
    return (loss(t + h) - loss(t - h))/(2*h)`,
    ['slope(5)','slope(8)','slope(11)'],['-6.0','0.0','6.0'],
    [['Below 8, more salt lowers the loss.|Dưới 8 thìa, thêm muối làm độ sai giảm.',0,'6.0'],['Return the slope, not the loss.|Bạn trả độ dốc, không trả độ sai.',2,'9']],
    'Compute the loss on both sides before subtracting.|Bạn tính độ sai ở hai bên rồi mới trừ.',
    'A negative slope tells the cook to add salt and a positive one tells her to use less. The slope does not say the recipe is right. It only follows the target, so a wrong target of 8 would still guide her there.|Độ dốc âm bảo người nấu thêm muối, độ dốc dương bảo bớt đi. Độ dốc không chứng minh công thức đúng. Nó chỉ đi theo mục tiêu, nên nếu con số 8 sai thì nó vẫn dẫn tới 8.'),
  viet('Two knobs on the roaster|Hai núm chỉnh của máy rang',
    'A coffee roaster predicts minutes from the weight of beans with a line. The programmer wants to know how the loss reacts to each of the two numbers in that line.|Xưởng rang cà phê dự đoán số phút từ khối lượng hạt bằng một đường thẳng. Người viết chương trình muốn biết độ sai thay đổi ra sao theo từng con số của đường thẳng đó.',
    `rows is a nonempty list of (x, y). The prediction is w*x + b. For each row, error = prediction - y.
The loss is the mean of error squared. Its slope for w is the mean of 2*error*x. Its slope for b is the mean of 2*error.
Return (slope for w, slope for b) as two floats, both computed at the same w and b.|rows là danh sách không rỗng gồm các cặp (x, y). Dự đoán là w*x + b. Ở mỗi dòng, error = dự đoán - y.
Độ sai chung là trung bình của error bình phương. Độ dốc theo w là trung bình của 2*error*x. Độ dốc theo b là trung bình của 2*error.
Trả tuple (độ dốc theo w, độ dốc theo b) gồm 2 float, cùng tính tại một cặp w và b.`,
    'slopes(rows, w, b)', `errors = [w*x + b - y for x, y in rows]
n = len(rows)
dw = sum(2*e*x for e, (x, y) in zip(errors, rows))/n
db = sum(2*e for e in errors)/n
return dw, db`,
    [['[(1,5),(3,9)], 1, 2','(-14.0, -6.0)'],['[(1,5),(3,9)], 2, 3','(0.0, 0.0)'],['[(2,1)], 3, 0','(20.0, 10.0)'],['[(-1,4),(1,4)], 0, 0','(0.0, -8.0)'],['[(0,2),(4,2),(2,5)], 1, 1','(5.333333333333333, 0.0)']],
    [['Use prediction minus the true value.|Bạn lấy dự đoán trừ giá trị thật.','w*x + b - y','y - w*x - b'],['The slope for w also depends on x.|Độ dốc theo w còn phụ thuộc x.','2*e*x for','2*e for'],['Take the mean over all rows.|Bạn lấy trung bình trên mọi dòng.','for e in errors)/n','for e in errors)']],
    `def loss(w, b):
    return sum((w*x + b - y)**2 for x, y in rows)/len(rows)
h = 0.5
return (loss(w+h, b)-loss(w-h, b))/(2*h), (loss(w, b+h)-loss(w, b-h))/(2*h)`,
    'Keep one number still while you study the other.|Bạn giữ yên một con số khi xem con số kia.',
    'Both slopes are negative at first, so raising w and b lowers the loss. When both are zero the line fits the two batches exactly. The roaster still needs new batches, because two points always allow a perfect line.|Lúc đầu cả hai độ dốc đều âm nên tăng w và b sẽ giảm độ sai. Khi cả hai bằng 0, đường thẳng khớp trọn 2 mẻ. Xưởng vẫn cần mẻ mới, vì có 2 điểm thì lúc nào cũng vẽ được một đường khớp tuyệt đối.'),
  viet('Stopped at the top|Dừng ngay trên đỉnh',
    'A cable car team tunes rope tension and stops wherever the slope is zero. One night the program stopped at the worst setting. The team wants to know what kind of point each stop is.|Đội cáp treo chỉnh lực căng dây và dừng ở chỗ độ dốc bằng 0. Một đêm chương trình dừng đúng mức tệ nhất. Đội muốn biết mỗi chỗ dừng thuộc loại nào.',
    `losses is a list of ints measured at equally spaced settings. Only a position with a neighbour on each side can be a stop.
Position i is a stop when losses[i-1] equals losses[i+1]. Call it 'valley' when both neighbours are larger than losses[i], 'peak' when both are smaller, and 'flat' when they are equal to it.
Return a list of (position, kind) in increasing position. Positions start at 0. Return [] when there is no stop.|losses là danh sách số nguyên đo ở các mức chỉnh cách đều. Chỉ vị trí có hàng xóm ở cả hai bên mới có thể là chỗ dừng.
Vị trí i là chỗ dừng khi losses[i-1] bằng losses[i+1]. Gọi là 'valley' khi hai hàng xóm đều lớn hơn losses[i], 'peak' khi đều nhỏ hơn, 'flat' khi bằng nhau cả ba.
Trả danh sách các cặp (vị trí, loại) theo vị trí tăng dần. Vị trí đếm từ 0. Không có chỗ dừng nào thì trả [].`,
    'stops(losses)', `found = []
for i in range(1, len(losses)-1):
    if losses[i-1] == losses[i+1]:
        side = losses[i-1]
        kind = 'valley' if side > losses[i] else 'peak' if side < losses[i] else 'flat'
        found.append((i, kind))
return found`,
    [['[5,9,5,2,1,2]',"[(1, 'peak'), (4, 'valley')]"],['[3,3,3,1]',"[(1, 'flat')]"],['[1,2,3,4]','[]'],['[4,1,4,1,4]',"[(1, 'valley'), (2, 'peak'), (3, 'valley')]"],['[7,7]','[]'],['[]','[]']],
    [['A zero slope can also mark a peak.|Độ dốc bằng 0 cũng có thể nằm trên đỉnh.',"'peak' if side < losses[i]","'valley' if side < losses[i]"],['Positions start at 0.|Vị trí đếm từ 0.','found.append((i, kind))','found.append((i+1, kind))'],['Three equal losses are flat.|Ba độ sai bằng nhau là đoạn phẳng.',"else 'flat'","else 'valley'"]],
    `names = {1: 'valley', 0: 'flat', -1: 'peak'}
result = []
for i, (left, middle, right) in enumerate(zip(losses, losses[1:], losses[2:]), start=1):
    if left != right:
        continue
    result.append((i, names[(left > middle)-(left < middle)]))
return result`,
    'Compare both neighbours with the middle value.|Bạn so cả hai hàng xóm với giá trị ở giữa.',
    'The first stop is a peak, so the program rested on the worst tension. A zero slope alone cannot approve a setting. Look at the loss on both sides, start from another point, and test the chosen tension on a new day.|Chỗ dừng đầu là đỉnh nên chương trình đã đứng ở mức căng tệ nhất. Riêng độ dốc bằng 0 chưa đủ để chốt cấu hình. Đội cần xem độ sai ở hai bên, thử bắt đầu từ chỗ khác và kiểm mức đã chọn vào một ngày mới.',de)
);
