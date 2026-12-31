import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 9.4 — Test endpoint streaming. Số lấy từ: goc/fa-9-4.vi.txt (9-4-river, 9-4-real, 9-4-lab)
export const meta={so:'9.4',slug:'09-04-test-stream',web:'fa-9-4-test-stream',ten:'Test luồng dữ liệu không có hồi kết',en:'Testing a streaming endpoint',icon:'🔵',moc:'Luồng',sau:'9.5 · Lab: bộ test biết đỏ',chuong:CH[9],
bar:[['infinity','No end'],['ear','Listen'],['phone-off','Hang up'],['box','Wrong tool'],['server','Real server'],['timer-off','No clock'],['shield-alert','Leaks'],['flag','Practice']],
hoi:['Cho test ngủ nửa giây rồi xem tin tới chưa, được không?','Tìm xem test đang chờ thời gian hay chờ một sự kiện.','Máy chậm gấp mười thì bài test này còn đúng không?'],lienKet:[]};
/** máng bi: dốc từ trái xuống phải, bi ở các vị trí k (0…1); trả SVG */
const mang=(x,y,w,h,K,m2=m.nau)=>`<path data-hinh="1" d="M${x} ${y} L${x+w} ${y+h}" stroke="${m2}" stroke-width="16" stroke-linecap="round"/>`+K.map(([k,c])=>`<circle data-hinh="1" cx="${x+w*k}" cy="${y+h*k-40}" r="32" fill="${c}"/>`).join('');

them('on', 'Bi lăn mãi', [
  'Bạn kiểm hàng khoanh tay đợi bi trong máng dừng hẳn rồi mới chấm điểm món đồ chơi. Hộp cơm trưa nguội ngắt từ lâu.',
  'Hoá ra chiếc máng này nối thành vòng, viên nào xuống tới chân lại được đưa lên đầu, lăn tiếp.',
  'Nhiều đường trong API cũng chảy hoài như thế, chẳng hạn bảng tin trực tiếp. Phim này mình học cách kiểm một thứ không có hồi kết.'
], bia('One more marble,\none more, one more…','Testing a streaming endpoint',mang(1160,300,560,150,[[.1,m.lam],[.38,m.do],[.66,m.luc],[.92,m.cam]])+nv('cuongmini/noi',1450,945,380)));

them('hop', 'Hộp bi và máng bi', [
  'Trước giờ mỗi câu trả lời là một hộp bi: {1}nhận hộp, mở nắp, đếm, xong việc.',
  '{2}Còn luồng dữ liệu là máng bi, viên mới cứ lăn tới trong lúc bạn đứng nhìn.',
  'Bài test nào viết kiểu nhận đủ rồi mới so sánh thì {a}đứng đợi mãi, vì chẳng có lúc nào gọi là đủ.',
  'Và còn một câu hỏi mới nữa: người xem bỏ đi giữa chừng thì chuyện gì xảy ra?'
], 'A normal answer ends, a stream may not',
  T(500,280,'Normal answer',{c:64,m:m.lam})+T(1400,280,'Stream',{c:64,m:m.cam})+b(1,hop(260,400,480,330,{n:m.nenLam,v:m.lam,day:9,r:24})+[0,1,2,3,4,5].map((i)=>`<circle data-hinh="1" cx="${360+(i%3)*140}" cy="${500+Math.floor(i/3)*130}" r="44" fill="${[m.lam,m.do,m.luc,m.cam,m.nau,m.lam][i]}"/>`).join('')+T(500,860,'Open it and count',{c:60}))+b(2,mang(1080,420,640,240,[[.05,m.lam],[.3,m.do],[.55,m.luc],[.8,m.cam]])+md('a',T(1400,860,'When is it “complete”?',{c:60,m:m.do}))), 1);

them('bangtin', 'Bảng tin của kho', [
  'Món đồ mang ra thử là bảng tin trực tiếp của kho.',
  '{1}Ai đang nghe thì có một hộp thư riêng, để trong một danh sách.',
  '{2}Có người báo một bước giao hàng, máy chủ bỏ tin ấy vào từng hộp, rồi {a}tin chảy ra cho từng người nghe.',
  'Lúc vừa kết nối, ai cũng được nghe một câu chào trước. Câu chào nhỏ xíu ấy lát nữa giúp mình rất nhiều.'
], 'One step goes into every listener’s box',
  (()=>{const S=sodo();return S.nut('p',310,570,'POST /steps',{ic:'package',w:420,h:260,c:56,m:m.nau})+S.nut('l',980,570,'listeners',{ic:'inbox',w:420,h:260,c:60,m:m.lam})+b(1,[0,1,2].map((i)=>S.nut('g'+i,1650,340+i*230,['An','Bo','Chi'][i],{ic:'headphones',w:300,h:190,c:56,m:m.luc})).join(''))+b(2,S.day('p','l',{m:m.nau,day:12})+[0,1,2].map((i)=>S.day('l','g'+i,{m:m.luc,day:10})).join('')+md('a',T(980,840,'GET /live',{c:62,m:m.lam,mono:true})))})(), 1);

them('nghe', 'Hỏi tới đâu nhận tới đó', [
  'Để cầm được một thứ đang chảy, TestClient có hàm stream.',
  '{1}Nó đưa bạn câu trả lời ngay khi phần đầu vừa tới, chưa cần đợi phần thân.',
  '{2}Sau đó mỗi lần gọi next, bạn {a}nhận đúng một sự kiện, như đứng ở chân máng hứng từng viên.',
  'Bài chữ có sẵn một bộ đọc nhỏ lo việc ghép mấy dòng chữ thành sự kiện, bạn chép về dùng.'
], 'stream gives the head now and events on demand',
  term(90,225,1740,400,'test_live.py',m.lam,[{b:1,s:'with house.stream("GET", "/live") as answer:'},{b:1,s:'    heard = events(answer)'},{b:2,s:'    assert «v#a:next(heard)» == ("open", "hello")'},{b:2,s:'    …'}],{c:58,cach:82})+b(1,o2(150,700,480,190,'Head','here at once',m.lam,{c:66,cp:48}))+b(2,ten(650,795,800,795,{day:12})+[0,1,2,3].map((i)=>`<circle data-hinh="1" cx="${900+i*160}" cy="795" r="52" fill="${i?'#d0d0d0':m.luc}"/>`).join('')+T(1640,795,'one per next()',{c:46,giua:true})), 2);

them('thutu', 'Thứ tự làm chứng', [
  'Làm sao biết tin chảy ngay chứ không bị gom lại? Mình dựa vào thứ tự.',
  '{1}Bài test đọc được câu chào trước. {2}Đọc xong nó mới báo một bước giao hàng, {3}rồi mới {a}hứng được đúng bước ấy trên cùng đường dây.',
  'Lúc câu chào tới tay thì bước kia còn chưa tồn tại, nên chẳng ai gom chung được. Khỏi cần đồng hồ, cũng khỏi bắt chương trình ngủ.'
], 'The order of events is the proof',
  tt([['Test','flask-conical',m.nau],['API','server',m.lam]],[[1,2,'GET /live',0,{m:m.lam}],[2,1,'open: hello',1,{tra:1,m:m.luc}],[1,2,'POST /steps  SM-2018',2,{m:m.nau}],[2,1,'step: SM-2018 is on the truck',3,{tra:1,m:m.luc,mk:'a'}]],{c:58,bw:440}), 2);

them('doan1', 'Máy chủ thích gom', [
  'Giờ đổi sang một máy chủ hỏng: nó gom hết tin lại, chờ kết thúc rồi mới gửi một lượt.',
  'Bài test vừa rồi sẽ ra sao? Vẫn xanh vì tin vẫn đủ, đỏ ngay ở dòng đầu, hay kẹt lại lúc chờ câu chào?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Kẹt ở câu chào. Test đợi câu chào rồi mới báo tin, còn máy chủ đợi hết tin rồi mới chào.', 'Hai bên lịch sự nhường nhau, và chẳng ai đi trước.'
], 'A server collects everything first. What happens?',
  cau3(hoiH('package-open'),460,['Green, all events arrive','Red on the first line','Stuck waiting for “hello”'],2,'buddy/nghi'), 2);

them('cup', 'Cúp máy rồi đếm', [
  'Bài test thứ hai lo chuyện bỏ đi giữa chừng. {1}Đang nghe thì danh sách có đúng một người.',
  '{2}Ra khỏi khối with là cúp máy, hàm đang chảy bị huỷ, và phần finally của nó chạy.',
  '{3}Đếm lại lần nữa, danh sách {a}phải về không.',
  'Quên dọn chỗ này là lỗi rất hay gặp với luồng. Nhìn từ ngoài thì mọi thứ vẫn chạy ngon, chỉ có bộ nhớ là lên cân đều đều.'
], 'Hang up inside the test, then count who is left',
  term(90,225,1740,420,'test_nobody_is_left_behind',m.lam,[{b:1,s:'with house.stream("GET", "/live") as answer:'},{b:1,s:'    heard = events(answer); next(heard)'},{b:1,s:'    assert len(main.listeners) == 1'},{b:3,s:'assert «v#a:len(main.listeners) == 0»'}],{c:56,cach:82})+b(1,T(330,810,'1',{c:150,m:m.lam})+T(330,900,'listening',{c:52}))+b(2,mt(520,790,1370,790,'hang up → finally',m.cam,{dy:-40,c:58,day:14}))+b(3,T(1560,810,'0',{c:150,m:m.luc})+T(1560,900,'nobody left',{c:52})), 3);

them('gom', 'Cái hộp dưới chân máng', [
  'Bài hai mình khen giàn nhiều cánh tay. Đem nó đi thử luồng thì hỏng việc.',
  '{1}Bên dưới, ASGITransport đặt một cái hộp to ở chân máng, đợi ứng dụng chạy xong hẳn rồi mới đưa cả hộp cho bạn.',
  '{2}Bài chữ cho nó một giây để mở bảng tin, và {a}ngay cả phần đầu cũng chưa thấy đâu.'
], 'ASGITransport collects first and answers later',
  b(1,mang(150,320,900,230,[[.08,m.lam],[.36,m.do],[.62,m.luc],[.86,m.cam]])+hop(1080,430,500,250,{n:m.nenDo,v:m.do,day:10,r:20})+bt('hourglass',1330,555,140,m.do)+T(1330,340,'ASGITransport',{c:62,m:m.do}))+b(2,term(90,760,1740,180,'collect.py',m.do,['«v#a:not even the head after one second»'],{c:60})), 4);

them('doan2', 'Luồng có hồi kết', [
  'Thử một luồng tự dừng, như bản xuất vài dòng rồi thôi. Mình kiểm nó bằng ASGITransport, so đủ nội dung.',
  'Bài test sẽ thế nào? Xanh và chứng minh được là có chảy, xanh nhưng không nói gì về chuyện chảy, hay treo luôn?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Xanh, mà không nói gì về chuyện chảy. Máy chủ có gom hết vào một cục thì cái hộp ấy nhận về vẫn y hệt.'
], 'A stream that ends, tested with ASGITransport',
  cau3(hoiH('box'),460,['Green, and it proves streaming','Green, but says nothing about it','It hangs'],1,'reviewer/nghi'), 4);

them('chon', 'Chọn đúng đồ nghề', [
  'Tới đây bạn có mấy món trong tay, chọn theo thứ mình muốn biết.',
  '{1}Câu trả lời bình thường thì TestClient. {2}Luồng và chuyện cúp máy thì TestClient kèm stream.',
  '{3}Đông người cùng lúc thì AsyncClient kèm gather.',
  '{4}Còn chuyện của chính đường mạng, như đứt dây giữa chừng, thì {a}phải bật máy chủ thật.'
], 'Pick the tool by the question you ask',
  bang2(['You want to check','Use'],[['A normal answer','TestClient',m.lam],['A stream, a hang-up','.stream(…)',m.luc],['Many at once','AsyncClient + gather',m.cam],['A broken connection','A real server',m.do,['a',1]]],{tu:1,chia:[.48,.52],c:60}).replaceAll('font-size="40"','font-size="46"'), 4);

them('ngoaipho', 'Hai phía của một cú đứt', [
  'Bài chữ có đường xuất đơn cố ý hỏng: nó gửi được vài dòng thì ổ đĩa đầy.',
  '{1}Trên bàn thử, TestClient ném thẳng lỗi ấy vào mặt bạn, vì đó là lỗi trong mã của mình.',
  '{2}Khách hàng thì không thấy lỗi gốc. Họ {a}nhận mã thành công, vài dòng dữ liệu, rồi đường dây tắt ngang.',
  'Muốn đứng ở chỗ khách mà nhìn thì phải có một cổng thật.'
], 'The same failure looks different to a customer',
  b(1,term(90,240,850,430,'On the bench',m.cam,['RuntimeError:','  the disk is full'],{c:62,cach:110})+tron('wrench',515,810,100,m.cam))+b(2,term(980,240,850,430,'On the street',m.do,['200','code,status','SM-2001,delivered','«d#a:… cut off»'],{c:58,cach:84})+tron('unplug',1405,810,100,m.do)), 5);

them('street', 'Máy chủ tí hon', [
  'Nghe to tát, thật ra chỉ là một fixture nữa.',
  '{1}Mình xin hệ điều hành một cổng bất kỳ đang trống. {2}Rồi cho Uvicorn chạy ké trong một luồng phụ của chính lượt test, {3}đợi nó báo đã khởi động.',
  '{4}Sau đó mới {a}trao địa chỉ cho bài test. Xong hết thì bảo nó tắt.',
  'Một cái dùng chung cho cả lượt chạy là đủ.'
], 'A fixture can start a real Uvicorn server',
  [['door-open','1. Take a free port',m.nau,530,370],['server','2. Uvicorn in a thread',m.lam,1390,370],['circle-check','3. server.started',m.cam,530,760],['link','4. yield the address',m.luc,1390,760,'a']].map(([ic,t,c,x,y,k],i)=>b(i+1,o2(x-400,y-130,800,260,t,'',c,{c:60,ic,mk:k})+(i%2?ten(x-455,y,x-405,y,{day:12}):'')+(i===2?ten(1100,505,800,625,{day:12}):''))).join(''), 5);

them('dut', 'Khách nhìn thấy gì', [
  'Bài test ngoài phố đòi ba điều. {1}Mã trả về là thành công, vì phần đầu đã gửi đi trước khi hỏng.',
  '{2}Vừa đọc dòng vừa gom, và dòng cuối nhận được là đơn thứ nhất.',
  '{3}Sau cùng, phía khách {a}phải nhận một lỗi kết nối, để họ biết tệp này thiếu.',
  'Chừng hai ba bài như vậy là quá đủ, vì chúng chậm hơn, mà lúc đỏ thì phải mò nhiều chỗ hơn.'
], 'The customer can tell that the file is incomplete',
  tt([['Customer','user',m.lam],['Uvicorn','server',m.nau]],[[1,2,'GET /export',0,{m:m.lam}],[2,1,'200',1,{tra:1,m:m.luc}],[2,1,'SM-2001,delivered',2,{tra:1,m:m.luc}],['ghi',2,'disk is full',3,{m:m.do}],[2,1,'RemoteProtocolError',3,{tra:1,m:m.do,mk:'a'}]],{c:58,bw:440}), 5);

them('donghho', 'Bài test cầm đồng hồ', [
  'Có một kiểu viết trông rất tự nhiên: báo tin, ngủ nửa giây, rồi nhìn xem tin tới chưa.',
  '{1}Máy bạn thì lúc nào cũng kịp. {2}Máy dựng chung vào hôm đông việc thì tin tới trễ một chút, thế là đỏ.',
  '{3}Rồi có người {a}sửa nửa giây thành hai giây. Bài test vẫn có thể trượt, chỉ là từ nay ai cũng phải đợi lâu hơn.'
], 'A test that sleeps is a test that guesses',
  truc(300,690,1450,[],{})+T(300+1450*.25,860,'0.5 s',{c:64,m:m.cam})+`<path data-hinh="1" d="M${300+1450*.25} 300 V790" stroke="${m.cam}" stroke-width="8" stroke-dasharray="18 14"/>`+b(1,T(90,390,'Yours',{c:48,a:'start',m:m.luc,giua:true})+khuc(300,340,1450,100,0,.12,'',m.luc)+tron('check',300+1450*.12+70,390,42,m.luc))+b(2,T(90,560,'Shared',{c:48,a:'start',m:m.do,giua:true})+khuc(300,510,1450,100,0,.4,'',m.do)+tron('x',300+1450*.4+70,560,42,m.do))+b(3,`<path data-hinh="1" d="M1700 300 V790" stroke="${m.do}" stroke-width="8" stroke-dasharray="18 14"/>`+md('a',T(1700,860,'2 s',{c:64,m:m.do}))), 6);

them('cho', 'Chờ đúng thứ cần chờ', [
  'Bài test lúc xanh lúc đỏ dù mã không đổi gọi là test chập chờn. Cách chữa là chờ sự kiện, đừng chờ thời gian.',
  '{1}Viên bi kế tiếp tới thì đi tiếp, tới sớm thì xong sớm, máy chậm thì đợi thêm.',
  '{2}Còn khi chính chương trình nói chuyện giờ giấc, như vé hết hạn sau mười lăm phút, thì {a}đưa đồng hồ vào bằng Depends rồi vặn nó.',
  'Ngồi đợi đủ mười lăm phút thì uổng ly cà phê quá.'
], 'Wait for the event, or replace the clock',
  b(1,o2(90,250,850,300,'next(heard)','goes on when the event comes',m.luc,{c:74,cp:48,ic:'ear'})+T(515,680,'Not  time.sleep(0.5)',{c:58,m:m.do}))+b(2,dongho(1390,420,170,.25,'15 min',m.lam,{})+o2(1020,680,740,210,'Depends(get_clock)','then turn the hands',m.lam,{c:58,cp:48,mk:'a'})), 6);

them('kexau', 'Mở ra rồi bỏ đi', [
  'Phá một luồng có lỗ hổng chẳng cần tài cán gì. {1}Kẻ xấu chỉ việc mở bảng tin rồi bỏ đi, làm vậy một nghìn lần.',
  '{2}Máy chủ quên dọn thì trong danh sách còn {a}một nghìn hộp thư chẳng ai mở, và mỗi tin mới lại được chép vào đủ từng ấy hộp.',
  'Không có dòng lỗi nào hiện lên. Bạn chỉ thấy máy mỗi lúc một chậm, và đổ cho thời tiết.'
], 'Open the stream and leave, a thousand times',
  dothi([['Forgets',m.do,[[0,0],[250,250],[500,500],[750,750],[1000,1000]],1,'a'],['Cleans up',m.luc,[[0,8],[1000,8]],2]],{x:330,y:800,w:1130,h:500,mx:1000,my:1000,ty:'listeners kept',tx:'visitors who left',vx:[[0,'0'],[500,'500'],[1000,'1000']],vy:[[1000,'1000']],c:50}), 7);

them('xuongdong', 'Viên bi giả', [
  'Trò thứ hai nằm trong chữ. {1}Hắn gửi một đoạn ghi chú có xuống dòng, phía sau là mấy chữ trông y hệt lệnh kết thúc.',
  '{2}Máy chủ nào tự ghép dòng bằng tay thì đoạn ấy tách thành {a}một sự kiện kết thúc do hắn chọn, gửi tới mọi người nghe.',
  '{3}Ghép đúng cách thì đoạn chữ vẫn nằm gọn trong một sự kiện, đủ từng ký tự.'
], 'A line break can forge an event',
  b(1,term(90,225,1740,170,'note',m.nau,['ok\\n\\nevent: done\\ndata: x'],{c:64}))+b(2,o2(90,480,820,180,'Joined by hand','',m.do,{c:60})+o2(90,710,390,190,'ok','',m.do,{c:64})+o2(520,710,390,190,'done','',m.do,{c:64,mk:'a',ic:'bomb'}))+b(3,o2(1010,480,820,180,'ServerSentEvent','',m.luc,{c:60})+o2(1010,710,820,190,'1 event, every character','',m.luc,{c:58})), 7);

them('hai', 'Hai bài test bắt buộc', [
  'Vì vậy luồng nào mình viết cũng kèm hai bài test, không xin miễn.',
  '{1}Bài đầu mở ra rồi bỏ đi nhiều lần, lần nào xong cũng đếm lại xem còn sót ai.',
  '{2}Bài sau gửi đúng đoạn chữ xấu tính kia, và đòi nó {a}tới nơi trong một sự kiện, không sai một ký tự.',
  'Viết hai bài này chưa hết một tách trà, còn đi tìm chỗ rò rỉ trên máy đang chạy thì cả đêm.'
], 'Two tests that every stream should have',
  cot([['door-open','Leave early, many times','watching == 0',m.lam],['text-cursor-input','Send the nasty text','same characters, 1 event',m.do,'a']],{tu:1}), 7);

them('cty', 'Lượt chạy phải tin được', [
  'Ở Sao Mai Express, bài test chập chờn bị coi là hỏng, dù nó xanh nhiều hơn đỏ.',
  'Vì chỉ cần {1}vài lần đỏ oan là cả nhóm quen tay bấm chạy lại, {2}rồi tới hôm đỏ thật cũng {a}bấm chạy lại nốt.',
  '{3}Nên khi duyệt mã, thấy lệnh ngủ trong bài test là họ hỏi ngay: bạn đang chờ điều gì xảy ra?'
], 'A flaky test teaches people to ignore red',
  [['circle-x','False red',m.cam],['refresh-cw','“Run it again”',m.nau],['bomb','Real red, missed',m.do,'a']].map(([ic,t,c,k],i)=>{const X=330+i*630,z=T(X,620,t,{c:52,m:c});return b(Math.min(i+1,2),(i?ten(X-630+130,440,X-130,440,{day:13}):'')+tron(ic,X,440,110,c)+(k?md(k,z):z));}).join('')+b(3,banner(760,160,'message-circle-question','What are you waiting for?',m.lam,{c:64})), 8);

them('pv', 'Phỏng vấn về luồng', [
  '“Em kiểm một luồng dữ liệu thế nào?”',
  '{1}“Em đọc từng sự kiện một. Nhận câu chào xong em mới tạo sự kiện mới, rồi {a}đòi nó tới ngay trên đường dây đang mở.', 'Sau đó em cúp máy và đếm người nghe còn sót.”',
  '“Sao không ngủ một giây rồi kiểm cho gọn?”',
  '{2}“Máy chậm là đỏ oan, nên em chờ sự kiện chứ không chờ thời gian ạ.”'
], '“How do you test a stream?”',
  pvH('ear','Read one event, trigger the next','“Sleep a second, then look”'), 8);

them('bt', 'Theo dõi một kiện hàng', [
  'Bạn viết test cho đường theo dõi một đơn:', 'đủ ba bước có đánh số, quay lại sau bước thứ hai thì chỉ nhận phần mới, mã lạ thì không tìm thấy, và cúp máy sớm nhiều lần.',
  'Nhớ giữ bộ đọc trong một biến. Viết gộp một dòng thì Python vứt nó đi ngay, thành ra bạn cúp máy mà không hay.',
  'Cuối cùng chạy tệp phá, đủ bảy bản hỏng bị phát hiện là đạt.'
], 'Test a parcel’s steps and catch 7 broken versions',
  viec('Follow SM-2052',['All 3 steps with ids, then done','Come back with last-event-id: 2','Unknown code, and leaving early'],'coder/viet'), 8);

them('tom', 'Còn ai kiểm người kiểm', [
  '{1}Đọc từng sự kiện một, {2}lấy thứ tự làm chứng, {3}cúp máy rồi đếm người còn sót, {4}và đừng dùng cái hộp gom cho luồng.',
  'Giờ bạn có đủ đồ nghề để thử cả hệ Tra Đơn. Còn một câu hơi khó chịu: ai kiểm người kiểm hàng?',
  'Ở lab kế tiếp, xưởng sẽ lén trộn những món đồ chơi cố tình làm hỏng vào, xem bạn nhặt ra được bao nhiêu.'
], 'Order is evidence, a clock is only a guess',
  tom4([['ear','One by one','next(heard)',m.lam,m.nenLam],['list-ordered','Order','Is the proof',m.luc,m.nenLuc],['phone-off','Hang up','Then count',m.cam,m.nenCam],['box','No box','For streams',m.do,m.nenDo]],'coder/mung','Next: the lab').replaceAll('font-size="38"','font-size="44"'), 8);
