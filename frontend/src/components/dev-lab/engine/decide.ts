/** Dữ liệu mô phỏng "Bạn xử lý sao?": tình huống rút từ các lượt chạy thật của chương 10–12 khoá Lập trình với AI. Mỗi bước đúng một lựa chọn tốt. */
import type { Hai } from './js';

export interface Chon { chu: Hai; dung?: boolean; sau: Hai }
export interface Buoc { ten: Hai; hoi: Hai; man?: string; chon: readonly Chon[] }
export interface Bo { ten: Hai; canh: Hai; buoc: readonly Buoc[]; ket: Hai }

export const TINH_HUONG: Record<string, Bo> = {
  plan: {
    ten: ['Plan, approve, correct, go back', 'Lập kế hoạch, duyệt, sửa, lùi lại'],
    canh: ['The home page of datlich must filter by room. You use Claude Code.', 'Trang chủ của datlich cần lọc được theo phòng. Bạn dùng Claude Code.'],
    buoc: [
      { ten: ['The task', 'Lời giao việc'], hoi: ['Your sentence is short: “let the home page filter by room”. What do you add?', 'Câu của bạn ngắn ngủn: “cho trang chủ lọc theo phòng”. Bạn thêm gì vào?'], chon: [
        { chu: ['“Do it carefully, like a senior.”', '“Làm cẩn thận nhé, như một senior.”'], sau: ['Nice words, nothing to check. It will still guess, and will not tell you where.', 'Lời hay, nhưng không có gì để kiểm. Nó vẫn đoán, và không nói cho bạn biết đoán ở đâu.'] },
        { chu: ['“Plan first. List the files, the edge cases, and what you are guessing.”', '“Lập kế hoạch trước. Ghi tệp đổi, trường hợp mép, và bạn đang đoán gì.”'], dung: true, sau: ['Right. In the real run it listed four guesses. Without this line it guessed the same things in silence.', 'Đúng. Ở lượt chạy thật nó kể ra bốn chỗ đoán. Không có câu này thì nó vẫn đoán, chỉ là im lặng.'] },
        { chu: ['Nothing. It is a good model.', 'Không thêm gì. Mô hình giỏi mà.'], sau: ['Thirteen tests turned green, and the selector said “all rooms” above an empty table.', 'Mười ba bài test xanh, còn ô chọn thì ghi “Tất cả” trên một bảng trống.'] }] },
      { ten: ['Reading the plan', 'Đọc kế hoạch'], hoi: ['One line in the plan is dangerous. Which one do you stop at?', 'Trong kế hoạch có một dòng cần dừng lại. Dòng nào?'], man: '1. src/server.mjs: split the path from the query\n2. a room without bookings: 200, "no bookings", can still choose again\n3. test/trang.test.mjs: five new tests', chon: [
        { chu: ['Line 1. It touches the server.', 'Dòng 1. Nó đụng vào máy chủ.'], sau: ['It must. The page is made there, and /?phong=A101 answers 404 today.', 'Phải đụng chứ. Trang được tạo ở đó, và hôm nay /?phong=A101 đang trả 404.'] },
        { chu: ['Line 2. What does the selector show then?', 'Dòng 2. Lúc đó ô chọn hiện chữ gì?'], dung: true, sau: ['Yes. A vague line in a plan becomes a bug in the page. Ask for the exact picture.', 'Đúng. Dòng mơ hồ trong kế hoạch sẽ thành lỗi trên trang. Hãy đòi hình ảnh cụ thể.'] },
        { chu: ['Line 3. Five tests are too many.', 'Dòng 3. Năm bài test là nhiều quá.'], sau: ['One test for each edge is a fair price.', 'Mỗi mép một bài test là giá phải chăng.'] }] },
      { ten: ['The approval question', 'Câu hỏi duyệt'], hoi: ['The plan needs one correction. The arrow already stands on the first choice.', 'Kế hoạch cần sửa một chỗ. Mũi tên đang đứng sẵn ở lựa chọn đầu.'], man: 'Would you like to proceed?\n❯ 1. Yes, and use auto mode\n  2. Yes, manually approve edits\n  3. Tell Claude what to change', chon: [
        { chu: ['Press Enter, correct it later.', 'Bấm Enter, sửa sau.'], sau: ['Now it writes ninety lines on top of the mistake, and nobody asks you about each edit.', 'Giờ nó viết chín mươi dòng dựa trên chỗ sai, và cũng không hỏi bạn từng lần sửa.'] },
        { chu: ['Choice 2: I will see each edit anyway.', 'Chọn 2: đằng nào mình cũng xem từng chỗ sửa.'], sau: ['You will see the mistake arrive, line by line. Correcting the plan costs one sentence.', 'Bạn sẽ ngồi nhìn cái sai đi vào từng dòng. Sửa trên kế hoạch chỉ mất một câu.'] },
        { chu: ['Choice 3, and write the correction.', 'Chọn 3, viết chỗ cần sửa.'], dung: true, sau: ['Right. In the real run two corrected lines gave seventeen green tests and a selector that tells the truth.', 'Đúng. Ở lượt thật, sửa hai dòng cho ra mười bảy bài xanh và một ô chọn nói đúng sự thật.'] }] },
      { ten: ['Second failed fix', 'Sửa lần hai vẫn hỏng'], hoi: ['You asked twice to fix the style of the table. Each fix breaks something else.', 'Bạn nhắc hai lần để sửa cái bảng. Lần nào sửa xong cũng hỏng chỗ khác.'], chon: [
        { chu: ['Ask a third time, in capital letters.', 'Nhắc lần thứ ba, viết hoa hết.'], sau: ['The conversation is full of wrong attempts, and it reads all of them again.', 'Cuộc trò chuyện đã đầy những lần thử sai, và nó đọc lại tất cả.'] },
        { chu: ['Rewind to before the first try and write a better first message.', 'Lùi về trước lần thử đầu, viết lại tin nhắn đầu cho rõ.'], dung: true, sau: ['Yes. You keep what you learned, and it starts from a clean page.', 'Đúng. Bạn giữ điều đã học, còn nó bắt đầu từ trang sạch.'] },
        { chu: ['Accept it. Nobody will notice.', 'Thôi kệ, chẳng ai để ý.'], sau: ['Somebody will. Probably you, in two weeks.', 'Có người để ý đấy. Nhiều khả năng là bạn, hai tuần nữa.'] }] },
      { ten: ['After /rewind', 'Sau khi /rewind'], hoi: ['You restored code and conversation. A shell command had also created bang-lenh.txt. Where is it?', 'Bạn đã trả lại cả mã lẫn cuộc trò chuyện. Lệnh shell lúc nãy còn tạo tệp bang-lenh.txt. Nó đâu rồi?'], chon: [
        { chu: ['Gone, like everything else.', 'Mất rồi, như mọi thứ khác.'], sau: ['Rewind follows the edit tool. This file came from the shell, so it stayed.', 'Rewind chỉ theo công cụ sửa tệp. Tệp này do shell tạo nên vẫn nằm đó.'] },
        { chu: ['Still there. I check with git status.', 'Vẫn còn. Mình kiểm bằng git status.'], dung: true, sau: ['Right. Measured on the real program. Git sees what rewind does not.', 'Đúng. Đo trên chương trình thật rồi. Git nhìn thấy thứ rewind không thấy.'] }] },
    ],
    ket: ['A plan is the cheapest place to be wrong. Git is the way back that always works.', 'Kế hoạch là chỗ sai rẻ nhất. Git là đường về lúc nào cũng dùng được.'],
  },
  memory: {
    ten: ['Where does each sentence belong?', 'Mỗi câu dặn thuộc về đâu?'],
    canh: ['Five things you keep repeating to the agent. Put each one in the right place.', 'Năm điều bạn cứ phải nhắc agent. Đặt mỗi điều vào đúng chỗ.'],
    buoc: [
      { ten: ['For the whole team', 'Cho cả nhóm'], hoi: ['“Every change of behaviour adds one line to NHAT-KY.md.”', '“Mỗi thay đổi hành vi thêm một dòng vào NHAT-KY.md.”'], chon: [
        { chu: ['CLAUDE.md', 'CLAUDE.md'], dung: true, sau: ['Yes. It is short, true for every task, and you can check it by looking.', 'Đúng. Ngắn, đúng với mọi việc, và nhìn là kiểm được.'] },
        { chu: ['CLAUDE.local.md', 'CLAUDE.local.md'], sau: ['Only you would have it. Your teammate’s agent would forget the diary.', 'Chỉ mình bạn có. Agent của đồng đội sẽ quên cuốn nhật ký.'] },
        { chu: ['Say it in the chat each time', 'Nhắc trong chat mỗi lần'], sau: ['That is what you are trying to stop doing.', 'Đó chính là thứ bạn đang muốn thôi làm.'] }] },
      { ten: ['Must never happen', 'Tuyệt đối không được'], hoi: ['“Never read .env.”', '“Không bao giờ đọc .env.”'], chon: [
        { chu: ['CLAUDE.md, in bold', 'CLAUDE.md, in đậm'], sau: ['Bold advice is still advice. Nothing stops the read.', 'Lời khuyên in đậm vẫn là lời khuyên. Không có gì chặn việc đọc.'] },
        { chu: ['A deny rule in settings.json', 'Luật deny trong settings.json'], dung: true, sau: ['Yes. The program refuses, whatever the model thinks.', 'Đúng. Chương trình từ chối, mô hình nghĩ gì cũng vậy.'] },
        { chu: ['Auto memory', 'Bộ nhớ tự động'], sau: ['A note on your machine. It protects nothing.', 'Một mẩu ghi chú trên máy bạn. Nó không bảo vệ gì cả.'] }] },
      { ten: ['Only for tests', 'Chỉ cho test'], hoi: ['Twelve lines about how your team writes tests.', 'Mười hai dòng về cách nhóm bạn viết test.'], chon: [
        { chu: ['.claude/rules/test.md with paths: test/**', '.claude/rules/test.md, có paths: test/**'], dung: true, sau: ['Yes. It waits until a test file is opened, so other tasks do not carry it.', 'Đúng. Nó đợi tới khi có tệp test được mở, nên việc khác không phải cõng theo.'] },
        { chu: ['A second file, imported into CLAUDE.md', 'Một tệp thứ hai, kéo vào CLAUDE.md'], sau: ['Tidy, but it loads at the start of every session, tests or not.', 'Gọn đấy, nhưng phiên nào nó cũng nạp ngay từ đầu, dù có đụng tới test hay không.'] },
        { chu: ['The README', 'README'], sau: ['People read it. The agent reads it only if it decides to.', 'Người thì đọc. Agent chỉ đọc khi nó muốn.'] }] },
      { ten: ['Not checkable', 'Không kiểm được'], hoi: ['“Write clean, professional code.”', '“Viết mã sạch và chuyên nghiệp.”'], chon: [
        { chu: ['First line of CLAUDE.md', 'Dòng đầu của CLAUDE.md'], sau: ['It costs space in every session and changes nothing you can point at.', 'Phiên nào cũng tốn chỗ, mà không đổi được gì bạn chỉ ra được.'] },
        { chu: ['Nowhere. Replace it with an example.', 'Không đâu cả. Thay bằng một ví dụ.'], dung: true, sau: ['Right. “Test names look like: book twice → 409” can be followed and checked.', 'Đúng. “Tên test viết như: đặt hai lần → 409” thì làm theo được và kiểm được.'] }] },
      { ten: ['Followed too narrowly', 'Hiểu quá hẹp'], hoi: ['The file says how to compare room names. The new code is right, and two people still booked the same room.', 'Tệp đã nói cách so tên phòng. Mã mới viết đúng, mà hai người vẫn đặt trùng một phòng.'], man: 'POST A101 9:00 Lan   201\nPOST a101 9:00 Huy   201', chon: [
        { chu: ['Write the rule again, longer.', 'Viết lại luật, dài hơn.'], sau: ['It had read the rule. It did not look at the other places.', 'Nó đọc luật rồi. Nó chỉ không ngó sang những chỗ khác.'] },
        { chu: ['“Find every place that compares room names, list them, then fix them with one function.”', '“Tìm mọi chỗ so tên phòng, liệt kê, rồi sửa bằng một hàm chung.”'], dung: true, sau: ['Yes. In the real run this found four more places, and the second booking became 409.', 'Đúng. Ở lượt thật câu này tìm ra thêm bốn chỗ, và lần đặt thứ hai thành 409.'] },
        { chu: ['Fix that line by hand and move on.', 'Tự sửa dòng đó rồi đi tiếp.'], sau: ['One hole closed. The selector and the sorting still disagree with it.', 'Bịt được một lỗ. Ô chọn và thứ tự sắp xếp vẫn chưa khớp với nó.'] }] },
    ],
    ket: ['Facts go in files, recipes in skills, and “never” goes in a rule.', 'Điều cần biết để trong tệp, công thức để trong skill, còn “không bao giờ” thì để trong luật.'],
  },
};
