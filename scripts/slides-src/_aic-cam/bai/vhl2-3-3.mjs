import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 3.3 — Hàng đợi, giữ chỗ và phục hồi sau sự cố. Số lấy từ: goc/vhl-3-3.vi.txt, lớp thực hành, ví dụ sức chứa và mô phỏng hàng đợi.
export const meta = {
  so: '3.3', slug: '03-03-hang-doi-dem', web: 'vhl-3-3-hang-doi-dem',
  ten: 'Hàng đợi làm giảm xóc', en: 'Queues as shock absorbers', icon: '📥', moc: 'Nhận nhanh, xử lý đều',
  sau: '3.4 · Bỏ bớt tải và suy giảm có chủ đích', chuong: CH[3],
  bar: [['printer','Too many names'],['inbox','The tray'],['armchair','The last seat'],['database','One transaction'],['timer','Time to wait'],['chart-column','Two runs'],['shield-check','Recovery'],['flag','Your turn']],
  lienKet: [['PostgreSQL','cuongthai.com/courses/postgresql','hopthu'],['Tác vụ nền','cuongthai.com/courses/background-jobs','giao']],
  hoi: ['Hàng đợi có tự ngăn việc bán quá số ghế không?', 'Hàng đợi giúp xử lý đều. Muốn tránh bán quá số ghế, phải kiểm tra sức chứa ngay lúc giữ chỗ.', 'Tính cả ghế đã xác nhận và ghế đang giữ còn hiệu lực.']
};

const chu = (x,y,t,color=m.xam,c=54) => T(x,y,t,{m:color,c,giua:true});

them('on','Danh sách dài hơn phòng',[
  'Sáng thứ hai, anh kỹ thuật viên in danh sách thực hành rồi nhìn tờ giấy, nhìn lại căn phòng.',
  'Phòng có sáu mươi chỗ, mà trên giấy có tới bảy mươi hai tên, bạn nào cũng đã nhận thư xác nhận.',
  'Anh hỏi, vậy mình bảo mười hai bạn nào ở nhà đây? Tự nhiên cả đội đều bận nhìn xuống bàn.',
  'Mình sẽ cùng bạn tìm xem hệ thống đã hứa quá số ghế ở đâu và sửa ngay từ lúc nhận đơn.'
],bia('60 seats\n72 names','Every student got a confirmation.',bt('printer',1440,350,240,m.do)+nv('reviewer/lo',1440,945,390)));

them('khay','Quầy đăng ký ở sân vận động',[
  'Bạn tới quầy ở sân vận động nộp đơn đăng ký một lớp tập.',
  '{1}Nhân viên nhận tờ đơn, bỏ vào {a}khay rồi đưa bạn biên nhận, cả việc chỉ mất vài giây.',
  '{2}Người phía sau phải kiểm tra điều kiện rồi lập danh sách, nên làm lâu hơn nhiều.',
  '{3}Trong phần mềm, khay ấy là hàng đợi, còn người rảnh tay lấy đơn tiếp theo là tiến trình xử lý, gọi là worker.'
],'A tray lets the desk take forms quickly',
  tron('user',265,510,108,m.lam)+chu(265,735,'Student',m.lam)+
  b(1,mt(390,510,695,510,'Submit',m.lam,{dy:-65,c:48})+
    bt('inbox',910,520,320,m.cam)+md('a',chu(910,750,'Tray',m.nau))+
    mt(695,350,390,350,'Receipt',m.luc,{dy:-60,c:48}))+
  b(2,mt(1100,510,1410,510,'Next form',m.nau,{dy:-65,c:48})+
    tron('clipboard-check',1570,510,124,m.luc)+chu(1570,735,'Clerk',m.luc))+
  b(3,chu(910,890,'Queue',m.nau,62)+chu(1570,890,'Worker',m.luc,62)),1);

them('doan1','Biên nhận hứa gì?',[
  'Qua phòng chờ rồi, bạn nộp đơn và thấy màn hình báo đã nhận để xử lý.',
  'Vậy bạn biết chắc điều gì, một là đã có ghế, hai là thư đã gửi, hay ba là đơn đã được tiếp nhận?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Bạn chỉ biết {a}đơn đã được nhận, vì còn phải chờ xác nhận đặt ghế, mà gửi thư lại là một bước riêng.'
],'What does a 202 receipt promise?',
  cau3(hoiH('receipt'),460,['Your seat is confirmed','The email went out','Your request was accepted'],2,'builder/nghi')+
  b(1,md('a',chu(285,345,'Accepted',m.luc,50))),2);

them('phieu','Tờ giấy mang về',[
  'Bạn đóng trình duyệt để đi học, vậy mai lấy gì chứng minh mình đã nộp đơn?',
  '{1}Mình {a}ghi việc vào nơi vẫn giữ được đơn sau khi máy khởi động lại, rồi mới cấp biên nhận kèm mã và đường dẫn tra cứu.',
  '{2}Chỉ lưu trong bộ nhớ thì khởi động lại có thể mất đơn, còn lưu trên đĩa thì vẫn có thể mất khi đĩa hỏng.',
  '{3}Trang tra cứu chỉ xác nhận có chỗ khi đọc được quyết định cuối cùng.'
],'A receipt needs a record that survives restart',
  tt([['Student','user',m.lam],['Desk','server',m.cam],['Records','database',m.luc]],[
    [1,2,'Submit form',0,{}],[2,3,'Save job',1,{mk:'a'}],[2,1,'Receipt and status link',1,{tra:true}],
    ['ghi',2,'Restart',2,{m:m.do}],[1,2,'Check status',3,{}],[2,3,'Read decision',3,{}],[2,1,'Final result',3,{tra:true}]
  ],{c:46}),2);

them('ghe','Ghế đã giữ cũng phải đếm',[
  'Mỗi lần nhận đơn, mình đặt thẻ lên ghế trống để người khác khỏi lấy mất.',
  '{1}Ghế có thẻ đang được giữ, dù chưa ai được báo chắc chắn có chỗ.',
  '{2}Mình cộng số ghế đã xác nhận với số ghế còn được giữ.',
  'Tổng ấy luôn phải {a}từ sáu mươi trở xuống.',
  'Quy tắc luôn đúng ấy gọi là bất biến.',
  '{3}Bạn đếm nhé, năm mươi bảy ghế đã xác nhận, hai ghế đang giữ, vậy còn đúng một ghế.'
],'Count live holds alongside confirmed seats',
  luoi(190,245,960,[],{n:60,cot:10})+
  b(1,bt('tag',1315,530,85,m.cam)+chu(1545,530,'Live holds',m.nau,54))+
  b(2,md('a',chu(1470,730,'Limit: 60',m.do,58)))+
  b(3,luoi(190,245,960,[[57,m.luc],[2,m.cam],[1,m.lam]],{n:60,cot:10})+
    chu(1470,320,'57 confirmed',m.luc,56)+chu(1470,430,'2 held',m.nau,54)+
    chu(1470,870,'1 free',m.lam,70)+chu(670,905,'60 − 57 − 2 = 1',m.lam,62)),3);

them('cuoi','Cùng nhìn một ghế',[
  'Ghế cuối ngay trước quầy, nên {1}hai nhân viên đều thấy nó còn trống.',
  '{2}Mỗi người nhận một đơn rồi mới đặt thẻ, vậy là có hai tấm thẻ mang hai tên khác nhau.',
  '{3}Nếu cả hai lượt giữ đều được ghi, bạn có năm mươi bảy ghế đã xác nhận cộng bốn ghế đang giữ, thành {a}sáu mươi mốt.',
  'Chưa có lá thư nào đi mà mình đã hứa quá số ghế rồi.'
],'Two clerks can promise the same last seat',
  bt('armchair',960,530,350,m.lam)+
  b(1,tron('user',265,515,108,m.nau)+tron('user',1655,515,108,m.nau)+
    chu(265,695,'Clerk A',m.nau)+chu(1655,695,'Clerk B',m.nau)+
    mt(395,515,755,515,'1 free',m.lam,{dy:-60})+mt(1525,515,1165,515,'1 free',m.lam,{dy:-60}))+
  b(2,bt('tag',810,280,125,m.cam)+bt('tag',1110,280,125,m.do)+chu(960,765,'Two new holds',m.do,54))+
  b(3,md('a',chu(960,900,'57 + 4 = 61 for 60 seats',m.do,68))),3);

them('nguyen','Một lần đặt thẻ',[
  'Mình giao việc đặt thẻ cho một nơi dùng chung, để không ai chen giữa lúc kiểm tra và lúc giữ ghế.',
  '{1}Khi gửi lại cùng một đơn, bạn giữ nguyên {a}mã thao tác.',
  'Mình cho Redis kiểm tra mã ấy trước, để người vừa lấy ghế cuối hỏi lại vẫn nhận được kết quả cũ.',
  '{2}Với đơn mới, bạn xem chỗ trống rồi tạo lượt giữ, gộp cả ba việc thành một thao tác nguyên tử.',
  '{3}Lúc trả hoặc xác nhận ghế cũng phải kiểm đúng mã giữ hiện hành và chỉ chuyển trạng thái một lần.'
],'Check and reserve in one atomic operation',
  (() => {
    const S=sodo();
    return S.nut('a',300,480,'Operation ID',{ic:'fingerprint',w:390,h:220,c:46,m:m.lam,mk:'a'})+
      b(1,S.nut('b',960,480,'Free seats',{ic:'armchair',w:360,h:220,c:48,m:m.cam})+
        S.day('a','b',{t:'New',c:46,dy:-65,m:m.lam})+
        mt(300,605,300,770,'',m.luc)+chu(300,860,'Reuse prior result',m.luc,46))+
      b(2,S.nut('c',1620,480,'Hold seat',{ic:'tag',w:360,h:220,c:48,m:m.luc})+
        S.day('b','c',{t:'Available',c:46,dy:-65,m:m.luc})+
        '<path d="M125 330 V290 H1795 V330" stroke="#336791" stroke-width="8" fill="none"/>'+
        chu(960,240,'One atomic operation',m.lam,52))+
      b(3,chu(1270,825,'Current hold only',m.nau,50)+chu(1270,910,'Confirm or release once',m.nau,50));
  })(),3);

them('dut','Ghế có thẻ, khay trống',[
  'Đặt thẻ xong còn phải bỏ đơn vào khay, mà giữa hai việc ấy lại có một khoảng trống.',
  '{1}Nếu máy dừng ngay sau khi giữ ghế, ghế biến mất khỏi danh sách còn trống mà {a}khay chẳng có đơn nào để làm.',
  '{2}Bạn đảo thứ tự thì người phía sau có thể lấy được đơn trước khi ghế được giữ.',
  'Mình từng nghĩ đổi thứ tự là xong, hoá ra chỉ đổi được chỗ gặp rắc rối.'
],'A crash between two writes can strand a seat',
  b(1,bt('armchair',285,345,170,m.luc)+chu(285,490,'Seat held',m.luc,48)+
    ten(420,345,785,345,{m:m.do,net:'20 14'})+tron('power-off',960,345,115,m.do)+
    ten(1110,345,1480,345,{m:m.nhat,net:'15 18'})+bt('inbox',1630,345,180,m.nhat)+
    md('a',chu(1630,490,'No job',m.do,48)))+
  b(2,bt('inbox',285,730,180,m.lam)+chu(285,875,'Job arrives',m.lam,48)+
    ten(420,730,785,730,{m:m.lam})+tron('clipboard-check',960,730,115,m.cam)+
    ten(1110,730,1480,730,{m:m.cam})+bt('armchair',1630,730,170,m.nhat)+chu(1630,875,'No hold yet',m.do,48)),4);

them('hopthu','Hai dòng trong một lần ghi',[
  'Với đội nhỏ, mình cho nhân viên ghi hai dòng cùng lúc vào sổ, một dòng giữ ghế và một dòng nhắc chuyển đơn.',
  '{1}Trong cơ sở dữ liệu, mình ghi cả hai dòng trong một giao dịch, nên hoặc lưu được cả hai hoặc huỷ cả hai.',
  '{2}Dòng nhắc việc nằm trong {a}hộp thư đi để tiến trình khác lấy ra gửi vào hàng đợi.',
  '{3}Nếu máy dừng trước lúc gửi, khi khởi động lại nó vẫn tìm được dòng nhắc ấy để làm tiếp.'
],'Save the hold and the job together',
  (() => {
    const S=sodo();
    return S.nut('d',330,565,'Database',{loai:'db',w:385,h:255,c:52})+
      b(1,S.nut('h',965,360,'Seat hold',{ic:'tag',w:410,h:200,c:50,m:m.luc})+
        S.nut('o',965,770,'Job to send',{ic:'mail',w:410,h:200,c:50,m:TIM})+
        S.day('d','h',{m:m.luc,o1:-62})+S.day('d','o',{m:TIM,o1:62})+
        chu(335,810,'One transaction',m.luc,48))+
      b(2,md('a',chu(965,595,'Outbox',TIM,50))+S.nut('q',1595,770,'Queue',{loai:'queue',w:395,h:200,c:50})+
        S.day('o','q',{m:TIM}))+
      b(3,bt('rotate-cw',1595,325,175,m.lam)+chu(1595,475,'Resume sending',m.lam,48)+ten(1595,527,1595,610,{m:m.lam}));
  })(),4);

them('giao','Tờ đơn quay lại',[
  'Nếu người xử lý ghi tên bạn rồi máy dừng trước khi báo đã làm xong thì sao?',
  '{1}Hàng đợi giao lại tờ đơn, nên người thay ca phải {a}tra quyết định cũ theo mã đơn trước khi ghi thêm.',
  '{2}Nếu đã xác nhận, bạn giữ nguyên ghế và theo dõi riêng việc gửi thư để tránh gửi hai lần.',
  '{3}Thư gửi lỗi thì thử gửi lại thư, chứ đừng đem ghế của bạn ấy bán cho người khác.'
],'Check the old decision on redelivery',
  tt([['Queue','inbox',TIM],['Worker','cog',m.lam],['Bookings','database',m.luc]],[
    [1,2,'Deliver job',0,{}],[2,3,'Confirm seat',1,{}],['ghi',2,'Crash',1,{m:m.do}],
    [1,2,'Deliver again',1,{}],[2,3,'Check request ID',1,{mk:'a'}],[3,2,'Already booked',2,{tra:true}],
    ['ghi',2,'Retry email only',3,{m:m.cam}]
  ],{c:46}),4);

them('don','Đơn đến nhanh hơn tay làm',[
  'Mình tạm gác số ghế để tính xem khay chứa bao nhiêu đơn thì vẫn làm kịp.',
  '{1}Giả sử mỗi giây có ba mươi người tới mà chỉ xử lý xong tám đơn, vậy khay tăng {a}hai mươi hai đơn mỗi giây.',
  '{2}Cứ thế trong ba giây, bạn còn sáu mươi sáu đơn chưa xong.',
  '{3}Ngay cả khi khách ngừng tới, chia sáu mươi sáu cho tám thì bạn vẫn cần hơn tám giây để làm hết.'
],'A three-second rush leaves 66 forms waiting',
  b(1,md('a',chu(960,270,'30 arrivals − 8 finished = 22 more per second',m.nau,56)))+
  cdung([['Second 1',22,m.lam],['Second 2',44,m.lam],['Second 3',66,m.do]],{x:130,y:825,w:1070,h:405,max:66,c:58,cn:48,tu:2,mot:true})+
  b(3,chu(1510,530,'66 / 8',m.do,70)+chu(1510,675,'8.25 seconds',m.do,62)+chu(1510,805,'to clear',m.xam,49)),5);

them('han','Thẻ hết hạn trước khi tới lượt',[
  'Thẻ trên ghế chỉ có hiệu lực năm giây, nên có đơn còn nằm trong khay khi ghế đã được trả về.',
  '{1}Mình dành {a}ba giây để chờ, phần còn lại chừa cho việc ghi kết quả và khởi động lại nếu cần.',
  '{2}Bạn lấy ba giây nhân tám đơn mỗi giây, vậy ban đầu mình đặt trần hai mươi bốn đơn trong khay.',
  '{3}Đó chỉ là ước tính, vì người xử lý kẹt ở một bước thì dù ít đơn, khách vẫn có thể đợi lâu.'
],'The hold can expire before the queue clears',
  chu(960,265,'5-second hold',m.xam,58)+
  phan(160,355,1600,160,[['3 seconds to wait',3,m.lam,1,'a'],['Time to finish or restart',2,m.cam,1]],{c:49})+
  b(2,chu(960,680,'3 × 8 = 24 forms',m.luc,78))+
  b(3,chu(960,875,'Check the oldest form',m.do,58)),5);

them('doan2','Khay sắp đầy',[
  'Mỗi giây khay lại có thêm hai mươi hai đơn đang chờ. Bạn làm gì để hàng tăng chậm lại?',
  'Một là mua khay lớn hơn, hai là nhận ít đơn mới hơn, hay ba là kéo dài thời gian đợi gửi thư?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn {a}nhận ít đơn mới hơn, vì khay lớn chỉ chứa thêm giấy mà bạn vẫn làm tám đơn mỗi giây.',
  'Còn đợi thư lâu hơn có khi lại giữ người xử lý bận thêm.'
],'How do you slow the growth of the queue?',
  cau3(hoiH('inbox'),460,['Raise the queue limit','Admit fewer new requests','Wait longer for email'],1,'translator/ngac')+
  b(1,md('a',chu(290,350,'Slow intake',m.luc,50))),5);

them('nguoc','Lời nhắn về quầy',[
  'Nếu người phía sau thấy khay đầy mà im lặng thì quầy vẫn vui vẻ nhận thêm đơn.',
  '{1}Mình cho họ báo ngược về quầy để giảm tốc độ nhận, gọi là {a}áp lực ngược.',
  '{2}Phòng chờ cho ít người vào hơn, còn quầy có thể báo bận ngay để khách kịp chọn buổi khác.',
  '{3}Bạn đã cấp biên nhận thì đường tra kết quả vẫn phải mở, kể cả khi quầy ngừng nhận đơn mới.'
],'A full tray signals the desk to slow down',
  (() => {
    const S=sodo();
    return S.nut('d',385,525,'Intake',{ic:'file-plus',w:470,h:220,c:54,m:m.lam})+
      S.nut('q',1510,525,'Full tray',{loai:'queue',w:495,h:215,c:52,day:6})+
      b(1,mt(1250,440,640,440,'Backpressure',m.do,{c:52,dy:-66,mk:'a'}))+
      b(2,mt(640,595,1250,595,'Fewer new jobs',m.nau,{c:48,dy:64})+
        chu(385,730,'New requests: busy',m.do,48))+
      b(3,bt('search',870,850,125,m.luc)+T(985,850,'Status checks stay open',{a:'start',m:m.luc,c:53,giua:true}));
  })(),5);

them('thu','Bốn đợt người tới',[
  'Trong mô phỏng lớp sáu mươi ghế, {1}ba nhóm tới trong ba giây đầu, mỗi nhóm ba mươi người.',
  '{2}Đến giây thứ sáu tính từ mốc không, thêm ba mươi người nữa.',
  '{3}Năm người đầu mỗi nhóm gửi lại một lần, còn người xử lý làm tối đa tám đơn mỗi giây sau khi quầy nhận xong.',
  'Bạn nhớ nhìn thời điểm đếm, vì {a}trước và sau khi lấy đơn ra là hai con số khác nhau.'
],'Four bursts arrive at the same desk',
  truc(220,735,1480,[[0,'0'],[1/6,'1'],[2/6,'2'],[0.5,'3'],[4/6,'4'],[5/6,'5'],[1,'6 s']],{c:50})+
  [0,1,2,6].map(i=>b(i===6?2:1,tron('users',220+i*1480/6,495,84,m.lam)+chu(220+i*1480/6,335,'30',m.lam,66))).join('')+
  b(3,chu(960,885,'5 retries per group',m.nau,50)+md('a',chu(1230,370,'Receive first',m.do,52))+
    chu(1230,500,'Then process up to 8',m.luc,46)),6);

them('vuot','Khay chạy đúng, lớp vẫn quá đông',[
  'Lần đầu, quầy cứ nhìn số ghế lúc mở cửa nên nhận hết.',
  '{1}Đồng hồ vừa sang giây thứ hai, khay có bảy mươi tư đơn ngay trước khi làm, {2}rút tám đơn thì còn sáu mươi sáu.',
  '{3}Cuối buổi, khay đã trống mà {a}một trăm hai mươi người đều được báo có chỗ trong phòng sáu mươi ghế.',
  'Người xử lý làm đúng từng tờ, chỉ có căn phòng là không chịu nở ra.'
],'An orderly queue can still oversell',
  b(1,chu(480,315,'Before processing',m.nau,52)+bt('inbox',480,535,255,m.cam)+chu(480,770,'74 pending',m.nau,68))+
  b(2,mt(860,530,1100,530,'− 8',m.lam,{c:60,dy:-70})+chu(1420,315,'After processing',m.lam,52)+
    bt('inbox',1420,535,255,m.lam)+chu(1420,770,'66 pending',m.lam,68))+
  b(3,md('a',chu(960,905,'120 confirmed for 60 seats',m.do,58))),6);

them('vua','Khay có giới hạn',[
  'Lần sau, quầy kiểm cả ghế và chỗ trong khay, nên {1}nhóm đầu chỉ nộp được hai mươi bốn đơn.',
  '{2}Làm xong tám đơn thì còn mười sáu, vậy hai nhóm sau mỗi nhóm thêm được tám.',
  '{3}Cộng lại có {a}bốn mươi người được nhận trong chín mươi người đầu, còn năm mươi người nghe báo bận.',
  'Nhóm cuối lấy hai mươi ghế còn lại, mười người nghe báo hết chỗ. Lần này, người đợi lâu nhất chờ hai vòng thay vì chín.'
],'The tray fills before the room does',
  b(1,chu(960,280,'First wave: 24 accepted',m.lam,58))+
  phan(160,380,1600,155,[['24',24,m.lam,1],['8',8,m.cam,2],['8',8,m.nau,2],['20 later',20,m.luc,3]],{c:60})+
  b(2,chu(960,645,'24 + 8 + 8 = 40',m.nau,62))+
  b(3,md('a',chu(550,760,'40 accepted, 50 busy',m.lam,50))+chu(1380,760,'20 accepted, 10 turned away',m.luc,48)+chu(960,905,'Longest wait: 9 rounds → 2 rounds',m.luc,52)),6);

them('kexau','Giữ ghế đến hết hạn',[
  'Có người cứ đặt thẻ lên ghế, để hết hạn rồi đặt tiếp, khiến cả lớp nhìn vào lúc nào cũng thấy hết chỗ.',
  '{1}Mình đếm {a}lượt giữ còn hiệu lực theo tài khoản đã xác thực và đặt giới hạn cho cùng khung giờ.',
  '{2}Bạn kiểm tra những lần hết hạn liên tiếp trước khi khoá tài khoản, vì thanh toán chậm cũng có thể gây ra cảnh ấy.',
  '{3}Còn lúc tra biên nhận, biết mã thôi chưa đủ, bạn phải kiểm tra quyền xem lịch.'
],'Repeated holds can block other students',
  bt('armchair',350,510,320,m.cam)+chu(350,770,'Held again',m.nau,52)+
  b(1,ten(540,510,750,510,{m:m.nau})+tron('user-check',925,510,138,m.lam)+md('a',chu(925,770,'Limit live holds',m.lam,48)))+
  b(2,ten(1090,510,1300,510,{m:m.lam})+tron('search',1480,510,138,m.luc)+chu(1480,770,'Check payment delays',m.luc,46))+
  b(3,chu(960,915,'Verify access to the receipt',m.nau,52)),7);

them('cty','Dừng đúng lớp để kiểm tra',[
  'Ở công ty, nếu máy dự phòng vừa lên mà đội trực chưa biết lượt giữ nào còn hiệu lực, mình tạm dừng nhận thêm cho buổi ấy.',
  '{1}Đội trực đối chiếu từng mã giữ với {a}bản ghi đặt phòng đã lưu, rồi mới mở lại khi biết chắc số ghế.',
  '{2}Bên hỗ trợ vẫn tra kết quả theo biên nhận trong lúc chờ.',
  '{3}Mình theo dõi đơn chờ lâu nhất của từng buổi và dành riêng vài người xử lý đơn cho các lớp ít sinh viên.'
],'Pause just the workshop with uncertain holds',
  den(285,260,480,'do')+chu(285,840,'Pause intake',m.do,48)+
  b(1,bt('database',950,405,220,m.lam)+md('a',chu(950,645,'Reconcile holds',m.lam,54))+chu(950,750,'Check bookings',m.lam,48))+
  b(2,bt('search',1585,405,220,m.luc)+chu(1585,645,'Keep lookup open',m.luc,48))+
  b(3,chu(1270,890,'Reserve workers for smaller classes',m.nau,52)),7);

them('pv','Phỏng vấn ở quầy',[
  'Người phỏng vấn hỏi, em dùng hàng đợi thì có tránh bán quá số ghế không?',
  '{1}Hàng đợi giúp em xử lý đều. Muốn giữ đúng số ghế, em kiểm tra {a}sức chứa ngay lúc giữ chỗ.',
  '{2}Cứ làm đúng thứ tự thì vẫn có thể nhận quá số ghế nếu mình không kiểm tra lúc giữ chỗ.',
  'Bạn có thể kể thêm chuyện cái khay chạy rất trật tự mà vẫn gửi một trăm hai mươi thư.'
],'“Does a queue prevent overselling?”',
  pvH('armchair','Check capacity when placing a hold','“Processing in order is enough”',{c:54}),8);

them('bt','Thử tranh ghế cuối',[
  'Bạn chạy lại mô phỏng với khay chỉ chứa mười sáu đơn, đoán số ghế còn lại sau khi gửi hết thư.',
  'Rồi khôi phục sức chứa ban đầu, giảm tốc độ xử lý còn một nửa và xem vì sao số lượt trùng thay đổi.',
  'Cuối cùng, viết kế hoạch thử trên LabFlow, cho hai người tranh ghế cuối và khởi động lại sau lúc ghi lượt giữ.',
  'Bạn đối chiếu trang trạng thái, bản ghi đã lưu và số lượt giữ còn hiệu lực trước lúc báo kết quả.'
],'Test the last seat across a restart',
  viec('Three tests at the desk',['Limit the tray to 16 forms','Halve the processing rate','Restart after recording a hold'],'coder/viet'),8);

them('tom','Chốt danh sách',[
  'Trước khi in danh sách, bạn nhớ {1}biên nhận chỉ báo đã nhận đơn, còn {2}ghế đang giữ cũng phải tính vào sức chứa.',
  '{3}Ghi việc cần làm cùng lượt giữ để máy dừng vẫn tìm lại được đơn.',
  '{4}Khi khay đầy, hãy giảm lượt nhận mới và giữ đường tra cứu cho người đã nộp.',
  'Nhưng nếu khay gần trống mà cả lớp vẫn trễ hẹn, bạn sẽ bỏ bớt việc nào để giữ phần chính hoạt động?'
],'Four checks before printing the list',
  nv('coder/mung',1535,945,460)+noi(1240,225,565,'Next: what to drop?',{duoi:1535,c:46})+
  [['receipt','Receipt: request accepted',m.lam],['armchair','Count every live hold',m.nau],['mail','Save the job with the hold',TIM],['gauge','Slow intake when full',m.luc]]
    .map(([ic,t,color],i)=>b(i+1,tron(ic,210,305+i*178,68,color)+T(330,305+i*178,t,{m:color,c:53,giua:true,a:'start'}))).join(''),8);
