import { bai, h, p, loi, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow dashboard shows zero loss all morning and suddenly reports NaN. The operator suspects the model finished learning and then encountered a corrupt record. We’ll reproduce three ways of losing information on clean inputs and locate the first suspicious operation.", "Bảng theo dõi của LabFlow ghi loss bằng không suốt buổi sáng, rồi bất ngờ hiện NaN. Người trực tưởng mô hình đã học xong trước khi gặp một bản ghi hỏng. Ta sẽ thử ba cách làm mất thông tin ngay trên dữ liệu sạch và tìm phép tính đầu tiên đáng ngờ."],
  noiDung: [
    h("Both ends of the scale",
      "Hai đầu của cái cân"),
    p("Suppose a scale stops at ninety-nine grams and you put two sixty-gram objects on it. Each fits individually, but their combined weight exceeds the scale’s range. A computer faces the same problem when two individually representable values have a product too large to store.",
      "Giả sử cân điện tử chỉ nhận tới 99 gam, nhưng bạn đặt lên đó hai vật nặng 60 gam. Từng món cân được, tổng thì vượt khả năng của cân. Máy tính cũng gặp chuyện tương tự khi nhân hai số lưu được riêng rẽ mà tích lại quá lớn."),
    p("The largest positive finite float16 value is 65,504. Squaring 200 stays within that range. Squaring 300 gives 90,000. Watch where the curve crosses the horizontal limit and decide which of the two trials will produce infinity.",
      "Float16 chứa được tối đa 65.504 ở phía dương. Bình phương 200 còn nằm trong giới hạn, nhưng bình phương 300 đã thành 90.000. Nhìn nơi đồ thị đi qua đường ngang và thử đoán con số nhỏ nhất trong hai phép thử khiến máy báo vô cực."),
    hinh({x:[0,350],y:[0,125000],truc:["Input","Đầu vào","Square","Bình phương"],ve:[{ham:x=>x*x},{doan:[[0,65504],[350,65504]],net:"dut",chu:"65504"},{diem:[[200,40000],[300,90000]],mau:"cam"}]},
      "Exact squares and the float16 storage limit.",
      "Bình phương trên giấy và giới hạn lưu của float16."),
    p("The second trial illustrates overflow. Once the machine returns infinity, dividing it by itself can produce NaN, the marker for an undefined result. Looking only at the final loss can hide the earlier square that started the trouble.",
      "Trường hợp thứ hai gọi là tràn số trên, hay overflow. Khi máy đã trả về vô cực, lấy số ấy chia cho chính nó có thể sinh NaN, ký hiệu cho kết quả không xác định. Nếu chỉ nhìn loss cuối cùng, ta dễ bỏ lỡ bước bình phương đã hỏng từ trước."),
    p("At the other end, a light object may register as zero. Floating-point underflow concerns tiny results that lose precision near zero. Subnormal values can retain a few significant digits, while smaller results may round all the way to zero.",
      "Ở đầu kia, cân có thể hiện không khi vật đặt lên quá nhẹ. Với số thực, tràn số dưới hay underflow xảy ra khi kết quả rất nhỏ và mất độ chính xác ở vùng sát không. Có số còn giữ được vài chữ số nhờ dạng dưới chuẩn, có số bị làm tròn hẳn về không."),
    h("A plausible sequence can still have a zero product",
      "Một chuỗi dự đoán đúng vẫn có tích bằng không"),
    p("For each booking the model gives the user’s actual choice probability one half. Two successive choices have probability one quarter and three have probability one eighth when each conditional probability is one half. Every additional choice halves the running product.",
      "Mỗi lần đặt phòng, máy dự báo đúng lựa chọn của người dùng với xác suất một nửa. Hai lần liên tiếp có xác suất một phần tư, ba lần thành một phần tám nếu mỗi lần có xác suất có điều kiện như vậy. Cứ thêm một lượt thì tích lại bị chia đôi."),
    p("The smallest positive float16 value is two to the power of negative twenty-four. After twenty-four choices we reach it. The next choice lands exactly halfway between zero and that smallest value. Rounding to nearest with ties going to the even final digit gives zero.",
      "Trong float16, số dương nhỏ nhất là hai mũ âm 24. Sau 24 lượt ta vừa tới mức ấy, lượt 25 cho đúng nửa bước giữa không và số nhỏ nhất. Với cách làm tròn về số gần nhất và chọn chữ số cuối chẵn khi hoà, kết quả là không."),
    p("Compare columns twenty-four and twenty-five in units of the smallest positive value. The half-height column on the last trial shows the mathematical result. The dot on the axis shows what the computer actually stores.",
      "Nhìn cột 24 và 25 trên thang đếm theo đơn vị nhỏ nhất. Nếu vẫn còn một cột cao nửa đơn vị ở lượt cuối thì đó là kết quả tính trên giấy, còn chấm nằm sát trục là số máy giữ được."),
    hinh({x:[21.5,25.5],y:[-.5,5],truc:["Choices","Số lượt","Units","Số đơn vị"],ve:[{cot:[[22,4],[23,2],[24,1],[25,.5]],be:.55,mau:"xanh"},{diem:[[22,4],[23,2],[24,1],[25,0]],mau:"cam"}]},
      "At step twenty-five the mathematical product stays positive but storage gives zero.",
      "Đến lượt 25, tích còn dương trên giấy nhưng máy lưu không."),
    p("We could preserve the information by recording how often we halved the value. For arbitrary probabilities the natural logarithm plays a similar role because it converts multiplication into addition. Two choices give about negative 1.386 and twenty-five give about negative 17.329, both easy to store.",
      "Ta có thể giữ thông tin bằng cách ghi số lần chia đôi thay vì tích. Với xác suất bất kỳ, log tự nhiên đóng vai trò tương tự vì log của tích bằng tổng các log. Hai lượt cho âm khoảng 1,386, còn 25 lượt cho âm khoảng 17,329, vẫn là con số dễ lưu."),
    p("Let pᵢ be the probability of choice i given the preceding choices. The log probability of the sequence is Σᵢ ln pᵢ, the sum of the natural logs of all those probabilities. Negate and divide by the number of choices to get an average penalty of about 0.693 even when the product is too tiny to store.",
      "Gọi pᵢ là xác suất của lựa chọn thứ i khi đã biết các lượt trước. Log xác suất chuỗi là Σᵢ ln pᵢ, nghĩa là cộng log của từng xác suất theo thứ tự. Đổi dấu và chia cho số lượt ta được mức phạt trung bình khoảng 0,693, dù tích đã quá nhỏ để lưu."),
    h("When nearly equal values expose rounding errors",
      "Hai con số gần nhau làm lộ sai số"),
    p("A booking counter reads 16,777,216 and then advances by one. If both readings are stored as float32, the second rounds back to the first because the spacing there is two. Subtracting the readings gives zero even though a booking arrived.",
      "Một đồng hồ đếm lượt có số cũ là 16.777.216 và số mới hơn đúng một lượt. Nếu ghi cả hai dưới dạng float32, số mới bị làm tròn về số cũ vì ở đó bước nhảy là hai. Lấy hiệu ta được không, dù thật ra vừa có một lượt đặt."),
    p("Catastrophic cancellation occurs when subtraction removes the shared digits of two nearly equal, already rounded values and leaves an error large compared with the true difference. The subtraction itself can be exact for the stored inputs. The missing information was lost earlier.",
      "Hiện tượng triệt tiêu thảm hoạ xảy ra khi trừ hai số gần nhau đã mang sai số, khiến các chữ số chung biến mất và phần sai số còn lại lớn so với hiệu thật. Phép trừ có thể hoàn toàn chính xác trên hai số đã lưu. Cái mất là thông tin từ trước khi trừ."),
    p("For the counter, subtract the integers before converting the difference to float32. With sensor readings, recording offsets from a nearby reference at collection time can also avoid forcing two large values into a coarse format. Increasing precision after the digits have disappeared cannot recover them.",
      "Nếu cần số lượt mới, ta có thể trừ hai số nguyên trước rồi mới đổi sang float32. Với cảm biến, giữ độ lệch so với mốc gần số đo ngay từ lúc thu thập cũng giúp tránh việc ép hai giá trị lớn xuống kiểu quá thô. Nâng độ chính xác sau khi đã mất chữ số thì không cứu được nữa."),
    h("Tracing the first failing operation",
      "Theo dấu phép tính đầu tiên"),
    chay(`import numpy as np

with np.errstate(over="ignore", invalid="ignore", under="ignore"):
    a = np.array([200, 300], dtype=np.float16)
    square = a * a
    print("square", square, np.isfinite(square))
    print("ratio", square / square)
    p = np.full(25, 0.5, dtype=np.float16)
    print("product", np.prod(p, dtype=np.float16))
    print("log sum", round(float(np.log(p.astype(float)).sum()), 6))
old = 16777216
print("late", np.float32(old+1) - np.float32(old))
print("early", np.float32((old+1) - old))`,
      `square [4.e+04    inf] [ True False]
ratio [ 1. nan]
product 0.0
log sum -17.32868
late 0.0
early 1.0`, "python"),
    p("The errstate block temporarily silences warnings for three deliberate experiments. The square line prints values and finite flags, revealing that the second entry already failed before division. The ratio produces NaN later, so changing only the division cannot recover the original square.",
      "Khối errstate chỉ tạm ẩn cảnh báo cho ba phép thử có chủ đích. Dòng square in cả giá trị lẫn cờ hữu hạn để ta thấy ô thứ hai đã hỏng trước khi chia. Dòng ratio mới sinh NaN, nên sửa ở phép chia thôi sẽ không khôi phục lại bình phương."),
    p("The product explicitly uses float16. The next line widens each probability before taking its logarithm. The final lines differ only in when conversion occurs, showing why it pays to inspect the inputs to subtraction. During debugging, configure suspect operations to raise errors so execution stops at the first failure.",
      "Dòng prod buộc tích dùng float16, còn dòng sau đổi từng xác suất sang kiểu rộng hơn rồi mới lấy log. Hai dòng cuối chỉ khác vị trí ép kiểu, nhưng đủ cho thấy vì sao cần xem cả dữ liệu đầu vào của phép trừ. Khi debug thật, ta có thể bật chế độ báo lỗi ở phép tính nghi ngờ để dừng ngay tại đó."),
    p("There is another trap in the display. A dashboard showing only three decimal places makes a probability of 0.0002 look identical to zero even though the value is still present. Before diagnosing underflow, test equality with zero in the original array and print the value in scientific notation. That tells you whether to fix the display or investigate the arithmetic.",
      "Một bẫy khác nằm ở chỗ số in ra có thể trông như không dù trong bộ nhớ vẫn còn giá trị. Nếu bảng chỉ hiện ba chữ số thập phân thì xác suất 0,0002 và số không trông y hệt nhau. Trước khi tìm lỗi tràn dưới, hãy kiểm phép so với không ngay trên mảng chưa làm tròn và in thêm dạng khoa học. Nhờ vậy ta biết mình đang sửa cách hiển thị hay sửa phép tính."),
    h("Saving a tiny gradient before it vanishes",
      "Cứu gradient nhỏ trước khi nó biến mất"),
    p("Suppose a weight receives a slope of one part in 2²⁶, smaller than half the float16 spacing near zero. Multiply the loss by eight before backpropagation and that slope becomes eight times larger, one part in 2²³. It now fits. Divide it back down in a wider format before updating the weights.",
      "Giả sử một trọng số nhận độ dốc bằng một phần 2²⁶, nhỏ hơn cả nửa bước sát không của float16. Nếu nhân loss với tám trước lan truyền ngược, độ dốc cũng nhân tám thành một phần 2²³, đủ lớn để lưu. Sau đó ta chia lại cho tám trong kiểu rộng hơn rồi mới cập nhật."),
    p("This is loss scaling in mixed-precision training. A large scale can overflow other gradients, so check finiteness and skip a failed update while adjusting the scale. If the forward computation already overflowed, loss scaling cannot repair that earlier failure.",
      "Cách này gọi là loss scaling trong huấn luyện hỗn hợp độ chính xác. Hệ số quá lớn lại có thể làm gradient khác tràn trên, nên cần kiểm giá trị hữu hạn và bỏ qua bước cập nhật hỏng khi điều chỉnh hệ số. Nếu phép tính xuôi đã tràn thì nhân loss không sửa được nguyên nhân."),
    loi("Replacing NaNs with zeros can keep a loop running, but the model receives a bogus update and the evidence disappears. Save the failing batch and the data types, then inspect raw scores, loss, gradients and updated weights in that order.",
      "Thấy NaN, có người lấp ngay bằng không để vòng học chạy tiếp. Kết quả là mô hình nhận một bước sửa giả và dấu vết lỗi biến mất. Hãy lưu lô gây lỗi cùng kiểu số và kiểm lần lượt điểm thô, loss, gradient rồi trọng số mới."),
  ],
  may: true, phut: 30,
  viec: [
    ["Try products for twenty-two through twenty-six choices. Print them in units of the smallest float16 value and compare the sum of individual logs with the logarithm of the product.", "Thử tích từ 22 tới 26 lượt và in giá trị theo đơn vị nhỏ nhất của float16. So với log xác suất tính trực tiếp từ từng lượt và log lấy sau khi nhân."],
    ["Create the tiny slope from the example and try scales of one, two, four and eight. Cast to float16 after scaling, divide back in float64 and compare with the original slope.", "Tạo một độ dốc nhỏ như ví dụ, thử hệ số nhân một, hai, bốn và tám. Ép về float16 sau khi nhân rồi chia lại trong float64, so với độ dốc ban đầu."],
  ],
  giai: [
    p("Steps twenty-two through twenty-five leave four, two, one and zero units. Step twenty-six stays at zero. From step twenty-five the log of the product is negative infinity, while the sum of logs continues decreasing by about 0.693 per step.",
      "Bốn lượt đầu từ 22 tới 25 lần lượt còn bốn, hai, một và không đơn vị, lượt 26 vẫn bằng không. Log của tích từ lượt 25 trở đi là âm vô cực, trong khi tổng log vẫn giảm đều mỗi lượt khoảng 0,693."),
    p("Scales one and two both yield zero because doubling only reaches the midpoint. Four and eight preserve the slope, giving one and two minimum units respectively before division.",
      "Hệ số một và hai đều cho không, vì hệ số hai mới đưa độ dốc tới đúng điểm giữa. Hệ số bốn và tám đều giữ được giá trị, lần lượt một và hai đơn vị nhỏ nhất trước khi chia lại."),
  ],
  tuKiem: [
    [["How do infinity and NaN differ?", "Vô cực và NaN khác nhau thế nào?"], ["Infinity has a sign and can result from overflow. NaN marks undefined results such as infinity divided by infinity.", "Vô cực có dấu và có thể xuất hiện khi tràn trên. NaN biểu thị kết quả không xác định như vô cực chia vô cực."]],
    [["Does a zero product prove a sequence impossible?", "Tích bằng không có chứng minh chuỗi bất khả thi?"], ["Every factor may be positive. The product can simply be too small to store.", "Không, từng xác suất có thể dương. Tích quá nhỏ vẫn có thể bị làm tròn về không."]],
    [["Why does widening after subtraction fail?", "Vì sao đổi kiểu sau phép trừ không giúp?"], ["The inputs already lost their difference. The wider format merely stores the wrong result more precisely.", "Hai đầu vào đã mất phần chênh lệch. Kiểu mới chỉ lưu chính xác hơn kết quả sai ấy."]],
    [["When should the loss be scaled?", "Nhân loss khi nào?"], ["Scale before backpropagation to amplify small gradients. Undo the scale before updating parameters.", "Ta nhân trước khi truyền ngược để gradient nhỏ được phóng lên. Sau đó cần chia lại trước khi cập nhật."]],
  ],
  phongVan: [
    [["How would you debug NaN loss?", "Em xử lý loss NaN thế nào?"], ["“I’d isolate the first failing batch and check finiteness operation by operation. If the scores are finite but exponentiation overflows, I’d switch to a stable log-domain calculation.”", "“Em tìm lô đầu tiên gây lỗi và kiểm từng phép tính có còn hữu hạn không. Nếu điểm vẫn hữu hạn mà mũ bị tràn thì em chuyển sang cách tính log ổn định.”"]],
    [["Should you keep increasing the loss scale?", "Có nên tăng hệ số loss mãi không?"], ["“I’d watch both ends of the range. Scaling up can preserve tiny gradients but overflow large ones, so I’d also track skipped updates.”", "“Em sẽ kiểm cả hai đầu dải số. Tăng hệ số cứu được gradient nhỏ nhưng có thể làm gradient lớn tràn, nên em theo dõi cả số bước bị bỏ qua.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-11-3-luong-tu-hoa", "11.3 — The math of quantization: scale, zero-point and error", "11.3 — Toán của lượng tử hoá: scale, zero-point và sai số"),
  lien: [
    link("math-for-ml", "math-ml-9-5-softmax-on-dinh", "9.5 — Softmax, sigmoid and log-sum-exp: computing them without overflow", "9.5 — Softmax, sigmoid và log-sum-exp: tính mà không tràn số"),
    link("deep-learning", "dl-7-2-mixed-precision", "7.2 — Mixed precision training", "7.2 — Huấn luyện với độ chính xác hỗn hợp (mixed precision)"),
  ],
});
