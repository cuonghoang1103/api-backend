import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 12.4 — Lộ lỗi, lộ tài liệu, đếm bằng cách thử. Số lấy từ: goc/fa-12-4.vi.txt (three.py, doors.py, watch.py, try_it.py)
export const meta={so:'12.4',slug:'12-04-lo-loi',web:'fa-12-4-lo-loi',ten:'API của bạn nhíu mày',en:'What your API gives away',icon:'🎭',moc:'Gương mặt',sau:'12.5 · Thám tử tới nhà',chuong:CH[12],
bar:[['meh','The face'],['message-square-warning','Error texts'],['map','The map'],['door-open','Hidden doors'],['timer','The pause'],['hash','Counting'],['user-x','He collects'],['flag','Practice']],
hoi:['Hai câu trả lời giống hệt nhau, sao vẫn biết ai có tài khoản?','Câu nào về nhanh hơn?','Vậy phải làm bằng nhau cái gì?'],lienKet:[['Observability','cuongthai.com/courses/observability-monitoring','sovuviec'],['Web Security','cuongthai.com/courses/web-security','kexau']]};

them('on', 'Người đọc được ý nghĩ', [
  '“Anh đang nghĩ tới lá cơ.” “Trời ơi, sao ông biết?” “Lúc tôi nói chữ cơ, anh nhíu mày.”',
  'Ông đọc ý nghĩ trên sân khấu chẳng có phép nào hết. Ông nhìn mặt, nghe hơi thở, và đếm xem ai ngập ngừng.',
  'API của bạn cũng có một gương mặt như thế. Bài này bạn ngồi hàng đầu, nhìn nó thật kỹ, trước khi người khác nhìn.'
], bia('It frowned.\nNow he knows','What your API gives away',bt('drama',1420,370,320,m.nau)+bt('heart',1690,340,150,m.do)+nv('tutor/ngac',1450,945,370)));

them('doan1', 'Một dòng báo lỗi', [
  'Có chuyện hỏng lúc đăng ký.', 'Một bạn lập trình viên tốt bụng chuyển nguyên lời của lỗi ra ngoài, để bộ phận hỗ trợ còn giúp được. Đúng một dòng.',
  'Trong ứng dụng có năm điều bí mật. Dòng ấy kể mấy điều?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Ba. Tên bảng, tên cột, và số điện thoại của một người khác.'
], 'We send the error text out. How many of 5 secrets?',
  cau3(hoiH('message-square-warning'),460,['None, it is only one line','One','Three'],2,'cuongmini/nghi'), 2);

them('baloi', 'Cùng một lỗi, ba gương mặt', [
  'Đặt ba cách cạnh nhau. {1}Chuyển nguyên lời của lỗi: ba bí mật.',
  '{2}Bật chế độ gỡ lỗi, chỉ tới thứ Hai thôi: cả một trang dài, {a}đủ năm bí mật, có luôn dòng mã của bạn.',
  '{3}Chỉ đưa ra một con số vụ việc: không bí mật nào.',
  'Cái chế độ chỉ tới thứ Hai ấy có tật hay quên. Có nơi nó sống qua mấy cái Tết.'
], 'One failure, three answers',
  bang2(['What goes out','Length','Secrets'],[['the text of the error','one line','3 of 5',m.cam],['debug=True','a whole page','5 of 5',m.do,['a',2]],['a case number','one line','0',m.luc]],{tu:1,chia:[.46,.3,.24],c:60}).replaceAll('font-size="40"','font-size="46"'), 2);

them('sovuviec', 'Con số ra ngoài, chuyện ở nhà', [
  'Cách của bài về lỗi vẫn đúng. {1}Khách nhận một câu xin lỗi và một con số vụ việc.',
  '{2}Toàn bộ câu chuyện, tên bảng, dòng mã, dấu vết, {a}nằm trong nhật ký, bên cạnh đúng con số ấy.',
  '{3}Khách đọc số cho bộ phận hỗ trợ, tìm một phát ra liền. Người đọc ý nghĩ ngồi hàng đầu thì chỉ thấy một gương mặt lịch sự.'
], 'The story stays in, the number goes out',
  (()=>{const S=sodo();return S.nut('e',330,540,'It broke',{ic:'zap',w:420,h:260,c:64,m:m.do})+b(1,S.nut('g',1290,330,'“Sorry, case 7f3a”',{ic:'user',w:880,h:240,c:62,m:m.luc,p:'for the guest',cp:48})+S.day('e','g',{day:13,m:m.luc}))+b(2,S.nut('l',1290,740,'7f3a: the whole story',{ic:'notebook-text',w:880,h:240,c:60,m:m.lam,p:'in your log',cp:48,mk:'a'})+S.day('e','l',{day:13,m:m.lam}))+b(3,ten(1290,460,1290,612,{m:m.nau,day:11})+T(1330,540,'search',{c:50,a:'start',giua:true,m:m.nau}))})(), 2);

them('nhonho', 'Những cái nhíu mày nhỏ', [
  'Còn mấy câu nghe vô hại lắm. {1}Mật khẩu không được dài quá bảy mươi hai ký tự: người trong nghề nghe là biết bạn băm bằng cách nào.',
  '{2}Thư này đã có người dùng: {a}vừa mách ai là khách hàng của bạn.',
  'Viết câu báo lỗi thì đọc to lên một lần bằng giọng ông đọc ý nghĩ. Ông ấy gật gù là phải sửa.'
], 'Small sentences also talk',
  b(1,o2(110,260,1700,260,'“At most 72 characters, please”','tells which password hash you use',m.cam,{c:66,cp:54,ic:'lock'}))+b(2,o2(110,590,1700,260,'“This email is already taken”','tells who your customers are',m.do,{c:66,cp:54,ic:'mail',mk:'a'})), 2);

them('bando', 'Tấm bản đồ để trên bàn', [
  'Trang tài liệu tự sinh là tấm bản đồ của căn nhà. Có bản đồ chưa phải là lỗ hổng, cửa tốt thì ai biết chỗ cũng không vào được.',
  '{1}Nó nguy hiểm khi có cửa bị quên.', 'Bài chữ có một công cụ đi gõ từng cánh cửa, tay không cầm vé, {2}và {a}nó hỏi thẳng ứng dụng, không hỏi bản đồ.',
  'Vì bản đồ thì có người đã lấy cục tẩy xoá bớt.'
], 'Knock on every door, without a ticket',
  term(90,225,1740,620,'uv run doors.py house',m.lam,[{b:1,s:'GET   /health/live          200  OPEN'},{b:1,s:'GET   /v2/parcels           «x:401»'},{b:1,s:'GET   /v2/parcels/{code}    «x:401»'},{b:2,s:'POST  /internal/export      «d:200  OPEN»'},{b:2,s:'                            «v#a:not on the map»'},{b:2,s:'GET   /v1/parcels/{code}    «d:200  OPEN»'}],{c:58,cach:90}), 3);

them('buctuong', 'Xoá khỏi bản đồ, còn trên tường', [
  'Hai cánh cửa mở toang mà không có trong bản đồ. {1}Một dòng cấu hình đã xoá chúng khỏi tài liệu, {2}{a}nhưng trên tường thì cửa vẫn còn đó.',
  '{3}Một trong hai là phiên bản cũ. Thấy có phiên bản hai, việc đầu tiên ai tò mò cũng làm là thử phiên bản một.',
  'Bản cũ phải có ngày nghỉ hưu, và tới ngày thì gỡ thật. Làm tiệc chia tay cũng được, miễn là gỡ.'
], 'include_in_schema=False hides, it does not lock',
  (()=>{const S=sodo();return b(1,o2(90,240,830,560,'','',m.lam,{})+T(505,320,'The map',{c:62,m:m.lam})+T(505,460,'/health/live',{c:54})+T(505,560,'/v2/parcels',{c:54})+T(505,660,'/v2/parcels/{code}',{c:54}))+b(2,o2(1000,240,830,560,'','',m.nau,{})+md('a',T(1415,320,'The wall',{c:62,m:m.nau}))+T(1415,420,'/health/live',{c:50})+T(1415,500,'/v2/parcels',{c:50})+T(1415,580,'/v2/parcels/{code}',{c:50}))+b(3,T(1415,670,'/v1/parcels/{code}',{c:54,m:m.do})+T(1415,750,'/internal/export',{c:54,m:m.do}))+T(960,890,'doors.py runs in your tests, with a list of open doors',{c:52})})(), 4);

them('modocs', 'Có nên mở tài liệu', [
  'Vậy có nên để trang tài liệu ra ngoài? {1}API làm cho người ngoài dùng thì nên, đó là tủ kính bày hàng.',
  '{2}API chỉ phục vụ app của chính bạn thì tắt khi ra khỏi máy mình, {a}tắt đủ cả ba đường dẫn.',
  'Tắt rồi thì bớt khách tò mò đi ngang. Nhưng tủ kính hay rèm che thì cũng không phải ổ khoá.'
], 'A shop window, or a closed curtain',
  b(1,o2(90,240,1740,210,'Others build on your API','keep /docs open, it is your shop window',m.luc,{c:62,cp:52,ic:'store'}))+b(2,term(90,520,1740,330,'only your own app uses it',m.lam,['FastAPI(«v#a:docs_url=None, redoc_url=None,»','        «v:openapi_url=None»)'],{c:60,cach:96})), 4);

them('doan2', 'Bốn chữ cái và cái đồng hồ', [
  'Đăng nhập sai thì ai cũng nhận đúng một câu: tên hoặc mật khẩu không đúng. Giống nhau từng dấu chấm.',
  'Bạn thử hai cái tên với mật khẩu bừa.', 'Tên thứ nhất về sau một phần nghìn giây, tên thứ hai sau hai mươi sáu phần nghìn giây. Bạn biết được gì?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tên thứ hai có tài khoản thật. Máy chủ chịu khó kiểm mật khẩu cho người đó, nên mới lâu.'
], 'Same answer. C03: 1 ms, C04: 26 ms',
  cau3(hoiH('timer'),460,['Nothing, the answers are equal','C04 has an account','C03 has an account'],1,'buddy/nghi'), 5);

them('ngapngung', 'Cái ngập ngừng khai tên', [
  'Bài chữ đo mười cái tên, chín vòng, trên máy của họ. {1}Sáu cái tên về trong khoảng một phần nghìn giây.',
  '{2}Bốn cái tên về sau hai mươi mấy phần nghìn giây, {a}và đó đúng là bốn khách hàng có thật.',
  'Cánh cửa vừa đọc danh sách khách mà không hé răng nửa lời. Ông đọc ý nghĩ chỉ cần thêm một cái đồng hồ.'
], 'The slow four are the real four',
  (()=>{const D=['01','02','03','04','05','06','07','08','09','10'],R=['01','04','05','09'];return b(1,cdung(D.map(d=>['C'+d,R.includes(d)?0.0001:1,m.nau]),{x:130,y:800,w:1660,h:450,max:27,c:50,cn:50,sf:v=>v>=1?'1':''}))+b(2,md('a',cdung(D.map(d=>['',R.includes(d)?26:0.0001,m.do]),{x:130,y:800,w:1660,h:450,max:27,c:54,cn:10,sf:v=>v>=1?'26':''})))+T(960,930,'about this many ms, on the lesson’s laptop',{c:50})})(), 5);

them('bangnhau', 'Làm một lượng việc như nhau', [
  'Chữa sao đây? {1}Tên không có thì vẫn kiểm mật khẩu, với một chuỗi băm của người không tồn tại.',
  '{2}Giờ mười cái tên đều mất hai mươi sáu tới hai mươi bảy phần nghìn giây. {a}Ai cũng chậm như nhau là chẳng ai lộ.',
  'Diễn viên giỏi không cố giấu cái nhíu mày. Họ nhíu mày đều cho mọi câu.'
], 'Do the same work for everybody',
  b(1,term(90,235,1740,310,'passwords.py',m.luc,['kept = ACCOUNTS.get(name)','fits = hasher.verify(password, kept «v:or NOBODY»)','return fits «x:and kept is not None»'],{c:58,cach:84}))+b(2,md('a',cdung(['C01','C02','C03','C04','C05','C06'].map(d=>[d,26,m.luc]),{x:130,y:880,w:1100,h:210,max:27,c:48,cn:48}))+T(1560,740,'26 to 27 ms',{c:64,m:m.luc,giua:true})+T(1560,830,'for all ten',{c:52,giua:true})), 5);

them('khonggiup', 'Thứ giúp và thứ không', [
  'Có người nghĩ: cho máy chủ ngủ một khoảng ngẫu nhiên. {1}Không giúp được, đo nhiều lần rồi lấy số giữa là nhiễu bay hết.',
  '{2}Giúp thật: hai đường làm việc như nhau, và {a}một giới hạn để không ai có nổi hai trăm vòng đo.',
  '{3}Còn khi chính bạn so một thứ bí mật, dùng hàm so sánh đi hết chuỗi, đừng dùng hai dấu bằng, vì nó dừng ngay ở chữ sai đầu tiên.'
], 'Noise can be averaged away, equal work cannot',
  b(1,o2(90,240,1740,190,'sleep(random)','many rounds, and it is gone',m.do,{c:64,cp:52,ic:'x'}))+b(2,o2(90,460,1740,190,'Equal work + a rate limit','nobody gets 200 rounds',m.luc,{c:64,cp:52,ic:'check',mk:'a'}))+b(3,term(90,690,1740,220,'comparing two secrets',m.lam,['«d:a == b»     «x:secrets.compare_digest(a, b)»'],{c:62})), 5);

them('mottramchin', 'Đếm đơn của tiệm bạn', [
  'Đối thủ không cần tấn công gì cả. {1}Thứ Hai họ gửi một đơn, nhận mã số hai nghìn không trăm lẻ một.',
  '{2}Thứ Sáu họ gửi thêm một đơn, nhận số hai nghìn một trăm hai mươi.', '{3}Trừ hai số cho nhau, {a}họ biết tuần này bạn có một trăm mười chín đơn.',
  'Mất hai lần tiền cước, được cả sổ doanh thu. Nên mã đưa ra ngoài phải ngẫu nhiên, số chạy thì để trong nhà.'
], 'Two parcels, one subtraction',
  (()=>{const X=200,W=1500;return truc(X,560,W,[],{})+b(1,o2(200,300,460,190,'SM-2001','Monday',m.lam,{c:64,cp:50}))+b(2,o2(1240,300,460,190,'SM-2120','Friday',m.lam,{c:64,cp:50}))+b(3,md('a',T(950,420,'119',{c:120,m:m.do}))+T(950,500,'parcels this week',{c:50,m:m.do}))+o2(330,690,1240,180,'outside: a random code   ·   inside: the number','',m.luc,{c:52})})(), 6);

them('bonso', 'Mười nghìn cánh cửa nhỏ', [
  'Mã nhận hàng có bốn chữ số, nghe cũng kín. {1}Chỉ có mười nghìn khả năng. {2}Mỗi giây thử năm mươi mã thì {a}hơn ba phút là hết sạch.',
  '{3}Khoá người gọi thì không ăn thua, hắn có nhiều địa chỉ. Khoá đơn hàng: sai năm lần là phải tới quầy.',
  'Khoá đúng cái đang bị thử, đừng rượt theo người thử. Rượt theo thì mệt, mà hắn có xe.'
], '10,000 codes, 50 tries a second',
  b(1,so('4',300,360,100,m.lam)+T(300,530,'digits',{c:54})+T(760,385,'10,000 codes',{c:84,m:m.lam}))+b(2,dongho(1440,430,180,.06,'3+ min',m.do,{c:56,p:'and all are tried',cp:46,mk:'a'}))+b(3,o2(110,720,820,190,'Lock the caller?','he has many addresses',m.do,{c:58,cp:50,ic:'x'})+o2(990,720,820,190,'Lock the parcel','after 5 wrong codes',m.luc,{c:58,cp:50,ic:'lock'})), 6);

them('quenmk', 'Ô quên mật khẩu', [
  'Ô quên mật khẩu cũng hay kể chuyện. {1}Gõ thư nào vào nó cũng đáp có hay không, {2}thế là {a}gõ cả danh sách sẽ biết ai là khách.',
  '{3}Câu trả lời đúng luôn như nhau: nếu có tài khoản thì thư đang được gửi. Và gửi thư ở việc nền, để thời gian cũng như nhau.',
  'Câu ấy hơi lửng lơ. Nhưng lửng lơ ở đây là một phép lịch sự.'
], 'One sentence for everybody',
  tt([['Guest','user',m.nau],['Your API','server',m.lam],['Worker','cog',m.cam]],[[1,2,'an@…, forgot',1],[2,1,'“no such account”',2,{tra:1,m:m.do,mk:'a'}],[1,2,'an@…, forgot',3],[2,1,'“if it exists, mail comes”',3,{tra:1,m:m.luc}],[2,3,'maybe one mail',3,{m:m.cam}]],{c:44,bw:440}), 6);

them('cty', 'Mã trạng thái quá thật thà', [
  '“Sách bảo thư đã tồn tại thì trả bốn không chín mà?” Đúng sách. Và nó mách cho cả thế giới ai là khách của bạn.',
  '{1}Ở một tiệm bán hàng thì thường chấp nhận được. {2}Ở phòng khám hay trang tìm bạn {a}thì không bao giờ.',
  'Nhóm Sao Mai ghi quyết định này vào nửa trang giấy, vì đây là chuyện của con người, không phải chuyện của sách dạy viết API.'
], '409 “already exists”: who gets hurt?',
  b(1,o2(110,270,820,460,'A shop','usually fine',m.luc,{c:76,cp:58,ic:'store'}))+b(2,o2(990,270,820,460,'A clinic','never',m.do,{c:76,cp:58,ic:'stethoscope',mk:'a'}))+T(960,860,'a decision about people, so write it down',{c:58}), 6);

them('kexau', 'Hắn chỉ đi nhặt', [
  'Kẻ xấu loại này không phá cửa, hắn đi nhặt. {1}Số phiên bản trong header.', '{2}Tên bảng từ một câu báo lỗi. {3}Tên trường từ bản đồ. {4}{a}Bốn mươi khách có thật nhờ chiếc đồng hồ.',
  'Không món nào làm chuông kêu. Gom đủ rồi hắn mới chọn cách, và trúng ngay lần đầu.',
  'Trong nhật ký, bạn chỉ thấy đúng một yêu cầu lạ. Thám tử gọi đó là quá muộn.'
], 'Four small things in one bag',
  (()=>{const S=sodo();return S.nut('z',1500,560,'The plan',{ic:'crosshair',w:480,h:330,c:68,m:m.do,p:'works first time',cp:46})+[['a version number',m.nau],['a table name',m.cam],['field names',m.lam],['40 real customers',m.do]].map(([t,c],i)=>b(i+1,S.nut('n'+i,480,310+i*170,t,{w:760,h:140,c:58,m:c,mk:i===3?'a':undefined})+S.day('n'+i,'z',{day:10,m:c}))).join('')})(), 7);

them('phong', 'Dọn từng bậc thang', [
  'Coi mỗi chuyện nhỏ là một bậc thang, và dọn từng bậc. {1}Tắt header khoe phiên bản.', '{2}Câu báo lỗi lấy từ danh sách của bạn. {3}Cửa nào mở phải có tên trong bản kê.',
  '{4}Rồi đếm mã từ chối {a}theo từng người gọi. Khách bình thường ngày xấu trời có ba cái, người đi nhặt có hàng nghìn.',
  'Hắn im lặng thật, nhưng cái bao của hắn kêu leng keng.'
], 'Remove the steps, and count the knocks',
  [['eye-off','uvicorn --no-server-header',m.lam],['list','Error texts from your own list',m.nau],['door-closed','A list of doors that may be open',m.cam],['chart-column','Count 401, 404, 422 for each caller',m.luc,'a']].map(([ic,t,c,k],i)=>b(i+1,o2(150,235+i*172,1620,152,t,'',c,{c:60,ic,mk:k}))).join(''), 7);

them('pv', 'Phỏng vấn: biết ai có tài khoản', [
  '“Trang đăng nhập luôn trả cùng một câu. Vậy đã kín chưa?”',
  '{1}“Dạ chưa ạ. Em đo thời gian: {a}nếu tên có thật thì chậm hơn, vì máy phải băm mật khẩu. Em sẽ băm cho cả tên không có.”',
  '“Thêm một khoảng nghỉ ngẫu nhiên thì sao?”',
  '{2}“Dạ, đo nhiều lần rồi lấy số giữa là nó biến mất. Em làm hai đường bằng việc nhau và giới hạn số lần thử.”'
], '“Same message for every wrong login. Enough?”',
  pvH('timer','Same work as well, plus a rate limit','“Yes, the text is identical”'), 8);

them('bt', 'Đổi bên: bạn cầm đồng hồ', [
  'Lần này bạn là ông đọc ý nghĩ, trên cánh cửa giả lập của bài. Hàm nhận danh sách tên, được hỏi mỗi tên tối đa bốn mươi lần.',
  'Mạng thì nhiễu, thỉnh thoảng nấc một cái tới nửa giây. Số trung bình hỏng vì mấy cái nấc đó, bạn thử nghĩ xem số nào không hỏng.',
  'Xong thì quay đồng hồ về phía dự án của mình. Mong là nó mặt lạnh như tiền.'
], 'Find the real names behind the noise',
  viec('guess.py',['who_exists(ask, names) → list','At most 40 questions per name','Then: doors.py on your own project'],'coder/viet'), 8);

them('tom', 'Gương mặt không kể gì', [
  '{1}Chuyện vào nhật ký, con số ra ngoài. {2}Xoá khỏi bản đồ chưa phải xoá khỏi tường. {3}Thời gian cũng biết nói. {4}Số chạy thì để trong nhà.',
  'Bạn đã biết đủ trò: hộp hai đáy, tấm thẻ, kiện hàng, gương mặt.',
  'Giờ mời một thám tử thật tới nhà, cho anh ta chín mươi phút và một tờ giấy phép. Bạn ngồi im bên cạnh, tay cầm bút. Chịu nổi không?'
], 'A calm face tells nothing',
  tom4([['notebook-text','Story inside','number outside',m.lam,m.nenLam],['door-open','Map ≠ wall','remove old doors',m.cam,m.nenCam],['timer','Equal work','for every name',m.luc,m.nenLuc],['hash','Random codes','outside',m.do,m.nenDo]],'coder/mung','Next: the lab').replaceAll('font-size="38"','font-size="44"'), 8);
