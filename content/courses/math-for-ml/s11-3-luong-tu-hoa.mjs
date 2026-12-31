import { bai, h, p, loi, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["LabFlow wants to run its room recommender on a small device. A colleague proposes storing each weight in four bits. The coordinator asks whether the model can still distinguish two nearly tied rooms. We’ll compress a few weights, measure the damage and find a case where the ranking changes.", "LabFlow muốn chạy bộ gợi ý phòng trên thiết bị nhỏ. Một đồng nghiệp đề nghị thay mỗi trọng số bằng bốn bit, nhưng người trực hỏi làm sao còn phân biệt được hai phòng có điểm gần nhau. Ta sẽ tự nén vài trọng số, đo sai số rồi tìm một trường hợp thứ tự phòng bị đảo."],
  noiDung: [
    h("A ruler with sixteen marks",
      "Thước có 16 vạch"),
    p("Imagine the coordinator has sixteen boxes for preference scores from minus one to two. Assign the first box to minus one and the last to two. There are fifteen gaps between them, each 0.2 wide. A score of 0.31 goes to the 0.4 mark while 0.29 lands at 0.2.",
      "Hãy tưởng tượng người trực chỉ có 16 ô để ghi mức ưa thích từ âm một tới hai. Nếu dành ô đầu cho âm một và ô cuối cho hai thì giữa chúng có 15 khoảng. Mỗi khoảng rộng 0,2, nên số 0,31 sẽ được ghi ở vạch 0,4, còn số 0,29 về vạch 0,2."),
    p("The boxes are numbered zero through fifteen, which fit in four bits because every bit has two states. Real zero falls in box five. Look at the upper dots and their connections to the ruler. Two very close scores can land in different boxes here.",
      "Mỗi hộp được đánh số từ không đến 15, vừa đủ bốn bit vì mỗi bit có hai trạng thái. Số thật bằng không rơi vào hộp số năm. Nhìn hai chấm phía trên và đường nối xuống thước, vì đây là nơi hai điểm sát nhau có thể nhảy sang hai hộp khác nhau."),
    hinh({x:[-.1,.7],y:[-.4,1.5],ve:[{diem:[[0,0],[.2,0],[.4,0],[.6,0]],mau:"xanh"},{diem:[[.29,1],[.31,1]],mau:"cam"},{doan:[[.29,1],[.2,0]],net:"dut"},{doan:[[.31,1],[.4,0]],net:"dut"},{chu:"0.29",tai:[.18,1.2]},{chu:"0.31",tai:[.42,1.2]}]},
      "A gap of 0.02 becomes a gap of 0.2 in storage.",
      "Hai điểm cách nhau 0,02 được lưu cách nhau 0,2."),
    p("The stored gap is ten times larger even though each score moved by only 0.09. Replacing real values with codes on a discrete scale is called quantization. To read the codes back we need both the spacing and the location of zero. Code five alone tells us very little.",
      "Chênh lệch sau khi lưu tăng gấp mười dù mỗi điểm chỉ lệch 0,09. Cách thay giá trị thật bằng mã trên một thước rời rạc gọi là lượng tử hoá. Để đọc lại, ta phải giữ cả độ rộng bước lẫn vị trí của số không, nếu không mã năm chẳng nói được nó đại diện cho gì."),
    h("Encoding and decoding",
      "Đọc và ghi một mã"),
    p("Let s denote the scale, z the zero-point, x the original value and q the integer code. Read q = clip(round(x/s) + z, 0, 15) as dividing by the spacing, rounding to the nearest integer, adding the zero-point and clipping to the valid code range. For 0.31, division by 0.2 gives 1.55. Rounding gives two and adding five gives seven.",
      "Gọi bước s là scale, mã của số không z là zero-point, giá trị gốc x và mã nguyên q. Viết q = clip(round(x/s) + z, 0, 15), ta đọc là chia x cho bước, làm tròn về số nguyên gần nhất, cộng vị trí số không rồi chặn trong khoảng mã hợp lệ. Với 0,31, phép chia cho 0,2 ra 1,55, làm tròn thành hai rồi cộng năm được bảy."),
    p("Decode with x̂ = s(q−z), subtracting the zero-point and multiplying the difference by the scale. Seven is two steps away from five, so we recover 0.4. Real zero comes back exactly on this scale, which helps when empty entries carry a zero value.",
      "Đọc ngược bằng x̂ = s(q−z), nghĩa là trừ mã số không rồi nhân với bước. Mã bảy cách mã năm hai bước nên khôi phục thành 0,4. Số không luôn về đúng không ở thước này, tiện cho những ô trống trong dữ liệu."),
    p("We need a convention for exact midpoints. Here we round the scaled value before adding z and choose the even integer in a tie. Dividing 0.5 by 0.2 gives 2.5, which rounds to two, then becomes seven. Adding five before rounding would give 7.5 and therefore eight.",
      "Quy tắc ở đúng giữa hai vạch cần được thống nhất. Trong ví dụ ta làm tròn phần đã chia trước khi cộng z, nếu hoà thì chọn số nguyên chẵn. Với 0,5 chia 0,2 được 2,5, ta chọn hai rồi cộng năm thành bảy. Nếu cộng năm trước khi làm tròn, 7,5 lại thành tám."),
    p("Feed the ruler 2.6. Division gives thirteen and the offset brings the code to eighteen, but the largest allowed code is fifteen. The decoded value is two. Follow the reconstruction curve below, especially where it flattens beyond the last mark.",
      "Thử đưa vào thước số 2,6. Chia ra được 13, cộng năm thành 18 nhưng mã cao nhất chỉ là 15, nên ta đọc lại hai. Nhìn đồ thị khôi phục bên dưới, nhất là đoạn nằm ngang sau vạch cuối."),
    hinh({x:[-1.5,3],y:[-1.5,3],vuong:true,truc:["Original","Số gốc","Decoded","Đọc lại"],ve:[{doan:[[-1.5,-1.5],[3,3]],net:"dut"},{gay:[[-1.5,-1],...Array.from({length:15},(_,i)=>[[-.9+i*.2,-1+i*.2],[-.9+i*.2,-.8+i*.2]]).flat(),[3,2]]},{diem:[[2.6,2]],mau:"cam"}]},
      "The dashed line shows perfect reconstruction and the staircase shows the actual mapping.",
      "Nét đứt là mức khôi phục hoàn hảo, bậc thang là mức thực tế."),
    p("Inside the range, rounding to the nearest mark costs at most half a step, here 0.1. Outside the range, clipping can produce much larger errors, such as the 0.6 we just saw. A wide range spreads the marks apart. A narrow one sacrifices the extremes.",
      "Ở giữa thước, làm tròn về vạch gần nhất gây sai số tối đa nửa bước, tức 0,1. Ngoài thước, chặn mã làm sai số có thể lớn hơn nhiều, như 0,6 vừa rồi. Vì thế chọn dải quá rộng thì mọi vạch cách xa nhau, còn dải quá hẹp thì mất những giá trị ở hai đầu."),
    h("A room wins by a narrow margin",
      "Một phòng thắng sát nút"),
    p("Suppose a room’s score combines two preferences, schedule fit and equipment. Room A gets 0.31 and 0.31 while B gets 0.49 and 0.19. On paper A scores 0.62 and B scores 0.68. After quantization A scores 0.8 while B scores just 0.6.",
      "Giả sử điểm phòng là tổng hai ưu tiên, một cho giờ phù hợp và một cho thiết bị. Phòng A nhận 0,31 và 0,31, phòng B nhận 0,49 và 0,19. Trên giấy A có 0,62 còn B có 0,68, nhưng sau khi lượng tử hoá A được 0,8 còn B chỉ còn 0,6."),
    p("With eight bits the same span of three units has 255 gaps of roughly 0.0118 each. Signed integers run from minus 128 to 127. Zero sits eighty-five steps from the first mark, so its code is minus forty-three. The numbering changes but the ruler still has 256 marks.",
      "Khi chuyển sang tám bit, cùng dải ba đơn vị chia thành 255 khoảng, mỗi bước khoảng 0,0118. Nếu dùng số nguyên có dấu từ âm 128 tới 127, mã số không là âm 43 vì từ đầu thước tới không có 85 bước. Cách đánh số thay đổi nhưng thước vẫn có 256 vạch."),
    chay(`import numpy as np

x = np.array([[.31, .31], [.49, .19]])
print("original", x.sum(axis=1))
for bits, low in [(4, 0), (8, -128)]:
    high = low + 2**bits - 1
    scale = 3 / (high - low)
    zero = low + round(1 / scale)
    q = np.clip(np.rint(x / scale) + zero, low, high).astype(np.int8)
    restored = (q.astype(int) - zero) * scale
    print(bits, "codes", q.tolist())
    print("scores", restored.sum(axis=1).round(5))
    print("max error", round(float(np.abs(restored - x).max()), 5))`,
      `original [0.62 0.68]
4 codes [[7, 7], [7, 6]]
scores [0.8 0.6]
max error 0.09
8 codes [[-17, -17], [-1, -27]]
scores [0.61176 0.68235]
max error 0.00412`, "python"),
    p("The two rows of x represent the rooms and the two columns represent preferences. The loop computes the upper code from the bit count and divides the ruler’s length by the number of gaps. The zero line counts steps from minus one to zero. Rint rounds before clip limits the codes.",
      "Hai hàng đầu của x là hai phòng, mỗi hàng có hai ưu tiên. Vòng lặp tính mã cao nhất từ số bit rồi chia chiều dài thước cho số khoảng. Dòng zero đếm số bước từ âm một tới không, còn rint làm tròn trước khi clip chặn mã."),
    p("We widen the codes before subtracting the zero-point to avoid overflowing int8. The final lines sum across rows and find the largest individual error. With eight bits the original room ordering returns because the spacing is much smaller than the original gap.",
      "Ta đổi mã về số nguyên rộng hơn trước khi trừ zero để phép trừ không tràn int8. Hai dòng cuối cộng theo hàng và tìm sai số lớn nhất từng ô. Với tám bit, hai phòng trở lại thứ tự cũ vì bước nhỏ hơn nhiều so với chênh lệch ban đầu."),
    p("Can we tell in advance when the ranking is safe? With two preferences per room and at most 0.1 error per entry, each total can move by at most 0.2. One room might gain 0.2 while the other loses 0.2, so a lead greater than 0.4 guarantees the order survives if nothing clips. A smaller lead calls for a closer look because the actual errors depend on where each score lands on the ruler.",
      "Có thể biết trước trường hợp nào chắc chắn giữ thứ tự không? Với hai ưu tiên mỗi phòng, nếu từng ô lệch tối đa 0,1 thì mỗi tổng lệch tối đa 0,2. Một phòng có thể tăng 0,2 trong khi phòng kia giảm 0,2, nên khoảng dẫn hơn 0,4 đủ để giữ thứ tự khi không có giá trị bị chặn. Khoảng dẫn nhỏ hơn chỉ báo cần kiểm thêm, vì sai số thực tế còn tuỳ vị trí từng điểm trên thước."),
    h("Why four bits can still work",
      "Vì sao bốn bit vẫn có ích?"),
    p("A large model often combines many contributions into one decision. Errors with opposite signs can cancel, and the leading choice may have enough of a margin to survive rounding. Giving each group of weights its own scale also gives small values more useful marks than a shared ruler dominated by a few large outliers.",
      "Trong mô hình lớn, mỗi quyết định thường tổng hợp nhiều đóng góp. Hai sai số trái dấu có thể bù nhau, còn khoảng cách giữa lựa chọn đầu và lựa chọn sau có thể đủ rộng để thứ tự giữ nguyên. Nếu từng nhóm trọng số có thước riêng, nhóm số nhỏ còn được dùng nhiều vạch hơn so với khi chung thước với vài giá trị rất lớn."),
    p("For serving, measure quality on representative inputs as well as actual speed. A processor may need to unpack each group before multiplication, so reducing storage does not guarantee proportional latency gains. The linked lessons take up deployment and quality measurement.",
      "Khi phục vụ mô hình, ta cần đo cả chất lượng trên dữ liệu đại diện lẫn tốc độ thực tế. Bộ xử lý có thể phải giải mã từng nhóm trước khi nhân, nên giảm số bit lưu chưa chắc giảm thời gian tương ứng. Những câu hỏi về triển khai và đo chất lượng được nối sang hai bài bên dưới."),
    loi("Putting four-bit codes into an int8 array can create the illusion of halving memory. Our example still spends one byte per code. Actual four-bit storage needs two packed codes per byte, plus space for scales and zero-points.",
      "Lưu mã bốn bit trong mảng int8 rồi tưởng bộ nhớ đã giảm còn nửa là nhầm giữa số vạch và số byte. Ví dụ trên vẫn dùng một byte cho mỗi mã. Muốn đạt bốn bit thực sự phải ghép hai mã vào một byte và tính thêm phần lưu scale cùng zero-point."),
  ],
  may: true, phut: 30,
  viec: [
    ["Give A scores of 0.29 and 0.29 and B scores of 0.31 and 0.19. Predict the order before and after compression. Add an out-of-range value to distinguish clipping from rounding.", "Đổi hai phòng thành A có 0,29 và 0,29, B có 0,31 và 0,19. Dự đoán thứ tự trước và sau khi nén, rồi thử thêm một giá trị ngoài dải để tách sai số chặn khỏi sai số làm tròn."],
    ["Compute the storage for a thousand four-bit codes when each group of a hundred needs a four-byte scale and a one-byte zero-point. Compare with leaving the codes in an int8 array.", "Tính số byte cho 1.000 mã bốn bit nếu mỗi nhóm 100 mã có thêm một scale bốn byte và một zero-point một byte. So với cách để nguyên mảng int8."],
  ],
  giai: [
    p("A starts at 0.58, ahead of B at 0.5. Four-bit compression takes A down to 0.4 and B up to 0.6. An input of 2.6 clips to two, producing an error of 0.6 that exceeds half a step.",
      "Điểm gốc của A là 0,58, hơn B ở mức 0,5. Sau nén bốn bit, A còn 0,4 còn B lên 0,6. Giá trị 2,6 bị chặn về hai nên sai số 0,6 vượt quá nửa bước."),
    p("Packing pairs takes 500 bytes. Ten groups add fifty bytes, totaling 550 before padding. The int8 array needs a thousand bytes for codes alone and still needs decoding information.",
      "Một nghìn mã ghép đôi chiếm 500 byte, mười nhóm thêm 50 byte, tổng là 550 byte nếu bỏ qua phần đệm. Mảng int8 cần 1.000 byte riêng cho mã và vẫn phải giữ thông tin giải mã."),
  ],
  tuKiem: [
    [["Why do sixteen marks give fifteen intervals?", "Vì sao 16 vạch chỉ có 15 khoảng?"], ["Each interval sits between adjacent marks. Both endpoints already count as marks.", "Mỗi khoảng nằm giữa hai vạch kề nhau. Hai đầu thước đều đã được tính vào số vạch."]],
    [["Is the zero-point always zero?", "Zero-point có luôn bằng không?"], ["It is the code representing real zero. On our first ruler that code is five.", "Không, nó là mã đại diện cho số thật bằng không. Với thước đầu bài mã đó là năm."]],
    [["Is error always below half a step?", "Sai số có luôn dưới nửa bước?"], ["The bound applies to rounding within the range. Clipping an outlier can cause a much larger error.", "Chỉ có giới hạn ấy khi làm tròn trong dải. Chặn giá trị ngoài dải có thể gây sai số lớn hơn."]],
    [["Why measure the room order?", "Vì sao cần đo thứ tự phòng?"], ["Average scores can stay close even when the winner changes. Users see the ranking, so evaluate it directly.", "Điểm trung bình có thể gần đúng mà lựa chọn đầu vẫn đổi. Người dùng thấy thứ tự gợi ý nên cần đo chính thứ tự ấy."]],
  ],
  phongVan: [
    [["How would you choose a quantization range?", "Em chọn dải lượng tử hoá thế nào?"], ["“I’d inspect the weight distribution and try several ranges on held-out examples. I’d measure clipping and decision changes because a single outlier can stretch the entire scale.”", "“Em xem phân bố trọng số và thử vài dải trên tập kiểm riêng. Em đo cả số giá trị bị chặn lẫn mức đổi quyết định vì một ngoại lệ có thể kéo giãn cả thước.”"]],
    [["Why might a smaller model run slowly?", "Tại sao model nhỏ hơn vẫn chạy chậm?"], ["“I’d time unpacking and matrix multiplication separately. If the device has to unpack every code before multiplication, that work can eat up the savings from reading fewer bytes.”", "“Em sẽ đo thời gian giải mã và nhân ma trận riêng. Nếu thiết bị phải mở từng mã trước khi nhân thì phần tiết kiệm khi đọc bộ nhớ có thể bị mất ở bước đó.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-11-4-flops-bo-nho", "11.4 — Counting FLOPs and memory: how big a model fits on your GPU", "11.4 — Đếm FLOPs và bộ nhớ: model cỡ nào vừa GPU của bạn"),
  lien: [
    link("math-for-ml", "math-ml-11-1-float", "11.1 — Floating point: float32, float16, bfloat16 and FP8", "11.1 — Số thực dấu phẩy động: float32, float16, bfloat16 và FP8"),
    link("deep-learning", "dl-9-1-quantization", "9.1 — Quantization: smaller, faster, slightly less precise", "9.1 — Quantization: nhỏ hơn, nhanh hơn, giảm nhẹ độ chính xác"),
    link("mlops-llmops", "mlops-6-4-luong-tu-hoa-phuc-vu", "6.4 — Quantization for serving: AWQ, GPTQ, FP8 and measuring the quality loss", "6.4 — Lượng tử hoá để phục vụ: AWQ, GPTQ, FP8 và đo mức mất chất lượng"),
  ],
});
