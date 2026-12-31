import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 8.4 — Giới hạn tần suất cơ bản. Số lấy từ: goc/fa-8-4.vi.txt
export const meta={so:'8.4',slug:'08-04-gioi-han-tan-suat',web:'fa-8-4-rate-limit',ten:'Giới hạn tần suất cơ bản',en:'Basic rate limiting',icon:'⏳',moc:'Chia lượt',sau:'8.5 · Tải tệp lên',chuong:CH[8],
bar:[['users','Queue'],['clock','Windows'],['coins','Bucket'],['user','Identity'],['server','Workers'],['database','Shared counts'],['shield','Abuse'],['flag','Practice']],
hoi:['Năm lượt mà sao qua được mười lăm?','Xem có mấy bộ đếm.','Ba tiến trình có thể cùng cấp lượt cho một địa chỉ.'],lienKet:[['Redis','cuongthai.com/courses/redis','cty']]};

them('on', 'Vẫn người ấy', [
  'Khách đứng đầu hàng ở sân bay vừa hỏi cửa lên tàu bay ở đâu, quay đi một bước rồi hỏi lại.',
  'Phía sau còn hai mươi người, còn mình đứng cuối nên đã thuộc cả câu trả lời.',
  'Ứng dụng tra đơn gặp lỗi cũng có thể hỏi dồn như thế.',
  'Mình sẽ chia lượt cho hàng người này và báo cho người phải đợi biết lúc nào nên quay lại.'
], bia('Still first\nin line?','Basic rate limiting',bt('users',1460,350,240,m.nau)+nv('buddy/ngac',1460,945,430)));

them('luot', 'Giữ chỗ cho hàng sau', [
  'Người trực có thể phát cho mỗi khách một thẻ có năm ô, mỗi lần hỏi đánh dấu một ô.',
  '{1}Hết ô thì nhường cho hàng sau đến khi đủ mười giây kể từ câu đầu.',
  '{2}Trong ví dụ tra đơn, mình phát thẻ theo {a}địa chỉ mạng mà ứng dụng nhìn thấy.',
  'Cách đặt mức hỏi theo thời gian ấy gọi là giới hạn tần suất.'
], 'Five turns per client address in ten seconds',
  term(110,235,1700,245,'Tracking',m.lam,[{b:1,s:'window = Window(«v:times=5», seconds=10)'}])+b(1,phan(170,555,1580,155,[1,2,3,4,5].map(i=>[String(i),1,m.luc]),{c:68}))+b(2,md('a',T(960,870,'One card per client address',{c:64,m:m.lam}))), 1);

them('the', 'Ghi thời điểm mở', [
  'Trong mã, mỗi thẻ là một mục trong từ điển, được giữ ngay trong bộ nhớ của tiến trình.',
  'Mình dùng địa chỉ làm khoá để tìm lại thời điểm bắt đầu và số lượt đã dùng.',
  '{1}Khoảng đếm đó gọi là cửa sổ thời gian.',
  '{2}Khi có lượt tới mà cửa sổ cũ đã hết, mình lấy {a}lúc này làm mốc mới rồi đếm lại.'
], 'Each key starts its own window',
  truc(230,520,1420,[[.1,'First hit',m.lam],[.9,'10 s',m.nau]],{c:50})+b(1,mt(372,385,1508,385,'Window for this key',m.lam,{c:58,dy:-65}))+b(2,banner(735,165,'clock','First hit after expiry → new start',m.luc,{mk:'a'})), 1);

them('cho', 'Lời hẹn cho người bị chặn', [
  'Trước khi tra đơn, hàm kiểm tra hỏi xem thẻ còn ô nào không.',
  '{1}Trong lần chạy của bài, lượt thứ sáu và thứ bảy đều nhận lỗi quá nhiều yêu cầu, kèm lời hẹn mười giây.',
  '{2}Vì sao mình làm tròn thời gian chờ {a}lên trên?',
  'Làm tròn xuống thì khách có thể quay lại sớm nửa giây, vừa tới đầu hàng đã được mời đứng chờ tiếp.'
], 'Round the wait up before replying',
  term(110,230,1700,310,'Before track',m.nau,['    if wait:',{b:2,s:'        seconds = str(«v#a:math.ceil(wait)»)'},'        …'])+b(1,phan(150,605,1620,115,Array.from({length:7},(_,i)=>[i<5?'200':'429',1,i<5?m.luc:m.do]))+T(960,865,'Retry-After: 10',{c:66,m:m.do})), 1);

them('dong', 'Cùng thấy còn một ô', [
  'Phiền hơn là hai người trực cùng thấy thẻ còn đúng một ô.',
  '{1}Hàm kiểm tra viết kiểu thông thường chạy trong nhóm luồng, nên hai luồng có thể cùng đọc số bốn trước khi ghi.',
  '{2}Trong ví dụ, hàm bất đồng bộ đọc rồi ghi liền, không nhường lượt ở giữa.',
  'Như thế tránh được cảnh tranh ô trên {a}cùng một vòng lặp.'
], 'Two threads can see the same free space',
  tt([['Thread A','user',m.nau],['Count','list',m.lam],['Thread B','user',TIM]],[[1,2,'Read 4',1,{}],[3,2,'Read 4',1,{}],['ghi',2,'One space left',1,{m:m.do}],['ghi',2,'One loop · no yield',2,{m:m.luc,mk:'a'}]],{c:48}), 2);

them('doan1', 'Hai bên mép', [
  'Giờ chỉ có một người trực, cũng chẳng ai chen ngang.',
  'Mỗi cửa sổ mười giây cho năm lượt.', 'Chín lượt có thể qua trong chưa đầy một giây không, hay chỉ năm, hay phải có hai địa chỉ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Một địa chỉ vẫn qua được chín lượt, vì quãng ngắn ấy có thể vắt qua hai cửa sổ.'
], 'Can nine calls pass in less than a second?',
  cau3(hoiH('timer'),460,['Yes, for one address','Five at most','Only with two addresses'],0,'tutor/nghi'), 2);

them('mep', 'Phóng to đoạn giáp ranh', [
  'Mình hỏi một lần ở mốc không để mở thẻ rồi chờ.',
  '{1}Từ mốc chín phẩy sáu giây đến ngay trước mốc mười, mình dùng nốt bốn lượt.',
  '{2}Đúng mốc mười có thẻ mới, đến giây thứ mười phẩy bốn đã dùng thêm năm lượt.',
  '{3}Lấy mốc cuối trừ mốc đầu của đợt hỏi dồn, bạn thấy {a}cả chín lượt nằm gọn trong tám phần mười giây.'
], 'Four before the reset and five after it',
  T(960,290,'First request at 0.0 s',{c:56})+truc(160,585,1600,[[.1,'9.6 s',m.lam],[.5,'10.0 s',m.nau],[.9,'10.4 s',m.luc]],{c:52})+b(1,[0,1,2,3].map(i=>tron('check',320+i*160,455,58,m.lam)).join(''))+b(2,[0,1,2,3,4].map(i=>tron('check',960+i*160,455,58,m.luc)).join(''))+b(3,md('a',T(960,835,'4 + 5 = 9 calls    ·    10.4 - 9.6 = 0.8 s',{c:65,m:m.nau}))), 2);

them('tich', 'Thẻ tự thêm lượt', [
  'Nếu muốn hàng người tiến đều hơn, mình đổi cách phát lượt.',
  '{1}Thẻ chứa tối đa năm lượt, mỗi câu trừ một lượt, cứ hai giây lại tích thêm được một lượt cho tới khi đầy.',
  'Cách tích lượt này có tên là token bucket.',
  '{2}Để dành cả buổi cũng chỉ có {a}năm lượt sẵn dùng, chứ không đủ hỏi hộ cả sân bay.'
], 'Restore one turn every two seconds',
  term(110,230,1700,350,'Bucket',m.lam,['        if coins < 1:','            …',{b:1,s:'        self.seen[key] = (coins - 1, now)'},'        return 0'])+b(1,T(500,775,'+1 every 2 s',{c:66,m:m.lam}))+b(2,md('a',T(1330,695,'Capacity: 5',{c:54,m:m.luc}))+[0,1,2,3,4].map(i=>tron('check',1010+i*160,835,58,m.luc)).join('')), 3);

them('thu', 'Cùng lịch gõ', [
  'Cùng lịch hỏi trong bài, thẻ tích dần đã đầy lại trước đợt hỏi dồn.',
  '{1}Năm lượt đầu của đợt ấy qua được, {2}bốn lượt cuối thì chưa đủ thời gian tích thêm.',
  'Nếu muốn giảm cảnh dồn người trước cửa, mình chọn cách này.',
  'Còn với hạn mức theo ngày, đặt {a}khoảng đếm theo ngày lại dễ giải thích hơn.'
], 'Replay the same ten requests',
  T(960,270,'0.0 s     then     9.6 s to 10.4 s',{c:58})+T(310,445,'Window',{c:52})+phan(530,355,1240,130,[['10 allowed',10,m.lam]])+T(310,665,'Bucket',{c:52})+phan(530,575,1240,130,[['1 + 5 allowed',6,m.luc,1],['4 wait',4,m.do,2]])+b(2,md('a',T(960,865,'Daily quota? Use a daily window.',{c:55,m:m.nau}))), 3);

them('ai', 'Ai chung một thẻ', [
  'Cả hai cách đều có thể bắt nhầm người đợi nếu mình phát thẻ sai.',
  '{1}Sau khi đăng nhập, thường mình đếm riêng theo mã người dùng, dù một người có thể mở nhiều tài khoản.',
  '{2}Trước đó, mình có thể đếm theo địa chỉ mạng.',
  'Nếu cả trường dùng chung một địa chỉ thì {a}cả trường cũng chia nhau một thẻ.'
], 'Who shares a counter?',
  (()=>{const S=sodo();return S.nut('u',390,560,'Students',{loai:'user',w:500,h:240,c:60})+b(1,S.nut('a',1370,365,'After login',{p:'One card per user ID',w:780,h:235,c:58,cp:50,m:m.luc})+S.day('u','a'))+b(2,S.nut('b',1370,765,'One shared card',{p:'One address before login',w:780,h:235,c:58,cp:50,m:m.do,mk:'a'})+S.day('u','b'))})(), 4);

them('gia', 'Ai ghi địa chỉ', [
  'Khi có máy chuyển tiếp đứng trước, ứng dụng có thể chỉ thấy địa chỉ của máy ấy.',
  'Trong bài thử, máy chuyển tiếp ghi thêm địa chỉ thật vào sau địa chỉ giả do khách tự khai.',
  '{1}Tin mọi máy hoặc lấy mục đầu bên trái đều dẫn tới địa chỉ giả.',
  '{2}Khai rõ máy chuyển tiếp đáng tin, máy chủ sẽ đọc từ phải sang trái và dừng ở {a}địa chỉ đầu tiên ngoài nhóm ấy.'
], 'Start at the trusted end of the list',
  T(960,310,'X-Forwarded-For',{c:68})+phan(160,425,1600,160,[['Caller supplied',1,m.do],['Proxy appended',1,m.luc]],{c:58})+b(1,bt('x',560,720,155,m.do))+b(2,mt(1710,815,1050,815,'First untrusted IP',m.luc,{mk:'a',dy:-78,c:54})), 4);

them('doan2', 'Ba chỗ phát thẻ', [
  'Giờ mình đổi sang bài thử một trăm yêu cầu từ cùng địa chỉ trong một khoảng sáu mươi giây.',
  'Cả ba tiến trình đều nhận ít nhất năm yêu cầu, mỗi nơi đếm riêng và cho năm lượt. Vậy tổng cộng qua năm, mười lăm hay một trăm lượt?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mười lăm, vì cả ba đều nhận đủ lượt và chẳng ai thấy thẻ hai nơi kia đã đầy.'
], 'Three busy workers, five slots each. How many pass?',
  cau3(hoiH('server'),460,['5 requests','15 requests','100 requests'],1,'translator/nghi'), 5);

them('ba', 'Nhìn từng tiến trình', [
  'Mỗi tiến trình phục vụ ấy gọi là một worker.',
  '{1}Mỗi nơi giữ một từ điển trong bộ nhớ riêng, nên cùng một địa chỉ xuất hiện trên ba thẻ.',
  '{2}Ba thẻ nhân năm ô ra {a}mười lăm lượt.',
  'Nếu yêu cầu không chia đều đến mức dùng hết cả ba thẻ, bạn có thể thấy số thấp hơn trong cùng khoảng đếm.'
], 'A local dictionary lives in one process',
  doimay(130,230,1660,270,3,{m:m.lam})+b(1,[0,1,2].map(i=>phan(178+i*553,555,460,100,Array.from({length:5},()=>['',1,m.lam]))).join(''))+b(2,md('a',T(960,845,'3 × 5 = 15 requests',{c:78,m:m.lam}))), 5);

them('chung', 'Cùng ghi một dòng', [
  'Muốn cả ba nhìn cùng một thẻ, mình đưa bộ đếm vào cơ sở dữ liệu chung.',
  '{1}Mình chia số giây trên đồng hồ cho sáu mươi, rồi lấy phần nguyên làm số thứ tự của khoảng đếm.',
  '{2}Ghép địa chỉ với số thứ tự ấy, mình tìm được đúng một dòng trong bảng.',
  'Các mốc đã {a}chia sẵn từ trước khi khách đến.'
], 'Share a row for each key and time slot',
  term(110,225,1700,280,'hits.py',m.lam,[{b:1,s:'    slot = int(«v#a:time.time() // seconds»)'}])+b(1,phan(150,560,1620,110,[['60 s',1,m.lam],['60 s',1,TIM],['60 s',1,m.lam]]))+b(2,banner(755,155,'database','hits    ·    key + slot identify one row',m.luc)), 6);

them('ghi', 'Đếm và lấy kết quả', [
  'Nhưng nếu cả ba cùng đọc một dòng rồi mới tự cộng, mình lại gặp cảnh tranh ô.',
  '{1}Với PostgreSQL, câu lệnh trong bài tạo dòng nếu chưa có, còn nếu đã có thì tăng số đếm.',
  '{2}Chính lệnh đó trả về {a}số mới cho tiến trình quyết định có cho qua hay không.',
  'Lượt vượt mức vẫn được đếm trong ví dụ này.'
], 'One write returns the new count',
  (()=>{const S=sodo();return S.nut('w',375,555,'Worker',{loai:'worker',w:480,h:250,c:62})+S.nut('h',1530,555,'hits',{loai:'db',w:480,h:270,c:66})+b(1,mt(645,480,1260,480,'Insert or add 1',m.lam,{c:51,dy:-55}))+b(2,mt(1260,655,645,655,'New count',m.luc,{c:52,mk:'a',dy:-50})+T(960,855,'Above 5? Reply with 429',{c:56,m:m.do}))})(), 6);

them('so', 'Một trăm lượt thử', [
  'Mình đặt hai lần thử cạnh nhau, mỗi chấm là một yêu cầu.',
  '{1}Với thẻ riêng, mười lăm chấm được qua và tám mươi lăm chấm phải đợi.',
  '{2}Với bộ đếm chung, chỉ {a}năm chấm được qua và chín mươi lăm chấm phải đợi.',
  'Lần này hàng sau không phải nhường thêm mười lượt chỉ vì mình mở thêm chỗ phục vụ.'
], 'The same address, two storage choices',
  T(510,280,'Local memory',{c:58})+T(1410,280,'Shared database',{c:58})+b(1,luoi(270,330,480,[[15,m.luc],[85,m.nhat]])+T(510,905,'15 pass · 85 wait',{c:54,m:m.lam}))+b(2,luoi(1170,330,480,[[5,m.luc],[95,m.nhat]])+md('a',T(1410,905,'5 pass · 95 wait',{c:54,m:m.luc}))), 6);

them('cty', 'Giá của một lần đếm', [
  'Đổi lại, mỗi lần hỏi là một lần ghi, kể cả khi thẻ đã đầy.',
  '{1}Với cửa đăng nhập, nhóm Sao Mai Express có thể chấp nhận chi phí ấy và hẹn việc dọn dòng cũ.',
  '{2}Nếu đường tra cứu nhận hàng nghìn lượt mỗi giây, nhóm cân nhắc chuyển bộ đếm chung sang {a}Redis.',
  'Dùng thư viện có sẵn vẫn phải xem thư viện giữ số đếm ở đâu.'
], 'A shared counter costs a write per attempt',
  (()=>{const S=sodo();return S.nut('q',370,550,'Traffic',{w:490,h:225,ic:'users',c:58})+b(1,S.nut('p',1380,360,'Login',{loai:'db',w:790,h:230,p:'Write and clean up old rows',c:58,cp:48})+S.day('q','p'))+b(2,S.nut('r',1380,765,'Consider Redis',{loai:'cache',w:790,h:240,p:'Thousands of calls per second',c:56,cp:46,mk:'a'})+S.day('q','r'))})(), 6);

them('kexau', 'Đừng khoá nhầm khách', [
  'Có người chẳng cần biết mật khẩu của bạn, chỉ cần hệ thống khoá tên sau năm lần sai.',
  '{1}Cứ mười phút họ lại thử sai một đợt, thế là chủ tài khoản cũng đứng ngoài.',
  '{2}Mình đặt mức thấp cho {a}cặp tên và địa chỉ, rồi đặt mức cao hơn khi đếm riêng từng phần.',
  'Với tên đứng một mình, mình chỉ tăng thời gian chờ.'
], 'A name alone can lock out the owner',
  T(960,280,'One account',{c:60})+b(1,mt(220,470,1680,470,'5 failures    ·    locked for 10 minutes',m.do,{c:54,dy:-65}))+b(2,phan(180,605,1560,130,[['Name + address',1,m.luc,0,'a'],['Name alone',1,m.nau]])+T(570,865,'Strict limit',{c:54,m:m.luc})+T(1350,865,'Slow down',{c:54,m:m.nau})), 7);

them('day', 'Quá nhiều thẻ mới', [
  'Nhưng người ấy có thể đổi tên liên tục để mình cứ phát thêm thẻ mới.',
  '{1}Nếu nhớ hết từng tên, từ điển trong bộ nhớ sẽ lớn mãi.',
  '{2}Trong bài tập, bạn đặt trần số thẻ, dọn những thẻ đã tích đầy lượt rồi mới nhận thêm tên.',
  'Nếu vẫn chật thì người mới tạm dùng {a}một thẻ chung, hơi bất tiện nhưng giữ được lượt của người cũ.'
], 'Limit the number of cards too',
  T(960,310,'Lab    ·    4 entries maximum',{c:62})+b(1,lo(160,400,1600,175,4,4,m.cam,{o:['A','B','C','Shared'],c:58}))+b(2,phan(160,685,1600,155,[['Existing keys',3,m.lam],['New arrivals',1,m.luc,0,'a']],{c:50})), 7);

them('pv', 'Đặt chốt ở đâu', [
  '“Em kiểm mật khẩu xong mới trừ lượt sai được không?”', '{1}“Em sẽ giữ lượt {a}trước khi kiểm, vì nhiều yêu cầu đến cùng lúc đều có thể thấy còn lượt.',
  'Nếu mật khẩu đúng, em hoàn lượt vào đúng thẻ đã trừ, kể cả thẻ chung.”', '{2}Đợi đến khi biết sai mới đếm thì máy đã kiểm hết mật khẩu rồi.'
], '“Why count before checking a password?”',
  pvH('lock','Reserve first, refund on success','“Count after checking”'), 7);

them('bt', 'Thử đồng thời', [
  'Bạn thử viết bộ đếm cho cửa đăng nhập với hai loại thẻ, một cho cặp tên và địa chỉ, một cho địa chỉ.',
  'Gửi ba mươi lượt cùng lúc rồi đếm xem máy thật sự kiểm mấy mật khẩu.',
  'Sau đó đổi địa chỉ, dùng đúng mật khẩu và so với nhiều lần đăng nhập đúng nối tiếp nhau.',
  'Bạn có thấy lượt nào bị mất oan không?'
], 'How many passwords get checked?',
  viec('Watch the password checks',['Build both counters','Send 30 attempts together','Compare sequential successes'],'coder/viet'), 8);

them('tom', 'Một lượt lớn', [
  '{1}Hàng người tiến thế nào phụ thuộc cách cấp lượt và {2}mình phát thẻ cho ai.',
  '{3}Nhiều tiến trình cần chung số đếm nếu muốn giữ chung hạn mức, {4}và chốt chỉ bảo vệ phần việc phía sau.',
  'Với đường khai nhận biểu mẫu, FastAPI tách biểu mẫu trước khi chạy hàm kiểm tần suất.',
  'Một lượt duy nhất mà gửi cả tệp lớn thì mình đặt giới hạn ở đâu?'
], 'What can one turn cost?',
  tom4([['coins','Turns','Window or bucket',m.cam,m.nenCam],['user','Identity','Choose the key',m.lam,m.nenLam],['database','Workers','Share counts',m.luc,m.nenLuc],['shield','Timing','Before the work',m.do,m.nenDo]],'coder/mung','Next: uploads').replaceAll('font-size="38"','font-size="44"'), 8);

