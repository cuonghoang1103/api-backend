import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 9.3 — Cuộn giấy đo nhịp tim. Số lấy từ: goc/vhl-9-3.vi.txt, bộ dấu vết cố định và bảng giá giả định.
export const meta={so:'9.3',slug:'09-03-chi-phi-quan-sat',web:'vhl-9-3-chi-phi-quan-sat',ten:'Chi phí của việc quan sát: số chuỗi chỉ số, lấy mẫu và lưu trữ theo tầng',en:'The cost of observability: cardinality, sampling and tiered retention',icon:'📈',moc:'Giữ bằng chứng nào?',sau:'9.4 · Từ cảnh báo tới người trực',chuong:CH[9],
 bar:[['heart-pulse','Paper rolls'],['tags','Labels'],['calculator','Samples'],['scan-line','Trace selection'],['memory-stick','Buffer'],['archive','Storage'],['shield','Limits'],['flag','Your turn']],lienKet:[],
 hoi:['Hai lỗi trên một trăm dấu vết được giữ, dịch vụ lỗi hai phần trăm à?','Mẫu đã ưu tiên lỗi nên tỉ lệ ấy bị lệch.','Dùng bộ đếm mọi lượt hợp lệ.']};
const ink=(x,y,s,col=m.xam,c=54)=>T(x,y,s,{c,m:col,giua:true});
const strip=(x,y,col,n=4)=>hop(x,y,n*145+30,176,{n:'#fff9f5',v:col,r:10,day:4})+Array.from({length:n},(_,i)=>'<path d="M'+(x+15+i*145)+' '+(y+96)+' h28 l15 -23 15 23 12 -73 16 120 16 -47 h43" fill="none" stroke="'+col+'" stroke-width="7" stroke-linejoin="round"/>').join('');

them('on', 'Cuộn giấy chạy ra cửa', [
  'Bảy giờ sáng, bạn phụ trách buổi khám sức khoẻ ở trường nhờ mình giữ hộ đầu giấy từ máy đo nhịp tim.',
  'Mình lùi một bước rồi thêm một bước, đến cửa vẫn chưa nghe bạn ấy bảo cắt.',
  'Đội tìm kiếm của LabFlow vừa thêm mã từng người vào số đo thì máy lưu chỉ số hết bộ nhớ.',
  'Mình thử tính trước xem cần bao nhiêu giấy và chọn đoạn nào đáng giữ nhé.'],
  bia('Keep every\nheartbeat?','The cost of observability',bt('heart-pulse',1460,353,252,m.do)+nv('researcher/lo',1460,945,396)));

them('cuon', 'Đổi cuộn lúc nào', [
  'Mỗi lần máy ghi thêm một điểm lên giấy, mình nối được một đoạn của cùng đường đo.',
  '{1}Nếu cứ đổi người là phải mở một cuộn riêng, bạn sẽ phải đếm cả số cuộn đang mở.',
  '{2}Trong hệ thống, các điểm có cùng tên chỉ số và cùng bộ giá trị nhãn tạo thành {a}một chuỗi thời gian.',
  'Đổi giá trị một nhãn thôi là mình đã sang cuộn khác.'],
  'One metric and one label set make a time series',strip(184,287,m.lam,5)+ink(1370,375,'Same labels',m.lam,64)+b(1,strip(184,562,TIM,5)+ink(1370,650,'Different user',TIM,64))+b(2,md('a',ink(960,875,'Each strip is a separate series',m.nau,63))), 1);

them('nhan', 'Bao nhiêu cuộn', [
  'Thử đếm số cuộn cho một chỉ số của LabFlow trước khi thêm mã người dùng nhé.',
  '{1}Năm đường gọi đi qua bốn vùng cho tối đa hai mươi cặp đường và vùng.',
  '{2}Mỗi cặp còn chia ra ba nhóm kết quả, vậy có thể cần tới {a}sáu mươi chuỗi.',
  'Số tổ hợp nhãn khác nhau cần theo dõi như thế thường được gọi là cardinality.'],
  'Count the combinations for one metric',ink(960,260,'5 routes × 4 regions',m.nau,62)+[m.lam,m.cam,TIM].map((col,i)=>b(i?2:1,luoi(230+i*550,358,360,[[20,col]],{n:20,cot:5})+ink(410+i*550,726,'Outcome '+(i+1),col,47))).join('')+b(2,md('a',ink(960,874,'5 × 4 × 3 = 60 possible series',m.luc,69))), 2);

them('doan1', 'Thêm một nhãn', [
  'Vẫn sáu mươi tổ hợp ấy, giờ có hai nghìn người và ai cũng dùng đủ mọi tổ hợp trong bài thử.',
  'Thêm mã người dùng vào nhãn thì số chuỗi vẫn là sáu mươi, tăng thêm hai nghìn hay lên một trăm hai mươi nghìn?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Lên một trăm hai mươi nghìn, vì mỗi người cần riêng cả bộ sáu mươi cuộn, chứ đâu phải thêm một cuộn cho mỗi người.'],
  'What if all 2,000 users hit every combination?',cau3(hoiH('tags'),460,['Still 60 series','Add 2,000 series','120,000 series'],2,'cuongmini/nghi'), 2);

them('tran', 'Trần khác mức thường', [
  'Một trăm hai mươi nghìn là mức tối đa với đầu vào ấy, còn bạn chỉ tra lịch thì đâu có đi hết mọi đường.',
  '{1}Mình đếm bộ nhãn thật sự xuất hiện trong khoảng đại diện rồi so trước và sau lần phát hành.',
  '{2}Nếu đo phân bố thời gian, mỗi mốc đếm còn có thể sinh một chuỗi, bên cạnh hai chuỗi ghi tổng và số lượt.',
  'Phải xem {a}máy thực sự xuất những gì.'],
  'The maximum is not a typical measurement',ink(960,296,'60 × 2,000 = 120,000 at most',m.do,73)+b(1,bt('search',320,558,190,m.lam)+ink(1090,550,'Compare actual label sets',m.lam,64))+b(2,md('a',banner(745,168,'chart-column','Histogram buckets + sum + count',TIM,{c:60}))), 2);

them('diem', 'Mười lăm giây một điểm', [
  'Đếm xong cuộn thì tính xem mỗi ngày máy chấm bao nhiêu điểm lên giấy.',
  '{1}Một ngày có tám mươi sáu nghìn bốn trăm giây, chia cho mười lăm giây một lần đo.',
  '{2}Với một chuỗi chạy liên tục, mình có {a}năm nghìn bảy trăm sáu mươi mẫu.',
  '{3}Nhân với sáu mươi chuỗi đã là hơn ba trăm bốn mươi lăm nghìn mẫu mỗi ngày, dù chưa tách theo người.'],
  'Every active series adds a sample every 15 seconds',truc(230,456,1460,[[0,'0 s'],[.33,'15 s'],[.66,'30 s'],[1,'…']],{c:52})+[230,712,1194].map(x=>bt('activity',x,316,140,m.lam)).join('')+b(1,ink(490,670,'86,400 / 15',m.nau,68))+b(2,md('a',ink(1220,670,'= 5,760 per series',m.lam,68)))+b(3,ink(960,865,'60 × 5,760 = 345,600 samples per day',m.luc,62)), 3);

them('byte', 'Tiền giấy chưa gồm tiền máy', [
  'Giờ cho chạy đủ một trăm hai mươi nghìn chuỗi suốt ngày trong mô phỏng.',
  '{1}Nhân với số điểm trên mỗi cuộn, mình có hơn sáu trăm chín mươi mốt triệu mẫu.',
  '{2}Tạm tính mỗi mẫu hai byte thì riêng phần mẫu đã hơn {a}một tỷ ba trăm triệu byte một ngày.',
  '{3}Đấy mới là tiền giấy, mình còn phải đo chỗ dành cho nhãn, phần tra cứu, bản sao và bộ nhớ.'],
  'Two bytes per sample is only an assumption',ink(960,270,'Lab estimate  ·  one day',m.nau,59)+b(1,ink(960,438,'120,000 × 5,760 = 691,200,000 samples',m.lam,63))+b(2,md('a',ink(960,620,'× 2 bytes = 1,382,400,000 bytes',m.do,72)))+b(3,banner(762,155,'server','Measure indexes, labels, copies and memory',m.nau,{c:51})), 3);

them('tim', 'Một lượt chậm', [
  'Vậy bạn bên hỗ trợ cần xem đúng lượt tìm kiếm chậm thì mình đưa gì?',
  '{1}Mình vẫn đếm mọi lượt theo nhóm hữu hạn để xem tình hình chung.',
  '{2}Còn với lượt được chọn để theo dõi, mình ghi lại đường đi qua từng bước, giống như giữ một đoạn giấy đo nhịp tim.',
  'Đoạn ghi ấy gọi là dấu vết.',
  'Nếu có lưu, người có quyền dùng {a}mã yêu cầu để tìm lại.'],
  'Use a protected trace to investigate one request',(()=>{const S=sodo();return S.nut('q',345,534,'Search',{w:428,h:252,c:56,ic:'search'})+b(1,S.nut('c',1475,364,'Counters',{ic:'calculator',w:540,h:228,c:58,m:m.lam})+S.day('q','c')+ink(863,290,'Bounded labels',m.lam,47))+b(2,S.nut('t',1475,769,'Selected trace',{ic:'lock',w:540,h:228,m:TIM,c:58})+S.day('q','t')+md('a',ink(864,826,'Request ID',TIM,53)));})(), 4);

them('dau', 'Chọn trước khi đo', [
  'Bạn chỉ được giữ một trăm đoạn giấy trong một nghìn lượt đo của bài thử.',
  '{1}Cách đầu là quyết định ngay khi bắt đầu, lúc còn chưa biết cuối đoạn sẽ có gì, gọi là lấy mẫu đầu.',
  '{2}Chương trình đánh số từ không, chọn những số chia hết cho mười.',
  'Vừa thấy đầu giấy mình đã chọn xong, phần hồi hộp nhất vẫn còn {a}nằm trong máy.'],
  'Head sampling decides before the outcome is known',strip(175,347,m.lam,6)+bt('printer',1470,426,244,m.nau)+b(1,mt(1330,435,1110,435,'',m.nau)+ink(616,277,'Choose at the start',m.lam,56))+b(2,ink(614,688,'0, 10, 20, 30, …',m.lam,68)+md('a',ink(1445,688,'Outcome?',m.do,60))+ink(960,874,'Keep 100 of 1,000 traces',m.nau,59)), 4);

them('cuoi', 'Đọc đến cuối', [
  'Cách kia là đợi giấy chạy ra đủ để biết kết quả rồi mới chọn, gọi là lấy mẫu cuối.',
  '{1}Trong dãy cố định này có hai lỗi ở số ba trăm mười bảy và bảy trăm bốn mươi hai.',
  '{2}Cách lấy mẫu đầu bỏ sót cả hai vì không chia hết cho mười.',
  '{3}Cách chọn cuối ưu tiên {a}hai lỗi rồi mới lấy thêm lượt thường cho đủ một trăm.',
  'Mình đã cố tình đặt lỗi như thế để bạn thấy một khả năng bỏ sót.'],
  'Same storage limit, different evidence',ink(960,280,'Lab traces  ·  1,000 in total',m.nau,60)+b(1,strip(197,357,m.do,4)+strip(1110,357,m.do,4)+ink(934,405,"#317",m.do,46)+ink(934,492,"#742",m.do,46))+b(2,ink(506,632,'Head sample',m.lam)+luoi(211,698,590,[[100,m.lam]],{cot:20})+ink(502,913,'0 errors',m.lam,48))+b(3,ink(1415,632,'Tail sample',TIM)+luoi(1120,698,590,[[2,m.do],[98,TIM]],{cot:20})+md('a',ink(1415,913,'2 errors',m.do,48))), 4);

them('doan2', 'Tỉ lệ nào đúng', [
  'Có bạn mang một trăm đoạn đã ưu tiên lỗi ra tính tỉ lệ lỗi của cả dịch vụ.',
  'Bạn chọn hai phần trăm, không phẩy hai phần trăm hay bằng không vì cách chọn đầu chẳng gặp lỗi nào?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn không phẩy hai phần trăm, vì bộ đếm gốc ghi hai lỗi trên một nghìn lượt.',
  'Hai phần trăm mô tả đúng tập giấy đã chọn, nhưng chính mình đã ưu ái những đoạn có lỗi.'],
  'Which error rate describes the whole service?',cau3(hoiH('percent'),460,['2%','0.2%','0%'],1,'tutor/ngac'), 4);

them('doi', 'Giấy đợi cắt', [
  'Còn một chuyện, trong lúc đợi đọc đến cuối thì cuộn giấy đang nằm ở đâu?',
  '{1}Ví dụ nơi thu nhận hai nghìn dấu vết mỗi giây và phải giữ mỗi vết mười giây mới quyết định.',
  'Chỗ giữ tạm các dấu vết này gọi là bộ đệm chờ. Còn bộ nhớ đệm của LabFlow giữ sẵn câu trả lời để dùng lại.',
  '{2}Hai nghìn nhân mười, vậy cùng lúc có khoảng {a}hai mươi nghìn dấu vết đang đợi.',
  'Thảo nào mình đứng ở cửa vẫn chưa được về.'],
  'Waiting ten seconds can mean 20,000 pending traces',ink(470,310,'2,000 traces / s',m.lam,58)+b(1,lo(144,436,720,182,10,10,m.lam)+mt(903,527,1140,527)+dongho(1440,494,195,1,'10 s',m.cam))+b(2,md('a',ink(960,850,'2,000 × 10 = 20,000 in the buffer',m.do,68))), 5);

them('gioi', 'Khi chỗ chờ đầy', [
  'Nếu lỗi đến dồn dập, lời hứa giữ mọi dấu vết lỗi có thể vượt số chỗ đang có.',
  '{1}Đội đặt giới hạn bộ nhớ, đếm vết thiếu và thống nhất khi đầy sẽ giữ phần nào làm bằng chứng đại diện.',
  '{2}Bộ đếm chung vẫn phải ghi đủ, còn {a}nhật ký kiểm toán đi theo chính sách riêng.',
  'Bạn đâu muốn lúc cần biết ai đã sửa dữ liệu lại nghe câu, tiếc quá, lượt ấy không chia hết cho mười.'],
  'Keep audit evidence outside diagnostic sampling',(()=>{const S=sodo();return S.nut('i',348,530,'Events',{w:400,h:240,ic:'activity',c:55})+b(1,S.nut('d',1454,360,'Diagnostics',{w:568,h:220,ic:'filter',c:55,m:m.cam})+S.day('i','d')+ink(812,283,'Bound memory',m.cam,49))+b(2,S.nut('a',1454,768,'Audit log',{w:568,h:220,ic:'lock',c:55,m:m.luc,mk:'a'})+S.day('i','a')+ink(820,819,'Separate policy',m.luc,48));})(), 5);

them('nap', 'Phí nhận giấy', [
  'Đến lúc tính tiền, mình tách riêng phí tiếp nhận giấy mỗi ngày với phí cất giấy trong tháng.',
  '{1}Trong bảng giá giả định, mỗi ngày nhận năm mươi gigabyte, nhân ba mươi ngày là một nghìn năm trăm gigabyte.',
  '{2}Mỗi gigabyte nạp vào tính không phẩy một năm đơn vị, thành {a}hai trăm hai mươi lăm đơn vị.',
  'Mình vừa trả tiền nhận xong, chưa thuê chỗ cất nào cả.'],
  'Ingestion alone costs 225 units in this example',ink(960,276,'Illustrative prices',m.nau,58)+tinh([['Monthly input','50 GB × 30','1,500 GB',m.lam],['Ingestion','1,500 × 0.15','225 units',m.cam,'a']],{y:383,cao:480,c:57}), 6);

them('kho', 'Để cuộn giấy ở đâu', [
  'Đoạn vừa đo xong cần xem ngay thì để ngay tầm tay, trong hệ thống gọi là {1}tầng nóng.',
  '{2}Phần để cuối tuần xem lại có thể tìm chậm hơn một chút, mình chuyển sang tầng ấm cho rẻ.',
  '{3}Phần cất xa hơn nữa ở tầng lạnh có khi phải lấy về rồi mới tìm được.',
  'Nếu người trực đang cần gấp đoạn hôm qua, bạn có muốn hẹn bạn ấy {a}vài giờ nữa quay lại không?'],
  'Cheaper storage can take longer to search',ink(960,267,'Average GB stored this month',m.nau,56)+[ [80,'Hot','Search now',m.do],[300,'Warm','Weekly review',m.cam],[1000,'Cold','Retrieve first',m.lam]].map(([v,t,p,col],i)=>b(i+1,bt(['search','calendar','archive'][i],222,425+i*205,113,col)+ink(502,425+i*205,t,col,62)+ink(906,425+i*205,v+' GB',col,58)+(i===2?md('a',ink(1457,425+i*205,p,col,56)):ink(1457,425+i*205,p,col,56)))).join(''), 6);

them('hoa', 'Cộng hai khoản', [
  'Tính tiền chỗ cất bằng dung lượng trung bình mỗi tầng trong tháng nhân với đơn giá của nó.',
  '{1}Ba tầng tốn lần lượt mười sáu, mười lăm và mười đơn vị, cộng lại bốn mươi mốt.',
  '{2}Thêm tiền nạp lúc nãy thành {a}hai trăm sáu mươi sáu đơn vị, chưa kể phí lấy về.',
  'Muốn biết con số thật thì phải đo dung lượng và xem hợp đồng tính trước hay sau khi nén.'],
  'Add storage to ingestion before retrieval fees',ink(960,261,'Average GB × price per GB for the month',m.nau,50)+b(1,ink(960,407,'80 × 0.20       300 × 0.05       1,000 × 0.01',m.xam,61)+phan(210,513,1500,146,[['Hot   16',16,m.do],['Warm   15',15,m.cam],['Cold   10',10,m.lam]],{c:56}))+b(2,md('a',ink(960,838,'225 + 41 = 266 units',m.luc,78))), 6);

them('cty', 'Nhờ bạn tìm lại', [
  'Ở công ty, trước khi chốt thời hạn giữ, mình nhờ đồng nghiệp thử lấy một bản ghi ở từng tầng.',
  '{1}Bạn ấy ghi lại mất bao lâu, tốn bao nhiêu và phải dùng quyền gì.',
  '{2}Mỗi đội xem chi phí dịch vụ mình phụ trách và nguồn nào tốn nhất để quyết định cắt ở đâu.',
  'Muốn so hai phiên bản cả tháng thì phải giữ {a}cách đếm nhất quán suốt tháng ấy.'],
  'Test retrieval before agreeing on retention',tt([['Colleague','user',m.nau],['Archive','archive',m.lam],['Owner','users',TIM]],[[1,2,'Find one record',0],[2,1,'Time, cost, access',1,{tra:true}],[1,3,'Review top costs',2],['ghi',3,'Stable counts',2,{mk:'a'}]],{c:47}), 7);

them('kexau', 'Ai đặt tên cuộn giấy', [
  'Nếu người đến khám được tự viết nhãn rồi bắt mình mở cuộn mới theo nhãn ấy, giấy sẽ hết trước khi hết buổi.',
  '{1}Kẻ xấu có thể liên tục gửi giá trị khác nhau khiến số chuỗi tăng vọt.',
  '{2}Mình chỉ nhận {a}tập giá trị cho phép, từ chối nhãn lạ ngay lúc thu.',
  'Trước khi chuyển đi, mình bỏ trường nhạy cảm và giới hạn người được xem phần chi tiết còn lại.'],
  'Accept only known labels at collection time',ink(464,274,'Caller input',m.nau,56)+b(1,[0,1,2].map(i=>strip(156,340+i*191,m.do,4)).join(''))+bt('filter',964,628,204,m.cam)+b(2,bt('shield-check',1470,403,185,m.luc)+md('a',ink(1470,592,'Allowed values',m.luc,56))+ink(1470,757,'Strip private fields',m.lam,49)), 7);

them('pv', 'Một người hay cả dịch vụ', [
  'Chị hỏi nhé, bên hỗ trợ muốn tìm một người, sao em không thêm mã người dùng vào mọi chỉ số?',
  '{1}Em sẽ đếm tổ hợp trước, vì trong bài thử chỉ một nhãn đã đẩy số chuỗi từ sáu mươi lên {a}một trăm hai mươi nghìn.',
  'Em cho người có quyền tra dấu vết theo mã yêu cầu.',
  '{2}Nếu chỉ đáp cứ mua thêm bộ nhớ thì em chưa biết mai cần mua bao nhiêu.'],
  '“Why avoid user IDs on every metric?”',pvH('tags','Lab: 60 → 120,000 series','“Just buy more memory.”',{c:53}), 8);

them('bt', 'Đổi vị trí lỗi', [
  'Bạn thử kéo khoảng cách giữa hai lần đo thành ba mươi giây, tính lại số mẫu một ngày cho một chuỗi nhé.',
  'Dãy dấu vết đánh số từ không, bạn còn nhớ chứ?',
  'Mình chuyển hai lỗi sang dấu vết số ba trăm mười và bảy trăm bốn mươi.',
  'Bạn đoán rồi chạy lại cả hai cách chọn nhé.',
  'Cuối cùng, bạn ước tính lượng nhật ký đặt phòng ngày đông của LabFlow rồi chọn nơi cất.',
  'Còn bằng chứng kiểm toán thì bạn ghi riêng cách giữ nhé.'],
  'Change the interval and move the two failures',viec('IDs start at 0',['Count samples at 30 s intervals','Move errors to #310 and #740','Plan busy-day logs and audit retention'],'coder/viet'), 8);

them('tom', 'Cắt giấy được rồi', [
  'Bạn đứng cạnh máy bảo mình cắt giấy được rồi, vì giờ mình biết {1}đếm số cuộn trước khi thêm nhãn.',
  '{2}Chọn đoạn cần giữ nhưng vẫn đếm đủ mọi lượt, rồi {3}chừa chỗ cho những đoạn đang đợi.',
  '{4}Tính cả phí nạp, phí cất và công lấy về nữa nhé.',
  'Mà lúc điện thoại reo, bạn trực cầm đủ bằng chứng trong tay rồi thì mở trang nào để biết việc đầu tiên phải làm?'],
  'Keep evidence that helps the next decision',tom4([['tags','Labels','Count sets',m.lam,m.nenLam],['scan-line','Sampling','Keep counts',m.cam,m.nenCam],['memory-stick','Buffer','Set limits',m.do,m.nenDo],['archive','Storage','Test retrieval',m.luc,m.nenLuc]],'coder/mung','Next: runbooks').replaceAll('font-size="38"','font-size="46"'));
