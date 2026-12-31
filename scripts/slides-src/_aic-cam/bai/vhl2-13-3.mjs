import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 13.3 — Đồng hồ sau cánh gà. Số lấy từ: goc/vhl-13-3.vi.txt, lịch diễn tập một người.
export const meta={so:'13.3',slug:'13-03-dien-tap',web:'vhl-13-3-dien-tap',ten:'Buổi diễn tập: CSDL chính chết, một khoá bị lộ và bộ đệm chết — có bấm giờ',en:'The drill: primary failure, a leaked key and a dead cache — timed',icon:'⏱️',moc:'Đồng hồ sau cánh gà',sau:'13.4 · Postmortem và bảo vệ dự án',chuong:CH[13],
 bar:[['clapperboard','Roles'],['timer','Clock'],['database','Primary'],['key-round','Key'],['zap','Cache'],['layers','Overlap'],['clipboard-check','Evidence'],['flag','Your turn']],lienKet:[],
 hoi:['Tại sao không bấm giờ từ lúc có cảnh báo?','Như vậy mất phần thời gian chưa ai biết có lỗi.','Ghép hai bản ghi để tính từ lúc tạo lỗi đến khi kiểm lại thành công.']};
const L=(x,y,s,col=m.xam,c=56)=>T(x,y,s,{m:col,c,giua:true});
const lamp=(x,y,col)=>'<path d="M'+(x-65)+' '+(y+120)+' l-150 200 h430 l-150 -200 Z" fill="#ffedbd"/>'+bt('lamp-ceiling',x,y+85,166,col)+hop(x-218,y+313,436,14,{n:col,r:6});

them('on', 'Đèn vẫn sáng', [
  'Vừa đến giờ đổi cảnh, bạn trực đèn bấm nút mà sân khấu vẫn sáng trưng như lúc mở màn.',
  'Sau cánh gà, người dẫn buổi tập đã bấm đồng hồ từ trước, còn mình thì vừa mới nhìn thấy bạn trực cau mày.',
  'Nếu cả hai cùng nộp thời gian xử lý, bạn lấy số nào?',
  'Mình cùng tập đo từ lúc xảy ra sự cố cho tới lúc có bằng chứng sinh viên đã đặt phòng được trở lại nhé.'],
  bia('Still\nlit up', 'A timed drill behind the scenes',lamp(1460,235,m.cam)+nv('researcher/lo',1460,945,330)));

them('cty', 'Ai giữ đồng hồ', [
  'Ở công ty, mình chia vai như một buổi tập đèn có người đứng khuất sau cánh gà.',
  '{1}Người dẫn giữ kịch bản riêng và ghi lúc tạo lỗi, còn bạn trực chỉ nhìn kết quả dịch vụ rồi yêu cầu kiểm tra.',
  '{2}Hai bên chỉnh đồng hồ cho khớp rồi ghi {a}hai bản riêng.',
  'Bạn trực ghi lúc mình phát hiện lỗi, có khi muộn hơn lúc người dẫn bấm nút đấy.',
  'Người dẫn trả lời đúng điều được hỏi, dù có lúc phải cố lắm mới không nhìn về phía cái nút vừa bấm.'],
  'Two roles share one clock', bt('clock',960,410,210,m.nau)+b(1,bt('clapperboard',375,410,190,TIM)+L(375,595,'Facilitator',TIM)+bt('monitor',1545,410,190,m.lam)+L(1545,595,'Operator',m.lam))+b(2,md('a',L(960,610,'Separate logs',m.nau,52))+L(375,785,'Fault time',TIM,60)+L(1545,785,'Detection time',m.lam,60)+L(960,895,'Share observations, keep the cause hidden',m.xam,50)), 1);

them('dung', 'Quyền dừng buổi tập', [
  'Trước khi cho phép ai bấm nút, mình kiểm tra xem có đúng là sân khấu tập không, vì bên cạnh vẫn đang diễn thật.',
  '{1}Bạn chỉ dùng bãi tập hoặc bản thử riêng với khoá dùng xong bỏ được, chốt thời lượng và người có quyền dừng khẩn cấp.',
  '{2}Không chắc đúng nơi, {a}mất khả năng quan sát hoặc chạm giới hạn ảnh hưởng thì dừng.',
  'Lúc còn bình tĩnh cũng là lúc dễ thống nhất cách đưa mọi thứ về ban đầu nhất.'],
  'Agree who can stop the drill', den(360,270,585,'do')+b(1,L(1120,295,'Private test only',m.lam,70)+L(1120,445,'Time limit and reset plan',m.xam))+b(2,L(1120,605,'Wrong stage?',m.do,62)+md('a',L(1120,735,'Lost visibility?',m.do,62))+L(1120,865,'Impact limit reached?',m.do,62)), 1);

them('doan1', 'Mất đoạn nào', [
  'Bạn trực nghe báo động rồi mới mở đồng hồ, còn người dẫn đã ghi giờ tạo lỗi.',
  'Để tính tổng thời gian hồi phục, mình bắt đầu từ lúc tạo lỗi, lúc báo động hay lúc bạn trực bắt tay sửa?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Từ lúc tạo lỗi, vì trong lúc chưa có ai nhận ra thì sinh viên đã có thể gặp trục trặc.',
  'Đợi đến lúc sửa còn bỏ mất cả thời gian quyết định.'],
  'When does the recovery clock start?', cau3(hoiH('timer'),460,['When the fault starts','When the alarm rings','When repairs start'],0,'translator/nghi'), 2);

them('moc', 'Hai phép trừ', [
  'Mình đánh dấu lúc tạo lỗi, lúc bạn trực nhận ra và lúc kiểm lại thành công.',
  '{1}Lấy giờ bạn trực nhận ra trừ giờ tạo lỗi. Còn giờ máy báo thì mình ghi riêng, như lúc thử tải trên sa bàn.',
  '{2}Để tính thời gian hồi phục, mình lấy giờ xác nhận đã hồi phục trừ đi {a}giờ tạo lỗi.',
  'Mình so khoảng dài này với mục tiêu đã hẹn, gọi tắt là RTO.'],
  'Both intervals start at the fault', truc(300,370,1320,[[0,'Fault'],[.45,'Operator notices'],[1,'Verified']],{c:56})+L(300,275,'t0',m.do)+L(894,275,'t1',m.nau)+L(1620,275,'t2',m.luc)+b(1,mt(300,570,894,570,'',m.nau)+L(1350,570,'Time to notice = t1 − t0',m.nau))+b(2,mt(300,735,1620,735,'',m.luc)+md('a',L(960,865,'Recovery = t2 − t0     ·     Compare with RTO',m.luc,58))), 2);

them('lich', 'Buổi tập một người', [
  'Nếu tập một mình, bạn mở phiên mới và chọn một số để chương trình xáo thứ tự ba biến cố.',
  '{1}Theo lịch, lần đầu ở giây sáu mươi, lần sau ở giây một trăm hai mươi, lần cuối ở giây một trăm tám mươi.',
  '{2}Lấy một trăm hai mươi trừ sáu mươi, bạn chỉ có {a}sáu mươi giây theo lịch trước biến cố tiếp theo.',
  'Người dẫn tự động này chẳng bao giờ hỏi mình xong chưa.'],
  'The next fault will not wait for you', L(960,275,'Solo schedule   ·   shuffled order',TIM,60)+truc(260,620,1400,[],{c:50})+b(1,[60,120,180].map((n,i)=>bt('clapperboard',260+i*700,470,155,TIM)+L(260+i*700,700,n+' s',TIM,64)).join(''))+b(2,md('a',L(960,875,'120 − 60 = 60 seconds apart',m.nau,64))), 2);

them('ban', 'Thẻ mất máy chính', [
  'Mở thẻ tập đầu tiên nhé, bạn dẫn đợi có một lượt đặt đã biết rồi ghi mã trước khi cho kho chính ngừng hoạt động.',
  '{1}Giống như bàn điều khiển đèn đã hỏng nhưng đèn vẫn giữ cảnh vừa bật, lịch phòng có thể vẫn hiện ra.',
  '{2}Đó là vì bản trả lời lưu sẵn trong {a}bộ đệm có thể phục vụ lượt xem mà chẳng cần hỏi kho chính.',
  'Mình cần thử một việc khác.'],
  'A lit stage can hide a failed control desk', lamp(385,305,m.cam)+L(385,720,'Last lighting cue',m.nau,54)+b(1,bt('power-off',1520,460,185,m.do)+L(1520,720,'Primary offline',m.do,55))+b(2,bt('zap',960,465,175,m.lam)+md('a',L(960,720,'Cache hit',m.lam))+mt(840,500,655,500,'',m.lam)+L(960,870,'A saved reply still works',m.xam,54)), 3);

them('doc', 'Đổi câu hỏi', [
  'Thử chuyển cảnh đèn mới xem bàn điều khiển có còn nhận lệnh không.',
  '{1}Trên bãi tập, nếu lượt xem dùng được bản lưu sẵn còn lượt đặt mới thất bại, mình tách hai đường ấy ra.',
  '{2}Lượt đặt phải đi tới {a}nơi nhận ghi nên mình hỏi người dẫn kho nào đang giữ vai trò ấy.',
  'Câu hỏi cụ thể như vậy có ích hơn nhiều so với hỏi hệ thống còn sống không.'],
  'A cached list and a write take different paths', (()=>{const S=sodo();return S.nut('a',380,560,'LabFlow',{loai:'app',w:450,h:265,c:64})+b(1,S.nut('c',1510,365,'Cache',{loai:'cache',m:m.luc,w:520,h:250,c:60})+S.day('a','c',{m:m.luc})+L(905,330,'List succeeds',m.luc,52))+b(2,S.nut('w',1510,785,'Writer offline',{loai:'db',m:m.do,w:560,h:255,c:52,mk:'a'})+S.day('a','w',{m:m.do})+L(885,835,'Booking fails',m.do,54));})(), 3);

them('doi', 'Thử cảnh cũ và cảnh mới', [
  'Kho thứ hai của bãi tập cũng nhận những lượt ghi thành công trước sự cố.',
  '{1}Trong mỗi phiên chỉ chọn được kho ấy lên thay một lần, nên bạn ghi rõ ai làm và lúc nào.',
  '{2}Mình tìm trong nhật ký bên gọi {a}mã đặt cuối cùng được xác nhận trước khi có lỗi.',
  'Rồi mình xem kho vừa lên thay còn giữ mã ấy không và thử đặt thêm một lượt mới.',
  'Nếu công cụ chưa cho tra lại đúng mã cũ, cứ ghi phần đó chưa kiểm được.'],
  'Check an old booking and a fresh write',
  tt([['Caller log','file-text',TIM],['Operator','user',m.lam],['New primary','database',m.luc]],[
    [2,3,'Promote once',1],
    [1,2,'Last confirmed ID',2,{tra:true,mk:'a'}],
    [2,3,'Check that ID',2],
    [2,3,'Try a new booking',2],
    [3,2,'Record results',2,{tra:true}]
  ],{bw:490,c:48}), 3);

them('doan2', 'Tín hiệu im lặng', [
  'Đổi thẻ nhé, lần này có người thấy mã điều khiển đèn của buổi tập, mà đèn vẫn đổi đúng từng cảnh.',
  'Bạn chờ lượt đặt hỏng, xem tín hiệu bảo mật hay đo tốc độ đọc kho?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình xem tín hiệu bảo mật, vì người khác biết khoá đâu có làm người đang giữ khoá quên mất nó.',
  'Tốc độ đọc cũng chẳng cho biết ai đã nhìn thấy khoá.'],
  'Can successful bookings rule out a leaked key?', cau3(hoiH('key-round'),460,['Wait for booking failures','Check the security signal','Measure the read rate'],1,'builder/nghi'), 4);

them('tin', 'Tin báo riêng', [
  'Bên cánh gà, người dẫn đánh dấu khoá giả đã lộ rồi tới giờ hẹn mới gửi tin riêng.',
  '{1}Nội dung tin báo không kèm giá trị khoá, kẻo buổi tập báo lộ lại thành buổi phát khoá.',
  '{2}Nếu tập một mình, bạn kiểm tra trạng thái định kỳ và ghi {a}lần đầu nhìn thấy dấu hiệu lộ.',
  'Đừng sửa giờ phát hiện về giờ tạo lỗi chỉ vì cuối buổi mình đã biết cả hai.'],
  'Record when the operator first learns of the leak', truc(310,585,1280,[[0,'Exposure'],[1,'Detection']],{c:54})+bt('key-round',310,405,165,m.do)+b(1,mt(485,435,1390,435,'Private alert without the key',m.nau,{dy:-92,c:54})+bt('bell',1590,405,165,m.nau))+b(2,md('a',L(960,825,'Solo drill: first sight of the flag',TIM,64))), 4);

them('kexau', 'Mã cũ còn dùng được không', [
  'Nếu mã cũ vẫn điều khiển được đèn, kẻ xấu có thể dùng nó ngay cả khi mình đã phát mã mới.',
  '{1}Trong bãi tập, bạn phân biệt việc thay khoá ở máy chủ với việc cập nhật cho bên gọi hợp lệ.',
  '{2}Lúc kiểm lại, cần thấy {a}quyền cũ bị từ chối và người được phép vẫn làm việc được.',
  'Chặn được tất cả mọi người thì dễ, nhưng còn ai bật đèn cho diễn viên?'],
  'Prove rejection and continued access', (()=>{const S=sodo();return S.nut('s',960,460,'Service',{loai:'app',w:420,h:285,c:58})+b(1,S.nut('o',325,460,'Old key',{ic:'key-round',w:385,h:240,c:56,m:m.do})+S.nut('n',1595,460,'Updated',{ic:'key-round',w:390,h:240,c:54,m:m.luc}))+b(2,S.day('o','s',{m:m.do})+S.day('n','s',{m:m.luc})+md('a',L(325,740,'Denied',m.do,68))+L(1595,740,'Allowed',m.luc,68)+L(960,885,'Test both after rotation',m.lam,56));})(), 4);

them('dem', 'Khi mất cảnh nhớ sẵn', [
  'Còn thẻ cuối, lần này bàn đèn vẫn nhận lệnh nhưng mất những cảnh đã lưu sẵn.',
  '{1}Cứ mỗi lần đổi cảnh, bạn trực lại phải mở tập chỉ dẫn ra xem từng đèn, dù khán giả thấy ánh sáng vẫn đúng.',
  '{2}Khi mất bộ đệm, những lượt xem phòng trước đây được trả lời ngay có thể phải {a}đọc xuống kho.',
  'Chỉ đếm lượt thành công thì khó thấy phần việc tăng thêm ấy.'],
  'The same successful replies can cost more work', tt([['List','monitor',m.nau],['Cache','zap',TIM],['Store','database',m.lam]],[[1,2,'Preset available',0],[2,1,'Success',0,{tra:true,m:m.luc}],['ghi',2,'Unavailable',1,{m:m.do}],[1,3,'Read from store',2,{mk:'a'}],[3,1,'Success',2,{tra:true,m:m.luc}]],{c:48}), 5);

them('toc', 'Trừ hai số đếm', [
  'Để biết kho bận thêm bao nhiêu, bạn nhờ người dẫn ghi số lượt đọc tích luỹ cùng giờ quan sát.',
  '{1}Lát sau ghi lại cả hai, lấy số đếm sau trừ số đếm đầu để biết trong khoảng ấy kho đã phục vụ thêm bao nhiêu lượt xem.',
  '{2}Chia tiếp cho {a}số giây đã trôi qua, bạn có tốc độ đọc để so trước và sau khi mất bộ đệm.',
  'Số đếm cứ tăng đâu có nghĩa máy càng lúc càng bận.'],
  'Use changes in the counter to measure read rate', truc(410,430,1100,[[0,'First reading'],[1,'Last reading']],{c:56})+bt('gauge',410,305,140,m.lam)+bt('gauge',1510,305,140,m.lam)+b(1,L(960,650,'Last count − first count',m.lam,68))+b(2,hop(450,720,1020,7,{n:m.nau})+md('a',L(960,790,'Elapsed seconds',m.nau,66))+L(960,910,'Store reads per second',m.luc,52)), 5);

them('am', 'Bộ nhớ trống', [
  'Khi bạn trực bật lại bộ nhớ của bàn đèn, bên trong chưa có cảnh nào cả.',
  '{1}Bộ đệm vừa tạo lại cũng trống, phải có lượt xem đi qua thì mới bắt đầu giữ câu trả lời.',
  '{2}Đợi thêm rồi so tốc độ đọc kho và số lượt xem lấy được từ bộ đệm trong cùng độ dài thời gian ở {a}mức tải tương đương.',
  'Nếu khán giả đã về gần hết thì bạn trực nào trông cũng nhàn hơn lúc mở màn.'],
  'An empty cache still has to fill', L(470,300,'Just recreated',m.nau,62)+lo(150,410,640,260,4,0,m.nau)+b(1,mt(825,545,1080,545,'',m.luc)+lo(1120,410,640,260,4,2,m.luc)+L(1440,300,'After lookups',m.luc,62))+b(2,md('a',L(960,840,'Compare hits and reads at similar load',m.lam,63))), 5);

them('chong', 'Thẻ sau đến sớm', [
  'Bây giờ ghép các thẻ lại, đang loay hoay với bàn đèn thì tin lộ mã đã đến.',
  '{1}Bạn cứ để hai khoảng thời gian {a}trùng nhau một phần, việc nào còn dở thì ghi đang dở.',
  '{2}Sau buổi tập, mình chạy lại từng trường hợp riêng để tìm xem điều gì khiến lần đầu khó xử lý.',
  'Riêng lần mất bộ đệm mà rơi vào lúc vắng thì mình thử thêm lúc đông.'],
  'Keep overlapping faults on the timeline', truc(210,710,1500,[],{c:46})+hop(235,290,925,130,{n:m.lam})+L(540,355,'Primary recovery','#fff',54)+b(1,hop(860,490,810,130,{n:TIM})+L(1410,555,'Key pending','#fff',48)+md('a','<path d="M860 255 V675 M1160 255 V675" stroke="#e08a1e" stroke-width="9" stroke-dasharray="18 10"/>'))+b(2,L(960,855,'Replay separately   ·   Retest cache at peak',m.nau,55)), 6);

them('doiChieu', 'Ghép hai bản ghi', [
  'Tập xong, người dẫn mới đặt bản ghi giờ tạo lỗi cạnh bản ghi của bạn trực.',
  '{1}Khi chạy một mình đến hết phiên, bạn lấy giờ trong nhật ký tạo lỗi vì thời điểm thực tế có thể lệch lịch.',
  '{2}Dừng sớm mà thiếu mốc thì ghi {a}chưa biết, đừng lấy giờ dự kiến điền vào cho đủ.',
  'Bảng có một ô trống vẫn giúp người sau biết cần đo lại chỗ nào.'],
  'Scheduled time is not observed time', bang2(['Source','What it tells us'],[['Facilitator','Recorded fault time',TIM],['Operator','Detection and proof',m.lam]],{c:54,chia:[.36,.64],cao:440}).replaceAll('font-size="40"','font-size="46"')+b(1,L(960,735,'Use the event log',m.luc,55))+b(2,md('a',L(960,870,'Missing time? Mark it unknown',m.do,58))), 7);

them('pv', 'Phỏng vấn', [
  '“Em đã cho kho thứ hai lên thay. Lúc nào em dừng đồng hồ?”',
  '{1}Em ghi giờ thao tác riêng. Rồi em đợi {a}bằng chứng đọc lại và ghi mới theo tiêu chí đã chốt.',
  'Em cũng ghi rõ đây là mô phỏng, chưa thử chuyển vai trên nhiều máy thật.',
  '{2}Lúc bấm nút, em mới biết mình đã ra lệnh. Sinh viên có đặt được phòng chưa thì còn phải thử.'],
  '“How do you know the service recovered?”', pvH('timer','Verify old reads and new writes','“I pressed the button”',{c:56}), 7);

them('bt', 'Đổi người trực', [
  'Bạn chọn vai, thống nhất quyền dừng rồi ghi kế hoạch cho một phiên riêng.',
  'Trong buổi tập, thử tìm một phán đoán ban đầu của mình và ghi lại dấu hiệu nào khiến bạn đổi ý hoặc giữ nguyên.',
  'Sau đó đổi bản ghi với người dẫn để tính hai khoảng thời gian cho từng biến cố.',
  'Chỗ nào chưa kiểm được, bạn đề xuất lần tập khác và viết cách báo cho người bị ảnh hưởng nhé.'],
  'Can a partner reconstruct your decisions?', viec('Plan a private session',['Set emergency stops','Record a hypothesis and evidence','Compare both logs and time each fault'],'coder/viet'), 8);

them('tom', 'Đến lúc hạ đèn', [
  'Lần tới đứng sau cánh gà, mình sẽ nhớ {1}chỉnh đồng hồ cho khớp và {2}tính từ lúc tạo lỗi.',
  '{3}Mỗi thẻ có cách riêng để chứng minh đã phục hồi, còn {4}việc nào trùng nhau một phần thì cứ ghi đúng như vậy vào cả hai bản.',
  'Giờ đèn sân khấu đã tắt, người chấm muốn biết vì sao lúc ấy bạn chọn làm như vậy.',
  'Bài cuối mình đem cả hai bản ghi ra bảo vệ quyết định ấy nhé.'],
  'Keep the time before the alarm', tom4([['clock','Sync','Two records',m.lam,m.nenLam],['timer','Start','Fault time',m.nau,m.nenCam],['search','Verify','Per failure',m.luc,m.nenLuc],['layers','Overlap','Keep it visible',m.do,m.nenDo]],'coder/mung','Next: the defence').replaceAll('font-size="38"','font-size="44"'), 8);
