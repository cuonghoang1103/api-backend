import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 11.3 — Test toàn bộ luồng. Số lấy từ: goc/fa-11-3.vi.txt (check_lab11.py, test_chat.py, break_it.py)
export const meta={so:'11.3',slug:'11-03-test-toan-dien',web:'fa-11-3-test-toan-dien',ten:'Test cả luồng, từ câu hỏi tới bảng',en:'Testing the whole flow',icon:'🎧',moc:'Nghe thử',sau:'11.4 · Đêm diễn',chuong:CH[11],
bar:[['ear','The examiner'],['chart-pie','100 points'],['bot','Help from AI'],['lightbulb','Your lights'],['hammer','Break it'],['clock','What vs when'],['door-open','Back door'],['flag','Practice']],
hoi:['Test xanh hết mà khách vẫn nói chữ ra một cục, sao vậy?','Bài test ấy biết cái gì tới, hay biết lúc nào tới?','Muốn thấy lúc nào tới thì phải chạy ở đâu?'],lienKet:[['Testing','cuongthai.com/courses/testing','mohinhgia']]};

them('on', 'Giám khảo nhắm mắt', [
  'Vị giám khảo nhắm nghiền mắt ngay từ nốt đầu tiên. “Ủa, cô ngủ gật hả?” “Suỵt. Cô ấy đang nghe đấy.”',
  'Cô không mở bản nhạc ra soi, không hỏi ai cầm đàn gì. Cô chỉ nghe tiếng phát ra, đúng hay sai là biết.',
  'Dự án phòng chat của bạn cũng có một vị như vậy, và phim này mình cho bạn gặp.', 'Rồi mình lắp thêm mấy chiếc đèn nhỏ cho những ngày cô ấy không tới.'
], bia('The examiner\nkeeps her eyes shut','Testing the whole flow',bt('ear',1420,370,310,m.nau)+bt('music',1690,340,150,m.cam)+nv('coder/ngac',1450,945,370)));

them('giamkhao', 'Người chấm đứng ngoài', [
  'Bộ chấm tự bật ứng dụng của bạn, {1}rồi đóng vai mười khách hàng, {2}đóng luôn vai mô hình ở đầu bên kia.',
  '{3}Ở giữa là mã của bạn, {a}và nó không hề mở ra xem. Viết kiểu gì cũng được, miễn đúng hợp đồng.',
  'Kiểu test này gọi là nghiệm thu. Nhớ một điều: nó xoá sạch cơ sở dữ liệu của thư mục đó, nên đừng cất nhật ký tình yêu ở đấy.'
], 'It plays both ends and never opens your code',
  (()=>{const S=sodo();return b(1,S.nut('g',320,480,'10 customers',{ic:'users',w:440,h:260,c:56,m:m.nau,p:'played by the examiner',cp:44}))+S.nut('a',960,480,'Your app',{ic:'box',w:440,h:260,c:64,m:m.lam})+S.day('g','a',{day:13})+b(2,S.nut('k',1600,480,'Model',{ic:'brain',w:440,h:260,c:62,m:m.nau,p:'played by the examiner',cp:44})+S.day('a','k',{day:13}))+b(3,md('a',T(960,720,'closed box: only the contract counts',{c:58,m:m.lam})))+T(960,850,'uv run check_lab11.py',{c:54,m:m.xam})})(), 1);

them('diem', 'Một trăm điểm chia thế nào', [
  '{1}Máy chấm mười bốn nhóm, mỗi nhóm năm điểm, là bảy mươi. {2}Ba mươi điểm còn lại {a}phải nhờ một con người.',
  'Người đó phá một dòng mã xem test của bạn có kêu không.', 'Người đó đọc bản vẽ, chạy thử dự án trên máy lạ, và nghe bạn kể chuyện trong ba phút.',
  'Máy thì không ngáp khi bạn kể dài. Người thì có, nên phần ấy mới đáng tập.'
], 'A machine gives 70, a person gives 30',
  b(1,phan(110,300,1700,230,[['machine: 14 × 5',70,m.lam],['',30,'#e2e2e2']],{c:60}))+b(2,phan(110,300,1700,230,[['machine: 14 × 5',70,m.lam],['a person',30,m.cam]],{c:60})+md('a',[['hammer','your tests','10'],['pencil-ruler','the drawing','10'],['mic','the story','10']].map(([ic,t,n],i)=>o2(110+i*580,610,540,250,t,n+' points',m.cam,{c:60,cp:52,ic})).join(''))), 2);

them('ketqua', 'Mười hai trên mười bốn', [
  'Khi chạy xong, mỗi nhóm một dòng, đọc như danh sách tiết mục. {1}Một câu hỏi một câu trả lời. {2}Người lạ không biết gì. {3}Ba mươi người cùng nghe.',
  '{4}Có một nhóm rút phích thật: {a}nghe được mười bốn từ, sau khi bật lại còn mười hai.',
  'Nhóm nào đỏ thì bài chữ chỉ đúng chỗ cần xem lại, khỏi phải đoán mò cả đêm.'
], 'Fourteen groups, one line each',
  term(90,225,1740,700,'uv run check_lab11.py',m.nau,['«x:5»   1 starting: no key, no start',{b:1,s:'«x:5»   3 one question, one answer, both saved'},{b:2,s:'«x:5»   5 a stranger learns nothing'},{b:3,s:'«x:5»   9 nobody listens, thirty listen'},{b:4,s:'«x:5»  13 somebody pulls the plug'},{b:4,s:'      «v#a:14 words heard, plug pulled, 12 kept»'},'«x:70 of 70 points»'],{c:56,cach:92}), 2);

them('tin', 'Tin cô giám khảo tới đâu', [
  'Người chấm cũng phải bị chấm. {1}Tác giả viết hai lời giải dựng khác kiểu hẳn nhau, cả hai đều đủ điểm.',
  '{2}Rồi cài tám mươi sáu lỗi, từng cái một, {a}cái nào cũng bị bắt.',
  '{3}Nhưng lỗi do chính họ nghĩ ra, chưa có người lạ thử.', 'Và nó có đo giờ, nên máy bạn đang bận thì có khi đỏ oan. Chạy lại lần nữa rồi hẵng buồn.'
], 'Who tests the tester?',
  b(1,o2(90,240,840,250,'2 solutions','built differently, both 70',m.luc,{c:66,cp:50,ic:'check-check'}))+b(2,luoi(1010,250,800,[[86,m.luc]],{n:86,cot:22})+md('a',T(1410,480,'86 planted bugs, 86 caught',{c:56,m:m.luc})))+b(3,o2(90,600,840,270,'Our own bugs','no stranger has tried yet',m.cam,{c:62,cp:50,ic:'user-round-search'})+o2(990,600,840,270,'It uses a clock','busy laptop: a false red',m.cam,{c:62,cp:50,ic:'clock'})), 2);

them('doan1', 'Nhờ AI một tay', [
  'Bạn nhờ AI làm giúp dự án, và tiện tay đưa cho nó cả tệp của giám khảo. AI làm rất nhanh, máy chấm bảy mươi trên bảy mươi.',
  'Tuần sau bạn đi phỏng vấn, mang dự án này theo. Chuyện gì dễ xảy ra nhất?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Bạn đứng cạnh một thứ qua được bài chấm mà không ai hiểu, kể cả bạn. Học thuộc đề thì được điểm, nhưng không chơi được bài khác.'
], 'The AI has read the examiner’s file. What next?',
  cau3(hoiH('bot'),460,['The code is simply better','It passes, nobody understands it','The AI refuses to help'],1,'reviewer/nghi'), 3);

them('ai', 'Đưa hợp đồng, giữ lại đề thi', [
  'Nhờ AI thì cứ nhờ, chỉ cần đưa đúng tờ giấy. {1}Đưa hợp đồng: nó viết để đúng lời hứa.',
  '{2}Đưa đề chấm: nó viết {a}để trả lời đúng mấy câu hỏi đó.',
  '{3}Và sau mỗi nhóm xanh, tự kể lại cho mình nghe đoạn mã vừa rồi làm gì.', 'Kể không trôi thì chưa phải của bạn, dù nó nằm trong máy bạn.'
], 'Give it the contract, not the exam',
  (()=>{const S=sodo();return b(1,S.nut('h',360,370,'Contract',{ic:'scroll-text',w:500,h:220,c:62,m:m.luc})+S.nut('g',1350,370,'Code that keeps a promise',{w:900,h:200,c:56,m:m.luc})+S.day('h','g',{m:m.luc,day:13}))+b(2,S.nut('d',360,680,'Exam file',{ic:'file-text',w:500,h:220,c:62,m:m.do})+S.nut('x',1350,680,'Code that answers 14 questions',{w:900,h:200,c:52,m:m.do,mk:'a'})+S.day('d','x',{m:m.do,day:13,net:'18 14'}))+b(3,T(960,880,'Can you retell it? Then it is yours.',{c:58,m:m.lam}))})(), 3);

them('den', 'Mấy chiếc đèn trên giá nhạc', [
  'Giám khảo chỉ tới lúc cuối. Ngày thường bạn cần đèn báo của riêng mình.',
  '{1}Cô ấy mất nửa phút, còn test của bạn {a}chạy trong một giây.', '{2}Cô ấy cần cơ sở dữ liệu sạch, ba bài mẫu của bạn thì nằm gọn trong bộ nhớ. {3}Và test của bạn gọi tên được luật vừa vỡ.',
  'Hai thứ không thay nhau được. Cô ấy nói bản nhạc nghe ổn, còn đèn của bạn nói cây vĩ cầm thứ ba đang lạc.'
], 'The examiner says “ok”, your tests say what broke',
  bang2(['','Examiner','Your tests'],[['Takes','half a minute','1 second',m.lam,['a',2]],['Needs','a clean database','only memory',m.nau],['Tells you','it works','which rule broke',m.luc]],{tu:1,chia:[.24,.38,.38],c:58}).replaceAll('font-size="40"','font-size="46"'), 4);

them('mohinhgia', 'Mô hình nằm trong tay test', [
  'Muốn chạy trong một giây thì đừng gọi mô hình thật. {1}Mẹo: thay chính đường dây mạng bằng một đồ giả, httpx có sẵn món này.',
  '{2}Ứng dụng vẫn tưởng mình đang gọi ra ngoài. Còn bài test thì {a}quyết định mô hình nói gì, và đứt dây ở từ thứ mấy.',
  'Ngoài đời, chờ mô hình thật hỏng đúng lúc mình cần thì chắc phải pha tới ấm trà thứ mười.'
], 'Swap the network, keep the app unchanged',
  (()=>{const S=sodo();return S.nut('t',290,420,'Test',{ic:'flask-conical',w:380,h:240,c:64,m:m.nau})+S.nut('a',960,420,'Your app',{ic:'box',w:420,h:240,c:64,m:m.lam,p:'unchanged',cp:48})+S.day('t','a',{day:13})+b(1,S.nut('m',1610,420,'MockTransport',{ic:'drama',w:420,h:240,c:50,m:m.cam})+S.day('a','m',{day:13}))+b(2,md('a',o2(260,680,1400,200,'words = […]    breaks = True','the test decides what it says, and when it fails',m.cam,{c:60,cp:48})))})(), 4);

them('khuon', 'Khuôn chép về dùng được', [
  'Khuôn mẫu là thế này. {1}Một mô hình giả giữ danh sách từ, và {a}ghi lại mọi câu nó được hỏi.',
  '{2}Trước bài test, thay chỗ lấy mô hình bằng đồ giả. {3}Sau bài test, trả lại hết và xoá bộ nhớ.',
  'Bạn đã làm trò thay thế này ở chương về test rồi. Khác là lần này đồ giả biết nói từng từ một, và biết giả vờ đứt dây.'
], 'Put the fake in, run, take it out again',
  term(90,225,1740,620,'test_chat.py',m.lam,['@pytest.fixture','def model():',{b:1,s:'    pretend = «v#a:Model()»          «l:# remembers what it was asked»'},{b:2,s:'    app.dependency_overrides[get_model] = instead'},{b:2,s:'    yield pretend'},{b:3,s:'    app.dependency_overrides.clear()'},{b:3,s:'    chats.clear()'}],{c:54,cach:80}), 4);

them('babai', 'Ba bài test cho cả luồng', [
  '{1}Bài một đi từ câu hỏi tới câu trả lời đã lưu: từ nào chảy ra cũng phải được lưu lại.',
  '{2}Bài hai cho người lạ thử: đọc không được, {a}mà cũng không khiến bạn tốn một lần gọi mô hình nào.',
  '{3}Bài ba cho đứt dây giữa chừng: phần đã nói phải còn, trạng thái phải là hỏng.',
  'Ba bài thôi mà che được gần hết chỗ hay đau. Ít mà trúng.'
], 'Three tests that cover the painful places',
  [['route','Question → saved answer','every word that flowed is saved',m.lam],['user-x','A stranger','reads nothing, costs nothing',m.do,'a'],['unplug','The line breaks','what was said stays, state is failed',m.cam]].map(([ic,t,p,c,k],i)=>b(i+1,o2(160,235+i*236,1600,212,t,p,c,{c:62,cp:50,ic,mk:k}))).join(''), 4);

them('phama', 'Đập thử sáu nhát', [
  'Test xanh rồi thì sao? Giờ phá. {1}Bài chữ sửa hỏng mã sáu kiểu, mỗi lần một kiểu, rồi chạy lại ba bài test.',
  '{2}Ai cũng xem được mọi cuộc, câu trả lời không được lưu, đứt dây mà vẫn ghi xong. {a}Sáu nhát, sáu lần đèn sáng.',
  'Bài test chưa đỏ lần nào thì chưa chứng minh được gì. Như chuông báo cháy chưa ai thử bấm.'
], 'Six ways to break it, six alarms',
  term(90,225,1740,620,'uv run break_it.py',m.do,['«x:the right version is green»',{b:1,s:'«v:noticed»  everybody sees every chat'},{b:2,s:'«v:noticed»  the answer is not kept'},{b:2,s:'«v:noticed»  a break counts as done'},{b:2,s:'«v:noticed»  the question is not saved'},{b:2,s:'«v#a:6 of 6»'}],{c:58,cach:92}), 5);

them('doan2', 'Từng từ hay một cục', [
  'Bài test hỏi một câu, nhận đủ ba từ, đúng thứ tự, có cả chữ xong. Tất cả xanh.',
  'Vậy bài test ấy có chứng minh được chữ chảy ra từng từ, chứ không ập tới một cục không?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Không. Nó gọi rồi đợi hết câu mới nhìn, nên biết cái gì tới, chứ không biết tới lúc nào.'
], 'All three words are there. Do we know they streamed?',
  cau3(hoiH('audio-lines'),460,['Yes, the order proves it','No, only that they arrived','Yes, “done” proves it'],1,'buddy/nghi'), 6);

them('luc', 'Cái gì, và lúc nào', [
  'Đây là những câu hỏi khác nhau. {1}Cái gì tới: gọi một lần, đợi hết câu rồi nhìn là đủ.',
  '{2}Mã của bạn có gom chữ không: {a}đọc từng mẩu bằng lệnh stream, như ở Chương chín, vẫn chưa cần máy chủ thật.',
  '{3}Còn lúc nào chữ tới tay khách thì phải có máy chủ thật và đồng hồ.', 'Giám khảo đo phần đó, rồi bài thử khói đo lại, qua cả cánh cổng hay gom chữ.'
], 'Three questions, three ways to look',
  bang2(['Question','Where you can see it'],[['What arrived?','TestClient, .post(…).text',m.luc],['Does my code flow?','TestClient, .stream(…)',m.cam,['a',1]],['When, for a guest?','a real server and a clock',m.lam]],{tu:1,chia:[.42,.58],c:62}).replaceAll('font-size="40"','font-size="46"'), 6);

them('khongai', 'Bốn chỗ không ai chấm hộ', [
  'Có những chỗ máy không nhìn tới. {1}Lịch sử kho mã có khoá nào lọt vào không? {2}Nhật ký có chứa mật khẩu hay câu hỏi của khách không?',
  '{3}Đăng nhập với tên không tồn tại {a}có lâu bằng tên có thật không? {4}Chạy lại chương trình chuẩn bị thì dữ liệu cũ có còn đủ không?',
  'Mỗi câu mất năm phút. Rẻ hơn nhiều so với việc nghe khách kể lại.'
], 'Five minutes each, and nobody will remind you',
  [['git-branch','A key in the git history?','git log -p, then search',m.do],['notebook-text','Secrets in the log?','log in with a rare word',m.cam],['timer','Unknown name: same time?','measure 20 of each',m.lam,'a'],['repeat-2','prepare.py twice?','count rows before and after',m.luc]].map(([ic,t,p,c,k],i)=>b(i+1,o2(90+(i%2)*880,240+Math.floor(i/2)*330,860,300,t,p,c,{c:54,cp:46,ic,mk:k}))).join(''), 6);

them('kexau', 'Cửa sau của ban nhạc', [
  'Kẻ xấu đi tìm những thứ bạn lắp cho tiện mình. {1}Một đường đăng nhập dành riêng cho test. {2}Một header tự xưng tên {a}mà máy chủ vẫn tin.',
  '{3}Một công tắc chế độ thử, rồi có hôm ai đó chép luôn biến ấy lên máy chủ thật.',
  'Trong ví dụ của bài, ai xưng là ai thì là người đó. Để học thì tiện. Ra tới ngoài phố thì khỏi cần mật khẩu.'
], 'Things built for our own comfort',
  term(90,225,1740,560,'left behind in main.py',m.do,[{b:1,s:'POST /v1/test/login    «l:# just for the tests»'},'',{b:2,s:'«d#a:X-Person» header still accepted'},'',{b:3,s:'if «d:TESTING»:  overrides switched on'}],{c:58,cach:96}), 7);

them('phong', 'Đồ nghề ở lại phòng tập', [
  '{1}Đồ của test nằm trong tệp test, và tệp test không được đóng vào thùng mang đi. {2}Tệp chính không biết tới chữ test.',
  '{3}Rồi viết thêm một bài test đi đúng đường của kẻ xấu: không vé, chỉ xưng tên. {a}Nó phải nhận mã bốn không một.',
  'Ngày nào đó có người lắp lại cửa sau cho tiện, chiếc đèn này sẽ sáng trước khi kẻ xấu tìm ra.'
], 'Test the back door itself',
  (()=>{const S=sodo();return b(1,o2(90,240,850,200,'Test tools live in tests/','never in the image',m.lam,{c:56,cp:48,ic:'folder'}))+b(2,o2(980,240,850,200,'main.py','does not know the word “test”',m.nau,{c:60,cp:48,ic:'file-code'}))+b(3,S.nut('k',340,690,'X-Person: C01',{ic:'user-x',w:500,h:240,c:52,m:m.do,p:'no ticket',cp:48})+S.nut('a',980,690,'Your app',{ic:'server',w:440,h:240,c:62,m:m.lam})+S.day('k','a',{day:13,m:m.do})+S.nut('r',1600,690,'401',{w:380,h:200,c:90,m:m.luc,mk:'a'})+S.day('a','r',{day:13,m:m.luc}))})(), 7);

them('cty', 'Xanh nhóm nào, cất nhóm đó', [
  'Nhóm Sao Mai làm dự án lớn theo kiểu leo cầu thang. {1}Một nhóm test chuyển xanh, cất ngay một phiên bản. {2}Rồi mới sang nhóm kế.',
  '{3}Lỡ tay làm hỏng thì {a}lùi đúng một bậc, không lăn xuống tận chân cầu thang.',
  'Lỗi từng sửa rồi mà quay lại có tên là tái phát. Nghe như bệnh cúm, và cách phòng cũng giống: tiêm một mũi test.'
], 'One green group, one commit',
  (()=>[1,2,3,4,5].map((n,i)=>{const o=o2(130+i*335,760-i*125,320,150+i*125,'',' ',i<4?m.luc:m.cam,{});const t=so(n,290+i*335,815-i*125,44,i<4?m.luc:m.cam);return b(i<2?1:i<4?2:3,o+t);}).join('')+b(1,T(110,300,'green → commit',{c:58,m:m.luc,a:'start'}))+b(3,md('a',T(110,400,'broken? one step back',{c:54,m:m.cam,a:'start'}))))(), 8);

them('pv', 'Phỏng vấn: test mà khỏi đăng nhập', [
  '“Em test nhanh thế nào khi mọi đường đều cần đăng nhập?”',
  '{1}“Dạ, em {a}thay dependency ngay trong tệp test. Ứng dụng thật không có đường nào dành riêng cho test.”',
  '“Vậy ai kiểm phần đăng nhập thật?”',
  '{2}“Dạ, có vài bài đi đủ đường, lấy vé thật. Và một bài chỉ xưng tên mà không có vé, bài đó phải bị từ chối.”'
], '“How do you test fast when every route needs login?”',
  pvH('drama','Override in the test file, never in the app','“We have a secret login route for tests”'), 8);

them('bt', 'Bảy mươi trên bảy mươi', [
  'Giờ tới phần dài nhất khoá: làm dự án, từng mốc một, nhóm nào xanh thì cất nhóm đó.',
  'Viết ít nhất năm bài test của riêng bạn, và sáu kiểu phá mã của chính mình. Kiểu thứ bảy thì nhờ một người bạn nghĩ giúp.',
  'Đạt khi máy cho đủ bảy mươi, và bài test nào của bạn cũng từng có lần đỏ. Khoảng mười tiếng, chia ra nhiều tối nhé.'
], 'The longest exercise of the course',
  viec('11-project',['70 of 70 from the examiner','5 tests of your own, each was red once','break_it.py: 6 ways, the 7th from a friend'],'coder/viet'), 8);

them('tom', 'Tổng duyệt xong', [
  '{1}Giám khảo nói bản nhạc chạy được. {2}Test của bạn nói chỗ nào vỡ.', '{3}Bài test chưa từng đỏ thì chưa chứng minh gì. {4}Và đừng để cửa sau nào mở.',
  'Dàn nhạc đã chơi trọn chương trình, không khán giả, không áp lực.',
  'Giờ mang nó ra sân khấu thật. Lên đó, thứ gì hay bị quên nhất trong thùng đồ?'
], 'The full rehearsal is over',
  tom4([['ear','Examiner','says it works',m.lam,m.nenLam],['lightbulb','Your tests','say what broke',m.luc,m.nenLuc],['hammer','Red once','or it proves nothing',m.cam,m.nenCam],['door-closed','No back door','test it: 401',m.do,m.nenDo]],'coder/mung','Next: on stage').replaceAll('font-size="38"','font-size="44"'), 8);
