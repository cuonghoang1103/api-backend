import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 9.3 — Ghi đè dependency khi test. Số lấy từ: goc/fa-9-3.vi.txt (9-3-stunt, pace.py, 9-3-lab)
export const meta={so:'9.3',slug:'09-03-override-dep',web:'fa-9-3-override-dep',ten:'Ghi đè dependency khi test',en:'Overriding dependencies in tests',icon:'🚒',moc:'Đóng thế',sau:'9.4 · Test endpoint streaming',chuong:CH[9],
bar:[['droplets','Real costs'],['replace','Stand-in'],['cloud-off','Failure'],['database','Own room'],['undo-2','Rollback'],['ban','Limits'],['lock','Locks'],['flag','Practice']],
hoi:['Test tự đăng nhập thành sếp cho nhanh, được không?','Xem cái khoá thật có mặt trong bài test nào không.','Nếu xoá bước kiểm chữ ký thì có bài nào đỏ không?'],lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','sqlite']]};

them('on', 'Ướt cả bàn thử', [
  '“Khoan, đừng bấm!” Muộn mất rồi. Chiếc xe cứu hoả đồ chơi phun nước thật, ướt sũng bàn thử, nhoè luôn cuốn sổ ghi chép.',
  'Bạn kiểm hàng vắt tay áo, thở dài, vì theo quy định còn phải thử thêm hai mươi chín lần nữa.',
  'API của mình cũng có những cảnh tốn kém như vậy. Phim này mình tìm đồ đóng thế cho chúng, rồi dọn một phòng tập riêng cho dữ liệu.'
], bia('29 more tests,\nall with real water?','Overriding dependencies in tests',bt('truck',1430,360,300,m.do)+bt('droplets',1690,300,150,m.lam)+nv('builder/lo',1450,945,380)));

them('nuoc', 'Mỗi lần thử tốn bốn trăm đồng', [
  'Cái quầy trong bài có một đường báo đã giao hàng.',
  '{1}Nó đổi trạng thái đơn rồi lưu vào cơ sở dữ liệu, tức là để lại dấu vết.',
  '{2}Sau đó nó nhắn tin cho người nhận, mà {a}mỗi tin tốn bốn trăm đồng.',
  'Chạy test kiểu này thì bảng dữ liệu bẩn dần, hoá đơn tin nhắn dài dần, còn người nhận tưởng nhà mình trúng thưởng cả xe hàng.'
], 'One delivery leaves a trace and costs money',
  (()=>{const S=sodo();return S.nut('a',430,570,'POST …/delivered',{loai:'app',w:640,h:300,c:60})+b(1,S.nut('d',1450,360,'Database',{loai:'db',w:520,h:250,c:60})+S.day('a','d',{m:m.luc,day:11}))+b(2,S.nut('s',1450,780,'SMS provider',{ic:'message-square',w:520,h:250,c:60,p:'400 dong each',cp:52,m:m.do,mk:'a'})+S.day('a','s',{m:m.do,day:11}))})(), 1);

them('ocam', 'Cái ổ cắm chuẩn', [
  'May là xe có một ổ cắm chuẩn cho bình nước, tháo bình này lắp bình khác rất dễ.',
  'Trong mã, ổ cắm ấy chính là Depends mà bạn dùng từ Chương Ba.',
  '{1}Đường giao hàng chỉ xin một thứ biết gửi tin, nó không biết ai gửi.',
  '{2}Bình thật và {a}bình đóng thế có cùng khớp nối, nên lắp cái nào nó cũng chạy.'
], 'Depends is the socket where a stand-in fits',
  term(90,225,1740,240,'main.py',m.lam,[{b:1,s:'Sms = Annotated[Callable[…], Depends(get_sms)]'},{b:1,s:'def delivered(code: str, db: Db, sms: Sms):'}],{c:54,cach:78})+(()=>{const S=sodo();return S.nut('k',960,720,'sms(to, text)',{ic:'plug',w:460,h:280,c:58})+b(2,S.nut('r',330,720,'real_sms',{ic:'droplets',w:460,h:280,c:60,m:m.do})+S.nut('f',1590,720,'stand-in',{ic:'notebook-pen',w:460,h:280,c:60,m:m.luc,mk:'a'})+S.day('r','k',{m:m.do,net:'16 14'})+S.day('f','k',{m:m.luc,day:12}))})(), 1);

them('thay', 'Lắp bình đóng thế', [
  'Bình đóng thế không phun giọt nào, nó chỉ ghi vào sổ: định gửi cho ai, nội dung gì.',
  '{1}Đây là hàm trả về bình ấy.',
  '{2}Còn đây là bảng đổi vai của ứng dụng. {a}Bên trái ghi hàm gốc nằm trong Depends, bên phải ghi hàm được gọi thay.',
  'Mã của đường giao hàng không phải sửa một chữ nào.'
], 'Swap the function, leave the route alone',
  term(90,225,1740,400,'conftest.py',m.lam,[{b:1,s:'def stuntman():'},{b:1,s:'    return lambda to, text: notebook.append((to, text))'},'',{b:2,s:'main.app.dependency_overrides[«v#a:main.get_sms»] = stuntman'}],{c:52,cach:76})+b(2,o2(160,720,620,190,'main.get_sms','in Depends(…)',m.do,{c:64,cp:48})+ten(800,815,1100,815,{day:14})+o2(1120,720,620,190,'stuntman','called instead',m.luc,{c:64,cp:48})), 2);

them('so', 'Cuốn sổ biết nhiều hơn', [
  'Câu trả lời của API chỉ nói đã báo tin. Cuốn sổ thì trả lời được những câu khó hơn.',
  '{1}Có gửi tin không, {2}gửi cho ai, {3}và {a}gửi mấy lần.',
  'Bài test đòi trong sổ có đúng một dòng, đúng người nhận, đúng mã đơn.',
  'Đơn nào bị từ chối giao thì sổ phải trắng tinh, chứ báo “hàng tới rồi” cho người còn đang chờ thì mang tiếng lắm.'
], 'The notebook answers what no reply can tell',
  term(90,225,1740,220,'test_message.py',m.lam,['assert notebook == [(…, "SM-2018 has arrived")]','assert notebook == []   # 409, nothing delivered'],{c:54,cach:72})+[['send','Was it sent?','yes',m.lam],['user-check','To whom?','the receiver',m.nau],['hash','How often?','once',m.luc,'a']].map(([ic,t,p,c,k],i)=>{const X=380+i*580,z=T(X,890,p,{c:66,m:c});return b(i+1,tron(ic,X,610,96,c)+T(X,790,t,{c:58})+(k?md(k,z):z));}).join(''), 2);

them('doan1', 'Nhà cung cấp sập', [
  'Tài xế giao xong, đơn đã lưu, đúng lúc ấy bên nhắn tin sập mạng.',
  'Theo bạn API nên trả về thế nào?', 'Báo lỗi máy chủ rồi huỷ việc giao, báo thành công nhưng nói rõ là chưa nhắn được, hay cứ thử lại tới khi nhắn được?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Báo thành công và ghi rõ chưa báo tin. Kiện hàng đang nằm trong tay khách rồi, một tin nhắn hỏng đâu có kéo nó ngược về xe được.'
], 'The parcel is delivered, the SMS fails. What now?',
  cau3(hoiH('cloud-off'),460,['500, undo the delivery','200, with "told": false','Keep retrying before replying'],1,'translator/nghi'), 3);

them('nga', 'Ngã theo hiệu lệnh', [
  'Ngoài đời, lâu lâu nhà cung cấp mới sập một lần, nên nhánh mã lo chuyện ấy gần như chẳng ai thử.',
  '{1}Bình đóng thế thì bảo hỏng là hỏng, lần chạy nào cũng hỏng.',
  '{2}Bài test đòi ba điều: vẫn thành công, có ghi là chưa báo tin, và {a}giao lại lần nữa thì bị từ chối, vì đơn đã giao thật.'
], 'A stand-in can fail on every single run',
  term(90,225,1740,330,'broken_stuntman',m.do,[{b:1,s:'def send(to, text):'},{b:1,s:'    raise httpx2.ConnectError("the provider is down")'},{b:1,s:'main.app.dependency_overrides[main.get_sms] = …'}],{c:52,cach:78})+b(2,o2(110,640,540,240,'200','still delivered',m.luc,{c:92,cp:50})+o2(690,640,540,240,'told: false','nobody was told',m.cam,{c:76,cp:50})+o2(1270,640,540,240,'409','on the second try',m.do,{c:92,cp:50,mk:'a'})), 3);

them('donra', 'Tháo bình trước khi đi', [
  'Thử xong nhớ tháo bình đóng thế ra.',
  'Bảng đổi vai nằm trên ứng dụng, mà ứng dụng thì mọi bài test dùng chung.',
  '{1}Quên tháo thì bài sau vô tình chạy với chiếc bình cố ý hỏng của bài trước.',
  '{2}Nên ngay sau chỗ trao client, fixture {a}xoá sạch bảng đổi vai. Bài trước đó có hỏng thì dòng dọn này vẫn chạy.'
], 'Clear the overrides after every test',
  tt([['Test A','play',m.lam],['app','server',m.nau],['Test B','play',m.luc]],[[1,2,'broken stand-in',0,{m:m.do}],[3,2,'expects a good one',1,{m:m.luc}],[2,3,'still broken',1,{tra:1,m:m.do}],['ghi',2,'overrides.clear()',2,{m:m.luc,mk:'a'}],[3,2,'starts clean',2,{m:m.luc}]],{c:56,bw:380}), 3);

them('phong', 'Phòng tập riêng', [
  'Tin nhắn ổn rồi, giờ tới dữ liệu. Trước mỗi bài, fixture đang xoá bảng rồi đổ lại từ đầu.',
  'Nghe gọn gàng, cho tới khi bạn nhớ ra {1}nó xoá trong đúng cơ sở dữ liệu mình vừa thử tay.',
  '{2}Vì thế bài test cần một phòng tập riêng, {a}do chính nó dựng lên, mang tên có đuôi test.',
  'Có bày bừa cỡ nào thì cũng chỉ bừa trong phòng tập.'
], 'Tests get a database of their own',
  (()=>{const S=sodo();return S.nut('t',330,580,'pytest',{ic:'flask-conical',w:400,h:260,c:62,m:m.nau})+b(1,S.nut('d',1420,360,'Your database',{loai:'db',w:620,h:260,c:60,p:'yesterday’s work',cp:48})+S.day('t','d',{m:m.do,net:'18 14',day:10})+tron('x',905,455,50,m.do))+b(2,S.nut('p',1420,790,'practice_test',{loai:'db',w:620,h:260,c:60,m:m.lam,p:'built by the tests',cp:48,mk:'a'})+S.day('t','p',{m:m.luc,day:12}))})(), 4);

them('doan2', 'Dọn kiểu nào nhanh', [
  'Sau mỗi bài phải đưa phòng về như cũ, và có ba cách quen dùng.',
  'Một là bỏ bảng đi dựng lại, hai là làm rỗng bảng rồi đổ lại, ba là quay lui cả giao dịch. Cách nào nhanh nhất?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Quay lui. Nghe thì tưởng phải làm rồi gỡ là tốn gấp đôi, nhưng nó chẳng phải xoá hay đổ lại bảng nào cả.'
], 'Three ways to reset the data. Which is fastest?',
  cau3(hoiH('timer'),460,['Drop and rebuild the tables','Empty them and refill','Roll the transaction back'],2,'researcher/nghi'), 4);

them('dodac', 'Ba mươi lượt mỗi cách', [
  'Bài chữ chạy mỗi cách ba mươi lần rồi lấy trung bình.',
  '{1}Dựng lại bảng mất gần sáu phần nghìn giây, {2}đổ lại hơn bốn, {3}còn {a}quay lui chưa tới một.',
  'Số cụ thể tuỳ máy, nhưng thứ tự nhanh chậm trong bài vẫn vậy.',
  'Một bài test thì chẳng ai để ý. Vài trăm bài cộng lại, chạy mỗi lần lưu mã, là bạn thấy khác ngay.'
], 'Rolling back does the least work',
  cdung([['Rebuild',5.9,m.do],['Refill',4.4,m.cam],['Roll back',0.8,m.luc,'a']],{tu:1,y:800,h:470,c:70,cn:62,sf:(v)=>v+' ms'})+T(960,925,'Average of 30 runs each, on the lesson’s machine',{c:50}), 5);

them('nilon', 'Tấm nilon trải bàn', [
  'Quay lui giống như trải tấm nilon lên bàn trước khi cho xe phun nước.',
  '{1}Mình mở sẵn một giao dịch bên ngoài, đó là tấm nilon.',
  '{2}Chương trình cứ ghi, cứ lưu như thường, nhưng mỗi lần lưu chỉ còn là {a}một dấu đánh trên nilon, gọi là savepoint.',
  '{3}Xong bài thì cuộn cả tấm lại đem bỏ. Mặt bàn bên dưới khô ráo, chưa từng có giọt nào.'
], 'Every commit stays inside one big transaction',
  b(1,hop(150,260,1620,430,{n:m.nenLam,v:m.lam,day:8,r:30})+T(960,325,'everything = line.begin()',{c:54,mono:true,m:m.lam}))+truc(210,560,1480,[],{})+b(2,[[.18,'update'],[.5,'commit()'],[.82,'update']].map(([k,t],i)=>{const X=210+1480*k,z=T(X,455,t,{c:56,m:i===1?m.cam:m.nau,mono:true});return (i===1?md('a',z):z)+`<circle data-hinh="1" cx="${X}" cy="560" r="24" fill="${i===1?m.cam:m.nau}"/>`;}).join('')+T(950,640,'only a savepoint',{c:50,m:m.cam}))+b(3,mt(1690,770,230,770,'everything.rollback()',m.luc,{dy:62,c:60,day:14})), 5);

them('ma', 'Fixture mang theo được', [
  'Viết ra thì ngắn thôi. {1}Mở một đường nối tới phòng tập và bắt đầu giao dịch lớn.',
  '{2}Đưa đúng đường nối ấy cho session, kèm lời dặn rằng {a}lưu thì chỉ tạo điểm đánh dấu.',
  '{3}Trao session cho bài test, xong thì quay lui tất cả.',
  'Đoạn này bạn chép vào dự án FastAPI nào có SQLAlchemy cũng dùng được, đỡ phải nghĩ lại từ đầu.'
], 'Carry this fixture into every SQLAlchemy project',
  term(90,225,1740,700,'conftest.py',m.lam,['@pytest.fixture','def db(engine):',{b:1,s:'    with engine.connect() as line:'},{b:1,s:'        everything = line.begin()'},{b:2,s:'        with Session(line, join_transaction_mode='},{b:2,s:'                     «v#a:"create_savepoint"») as db:'},{b:3,s:'            yield db'},{b:3,s:'        everything.rollback()'}],{c:54,cach:76}), 5);

them('vong', 'Ba vòng như một', [
  'Để chắc ăn, bài chữ cho cùng một bài test chạy ba vòng liền.',
  '{1}Vòng nào mở kệ ra cũng thấy đơn đang ở trên xe, {2}giao xong nhìn lại kệ thì đơn đã giao, {3}rồi {a}mọi thứ trở về như cũ.',
  'Giờ bài test vừa hỏi được qua cửa trước, vừa nhìn thẳng được vào kệ, và còn xếp sẵn được kệ theo ý mình trước khi hỏi.'
], 'Every round finds the same room',
  [['on_truck','package',m.nau],['delivered','package-check',m.luc],['on_truck','undo-2',m.lam,'a']].map(([t,ic,c,k],i)=>{const X=330+i*630,z=T(X,690,t,{c:66,m:c,mono:true});return b(i+1,(i?ten(X-630+140,480,X-140,480,{day:14}):'')+tron(ic,X,480,120,c)+(k?md(k,z):z));}).join('')+T(330,290,'Before',{c:58})+T(960,290,'After the POST',{c:58})+T(1590,290,'After the test',{c:58})+T(960,860,'Round 1 = round 2 = round 3',{c:66,m:m.nau}), 5);

them('motday', 'Việc phòng này không làm được', [
  'Phòng tập kiểu này có một giới hạn: chỉ có đúng một đường nối.',
  '{1}Bài test giành nhau của bài trước cần nhiều người, mỗi người một đường nối, thì mới thấy ai chen ai.',
  '{2}Với riêng những bài đó, mình để {a}nguyên hàm mở session thật trên phòng tập, chấp nhận dọn bằng cách đổ lại bảng.',
  'Chậm hơn chút, bù lại nó thử đúng thứ cần thử.'
], 'Race tests need several real connections',
  (()=>{const S=sodo();return T(480,265,'Rollback room',{c:58,m:m.lam})+S.nut('u',190,560,'Test',{ic:'user',w:200,h:230,c:52})+S.nut('d',740,560,'DB',{loai:'db',w:240,h:250,c:60})+S.day('u','d',{day:12,m:m.lam,t:'1 line',c:52,dy:-48})+b(1,T(1430,265,'Race test',{c:58,m:m.do})+[0,1,2].map((i)=>S.nut('p'+i,1130,385+i*170,['An','Bo','Chi'][i],{w:200,h:140,c:54,m:m.do})).join('')+S.nut('e',1680,555,'DB',{loai:'db',w:240,h:250,c:60})+[0,1,2].map((i)=>S.day('p'+i,'e',{day:9,m:m.do})).join(''))+b(2,md('a',T(960,915,'Real get_db, then refill the tables',{c:60,m:m.luc})))})(), 6);

them('sqlite', 'Mượn tạm cơ sở dữ liệu khác', [
  'Nhiều hướng dẫn khuyên thay luôn bằng SQLite trong bộ nhớ, vừa nhanh vừa gọn.',
  'Nhanh thật, nhưng nó là một món đồ chơi khác.', '{1}Nó bỏ qua lệnh khoá dòng, {2}không biết cách nhảy qua dòng đang bị khoá, {3}lại {a}dễ dãi về kiểu dữ liệu.',
  'Bài test khi ấy xanh cho một chương trình chẳng ai chạy. Cứ dùng đúng loại và đúng phiên bản chính như ngoài đời.'
], 'SQLite is a different database, not a faster copy',
  bang2(['','PostgreSQL','SQLite'],[['FOR UPDATE','Locks the row','Ignored',m.do],['SKIP LOCKED','Works','Unknown',m.cam],['Column types','Strict','Relaxed',m.nau,['a',2]]],{tu:1,chia:[.36,.34,.3],c:58}).replaceAll('font-size="40"','font-size="46"'), 6);

them('chot', 'Chốt trước cửa phòng', [
  'Có một tai nạn chẳng cần tới kẻ xấu.', 'Ai đó đang dò lỗi nên để địa chỉ cơ sở dữ liệu thật trong biến môi trường, rồi quen tay gõ chạy test.',
  '{1}Lệnh đầu tiên của fixture là xoá hết bảng.',
  '{2}Mình thêm một chốt ngay dòng đầu: tên phòng {a}không có đuôi test thì từ chối làm gì tiếp.',
  'Một dòng kiểm rẻ hơn rất nhiều so với một buổi khôi phục dữ liệu.'
], 'Refuse any database that is not a practice room',
  term(90,225,1740,300,'practice_room',m.luc,['def practice_room(name: str = "practice_test"):',{b:2,s:'    if not «v#a:name.endswith("_test")»:'},{b:2,s:'        raise ValueError(…)'}],{c:54,cach:74})+b(1,o2(140,620,740,250,'production','DROP DATABASE …',m.do,{c:70,cp:50,ic:'database'}))+b(2,o2(1040,620,740,250,'practice_test','allowed',m.luc,{c:70,cp:50,ic:'database'})+tron('shield-x',880,620,66,m.do)), 7);

them('kexau', 'Ổ khoá không có mặt', [
  'Đăng nhập trong test hơi phiền, nên có người thay luôn bước kiểm người dùng bằng một ông sếp giả, lúc nào cũng được vào.',
  '{1}Hai trăm bài test đều xanh. {2}Rồi ai đó lỡ tay xoá dòng kiểm chữ ký, và {a}hai trăm bài vẫn xanh.',
  '{3}Kẻ xấu tự viết một tấm vé ghi mình là sếp rồi đi thẳng vào.',
  'Đóng thế cho bình nước thì được, đóng thế cho ổ khoá ở khắp nơi thì không.'
], '200 green tests, and the lock was never on stage',
  b(1,T(410,268,'Signature checked',{c:54,m:m.luc})+luoi(110,310,600,[[200,m.luc]],{n:200,cot:20}))+b(2,T(1070,268,'Check deleted',{c:54,m:m.do})+luoi(770,310,600,[[200,m.luc]],{n:200,cot:20})+md('a',T(1070,690,'Still 200 green',{c:62,m:m.do})))+b(3,bt('user-x',1620,420,200,m.do)+T(1620,600,'“I am the boss”',{c:50,m:m.do}))+T(410,690,'200 green',{c:62,m:m.luc})+T(960,860,'Keep one test file that logs in for real',{c:62}), 7);

them('cty', 'Ranh giới của đồ giả', [
  'Khi nhóm Sao Mai duyệt một bộ test, họ hỏi từng món đồ đóng thế đang thay cho cái gì.',
  '{1}Thứ tốn tiền hoặc với ra ngoài công ty, như tin nhắn, thanh toán, mô hình ngôn ngữ, thì thay.',
  '{2}Cơ sở dữ liệu thì dùng thật, trong phòng tập.',
  '{3}Còn {a}ổ khoá phải có ít nhất một tệp test đăng nhập đàng hoàng, không thay món nào.'
], 'What may be replaced, and what must stay real',
  [['Replace','SMS, payments, AI models','replace',m.cam],['Keep real','The database, in its own room','database',m.lam],['Never everywhere','Login and permissions','lock',m.do,'a']].map(([t,p,ic,c,k],i)=>b(i+1,o2(90,225+i*245,1740,215,t,p,c,{c:68,cp:52,ic,mk:k}))).join(''), 8);

them('pv', 'Câu hỏi về đồ giả', [
  '“Test của em có gửi tin nhắn thật không?”',
  '{1}“Dạ không.', 'Em thay phần gửi tin qua Depends bằng một bản giả {a}có ghi sổ.', 'Nhờ vậy em kiểm được gửi cho ai, mấy lần, kể cả lúc nhà cung cấp sập.”',
  '“Thế em có thay cả phần đăng nhập không?”',
  '{2}“Thay hết cho tiện thì khoá hỏng cũng không ai biết, nên em giữ một bộ test đăng nhập thật ạ.”'
], '“Do your tests send real messages?”',
  pvH('notebook-pen','Use a stand-in that keeps a record','“I replaced the login as well”'), 8);

them('bt', 'Bảy bản hỏng của đường giao hàng', [
  'Bạn dựng phòng tập và thêm chốt kiểm tên, nhớ viết luôn một bài test cho chính cái chốt.',
  'Tiếp theo là test cho đường giao hàng: kệ hàng sau đó ra sao, tin nhắn gửi ai, đơn lạ, đơn chưa lên xe, và ngày nhà cung cấp sập.',
  'Trước khi nhìn kệ, bảo session quên trí nhớ cũ đi. Rồi chạy tệp phá xem đủ bảy lỗi có bị bắt không.'
], 'Catch all 7 broken versions',
  viec('Test the delivery route',['Room guard: only names ending in _test','Shelf, notebook, unknown parcel, outage','db.expire_all(), then run broken.py'],'coder/viet'), 8);

them('tom', 'Dòng bi không dừng', [
  '{1}Thứ tốn tiền thì cho đóng thế, có ghi sổ. {2}Dữ liệu có phòng tập riêng, cùng loại với đồ thật.',
  '{3}Bọc một giao dịch quanh mỗi bài thì phòng sạch trong nháy mắt, {4}còn ổ khoá phải là khoá thật.',
  'Bàn thử khô ráo rồi, tới lượt chiếc máng bi đồ chơi. Bi cứ lăn mãi không hết, nên đợi nó dừng rồi mới kiểm thì đợi tới bao giờ?'
], 'Replace the water, never the lock',
  tom4([['notebook-pen','Stand-in','Keeps a record',m.cam,m.nenCam],['database','Own room','Same database',m.lam,m.nenLam],['undo-2','Rollback','Clean in 0.8 ms',m.luc,m.nenLuc],['lock','Real lock','Log in once',m.do,m.nenDo]],'coder/mung','Next: streams').replaceAll('font-size="38"','font-size="44"'), 8);
