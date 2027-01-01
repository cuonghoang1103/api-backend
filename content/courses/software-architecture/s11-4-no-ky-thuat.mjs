import { bai, h, p, loi, chay, link, duLieu, maTran, thang } from './_chung-v2.mjs';

export default bai({
  lead: [
    'A screenshot of the team’s time sheet lands in the chat. Three changes to the same booking rule took an extra 15, 20 and 10 minutes. A slow report cost another 30 minutes. The team has one afternoon to improve LabFlow. Which item would you investigate first, and what would change your mind?',
    'Nhóm chat vừa nhận ảnh chụp bảng giờ công. 3 lần sửa cùng quy tắc đặt phòng tốn thêm 15, 20 và 10 phút. Báo cáo chậm làm mất thêm 30 phút. Nhóm có một buổi chiều để cải thiện LabFlow. Bạn sẽ xem món nào trước và điều gì có thể khiến bạn đổi ý?',
  ],
  noiDung: [
    h('Read the time sheet', 'Đọc bảng giờ công'),
    p('The figures are a worked example for one fictional week. In your project, use the team’s own notes, changes and logs. Ask what each person was doing during the extra time. The cost of building a feature belongs in a different column from the time spent working around an earlier choice.',
      'Các con số là ví dụ cho một tuần giả định. Trong đồ án, hãy dùng ghi chú, bản sửa và nhật ký của chính nhóm. Hỏi mỗi bạn đã làm gì trong khoảng thời gian phát sinh. Công làm tính năng cần ghi riêng với thời gian loay hoay vì lựa chọn trước đó.'),
    duLieu(['A fictional time sheet for one week.', 'Bảng giờ công mẫu trong một tuần.'],
      'LabFlow', [['Change','Lần sửa'],['Cause','Nguyên nhân'],['Extra','Phát sinh']],
      [['Monday','Thứ 2'],[['A',['Rule','Quy tắc'],['15 min','15 phút']]]],
      [['Wednesday','Thứ 4'],[['A',['Rule','Quy tắc'],['15 min','15 phút']],['B',['Rule','Quy tắc'],['20 min','20 phút']]]],
      [['Friday','Thứ 6'],[['A',['Rule','Quy tắc'],['15 min','15 phút']],['B',['Rule','Quy tắc'],['20 min','20 phút']],['C',['Rule','Quy tắc'],['10 min','10 phút']],['D',['Report','Báo cáo'],['30 min','30 phút']]]]),
    p('In change A, the team changed the cancellation deadline. The same rule lived in the phone screen and in the booking service. A teammate spent 15 extra minutes finding and checking the second copy. Changes B and C required similar work. The team can point to the two places and show why the work recurred.',
      'Trong lần sửa A, nhóm đổi hạn huỷ. Cùng quy tắc nằm trên màn hình điện thoại và trong dịch vụ đặt phòng. Một bạn mất thêm 15 phút tìm và kiểm tra bản thứ hai. Lần B và C cũng phải làm việc tương tự. Nhóm có thể chỉ ra 2 nơi ấy và giải thích vì sao công việc lặp lại.'),
    p('Technical debt is the future cost of a design choice that makes later changes harder. The extra effort each week is often called interest. The one-time effort to remove the cause is the principal. In this case the group might move the decision into one method and let both clients use the result.',
      'Nợ kỹ thuật (technical debt) là cái giá về sau của lựa chọn thiết kế khiến lần sửa tiếp theo khó hơn. Công phát sinh mỗi tuần thường gọi là lãi (interest). Công bỏ ra một lần để loại nguyên nhân là phần gốc (principal). Trong ví dụ này, nhóm có thể đưa quyết định về một hàm rồi cho cả 2 giao diện dùng kết quả.'),
    h('Two-minute refresher', 'Nhớ lại trong 2 phút'),
    p('Add only the extra minutes. If a change took 40 minutes and the developer recorded 10 minutes of duplicate work within that time, the extra column gets 10. If the next change cost 5 extra minutes, the total is 10 + 5 = 15 minutes. For an example of recording a decision, see lesson 2.3.',
      'Chỉ cộng phần thời gian phát sinh. Nếu một lần sửa mất 40 phút và người sửa ghi 10 phút trong đó là làm lại việc trùng, cột phát sinh nhận 10 phút. Nếu lần sau tốn thêm 5 phút, tổng là 10 + 5 = 15 phút. Xem cách ghi quyết định ở bài 2.3.'),
    p('For a rough payback estimate, divide the effort of the fix by the weekly saving. A 60-minute fix that saves 15 minutes every week would take 60 ÷ 15 = 4 weeks to pay back. If there are no more changes, the weekly saving may be zero. Do not divide by zero.',
      'Để ước lượng thời gian thu hồi công sửa, lấy công sửa chia cho thời gian tiết kiệm mỗi tuần. Việc sửa mất 60 phút và tiết kiệm 15 phút mỗi tuần sẽ cần 60 ÷ 15 = 4 tuần. Nếu không còn lần sửa nào, phần tiết kiệm có thể bằng 0. Khi ấy không chia cho 0.'),
    h('Calculate this week’s cost', 'Tính cái giá tuần này'),
    p('For the repeated rule, the sum is 15 + 20 + 10 = 45 minutes. For the report it is 30 minutes. The times refer to the extra effort of the developers, not the time all students spent waiting. If you also want the user impact, record it separately.',
      'Với quy tắc lặp, tổng là 15 + 20 + 10 = 45 phút. Với báo cáo, con số là 30 phút. Các mốc này chỉ công phát sinh của người sửa mã. Nếu muốn tính cả ảnh hưởng tới sinh viên phải đợi, hãy ghi riêng để không trộn 2 loại thời gian.'),
    thang(['The bars show extra minutes, not a debt score.', 'Thanh biểu diễn số phút phát sinh trong tuần.'],
      [['Repeated rule','Quy tắc lặp'],['45 minutes','45 phút'],340],
      [['Slow report','Báo cáo chậm'],['30 minutes','30 phút'],227]),
    p('Write W for weekly effort and m for minutes on one change. For the rule, W = m₁ + m₂ + m₃. If the team estimates a fix at 90 minutes and expects to save all 45 minutes each week, the estimate is 90 ÷ 45 = 2 weeks. Write R for repair effort and S for weekly saving. The estimate is R ÷ S when S is positive.',
      'Gọi W là công phát sinh trong tuần và m là số phút của một lần sửa. Với quy tắc này, W = m₁ + m₂ + m₃. Nếu nhóm ước tính sửa mất 90 phút và tiết kiệm đủ 45 phút mỗi tuần, kết quả là 90 ÷ 45 = 2 tuần. Gọi R là công sửa và S là phần tiết kiệm mỗi tuần. Khi S lớn hơn 0, số tuần ước tính là R ÷ S.'),
    h('Why does that work? Skip on a first read', 'Vì sao lại đúng? Lần đầu có thể bỏ qua'),
    p('If the saving is the same each week, two weeks save 45 + 45 = 90 minutes. That covers the proposed repair. The assumption matters. If the feature is about to be retired or only half the extra work disappears, the estimate changes.',
      'Nếu phần tiết kiệm giữ nguyên mỗi tuần, sau 2 tuần nhóm tiết kiệm 45 + 45 = 90 phút. Chừng ấy đủ bù công sửa dự kiến. Giả định này quan trọng. Nếu tính năng sắp bỏ hoặc chỉ giảm được một phần công phát sinh, kết quả sẽ đổi.'),
    p('Run this Java 21 file. Each entry represents one recorded change. The loop adds minutes by issue. The last line counts how often the rule caused work. Try adding a fifth entry and check which sum changes.',
      'Chạy tệp Java 21. Mỗi dòng dữ liệu ứng với một lần sửa đã ghi nhận. Vòng lặp cộng số phút theo từng vấn đề. Dòng cuối đếm số lần quy tắc gây thêm việc. Hãy thử thêm dòng thứ năm rồi xem tổng nào đổi.'),
    chay('Debt.java', `import java.util.*;

class Debt {
    record Entry(String issue, String change, int extraMinutes) {}

    public static void main(String[] args) {
        var week = List.of(
            new Entry("duplicate-rule", "A", 15),
            new Entry("duplicate-rule", "B", 20),
            new Entry("duplicate-rule", "C", 10),
            new Entry("slow-report", "D", 30)
        );
        var minutes = new TreeMap<String, Integer>();
        for (var entry : week) {
            minutes.merge(entry.issue(), entry.extraMinutes(), Integer::sum);
        }
        System.out.println(minutes);
        System.out.println("rule changes=" + week.stream()
            .filter(e -> e.issue().equals("duplicate-rule")).count());
    }
}`, `{duplicate-rule=45, slow-report=30}
rule changes=3`),
    p('For a quick calculation in NumPy, the three entries for the rule can be added with np.sum([15, 20, 10]). Use the Java loop when you want to keep the issue name beside each entry and group several issues in a single pass.',
      'Nếu đã dùng NumPy, bạn có thể cộng gọn 3 dòng của quy tắc bằng np.sum([15, 20, 10]). Vòng lặp Java giúp bạn giữ tên vấn đề cạnh từng dòng rồi gom nhiều vấn đề trong một lượt đọc.'),
    h('What did the team know at the time?', 'Lúc chọn cách làm, nhóm đã biết gì?'),
    p('Fowler’s debt quadrant asks two questions. Did the team knowingly accept the cost? Did it act carefully given what it knew? The answers help explain how the debt arose. They do not assign a score or tell you who to blame.',
      'Góc phần tư nợ của Fowler hỏi 2 điều. Nhóm có biết mình đang chấp nhận cái giá ấy không? Với hiểu biết lúc đó, nhóm có cân nhắc cẩn thận không? Câu trả lời giúp giải thích vì sao phát sinh nợ. Nhóm dùng chúng để tìm cách xử lý thay vì chấm điểm từng người.'),
    maTran(['Four ways a debt can arise.', 'Bốn cách nợ có thể phát sinh.'],
      [['Deliberate','Chủ ý'],['Unaware','Chưa biết']],
      [['Prudent','Cân nhắc'],['Reckless','Cẩu thả']],
      [[['Set a date','Hẹn ngày sửa'],['Learn later','Nhận ra sau']],[['Ignore cost','Bỏ qua phí'],['Miss basics','Thiếu cơ sở']]]),
    p('A team can knowingly postpone a change to finish a demo, with a date for review. It can also ignore a known cost indefinitely. In another case, the original design looked reasonable until students began using the phone app. The team learned something new. A fourth case is copying a rule without understanding that it must stay consistent.',
      'Nhóm có thể chủ động hoãn sửa để kịp trình bày và hẹn ngày xem lại. Nhóm cũng có thể mặc kệ cái giá đã biết. Có trường hợp thiết kế ban đầu hợp lý cho tới khi sinh viên bắt đầu dùng điện thoại. Khi ấy nhóm học thêm điều mới. Trường hợp thứ tư là chép quy tắc mà chưa hiểu các bản phải nhất quán.'),
    h('Which item comes first?', 'Trả món nào trước?'),
    p('Start with how often the code changes. Then inspect the work behind each change. A method with many branches may be hard to understand, but a complex method that nobody touches can cost less this week than a short rule copied across screens. Read the changes instead of inventing a score for complexity.',
      'Hãy bắt đầu từ tần suất sửa mã rồi xem công việc phía sau mỗi lần sửa. Hàm nhiều nhánh có thể khó hiểu, nhưng tuần này một hàm phức tạp chẳng ai đụng tới có thể tốn ít công hơn một quy tắc ngắn bị chép sang nhiều màn hình. Hãy đọc bản sửa thay vì tự đặt điểm phức tạp.'),
    p('The repeated rule is a reasonable candidate if the team expects more changes. But suppose the slow report prevents staff from finding overdue equipment. That harm may justify fixing the report first. Write down who is affected and what the cost estimate leaves out.',
      'Quy tắc lặp là món đáng cân nhắc nếu nhóm còn phải sửa nhiều. Nhưng giả sử báo cáo chậm khiến nhân viên không tìm được thiết bị quá hạn. Thiệt hại ấy có thể đủ để sửa báo cáo trước. Hãy ghi ai chịu ảnh hưởng và ước lượng công sửa còn bỏ sót điều gì.'),
    h('How do we know the extra minutes are real?', 'Làm sao biết số phút phát sinh có căn cứ?'),
    p('Ask the person who worked on change B to describe the 20 minutes. They spent time tracing the duplicated condition and checking that both forms behaved alike. The original feature also needed a new test for the deadline. That test would be needed even with one copy of the rule, so leave it out of the extra column.',
      'Hãy nhờ người sửa B kể lại 20 phút ấy. Bạn ấy lần theo điều kiện bị lặp rồi kiểm tra hai biểu mẫu có hoạt động giống nhau không. Tính năng mới còn cần phép thử hạn huỷ. Dù chỉ giữ quy tắc ở một nơi, nhóm vẫn phải viết phép thử ấy, nên hãy bỏ công đó khỏi cột phát sinh.'),
    p('If the developer cannot separate the two kinds of work, record a range or leave the amount unknown. A blank entry is better than treating every minute on a difficult change as interest. Write down the activity and the reason so the next person can collect better evidence.',
      'Nếu người sửa chưa tách được 2 loại công việc, hãy ghi khoảng ước lượng hoặc để trống số phút. Một ô chưa có số liệu vẫn tốt hơn việc coi mọi phút trong lần sửa khó là lãi. Hãy ghi hoạt động và lý do để bạn làm lần sau thu thập được bằng chứng tốt hơn.'),
    p('Check the repository for repeated edits to the same rule. A file touched many times might contain unrelated features. Read the changes and distinguish repeated edits to one condition from separate work in the same file. The frequency of relevant changes is a clue to future effort.',
      'Hãy xem kho mã có nhiều lần sửa cùng quy tắc không. Một tệp được sửa nhiều lần có thể chứa các tính năng chẳng liên quan. Đọc từng bản sửa để phân biệt việc lặp lại trên cùng điều kiện với các việc khác nằm chung tệp. Tần suất sửa đúng chỗ ấy giúp nhóm hình dung công phát sinh về sau.'),
    p('Then inspect the decision itself. If the team moved all the rules into one large method, every new change might become harder to understand. Before merging the repair, ask another member to explain the cancellation rule using only the new code. If they cannot find the rule, the team may have traded duplication for another difficulty.',
      'Tiếp theo, hãy xem chính quyết định sửa. Nếu nhóm gom mọi quy tắc vào một hàm lớn, lần sửa sau có thể khó hiểu hơn. Trước khi nhận bản sửa, hãy nhờ bạn khác giải thích quy tắc huỷ chỉ bằng cách đọc mã mới. Nếu bạn ấy không tìm được quy tắc, nhóm có thể đã đổi việc trùng lặp lấy một khó khăn khác.'),
    p('Consider one alternative to a full rewrite. The team could first make both screens call the same decision method, then remove unused copies after the next release. Record the remaining work separately. A partial repair deserves its own follow-up date.',
      'Hãy cân nhắc một cách làm nhỏ hơn viết lại toàn bộ. Nhóm có thể cho cả 2 màn hình gọi cùng hàm quyết định trước, rồi bỏ các bản thừa sau lần phát hành tiếp theo. Hãy ghi riêng việc còn lại. Khi chỉ trả được một phần nợ, nhóm cần hẹn ngày xem lại phần còn thiếu.'),
    p('If the report problem was a one-off outage, its 30 minutes tell you little about future work. If it happens before every lab session, the same number becomes more important. Compare the next week with the current one and ask the staff what they had to do while the report was unavailable.',
      'Nếu báo cáo chậm vì sự cố chỉ xảy ra một lần, 30 phút ấy cho biết rất ít về công việc tương lai. Nếu chuyện đó xảy ra trước mỗi buổi lab, con số ấy đáng chú ý hơn. Hãy so tuần tiếp theo với tuần này rồi hỏi nhân viên họ phải làm gì khi chưa xem được báo cáo.'),
    loi('A single week is a sample. Check another week and ask whether the same work will recur before using the estimate to promise a deadline.', 'Một tuần chỉ là một mẫu. Hãy xem thêm tuần khác và hỏi công việc ấy có lặp lại không trước khi dùng ước lượng để hứa thời hạn.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('With one application and database, keep the booking transaction. Ask three teammates for examples of repeated work. A fourth checks the observations and a fifth writes a short architecture decision record (ADR). Include the original choice, the evidence, the repair estimate, the owner and the date for review.',
      'Với một ứng dụng và một cơ sở dữ liệu, hãy giữ giao dịch đặt phòng. Nhờ 3 bạn đưa ví dụ về việc làm lại. Bạn thứ tư kiểm tra quan sát, bạn thứ năm viết bản ghi quyết định kiến trúc (ADR). Ghi lựa chọn ban đầu, bằng chứng, công sửa ước tính, người nhận việc và ngày xem lại.'),
    p('After the repair, track the next similar change. If the team still needs to edit two places, the promised saving has not arrived. Keep the original note and add the new observation so the next review starts with evidence.',
      'Sau khi sửa, hãy theo dõi lần thay đổi tương tự tiếp theo. Nếu nhóm vẫn phải sửa ở 2 nơi, phần tiết kiệm dự kiến chưa xuất hiện. Giữ ghi chú cũ và thêm quan sát mới để lần đánh giá tiếp theo có bằng chứng.'),
  ],
  phut: 20,
  viec: [
    ['Choose one repeated task in LabFlow and record the actual extra effort for each change.', 'Chọn một việc lặp trong LabFlow rồi ghi công phát sinh thật cho từng lần sửa.'],
    ['Write a short decision note and name the observation that would change your priority.', 'Viết bản ghi quyết định ngắn và nêu quan sát có thể khiến bạn đổi ưu tiên.'],
  ],
  goiY: ['Separate the cost of building the feature from the cost of working around an earlier decision.', 'Tách công làm tính năng khỏi công phát sinh do quyết định trước.'],
  tuKiem: [
    [['What is weekly interest?', 'Lãi hằng tuần là gì?'],['The recurring extra effort attributable to the choice.', 'Công phát sinh lặp lại do lựa chọn trước.']],
    [['When does the estimate fail?', 'Khi nào ước lượng mất ý nghĩa?'],['When the assumed savings no longer hold.', 'Khi giả định về khoản tiết kiệm không còn đúng.']],
  ],
  phongVan: [
    [['How do you make debt visible?', 'Bạn làm nợ hiện ra thế nào?'],['I record the change, the extra work and its cause.', 'Tôi ghi lần sửa, công phát sinh và nguyên nhân.']],
    [['Would you fix the most complex code first?', 'Bạn sửa mã phức tạp nhất trước không?'],['I check change frequency and user harm first.', 'Tôi xem tần suất sửa và thiệt hại cho người dùng trước.']],
    [['How do you verify the repair?', 'Bạn kiểm chứng việc trả nợ thế nào?'],['I compare the next similar change with the original observation.', 'Tôi so lần sửa tương tự tiếp theo với quan sát ban đầu.']],
  ],
  tu: [
    [['Technical debt','Nợ kỹ thuật'],['Future cost of an earlier choice.', 'Cái giá về sau của lựa chọn trước.']],
    [['Interest','Lãi'],['Recurring extra effort.', 'Công phát sinh lặp lại.']],
    [['Principal','Gốc'],['Effort to remove the cause.', 'Công loại bỏ nguyên nhân.']],
  ],
  tomTat: [
    ['Record extra work separately.', 'Ghi riêng công phát sinh.'],
    ['Use observed times.', 'Dùng thời gian quan sát được.'],
    ['State your assumptions.', 'Nêu giả định.'],
    ['Consider user harm.', 'Xem thiệt hại cho người dùng.'],
    ['Check the next change.', 'Kiểm tra lần sửa tiếp theo.'],
  ],
  lien: [
    link('software-architecture','swarch-2-3-adr','2.3 · ADR','2.3 · Bản ghi quyết định'),
    link('software-architecture','swarch-11-3-fitness-function','11.3 · Automated checks','11.3 · Kiểm tra tự động'),
  ],
});
