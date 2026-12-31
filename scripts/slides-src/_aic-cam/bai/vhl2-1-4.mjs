import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 1.4 — Lời hứa với khách và những khâu phải chờ. Số lấy từ: Demo 1–4, tình huống 08:10 và mục 3.
export const meta = {
  so:'1.4', slug:'01-04-phu-thuoc', web:'vhl-1-4-phu-thuoc',
  ten:'SLO của mình và SLA của nhà cung cấp: phép tính phụ thuộc và cách thiết kế né chúng',
  en:'Your SLO versus your providers’ SLAs: dependency maths and designing around them',
  icon:'🔗', moc:'Lời hứa qua nhiều khâu', chuong:CH[1],
  sau:'1.5 · 🧪 Lab chương 1: Kiểm toán SLO, tốc độ đốt & phụ thuộc + 🛠 Mốc dự án 1',
  bar:[['flower','The promise'],['receipt','The contract'],['timer','Minutes left'],['route','What can wait'],['users','Blocked slots'],['clock','Time limits'],['shield-check','Safe fallback'],['flag','Your turn']],
  lienKet:[['System Design','cuongthai.com/courses/system-design','nhan'],['Background Jobs','cuongthai.com/courses/background-jobs','thu']],
  hoi:['Nhà cung cấp hứa ba số chín thì mình hứa y vậy được không?', 'Cần tính cả chuỗi việc mà khách phải chờ.', 'Kiểm tra cả những khâu dùng chung máy và chừa thời gian cho lỗi của mình.'] };

them('on','Bó hoa chưa tới',[
  'Tám giờ sáng, mình đứng ở cửa đợi bó hoa đã đặt để tặng cô giáo, còn bạn bán hoa đang gọi cho người giao hàng.',
  'Bạn ấy bảo bên giao hàng vừa đồng ý trừ tiền chuyến sau, nghe cũng vui cho tiệm.',
  'Nhưng lát nữa mình vào lớp, chẳng lẽ tặng cô khoản giảm giá?',
  'Mình sẽ cùng bạn tính xem LabFlow hứa được gì với sinh viên khi phải nhờ nhiều bên làm hộ.'],
  bia('Who promised\nthe flowers?','What happens when a supplier fails?',bt('flower-2',1440,365,245,m.cam)+nv('buddy/lo',1440,945,405)));

them('hen','Hai lời hứa',[
  'Tiệm hẹn với mình {1}giờ nhận hoa, còn {2}người giao hàng chỉ hứa với tiệm về phần đường họ đi.',
  'Với LabFlow, {3}mục tiêu mình đặt cho trải nghiệm của sinh viên gọi là SLO.',
  'Còn {4}thoả thuận với nhà cung cấp ghi cách đo, trường hợp được loại trừ và mức bồi hoàn nếu họ lỡ hẹn, mình gọi là {a}SLA.',
  'Mình còn hỏi gói đang thuê có bồi hoàn không, cần giữ bằng chứng gì và nộp trước ngày nào.'],
  'The customer and the shop get different promises',
  bt('flower',960,510,240,m.cam)+T(960,715,'Florist',{c:60})+
  b(1,bt('user',300,510,210,m.lam)+mt(800,510,470,510,'Delivery',m.lam)+T(300,715,'Customer',{c:55}))+
  b(2,bt('truck',1620,510,230,m.nau)+mt(1450,510,1120,510,'Transit',m.nau)+T(1620,715,'Courier',{c:55}))+
  b(3,T(585,855,'User target: SLO',{c:60,m:m.lam}))+
  b(4,md('a',T(1330,855,'Supplier terms: SLA',{c:60,m:m.nau}))),1);

them('tien','Tiền giảm và tiền mất',[
  'Thử tính bằng một hợp đồng giả định nhé, {1}dịch vụ ngừng chín mươi phút lúc đông khách, mỗi phút mất hai mươi lăm đô la.',
  '{2}Vậy tổng thiệt hại là hai nghìn hai trăm năm mươi đô la, trong khi {3}tiền thuê máy chỉ hai mươi bốn đô la một tháng.',
  '{4}Nếu được trừ một phần mười tiền thuê thì mình lấy lại {a}chưa tới ba đô la, còn khách đã đi mất rồi.'],
  'A sample credit covers little of the loss',
  tinh([['Peak outage','90 min','$25/min',m.cam],['Lost business','90 × $25','$2,250',m.do],['Monthly fee','One server','$24',m.lam],['Credit','$24 × 10%','$2.40',m.luc,'a']],{c:52,chia:[0.31,0.39]}),2);

them('duong','Những khâu phải đủ',[
  'Bây giờ mình lần ngược từ bó hoa, vì tiệm phải có hoa, bó xong rồi mới giao được.',
  'Khi sinh viên đặt phòng, {1}yêu cầu đi qua cửa mạng {2}tới máy ứng dụng.', 'Trong ví dụ này, máy {3}nhờ dịch vụ bên ngoài xác thực người đặt rồi mới {4}ghi lượt đặt vào kho dữ liệu.',
  'Thiếu bất kỳ khâu nào thì khách không thể đặt xong, nên mình gọi từng khâu ấy là {a}phụ thuộc cứng.'],
  'Every required link must work',
  tramB([['globe','Edge',m.cam],['server','Host',m.lam],['key-round','Identity',m.nau],['database','Database',m.luc]],{y:465,r:105,c:53})+
  md('a',T(960,855,'Four hard dependencies for one booking',{c:63,m:m.do})),3);

them('doan1','Bốn lời hứa đẹp',[
  'Trong mô hình này, bốn khâu hoạt động độc lập và mỗi khâu sẵn sàng chín mươi chín phẩy chín lăm phần trăm thời gian.',
  'Nếu mã của mình chạy hoàn hảo, cả chuỗi đạt mức nào?',
  'Một là giữ nguyên, hai là khoảng chín mươi chín phẩy chín, ba là khoảng chín mươi chín phẩy tám phần trăm.',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn ba, vì mỗi khâu lại có thể lỡ hẹn vào lúc ba khâu kia vẫn chạy tốt.'],
  'Four independent links at 99.95% each',
  cau3(hoiH('link'),460,['99.95%','About 99.9%','About 99.8%'],2,'reviewer/nghi'),3);

them('nhan','Cùng chạy một lúc',[
  'Bạn chọn ngẫu nhiên một thời điểm, {1}khả năng khâu đầu chạy là gần như chắc chắn.',
  'Nhưng mình cần cả bốn cùng chạy, nên {2}với giả định độc lập, mình nhân bốn tỉ lệ ấy với nhau.',
  '{3}Kết quả là {a}gần chín mươi chín phẩy tám phần trăm, vì khách cần nhận nguyên bó hoa chứ đâu thể nhận riêng cái nơ.'],
  'Multiply only under the independence assumption',
  T(960,300,'All four must be available together',{c:60})+
  b(1,T(960,460,'0.9995',{c:88,m:m.lam}))+
  b(2,T(960,650,'0.9995 × 0.9995 × 0.9995 × 0.9995',{c:70,m:m.cam}))+
  b(3,md('a',T(960,865,'≈ 99.8001%',{c:98,m:m.do}))),3);

them('tru','Phút còn lại',[
  'Giờ đổi sang phút để bạn trực dễ hình dung, {1}ba mươi ngày có bốn mươi ba nghìn hai trăm phút.',
  '{2}Mục tiêu ba số chín cho phép hỏng hơn bốn mươi ba phút.',
  '{3}Còn nếu nhân tỉ lệ gián đoạn của cả chuỗi với tổng số phút, mình được hơn tám mươi sáu phút.',
  '{4}Trừ đi thì đội mình {a}thiếu hơn bốn mươi ba phút trước cả khi tính lỗi của mình.',
  'Muốn biết bao nhiêu sinh viên bị ảnh hưởng, bạn phải đếm riêng từng người gặp lỗi trong khoảng ấy.'],
  'The chain uses more than the entire budget',
  tinh([['30 days','30 × 24 × 60','43,200 min'],['Target','43,200 × 0.001','43.20 min',m.luc],['Dependencies','43,200 × (1 − 0.9995⁴)','86.34 min',m.cam],['Remaining','43.20 − 86.34','−43.14 min',m.do,'a']],{c:48,chia:[0.28,0.43]}),3);

them('thu','Tách việc gửi thư',[
  'Muốn bớt thời gian khách phải chờ, mình hỏi tiệm có cần gửi ảnh bó hoa cho mình trước khi giao không.',
  'Ở LabFlow, {1}khi ghi lượt đặt, mình lưu luôn việc cần gửi thư, rồi {2}hiện ngay {a}mã xác nhận trên màn hình.',
  '{3}Một tiến trình khác gửi thư sau và thử lại khi cần, nên thư có thể đến muộn mà sinh viên vẫn biết mình đã có phòng.'],
  'A booking can finish before the email',
  tt([['Student','user',m.nau],['Booking','server',m.lam],['Store','database',m.luc],['Mailer','mail',m.cam]],
  [[1,2,'Book',1,{}],[2,3,'Save both',1,{}],[2,1,'Show QR',2,{tra:true,mk:'a'}],[3,4,'Send later',3,{}]],{c:47}),4);

them('chung','Cùng chỗ hỏng',[
  'Chuyện gửi thư đã tách ra, nhưng nếu tiệm thuê hai người giao mà cả hai cùng đi một chiếc xe thì sao?',
  'Ở LabFlow, {1}ứng dụng, kho dữ liệu và bản chụp lịch có thể cùng nằm trên {a}một máy.',
  '{2}Máy ấy ngừng thì cả ba mất cùng lúc, nên mình phải đo xem các lần gián đoạn có trùng nhau không.',
  'Khi ấy mình không thể cứ nhân như lúc nãy được.'],
  'Three services can share one failure',
  md('a',vung(160,285,1600,490,'One host',m.nau,{c:48}))+
  b(1,doimay(220,360,1480,270,3,{m:m.lam})+T(465,690,'App',{c:58})+T(960,690,'Database',{c:58})+T(1455,690,'Snapshot',{c:58}))+
  b(2,T(960,890,'One host outage can stop all three',{c:60,m:m.do})),4);

them('mem','Cái nơ có cần không',[
  'Bó hoa thiếu nơ thì mình vẫn tặng được, nhưng nhỡ bạn bán hoa cứ đứng đợi nơ về mới chịu giao thì sao?',
  'Trên trang xem phòng, {1}danh sách đã có sẵn, còn {2}hộp gợi ý chỉ giúp bạn chọn nhanh hơn.',
  'Thứ có thể bỏ qua mà khách vẫn làm được việc chính gọi là {a}phụ thuộc mềm, nhưng mình phải thử cắt nó mới biết chắc.'],
  'Can the room list work without suggestions?',
  (()=>{const S=sodo();return S.nut('u',315,550,'Student',{loai:'user',w:360,h:210,c:54})+
  S.nut('a',960,550,'Room page',{loai:'web',w:390,h:210,c:52})+
  b(1,S.nut('l',1590,355,'Room list',{ic:'list',w:390,h:210,c:54,m:m.luc})+S.day('a','l',{o1:-55,m:m.luc}))+
  b(2,S.nut('s',1590,770,'Suggestions',{loai:'ai',w:400,h:210,c:50,mk:'a'})+S.day('a','s',{o1:55,m:TIM,net:true}))+S.day('u','a');})(),4);

them('doan2','Đợi cái nơ',[
  'Trong lab, dịch vụ gợi ý vẫn nhận cuộc gọi nhưng im lặng gần hai giây, còn trang phòng cứ đợi nó trả lời.',
  'Với sáu chỗ xử lý và khách đến liên tục, bạn đoán chuyện gì xảy ra?',
  'Một là chỉ mất gợi ý, hai là cả danh sách cũng kẹt, ba là cả ba mươi lượt đều nhận danh sách ngay.',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn hai, vì chưa có lỗi trả về để mình bắt, mà mỗi lượt chờ vẫn giữ một chỗ.'],
  'Six slots wait for a slow service',
  cau3(hoiH('hourglass'),460,['Only suggestions disappear','The room list stalls too','All 30 get the list immediately'],1,'tutor/ngac'),5);

them('ket','Sáu chỗ cùng bận',[
  'Máy thử gửi đều {1}gần hai mươi chín lượt mỗi giây, nên khi gợi ý treo, {2}sáu chỗ có thể kín trong khoảng {a}một phần năm giây.',
  'Chia số chỗ cho tốc độ khách đến là bạn thấy ngay vì sao đợi thêm vài giây lại nguy hiểm.',
  'Trong lúc ấy, người mới tới bị từ chối dù danh sách phòng vẫn nằm sẵn trong bộ nhớ.'],
  'Waiting can fill all six slots in 0.2 seconds',
  T(960,295,'Requests arrive even while the app waits',{c:58})+
  b(1,mt(180,535,660,535,'≈ 29 requests/s',m.cam)+bt('users',340,735,160,m.cam))+
  b(2,lo(730,390,1010,255,6,6,m.do,{ten:'6 busy slots',c:52})+md('a',T(1210,825,'6 / 29 ≈ 0.2 s',{c:86,m:m.do}))),5);

them('chan','Chừa chỗ cho khách',[
  'Để khỏi bắt cả tiệm đợi nơ, {1}mình chỉ cho phần gợi ý giữ tối đa ba trong sáu chỗ.',
  '{2}Chờ quá một trăm hai mươi phần nghìn giây thì dừng, còn nếu cả ba chỗ đã bận thì bỏ qua ngay.',
  '{3}Khách vẫn thấy {a}danh sách phòng kèm báo thiếu gợi ý, nên mình giữ được việc chính mà nói rõ phần nào đang thiếu.'],
  'Reserve capacity for the room list',
  T(960,290,'Six processing slots',{c:58})+
  b(1,phan(170,390,1580,140,[['3 for suggestions',3,m.cam],['3 protected',3,m.luc]],{c:54}))+
  b(2,bt('timer-off',370,735,170,m.do)+T(370,900,'120 ms limit',{c:55,m:m.do}))+
  b(3,ten(580,735,1040,735,{m:m.luc})+bt('list-checks',1390,720,170,m.luc)+md('a',T(1390,900,'Rooms without tips',{c:55,m:m.luc}))),5);

them('do', 'So hai lượt thử',[
  'Mỗi lần thử trong lab có ba mươi lượt.',
  '{1}Cách chờ cũ chỉ trả được danh sách cho năm lượt, còn {2}cách chừa chỗ trả được cả ba mươi.',
  'Nhưng {3}trong số ấy có {a}hai mươi lăm lượt thiếu gợi ý, nên mình vẫn theo dõi riêng phần này.',
  'Nếu chỉ nhìn tỉ lệ thành công của danh sách, bạn sẽ tưởng cái nơ đã về rồi.'],
  'All 30 lists arrived, but 25 lacked suggestions',
  T(960,290,'Room lists returned in the lab',{c:60})+
  bieudo([['Wait for tips',5,'5 / 30',m.do],['Limit waiting',30,'30 / 30',m.luc]],{x:515,w:970,y:350,cao:420,c:53,tu:1})+
  b(3,md('a',T(960,880,'25 responses marked as degraded',{c:59,m:m.cam}))),5);

them('gio','Chia giờ còn lại',[
  'Mình dặn người giao hoa cứ đi thong thả, rồi chợt nhớ đã sắp tới giờ vào lớp.',
  'Với một yêu cầu có {1}năm giây để hoàn thành, nếu {2}khâu đầu đã tiêu bốn giây thì {3}khâu sau chỉ còn {a}một giây cho cả việc thử lại.',
  'Mình truyền hạn chót xuống từng khâu và báo huỷ khi khách bỏ đi để máy khỏi làm việc thừa.'],
  'Pass the deadline down the chain',
  truc(225,740,1470,[[0,'Start'],[0.8,'4 s'],[1,'5 s']],{c:52})+
  b(1,T(960,320,'End-to-end limit: 5 seconds',{c:65,m:m.lam}))+
  phan(225,460,1470,155,[['First step: 4 s',4,m.cam,2],['1 s left',1,m.luc,3,'a']],{c:50})+
  T(960,900,'Include retries and waiting time',{c:55}),6);

them('cat','Bỏ qua cổng đang hỏng',[
  'Nếu một người giao báo xe hỏng, tiệm chuyển đơn sang người khác rồi tạm ngừng gọi người ấy.',
  'Trong lab, ứng dụng nhờ trí tuệ nhân tạo, gọi tắt là AI, để gợi ý phòng.',
  '{1}Cổng đầu tiên từ chối khoá truy cập của ứng dụng.',
  'Hệ thống {2}chuyển yêu cầu sang cổng thứ hai, rồi {3}lượt sau bỏ qua cổng đầu luôn.',
  'Cách tạm ngắt rồi thử lại sau một khoảng nghỉ gọi là {a}cầu dao, giúp mình khỏi chờ lại cùng một lỗi.'
],
  'A circuit breaker skips a failing AI gateway',
  tt([['Router','route',m.lam],['First','cloud',m.do],['Second','cloud',m.luc]],
  [[1,2,'Try first',1,{}],[2,1,'App key rejected',1,{tra:true,m:m.do}],[1,3,'Try second',2,{}],[1,3,'Next call',3,{m:m.luc}],['ghi',2,'Cooling down',3,{mk:'a',m:m.do}]],{c:48}),6);

them('kexau','Ai làm ngắt cầu dao',[
  'Nhưng nếu tiệm ngừng giao cho mọi khách chỉ vì một người ghi sai địa chỉ thì ai cũng có thể phá được.',
  'Trên mạng, {1}kẻ xấu có thể gửi dữ liệu sai hoặc gửi dồn dập để làm {a}cầu dao chung ngắt nhầm.',
  '{2}Mình giới hạn theo người dùng và địa chỉ mạng, rồi tách lỗi nhập sai và lỗi vượt hạn mức khỏi tín hiệu ngắt toàn hệ thống.'],
  'Separate client mistakes from provider failures',
  bt('shield-alert',350,560,300,m.cam)+T(350,800,'Incoming calls',{c:54})+
  b(1,mt(545,435,915,435,'Bad input',m.do)+md('a',T(1370,450,'Keep the circuit closed',{c:53,m:m.do})))+
  b(2,mt(545,710,915,710,'Too many',m.cam)+T(1370,725,'Limit the caller',{c:58,m:m.luc})),6);

them('doclai','Chỉ xem lịch',[
  'Nếu kho dữ liệu chính ngừng ghi, {1}mình vẫn có thể cho sinh viên xem bản chụp lịch còn dùng được và báo rõ {a}tuổi dữ liệu.',
  'Nhưng {2}bấm đặt phòng thì phải báo chưa đặt được, giống như tiệm cho xem mẫu hoa mà chưa nhận đơn.',
  'Trong lab, hệ thống hẹn thử lại sau ba mươi giây, còn khách vẫn biết chính xác mình đang ở chế độ chỉ đọc.'],
  'Read-only mode keeps the schedule visible',
  (()=>{const S=sodo();return S.nut('u',310,565,'Student',{loai:'user',w:350,h:210,c:54})+
  S.nut('a',935,565,'LabFlow',{loai:'app',w:380,h:210,c:54})+S.day('u','a')+
  b(1,S.nut('c',1580,355,'Snapshot',{loai:'cache',w:390,h:205,c:54})+S.day('a','c',{o1:-55,m:m.luc})+md('a',T(1580,525,'Show age',{c:50,m:m.luc})))+
  b(2,S.nut('w',1580,755,'No booking',{ic:'ban',w:390,h:205,c:52,m:m.do})+S.day('a','w',{o1:55,m:m.do})+T(920,890,'Retry after 30 seconds',{c:58,m:m.do}));})(),7);

them('cty','Bản đồ của đội trực',[
  'Ở công ty, đội vận hành giữ một bảng cạnh mã nguồn để {1}mỗi lần thêm lời gọi ra ngoài, người duyệt biết khách nào phải chờ.',
  '{2}Họ ghi người phụ trách, thời hạn và cách xử lý khi bên kia hỏng, rồi {3}thử ngắt thật trong môi trường thử nghiệm.',
  'Cả {a}kênh báo sự cố cũng phải độc lập, kẻo tiệm mất liên lạc mà mình cứ gọi đúng số ấy.'],
  'Review every new dependency before release',
  tramB([['file-plus','New call',m.cam],['clipboard-list','Record owner',m.lam],['flask-conical','Test failure',m.luc]],{y:470,r:115,c:55})+
  md('a',T(960,855,'Keep a separate incident channel',{c:59,m:m.nau})),7);

them('pv','Phỏng vấn về hợp đồng',[
  'Nhà cung cấp hứa ba số chín rồi thì em hứa luôn ba số chín với khách được chứ?',
  '{1}Em sẽ xem cả chuỗi. {a}Chỉ riêng bên đó mà dùng hết thời gian cho phép thì đội em chẳng còn chỗ cho lỗi của mình.',
  'Em cần số đo và phương án dự phòng trước khi ký.',
  '{2}Nếu chỉ dựa vào khoản bồi hoàn thì mình vẫn chưa biết sinh viên phải đợi bao lâu.'
],
  '“Can we promise our supplier’s uptime?”',
  pvH('timer','Check the whole chain and leave room for our own faults.','“They offer credits, so yes.”',{c:52}),8);

them('bt','Thử tháo một khâu',[
  'Bạn thử vẽ đường đặt phòng trong dự án của mình rồi khoanh những khâu mà thiếu một cái là khách phải dừng.',
  'Sau đó dùng số đo của từng khâu để ước lượng phần thời gian còn lại, nhớ ghi rõ giả định về lỗi chung.',
  'Cuối cùng, trong môi trường thử, bạn làm chậm một dịch vụ phụ và xem khách còn hoàn thành việc chính đúng hạn không.'],
  'Your turn',
  viec('Test the promise',['Map required links','Estimate time left','Slow one optional service'],'coder/viet'),8);

them('tom','Giao hoa đúng hẹn',[
  'Quay về bó hoa, {1}mình đọc kỹ lời hứa của từng bên rồi {2}tính xem cả chuỗi còn bao nhiêu phút.',
  '{3}Việc phụ thì để làm sau hoặc giới hạn thời gian chờ, còn {4}khi thiếu phần chính mình báo rõ cho khách.',
  'Giờ bạn có dám ký lời hứa cho LabFlow khi có người cố tình làm hỏng từng khâu không?',
  'Bài sau mình cùng bạn kiểm toán LabFlow và chốt mốc dự án một nhé.'
],
  'Four checks before making a promise',
  tom4([['receipt','Terms','Check the scope',m.nau,m.nenCam],['timer','Budget','Count minutes',m.lam,m.nenLam],['route','Isolation','Limit waiting',m.luc,m.nenLuc],['eye','Honesty','Show what is missing',m.do,m.nenDo]],'coder/mung','Next, audit LabFlow'));
