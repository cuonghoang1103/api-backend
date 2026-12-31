import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 8.2 — Viết middleware. Số lấy từ: goc/fa-8-2.vi.txt
export const meta={so:'8.2',slug:'08-02-viet-middleware',web:'fa-8-2-middleware',ten:'Viết middleware',en:'Writing middleware',icon:'⏱️',moc:'Hai chiều',sau:'8.3 · CORS cho trình duyệt',chuong:CH[8],
bar:[['footprints','Corridor'],['layers','Order'],['ban','Stop'],['timer','Timing'],['send','ASGI'],['lock','Access'],['users','Decisions'],['flag','Practice']],
hoi:['Đồng hồ báo không giây, tin được chưa?','Xem đồng hồ dừng ở đâu.','Phần đầu đã về mà phần thân vẫn có thể đang gửi.'],lienKet:[]};

them('on', 'Chưa buộc xong dây giày', [
  'Mình vừa đặt chân vào hành lang sân bay thì bạn trực đã bấm dừng đồng hồ.',
  'Bạn bảo mình đi hết quãng đường trong không giây.',
  'Mình nhìn xuống đôi giày, thấy dây vẫn chưa buộc xong, vậy mà thành tích đã đáng đem khoe rồi.',
  'Mình sẽ viết đoạn mã đo từng lượt gọi và tìm xem chiếc đồng hồ ấy đã dừng sớm ở đâu.'
], bia('Zero seconds\nto get there?','Writing middleware',dongho(1450,340,142,.001,'0.0 s',m.do)+nv('builder/lo',1450,945,410)));

them('lang', 'Lối đi chung', [
  'Cứ để đồng hồ ở đó, mình đi tìm phòng hỗ trợ trong sân bay đã.',
  'Hành lang cụt có hai chốt, {1}một chốt sát cửa vào và một chốt gần phòng.',
  '{2}Lúc quay về mình gặp lại cả hai, nhưng gặp {a}chốt gần phòng trước.',
  'Muốn ghi ai đến rồi ai về, bạn đứng ở một chốt là thấy cả hai lượt.'
], 'Every visitor passes the same two posts',
  bt('door-open',1670,560,220,m.luc)+T(1670,780,'Help',{c:58})+b(1,phan(180,465,1260,180,[['Entrance',1,m.lam],['Inner post',1,m.nau]],{c:60})+mt(180,370,1440,370,'Walk in',m.lam,{c:56}))+b(2,mt(1440,815,180,815,'Inner post first on return',m.nau,{dy:-54,c:56,mk:'a'})), 1);

them('viet', 'Dòng ở giữa', [
  'Với yêu cầu gửi tới ứng dụng, đoạn mã đứng ở chốt như thế gọi là middleware.',
  '{1}Trước dòng chuyển tiếp, mình ghi nhận lượt vào.',
  '{2}Đến dòng giữa, mình nhờ phần bên trong xử lý rồi {a}chờ nhận phản hồi.',
  '{3}Có phản hồi trong tay, mình có thể ghi thêm thông tin ở chiều về trước khi trả ra ngoài.'
], 'One call separates the two directions',
  term(110,220,1700,495,'written_first',m.lam,['@app.middleware("http")','…',{b:1,s:'    diary.append("written first: in")'},{b:2,s:'    response = «v#a:await call_next(request)»'},'    …',{b:3,s:'    return response'}])+b(1,mt(380,800,1480,800,'In',m.lam,{dy:-30}))+b(2,bt('cog',1630,845,145,m.cam)+bt('user',235,845,145,m.lam))+b(3,mt(1480,929,380,929,'Out to caller',m.luc,{dy:-50})), 1);

them('doan1', 'Ai gặp khách trước', [
  'Mình gắn chốt thứ nhất vào ứng dụng rồi gắn thêm chốt thứ hai.',
  'Bạn gọi đường chào hỏi. Chốt gắn trước thấy yêu cầu trước, chốt gắn sau thấy trước hay cả hai thấy cùng lúc?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chốt gắn sau thấy trước, vì mỗi lần gắn thêm là mình đặt chốt mới ở ngoài chốt cũ.'
], 'We add a second post. Who sees the request first?',
  cau3(hoiH('footprints'),460,['First added','Last added','Both at the same time'],1,'reviewer/nghi'), 2);

them('vong', 'Đọc nhật ký từ trên xuống', [
  'Đọc nhật ký lượt chào từ trên xuống nhé.',
  '{1}Qua chốt gắn sau rồi chốt gắn trước, yêu cầu mới đến hàm chuẩn bị cho đường này, gọi là dependency.',
  '{2}Hàm chào chạy xong, {3}phản hồi đi qua {a}chốt gắn trước rồi chốt gắn sau để về bên gọi.',
  'Bạn thử lấy ngón tay đi theo cả hai chiều trên hình xem.'
], 'Last added, first on the way in',
  tt([['Caller','user',m.xam],['written_last','eye',m.lam],['written_first','eye',m.nau],['App','server',m.luc]],[[1,2,'/hello',1,{}],[2,3,'in',1,{}],[3,4,'dependency',1,{}],['ghi',4,'the route',2,{}],[4,3,'200',3,{tra:1,m:m.nau,mk:'a'}],[3,2,'out',3,{tra:1,m:m.lam}],[2,1,'hello',3,{tra:1,m:m.luc}]],{c:44,bw:395}), 2);

them('rong', 'Phòng đâu rồi', [
  'Giờ mình xin đến một phòng chẳng có trên sơ đồ.',
  '{1}Nhật ký vẫn ghi đủ hai chốt chiều vào vì lúc ấy ứng dụng chưa tra xem có đường nào khớp.',
  '{2}Đến khi biết mình đi nhầm, lời báo {a}không tìm thấy vẫn qua hai chốt theo chiều ngược lại.',
  'Đi nhầm cũng được ghi tên đầy đủ, chu đáo thật.'
], 'A missing room still has a return trip',
  T(960,295,'/nothing-here',{c:68,m:m.xam})+b(1,phan(155,370,1610,155,[['written_last',1,m.lam],['written_first',1,m.nau],['No match',1,m.do]]))+b(2,mt(1710,825,210,825,'404 Not Found',m.do,{mk:'a',c:64,dy:-70})+T(960,630,'Return through both posts',{c:52})), 2);

them('doan2', 'Chốt đóng cửa', [
  'Nếu hành lang đóng để sửa, chốt ngoài muốn báo dịch vụ tạm ngừng.',
  'Mình ném ngoại lệ báo tạm ngừng ngay tại chốt. Khách nhận tin tạm ngừng, lỗi máy chủ hay lời chào?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Trong ví dụ khách nhận lỗi máy chủ, vì nơi hiểu ngoại lệ ấy lại nằm sâu hơn chỗ mình vừa đứng.'
], 'A post raises HTTPException(503). What comes back?',
  cau3(hoiH('ban'),460,['503 Service Unavailable','500 Internal Server Error','200 OK'],1,'buddy/lo'), 3);

them('trong', 'Ai đỡ ngoại lệ', [
  'Mình vẽ các chốt lồng vào nhau để thấy chỗ vướng nhé.',
  '{1}Hàm chuyên xử lý lỗi giao thức nằm bên trong chốt của mình nên không đón được ngoại lệ ném ngay tại chốt.',
  '{2}Ở phía ngoài còn hàm xử lý lỗi chung, nhưng hàm này coi chuyện đóng cửa là {a}lỗi bất ngờ của máy chủ.'
], 'The HTTP handler is further inside',
  hop(145,240,1630,680,{v:m.do,n:m.nenDo})+T(960,335,'Outer server error handler',{c:56,m:m.do})+hop(430,415,1270,430,{v:m.lam,n:m.nenLam})+T(1065,505,'Your middleware',{c:58,m:m.lam})+b(1,o2(730,580,860,190,'HTTP exception handler','Handles HTTPException',m.luc,{c:56,cp:48}))+b(2,mt(680,670,265,670,'raise',m.do,{c:50,dx:95,dy:-55})+md('a',T(280,800,'500',{c:78,m:m.do}))), 3);

them('tra', 'Tự gửi lời từ chối', [
  'Muốn báo đúng lý do thì chốt tự soạn phản hồi và trả ngay, khỏi chuyển tiếp.',
  '{1}Nhìn nhánh ném lỗi trong mã, bạn sẽ thấy vì sao mình nhận lỗi máy chủ.',
  '{2}Nhánh trả thẳng còn kèm cả {a}thời gian chờ để thử lại.',
  'Khách nghe được lời hẹn mà chẳng cần tìm đường vòng vào phòng.'
], 'Return a response at the post',
  term(110,220,1700,440,'moving_house',m.do,[{b:1,s:'    if request.url.path == "/raised":'},{b:1,s:'        raise HTTPException(503, CLOSED)'},{b:2,s:'    if request.url.path == "/returned":'},'        …','    return await call_next(request)'])+b(1,T(495,790,'/raised    500',{c:62,m:m.do}))+b(2,T(1310,790,'/returned    503',{c:62,m:m.luc})+md('a',T(1310,890,'retry-after: 3600',{c:52}))), 3);

them('muoi', 'Đếm nhịp chờ', [
  'Mở lại hành lang, mình quay về chuyện đôi giày.',
  'Đường thử trong bài cứ {1}đợi một phần mười giây rồi gửi một mẩu, làm như vậy mười lần.',
  '{2}Cộng mười khoảng đợi, riêng phần chờ đã mất {a}một giây.',
  'Nếu đồng hồ vẫn chỉ số không, có lẽ mình nên xem lại người bấm trước khi đi đăng ký thi chạy.'
], 'Ten pauses add up to one second',
  term(110,220,1700,375,'pieces',m.lam,['async def pieces():','    for number in range(10):',{b:1,s:'        await asyncio.sleep(0.1)'},{b:1,s:'        yield f"piece {number}\\n"'}])+b(1,phan(160,650,1600,100,Array.from({length:10},(_,i)=>['0.1',1,i%2?m.lam:TIM])))+b(2,md('a',T(960,895,'10 × 0.1 s = 1.0 s',{c:70,m:m.luc}))), 4);

them('som', 'Lúc nào dừng', [
  'Mình tìm thấy chỗ bấm dừng rồi.',
  '{1}Ngay khi có trạng thái và phần đầu phản hồi, lời gọi chuyển tiếp đã có thể trở về.',
  '{2}Đồng hồ đầu tiên dừng ở đó nên trong lần đo của bài, làm tròn ra {a}không phẩy không giây.',
  'Lúc ấy phần thân còn đang được gửi, giống như mình mới bước qua vạch đầu hành lang.'
], 'The first clock stops at response start',
  truc(220,560,1480,[[.1,'Headers',m.lam],[.88,'Last chunk',m.luc]],{c:54})+b(1,bt('timer',368,365,195,m.do))+b(2,md('a',T(368,815,'easy   0.0 s',{c:64,m:m.do}))+mt(550,395,1510,395,'Body still streaming',m.lam,{c:56})), 4);

them('ba', 'Ba thứ ở tầng dưới', [
  'Để theo đến cuối, mình xuống gần chỗ máy chủ nói chuyện với ứng dụng hơn.',
  'Hai bên dùng một thoả thuận gọi là ASGI.',
  '{1}Ứng dụng nhận thông tin chung của lượt gọi, một hàm để đọc từng mẩu gửi vào và {2}một hàm để gửi từng mẩu ra.',
  'Mình cần đặt người quan sát ngay tại {a}hàm gửi ấy.'
], 'ASGI lets a post observe each message',
  (()=>{const S=sodo();return S.nut('s',360,560,'Server',{loai:'app',w:420,h:260,c:60})+S.nut('a',1560,560,'Application',{ic:'cog',w:450,h:260,c:58,m:m.luc})+b(1,mt(595,470,1310,470,'scope',m.lam,{c:52})+mt(595,635,1310,635,'receive()',m.lam,{c:52}))+b(2,mt(1560,868,360,868,'send(message)',m.nau,{mk:'a',c:56,dy:-55}))})(), 5);

them('gui', 'Đếm mà vẫn chuyển', [
  'Mình đưa cho ứng dụng một hàm gửi thay thế.',
  '{1}Hàm đó lấy trạng thái từ tin mở đầu, rồi cộng độ dài các mẩu dữ liệu vào tổng số byte.',
  '{2}Đếm xong vẫn phải {a}chuyển từng tin đi ngay.',
  'Nếu mình mải đếm rồi giữ luôn phần trả lời thì đồng hồ rất chính xác, chỉ có người đợi là không vui.'
], 'Count the body and forward every message',
  term(100,230,1720,470,'ExactClock',m.lam,['        async def pass_on(message):',{b:1,s:'            nonlocal status, size'},'            …',{b:2,s:'            await «v#a:send(message)»'}])+b(1,T(1450,850,'200 · 80 bytes',{c:64,m:m.luc}))+b(2,mt(1060,850,320,850,'Forward each chunk',m.lam,{c:48})+bt('server',195,850,120)), 5);

them('do', 'Cùng một lượt gọi', [
  'Khi ứng dụng bên trong kết thúc, đồng hồ bao quanh nó mới ghi thời gian.',
  '{1}Trong lần đo của bài, đồng hồ này ghi một giây và tám mươi byte, {2}còn {a}bên gọi đo được hơn một giây một chút.',
  'Hai bên đặt vạch đích khác nhau, nên số ở máy chủ không chứng minh khách đã nhận đủ mẩu cuối.'
], 'Three readings from the same run',
  cdung([['Headers',0,m.do],['App done',1,m.lam],['Caller',1.04,m.luc,'a']],{y:840,h:480,max:1.12,c:55,cn:62,sf:v=>v===0?'0.0 s':v===1?'1.0 s':'1.04 s',tu:1,mot:true})+b(2,T(960,270,'Lab reading    ·    80 bytes',{c:54,m:m.luc})), 5);

them('rieng', 'Đồng hồ của ai', [
  'Một người chưa ra thì người khác đã bước vào hành lang rồi.',
  '{1}Nếu cả hai ghi giờ đến lên cùng một chỗ trên đối tượng dùng chung, người sau sẽ {a}xoá mất mốc của người trước.',
  '{2}Mình giữ giờ trong biến cục bộ của từng lượt gọi.',
  'Nhầm giờ còn dễ phát hiện, nhầm cả người đang đăng nhập thì phiền hơn nhiều.'
], 'Overlapping requests need separate start times',
  T(250,370,'A',{c:70})+hop(380,290,1310,110,{n:m.lam})+b(1,T(250,575,'B',{c:70})+hop(820,495,940,110,{n:m.cam})+md('a',T(1210,710,'B overwrites self.start',{c:56,m:m.do})))+b(2,banner(790,150,'timer','Keep start local to each call',m.luc)), 5);

them('cua', 'Việc ở cửa phòng', [
  'Có giờ riêng rồi, mình còn muốn biết người này có được vào phòng hay không.',
  '{1}Ở hành lang, mình thấy đường dẫn và thông tin đi kèm yêu cầu, kể cả khi chẳng có phòng nào khớp.',
  '{2}Ngay cửa phòng, hàm chuẩn bị có thể nhận {a}người dùng và tham số đã kiểm tra.',
  'Mình xét quyền ở đó. Tài liệu có thể hiện tham số đã khai báo, còn luật xét quyền thì mình tự mô tả.'
], 'A dependency can check who is asking',
  bang2(['Middleware','Dependency'],[['Path and headers','User and parameters',m.lam,'a'],['Even on a route miss','Declared inputs can appear in docs',m.nau],['Return a response','Raise an exception',m.luc]],{chia:[.5,.5],c:54,tu:0}).replaceAll('font-size="40"','font-size="44"')+b(1,'<path d="M510 256 H820" stroke="#fff" stroke-width="9"/>')+b(2,'<path d="M1400 256 H1720" stroke="#fff" stroke-width="9"/>'), 6);

them('kexau', 'Lối mới vào phòng cũ', [
  'Nếu chỉ nhìn mấy chữ đầu đường dẫn, mình dễ bỏ sót một lối vào.',
  '{1}Trong bài thử, người ngoài gọi thẳng đường quản trị thì bị từ chối.',
  '{2}Khi đội phát triển gắn lại các đường ấy dưới tên phiên bản mới, người ấy lại xem được bảng giá.',
  'Gắn bước kiểm quyền vào {a}chính nhóm đường thì thêm lối nào cũng mang theo bước kiểm ấy.'
], 'A new prefix can bypass a path check',
  (()=>{const S=sodo();return S.nut('r',1490,550,'Admin router',{w:580,h:230,c:60,m:m.lam,mk:'a',ic:'door-open'})+b(1,S.nut('p',520,365,'/admin/prices',{w:750,h:205,c:56,p:'403 Forbidden',cp:48,m:m.do})+tron('x',1035,365,62,m.do))+b(2,S.nut('v',520,710,'/v1/admin/prices',{w:750,h:205,c:56,p:'200 OK',cp:48,m:m.cam})+S.day('v','r')+T(1480,840,'Protect the router',{c:50,m:m.luc}))})(), 6);

them('cty', 'Trước khi viết thêm', [
  'Khi nhóm Sao Mai Express nhờ mình viết thêm một chốt, mình hỏi cả nhóm muốn kiểm điều gì.',
  'Cần nén phản hồi lớn hay {1}chỉ chấp nhận đúng tên máy thì đã có sẵn phần làm việc đó.',
  '{2}Còn nếu cần giới hạn riêng từng người, nhóm chọn hàm chuẩn bị ở cửa.',
  'Khỏi phải tự viết thêm một chốt rồi lo canh đủ mọi lối.'
], 'Check the built-in options first',
  hang([['archive','Large responses','GZipMiddleware',m.lam],['server','Host names','TrustedHostMiddleware',m.nau],['user','Per-user limits','Dependency',m.luc]],{tu:0,c:54,cp:48}), 7);

them('pv', 'Chọn vạch đích', [
  '“Em đo thời gian xuất tệp bằng cách nào?” {1}“Em cần biết anh muốn đo tới khi có phần đầu hay đến khi ứng dụng gửi xong.',
  'Muốn theo cả dòng, em quan sát {a}từng mẩu gửi ra và đo đến lúc ứng dụng kết thúc.”', '{2}Nếu em dừng ngay khi nhận trạng thái thì một lượt xuất rất chậm cũng có thể trông nhanh bất ngờ.'
], '“How long did the export take?”',
  pvH('timer','Follow the body through completion','“Stop at the headers”'), 7);

them('bt', 'Nhật ký của bạn', [
  'Bạn thử viết nhật ký cho hành lang này nhé.',
  'Cho một mã nhận diện yêu cầu hợp lệ đi qua rồi gửi mã quá ngắn để so mã trả về.',
  'Sau đó, tra hai đơn khác nhau và xem nhật ký có gom về cùng khuôn đường dẫn không.',
  'Cuối cùng, đọc hết một lượt rồi ngắt sớm lượt khác, so số byte và trạng thái ghi trong sổ.'
], 'Write one line per request',
  viec('Inspect your JSON log',['Compare the returned IDs','Group by route template','Finish one stream, interrupt another'],'coder/viet'), 8);

them('tom', 'Chốt bị bỏ qua', [
  '{1}Chốt gắn sau đón trước và trả sau cùng.',
  '{2}Muốn chặn thì chốt tự trả lời, {3}muốn đo hết thì theo cả phần thân, {4}còn quyền vào phòng cứ kiểm ngay cửa phòng.',
  'Trong bài thử, phản hồi lỗi do lớp ngoài cùng tạo ra lại thiếu mã yêu cầu của mình.',
  'Nếu thứ bị thiếu là dòng cho phép trình duyệt đọc phản hồi thì sao?'
], 'Which reply missed the corridor?',
  tom4([['layers','Last added','Outermost',m.lam,m.nenLam],['ban','Stop','Return directly',m.do,m.nenDo],['timer','Timing','Follow the body',m.cam,m.nenCam],['lock','Access','At the door',m.luc,m.nenLuc]],'coder/mung','Next: CORS').replaceAll('font-size="38"','font-size="44"'), 8);

