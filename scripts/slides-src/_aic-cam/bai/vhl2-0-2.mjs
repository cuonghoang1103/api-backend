import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 0.2 — LabFlow như một sản phẩm thật. Số lấy từ: mục 1–4, kết quả bốn phép thử và tình huống 08:03 trong goc/vhl-0-2.vi.txt.
export const meta = {
  so: '0.2', slug: '00-02-labflow-van-hanh', web: 'vhl-0-2-labflow-van-hanh',
  ten: 'LabFlow như một sản phẩm thật', en: 'LabFlow as a real product', icon: '🛠️', moc: 'Vận hành', sau: '0.3 · 🧪 Lab chương 0: Đường nền vận hành LabFlow + 🛠 Mốc dự án 0', chuong: CH[0],
  bar: [['building', 'Real users'], ['layers', 'Priorities'], ['timer', 'Shared resources'], ['gauge', 'Peak demand'], ['activity', 'Last seats'], ['shield-check', 'Private data'], ['users', 'Risk decisions'], ['flag', 'Your turn']],
  hoi: ['Tại sao tạm dừng báo cáo lúc mở đăng ký?', 'Báo cáo nặng có thể chiếm tài nguyên mà sinh viên cần để đặt phòng.', 'Đội thống nhất trước khi nào dừng và theo dõi từng việc chính.'], lienKet: []
};

const chu = (x,y,t,mau,c=54) => T(x,y,t,{c,m:mau,giua:true});
const nhan = (t,mau=m.nau) => chu(960,875,t,mau,54);
const duong = (D,t,mau=m.luc) => tramB(D,{y:470,r:115,c:50}) + md('a',nhan(t,mau));
const soSanh = (D,t) => bieudo(D,{y:250,cao:528,x:630,w:860,c:50}) + md('a',nhan(t));
const tong = (D,t) => nv('coder/mung',1525,945,455)+noi(1235,225,575,t,{c:46,duoi:1525})+
  D.map(([ic,h,p,mau],i)=>b(i+1,bt(ic,195,310+i*175,115,mau)+
    T(300,310+i*175,h+' · '+p,{a:'start',m:mau,c:50,giua:true,w:900,d:2}))).join('');

them('on', 'Ba phút sau giờ mở cửa', [
  '“Em bấm đặt phòng mãi mà chưa thấy mã xác nhận.” Tin nhắn của sinh viên tới lúc tám giờ ba phút sáng.',
  'Cùng lúc, giảng viên hỏi sao báo cáo học kỳ chưa tải xong. Người trực lại thấy số điện thoại trong nhật ký lỗi.',
  'Giả sử bạn đang trực LabFlow, bạn cứu việc nào trước?',
  'Mình sẽ cùng bạn lần theo từng người để biết hỏng ở đâu thì đau nhất.'
], bia('LabFlow at\nopening time','Which failure hurts most?',bt('clock-8',1440,350,220,m.cam)+nv('reviewer/lo',1440,945,430)));

them('dien', 'Một cầu dao chung', [
  'Bạn thử đặt mình vào tổ kỹ thuật chung cư lúc mất điện nhé.',
  'Máy phát chỉ đủ sức cấp điện cho vài thiết bị, nên bạn phải chọn giữa bơm nước và đèn trang trí ngoài sảnh.',
  'Nếu hai thứ dùng {1}chung cầu dao thì {2}đèn quá tải có thể khiến cả nhà {a}mất nước.',
  'LabFlow cũng có những việc ít cấp bách nhưng lại dùng chung sức máy với việc chính.'
], 'One shared breaker can stop the water pump',
  (()=>{const S=sodo();
    const source=S.nut('g',300,560,'Generator',{ic:'zap',w:350,h:220,c:50,m:m.lam});
    const breaker=S.nut('b',880,560,'Shared breaker',{ic:'toggle-left',w:420,h:220,c:48,m:m.cam});
    const lights=S.nut('l',1580,390,'Lobby lights',{ic:'lightbulb',w:390,h:210,c:50,m:m.cam});
    const pump=S.nut('p',1580,760,'Water pump',{ic:'droplets',w:390,h:210,c:50,m:m.lam});
    return source+lights+pump+b(1,breaker+S.day('g','b',{m:m.lam})+
      S.day('b','l',{m:m.cam,tu:'phai',den:'trai',o1:-55})+S.day('b','p',{m:m.lam,tu:'phai',den:'trai',o1:55}))+
      b(2,tron('x',880,525,48,m.do)+chu(880,765,'Breaker trips',m.do,54)+
        chu(1580,235,'Overload',m.do,46)+md('a',chu(1580,920,'No water',m.do,48)));
  })(), 1);

them('nguoi', 'Ai cần gì', [
  'Vậy bơm nước của LabFlow là gì?',
  '{1}Sinh viên cần đăng nhập để vào được hệ thống, rồi {2}đặt phòng để có máy thực hành đúng giờ.',
  'Khi cần mượn thiết bị, {3}bạn ấy phải có phiếu ghi rõ ai đang giữ bộ đồ của trường.',
  'Nếu thiếu phiếu, người quản lý kho chẳng biết đòi ai, nên cả ba việc này đều thuộc {a}nhóm phải giữ bằng được.'
], 'Three tasks keep practical classes running',
  duong([['log-in','Sign in',m.lam],['calendar-days','Book a room',m.cam],['package','Borrow equipment',m.luc]],'Protect all three tasks'), 1);

them('doan1', 'Gạt công tắc nào', [
  'Giờ sinh viên chưa đặt được phòng, còn giảng viên đang đợi báo cáo cuối kỳ.',
  'Nếu phải bớt một việc ngay, bạn ngắt đăng nhập, dừng báo cáo hay ngừng ghi phiếu mượn?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình dừng báo cáo vì giảng viên có thể xem sau, còn tắt đăng nhập thì cả lớp đứng ngoài cửa và bỏ phiếu mượn thì dễ mất đồ.'
], 'What would you pause at opening time?',
  cau3(hoiH('power'),460,['Sign-in','Term reports','Loan records'],1,'builder/nghi'), 2);

them('tang', 'Ba mức ưu tiên', [
  'Từ quyết định ấy, đội chia các việc thành ba tầng ưu tiên, giống như tách từng nhánh điện.',
  '{1}Mình gọi nhóm phải giữ bằng được là tầng số không. Đó là đăng nhập, đặt phòng và mượn trả thiết bị.',
  '{2}Tầng một cho phép danh sách phòng cũ vài giây hoặc thông báo đến muộn, nhưng vẫn phải kiểm chỗ khi đặt.',
  '{3}Tầng hai gồm báo cáo, trợ lý và biểu đồ lịch sử, là {a}nhánh được tắt trước khi quá tải.'
], 'Three tiers tell the operator what to protect',
  hang([['shield-check','Tier 0','Sign-in, bookings, loans',m.luc],['bell','Tier 1','Room lists and notices',m.lam],['chart-column','Tier 2','Reports, assistant, charts',m.cam,'a']],{tu:1,c:60,cp:52}), 2);

them('chung', 'Báo cáo kéo chậm cả lớp', [
  'Vì sao một báo cáo lại làm cả lớp chờ?',
  'Trong phòng thử, máy nhận yêu cầu của sinh viên và giảng viên trên cùng một luồng xử lý.',
  'Khi {1}báo cáo đang tính toán, luồng ấy phải đợi nó xong mới {2}{a}tiếp tục phục vụ sinh viên.',
  'Bạn thấy đấy, hai nhóm dùng chung một cầu dao, dù ai cũng tưởng mình chỉ bấm một lần.'
], 'A report can block the shared worker',
  tt([['Lecturer','user',m.cam],['Worker','cpu',m.lam],['Student','user',m.luc]],[[1,2,'Report',1],['ghi',2,'Busy',1,{m:m.do}],[3,2,'Booking',1],[2,1,'Report ready',2,{tra:true}],[2,3,'Booking reply',2,{tra:true,mk:'a'}]],{c:48}), 3);

them('do', 'Đo lúc đông', [
  'Để đo, mình xếp thời gian trả lời từ nhanh đến chậm rồi nhìn ngưỡng mà chín mươi chín phần trăm lượt đã xong.',
  'Đó là {a}chỉ số p chín mươi chín, giúp bạn thấy những người chờ lâu.',
  'Trong hai lần thử cao điểm cùng nhịp gửi, {1}cho chạy tám báo cáo thì ngưỡng ấy gần bảy trăm phần nghìn giây.',
  '{2}Tạm dừng cả tám thì nó còn chưa tới hai phần nghìn giây.'
], 'Pausing reports cut long waits in this lab',
  soSanh([['Reports running',691.9,'691.9 ms',m.do],['Reports paused',1.6,'1.6 ms',m.luc]],'Core tasks · p99 at peak demand'), 3);

them('tach', 'Tách nhánh trước khi bật lại', [
  'Số ấy thuộc bài thử trên máy cá nhân, nên đừng đem đi hứa với cả trường.',
  'Trên hệ thống thật, báo cáo vẫn có thể {1}chiếm hết đường kết nối đến kho dữ liệu, dù chạy riêng với ứng dụng.',
  'Đội có thể {2}dành một nhóm kết nối riêng cho báo cáo và {3}cho nó đọc từ bản sao.',
  'Đổi lại, báo cáo có thể {a}chậm cập nhật, nhưng sinh viên vẫn còn đường đặt phòng.'
], 'Separate connections protect bookings',
  chu(450,260,'Shared connections',m.do,54)+chu(1390,260,'Separate pools',m.luc,54)+
  b(1,bt('chart-column',450,415,170,m.do)+chu(450,565,'Reports take every slot',m.do,48)+
    lo(145,645,610,145,6,6,m.do)+chu(450,880,'Bookings wait',m.do,54))+
  b(2,bt('calendar-days',1045,435,135,m.lam)+lo(1160,365,595,140,3,1,m.lam)+
    chu(1450,560,'Booking pool',m.lam,48)+bt('chart-column',1045,700,135,m.cam)+
    lo(1160,630,595,140,3,3,m.cam)+chu(1450,825,'Report pool',m.cam,48))+
  b(3,md('a',chu(1400,915,'Replica reads may lag',m.nau,48))), 3);

them('dinh', 'Sáng thứ Hai', [
  'Chuyện gì khiến sáng nay đông đến vậy?',
  '{1}Vào thứ Ba của tuần học thứ năm, bạn chỉ thấy vài người xem phòng hay trả thiết bị mỗi phút.',
  'Đến {2}tám giờ sáng thứ Hai đầu kỳ, hàng nghìn sinh viên có thể ùa vào trong phút đầu tiên.',
  'Họ còn {3}cùng nhắm một phòng vào chiều thứ Hai, nên {a}cả dãy phòng trống cũng chẳng giúp được bạn đang cần đúng giờ đó.'
], 'Demand concentrates in the first minute',
  truc(200,550,1510,[[0.1,'Quiet Tuesday',m.lam],[0.5,'Monday 08:00',m.cam],[0.9,'08:01',m.do]],{c:50})+b(1,bt('user',351,380,170,m.lam))+b(2,bt('users',955,380,170,m.cam)+chu(1550,380,'Thousands',m.do,60))+b(3,md('a',nhan('Many want the same afternoon slot',m.do))), 4);

them('tinh', 'Một phút đầu tiên', [
  'Mình thử tính với giả định trường có năm nghìn sinh viên đang dùng LabFlow.',
  'Nếu {1}bốn mươi phần trăm vào ngay phút đầu thì có hai nghìn bạn.',
  'Mỗi bạn gửi sáu yêu cầu, {2}nhân lên thành mười hai nghìn lượt, rồi {3}chia cho sáu mươi giây được {a}hai trăm lượt mỗi giây.',
  'Cái máy quen ngày thường có hơn một lượt mỗi giây chắc cũng muốn xin nghỉ đầu kỳ.'
], 'Estimate the first minute of registration',
  chu(960,260,'Assume 5,000 active students',m.nau,58)+b(1,chu(960,430,'5,000 × 40% = 2,000 students',m.lam,66))+b(2,chu(960,620,'2,000 × 6 = 12,000 requests',TIM,66))+b(3,md('a',chu(960,820,'12,000 / 60 = 200 per second',m.do,72))), 4);

them('lap', 'Tải tăng thêm vì chờ', [
  'Nếu trang cứ quay, bạn sẽ làm gì?',
  'Mình cũng từng bấm thêm lần nữa, rồi mới nhớ chính mình vừa viết phần tự thử lại.',
  'Trong ví dụ ấy, {1}hai trăm lượt mỗi giây có thể {2}thành năm trăm nếu số lượt tăng gấp hai lần rưỡi.',
  'Vậy khi chuẩn bị máy, bạn cần nhìn {a}phút mở cửa và cả số lần người dùng thử lại.'
], 'Retries can multiply peak traffic',
  soSanh([['Opening minute',200,'200',m.lam],['With retries',500,'500',m.do]],'Estimated requests per second'), 4);

them('doan2', 'Năm chỗ cuối', [
  'Trong phòng thử, bốn mươi bạn cùng đặt năm chỗ cuối, ai cũng đọc số chỗ trước khi máy kịp trừ.',
  'Nếu mỗi người cứ thấy còn chỗ là ghi đơn, máy sẽ xác nhận năm, bốn mươi hay không ai?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Cả bốn mươi đều được nhận, vì ai cũng thấy cùng năm chỗ ban đầu và chẳng ai kiểm lại khi ghi.'
], 'Forty students see the same five free seats',
  cau3(hoiH('users'),460,['Five students','All forty students','Nobody'],1,'translator/ngac'), 5);

them('lo', 'Ai đến lớp mà không có máy', [
  'Bạn lấy {1}bốn mươi lượt xác nhận trừ {2}năm chỗ thật, ra {3}ba mươi lăm bạn có mã mà tới lớp không có máy.',
  'Đây mới là chỗ đau, vì trang vẫn báo thành công rất đẹp.',
  'Trong lần thử khác, Redis kiểm người đã đặt, kiểm chỗ và trừ ngay trong một bước, nên {4}{a}chỉ năm người được nhận.',
  'Kho dữ liệu còn chặn số chỗ âm và đơn trùng.'
], 'A confirmation can still leave you without a seat',
  chu(960,290,'Lab bookings',m.nau,60)+b(1,chu(400,493,'40 confirmed',m.lam,72))+b(2,chu(960,493,'− 5 seats',m.cam,72))+b(3,chu(1490,493,'= 35 short',m.do,72))+b(4,md('a',nhan('With a single reservation step: 5 confirmed',m.luc)))+phan(140,620,1640,126,[['5 seats',5,m.luc,2],['35 without a seat',35,m.do,3]]), 5);

them('giu', 'Chỗ bị giữ oan', [
  'Tách thêm một bước giữ chỗ cũng có giá của nó.',
  'Nếu Redis đã trừ chỗ mà {1}kho dữ liệu chưa ghi được đơn, {2}sinh viên khác có thể bị báo hết chỗ oan.',
  'Khi chắc chắn đơn chưa được ghi và giao dịch đã huỷ, mình mới {3}trả chỗ và xoá tên người giữ.', 'Nếu chỉ mất tín hiệu trả lời thì mình phải kiểm tra đơn trước.',
  'Đội còn đặt hạn giữ và {a}đối chiếu hai nơi định kỳ để tìm chỗ bị kẹt.'
], 'A failed write can strand a reserved place',
  (()=>{const S=sodo();
    const seat=S.nut('seat',365,445,'Seat held',{ic:'armchair',w:390,h:250,c:54,m:m.cam});
    const db=S.nut('db',1480,445,'No booking',{loai:'db',w:405,h:250,c:52,m:m.do});
    return seat+chu(365,675,'Redis',m.cam,50)+b(1,db+chu(1480,675,'Database',m.lam,50))+
  b(2,mt(585,445,1250,445,'Write failed',m.do,{dy:-125,c:52,net:'17 15'})+
    tron('x',925,445,72,m.do)+chu(925,675,'Seat unavailable',m.do,46))+
  b(3,ten(1280,770,560,770,{m:m.luc,cong:-75})+chu(920,750,'Release after rollback',m.luc,48)+
    md('a',nhan('Reconcile the two stores',m.luc)));
  })(), 5);

them('dulieu', 'Dữ liệu theo chân sinh viên', [
  'Khi mượn bộ thiết bị, sinh viên có thể phải cung cấp thông tin để nhà trường đối chiếu.',
  'Tên, mã sinh viên, thư điện tử, số điện thoại và {1}số căn cước đều có thể giúp nhận ra người ấy.',
  'Nếu chỉ cần {2}mã sinh viên và bốn số cuối căn cước thì mình dừng ở đó.',
  'Mỗi trường {a}thu thêm đều có thể đi theo bản sao lưu hay tệp xuất cho giảng viên.'
], 'Collect only what the loan requires',
  soSanh([['Full ID',12,'12 digits',m.do],['For this check',4,'4 digits',m.luc]],'Student number and last four digits of the national ID'), 6);

them('chon', 'Dữ liệu ở đâu', [
  'Bạn tưởng số điện thoại chỉ nằm ở hồ sơ sinh viên, nhưng thử đi theo một lượt mượn nhé.',
  '{1}Ứng dụng có thể chép cả hồ sơ vào phiên đăng nhập, rồi {2}ghi nguyên yêu cầu vào nhật ký khi gặp lỗi.',
  'Sau đó {3}bản sao lưu và tệp báo cáo lại mang dữ liệu đi thêm một lần nữa.',
  'Vậy mình cần {a}bản đồ ghi rõ nơi lưu, ai được xem và khi nào xoá.'
], 'Personal data travels beyond the student table',
  (()=>{const S=sodo();
    const profile=S.nut('s',960,550,'Phone number',{ic:'phone',w:420,h:235,c:50,m:m.nau});
    const targets=[['Session','cache',m.lam],['Error log','app',m.do],['Backup','store',TIM],['Export','store',m.cam]];
    const paths=targets.map(([t,loai,color],i)=>{
      const id=String(i);
      const node=S.nut(id,i%2?1570:350,i<2?330:740,t,{loai,m:color,w:385,h:205,c:50});
      return node+S.day('s',id,{m:color,tu:i%2?'phai':'trai',den:i%2?'trai':'phai',o1:i<2?-60:60});
    });
    return profile+b(1,paths[0])+b(2,paths[1])+b(3,paths[2]+paths[3]+md('a',chu(960,925,'Map access and deletion for each copy',m.luc,50)));
  })(), 6);

them('ghichu', 'Hai người ba lần xuất hiện', [
  'Trong lab, mình dùng dữ liệu giả của {1}hai sinh viên nhưng bản sao lưu lại có {2}ba lần xuất hiện số căn cước.',
  'Có thêm sinh viên nào lẻn vào à?',
  'Hoá ra {3}người ghi phiếu mượn đã chép lại một số vào ô ghi chú, nơi máy quét tên cột bỏ qua.',
  'Vậy bạn cần {a}xem cả nội dung và nhắc nhân viên đừng ghi số ấy vào ghi chú.'
], 'A loan note hides a third ID occurrence',
  chu(960,270,'Sample backup',m.nau,64)+b(1,bt('user',380,510,200,m.lam)+bt('user',960,510,200,m.lam))+b(2,chu(380,700,'Student A',m.lam)+chu(960,700,'Student B',m.lam)+chu(1540,700,'Student A again',m.do))+b(3,bt('file-text',1540,510,200,m.do)+md('a',nhan('The loan note repeats the first ID',m.do))), 6);

them('kexau', 'Tệp xuất mở cửa', [
  'Kẻ xấu có thể {1}lấy cả danh sách nếu đường tải báo cáo không kiểm quyền, rồi {2}mạo danh phòng đào tạo gọi từng bạn.',
  'Vậy khi xuất tệp, đội phải {3}kiểm người tải có quyền xem danh sách ấy không và ghi lại lượt truy cập.',
  'Còn với bản sao lưu, mình {a}mã hoá và giữ khoá bên ngoài kho dữ liệu để người lấy được tệp khó đọc nội dung.'
], 'An unchecked export can expose a whole class',
  (()=>{const S=sodo();
    const file=S.nut('file',300,500,'Class list',{ic:'file-text',w:365,h:250,c:50,m:m.lam});
    const attacker=S.nut('attacker',1530,330,'Stranger',{ic:'user-round-x',w:380,h:210,c:48,m:m.do});
    return file+
  b(1,attacker+S.day('file','attacker',{m:m.do,t:'No access check',c:48,dy:-100,o1:-55}))+
  b(2,chu(1530,500,'Impersonation',m.do,48))+
  b(3,mt(500,570,815,695,'Check rights',m.luc,{dy:112,c:46})+tron('shield-check',950,695,105,m.luc)+
    mt(1085,695,1380,695,'Log access',m.luc,{dy:-63,c:46})+bt('user-check',1530,695,180,m.luc)+
    md('a',nhan('Encrypt backups · store keys separately',m.nau)));
  })(), 7);

them('cty', 'Ai quyết định trước giờ mở cửa', [
  'Quay lại lúc tám giờ ba phút, người trực tạm dừng báo cáo và tắt nhánh ghi nhật ký thừa.',
  'Người quản lý sản phẩm và đội vận hành đã {1}thống nhất trước việc nào được phép tắt.','Họ {2}chấm khả năng xảy ra và mức thiệt hại từ một đến năm rồi {3}nhân hai điểm để chọn việc làm trước.',
  'Thiệt hại {a}mức năm như mất dữ liệu vĩnh viễn thì phải xử lý trước khi mở cửa dù hiếm gặp.'
], 'The team agrees on risks before launch',
  chu(960,255,'Risk score = likelihood × impact',m.nau,58)+
  b(1,chu(960,355,'Agree on what can pause',m.lam,48))+
  b(2,chu(350,465,'Failure',m.xam,48)+chu(825,465,'Likelihood',m.xam,48)+chu(1200,465,'Impact',m.xam,48)+chu(1580,465,'Score',m.xam,48)+
    chu(350,610,'Data loss',m.do,54)+chu(825,610,'2',m.lam,62)+chu(1200,610,'5',m.do,62)+
    chu(350,745,'Wrong key',m.cam,54)+chu(825,745,'3',m.lam,62)+chu(1200,745,'4',m.cam,62))+
  b(3,chu(1580,610,'10',m.do,62)+chu(1580,745,'12',m.cam,62)+md('a',nhan('Impact 5 blocks launch even at a lower score',m.do))), 7);

them('pv', 'Điểm thấp vẫn phải làm trước', [
  '“Mất dữ liệu vĩnh viễn được chấm mười điểm, còn dùng nhầm khoá truy cập hệ thống thật là mười hai.',
  'Dùng khoá ấy khi thử có thể gửi thư thật. Em xử lý rủi ro nào trước?”',
  '{1}Em ưu tiên ngăn mất dữ liệu. Khả năng xảy ra chỉ ở mức hai, nhưng thiệt hại ở mức năm.',
  '{2}Chọn theo {a}điểm cao hơn thôi thì mình bỏ qua ngoại lệ ấy.'
], '“Why does a score of ten come before twelve?”',
  pvH('shield-alert','Data loss: 2 × 5 = 10. Impact 5 blocks launch.','“I always pick the higher score.”',{c:48}), 8);

them('bt', 'Tự thử trên máy', [
  'Giờ bạn {1}tăng gấp đôi khối lượng tính toán của báo cáo rồi so thời gian chờ khi bật và tắt nó.',
  'Tiếp theo {2}thử cho nhiều người mượn cùng ba bộ thiết bị và xem có ai nhận vượt số bộ thật không.',
  'Cuối cùng {3}bỏ số căn cước khỏi ô ghi chú rồi {a}đếm lại số lần xuất hiện trong bản sao lưu giả.'
], 'Three checks for your own LabFlow test',
  nv('coder/viet',1560,930,520)+chu(600,285,'Compare before and after',m.nau,60)+b(1,chu(650,465,'Double report work. Compare waits.',m.lam,48))+b(2,chu(650,635,'Three kits. Any excess loans?',m.cam,48))+b(3,md('a',chu(650,815,'Remove the note ID. Count again.',m.luc,48))), 8);

them('tom', 'Trước giờ mở cửa', [
  'Vậy bạn đã biết {1}việc nào phải giữ điện, {2}giờ nào cả trường cùng đến và {3}dữ liệu đi đến đâu.',
  'Khi thời gian có hạn, {4}mình ưu tiên những lỗi có thể làm người dùng mất chỗ, mất đồ hay mất dữ liệu.',
  'Bài sau bạn sẽ tự dựng đường nền vận hành cho LabFlow, vậy trước khi sửa gì, bạn cần ghi lại những con số nào?'
], 'What matters on registration day?',
  tong([['power','Priorities','Protect core tasks',m.luc],['clock','Peak','First minute',m.cam],['lock','Privacy','Trace every copy',TIM],['flag','Risk','Prevent lasting harm',m.do]],'Next: your LabFlow baseline'), 8);
