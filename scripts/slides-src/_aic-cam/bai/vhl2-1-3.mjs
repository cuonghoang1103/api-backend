import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 1.3 — Chi tiêu ngân sách lỗi và quyết định phát hành. Số lấy từ: Demo 1, 2, 4, mẫu chính sách và tình huống 08:15.
export const meta = {
  so:'1.3', slug:'01-03-ngan-sach', web:'vhl-1-3-ngan-sach',
  ten:'Ngân sách lỗi như công cụ ra quyết định: đóng băng, nhịp phát hành và cảnh báo tốc độ đốt',
  en:'Error budgets as a decision tool: freezes, release trains and burn-rate alerts',
  icon:'💰', moc:'Khi nào dừng phát hành', chuong:CH[1], sau:'1.4 · SLO của mình và SLA của nhà cung cấp: phép tính phụ thuộc và cách thiết kế né chúng',
  bar:[['wallet','The balance'],['calendar-clock','Release days'],['lock','The freeze'],['gauge','Burn rate'],['siren','Two windows'],['shield-check','Exceptions'],['file-check','Sign off'],['flag','Your turn']],
  lienKet:[['Observability','cuongthai.com/courses/observability-monitoring','toc'],['Web Security','cuongthai.com/courses/web-security','va']],
  hoi:['Ngân sách vừa về dương thì mở lại phát hành ngay chứ?', 'Còn phải kiểm tra cảnh báo và các việc phòng ngừa đã hoàn thành.', 'Hai trưởng nhóm vận hành và kỹ thuật cùng xác nhận mở lại.'] };

them('on','Hẹn lúc chín giờ',[
  'Bạn trực LabFlow vừa nghe sinh viên than bộ lọc phòng mới làm họ chờ mãi. Đúng tám giờ mười lăm, nhóm sản phẩm nhắn sang.',
  'Chín giờ mình đã hứa treo thông báo cho Đoàn trường, sửa xong thì đưa lên luôn nhé.',
  'Mà đúng lúc ấy, bên bảo mật lại báo có lỗi nghiêm trọng ở phần đăng nhập.',
  'Bạn cho bản nào qua trước? Mình sẽ cùng bạn mở sổ xem còn bao nhiêu vốn để mạo hiểm.'
],
  bia('Can we ship\nat nine?','A decision for the on-call team',bt('wallet',1440,365,235,m.cam)+nv('cuongmini/lo',1440,945,400)));

them('han','Đếm lượt được phép hỏng',[
  'Hồi được cho tiền tiêu vặt, mình hay ghi ra giấy cả tháng có bao nhiêu, rồi mỗi lần mua lại gạch đi một khoản.',
  'Với LabFlow, {1}mình hứa chín mươi chín phẩy chín phần trăm lượt đặt phòng hợp lệ sẽ được phục vụ tốt.',
  '{2}Cứ một nghìn lượt thì được phép hỏng một lượt.',
  '{3}Với một triệu hai trăm nghìn lượt trong ba mươi ngày, {a}ngân sách lỗi là một nghìn hai trăm lượt.',
  'Mỗi lượt hỏng là một khoản chi, mà một bạn có thể thử nhiều lần.'],
  'One failed attempt per thousand',
  tinh([['Target','100% − 99.9%','0.1% allowed'],['Valid attempts','Last 30 days','1,200,000',m.cam],['Error budget','1,200,000 × 0.001','1,200',m.luc,'a']],{c:52,chia:[0.32,0.37]}),1);

them('lich','Hẹn giờ chi',[
  'Mình hẹn ngày mua đồ để khỏi vừa thấy món gì thích là mở ví, còn đội kỹ thuật thì {1}hẹn phát hành vào thứ ba và thứ năm.',
  'Nếu chuyến sáng khởi hành lúc mười giờ, {2}bản nào qua đủ kiểm thử trước {a}chín giờ bốn mươi lăm thì được xét lên chuyến ấy.',
  '{3}Trễ hẹn thì chờ chuyến sau, vì mình vẫn còn phải xem số dư.'],
  'A release train runs on a fixed schedule',
  truc(240,625,1420,[[0,'09:45',m.cam],[0.5,'10:00',m.lam],[1,'Thursday',m.luc]],{c:54})+
  b(1,bt('calendar-clock',950,345,185,m.lam)+T(950,510,'Tuesday and Thursday',{c:56,m:m.lam}))+
  b(2,md('a',T(240,820,'Tests passed?',{c:54,m:m.cam}))+T(945,820,'Release review',{c:54,m:m.lam}))+
  b(3,mt(1150,735,1580,735,'Late change',m.do,{dy:-55})+T(1650,820,'Next slot',{c:52,m:m.luc})),2);

them('xanh','Ngày thứ năm',[
  'Ngày thứ năm trong mô phỏng, {1}mình đã tiêu một trăm bốn mươi lượt, {2}còn hơn tám mươi tám phần trăm trong ví.',
  'Vì còn trên một nửa nên {3}đội giữ lịch bình thường và có thể thử tính năng mới với {a}một nhóm nhỏ trước.',
  'Nếu chạy ổn mới mở rộng, vì ví còn dày thì mình vẫn tiếc tiền như thường.'],
  'Day 5 leaves room for new features',
  T(960,290,'1,200 allowed failures',{c:62})+
  phan(160,395,1600,150,[['140',140,m.do,1],['1,060 left',1060,m.luc,2]])+
  b(2,T(960,675,'88.3% remaining',{c:80,m:m.luc}))+
  b(3,bt('users',420,840,130,m.lam)+md('a',T(1060,860,'Start with a small group',{c:60,m:m.lam}))),2);

them('vang','Bớt một nửa',[
  'Đến ngày mười hai, lỗi kết nối cơ sở dữ liệu và một đợt tăng tải kéo {1}số dư xuống còn hơn bốn mươi ba phần trăm.',
  'Lúc này {2}mình vẫn giữ hai buổi hẹn, nhưng {3}mỗi buổi chỉ đưa lên {a}một nửa số thay đổi.',
  'Đội cũng chờ lâu hơn giữa các lần mở rộng và chuẩn bị sẵn đường quay lại bản cũ.'],
  'Day 12 halves the changes per release',
  T(960,285,'20% < balance ≤ 50%',{c:58,m:m.cam})+
  b(1,muc(160,430,1600,'520 of 1,200 left',520/1200,'43.3%',{c:56,h:100,m:m.cam}))+
  b(2,T(400,695,'Tuesday',{c:55})+T(400,840,'Thursday',{c:55}))+
  b(3,md('a',T(1120,695,'Half the changes',{c:59,m:m.cam}))+T(1120,840,'Half the changes',{c:59,m:m.cam})),2);

them('doan1','Thay đổi đã qua kiểm thử',[
  'Ngày mười chín, ví chỉ còn mười lăm phần trăm mà nhóm vừa kiểm thử xong một đợt nâng cấp lớn.',
  'Bạn chọn cách nào?', 'Một là đẩy như cũ vì đã kiểm thử, hai là hoãn nâng cấp và chỉ nhận bản sửa nhỏ, ba là ngừng luôn mọi bản sửa.',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn hai, vì kiểm thử giúp giảm rủi ro nhưng chỉ cần một vụ nữa là có thể hết sạch tiền.'],
  'Day 19 leaves 15% of the budget',
  cau3(hoiH('database'),460,['Ship the upgrade','Allow small fixes only','Stop all fixes'],1,'builder/nghi'),2);

them('cam','Một lần mua quá tay',[
  'Khi ví còn tối đa một phần năm mà chưa cạn, {1}đội chỉ phát hành mỗi tuần một lần và dành ít nhất nửa sức giữ hệ thống ổn định.',
  'Riêng vụ thiếu chỉ mục hôm ấy đã làm {2}ba trăm mười lượt bị lỗi, vượt {a}mốc hai trăm bốn mươi của một sự cố.',
  '{3}Vậy đội phải tìm nguyên nhân và giao việc ngăn tái diễn ngay, dù ví chưa hết.'],
  'One incident can trigger a review',
  T(960,290,'Review at 20% of the budget',{c:62})+
  b(1,bt('calendar-clock',340,505,190,m.cam)+T(340,690,'Once a week',{c:52,m:m.cam}))+
  b(2,cdung([['Review threshold',240,m.cam,'a'],['Missing index',310,m.do]],{x:750,w:1010,y:725,h:320,max:350,c:62,cn:48}))+
  b(3,T(960,915,'Assign a preventive fix',{c:60,m:m.lam})),2);

them('do','Ví âm',[
  'Ngày hai mươi bốn, một lần đổi cấu trúc dữ liệu ngay giờ đông làm {1}tổng lượt lỗi lên một nghìn ba trăm hai mươi.',
  'Vậy {2}mình đã tiêu quá {a}một trăm hai mươi lượt, mà cứ hết tiền là đội tạm dừng phát hành tính năng mới.',
  'Đó là đóng băng tính năng, và {3}cả thay đổi cấu hình thường lệ cũng phải đợi vì chúng vẫn có thể làm khách gặp lỗi.'],
  'Day 24 crosses the limit',
  T(960,300,'1,200 allowed',{c:62})+
  b(1,phan(150,395,1620,150,[['1,200',1200,m.cam],['120',120,m.do]])+T(960,640,'1,320 failures',{c:65,m:m.do}))+
  b(2,md('a',T(960,765,'−120 remaining',{c:70,m:m.do})))+
  b(3,bt('lock',430,885,108,m.do)+T(1060,905,'Freeze features and routine settings',{c:52,m:m.do})),3);

them('toc','Hết tiền nhanh hay chậm',[
  'Nhưng chờ tới lúc ví âm mới hành động thì muộn, nên mình còn xem mỗi giờ đang tiêu nhanh đến đâu.',
  '{1}Nếu trong một khoảng vừa đo, cứ một trăm lượt có hai lượt lỗi thì tỉ lệ lỗi là hai phần trăm.',
  '{2}Mình lấy hai phần trăm chia cho một phần nghìn, ra {a}hai mươi. Tức là tỉ lệ lỗi cao gấp hai mươi lần mức cho phép.',
  'Tỉ số ấy gọi là tốc độ đốt ngân sách.'],
  'Burn rate compares two error rates',
  T(960,310,'Measured error rate / allowed rate',{c:62})+
  b(1,luoi(145,385,515,[[2,m.do],[98,m.luc]])+T(1200,505,'2 failures per 100',{c:70,m:m.do}))+
  b(2,md('a',T(1200,730,'2% / 0.1% = 20×',{c:82,m:m.lam}))),4);

them('gio','Đặt mốc báo động',[
  'Mình lấy mốc báo động mẫu là {1}mười bốn phẩy bốn lần mức cho phép.',
  'Để hiểu mốc này, bạn đổi ba mươi ngày ra {2}bảy trăm hai mươi giờ.',
  'Nếu lượng khách đều, {3}lấy mười bốn phẩy bốn chia cho bảy trăm hai mươi thì mỗi giờ bạn tiêu {a}hai phần trăm ngân sách.',
  'Cứ thế thì năm mươi giờ là hết ví, còn nếu khách đông hơn thì mình phải xem lại số lượt hỏng thực tế.'],
  'How fast could a full budget run out?',
  tinh([['Alert threshold','Fast page','14.4×'],['Budget period','30 × 24','720 hours',m.cam],['Per hour','14.4 / 720','2%',m.do,'a']],{c:51,cao:570,chia:[0.33,0.4]})+
  b(3,T(960,900,'Steady traffic: 720 / 14.4 = 50 hours',{c:57,m:m.lam})),4);

them('doan2','Hai khoảng nhìn sổ',[
  'Bây giờ có một đợt lỗi ngắn, tốc độ trong năm phút vừa rồi là hai mươi lần, nhưng cả giờ chỉ gần ba lần.',
  'Mình muốn bỏ qua đợt lỗi ngắn mà vẫn tắt chuông sớm khi dịch vụ đã ổn. Bạn chọn cách nào?', 'Một là chỉ xét năm phút, hai là chỉ xét cả giờ, ba là đợi cả hai cùng đạt mốc?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn ba. Cả giờ còn dưới mốc nên lần này mình chưa gọi.', 'Khi sửa xong, nhìn thêm năm phút gần nhất giúp mình tắt chuông sớm.'],
  'Which rule filters brief spikes and clears quickly?',
  cau3(T(960,280,'5 min: 20×     1 hour: 2.9×',{c:70,m:m.cam,giua:true})+T(960,385,'Threshold: 14.4×',{c:52,m:m.lam}),460,['Five minutes alone','One hour alone','Both windows together'],2,'translator/ngac'),5);


them('tat','Bao giờ im',[
  'Nếu chỉ nhìn cả giờ thì lỗi cũ vẫn nằm trong sổ khá lâu, nên mình thử so hai cách.',
  'Trong mô phỏng, {1}đợt lỗi kéo dài mười lăm phút và cả hai cách đều báo sau khoảng năm phút.',
  'Khi dịch vụ hồi phục, {2}cách chỉ nhìn một giờ còn kêu thêm năm mươi bốn phút.',
  '{3}Ghép thêm năm phút thì chỉ còn {a}bốn phút, vì tỉ lệ gần đây đã xuống dưới mốc dù sổ vẫn còn lỗi cũ.'],
  'The short window clears the alert sooner',
  T(960,295,'Minutes after recovery',{c:60})+
  b(1,T(960,390,'15-minute incident, both detect after 5 min',{c:52,m:m.lam}))+
  bieudo([['Hour alone',54,'54 min',m.do],['Both windows',4,'4 min',m.luc,'a']],{tu:2,y:445,cao:475,x:550,w:970,c:53}),5);

them('dem','Bốn lượt lúc ba giờ',[
  'Nhưng tới ba giờ sáng, {1}bốn lỗi trong hai mươi lượt đã thành hai trăm lần mức cho phép, mà cả giờ cũng vượt mốc.',
  '{2}Trong ví dụ này, mình đòi {a}ít nhất năm mươi lượt trong năm phút mới gọi trực theo quy tắc đó.',
  '{3}Ít khách thì dễ bỏ sót lúc sập hẳn, nên mình vẫn cho máy từ bên ngoài thử đặt phòng đều đặn.'],
  'A tiny sample can trigger both windows',
  T(960,290,'03:04',{c:72,m:m.nau})+
  b(1,T(490,475,'20% / 0.1% = 200×',{c:74,m:m.do})+T(490,580,'5 min: 4 of 20',{c:48})+T(1430,475,'1.67% / 0.1% ≈ 16.7×',{c:70,m:m.do})+T(1430,580,'1 hour: 4 of 240',{c:48}))+
  b(2,md('a',T(960,750,'20 attempts < 50 required',{c:65,m:m.cam})))+
  b(3,bt('scan-eye',435,880,105,m.lam)+T(1060,905,'Keep independent probes running',{c:52,m:m.lam})),5);

them('ri','Tiêu đều cũng nguy',[
  'Nếu mỗi ngày mình chỉ mua một món nhỏ thì ví vẫn vơi, dù chẳng hôm nào tiêu mạnh.',
  'Trong một đợt lỗi kéo dài sáu giờ, {1}mỗi trăm ba mươi lượt có một lượt hỏng, tức tốc độ {a}gần tám lần.',
  '{2}Mốc cao bỏ sót, nên {3}đội dùng thêm cặp sáu giờ và ba mươi phút, cùng đạt sáu lần là gọi trực.'],
  'A slower burn can still need a page',
  T(960,290,'1 failure per 130 attempts',{c:59})+
  b(1,muc(160,450,1600,'Observed burn',7.69/14.4,'7.69×',{c:55,h:110,m:m.cam,mk:'a'}))+
  b(2,T(1500,695,'14.4× missed',{c:57,m:m.do})+ten(1760,655,1760,598,{m:m.do}))+
  b(3,T(650,695,'6× reached',{c:57,m:m.luc})+ten(826,655,826,598,{m:m.luc})+T(960,895,'Check both 6 hours and 30 minutes',{c:59,m:m.lam})),5);

them('kexau','Hai ví riêng',[
  'Kẻ xấu biết đội dùng chung ví thì {1}có thể làm phần xuất báo cáo quá tải để ép cả nhóm đặt phòng dừng phát hành.',
  '{2}Mình tách ngân sách và giới hạn tần suất ở phần báo cáo, rồi {a}tách cả tài nguyên để lỗi bên ấy khó lan sang đặt phòng.',
  '{3}Nếu định dừng cả tổ chức thì phải có người xác nhận và đánh dấu lưu lượng tấn công trước.'],
  'Keep report traffic away from bookings',
  (()=>{const S=sodo();return S.nut('a',290,370,'Traffic',{ic:'bot',w:320,h:210,c:52,m:m.do})+
  S.nut('r',945,370,'Reports',{ic:'file-chart-column',w:385,h:210,c:54,m:m.cam})+
  S.nut('b',945,770,'Bookings',{ic:'calendar-check',w:385,h:210,c:54,m:m.lam})+
  b(1,S.day('a','r',{t:'Heavy',c:46,m:m.do}))+
  b(2,S.nut('x',1590,370,'Budget A',{ic:'wallet',w:375,h:205,c:53,m:m.cam})+S.nut('y',1590,770,'Budget B',{ic:'wallet',w:375,h:205,c:53,m:m.lam})+S.day('r','x')+S.day('b','y')+
  md('a',T(1230,580,'Separate capacity',{c:51,m:m.luc})))+
  b(3,bt('user-check',290,705,140,m.luc)+T(290,850,'Verify attacks',{c:50,m:m.luc}));})(),6);

them('va','Trở lại lúc tám giờ',[
  'Quay về ca trực lúc tám giờ mười lăm, {1}mình tắt bộ lọc chậm rồi xem tốc độ đốt trong năm phút có hạ không.',
  'Trong ca này, đội đã vượt ngân sách tám phần trăm nên {2}thông báo lúc chín giờ phải đợi.',
  'Riêng {3}lỗi đăng nhập nghiêm trọng thì mình xin phép {a}vá ngay theo quy định ngoại lệ.',
  'Để hở lỗi ấy chỉ vì hết ngân sách thì mình lại đẩy rủi ro sang sinh viên.'
],
  'A freeze still allows urgent fixes',
  (()=>{const S=sodo();return S.nut('g',945,565,'Release gate',{ic:'lock',w:420,h:220,c:53,m:m.do})+
  b(1,S.nut('f',310,565,'Slow filter',{ic:'filter-x',w:375,h:210,c:51,m:m.cam})+S.day('f','g')+T(618,500,'Disable',{c:46,m:m.nau})+T(945,300,'Balance: −8%',{c:68,m:m.do}))+
  b(2,S.nut('n',1590,365,'Banner',{ic:'pause',w:385,h:215,c:56,m:m.do})+S.day('g','n',{o1:-60,m:m.do}))+
  b(3,S.nut('p',1590,770,'Security fix',{ic:'shield-check',w:385,h:220,c:52,m:m.luc,mk:'a'})+S.day('g','p',{o1:60,m:m.luc}));})(),6);

them('duyet','Ai ký khoản chi',[
  'Chỉ cần tự viết chữ khẩn lên giấy là được chi thì chắc hồi nhỏ mình đã mua được cả cửa hàng.',
  'Vì thế {1}người phụ trách bảo mật đối chiếu mã lỗi với bản sửa, rồi {2}cổng phát hành kiểm tra {a}chữ ký qua hệ thống xác thực.',
  '{3}Sau khi kiểm thử các chức năng chính, máy mới cho qua và ghi lại quyết định để cuối quý xem lại.'],
  'A label alone cannot authorise a patch',
  tramB([['file-search','Verify the issue',m.cam],['shield-check','Verify approval',m.lam,'a'],['list-checks','Test and record',m.luc]],{y:475,r:118,c:54})+
  T(960,860,'Reject self-declared approval',{c:56,m:m.do}),6);

them('mo','Mở ví trở lại',[
  'Mỗi ngày mình nhìn lại ba mươi ngày gần nhất, nên {1}lỗi cũ trôi ra khỏi khoảng tính thì số dư có thể dương trở lại.',
  'Nhưng {2}đội còn cần {a}bảy mươi hai giờ liền không có cảnh báo đốt nhanh hay vừa, và {3}các bản sửa phòng ngừa khẩn phải chạy ổn.',
  'Đủ cả ba thì trưởng nhóm vận hành và kỹ thuật cùng xác nhận mở lại.'],
  'Reopening takes three checks and two leads',
  hang([['wallet','Rolling balance','Above zero',m.luc],['siren','Fast and medium alerts','Quiet for 72 hours',m.cam,'a'],['shield-check','Urgent prevention','Stable in production',m.lam]],{tu:1,c:54,cp:48,wt:980,cao:550})+
  T(960,890,'Operations and engineering approve together',{c:53,m:m.nau}),7);

them('cty','Chữ ký lúc bình yên',[
  'Lúc yên ổn, {1}bên sản phẩm đồng ý dừng tính năng khi hết tiền, {2}bên kỹ thuật giữ lịch và {3}bên vận hành chịu trách nhiệm về số liệu.',
  '{4}Lãnh đạo cùng ký để phân xử khi có bất đồng, rồi cuối quý {a}mở sổ xem bao lần đã phá lệ.',
  'Nếu cứ phải phá lệ, cả đội cần xem lại lời hứa hoặc cấp thêm nguồn lực.'],
  'Four roles sign before the first incident',
  tramB([['users','Product',m.cam],['code-xml','Engineering',m.lam],['gauge','Operations',m.luc],['file-check','Sponsor',m.nau]],{y:425,r:106,c:51})+
  md('a',T(960,840,'Review overrides every quarter',{c:65,m:m.nau})),7);

them('pv','Phỏng vấn về chuông',[
  'Đã nhìn cả giờ rồi, sao em còn phải nhìn thêm năm phút?',
  '{1}Em muốn biết lỗi còn tiếp diễn không. {a}Sau khi sửa xong, số liệu cả giờ vẫn có thể giữ chuông kêu rất lâu.',
  'Em cũng kiểm tra số lượt trước khi gọi trực.',
  '{2}Chỉ nói đặt hai chuông cho chắc thì chưa giải thích được vì sao mình cần nhìn cả hai khoảng.'
],
  '“Why add five minutes to the hourly check?”',
  pvH('timer-off','Recent traffic tells us when to clear the alert.','“Two alarms are safer.”',{c:54}),8);

them('bt','Tự mở sổ',[
  'Bạn thử siết mục tiêu lên chín mươi chín phẩy chín lăm phần trăm, giữ nguyên số lượt và tính xem ngày mười hai còn tiền không.',
  'Rồi lấy bốn lỗi lúc ba giờ sáng, bỏ điều kiện tối thiểu về số lượt và xem quy tắc có gọi bạn dậy không.',
  'Cuối cùng, viết cho dự án của bạn một dòng quy định ai được mở lại phát hành và họ phải xem bằng chứng gì.'],
  'Your turn',
  viec('Make the call',['Recalculate day 12 at 99.95%','Remove the minimum at 03:04','Write a rule for reopening'],'coder/viet'),8);

them('tom','Sổ còn mở',[
  'Mình giữ lại bốn điều để lần sau mở ví. {1}Đếm lượt hỏng còn được phép, {2}đổi lịch theo số dư, {3}nhìn cả hai khoảng trước khi gọi trực.',
  '{4}Khi đóng băng thì vẫn giữ đường cho bản vá khẩn đã xác minh.',
  'Nhà cung cấp lỡ hẹn, còn sinh viên vẫn đứng đợi.',
  'Vậy khoản ấy trừ vào ngân sách lỗi của ai?'
],
  'What the balance changes',
  tom4([['wallet','Budget','Count failures',m.cam,m.nenCam],['calendar-clock','Schedule','Adjust the pace',m.lam,m.nenLam],['siren','Alerts','Check both windows',m.do,m.nenDo],['shield-check','Exceptions','Verify urgent fixes',m.luc,m.nenLuc]],'coder/mung','Next, whose promise?'));
