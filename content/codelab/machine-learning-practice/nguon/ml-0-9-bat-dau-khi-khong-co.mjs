import { modun, doc, viet, de } from './_ml.mjs';

export default modun('ml-0-9-bat-dau-khi-khong-co',
  doc('A silent coin checker|Máy soi xu im lặng',
    'A coin machine meets 2 fake coins among 40. One program never warns anyone. The other program warns about 4 coins and catches one fake.|Máy đếm xu gặp 2 đồng giả trong 40 đồng. Một chương trình không bao giờ báo. Chương trình kia báo 4 đồng và bắt được 1 đồng giả.',
    `fake = [1, 1] + [0]*38
silent = [0]*40
trained = [1, 0] + [1]*3 + [0]*35
def accuracy(guess):
    return sum(a == b for a, b in zip(fake, guess))/len(fake)
def caught(guess):
    return sum(a == b == 1 for a, b in zip(fake, guess))`,
    ['accuracy(silent)','accuracy(trained)','(caught(silent), caught(trained))'],['0.95','0.9','(0, 1)'],
    [['Silence is still right for every real coin.|Im lặng vẫn đúng với mọi đồng thật.',0,'0.0'],['A genuine coin flagged by mistake does not count as caught.|Báo nhầm đồng thật thì chưa tính là bắt được đồng giả.',2,'(0, 4)']],
    'Count the fake coins and the genuine coins separately.|Bạn đếm riêng đồng giả và đồng thật.',
    'The silent program wins on accuracy and catches nothing. A shop that only reads accuracy would pick the wrong one. Report how many fakes are caught and how many false alarms a clerk must check.|Chương trình im lặng thắng về tỷ lệ đúng mà không bắt được đồng nào. Cửa hàng chỉ nhìn tỷ lệ đúng sẽ chọn nhầm. Báo cáo cần có số xu giả bắt được và số lần báo nhầm mà nhân viên phải kiểm lại.'),
  viet('Does the tea garden need a model?|Đồi chè có cần mô hình không?',
    'A tea garden already follows a written rule for picking day. A new model promises to do better. The owner accepts the extra upkeep only when the model removes enough mistakes.|Đồi chè đã có luật viết sẵn để chọn ngày hái. Mô hình mới hứa sẽ chọn tốt hơn. Chủ vườn chỉ nhận thêm công bảo trì khi mô hình bớt được đủ nhiều lỗi.',
    `rows is a list of (rule answer, model answer, truth), each 0 or 1. least is a positive integer.
A mistake is an answer that differs from the truth. Choose 'model' only when the rule has at least least more mistakes than the model. Otherwise choose 'rule'.
Return (choice, rule mistakes, model mistakes) as a string and two ints. An empty list gives ('rule', 0, 0).|rows là danh sách bộ ba (luật trả lời, mô hình trả lời, sự thật), mỗi giá trị là 0 hoặc 1. least là số nguyên dương.
Câu trả lời khác sự thật là một lỗi. Chỉ chọn 'model' khi số lỗi của luật nhiều hơn số lỗi của mô hình ít nhất least lỗi. Còn lại chọn 'rule'.
Trả tuple (lựa chọn, số lỗi của luật, số lỗi của mô hình) gồm 1 chuỗi và 2 int. Danh sách rỗng trả ('rule', 0, 0).`,
    'rule_or_model(rows, least)', `rule = sum(r != t for r, m, t in rows)
model = sum(m != t for r, m, t in rows)
return ('model' if rule-model >= least else 'rule'), rule, model`,
    [['[(1,1,1),(0,1,1),(1,0,0),(0,0,1)], 2',"('model', 3, 1)"],['[(1,1,1),(0,1,1),(1,0,0),(0,0,1)], 3',"('rule', 3, 1)"],['[(1,0,1),(0,0,0)], 1',"('rule', 0, 1)"],['[(0,1,1),(0,0,0)], 1',"('model', 1, 0)"],['[], 1',"('rule', 0, 0)"]],
    [['A gain equal to the limit is enough.|Bớt đúng bằng mức yêu cầu là đủ.','>= least','> least'],['Subtract the model’s mistakes from the rule’s.|Bạn lấy lỗi của luật trừ lỗi của mô hình.','rule-model','abs(model-rule)'],['Ignoring the required gain accepts tiny wins.|Bỏ qua mức yêu cầu thì thắng rất ít cũng nhận.','>= least','> 0']],
    `wrong = [0, 0]
for *answers, truth in rows:
    for i in (0, 1):
        if answers[i] != truth:
            wrong[i] += 1
choice = 'rule'
if wrong[0] >= wrong[1] + least:
    choice = 'model'
return choice, wrong[0], wrong[1]`,
    'Compare each answer with the truth on the same day.|Bạn so từng câu trả lời với sự thật của đúng ngày đó.',
    'The model removes two mistakes, so it passes a limit of two and fails a limit of three. Four days are far too few to decide. Collect a full season of new days before the garden depends on the model.|Mô hình bớt được 2 lỗi nên đạt mức yêu cầu 2 và trượt mức yêu cầu 3. Bốn ngày là quá ít để quyết định. Vườn nên ghi đủ một mùa ngày mới rồi mới dựa vào mô hình.',de),
  viet('Who opened the sealed box?|Ai đã mở hộp niêm phong?',
    'A cheese cellar keeps a sealed set of wheels to judge its model once. The final report looks great, so the owner asks to see the work log.|Hầm ủ phô mai giữ riêng một nhóm bánh niêm phong để chấm mô hình đúng một lần. Báo cáo cuối rất đẹp nên chủ hầm xin xem nhật ký làm việc.',
    `log is a list of steps in the order they happened. Each step is 'fit', 'tune' or 'test'.
Return (first test, later changes, clean). first test is the position of the first 'test' counting from 1, or None when there is none. later changes is the number of 'fit' or 'tune' steps after that first 'test', or 0 when there is no 'test'.
clean is True only when 'test' appears exactly once and is the last step.|log là danh sách các bước theo đúng thứ tự đã làm. Mỗi bước là 'fit', 'tune' hoặc 'test'.
Trả tuple (vị trí mở đầu tiên, số lần sửa sau đó, sạch). Vị trí mở đầu tiên là vị trí của 'test' đầu tiên, đếm từ 1, không có 'test' thì là None. Số lần sửa sau đó là số bước 'fit' hoặc 'tune' đứng sau 'test' đầu tiên, không có 'test' thì là 0.
Cờ sạch chỉ là True khi 'test' xuất hiện đúng 1 lần và là bước cuối cùng.`,
    'seal(log)', `if 'test' not in log:
    return None, 0, False
first = log.index('test')
later = sum(step != 'test' for step in log[first+1:])
return first+1, later, log.count('test') == 1 and log[-1] == 'test'`,
    [["['fit','test','tune','fit','test']",'(2, 2, False)'],["['fit','tune','test']",'(3, 0, True)'],["['fit','test','test']",'(2, 0, False)'],["['test','fit']",'(1, 1, False)'],["['fit','tune']",'(None, 0, False)'],['[]','(None, 0, False)']],
    [['Opening the box twice is not clean.|Mở hộp 2 lần thì không còn sạch.',"log.count('test') == 1 and log[-1] == 'test'","log[-1] == 'test'"],['Positions here start at 1.|Vị trí ở đây đếm từ 1.','first+1, later','first, later'],['Another look at the box is not a change to the model.|Mở hộp thêm lần nữa thì chưa phải một lần sửa mô hình.',"step != 'test' for step","True for step"]],
    `opened = [i for i, step in enumerate(log, 1) if step == 'test']
if not opened:
    return (None, 0, False)
edits = [i for i, step in enumerate(log, 1) if step in ('fit', 'tune') and i > opened[0]]
return (opened[0], len(edits), opened == [len(log)])`,
    'Find the first opening before counting anything else.|Bạn tìm lần mở đầu tiên trước khi đếm các bước khác.',
    'The team opened the box at step 2, then changed the model twice. The second score has been tuned to those wheels. The cellar needs a fresh sealed set before it trusts any number in the report.|Đội mở hộp ở bước 2 rồi còn sửa mô hình 2 lần. Điểm lần sau đã được chỉnh theo chính các bánh đó. Hầm cần một nhóm niêm phong mới trước khi tin con số nào trong báo cáo.',de)
);
