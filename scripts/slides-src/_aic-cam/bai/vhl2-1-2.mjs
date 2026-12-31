import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 1.2 — Đo từ chỗ người dùng đứng. Số lấy từ: mục 1–4, Demo 1–4 và tình huống 08:04 của LabFlow.
export const meta = {
  so:'1.2', slug:'01-02-chon-sli', web:'vhl-1-2-chon-sli',
  ten:'Chọn SLI theo hành trình người dùng và đo ở chỗ người dùng đứng',
  en:'Choosing SLIs per user journey and measuring them where users stand',
  icon:'📏', moc:'Đo từ phía người dùng', chuong:CH[1], sau:'1.3 · Ngân sách lỗi như công cụ ra quyết định: đóng băng, nhịp phát hành và cảnh báo tốc độ đốt',
  bar:[['shirt','The promise'],['list-checks','What counts'],['calendar','Stale data'],['eye','Where to look'],['filter','Clean counts'],['mail','The queue'],['shield-check','Trust'],['flag','Your turn']],
  lienKet:[['Observability','cuongthai.com/courses/observability-monitoring','ngoai'],['Background Jobs','cuongthai.com/courses/background-jobs','mail']],
  hoi:['Máy chủ ghi thành công thì sao khách vẫn thấy lỗi?', 'Có thể cửa vào đã trả lỗi trước khi máy chủ xử lý xong.', 'Xem thêm nhật ký ở cửa vào và đối chiếu với máy khách.'] };

them('on','Áo còn trong máy',[
  '“Máy giặt vẫn chạy ngon, em cứ yên tâm.” Chị chủ tiệm nói thế khi mình tới lấy áo đi làm.',
  'Mình nhìn qua cửa kính, thấy cái áo đang quay rất vui trong đó. Tám giờ rồi, mình thì sắp muộn.',
  'Bạn trực LabFlow cũng có lúc mừng vì máy vẫn chạy trong khi sinh viên đang đợi.',
  'Mình sẽ cùng bạn chọn cách đo để lần sau bảng theo dõi biết khách đang sốt ruột ở đâu.'
],
  bia('Is my shirt\nready?','Measure what the customer gets',bt('washing-machine',1430,365,250,m.lam)+nv('researcher/ngac',1430,945,390)));

them('hen','Khách cần gì',[
  'Nếu bạn nhận giặt áo, {1}khách cần biết lúc nào có thể tới lấy, rồi {2}đến giờ hẹn thì phải nhận đúng áo đã khô.',
  'Hai việc ấy có thể hỏng riêng, vì bảng giờ trả đồ có thể sai dù thợ giặt vẫn làm rất tốt.',
  'Ở LabFlow cũng thế, {3}mình tách việc xem lịch phòng khỏi việc {a}đặt phòng, rồi hỏi riêng từng việc thế nào mới gọi là tốt.'],
  'A pickup time and a ready shirt are different',
  bt('users',285,525,225,m.nau)+T(285,720,'Customer',{c:54})+
  b(1,mt(445,420,940,420,'Check pickup time',m.lam)+bt('calendar-clock',1100,420,185,m.lam))+
  b(2,mt(445,690,940,690,'Collect dry shirt',m.luc)+bt('shirt',1100,690,185,m.luc))+
  b(3,T(1550,440,'View rooms',{c:58,m:m.lam})+md('a',T(1550,710,'Book a room',{c:58,m:m.luc}))),1);

them('thuoc','Thước đo của khách',[
  'Chẳng hạn mình muốn biết trong các lượt đặt phòng hợp lệ, bao nhiêu lượt được trả lời {1}đúng cách và trong vòng ba trăm phần nghìn giây.',
  '{2}Mình lấy số lượt đạt cả hai điều kiện chia cho tổng số lượt hợp lệ, rồi nhân một trăm để ra phần trăm.',
  'Tỉ lệ đo được ấy gọi là chỉ báo mức dịch vụ, viết tắt là {a}SLI, còn mục tiêu mình hứa là SLO.'],
  'An SLI measures how often we deliver',
  T(960,310,'Room booking',{c:64})+
  b(1,bt('timer',375,535,195,m.cam)+T(1040,540,'Correct response within 300 ms',{c:62,m:m.cam,giua:true}))+
  b(2,md('a',T(960,745,'SLI = good attempts / valid attempts × 100%',{c:62,m:m.lam}))+T(960,880,'SLO = target for that ratio',{c:54,m:m.luc})),1);

them('doan1','Phòng đã kín',[
  'Có bạn bấm đặt phòng, máy trả lời ngay rằng phòng đã kín, mà kiểm tra lại thì đúng là kín thật.',
  'Nếu đang chấm khả năng trả lời của dịch vụ, mình tính thế nào?',
  'Một là lỗi vì bạn ấy chưa có phòng, hai là bỏ qua lượt này, ba là tính tốt vì hệ thống trả lời đúng.',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tính tốt, vì lượt ấy hợp lệ và máy báo đúng tình trạng phòng, còn lý do bạn hụt chỗ thì mình sẽ tìm riêng.'],
  'The room really is full. How do we score it?',
  cau3(hoiH('calendar-x-2'),460,['Failure: no booking','Exclude the attempt','Good: correct answer'],2,'tutor/nghi'),2);

them('loc','Chấm từng lượt',[
  'Bây giờ mình mở nhật ký ở cửa vào, giống như đứng ở quầy xem từng khách được trả lời ra sao.',
  '{1}Máy tự kiểm tra và lượt dò của khách quấy phá thì bỏ ra, vì chẳng ai trong đó đang đặt phòng.',
  'Với khách thật, {2}mình tính lỗi máy chủ và cả {3}lượt {a}đợi quá ngưỡng rồi bỏ đi, vì khách đã mất thời gian dù máy chưa trả lời.'],
  'Count slow cancellations as failures',
  hang([['bot','Probes and scanners','Exclude',m.xam],['server-off','Server failure','Bad',m.do],['timer-off','Late cancellation','Bad',m.do,'a']],{tu:1,c:58,cp:56,wt:1080}),2);


them('dem','Một giờ ở quầy',[
  'Trong nhật ký mẫu một giờ, {1}mình giữ lại một nghìn hai trăm lượt đặt phòng, rồi tìm thấy {2}hai mươi lăm lỗi phía máy chủ.',
  'Thêm {3}mười bảy lượt chờ lâu rồi bỏ đi, vậy còn một nghìn một trăm năm mươi tám lượt được phục vụ.',
  '{4}Chia cho tổng lượt đặt, mình được {a}chín mươi sáu phẩy năm phần trăm lượt phục vụ thành công.', 'Trong số ấy, bao nhiêu lượt còn kịp hạn?'],
  'How many attempts got a valid response?',
  tinh([['Valid attempts','One hour','1,200'],['Server failures','1,200 − 25','1,175',m.do],['Late exits','1,175 − 17','1,158',m.cam],['Availability','1,158 / 1,200','96.50%',m.luc,'a']],{c:52,chia:[0.34,0.37]}),2);

them('nhanh','Chờ bao lâu',[
  'Nhưng mình tới lấy áo lúc tám giờ mà mãi mới được trả thì vẫn muộn làm, nên mình chấm thêm tốc độ.',
  'Trong cùng một nghìn hai trăm lượt, {1}chỉ có một nghìn lẻ năm mươi ba lượt vừa được xử lý đúng vừa kịp hạn.',
  '{2}Tính ra {a}gần tám mươi tám phần trăm, thấp hơn hẳn điểm vừa rồi, nên đội có lý do để xem chỗ nào làm sinh viên chờ.'],
  'Fewer responses arrive within 300 ms',
  T(960,310,'1,200 valid attempts',{c:70})+
  b(1,phan(145,435,1630,155,[['1,053 on time',1053,m.luc],['147',147,m.do]])+T(1570,675,'Late or failed',{c:50,m:m.do}))+
  b(2,md('a',T(960,805,'1,053 / 1,200 = 87.75%',{c:84,m:m.luc}))),2);

them('lich','Tấm bảng cũ',[
  'Còn chuyện phòng kín lúc nãy, bạn nhớ tấm bảng giờ trả đồ ở tiệm chứ?',
  'Nếu chị chủ quên sửa giờ hẹn trên bảng, mình đọc nhanh mấy cũng đến nhầm giờ.',
  'Với lịch phòng, {1}máy có thể trả lời trong tám phần nghìn giây mà {2}bản lịch đã cũ tới {a}chín mươi giây.',
  'Thế là bạn thấy phòng trống, bấm đặt thì mới biết đã có người lấy mất.'],
  'A fast reply can show an old schedule',
  bt('calendar-days',315,500,265,m.lam)+T(315,745,'Room list',{c:60})+
  b(1,mt(490,490,810,490,'8 ms',m.luc)+bt('monitor',975,490,230,m.luc)+T(975,745,'Available',{c:60,m:m.luc}))+
  b(2,mt(1130,490,1360,490,'',m.do)+bt('clock-alert',1535,490,230,m.do)+md('a',T(1535,745,'90 s old',{c:60,m:m.do}))),3);

them('tuoi','Tuổi bản lịch',[
  'Mình ghi giờ tạo bản lịch gốc và giữ nguyên giờ ấy dù có chép lại bao nhiêu lần.',
  '{1}Lấy giờ đọc trừ giờ tạo, bạn biết lịch đã cũ bao lâu.',
  'Trong ngày giả lập, {2}chỉ tám mươi bảy phần trăm lượt xem thấy lịch chưa quá mười giây tuổi.',
  '{3}Vậy trong chín mươi lăm nghìn lượt, có {a}hơn mười hai nghìn lượt thấy lịch quá cũ dù máy trả lời rất nhanh.'
],
  'Only 87% of room views meet the age limit',
  T(465,290,'95,000 views',{c:58})+luoi(170,365,560,[])+
  b(1,T(1300,340,'Read time − original time',{c:56,m:m.lam})+T(1300,430,'Limit: 10 seconds',{c:54}))+
  b(2,luoi(170,365,560,[[87,m.luc]])+T(1300,620,'82,650 fresh',{c:78,m:m.luc}))+b(3,luoi(170,365,560,[[87,m.luc],[13,m.do]])+md('a',T(1300,820,'12,350 stale',{c:78,m:m.do}))),3);

them('sua','Sửa đúng tấm bảng',[
  'Nếu bảng sai thì mình sửa đúng dòng của chiếc áo ấy, chứ đâu cần dẫn cả hàng khách vào phòng giặt.',
  'Ở LabFlow, {1}ngay khi ghi xong lượt đặt, mình cập nhật hoặc xoá {a}bản lịch của đúng phòng đó để lần đọc sau lấy lại thông tin.',
  '{2}Dồn hết lượt xem về cơ sở dữ liệu chính giữa giờ đông thì có thể làm nghẽn luôn đường đặt phòng.'],
  'Refresh the affected room after booking',
  (()=>{const S=sodo();return S.nut('b',315,475,'Booking',{loai:'app',w:365,h:205,c:54})+
  S.nut('d',940,475,'Main database',{loai:'db',w:425,h:220,c:50})+S.day('b','d')+T(615,416,'Save',{c:46,m:m.nau})+
  b(1,S.nut('c',1580,475,'Room copy',{loai:'cache',w:390,h:210,c:52,mk:'a'})+S.day('d','c',{m:m.luc})+T(1268,416,'Refresh',{c:46,m:m.luc}))+
  b(2,bt('triangle-alert',410,790,125,m.do)+T(1060,795,'All reads on the main database? Risk to writes.',{c:49,giua:true,m:m.do,w:1170}));})(),3);

them('trong','Nhìn từ phòng giặt',[
  'Chị chủ tiệm đứng trong phòng giặt thì chỉ thấy áo đã vào máy, còn khách bị kẹt ngoài cửa thì chị chẳng biết.',
  'Trong một phép thử, {1}máy ứng dụng thấy tám mươi tám lượt, ghi thành công tám mươi sáu lượt nên tự chấm gần chín mươi tám phần trăm.',
  '{2}Nhưng bên ngoài có cả trăm lượt, mà chỉ {a}bảy mươi hai lượt nhận được câu trả lời thành công.'],
  'The app sees 88 of 100 attempts',
  T(960,295,'One lab run',{c:62})+
  b(1,dongho(490,610,205,86/88,'97.73%',m.lam,{c:81,p:'App: 86 of 88',cp:50}))+
  b(2,dongho(1430,610,205,0.72,'72%',m.do,{c:91,p:'Client: 72 of 100',cp:50,mk:'a'})),4);

them('mat','Mười bốn lượt mất dấu',[
  'Mình lần theo từng lượt từ ngoài vào, {1}sáu lượt không kết nối được tới cửa, rồi {2}sáu lượt nữa gặp lỗi ngay tại đó.',
  'Trong số lọt vào, {3}hai lượt lỗi ở máy ứng dụng.', '{4}Tám lượt thì cửa vào ngừng chờ và báo hết giờ, còn sáu lượt thì chính khách ngắt kết nối trước.',
  'Vậy mà {a}máy vẫn ghi thành công cho cả mười bốn lượt ấy, giống như áo khô sau khi mình đã đi làm.'],
  'Where did the 28 failures happen?',
  tt([['Client','smartphone',m.nau],['Edge','shield',m.cam],['App','server',m.lam]],
  [[1,2,'6 cannot connect',1,{rot:true,m:m.do}],[2,1,'6 fail at edge',2,{m:m.do}],[3,2,'2 app errors',3,{m:m.do}],[2,1,'8 timeouts (504)',4,{m:m.do}],[1,2,'6 clients leave (499)',4,{m:m.do}],['ghi',3,'14 late successes',4,{m:m.luc,mk:'a'}]],{c:46}),4);

them('ngoai','Đặt người ở cửa',[
  'Vậy {1}mình xem nhật ký của máy chuyển tiếp ở cửa vào, vì ở đó có ghi cả lúc khách bỏ đi lẫn lỗi bên trong.',
  'Nhưng nếu chẳng ai tới được cửa, {2}mình cần một lượt thử định kỳ từ ngoài, kể cả lúc tiệm vắng.',
  '{3}Lượt thử theo kịch bản, nên mình còn đối chiếu {a}số đo từ máy khách thật, dù mạng yếu hoặc mất báo cáo có thể làm lệch kết quả.'],
  'Three views reveal different failures',
  (()=>{const S=sodo();return S.nut('a',1570,585,'App',{loai:'app',w:350,h:210,c:57})+
  b(1,S.nut('e',950,585,'Edge proxy',{ic:'route',w:390,h:210,c:54,m:m.lam})+T(950,760,'Access log',{c:46,m:m.lam})+S.day('e','a',{m:m.lam}))+
  b(2,S.nut('p',310,365,'Probe',{ic:'scan-eye',w:360,h:210,c:54,m:m.cam})+S.day('p','e',{o2:-55,m:m.cam}))+
  b(3,S.nut('u',310,795,'Real users',{loai:'phone',w:360,h:210,c:52,mk:'a'})+S.day('u','e',{o2:55})+T(1200,860,'Check against client reports',{c:52,m:m.nau}));})(),4);

them('doan2','Một giờ có sáu đoạn',[
  'Quay lại giờ đặt phòng lúc nãy, năm đoạn đầu thưa khách, đoạn cuối đông hẳn lên.',
  'Bạn chấm cả giờ theo cách nào? Một là lấy trung bình sáu tỉ lệ, hai là gộp số lượt rồi chia, ba là chọn đoạn đông nhất.',
  'Dừng video và đoán nhé.|2.6',
  '{1}Gộp số lượt, vì nếu chia đều cho sáu thì mỗi đoạn có tiếng nói ngang nhau, dù số lượt khác xa.'],
  'How do we combine six ten-minute samples?',
  cau3(hoiH('chart-column'),460,['Average six percentages','Pool counts, then divide','Use the busiest interval'],1,'reviewer/ngac'),5);

them('dong','Đoạn đông nhất',[
  'Bạn nhìn {1}năm đoạn đầu, mỗi đoạn chỉ từ tám mươi tới một trăm mười lượt, vậy mà {2}đoạn cuối có tới {a}bảy trăm bốn mươi.',
  'Tức là riêng mười phút cuối đã chiếm hơn nửa số lượt cả giờ, nên đâu thể coi nó như một phần sáu.',
  'Chọn riêng đoạn đông thì lại bỏ mất những khách tới sớm, mà họ cũng đã đứng đợi ở quầy.'],
  'Most attempts came in the last ten minutes',
  cdung([['07:00',80,m.lam],['07:10',90,m.lam],['07:20',85,m.lam],['07:30',95,m.lam],['07:40',110,m.lam]],{tu:1,mot:true,w:1380,max:800,h:490,c:60,cn:50})+
  cdung([['07:50',740,m.do,'a']],{tu:2,x:1510,w:280,max:800,h:490,c:60,cn:50})+
  b(2,T(170,315,'740 of 1,200 attempts',{a:'start',c:64,m:m.do})),5);

them('gop','Cộng lượt trước',[
  'Vì đoạn đông nhất cũng là đoạn tệ nhất nên {1}trung bình sáu tỉ lệ cho ra gần chín mươi chín phần trăm, nghe khá yên tâm.',
  '{2}Cộng lượt tốt rồi chia cho tổng lượt hợp lệ thì mình trở về {a}chín mươi sáu phẩy năm phần trăm.',
  'Chênh hơn hai điểm phần trăm, đủ để mình phải nhìn lại báo cáo trước khi bảo sinh viên cứ thử lại nhé.'],
  'Averaging percentages hides the busy period',
  T(960,290,'One hour of bookings',{c:60})+
  b(1,T(520,465,'Mean of six ratios',{c:58,m:m.cam})+T(520,655,'98.90%',{c:98,m:m.cam}))+
  b(2,T(1400,465,'All attempts',{c:58,m:m.luc})+md('a',T(1400,655,'96.50%',{c:98,m:m.luc}))+T(960,875,'1,158 good responses out of 1,200',{c:58})),5);

them('mail','Nhận việc và làm xong',[
  'Ở tiệm, chị chủ nhận áo rất nhanh, nhưng từ lúc nhận tới lúc trả còn cả một hàng áo đang đợi.',
  'Thư xác nhận đặt phòng cũng vậy, {1}máy báo đã nhận việc ngay, rồi {2}việc nằm chờ tới lượt xử lý.',
  'Mình đo {3}từ lúc xếp hàng đến lúc {a}dịch vụ gửi thư nhận chuyển tiếp, rồi đếm bao nhiêu việc xong trong sáu mươi giây.'],
  'Accepting a job is just the start',
  tt([['Booking','calendar-check',m.lam],['Queue','list',m.cam],['Sender','mail',m.luc]],
  [[1,2,'Enqueue',1,{}],[2,1,'Accepted',1,{tra:true}],['ghi',2,'Waiting',2,{m:m.cam}],[2,3,'Send',3,{}],[3,2,'Accepted within 60 s',3,{tra:true,mk:'a'}]],{c:48}),6);


them('kexau','Khách báo giả',[
  'Nếu tiệm cứ nghe điện thoại báo áo chưa khô là gọi thợ dậy thì ai đó có thể quấy cả đêm.',
  'Trên mạng, {1}kẻ xấu cũng gửi báo cáo giả như thể sinh viên thật đang gặp lỗi.',
  '{2}Mình giới hạn số báo cáo, kiểm tra cấu trúc dữ liệu và {a}đối chiếu nhật ký ở cửa với lượt thử độc lập.',
  '{3}Nếu chỉ có báo cáo chưa xác thực từ máy khách thì mình chưa gọi người trực hay tự lùi bản.'],
  'Check client reports before waking anyone',
  bt('phone-call',320,470,220,m.do)+T(320,695,'Client reports',{c:54})+
  b(1,mt(490,475,790,475,'Unverified',m.do)+bt('shield-question',960,475,225,m.cam))+
  b(2,T(960,895,'Rate limits and schema checks at intake',{c:52,m:m.lam})+mt(1110,475,1390,475,'Check',m.lam)+bt('clipboard-check',1550,475,200,m.luc)+md('a',T(1550,695,'Edge + probe',{c:55,m:m.luc})))+
  b(3,T(960,725,'Hold alerts',{c:54,m:m.do})),7);

them('cty','Cùng chấm một lượt',[
  'Ở công ty, đội sản phẩm và kỹ thuật thống nhất trước {1}khách làm việc gì, thế nào là tốt và đo ở đâu.',
  'Họ viết quy tắc cạnh mã nguồn để {2}lần sửa sau có người xem lại, chứ đang có lỗi mà đổi cách chấm thì dễ đẹp điểm lắm.',
  '{3}Sau sự cố, nếu khách kêu mà bảng vẫn xanh, cả đội phải tìm {a}điểm mù và bổ sung cách đo.'],
  'Review the rules before an incident',
  tramB([['file-text','Write the rules',m.lam],['git-pull-request','Review changes',m.cam],['eye','Find blind spots',m.luc,'a']],{y:460,r:120,c:54})+
  T(960,860,'Which complaint did we miss?',{c:58}),7);

them('pv','Chọn chỗ đo',[
  'Muốn đo sát người dùng, sao em không bỏ nhật ký máy chủ và chỉ nghe báo cáo từ trình duyệt?',
  '{1}Em giữ cả hai, vì {a}mạng yếu có thể làm khách chậm. Lúc mất mạng thì báo cáo cũng có thể chẳng gửi được.',
  'Em cần đối chiếu với lượt thử từ ngoài để biết lỗi nằm đâu.',
  '{2}Nếu cứ thấy khách báo chậm là lùi bản ngay thì mình có thể bỏ qua lỗi đường truyền.'
],
  '“Why not use browser reports alone?”',
  pvH('wifi-off','Lost reports and weak networks can skew the result.','“Roll back on any slow report.”',{c:52}),8);

them('bt','Tự chấm lại',[
  'Bạn thử lấy một nghìn hai trăm lượt đặt phòng lúc nãy, chấm tốt cả mười bảy lượt khách bỏ đi rồi xem điểm đẹp thêm bao nhiêu.',
  'Sau đó, bạn nới giới hạn tuổi lịch từ mười lên sáu mươi giây trên dữ liệu mẫu và đếm lượt vẫn thấy lịch cũ.',
  'Cuối cùng, tìm trong dự án của bạn một việc máy báo đã nhận rồi mới làm, và ghi rõ khi nào người dùng thật sự nhận được kết quả.'],
  'Your turn',
  viec('Check three measures',['Treat 17 late exits as successes','Try a 60-second age limit','Find a job that finishes later'],'coder/viet'),8);

them('tom','Về lấy áo',[
  'Mình quay lại tiệm, {1}hỏi đúng việc khách cần, rồi {2}đứng ở quầy để biết có ai chờ mãi mà chưa được trả áo.',
  '{3}Khi cộng sổ thì cộng lượt trước, còn {4}việc làm sau phải theo đến tận lúc xong.',
  'Giờ bạn đã biết có bao nhiêu lượt hỏng.',
  'Nếu chúng dồn vào một buổi sáng thì chiều nay mình còn đủ ngân sách lỗi để phát hành không?'
],
  'What counts as a good experience?',
  tom4([['shirt','Journey','What did they need?',m.cam,m.nenCam],['eye','Location','Who saw the error?',m.lam,m.nenLam],['list-checks','Counts','Add before dividing',m.luc,m.nenLuc],['mail','Completion','Follow the job',m.do,m.nenDo]],'coder/mung','Next, can we ship?'));
