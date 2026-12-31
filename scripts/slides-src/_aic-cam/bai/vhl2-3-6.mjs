import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 3.6 — Diễn tập, làm nóng và quyết định mở cổng. Số lấy từ: goc/vhl-3-6.vi.txt, lịch đăng ký, ví dụ dự báo và ba lần chạy.
export const meta = {
  so: '3.6', slug: '03-06-dien-tap-dinh', web: 'vhl-3-6-dien-tap-dinh',
  ten: 'Chuẩn bị một ngày cao điểm', en: 'Preparing a sale day', icon: '📅', moc: 'Diễn tập trước giờ mở',
  sau: '4.1 · Phần lớn sự cố bắt đầu từ một thay đổi', chuong: CH[3],
  bar: [['calendar','Seven days out'],['users','Forecast'],['flask-conical','Rehearsal'],['lock','Freeze'],['clock','Countdown'],['chart-column','Three runs'],['radio','War room'],['flag','After opening']],
  lienKet: [['Quan sát hệ thống','cuongthai.com/courses/observability-monitoring','dinh']],
  hoi: ['Giờ mở cổng đổi, bạn kiểm tra gì trước?', 'Xem lúc sinh viên nhận đường dẫn đầu tiên rồi tính lại lịch chuẩn bị.', 'Thử lại đường đi của sinh viên gần giờ mới.']
};

const ink = (x,y,t,color=m.xam,c=54) => T(x,y,t,{c,m:color,giua:true});
const clock = (x,y,t,color) => bt('clock',x,y,205,color)+ink(x,y+180,t,color,66);

them('on', 'Đúng giờ mà trễ', [
  'Đúng tám giờ sáng thứ hai, nhóm sinh viên đầu tiên nhận được thông báo hệ thống bận.',
  'Lúc ấy bốn máy bổ sung mới bắt đầu khởi động.',
  'Buổi diễn tập chiều thứ sáu diễn ra suôn sẻ.',
  'Sau đó có người dời giờ mở từ tám giờ mười lăm lên tám giờ, còn máy vẫn chạy theo lịch cũ.',
  'Mình cùng lên kế hoạch để lần sau cả đội sẵn sàng đón lượt bấm đầu tiên nhé.'
], bia('On schedule\nToo late','The gate opened fifteen minutes early.',bt('calendar-clock',1450,350,235,m.nau)+nv('buddy/lo',1450,945,390)));

them('lich', 'Lịch của đội tình nguyện', [
  'Mình mời bạn tổ chức ngày hội thể thao ở sân vận động, nơi đội tình nguyện phải tới trước người dự thi.',
  '{1}Còn bảy ngày, bạn khoanh {a}giờ mở cổng trên lịch chung, ghi cả ngày, múi giờ và người được phép đổi.',
  '{2}Rồi bạn hỏi phòng đào tạo lúc nào gửi đường dẫn cho sinh viên.',
  'Có khi các bạn ấy đã vào xem lịch từ lâu trước khi nút đặt phòng sáng lên.'
], 'The first visit can come before opening',
  bt('calendar-days',305,480,280,m.lam)+ink(305,740,'7 days out',m.lam,54)+
  b(1,clock(1500,480,'08:00',m.luc)+md('a',ink(1500,820,'Gate opens',m.luc,50))+ink(960,285,'Date, time zone and owner',m.nau,60))+
  b(2,clock(920,480,'07:45',m.cam)+ink(920,820,'First link',m.nau,50)+ten(1090,480,1330,480,{m:m.cam})), 1);

them('du', 'Đám đông đến cùng lúc', [
  'Bạn hỏi đội truyền thông lúc nào nhắc cả trường, vì một tin nhắn có thể kéo mọi người tới cùng lúc.',
  '{1}Dự kiến sáu nghìn người trong mười giây thì trung bình có {a}sáu trăm người mỗi giây.',
  '{2}Nhưng lần trước một phần tư đến ngay giây đầu, nên lần này mình thử cả mức một nghìn năm trăm.',
  'Bạn nhớ đếm người riêng với lượt thử lại nhé.'
], 'The first second can exceed the average',
  ink(960,270,'6,000 people in 10 seconds',m.lam,64)+
  bieudo([['Average',600,'600 per second',m.lam,'a'],['First second',1500,'1,500 people',m.do]],{x:510,w:870,c:50,y:345,cao:435})+
  b(2,ink(960,885,'6,000 / 4 = 1,500',m.do,65)), 2);

them('muc', 'Sinh viên cần câu trả lời', [
  'Trước khi diễn tập, bạn hỏi phòng đào tạo thế nào thì coi như đã phục vụ tốt một sinh viên.',
  '{1}Ví dụ khi phòng còn chỗ, cứ một trăm bạn đủ điều kiện thì ít nhất {a}chín mươi tám bạn nhận quyết định trong năm giây.',
  '{2}Nếu phòng đã đầy, báo hết chỗ đúng lúc cũng có ích.',
  'Còn biên nhận chỉ cho biết bạn đã vào hàng, nên bạn vẫn phải đợi.'
], 'A receipt leaves the student waiting',
  luoi(160,275,610,[])+b(1,luoi(160,275,610,[[98,m.luc]]))+
  b(1,md('a',ink(1270,375,'98 out of 100',m.luc,78))+ink(1270,515,'Decisions within 5 seconds',m.lam,50))+
  b(2,ink(1270,705,'A correct “full” counts',m.luc,52)+ink(1270,840,'Receipt only: still waiting',m.do,48)), 2);

them('tap', 'Tập lúc sân vắng', [
  'Còn năm ngày, đội tình nguyện tập đón người theo đúng giờ trên lịch, kể cả khi người trước còn đang hỏi đường.',
  '{1}Mình cũng cho máy thử gửi yêu cầu theo {a}lịch đã định, dù phản hồi về chậm.',
  '{2}Nếu đợi câu trước xong mới gửi câu sau, máy thử tự giảm tải lúc bạn cần thấy đỉnh nhất.',
  'Lúc ấy bạn thấy buổi tập rất nhẹ, vì máy thử cũng đang đứng chờ như khách.'
], 'Keep sending even when replies slow down',
  truc(240,780,1420,[[0,'Start'],[1,'Reply']],{c:48})+
  b(1,md('a',ink(960,265,'Fixed arrival schedule',m.lam,60))+
    [0,1,2,3,4].map(i=>bt('send',290+315*i,450,140,m.lam)).join(''))+
  b(2,phan(240,585,1420,115,[['Waiting for the first reply',1,m.cam]],{c:52})+ink(960,905,'Waiting to send hides demand',m.do,48)), 3);

them('ghe', 'Đếm ghế sau buổi tập', [
  'Bạn dùng tài khoản và chỗ giả trong môi trường riêng, rồi cho đủ người đăng ký để lấp kín phòng sáu mươi ghế.',
  '{1}Thêm vài lượt gửi trùng, đợi xử lý xong rồi cộng {a}ghế đã xác nhận, đang giữ và còn trống.',
  '{2}Nếu tổng khác sáu mươi, bạn sửa ngay trước khi đo tốc độ.',
  'Chẳng ai cần một đội tình nguyện đếm sai thật nhanh.'
], 'All seats must still add up after the drill',
  bt('armchair',960,325,210,m.lam)+
  b(1,md('a',ink(960,570,'Confirmed + held + free',m.lam,72))+ink(960,700,'= 60 seats',m.luc,86))+
  b(2,ink(960,870,'Mismatch? Fix it before timing.',m.do,54)), 3);

them('bang', 'Giữ nguyên kế hoạch đã thử', [
  'Còn hai ngày, mình chốt bản kế hoạch đã tập để hôm mở cổng mọi người còn làm đúng như lúc diễn tập.',
  '{1}Đội tạm dừng phát hành thường lệ, gọi là {a}đóng băng triển khai.',
  '{2}Bạn ghi cả cấu hình và việc đặt lịch, vì đổi hạn bộ đệm cũng có thể làm kết quả thử mất giá trị.',
  'Bản sửa khẩn vẫn cần người duyệt và cách quay lại bản cũ.'
], 'Freeze routine releases across the event',
  truc(260,745,1390,[[0,'2 days before'],[0.55,'Opening'],[1,'After checks']],{c:46})+
  b(1,bt('lock',960,335,190,m.lam)+phan(260,510,1390,145,[['Routine releases paused',1,m.lam,1,'a']],{c:56}))+
  b(2,ink(960,900,'Emergency fix: approval and rollback',m.nau,50)), 4);

them('doan1', 'Bắt đầu đếm từ đâu?', [
  'Đội tình nguyện phụ trách chỉ đường hỏi bạn lúc nào cần có mặt, vì hôm ấy cổng mở lúc tám giờ.',
  'Máy phục vụ trang lịch nên đếm ngược từ đâu, một là lúc gửi đường dẫn, hai là lúc hết hạn đặt, hay ba là lúc hết đóng băng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Từ {a}lúc gửi đường dẫn, vì sinh viên đã có thể vào xem từ đó, còn hai mốc kia đều quá muộn.'
], 'When should the timetable countdown start?',
  cau3(hoiH('calendar-clock'),460,['The first link goes out','Bookings close','The freeze ends'],0,'researcher/nghi')+b(1,md('a',ink(290,350,'First visit',m.luc,50))), 4);

them('dem', 'Lùi tám phút', [
  'Để kịp nhận lượt đặt phòng lúc tám giờ, mình phải bắt đầu khởi động thêm máy từ lúc nào?',
  '{1}Lần khởi động chậm nhất mất bốn phút, kiểm tra thêm một phút, rồi mình chừa ba phút tìm lỗi.',
  '{2}Cộng lại tám phút, vậy bạn bắt đầu muộn nhất lúc {a}bảy giờ năm mươi hai.',
  'Máy phục vụ lịch thì phải tính riêng từ giờ gửi đường dẫn.'
], 'Start booking servers by 07:52',
  ink(960,285,'08:00 opening',m.lam,66)+
  phan(150,410,1620,185,[['Boot: 4 min',4,m.lam,1],['1 min',1,m.cam,1],['Fixes: 3 min',3,m.nau,1]],{c:52})+
  b(1,ink(1060,690,'Readiness check',m.cam,48))+
  b(2,md('a',ink(960,855,'08:00 − 8 minutes = 07:52',m.luc,74))), 5);

them('san', 'Đã đến hay đã sẵn sàng?', [
  'Bạn nhìn thấy tình nguyện viên chạy tới sân, nhưng có bạn vẫn đang loay hoay tìm áo đồng phục.',
  '{1}Máy đã chạy cũng có thể còn đang mở kết nối hoặc nạp dữ liệu.',
  '{2}Mình gửi một yêu cầu mẫu theo {a}đúng đường sinh viên sẽ đi rồi đếm máy thật sự nhận khách.',
  'Bạn thử cho một máy ngừng chạy xem đội còn đủ sức không.'
], 'Check which machines can serve students',
  (()=>{const S=sodo();return S.nut('u',300,555,'Student',{loai:'user',w:370,h:220,c:50})+
    b(1,S.nut('a',1530,355,'Starting',{loai:'app',w:445,h:210,c:54,m:m.cam})+ink(970,300,'Opening connections',m.nau,50))+
    b(2,S.nut('b',1530,780,'Ready',{loai:'app',w:445,h:210,c:54,m:m.luc})+S.day('u','b',{m:m.luc,t:'Test visit',c:52,dy:-78,mk:'a'})+ink(960,865,'Count serving machines',m.luc,50))})(), 5);

them('nong', 'Tờ lịch trên bàn', [
  'Đội chỉ đường bày sẵn lịch thi công khai lên bàn, để khách hỏi là có ngay.',
  '{1}Mình cũng đưa trang hay xem vào bộ đệm trước giờ đông, gọi là {a}làm nóng trước.',
  '{2}Bản lưu lúc bảy giờ rưỡi chỉ dùng được mười phút. Nếu không ai làm mới thì bảy giờ bốn mươi đã hết hạn rồi.',
  'Bạn mở lại trang để kiểm tra phiên bản, vì lịch hôm qua mà mở nhanh thì khách cũng đi nhầm sân rất nhanh.'
], 'A cached page can expire before opening',
  truc(250,745,1400,[[0,'07:30'],[1/3,'07:40'],[1,'08:00']],{c:50})+
  b(1,bt('file-text',330,355,205,m.lam)+md('a',ink(740,350,'Warm public pages',m.lam,58)))+
  b(2,phan(250,520,1400,125,[['10 min',10,m.luc],['Expired unless refreshed',20,m.do]],{c:50})+ink(960,890,'Check the version again',m.nau,54)), 5);

them('lab', 'Ba lần cùng một lịch', [
  'Giờ mình cho đội tình nguyện tập ba lần với cùng lịch khách tới trong tám giây.',
  '{1}Mình chỉ đo lượt xem phòng công khai, mỗi máy có một trăm đơn vị công việc mỗi giây.',
  '{2}Nếu thông tin đã nằm trên bàn thì tốn {a}một đơn vị, còn phải đi lấy thì tốn năm.',
  'Lấy được rồi thì khách sau dùng chung, còn thiếu sức thì báo bận ngay.'
], 'A cache miss costs five times as much',
  bt('server',300,445,260,m.lam)+
  b(1,ink(300,690,'100 units',m.lam,58)+ink(300,790,'per server per second',m.lam,46))+
  bieudo([['Cached',1,'1 unit',m.luc,'a'],['Missing',5,'5 units',m.do]],{x:955,w:600,y:265,cao:570,c:48,tu:2}).replace('data-b="3"','data-b="2"'), 6);

them('dau', 'Giây đầu hết sức', [
  'Lần đầu, bốn máy đã sẵn sàng, bốn máy kia còn đang khởi động.',
  '{1}Giây đầu có năm trăm tám mươi hai lượt tới, mà máy thử chỉ phục vụ được một trăm ba mươi hai.',
  '{2}Trong đó có sáu mươi bảy lượt lấy mới, mỗi lượt tốn thêm bốn đơn vị.',
  '{3}Vậy là hết sạch {a}bốn trăm đơn vị, còn bốn trăm năm mươi lượt bị từ chối.'
], 'Four servers run out of capacity immediately',
  doimay(155,230,1610,200,8,{cot:8,tat:[4,5,6,7]})+
  b(1,ink(960,510,'582 arrivals, 132 served',m.lam,58))+
  b(2,ink(960,655,'132 + 4 × 67 = 400',m.nau,66))+
  b(3,md('a',ink(960,790,'400 units spent',m.do,66))+ink(960,905,'450 refused in the first second',m.do,48)), 6);

them('doan2', 'Đủ người vẫn thiếu sức', [
  'Lần hai, cả tám máy đều sẵn sàng, thế mà giây đầu vẫn có một trăm bảy mươi tám lượt bị từ chối.',
  'Bạn đoán vì sao, một là máy đang khởi động, hai là bộ đệm trống, hay ba là hàng đợi hết hạn?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Vì {a}bộ đệm trống, nên máy phải đi lấy từng bản mới.',
  'Cả tám máy đã chạy, mà mô hình này cũng chẳng có hàng đợi.'
], 'Why did eight ready servers refuse 178 visits?',
  cau3(hoiH('server'),460,['Servers were starting','The cache was empty','The queue expired'],1,'builder/ngac')+b(1,md('a',ink(290,345,'Cold cache',m.luc,48))), 6);

them('duoc', 'Lần cuối bày sẵn lịch', [
  'Lần cuối, mình bày sẵn thông tin của tám mươi phòng trước giờ mở, nên {1}giây đầu chỉ còn hai mươi phòng phải lấy mới.',
  '{2}Mỗi lần lấy mới tốn thêm bốn, nên bạn cộng tám mươi vào năm trăm tám mươi hai, được {a}sáu trăm sáu mươi hai đơn vị.',
  '{3}Tám máy có tám trăm đơn vị nên đủ sức, và cả tám giây đều không từ chối ai.',
  'Bạn nhớ tính cả công bày lịch trước giờ mở nhé.'
], 'Warm pages leave enough capacity for the rush',
  ink(960,265,'800 units available',m.lam,58)+
  b(1,ink(960,395,'80 rooms ready, 20 missing',m.nau,54))+
  phan(145,485,1630,150,[['582 visits',582,m.lam,2],['',80,m.cam,2],['Spare',138,m.luc,3]],{c:48})+
  b(2,md('a',ink(960,745,'582 + 4 × 20 = 662 units',m.nau,62)))+
  b(3,ink(960,895,'All 4,843 visits served',m.luc,64)), 6);

them('dinh', 'Đông nhất lại không lỗi', [
  'Riêng bài thử xem phòng, mình dự báo sáu trăm lượt xem mỗi giây.',
  '{1}Giây đông nhất có sáu trăm năm mươi bảy lượt, hơn dự báo năm mươi bảy lượt.',
  '{2}Chia phần chênh cho sáu trăm thì đỉnh cao hơn gần mười phần trăm.',
  '{3}Cả ba lần đều phục vụ hết ở giây ấy, nhưng {a}lượt bị từ chối nằm ở những giây trước.',
  'Chỉ chụp lúc đông nhất thì mình lại có một bức ảnh đẹp để báo cáo.'
], 'All refusals came before the peak',
  cdung([['0',450,m.do],['1',271,m.do],['2',150,m.do],['3',0,m.luc],['4',0,m.luc],['5',0,m.luc],['6',0,m.luc],['7',0,m.luc]],{x:120,y:775,w:1680,h:320,c:52,cn:48,tu:3,mot:true})+
  b(1,ink(960,265,'Peak at second 4: 657 room views',m.lam,58))+
  b(2,ink(960,350,'57 / 600 = 9.5% above the view forecast',m.nau,50))+
  b(3,md('a',ink(960,915,'First run: refusals by second',m.do,52))), 6);

them('cty', 'Ai cầm bộ đàm?', [
  'Đến giờ mở cổng, cả đội dùng chung một kênh để báo tình hình và quyết định như khi nói qua bộ đàm.',
  'Trong {1}phòng chiến sự, bạn phụ trách đặt phòng báo {a}đơn cũ nhất đã đợi ba giây trong khi cả quá trình chỉ được năm giây.',
  '{2}Người chỉ huy yêu cầu giảm lượt vào, rồi {3}bạn trực xác nhận tốc độ mới và giờ đổi.',
  'Vài giây sau, cả đội kiểm tra xem hàng có ngắn lại không.'
], 'Rehearse the decision to slow admission',
  tt([['Bookings','server',m.lam],['Lead','radio',m.nau],['Gate','door-open',m.luc]],[
    [1,2,'Oldest wait: 3 seconds',1,{mk:'a'}],[2,3,'Reduce admission',2,{}],[3,2,'New rate and time',3,{tra:true}],[2,1,'Is the queue shrinking?',3,{}]
  ],{c:46}), 7);

them('hoan', 'Khi nào chưa mở?', [
  'Trước khi cho người vào, bạn hỏi lại số máy, số ghế và khả năng giảm tốc độ ở cổng.',
  '{1}Nếu chỉ biểu đồ phụ chậm, người phụ trách có thể tắt nó rồi thử đặt lại.',
  '{2}Nhưng nếu {a}số ghế lệch mà chưa biết vì sao, mình hoãn mở để đối chiếu.',
  'Bạn không muốn tới lúc trao giải mới biết cả đội đã đếm nhầm.'
], 'An unexplained seat mismatch delays opening',
  (()=>{const S=sodo();return S.nut('g',310,550,'Gate check',{ic:'clipboard-check',w:405,h:215,c:50,m:m.lam})+
    b(1,S.nut('a',1460,340,'Slow chart',{ic:'chart-column',w:460,h:200,c:52,m:m.cam})+S.day('g','a',{m:m.cam,o1:-50})+ink(1460,510,'Disable and retest',m.luc,50))+
    b(2,S.nut('b',1460,755,'Seat mismatch',{ic:'armchair',w:480,h:190,c:50,m:m.do,mk:'a'})+S.day('g','b',{m:m.do,o1:50})+ink(820,835,'Delay opening',m.do,56))})(), 7);

them('kexau', 'Thẻ tập đi lạc', [
  'Trong buổi tập, bạn phát thẻ cho người đóng vai khách để họ có thể đăng ký bao nhiêu lần cũng được.',
  '{1}Nếu ai đó dùng thẻ ấy trên hệ thống thật, họ có thể chiếm chỗ của sinh viên.',
  '{2}Mình tách {a}tài khoản và chỗ thử, đặt hạn cho quyền tạm rồi kiểm tra thư thử chỉ đi trong môi trường tập.',
  'Bạn cũng giới hạn quyền đổi giờ mở và lưu cả giờ cũ lẫn giờ mới.'
], 'Test accounts must stay in the rehearsal',
  bt('badge-check',300,495,245,m.lam)+ink(300,720,'Test account',m.lam,50)+
  b(1,mt(455,495,765,495,'Live seats',m.do,{dy:-64,c:48})+tron('ban',950,495,135,m.do))+
  b(2,ten(1110,495,1420,495,{m:m.luc})+bt('flask-conical',1590,495,235,m.luc)+md('a',ink(1590,720,'Test only',m.luc,52))+ink(960,895,'Isolate bookings and mail, expire access',m.nau,52)), 7);

them('pv', 'Phỏng vấn về ngày tập', [
  'Người phỏng vấn hỏi, em chứng minh buổi diễn tập đáng công bằng cách nào?',
  '{1}Em sẽ kể chuyện đủ máy mà vẫn phải từ chối khách. Bọn em {a}đổi lịch làm nóng rồi thử lại.',
  '{2}Chỉ nhìn giây đông nhất rồi mở cửa thì mình bỏ sót những lượt bị từ chối trước đó.',
  'Bạn còn có thể đưa kết quả đối soát của phép thử đặt phòng riêng.'
], '“What did the rehearsal change?”',
  pvH('calendar','We warmed rooms earlier and reran the same arrivals','“No errors at the peak, so we opened”',{c:50}), 8);

them('bt', 'Lùi lịch một lần nữa', [
  'Bạn chạy lại với bốn mươi phòng đã làm nóng rồi xem giây đầu có ai bị từ chối không.',
  'Lần sau mình làm nóng lại đủ tám mươi phòng rồi tăng thêm một trăm tám mươi lượt xem mỗi giây.',
  'Bạn xem lượt đầu tiên bị từ chối lúc nào và cả buổi có bao nhiêu lượt như thế nhé.',
  'Cuối cùng, soạn kế hoạch một trang cho LabFlow, ghi giờ, người phụ trách và ngưỡng quyết định.',
  'Nhờ đồng nghiệp dời giờ mở sớm mười lăm phút để thử lại kế hoạch nhé.'
], 'Test the plan against a schedule change',
  viec('Repeat the rehearsal',['Warm 40 rooms','Warm 80 rooms, add 180 visits/s','Move opening 15 minutes earlier'],'coder/viet'), 8);

them('tom', 'Sau tiếng còi', [
  'Bạn nhớ {1}chốt giờ khách tới đầu tiên, {2}tập theo lịch gửi thật, rồi {3}chuẩn bị cả máy lẫn dữ liệu trước lúc mở.',
  '{4}Khi sân vắng, bạn vẫn chờ hàng đợi rút và kiểm lại số ghế trước khi giảm máy từng bước.',
  'Bạn làm bài kiểm tra chương này nhé.',
  'Sang chương sau, mình sẽ lần theo một thay đổi nhỏ để tìm xem sự cố bắt đầu từ đâu.'
], 'Keep the team until the work is finished',
  nv('coder/mung',1525,945,455)+noi(1235,225,575,'Next: one change',{duoi:1525,c:46})+
  [['calendar','Find the first arrival',m.nau],['flask-conical','Rehearse the schedule',m.lam],['server','Prepare servers and data',m.luc],['clipboard-check','Check seats before scaling down',m.cam]].map(([ic,t,color],i)=>b(i+1,bt(ic,190,310+i*175,115,color)+T(295,310+i*175,t,{a:'start',m:color,c:50,giua:true,w:910,d:2}))).join(''), 8);
