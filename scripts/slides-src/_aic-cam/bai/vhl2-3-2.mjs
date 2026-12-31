import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 3.2 — Bốn tầng bộ đệm, giới hạn ở biên và phòng chờ ảo. Số lấy từ: goc/vhl-3-2.vi.txt, ví dụ hội trường, ảnh, diễn tập và mô phỏng mười giây.
export const meta = {
  so: '3.2', slug: '03-02-chan-cua', web: 'vhl-3-2-chan-cua',
  ten: 'Chặn ngay từ cửa', en: 'Stop it at the door', icon: '🚪', moc: 'Bộ đệm và phòng chờ',
  sau: '3.3 · Hàng đợi làm giảm xóc', chuong: CH[3],
  bar: [['users','The hall'],['image','Shared copies'],['layers','Four caches'],['gauge','Fair limits'],['ticket','Admission'],['clock','Ten seconds'],['shield-check','Pass checks'],['flag','Your turn']],
  lienKet: [['Thiết kế hệ thống','cuongthai.com/courses/system-design','cho'],['Redis','cuongthai.com/courses/redis','tang']],
  hoi: ['Bạn đã có giấy phép vào đặt phòng. Bạn đã có chỗ chưa?', 'Bạn mới có quyền gửi yêu cầu đặt. Dịch vụ vẫn phải kiểm tra chỗ thật.', 'Chỉ báo đã có chỗ khi nhận được xác nhận đặt phòng.']
};

const txt = (x,y,t,color=m.xam,c=54) => T(x,y,t,{m:color,c,giua:true});
const tag = (x,y,t,color) => txt(x,y,t,color,48);

them('on','Cả hội trường cùng bấm',[
  'Bảy giờ năm mươi lăm, giảng viên vừa chiếu đường dẫn lên màn hình thì cả hội trường cùng mở trang đăng ký phòng thực hành.',
  'Hai mươi bạn đầu xem được lịch, còn các bạn sau đều bị báo gửi quá nhiều yêu cầu.',
  'Bạn trực thấy hàng trăm lượt từ đúng một địa chỉ, mà còn năm phút nữa mới mở đăng ký.',
  'Mình sẽ cùng bạn tìm cách cho cả lớp xem lịch mà vẫn chừa sức máy để nhận lượt đặt.'
],bia('One address\nA whole hall','Who gets through when everyone clicks?',bt('projector',1440,350,250,m.lam)+nv('builder/ngac',1440,945,390)));

them('gap','Tờ gấp ở cổng hội chợ',[
  'Bạn dắt cả lớp đi hội chợ công nghệ, ai cũng muốn tìm gian có bàn tập hàn.',
  '{1}Nếu từng bạn phải vào tận ban tổ chức hỏi đường, mình sợ tới gian hàng thì hội chợ đã tan.',
  '{2}Vậy mình đem {a}tờ gấp có ảnh và sơ đồ ra từng cổng, để mọi người lấy ngay khi đến.',
  '{3}Bạn đã lấy một tờ rồi thì lần sau cứ mở túi ra xem, khỏi xin thêm.'
],'A map at each entrance saves a trip',
  tron('building-2',960,320,100,m.nau)+tag(960,465,'Fair office',m.nau)+
  b(1,bt('users',285,765,220,m.lam)+ten(390,680,835,380,{m:m.do,day:11,net:'22 16'})+tag(365,450,'Ask inside',m.do))+
  b(2,[590,960,1330].map(x=>bt('map',x,700,180,m.cam)+ten(960+(x-960)*0.24,495,x,585,{m:m.cam,day:8})).join('')+
    md('a',txt(960,895,'Copies at the gates',m.nau,56)))+
  b(3,ten(1440,700,1550,700,{m:m.luc})+bt('backpack',1680,700,195,m.luc)+tag(1680,865,'Keep yours',m.luc)),1);

them('doan1','In chung được gì?',[
  'Bản mẫu tờ gấp cho trang đặt phòng còn có thông tin riêng của từng bạn.',
  'Bạn phát chung phần nào, một là vị trí trong hàng, hai là ảnh bàn hàn có tên theo phiên bản, hay ba là lịch đặt riêng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn {a}tấm ảnh, vì ai cũng xem cùng một bản, còn vị trí gắn với từng vé và lịch đặt là chuyện riêng của bạn.'
],'What can everyone share?',
  cau3(hoiH('map'),460,['Your place in line','A versioned public photo','Your personal bookings'],1,'translator/nghi')+
  b(1,md('a',tag(285,348,'Public photo',m.luc))),2);

them('anh','Bản mới có tên mới',[
  'Tấm ảnh ấy giống tờ gấp bạn đã bỏ túi, vì {1}trình duyệt có thể mở lại bản đã lưu trên máy.',
  '{2}Lần đầu, một máy gần người xem ở {a}biên mạng có thể trả ảnh ngay, như người phát tờ gấp ở cổng.',
  'Mạng phân phối các bản sao ấy gọi là CDN, khi thiếu ảnh thì máy ở biên mới hỏi nơi giữ bản gốc.',
  '{3}Đổi ảnh thì đổi tên tệp, còn trang nào vẫn trỏ về tên cũ thì bạn nhớ giữ ảnh cũ.'
],'A new photo gets a new name',
  (() => {
    const S=sodo();
    return S.nut('u',320,470,'Browser',{loai:'web',w:375,h:220,c:52})+
      b(1,bt('image',320,785,148,m.lam)+tag(320,920,'Saved copy',m.lam))+
      b(2,S.nut('e',960,470,'CDN edge',{loai:'cdn',w:365,h:220,c:50,mk:'a'})+
        S.nut('o',1600,470,'Origin',{loai:'app',w:365,h:220,c:52})+
        S.day('e','u',{t:'Photo',c:48,dy:-60,m:m.luc})+S.day('e','o',{t:'Miss',c:48,dy:-60,m:m.do,net:true}))+
      b(3,bt('images',960,785,148,m.cam)+tag(960,920,'New name',m.nau)+
        bt('archive',1600,785,148,m.nau)+tag(1600,920,'Keep old photo',m.nau));
  })(),2);

them('saugb','Sáu gigabyte đi đâu?',[
  'Mình tính thử xem phát tờ gấp ở cổng giúp giảm bao nhiêu việc nhé.',
  '{1}Hai mươi nghìn trình duyệt cùng lấy một tấm ảnh ba trăm kilobyte, mỗi máy lấy một lần.',
  '{2}Nhân lên là sáu triệu kilobyte, tức {a}sáu gigabyte tính theo hệ thập phân.',
  '{3}Nếu mọi điểm đã có ảnh, người xem vẫn nhận đủ mà máy gốc chẳng phải gửi tấm nào trong giờ cao điểm.',
  'Đổi ảnh sát giờ thì phải đếm lại số điểm cần bản mới.'
],'Warm caches deliver 6 GB without origin traffic',
  bt('image',285,400,225,m.lam)+bt('users',960,400,225,m.cam)+bt('server',1630,400,225,m.luc)+
  b(1,txt(285,620,'300 KB',m.lam,72)+txt(960,620,'20,000 browsers',m.nau,60)+txt(605,620,'×',m.xam,68))+
  b(2,txt(1305,620,'=',m.xam,68)+md('a',txt(1630,620,'6 GB',m.luc,72))+
    txt(960,785,'6,000,000 KB delivered to viewers',m.luc,56))+
  b(3,txt(960,910,'Origin fetches at peak: 0',m.nau,50)),2);

them('tang','Ai giữ tờ nào?',[
  'Khi bạn hỏi mô tả phòng, nơi nào có sẵn bản dùng được thì trả lời ngay, gọi là trúng bộ đệm.',
  '{1}Nếu trình duyệt và máy ở biên đều thiếu bản, yêu cầu tới {a}nginx.',
  'Phần mềm này đứng trước ứng dụng và có thể trả lại câu trả lời đã lưu.',
  '{2}Nếu nginx cũng thiếu, ứng dụng hỏi Redis xem có sẵn dữ liệu để dựng bản mô tả không.',
  '{3}Khi Redis báo chưa có, chính ứng dụng mới đi đọc cơ sở dữ liệu.'
],'A miss sends the request one step further',
  (() => {
    const S=sodo();
    const stations=[['b','Browser','web'],['e','CDN','cdn'],['n','nginx','cache'],['a','API','app']];
    return stations.map(([id,name,loai],i)=>S.nut(id,270+i*460,375,name,{loai,w:295,h:195,c:50,mk:i===2?'a':undefined})).join('')+
      b(1,S.day('b','e',{t:'Miss',c:44,m:m.do,dy:-60})+S.day('e','n',{t:'Miss',c:44,m:m.do,dy:-60})+
        tag(1190,560,'Full reply',m.do))+
      b(2,S.day('n','a',{t:'Miss',c:44,m:m.do,dy:-60})+S.nut('r',1650,800,'Redis',{loai:'cache',w:300,h:190,c:50,m:TIM})+
        S.day('a','r',{t:'Lookup',c:44,dx:-112,o1:-55,o2:-55,m:TIM}))+
      b(3,S.day('r','a',{t:'Miss',c:44,dx:75,o1:32,o2:32,m:m.do,net:true})+
        S.nut('s',365,800,'SQL',{loai:'db',w:340,h:190,c:52})+
        '<path d="M1535 485 V505 H1355 V800 H630" stroke="'+m.luc+'" stroke-width="8" fill="none" stroke-linejoin="round"/>'+
        ten(630,800,550,800,{m:m.luc})+tag(970,730,'API reads the database',m.luc));
  })(),3);

them('tuoi','Tờ gấp đã cũ bao lâu?',[
  'Tờ gấp vừa phát ở cổng, nhưng liệu ban tổ chức có vừa in nó không?',
  '{1}Giả sử bản trong cùng được giữ mười giây, rồi {2}ngay trước lúc hết hạn, tầng ngoài lấy bản ấy về và tính lại từ đầu.',
  '{3}Thêm gần mười giây nữa, bạn có thể đọc dữ liệu đã cũ {a}gần hai mươi giây.',
  'Mình ghi kèm giờ tạo bản gốc để người đọc biết dữ liệu đã cũ bao lâu.'
],'Two ten-second caches can nearly double the age',
  truc(390,760,1290,[[0,'0 s'],[0.5,'10 s'],[1,'20 s']],{c:50})+
  tag(235,380,'Inner cache',m.lam)+tag(235,600,'Outer cache',m.cam)+
  b(1,phan(390,305,645,150,[['10 seconds',10,m.lam]],{c:54}))+
  b(2,phan(1015,525,645,150,[['10 more seconds',10,m.cam]],{c:52})+
    ten(1015,465,1015,510,{m:m.do,day:7})+tag(1410,390,'Copy before expiry',m.do))+
  b(3,md('a',txt(960,915,'Data age: almost 20 seconds',m.do,58))),3);

them('lich','Chỗ trống và chỗ của bạn',[
  'Tờ gấp ghi được số bàn trống lúc in, còn lịch của bạn thì phải tra riêng.',
  '{1}Với số chỗ trống, mình ghi rõ {a}giờ cập nhật, để bạn biết con số ấy có thể đã đổi.',
  '{2}Lịch riêng cần xác thực và phải tắt chế độ lưu chung, kể cả khi hai bạn ngồi cạnh nhau.',
  '{3}Còn muốn báo bạn đã có chỗ, dịch vụ phải kiểm tra lại chỗ thật và xác nhận lượt đặt.'
],'A free place still needs confirmation',
  b(1,bt('clock',320,380,185,m.cam)+txt(320,630,'Free places',m.nau,55)+md('a',tag(320,735,'As of 07:59:58',m.nau)))+
  b(2,bt('lock-keyhole',960,380,185,m.lam)+txt(960,630,'My timetable',m.lam,55)+tag(960,735,'Private access',m.lam))+
  b(3,bt('ticket-check',1600,380,185,m.luc)+txt(1600,630,'My booking',m.luc,55)+tag(1600,735,'Confirmed only',m.luc)+
    txt(960,905,'Check availability again when booking',m.xam,52)),3);

them('diachi','Cả lớp chung một địa chỉ',[
  'Quay lại hội trường, vì sao người gác cổng đếm cả lớp như một người?',
  '{1}Cả lớp dùng chung mạng nên máy chủ thấy mọi lượt đến từ cùng một địa chỉ mạng, gọi là IP.',
  'Vậy {a}hai mươi lượt mỗi giây là giới hạn cho cả lớp.',
  '{2}Trong bài thử, bốn mươi người bấm ba lần mỗi người, mà những bạn đầu bấm liền tay.',
  '{3}Bảy bạn đầu đã dùng hết hai mươi lượt, nên bạn thứ tám bấm ba lần thì cả ba đều bị chặn.'
],'One IP gives the hall a shared limit',
  luoi(115,275,640,[[40,m.lam]],{cot:8,n:40})+tag(435,770,'40 students',m.lam)+
  b(1,bt('wifi',1010,430,180,m.cam)+md('a',tag(1010,630,'20 calls per second',m.nau))+
    ten(790,435,885,435,{m:m.cam})+ten(1130,435,1310,435,{m:m.cam}))+
  b(2,tag(435,875,'3 clicks each',m.lam))+
  b(3,luoi(1350,275,420,[[7,m.luc]],{cot:8,n:40})+txt(1560,710,'7 get through',m.luc,54)+tag(1560,815,'33 get no turn',m.do)),4);

them('rieng','Chừa đường hỏi kết quả',[
  'Với mỗi tài khoản đã xác thực, mình {1}cho đặt một lần mỗi giây để cả bốn mươi bạn đều có cơ hội.',
  'Dù họ bấm trên điện thoại hay máy tính, mình vẫn trừ vào cùng hạn mức đặt phòng.',
  '{2}Mình chừa lượt riêng để {a}tra kết quả, vì bạn vừa gửi đơn vẫn cần biết chuyện gì đã xảy ra.',
  '{3}Khi hết lượt, mình báo phải chờ bao lâu rồi thử xem giao diện có thật sự chịu đợi không.'
],'A status check needs its own allowance',
  (() => {
    const S=sodo();
    return S.nut('p',275,355,'Phone',{loai:'phone',w:330,h:190,c:48})+S.nut('w',275,735,'Browser',{loai:'web',w:330,h:190,c:48})+
      b(1,S.nut('b',960,360,'Booking',{ic:'ticket',w:480,h:230,c:54,p:'1 per second',cp:44,m:m.cam})+
        S.day('p','b',{m:m.cam,o2:-55})+S.day('w','b',{m:m.cam,o2:55}))+
      b(2,S.nut('s',960,760,'Check status',{ic:'search',w:480,h:210,c:52,m:m.luc,mk:'a'})+
        S.day('w','s',{m:m.luc,o1:40}))+
      b(3,S.nut('r',1595,360,'429',{ic:'timer',w:405,h:230,c:56,p:'Wait before retrying',cp:44,m:m.do})+
        S.day('b','r',{m:m.do})+tag(1590,760,'Status allowed',m.luc));
  })(),4);

them('cho','Vé xếp hàng và giấy phép',[
  'Cả lớp đều được bấm, nhưng nếu chỉ có vài bàn hàn thì mình vẫn phải hẹn từng nhóm vào thử.',
  '{1}Trình duyệt nhận vé giữ thứ tự bên ngoài dịch vụ đặt phòng, trong một {a}phòng chờ ảo.',
  '{2}Tới lượt, bạn nhận giấy phép ngắn hạn để sang bước đặt, giống như được mời vào gian hàng.',
  '{3}Bạn vẫn có thể thấy hết chỗ, nên trên màn hình mình chỉ báo bạn đã được vào đặt.'
],'A queue ticket holds your place in line',
  tt([['Browser','monitor',m.lam],['Waiting room','users',m.cam],['Booking','ticket',m.luc]],[
    [1,2,'Join the line',1,{}],[2,1,'Queue ticket',1,{tra:true,mk:'a'}],
    [2,1,'Short-lived pass',2,{tra:true}],[1,3,'Try to book',2,{m:m.lam}],
    [3,1,'May be full',3,{tra:true,m:m.do}]
  ],{c:46,bw:470}),5);

them('doan2','Cấp bao nhiêu giấy phép?',[
  'Trong buổi diễn tập, máy vẫn trả lời đúng hẹn khi nhận một trăm năm mươi lệnh ghi mỗi giây.',
  'Việc thường ngày dùng ba mươi lượt, còn mỗi người mới vào ghi ngay hai lần, vậy bạn cho bao nhiêu người vào mỗi giây?',
  'Một là một trăm hai mươi, hai là bảy mươi lăm, hay ba là sáu mươi?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn {a}sáu mươi, vì phải trừ phần việc thường ngày rồi chia đôi, còn bảy mươi lăm thì quên trừ.'
],'How many people can enter each second?',
  cau3(hoiH('gauge'),460,['120 people','75 people','60 people'],2,'buddy/nghi')+
    b(1,md('a',tag(285,345,'120 / 2 = 60',m.luc))),5);

them('tocdo','Từ sức ghi đến giờ hẹn',[
  'Mình dùng con số ấy để tính giờ hẹn ở cổng nhé.',
  '{1}Trừ ba mươi lượt thường ngày khỏi một trăm năm mươi, bạn còn một trăm hai mươi lượt ghi mỗi giây.',
  '{2}Chia cho hai lượt mỗi người, bạn cho vào sáu mươi người mỗi giây.',
  '{3}Vậy một nghìn tám trăm người sẽ vào hết sau {a}ba mươi giây, nếu tốc độ giữ nguyên và không ai chen lên trước.'
],'Steady admission makes the wait predictable',
  tinh([['Writes per second','150 − 30','120 left',m.lam],['People per second','120 / 2','60 admitted',m.nau],['People in line','1,800 / 60','30 seconds',m.luc,'a']],{c:52,chia:[0.38,0.28]}),5);

them('dong','Lúc cả nhóm cùng bấm',[
  'Nhưng vào gian hàng rồi, có bạn còn đứng chọn giờ cả phút mới bấm gửi.',
  '{1}Nếu cả nhóm cùng đợi đến sát giờ chốt đăng ký mới bấm, lệnh ghi vẫn dồn lại dù bạn phát vé đều.',
  '{2}Mình giới hạn thêm số lượt đặt đang xử lý, rồi nhìn {a}lượt ghi đợi lâu nhất để quyết định giảm tốc độ vào.',
  '{3}Đợi hàng bên trong vơi bớt rồi tăng từng bước nhỏ, còn giờ hẹn chưa chắc thì báo một khoảng.'
],'Steady entry can still lead to a burst',
  truc(440,835,1180,[[0,'Entry'],[1,'Shared deadline']],{c:46})+
  tag(260,360,'Passes',m.lam)+tag(260,590,'Writes',m.do)+
  b(1,Array.from({length:6},(_,i)=>bt('ticket',490+190*i,360,95,m.lam)).join('')+
    ten(1480,425,1580,545,{m:m.cam,day:10})+
    Array.from({length:6},(_,i)=>hop(1375+i*45,570,30,110,{n:m.do,r:8})).join(''))+
  b(2,md('a',tag(845,620,'Oldest write waiting?',m.do)))+
  b(3,tag(860,745,'Slow entry, then raise it gradually',m.luc)),5);

them('lab','Mười giây ở một cổng',[
  'Mình mở hội chợ trên máy thử trong mười giây, cho một nghìn hai trăm người đi qua cùng một cổng.',
  '{1}Mỗi giây, mỗi người tải một trang và một ảnh, nên giây đầu có hai nghìn bốn trăm lượt lấy tệp.',
  '{2}Trong ba giây đầu, mỗi người còn hỏi về một trong mười hai phòng.',
  '{3}Nếu chưa lưu bản sao ở đâu, riêng giây đầu máy gốc đã nhận {a}ba nghìn sáu trăm lượt, chưa tính đọc cơ sở dữ liệu.'
],'The first second brings 3,600 origin requests',
  b(1,bt('file-text',370,380,215,m.lam)+bt('image',670,380,215,m.lam)+txt(520,640,'2,400 file requests',m.lam,60))+
  b(2,bt('door-open',1450,380,230,m.cam)+txt(1450,640,'1,200 room queries',m.nau,58))+
  txt(960,445,'+',m.xam,90)+
  b(3,md('a',txt(960,855,'2,400 + 1,200 = 3,600',m.do,80))),6);

them('luu','Tờ gấp đã tới tay',[
  'Lần này mình bật bộ đệm, và trong mô hình, người đầu lấy xong thì người kế tiếp mới hỏi.',
  '{1}Hai lượt lấy bản gốc là đủ cho cổng phát gần hai nghìn bốn trăm bản còn lại ngay giây đầu.',
  '{2}Trong chín giây tiếp theo, trình duyệt mở bản đã lưu nên hơn hai mươi mốt nghìn lượt dừng ngay trên máy người xem.',
  '{3}Còn với mô tả phòng, mỗi giây chỉ {a}lượt đầu của từng phòng đi tới ứng dụng.'
],'Only two file requests reach the origin',
  phan(140,295,1640,150,[['',2,m.do,1],['2,398 at the CDN',2398,m.cam,1]],{c:56})+
  b(1,tag(960,530,'First second: 2 fetches from origin',m.nau))+
  b(2,phan(140,625,1640,145,[['21,600 browser hits over the next 9 seconds',21600,m.lam]],{c:50}))+
  b(3,md('a',txt(960,900,'Room queries: 12 API calls per active second',m.luc,52))),6);

them('do', 'Thêm phòng chờ lại tốn công',[
  'Mô tả hết hạn mỗi giây, còn Redis giữ dữ liệu phòng suốt buổi thử.',
  '{1}Khi không có phòng chờ, mười hai phòng được hỏi trong ba giây, nên ứng dụng nhận ba mươi sáu lượt.',
  '{2}Phòng chờ gộp các lượt xin vào của cùng một người, nên chỉ còn một nghìn hai trăm người xếp hàng.',
  'Mỗi giây cho qua một trăm hai mươi người thì các lượt hỏi rải ra {a}suốt mười giây.',
  '{3}Ứng dụng nhận tới một trăm hai mươi lượt, nhưng vẫn chỉ phải đọc cơ sở dữ liệu mười hai lần.'
],'A longer wait can mean more API calls',
  truc(370,780,1320,[[0,'Start'],[0.3,'3 s'],[1,'10 s']],{c:48})+
  tag(220,370,'No queue',m.lam)+tag(220,625,'Queue',m.cam)+
  b(1,phan(370,295,396,150,[['36 calls',36,m.lam]],{c:50})+tag(1200,370,'12 rooms × 3 seconds',m.lam))+
  b(2,phan(370,550,1320,150,[['12 rooms × 10 seconds',120,m.cam,2,'a']],{c:52}))+
  b(3,tag(960,925,'120 API calls, still only 12 SQL reads',m.luc)),6);

them('kexau','Giấy phép bị sao chép',[
  'Có người chụp lại giấy phép vào gian hàng rồi đem bán cho khách đang đứng cuối hàng.',
  '{1}Vậy mình gắn giấy phép với đúng sự kiện và phiên đã xác thực, rồi kiểm tra thật giả và hạn dùng ở cửa.',
  '{2}Mỗi giấy phép chỉ dùng {a}một lần, nhưng nếu bạn mất mạng rồi nối lại thì vẫn được lấy lại lượt đã cấp.',
  '{3}Mình cũng chặn đường vòng vào máy gốc, kẻo người bán vé lại mách khách đi cửa sau.'
],'The gate checks who owns the pass',
  bt('copy',295,405,220,m.do)+tag(295,630,'Copied pass',m.do)+
  b(1,ten(430,405,720,405,{m:m.do})+bt('shield-check',960,405,260,m.luc)+tag(960,630,'Event, session, expiry',m.luc)+tag(960,725,'Reject mismatches',m.do))+
  b(2,ten(1130,405,1420,405,{m:m.luc})+bt('ticket-check',1610,405,220,m.luc)+md('a',tag(1610,630,'Use once',m.luc)))+
  b(3,txt(960,860,'Block direct access to the origin',m.do,60)),7);

them('cty','Cả hàng cùng hỏi bao giờ tới lượt',[
  'Khi trực ở công ty, bạn để ý xem khách hỏi bao giờ tới lượt mình thường xuyên đến đâu.',
  '{1}Nếu ba mươi nghìn người hỏi mỗi giây một lần, máy đã nhận {a}ba mươi nghìn lượt mỗi giây dù chưa cho ai vào.',
  '{2}Đội vận hành đưa trang chờ và tiến độ chung ra biên, giữ kín vé riêng rồi rải giờ kiểm tra.',
  'Bạn thử tải lại trang xem còn đúng thứ tự không, rồi đổi tốc độ phát vé để kiểm tra giờ hẹn.'
],'Polling can overload the booking service',
  b(1,txt(960,285,'30,000 people × 1 check per second',m.do,62)+
    md('a',txt(960,415,'30,000 requests per second',m.do,72)))+
  b(2,tron('users',300,730,105,m.lam)+mt(430,730,815,730,'Progress',m.lam,{dy:-58,c:46})+
    tron('globe',960,730,105,m.cam)+mt(1090,730,1470,730,'Private ticket',m.luc,{dy:-58,c:46})+
    tron('lock',1615,730,105,m.luc)+tag(300,905,'Spread checks',m.lam)+tag(960,905,'Edge',m.nau)+tag(1615,905,'Keep private',m.luc)),7);

them('pv','Phỏng vấn ở cửa',[
  'Người phỏng vấn hỏi, trang đã có bộ đệm tốt rồi, sao em còn bắt khách ngồi chờ?',
  '{1}Xem tờ gấp thì nhẹ, nhưng bấm đặt là {a}ghi dữ liệu, nên em chọn tốc độ vào theo sức ghi đã đo.',
  'Em còn theo dõi thời gian chờ của lượt ghi lâu nhất để biết khi nào cần giảm tốc độ.',
  '{2}Nếu chỉ nhìn tốc độ tải ảnh thì mình vẫn chưa biết máy ghi được bao nhiêu đơn cùng lúc.'
],'“Why queue when the page is already fast?”',
  pvH('gauge','Measure write capacity and watch the oldest request','“Fast photos mean safe bookings”',{c:52}),8);

them('bt','Thử đổi luật ở cửa',[
  'Bạn chạy lại mô phỏng với tám mươi người qua cửa mỗi giây, đoán số người còn chờ rồi kiểm tra số lượt đọc cơ sở dữ liệu.',
  'Sau đó giữ mô tả phòng trong hai vòng trọn vẹn, xem câu hỏi đầu vòng thứ hai dừng ở đâu.',
  'Cuối cùng, vẽ đường đi của ảnh, lịch học và lượt đặt riêng trên LabFlow, ghi tuổi tối đa của mỗi bản sao.',
  'Bạn dùng hai tài khoản thử cùng mạng để xem có ai nhận nhầm lịch của bạn mình không.'
],'Test the gate with two accounts',
  viec('Change one rule at a time',['Admit 80 people per second','Keep descriptions for two rounds','Check privacy on one network'],'coder/viet'),8);

them('tom','Cửa mở rồi',[
  'Bạn đã đưa cả lớp tới gian hàng, nhớ {1}phát bản chung ở cổng và {2}giữ nguyên giờ tạo để tính tuổi thật.',
  '{3}Chia lượt theo tài khoản và hành động, rồi {4}chọn tốc độ cho vào theo sức ghi của máy.',
  'Hai bạn cùng bước tới bàn hàn cuối cùng, mỗi bạn đều có giấy phép hợp lệ.',
  'Làm sao nhận cả hai yêu cầu thật nhanh mà chỉ giao đúng một chỗ?'
],'A pass lets you try to book',
  nv('coder/mung',1525,945,460)+noi(1235,225,570,'Next: the last place',{duoi:1525,c:46})+
  [['map','Share public copies',m.lam],['clock','Keep the original time',m.nau],['user-check','Limit each action',m.cam],['gauge','Pace entry by write capacity',m.luc]]
    .map(([ic,t,color],i)=>b(i+1,bt(ic,205,305+178*i,116,color)+T(320,305+178*i,t,{c:52,a:'start',m:color,giua:true}))).join(''),8);
