import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 3.4 — Sổ trực bộ đàm. Số lấy từ: goc/fa-3-4.vi.txt, Limit, test_limit, a_day, crowd và PerDay.
export const meta={so:'3.4',slug:'03-04-dep-nang-cao',web:'fa-3-4-dep-nang-cao',ten:'Dependency dạng class và ghi đè dependency khi test',en:'Class-based dependencies and dependency overrides',icon:'📻',moc:'Ghi đè',sau:'3.5 · Lab 3, mỗi yêu cầu một session',chuong:CH[3],
 bar:[['radio','Radio log'],['code','Callable'],['clock','Time source'],['repeat','Override'],['timer','Boundary'],['archive','Archive and queue'],['shield','Shared limits'],['flag','Daily quota']],lienKet:[],
 hoi:['Thử luật một phút có cần đợi một phút không?','Không, cho bài thử điều khiển nguồn giờ.','Phải thay đúng hàm đã khai và dọn sau khi thử.']};
const say=(x,y,t,k=m.xam,c=56)=>T(x,y,t,{m:k,c,giua:true});
const logbook=(x,y,n)=>hop(x-265,y-225,530,450,{v:m.nau,n:'#fff8ea',day:9})+
 [0,1,2].map(i=>'<path d="M'+(x-290)+' '+(y-130+i*130)+'h67" stroke="#666" stroke-linecap="round" stroke-width="20"/>'+say(x-100,y-130+i*130,n?'C01':'...',m.nau)+bt(i<n?'check':'minus',x+145,y-130+i*130,80,i<n?m.luc:m.nhat)).join('');
const ask=sodo(), source=sodo(), swap=sodo(), central=sodo();
const unit=(s,id,x,y,t,ic,k)=>s.nut(id,x,y,t,{w:445,h:200,ic,c:51,m:k});

// Ngắt dòng trong ngoặc để giữ nguyên khai báo và cỡ chữ.
const alias=(name,type,dep,version)=>hop(255,645,1410,300,{n:m.toi})+
  ln(310,705,name+' = Annotated['+type+',')+ln(310,783,'    '+dep)+ln(310,861,']')+
  say(1410,875,'FastAPI '+version+'+',m.trang,44);
const desk=x=>bt('user-round',x,365,160,m.luc)+hop(x-140,445,280,33,{n:m.nau,r:9})+
  [x-115,x+85].map(u=>hop(u,475,30,85,{n:m.nau,r:6})).join('');
const six=(x,y,step,color)=>Array.from({length:6},(_,i)=>bt('user-round',x+i*step,y,step*0.82,color)).join('');

them('on', 'Nghe rõ không', [
  'Chiếc bộ đàm của mình phát đi phát lại đúng một câu.',
  'Mình mới hỏi “nghe rõ không” đến lần thứ tư thì bạn trực trại bảo mình chờ.',
  'Tin duy nhất mình báo được là mình vẫn đang thử máy.',
  'Mình sẽ chỉ bạn cách nhớ số lượt từng người đã dùng và thử luật chờ một phút mà chẳng phải ngồi đợi.'],
  bia('Radio check','A limit and a clock we control',bt('radio',1440,340,235,m.lam)+nv('translator/lo',1440,945,430)));

them('so', 'Một dòng cho ai', [
  'Để mọi nhóm đều có lúc lên tiếng, trại đặt luật mỗi người được gọi ba lần trong sáu mươi giây.',
  'Bạn trực ghi giờ từng lần được nói bên cạnh mã người gọi.',
  '{1}Mình đã dùng đủ lượt nhưng bạn khác vẫn được nói, vì bạn trực dò {a}đúng mã trước khi đếm.',
  'Nếu cứ nghe máy là lấy giấy mới, có lẽ mình còn thử máy đến trưa.'],
  'Count calls separately for each person',logbook(520,550,3)+say(520,870,'3 calls in 60 s',m.nau)+b(1,bt('radio',1440,430,235,m.lam)+md('a',say(1440,665,'C02',m.lam,76))+say(1440,865,'Still allowed',m.luc)), 1);

them('phi', 'Đổi sang hỏi phí', [
  'Ở Sao Mai, mình áp dụng luật ấy cho đường hỏi phí giao hàng trong bài thử.',
  'Ba lượt sát nhau của cùng một mã đều nhận được mức phí.',
  '{1}Đến lượt thứ tư, dịch vụ báo {a}quá nhiều yêu cầu và gợi ý đợi thêm trước khi thử lại.',
  'Khoảng đợi bạn thấy có thể ngắn hơn trên hình, vì thời gian vẫn trôi trong lúc mình gửi từng lượt.'],
  'The fourth quick quote has to wait',tt([['C01','phone'],['Quote','coins',m.lam]],[[1,2,'First three calls',0],[2,1,'200 OK    21000 each',0,{tra:true}],[1,2,'Fourth call',1],[2,1,'429 Too Many Requests',1,{m:m.do,mk:'a'}],['ghi',1,'Retry-After: 60',1]]), 1);

them('lop', 'Tạo người trực', [
  'Làm sao để sau mỗi câu trả lời, chương trình vẫn giữ được sổ cho lần kế tiếp?',
  'Mình viết một lớp mô tả cách làm việc của người trực rồi tạo {a}một đối tượng từ lớp ấy.',
  '{1}Khi khởi tạo, mình giao cho đối tượng hai con số trong luật và một chỗ để nhớ các lượt.',
  'Mỗi lần cần kiểm, mình lại nhờ đúng đối tượng này.'],
  'Create one limiter and keep its log',term(110,295,1025,475,'Setup',m.lam,['class Limit:','    …','«v#a:gently» = Limit(most=3, seconds=60)'])+b(1,logbook(1535,510,0)+say(1535,845,'Empty log',m.nau)), 2);

them('gan', 'Đặt ở đường nào', [
  'Mình gắn người trực vừa tạo vào đường hỏi phí, vì khách chỉ cần nhận mức phí nếu được qua.',
  '{1}Đường này không cần cầm cả sổ trong tay, nên mình đặt phép kiểm ngay ở phần {a}khai báo đường.',
  'Nếu muốn đặt luật khác cho đường khác, mình tạo thêm một đối tượng.',
  'Hai người trực lúc ấy giữ hai sổ riêng.'],
  'Attach the instance to the quote route',unit(ask,'q',370,495,'/quote','coins',m.lam)+b(1,unit(ask,'l',1540,495,'gently','notebook',m.nau)+ask.day('q','l',{t:'Depends(gently)',c:49,mk:'a'})+say(960,820,'Check access before returning the fee',m.luc)), 2);

them('goi', 'Gọi như hàm', [
  'Để nhờ được người trực ấy qua Depends, mình cần làm cho đối tượng gọi được như một hàm.',
  'Python cho mình một phương thức đặc biệt để viết phần việc xảy ra {a}mỗi lần gọi.',
  '{1}Trong phần đó mình đếm những lượt trong vòng một phút, nếu đã chạm giới hạn thì từ chối.',
  'Còn lần được nói thì phải ghi giờ lại, nếu không sổ sẽ sạch đẹp một cách đáng ngờ.'],
  '__call__ runs the check for each request',term(105,235,1180,650,'Limit',m.nau,['    def «v#a:__call__»(','        self,','        …','    ) -> None:','        …',{b:1,s:'        if len(recent) >= self.most:'},{b:1,s:'            …'}])+b(1,den(1550,255,440,'do')+say(1550,810,'429',m.do,80)), 2);

them('doan1', 'Đưa cả lớp', [
  'Mình đưa chính lớp cho Depends và gửi đủ tham số khởi tạo trong từng yêu cầu.',
  'Lịch sử được giữ chung, bắt đầu lại theo từng yêu cầu hay được lưu vào đĩa?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mỗi yêu cầu có sổ mới, vì FastAPI gọi lớp để tạo đối tượng. Bước ấy chưa chạy phép kiểm của đối tượng.',
  'Cùng học một cách ghi sổ đâu có nghĩa là cùng cầm một quyển.'],
  'What if Depends receives the class itself?',cau3(hoiH('notebook'),470,['Shared history','Fresh log per request','Saved to disk'],1,'tutor/nghi'), 2);

them('gio', 'Giờ do ai đưa', [
  'Giữ đúng sổ rồi, mình còn cần biết lúc nào một lượt cũ thôi bị tính.',
  'Người trực so giờ hiện tại với giờ ghi trong sổ, nên mình cho phần kiểm xin giờ từ một hàm riêng.',
  '{1}Khi chạy bình thường, hàm ấy dùng đồng hồ để đo {a}thời gian trôi qua.',
  'Tách riêng có vẻ hơi cầu kỳ cho một dòng, cho đến lúc mình muốn thử ngay sát hạn.'],
  'The limiter asks for time',term(120,270,885,420,'Time source',m.lam,['def clock() -> float:',{b:1,s:'    return «x#a:monotonic()»'}])+b(1,bt('clock',1450,450,260,m.cam)+mt(1460,755,475,755,'Elapsed time',m.lam,{dy:85,c:54})), 3);

them('doi', 'Đổi người báo giờ', [
  'Khi tập ở trại, mình nhờ một bạn đọc giờ theo hiệu lệnh thay vì ngồi chờ kim chạy.',
  'Trong bài thử, ứng dụng có một bảng ghi hàm nào sẽ được thay bằng hàm nào.',
  '{1}Mình chọn hàm cung cấp giờ làm thứ cần thay và đưa vào {a}hàm đọc giờ do bài thử điều khiển.',
  'Cách thay tạm một dependency như vậy gọi là ghi đè.'],
  'An override swaps the time source',unit(source,'l',380,560,'Limiter','notebook',m.lam)+unit(source,'r',1500,355,'Real clock','clock',m.nhat)+source.day('l','r',{net:'16 14',m:m.nhat})+b(1,unit(source,'t',1500,780,'Test clock','timer',m.luc)+source.day('l','t',{t:'Override',mk:'a',c:52,m:m.luc})), 4);

them('bang', 'Dòng thay thế', [
  'Bạn đọc sơ đồ từ trên xuống dưới nhé.',
  'Trong bảng ghi đè, mình dùng chính hàm đồng hồ làm khoá và gán cho khoá ấy một hàm không cần đối số.',
  '{1}Mỗi lần được hỏi, hàm thay thế đọc {a}giá trị hiện tại do bài thử giữ.',
  'Mình chưa chỉnh giờ trên máy, nên lịch hẹn thật của bạn vẫn an toàn.'],
  'Use the original callable as the key',say(960,310,'app.dependency_overrides[clock]',m.lam,67)+ten(960,400,960,540)+b(1,md('a',say(960,650,'lambda: hands["now"]',m.luc,70))+say(960,850,'Only the test controls this reading',m.nau)), 4);

them('doan2', 'Chưa tròn phút', [
  'Mình gọi lần lượt ba lần ở cùng giờ thử, rồi thử lần thứ tư và bị chặn. Mình cho giờ nhích thêm năm mươi chín phẩy chín giây.',
  'Cùng mã ấy gọi lại thì được qua, vẫn phải chờ hay nhận lỗi máy chủ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Vẫn phải chờ, vì cả ba lượt trước đều chưa đủ sáu mươi giây để ra khỏi khoảng tính.',
  'Gần tròn một phút nghe rất dài khi bạn đang cầm bộ đàm.'],
  'After 3 approvals and a denial, what happens at 59.9 s?',cau3(hoiH('timer'),470,['Allowed','Still blocked','Server error'],1,'researcher/nghi'), 5);

them('bien', 'Thêm một phần mười', [
  'Bạn nhìn hai bước chỉnh giờ trong cùng một bài thử nhé.',
  'Ở bước đầu, mình vừa thấy yêu cầu bị từ chối.',
  '{1}Thêm đúng một phần mười giây nữa vào năm mươi chín phẩy chín giây thì được {a}sáu mươi giây.',
  'Chỉ những lượt cách hiện tại chưa đầy một phút mới được tính. Cả ba lượt cũ cùng hết hạn nên khách lại xem được phí.'],
  'The boundary is strict',term(110,265,940,430,'Test time',m.lam,['    time["now"] += 59.9',{b:1,s:'    time["now"] += «x#a:0.1»'}])+dongho(1270,465,150,59.9/60,'429',m.do,{p:'59.9 s'})+b(1,dongho(1640,465,150,1,'200',m.luc,{p:'60 s'})+say(960,850,'59.9 + 0.1 = 60 seconds',m.luc,72)), 5);

them('nham', 'Thay nhầm', [
  'Có hôm mình ghi tên bạn đọc giờ vào sổ phân công, nhưng bộ đàm vẫn gọi người cũ.',
  'Chuyện tương tự xảy ra khi mình lấy một hàm phụ được gọi trực tiếp làm khoá ghi đè.',
  '{1}FastAPI chỉ tra {a}hàm đã khai trong Depends, nên mục ghi nhầm có thể nằm im mà chẳng ai báo lỗi.',
  'Mình kiểm bằng một giá trị chỉ đồng hồ thử mới cho được.'],
  'A direct helper call misses the override',unit(swap,'a',355,460,'Depends','code',m.lam)+unit(swap,'c',960,460,'clock','clock',m.luc)+unit(swap,'h',1565,460,'Helper','timer',m.nau)+swap.day('a','c')+swap.day('c','h')+b(1,md('a',say(960,735,'Override clock',m.luc))+say(1565,735,'Direct call',m.nau)+say(930,900,'Check a test-only value',m.lam)), 5);

them('don', 'Trả ca', [
  'Đã thay đúng rồi thì lúc bàn giao ca, mình phải trả lại nguồn giờ thật.',
  'Bài thử xoá lịch sử cũ trước khi bắt đầu để người thử không bị tính oan lượt.',
  '{1}Khi thử xong, mình {a}dọn bảng ghi đè để bài kế tiếp khỏi dùng nhầm đồng hồ.',
  'Còn chương trình hỏi phí vẫn chạy cùng một đoạn mã trong cả hai lần thử.'],
  'Clean up on both sides of the test',term(105,235,1115,585,'Test setup',m.lam,['    hands = {"now": 1000.0}','    …','    gently.visits.clear()','    yield hands',{b:1,s:'    «x#a:app.dependency_overrides.clear()»'}])+b(1,bt('check',1520,425,200,m.luc)+say(1520,655,'2 passed',m.luc,68)), 5);

them('phong', 'Mở một lần, đóng một lần', [
  'Ở trại, cứ có người gọi bộ đàm hỏi hồ sơ là bạn trực phải mở khoá phòng lưu trữ à?',
  'Mở một lần cho cả ca là đủ. Mỗi người chỉ cần mượn một bàn rồi trả.',
  '{1}Trong mã cũ, cứ nhập tệp là phòng mở, mà chẳng có lúc đóng.',
  'Mình dùng {a}lifespan để gắn việc mở và đóng phòng với vòng đời ứng dụng.',
  'Trong bài thử, mình dùng khối with để mô phỏng lúc ứng dụng khởi động và dừng.', 'Phòng mở một lần. Hai yêu cầu lần lượt mượn bàn riêng. {2}Ứng dụng dừng, phòng mới đóng.'],
  'One archive stays open across requests',
  bt('door-open',250,360,185,m.luc)+say(250,545,'Open',m.luc)+
  b(1,alias('Records','Archive','Depends(get_archive, «v#a:scope="lifespan"»)','0.166'))+
  ten(395,360,535,360)+hop(565,225,790,345,{n:m.nen,v:m.nau})+
    [765,1155].map((x,i)=>bt('folder-open',x,345,140,m.lam)+say(x,485,'Desk '+(i+1),m.lam)).join('')+
    b(2,ten(1385,360,1525,360)+bt('door-closed',1670,360,185,m.nau)+say(1670,545,'Close',m.nau)), 6);

them('ban', 'Hai cái bàn, tám người', [
  'Tám người ở trại cùng tới tra hồ sơ mà phòng chỉ có hai bàn.',
  'Trong bài thử, mỗi người cần không phẩy ba giây để tra. Hai người lấy được bàn trước bắt đầu tra ngay.',
  '{1}Sáu người còn lại chỉ được chờ lấy bàn tối đa {a}không phẩy một giây.',
  'Hết giờ chờ mà chưa ai trả bàn. Trong lần chạy này, hai yêu cầu thành công.', 'Sáu yêu cầu còn lại nhận thông báo dịch vụ tạm thời không sẵn sàng.'],
  'Six requests time out before a desk is free',
  desk(295)+desk(665)+six(940,410,148,m.nau)+
  say(480,655,'0.3 s per lookup',m.luc)+
  b(1,md('a',say(1310,655,'0.1 s to get a desk',m.do))+
    say(235,860,'/crowded',m.lam,50)+phan(440,800,1350,120,[['200 × 2',2,m.luc],['503 × 6',6,m.do]])), 6);

them('hangdoi', 'Chờ ngoài cửa', [
  'Lần này, bạn trực cho hai người vào trước. Sáu người chờ ngoài cửa, chưa bắt đầu tính giờ chờ lấy bàn.',
  'Có người trả bàn thì người tiếp theo được vào. {1}Trong lần thử này, cả tám yêu cầu đều thành công.',
  '{2}FastAPI đếm riêng cho từng đối tượng Depends. Mình dùng chung một bí danh để các yêu cầu cùng chịu giới hạn {a}hai người một lúc.',
  'Luật bộ đàm đếm lượt từng người trong một phút. Ở đây mình đếm người đang dùng bàn, còn hàng chờ vẫn có thể dài thêm.'],
  'Two at a time, all eight succeed in this run',
  six(170,355,123,m.lam)+say(480,535,'6 waiting',m.lam)+ten(885,355,1050,355,{m:m.luc})+
  bt('door-open',1160,355,165,m.nau)+[1430,1680].map(x=>tron('user-round',x,355,92,m.luc)).join('')+
  say(1555,535,'2 inside',m.luc)+
  b(2,alias('InLine','object','Depends(get_desk, «v#a:max_concurrency=2»)','0.163'))+
  b(1,say(960,235,'/in-line    200 × 8',m.luc,50)), 6);

them('bon', 'Bốn sổ trực', [
  'Bây giờ câu lạc bộ mở bốn điểm trực mà mỗi điểm giữ sổ riêng.',
  'Tương tự, khi chạy bốn bản chương trình độc lập, gọi là bốn tiến trình, mỗi bản giữ lịch sử trong bộ nhớ riêng.',
  '{1}Một người được ba lượt ở mỗi nơi, nhân bốn có thể thành {a}mười hai lượt nếu lần lượt tới đủ các nơi.',
  'Khởi động lại còn làm mất lịch sử đã ghi.'],
  'Four processes keep four independent logs',doimay(150,235,1620,300,4)+[352,757,1162,1567].map(x=>lo(x-155,560,310,138,3,3,m.cam)).join('')+b(1,md('a',say(960,855,'4 × 3 = 12 possible calls',m.nau,70))), 7);

them('cty', 'Một nơi đếm', [
  'Khi nhóm ở Sao Mai cần áp một giới hạn chung, người duyệt hỏi các tiến trình đang ghi số lượt vào đâu.',
  'Nếu mỗi bản tự giữ lịch sử thì thử riêng từng bản vẫn có thể đúng.',
  '{1}Nhóm có thể chọn một kho dùng chung như {a}Redis để các bản cùng đếm.',
  'Đổi lại, nhóm phải lo thêm kho ấy, còn bài tập một tiến trình chưa cần tới.'],
  'Use a shared counter for a shared limit',doimay(120,275,500,600,4,{cot:2})+b(1,central.nut('db',1510,565,'Redis',{loai:'db',w:495,h:325,c:70,mk:'a'})+mt(675,565,1220,565,'Shared count',m.luc,{c:54,dy:-75})+say(960,900,'One history across processes')), 7);

them('kexau', 'Sổ đầy tên lạ', [
  'Còn một điểm yếu ngay trong cách ghi sổ, bạn trực cứ nghe người gọi xưng mã nào là ghi mã ấy.',
  'Kẻ xấu đổi mã liên tục thì vừa có thêm lượt vừa khiến sổ phình ra vì mỗi tên mới chiếm một dòng.',
  '{1}Mình nên đếm theo {a}danh tính đã kiểm, giới hạn kích thước sổ và bỏ các dòng cũ.',
  'Sổ dùng chung mà tin tên tự khai thì vẫn mắc lỗi này.'],
  'Invented names keep adding new entries',tt([['Caller','radio'],['Log','notebook',m.nau]],[[1,2,'C01',0],[1,2,'C02',0],[1,2,'C03',0],['ghi',2,'More entries',0]],{cao:505})+b(1,banner(770,155,'shield','Verify identity, cap entries and expire old ones',m.luc,{mk:'a'})), 7);

them('pv', 'Phỏng vấn', [
  '“Em có thật sự cần tách một dòng lấy giờ thành hàm riêng không?”',
  '{1}Em muốn thử đúng lúc hết hạn, nên em thay nguồn giờ và kiểm {a}hai phía của mốc một phút.',
  'Như vậy em biết lúc nào người hỏi được phép quay lại mà không phải đợi.',
  '{2}Nếu em chỉ nói tách hàm cho đẹp thì chưa giải thích được vì sao bài thử điều khiển nổi thời gian.'],
  '“Why inject a one-line clock?”',pvH('timer','Test both sides of the minute boundary.','“It looks tidier.”'), 7);

them('bt', 'Đổi ngày', [
  'Bây giờ bạn thử đổi luật từ tính theo phút sang tính theo ngày, mỗi người một số đếm.',
  'Cho đường gửi đơn hai lượt và đường tạo nhãn một lượt riêng, rồi xem số còn lại sau mỗi lần gọi.',
  'Tiếp theo, đổi ngày trong bài thử rồi gọi lại đường gửi đơn.',
  'Cuối cùng, kiểm tra sổ gửi đơn xem còn ai chỉ gọi từ hôm trước không nhé.'],
  'Advance the date without changing the machine',viec('Daily limits',['Try 2 parcels and 1 label','Advance a day and post a parcel','Look for stale entries'],'coder/viet'), 8);

them('tom', 'Hết ca trực', [
  '{1}Người trực giữ sổ giữa các lượt cũng như đối tượng giữ lịch sử giữa các lần gọi.',
  'Muốn đếm chung giữa nhiều tiến trình thì cần chỗ ghi chung.',
  '{2}Mình thay đúng nguồn giờ để thử ngay sát hạn, rồi dọn phần thay thế khi hết ca.',
  '{3}Phòng lưu trữ mở và đóng cùng ứng dụng.',
  '{4}Hai bàn giới hạn số người tra cùng lúc. Sổ bộ đàm giới hạn số lượt mỗi người trong một phút.',
  'Bài sau, mình sẽ đếm cả số phiên mở ra lẫn số phiên đã đóng sau mỗi yêu cầu.'],
  'What stays open and what gets counted?',tom4([['notebook','Instance','Keep history',m.lam,m.nenLam],['clock','Override','Test and restore',m.nau,m.nen],['archive','Lifespan','One archive',m.luc,m.nenLuc],['users','Two desks','Two at a time',m.cam,m.nen]],'coder/mung','Next: Lab 3').replaceAll('font-size="38"','font-size="44"'), 8);
