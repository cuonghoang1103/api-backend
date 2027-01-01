import { bai, p, h, loi, chay, link, duLieu, doiChieu, banDo } from './_chung-v2.mjs';

export default bai({
  lead: [
    'The committee has seen the demo. A reviewer asks, “Why didn’t you build this as separate services?” Another asks which part you wrote yourself. You have the team’s diagrams and a test result. Which piece of evidence would you show first?',
    'Hội đồng đã xem nhóm trình diễn. Một người hỏi “Vì sao em không tách thành các dịch vụ riêng?” Người khác hỏi phần nào bạn tự viết. Bạn có sơ đồ của nhóm và kết quả một phép thử. Bạn sẽ đưa bằng chứng nào ra trước?',
  ],
  noiDung: [
    h('Two audiences, one project', 'Hai người nghe, một dự án'),
    p('Prepare two presentations of the same LabFlow project. The committee needs to understand the problem, the architecture and what the team can demonstrate. An interviewer needs to know your contribution and how you made a particular decision. Both should be able to check your claims against the same repository.',
      'Hãy chuẩn bị 2 cách trình bày cùng dự án LabFlow. Hội đồng cần hiểu vấn đề, kiến trúc và điều nhóm trình diễn được. Người phỏng vấn cần biết phần bạn đóng góp và cách bạn đưa ra một quyết định cụ thể. Cả hai phải kiểm tra được lời bạn nói trên cùng kho mã.'),
    p('Use the outputs of lessons 14.1 through 14.4. Pick a user goal, follow it through the proposed design and show the running behaviour. If the implementation differs from the original map, explain the change and show the decision that records it.',
      'Dùng kết quả từ bài 14.1 tới 14.4. Chọn một mục tiêu người dùng, lần theo mục tiêu ấy qua thiết kế đề xuất rồi trình diễn hành vi đang chạy. Nếu bản thực hiện khác bản đồ ban đầu, hãy giải thích thay đổi và đưa quyết định ghi lại việc ấy.'),
    h('Prepare a short arc42 document', 'Soạn tài liệu arc42 rút gọn'),
    p('Use arc42 as a guide to the questions a reader needs answered. Start with the problem, quality goals, stakeholders and constraints. Give the reader a system context diagram and a clear statement of the scope. Explain the main design strategy in a few sentences.',
      'Dùng arc42 làm khung cho những câu hỏi người đọc cần lời đáp. Bắt đầu với vấn đề, mục tiêu chất lượng, bên liên quan và ràng buộc. Đưa sơ đồ ngữ cảnh hệ thống cùng phạm vi rõ ràng. Giải thích hướng thiết kế chính bằng vài câu.'),
    p('Describe the main building blocks, one runtime scenario and the deployment arrangement. Link each description to the corresponding view in your repository. Make the current implementation and the intended future design easy to distinguish.',
      'Mô tả các khối chính, một kịch bản lúc chạy và cách triển khai. Nối mỗi mô tả với góc nhìn tương ứng trong kho mã. Hãy giúp người đọc phân biệt bản hiện tại với thiết kế dự kiến cho tương lai.'),
    p('Include shared concerns, the most important decisions, quality scenarios, risks and technical debt. Finish with a glossary of terms used in your defence. Refer to the full decision records rather than repeating every discussion. State which questions are still open.',
      'Đưa vào các vấn đề chung, quyết định quan trọng, kịch bản chất lượng, rủi ro và nợ kỹ thuật. Kết thúc bằng bảng thuật ngữ dùng trong buổi bảo vệ. Dẫn tới bản ghi quyết định đầy đủ thay vì lặp lại mọi cuộc trao đổi. Nêu câu hỏi nào còn mở.'),
    h('Library example · one claim and its evidence', 'Ví dụ thư viện · Một nhận định và bằng chứng'),
    p('A librarian claims that a reader can prove a return after the desk restarts. Ask for the actual receipt, a saved record and a way to repeat the lookup. If the only evidence is a screenshot from before the restart, the claim still needs a test.',
      'Thủ thư nói độc giả có thể chứng minh đã trả sách sau khi quầy khởi động lại. Hãy hỏi biên nhận thực tế, dòng đã lưu và cách tra lại. Nếu chỉ có ảnh chụp trước lúc khởi động lại, nhận định ấy vẫn cần phép thử.'),
    banDo(['A library claim can be traced to a concrete record.', 'Nhận định về thư viện có thể lần tới dòng dữ liệu cụ thể.'],
      [['Claim','Nhận định'],[['Return is recorded','Đã ghi lượt trả']]],
      [['Evidence','Bằng chứng'],[['Receipt R-4','Biên nhận R-4']]],
      [['Check','Kiểm chứng'],[['Look up after restart','Tra lại sau khi mở lại']]]),
    p('The Java 21 file lists two library claims and the example attached to each. It finds an empty evidence field. It cannot prove that the linked record is correct. Use the exercise to ask a peer to follow one link in your own project and explain what it establishes.',
      'Tệp Java 21 liệt kê 2 nhận định về thư viện cùng ví dụ đi kèm. Nó tìm được ô bằng chứng trống. Nó chưa chứng minh dòng được dẫn tới là đúng. Dùng bài tập này để nhờ bạn cùng nhóm lần theo một liên kết trong đồ án và giải thích nó chứng minh điều gì.'),
    chay('EvidenceList.java', `import java.util.*;

class EvidenceList {
    public static void main(String[] args) {
        var claims = Map.of("return", "R-4", "notice", "");
        for (String name : List.of("return", "notice")) {
            String sample = claims.get(name);
            System.out.println(name + " " + (sample.isBlank()
                ? "missing evidence" : "example " + sample));
        }
    }
}`, `return example R-4
notice missing evidence`),
    p('The missing evidence concerns a notification. A receipt for the return cannot establish that a notice reached the reader. A reviewer should be able to distinguish the two claims. Apply the same discipline when you describe your project.',
      'Bằng chứng còn thiếu liên quan tới thông báo. Biên nhận trả sách chưa chứng minh thông báo đã đến độc giả. Người duyệt cần phân biệt 2 nhận định ấy. Hãy giữ cách kiểm tra tương tự khi mô tả đồ án của nhóm.'),
    duLieu(['The example separates recorded and unverified claims.', 'Ví dụ tách nhận định có minh chứng và chưa kiểm tra.'],
      'Library', [['Claim','Nhận định'],['Evidence','Bằng chứng']],
      [['First note','Ghi chú đầu'],[[['Return','Trả sách'],'R-4']]],
      [['Review','Khi duyệt'],[[['Return','Trả sách'],'R-4'],[['Notice','Thông báo'],['Missing','Còn thiếu']]]]),
    h('Rehearse the committee defence', 'Tập bảo vệ trước hội đồng'),
    p('Start with the user and the decision the team must make. Show the normal path before the failure case. Let the committee see the input, the action and the result. Tell them which part is a demonstration and which part is a proposal for future work.',
      'Bắt đầu từ người dùng và quyết định nhóm cần đưa ra. Trình diễn đường bình thường trước tình huống lỗi. Để hội đồng thấy đầu vào, thao tác và kết quả. Hãy nói rõ phần nào là bản trình diễn và phần nào dự kiến làm sau.'),
    p('Pick one question of the form “Why didn’t you use X?” Ask the reviewer what problem they expect X to solve. Describe the alternative fairly, then explain the constraint that led to your choice. Name a change in conditions that would make you reconsider it.',
      'Chọn một câu dạng “Vì sao không dùng X?” Hãy hỏi người duyệt mong X giải quyết vấn đề nào. Mô tả công bằng phương án khác rồi giải thích ràng buộc khiến nhóm chọn cách hiện tại. Nêu điều kiện thay đổi có thể khiến nhóm cân nhắc lại.'),
    p('For a library example, a reviewer might ask why the desk does not update its screen on every scan. The team can ask how quickly staff need the update and what happens if the catalogue is unavailable. Those questions help locate the tradeoff without assuming a particular answer.',
      'Trong ví dụ thư viện, người duyệt có thể hỏi sao quầy không cập nhật màn hình ngay khi quét. Nhóm có thể hỏi nhân viên cần cập nhật nhanh tới đâu và chuyện gì xảy ra nếu danh mục lỗi. Những câu hỏi đó giúp tìm điểm đánh đổi mà chưa cần giả định sẵn câu trả lời.'),
    doiChieu(['Two questions can use the same library example.', 'Hai câu hỏi có thể dùng cùng ví dụ thư viện.'],
      [['Committee','Hội đồng'],['Interview','Phỏng vấn']],
      [['Why this design?','Vì sao chọn?'],['What did you do?','Bạn làm gì?']],
      [['Show the record','Đưa bản ghi'],['Show your work','Đưa phần mình làm']],
      [['State the cost','Nêu cái giá'],['State the limit','Nêu giới hạn']]),
    p('Rehearse a failed demonstration. If a service is unavailable, show the captured run with its date and revision. Explain what the audience is seeing and what you cannot verify live. Do not present an old recording as a current run.',
      'Hãy tập tình huống trình diễn thất bại. Nếu dịch vụ không chạy, hãy đưa lượt chạy đã ghi kèm ngày và phiên bản. Giải thích khán giả đang xem gì và điều gì chưa kiểm chứng trực tiếp được. Đừng giới thiệu bản ghi cũ như buổi chạy hiện tại.'),
    h('Prepare the interview story', 'Chuẩn bị câu chuyện phỏng vấn'),
    p('Choose a decision you contributed to. Describe the situation, your responsibility, your action and the result. Make your contribution specific enough for the interviewer to ask a follow-up. If another person wrote the implementation, explain your part in the decision or the test.',
      'Chọn quyết định mà bạn có góp phần. Mô tả tình huống, trách nhiệm, hành động của bạn và kết quả. Nói đủ cụ thể để người phỏng vấn hỏi tiếp. Nếu người khác viết phần triển khai, hãy giải thích phần bạn làm trong quyết định hoặc phép thử.'),
    p('If you used AI, state where it helped and what you checked. Bring a small example of a suggestion you verified, changed or rejected. If you did not use it, say that directly when asked. Do not claim a result that you did not measure or work that someone else completed.',
      'Nếu dùng AI, hãy nêu phần được hỗ trợ và điều bạn đã kiểm tra. Mang một ví dụ nhỏ về gợi ý bạn đã kiểm chứng, sửa hoặc bác bỏ. Nếu không dùng, hãy nói thẳng khi được hỏi. Đừng nhận kết quả chưa đo hay công việc người khác làm.'),
    p('Ask a friend to interrupt with “How do you know?” Point to the evidence. If there is none, describe the next experiment. The goal is to give an answer that remains accurate even when the interviewer asks for the exact test conditions.',
      'Nhờ bạn ngắt lời bằng câu “Làm sao bạn biết?” Hãy chỉ ra bằng chứng. Nếu chưa có, hãy mô tả thí nghiệm tiếp theo. Mục tiêu là câu trả lời vẫn chính xác khi người phỏng vấn hỏi điều kiện thử cụ thể.'),
    h('Practise questions that change the premise', 'Tập câu hỏi làm thay đổi giả định'),
    p('Ask the reviewer to change one condition after your first answer. In the library example, suppose there are now two return desks and one of them can lose its connection. Ask which part of the original promise still holds. Keep the first answer visible so the listener can see exactly what changed.',
      'Nhờ người duyệt thay một điều kiện sau câu trả lời đầu tiên. Với ví dụ thư viện, giả sử giờ có 2 quầy trả và một quầy có thể mất kết nối. Hãy hỏi phần nào trong lời hứa ban đầu vẫn giữ được. Giữ câu trả lời đầu trên bảng để người nghe thấy chính xác điều gì đổi.'),
    p('For LabFlow, let another member choose the new condition. Ask them to challenge a decision that your team is proud of. Locate the affected assumption in the decision record. Explain which parts of the design you would investigate first and which evidence you would need before changing them.',
      'Với LabFlow, để bạn khác chọn điều kiện mới. Nhờ bạn ấy chất vấn một quyết định nhóm tự hào. Tìm giả định bị ảnh hưởng trong bản ghi. Giải thích bạn sẽ xem phần nào của thiết kế trước và cần bằng chứng gì trước khi sửa.'),
    p('Try a second question about cost. A proposed change may reduce work for the student but increase effort at the desk. Ask who would notice the change and how the group could observe the effect. If the team has no measurement, describe how it would collect one rather than guessing a number.',
      'Thử câu thứ hai về chi phí. Một thay đổi có thể giảm việc cho sinh viên nhưng tăng công ở quầy. Hỏi ai sẽ nhận ra thay đổi và nhóm quan sát tác động bằng cách nào. Nếu chưa có số đo, hãy mô tả cách thu thập thay vì đoán số.'),
    p('Make a final pass through the documents from the perspective of someone who has never opened the project. Check the entry point, the meaning of abbreviations and the location of each example. Ask the reader to find one result without help. Fix the first place where they get stuck.',
      'Hãy đọc lại tài liệu từ góc nhìn một người chưa từng mở dự án. Kiểm tra điểm bắt đầu, nghĩa từ viết tắt và vị trí từng ví dụ. Nhờ người đọc tìm một kết quả mà không cần hỗ trợ. Sửa chỗ đầu tiên khiến họ mắc lại.'),
    p('Close the defence with the next question you would investigate. Link it to a finding from the evaluation. A useful closing statement lets the committee understand what the team has delivered and where further work would matter most.',
      'Kết thúc buổi bảo vệ bằng câu hỏi nhóm sẽ tìm hiểu tiếp. Nối câu hỏi ấy với một phát hiện từ buổi đánh giá. Lời kết hữu ích giúp hội đồng hiểu nhóm đã giao gì và việc nào đáng làm tiếp nhất.'),
    p('For a portfolio version, replace private data with examples you have permission to share. Keep the same distinction between what the team implemented and what you personally contributed. Ask a teammate to check the wording before you use it in an interview.',
      'Với bản dùng trong hồ sơ, hãy thay dữ liệu riêng bằng ví dụ được phép chia sẻ. Giữ rõ phần nhóm thực hiện và phần bạn tự đóng góp. Nhờ bạn cùng nhóm kiểm lại câu chữ trước khi dùng trong phỏng vấn.'),
    p('Use the same project revision for the interview and the defence. If you update the code, check whether the diagrams and results still match.',
      'Dùng cùng bản mã cho phỏng vấn và bảo vệ. Nếu cập nhật mã, hãy kiểm tra sơ đồ và kết quả còn khớp hay không.'),
    loi('A polished slide can hide a missing link between a claim and the project. Ask someone to open the evidence from the slide before the presentation.', 'Một trang chiếu đẹp có thể che chỗ thiếu liên hệ giữa nhận định và dự án. Hãy nhờ người khác mở bằng chứng từ trang chiếu trước buổi trình bày.'),
    h('What can the team do this week?', 'Tuần này nhóm mình dùng được gì?'),
    p('One member presents, one runs the demo, one plays the committee, one checks the evidence and one records unanswered questions. Rotate the presenter so each person can defend their own part. Keep one final revision of the documents and code together for the review.',
      'Một bạn trình bày, một bạn chạy thử, một bạn đóng vai hội đồng, một bạn kiểm bằng chứng và một bạn ghi câu hỏi chưa trả lời. Đổi người trình bày để ai cũng bảo vệ được phần mình. Giữ cùng một phiên bản tài liệu và mã để người duyệt xem.'),
  ],
  nop: [
    ['A short arc42 document linked to diagrams and decisions.', 'Tài liệu arc42 rút gọn có liên kết tới sơ đồ và quyết định.'],
    ['A reproducible demonstration and a record of its limits.', 'Buổi trình diễn làm lại được và ghi chú giới hạn.'],
    ['An individual interview story for each member.', 'Câu chuyện phỏng vấn riêng của từng bạn.'],
  ],
  cham: [
    ['The committee can trace a claim to a test.', 'Hội đồng lần được từ nhận định tới phép thử.'],
    ['The team can explain rejected alternatives and tradeoffs.', 'Nhóm giải thích được phương án đã bỏ và đánh đổi.'],
    ['Each member can describe their own contribution accurately.', 'Mỗi bạn mô tả đúng phần mình đóng góp.'],
  ],
  phut: 20,
  viec: [
    ['Rehearse a short presentation and let a peer challenge one claim.', 'Tập trình bày ngắn rồi nhờ bạn chất vấn một nhận định.'],
    ['Revise the record and prepare one interview answer.', 'Sửa bản ghi và chuẩn bị một câu trả lời phỏng vấn.'],
  ],
  goiY: ['Choose a claim you can verify with a working example.', 'Chọn nhận định kiểm được bằng ví dụ chạy được.'],
  tuKiem: [
    [['Which evidence supports the return claim?', 'Bằng chứng nào hỗ trợ việc trả sách?'],['Check the receipt and the saved record.', 'Kiểm tra biên nhận và dòng đã lưu.']],
    [['What is missing for the notice?', 'Thông báo còn thiếu gì?'],['A separate observation of delivery.', 'Quan sát riêng về việc giao tin.']],
  ],
  phongVan: [
    [['Why not use the alternative?', 'Vì sao không dùng phương án khác?'],['Explain its benefit and the constraint that mattered.', 'Giải thích lợi ích và ràng buộc quan trọng.']],
    [['What did you do yourself?', 'Bạn tự làm phần nào?'],['Use a specific change and evidence you can show.', 'Dùng bản sửa cụ thể và bằng chứng có thể trình bày.']],
    [['What remains untested?', 'Phần nào chưa thử?'],['Name the missing case and the next test.', 'Nêu trường hợp thiếu và phép thử tiếp theo.']],
  ],
  tu: [
    ['arc42',['A guide to documenting the library design.', 'Khung ghi lại thiết kế thư viện.']],
    [['Evidence','Bằng chứng'],['A receipt or a repeatable test.', 'Biên nhận hoặc phép thử làm lại được.']],
  ],
  tomTat: [
    ['Show the user goal.', 'Đưa mục tiêu người dùng.'],
    ['Link the decision to evidence.', 'Nối quyết định với bằng chứng.'],
    ['Explain the alternative.', 'Giải thích phương án khác.'],
    ['State your contribution.', 'Nói rõ đóng góp của bạn.'],
    ['Keep open questions visible.', 'Ghi rõ câu hỏi còn mở.'],
  ],
  lien: [
    link('software-architecture','swarch-2-4-arc42-42010','2.4 · arc42','2.4 · arc42'),
    link('system-design','sysd-13-1-yeu-cau','Continue with System Design · Requirements and estimates','Học tiếp System Design · Yêu cầu và ước lượng'),
  ],
});
