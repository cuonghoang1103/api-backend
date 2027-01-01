import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 10.5 — Quan sát FastAPI: request id, log có cấu trúc, chỉ số, trace. Số lấy từ: goc/fa-10-5.vi.txt (crowd.py, summary.py, one_request.py)
export const meta={so:'10.5',slug:'10-05-opentelemetry',web:'fa-10-5-opentelemetry',ten:'Log, chỉ số và trace: tìm ra chỗ chậm',en:'Logs, metrics and traces',icon:'🔎',moc:'Ghi sổ',sau:'10.6 · Đổi bản không rơi khách',chuong:CH[10],
bar:[['notebook-pen','Three records'],['paperclip','Request id'],['route','Which route'],['chart-column','p50 and p95'],['clock-alert','Oldest job'],['git-branch','Trace'],['shield','Secrets in logs'],['flag','Practice']],
hoi:['Trung bình một trăm ba mươi mốt mili giây mà sao khách vẫn kêu chậm?','Có bao nhiêu khách thật sự chờ đúng con số trung bình?','Đặt p năm mươi cạnh p chín mươi lăm thì thấy gì?'],lienKet:[['Observability','cuongthai.com/courses/observability-monitoring','cay']]};

them('on', 'Hôm qua tôi chờ lâu quá', [
  'Cuốn sổ trên xe đồ ăn có một nghìn dòng giống hệt nhau: đã bán, đã bán, đã bán.',
  'Mà một cô khách vừa nhắn tới, kể rằng hôm qua cô phải chờ lâu quá.',
  'Dòng nào của cô ấy, cô chờ món gì, có mình cô chờ hay cả hàng cùng chờ?', 'Phim này mình dạy ứng dụng ghi sổ sao cho tuần sau vẫn trả lời được mấy câu đó, mà không phải đoán.'
], bia('A thousand lines\nall say “sold”','Logs, metrics and traces',bt('notebook-text',1420,370,320,m.nau)+bt('circle-help',1690,350,150,m.do)+nv('researcher/lo',1450,945,370)));

them('baso', 'Ba cuốn sổ, ba câu hỏi', [
  'Mỗi loại câu hỏi cần một loại ghi chép. {1}Nhật ký, tiếng Anh là log, kể chuyện: khách này đã gặp gì.',
  '{2}Chỉ số, tức metric, là con số theo thời gian: có phải ai cũng bị. {3}Dấu vết, tức trace, {a}cho thấy thời gian đi đâu trong một yêu cầu.',
  'Chỉ có một cuốn thì hai câu kia bạn phải đoán. Mà đoán trước mặt khách thì mồ hôi hơi nhiều.'
], 'Three records answer three questions',
  bang2(['Record','It answers','Looks like'],[['Log','What happened to her?','A story',m.nau],['Metric','Is it everybody?','A number over time',m.lam],['Trace','Where did the time go?','A tree with a clock',m.luc,['a',1]]],{tu:1,chia:[.2,.42,.38],c:58}).replaceAll('font-size="40"','font-size="46"'), 1);

them('kep', 'Chiếc kẹp màu đi theo món', [
  'Trên xe đông khách, mỗi đơn được gắn một chiếc kẹp mang con số riêng. {1}Yêu cầu vừa vào cửa là được kẹp số, gọi là mã yêu cầu.',
  '{2}Món đi qua người chiên, người gói, ai ghi gì cũng chép kèm số trên kẹp.',
  '{3}Trong Python, con số ấy nằm ở một biến ngữ cảnh: {a}mỗi yêu cầu thấy bản riêng của mình, kể cả sau lệnh chờ.', 'Khỏi phải chuyền tay qua mười hàm.'
], 'One number travels with one request',
  (()=>{const S=sodo();return b(1,S.nut('r',290,420,'Request',{ic:'paperclip',w:400,h:270,c:62,m:m.cam,p:'id 75763cf9…',cp:46}))+b(2,S.nut('a',900,420,'fee()',{ic:'braces',w:340,h:270,c:62,m:m.nau,p:'same id',cp:46})+S.nut('p',1480,420,'price()',{ic:'braces',w:340,h:270,c:62,m:m.nau,p:'same id',cp:46})+S.day('r','a',{day:12})+S.day('a','p',{day:12}))+b(3,term(90,640,1740,280,'logs.py',m.lam,['request_id: «v#a:ContextVar[str]» = ContextVar("request_id", default="-")','request_id.set(number)   «l:# once, at the door»'],{c:50,cach:84}))})(), 2);

them('json', 'Dòng sổ cho máy đọc', [
  'Dòng chữ tự do thì người đọc được, còn máy thì vò đầu. {1}Nên mỗi dòng nhật ký là một đối tượng JSON, có tên cho từng thứ.',
  '{2}Lúc nào, chuyện gì, mã yêu cầu nào, đường nào, mất bao lâu. {a}Tìm và đếm bây giờ là việc của máy.',
  'Kiểu ghi này gọi là nhật ký có cấu trúc. Nhìn hơi xấu, nhưng nửa đêm bạn sẽ thấy nó đẹp lạ thường.'
], 'One line, one object, names for everything',
  term(90,225,1740,620,'one log line',m.nau,[{b:1,s:'{'},{b:1,s:'  "time": "22:11:30", "level": "INFO",'},{b:1,s:'  "what": "request",'},{b:2,s:'  "request_id": «v#a:"75763cf9a3644013"»,'},{b:2,s:'  "route": «x:"/v1/parcels/{code}/fee"»,'},{b:2,s:'  "status": 200, "ms": 52'},{b:1,s:'}'}],{c:56,cach:80}), 2);

them('loan', 'Lọc ra đúng một người', [
  'Bốn khách hỏi cùng lúc, tám dòng nhật ký trộn lẫn vào nhau, đúng như đời thật.',
  '{1}Lọc theo một mã thôi, là còn ba dòng, đúng chuyện của một người.', '{2}Cô ấy hỏi giá, {a}món hàng không thuộc vùng nào, rồi nhận câu trả lời sau năm mươi hai mili giây.',
  'Ba dòng mà đủ đầu đuôi. Mình mà kể chuyện được gọn thế thì bạn bè đỡ khổ, vì mình hay bắt đầu từ hồi mẫu giáo.'
], 'Eight mixed lines, three belong to her',
  b(1,term(90,235,1740,400,'filter: call-from-hue-0815',m.lam,['INFO     asked the price list     SM-2003','«v:WARNING  no zone for this parcel»  SM-2003','INFO     request   200            52 ms'],{c:58,cach:96}))+b(2,(()=>{const X=[330,960,1590];return ['Asked','No zone','Answered'].map((t,i)=>{const x=o2(X[i]-230,720,460,170,t,['the price','for the parcel','in 52 ms'][i],[m.nau,m.cam,m.luc][i],{c:58,cp:44});return i===1?md('a',x):x}).join('')+mt(565,805,725,805,'',m.xam)+mt(1195,805,1355,805,'',m.xam)})()), 2);

them('khach', 'Đưa con số cho khách', [
  'Chiếc kẹp còn hay hơn nếu khách cũng giữ một nửa. {1}Câu trả lời mang theo mã yêu cầu ở phần đầu.',
  '{2}Trang báo lỗi in nó ra: nhờ bạn đọc giúp con số này. {3}Người làm việc nền cũng {a}nhận mã kèm theo việc, nên câu chuyện kể tiếp ở đó.',
  'Khách gửi sẵn mã thì vẫn nhận, nhưng chỉ khi nó ngắn gọn và toàn ký tự hiền lành. Bài về lỗi đã cho bạn thấy lý do.'
], 'Give the number back to the guest',
  tt([['Guest','user',m.nau],['API','server',m.lam],['Worker','cog',m.cam]],[[1,2,'GET /v1/…',1],[2,1,'x-request-id: 75763cf9…',1,{m:m.luc,tra:1}],['ghi',1,'“read us this id”',2],[2,3,'job + same id',3,{m:m.cam,mk:'a'}]],{c:50,bw:440}), 2);

them('duong', 'Ghi khuôn, đừng ghi từng mã', [
  'Để ý một chi tiết nhỏ trong nhật ký. {1}Nó ghi đường theo khuôn, có chỗ trống cho mã đơn, {2}chứ không ghi địa chỉ thật của từng đơn.',
  'Ghi địa chỉ thật thì mỗi đơn thành một đường riêng, và bạn đếm được đúng một lần gọi cho mỗi đường.', '{3}Ghi khuôn thì {a}mọi đơn gom về một dòng, mới biết đường ấy đông hay vắng.'
], 'Log the pattern, so you can count it',
  (()=>{const S=sodo();return b(2,['SM-2001','SM-2002','SM-2003'].map((t,i)=>S.nut('p'+i,460,330+i*190,'/v1/parcels/'+t,{w:700,h:150,c:52,m:m.do})).join('')+T(460,890,'3 routes, 1 call each',{c:54,m:m.do}))+b(1,S.nut('k',1430,520,'/v1/parcels/{code}',{w:760,h:240,c:62,m:m.luc,ic:'route'}))+b(3,[0,1,2].map(i=>S.day('p'+i,'k',{m:m.luc,day:10})).join('')+md('a',T(1430,890,'1 route, 3 calls',{c:54,m:m.luc})))})(), 3);

them('doan1', 'Trung bình một trăm ba mốt', [
  'Bài chữ có hai nghìn dòng của một đêm gặp sự cố. Đường xem đơn hàng có thời gian chờ trung bình một trăm ba mươi mốt mili giây.',
  'Vậy người khách đứng giữa hàng, người mà một nửa nhanh hơn và một nửa chậm hơn, đã chờ bao lâu?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mười hai mili giây. Gần như chẳng ai chờ một trăm ba mươi mốt cả, con số đó không tả một người nào.'
], 'Average 131 ms. How long did the middle guest wait?',
  cau3(hoiH('chart-column'),460,['About 131 ms','12 ms','Almost 2 seconds'],1,'tutor/ngac'), 4);

them('hainhom', 'Hai nhóm khách trốn sau một số', [
  'Xếp mọi thời gian chờ từ nhanh tới chậm rồi nhìn hai chỗ. {1}Người đứng giữa, gọi là p năm mươi: mười hai mili giây.',
  '{2}Mức mà chín mươi lăm người trên một trăm nhanh hơn, gọi là p chín mươi lăm: {a}gần hai giây.',
  '{3}Trung bình nằm lơ lửng giữa hai nhóm. Giống một người ăn hai tô phở, người kia nhịn đói, trung bình ai cũng no.'
], 'p50 and p95 side by side show two groups',
  b(1,cdung([['p50',12,m.luc],['',0,m.luc],['',0,m.luc]],{tu:0,y:830,h:480,max:1909,c:66,cn:62,sf:(v)=>v?v+' ms':''}))+b(3,cdung([['',0,m.luc],['average',131,'#a8a8a8'],['',0,m.luc]],{tu:0,y:830,h:480,max:1909,c:66,cn:62,sf:(v)=>v?v+' ms':''}))+b(2,cdung([['',0,m.luc],['',0,m.luc],['p95',1909,m.do,'a']],{tu:0,y:830,h:480,max:1909,c:66,cn:62,sf:(v)=>v?'1,909 ms':''})), 4);

them('motbay', 'Đường nhỏ cháy âm thầm', [
  'Đêm đó còn một chuyện nữa. {1}Nhìn cả trang thì chín mươi chín phần trăm thành công, nghe muốn đi ngủ luôn.',
  '{2}Nhưng tách theo từng đường, có một đường {a}cứ bảy lần gọi là hỏng một. Nó ít người gọi, nên chìm nghỉm trong con số chung.',
  'Thành ra bạn xem bốn số cho từng đường: bao nhiêu lần, bao nhiêu lỗi, p năm mươi, p chín mươi lăm.'
], 'The whole site looks fine, one route does not',
  b(1,T(500,265,'whole site: 99% ok',{c:56,m:m.luc})+luoi(200,300,600,[[99,m.luc],[1,m.do]],{n:100,cot:10}))+b(2,T(1390,265,'/v1/rounds: 14% errors',{c:56,m:m.do})+luoi(980,450,820,[[6,m.luc],[1,m.do]],{n:7,cot:7})+md('a',T(1390,720,'1 in 7 fails',{c:66,m:m.do}))), 4);

them('doan2', 'Nhân viên giao tin ngủ quên', [
  'Thử một chuyện khác: chương trình gửi tin nhắn chạy nền lăn ra chết mà không kêu tiếng nào. Từ đó chẳng tin nào được gửi nữa.',
  'Bạn đang ngồi nhìn bốn con số của mọi đường. Số nào báo cho bạn biết?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chẳng số nào. Khách vẫn đặt được đơn, vẫn nhanh, vẫn hai trăm. Cả bảng xanh rì trong khi hàng việc cứ dài ra.'
], 'The worker died quietly. Which number tells you?',
  cau3(hoiH('clock-alert'),460,['Errors go up','p95 goes up','None of the four'],2,'builder/nghi'), 5);

them('sonam', 'Con số thứ năm', [
  'Vậy phải hỏi thêm một câu không đến từ khách. {1}Việc cũ nhất trong hàng đợi đã nằm đó bao lâu rồi?',
  '{2}Hỏi bảng việc mỗi phút một lần. {3}Quá mười phút thì {a}gọi người dậy.',
  'Đếm số việc thôi thì chưa đủ, vì giờ đông khách hàng dài là chuyện thường. Còn một việc nằm im mười phút là có người ngủ quên thật.'
], 'Ask how old the oldest job is',
  term(90,225,1740,460,'every minute',m.lam,[{b:2,s:'SELECT count(*) AS waiting,'},{b:1,s:'       «v:now() - min(made) AS oldest»'},{b:2,s:'FROM jobs'},{b:2,s:'WHERE done IS NULL;'}],{c:60,cach:90})+b(3,muc(130,810,1660,'oldest job',.8,'over 10 min: wake someone',{m:m.do,c:54,mk:'a'})), 5);

them('cay', 'Đồng hồ bấm giờ hình cây', [
  'Biết ai chậm rồi, giờ hỏi chậm ở khâu nào. {1}Dấu vết đo cả yêu cầu, {2}rồi từng khâu bên trong, {3}rồi khâu trong khâu nữa.',
  'Mỗi khâu có giờ bắt đầu và giờ kết thúc, gọi là một span.',
  '{4}FastAPI bản mới {a}có sẵn việc này theo chuẩn OpenTelemetry, một bộ quy ước chung để nhiều công cụ đọc được nhau.', 'Riêng câu SQL thì bài chữ tự gắn đồng hồ.'
], 'A trace is a tree of timed steps',
  (()=>{const S=sodo();return b(1,S.nut('r',330,470,'Request',{ic:'timer',w:440,h:280,c:62,m:m.nau,p:'6.6 ms',cp:50}))+b(2,S.nut('d',960,330,'Dependencies',{w:520,h:170,c:56,m:m.cam,p:'0.4 ms',cp:46})+S.nut('e',960,620,'Endpoint',{w:520,h:170,c:56,m:m.lam,p:'5.2 ms',cp:46})+S.day('r','d',{day:11})+S.day('r','e',{day:11}))+b(3,S.nut('q',1590,620,'SQL',{ic:'database',w:380,h:220,c:62,m:m.do})+S.day('e','q',{day:11}))+b(4,o2(250,790,1420,140,'app = FastAPI(telemetry={"tracer_provider": provider})','',m.luc,{c:52,mk:'a'}))})(), 6);

them('thang', 'Cầu thang tố cáo', [
  'Đây là cây của một yêu cầu thật, vẽ theo mili giây. {1}Yêu cầu dài nhất, thân hàm nằm bên trong, {2}rồi câu lấy danh sách đơn.',
  '{3}Sau đó là {a}sáu bậc thang giống hệt nhau: mỗi bậc đi hỏi tên một cửa hàng.',
  'Bạn nhận ra bạn cũ chưa? Đó là lỗi N cộng một. Trong mã nó chỉ là một dấu chấm vô hại, còn ở đây thì hết đường chối.'
], 'The same small query, six times in a row',
  (()=>{const X=430,W=1360,k=(v)=>v/7,B=(y,h,a,z,t,c)=>khuc(X,y,W,h,k(a),k(z),t,c);return [0,2,4,6].map(v=>T(X+W*k(v),925,v+' ms',{c:46})).join('')+truc(X,865,W,[],{})+b(1,T(90,268,'request',{c:52,a:'start',giua:true,m:m.nau})+B(226,84,0,6.6,'GET /v1/parcels',m.nau)+T(90,364,'endpoint',{c:52,a:'start',giua:true,m:m.lam})+B(322,84,.8,6,'fastapi.endpoint',m.lam))+b(2,T(90,452,'1 query',{c:52,a:'start',giua:true,m:m.cam})+B(418,68,2.7,3.3,'',m.cam)+T(X+W*k(3.45),452,'SELECT parcels',{c:48,a:'start',giua:true,m:m.cam}))+b(3,T(90,670,'+ 6 queries',{c:52,a:'start',giua:true,m:m.do})+md('a',[[3.9,4.1],[4.4,4.5],[4.7,4.9],[5,5.2],[5.3,5.5],[5.6,5.9]].map(([a,z],i)=>B(500+i*57,50,a,z,'',m.do)).join(''))+T(X+W*k(3.6),790,'SELECT people',{c:48,a:'end',giua:true,m:m.do}))})(), 6);

them('noigom', 'Ba biến là đủ', [
  'Ở công ty, cây không in ra màn hình mà gửi tới một nơi thu gom, để tìm lại lúc nào cũng được.',
  '{1}Bản FastAPI này chỉ cần ba biến môi trường: bật lên, đặt tên cho dịch vụ, và {a}nói gửi đi đâu.',
  '{2}Đoạn này bài chữ lấy từ tài liệu, chưa chạy thử với nơi thu gom thật.', 'Bạn dựng được thì thử, và tin cái mình thấy hơn cái mình đọc nhé.'
], 'Three variables send the tree to a collector',
  term(90,225,1740,440,'environment',m.lam,[{b:1,s:'FASTAPI_OTEL_AUTO_CONFIGURE=«x:true»'},{b:1,s:'OTEL_SERVICE_NAME=«v:tradon»'},{b:1,s:'OTEL_EXPORTER_OTLP_ENDPOINT=«v#a:http://collector:4318»'}],{c:58,cach:100})+b(2,o2(90,740,1740,160,'From the docs, not run in the lesson','',m.cam,{c:56,ic:'info'})), 6);

them('kexau', 'Tên trộm chịu khó đọc sổ', [
  'Cuốn sổ giữ hàng tháng, nhiều người đọc, lại hay gửi bản sao sang dịch vụ ngoài. Kẻ trộm kiên nhẫn rất thích chỗ này.',
  '{1}Hôm nọ dò lỗi, ai đó in luôn phần thân của yêu cầu đăng nhập, có cả mật khẩu.', '{2}Một địa chỉ đổi mật khẩu {a}mang vé còn hạn nằm ngay trong đường dẫn.',
  '{3}Thêm số điện thoại với header đăng nhập nữa. Hắn khỏi cần phá cửa, chỉ cần kính lão.'
], 'Things nobody meant to write down',
  term(90,225,1740,620,'one month of logs',m.do,[{b:1,s:'POST /login  {"password": «d:"…"»}'},'',{b:2,s:'GET /reset?token=«d#a:…still-valid…»'},'',{b:3,s:'Authorization: Bearer «d:…»'},{b:3,s:'phone: «d:…»'}],{c:60,cach:90}), 7);

them('phong', 'Chọn trước rồi hãy ghi', [
  'Cách phòng nằm ở chữ chọn. {1}Chỉ ghi những thứ mình đã chọn: đường, mã trả lời, thời gian, mã yêu cầu.',
  '{2}Không bao giờ ghi cả phần thân, cả header hay phần sau dấu hỏi của địa chỉ. {3}Dùng mã người dùng thay cho tên và số điện thoại.',
  '{4}Rồi thử thật: gửi một mật khẩu chứa một từ hiếm, và {a}đi tìm từ đó trong mọi cuốn sổ. Tìm thấy là có việc làm rồi.'
], 'Write what you chose, never everything',
  [['list-checks','route, status, ms, request id',m.luc],['ban','no body, no headers, nothing after ?',m.do],['fingerprint','user id, not name or phone',m.lam],['search','send a rare word, then search for it',m.cam,'a']].map(([ic,t,c,k],i)=>b(i+1,o2(150,235+i*172,1620,152,t,'',c,{c:58,ic,mk:k}))).join(''), 7);

them('cty', 'Chuông chỉ reo khi khách đau', [
  'Nhóm Sao Mai từng đặt chuông khi bộ xử lý quá tám mươi phần trăm. Mỗi đêm ba mươi tin nhắn, rồi ai cũng tắt tiếng điện thoại.',
  'Giờ chuông chỉ reo vì thứ khách cảm thấy. {1}Lỗi trên một phần trăm suốt năm phút. {2}P chín mươi lăm trên một giây. {3}Việc cũ nhất quá mười phút.',
  '{4}Mọi thứ khác {a}vào biểu đồ, sáng mai vừa uống cà phê vừa xem.'
], 'Wake people only for what guests feel',
  b(1,o2(90,250,560,300,'Errors > 1%','for 5 minutes',m.do,{c:62,cp:50,ic:'bell-ring'}))+b(2,o2(680,250,560,300,'p95 > 1 s','too slow',m.do,{c:62,cp:50,ic:'bell-ring'}))+b(3,o2(1270,250,560,300,'Oldest job','> 10 minutes',m.do,{c:62,cp:50,ic:'bell-ring'}))+b(4,o2(90,640,1740,230,'Everything else: a chart for the morning','CPU 80% included',m.lam,{c:62,cp:50,ic:'chart-line',mk:'a'})), 8);

them('pv', 'Phỏng vấn: trung bình vẫn đẹp', [
  '“Trung bình một trăm ba mươi mili giây, vậy mà khách than chậm. Em nghĩ sao?”',
  '{1}“Dạ, em xem p chín mươi lăm theo từng đường. Trung bình hay {a}giấu một nhóm nhỏ chờ rất lâu.”',
  '“Tìm ra đường chậm rồi thì em làm gì tiếp?”',
  '{2}“Em lấy mã của một yêu cầu chậm, mở dấu vết xem khâu nào dài nhất. Em chưa sửa gì trước khi thấy khâu đó.”'
], '“The average is 130 ms, so why do guests complain?”',
  pvH('chart-column','Look at p95 per route, then open one slow trace','“The average is fine, the guest is wrong”'), 8);

them('bt', 'Đêm nay bạn trực', [
  'Trong tay bạn chỉ có một đống dòng nhật ký, và bạn viết ba hàm. Hàm đầu kể lại chuyện của một mã yêu cầu.',
  'Hàm thứ hai tìm đường có tỉ lệ lỗi cao nhất, bỏ qua đường quá ít người gọi.',
  'Hàm cuối nêu tên dịch vụ đã im lặng quá lâu.', 'Có dòng rác thì lặng lẽ bỏ qua, đừng chết vì nó. Xong, kể trong một câu đêm đó xảy ra chuyện gì.'
], 'You are on call, and all you have is lines',
  viec('oncall.py',['story(lines, number): one request','worst(lines): highest share of 5xx','silent(lines, now, limit): who went quiet'],'coder/viet'), 8);

them('tom', 'Trả lời được cô khách', [
  '{1}Dòng nào cũng mang mã yêu cầu, khách cũng được giữ mã đó.', '{2}Xem p năm mươi cạnh p chín mươi lăm cho từng đường, {3}và tuổi của việc cũ nhất. {4}Chỉ ghi thứ mình đã chọn.',
  'Cô khách hôm qua chờ món gì, chờ ở khâu nào, giờ bạn nói được rồi.',
  'Tìm ra lỗi thì phải thay bản mới, mà ngoài kia khách vẫn đang xếp hàng. Đổi xe giữa trưa, ai chịu đứng đợi?'
], 'Now you can answer her',
  tom4([['paperclip','Request id','on every line',m.cam,m.nenCam],['chart-column','p50, p95','per route',m.lam,m.nenLam],['clock-alert','Oldest job','over 10 min',m.do,m.nenDo],['list-checks','Choose','what you write',m.luc,m.nenLuc]],'coder/mung','Next: swap').replaceAll('font-size="38"','font-size="44"'), 8);
