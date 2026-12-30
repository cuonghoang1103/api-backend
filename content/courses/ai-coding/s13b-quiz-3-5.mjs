/** Quiz chương 3, 4, 5 — tám tình huống mỗi chương, viết 31/12/2026. */
import { cau, baiQuiz } from './_quiz.mjs';

export const q3 = { lessons: [baiQuiz({
  ch: 3, slug: 'ai-3-5-quiz', en: 'learning with AI, not instead of learning', vi: 'học cùng AI, không phải để AI học hộ',
  moTa: 'Tám tình huống của chương 3: xin gợi ý đúng bậc, đọc repo lạ, giả thuyết khi gỡ lỗi, và tiếng Anh trung thực.',
  danEN: 'The same tool makes one student stronger and another one weaker. The difference is in the question they send.',
  danVI: 'Cùng một công cụ, bạn này giỏi lên, bạn kia yếu đi. Khác nhau ở câu hỏi gửi đi.',
  tuEN: ['I know the four steps of hints and stop at the lowest that helps.', 'I ask about code with file and line, and open the lines myself.', 'I ask for guesses with a trial, not for a repair.', 'I check each English sentence against what I really did.'],
  tuVI: ['Mình biết bốn bậc gợi ý, và dừng ở bậc thấp nhất đủ dùng.', 'Mình hỏi về mã kèm tệp và số dòng, rồi tự mở ra xem.', 'Mình xin giả thuyết kèm phép thử, không xin bản sửa.', 'Mình soát từng câu tiếng Anh với việc đã làm thật.'],
  cau: [
    cau('You sent your draft and wrote “do not give me the solution”. You are still stuck. What do you ask next?', 'Bạn gửi bản nháp, dặn “đừng đưa lời giải”. Vẫn kẹt. Câu tiếp theo hỏi gì?', 0, [
      ['“Ask me one question that lets me find the mistake myself”', '“Hỏi mình một câu để mình tự thấy chỗ sai”', 'The hard part stays with you, and you are moving again.', 'Phần khó vẫn ở lại với bạn, mà bạn lại đi tiếp được.'],
      ['“Fine, show me the solution”', '“Thôi được, cho mình lời giải”', 'this jumps over every step that would teach you something.', 'thế là nhảy qua hết mấy bậc dạy được bạn điều gì đó.'],
      ['“Is my draft good, or should I rather begin again from the start?”', '“Bản nháp của mình ổn không, hay là nên viết lại từ đầu?”', 'you get a kind answer and no direction.', 'bạn sẽ nhận một câu khen, mà không có hướng đi.'],
      ['“Write it in another language”', '“Viết bằng ngôn ngữ khác đi”', 'that is the solution again, only in disguise.', 'vẫn là lời giải, chỉ mặc áo khác.'],
    ]),
    cau('Your course page says nothing about AI. The exercise is graded. What do you do?', 'Đề cương môn học không nói gì về AI. Bài này có chấm điểm. Bạn làm gì?', 2, [
      ['Use it, what is not forbidden is allowed', 'Cứ dùng, không cấm tức là cho', 'if the teacher sees it differently, you carry the risk alone.', 'lỡ thầy cô nghĩ khác thì một mình bạn chịu.'],
      ['Use it and keep quiet about it', 'Dùng nhưng đừng nói', 'silence turns a small question into a big problem.', 'im lặng biến một câu hỏi nhỏ thành chuyện lớn.'],
      ['Ask the teacher in a short message', 'Nhắn hỏi thầy cô một câu', 'One message, and you have it in writing.', 'Một tin nhắn thôi, mà bạn có câu trả lời bằng chữ.'],
      ['Ask your classmates', 'Hỏi bạn cùng lớp', 'they are guessing as well.', 'các bạn ấy cũng đang đoán thôi.'],
    ]),
    cau('First day with a strange repository. Which question helps you most?', 'Ngày đầu với một repo lạ. Câu hỏi nào giúp bạn nhiều nhất?', 1, [
      ['“Explain this project to me”', '“Giải thích dự án này cho mình”', 'you get a nice text that fits a thousand projects.', 'bạn được một đoạn văn hay, đúng với cả nghìn dự án.'],
      ['“Follow <code>POST /lich</code> from the request to the answer, with file and line for each step”', '“Lần theo <code>POST /lich</code> từ lúc nhận tới lúc trả lời, mỗi bước ghi tệp và dòng”', 'Narrow, and every step can be opened and checked.', 'Hẹp, và bước nào cũng mở ra kiểm được.'],
      ['“Is this code good?”', '“Mã này có tốt không?”', 'you could not judge the answer yet.', 'bạn chưa đủ hiểu để đánh giá câu trả lời.'],
      ['“Which file is the most important one?”', '“Tệp nào quan trọng nhất?”', 'important for what? The answer stays an opinion.', 'quan trọng cho việc gì? Trả lời kiểu gì cũng chỉ là ý kiến.'],
    ]),
    cau('The agent writes: “<code>lich.mjs:4</code> allows at most 90 minutes.” Line 4 exists. It says 120. What do you learn?', 'Agent viết: “<code>lich.mjs:4</code> cho tối đa 90 phút.” Dòng 4 có thật. Ở đó ghi 120. Bạn rút ra gì?', 3, [
      ['References are useless', 'Trích dẫn thì vô ích', 'it took you five seconds to catch the mistake, thanks to the reference.', 'nhờ có trích dẫn mà bạn bắt lỗi trong năm giây đấy.'],
      ['The file must have changed between the answer and now', 'Chắc tệp vừa bị đổi sau lúc nó trả lời', 'possible, but look at git before you blame the file.', 'cũng có thể, nhưng xem git đã rồi hãy đổ cho tệp.'],
      ['90 is right and the code is wrong', '90 mới đúng, mã sai', 'the code is what runs.', 'cái chạy thật là mã.'],
      ['A right place can carry a wrong statement', 'Đúng chỗ vẫn có thể sai nội dung', 'Two checks: is the line there, and does it say this?', 'Hai phép kiểm: dòng đó có không, và nó có nói vậy không.'],
    ]),
    cau('9 to 10 works, 15 to 17 fails with “invalid time”. The AI offers three guesses. Which one do you test first?', '9 giờ tới 10 giờ thì được, 15 giờ tới 17 giờ thì báo “giờ không hợp lệ”. AI đưa ba giả thuyết. Thử cái nào trước?', 2, [
      ['The one it wrote first', 'Cái nó viết đầu tiên', 'the order in a list says nothing about the cause.', 'thứ tự trong danh sách chẳng nói gì về nguyên nhân.'],
      ['The one that sounds most professional', 'Cái nghe chuyên môn nhất', 'sound is not evidence.', 'nghe hay không phải bằng chứng.'],
      ['The one that also explains why 9 to 10 works', 'Cái giải thích được cả lúc chạy được', 'Failing now and working before is the biggest clue you have. Print the types, and after a minute you know.', 'Hỏng lúc này mà được lúc khác là manh mối lớn nhất. In kiểu dữ liệu ra, một phút là biết.'],
      ['All three at once, because that saves you two more rounds', 'Cả ba cùng lúc, đỡ phải chạy đi chạy lại hai lượt nữa', 'then the error is gone and you do not know why.', 'thế thì hết lỗi mà không biết nhờ đâu.'],
    ]),
    cau('The second repair in a row has failed, and the code looks worse each time. What now?', 'Sửa hai lần liền đều hỏng, mã mỗi lúc một rối. Giờ sao?', 0, [
      ['Back to the clean version, then make the bug smaller', 'Trả mã về bản sạch, rồi thu nhỏ lỗi', 'Write down what you have ruled out. The new session starts richer, not emptier.', 'Ghi lại những gì đã loại trừ. Phiên mới bắt đầu với nhiều thứ hơn, chứ không phải ít đi.'],
      ['“Still wrong, repair it”', '“Vẫn sai, sửa đi”', 'the third guess stands on top of two wrong ones.', 'lần đoán thứ ba sẽ đứng trên hai lần sai.'],
      ['Catch the error in the code, so that it no longer reaches the page', 'Bọc lỗi lại trong mã, để nó khỏi hiện ra trang nữa', 'the bug stays, only the message is gone.', 'lỗi còn nguyên, chỉ mất mỗi câu báo.'],
      ['Wait until tomorrow, the model will be better', 'Để mai, mô hình sẽ khá hơn', 'a break is a good idea, but the bug does not read calendars.', 'nghỉ một lát thì nên, nhưng lỗi đâu có xem lịch.'],
    ]),
    cau('You ask the AI to polish your pull request text. It adds “all edge cases have been thoroughly tested”. You wrote two tests. What do you do?', 'Bạn nhờ AI trau chuốt mô tả PR. Nó thêm “mọi trường hợp biên đã được kiểm thử kỹ lưỡng”. Bạn mới viết hai bài test. Làm gì?', 3, [
      ['Leave it, it sounds professional', 'Để nguyên, nghe chuyên nghiệp', 'the first reviewer who asks “which ones?” ends that.', 'chỉ cần người duyệt hỏi “những ca nào?” là lộ.'],
      ['Write ten more tests tonight so that it becomes true', 'Tối nay viết thêm mười bài cho nó thành thật', 'tests are written for risks, not for a sentence.', 'viết test vì rủi ro, không phải vì một câu văn.'],
      ['Delete the whole text', 'Xoá cả đoạn', 'the rest may be fine and saves the reviewer time.', 'phần còn lại có thể tốt, và đỡ công người duyệt.'],
      ['Replace it with “added 2 tests for text instead of numbers”', 'Thay bằng “added 2 tests for text instead of numbers”', 'Short, true, and easy to check.', 'Ngắn, thật, và dễ kiểm.'],
    ]),
    cau('A library page says a function is “deprecated”. What does that mean for you today?', 'Trang tài liệu ghi một hàm là “deprecated”. Với bạn hôm nay, điều đó nghĩa là gì?', 1, [
      ['It is gone, your code will not run', 'Nó mất rồi, mã của bạn sẽ không chạy', 'that would be “removed”.', 'cái đó là “removed”.'],
      ['It still works, but plan the change to the new way', 'Vẫn chạy, nhưng tính chuyện chuyển sang cách mới', 'And do not use it in new code. The page usually names what replaces it.', 'Và mã mới thì đừng dùng nữa. Trang đó thường ghi luôn thứ thay thế.'],
      ['It is slow', 'Nó chạy chậm', 'the word says nothing about speed.', 'chữ này không nói gì về tốc độ.'],
      ['It is dangerous, remove it tonight', 'Nó nguy hiểm, tối nay phải gỡ', 'sometimes there is a security reason, but the page then says so.', 'có khi là vì bảo mật thật, nhưng lúc đó trang sẽ nói rõ.'],
    ]),
  ],
})] };

export const q4 = { lessons: [baiQuiz({
  ch: 4, slug: 'ai-4-5-quiz', en: 'when nobody is watching the screen', vi: 'khi không ai ngồi nhìn màn hình',
  moTa: 'Tám tình huống của chương 4: gọi agent từ script, bốn cửa trước khi nhận, kết quả máy kiểm được, và dừng gọn khi hết hạn mức.',
  danEN: 'Agents in scripts and in CI. Nobody can press Esc there, so the script has to be careful for you.',
  danVI: 'Agent chạy trong script và CI. Ở đó không ai bấm Esc được, nên script phải cẩn thận thay bạn.',
  tuEN: ['I know which tasks belong in a script and which in the chat.', 'I check exit code, readable JSON and <code>is_error</code>.', 'I ask for a patch, not for a story about a patch.', 'I can stop at the limit without losing my evening.'],
  tuVI: ['Mình biết việc nào hợp script, việc nào hợp chat.', 'Mình kiểm mã thoát, JSON đọc được và <code>is_error</code>.', 'Mình đòi bản vá, không đòi bài văn kể về bản vá.', 'Mình dừng được khi chạm hạn mức mà không mất buổi tối.'],
  cau: [
    cau('You want a list of all exported functions of 30 files. What is the best tool?', 'Bạn cần danh sách mọi hàm được export trong 30 tệp. Dùng gì hợp nhất?', 1, [
      ['An agent in a loop, with a new session for every file', 'Agent chạy trong vòng lặp, mỗi tệp mở một phiên mới', 'it works, but costs money for something that has an exact answer.', 'được, nhưng tốn tiền cho một việc có đáp án chính xác.'],
      ['A search for <code>export</code>', 'Lệnh tìm chữ <code>export</code>', 'What a rule can find, a rule should find.', 'Cái gì luật tìm được thì để luật tìm.'],
      ['One long chat with all 30 files', 'Một cuộc chat dài với cả 30 tệp', 'the later answers get worse, and you still have to check them.', 'càng về sau trả lời càng kém, mà vẫn phải kiểm lại.'],
      ['By hand', 'Làm tay', 'thirty files, and next week again.', 'ba mươi tệp, mà tuần sau lại làm nữa.'],
    ]),
    cau('The JSON says <code>"subtype": "success"</code>. When may the script use the result?', 'JSON ghi <code>"subtype": "success"</code>. Lúc nào script được dùng kết quả?', 0, [
      ['When the exit code is 0 and <code>is_error</code> is false as well', 'Khi mã thoát cũng là 0 và <code>is_error</code> là false', 'An error of the service can arrive together with the word success.', 'Lỗi của dịch vụ có thể đi kèm chữ success.'],
      ['At once, success is success', 'Dùng ngay, success là success', 'the word describes the run, not the content.', 'chữ đó nói về lượt chạy, không nói về nội dung.'],
      ['When the answer is longer than 100 characters, so not just an error', 'Khi câu trả lời dài hơn 100 ký tự, tức không phải câu báo lỗi', 'error messages can be long, too.', 'thông báo lỗi cũng dài được.'],
      ['When it says the same thing twice', 'Khi chạy hai lần ra giống nhau', 'an error repeats very reliably.', 'lỗi thì lặp lại đều đặn lắm.'],
    ]),
    cau('An agent runs at night and reports “tests are green”. What does your script do?', 'Agent chạy đêm, báo “test xanh rồi”. Script của bạn làm gì?', 3, [
      ['It commits the changes and sends you the report for the morning', 'Commit luôn, rồi gửi báo cáo để sáng bạn đọc', 'a report is a claim. At night nobody reads between the lines.', 'báo cáo là một lời khẳng định. Đêm hôm đâu có ai đọc kỹ.'],
      ['It asks the agent whether it is sure', 'Hỏi lại agent có chắc không', 'yes is a cheap answer.', 'trả lời “có” thì dễ quá mà.'],
      ['It looks for the word “green” in the text', 'Tìm chữ “xanh” trong câu trả lời', '“not green yet” contains it as well.', '“chưa xanh” cũng có chữ đó.'],
      ['It runs the tests itself, on the files as they are now', 'Tự chạy test, trên đúng những tệp hiện có', 'And before that it looks which files were changed.', 'Và trước đó nó xem những tệp nào đã bị đổi.'],
    ]),
    cau('Your first agent in GitHub Actions. Which task do you give it?', 'Agent đầu tiên của bạn trong GitHub Actions. Giao việc gì?', 2, [
      ['Repair failing tests and push', 'Sửa test đỏ rồi push', 'the most power for the least experience.', 'trao nhiều quyền nhất vào lúc ít kinh nghiệm nhất.'],
      ['Merge pull requests that look good', 'Gộp những PR trông ổn', 'a person has to answer for that.', 'việc đó phải có người chịu trách nhiệm.'],
      ['Write the description of a pull request, with read-only rights', 'Viết mô tả cho pull request, chỉ có quyền đọc', 'The worst case is a bad text. The code cannot change.', 'Tệ nhất là một đoạn mô tả dở. Mã thì không đổi được.'],
      ['Everything, but only on Fridays', 'Mọi việc, nhưng chỉ vào thứ sáu', 'please not on a Friday.', 'thứ sáu thì càng xin đừng.'],
    ]),
    cau('The agent cannot write to your files. You need its change. What do you ask for?', 'Agent không ghi được vào tệp của bạn. Bạn cần thay đổi của nó. Đòi gì?', 0, [
      ['A patch that <code>git apply --check</code> can judge', 'Một bản vá để <code>git apply --check</code> chấm được', 'If the file is not what the agent believed, you know it before anything is changed.', 'Tệp không giống như nó tưởng là biết ngay, trước khi có gì bị đổi.'],
      ['The new function as text', 'Hàm mới dạng chữ', 'on the way from the chat to the file, lines get lost.', 'từ khung chat sang tệp là chỗ hay rơi dòng.'],
      ['A description of what to change', 'Mô tả cần đổi những gì', 'then you do the work and carry the mistakes.', 'thế thì bạn làm, và bạn gánh luôn lỗi.'],
      ['A picture of the code', 'Ảnh chụp đoạn mã', 'nothing can be checked or copied from a picture.', 'từ ảnh thì chẳng kiểm được, cũng chẳng chép được.'],
    ]),
    cau('A review comes back as JSON and fits your schema perfectly. What do you know?', 'Bản soát mã trả về dạng JSON, khớp schema hoàn toàn. Bạn biết được gì?', 3, [
      ['That the findings are right', 'Các phát hiện đều đúng', 'an invented finding has perfect fields, too.', 'phát hiện bịa thì các trường vẫn đẹp như thường.'],
      ['That nothing was forgotten', 'Không sót gì', 'a schema does not see what is missing.', 'schema đâu thấy được thứ còn thiếu.'],
      ['Nothing at all', 'Chẳng biết gì', 'a script can read it now. That is worth something.', 'giờ script đọc được nó rồi. Thế cũng đáng giá đấy.'],
      ['Only that the shape is right', 'Chỉ biết là hình dạng đúng', 'Ask for the exact text of the line. A made-up finding cannot show it.', 'Đòi nguyên văn dòng đó. Phát hiện bịa thì không đưa ra được.'],
    ]),
    cau('You write only “ok, go on” in message 40. Why does it cost more than message 1?', 'Tin nhắn thứ 40 bạn chỉ gõ “ok, làm tiếp”. Sao lại tốn hơn tin đầu tiên?', 1, [
      ['Short messages are more expensive', 'Tin ngắn thì đắt hơn', 'the length of your line hardly matters.', 'câu của bạn dài hay ngắn gần như không đáng kể.'],
      ['The whole conversation so far is sent along again', 'Cả cuộc trò chuyện từ đầu được gửi kèm lại', 'The model remembers nothing between two messages, so the tool resends it.', 'Giữa hai tin, mô hình không nhớ gì, nên công cụ phải gửi lại.'],
      ['The model needs more effort after so many questions in a row', 'Bị hỏi nhiều câu liền, mô hình phải gắng sức hơn', 'a nice thought, but no.', 'nghĩ thế cũng dễ thương, nhưng không phải.'],
      ['The price rises during the day', 'Giá tăng dần trong ngày', 'the amount of text rises, not the price.', 'cái tăng là lượng chữ, không phải giá.'],
    ]),
    cau('11 p.m., your limit is reached, the code is half done. What do you do first?', '11 giờ đêm, chạm hạn mức, mã đang dở. Làm gì trước?', 2, [
      ['Make a second account', 'Tạo thêm tài khoản', 'most providers do not allow it, and your problem is a missing note, not a missing account.', 'đa số hãng không cho phép, mà thứ bạn thiếu là tờ ghi chú, không phải tài khoản.'],
      ['Throw the half away, sleep, and start again with a fresh limit tomorrow', 'Bỏ phần dở đi, mai có hạn mức mới thì làm lại từ đầu', 'your files are safe on the disk. Only the thread of the talk is gone.', 'tệp vẫn nằm yên trên ổ đĩa. Chỉ mất mạch trò chuyện thôi.'],
      ['Look at the state, write down what is open, commit as <code>wip:</code>', 'Xem trạng thái, ghi lại phần còn dở, commit <code>wip:</code>', 'Tomorrow you, a friend or another tool can go on from there.', 'Mai bạn, bạn cùng nhóm hay công cụ khác đều làm tiếp được từ đó.'],
      ['Leave everything open and go to bed', 'Để nguyên đó, đi ngủ', 'going to bed is right. Two minutes of notes before that are worth it.', 'đi ngủ là đúng. Nhưng hai phút ghi chú trước đó rất đáng.'],
    ]),
  ],
})] };

export const q5 = { lessons: [baiQuiz({
  ch: 5, slug: 'ai-5-5-quiz', en: 'the order slip', vi: 'tờ phiếu giao việc',
  moTa: 'Tám tình huống của chương 5: phiếu có lệnh kiểm, mẫu tốt và mẫu cũ, skill có bộ thử, và bốn cái bẫy của chữ tiếng Việt.',
  danEN: 'Good requests are not longer, they are checkable. Eight slips, eight decisions.',
  danVI: 'Lời giao tốt không phải là lời giao dài, mà là lời giao kiểm được. Tám tờ phiếu, tám quyết định.',
  tuEN: ['My check command is red before the work starts.', 'I look at an example before I point an agent at it.', 'I know what belongs into memory, into a skill, and into one slip.', 'I test with “đặt”, not only with “abc”.'],
  tuVI: ['Lệnh kiểm của mình phải đỏ trước khi bắt đầu làm.', 'Mình đọc tệp mẫu trước khi chỉ agent vào đó.', 'Mình biết điều gì vào bộ nhớ, điều gì vào skill, điều gì vào một tờ phiếu.', 'Mình thử với chữ “đặt”, không chỉ với “abc”.'],
  cau: [
    cau('Your slip says “check with: <code>npm test</code>”. At the moment <code>npm test</code> is green. What is missing?', 'Phiếu ghi “kiểm bằng: <code>npm test</code>”. Lúc này <code>npm test</code> đang xanh. Thiếu gì?', 2, [
      ['Nothing, green is good', 'Không thiếu, xanh là tốt', 'then the task is already “done” before anybody starts.', 'thế thì chưa ai làm mà việc đã “xong” rồi.'],
      ['The sentence “you are an expert with 20 years of experience”', 'Câu “bạn là chuyên gia 20 năm kinh nghiệm”', 'it tells the agent nothing about your project.', 'câu đó chẳng nói gì về dự án của bạn.'],
      ['A test that is red now and describes the new behaviour', 'Một bài test đang đỏ, mô tả hành vi mới', 'Red before, green after: only then does the colour mean something.', 'Trước đỏ, sau xanh: lúc đó màu sắc mới có nghĩa.'],
      ['A deadline', 'Một cái hạn chót', 'the agent does not get faster from it.', 'có hạn thì agent cũng không nhanh hơn.'],
    ]),
    cau('One test fails after the work: other people can see who booked. What do you write?', 'Làm xong còn một bài test đỏ: người khác xem được ai đã đặt. Bạn nhắn gì?', 3, [
      ['“Still wrong, please repair”', '“Vẫn sai, sửa giúp mình”', 'the agent has to guess what is wrong.', 'agent phải đoán xem sai ở đâu.'],
      ['“Make all tests green”', '“Làm cho mọi test xanh”', 'the shortest way there may be to change the test.', 'đường ngắn nhất tới đó có khi là sửa bài test.'],
      ['“Start again from zero, and read the slip more carefully”', '“Làm lại từ đầu, lần này đọc phiếu cho kỹ hơn nhé”', 'the direction was right, one detail was not.', 'hướng đi đúng rồi, chỉ sai một chi tiết.'],
      ['The rule that was broken, plus the output of the test', 'Luật bị vỡ, kèm kết quả chạy test', '“Rule 2: others see that the time is taken, not by whom. Here is the red line.”', '“Luật 2: người khác biết giờ đó đã kín, không biết ai đặt. Đây là dòng đỏ.”'],
    ]),
    cau('The new route answers <code>{ success: true }</code>. All your other routes answer differently. Where do you look first?', 'Route mới trả <code>{ success: true }</code>. Các route khác của bạn đều trả kiểu khác. Tìm ở đâu trước?', 1, [
      ['In the settings of the agent', 'Trong cài đặt của agent', 'it does not have a favourite answer there.', 'ở đó đâu có mục kiểu trả lời yêu thích.'],
      ['In your repository, for an old file written like that', 'Trong repo, xem có tệp cũ nào viết kiểu đó', 'Agents copy faithfully, also from the file that should have been deleted long ago.', 'Agent chép rất trung thành, kể cả từ cái tệp đáng lẽ xoá từ lâu.'],
      ['In the documentation of Node', 'Trong tài liệu của Node', 'Node does not decide what your answers look like.', 'Node đâu quyết kiểu trả lời của bạn.'],
      ['Nowhere, just rename it', 'Khỏi tìm, đổi tên là xong', 'next week the next route will look like that again.', 'tuần sau route tiếp theo lại y như thế.'],
    ]),
    cau('How many example files do you give for a new page?', 'Làm một trang mới, bạn đưa mấy tệp mẫu?', 0, [
      ['One good one, with “same as” and “different from”', 'Một tệp tốt, kèm “giống chỗ nào” và “khác chỗ nào”', 'The “different” part is also your list for reading the diff.', 'Phần “khác” cũng chính là danh sách để bạn đọc diff.'],
      ['Five, more is safer', 'Năm tệp, nhiều cho chắc', 'they differ in small things, and the agent mixes them.', 'chúng khác nhau lặt vặt, và agent trộn hết vào nhau.'],
      ['None, only the sentence “follow the code that is already there”', 'Không đưa, chỉ dặn một câu “làm theo mã đang có trong dự án”', 'with two styles in the project you have not chosen one.', 'dự án có hai kiểu viết thì bạn vẫn chưa chọn kiểu nào.'],
      ['The newest file, whatever it is', 'Tệp mới nhất, tệp nào cũng được', 'new does not mean that it is a good example.', 'mới chưa chắc đã là mẫu tốt.'],
    ]),
    cau('“Always use pnpm” holds for every task. Where does it belong?', '“Luôn dùng pnpm” đúng với mọi việc. Để ở đâu?', 3, [
      ['In every single slip', 'Ở từng tờ phiếu', 'the one slip where you forget it is the one that goes wrong.', 'đúng tờ bạn quên ghi là tờ sẽ hỏng.'],
      ['In a skill', 'Trong một skill', 'a skill is only read when its task comes up.', 'skill chỉ được đọc khi gặp đúng việc đó.'],
      ['In a comment in the code', 'Trong chú thích của mã', 'nobody reads that file before installing.', 'trước khi cài gói thì ai mở tệp đó ra đọc.'],
      ['In the project memory', 'Trong bộ nhớ dự án', 'It is read at the start of every session.', 'Nó được đọc ở đầu mỗi phiên.'],
    ]),
    cau('You collect old bugs to test your review prompt. Why also one change without any mistake?', 'Bạn gom các lỗi cũ để thử prompt soát mã. Vì sao cần thêm một diff không có lỗi nào?', 1, [
      ['So that the number is round', 'Cho tròn số', 'there is a better reason.', 'có lý do hay hơn.'],
      ['Because a prompt that always shouts would look perfect otherwise', 'Vì không có nó, prompt lúc nào cũng la làng sẽ trông hoàn hảo', 'It finds every bug, and also the ones that do not exist.', 'Nó tìm ra mọi lỗi, cả những lỗi không hề có.'],
      ['So that the agent has one easy success before the hard ones', 'Để agent có một bài dễ lấy đà trước khi gặp mấy bài khó', 'kind of you, but it does not notice.', 'bạn tốt bụng ghê, mà nó không để ý đâu.'],
      ['So that the run is faster', 'Cho chạy nhanh hơn', 'one more change makes it longer.', 'thêm một diff thì chỉ lâu hơn thôi.'],
    ]),
    cau('Searching for “phong” finds “phòng”. Searching for “dat” does not find “đặt”. Which line is missing?', 'Gõ “phong” thì tìm ra “phòng”. Gõ “dat” lại không ra “đặt”. Thiếu dòng nào?', 2, [
      ['One that makes everything lower case', 'Dòng đổi hết sang chữ thường', '“đặt” is already lower case.', '“đặt” vốn đã là chữ thường.'],
      ['One that removes the accents', 'Dòng bỏ dấu', 'it is there, otherwise “phòng” would not be found.', 'dòng đó có rồi, không thì đã chẳng ra “phòng”.'],
      ['One that turns “đ” into “d”', 'Dòng đổi “đ” thành “d”', '“đ” is a letter of its own, not a “d” with an accent.', '“đ” là một chữ cái riêng, không phải “d” thêm dấu.'],
      ['One that makes the search longer', 'Dòng cho tìm lâu hơn', 'time does not change a letter.', 'chờ bao lâu thì chữ cái cũng không đổi.'],
    ]),
    cau('Two rows in the database look exactly the same: “đặt lịch”. The comparison says they are different. What do you check?', 'Hai dòng trong cơ sở dữ liệu nhìn y hệt nhau: “đặt lịch”. So sánh lại bảo khác. Kiểm gì?', 0, [
      ['The length, then NFC and NFD', 'Độ dài, rồi NFC với NFD', '“ặ” can be stored as one sign or as several. Normalise when the text comes in.', '“ặ” có thể lưu thành một mã hoặc nhiều mã. Chuẩn hoá ngay lúc nhận chữ vào.'],
      ['The font', 'Phông chữ', 'a font changes the picture, not the stored text.', 'phông chỉ đổi hình, không đổi chữ được lưu.'],
      ['Whether the database is broken', 'Cơ sở dữ liệu có hỏng không', 'it compares very exactly, that is the point.', 'nó so rất chính xác, vấn đề nằm ở đó.'],
      ['The time zone', 'Múi giờ', 'there is no time in these two words.', 'hai chữ này đâu có giờ giấc gì.'],
    ]),
  ],
})] };
