import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 6.1 — Khay ủ vẫn chiếm chỗ. Số lấy từ: goc/fa-6-1.vi.txt, watch, order và rush.
export const meta = { so:'6.1', slug:'06-01-background-tasks', web:'fa-6-1-background-tasks', ten:'BackgroundTasks có sẵn của FastAPI', en:'BackgroundTasks built into FastAPI', icon:'🥐', moc:'Việc nền', sau:'6.2 · Khi nào cần hàng đợi thật', chuong:CH[6],
 bar:[['croissant','Bakery'],['mail','Send later'],['list','Task order'],['database','Sessions'],['users','Shared threads'],['shield','Limits'],['messages-square','Interview'],['flag','Try it']],
 hoi:['Khách đã nhận phản hồi thì thư đã tới chưa?','Chưa biết, việc gửi thư chỉ bắt đầu sau khi phản hồi đi.','Đếm thư riêng và thử cả lúc máy bận.'], lienKet:[['Background Jobs','cuongthai.com/courses/background-jobs','cty']] };
const chu=(x,y,t,mau=m.xam,c=60)=>T(x,y,t,{m:mau,c,giua:true});
const bot=(x,y,k)=>'<g data-hinh="1" transform="translate('+x+' '+y+') scale('+k+')"><path d="M-166 0 Q-148 -141 -42 -114 Q88 -167 162 0Z" fill="#ffdf9e" stroke="#b85a2b" stroke-width="9"/><path d="M-190 0H190L140 96H-140Z" fill="#e5eff9" stroke="#336791" stroke-linejoin="round" stroke-width="12"/><path d="M-84 -55l12 -9M10 -82l12 6M74 -37l14 -9" stroke="#b85a2b" stroke-width="10" stroke-linecap="round"/></g>';

them('on', 'Ổ bánh đã gói', [
  '“Bánh của em gói xong rồi mà sao còn phải đợi bột nở ạ?”',
  'Bạn bán hàng nhìn cái túi trên tay mình, rồi nhìn khay bột vừa đem ủ cho mẻ kế tiếp.',
  'Ừ nhỉ, khách đâu có mua mẻ kế tiếp!',
  'Mình sẽ thử trả lời khách trước, rồi xem vì sao trong lúc bột nở, người đến sau vẫn có thể phải chờ.'],
  bia('While the\ndough rises','BackgroundTasks in FastAPI',bot(1450,380,1.1)+nv('buddy/ngac',1450,950,425)));

them('khay', 'Mặt bàn dùng chung', [
  'Mình đưa túi bánh qua quầy rồi mới đặt khay bột lên bàn để ủ.',
  '{1}Trong lúc bột nở mình vẫn bán được bánh, miễn là còn chỗ để gói.',
  '{2}Bạn nhìn phần mặt bàn {a}bị khay che đi nhé.',
  'Chỉ cần thêm vài khay như vậy là mình phải cầm ổ bánh tiếp theo trên tay mà tìm chỗ đặt.'],
  'The customer leaves but the tray stays', bt('shopping-bag',350,410,220,m.luc)+chu(350,650,'Bag handed over',m.luc,52)+b(1,bot(1300,470,1.5)+bt('croissant',815,505,190,m.cam)+hop(650,620,1110,46,{n:m.nau}))+b(2,phan(650,755,1110,130,[['Wrap',1,m.lam],['Tray in use',2,m.nau,0,'a']])), 1);

them('don', 'Ai cần tin gì', [
  'Tại Sao Mai Express, tài xế bấm xác nhận vừa giao hàng cho người nhận.',
  '{1}Ứng dụng cần báo cho tài xế biết đã ghi nhận đơn, còn tiệm gửi hàng muốn nhận thêm một lá thư.',
  '{2}Nếu chờ gửi xong thư mới trả lời thì {a}tài xế phải đợi cùng.',
  'Trong lab, mình dùng một hộp thư giả để đo xem phải đợi bao lâu.'],
  'The driver only needs a delivery confirmation', tt([['Driver','smartphone',m.lam],['API','server',m.nau],['Shop','store',m.luc]],[[1,2,'Delivered',0,{}],[2,3,'Send email',1,{}],[3,2,'Done',2,{tra:1}],[2,1,'Driver gets 200',2,{m:m.luc,tra:1,mk:'a'}]],{c:52}), 1);

them('cho', 'Đo ngay tại quầy', [
  'Đây là cách viết rất dễ nghĩ tới khi mình mới học Python.',
  'Hàm xử lý nhận mã đơn rồi {a}gọi ngay hàm gửi thư với địa chỉ tiệm và nội dung báo hàng đã đến.',
  '{1}Máy thử đo được hơn một giây mới có câu trả lời thành công.',
  'Mở hộp thư ngay lúc ấy thì đã thấy lá thư vừa gửi nằm bên trong.'],
  'An inline call keeps the driver waiting', term(110,235,1700,370,'main.py',m.lam,['@app.post("/now/{code}")','def now(code: str):','    «v#a:send»(SHOP, f"{code} has arrived")','    …'],{c:55})+b(1,bt('timer',270,780,155,m.cam)+chu(670,780,'200 in 1.07 s',m.nau,70)+bt('mail',1200,780,145,m.luc)+chu(1510,780,'1 new letter',m.luc)), 2);

them('hen', 'Ghi tên thay vì gọi', [
  'Mình muốn ghi việc cần làm lên một danh sách riêng cho yêu cầu này.',
  'Danh sách mà FastAPI đưa cho mình có tên là BackgroundTasks.',
  '{1}Khi thêm việc, mình đưa {a}chính hàm cần chạy, rồi mới đưa lần lượt các giá trị cho hàm ấy.',
  'Nếu tiện tay thêm ngoặc để gọi hàm ngay thì thư lại được gửi trong lúc tài xế còn đứng đợi.'],
  'Save the function for later', (()=>{const S=sodo();return S.nut('r',380,440,'Request',{ic:'smartphone',w:510,h:260,c:60})+S.nut('t',1500,440,'BackgroundTasks',{ic:'list',w:620,h:260,c:54,m:m.lam})+b(1,S.day('r','t',{t:'Add task',c:50})+term(125,665,1670,250,'main.py · later',m.lam,['    tasks.add_task(«v#a:send», SHOP,','                   f"{code} has arrived")'],{c:49}));})(), 2);

them('doan1', 'Đếm thư mới', [
  'Giờ mình gửi lại cùng mã đơn qua đường có danh sách việc nền và chỉ đếm số thư mới.',
  'Lúc nhận phản hồi, mình thấy thêm một thư, chưa thêm thư nào, hay có hai thư mới vì gọi lại cùng mã?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Trong lab, số thư mới là không.',
  'Lá thư bạn thấy sẵn trong hộp thuộc lần đo trước nên mình phải trừ đi.'],
  'What changes at the instant of the second reply?', cau3(hoiH('mail'),460,['One new letter','No new letters yet','Two new letters'],1,'tutor/nghi'), 2);

them('dem', 'Hai lần nhìn hộp thư', [
  'Đồng hồ chỉ hiện hai chữ số sau dấu phẩy nên nhìn qua cứ tưởng máy trả lời tức thì.',
  '{1}Đến khi đợi thêm một giây rưỡi rồi đếm lại, mình thấy {a}tổng cộng hai lá thư.',
  'Việc gửi vẫn tốn thời gian như trước.',
  'Chỉ khác là lần này mình đã cho tài xế đi trước khi bắt đầu gửi.'],
  'The second letter arrives after the reply', truc(300,580,1350,[[0,'200 · 0.00 s',m.lam],[1,'+1.5 s',m.luc]],{c:55})+bt('mail',300,400,170,m.lam)+chu(350,815,'1 in all',m.lam)+b(1,bt('mail',1460,400,170,m.lam)+bt('mail',1660,400,170,m.luc)+md('a',chu(1550,815,'2 in all',m.luc,76))), 2);

them('ba', 'Một danh sách', [
  'Một lần trả lời cũng có thể kèm nhiều việc, giống như sau khi đưa túi bánh mình còn phải đặt từng khay lên bàn.',
  '{1}Trong ví dụ này mình lần lượt ghi tên ba việc, rồi đánh dấu đã đi qua hàm xử lý.',
  '{2}Sau khi gửi phản hồi, thư viện bên dưới FastAPI là Starlette mới chạy lần lượt từng việc.',
  'Bạn để ý {a}thứ tự ghi tên vì lát nữa mình sẽ cố tình làm hỏng việc ở giữa.'],
  'One response can carry several tasks', term(100,230,1720,420,'order.py',m.lam,['def plan(tasks: BackgroundTasks) -> None:',{b:1,s:'    …'},{b:1,s:'        tasks.add_task(task, name)'},{b:1,s:'    seen.append("route")'}])+b(2,phan(150,740,1620,150,[['First',1,m.lam,0,'a'],['Second',1,m.cam],['Third',1,TIM]])), 3);

them('loi', 'Vết dừng ở giữa', [
  'Mỗi việc vừa bắt đầu đều ghi tên mình lại, kể cả việc sắp hỏng.',
  '{1}Đến tên thứ hai, mình cho hàm báo lỗi địa chỉ rồi để lỗi ấy thoát ra ngoài.',
  '{2}Bạn tìm thử tên thứ ba trong kết quả xem, {a}không có đâu.',
  'Danh sách dừng ngay tại lỗi và cũng chẳng có ai tự quay lại thử lần nữa.'],
  'An uncaught ValueError stops this list', term(110,240,1700,395,'task',m.nau,['def task(name: str):','    seen.append(name)',{b:1,s:'    if name == "second":'},{b:1,s:'        «d:raise ValueError("no such address")»'}])+b(2,tron('check',235,785,70,m.luc)+chu(455,785,'First')+tron('x',790,785,70,m.do)+chu(1030,785,'Second')+md('a',chu(1510,785,'Third skipped',m.do))), 3);

them('phanhoi', 'Lỗi đến muộn', [
  'Có lẽ bạn đang chờ điện thoại hiện thông báo gửi thư thất bại.',
  '{1}Nhưng lúc hàm gửi báo lỗi, câu trả lời thành công đã đi mất rồi.',
  '{2}Trong phép thử này, bên gọi vẫn thấy {a}mã thành công, còn mình phải lần theo dấu vết phía máy chủ.',
  'Khách đã xách bánh về, mình có gọi với theo cũng khó sửa được chữ trên tờ hoá đơn.'],
  'The driver still sees success', tt([['Driver','smartphone',m.lam],['API','server',m.nau],['Tasks','list',TIM]],[[1,2,'Delivery',0,{}],[2,1,'200 OK',1,{tra:1,m:m.luc,mk:'a'}],[2,3,'Start list',1,{}],['ghi',3,'Second fails',2,{m:m.do}]],{c:54}), 3);

them('phien', 'Khi nào trả kết nối', [
  'Trong lab, mình dùng hai dấu mở và đóng để mô phỏng một phiên làm việc với cơ sở dữ liệu.',
  '{1}Với cách khai báo mặc định, mình thấy dấu đóng phiên sau cả tên việc thứ hai.',
  '{2}Khi thu hẹp thời gian dùng phiên vào riêng hàm xử lý, dấu đóng chuyển lên {a}trước việc đầu tiên.',
  'Lúc ấy việc nền còn trông cậy được vào phiên cũ không?'],
  'Cleanup can move ahead of the first task', chu(960,285,'Simulated session lifetime',m.lam)+b(1,chu(345,430,'Default')+phan(620,350,1150,165,[['Route',1,m.lam],['First',1,m.cam],['Second',1,m.nau],['Close',1,m.luc]]))+b(2,chu(345,740,'Function')+phan(620,660,1150,165,[['Route',1,m.lam],['Close',1,m.luc,0,'a'],['First',1,m.cam],['Second',1,m.nau]])), 4);

them('gia', 'Chỉ mang theo mã', [
  'Dùng chung phiên nghe tiện đấy, nhưng đóng phiên sớm có thể khiến việc nền không đọc thêm được dữ liệu đơn hàng.',
  '{1}Mình lấy sẵn {a}mã đơn và địa chỉ nhận thư khi phiên còn dùng được.',
  '{2}Nếu lúc gửi cần tra thêm thì việc nền tự mở phiên riêng.',
  'Muốn trả kết nối cũ trước khi gửi thư, mình vẫn phải cho đóng phiên ngay khi hàm xử lý xong.'],
  'Pass values the task can use on its own', (()=>{const S=sodo();return S.nut('r',360,460,'Route',{ic:'code',w:455,h:260,c:66})+b(1,S.nut('t',1510,460,'Email task',{w:525,h:260,c:62,ic:'mail',m:m.lam})+S.day('r','t',{t:'Code + address',mk:'a',c:52}))+b(2,S.nut('d',1510,825,'Own session',{loai:'db',w:525,h:205,c:53})+S.day('t','d')+chu(620,820,'Close the old session early',m.luc));})(), 4);

them('doan2', 'Một lời chào', [
  'Trong lab, tám mươi lượt báo giao hàng đều đã nhận phản hồi, chậm nhất cũng chỉ bốn mươi phần nghìn giây.',
  'Mình hỏi tiếp một câu chào chẳng cần gửi thư, bạn đoán câu chào về ngay, mất một giây hay gần hai giây?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Gần hai giây đấy, vì dù đã trả lời tài xế, máy vẫn đang bận gửi thư.',
  'Câu chào lịch sự nhất ở đây chắc là xin lỗi đã để bạn chờ.'],
  '80 replies later, how long does hello take?', cau3(hoiH('message-circle'),460,['Right away','One second','Nearly two seconds'],2,'researcher/ngac'), 5);

them('luong', 'Chỗ đặt khay', [
  'Quay lại mặt bàn đầy khay bột nhé, chỗ để gói bánh cũng chính là chỗ để ủ bột.',
  'Để chạy hàm gửi thư viết theo cách thông thường, FastAPI mượn một chỗ gọi là luồng.',
  '{1}Trong lab có {a}bốn mươi luồng dùng chung cho cả gửi thư lẫn trả lời câu chào.',
  'Tất cả đang bận thì dù chỉ cần nói một tiếng, mình vẫn phải đợi.',
  'Hàm bất đồng bộ có thể nhường lượt khi chờ, nhưng gọi thẳng hàm chặn bên trong sẽ chặn cả vòng lặp.'],
  'Mail and hello borrow from the same pool', bot(430,480,1.4)+chu(430,775,'Shared counter',m.nau)+b(1,luoi(875,305,870,[[40,m.lam]],{cot:10,n:40})+md('a',chu(1310,785,'40 threads in use',m.lam))), 5);

them('tinh', 'Hai lượt kín bàn', [
  'Bạn thử chia tám mươi lá thư cho bốn mươi chỗ xem được mấy lượt.',
  '{1}Mình cần hai lượt kín chỗ, mà trong ví dụ mỗi lá lại giữ một luồng suốt một giây.',
  '{2}Nhân lên là {a}khoảng hai giây chờ nếu câu chào đứng sau cả hai lượt.',
  'Con số máy thử đo được rất gần với cách tính nhẩm trên mặt bàn của mình.'],
  'Eighty letters fill the pool twice', chu(960,315,'80 letters / 40 threads',m.lam,74)+b(1,phan(170,465,1580,150,[['40 letters · 1 s',1,m.cam],['40 letters · 1 s',1,m.nau]]))+b(2,md('a',chu(960,800,'2 × 1 s = 2 s',m.luc,85))), 5);

them('do', 'Đo cả người đến sau', [
  'Đặt ba lần đo cạnh nhau, mình mới nhận ra vì sao chỉ thử đường báo giao hàng thì dễ mừng hụt.',
  '{1}Trước đợt thư, thời gian trả lời câu chào nhỏ đến mức đồng hồ hiện số không.',
  '{2}Ngay sau loạt phản hồi nhanh cho tài xế, {3}câu chào mất {a}gần hai giây.',
  'Việc nền vẫn nằm trong cùng tiến trình, tức là cùng chương trình đang phục vụ khách.'],
  'Time the next visitor too', bieudo([['Hello before',0,'0.00 s',m.luc],['Slowest reply',0.04,'0.04 s',m.lam],['Hello after',1.98,'1.98 s',m.do,'a']],{c:55,w:950}), 5);

them('kexau', 'Ai đang đặt khay', [
  'Máy trả lời nhanh nên người phá có thể yêu cầu gửi thêm thư khi những lá trước vẫn chưa đi.',
  '{1}Nếu ai cũng điền được địa chỉ tuỳ ý thì hộp thư của người khác có thể đầy thư rác từ chính tiệm mình.',
  '{2}Mình chỉ gửi tới địa chỉ thuộc tài khoản và {a}giới hạn số lần theo cả người gửi lẫn nơi nhận.'],
  'A quick reply can hide a costly request', (()=>{const S=sodo();return S.nut('u',360,435,'Caller',{ic:'user',w:440,h:240,c:62})+b(1,S.nut('i',1510,435,'Inbox',{ic:'inbox',m:m.do,w:480,h:240,c:64})+S.day('u','i',{t:'Repeated mail',m:m.do,c:55}))+b(2,banner(695,190,'shield-check','Verify ownership · Limit both ends',m.luc,{mk:'a',c:62}));})(), 6);

them('cty', 'Tiệm có chịu mất thư không', [
  'Ở Sao Mai Express, mình rủ người phụ trách tiệm cùng quyết định xem thư báo giao hàng thuộc loại nào.',
  '{1}Nếu thư chỉ để xem cho tiện, thỉnh thoảng thiếu cũng chấp nhận được thì dùng danh sách có sẵn rất gọn.',
  '{2}Nếu tiệm dựa vào thư để làm tiếp, mình cần {a}nơi giữ việc qua lần khởi động lại.',
  'Khi việc dễ dồn, nhóm cũng cần nhìn thấy và giới hạn số việc đang chờ.'],
  'Would a missing email matter?', bt('mail',960,335,200,m.cam)+b(1,o2(115,530,810,320,'Optional','Small built-in task',m.lam,{c:72,cp:53}))+b(2,o2(995,530,810,320,'Required','Keep work on restart',m.luc,{mk:'a',c:72,cp:53})), 6);

them('pv', 'Phỏng vấn', [
  '“Em thấy trả lời nhanh và báo thành công, vậy thư đã đến tiệm chưa?”',
  '{1}“Dạ, em mới biết ứng dụng đã trả lời tài xế, còn phải {a}kiểm tra hộp thư riêng vì việc gửi chạy sau đó.”',
  '“Vậy em đo thêm gì khi đông khách?”',
  '“Em đo cả thời gian trả lời câu chào vì dùng chung luồng.”',
  '{2}Còn bảo chạy nền là có máy riêng thì mình vừa tự sắm thêm máy cho công ty rồi.'],
  '“Does a fast response prove the email arrived?”', pvH('mail','Check the inbox and time hello','“It has its own server”'), 7);

them('bt', 'Thử với địa chỉ sai', [
  'Đến lượt bạn viết hàm thêm việc sao cho một địa chỉ sai không làm mất lượt của thư hợp lệ phía sau.',
  'Thử cả hai kiểu hàm rồi kiểm tra xem hàm thường có chạy ngoài vòng lặp điều phối không.',
  'Cuối cùng bạn mở nhật ký lỗi, tìm tên hàm cùng loại lỗi và chắc rằng địa chỉ không lọt vào.',
  'Có khi chính dòng kể chuyện lỗi lại kể hơi nhiều.'],
  'Can the next task still run?', viec('Try a bad address first',['Check the next task runs','Test sync and async functions','Inspect errors for private data'],'coder/viet'), 8);

them('tom', 'Cất khay', [
  '{1}Gói bánh xong mình đưa khách trước, việc nhỏ có thể bỏ lỡ mới để làm sau.',
  '{2}Phản hồi đi rồi nên chẳng chứng minh được thư đã đến.',
  '{3}Một lỗi lọt ra có thể dừng cả danh sách, {4}còn nhiều thư cùng gửi thì chiếm hết chỗ dùng chung.',
  'Nếu đổi ca giữa lúc còn việc mà tiệm không được phép quên, mình ghi lại ở đâu để người sau làm tiếp?'],
  'What stays on the counter?', tom4([['croissant','Serve first','Optional work',m.cam,m.nenCam],['mail','200 OK','Mail unconfirmed',m.lam,m.nenLam],['x','Error','List stops',m.do,m.nenDo],['users','Threads','Shared pool',m.luc,m.nenLuc]],'coder/mung','Next: queues').replaceAll('font-size="38"','font-size="44"'), 8);
