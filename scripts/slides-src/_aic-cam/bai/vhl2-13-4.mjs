import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 13.4 — Cuộn phim thiếu một cảnh. Số lấy từ: goc/vhl-13-4.vi.txt, thang điểm và câu nối cuối bài.
export const meta={so:'13.4',slug:'13-04-postmortem-bao-ve',web:'vhl-13-4-postmortem-bao-ve',ten:'Postmortem, báo cáo vận hành và bảo vệ dự án',en:'Postmortem, operations report and defending your work',icon:'🎞️',moc:'Bảo vệ quyết định bằng bằng chứng',sau:'Ôn tập · 30 tình huống và câu hỏi',chuong:CH[13],
 bar:[['film','Replay'],['pause','Postmortem'],['file-text','One page'],['coins','Costs'],['list-checks','Score'],['search','Defence'],['shield-check','Credits'],['flag','Your turn']],lienKet:[],
 hoi:['Dừng phát hành thì mất điểm sao?','Một quyết định dừng đúng tiêu chí vẫn có thể đạt điểm tối đa.','Giữ quy tắc viết trước cùng số đo hai nhóm và phép kiểm lại.']};
const F=(x,y,t,col=m.xam,c=56)=>T(x,y,t,{m:col,c,giua:true});
const frame=(x,t,ic,col)=>hop(x,285,500,410,{n:'#282938',r:12})+Array.from({length:7},(_,i)=>[305,637].map(y=>hop(x+22+i*67,y,51,36,{n:'#fff',r:4})).join('')).join('')+bt(ic,x+250,435,140,'#fff')+F(x+250,565,t,'#fff',52)+hop(x+130,720,240,15,{n:col});

them('on', 'Khi hạ màn', [
  '“Cắt đoạn này đi nhé?” Bạn quay phim dừng đúng chỗ mất hình khi cả nhóm xem lại đêm diễn.',
  'Đúng đoạn mình cần xem nhất thì màn hình lại tối thui.',
  'Đến buổi bảo vệ dự án đặt phòng, mình cũng có một đồ thị bị khuyết và một lần phải dừng phát hành.',
  'Ta sẽ giữ đoạn khuyết ấy và dùng phần còn lại để trả lời dự án thành công đến đâu.'],
  bia('The missing\nscene', 'Defend a decision with evidence',bt('film',1460,355,240,TIM)+nv('reviewer/doc',1460,945,395)));

them('doan1', 'Câu nào có thể ký tên', [
  'Người chấm chỉ vào đoạn trống ấy và hỏi bạn dám ghi câu nào trong báo cáo.',
  'Dịch vụ đã ngừng, chẳng ai bị ảnh hưởng hay đồ thị không hiện số liệu ở đoạn này?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chỉ dám ghi là đồ thị bỏ trống đoạn ấy.',
  'Có khi nhật ký vẫn đủ số đo mà đồ thị lại chẳng hiện lên.',
  'Máy quay nghỉ một lát đâu có nghĩa diễn viên được nghỉ theo.'],
  'What can you claim from the graph alone?', cau3(hoiH('video-off'),460,['The service stopped','Nobody was affected','The graph shows a gap'],2,'researcher/nghi'), 1);

them('phim', 'Đừng nối liền hai đầu', [
  'Mình kéo đoạn phim về ngay trước chỗ mất hình rồi dừng ở khung đầu tiên khi có hình trở lại.',
  '{1}Bạn thấy sân khấu hai bên khoảng trống đều sáng, nhưng ở giữa có tắt đèn hay không thì {a}chưa biết.',
  '{2}Với đồ thị cũng vậy, mình đánh dấu đoạn thiếu rồi tìm nhật ký gốc để đối chiếu.',
  'Nối hai đầu bằng một nét thẳng thì tay mình vẽ đẹp thật, còn bằng chứng vẫn thiếu.'],
  'A gap in the recording is evidence too', frame(125,'Before','lightbulb',m.lam)+frame(1295,'After','lightbulb',m.lam)+b(1,md('a',frame(710,'Unknown','circle-help',m.nau)))+b(2,F(960,850,'Look for the raw log',m.luc,66)), 1);

them('lap', 'Chiếu lại một sự cố', [
  'Chọn một sự cố rồi tìm xem điều gì khơi mào, điều gì làm tình hình nặng thêm.',
  '{1}Bản phân tích sau sự cố ấy gọi là {a}postmortem, ngay đầu trang ghi rõ đây là diễn tập, chạy ở đâu và lần nào.',
  '{2}Mình để điều quan sát được cạnh nơi xem bằng chứng, rồi dành chỗ riêng cho cách giải thích và những điều còn nghi ngờ.',
  'Đừng quên ghi việc gì giúp mình phục hồi nhanh hơn và việc gì khiến cả đội phải đợi.'],
  'Label the drill and separate facts from guesses', F(960,270,'Drill   ·   Run and environment',m.nau,60)+b(1,md('a',F(960,425,'Postmortem',TIM,86)))+b(2,bt('eye',485,615,145,m.lam)+F(485,770,'Observed',m.lam,62)+F(485,875,'Where to check',m.xam,50)+bt('message-circle',1435,615,145,m.nau)+F(1435,770,'Inferred',m.nau,62)+F(1435,875,'Other explanations',m.xam,50)), 2);

them('dung', 'Dừng đúng khung hình', [
  'Khi kể vì sao bạn trực lại dừng phát hành, mình dừng phim đúng lúc bạn ấy quyết định.',
  '{1}Đặt bên cạnh là quy tắc đã viết từ trước và số đo hai nhóm ở {a}cùng mức tải lúc ấy.',
  '{2}Cất phần kết đi một lát, bạn còn thấy quyết định đó hợp lý không?',
  'Thay vì trách bạn trực, mình tìm tín hiệu dễ gây hiểu nhầm và phép kiểm còn thiếu.'],
  'What did the operator know at decision time?', truc(260,645,1400,[[0,'Prior rule'],[.5,'Decision'],[1,'Later facts']],{c:54})+bt('pause',960,430,170,m.nau)+b(1,bt('file-text',260,430,165,m.lam)+md('a',F(960,275,'Two versions at the same load',m.lam,60)))+b(2,bt('eye-off',1660,430,175,m.nhat)+F(960,865,'Judge the call without the ending',m.luc,58)), 2);

them('anh', 'Người xem bị ảnh hưởng thế nào', [
  'Chiếu lại từ đầu, lần này mình nhìn từ chỗ ngồi của một sinh viên.',
  '{1}Bạn ấy xem được phòng, nhưng có đặt được không, và nếu đã đặt thì có {a}kiểm lại được không?',
  '{2}Với mỗi việc, mình lần từ lượt gửi tới kết quả, giải thích cả lượt quá hạn, từ chối đúng và lượt bị loại khỏi phép tính.',
  'Người chấm hỏi vì sao chọn ba việc ấy thì mình đã có ba hậu quả cụ thể để kể.'],
  'Trace impact separately for each journey', tt([['Student','user',m.nau],['LabFlow','server',m.lam]],[[1,2,'Find a room',0],[1,2,'Make a booking',1],[1,2,'Check the result',1,{mk:'a'}],[2,1,'Outcome for each attempt',2,{tra:true,m:m.luc}]],{c:54}), 2);

them('sua', 'Đoạn phim cần quay lại', [
  'Đến dòng đề nghị sửa, mình từng viết mỗi câu “cải thiện theo dõi” rồi ngồi nhìn nó, không biết bao giờ được đánh dấu xong.',
  '{1}Thử viết thành một cảnh có thể quay lại, tái hiện tình huống nào, ai phải nhận tin và {a}tin đi mất bao lâu.',
  '{2}Giao một người theo tới cùng, ghi hạn, cách nghiệm thu và chỗ lưu kết quả.',
  'Lần sau mở ra, bạn biết phải bấm đồng hồ ở đâu.'],
  'Turn a vague fix into a test someone can repeat', (()=>{const S=sodo();return S.nut('e',365,465,'Test event',{ic:'clapperboard',w:470,h:280,c:54,m:TIM})+b(1,S.nut('p',1550,465,'Recipient',{loai:'user',w:450,h:280,c:54})+S.day('e','p',{t:'Time delivery',m:m.lam,c:52,mk:'a'}))+b(2,banner(735,175,'clipboard-check','Owner   ·   Due date   ·   Test   ·   Proof',m.luc,{c:60}));})(), 3);

them('cty', 'Một trang cho người quyết định', [
  'Ở công ty, người phụ trách dịch vụ cần quyết định trước buổi mở lịch tiếp theo, đâu có thời gian xem lại cả đêm diễn.',
  '{1}Mình ghi phạm vi, khoảng đo, bản dựng và dữ liệu thử lên đầu một trang.',
  '{2}Cuối trang nêu rủi ro sau những lần thay đổi hoặc quay lại bản cũ, {a}ai quyết việc gì vào ngày nào.',
  'Đoạn nào muốn xem kỹ thì đã có số đo gốc ở phụ lục.'],
  'One page should support the next decision', hop(130,245,960,655,{v:m.lam,n:m.nenLam})+F(610,350,'Operations report',m.lam,66)+b(1,F(610,505,'Scope and period',m.xam,55)+F(610,600,'Build and test data',m.xam,55))+b(2,F(610,720,'Remaining risks',m.nau,52)+md('a',F(610,825,'Decision, owner, date',m.luc,58))+mt(1110,530,1340,530)+bt('files',1550,500,200,m.lam)+F(1550,705,'Raw evidence',m.lam,54)), 3);

them('trang', 'Khoảng giữa trang', [
  'Giữa trang, mình ghi mục tiêu và tỷ lệ đạt của từng việc trong khoảng thời gian đã chọn.',
  '{1}Ví dụ, với một trăm lượt đủ điều kiện, mình hứa làm tốt ít nhất chín mươi lăm lượt.',
  'Vậy trong một trăm lượt ấy, mình được phép hỏng năm lượt.',
  'Đã hỏng ba lượt rồi thì {a}ngân sách lỗi còn lại là hai lượt.',
  '{2}Bên dưới, mình lấy sức phục vụ bền vững trừ tải đỉnh để xem còn dư bao nhiêu.',
  'Nếu dự báo lệch, bạn xem lại giả định trước khi xin thêm máy nhé.'],
  'How much of the error budget is left?',
  F(960,275,'Example: 100 eligible attempts',m.lam,60)+
  b(1,F(960,410,'95% target   ·   5 failures allowed',m.nau,62)+
    md('a',F(960,555,'5 allowed − 3 failed = 2 left',m.luc,76)))+
  b(2,F(960,740,'Sustainable capacity − peak demand = headroom',m.lam,56)+
    F(960,875,'Which assumption missed the mark?',m.nau,54)), 4);

them('doan2', 'Một phép chia không làm được', [
  'Người phụ trách hỏi mỗi lượt đặt thành công tốn bao nhiêu, mà trong kỳ đang xét chẳng có lượt nào thành công.',
  'Bạn ghi là miễn phí, ghi nguyên tổng tiền hay để chi phí mỗi lượt chưa xác định?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình để chưa xác định, vì có tổng tiền mà chẳng có lượt nào để chia.',
  'Ghi là miễn phí nghe rất tiết kiệm, nhưng lại khiến người đọc tưởng cả buổi chạy chẳng tốn gì.'],
  'No successful bookings. What is the unit cost?', cau3(hoiH('coins'),460,['Free','The full bill','Undefined'],2,'tutor/ngac'), 4);

them('gia', 'Tính đúng kỳ', [
  'Khi có lượt thành công, mình lấy khoản đã chi chia cho số lượt đặt thành công {1}trong cùng kỳ, ghi rõ đơn vị tiền.',
  '{2}Mình ghi riêng chi phí ước tính nếu tăng sức phục vụ, kèm căn cứ tính giá và lợi ích mong đợi.',
  'Người chấm hỏi thêm máy có đáng tiền không, bạn chỉ ra điều gì còn chưa chắc và {a}mức cải thiện nào cần đo lại.',
  'Vậy là có cả cách kiểm lời đề nghị chi tiền.'],
  'Use actual spending and successes from one period', F(960,295,'Actual spend in stated currency',m.lam,64)+hop(325,376,1270,8,{n:m.xam})+b(1,F(960,470,'Successful bookings in the same period',m.lam,60))+b(2,bt('coins',300,730,190,m.nau)+F(1100,670,'Extra capacity is an estimate',m.nau,58)+md('a',F(1100,820,'State the expected gain',m.luc,64))), 4);

them('diem', 'Tự chấm năm phần', [
  'Bây giờ bạn ngồi vào ghế người chấm, nhìn lại từ lúc chuẩn bị đến trang báo cáo vừa viết.',
  '{1}Kế hoạch, đỉnh tải, thay đổi, diễn tập và báo cáo, mỗi phần có thể được hai mươi điểm.',
  '{2}Năm phần nhân hai mươi là {a}một trăm điểm, nhưng mình chỉ lấy mức cao nhất có đủ bằng chứng cho từng phần.',
  'Một đoạn cuối thật hay cũng không bù được cảnh chưa quay ở đầu phim.'],
  'Five areas carry equal weight', F(960,285,'Maximum points by area',m.lam,62)+phan(120,425,1680,200,[['Plan',20,m.lam,1],['Peak',20,m.nau,1],['Changes',20,TIM,1],['Drill',20,m.luc,1],['Report',20,m.xam,1]],{c:49})+b(2,md('a',F(960,815,'5 × 20 = 100 points',m.luc,82))), 5);

them('dungban', 'Dừng vẫn có thể đạt tối đa', [
  'Trong phần thay đổi, mình mở lại đoạn dừng phát hành cùng đoạn đổi cấu trúc dữ liệu.',
  '{1}Nếu cả hai có ngưỡng đặt trước và kết quả được kiểm lại, bạn vẫn có thể được {a}hai mươi điểm khi dừng đúng tiêu chí.',
  '{2}Chỉ lần lại được một thay đổi thì còn mười điểm, {3}còn mất dấu cả hai thì không có điểm phần này.',
  'Hoá ra nút dừng cũng có lúc rất đáng bấm.'],
  'A stopped release can still earn full marks', F(960,270,'Change score   ·   prior limits and verified outcomes',m.nau,51)+bieudo([['Both changes',20,'20 points',m.luc,'a'],['One change',10,'10 points',m.nau],['Neither',0,'0 points',m.do]],{x:595,w:865,y:345,cao:590,c:52}), 5);

them('ho', 'Tìm cảnh còn thiếu', [
  'Đến phần diễn tập, mình đặt ba đoạn trên cùng một trang để tìm chỗ thiếu.',
  '{1}Với từng lỗi, mình ghi lúc tạo lỗi, lúc bạn trực nhận ra và kết quả kiểm tra.',
  'Mình ghi cả cách kiểm. Nếu dịch vụ hồi phục, mình ghi giờ xác nhận. Nếu chưa, mình ghi rõ là chưa hồi phục.',
  '{2}Đủ cả ba dòng thời gian thì bạn vẫn có thể đạt điểm tối đa dù một lần chưa cứu được dịch vụ.',
  '{3}Thiếu một biến cố hay một phép kiểm thì còn mười điểm, {a}không bấm giờ thì chẳng được điểm nào.'],
  'A documented failure beats an invented recovery',
  F(960,255,'Primary   ·   Key   ·   Cache',m.lam,54)+
  b(1,truc(350,385,1220,[[0,'Fault injected'],[.5,'Detected'],[1,'Check result']],{c:50})+
    F(960,530,'Record recovery time or note failure',TIM,50))+
  b(2,F(960,655,'3 complete timelines with checks   ·   20 points',m.luc,55))+
  b(3,F(960,775,'Missing an event or check   ·   10 points',m.nau,52)+
    md('a',F(960,895,'No timing   ·   0 points',m.do,56))), 5);

them('hoi', 'Người chấm tua ngược', [
  'Người chấm tua ngược tới câu “em không mất dữ liệu”, rồi hỏi em lấy gì làm bằng chứng.',
  '{1}Mình tìm về lượt ghi cuối đã được xác nhận trước sự cố, đối chiếu với các dòng còn lại {a}sau phục hồi.',
  '{2}Nếu mới kiểm được một mã thì mình chỉ xác nhận cho mã đó và nói còn phải so những gì.',
  'Câu trả lời ngắn đi một chút, nhưng mình giữ được từng chữ.'],
  'Trace a recovery claim back to a booking', truc(330,565,1260,[[0,'Confirmed'],[.5,'Fault'],[1,'Restored']],{c:54})+bt('triangle-alert',960,380,160,m.do)+b(1,bt('bookmark',330,380,150,m.lam)+md('a',bt('database',1590,380,160,m.luc))+mt(1530,740,390,740,'',TIM))+b(2,F(960,875,'One ID proves one case',TIM,63)), 6);

them('thu', 'Hai câu hỏi khó', [
  'Nếu người chấm chuyển sang hỏi chuyện lộ khoá, mình cũng tua lại đúng đoạn cần xem.',
  '{1}Khoá cũ có bị từ chối và người dùng hợp lệ có làm tiếp được với quyền mới không?',
  '{2}Với bộ đệm, mình so tỷ lệ lượt xem được trả lời từ đó và số lượt đọc xuống kho ở {a}hai khoảng tương đương.',
  'Một ảnh chụp cuối buổi khó trả lời cả hai câu ấy.'],
  'Match the evidence to the claim', (()=>{const S=sodo();return S.nut('a',375,440,'Access test',{ic:'key-round',w:510,h:260,c:51,m:TIM})+b(1,S.nut('s',1540,440,'Service',{loai:'app',w:465,h:260,c:58})+S.day('a','s',{t:'Old denied, new allowed',c:46}))+b(2,bt('zap',335,785,160,m.nau)+F(1110,725,'Hit rate and store reads',m.lam,60)+md('a',F(1110,855,'Comparable windows',m.luc,55)));})(), 6);

them('bac', 'Muốn quay lại đoạn nào', [
  'Câu mình thích nhất lúc bảo vệ là nếu được quay lại một đoạn thì em chọn đoạn nào.',
  '{1}Chẳng hạn, bạn nghi lần đổi cấu trúc dữ liệu chỉ nhanh vì bảng thử còn nhỏ.',
  '{2}Bạn sẽ thử lại trong điều kiện nào, đo thời gian bị chặn ra sao và kết quả nào sẽ khiến bạn {a}đổi ý?',
  'Nếu kết quả nào cũng làm mình đúng thì có lẽ mình đang tập phát biểu chứ chưa tập kiểm chứng.'],
  'Choose a test that could overturn your claim', F(960,275,'Was the test table too small?',m.nau,64)+b(1,lo(165,445,480,240,6,6,m.lam,{cot:3})+F(405,780,'Original trial',m.lam))+b(2,lo(1170,390,590,350,30,30,TIM,{cot:6})+mt(685,570,1125,570,'Retest',m.nau,{dy:-85,c:54})+F(1465,815,'Larger table',TIM)+md('a',F(960,910,'Measure blocking time',m.luc,52))), 6);

them('kexau', 'Bản gửi đi', [
  'Trước khi gửi đoạn phim cho người chấm, mình xem lại có gì vô tình lọt vào khung hình.',
  '{1}Chẳng hạn, kẻ xấu có thể dùng thông tin đăng nhập còn đọc được trong ảnh chụp đính kèm báo cáo.',
  '{2}Mình che cả thông tin đăng nhập lẫn {a}mã định danh trên bản chia sẻ, rồi mở chính bản đó để xem lại.',
  'Người chấm cần lần ra quyết định của mình, đâu cần đăng nhập thay mình.'],
  'Redact the evidence before sharing it', frame(145,'Attachment','file-text',m.lam)+b(1,bt('eye',960,440,175,m.do)+F(960,605,'Exposed ID',m.do,48))+b(2,frame(1275,'Redacted','shield-check',m.luc)+md('a',F(960,860,'Hide credentials and identifiers',m.luc,62))), 7);

them('cong', 'Phần ghi công', [
  'Cuối phim có phần ghi công, còn cuối hồ sơ mình ghi công cụ nào đã giúp việc gì.',
  '{1}Nếu nhờ AI đề xuất một thay đổi, bạn kể rõ đã hỏi gì và nhận lại đề nghị nào.',
  '{2}Phần mình muốn nghe nhất là bạn đã tự kiểm ra sao, {a}bằng chứng nào khiến bạn nhận hoặc bỏ đề nghị ấy.',
  'Phần chưa làm được và điều còn nghi ngờ cũng có chỗ ở đây.'],
  'Show how you checked a suggested change', tt([['You','user',m.lam],['AI','message-circle',TIM],['Test','search',m.luc]],[[1,2,'Specific task',1],[2,1,'Suggestion',1,{tra:true}],[1,3,'Independent check',2],[3,1,'Evidence for the decision',2,{tra:true,m:m.luc,mk:'a'}]],{c:50}), 7);

them('pv', 'Phỏng vấn', [
  '“Em đo được đỉnh tải này rồi. Khi mở lịch thật, mình phục vụ được bao nhiêu người?”',
  '{1}Em mới đo lượt gọi mỗi giây trong {a}buổi thử cục bộ. Em còn phải kiểm lại dự báo và sức phục vụ ở nơi định dùng.',
  'Em sẽ ghi rõ giới hạn của lần thử ấy.',
  '{2}Một sinh viên có thể gửi nhiều yêu cầu. Em cần biết mỗi bạn gửi bao nhiêu lượt trước khi ước tính số người.'],
  '“How many real users can you support?”', pvH('users','Report local requests per second','“One request means one user”',{c:53}), 8);

them('bt', 'Ba dòng mang về', [
  'Bạn thử viết ba dòng cho hồ sơ xin việc rồi nhờ một người chọn bất kỳ dòng nào để hỏi lại.',
  'Dòng đầu ghi tải đo được, nơi thử và khoảng theo dõi.',
  'Dòng thứ hai kể một quyết định cùng tiêu chí và kết quả, còn dòng cuối ghi lúc phát hiện, lúc phục hồi và cách kiểm.',
  'Nếu chưa xong, kể việc tiếp theo và ghi rõ phần nào là mô phỏng nhé.'],
  'Write three claims you can defend', viec('Link each CV line to evidence',['Measured load, setting and period','Decision, criteria and result','Detection and recovery or next step'],'coder/viet'), 8);

them('tom', 'Hạ màn', [
  'Giờ mình trả lời được câu hỏi có nên cắt đoạn mất hình rồi.',
  '{1}Giữ phần chưa biết, {2}đánh giá quyết định dựa trên thông tin lúc ấy và {3}giao từng việc sửa cho người sẽ kiểm đến cùng.',
  '{4}Khi bảo vệ, chỉ cần nói điều mình có thể mở ra cho người khác xem lại.',
  'Hạ màn rồi, bạn thử đổi ghế với người chấm qua ba mươi tình huống và câu hỏi tiếp theo nhé.'],
  'What survives a replay?', tom4([['film','Gaps','Mark unknowns',m.nau,m.nenCam],['pause','Decisions','What was known?',m.lam,m.nenLam],['user','Actions','Owner and test',m.luc,m.nenLuc],['search','Defence','Show the source',m.do,m.nenDo]],'coder/mung','Next: 30 scenarios').replaceAll('font-size="38"','font-size="44"'), 8);
