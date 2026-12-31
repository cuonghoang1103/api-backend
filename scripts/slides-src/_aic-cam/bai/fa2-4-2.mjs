import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 4.2 — Vòng tưới bị ngắt. Số lấy từ: goc/fa-4-2.vi.txt, mục 2–5.
export const meta={so:'4.2',slug:'04-02-sqlalchemy-async',web:'fa-4-2-sqlalchemy-async',ten:'Session bất đồng bộ với SQLAlchemy 2.1',en:'Async SQLAlchemy 2.1 sessions',icon:'💧',moc:'Vòng tưới',sau:'4.3 · Quan hệ dữ liệu và truy vấn',chuong:CH[4],
 bar:[['droplets','Watering round'],['search','Async reads'],['pencil','Changes'],['timer','Lab'],['plug','Pool size'],['pause','Blocked loop'],['shield','Time limits'],['flag','Practice']],lienKet:[['Python','cuongthai.com/courses/python','vongtuoi']],
 hoi:['Thêm await là xong nhanh hơn à?','Mình có thể làm việc khác trong lúc chờ.','Muốn biết hết bao lâu, còn phải đếm số kết nối dùng cùng lúc và thời gian mỗi lượt.']};
const voi=(x,y,color)=>'<path d="M'+(x-86)+' '+(y+54)+' v-74 q0 -43 43 -43 h40 q43 0 43 43 v15" stroke="'+color+'" stroke-width="23" fill="none" stroke-linecap="round"/>'+bt('droplet',x+40,y+61,74,m.lam);
const ma=(x)=>x.replace('font-size="40"','font-size="44"');
them('on','Người tưới đứng im',[
 'Bạn tưới cây đứng nhìn một cái vòi khô, còn sau lưng bạn ấy nước đã đầy cả dãy bình.',
 'Người phụ trách vườn ươm chạy ra hỏi sao chưa ai tháo vòi ở mấy bình đầy.',
 'Hoá ra người tưới đang đứng đợi cũng là người phải đi tháo vòi.',
 'Mình sẽ tìm xem ứng dụng tra đơn mắc kẹt như thế nào và đo thử đổi cách chờ có giúp khách đỡ đợi không.'],
 bia('Still\nwaiting?', 'Async sessions in SQLAlchemy 2.1',voi(1460,345,m.nau)+nv('builder/lo',1450,940,425)));
them('vongtuoi','Đi hết một vòng',[
 'Mình tua lại từ lúc người tưới mở vòi đầu tiên nhé, nước cần một lúc mới đầy bình.',
 '{1}Trong lúc nước chảy, người tưới đi tiếp để lắp vòi cho bình khác rồi {2}quay về tháo chiếc đã dùng xong.',
 'Ứng dụng cũng có một nơi thay phiên cho từng việc chạy tiếp, gọi là {a}vòng lặp sự kiện.',
 'Đến đoạn phải chờ, mỗi việc cần nhường lượt thì vòng ấy mới đi tiếp được.'],
 'Let other work run while the water flows',voi(370,440,m.luc)+T(370,655,'Start filling',{c:54})+b(1,mt(560,450,1300,450,'Move on',m.lam,{c:56,dy:-85})+voi(1530,440,m.luc)+T(1530,655,'Next can',{c:54}))+b(2,ten(1460,710,390,710,{cong:-290,m:m.luc})+md('a',T(940,755,'Event loop',{c:62,m:m.luc}))),1);
them('phien','Một việc một phiên',[
 'Ở vườn, mỗi bình có một lượt tưới riêng, dù người tưới có thể đi qua đi lại nhiều lần.',
 'Trong ứng dụng, mình cũng gom công việc của một yêu cầu vào một phiên riêng.',
 '{1}Để phiên biết nhường lượt khi chờ cơ sở dữ liệu, mình dùng loại phiên bất đồng bộ tên là {a}AsyncSession.',
 '{2}Mỗi yêu cầu mượn phiên vừa tạo, dùng xong thì thoát khỏi khối này để đóng phiên, kể cả lúc gặp lỗi.'],
 'Give each request its own session',ma(term(100,260,1240,445,'FastAPI',m.lam,['async def get_db():',{b:1,s:'    async with «v#a:new_session()» as db:'},{b:2,s:'        yield db'}]))+bt('repeat',1560,470,220,m.luc)+b(2,phan(115,765,1680,146,[['Open',1,m.lam],['Handle request',2,m.nau],['Close',1,m.luc]])),2);
them('hoi','Đặt chỗ chờ',[
 'Bạn muốn đếm xem bưu cục Hà Nội còn bao nhiêu đơn đang chờ, trước hết mình soạn câu hỏi.',
 'Việc chọn cột để đếm và đặt điều kiện vẫn làm ngay trong chương trình như trước.',
 '{1}Đến khi gửi câu hỏi đi lấy một con số, mình mới viết {a}await để nhường lượt trong lúc chờ.',
 '{2}Trong lab, khách nhận lại số hai, tức là còn hai đơn đang chờ ở bưu cục này.'],
 'Build locally, then await the database call',tt([['App','code'],['Database','database',m.luc]],[['ghi',1,'Count waiting in HN',0],[1,2,'await db.scalar(query.where(*here))',1,{mk:'a'}],[2,1,'2',2,{tra:1,m:m.luc}],['ghi',1,'200 OK',2,{m:m.luc}]]),2);
them('doi','Đổi trạng thái',[
 'Có con số rồi, mình thử một việc cần ghi, chẳng hạn báo thất lạc một đơn đang trên xe.',
 '{1}Mình đợi lấy đơn theo mã, kiểm tra trạng thái rồi sửa ngay trên đối tượng vừa nhận.',
 '{2}Phiên biết chỗ nào đã đổi nên lúc mình {a}chốt, phiên gửi thay đổi ấy xuống bảng.',
 '{3}Báo lần nữa với cùng mã trong lab thì bị từ chối, vì đơn đã thất lạc đâu còn ở trạng thái đang trên xe.'],
 'The session tracks the change until commit',ma(term(100,265,1270,525,'Report a lost parcel',m.lam,[{b:1,s:'    parcel = await db.get(Parcel, code)'},{b:1,s:'    …'},{b:1,s:'    parcel.status = "lost"'},{b:2,s:'    await «v#a:db.commit()»'}]))+T(1600,330,'SM-2014',{c:57})+b(2,T(1600,500,'200 OK',{c:58,m:m.luc})+T(1600,590,'lost',{c:54,m:m.luc}))+b(3,T(1600,775,'409 Conflict',{c:53,m:m.do})),3);
them('quen','Câu hỏi còn nằm đó',[
 'Khi đếm đơn, nếu mình quên báo chỗ cần chờ thì biến kết quả sẽ chứa gì nhỉ?',
 '{1}Trong một phép đếm tất cả đơn ở lab, mình nhận về một việc còn phải chạy, gọi là {a}coroutine.',
 'Nếu đem ngay thứ đó đi hỏi có đơn nào không, mình sẽ gật đầu trước cả khi đếm.',
 '{2}Chờ cho việc đếm hoàn tất, lúc ấy mới có con số một trăm hai mươi để dùng.'],
 'A coroutine is not a count',ma(term(300,225,1320,415,'Count all parcels',m.nau,['        answer = db.scalar(COUNT)',{b:1,s:'        print("  ", type(answer).__name__)'},{b:2,s:'        print("  ", «v:await answer»)'}]))+b(1,md('a',T(480,835,'coroutine',{c:62,m:m.nau})))+b(2,mt(720,815,1250,815,'',m.luc)+T(1430,845,'120',{c:92,m:m.luc})),3);
them('doan1','Đọc lại sau khi chốt',[
 'Lần này mình dùng phiên bất đồng bộ với thiết lập mặc định rồi đọc trạng thái ngay sau khi chốt.',
 'Mình thấy trạng thái, nhận giá trị trống hay gặp lỗi vì phải chờ ngoài dự kiến?',
 'Dừng video và đoán nhé.|2.6',
 '{1}Trong lab mình gặp lỗi, vì phiên đánh dấu bản cũ đã hết hạn nên phải hỏi lại cơ sở dữ liệu.',
 'Nhìn như đọc chữ có sẵn, nhưng chỗ đọc thuộc tính ấy lại chẳng cho mình nhường lượt.'],
 'What happens on access after a default commit?',cau3(hoiH('eye'),450,['Read the saved status','Get an empty value','Hit MissingGreenlet'],2,'tutor/nghi'),3);
them('moi','Giữ hay hỏi lại',[
 'Muốn trả lời ngay bằng trạng thái mình vừa gán thì lúc tạo phiên, mình có thể chọn giữ lại bản đang có.',
 '{1}Cách này tránh lượt đọc ngầm ấy, nhưng nếu người khác vừa sửa đơn thì bản mình giữ có thể đã cũ.',
 '{2}Khi cần dữ liệu mới, mình chủ động xin {a}đọc lại và nhường lượt trong lúc chờ.',
 'Ở vườn cũng vậy, xem con số mình ghi lúc nãy khác với đi một vòng nhìn tận bình xem còn bao nhiêu nước.'],
 'Keep the local value or fetch a fresh one',(()=>{const S=sodo();return S.nut('p',390,550,'Parcel',{ic:'package',w:440,h:260,c:60,m:m.lam})+b(1,T(430,830,'expire_on_commit=False',{c:48,m:m.lam})+T(390,290,'Keep local copy',{c:55}))+b(2,S.nut('db',1520,550,'Database',{loai:'db',w:520,h:300,c:58})+S.day('p','db',{t:'await db.refresh(parcel)',c:44,mk:'a',o1:-65,o2:-65})+S.day('db','p',{t:'Reload row',c:48,m:m.luc,o1:65,o2:65})+T(1520,290,'Read again',{c:55}))})(),3);
them('doan2','Đua một trăm lượt',[
 'Để xem cả nhóm có về sớm hơn nhờ cách đi vòng này không, mình thử cho một trăm yêu cầu đến cùng lúc.',
 'Mỗi truy vấn đợi một phần mười giây.','Cùng giới hạn kết nối, cách bất đồng bộ mất nửa thời gian, gần bằng hay gấp đôi cách thường?',
 'Dừng video và đoán nhé.|2.6',
 '{1}Trong lab hai bên gần ngang nhau.','Nhường lượt không rút ngắn thời gian truy vấn, cũng như đi nhanh hơn chẳng làm mọc thêm vòi nước.'],
 'Same limit, 100 requests. How does async compare?',cau3(hoiH('timer'),455,['Twice as fast','About the same','Twice the time'],1,'translator/ngac'),4);
them('do','Bấm giờ lượt hai',[
 'Mình cho chạy một lượt để mở kết nối trước, rồi mới bấm giờ lượt thứ hai cho cả trăm yêu cầu.',
 '{1}Cách chờ thông thường mất không phẩy bảy mươi chín giây, {2}còn cách nhường lượt mất không phẩy bảy mươi tư giây.',
 '{3}Vẫn cách nhường lượt ấy, khi cho phép dùng tới năm mươi kết nối, máy thử đo được {a}không phẩy hai mươi ba giây.',
 'Mình quay về đếm vòi để xem vì sao khoảng cách lần này lại lớn thế.'],
 'Lab time for 100 requests on the second run',bieudo([['Sync · 15',79,'0.79 s',m.nau],['Async · 15',74,'0.74 s',m.lam],['Async · 50',23,'0.23 s',m.luc,'a']],{x:550,w:950,c:55}),4);
them('be','Có mấy vòi',[
 'Mỗi vòi đang gắn vào một bình thì chưa dùng được cho bình khác, dù người tưới đã bước đi.',
 'Ứng dụng cũng có một chỗ giữ kết nối để lần lượt cho mượn, gọi là bể kết nối.',
 '{1}Trong cấu hình mặc định của lab, bể có năm chỗ thường và {2}có thể mở thêm mười chỗ khi đông.',
 'Cộng lại là {a}mười lăm câu hỏi có thể dùng kết nối cùng lúc nếu bên kia còn chỗ.'],
 'Each busy connection serves one query at a time',voi(960,320,m.lam)+b(1,lo(130,500,545,165,5,5,m.lam)+T(402,755,'5 regular',{c:56,m:m.lam}))+b(2,lo(685,500,1090,165,10,10,m.nau)+T(1230,755,'10 overflow',{c:56,m:m.nau})+md('a',T(960,905,'5 + 10 = 15 connections',{c:64,m:m.luc}))),5);
them('dot','Đếm lượt cuối',[
 'Giờ mỗi chấm là một yêu cầu, bạn thử chia một trăm chấm thành từng hàng mười lăm nhé.',
 '{1}Sáu hàng đầy mới được chín mươi, nên {2}mười bạn cuối vẫn phải chờ sang đợt thứ bảy.',
 '{3}Mỗi đợt mất một phần mười giây, nhân bảy là {a}khoảng bảy phần mười giây nếu chỉ tính thời gian hỏi.',
 'Mở đến năm mươi chỗ thì hai đợt đã đủ, nên ngay cả người tới cuối cũng được phục vụ sớm hơn.'],
 'Ten requests still need a seventh round',T(605,315,'100 requests',{c:62})+luoi(105,390,990,[],{cot:15,n:100})+b(1,luoi(105,390,990,[[90,m.lam]],{cot:15,n:90})+T(1470,400,'6 × 15 = 90',{c:64,m:m.lam}))+b(2,luoi(105,786,990,[[10,m.nau]],{cot:15,n:10})+T(1470,550,'+ 10 more',{c:60,m:m.nau}))+b(3,md('a',T(1470,710,'7 × 0.1 s ≈ 0.7 s',{c:57,m:m.luc}))+T(1470,865,'50 slots: 2 rounds',{c:50})),5);
them('chung','Một nguồn nước',[
 'Vậy sao mình không lắp thật nhiều vòi cho xong, chẳng lẽ vườn còn tiếc mấy đoạn ống?',
 'Vì tất cả cùng lấy nước ở một nguồn, và phía cơ sở dữ liệu cũng giới hạn tổng số kết nối.',
 '{1}Ví dụ mình chạy bốn tiến trình, mỗi tiến trình dùng tối đa mười lăm kết nối.','Riêng nhóm này đã có thể cần {a}sáu mươi kết nối.',
 '{2}Lúc thay phiên bản, máy cũ và máy mới còn có thể cùng chạy, nên phải chừa chỗ.'],
 'Count every process sharing the database',(()=>{const S=sodo();return S.nut('db',1500,520,'PostgreSQL',{loai:'db',w:540,h:315,c:60,p:'100 by default',cp:47})+b(1,[0,1,2,3].map(i=>S.nut('w'+i,345,300+150*i,'Up to 15',{loai:'app',w:400,h:125,c:45})+S.day('w'+i,'db',{den:'trai',o2:(i-1.5)*60})).join('')+md('a',T(430,918,'4 × 15 = 60',{c:60,m:m.lam})))+b(2,T(1330,890,'Leave room for overlap',{c:55,m:m.nau}))})(),5);
them('ket','Ai tháo vòi',[
 'Quay lại vòi khô nhé.','Mình gọi thẳng truy vấn đồng bộ trong hàm bất đồng bộ, khiến cả vòng lặp đứng chờ.',
 '{1}Khi cả mười lăm kết nối còn đang được mượn, yêu cầu thứ mười sáu đứng chờ mà không nhường lượt.',
 '{2}Chính vòng lặp đang bị giữ chân lại cần chạy tiếp để xử lý việc {a}trả kết nối.',
 'Người tưới cứ nhìn cái vòi khô như thể nhìn lâu thêm một chút thì bình đằng sau sẽ tự tháo ống.'],
 'A blocking wait can prevent the return it needs',tt([['Request 16','user',m.nau],['Event loop','repeat'],['Pool','plug',m.luc]],[[1,2,'Sync call',1],[2,3,'Borrow',1],['ghi',3,'15 busy',1,{m:m.do}],['ghi',2,'Blocked',2,{m:m.do}],[2,3,'Return',2,{rot:true,m:m.do,mk:'a'}]]),6);
them('luc','Lần sau lại qua',[
 'Cũng trong lab này, mình giới hạn thời gian chờ mượn còn hai giây rồi gửi hai mươi yêu cầu cùng lúc.',
 '{1}Lượt đầu kéo dài gần mười hai giây, năm người gặp lỗi máy chủ.',
 '{2}Lượt sau cả hai mươi người đều nhận được kết quả, nhưng vẫn mất hơn hai giây vì các lần chờ nối đuôi nhau.',
 'Chỉ cần thứ tự trả kết nối thay đổi là {a}lỗi có thể biến mất ngay lúc mình định khoe với đồng đội.'],
 'The same mixed handler passed on the next run',T(960,290,'20 requests per run',{c:60})+b(1,T(420,455,'11.70 s',{c:72,m:m.do})+phan(735,330,1030,185,[['15 OK',15,m.lam],['5 failed',5,m.do]]))+b(2,T(420,750,'2.11 s',{c:72,m:m.luc})+phan(735,630,1030,185,[['20 OK',20,m.luc,0,'a']])),6);
them('rieng','Ba việc một phiên',[
 'Có bạn thấy còn kết nối trống thì cho ba việc cùng dùng một phiên để đếm đơn cho tiện.',
 '{1}Trong lúc phiên đang lấy kết nối ở lab, chỉ một việc đếm được một trăm hai mươi đơn, hai việc kia bị từ chối.',
 '{2}Mình có thể hỏi lần lượt trong phiên ấy, hoặc cấp {a}mỗi việc chạy đồng thời một phiên riêng.',
 'Một lần chạy qua khi phiên đã có kết nối cũng chưa đủ để mình yên tâm dùng chung.'],
 'Concurrent tasks need separate sessions',T(480,305,'One shared session',{c:57,m:m.nau})+o2(175,390,610,145,'Counting','',m.nau)+b(1,phan(125,635,720,155,[['120',1,m.luc],['Error',1,m.do],['Error',1,m.do]]))+b(2,md('a',T(1380,305,'Separate sessions',{c:57,m:m.lam}))+[0,1,2].map(i=>o2(1030+i*245,390,210,145,'S'+(i+1),'',m.lam)+mt(1135+i*245,745,1135+i*245,560,'',m.lam)+T(1135+i*245,830,'Task '+(i+1),{c:48})).join('')),6);
them('kexau','Hai khoảng chờ',[
 'Dù ai cũng nhường lượt, kẻ xấu vẫn có thể mở đi mở lại một báo cáo chậm để chiếm hết kết nối.',
 '{1}Mình đặt riêng thời gian tối đa đứng đợi đến lượt, trong lab là nửa giây.',
 '{2}Khi đã mượn được kết nối, chính cơ sở dữ liệu giới hạn mỗi câu hỏi ở {a}một giây.',
 'Nhờ vậy báo cáo đòi chạy hai mươi giây bị dừng sớm, còn khách được báo dịch vụ đang bận.'],
 'Limit both the queue and the query',T(960,275,'Slow report requested: 20 s',{c:56})+b(1,dongho(480,555,188,0.5,'0.5 s',m.nau,{p:'Pool wait',c:70}))+b(2,dongho(1440,555,188,1,'1 s',m.do,{p:'Statement',c:70,mk:'a'})+T(960,925,'503 Service Unavailable',{c:56,m:m.do})),7);
them('cty','Chọn cặp phù hợp',[
 'Khi thống nhất cách viết với nhóm, mình hỏi trước một yêu cầu thường phải chờ những gì.',
 '{1}Với việc đơn giản, nhóm có thể dùng hàm xử lý thường với phiên thường.','FastAPI đưa hàm xử lý ấy sang nhóm luồng nên vòng lặp vẫn chạy được.',
 '{2}Khi vừa phải hỏi dữ liệu vừa đợi dịch vụ khác, nhóm cân nhắc dùng hàm bất đồng bộ cùng {a}phiên biết nhường lượt.',
 'Đến lúc soát mã, mình tìm những chỗ gọi kiểu đứng chờ ngay giữa vòng tưới để sửa trước khi thử đông người.'],
 'Match the session to the handler',bang2(['Handler','Database access'],[['def','Session',m.lam],['async def','AsyncSession with await',m.luc,'a']],{tu:1,c:55,chia:[0.35,0.65]}).replaceAll('font-size="40"','font-size="44"'),7);
them('pv','Nhanh hơn bao nhiêu',[
 '“Chuyển hết sang bất đồng bộ thì khách đỡ chờ bao lâu, em tính được không?”',
 '{1}Em cần biết có bao nhiêu yêu cầu, {a}bao nhiêu kết nối dùng được cùng lúc và mỗi câu hỏi mất bao lâu.',
 'Em sẽ ước tính số đợt rồi đo lại khi đã mở kết nối.',
 '{2}Nếu em hứa nhanh gấp đôi thì hai lượt đo gần ngang nhau trong lab đã đủ làm em khó xử.'],
 '“How much time will async save?”',pvH('timer','Count batches, then measure.','“Twice as fast.”'),8);
them('bt','Bảng điều xe',[
 'Bạn thử làm trang điều xe bằng phiên bất đồng bộ.','Đầu tiên, bạn cho tài xế xem danh sách mã đơn theo thứ tự rồi thử lọc đơn đang trên xe.',
 'Rồi bạn tính số đơn đã giao và tổng cước trong một lần hỏi, nhớ thử cả bưu cục chưa có đơn.',
 'Cuối cùng, bạn giao đơn đang chờ cho tài xế, đọc trạng thái sau khi chốt rồi kiểm xem đã trả hết kết nối chưa.'],
 'Try three jobs on the dispatch board',viec('Use an async session',['Sort and filter a driver’s parcel codes','Count deliveries and sum fees in one query','Hand over a parcel and check the pool'],'coder/viet'),8);
them('tom','Đi tiếp được rồi',[
 'Để người tưới đi hết vòng, {1}mình nhường lượt khi chờ và {2}đếm số vòi trước khi hứa giờ xong.',
 '{3}Mỗi việc chạy đồng thời có phiên riêng, rồi {4}mình giới hạn cả lúc chờ mượn lẫn lúc dùng kết nối để hỏi.',
 'Nhưng nếu muốn xem cả hành trình của một loạt đơn, mình phải quay lại hỏi từng đơn một sao?',
 'Lúc đó mình cần biết những dòng nào trong các bảng đi cùng nhau.'],
 'Keep the watering round moving',tom4([['repeat','Yield','Await I/O',m.lam,m.nenLam],['plug','Capacity','Count slots',m.nau,m.nenCam],['user','Ownership','One per task',m.luc,m.nenLuc],['timer','Timeouts','Queue and query',m.cam,m.nenCam]],'coder/mung','Next: relations').replaceAll('font-size="38"','font-size="44"'),8);
