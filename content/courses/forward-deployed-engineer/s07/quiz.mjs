/** Quiz Chương 7 — 12 câu. Đáp án rải: 1 3 0 2 1 2 3 0 2 1 0 3. */
import { Q, quiz } from '../_chung.mjs';

export default quiz({
  slug: 'fde-7-8-quiz', chuong: 7, ten: ['Testing and evals', 'Testing và evals'],
  moTa: '12 situations: labels, two kinds of mistakes, judges, the gate, acceptance and the Friday report.|||12 tình huống: nhãn, hai loại lỗi, người chấm, cửa chặn, nghiệm thu và báo cáo thứ Sáu.',
  cau: [
    Q('fde7q1', 'Why does one part of the labelled set stay locked?|||Vì sao một phần của bộ mẫu phải khoá lại?', [
      'It contains secret data|||Nó chứa dữ liệu bí mật', 'You never looked at it during repairs|||Bạn chưa sửa gì trong lúc nhìn nó', 'It is too difficult for the model|||Nó quá khó với mô hình', 'The customer has not paid for it|||Khách chưa trả tiền cho phần đó'], 1,
      'Tickets you used for repairs always look good. Only the others tell you what new tickets will be like.|||Phiếu đã dùng để sửa thì lúc nào cũng đẹp. Chỉ phần kia mới cho biết phiếu mới sẽ ra sao.'),
    Q('fde7q2', 'Hanh and Mai agree on {{e_giong_pct}}% of the labels. What do you do first?|||Chị Hạnh và Mai giống nhau {{e_giong_pct}}% số nhãn. Bạn làm gì trước?', [
      'Take the labels of the older colleague|||Lấy nhãn của người làm lâu hơn', 'Order a bigger model for the difficult tickets|||Đổi sang mô hình lớn hơn cho phiếu khó', 'Let a third person vote on every ticket|||Nhờ người thứ ba bỏ phiếu', 'Ask what should happen next with those tickets|||Hỏi những phiếu đó rồi phải làm gì tiếp'], 3,
      'A label is the name of the next action. Most differences disappear, and the rest becomes a written rule.|||Nhãn là tên của việc phải làm tiếp. Phần lớn chỗ lệch tự mất, phần còn lại thành quy định viết ra giấy.'),
    Q('fde7q3', 'The rules never call a wrong ticket "where is my order", but they find only {{r_luat}} of 100 such tickets. What is this?|||Luật không bao giờ gọi nhầm phiếu khác là "đơn ở đâu", nhưng chỉ tìm ra {{r_luat}} trên 100 phiếu loại đó. Đây là gì?', [
      'High precision, low recall|||Precision cao, recall thấp', 'Low precision, high recall|||Precision thấp, recall cao', 'Both are low|||Cả hai đều thấp', 'Both are high enough to stop here|||Cả hai đều cao, dừng ở đây được'], 0,
      'It is careful and misses a lot. At Co Trang that is cheap: Linh works as before.|||Nó cẩn thận và sót nhiều. Ở Cò Trắng thì lỗi này rẻ: Linh làm như trước giờ.'),
    Q('fde7q4', 'Last week 82 of 100 were right, today 85 of 100. What do you report?|||Tuần trước đúng 82 trên 100, hôm nay 85 trên 100. Bạn báo cáo sao?', [
      '"Three percent better"|||"Tốt hơn ba phần trăm"', '"The new version is clearly the winner"|||"Bản mới thắng rõ ràng"', '"No difference that we can prove"|||"Chưa thấy khác biệt"', '"The old version was measured wrongly"|||"Bản cũ bị đo sai rồi"'], 2,
      '{{kl_do}} of 100 means anywhere from {{kl_lo}} to {{kl_hi}}. Three points disappear in that range.|||{{kl_do}} trên 100 nghĩa là đâu đó từ {{kl_lo}} tới {{kl_hi}}. Ba điểm lọt thỏm trong khoảng đó.'),
    Q('fde7q5', 'Version 2 still calls the driver when the scan is fresh, although the program decides now. What was the cause?|||Bản 2 vẫn đòi gọi tài xế khi lượt quét còn mới, dù giờ chương trình đã quyết. Nguyên nhân là gì?', [
      'The model was too small|||Mô hình quá nhỏ', 'The old rule still stood in the prompt|||Quy định cũ vẫn nằm trong lời hỏi', 'The customers asked for it|||Vì khách yêu cầu như vậy', 'The tickets had been labelled wrongly by Hanh|||Vì chị Hạnh gán nhãn sai các phiếu đó'], 1,
      'Two instructions that contradict each other. Deleting one line took it from {{n2}} to {{n3}} good drafts.|||Hai chỉ dẫn nói ngược nhau. Xoá một dòng là từ {{n2}} lên {{n3}} câu tốt.'),
    Q('fde7q6', 'A model judge agrees with you on {{ak2h_giong}}% of the drafts and catches {{ak2h_bat}} of {{ak2h_hong}} bad ones. What is it worth?|||Một mô hình chấm giống bạn {{ak2h_giong}}% số câu và bắt được {{ak2h_bat}} trong {{ak2h_hong}} câu hỏng. Nó đáng giá bao nhiêu?', [
      'A lot, {{ak2h_giong}}% is a good mark|||Nhiều, {{ak2h_giong}}% là điểm tốt', 'It is good enough for small customers|||Đủ dùng cho khách nhỏ', 'Nothing yet, it only nods|||Chưa gì cả, nó chỉ biết gật', 'It depends on how much it costs per draft|||Tuỳ giá tiền cho mỗi câu'], 2,
      'Most drafts are good, so a judge that always nods has a high percentage. Look at what it catches, then at your instructions: here one missing line was the cause.|||Phần lớn câu nháp vốn ổn, nên cứ gật là phần trăm cao. Hãy nhìn xem nó bắt được gì, rồi xem lại bản hướng dẫn: ở đây chỉ thiếu một dòng.'),
    Q('fde7q7', 'Your judge calls nearly every draft untrue. What do you do first?|||Người chấm máy bảo gần như câu nào cũng sai sự thật. Bạn làm gì trước?', [
      'Replace it with a larger model|||Đổi sang mô hình lớn hơn', 'Switch off the assistant|||Tắt trợ lý', 'Accept every draft it rejects|||Nhận hết mọi câu mà nó chê', 'Read the reasons it gives|||Đọc lý do mà nó đưa ra'], 3,
      'Here it did not know the house rule about calling the driver. You find that only in the reasons.|||Ở đây nó không biết quy định gọi tài xế của công ty. Chỉ đọc lý do mới thấy điều đó.'),
    Q('fde7q8', 'A new prompt scores {{n_tong}} of {{n_tong}}. What is still missing?|||Một lời hỏi mới được {{n_tong}} trên {{n_tong}}. Còn thiếu gì?', [
      'A person who reads ten of the drafts|||Một người đọc mười câu trong số đó', 'Nothing, a perfect score is a proof|||Không thiếu gì, điểm tuyệt đối là bằng chứng rồi', 'A second run with the same rules|||Chạy lại lần nữa với cùng bộ luật', 'The signature of the owner|||Chữ ký của ông chủ'], 0,
      'Rules only find mistakes that have a name. "The goods will arrive soon" had none until somebody read it.|||Luật chỉ tìm được lỗi đã có tên. "Hàng sẽ sớm tới" chưa có tên cho tới khi có người đọc.'),
    Q('fde7q9', 'When do you agree on the limit for mistakes?|||Khi nào thì hẹn mức trần cho số câu có lỗi?', [
      'After the first good result|||Sau kết quả tốt đầu tiên', 'On Friday, when everybody is waiting for the release|||Chiều thứ Sáu, lúc ai cũng đang chờ cho lên', 'Before you measure|||Trước khi đo', 'Never, it depends on the feeling|||Không bao giờ, tuỳ cảm giác'], 2,
      'Afterwards every number looks reasonable. A limit may change, but on a Monday and with a reason.|||Đo xong thì con số nào trông cũng hợp lý. Mức trần có thể đổi, nhưng vào thứ Hai và có lý do.'),
    Q('fde7q10', 'You choose 30 tickets for acceptance, some of every kind. What must you not do with them?|||Bạn chọn 30 phiếu để nghiệm thu, loại nào cũng có. Không được làm gì với chúng?', [
      'Show them to Linh|||Đưa cho Linh xem', 'Calculate a percentage of mistakes|||Tính phần trăm lỗi', 'Keep them for the next version|||Giữ lại cho bản sau', 'Write down the ticket numbers|||Ghi lại số phiếu'], 1,
      'Rare kinds are overrepresented on purpose. Such tickets show which mistakes exist, not how often.|||Loại hiếm được cố ý lấy nhiều hơn. Xấp phiếu đó cho biết có lỗi nào, không cho biết hay gặp tới đâu.'),
    Q('fde7q11', 'You know about three mistakes on the day of acceptance. What do you do?|||Ngày nghiệm thu, bạn đã biết ba lỗi. Bạn làm gì?', [
      'Hand over the list before anybody starts|||Đưa danh sách trước khi bắt đầu', 'Mention them if somebody asks|||Có ai hỏi thì mới nói', 'Avoid those tickets during the meeting|||Né các phiếu đó trong buổi họp', 'Postpone the meeting until everything is perfect|||Hoãn buổi họp tới khi mọi thứ hoàn hảo'], 0,
      'A mistake on your list costs nothing. The same mistake found by the customer costs their trust in all the rest.|||Lỗi có trong danh sách thì không tốn gì. Cũng lỗi đó mà khách tự tìm ra thì họ hết tin cả phần còn lại.'),
    Q('fde7q12', 'All averages on Friday are green, but wrong facts went from {{b1_sai}} to {{b2_sai}}. What next?|||Thứ Sáu, số trung bình nào cũng xanh, nhưng câu sai sự thật từ {{b1_sai}} lên {{b2_sai}}. Rồi sao?', [
      'Report the green numbers|||Báo cáo mấy con số xanh', 'Write a longer prompt|||Viết lời hỏi dài hơn', 'Show the chart with the number of mistakes per agent|||Đưa biểu đồ số lỗi theo từng nhân viên', 'Divide by depot and read ten cases|||Chia theo kho rồi đọc mười ca'], 3,
      'The division says where, the reading says why. Here it was six phones without a SIM card, not the model.|||Chia nhỏ thì biết ở đâu, đọc thì biết vì sao. Ở đây là sáu điện thoại không có SIM, không phải do mô hình.'),
  ],
});
