import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 9.2 — httpx.AsyncClient để test endpoint bất đồng bộ. Số lấy từ: goc/fa-9-2.vi.txt (9-2-slot, 9-2-visit, 9-2-lab)
export const meta={so:'9.2',slug:'09-02-async-client',web:'fa-9-2-async-client',ten:'Test nhiều yêu cầu cùng một lúc',en:'AsyncClient for concurrent tests',icon:'🚂',moc:'Cùng lúc',sau:'9.3 · Ghi đè dependency khi test',chuong:CH[9],
bar:[['armchair','One seat'],['users','At once'],['hand','Many hands'],['repeat','False async'],['plug','Startup'],['route','Full trip'],['ticket','Stolen ticket'],['flag','Practice']],
hoi:['Viết async trong bài test là chạy cùng lúc rồi chứ?','Xem hai yêu cầu có gối lên nhau không.','Mỗi lượt có đang đợi lượt trước xong rồi mới gửi không?'],lienKet:[]};
/** làn thời gian: lan(y, 'tên', màu, [[bắt đầu, kết thúc, 'chữ', màu]…]) trên trục x 330–1770 */
const lan=(y,t,c,D)=>T(110,y+60,t,{c:66,a:'start',m:c,giua:true})+D.map(([p,q,s,k])=>khuc(330,y,1440,120,p,q,'',k)+T(330+1440*(p+q)/2,y+60,s,{c:48,m:'#fff',w:1440*(q-p)-24,d:1,giua:true})).join('');

them('on', 'Hai vé một ghế', [
  'Hai bàn tay cùng ấn hai con búp bê xuống chiếc ghế cuối trên đoàn tàu gỗ, và con nào cũng được phát vé.',
  'Hai con ngồi đè lên nhau, mặt vẫn tươi như hoa.',
  'Trong khi đó bài test trên bàn thử vẫn xanh, báo rằng tàu chạy tốt.',
  'Phim này mình dạy bài test thò nhiều tay ra cùng một lúc, để nhìn thấy lỗi này trước khi khách nhìn thấy.'
], bia('One seat left,\ntwo tickets sold','Testing concurrent requests with AsyncClient',bt('armchair',1450,370,270,m.nau)+bt('hand',1210,300,150,m.lam)+bt('hand',1690,300,150,m.do)+nv('translator/ngac',1450,945,360)));

them('motminh', 'Bài test cô đơn', [
  'Bài test cũ làm thế này: {1}An đặt chiếc ghế cuối và được nhận, {2}rồi tới Bo đặt và {a}bị từ chối.',
  'Đúng luật cả, nên xanh.',
  'Bài test không sai, nó chỉ có một mình thôi.', 'Lúc nào nó cũng chờ An đi xong rồi mới cho Bo bước lên, trong khi ngoài sân ga thật chẳng ai lịch sự đến thế.'
], 'The old test sends one passenger at a time',
  truc(330,640,1440,[],{})+b(1,lan(250,'An',m.lam,[[0,.44,'book the seat',m.lam]])+T(330+1440*.22,770,'200',{c:96,m:m.luc}))+b(2,lan(430,'Bo',m.do,[[.5,.94,'book the seat',m.do]])+md('a',T(330+1440*.72,770,'409',{c:96,m:m.do})))+T(1050,890,'[200, 409]   green',{c:58,mono:true,m:m.luc}), 1);

them('ma', 'Khoảng hở giữa hai bước', [
  'Đường đặt ghế gồm ba bước. {1}Đầu tiên nó nhìn xem còn ghế trống không, hết thì từ chối.',
  '{2}Tiếp theo nó {a}đợi cơ sở dữ liệu một chút, trong bài được đóng vai bằng một khoảng nghỉ rất ngắn.',
  '{3}Sau cùng nó mới trừ ghế và ghi tên.',
  'Nhìn kỹ nhé, lúc nhìn ghế và lúc lấy ghế không dính liền nhau, ở giữa có một khe hở.'
], 'Look, wait, then take: there is a gap',
  term(100,225,1720,470,'main.py',m.lam,['async def book(slot: str, name: str):',{b:1,s:'    if free[slot] == 0:'},{b:1,s:'        raise HTTPException(409, "somebody was faster")'},{b:2,s:'    «v#a:await asyncio.sleep(0.01)»'},{b:3,s:'    free[slot] -= 1'},{b:3,s:'    taken.append(name)'}],{cach:66})+b(1,o2(180,750,420,150,'Look','',m.lam,{c:66}))+b(2,`<path data-hinh="1" d="M620 825 H1300" stroke="${m.cam}" stroke-width="10" stroke-dasharray="20 18"/>`+T(960,770,'gap',{c:64,m:m.cam}))+b(3,o2(1320,750,420,150,'Take','',m.luc,{c:66})), 1);

them('doan1', 'Cùng thò tay', [
  'Giờ An và Bo cùng gửi yêu cầu trong một lúc, trên tàu vẫn chỉ còn một ghế.',
  'Theo bạn thì một người được một người bị từ chối, cả hai cùng được, hay cả hai cùng bị từ chối?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Cả hai cùng được. Khe hở ấy đủ rộng để hai người cùng nhìn thấy một ghế trống trước khi có ai kịp ngồi xuống.'
], 'An and Bo book at the same moment. What comes back?',
  cau3(hoiH('users'),460,['[200, 409]','[200, 200]','[409, 409]'],1,'reviewer/nghi'), 2);

them('dua', 'Tua chậm cuộc giành ghế', [
  'Tua chậm lại sẽ thấy rõ. {1}An nhìn, thấy còn một ghế, rồi đứng đợi.',
  '{2}Trong lúc An đợi, máy chủ quay sang Bo, và {a}Bo cũng thấy còn một ghế.',
  '{3}Hết giờ đợi, An lấy ghế, Bo cũng lấy, ai cũng cười tươi.',
  'Chỉ có người đi thu vé là không cười nổi.'
], 'Both look before either one takes',
  truc(330,640,1440,[],{})+lan(290,'An',m.lam,[])+lan(470,'Bo',m.do,[])+b(1,khuc(330,290,1440,120,.02,.2,'',m.lam)+T(330+1440*.11,350,'sees 1',{c:54,m:'#fff',giua:true})+khuc(330,290,1440,120,.2,.66,'',m.nhat)+T(330+1440*.43,350,'waits',{c:54,m:'#fff',giua:true}))+b(2,khuc(330,470,1440,120,.22,.4,'',m.do)+md('a',T(330+1440*.31,530,'sees 1',{c:54,m:'#fff',giua:true}))+khuc(330,470,1440,120,.4,.82,'',m.nhat)+T(330+1440*.61,530,'waits',{c:54,m:'#fff',giua:true}))+b(3,khuc(330,290,1440,120,.66,.8,'',m.luc)+T(330+1440*.73,350,'takes',{c:54,m:'#fff',giua:true})+khuc(330,470,1440,120,.82,.96,'',m.luc)+T(330+1440*.89,530,'takes',{c:54,m:'#fff',giua:true})+T(960,820,'1 seat, 2 happy passengers',{c:70,m:m.do})), 2);

them('khinao', 'Khi nào cần nhiều tay', [
  'Trước khi thay đồ nghề, mình nói luôn là không phải lúc nào cũng cần.',
  '{1}TestClient của bài trước đủ dùng cho khoảng chín phần mười số bài test, kể cả với đường viết bất đồng bộ.',
  '{2}Bạn chỉ cần kiểu bất đồng bộ khi chính bài test phải chờ một thứ gì đó, hoặc khi muốn {a}nhiều yêu cầu cùng đang trên đường.'
], 'Most tests still fit TestClient',
  b(1,phan(90,300,1740,210,[['TestClient',9,m.lam],['',1,'#d6d6d6']],{c:84})+T(870,585,'About 9 tests out of 10',{c:58,m:m.lam}))+b(2,`<rect data-hinh="1" x="1659" y="305" width="168" height="200" rx="12" fill="${m.cam}"/>`+bt('users',1743,405,110,'#fff')+T(1830,665,'AsyncClient',{c:64,a:'end',m:m.cam})+o2(200,740,700,190,'The test must await','',m.nau,{c:58})+o2(1020,740,700,190,'Many requests at once','',m.cam,{c:58,mk:'a'})), 3);

them('tay', 'Giàn nhiều cánh tay', [
  'Thay cho một cánh tay, mình lắp cả giàn.', '{1}ASGITransport là khớp nối dẫn thẳng vào ứng dụng, vẫn không qua mạng, còn AsyncClient là giàn tay cho phép nhiều yêu cầu cùng bay.',
  '{2}Mình chuẩn bị hai lượt đặt, một của An và một của Bo.',
  '{3}Rồi hàm gather {a}đẩy cả hai đi cùng lúc, và đợi đủ hai câu trả lời.'
], 'gather lets both requests travel together',
  term(90,225,1740,520,'test_both_at_once',m.lam,[{b:1,s:'way = httpx2.ASGITransport(main.app)'},{b:1,s:'async with httpx2.AsyncClient(transport=way, …) as house:'},{b:2,s:'    asked = [house.post(BOOK, …) for n in ("An", "Bo")]'},{b:3,s:'    codes = [… await «v#a:asyncio.gather(*asked)»]'},{b:3,s:'assert sorted(codes) == [200, 409]'}],{cach:80})+b(2,o2(170,785,250,130,'An','',m.lam,{c:62})+o2(450,785,250,130,'Bo','',m.do,{c:62}))+b(3,ten(730,822,1290,822,{m:m.lam,day:12})+ten(730,878,1290,878,{m:m.do,day:12})+o2(1320,770,400,160,'app','',m.luc,{c:66,ic:'server'})), 3);

them('do', 'Đỏ mà mừng', [
  'Chạy lên thì đỏ ngay. {1}Mình trông đợi một người được một người bị từ chối, vậy mà {a}cả hai đều được.',
  'Lúc này màu đỏ đáng mừng, vì lỗi buổi đông khách giờ nằm gọn trên bàn.',
  '{2}Bạn xem lại nó bao nhiêu lần cũng được, mỗi lần chừng một phần trăm giây.',
  '{3}Vá xong thì chính bài test ấy ở lại canh chỗ vá.'
], 'First it shows the bug, then it guards the fix',
  b(1,term(90,225,1740,260,'pytest',m.do,['«d#a:assert [200, 200] == [200, 409]»','«d:1 failed, 1 passed»'],{c:60,cach:90}))+[['x','Red: we see it',m.do,1],['wrench','Fix the gap',m.cam,2],['shield-check','Green: it guards',m.luc,3]].map(([ic,t,c,k],i)=>b(k,(i?ten(310+(i-1)*620+110,670,310+i*620-110,670,{day:12}):'')+tron(ic,310+i*620,670,92,c)+T(310+i*620,850,t,{c:58,m:c}))).join(''), 3);

them('doan2', 'Chữ await có phép màu không', [
  'Có bạn viết khác: hàm test cũng bất đồng bộ, bên trong là vòng lặp, mỗi vòng dùng await để đặt ghế cho một người.',
  'Hai yêu cầu ấy có chạy cùng lúc không?', 'Có vì đã có await, không vì người sau vẫn chờ người trước, hay chỉ khi máy chủ có hai tiến trình?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Không. Mỗi vòng đứng đợi trả lời xong mới sang vòng kế, nên lại y như bài test cô đơn.'
], 'A loop awaits each booking. Do they overlap?',
  cau3(hoiH('repeat'),460,['Yes, await does that','No, one waits for the other','Only with two workers'],1,'cuongmini/nghi'), 4);

them('lap', 'Bất đồng bộ giả', [
  'Vẽ ra thì hai cách khác nhau hẳn. {1}Vòng lặp xếp hai lượt nối đuôi nhau, chẳng có chỗ nào gối lên nhau để lỗi ló ra.',
  '{2}Còn gather cho {a}hai lượt gối lên nhau, khe hở lập tức bị lộ.',
  'Bài test giành nhau mà lúc nào cũng xanh thì nên nhìn chỗ này trước. Và đừng tin nó khi bạn chưa từng thấy nó đỏ.'
], 'await in a loop is still one by one',
  b(1,T(110,270,'for n in names: await house.post(…)',{c:50,a:'start',mono:true,m:m.do})+khuc(330,320,1440,100,0,.46,'',m.lam)+T(330+1440*.23,370,'An',{c:56,m:'#fff',giua:true})+khuc(330,440,1440,100,.48,.94,'',m.do)+T(330+1440*.71,490,'Bo',{c:56,m:'#fff',giua:true}))+b(2,md('a',T(110,650,'await asyncio.gather(*asked)',{c:50,a:'start',mono:true,m:m.luc}))+khuc(330,700,1440,100,0,.46,'',m.lam)+T(330+1440*.23,750,'An',{c:56,m:'#fff',giua:true})+khuc(330,820,1440,100,.03,.49,'',m.do)+T(330+1440*.26,870,'Bo',{c:56,m:'#fff',giua:true})), 4);

them('dau', 'Tấm nhãn cho pytest', [
  'Nếu bạn chép về mà chạy không được, nhiều khả năng là quên dán nhãn.',
  '{1}Nhãn anyio bảo pytest rằng hàm này cần chạy trong một vòng lặp sự kiện, và phần hỗ trợ đã đi kèm FastAPI.',
  '{2}Thiếu nhãn thì pytest chín báo không hỗ trợ và bài test đỏ.', '{3}Ở các bản cũ nó chỉ {a}lặng lẽ bỏ qua, kèm một dòng cảnh báo chẳng ai đọc.',
  'Một bài test bị bỏ qua thì canh được ai?'
], 'Mark async tests so pytest really runs them',
  term(90,225,1740,260,'test_slot.py',m.lam,[{b:1,s:'@pytest.mark.anyio'},'async def test_both_at_once():'],{c:58,cach:92})+b(2,o2(130,560,800,300,'pytest 9','Red: not natively supported',m.do,{c:74,cp:48}))+b(3,o2(990,560,800,300,'Older versions','Skipped, with a warning',m.cam,{c:74,cp:48,mk:'a'})), 4);

them('mocua', 'Tàu chưa cắm điện', [
  'Giàn tay này còn một tật nữa. Nó với vào được ứng dụng nhưng không chịu cắm điện cho đường ray.',
  '{1}Dùng riêng giàn tay thì câu trả lời vẫn về, có điều đoạn khởi động chưa hề chạy.',
  '{2}Muốn chạy thì mình tự mở phần khởi động của ứng dụng, lúc ấy {a}dòng báo mở cửa mới hiện ra.',
  'Dùng async with cho client cũng không thay được bước này.'
], 'ASGITransport does not start the application',
  b(1,term(90,240,850,400,'Only the client',m.do,['-- only the client','200'],{c:52,cach:96})+tron('unplug',515,790,96,m.do))+b(2,term(980,240,850,400,'Opened by hand',m.luc,['-- opened by hand','«v#a:the shop opens»','200'],{c:52,cach:96})+tron('plug-zap',1405,790,96,m.luc)), 5);

them('fixture', 'Cắm một lần cho cả xưởng', [
  'Mình gom việc cắm điện vào fixture house để không bài nào phải nhớ.',
  '{1}Dòng này mở phần khởi động của ứng dụng, dòng kế mở giàn tay, cả hai nằm chung một khối.',
  '{2}Rồi mới {a}trao client cho bài test, xong bài thì mọi thứ tự đóng theo thứ tự ngược lại.',
  'Ứng dụng nào cần nạp mô hình hay mở kết nối lúc khởi động mà quên chỗ này thì lỗi trông rất oan.'
], 'Start the app and open the client in one fixture',
  term(90,225,1740,470,'conftest.py',m.lam,['async def house():','    …','    async with (',{b:1,s:'        main.app.router.lifespan_context(main.app),'},{b:1,s:'        httpx2.AsyncClient(transport=way, …) as client,'},'    ):',{b:2,s:'        «v#a:yield client»'}],{cach:58})+b(1,o2(170,755,520,160,'1. Startup','',m.cam,{c:60,ic:'plug-zap'})+ten(710,835,860,835,{day:12}))+b(2,o2(880,755,330,160,'2. Test','',m.lam,{c:60})+ten(1230,835,1380,835,{day:12})+o2(1400,755,350,160,'3. Close','',m.luc,{c:60})), 5);

them('chuyen', 'Đi trọn một chuyến', [
  'Bài test nhỏ chỉ ra chỗ hỏng. Ngoài ra nên có một hai bài đi hết con đường của khách, gọi là test đầu cuối.',
  '{1}Con búp bê mua vé vào ga, dùng vé để vào xem hồ sơ của mình.',
  '{2}Rồi nó đổi vé mới, và thử {a}dùng lại phiếu đổi cũ thì bị từ chối.',
  '{3}Cuối chuyến nó xuống tàu, tức là đăng xuất.'
], 'One test follows a passenger from door to door',
  tt([['Test','train-front',m.nau],['API','server',m.lam]],[[1,2,'POST /token, then GET /me',1,{m:m.lam}],[2,1,'{"id": "C01"}',1,{tra:1}],[1,2,'POST /refresh',2,{m:m.lam}],[1,2,'the same refresh token again',2,{m:m.do}],[2,1,'401',2,{tra:1,m:m.do,mk:'a'}],[1,2,'POST /logout',3,{m:m.lam}]],{c:54,bw:440}), 6);

them('cuoi', 'Vé cũ còn soát được không', [
  'Đăng xuất báo thành công rồi, đã nghỉ được chưa? Chưa đâu.',
  '{1}Máy chủ nói đã xong không có nghĩa là cánh cửa nào đã đóng lại.',
  '{2}Nên dòng cuối của chuyến đi {a}đưa chính tấm vé cũ ra thử, và nó phải bị từ chối.',
  'Bài trước mình hỏi lại sau khi huỷ đơn, lần này hỏi lại sau khi xuống tàu, vẫn một thói quen ấy.'
], 'After logout, try the old token',
  term(90,225,1740,300,'test_visit.py',m.lam,[{b:1,s:'assert (await house.post("/logout", …)).status_code == 204'},{b:2,s:'assert (await «v#a:me(second["access_token"])»).status_code == 401'}],{cach:96})+b(1,T(500,690,'204',{c:120,m:m.cam})+T(500,830,'“You are out”',{c:60}))+b(2,ten(760,650,1100,650,{day:14})+T(1400,690,'401',{c:120,m:m.luc})+T(1400,830,'The door really shut',{c:60,m:m.luc})), 6);

them('kexau', 'Mười bản của một phiếu', [
  'Có kẻ nhặt được một phiếu đổi vé trong nhật ký hay trên chiếc laptop mượn.',
  'Luật nói mỗi phiếu dùng một lần, nên hắn photo mười bản rồi chìa ra cùng một lúc.',
  '{1}Quầy nào nhìn phiếu trước, đợi một chút rồi mới gạch bỏ, thì {a}cả mười bản đều lọt.',
  '{2}Quầy vừa nhìn vừa giật phiếu thì chỉ một bản qua được, chín bản kia bị từ chối.'
], 'One stolen refresh token, sent ten times at once',
  [['Look, then take',m.do],['Look and take in one step',m.luc]].map(([t,c],i)=>T(525+i*870,285,t,{c:60,m:c})).join('')+b(1,luoi(140,360,770,[[10,m.do]],{n:10,cot:5})+md('a',T(525,790,'10 new sessions',{c:64,m:m.do})))+b(2,luoi(1010,360,770,[[1,m.luc],[9,'#bdbdbd']],{n:10,cot:5})+T(1395,790,'1 new session',{c:64,m:m.luc})+T(1395,880,'9 × 401',{c:56})), 7);

them('motbuoc', 'Nhìn và lấy cùng một nhịp', [
  'Chỗ vá chỉ là đổi thứ tự. {1}Lệnh pop vừa đọc vừa rút phiếu ra khỏi ngăn, không để khe hở nào ở giữa.',
  '{2}Sau đó mới đợi cơ sở dữ liệu, ai tới muộn sẽ thấy ngăn trống.',
  '{3}Khi phiếu nằm trong cơ sở dữ liệu dùng chung, mình nhờ chính nó làm việc này bằng {a}lệnh xoá có trả về dòng vừa xoá.',
  'Có vậy thì chạy nhiều tiến trình cũng không lọt.'
], 'Take the ticket first, wait afterwards',
  term(90,225,1740,330,'refresh',m.luc,[{b:1,s:'who = refreshers.pop(refresh_token, None)'},{b:2,s:'await database()'},{b:2,s:'if who is None:'},{b:2,s:'    raise HTTPException(401, …)'}],{c:50,cach:62})+b(1,bt('ticket',330,740,190,m.luc)+T(330,890,'Look + take',{c:56,m:m.luc}))+b(3,o2(700,650,1080,220,'DELETE … RETURNING','one step inside the database',m.nau,{c:70,cp:50,mk:'a'})), 7);

them('batloi', 'Ba bài test, một bài ngây thơ', [
  'Trong phần luyện, bạn chạy cùng ba bài test với một quầy tốt và một quầy hỏng.',
  '{1}Gửi mười bản cùng lúc thì quầy hỏng bị bắt. {2}Quên xoá phiên khi đăng xuất cũng bị bắt.',
  '{3}Riêng bài gửi hai lần nối nhau thì {a}xanh với cả hai quầy.',
  'Nó đâu có viết sai, nó chỉ hỏi một câu mà quầy hỏng cũng trả lời đúng được.'
], 'Which test can tell the two desks apart?',
  bang2(['Test','Good desk','Bad desk'],[['Ten at once','Green','Red',m.do],['Logout shuts the door','Green','Red',m.do],['Twice in a row','Green','Green',m.cam,['a',2]]],{tu:1,chia:[.48,.26,.26],c:60}).replaceAll('font-size="40"','font-size="46"').replace(/fill="#404040"([^>]*>Red<)/g,`fill="${m.do}"$1`).replace(/fill="#404040"([^>]*>Green<)/g,`fill="${m.luc}"$1`), 7);

them('cty', 'Bài nào đáng viết', [
  'Ở Sao Mai Express, nhóm không viết bài giành nhau cho mọi đường, vì chúng khó đọc hơn hẳn.',
  '{1}Mình đi tìm những thứ chỉ có một: suất cuối, mã giảm giá, phiếu đổi vé, một đơn mà nhiều tài xế muốn nhận.',
  '{2}Mỗi thứ như vậy có một bài gửi nhiều lượt cùng lúc, và người viết phải {a}cho đồng đội xem nó đỏ trên bản hỏng trước khi gộp mã.'
], 'Write a race test wherever there is only one',
  b(1,[['armchair','Last seat'],['ticket-percent','Discount code'],['ticket','Refresh token'],['package','One parcel']].map(([ic,t],i)=>tron(ic,300+i*440,430,110,[m.nau,m.cam,m.lam,m.luc][i])+T(300+i*440,620,t,{c:54,m:[m.nau,m.cam,m.lam,m.luc][i]})).join(''))+b(2,banner(740,170,'eye','Show it red on the broken version first',m.do,{mk:'a',c:60})), 8);

them('pv', 'Phỏng vấn bằng một suất cuối', [
  '“Em kiểm thế nào để chắc một suất không bán cho hai người?”',
  '{1}“Em gửi nhiều yêu cầu cùng lúc bằng gather, rồi đòi {a}đúng một lượt thành công, các lượt khác bị từ chối.', 'Em chạy nó với bản chưa vá để thấy nó đỏ.”',
  '“Sao em không gọi hai lần liên tiếp?”',
  '{2}“Gọi nối nhau thì bản lỗi cũng xanh, nên bài đó chưa nói được gì về lúc đông khách.”'
], '“How do you know one seat is sold once?”',
  pvH('users','Send them together, expect one 200','“Call it twice in a row”'), 8);

them('bt', 'Quầy tốt và quầy hỏng', [
  'Bạn dựng hai quầy đổi vé, một quầy tốt và một quầy cố tình hỏng hai chỗ.',
  'Viết ba bài test: gửi mười lần cùng lúc, gửi hai lần nối nhau, và đăng xuất rồi thử lại vé cũ.',
  'Chạy cả bộ với từng quầy. Đúng thì quầy hỏng bị hai bài bắt, còn bài thứ ba vẫn xanh, và bạn tự giải thích được vì sao.'
], 'Two desks, three tests, two red results',
  viec('Compare a good desk with a bad one',['Ten copies at once: one 200, nine 401','Twice in a row, and logout','Explain the test that stays green'],'coder/viet'), 8);

them('tom', 'Tin nhắn tốn tiền', [
  '{1}Bình thường cứ TestClient, {2}đông người thì AsyncClient đi cùng gather. {3}Khớp nối này không khởi động ứng dụng hộ bạn, {4}và bài giành nhau phải từng đỏ một lần.',
  'Đoàn tàu gỗ chạy êm rồi. Có điều món kế tiếp trên bàn thử là chiếc xe cứu hoả phun nước thật.',
  'Thử vài chục lần thì ướt cả xưởng, vậy thay bình nước ấy bằng thứ gì đây?'
], 'Let the test use as many hands as the crowd',
  tom4([['hand','TestClient','Most tests',m.lam,m.nenLam],['users','gather','Truly at once',m.cam,m.nenCam],['plug','Startup','Open it yourself',m.nau,m.nenCam],['x','Red once','On the bad version',m.do,m.nenDo]],'coder/mung','Next: stand-ins').replaceAll('font-size="38"','font-size="44"'), 8);
