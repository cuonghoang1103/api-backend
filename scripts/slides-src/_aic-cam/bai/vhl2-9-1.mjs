import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 9.1 — Kim tốc độ và chuyến đi. Số lấy từ: goc/vhl-9-1.vi.txt, mô phỏng hai máy.
export const meta={so:'9.1',slug:'09-01-tin-hieu-vang',web:'vhl-9-1-tin-hieu-vang',ten:'Bốn tín hiệu vàng, USE và RED cho từng tầng: một bảng theo dõi chuẩn cho mỗi dịch vụ',en:'Golden signals, USE and RED for every layer: one standard dashboard per service',icon:'🚗',moc:'Đọc bảng theo dõi',sau:'9.2 · Mệt mỏi cảnh báo',chuong:CH[9],
 bar:[['gauge','Dashboard'],['timer','Journey'],['activity','RED'],['chart-column','Percentiles'],['database','USE'],['monitor','Service view'],['lock','Access'],['flag','Your turn']],
 lienKet:[['Observability','cuongthai.com/courses/observability-monitoring','nhom']],
 hoi:['Lấy trung bình hai phân vị được không?','Hai con số không giữ được phân bố.','Gộp các lượt cùng phạm vi rồi mới tìm hạng.']};
const label=(x,y,t,mau=m.xam,c=56)=>T(x,y,t,{c,m:mau,giua:true});
const dial=(x,t,ic,col)=>'<path d="M'+(x-163)+' 580 a163 163 0 0 1 326 0" fill="none" stroke="'+col+'" stroke-width="27"/>'+bt(ic,x,535,119,col)+label(x,690,t,col,51);

them('on', 'Xe vẫn chạy', [
  'Tám giờ năm phút, bạn ngồi cạnh mình trên xe cứ nhìn đồng hồ rồi hỏi có kịp đến trường không.',
  'Mình chỉ vào kim tốc độ, còn bạn ấy chỉ vào cái giờ phải có mặt trong phòng thực hành.',
  'Đến lúc mở LabFlow, hai đứa lại gặp đúng chuyện ấy, máy báo nhanh mà sinh viên cứ chờ.',
  'Mình cùng dựng một bảng theo dõi để biết ai phải đợi và nên kiểm tra chỗ nào trước nhé.'],
  bia('One trip,\ntwo clocks','Golden signals, RED and USE',bt('gauge',1450,365,250,m.cam)+nv('tutor/lo',1450,945,390)));

them('kim', 'Nhìn đúng đồng hồ', [
  'Lúc xe chạy thì kim tốc độ nhích lên, đến đèn đỏ nó lại về không.',
  '{1}Nhưng đồng hồ trên tay bạn vẫn chạy cả lúc xe đứng yên.',
  '{2}Nếu chỉ bấm giờ khi bánh xe lăn thì mình đến trường sớm lắm, ít nhất là trên giấy.',
  'Muốn biết bạn có muộn không, phải tính {a}cả quãng từ lúc đi đến lúc tới.'],
  'The trip clock keeps running at red lights',truc(245,695,1430,[[0,'Leave'],[.5,'Stop'],[1,'Arrive']],{c:54})+bt('car',245,495,165,m.lam)+den(960,350,260,'do')+bt('school',1675,495,165,m.luc)+b(1,mt(245,320,1675,320,'Trip time',m.luc,{dy:-66,c:54}))+b(2,md('a',label(960,875,'Driving time + time stopped',m.luc,68))), 1);

them('bien', 'Từ nút đặt tới kết quả', [
  'Với LabFlow, mình bấm giờ ngay khi sinh viên nhấn nút đặt phòng và dừng khi bạn ấy thấy kết quả.',
  '{1}Yêu cầu đi qua cổng vào rồi mới tới chương trình xử lý đặt phòng.',
  '{2}Có khi cổng đã trả lỗi nên chương trình bên trong chẳng nhận được gì.',
  'Nếu chỉ xem những lượt vào đến nơi, bạn sẽ bỏ sót {a}người bị chặn ngay ngoài cổng.'],
  'Count failures at the edge too',tt([['Student','user',m.nau],['Gateway','door-open',m.cam],['Booking','calendar',m.lam]],[[1,2,'Book',0],[2,3,'Forward',1],[3,2,'Confirmed',1,{tra:true}],[2,1,'Success',1,{tra:true,m:m.luc}],[1,2,'Try again',2],[2,1,'Rejected at edge',2,{tra:true,m:m.do,mk:'a'}]],{c:48}), 2);

them('vang', 'Bốn mặt đồng hồ', [
  'Thử chọn mặt đồng hồ cho bạn trực đang nghe điện thoại nhé.',
  '{1}Bạn ấy cần biết sinh viên chờ bao lâu, mỗi giây có bao nhiêu lượt tới và bao nhiêu lượt hỏng.',
  '{2}Còn một mặt nữa cho biết máy đã gần hết sức chưa, có việc dồn lại không.',
  'Đó là {a}độ bão hoà, ghép với độ trễ, lưu lượng và lỗi thành bốn tín hiệu vàng.'],
  'Four golden signals give us a starting point',label(960,277,'Booking service',m.nau,64)+b(1,dial(315,'Latency','timer',m.lam)+dial(745,'Traffic','users',m.cam)+dial(1175,'Errors','x',m.do))+b(2,dial(1605,'Saturation','hourglass',TIM)+md('a',label(960,866,'Is work piling up?',TIM,70))), 2);

them('red', 'Đếm từng lượt', [
  'Mình lấy ba mặt đầu để xem riêng dịch vụ đặt phòng trong mười giây của bài thử.',
  '{1}Một nghìn lượt chia cho mười giây là một trăm lượt mỗi giây. Trong cả nghìn lượt ấy có hai mươi mốt lượt lỗi.',
  '{2}Chia số lỗi cho cả nghìn lượt thì được {a}hai phẩy một phần trăm.',
  '{3}Xem thêm phân bố thời gian xử lý là đủ bộ ba gọi tắt là RED.'],
  'RED keeps the request count in view',label(960,275,'Lab  ·  Booking  ·  10 seconds',m.nau)+tinh([['Rate','1,000 / 10 s','100 req/s',m.lam],['Errors','21 / 1,000','2.1%',m.do,'a'],['Duration','All requests','10 or 800 ms',m.luc]],{y:350,cao:580,c:54}), 3);

them('tach', 'Trả lỗi cũng nhanh', [
  'Ở bài thử này, mọi lượt chậm đều kết thúc bằng lỗi, nhưng ngoài thực tế có lúc ngược hẳn.',
  '{1}Cổng vừa nhận đã {a}từ chối, còn bạn đặt được phòng lại phải đợi chương trình làm đủ việc.',
  '{2}Càng nhiều lượt bị từ chối nhanh, trung bình chung có thể càng đẹp.',
  'Bạn thử tách riêng lượt đặt thành công nhé. Bây giờ mình mới thấy người đặt được phòng phải đợi bao lâu.'],
  'Fast errors can pull the mean down',label(960,290,'What if the gateway rejects requests early?',m.nau,54)+label(338,470,'Success',m.luc)+label(338,680,'Error',m.do)+b(1,mt(540,470,1710,470,'Finish booking',m.luc,{dy:-55})+mt(540,680,740,680,'',m.do)+md('a',label(1080,680,'Quick rejection',m.do)))+b(2,label(960,874,'Track successful requests separately',m.lam,64)), 3);

them('hang', 'Đứng thứ mấy', [
  'Để tìm những bạn đợi lâu, mình xếp thời gian của từng lượt từ ngắn đến dài.',
  '{1}Máy A có một trăm lượt, và chỉ lượt đứng cuối sau khi xếp mới mất tám trăm phần nghìn giây.',
  '{2}Lấy số lượt nhân với không phẩy chín chín rồi làm tròn lên, mình đến {a}vị trí thứ chín mươi chín.',
  'Thời gian ở vị trí ấy gọi là phân vị chín mươi chín, ở đây vẫn chỉ mười phần nghìn giây.'],
  'On A, the slowest request sits beyond p99',label(1220,310,'A  ·  100 requests',m.nau,66)+b(1,luoi(140,260,640,[[99,m.lam],[1,m.do]])+label(1240,490,'Rank 100  ·  800 ms',m.do))+b(2,label(1240,665,'0.99 × 100 = 99',m.lam,68)+md('a',label(1240,840,'Rank 99  ·  10 ms',m.lam,68))), 4);

them('doan1', 'Hai kim chỉ khác nhau', [
  'Máy B có chín trăm lượt, bạn nhân với không phẩy chín chín thì ra hạng tám trăm chín mươi mốt.',
  'Qua tám trăm tám mươi lượt nhanh là đến hai mươi lượt chậm, mỗi lượt mất tám trăm phần nghìn giây.',
  'Bạn tính phân vị chung bằng cách lấy trung bình hai máy, tính theo lưu lượng hay xếp lại tất cả các lượt?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình xếp lại nhé, vì cả hai cách lấy trung bình đều bỏ mất thời gian của những lượt khác.'],
  'How do we find p99 for both machines together?',cau3(label(960,264,'B  ·  0.99 × 900 = 891',m.nau,58)+label(960,365,'p99 on A: 10 ms     ·     p99 on B: 800 ms',m.lam,54),460,['Average the two p99s','Weight them by traffic','Rank all requests together'],2,'builder/nghi'), 4);

them('gop', 'Tìm đúng người', [
  'Gộp cả nghìn lượt lại, mình đếm được {1}chín trăm bảy mươi chín lượt nhanh rồi mới tới hai mươi mốt lượt chậm.',
  '{2}Nhân một nghìn với không phẩy chín chín thì {a}hạng chín trăm chín mươi đã nằm bên chậm.',
  'Vậy thời gian cần tìm là tám trăm phần nghìn giây.',
  '{3}Còn trung bình hai phân vị ra bốn trăm lẻ năm phần nghìn giây.',
  'Mình tìm khắp nhật ký mà chẳng thấy ai chờ từng ấy.'],
  'Rank 990 lands inside the slow group',label(960,263,'1,000 requests in order',m.nau,62)+phan(150,395,1620,128,[['979 fast',979,m.lam,1],['',21,m.do,1]],{c:58})+b(1,label(1560,334,'21 slow',m.do,48))+b(2,ten(1754,650,1754,544,{m:m.do})+md('a',label(908,637,'0.99 × 1,000 = 990     ·     800 ms',m.do,68)))+b(3,label(960,846,'(10 + 800) / 2 = 405 ms   ·   no such request',m.xam,57)), 4);

them('nhom', 'Gộp trước khi đọc kim', [
  'Lưu hết từng lượt chỉ để vẽ một đường trên bảng thì khá tốn, nên mình có thể đếm theo các mốc thời gian.',
  '{1}Mỗi máy báo có bao nhiêu lượt hoàn tất trong từng giới hạn, tạo thành biểu đồ phân bố.',
  '{2}Khi các máy dùng cùng mốc và đơn vị, mình cộng tốc độ đếm ở {a}từng mốc rồi mới ước lượng phân vị.',
  'Trong khoảng giữa hai mốc mình phải ước chừng, nên số có thể khác lúc xếp từng lượt.'],
  'Merge matching histogram buckets before estimating',label(960,270,'Same route, time window and units',m.nau)+b(1,bang2(['Lab counts','Up to 10 ms','Up to 800 ms'],[['A','99','100',m.lam],['B','880','900',TIM]],{y:350,cao:370,c:52,chia:[.24,.36,.4]}).replaceAll('font-size="40"','font-size="46"'))+b(2,md('a',label(960,847,'Sum rates by bucket  →  estimate p99',m.luc,63))), 4);

them('chia', 'Lần xuống máy B', [
  'Giờ quay lại câu hỏi của bạn trực, vì sao nhiều lượt chậm lại rơi vào máy B?',
  '{1}Trong cùng mười giây, A chỉ nhận mười lượt mỗi giây, còn {2}B nhận tới {a}chín mươi.',
  'Mỗi lượt đặt phòng lại phải mượn một kết nối để hỏi cơ sở dữ liệu.',
  'Mình muốn mở thêm đồng hồ ở chỗ cho mượn, xem bên đông khách còn chỗ trống không.'],
  'B takes most of the booking traffic',cdung([['A',10,m.lam],['B',90,m.cam,'a']],{tu:1,x:110,w:860,y:820,h:440,c:56,cn:66})+label(550,265,'Requests per second',m.nau,55)+b(2,bt('database',1410,490,268,TIM)+label(1410,727,'Check connections',TIM,52)), 5);

them('doan2', 'Kim chạm vạch', [
  'Trên bảng của B, cả mười kết nối đều đang bận mà bộ xử lý vẫn khá rảnh.',
  'Bạn kết luận chắc chắn có hàng đợi, chắc chắn không ai đợi, hay cần xem số lượt đang chờ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn xem số đang chờ, vì có thể người trước vừa trả là người sau mượn được ngay.',
  'Bộ xử lý rảnh cũng chẳng cho ai mượn thay một kết nối được.'],
  'All ten connections are busy. Is there a queue?',cau3(hoiH('database'),460,['There must be a queue','No, the CPU is quiet','Check the waiter count'],2,'reviewer/ngac'), 5);

them('use', 'Chỗ bận và người chờ', [
  'May mà bài thử có ảnh chụp riêng của hai nhóm kết nối.',
  'Nhật ký trong bài có thời gian xử lý, nhưng đâu cho mình biết có bao nhiêu lượt đang đợi mượn kết nối.',
  '{1}Bên A bận ba chỗ và chẳng ai đợi, {2}còn bên B kín chỗ mà vẫn có {a}bảy lượt đang chờ.',
  '{3}Với mỗi tài nguyên, mình xem mức sử dụng, phần việc bị dồn và cả số lần dùng thất bại.',
  'Ba câu hỏi ấy gọi tắt là USE.'],
  'USE separates busy slots from waiting requests',label(730,282,'Connections in use',m.nau)+label(1470,282,'Waiting',TIM)+['A','B'].map((t,i)=>b(i+1,label(175,440+235*i,t,m.xam,70)+lo(260,365+235*i,920,150,10,i?10:3,i?m.cam:m.lam)+(i?md('a',label(1470,675,'7 waiting',m.do,68)):label(1470,440,'None',m.luc)))).join('')+b(3,label(960,882,'Also count failed attempts to borrow',m.nau,56)), 5);

them('thu', 'Chỉnh một chút', [
  'Bảy lượt đợi là lý do để kiểm tra, còn đổ cả hai mươi mốt lỗi cho nhóm kết nối thì hơi vội.',
  '{1}Mình đo riêng thời gian đợi mượn và thời gian thực hiện truy vấn ở cơ sở dữ liệu.',
  '{2}Nếu hai máy cùng sức và cách chia vừa đổi, mình xem lịch sử rồi thử chỉnh nhẹ.',
  '{3}Trong mười giây tiếp theo, B có nhẹ đi mà {a}A vẫn ổn không?'],
  'Check both machines after a small routing change',(()=>{const S=sodo();return S.nut('g',315,530,'Gateway',{w:380,h:220,ic:'split',c:56})+S.nut('a',1470,342,'A',{w:440,h:182,ic:'server',c:58,m:m.lam})+S.nut('b',1470,688,'B',{w:440,h:182,ic:'server',m:m.cam,c:58})+b(1,label(795,280,'Wait or query?',TIM,52))+b(2,S.day('g','a')+S.day('g','b'))+b(3,md('a',label(960,878,'Next 10 s  ·  check queues on A and B',m.luc,62)));})(), 6);

them('cty', 'Đổi xe vẫn đọc được', [
  'Mượn xe bạn, mình vẫn muốn liếc một cái là thấy kim tốc độ, khỏi phải hỏi nó nằm ở đâu.',
  '{1}Ở công ty, các đội thống nhất đầu bảng ghi dịch vụ, vùng, phiên bản và khoảng đo.',
  '{2}Ngay dưới là bốn tín hiệu, kèm số lượt để hiểu từng tỉ lệ.',
  '{3}Đội phụ trách nối xuống tài nguyên riêng, giữ nguyên bộ lọc để ca sau {a}xem lại đúng lát cắt ấy.'],
  'Give every service the same first screen',hop(130,226,1660,698,{v:m.nau,day:7,r:42})+b(1,label(960,310,'Booking   ·   Region   ·   Version   ·   10 s',m.nau,56))+b(2,[['p99','800 ms',m.do],['Traffic','100/s',m.lam],['Errors','21 / 1,000',m.do],['B queue','7',TIM]].map(([t,v,col],i)=>label(350+i*405,480,t,col,54)+label(350+i*405,602,v,col,60)).join(''))+b(3,banner(735,138,'database','Connection pool  ·  keep filters',m.luc,{x:222,w:1476,c:56,mk:'a'})), 6);

them('trong', 'Mất tín hiệu', [
  'Bạn đổi sang xem riêng một vùng nhỏ và thấy đường báo lỗi biến mất.',
  '{1}Nếu chỉ nhìn bảng chung, một vùng vắng khách có thể ngừng hẳn mà tỉ lệ lỗi vẫn gần như cũ.',
  '{2}Mình kiểm tra giờ nhận mẫu cuối cùng rồi đối chiếu danh sách máy phải gửi với danh sách {a}thực sự gửi.',
  'Đồng hồ rút dây mà kim đứng im thì mình chưa dám bảo xe đang đỗ.'],
  'A missing line is not a zero',truc(225,654,1470,[[.08,'Earlier'],[.52,'Last sample'],[.95,'Now']],{c:54})+'<path d="M235 490 h195 l95 -90 120 80 H990" stroke="'+m.lam+'" stroke-width="13" fill="none"/>'+b(1,label(1390,460,'No samples',m.do,60)+bt('unplug',990,317,148,m.do))+b(2,md('a',label(960,872,'Which machines are still reporting?',m.lam,64))), 6);

them('kexau', 'Ai được tra từng lượt', [
  'Để biết một lượt cụ thể đã dừng ở đâu, bạn trực cần xem dấu vết của nó qua từng tầng.',
  '{1}Nhưng kẻ xấu có thể gửi mã tuỳ ý, khiến bảng chung đầy nhãn lạ nếu mình đưa thẳng mã lên đó.',
  '{2}Mình bỏ mã yêu cầu và thông tin cá nhân khỏi bảng chung.',
  'Khi cần tra dấu vết, {a}chỉ người có quyền mới được xem.',
  'Đội còn rà lại ai được mở bản ghi gốc.'],
  'Keep request IDs off the shared dashboard',(()=>{const S=sodo();return S.nut('r',365,540,'Request ID',{w:460,h:260,ic:'tag',m:m.cam,c:56})+b(1,S.nut('d',1460,366,'Dashboard',{w:550,h:220,ic:'monitor',c:54,m:m.do})+S.day('r','d',{m:m.do,net:'15 20'})+tron('x',950,439,60,m.do))+b(2,S.nut('t',1460,774,'Private trace',{w:550,h:240,ic:'lock',c:54,m:m.luc,mk:'a'})+S.day('r','t',{m:m.luc}));})(), 7);

them('pv', 'Trung bình đẹp', [
  'Anh hỏi nhé, trung bình chưa tới ba mươi phần nghìn giây mà sao sinh viên còn phàn nàn?',
  '{1}Trong bài thử của em, {a}hai mươi mốt lượt đợi tám trăm phần nghìn giây rồi nhận lỗi, còn phần đông xong rất nhanh.',
  'Em sẽ xem phân bố theo đường gọi rồi so thời gian mượn kết nối ở hai máy.',
  '{2}Nếu trả lời chắc do mạng ở trường thì mình vừa kết luận về đoạn đường chưa hề đo.'],
  '“Why complain about a mean of 26.59 ms?”',pvH('timer','21 failures at 800 ms','“It must be campus Wi-Fi.”',{c:52}), 8);

them('bt', 'Tự lái thử', [
  'Bạn thử tính lại tốc độ nhận yêu cầu và tỉ lệ lỗi chung từ nhật ký mô phỏng nhé.',
  'Rồi đổi số lượt chậm của máy B xuống còn tám, đoán trước khi chạy xem phân vị chung có đổi không.',
  'Cuối cùng vẽ hai bảng cùng bố cục cho tìm kiếm và đặt phòng của LabFlow.',
  'Nếu chỉ đặt phòng chậm, bạn sẽ bấm vào đâu để xem tiếp?'],
  'Test your dashboard with a different distribution',viec('Take the controls',['Calculate rate and error share','Try 8 slow requests on B','Sketch search and booking views'],'coder/viet'), 8);

them('tom', 'Kịp giờ không', [
  'Lần tới có người hỏi bao giờ tới nơi, {1}mình sẽ nhìn đồng hồ tính cả hành trình.',
  '{2}Với dịch vụ, dùng RED và gộp các lượt trước khi tìm phân vị.',
  '{3}Với tài nguyên, dùng USE để thấy cả người đang đợi, rồi {4}giữ các đồng hồ ở cùng vị trí trên mọi bảng.',
  'Nhưng nếu một chỗ nghẽn làm cả đội máy cùng gọi bạn dậy thì sao? Bài sau mình thử tắt bớt tiếng chuông nhé.'],
  'Read the journey, then inspect the resource',tom4([['timer','Journey','End to end',m.lam,m.nenLam],['activity','RED','Merge first',m.cam,m.nenCam],['database','USE','Count waiters',m.do,m.nenDo],['monitor','Layout','Same order',m.luc,m.nenLuc]],'coder/mung','Next: alert fatigue').replaceAll('font-size="38"','font-size="46"'));
