import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-0-1-cai-dat',
  doc({
    ten: 'One average, two routes¦Một số trung bình, hai đường đi',
    mo: `Before you trust a new tool, compute one thing in two ways and see that they agree. A bee keeper does it with the honey from 4 boxes, in kilograms.
\`by_sum\` adds everything and divides. \`by_update\` walks through the boxes and moves the average a little each time: \`mean += (x - mean) / i\`, where i counts 1, 2, 3, 4.¦Muốn tin một công cụ mới, bạn tính cùng một thứ bằng hai cách rồi xem chúng có khớp nhau không. Bác nuôi ong thử với lượng mật của 4 thùng, tính bằng ki-lô-gam.
\`by_sum\` cộng hết rồi chia. \`by_update\` đi qua từng thùng và nhích số trung bình một chút: \`mean += (x - mean) / i\`, trong đó i đếm 1, 2, 3, 4.`,
    setup: `
honey = [4, 8, 6, 10]

by_sum = sum(honey) / len(honey)

steps = []
mean = 0
for i, x in enumerate(honey, start=1):
    mean += (x - mean) / i
    steps.append(mean)
by_update = steps[-1]`,
    hoi: ['by_sum', 'steps', 'by_update == by_sum'],
    dap: ['7.0', '[4.0, 6.0, 6.0, 7.0]', 'True'],
    sai: [['Divide by 4 boxes, not by 2.¦Có 4 thùng nên bạn chia cho 4.', 0, '14.0'],
      ['Each step stores the average so far, not the total so far.¦Mỗi bước lưu số trung bình tới lúc đó, đừng lưu tổng.', 1, '[4, 12, 18, 28]']],
    goiY: 'After box 2 the average moves from 4 by (8 - 4) / 2.¦Sau thùng thứ hai, số trung bình đi từ 4 thêm (8 - 4) / 2.',
    gt: 'The averages are 4, then 6, then 6, then 7, and the last one equals 28 / 4. The update route never needs the whole list, so it also works when data arrives one item at a time.¦Số trung bình lần lượt là 4, 6, 6 rồi 7, và số cuối bằng đúng 28 / 4. Đường đi từng bước chẳng cần giữ cả danh sách nên vẫn dùng được khi dữ liệu tới từng món một.',
    mau: 'libraries keep running averages of the loss and of the gradients with the same small update. You can check them by hand on 4 numbers before trusting them on 4 million.¦thư viện giữ số trung bình trượt của độ lệch và của gradient bằng đúng phép nhích nhỏ này. Bạn thử tay với 4 số trước rồi hãy tin nó với 4 triệu số.',
  }),
  viet({
    ten: 'The wet label on the melon list¦Nhãn dưa bị ướt',
    mo: 'At a floating market, Lụa keeps a small text file with the weight of each melon. Rain washed out one number. Luckily she had written the average on the boat wall. One unknown and one equation are enough to bring the number back.¦Ở chợ nổi, cô Lụa ghi cân nặng từng quả dưa vào một tệp chữ nhỏ. Mưa làm nhoè mất một số. May là cô đã ghi số trung bình lên thành thuyền. Một ẩn số và một phương trình là đủ để tìm lại con số đó.',
    spec: ['`text` has one melon per line, written as `name,weight`. There is no header line and no extra space. Weights are ints. Exactly one line has nothing after the comma.¦`text` có mỗi quả dưa một dòng, viết dạng `name,weight`. Tệp không có dòng tiêu đề hay dấu cách thừa. Cân nặng là số nguyên. Có đúng một dòng để trống sau dấu phẩy.',
      '`mean` is the average weight of all melons, including the lost one.¦`mean` là cân nặng trung bình của tất cả các quả, tính cả quả bị nhoè.',
      'Return `(name, weight)` for the lost melon. `weight` is a float.¦Bạn trả về `(name, weight)` của quả bị nhoè. `weight` là số thực.',
      'By hand: weights 3, ?, 5 with average 4 give a total of 12, so the lost one weighs 12 - 8 = 4.¦Tính tay: cân nặng 3, ?, 5 với trung bình 4 thì tổng là 12, vậy quả bị nhoè nặng 12 - 8 = 4.'],
    ham: 'lost_weight(text, mean)', de: true,
    giai: `
rows = [line.split(',') for line in text.splitlines()]
known = sum(int(w) for _, w in rows if w)
name = next(n for n, w in rows if not w)
return name, float(mean * len(rows) - known)`,
    ca: [["'a,3\\nb,\\nc,5', 4", "('b', 4.0)"], ["'x,\\ny,10', 7.5", "('x', 5.0)", 'The lost melon still counts when you multiply by the average.¦Quả bị nhoè vẫn được đếm khi bạn nhân với số trung bình.'], ["'solo,', 6", "('solo', 6.0)"], ["'p,2\\nq,2\\nr,2\\ns,', 2.75", "('s', 5.0)"]],
    sai: [['Count every line, also the wet one.¦Bạn đếm mọi dòng, kể cả dòng bị nhoè.', 'mean * len(rows)', 'mean * (len(rows) - 1)'],
      ['Take the known weights away from the total.¦Bạn lấy tổng trừ đi phần đã biết.', 'mean * len(rows) - known', 'known - mean * len(rows)'],
      ['The blank is unknown. It is not 0.¦Ô trống nghĩa là chưa biết, đừng coi nó là 0.', 'float(mean * len(rows) - known)', '0.0']],
    khac: `
names, total, count, lost = [], 0, 0, None
for line in text.split('\\n'):
    name, weight = line.split(',')
    count += 1
    if weight == '':
        lost = name
    else:
        total += int(weight)
return (lost, count * mean / 1 - total + 0.0)`,
    goiY: 'Average times count gives the total. What is left after the known weights?¦Trung bình nhân số quả ra tổng. Trừ phần đã biết thì còn lại bao nhiêu?',
    gt: 'The average hides a total: mean × count. Subtract the known weights and one number remains. A blank cell is not a zero; filling it with 0 would have changed the average.¦Số trung bình giấu bên trong một tổng: trung bình nhân số quả. Trừ các cân nặng đã biết thì còn lại đúng một số. Ô trống khác với số 0, điền 0 vào là số trung bình lệch ngay.',
    mau: 'solving for an unknown is also what training does, only with many unknown weights and an answer that is nearly right. Missing cells in a data file need the same care before you fill them.¦huấn luyện cũng là đi tìm ẩn số, chỉ khác là có rất nhiều trọng số chưa biết và đáp án chỉ gần đúng. Ô thiếu trong tệp dữ liệu cũng cần nghĩ kỹ như vậy trước khi điền.',
  }));
