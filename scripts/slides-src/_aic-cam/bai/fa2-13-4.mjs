import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 13.4 — Lab 13: trước và sau. Số lấy từ: goc/fa-13-4.vi.txt (check_lab13.py slow, riddle.py, check_lab13.py, report.md)
export const meta={so:'13.4',slug:'13-04-lab',web:'fa-13-4-lab',ten:'Quán cũ, chủ mới',en:'Lab: before and after',icon:'📈',moc:'Một trang giấy',sau:'14.1 · Buổi vấn đáp thử',chuong:CH[13],
bar:[['store','An old shop'],['gauge','The first number'],['circle-help','The riddle'],['handshake','What stays'],['repeat','One by one'],['file-text','One page'],['user-x','A fast hole'],['flag','Your turn']],
hoi:['API nhanh gấp mười hai lần! Nhờ cái nào vậy?','Tuần này mình sửa ba thứ cùng lúc…','Vậy nếu một trong ba gây lỗi, bạn gỡ cái nào?'],lienKet:[['Performance','cuongthai.com/courses/performance-load-testing','baocao'],['PostgreSQL','cuongthai.com/courses/postgresql','vong']]};

them('on', 'Chìa khoá quán của người khác', [
  'Bạn vừa nhận lại một quán phở. Chủ cũ đi rồi, để lại chùm chìa khoá, một nồi nước lớn, và lời nhắn: “Quán ngon lắm, chỉ hơi chậm.”',
  'Mười người khách là hàng đã ra tới đường. Món nào cũng đúng vị, chẳng ai chê gì, chỉ có điều ai cũng già đi trong lúc chờ.',
  'Đi làm rồi bạn sẽ gặp đúng cái quán này. Và thứ khiến người ta tin bạn là một trang giấy.'
], bia('Good food.\nJust a bit slow','Lab: before and after',bt('store',1420,370,320,m.nau)+bt('key-round',1690,340,150,m.do)+nv('coder/ngac',1450,945,370)));

them('tepcu', 'Tệp của người đã nghỉ', [
  '{1}Trong thư mục có một tệp chừng một trăm năm mươi dòng, năm nghìn đơn hàng, sáu mươi nghìn sự kiện.',
  '{2}Và một dịch vụ tính giá của công ty khác, cái này không phải của bạn, để yên.',
  '{3}Câu trả lời nào cũng đúng, bài test xanh hết, {a}mà mới mười người dùng đã bò. Chậm là loại lỗi mà bài test không la lên.'
], 'All tests are green, and it crawls',
  (()=>{const S=sodo();return b(1,S.nut('s',500,440,'slow.py',{ic:'file-code',w:640,h:320,c:76,m:m.lam,p:'150 lines, 60,000 events',cp:48}))+b(2,S.nut('p',1430,440,'partner.py',{ic:'phone',w:640,h:320,c:76,m:m.nau,p:'not yours, hands off',cp:50})+S.day('s','p',{day:13}))+b(3,o2(160,720,760,180,'tests: green','',m.luc,{c:64,ic:'check'})+o2(1000,720,760,180,'10 users: crawls','',m.do,{c:64,ic:'snail',mk:'a'}))})(), 1);

them('khoandoc', 'Khoan mở tệp ra đọc', [
  'Tay bạn ngứa rồi, muốn mở tệp ra đọc ngay. Khoan. {1}Con số trước. {2}Rồi viết ra giấy một lời đoán, kèm chữ vì. {3}{a}Mã đọc sau cùng.',
  'Đọc mã trước thì chỗ nào cũng thấy nghi, và chỗ nào cũng muốn sửa.',
  'Lời đoán sai cũng quý. Nó cho bạn biết mắt mình hay nhìn nhầm chỗ nào.'
], 'The number, the guess, and only then the code',
  (()=>{const S=sodo();return [['1. Number','gauge',m.lam,'load it, read the clocks'],['2. Guess','pencil',m.cam,'“I think …, because …”'],['3. Code','file-code',m.luc,'was I right?']].map(([t,ic,c,p],i)=>b(i+1,S.nut('n'+i,350+i*610,500,t,{ic,w:520,h:330,c:68,m:c,p,cp:44,mk:i===2?'a':undefined})+(i?S.day('n'+(i-1),'n'+i,{day:14}):''))).join('')})(), 2);

them('doan1', 'Chưa sửa gì, được mấy điểm', [
  'Bộ chấm cho bản của bạn đấu với bản cũ trên cùng một máy, chỉ tính tỉ lệ.', 'Máy chấm tối đa bảy mươi điểm, ba mươi điểm còn lại dành cho báo cáo.',
  'Bạn chưa sửa dòng nào, bản cũ tự đấu với chính nó. Được mấy điểm?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Hai mươi lăm. Câu trả lời đúng, không xài quá đường dây, không có gì cũ. Nền tử tế lắm, chỉ chậm thôi.'
], 'slow.py against itself. Points out of 70?',
  cau3(hoiH('gauge'),460,['0','25','50'],1,'tutor/nghi'), 2);

them('moc', 'Mốc ban đầu', [
  'Đọc kỹ mấy dòng này. {1}Tỉ lệ quanh một, vì nó đấu với chính nó. Không phẩy chín chính là độ nhiễu bạn đã gặp.',
  '{2}Trong lúc có người lấy báo cáo, câu hỏi sức khoẻ mất hơn nửa giây. {3}Một trăm năm mươi người cùng hỏi giá: {a}hơn tám giây mới xong.',
  'Chép những con số này vào sổ trước khi đụng vào bất cứ thứ gì. Quán nào sửa xong mà quên chụp ảnh lúc cũ thì tiếc lắm.'
], 'Write these down before you touch anything',
  term(90,240,1740,600,'uv run check_lab13.py slow',m.do,[{b:1,s:' 0 of 10 list: at least 5 times    «v:0.9» times'},{b:1,s:' 0 of 10 price: at least 3 times   «v:0.9» times'},{b:2,s:' 0 of 10 /health during the report  «d:588 ms»'},{b:3,s:' 0 of 10 150 at once                «d#a:8.1 s»'},' ','25 of 70 points'],{c:58,cach:88}), 2);

them('doan2', 'Người khách thứ ba', [
  'Bài có một câu đố. Hai người cùng lấy báo cáo trong vài giây: chín câu trả lời tốt, không lỗi nào.',
  'Giờ thêm đúng một người nữa thành ba. Bao nhiêu câu trả lời tốt?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Hai. Thêm một vị khách, và cả quán đứng hẳn lại, kể cả câu hỏi sức khoẻ, suốt nửa phút.'
], '2 people: 9 good answers. 3 people?',
  cau3(hoiH('users'),460,['About 13','Still 9','2'],2,'researcher/nghi'), 3);

them('caudo', 'Không chậm đi, mà đứng hẳn', [
  'Chậm thì quen rồi. Đứng hẳn lại là chuyện khác, tên nó là khoá chết: hai bên chờ nhau, không ai đi tiếp được.',
  '{1}Giống hai người nhường nhau ở cửa. “Mời anh.” “Không, mời anh.” {2}{a}Và cả quán đứng nhìn.',
  'Tìm ra vì sao người thứ ba làm đứng quán, và giải thích được nó, là sáu điểm trong bài.', 'Cũng là một câu trả lời rất đẹp lúc phỏng vấn.'
], 'Two sides wait for each other: a deadlock',
  term(90,235,1740,250,'uv run riddle.py',m.nau,['2 people: «x:9 good» answers, 0 bad','3 people: «d:2 good» answers, 3 bad'],{c:62,cach:92})+(()=>{const S=sodo();return b(1,S.nut('a',480,710,'“After you”',{ic:'user',w:520,h:250,c:62,m:m.lam})+S.nut('c',1440,710,'“No, after you”',{ic:'user',w:560,h:250,c:62,m:m.cam})+ten(750,670,1150,670,{m:m.lam,day:12})+ten(1150,750,750,750,{m:m.cam,day:12}))+b(2,md('a',T(960,910,'and /health stands still for half a minute',{c:58,m:m.do})))})(), 3);

them('goiy', 'Hai gợi ý, không có đáp án', [
  'Bài chữ cho hai gợi ý. {1}Bể kết nối có mấy đường dây? {2}Và {a}ai phải được chạy thì một đường dây mới được trả lại?',
  'Vẽ ra giấy: ba vị khách, mấy cái vá, một vòng lặp. Ai đang ôm gì, ai đang chờ gì.',
  'Mình không kể tiếp đâu. Câu đố tự giải được thì nhớ mười năm, câu đố nghe kể thì nhớ tới bữa cơm.'
], 'Draw it: who holds what, who waits for what?',
  (()=>{const S=sodo();return b(1,S.nut('p',480,430,'The pool',{ic:'cable',w:640,h:300,c:70,m:m.cam,p:'how many connections?',cp:50}))+b(2,S.nut('w',1430,430,'Giving it back',{ic:'rotate-ccw',w:680,h:300,c:66,m:m.lam,p:'who has to run for that?',cp:50,mk:'a'}))+luoi(430,680,900,[[3,m.do]],{n:3,cot:3}).replace(/r="[^"]*"/g,'r="70"')+T(530,905,'',{c:40})})()+T(1560,830,'3 guests',{c:60,m:m.do,giua:true}), 3);

them('giaokeo', 'Bên trong là của bạn', [
  'Luật chơi rất thoáng. {1}Bên trong thay gì cũng được: câu truy vấn khác, bất đồng bộ, thư viện khác.',
  '{2}Nhưng {a}câu trả lời phải y như bản cũ, từng chữ.', '{3}Đổi giá trị xong thì danh sách và giá phải đúng ngay. Riêng báo cáo được phép cũ nhiều nhất năm giây.',
  'Khách quen không cần biết quán đổi chủ. Họ chỉ cần bát phở vẫn đúng vị cũ, và tới sớm hơn.'
], 'Change the kitchen, not the taste',
  b(1,o2(90,240,1740,190,'Inside: anything you like','SQL, async, another library',m.luc,{c:62,cp:50,ic:'wrench'}))+b(2,o2(90,460,1740,190,'Outside: exactly the same answers','lists, prices, reports, even the errors',m.do,{c:62,cp:50,ic:'equal',mk:'a'}))+b(3,o2(90,680,1740,190,'Fresh after every PATCH','only the report may be up to 5 s old',m.cam,{c:62,cp:50,ic:'clock'})), 4);

them('mucphai', 'Những mức phải qua', [
  'Mục tiêu cũng rõ. {1}Danh sách nhanh ít nhất gấp năm. {2}Giá và báo cáo ít nhất gấp ba.',
  '{3}Lúc có người lấy báo cáo, câu hỏi sức khoẻ giảm còn một phần tư. {4}Và {a}cơ sở dữ liệu cho đúng năm đường dây, không hơn một đường.',
  'Đừng mua thêm vá nhé, chủ nhà cho thuê không cho đóng thêm đinh lên tường.'
], 'Targets are ratios, never records',
  b(1,muc(200,310,1520,'/v1/parcels',1,'≥ 5 times',{m:m.lam,c:52,h:70}))+b(2,muc(200,480,1520,'…/price  and  /v1/report',.6,'≥ 3 times',{m:m.nau,c:52,h:70}))+b(3,muc(200,650,1520,'/health during a report',.25,'≤ a quarter of the time',{m:m.cam,c:52,h:70}))+b(4,md('a',T(960,850,'at most 5 connections to PostgreSQL',{c:64,m:m.do}))), 4);

them('cungluc', 'Một trăm năm mươi người một lúc', [
  'Có một bài thử khó chịu nhất: {1}một trăm năm mươi người hỏi giá trong cùng một khoảnh khắc.',
  '{2}Dịch vụ của công ty kia chỉ cho gọi mười cuộc cùng lúc, thêm một cuộc là họ cúp máy.', '{3}Ai cũng phải nhận được giá, {a}hoặc một câu xin lỗi có hẹn giờ.',
  'Bạn có sẵn đồ nghề rồi: cánh cửa của bài trước. Chỉ cần treo nó đúng chỗ.'
], '150 guests, and a partner with 10 lines',
  (()=>{const S=sodo();return b(1,luoi(110,280,620,[[150,m.nau]],{n:150,cot:15})+T(420,790,'150 at once',{c:60,m:m.nau}))+b(2,S.nut('p',1580,440,'The partner',{ic:'phone',w:460,h:290,c:62,m:m.do,p:'10 calls, no more',cp:48})+T(1070,440,'?',{c:200,m:m.cam,giua:true}))+b(3,md('a',T(1260,730,'200, or 503 + Retry-After',{c:62,m:m.luc}))+T(1260,820,'the last answer within 1.2 s',{c:52}))})(), 4);

them('vong', 'Một vòng, lặp lại', [
  'Cách làm thì đơn giản tới mức hơi chán. {1}Chọn một đường, dồn tải, đọc đồng hồ.', '{2}Đổi một thứ. {3}Đo ba lần trước, ba lần sau, nhờ quan toà nhỏ phán.',
  '{4}{a}Không khác gì thì gỡ ra. Thay đổi vô ích chỉ là thêm mã cho người sau đọc.',
  'Rồi sang đường tiếp theo. Chán mà ra kết quả thì tốt hơn vui mà không biết mình vừa làm gì.'
], 'Load, change one thing, measure, keep or remove',
  (()=>{const S=sodo();return b(1,S.nut('a',400,380,'Load, read',{ic:'gauge',w:520,h:230,c:60,m:m.lam}))+b(2,S.nut('b',1500,380,'Change one thing',{ic:'wrench',w:600,h:230,c:58,m:m.cam})+S.day('a','b',{day:13}))+b(3,S.nut('c',1500,760,'3 before, 3 after',{ic:'scale',w:600,h:230,c:58,m:m.nau})+S.day('b','c',{day:13}))+b(4,S.nut('d',400,760,'No gain: remove',{ic:'trash-2',w:560,h:230,c:58,m:m.do,mk:'a'})+S.day('c','d',{day:13})+S.day('d','a',{day:13,net:'16 14'}))})(), 5);

them('ketqua', 'Lời giải của bài chữ', [
  'Làm được tới đâu?', 'Lời giải của bài chữ, đo trên máy của họ: {1}danh sách nhanh hơn mười chín lần, {2}giá gấp năm, {3}và {a}báo cáo gấp chín mươi chín.',
  'Máy bạn sẽ ra số khác, nên đừng so với những số này. So với chính quán của bạn lúc mới nhận chìa khoá.',
  'Chín mươi chín lần nghe như quảng cáo dầu gội, nhưng ở đây có bảng đo đi kèm.'
], 'One solution, on the lesson’s laptop',
  bieudo([['/v1/parcels',19.3,'19.3 times',m.lam],['…/price',5,'5.0 times',m.cam],['/v1/report',99,'99.0 times',m.luc,'a']],{x:560,w:850,c:54,y:250,cao:560}), 5);

them('quadong', 'Lúc quá đông: trước và sau', [
  'Còn một trăm năm mươi người cùng lúc thì sao? {1}Trước: phục vụ đủ cả, mà người cuối chờ hơn tám giây.',
  '{2}Sau: bốn mươi người có giá, một trăm mười người nhận câu xin lỗi, {a}tất cả xong trong nửa giây.',
  'Có người sẽ hỏi: từ chối nhiều thế mà gọi là tốt hơn à? Đó là câu bạn phải trả lời được trong bản báo cáo.'
], '150 at once, before and after',
  b(1,T(110,330,'before',{c:58,a:'start',giua:true})+phan(420,260,1390,140,[['150 served',150,m.nau]],{c:54})+T(1115,455,'the last one after 8.1 s',{c:52,m:m.do}))+b(2,T(110,640,'after',{c:58,a:'start',giua:true})+phan(420,570,1390,140,[['40',40,m.luc],['110 × “sorry, come back”',110,m.lam]],{c:54})+md('a',T(1115,770,'all done in 0.5 s',{c:64,m:m.luc}))), 5);

them('baocao', 'Một trang cho người không đọc mã', [
  'Sếp không đọc mã của bạn. Sếp đọc một trang giấy với hai câu hỏi: có khá hơn không, và tin được không?',
  '{1}Đầu trang là một câu kết quả, nói cho người nghe. {2}Rồi đo thế nào, trước, sau, tỉ lệ, nút thắt kèm bằng chứng.',
  '{3}Cuối trang là {a}cái đã thử mà vô ích, cái giá phải trả, và điều còn bỏ ngỏ.'
], 'Better? And can I believe it?',
  term(90,225,1740,700,'report.md',m.lam,[{b:1,s:'«v:RESULT»      one sentence, for a person'},{b:2,s:'HOW         machine, data, load, how many runs'},{b:2,s:'«l:route         before (3)   after (3)   ratio   proof»'},{b:2,s:'CROWDED     what happens when too many come'},{b:3,s:'«d#a:TRIED, USELESS»   one change you removed'},{b:3,s:'PRICE       what is more complicated now'},{b:3,s:'OPEN        the next bottleneck'}],{c:54,cach:88}), 6);

them('voich', 'Phần làm người ta tin', [
  'Mục đã thử, vô ích, trông như tự khai điểm yếu. {1}Chính nó làm người trong nghề tin những phần còn lại.',
  '{2}Người chấm có ba mươi điểm, mười hai điểm là gọi tên nút thắt kèm số đo.', '{3}Phần còn lại {a}chia đều cho đo cẩn thận, thật thà, và câu đố ba người.',
  'Báo cáo chỉ toàn tin vui thì đọc giống tờ rơi. Ai cũng nhận, rồi ai cũng gấp máy bay.'
], '30 points from a person, not from a machine',
  b(1,T(960,290,'“We also tried X. It changed nothing, so we removed it.”',{c:54,m:m.nau}))+b(2,phan(110,400,1700,190,[['bottlenecks + proof: 12',12,m.lam],['',18,'#d9e0e6']],{c:50}))+b(3,phan(110,400,1700,190,[['bottlenecks + proof: 12',12,m.lam],['how: 6',6,m.nau],['honest: 6',6,m.luc],['riddle: 6',6,m.cam]],{c:46})+md('a',T(1290,690,'6 + 6 + 6',{c:72,m:m.luc}))), 6);

them('cty', 'Ba chỗ sửa trong một lần', [
  'Nhóm Sao Mai làm nhanh gấp mười hai lần, cả phòng vỗ tay. {1}Ba chỗ sửa nằm gọn trong một commit, tên là: nhanh hơn nhiều.',
  '{2}Hai tuần sau, một trong ba gây lỗi. Cái nào? Không ai biết. {a}Thế là gỡ cả ba, quán lại chậm như cũ.',
  '{3}Một nút thắt, một commit, một con số trong lời nhắn. Người cảm ơn bạn nhiều nhất sẽ là bạn, hai tuần sau.'
], 'One bottleneck, one commit, one number',
  b(1,term(90,235,1740,190,'git log',m.do,['a41c  «d:much faster»'],{c:64}))+b(2,T(960,520,'which of the 3 broke it? revert all of them',{c:58,m:m.do}).replace(/^/,'')+md('a',T(960,600,'back to slow',{c:58,m:m.nau})))+b(3,term(90,670,1740,270,'git log',m.luc,['«x:history: index on events (4.5 times)»','«x:price: connection back early (7.9 times)»'],{c:58,cach:86})), 6);

them('kexau', 'Lỗ hổng chạy nhanh hơn', [
  'Tốc độ có một người bạn thân là cache, và cache có một tật: {1}nó đưa câu trả lời của người thứ nhất cho người thứ hai.',
  '{2}Báo cáo thì ai xem cũng như nhau, không sao. Nhưng có người chép khuôn ấy sang trang đơn hàng của tôi, {a}thế là An thấy địa chỉ nhà Bình.',
  'Mà nó chỉ xảy ra khi đông người. Lúc bạn ngồi thử một mình thì nó ngoan như mèo.'
], 'A cache without a name on it',
  tt([['Binh','user',m.lam],['An','user',m.do],['Your API','server',m.nau],['Cache','database',m.cam]],[[1,3,'my parcels',1],[3,4,'keep: my-parcels',1],[2,3,'my parcels',2],[4,3,'here you are',2,{tra:1}],[3,2,'Binh’s address',2,{tra:1,m:m.do,mk:'a'}]],{c:46,bw:390}), 7);

them('phong', 'Tên người nằm trong khoá', [
  'Phòng thế nào? {1}Cái gì tuỳ theo người thì người đó {a}phải nằm trong khoá của cache. {2}Không làm được thì đừng giữ lại.',
  '{3}Và mỗi lần làm cho nhanh hơn, chạy lại các bài test hai người của chương phân quyền.',
  'Bát phở đặt riêng thì phải dán tên. Không dán tên mà bưng cho nhanh, người ăn chay sẽ có một buổi trưa đáng nhớ.'
], 'Put the person into the key, or do not keep it',
  b(1,term(90,235,1740,250,'the key of the cache',m.luc,['«d:"my-parcels"»','«x#a:f"my-parcels:{me.id}"»'],{c:66,cach:92}))+b(2,o2(90,540,1740,170,'Cannot do that? Then do not keep it','',m.cam,{c:62,ic:'ban'}))+b(3,o2(90,750,1740,170,'After every speed-up: the tests with two people','',m.lam,{c:60,ic:'users'})), 7);

them('pv', 'Phỏng vấn: kể một lần em làm nhanh', [
  '“Kể tôi nghe một lần em làm cho hệ thống nhanh lên.”',
  '{1}“Dạ, em nhận một dịch vụ cũ. {a}Em đo trước, đoán, rồi mới đọc mã. Danh sách chậm vì thứ này, em có số trước, số sau, đo ba lần.”',
  '“Có gì em thử mà không được không?”',
  '{2}“Dạ có ạ, một chỗ em sửa xong đo lại không khác gì, nên em gỡ ra và ghi vào báo cáo.”'
], '“Tell me about something you made faster”',
  pvH('chart-column','Before, after, three runs, one thing that failed','“I rewrote it, now it feels fast”'), 8);

them('bt', 'Bốn tiếng với cái quán cũ', [
  'Số đầu tiên, câu đố, và ba lời đoán, ghi hết vào sổ trước khi mở tệp ra đọc.',
  'Sửa từng nút thắt tới khi máy chấm ghi đủ bảy mươi. Tỉ lệ thiếu chút xíu thì chạy lại lần nữa rồi hãy sửa, có khi chỉ là nhiễu.',
  'Viết một trang báo cáo, đưa cho người không biết lập trình, hỏi họ hiểu gì. Rồi làm y như thế với đường chậm nhất của dự án bạn.'
], 'The number, the guesses, the fixes, one page',
  viec('main.py',['3 guesses on paper before reading','70 of 70 from the grader','report.md, read by a non-programmer'],'coder/viet'), 8);

them('tom', 'Quán cũ, khách không còn già đi', [
  '{1}Con số trước, lời đoán sau, rồi mới tới mã. {2}Một nút thắt, một commit, một tỉ lệ. {3}Kể cả điều chẳng giúp được gì. {4}Cache thì dán tên người.',
  'Quán phở giờ có hàng ngắn, bếp êm, và một trang giấy lồng khung treo cạnh quầy thu tiền.',
  'Con số trên trang giấy ấy sẽ theo bạn vào một căn phòng khác, có hai cái ghế và một người hỏi.', 'Bạn đã tập trả lời thành tiếng bao giờ chưa?'
], 'One page that people believe',
  tom4([['gauge','Number first','then guess, then code',m.lam,m.nenLam],['git-commit-horizontal','One commit','one bottleneck',m.cam,m.nenCam],['trash-2','Tried, useless','tell it too',m.luc,m.nenLuc],['tag','A name on it','in every cache key',m.do,m.nenDo]],'coder/mung','Next: the interview').replaceAll('font-size="38"','font-size="44"'), 8);
