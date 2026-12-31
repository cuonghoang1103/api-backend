import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 9.1 — TestClient căn bản. Số lấy từ: goc/fa-9-1.vi.txt (9-1-kitchen, 9-1-surprise, 9-1-doors, 9-1-price)
export const meta={so:'9.1',slug:'09-01-testclient',web:'fa-9-1-testclient',ten:'TestClient căn bản',en:'TestClient basics',icon:'🏠',moc:'Test',sau:'9.2 · Nhiều yêu cầu cùng một lúc',chuong:CH[9],
bar:[['house','Bench'],['circle-check','Asserts'],['users','Shared state'],['package-open','Fixtures'],['power','Startup'],['bomb','Crashes'],['door-open','Doors'],['flag','Practice']],
hoi:['Chạy riêng thì xanh, chạy chung thì đỏ, lỗi ở đâu?','Xem bài test trước có để lại gì không.','Hai bài test có đang dùng chung một ngôi nhà chưa dọn không?'],lienKet:[['Testing','cuongthai.com/courses/testing','mep']]};
/** ngôi nhà búp bê: nha(tâm x, y đỉnh mái, rộng, cao, số búp bê, { sang, v }) */
const nha=(x,y,w,h,n=0,{v=m.nau,sang=true,o=2}={})=>{const t=y+h*.36,k=w/(o+1);return `<g data-hinh="1"><path d="M${x-w/2-34} ${t} L${x} ${y} L${x+w/2+34} ${t} Z" fill="${v}"/>${hop(x-w/2,t,w,h*.64,{n:sang?'#fff7e0':'#d9d9d9',v,day:8,r:10})}</g>${Array.from({length:o},(_,i)=>i<n?bt('person-standing',x-w/2+k*(i+1),t+h*.33,h*.4,m.lam,2.2):`<circle cx="${x-w/2+k*(i+1)}" cy="${t+h*.33}" r="${h*.13}" fill="none" stroke="#b5b5b5" stroke-width="6" stroke-dasharray="12 10"/>`).join('')}`;};

them('on', 'Ngôi nhà thiếu người', [
  '“Thử riêng thì đạt, thử chung thì hỏng, vậy rốt cuộc nhà này tốt hay xấu?”',
  'Bạn kiểm hàng ở xưởng đồ chơi xoay ngôi nhà búp bê trên bàn thử.',
  'Hoá ra người thử trước đã nhấc mất một con búp bê mà quên đặt lại, nên người sau đếm thiếu.',
  'Phim này mình viết những bài kiểm tra tự chạy cho API, rồi lo sao để bài nào cũng gặp một ngôi nhà đủ đồ.'
], bia('Passes alone,\nfails together?','TestClient basics',nha(1450,190,430,320,1)+nv('researcher/ngac',1450,945,350)));

them('ban', 'Bày ra phố để thử', [
  'Từ đầu khoá tới giờ, mỗi lần kiểm bạn phải {1}bật máy chủ, mở thêm một cửa sổ lệnh, gửi câu hỏi rồi nhìn kết quả bằng mắt.',
  'Chẳng khác nào chở ngôi nhà ra tận cửa hàng chỉ để xem cửa sổ có mở được không.',
  '{2}TestClient đặt ngôi nhà ngay trên bàn và {a}thò tay thẳng vào ứng dụng, không đi qua mạng.',
  'Mỗi lần thử chỉ mất vài phần nghìn giây, kể cả tối bạn đã mệt.'
], 'Test the app without opening a port',
  (()=>{const S=sodo();return T(100,262,'By hand',{c:52,a:'start',m:m.nau})+b(1,S.nut('t',290,430,'ask.py',{loai:'web',w:380,h:210,c:54})+S.nut('n',960,430,'Network',{ic:'globe',w:400,h:210,c:54,m:m.xam})+S.nut('u',1630,430,'Uvicorn + app',{loai:'app',w:400,h:210,c:50})+S.day('t','n')+S.day('n','u'))+T(100,640,'On the bench',{c:52,a:'start',m:m.luc})+b(2,S.nut('c',290,810,'TestClient',{ic:'hand',w:380,h:210,c:54,m:m.luc})+S.nut('a',1630,810,'app',{loai:'app',w:400,h:210,c:58,m:m.luc})+S.day('c','a',{m:m.luc,day:12,t:'Direct call',c:54,mk:'a',dy:-60}))})(), 1);

them('viet', 'Ba câu khẳng định', [
  'Một bài test chỉ là một hàm, bên trong ghi điều gì phải đúng.',
  '{1}Mình nhờ ngôi nhà huỷ một đơn đang chờ.',
  '{2}Rồi mình khẳng định câu trả lời phải là thành công, và trạng thái phải là đã huỷ. Sai một câu là bài test đỏ.',
  '{3}Dòng cuối {a}hỏi lại lần nữa, vì mình muốn biết việc đã làm thật chứ không chỉ nói suông.'
], 'A test is a function that states what must be true',
  term(100,225,1720,440,'test_cancel.py',m.lam,['def test_a_waiting_parcel_can_be_cancelled():',{b:1,s:'    answer = house.post("/parcels/SM-2016/cancel")'},{b:2,s:'    assert answer.status_code == 200'},{b:2,s:'    assert answer.json()["status"] == "cancelled"'},{b:3,s:'    assert «v#a:house.get("/parcels/SM-2016")».json()…'}],{cach:70})
  +b(1,o2(110,745,480,170,'Do it','POST …/cancel',m.cam,{c:56,cp:44}))+b(2,ten(605,830,705,830)+o2(720,745,480,170,'Read the reply','200',m.lam,{c:56,cp:48}))+b(3,ten(1215,830,1315,830)+o2(1330,745,480,170,'Look again','cancelled',m.luc,{c:56,cp:44})), 1);

them('cham', 'Ba dấu chấm', [
  'Công cụ chạy test ở đây là pytest. Nó tự tìm các tệp test, chạy từng hàm rồi in một dấu chấm cho mỗi hàm ổn.',
  'Lần chạy này có ba dấu: {1}huỷ đơn đang chờ thì được, {2}huỷ đơn đã giao thì bị từ chối, {3}còn mã đơn lạ thì {a}không tìm thấy.',
  'Ba dấu chấm bé xíu mà nhìn sướng mắt, mình thú thật là hay chạy lại chỉ để ngắm.'
], 'One dot for every test that holds',
  term(300,220,1320,250,'pytest',m.xam,['$ uv run pytest -q','...','3 passed'],{cach:60})+[['Waiting','200',m.luc],['Delivered','409',m.cam],['Unknown','404',m.nau,'a']].map(([t,s,c,k],i)=>{const X=380+i*580,z=T(X,898,s,{c:72,m:c});return b(i+1,`<circle data-hinh="1" cx="${X}" cy="640" r="92" fill="${m.luc}"/>${bt('check',X,640,110,'#fff',3)}`+T(X,808,t,{c:58})+(k?md(k,z):z));}).join(''), 2);

them('doan1', 'Từ chối rồi, đủ chưa', [
  'Dừng ở bài thứ hai một chút. Đơn đã giao cho khách rồi, mình vẫn thử xin huỷ và API trả lời là không được.',
  'Bài test thấy đúng mã từ chối, vậy đã đủ tin chưa, hay còn phải xem thêm đơn hàng, hay phải so từng chữ trong lời báo?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Phải xem thêm đơn hàng. Miệng nói không mà tay vẫn làm thì con số từ chối kia không cho bạn thấy.'
], 'The API answers 409. Is that enough?',
  cau3(hoiH('ban'),460,['Yes, it refused','No, look at the parcel too','No, compare the message text'],1,'buddy/nghi'), 2);

them('tuchoi', 'Nói một đằng làm một nẻo', [
  'Cứ thử nghĩ tới một ngôi nhà bấm chuông thì có tiếng “không ai ở nhà”, mà cửa vẫn tự mở.',
  '{1}Bản hỏng báo từ chối nhưng đơn đã giao lại bị đổi thành đã huỷ.',
  '{2}Bản đúng cũng báo từ chối, và {a}đơn vẫn nguyên là đã giao.',
  'Hai câu trả lời giống hệt nhau, nên bài test chỉ đọc con số thì khen cả hai. Hỏi thêm một câu nữa là lộ ngay.'
], 'Same refusal, two very different parcels',
  [['Broken version',m.do,m.nenDo,'cancelled','x'],['Right version',m.luc,m.nenLuc,'delivered','check']].map(([t,c,n,s,ic],i)=>{const X=90+i*890,z=T(X+425,800,s,{c:78,m:c});return hop(X,225,850,715,{n,v:c,day:7,r:32})+T(X+425,310,t,{c:58,m:c})+T(X+425,440,'409 Conflict',{c:72})+b(i+1,ten(X+425,490,X+425,600,{m:c})+T(X+425,690,'SM-2001 is now',{c:50})+(i?md('a',z):z)+tron(ic,X+425,878,42,c));}).join(''), 2);

them('chung', 'Thêm một người đếm', [
  'Giờ mình thêm một tệp test nữa, nó chỉ đếm số đơn đang chờ ở Huế. Trong dữ liệu mẫu có đúng hai đơn.',
  '{1}Chạy chung với ba bài kia thì đỏ, vì nó {a}đếm được một thay vì hai.',
  '{2}Chạy một mình thì lại xanh.',
  'Đây là lúc nhiều người buông một câu quen tai: chạy lại đi, thỉnh thoảng nó thế. Mình cũng từng nói câu ấy, và nó chưa sửa được lỗi nào.'
], 'The same test, red together and green alone',
  T(960,268,'assert house.get("/waiting/HUE").json() == 2',{c:46,mono:true})+b(1,term(90,340,850,330,'All tests',m.do,['$ uv run pytest -q','«x:...»«d:F»','«d#a:assert 1 == 2»'],{cach:78})+tron('x',515,800,82,m.do))+b(2,term(980,340,850,330,'Only this file',m.luc,['$ uv run pytest … test_waiting.py','«x:.»','«x:1 passed»'],{cach:78})+tron('check',1405,800,82,m.luc)), 3);

them('nha', 'Người trước để lại', [
  'API chẳng làm gì sai cả. {1}Bài test huỷ đơn chạy trước, nó nhấc một đơn ở Huế ra khỏi danh sách chờ và không trả lại.',
  '{2}Bài đếm vào sau, gặp đúng ngôi nhà ấy nên {a}chỉ còn một.',
  'Hai tệp test khác nhau nhưng cùng nhập một ứng dụng, mà ứng dụng giữ dữ liệu trong một biến dùng chung.',
  'Vậy thứ cần sửa là cách mình dọn bàn, đâu phải API.'
], 'Both test files play in the same house',
  nha(960,300,560,470,1)+T(960,880,'PARCELS',{c:60,mono:true,m:m.nau})+b(1,o2(90,470,430,190,'test_cancel.py','takes one away',m.do,{c:50,cp:46})+ten(530,565,650,565,{m:m.do,day:12}))+b(2,o2(1400,470,430,190,'test_waiting.py','expects two',m.lam,{c:48,cp:46})+ten(1390,565,1270,565,{m:m.lam,day:12})+md('a',T(1615,760,'finds 1',{c:64,m:m.do}))), 3);

them('fixture', 'Xếp lại trước mỗi lượt', [
  'Ở xưởng, trước mỗi lượt thử sẽ có người xếp lại đồ đạc trong nhà cho đủ.',
  'Trong pytest, người xếp đồ ấy gọi là fixture, tức là phần chuẩn bị sẵn cho bài test.',
  '{1}Mình xoá sạch dữ liệu đang có rồi đổ lại bộ mẫu ban đầu.',
  '{2}Xong xuôi mới {a}trao ngôi nhà cho bài test. Bài nào xin thì bài ấy được một ngôi nhà vừa xếp lại.'
], 'A fixture refills the house before each test',
  term(100,225,1720,470,'conftest.py',m.lam,['@pytest.fixture','def house():',{b:1,s:'    main.PARCELS.clear()'},{b:1,s:'    main.PARCELS.update(parcels())'},{b:2,s:'    with TestClient(main.app) as client:'},{b:2,s:'        «v#a:yield client»'}],{cach:66})+b(1,nha(520,725,300,215,2))+b(2,mt(740,850,1130,850,'house',m.luc,{c:56})+o2(1160,755,560,180,'def test_…(house)','',m.luc,{c:50})), 4);

them('yield', 'Trước và sau', [
  'Bài test xin đồ bằng cách viết tên fixture làm tham số, cùng một ý với Depends mà bạn đã quen.',
  'Mỗi lượt có ba đoạn. {1}Phần trước chỗ trao nhà chạy trước bài test, {2}rồi tới bài test, {3}rồi {a}phần sau chỗ ấy lo dọn dẹp.',
  'Để fixture trong tệp cấu hình chung thì mọi bài trong thư mục đều xin được. Chạy lại cả bốn bài, lần này đủ bốn dấu chấm.'
], 'Setup, test, clean-up, every single time',
  truc(140,640,1600,[],{})+b(1,khuc(140,440,1600,150,0,.33,'',m.cam)+T(404,515,'Refill',{c:62,m:'#fff',giua:true})+T(404,735,'before yield',{c:52,m:m.cam}))+b(2,khuc(140,440,1600,150,.33,.67,'',m.lam)+T(940,515,'The test',{c:62,m:'#fff',giua:true})+T(940,735,'yield client',{c:52,m:m.lam}))+b(3,khuc(140,440,1600,150,.67,1,'',m.luc)+T(1475,515,'Clean up',{c:62,m:'#fff',giua:true})+md('a',T(1475,735,'after yield',{c:52,m:m.luc}))+T(940,890,'....   4 passed',{c:64,m:m.luc,mono:true}))+T(940,320,'conftest.py serves the whole folder',{c:54}), 4);

them('congtac', 'Quên bật công tắc', [
  'Ngôi nhà búp bê xịn có đèn, nhưng phải gạt công tắc trước.', 'Ứng dụng cũng có đoạn khởi động như thế, tên là lifespan, nơi bảng giá được nạp vào.',
  '{1}Gọi thẳng mà không mở khối with thì công tắc chưa bật, bảng giá trống trơn.',
  '{2}Mở bằng with thì đoạn khởi động chạy trước, và {a}giá có đủ.',
  'Lỗi này rất hay lừa người, vì nhìn cứ tưởng đường của mình viết sai.'
], 'Without “with”, nobody starts the app',
  nha(460,235,440,330,2,{sang:false,v:m.nhat})+nha(1400,235,440,330,2)+bt('lightbulb-off',460,440,1,m.nhat)+b(1,term(90,620,790,250,'No with',m.do,['TestClient(app).get("/prices")','«d:{}»'],{cach:78}))+b(2,term(930,620,900,250,'Inside with',m.luc,['with TestClient(app) as house:','«x#a:{"small": 22000}»'],{cach:78})), 5);

them('doan2', 'Đường biết nổ', [
  'Trong ứng dụng thử có một đường cố tình lấy một chia cho không.',
  'Bài test gọi đường ấy và khẳng định mã trả về phải là lỗi máy chủ. Bài test xanh, bài test đỏ vì phép chia, hay pytest bỏ qua luôn?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Nó đỏ vì chính phép chia. TestClient ném lại nguyên lỗi gốc, nên câu khẳng định phía sau còn chưa kịp chạy.'
], 'A route divides 1 by 0. The test expects 500',
  cau3(hoiH('bomb'),460,['Green: it got 500','Red: ZeroDivisionError','Skipped with a warning'],1,'tutor/ngac'), 6);

them('goc', 'Hai góc nhìn', [
  'Nghe hơi vô lý, nhưng trên bàn thử thì đó là chuyện tốt.',
  '{1}Mở nắp sau ngôi nhà, bạn thấy ngay bánh răng nào gãy, ở dòng nào trong mã, đỡ phải đoán từ một con số.',
  '{2}Còn khi muốn biết {a}khách ngoài phố nhìn thấy gì, bạn bảo TestClient đừng ném lỗi ra nữa.',
  'Lúc ấy mình nhận về lỗi máy chủ, đúng như trình duyệt của khách nhận.'
], 'See the broken gear, or see what the customer sees',
  (()=>{const S=sodo();return S.nut('b',330,585,'/boom',{ic:'bomb',w:420,h:330,c:64,m:m.do})+b(1,S.nut('d',1370,380,'ZeroDivisionError',{ic:'cog',w:820,h:240,c:62,p:'main.py line 24',cp:48,m:m.cam})+S.day('b','d',{m:m.cam,day:11}))+b(2,S.nut('k',1370,770,'500',{ic:'user',w:820,h:280,c:72,p:'raise_server_exceptions=False',cp:46,m:m.lam,mk:'a'})+S.day('b','k',{m:m.lam,day:11}))})(), 6);

them('do', 'Que diêm cho bài test', [
  'Có một loại bài test rất đẹp mà chẳng canh được gì, đó là bài chỉ kiểm mỗi chuyện thành công.',
  '{1}Đơn của người lạ, danh sách rỗng, giá của ngày trước đều có thể trả về thành công, và bài test vẫn gật đầu.',
  '{2}Nên viết xong mình tự làm hỏng mã một lần, lật một dấu so sánh hoặc xoá một dòng, rồi {a}chờ nó đỏ.',
  'Việc ấy mất chừng mười giây. Vẫn xanh thì nó là đồ trang trí thôi.'
], 'Break the code once and wait for red',
  term(90,225,1740,150,'Too easy to please',m.nau,['assert answer.status_code == 200'],{c:46})+b(1,[['user-x','Stranger’s parcel'],['list','Empty list'],['calendar-x','Old price']].map(([ic,t],i)=>bt(ic,380+i*580,480,120,m.nau)+T(380+i*580,600,t,{c:52})).join(''))+b(2,o2(110,700,480,200,'weight > 2','right',m.luc,{c:58,cp:46})+ten(610,800,720,800,{day:12})+o2(740,700,480,200,'weight < 2','broken on purpose',m.do,{c:58,cp:46})+ten(1240,800,1350,800,{day:12})+tron('x',1450,800,72,m.do)+md('a',T(1550,800,'Red',{c:84,a:'start',m:m.do,giua:true}))), 6);

them('kexau', 'Cánh cửa thêm vội', [
  'Ngôi nhà của bạn đã khoá cả khu văn phòng. Rồi một ngày có người vội, đục thêm một cửa xoá đơn ngay bên hông mà quên lắp khoá.',
  'Bài test cũ không biết cửa ấy, nên vẫn xanh. {1}Kẻ xấu thì mở bản mô tả API ra, thấy tên từng cửa rồi đi gõ lần lượt.',
  '{2}Cửa tra đơn đuổi hắn về, {3}còn cửa mới thì {a}mở toang và đơn biến mất.'
], 'A stranger reads the list and tries every door',
  tt([['Stranger','user-x',m.do],['API','house',m.lam]],[[1,2,'GET /openapi.json',1,{m:m.xam}],[1,2,'GET /desk/parcels/{code}',2,{m:m.nau}],[2,1,'401 who are you?',2,{tra:1,m:m.luc}],[1,2,'DELETE /desk/parcels/{code}',3,{m:m.do}],[2,1,'200 … is gone',3,{tra:1,m:m.do,mk:'a'}]],{c:56,bw:480}), 7);

them('go', 'Tự gõ trước hắn', [
  'Mình làm y như hắn, chỉ là sớm hơn. {1}Bài test tự đọc danh sách cửa từ chính bản mô tả của ứng dụng.',
  '{2}Với mỗi cửa, nó gõ mà không cầm chìa khoá. Cửa nào cố ý để mở thì phải có tên trong một danh sách ngắn.',
  '{3}Đường mới hoặc có khoá, hoặc được ghi tên, nếu không thì {a}bài test đỏ.',
  'Cửa nào bị giấu khỏi bản mô tả thì cách này không thấy, bạn phải tự ghi thêm.'
], 'Let one test knock on every listed door',
  term(90,225,1740,480,'test_doors.py',m.lam,['OPEN = {"GET /health"}',{b:1,s:'DOORS = […  app.openapi()["paths"].items() …]'},'@pytest.mark.parametrize("door", DOORS)','def test_no_key_no_entry(door):',{b:2,s:'    answer = TestClient(app).request(method, path)'},{b:2,s:'    assert (answer.status_code == 401) != (door in OPEN)'}],{cach:66})+b(3,[0,1,2].map((i)=>tron(i<2?'check':'x',620+i*220,815,72,i<2?m.luc:m.do)).join('')+md('a',T(1200,815,'1 failed, 2 passed',{c:60,a:'start',m:m.do,w:620,d:1,giua:true}))), 7);

them('gia', 'Tính tới đồng cuối', [
  'Giờ sang bài luyện tính cước. Hai ký đầu giá hai mươi hai nghìn, mỗi ký bắt đầu vượt thêm bốn nghìn.',
  '{1}Đúng hai ký thì chưa vượt. {2}Nhích lên hai phẩy một ký là bị tính một ký vượt, thành hai mươi sáu nghìn.',
  '{3}Còn kiện nặng nhất, ba mươi ký, vượt hai mươi tám ký nên hết {a}một trăm ba mươi tư nghìn.',
  'Bạn tự tính ra những số này trước, rồi mới để bài test hỏi API.'
], 'Work out the price before asking the API',
  cdung([['2 kg',22000,m.lam],['2.1 kg',26000,m.cam],['30 kg',134000,m.luc,'a']],{tu:1,x:560,w:1240,y:770,h:450,c:64,cn:60,sf:(v)=>v.toLocaleString('en-US')})+T(110,300,'First 2 kg',{c:52,a:'start',m:m.lam})+T(110,372,'22,000',{c:72,a:'start',m:m.lam})+T(110,510,'Each kg started',{c:52,a:'start',m:m.cam})+T(110,582,'+ 4,000',{c:72,a:'start',m:m.cam})+T(1180,930,'22,000 + 28 × 4,000 = 134,000',{c:56,m:m.xam}), 8);

them('mep', 'Lỗi nằm ở mép', [
  'Nhìn ba kiện ấy bạn thấy quen không, toàn đứng sát vạch.',
  '{1}Người viết hay nhầm giữa lớn hơn và lớn hơn hoặc bằng, nên lỗi thích trốn ở mép, đúng số không, đúng hai ký, đúng ba mươi ký.',
  '{2}Vì vậy ở mỗi vạch mình thử {a}cả hai bên, một kiện vừa đủ và một kiện nhích qua.',
  'Khai mỗi trường hợp một dòng thì một hàm test chạy được cả bảng.'
], 'Test both sides of every limit',
  truc(300,560,1400,[[0,'0',m.do],[.3,'2 kg',m.cam],[.93,'30 kg',m.do]],{c:60})+[[0,m.do],[.3,m.cam],[.93,m.do]].map(([k,c],i)=>b(1,bt('map-pin',300+1400*k,440,130,c))).join('')+b(2,[[0,'0 no','0.1 yes'],[.3,'2 → 22,000','2.1 → 26,000'],[.93,'30 yes','30.1 no']].map(([k,p,q],i)=>{const X=300+1400*k,z=T(X,860,q,{c:54,m:m.luc});return T(X,765,p,{c:54,m:m.lam})+(i===1?md('a',z):z);}).join(''))+T(960,280,'0 < weight ≤ 30',{c:66,mono:true}), 8);

them('cty', 'Trong nhóm Sao Mai', [
  'Ở nhóm Sao Mai Express, mỗi lần sửa mã là cả bộ test chạy lại, chẳng ai phải mở cửa sổ thứ hai để nhìn bằng mắt.',
  '{1}Khi duyệt thay đổi, mình hỏi bài test này đã đỏ lần nào chưa, và {2}{a}đảo thứ tự các bài thì còn xanh không.',
  'Gặp bài lúc xanh lúc đỏ, nhóm đi tìm thứ bị dùng chung trước, thay vì bấm chạy lại cho yên chuyện.'
], 'Two questions before approving a test',
  bt('clipboard-check',300,580,330,m.nau)+b(1,o2(590,270,1230,270,'Has it ever been red?','Break the code and watch',m.do,{c:66,cp:50}))+b(2,o2(590,620,1230,270,'Green in any order?','Look for shared data',m.luc,{c:66,cp:50,mk:'a'})), 8);

them('pv', 'Câu hỏi về bài chập chờn', [
  '“Bài test của em chạy riêng thì xanh, chạy cả bộ thì đỏ. Em làm gì?”',
  '{1}“Em nghi có bài khác để lại dữ liệu. Em tìm biến hoặc bảng dùng chung, rồi viết fixture để {a}mỗi bài bắt đầu từ cùng một trạng thái.”',
  '“Còn cách nhanh hơn không?”',
  '{2}“Đổi thứ tự hay chạy lại có thể làm nó xanh, nhưng em chỉ giấu lỗi đi thôi ạ.”'
], '“It is green alone and red in the suite. Why?”',
  pvH('package-open','Give each test a fresh start','“Just run it again”'), 8);

them('bt', 'Bắt đủ tám lỗi', [
  'Tới lượt bạn viết bộ test cho đường tính cước, nhớ khai cả bảng giá trong một hàm.',
  'Thêm cân nặng sai, kho lạ và giao nhanh, loại có giá gấp rưỡi mà chỉ mất một ngày.',
  'Xong rồi mới chạy tệp phá có sẵn, nó làm hỏng ứng dụng theo tám cách và đếm xem bạn bắt được mấy.', 'Ghi lại con số của lần đầu nhé, kể cả khi hơi quê.'
], 'How many of the 8 broken versions turn red?',
  viec('Write test_price.py',['Price list, one line per case','0, 30.1, an unknown depot, express','Run broken.py and note the first score'],'coder/viet'), 8);

them('tom', 'Hai bàn tay', [
  '{1}TestClient gọi thẳng vào ứng dụng, khỏi mở cổng. {2}Fixture xếp lại nhà trước mỗi bài.',
  '{3}Nhớ mở bằng with để ứng dụng khởi động, {4}và bài test nào cũng nên đỏ ít nhất một lần cho mình thấy.',
  'Có điều bàn thử của mình mới có một người, hỏi xong rồi mới hỏi tiếp.',
  'Nếu hai bàn tay cùng thò vào giành món cuối cùng thì bài test này có thấy gì không?'
], 'A fresh house, and a test that can go red',
  tom4([['hand','TestClient','No port needed',m.lam,m.nenLam],['package-open','Fixture','Fresh every time',m.cam,m.nenCam],['power','with','Runs the startup',m.luc,m.nenLuc],['x','Red once','Then trust it',m.do,m.nenDo]],'coder/mung','Next: two at once').replaceAll('font-size="38"','font-size="44"'), 8);

