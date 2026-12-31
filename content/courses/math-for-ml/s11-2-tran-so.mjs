import { bai, h, p, loi, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow dashboard shows a loss of 0 all morning and suddenly reports NaN. The operator at the LabFlow desk suspects the model finished learning and then encountered a corrupt record. We’ll reproduce three ways of losing information on clean inputs and locate the first suspicious operation.", "Bảng theo dõi của LabFlow ghi loss bằng 0 suốt buổi sáng, rồi bất ngờ hiện NaN. Người trực tưởng mô hình đã học xong trước khi gặp một bản ghi hỏng. Ta sẽ thử ba cách làm mất thông tin ngay trên dữ liệu sạch và tìm phép tính đầu tiên đáng ngờ."],
  noiDung: [
    h("Both ends of the scale",
      "Hai đầu của cái cân"),
    p("Suppose a scale stops at ninety-nine grams and you put two sixty-gram objects on it. Each fits individually, but their combined weight exceeds the scale’s range. A computer faces the same problem when two individually representable values have a product too large to store.",
      "Giả sử cân điện tử chỉ nhận tới 99 gam, nhưng bạn đặt lên đó 2 vật nặng 60 gam. Từng món cân được, tổng thì vượt khả năng của cân. Máy tính cũng gặp chuyện tương tự khi nhân hai số lưu được riêng rẽ mà tích lại quá lớn."),
    p("The largest positive finite float16 value is 65,504. Squaring 200 stays within that range. Squaring 300 gives 90,000. Watch where the curve crosses the horizontal limit and decide which of the two trials will produce infinity.",
      "Float16 chứa được tối đa 65.504 ở phía dương. Bình phương 200 còn nằm trong giới hạn, nhưng bình phương 300 đã thành 90.000. Nhìn nơi đồ thị đi qua đường ngang và thử đoán con số nhỏ nhất trong hai phép thử khiến máy báo vô cực."),
    hinh({x:[0,350],y:[0,125000],truc:["Input","Đầu vào","Square","Bình phương"],ve:[{ham:x=>x*x},{doan:[[0,65504],[350,65504]],net:"dut",chu:"65504"},{diem:[[200,40000],[300,90000]],mau:"cam"}]},
      "Exact squares and the float16 storage limit.",
      "Bình phương trên giấy và giới hạn lưu của float16."),
    p("The second trial illustrates overflow. Once the machine returns infinity, dividing it by itself can produce NaN, the marker for an undefined result. Looking only at the final loss can hide the earlier square that started the trouble.",
      "Trường hợp thứ 2 gọi là tràn số trên, hay overflow. Khi máy đã trả về vô cực, lấy số ấy chia cho chính nó có thể sinh NaN, ký hiệu cho kết quả không xác định. Nếu chỉ nhìn loss cuối cùng, ta dễ bỏ lỡ bước bình phương đã hỏng từ trước."),
    p("At the other end, a light object may register as 0. Floating-point underflow concerns tiny results that lose precision near 0. Subnormal values can retain a few significant digits, while smaller results may round all the way to 0.",
      "Ở đầu kia, cân có thể hiện 0 khi vật đặt lên quá nhẹ. Với số thực, tràn số dưới hay underflow xảy ra khi kết quả rất nhỏ và mất độ chính xác ở vùng sát 0. Có số còn giữ được vài chữ số nhờ dạng dưới chuẩn, có số bị làm tròn hẳn về 0."),
    h("A plausible sequence can still have a zero product",
      "Một chuỗi hợp lý vẫn có thể cho tích bằng 0"),
    p("Suppose that on every LabFlow booking the model assigns probability 0.5 to the customer’s actual choice given the earlier choices. Two successive choices have probability 0.5 × 0.5 = 0.25, and 3 give 0.125. Each choice is plausible, yet the product halves every time.",
      "Giả sử mỗi lần khách chọn phòng ở LabFlow, máy dành xác suất 0,5 cho lựa chọn thực tế của khách sau khi đã biết các lượt trước. Khi ấy 2 lượt liên tiếp có xác suất 0,5 × 0,5 = 0,25, còn 3 lượt cho 0,125. Chẳng có lượt nào khó tin, nhưng cứ thêm 1 lượt thì tích lại bị chia đôi."),
    p("The smallest positive float16 value is 2 to the power of negative 24. After 24 choices we reach it. The next choice lands exactly halfway between 0 and that smallest value. Rounding to nearest with ties going to the even final digit gives 0.",
      "Trong float16, số dương nhỏ nhất là 2 mũ −24. Sau 24 lượt ta vừa tới mức ấy, lượt 25 cho đúng 0,5 bước giữa 0 và số nhỏ nhất. Với cách làm tròn về số gần nhất và chọn chữ số cuối chẵn khi hoà, kết quả là 0."),
    p("Compare columns 24 and 25 in units of the smallest positive value. The half-height column on the last trial shows the mathematical result. The dot on the axis shows what the computer actually stores.",
      "Nhìn cột 24 và 25 trên thang đếm theo đơn vị nhỏ nhất. Nếu vẫn còn một cột cao 0,5 đơn vị ở lượt cuối thì đó là kết quả tính trên giấy, còn chấm nằm sát trục là số máy giữ được."),
    hinh({x:[21.5,25.5],y:[-.5,5],truc:["Choices","Số lượt","Units","Số đơn vị"],ve:[{cot:[[22,4],[23,2],[24,1],[25,.5]],be:.55,mau:"xanh"},{diem:[[22,4],[23,2],[24,1],[25,0]],mau:"cam"}]},
      "At step 25 the mathematical product stays positive but storage gives 0.",
      "Đến lượt 25, tích còn dương trên giấy nhưng máy lưu 0."),
    p("We could preserve the information by recording how often we halved the value. For arbitrary probabilities the natural logarithm plays a similar role because it converts multiplication into addition. Two choices give about negative 1.386 and 25 give about negative 17.329, both easy to store.",
      "Ta có thể giữ thông tin bằng cách ghi số lần chia đôi thay vì tích. Với xác suất bất kỳ, log tự nhiên đóng vai trò tương tự vì log của tích bằng tổng các log. 2 lượt cho âm khoảng 1,386, còn 25 lượt cho âm khoảng 17,329, vẫn là con số dễ lưu."),
    p("Let pᵢ be the probability of choice i given the preceding choices. The log probability of the sequence is Σᵢ ln pᵢ, the sum of the natural logs of all those probabilities. Negate and divide by the number of choices to get an average penalty of about 0.693 even when the product is too tiny to store.",
      "Gọi pᵢ là xác suất của lựa chọn thứ i khi đã biết các lượt trước. Log xác suất chuỗi là Σᵢ ln pᵢ, nghĩa là cộng log của từng xác suất theo thứ tự. Đổi dấu và chia cho số lượt ta được mức phạt trung bình khoảng 0,693, dù tích đã quá nhỏ để lưu."),
    h("When nearly equal values expose rounding errors",
      "Hai con số gần nhau làm lộ sai số"),
    p("A booking counter reads 16,777,216 and then advances by 1. If both readings are stored as float32, the second rounds back to the first because the spacing there is 2. Subtracting the readings gives 0 even though a booking arrived.",
      "Một đồng hồ đếm lượt có số cũ là 16.777.216 và số mới hơn đúng 1 lượt. Nếu ghi cả hai dưới dạng float32, số mới bị làm tròn về số cũ vì ở đó bước nhảy là 2. Lấy hiệu ta được 0, dù thật ra vừa có 1 lượt đặt."),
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
    p("The errstate block temporarily silences warnings for these deliberate experiments. The array a holds 200 and 300 in float16. The square line multiplies each value by itself. Printing the results alongside the isfinite flags reveals that the second entry was already infinite before the ratio line turned it into NaN.",
      "Để thấy lỗi xuất hiện ở đâu, khối errstate tạm ẩn cảnh báo trong các phép thử có chủ đích. Mảng a giữ 200 và 300 dưới dạng float16, rồi dòng square bình phương từng ô. Khi in cả kết quả lẫn cờ isfinite, ta thấy ngay ô thứ hai đã thành vô cực trước khi phép chia ở dòng ratio biến nó thành NaN."),
    p("The full call creates 25 probabilities of 0.5, and prod forces float16 accumulation. To preserve the information, the next line widens each probability and sums the logs. In the final test a single new booking disappears when we convert before subtraction, yet survives when we subtract the integers first.",
      "Dòng full tạo 25 xác suất bằng 0,5, còn prod buộc phép nhân dồn dùng float16. Để giữ được thông tin, dòng kế đổi từng xác suất sang kiểu rộng hơn rồi cộng các log. Ở phép thử cuối, cùng 1 lượt đặt mới biến mất khi ta đổi kiểu trước khi trừ, nhưng vẫn còn nguyên khi ta trừ hai số nguyên trước."),
    p("There is another trap in the display. A dashboard showing only 3 decimal places makes a probability of 0.0002 look identical to 0 even though the value is still present. Before diagnosing underflow, test equality with 0 in the original array and print the value in scientific notation. That tells you whether to fix the display or investigate the arithmetic.",
      "Một bẫy khác nằm ở chỗ số in ra có thể trông như 0 dù trong bộ nhớ vẫn còn giá trị. Nếu bảng chỉ hiện 3 chữ số thập phân thì xác suất 0,0002 và số 0 trông y hệt nhau. Trước khi tìm lỗi tràn dưới, hãy kiểm phép so với 0 ngay trên mảng chưa làm tròn và in thêm dạng khoa học. Nhờ vậy ta biết mình đang sửa cách hiển thị hay sửa phép tính."),
    h("Saving a tiny gradient before it vanishes",
      "Cứu gradient nhỏ trước khi nó biến mất"),
    p("Suppose a weight receives a slope of 1/2²⁶, smaller than half the float16 spacing near 0. Multiply the loss by 8 before backpropagation and that slope becomes 8 times larger, 1/2²³. It now fits. Divide it back down in a wider format before updating the weights.",
      "Giả sử một trọng số nhận độ dốc bằng 1/2²⁶, nhỏ hơn cả 0,5 bước sát 0 của float16. Nếu nhân loss với 8 trước lan truyền ngược, độ dốc cũng nhân 8 thành 1/2²³, đủ lớn để lưu. Sau đó ta chia lại cho 8 trong kiểu rộng hơn rồi mới cập nhật."),
    p("This is loss scaling in mixed-precision training. A large scale can overflow other gradients, so check finiteness and skip a failed update while adjusting the scale. If the forward computation already overflowed, loss scaling cannot repair that earlier failure. If square is where the failure begins, widen a before multiplying. By the time we scale the loss, the original value of 90,000 is already gone.",
      "Cách này gọi là loss scaling trong huấn luyện hỗn hợp độ chính xác. Hệ số quá lớn lại có thể làm gradient khác tràn trên, nên cần kiểm giá trị hữu hạn và bỏ qua bước cập nhật hỏng khi điều chỉnh hệ số. Nếu phép tính xuôi đã tràn thì nhân loss không sửa được nguyên nhân. Nếu lỗi đã xuất hiện ở dòng square, cách sửa là đổi kiểu của a trước khi nhân. Chờ tới lúc nhân loss mới can thiệp thì máy đã mất giá trị 90.000 từ lâu."),
    p("Suppose LabFlow cancels a booking and the model really assigns probability 0 to the customer entering the room. The log of that probability is also negative infinity. A wider format cannot help in this case because the model itself has excluded the event. Look at the booking status and inspect the rule that produced the probability before deciding whether the arithmetic needs repair.",
      "Nếu phòng LabFlow bị huỷ và hệ thống thực sự gán xác suất 0 cho việc khách vào phòng, log của xác suất ấy cũng là âm vô cực. Khi đó đổi kiểu số không giúp gì, vì bản thân dự báo đã loại sự kiện ấy. Bạn cần kiểm trạng thái đặt phòng và xem lại quy tắc tạo xác suất trước khi quyết định có nên sửa phép tính hay không."),
    loi("Replacing NaNs with zeros can keep a loop running, but the model receives a bogus update and the evidence disappears. Save the failing batch and the data types, then inspect raw scores, loss, gradients and updated weights in that order.",
      "Thấy NaN, có người lấp ngay bằng 0 để vòng học chạy tiếp. Kết quả là mô hình nhận một bước sửa giả và dấu vết lỗi biến mất. Hãy lưu lô gây lỗi cùng kiểu số và kiểm lần lượt điểm thô, loss, gradient rồi trọng số mới."),
  ],
  may: true, phut: 30,
  viec: [
    ["Try products for 22 through 26 choices. Print them in units of the smallest float16 value and compare the sum of individual logs with the logarithm of the product.", "Thử tích từ 22 tới 26 lượt và in giá trị theo đơn vị nhỏ nhất của float16. So với log xác suất tính trực tiếp từ từng lượt và log lấy sau khi nhân."],
    ["Create the tiny slope from the example and try scales of 1, 2, 4 and 8. Cast to float16 after scaling, divide back in float64 and compare with the original slope.", "Tạo 1 độ dốc nhỏ như ví dụ, thử hệ số nhân 1, 2, 4 và 8. Ép về float16 sau khi nhân rồi chia lại trong float64, so với độ dốc ban đầu."],
  ],
  giai: [
    p("Steps 22 through 25 leave 4, 2, 1 and 0 units. Step 26 stays at 0. From step 25 the log of the product is negative infinity, while the sum of logs continues decreasing by about 0.693 per step.",
      "4 lượt đầu từ 22 tới 25 lần lượt còn 4, 2, 1 và 0 đơn vị, lượt 26 vẫn bằng 0. Log của tích từ lượt 25 trở đi là âm vô cực, trong khi tổng log vẫn giảm đều mỗi lượt khoảng 0,693."),
    p("Scales 1 and 2 both yield 0 because doubling only reaches the midpoint. Four and 8 preserve the slope, giving 1 and 2 minimum units respectively before division.",
      "Hệ số 1 và 2 đều cho 0, vì hệ số 2 mới đưa độ dốc tới đúng điểm giữa. Hệ số 4 và 8 đều giữ được giá trị, lần lượt 1 và hai đơn vị nhỏ nhất trước khi chia lại."),
  ],
  tuKiem: [
    [["How do infinity and NaN differ?", "Vô cực và NaN khác nhau thế nào?"], ["Infinity has a sign and can result from overflow. NaN marks undefined results such as infinity divided by infinity.", "Vô cực có dấu và có thể xuất hiện khi tràn trên. NaN biểu thị kết quả không xác định như vô cực chia vô cực."]],
    [["Does a zero product prove a sequence impossible?", "Tích bằng 0 có chứng minh chuỗi bất khả thi?"], ["Every factor may be positive. The product can simply be too small to store.", "Không, từng xác suất có thể dương. Tích quá nhỏ vẫn có thể bị làm tròn về 0."]],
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
