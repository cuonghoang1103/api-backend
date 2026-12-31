import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 1.1 — Mỗi số 9 đổi bao nhiêu phút và bao nhiêu tiền. Số lấy từ: mục 1, 2 và Demo 1–4, tình huống cao điểm LabFlow.
export const meta = {
  so: '1.1', slug: '01-01-so-chin', web: 'vhl-1-1-so-chin',
  ten: '99,9%, 99,99% hay 99,999%: số phút, số tiền và mỗi số 9 đòi hỏi gì',
  en: '99.9% vs 99.99% vs 99.999%: minutes, money and what each nine demands',
  icon: '⏱️', moc: 'Giá của một số 9', chuong: CH[1], sau: '1.2 · Chọn SLI theo hành trình người dùng và đo ở chỗ người dùng đứng',
  bar: [['bus','The promise'], ['timer','Time left'], ['moon','Night shift'], ['users','Rush hour'], ['route','Backup routes'], ['coins','The price'], ['shield-check','The decision'], ['flag','Your turn']],
  lienKet: [['System Design','cuongthai.com/courses/system-design','hen']],
  hoi: ['Thêm một số chín thì đội trực có thêm bao nhiêu thời gian?', 'Thời gian được phép gián đoạn chỉ còn một phần mười.', 'Trong ba mươi ngày, từ hơn bốn mươi ba phút xuống hơn bốn phút.'] };

them('on', 'Xe chưa đến', [
  'Bảy giờ sáng, bạn nhỏ đứng trước cổng, đeo ba lô mà chưa thấy xe đưa đón đâu.',
  'Bố gọi hỏi thì nhà xe bảo tháng này vẫn đúng giờ gần như tuyệt đối, rồi đọc một dãy số chín.',
  'Bạn nhỏ hỏi lại, vậy con có kịp vào lớp không?',
  'Mình muốn bạn cũng hỏi khó như thế khi đội đặt phòng LabFlow định hứa thêm một số chín, rồi tự tính xem lời hứa ấy đáng giá bao nhiêu.'],
  bia('One more nine\non the clock','How much time can we buy?',bt('bus-front',1440,365,240,m.cam)+nv('builder/lo',1440,945,400)));

them('hen', 'Hẹn ở cổng', [
  'Nếu nhà xe hứa đón đúng giờ thì {1}mình nhìn đồng hồ ở cổng, vì xe nổ máy sớm trong bãi thì mình vẫn phải đợi.',
  'Với LabFlow, mình hứa {2}trong ba mươi ngày, sinh viên có thể đặt phòng ít nhất {a}chín mươi chín phẩy chín phần trăm thời gian.',
  'Mục tiêu mức dịch vụ ấy gọi tắt là SLO, còn phần thời gian được phép gián đoạn thì mình tính ngay đây.'],
  'The promise starts at the gate',
  bt('bus-front',300,480,275,m.cam)+T(300,700,'Depot',{c:58})+
  b(1,mt(485,480,830,480,'Pickup',m.nau)+tron('clock',990,480,130,m.lam)+T(990,700,'School gate',{c:58}))+
  b(2,ten(1160,480,1330,480,{m:m.luc})+bt('calendar-check',1580,410,190,m.luc)+md('a',T(1580,610,'99.9%',{c:90,m:m.luc}))+T(1580,700,'30-day SLO',{c:52})),1);

them('phut', 'Đổi phần trăm ra phút', [
  'Để biết được phép trễ bao lâu, {1}mình nhân ba mươi ngày với hai mươi bốn giờ, rồi nhân sáu mươi phút mỗi giờ.',
  'Trong bốn mươi ba nghìn hai trăm phút ấy, {2}lấy một trăm phần trăm trừ đi phần đã hứa thì còn một phần nghìn.',
  '{3}Nhân số phút với phần nghìn ấy, bạn có {a}hơn bốn mươi ba phút cho mọi lần gián đoạn cộng lại, nên mình gọi phần đó là ngân sách lỗi.'],
  'How much downtime fits in 30 days?',
  tinh([['Total minutes','30 × 24 × 60','43,200 min'],['Allowed share','100% − 99.9%','0.1%',m.cam],['Error budget','43,200 × 0.001','43.2 min',m.luc,'a']],{c:52,chia:[0.31,0.39]}),2);

them('chin', 'Thêm một chữ số', [
  'Nhà xe muốn hứa chặt hơn, nhưng {1}cứ thêm một số chín thì phần được phép trễ chỉ còn một phần mười.',
  '{2}Từ hơn bốn mươi ba phút, bạn còn hơn bốn phút cho cả tháng khi chọn chín mươi chín phẩy chín chín phần trăm.',
  '{3}Đến số chín thứ năm, {a}chỉ còn gần hai mươi sáu giây, nên mình vừa tìm được chìa khoá xe là có khi hết giờ rồi.'],
  'Each extra nine cuts the budget tenfold',
  [['99.9%',1000,'43.2 min',m.lam],['99.99%',100,'4.32 min',m.cam],['99.999%',10,'25.92 s',m.do]].map(([label,w,value,color],i)=>{
    const y=340+i*230, t=T(510+w,y,value,{a:'start',c:60,m:color,giua:true});
    return T(440,y,label,{a:'end',c:56,giua:true})+b(i+1,hop(480,y-55,w,110,{n:color,r:0})+(i===2?md('a',t):t));
  }).join(''),2);

them('doan1', 'Đêm có bản vá', [
  'Giờ bạn trực LabFlow, cả tháng chỉ có một lần dừng để vá máy, mất ba mươi phút.',
  'Nếu nhìn từ cổng, mức nào cao nhất vẫn đạt được trong ba mức vừa tính?',
  'Một là ba số chín, hai là bốn số chín, ba là năm số chín vì mình đã báo trước.',
  'Dừng video và đoán nhé.|2.6',
  '{1}Ba số chín thôi, vì ba mươi phút đã quá mức của cả hai lựa chọn kia, dù mình có báo trước.'],
  'A planned stop lasts 30 minutes',
  cau3(hoiH('wrench'),460,['Three nines','Four nines','Five, with notice'],0,'translator/nghi'),2);

them('dem', 'Từ lúc khách chờ', [
  'Vậy nếu xe hỏng bất ngờ thì tính từ lúc nào, lúc người lái nhận điện thoại hay lúc khách bắt đầu đợi?',
  'Trong ca trực giả định lúc ba giờ sáng, {1}LabFlow đã lỗi một phút mới reo chuông, rồi {2}mình mất ba phút để tỉnh ngủ và mở máy.',
  '{3}Đọc nhật ký tìm nguyên nhân mất thêm năm phút, {4}rồi quay lại bản cũ và kiểm tra người dùng đặt được phòng mất {a}bốn phút nữa.'],
  'The clock starts with the first failure',
  truc(210,755,1500,[[0,'03:00'],[1/13,'+1'],[4/13,'+4'],[9/13,'+9'],[1,'+13 min']],{c:46})+
  phan(210,505,1500,142,[['',1,m.do,1],['Wake up',3,m.cam,2],['Diagnose',5,m.lam,3],['Revert & verify',4,m.luc,4,'a']])+
  b(1,T(268,365,'Alert',{c:55,m:m.do})+ten(268,390,268,480,{m:m.do})),3);

them('tay', 'Mười ba phút', [
  'Cộng lại là mười ba phút, {1}vẫn nằm trong ngân sách ba số chín nếu tháng ấy chỉ hỏng một lần.',
  'Nhưng {2}với bốn số chín, {a}ngay một lần như vậy đã ngốn hơn ba lần ngân sách tháng.',
  'Thế nên mình cần máy tự phát hiện lỗi và chuyển khách sang chỗ còn chạy, để bạn trực có thời gian tìm ra vì sao xe hỏng.'],
  'One manual recovery takes 13 minutes',
  T(960,295,'13 min / monthly budget',{c:64})+
  b(1,muc(160,465,1600,'99.9%',13/43.2,'30.1%',{c:56,m:m.luc,h:95}))+
  b(2,T(160,755,'99.99%',{c:56,a:'start'})+md('a',T(1760,755,'300.9%',{c:60,m:m.do,a:'end'}))+
  phan(160,785,1600,95,[['Budget',4.32,m.cam],['Over budget',8.68,m.do]])),3);

them('dong', 'Cùng hai phút', [
  'Có hôm xe trễ hai phút mà chỉ một bạn đứng chờ, có hôm cả nhóm đứng chờ đúng hai phút ấy.',
  'Trong ví dụ LabFlow, nếu đếm từng yêu cầu hợp lệ thì {1}với tải trung bình, hai phút sập làm hỏng khoảng một trăm sáu mươi bảy lượt.',
  'Nhưng {2}tám giờ sáng mở đăng ký, lượng yêu cầu tăng {a}một trăm bốn mươi bốn lần so với trung bình, nên hơn hai mươi bốn nghìn lượt gặp lỗi.'],
  'Two minutes down at two different times',
  cdung([['Average traffic',167,m.lam],['08:00 opening',24019,m.do,'a']],{tu:1,max:25000,h:490,c:64,cn:54,sf:v=>v.toLocaleString('en-US')})+
  T(150,300,'Failed requests',{c:52,a:'start',m:m.xam})+b(2,T(150,435,'144× the traffic',{a:'start',c:68,m:m.do})),4);

them('luot', 'Đếm lượt, đếm người', [
  'Nếu mỗi bạn chỉ bấm một lần thì mỗi lượt hỏng là một bạn bị ảnh hưởng, nhưng mình biết có bạn bấm lại nhanh hơn cả chuông báo.',
  'Vậy mình chỉ đếm lượt, vì {1}trong khoảng ba triệu sáu trăm nghìn lượt một tháng, {2}ba số chín cho phép hỏng khoảng ba nghìn sáu trăm lượt.',
  '{3}Hai phút cao điểm đã ngốn {a}hơn sáu lần mức ấy, dù đồng hồ vẫn còn dư.'],
  'Count failed attempts before counting people',
  T(960,300,'30 days of valid requests',{c:52})+
  b(1,T(960,440,'3,602,880',{c:94,m:m.lam}))+
  b(2,mt(960,480,960,615,'× 0.001',m.cam,{dx:170,dy:0})+T(960,715,'3,602.88 → at most 3,602 failures',{c:65,m:m.cam}))+
  b(3,md('a',T(960,880,'24,019 failures at peak  >  6× the budget',{c:60,m:m.do}))),4);

them('doan2', 'Đổi xe bốn lần', [
  'Nhà xe mua thêm xe dự phòng, nhưng mỗi lần đổi xe, cả nhóm phải chờ chín mươi giây.',
  'Tháng này LabFlow cũng phải chuyển sang máy dự phòng bốn lần, mỗi lần ngừng đúng chín mươi giây.',
  'Nếu tính theo thời gian trong ba mươi ngày, mình giữ được bốn số chín không?', 'Một là có vì đã có máy dự phòng, hai là trượt, ba là còn tuỳ giờ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Trượt rồi, vì mình đang tính thời gian ngừng dịch vụ, nên có máy dự phòng hay chuyển lúc vắng thì khách vẫn phải đợi.'],
  '30-day uptime: four stops of 90 seconds each',
  cau3(hoiH('route'),460,['Yes, we have a backup','No, we miss the target','It depends on the hour'],1,'buddy/ngac'),5);

them('doi', 'Xe dự phòng tới muộn', [
  'Mình cộng {1}bốn lần chín mươi giây, ra sáu phút chờ, {2}đã vượt mức {a}hơn bốn phút dù chẳng có lỗi nào khác.',
  'Nếu {3}mỗi lần chuyển chỉ mất ba mươi giây thì tổng còn hai phút, nên bạn có thêm chỗ cho những lần hỏng khác.',
  'Vì thế khi diễn tập, mình bấm giờ từ lỗi đầu tiên đến khi khách lại đặt được phòng ổn định.'],
  'A backup still costs time to reach',
  truc(250,800,1440,[[0,'0'],[1/3,'2 min'],[0.72,'4.32 min',m.do],[1,'6 min']],{c:51})+
  b(1,phan(250,315,1440,135,Array.from({length:4},()=>['90 s',90,m.nau])))+
  b(2,md('a','<path d="M1287 245 V790" stroke="#c0392b" stroke-width="8" stroke-dasharray="18 12"/>')+T(1287,235,'99.99% limit',{c:48,m:m.do}))+
  b(3,phan(250,580,480,130,Array.from({length:4},()=>['30 s',30,m.luc]),{c:44})+T(930,660,'Faster switch',{c:52,m:m.luc})),5);

them('chung', 'Hai xe chung đường', [
  'Nhưng xe thứ hai cũng vô ích nếu cả hai cùng mắc kẹt trên một đoạn đường bị chặn.',
  'Ở LabFlow, {1}hai máy ứng dụng có thể cùng phải hỏi {a}một cơ sở dữ liệu, nên {2}khi cơ sở dữ liệu ngừng, cả hai đều chịu.',
  'Mình tách chỗ có thể hỏng chung, rồi thử xem một máy còn sống có đủ sức đón hết khách không.', 'Hai máy mạnh như nhau, mỗi máy đang dùng bảy mươi phần trăm công suất.',
  '{3}Dồn hết về một máy thì lượng việc cần tới một trăm bốn mươi phần trăm công suất, quá sức rồi.'],
  'Both servers can depend on one database',
  (()=>{const S=sodo();return S.nut('u',280,525,'Students',{loai:'user',w:330,h:205,c:52})+
  S.nut('a',930,350,'App A · 70%',{loai:'app',w:450,h:200,c:50})+S.nut('b',930,700,'App B · 70%',{loai:'app',w:450,h:200,c:50})+
  S.day('u','a',{o1:-45})+S.day('u','b',{o1:45})+
  b(1,S.nut('d',1590,525,'Database',{loai:'db',w:390,h:220,c:52,mk:'a'})+S.day('a','d',{o2:-50})+S.day('b','d',{o2:50}))+
  b(2,tron('x',1590,325,54,m.do))+b(3,T(960,910,'One app left?  70% + 70% = 140% load',{c:56,m:m.do}));})(),5);

them('lab', 'Đổi nơi nhận yêu cầu', [
  'Trong phép thử đọc danh sách phòng, {1}máy thứ nhất ngừng hai giây mà bên điều phối cứ chờ hai lần kiểm tra hụt mới chịu bỏ máy đó.',
  'Thế là {2}trong một trăm chín mươi sáu lượt, {a}bốn mươi hai lượt gặp lỗi.',
  '{3}Lần sau, bên điều phối kiểm tra nhanh hơn và chuyển ngay lượt đọc khi mất kết nối. Thế là cả một trăm chín mươi sáu lượt đều thành công.'],
  'A lab test with 196 reads per run',
  tt([['Reader','users',m.nau],['Router','route',m.cam],['App A','server-off',m.do],['App B','server',m.luc]],
  [[2,3,'Run 1: A fails',1,{rot:true,m:m.do}],[2,1,'42 errors',2,{m:m.do,mk:'a'}],[2,4,'Run 2: retry the read',3,{m:m.luc}],[4,2,'Retry succeeds',3,{tra:true}],[2,1,'196 OK in total',3,{tra:true}]],{c:46}),5);

them('viet', 'Đọc khác với trả tiền', [
  'Thấy xe đổi nhanh thế, mình cũng muốn chuyển luôn mọi yêu cầu sang máy khác, nhưng {1}đọc lại danh sách phòng thì chẳng làm thay đổi chỗ nào.',
  '{2}Còn lúc trả tiền, máy đầu có thể đã trừ tiền rồi mới mất kết nối, nên {a}gửi lại bừa có thể khiến khách bị trừ tiền hai lần.',
  '{3}Muốn thử lại an toàn, bên nhận phải dùng cùng một mã giao dịch để nhận ra lần gửi trùng.'],
  'A lost reply can hide a completed payment',
  bt('wallet',310,490,250,m.cam)+T(310,720,'Customer',{c:56})+
  b(1,mt(500,365,1100,365,'Read again',m.luc)+bt('list-checks',1340,365,160,m.luc))+
  b(2,mt(500,635,1100,635,'Pay again?',m.do)+bt('coins',1290,615,160,m.do)+bt('coins',1520,615,160,m.do)+md('a',T(1400,785,'Risk of a double charge',{c:56,m:m.do})))+
  b(3,T(960,925,'Reuse the same key and check for duplicates',{c:54,m:m.lam})),5);

them('mua', 'Mua thêm một số chín', [
  'Giờ nhà xe gửi bảng giá, mà mình suýt chỉ nhìn tiền mua xe, quên mất còn phải trả công người lái.',
  'Trong bảng giả định của bài, {1}ba số chín tốn một nghìn ba trăm năm mươi đô la mỗi tháng, tính cả máy lẫn người.',
  '{2}Lên bốn số chín tốn mười nghìn tám trăm, trong đó {a}bảy nghìn là công vận hành, {3}còn năm số chín thì tổng lên ba mươi hai nghìn.'],
  'Monthly cost in one hypothetical model',
  bang2(['Target','Machines','People','Total'],[['99.9%','$350','$1,000','$1,350',m.lam],['99.99%','$3,800','$7,000','$10,800',m.cam,['a',2]],['99.999%','$14,000','$18,000','$32,000',m.do]],{tu:1,c:60,chia:[0.24,0.25,0.25,0.26]}),6);

them('gia', 'Giá từng phút', [
  'Để biết có đáng mua không, {1}mình trừ hai hoá đơn đầu, ra thêm chín nghìn bốn trăm năm mươi đô la.',
  '{2}Đổi lại, trần gián đoạn giảm gần ba mươi chín phút, nên {3}chia tiền cho số phút ấy thì {a}mỗi phút giá khoảng hai trăm bốn mươi ba đô la.',
  'Đó là giá theo mô hình dùng hết ngân sách ở cả hai mức, chứ nhà xe đâu có bán từng phút cho mình.'],
  'What does the fourth nine cost per minute?',
  tinh([['Extra cost','$10,800 − $1,350','$9,450'],['Less downtime','43.2 − 4.32','38.88 min',m.cam],['Per minute','$9,450 / 38.88','≈ $243.06',m.luc,'a']],{c:52,chia:[0.31,0.39]}),6);

them('chon', 'Từng chuyến một', [
  'Với giả định {1}mỗi phút ngừng đặt phòng gây thiệt hại tám đô la, mình giữ ba số chín và dành sức bảo vệ buổi mở đăng ký.',
  'Còn {2}cổng thanh toán mất sáu trăm đô la mỗi phút thì {a}số chín thứ tư đáng cân nhắc nếu hệ thống chịu được.',
  'Nhưng {3}mua số thứ năm tốn hơn năm nghìn đô la mỗi phút cứu thêm, nên ngay cả cổng ấy cũng khó biện minh bằng tiền.'],
  'Compare the loss with the price of a minute',
  bang2(['Per minute','Loss from downtime','Cost of extra uptime'],[
    ['Lab booking','$8','Fourth nine: $243.06',m.lam],
    ['Payments','$600','Fourth nine: $243.06',m.luc,['a',2]],
    ['Payments','$600','Fifth nine: $5,452.67',m.do]],{tu:1,c:48,chia:[0.26,0.32,0.42]}),6);

them('kexau', 'Làm xe chậm từng chút', [
  'Kẻ xấu có thể làm nhà xe lỡ hẹn mà chẳng cần chặn hết đường, vì {1}hắn chỉ cần gửi nhiều yêu cầu nặng khiến khách thật chờ quá lâu.',
  'Nếu đếm mọi lỗi thô, {2}cả lượt bị từ chối vì gửi quá dồn dập cũng có thể {a}làm đội trực tưởng đã hết ngân sách.',
  '{3}Mình giới hạn tần suất ngay cửa vào, tách lỗi do khách quấy phá và vẫn tính những lượt hợp lệ bị ảnh hưởng.'],
  'Keep abusive traffic out of the count',
  (()=>{const S=sodo();return S.nut('a',290,365,'Bots',{ic:'bot',w:320,h:210,c:54,m:m.do})+
  S.nut('b',290,760,'Students',{loai:'user',w:320,h:210,c:52})+S.nut('c',960,560,'Entry',{ic:'shield-check',w:350,h:220,c:54,m:m.lam})+
  b(1,S.day('a','c',{t:'Heavy load',c:45,m:m.do,o2:-55}))+
  b(2,S.nut('d',1590,340,'Rejected',{ic:'ban',w:365,h:200,c:52,m:m.do,mk:'a'})+S.day('c','d',{m:m.do,o1:-55}))+
  b(3,S.day('b','c',{o2:55})+S.nut('e',1590,780,'Counted',{ic:'list-checks',w:365,h:200,c:52,m:m.luc})+S.day('c','e',{t:'Valid',c:46,m:m.luc,o1:55})+T(960,830,'Rate limit',{c:52,m:m.lam}));})(),7);

them('cty', 'Ai ký lời hứa', [
  'Trước khi ký, đội sản phẩm hỏi khách chịu chờ bao lâu, còn đội kỹ thuật thử xem lời hứa ấy có giữ được không.',
  '{1}Với bốn số chín, họ cho bản mới chạy thử với ít người rồi {a}tự lùi khi lỗi tăng, đồng thời bố trí trực chính và phụ suốt ngày đêm.',
  '{2}Lên năm số chín, họ còn phải tính chuyện chạy nhiều vùng địa lý cùng lúc và bàn giao ca qua các múi giờ.'],
  'Product and engineering agree on the target',
  bt('users',960,330,190,m.nau)+T(960,495,'What can we promise?',{c:58})+
  b(1,ten(800,540,480,640,{m:m.lam})+T(450,740,'99.99%',{c:72,m:m.lam})+md('a',T(450,815,'Automatic rollback',{c:53,m:m.lam}))+T(450,900,'Primary and backup on call',{c:46}))+
  b(2,ten(1120,540,1440,640,{m:m.luc})+T(1470,740,'99.999%',{c:72,m:m.luc})+T(1470,815,'Multiple regions',{c:53,m:m.luc})+T(1450,900,'Time zone handovers',{c:46})),7);

them('pv', 'Phỏng vấn ở bãi xe', [
  'Anh hỏi nhé, em chạy hai bản ứng dụng trên cùng một máy thuê thì có dám hứa bốn số chín không?',
  '{1}Em sẽ hỏi lại, nếu {a}máy ấy mất mạng thì cả hai bản đều mất đường ra, vậy khách đi đâu để đặt phòng?',
  'Em cần đo thời gian chuyển sang máy độc lập trước khi hứa.',
  '{2}Nếu chỉ nói mã chạy tốt thì mình vẫn chưa biết khách sẽ chờ bao lâu khi máy mất điện.'
],
  '“Two copies on one host. Four nines?”',
  pvH('server-off','One host fails, both copies stop. Time the switch.','“My code has no bugs.”',{c:52}),8);

them('bt', 'Thử đổi lời hứa', [
  'Bạn thử lấy giấy ghi ba mức vừa học rồi tính lại phút được phép hỏng nếu tháng ấy có hai lần gián đoạn bằng nhau.',
  'Tiếp theo, đổi ca sửa tay còn sáu phút và xem đồng hồ bốn số chín có chịu nổi một lần không.',
  'Cuối cùng, bạn chọn một việc trong dự án của mình, ước tính thiệt hại mỗi phút rồi hỏi người dùng xem họ có chịu chờ như bạn nghĩ không.'],
  'Your turn',
  viec('Test a promise',['Split each budget across two outages','Does a six-minute fix fit four nines?','Price a minute and ask a user'],'coder/viet'),8);

them('tom', 'Trở lại cổng trường', [
  'Bạn nhỏ ở cổng trường giờ biết hỏi {1}cả tháng được trễ bao lâu, còn mình nhớ {2}lúc đông phải đếm cả lượt hỏng.',
  '{3}Muốn hứa chặt hơn thì đo thời gian đổi xe, rồi {4}so tiền mua thêm với thiệt hại khi khách phải chờ.',
  'Máy báo đặt phòng thành công mà sinh viên chẳng thấy phòng đâu.',
  'Đứng ở cổng cùng bạn ấy, mình tính lượt đó vào bên nào?'
],
  'Four questions before adding a nine',
  tom4([['timer','Time','How much is left?',m.lam,m.nenLam],['users','Peak','How many failed?',m.cam,m.nenCam],['route','Backup','How fast?',m.luc,m.nenLuc],['coins','Cost','Worth the price?',m.do,m.nenDo]],'coder/mung','Next, where to look?'));
