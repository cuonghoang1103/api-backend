import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 8.2 — Khe nhận hồ sơ ở nhà bảo vệ. Số lấy từ: goc/vhl-8-2.vi.txt, sáu lượt thử và mẫu một nghìn lượt.
export const meta={so:'8.2',slug:'08-02-waf-ddos',web:'vhl-8-2-waf-ddos',ten:'WAF và DDoS cơ bản từ ghế người vận hành: các tầng, luật ở biên và chế độ bị tấn công',en:'WAF and DDoS basics from the operator’s seat: layers, edge rules and under-attack mode',icon:'🛡️',moc:'Luật ở biên',sau:'8.3 · Truy cập hạ tầng',chuong:CH[8],
 bar:[['mail','Intake'],['gauge','Bottleneck'],['shield','Edge rules'],['ruler','Six samples'],['chart-column','Mistakes'],['smartphone','Challenges'],['lock','Control'],['flag','Practice']],lienKet:[],
 hoi:['Máy gốc đã hết lỗi, sao sinh viên vẫn gọi?','Biểu mẫu có thể bị từ chối ngay ngoài biên.','Thử đặt và tra kết quả qua đúng lối sinh viên dùng.']};
const label=(x,y,s,color=m.xam,c=56)=>T(x,y,s,{m:color,c,giua:true});
const slot=(x,y,h,color)=>hop(x,y,510,340,{v:color,n:'#fff7ef',day:9})+hop(x+40,y+170-h/2,430,h,{n:m.xam,r:12});
const samples=[120,150,850,900,1400,1600];
const envelopes=(colors)=>samples.map((size,i)=>{const x=225+i*294;return label(x,290,i===0||i===5?'Public':'Booking',m.xam,48)+bt('mail',x,465,184,colors[i])+label(x,640,String(size),colors[i],60)}).join('');

them('on', 'Cuộc gọi từ ngoài cổng', [
  'Sáng nay, một sinh viên gọi cho bạn trực LabFlow. Bạn ấy điền đủ mọi ô mà vẫn không gửi được đơn đặt phòng.',
  'Bạn mở bảng theo dõi, thấy máy xử lý đơn vừa hết báo lỗi từ lúc đội mình siết kiểm tra ngoài cổng.',
  'Điện thoại lại reo, lần này bạn chẳng dám khoe bảng xanh nữa.',
  'Mình đi theo một lá đơn để tìm chỗ nghẽn và quyết định khi nào phải lùi luật nhé.'],
  bia('No errors.\nNo bookings?','Follow a form past the gate',bt('phone-call',1450,350,220,m.do)+nv('buddy/lo',1440,940,415)));

them('khe', 'Một lá đơn dày', [
  'Ở khu nhà thực hành, sinh viên bỏ phong bì qua khe nhận đơn ngay tại phòng bảo vệ.',
  '{1}Một hôm bác bảo vệ thu hẹp khe để khỏi nhận những tập giấy dày quá quy định.',
  '{2}Bạn có đủ giấy tờ lại không nhét vừa, còn người trong văn phòng thì báo đã giải quyết {a}hết đơn.',
  'Hỏi kỹ mới biết là hết đơn trên bàn bác ấy.'],
  'The desk can only count what gets through',slot(185,305,164,m.lam)+label(440,765,'Original slot',m.lam)
  +b(1,slot(1220,305,48,m.do)+mt(750,480,1160,480,'Narrow',m.nau,{dy:-95,c:54}))
  +b(2,hop(1280,555,390,76,{n:m.cam,r:8})+label(1475,765,'Valid form stuck',m.do)+md('a',label(960,895,'Empty desk inside',m.nau,62))), 1);

them('dong', 'Người đông chưa nói lên nguyên nhân', [
  'Ra tới cổng bạn còn thấy dòng người đổ về từ nhiều phía, bạn có báo ngay là bị tấn công không?',
  '{1}Nếu nhiều nguồn dồn lưu lượng làm người dùng hợp lệ không được phục vụ, đó có thể là kiểu tấn công gọi là {a}DDoS.',
  '{2}Nhưng vừa có thông báo mở đăng ký thì sinh viên thật cũng đến cùng lúc.',
  'Mình xem nhu cầu thường ngày và tìm xem chỗ nào đang hết sức trước đã.'],
  'A crowd alone does not prove a DDoS attack',[330,570,810].map(y=>bt('users',270,y,155,m.lam)+mt(390,y,760,570+(y-570)*.35,'',m.lam)).join('')+bt('door-open',920,570,215,m.nau)
  +b(1,md('a',label(1440,390,'DDoS?',m.do,82)))+b(2,label(1440,605,'Registration day?',m.luc,62)+label(1440,775,'Check demand',m.lam)), 2);

them('duong', 'Ngõ đã chật', [
  'Nếu người đứng kín cả con ngõ dẫn tới phòng bảo vệ thì thu hẹp khe nhận đơn có làm ngõ rộng thêm không?',
  '{1}Khi đường truyền đầy, gói tin tới được máy của mình đã đi qua đoạn nghẽn rồi.',
  '{2}Mình nhờ nhà cung cấp mạng lọc lưu lượng {a}trước đoạn ấy.',
  'Viết thêm luật ở máy cuối ngõ thì dù luật hay tới đâu cũng không lấy lại được phần đường đã dùng.'],
  'Filter upstream of a saturated link',bt('server',1590,490,235,m.lam)+label(1590,705,'Origin',m.lam)
  +b(1,muc(570,445,775,'Network link',1,'Full',{m:m.do,h:105,c:54})+mt(1360,520,1450,520))
  +b(2,bt('shield-check',300,490,215,m.luc)+md('a',label(300,705,'Upstream',m.luc))+mt(435,520,550,520,'',m.luc)+label(960,875,'A server rule acts too late',m.nau,62)), 2);

them('ban', 'Vài đơn cũng đủ bận', [
  'Có hôm ngõ lại vắng, nhưng mỗi đơn vào văn phòng đều cần tra cả tập hồ sơ.',
  '{1}Ở tầng ứng dụng, chỉ vài yêu cầu dựng báo cáo cũng có thể khiến máy dành hết thời gian để đọc dữ liệu.',
  '{2}Bạn tách từng đường ra xem mỗi lượt mất bao lâu và bao nhiêu việc còn đang chạy.',
  'Rồi thử {a}đặt phòng để biết người cần đặt có phải chờ theo không.'],
  'A few expensive requests can keep the app busy',(()=>{const S=sodo();return S.nut('r',350,390,'Reports',{ic:'file-text',w:430,h:225,c:58})
  +b(1,S.nut('a',970,545,'App',{ic:'server',w:370,h:250,c:62,m:m.nau})+S.nut('d',1570,545,'Database',{loai:'db',w:445,h:260,c:58})+S.day('r','a',{o2:-55})+S.day('a','d')+label(1460,285,'Long reads',m.nau))
  +b(2,S.nut('b',350,785,'Booking',{ic:'calendar',w:430,h:230,c:58,m:m.luc,mk:'a'})+S.day('b','a',{m:m.luc,o2:55})+label(1260,855,'Time each route',m.lam));})(), 2);

them('bien', 'Hai chỗ đếm', [
  'Mình sẽ đặt một người đếm ở phòng bảo vệ và một người trong văn phòng.',
  '{1}Nơi lưu lượng gặp dịch vụ bảo vệ đầu tiên gọi là {a}biên, nơi bạn đếm được cả những đơn bị trả về.',
  '{2}Còn máy ở phía sau thực sự xử lý việc đặt phòng gọi là máy gốc.',
  'Bạn cần nhìn cả hai nơi mới giải thích được cuộc gọi hồi sáng.'],
  'Count at the edge and at the origin',tt([['Student','user'],['Edge','shield',m.cam],['Origin','server',m.luc]],[[1,2,'Submit form',0],[2,1,'Rejected here',1,{tra:true,m:m.do,mk:'a'}],[1,2,'Another form',2],[2,3,'Allowed',2],[3,1,'Booking result',2,{tra:true}]],{c:52}), 3);

them('luat', 'Đánh dấu trước', [
  'Bác bảo vệ đo độ dày phong bì. Còn trên mạng, trình duyệt gửi đơn theo cách gọi là HTTP.',
  '{1}Bộ lọc ở biên so từng đơn với luật đã đặt. Nó có tên là tường lửa ứng dụng web, viết tắt là {a}WAF.',
  '{2}Khớp luật rồi vẫn còn tuỳ cách xử lý, có thể chỉ ghi nhận, yêu cầu xác minh hoặc từ chối.',
  'Mình thích bắt đầu bằng cách ghi nhận, để biết ai sẽ mắc kẹt.'],
  'A WAF match leaves a choice of action',bt('mail',300,515,210,m.lam)+label(300,725,'Request',m.lam)
  +b(1,mt(460,515,700,515)+bt('shield',860,515,230,m.nau)+md('a',label(860,725,'WAF match',m.nau)))
  +b(2,[[315,'Log only',m.luc],[565,'Challenge',m.cam],[815,'Block',m.do]].map(([y,t,c])=>mt(1020,515,1320,y,'',c)+label(1555,y,t,c,58)).join('')), 3);

them('mau', 'Sáu phong bì', [
  'Mời bạn làm người giữ đáp án cho sáu phong bì trong bài thử trên máy cục bộ.',
  '{1}Số dưới mỗi chiếc là kích thước nội dung tính bằng byte, còn chữ bên trên cho biết gửi tới đâu.',
  '{2}Mình biết trước bốn lượt đầu hợp lệ, kể cả {a}hai đơn đặt phòng khá dày.',
  'Hai lượt cuối cần bị từ chối theo quy định mẫu, còn bộ lọc thì không được xem đáp án.'],
  'Label six ordinary requests before testing',label(960,835,'Body size in bytes',m.nau,56)
  +b(1,envelopes(Array(6).fill(m.lam)))+b(2,md('a',hop(115,720,1100,17,{n:m.luc,r:6}))+hop(1280,720,510,17,{n:m.do,r:6})+label(460,835,'Allow',m.luc,62)+label(1530,835,'Reject',m.do,62)), 4);

them('doan1', 'Đếm khi chỉ quan sát', [
  'Mình đặt mốc năm trăm mười hai byte cho mọi đường, nhưng dặn bác bảo vệ chỉ xem chiếc nào vượt mốc.',
  'Có bao nhiêu lượt tới phần đóng vai máy gốc, hai, bốn hay sáu?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Cả sáu đều tới, vì bộ lọc có so kích thước nhưng chưa từ chối ai.',
  'Hai là số vừa khe, còn bốn là số mình muốn cho qua theo đáp án.'],
  'Observe only at 512 bytes. How many arrive?',cau3(hoiH('eye'),460,['Two requests','Four requests','All six requests'],2,'researcher/nghi'), 4);

them('chung', 'Thu khe thật', [
  'Bây giờ giữ nguyên mốc ấy và cho phép từ chối, mình nhìn lại từng phong bì nhé.',
  '{1}Hai chiếc nhỏ nhất qua được, hai chiếc cuối bị giữ đúng như dự kiến.',
  '{2}Nhưng hai đơn đặt phòng ở giữa cũng bị giữ, dù cả hai đều hợp lệ.',
  'Từ chối một yêu cầu hợp lệ như thế gọi là {a}chặn nhầm, và đây chính là lúc điện thoại bắt đầu reo.'],
  'One limit rejects two valid bookings',label(960,270,'All routes · 512 bytes',m.nau,62)
  +b(1,phan(160,410,1600,195,[['Pass',2,m.luc],['',2,m.vien],['Correct block',2,m.lam]],{c:55})+label(420,735,'120 and 150',m.luc)+label(1500,735,'1400 and 1600',m.lam))
  +b(2,bt('x',960,503,135,m.do)+label(960,735,'850 and 900',m.do)+md('a',label(960,870,'False positives',m.do,62))), 4);

them('tinh', 'Chia cho mấy', [
  'Muốn tính tỷ lệ chặn nhầm, bạn lấy số đơn tốt bị giữ chia cho số đơn tốt đã gửi.',
  '{1}Mình có bốn đơn tốt, trong đó hai đơn bị giữ lại.',
  '{2}Hai chia bốn bằng một nửa, tức {a}năm mươi phần trăm trong mẫu này.',
  'Nếu chia cho sáu thì mình đã tính cả những đơn vốn phải từ chối vào nhóm cần bảo vệ.'],
  'Only valid forms belong in the denominator',label(960,300,'4 valid forms',m.lam,70)
  +b(1,[0,1,2,3].map(i=>bt(i<2?'mail-check':'mail-x',390+i*380,535,220,i<2?m.luc:m.do)).join(''))
  +b(2,md('a',label(960,840,'2 / 4 = 50% blocked by mistake',m.do,72))), 5);

them('rieng', 'Hai cỡ khe', [
  'Thay vì nới mọi khe, lần này mình chỉ nới khe đặt phòng lên hơn một nghìn byte.',
  '{1}Trong bài thử, cả bốn lượt hợp lệ đã qua, {2}hai lượt cần giữ vẫn bị giữ.',
  '{3}Nếu nới quá tay để một lượt đáng lẽ phải từ chối lọt vào thì gọi là {a}bỏ sót.',
  'Sáu phong bì giúp mình hiểu luật, chứ chưa đủ để đặt kích thước khe cho cả trường.'],
  'Separate limits fit this particular sample',label(480,285,'Public · 512 B',m.nau,60)+label(1440,285,'Booking · 1024 B',m.lam,60)
  +phan(170,425,1580,165,[['4 valid forms pass',4,m.luc,1],['2 blocked',2,m.lam,2]],{c:56})
  +b(3,label(960,730,'Too wide? Oversized forms slip through',m.nau,54)+md('a',label(960,865,'False negative',m.do,64))), 5);

them('nhom', 'Ai mất cả đường vào', [
  'Chuyển sang ví dụ lớn hơn, trong một nghìn lượt hợp lệ có hai mươi lượt bị chặn.',
  '{1}Chia ra chỉ là {a}hai phần trăm, dễ khiến mình thở phào.',
  '{2}Nhưng nếu đó là toàn bộ lượt dùng một công cụ hỗ trợ truy cập thì cả nhóm ấy chẳng gửi nổi đơn nào.',
  'Bạn so theo cách gửi và loại ứng dụng, nhớ giữ kín nội dung riêng của sinh viên.'],
  'An overall rate can hide a whole group',label(465,275,'Overall share (%)',m.lam,56)+luoi(190,360,540,[[2,m.do],[98,m.lam]])
  +b(1,md('a',label(1310,345,'20 / 1,000 = 2%',m.nau,66)))
  +b(2,label(1310,520,'One assistive tool',m.do,56)+luoi(990,580,640,[[20,m.do]],{cot:10,n:20})+label(1310,850,'20 of 20 blocked',m.do,62)), 5);

them('thu', 'Thử thách ở cửa', [
  'Giờ bác bảo vệ muốn hỏi thêm một câu trước khi nhận đơn, người đứng tại chỗ có thể trả lời ngay.',
  '{1}Một số dịch vụ có {a}chế độ chống tấn công, yêu cầu nhiều người xác minh hơn qua trình duyệt.',
  '{2}Nhưng ứng dụng điện thoại gửi đơn thay bạn có thể chẳng có chỗ hiện câu hỏi.',
  'Bác cứ đợi câu trả lời, còn bạn cứ đợi bác, hai bên đều rất kiên nhẫn.'],
  'A browser challenge can strand an app',tt([['Browser','monitor'],['Edge','shield',m.nau],['Mobile app','smartphone',TIM]],[[1,2,'Send form',0],[2,1,'Challenge',1,{mk:'a'}],[1,2,'Answer',1,{m:m.luc}],[3,2,'Send form',2],[2,3,'Challenge',2],['ghi',3,'No browser',2,{m:m.do}]],{c:48}), 6);

them('doan2', 'Đã ổn chưa', [
  'Bạn bật thử chế độ nghiêm hơn, máy gốc bớt bận hẳn, còn ngoài cổng số lượt từ chối tăng lên.',
  'Bạn báo đã ổn, siết thêm cho máy nghỉ hẳn hay thử đặt rồi tra kết quả?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình thử cả hành trình vì máy gốc cũng rất rảnh khi chẳng ai vào được.',
  'Siết thêm khi chưa biết ai đang bị giữ có thể làm khó cả người cần tra đơn cũ.'],
  'Fewer requests at the origin. Are we back?',cau3(hoiH('activity'),460,['Declare recovery','Tighten the rule again','Book and check the result'],2,'tutor/ngac'), 6);

them('cty', 'Lùi có căn cứ', [
  'Ở công ty, trước khi thử trên một nhóm nhỏ, đội trực thống nhất ai được bật và lúc nào xem lại.',
  '{1}Bạn đặt thử qua lối thường dùng trước và sau khi đổi, rồi đối chiếu mã luật, đường đi và hành động ở biên.',
  '{2}Nếu lần đặt hợp lệ hỏng vì luật mới thì {a}lùi về luật đã duyệt, giữ các lớp bảo vệ khác.',
  'Rồi mình đặt thử lần nữa trước khi gọi lại cho bạn sinh viên.'],
  'Link the failure to a rule before rolling back',truc(240,560,1450,[[.06,'Before'],[.5,'Trial'],[.94,'Retest']],{c:54})
  +b(1,bt('file-check',327,390,170,m.luc)+bt('file-x',965,390,170,m.do)+label(550,825,'Route · Rule ID · Action',m.nau,54))
  +b(2,bt('file-check',1603,390,170,m.luc)+md('a',label(1390,825,'Restore reviewed policy',m.luc,52))), 6);

them('loi', 'Còn lối bên hông', [
  'Thử xong ở cổng trước, bác bảo vệ chợt nhớ vẫn còn lối giao thẳng vào văn phòng.',
  '{1}Nếu ai cũng tới thẳng máy gốc được thì luật ngoài biên có thể mất tác dụng.',
  '{2}Trong môi trường riêng, mình thử xem máy có từ chối lối vào chưa duyệt mà vẫn nhận yêu cầu {a}từ biên không.',
  'Cũng nhớ giữ lối quản trị riêng và kiểm xem hệ thống theo dõi còn hỏi thăm máy được không.'],
  'The origin should accept only approved paths',(()=>{const S=sodo();return S.nut('o',1580,545,'Origin',{ic:'server',w:400,h:265,c:60})+S.nut('e',360,365,'Edge',{ic:'shield',w:410,h:215,c:58,m:m.luc})
  +b(1,S.nut('u',360,785,'Direct',{ic:'user',w:410,h:215,c:58,m:m.do})+mt(590,785,945,785,'',m.do)+tron('x',1050,785,75,m.do))
  +b(2,S.day('e','o',{m:m.luc})+md('a',label(965,295,'Approved',m.luc))+label(1480,865,'Keep health checks',m.lam,48));})(), 7);

them('kexau', 'Ai chỉnh được khe', [
  'Một người có quyền chỉnh độ rộng khe ở mọi khu nhà có thể làm ngừng nhận đơn chỉ bằng một lần chỉnh sai.',
  '{1}Nếu kẻ xấu giành được quyền áp dụng luật ở biên cho cả hệ thống, sinh viên ở mọi vùng đều có thể bị chặn.',
  '{2}Vì thế mình giới hạn những ai được đổi luật, lưu từng phiên bản để đội trực có thể quay lại bản trước.',
  '{3}Thử bằng tài khoản ứng dụng thường thì việc đổi luật phải {a}bị từ chối.'],
  'Limit who can publish a global rule',(()=>{const S=sodo();return S.nut('p',400,405,'Policy',{ic:'settings',w:485,h:260,c:68,m:m.nau})
  +b(1,S.nut('r',1510,405,'All regions',{ic:'globe',w:530,h:260,c:62,m:m.do})+S.day('p','r',{t:'Global change',c:48,m:m.do}))
  +b(2,label(960,650,'Keep versions and rollback access',m.luc,60))
  +b(3,label(440,845,'App account',m.lam)+mt(690,845,1140,845)+md('a',label(1450,845,'Denied',m.do,68)));})(), 7);

them('pv', 'Câu hỏi khi tuyển người trực', [
  '“Đường truyền đã đầy rồi. Em thêm luật nào vào ứng dụng?”',
  '{1}Em nhờ bên mạng xử lý {a}trước đoạn nghẽn. Lúc ứng dụng thấy đơn thì dữ liệu đã đi qua đó rồi.',
  'Em cũng kiểm lại việc đặt phòng từ ngoài vào sau khi đổi.',
  '{2}Chặn thêm ở máy gốc có thể làm đồ thị đẹp hơn, nhưng đường truyền vẫn đầy.'],
  '“The link is full. Which app rule will help?”',pvH('shield','Filter before the bottleneck.','“Block more at the origin.”',{c:52}), 8);

them('bt', 'Bạn giữ đáp án', [
  'Bạn lấy sáu mẫu trong bài thử rồi so số đơn hợp lệ tới đích khi dùng luật chung và luật riêng.',
  'Tiếp theo, nâng riêng hạn đặt phòng lên một nghìn năm trăm byte và tìm phong bì đổi kết quả.',
  'Cuối cùng, viết phiếu thử cho LabFlow có cả ứng dụng không mở được trình duyệt, ghi rõ khi nào bạn sẽ lùi.'],
  'Check the labels after each change',viec('Work with the six samples',['Compare valid deliveries','Raise the booking limit to 1500 bytes','Test a browserless client and plan rollback'],'coder/viet'), 8);

them('tom', 'Đi hết hành trình', [
  'Nhớ lá đơn ngoài khe nhé, {1}mình tìm đúng chỗ nghẽn rồi {2}ghi nhận lượt khớp trước khi chặn.',
  '{3}So cả đơn tốt bị giữ lẫn đơn cần giữ mà lọt qua.',
  '{4}Thử đặt và tra kết quả rồi mới báo với bạn sinh viên là đã ổn.',
  'Muốn chỉnh cái khe ấy thì phải vào được phòng bảo vệ.',
  'Vậy ở LabFlow, bạn kiểm tra những lối nào để biết ai có quyền vào máy?'],
  'Follow the form all the way through',tom4([['gauge','Capacity','Find the limit',m.lam,m.nenLam],['eye','Observe','Log matches',m.cam,m.nenCam],['mail-x','Mistakes','Check both ways',m.do,m.nenDo],['check','Booking','Verify the result',m.luc,m.nenLuc]],'coder/mung','Next: who gets in?'), 8);
