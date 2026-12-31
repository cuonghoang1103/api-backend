import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 13.1 — Nghe từ hàng cuối. Số lấy từ: goc/vhl-13-1.vi.txt, bộ tạo tải và mẫu kế hoạch.
export const meta = {so:'13.1',slug:'13-01-chuan-bi',web:'vhl-13-1-chuan-bi',ten:'Chuẩn bị: SLO, bảng theo dõi, runbook và kế hoạch năng lực cho ngày mở đăng ký', en:'Preparation: SLOs, dashboards, runbooks and a capacity plan for registration day',icon:'🎙️',moc:'Tổng duyệt trước giờ mở lịch',sau:'13.2 · Chạy giờ cao điểm',chuong:CH[13],
  bar:[['ear','Sound check'],['target','Promises'],['timer','Baseline'],['gauge','Headroom'],['monitor','Dashboard'],['book-open','Runbooks'],['shield-check','Private data'],['flag','Your turn']],lienKet:[],
  hoi:['Bảng toàn màu xanh, sao vẫn chưa mở lịch?','Có thể bảng thiếu hẳn phút đông nhất.','Đếm từ lúc gửi rồi thử bỏ một phút xem bảng có phát hiện không.']};
const label=(x,y,t,color=m.xam,c=56)=>T(x,y,t,{c,m:color,giua:true});
const wave=(x,y,col)=>[65,120,220,105,160,260,130,70].map((h,i)=>hop(x+i*38,y-h/2,22,h,{n:col,r:11})).join('');

them('on', 'Hàng ghế cuối', [
  'Mình ngồi ở hàng ghế cuối, giơ tay xin bạn phụ trách âm thanh thử tiếng lại một lần nữa.',
  'Bạn ấy hỏi mình mất tiếng từ chữ nào. Khổ quá, mình chỉ thấy bạn ấy mấp máy môi.',
  'Đến giờ mở lịch phòng của LabFlow, mình cũng muốn biết sinh viên đã làm được đến bước nào.',
  'Cùng chuẩn bị một buổi tổng duyệt để bạn trực tìm ra bước hỏng trước khi điện thoại reo nhé.'],
  bia('Can you\nhear me?', 'A rehearsal for registration day',bt('mic',1440,355,240,m.cam)+nv('tutor/ngac',1440,945,390)));

them('nghe', 'Đọc lại câu vừa nghe', [
  'Ngay trước mặt bạn kỹ thuật, đèn trên bàn chỉnh âm vẫn nhảy theo từng tiếng nói.',
  '{1}Mình nhờ bạn ấy đọc tên một phòng rồi chờ mình ở cuối hội trường {a}nhắc lại đúng tên ấy.',
  '{2}Bây giờ ta kiểm được cả chuyện tiếng có tới nơi và chuyện mình có nghe nhầm phòng hay không.',
  'Cái đèn nãy giờ vẫn làm tốt việc của nó, chỉ có mình hỏi nhầm chỗ.'],
  'A moving meter proves very little', bt('mic',320,440,210,m.lam)+label(320,640,'On stage')+wave(810,440,m.cam)+label(960,640,'Signal at desk')+b(1,bt('ear',1580,440,210,m.luc)+label(1580,640,'Back row')+mt(1510,775,420,775,'',m.luc)+md('a',label(960,870,'Repeat the room name',m.luc)))+b(2,bt('check',310,775,115,m.luc)), 1);

them('san', 'Tập trên bản riêng', [
  'Để tập mà không lấy mất phòng của ai, bạn dùng bản riêng với phòng và sinh viên giả.',
  'Chưa có LabFlow thì bạn dùng chương trình mô phỏng của chương này. {1}Mình gọi nó là bãi tập. Bạn hỏi thử một phòng có bao nhiêu lượt đặt.',
  'Rồi bạn đặt thử và {a}kiểm tra lại bằng chính mã đặt ấy.',
  '{2}Trong lần thử nhanh, kho trống lúc đầu có thêm một dòng sau lượt đặt.',
  'Lần sau mở lại bãi tập, bạn sẽ bắt đầu từ kho trống như cũ.'],
  'Test all three steps with fake bookings', tt([['Student','user',m.nau],['Practice service','server',m.lam]],[[1,2,'Count bookings for one room',1],[1,2,'Book a room',1],[1,2,'Check the same ID',1,{mk:'a'}],[2,1,'One stored row',2,{tra:true,m:m.luc}]],{c:54,bw:600}), 1);

them('doan1', 'Lượt nào biến mất', [
  'Lúc tổng duyệt có bạn bấm đặt phòng mà chẳng nhận được câu trả lời nào.',
  'Muốn biết có bao nhiêu lượt đã thử, bạn đếm dòng báo thành công, lượt gửi ở phía sinh viên hay lượt tới máy chủ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình đếm từ lúc gửi, vì ngay cả máy chủ ghi chép rất chăm cũng không thấy lượt chưa tới nơi.',
  'Chỉ đếm thành công thì còn mất luôn những lần máy trả lời lỗi.'],
  'Where do we start counting attempts?', cau3(hoiH('list-ordered'),460,['Successful replies','Attempts sent by students','Requests at the server'],1,'reviewer/nghi'), 2);

them('mau', 'Giữ dấu lượt gửi', [
  'Mình so nhật ký bên gửi với nhật ký máy chủ để tìm chỗ mất dấu.',
  '{1}Có lượt đi được nửa đường, có lượt tới máy chủ rồi mà {a}phía sinh viên chưa nhận được kết quả.',
  '{2}Trước khi tính tỷ lệ, bạn ghi rõ lượt nào đủ điều kiện và vì sao loại những lượt khác.',
  'Nếu phòng thật sự đã hết thì câu trả lời nào mới là đúng với bạn ấy?'],
  'Trace missing replies before filtering', (()=>{const S=sodo();return S.nut('c',345,470,'Client',{loai:'user',w:460,h:300,c:64})+S.nut('s',1575,470,'Server',{loai:'app',w:460,h:300,c:64})+b(1,mt(600,385,920,385,'Sent',m.do,{dy:-65,c:52})+bt('x',985,385,90,m.do)+mt(1320,550,1050,550,'',m.nau)+md('a',label(960,660,'Missing reply',m.nau)))+b(2,banner(755,160,'list-checks','Document every exclusion',m.lam,{c:66}));})(), 2);

them('loihua', 'Viết lời hứa', [
  'Với từng việc xem, đặt và kiểm tra, mình viết riêng thế nào là đúng và chờ bao lâu thì quá hạn.',
  '{1}Lấy số lượt tốt chia cho số lượt đủ điều kiện, bạn biết tỷ lệ mình thực sự đạt được.',
  '{2}Còn mức bạn muốn giữ trong một khoảng thời gian đã chọn là {a}SLO.',
  'Mình chốt cả cách tính câu trả lời mơ hồ từ bây giờ, lúc chưa biết điểm.'],
  'Give each journey its own target', label(960,275,'List     ·     Book     ·     Check',m.lam,68)+b(1,label(345,525,'SLI  =',m.nau,82)+label(1140,430,'Correct and on time',m.luc,64)+hop(560,515,1160,8,{n:m.xam})+label(1140,610,'Eligible attempts',m.xam,64))+b(2,banner(755,160,'target','SLO   ·   target and time window',m.lam,{c:62,mk:'a'})), 2);

them('nhip', 'Một giây thử tiếng', [
  'Giờ mình cho cả ba việc chạy cùng nhau để đo lúc còn vắng, gọi là đo đường nền.',
  '{1}Trong phút đầu, bãi tập lên lịch bốn lượt xem phòng mỗi giây.',
  '{2}Cứ bốn lượt xem lại có một lượt đặt, rồi mỗi giây thêm một lượt kiểm tra.',
  '{3}Cộng lại thành {a}sáu lượt dự định gửi trong một giây, dù lúc đó chưa ai biết máy trả lời kịp mấy lượt.'],
  'The baseline schedules six calls per second', label(960,290,'One second of planned traffic',m.nau,66)+phan(130,425,1660,205,[['4 lookups',4,m.lam,1],['1 book',1,m.luc,2],['1 check',1,TIM,2]],{c:52})+b(3,md('a',label(960,825,'4 + 1 + 1 = 6 calls',m.luc,86))), 3);

them('phut', 'Một phút có bao nhiêu lượt tốt', [
  'Mình giữ nhịp đó suốt một phút, tức là sáu mươi giây.',
  '{1}Sáu nhân sáu mươi ra {a}ba trăm sáu mươi lượt theo lịch, đúng bằng số lượt ghi được trong lần chạy của bài lab.',
  '{2}Nhưng trong số ấy có tính cả những lượt hỏng, nên bạn còn phải đếm lượt hoàn tất và lượt đạt lời hứa.',
  'Đọc đủ lời thoại đâu có nghĩa hàng cuối nghe đủ cả bài.'],
  'Scheduled calls and good results are different', dongho(465,525,255,1,'60 s',m.lam,{p:'Baseline',c:94,cp:58})+b(1,label(1280,340,'6 calls/s × 60 s',m.xam,66)+md('a',label(1280,530,'360 planned',m.lam,86)))+b(2,label(1280,740,'Completed?     Good?',m.nau,58)+label(1280,860,'Count separately',m.luc,56)), 3);

them('thu', 'Ai nói trước', [
  'Có một chỗ trong bài tập mà mình suýt tính oan cho hệ thống.',
  '{1}Khác với lần thử nhanh, khi chạy nhiều lượt cùng lúc, chương trình có thể hỏi lại {a}trước khi việc đặt phòng hoàn tất.',
  '{2}Nếu lúc ấy chưa thấy phòng, bạn chưa thể kết luận rằng lượt đã xác nhận bị mất.',
  'Muốn thử đúng lời hứa ấy thì chờ báo đặt xong rồi mới đọc lại cùng mã nhé.'],
  'A check can race the booking', tt([['Driver','send',m.lam],['Service','server',m.nau]],[[1,2,'Book',0],[1,2,'Early check?',1,{m:m.do,mk:'a'}],[2,1,'Booking confirmed',2,{tra:true,m:m.luc}],[1,2,'Check after confirmation',2,{m:m.luc}]],{c:52}), 3);

them('du', 'Khi cả hội trường cùng lên tiếng', [
  'Giờ thử cho cả hội trường cùng đọc một câu thay vì lần lượt từng hàng.',
  '{1}Lúc mở lịch cũng vậy, lấy số người hoạt động nhân số lượt mỗi người rồi chia cho số giây trong khoảng đang xét.',
  '{2}Tính riêng lúc vắng, lúc mở và lúc đông nhất, cộng thêm lượt thử lại nếu còn thiếu.',
  'Khoảng càng dài càng dễ che mất {a}đoạn dồn ngắn nhất.'],
  'A short rush can erase the spare capacity', label(960,270,'Quiet     ·     Opening     ·     Peak',m.lam,60)+b(1,label(960,440,'Users × calls per user / seconds',m.nau,74))+truc(200,815,1500,[],{c:46})+b(2,'<path d="M200 785 H720 L810 735 L865 535 L930 770 H1700" fill="none" stroke="#336791" stroke-width="13"/>'+md('a',label(1250,615,'Short burst',m.do,62))+label(960,900,'Include retries once',m.xam,50)), 4);

them('suc', 'Vặn tới đâu thì rè', [
  'Bạn kỹ thuật vặn tiếng lên dần, đến lúc hàng cuối nghe rè thì dù núm còn xoay được, mình cũng chẳng dùng mức ấy.',
  '{1}Sức phục vụ bền vững là mức tải giữ được {a}cả ba lời hứa trong lần thử.',
  '{2}Trừ đi tốc độ dự báo, phần còn lại cho biết mình còn dư bao nhiêu lượt mỗi giây.',
  'Nếu chưa thử tới mức đó thì ghi rõ đây mới là dự đoán.'],
  'Capacity ends where a promise breaks', wave(180,420,m.cam)+b(1,md('a',label(1140,345,'All three targets still met',m.luc,65))+label(1140,495,'Tested sustainable rate',m.lam,62))+b(2,label(960,680,'Capacity − forecast = headroom',m.nau,74)+label(960,855,'Calls per second',m.xam,56)), 4);

them('doan2', 'Im lặng có phải là tốt', [
  'Đúng phút đông nhất, bảng theo dõi lại bỏ trống.',
  'Cả bên gửi lẫn máy chủ đều chẳng báo lỗi.',
  'Bạn tô xanh cho phút ấy, đánh dấu thiếu dữ liệu hay chép kết quả phút trước sang?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình đánh dấu thiếu, vì có khi chính lúc đông nhất thì bảng ngừng nhận số.',
  'Chép phút trước sang cũng giống bảo hàng cuối nghe rõ vì hôm qua họ nghe rõ.'],
  'One minute is blank. How did we do?', cau3(hoiH('monitor'),460,['Mark it healthy','Mark the data gap','Copy the previous minute'],1,'builder/ngac'), 5);

them('bang', 'Một phút bị khuyết', [
  'Muốn nhìn thấy khoảng trống đó, mình ghi trên bảng nguồn số liệu, đồng hồ dùng chung và bao lâu cập nhật một lần.',
  '{1}Mỗi phút tách theo từng việc, để số lượt tốt bên cạnh tổng lượt, số thiếu kết quả và trạng thái cảnh báo.',
  '{2}Bạn thử bỏ hẳn một phút rồi nhờ người trực chỉ ra {a}chỗ đứt quãng.',
  'Một bảng tính cũng làm được việc này.'],
  'Make missing data visible on the dashboard', label(960,280,'Source     ·     Clock     ·     Refresh interval',m.lam,56)+truc(260,600,1390,[[0,'Before'],[.5,'Peak'],[1,'After']],{c:52})+b(1,wave(115,435,m.luc)+wave(1500,435,m.luc)+label(960,835,'Good / total     ·     Missing results     ·     Alerts',m.xam,56))+b(2,md('a',label(955,440,'No data',m.do,74))), 5);

them('so', 'Tờ nhắc việc', [
  'Bảng báo mất tiếng rồi, người đứng thay bạn ở bàn âm thanh sẽ làm gì trước?',
  '{1}Tờ hướng dẫn đặt ngay trên bàn ghi ai xử lý, cần quyền gì và tới đâu thì phải dừng.',
  'Trong ca trực, mình gọi tờ ấy là {a}runbook.',
  '{2}Sau bước phục hồi còn có người ngồi hàng cuối nghe thử, vì người vừa chỉnh âm rất dễ hài lòng với tiếng mình nghe được.'],
  'Write a cue sheet someone else can follow', (()=>{const S=sodo();return S.nut('d',390,460,'On call',{loai:'user',w:470,h:300,c:64})+b(1,S.nut('r',1490,460,'Runbook',{ic:'book-open',w:540,h:300,c:68,mk:'a'})+S.day('d','r',{t:'First action',c:52})+label(960,710,'Scope    ·    Authority    ·    Stop rule',m.nau))+b(2,label(960,865,'Recover and verify from the back row',m.luc,59));})(), 6);

them('cty', 'Đổi người cầm tờ hướng dẫn', [
  'Ở công ty, mình nhờ người trực thay cầm từng tờ và chỉ ra bước đầu tiên có thể khiến chuyện tệ hơn.',
  '{1}Ba tờ dành cho mất máy chính, lộ khoá và mất bộ đệm.',
  '{2}Hai tờ nữa dành cho bản mới chạy thử gặp lỗi và việc đổi cấu trúc dữ liệu bị chậm.',
  'Nếu bạn ấy phải gọi mình mới biết {a}gọi ai hỗ trợ, tờ ấy cần viết lại.'],
  'Hand over five procedures before opening', label(960,280,'Which step could make things worse?',m.nau,62)+b(1,['Primary','Key','Cache'].map((t,i)=>bt(['database','key-round','zap'][i],280+340*i,485,160,m.lam)+label(280+340*i,645,t,m.lam,50)).join(''))+b(2,bt('split',1300,485,160,TIM)+label(1300,645,'Canary',TIM,50)+bt('table',1640,485,160,TIM)+label(1640,645,'Migration',TIM,50)+banner(755,160,'phone','Name the escalation contact',m.luc,{mk:'a',c:60})), 6);

them('luu', 'Chép rồi thử lại', [
  'Một việc dễ viết mà khó kiểm là phục hồi từ bản sao lưu.',
  '{1}Trong bãi tập, bạn chép các dòng đặt phòng vào bộ nhớ rồi dựng lại ở một kho tạm riêng để {a}so từng dòng.',
  '{2}So xong thì kho tạm đóng ngay, còn khi thoát chương trình thì bản trong bộ nhớ cũng mất.',
  'Trước khi tin vào bản thật, mình còn hỏi nó lấy từ đâu, cũ bao lâu và ai có quyền phục hồi.'],
  'The temporary store closes after verification', tt([['Bookings','database',m.lam],['Memory','copy',TIM],['Temp store','database',m.luc]],[[1,2,'Snapshot',1],[2,3,'Restore',1],[3,2,'Compare rows',1,{tra:true,mk:'a'}],['ghi',3,'Closed after test',2,{m:m.do}],['ghi',2,'Lost on exit',2,{m:m.do}]],{c:48}), 6);

them('kexau', 'Danh sách trong hậu trường', [
  'Tờ danh sách người thử tiếng đã được thu lại, nhưng ai còn giữ bản chụp?',
  '{1}Kẻ xấu có thể đọc mã sinh viên còn sót trong tệp xuất dù bạn đã xoá dòng gốc.',
  '{2}Mình dùng dữ liệu giả, liệt kê nơi có bản sao, ai được xem và giữ đến bao giờ.',
  'Rồi mình thử xoá, tìm lại trong {a}cả nhật ký lẫn tệp xuất rồi nhờ một bạn theo dõi những chỗ còn thiếu.'],
  'Check the copies a deletion can leave behind', bt('trash-2',345,415,195,m.nhat)+label(345,615,'Source deleted')+b(1,bt('file-text',1510,415,195,m.do)+label(1510,615,'Export remains',m.do)+bt('eye',960,410,165,m.nau))+b(2,banner(745,175,'search','Check logs and exports after deletion',m.luc,{mk:'a',c:60})), 7);

them('pv', 'Phỏng vấn', [
  '“Máy báo cả tám mươi mốt ô trong mẫu kế hoạch đều đã có chữ. Em dám mở đăng ký chưa?”',
  '{1}Em sẽ nhờ người trực thay thử làm theo kế hoạch và cho em xem {a}bằng chứng phục hồi.',
  'Em còn phải đối chiếu sức chịu tải với dự báo.',
  '{2}Màu xanh chỉ cho biết các ô đã có chữ. Máy chưa kiểm được kế hoạch ấy có làm theo được không.'],
  '“The plan is green. Can we open?”', pvH('clipboard-check','Show a restore and a load test','“The checker approved it”',{c:54}), 7);

them('bt', 'Đổi vai tổng duyệt', [
  'Giờ bạn tự viết kế hoạch, chọn ngưỡng rồi giữ lại bản có ngày trước khi thử.',
  'Kế đến, đo một phút đường nền và xem bảng phản ứng ra sao khi bạn bỏ một phút dữ liệu.',
  'Cuối buổi, đổi kế hoạch với một bạn khác, thử tìm chỗ phải hỏi lại rồi nộp nhận xét cùng bảng và số đo.',
  'Mình cũng muốn biết câu nào trên tờ hướng dẫn làm bạn ấy ngập ngừng lâu nhất.'],
  'Can your teammate run the rehearsal?', viec('Keep the plan you started with',['Choose targets and date the plan','Measure a minute and test a gap','Swap plans and record questions'],'coder/viet'), 8);

them('tom', 'Thử lại từ hàng cuối', [
  'Giờ mình lại ngồi xuống hàng cuối để nghe bạn thử tiếng.',
  '{1}Mỗi việc có một lời hứa kiểm được và {2}mình chừa sức cho lúc đông nhất. {3}Bảng theo dõi phải báo cả lúc mất số liệu.',
  '{4}Tờ hướng dẫn chỉ sẵn cách dừng và cách kiểm sau phục hồi cho người trực thay.',
  'Đến giờ mở lịch mà phải đưa bản mới lên rồi đổi cả bảng dữ liệu, bạn còn nghe rõ mình không?'],
  'What does the back row hear?', tom4([['ear','Promises','Check results',m.lam,m.nenLam],['gauge','Capacity','Leave room',m.luc,m.nenLuc],['monitor','Dashboard','Flag gaps',m.nau,m.nenCam],['book-open','Runbooks','Stop and verify',m.do,m.nenDo]],'coder/mung','Next: peak traffic').replaceAll('font-size="38"','font-size="44"'), 8);
