import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 10.2 — Tủ bếp hai mặt. Số lấy từ: goc/vhl-10-2.vi.txt, lab 14.19 lên 18.4 và ví dụ dung lượng.
export const meta={so:'10.2',slug:'10-02-nang-cap-pg',web:'vhl-10-2-nang-cap-pg',ten:'Nâng cấp PostgreSQL phiên bản lớn: pg_upgrade --check và --link, và nhân bản logic để gần như không downtime',en:'Major PostgreSQL upgrades: pg_upgrade --check and --link, and logical replication for near-zero downtime',icon:'🧰',moc:'Chuyển máy ghi',sau:'10.3 · Nâng cấp runtime, ảnh nền và thư viện',chuong:CH[10],
 bar:[['house','Two kitchens'],['search','Preflight'],['link','Shared files'],['copy','Logical replication'],['timer','Catch up'],['database','First write'],['lock','Controls'],['flag','Your turn']],lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','day']],
 hoi:['Đích có đủ năm dòng rồi, mở ghi nhé?','Khoan, bộ cấp số có thể vẫn bắt đầu từ một.','Giữ nguồn ngừng ghi, kiểm mốc, dữ liệu và dãy số trước khi thử qua ứng dụng.']};
const note=(x,y,t,color=m.xam,c=56)=>T(x,y,t,{c,m:color,giua:true});
const shelf=(x,y,count,color)=>lo(x,y,1150,155,5,count,color,{c:62,o:Array.from({length:count},(_,i)=>String(i+1))});
const door=(x,color)=>hop(x,325,310,470,{n:m.nen,v:color,day:12})+bt('circle',x+248,555,48,color);

them('on', 'Hũ muối đâu rồi', [
  'Sáu giờ chiều, bạn đang nấu cơm thì người nhà mở cửa tủ bên kia vách bếp lấy mất hũ muối ngay trước mắt bạn.',
  'Thợ sửa nhà vừa lắp hai cánh cửa rất đẹp, mỗi bên một màu, cùng mở vào một ngăn.',
  'Bạn trực LabFlow cũng sắp có hai chỗ để mở cùng một bộ dữ liệu.',
  'Mình sẽ xem khi nâng PostgreSQL, lúc nào còn đường quay lại và làm sao rút ngắn lúc ngừng đặt phòng.'],
  bia('Two doors,\none shelf', 'Upgrading PostgreSQL from 14 to 18',bt('door-open',1450,360,225,m.nau)+nv('builder/lo',1450,945,410)));

them('tu', 'Nhìn từ trên xuống', [
  'Nhìn từ trên xuống thì dễ hiểu ngay, giữa hai cánh cửa chỉ có một hũ muối.',
  '{1}Bạn đứng phía mới lấy hũ ra, {2}rồi chạy vòng sang phía cũ tìm, tất nhiên {a}chỗ ấy trống trơn.',
  'Nếu muốn giữ nguyên một phần để dùng khi việc sửa bếp gặp trục trặc, mình cần để riêng từ trước.',
  'Lắp thêm cửa nữa chỉ tổ tốn tiền bản lề.'],
  'Both doors reach the same jar',door(180,m.lam)+door(1430,m.nau)+note(335,885,'Old side',m.lam)+note(1585,885,'New side',m.nau)+hop(530,410,860,290,{v:m.xam,n:m.nen})+hop(888,495,144,146,{v:m.nau,day:7})+hop(884,458,152,30,{n:m.nau,r:8})+bt('snowflake',960,565,90,m.nau)+b(1,mt(1090,550,1360,550,'Take salt',m.nau,{dy:-65,c:50}))+b(2,hop(835,435,250,240,{n:m.nen})+md('a',note(940,550,'Empty',m.do))+ten(555,550,790,550,{m:m.lam})), 1);

them('nga', 'Hai cách sửa bếp', [
  'Nếu cả nhà chịu chờ, mình có thể ngừng nấu để sửa ngay trong bếp cũ.',
  '{1}Với dữ liệu đặt phòng, cách thứ nhất là dừng cụm cũ rồi dùng công cụ nâng cấp để chuẩn bị cụm mới.',
  '{2}Cách thứ hai giống như dựng một bếp khác, vừa nấu bên này vừa cập nhật bên kia.',
  'Đổi lại, {a}đoạn phải ngừng ghi có thể ngắn đi nhiều.'],
  'When do bookings have to stop?',note(960,270,'Two possible schedules')+b(1,note(400,420,'In place',m.nau)+phan(150,485,1620,120,[['Open',2,m.luc],['Upgrade offline',5,m.do],['Open',2,m.luc]]))+b(2,note(400,710,'Side by side',m.lam)+phan(150,775,1620,120,[['Copy while open',5,m.lam],['Pause',2,m.do,0,'a'],['Open',2,m.luc]])), 1);

them('kiem', 'Đo trước khi tháo', [
  'Mình thử cách thứ nhất trên bản đã phục hồi riêng, để lỡ đo sai còn có thể làm lại.',
  '{1}Qua một phiên bản lớn, cách máy hiểu dữ liệu có thể đổi, nên đừng trỏ chương trình mới thẳng vào thư mục cũ.',
  '{2}Bạn cần cả hai bộ chương trình và công cụ nâng cấp của bản mới.',
  'Mình chọn chế độ {a}kiểm tra trước để tìm chỗ không khớp mà chưa chuyển dữ liệu.'],
  'Run the new upgrade tool in check mode',(()=>{const S=sodo();return S.nut('o',365,440,'14.19',{loai:'db',w:430,h:315,c:68})+b(1,S.nut('n',1555,440,'18.4',{loai:'db',w:430,h:315,c:68,m:m.luc})+S.day('n','o',{m:m.do,net:'14 12',t:'No direct start',c:54,dy:-75}))+b(2,banner(695,195,'search','pg_upgrade --check',m.lam,{c:76,mk:'a'}))})(), 2);

them('loi', 'Lần đầu trượt', [
  'Trong lab, lần kiểm đầu dừng lại vì hai bên khác cách kiểm tra xem trang dữ liệu có bị hỏng hay không.',
  'Cơ chế ấy gọi là tổng kiểm dữ liệu.',
  '{1}Bản mười bốn ở đây tắt, còn bản mười tám vừa tạo lại mặc định bật.',
  '{2}Mình để đích chưa dùng sang một bên, tạo lại cho {a}khớp nguồn rồi kiểm lần nữa.',
  'Chuyện chọn cách bảo vệ dữ liệu thật cần được bàn riêng.'],
  'The checksum settings have to match',note(960,265,'Data checksums',m.lam,65)+b(1,o2(140,365,700,205,'14 · Off','Source',m.lam,{cp:50})+bt('x',960,463,115,m.do)+o2(1080,365,700,205,'18 · On','First target',m.do,{cp:50}))+b(2,o2(140,660,700,205,'14 · Off','Unchanged',m.lam,{cp:50})+bt('check',960,765,115,m.luc)+o2(1080,660,700,205,'18 · Off','Fresh lab target',m.luc,{mk:'a',cp:50})), 2);

them('chep', 'Chỗ cho hai bộ', [
  'Lần kiểm sau đã qua, mình thử cách mặc định là chép ra một bộ tệp độc lập.',
  '{1}Ví dụ bộ cũ chiếm sáu trăm gibibyte thì {2}bộ mới cần thêm chừng ấy chỗ.',
  '{3}Cộng lại thành {a}một nghìn hai trăm gibibyte mà vẫn chưa tính nhật ký, tệp tạm và phần tăng thêm.',
  'Nếu đĩa vừa đủ hai bộ thì lúc đang nâng mình có thể hết chỗ.'],
  'Two sets of files are just the starting point',note(960,285,'Default copy · Example')+phan(160,405,1600,170,[['Old · 600 GiB',1,m.lam,1],['New · 600 GiB',1,TIM,2]])+b(3,md('a',note(960,705,'600 + 600 = 1,200 GiB',m.nau,74))+note(960,860,'Plus logs, temporary files and growth')), 3);

them('link', 'Hai tên chung tệp', [
  'Muốn bớt thời gian chép, trên hệ thống tệp phù hợp mình có thể cho hai tên cùng trỏ tới một tệp.',
  '{1}Đó là liên kết cứng, giống hai cánh tủ cùng mở vào một ngăn.',
  '{2}Khi cụm mới đã khởi động, nó có thể sửa {a}chính tệp mà cụm cũ vẫn trỏ tới.',
  'Bây giờ bạn thử đứng vào vị trí người phụ trách phục hồi nhé.'],
  'Hard links give one file two names',(()=>{const S=sodo();return note(960,275,'pg_upgrade --link',m.nau,68)+S.nut('o',335,555,'Old name',{ic:'door-closed',w:400,h:255,c:54})+b(1,S.nut('n',1585,555,'New name',{ic:'door-open',w:400,h:255,c:54,m:m.nau})+S.nut('f',960,555,'Shared file',{ic:'file-text',w:465,h:260,c:55,m:TIM,mk:'a'})+S.day('o','f')+S.day('n','f'))+b(2,note(960,840,'Starting 18 can change this file',m.do,62))})(), 3);

them('doan1', 'Còn đường lùi nào', [
  'Cụm mới dùng liên kết cứng đã chạy nhưng ứng dụng chưa nhận lượt đặt nào, giờ phát hiện lỗi phải quay về bản cũ.',
  'Bạn bật lại cụm cũ, phục hồi từ bản riêng đã thử, hay chỉ đổi tên thư mục?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn phục hồi bản riêng, vì ngay lúc khởi động cụm mới đã có thể sửa tệp chung.',
  'Đổi tên cửa đâu đưa hũ muối về chỗ cũ.'],
  'The linked cluster started. How do we go back?',cau3(hoiH('archive-restore'),460,['Restart the old cluster','Restore a tested backup','Rename the directory'],1,'reviewer/nghi'), 3);

them('doi', 'Đúng phòng chưa', [
  'Còn trong lần chép thành công, mình kiểm xem mã đặt phòng có còn ghép đúng với từng phòng không.',
  '{1}Hai bên cùng một nghìn dòng vẫn có thể có hai phòng bị đổi chỗ cho nhau.',
  '{2}Vì vậy bài thử xếp các cặp mã và phòng theo mã rồi tính một giá trị gọn để so, gọi là {a}giá trị băm.',
  'Lần này hai bên khớp, còn với dữ liệu lớn mình kiểm thêm các quy tắc đặt phòng.'],
  'Equal counts can hide swapped rooms',note(960,270,'Lab · Copy mode')+b(1,cdung([['Old rows',1000,m.lam],['New rows',1000,m.luc]],{x:150,w:800,y:820,h:390,c:52,cn:60}))+b(2,bt('list-ordered',1380,425,170,TIM)+note(1380,595,'Ordered ID + room',TIM)+md('a',note(1380,760,'Hashes match',m.luc,64))), 3);

them('logic', 'Bếp bên cạnh', [
  'Nhưng nếu sửa bếp lâu hơn cả nhà chịu chờ thì mình quay sang phương án dựng bếp thứ hai.',
  '{1}Bên mới phải có sẵn ngăn phù hợp để nhận từng món, tức là mình tạo trước cấu trúc bảng tương thích.',
  '{2}Bên cũ công bố bảng đặt phòng, bên mới đăng ký nhận các dòng rồi theo tiếp những thay đổi.',
  'Cách chuyển này gọi là {a}nhân bản logic.'],
  'Logical replication needs a prepared table',tt([['Source','database',m.lam],['Target','database',m.luc]],[['ghi',2,'Create table',1],[2,1,'Subscribe to bookings',2],[1,2,'Initial rows',2],[1,2,'Later changes',2,{mk:'a'}]],{c:52}), 4);

them('dung', 'Ba chỗ còn trống', [
  'Lần này lab tạo hai cụm PostgreSQL khác trên cùng một máy.',
  'Chép xong lượt đầu, mỗi cụm đều có hai lượt đặt phòng.',
  '{1}Mình tạm ngắt luồng sao chép rồi thêm ba lượt ở nguồn.',
  '{2}Bạn nhìn hàng dưới sẽ thấy ngay {a}ba ô trống dù sinh viên đã đặt thành công ở hàng trên.',
  'Nếu xem lịch ở cụm mới lúc này, có bạn sẽ tưởng phòng còn trống đấy.'],
  'Pause the subscriber and keep taking bookings',note(330,400,'Source',m.lam)+shelf(560,320,2,m.lam)+note(330,720,'Target',TIM)+shelf(560,640,2,TIM)+b(1,lo(560,320,1150,155,5,5,m.lam,{c:62,o:['','','3','4','5']}).replace(/<rect[^>]+\/>/g,(s)=>Number(s.match(/ x="([\d.]+)"/)?.[1])<1000?'':s)+bt('pause',1135,555,105,m.do))+b(2,md('a',note(1355,885,'3 missing',m.do))), 4);

them('cho', 'Đoạn còn chờ', [
  'Trong lúc đích đứng yên, nguồn phải giữ lại phần nhật ký bên nhận còn cần.',
  '{1}Ví dụ khoảng cách tăng mười mebibyte mỗi giây, mười phút là sáu trăm giây.',
  '{2}Nhân hai số ấy, mình được {a}sáu nghìn mebibyte tăng thêm chỉ trong lúc chờ.',
  'Vì vậy đội theo dõi chỗ trống trên máy đang nhận đặt phòng.',
  'Cả đội cũng bàn trước khi nào phải dừng thử và gỡ đăng ký.'],
  'A slow subscriber costs space on the source',note(960,260,'Example · 10 MiB/s')+b(1,note(960,385,'10 min × 60 = 600 s',m.lam,65))+b(2,dothi([['WAL',m.do,[[0,0],[600,6000]],0]],{x:360,y:820,h:315,w:1090,mx:600,my:6000,vx:[[0,'0'],[600,'600 s']],vy:[[6000,'6,000 MiB']]}).replaceAll('font-size="38"','font-size="46"')+md('a',note(720,570,'+6,000 MiB',m.do))), 5);

them('moc', 'Gạch cuối cùng', [
  'Muốn biết lúc nào chép xong, trước tiên mình cần biết đâu là thay đổi cuối cùng.',
  '{1}Đội chặn mọi lệnh ghi mới vào nguồn, kể cả lệnh từ việc chạy theo lịch.',
  'Rồi mình đợi giao dịch đang làm dở kết thúc.',
  '{2}Mình đánh dấu vị trí cuối trong nhật ký và chờ máy đích báo đã theo kịp {a}mốc ấy.',
  '{3}Sau đó vẫn phải xem trạng thái từng bảng và đối chiếu cả số dòng lẫn nội dung.'],
  'Stop every writer before marking the finish',tt([['Writers','users',m.nau],['Source','database',m.lam],['Target','database',m.luc]],[['ghi',1,'Block new writes',1,{m:m.do}],[1,2,'Final commit',1],['ghi',2,'Save LSN',2],[3,2,'At final LSN',2,{mk:'a'}],['ghi',3,'Verify rows',3]]), 5);

them('doan2', 'Năm dòng đã đủ', [
  'Chạy tiếp thì đích trong lab đã có đủ năm dòng mang mã từ một tới năm, và máy đích đã báo theo kịp.',
  'Nếu chưa chỉnh gì, bộ cấp số tự động bên đích sẽ thử cấp số sáu, số một hay số năm?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Nó định cấp số một, vì chép các dòng mang sẵn mã không làm bộ đếm bên đích chạy theo.',
  'Đủ dòng mà vẫn trùng mã đấy.'],
  'Five rows arrived. What ID comes out next?',cau3(hoiH('calculator'),460,['6','1','5'],1,'researcher/ngac'), 6);

them('day', 'Cái máy dán số', [
  'Bạn mang đủ năm hũ sang bếp mới mà chiếc máy dán số bên ấy còn nguyên trong hộp.',
  '{1}Máy cấp số này trong cơ sở dữ liệu gọi là {a}sequence.',
  '{2}Cũng phải chuyển riêng cột ghi chú vừa thêm và nội dung những đối tượng lớn, vì cả hai đều vắng mặt bên nhận trong lab.',
  'Được mang hũ sang tận nơi mà vẫn phải tự lắp thêm ngăn đấy.'],
  'Some things need a separate move',shelf(385,285,5,m.luc)+b(1,bt('calculator',300,655,185,m.do)+md('a',note(300,820,'Sequence',m.do))+note(300,900,'Unused'))+b(2,bt('file-text',960,655,185,TIM)+note(960,820,'New column',TIM)+note(960,900,'Missing')+bt('package',1590,655,185,m.nau)+note(1590,820,'Large object',m.nau)+note(1590,900,'Missing')), 6);

them('sau', 'Lượt ghi đầu tiên', [
  'Mình giữ nguồn ngừng ghi, gỡ đăng ký trong lab rồi chỉnh bộ cấp số theo dãy tăng đơn giản của bài thử.',
  '{1}Lượt đặt đầu tiên ghi thẳng vào đích nhận {a}mã sáu, và bây giờ mới có sáu dòng.',
  '{2}Ngoài đời cần xét cả số đã dành riêng và thử ghi qua ứng dụng trước khi mở hết tải.',
  'Từ lượt này, dù hai bộ tệp độc lập, muốn lùi cũng phải đối soát lượt mới.'],
  'Booking 6 is a new write on the target',note(960,280,'Source fenced · Counter adjusted')+shelf(160,410,5,m.lam)+b(1,ten(1340,487,1490,487,{m:m.luc})+md('a',lo(1520,410,215,155,1,1,m.luc,{o:['6'],c:66}))+note(960,690,'First local insert',m.luc))+b(2,banner(790,145,'history','Rollback must account for new writes',m.nau)), 6);

them('cty', 'Đồng hồ của sinh viên', [
  'Ở công ty, người phụ trách chuyển máy hỏi bạn trực xem sinh viên phải chờ từ lúc nào đến lúc nào.',
  '{1}Trong lab, mình bấm giờ ngay trước khi bật lại luồng sao chép.',
  'Đến lúc kiểm tra xong, đồng hồ chỉ ba trăm hai mươi mili giây.',
  '{2}Còn sinh viên phải chờ từ lúc bị chặn ghi đến khi {a}ứng dụng nối lại và đặt được phòng.',
  'Đội dùng khoảng này khi quyết định cách nâng.'],
  'Measure the pause through the next booking',truc(180,555,1530,[[.08,'Freeze'],[.43,'Enable'],[.67,'Checks pass'],[.94,'Book']],{c:50})+b(1,mt(839,405,1205,405,'Lab · 320 ms',m.lam,{dy:-80,c:58}))+b(2,mt(302,765,1618,765,'Include app reconnects',m.nau,{mk:'a',dy:85,c:58})), 7);

them('kexau', 'Ai nhìn thấy thay đổi', [
  'Đường chuyển sang bếp mới cũng là nơi người ngoài có thể nhìn thấy mình vừa mang gì qua.',
  '{1}Nếu kẻ lạ lấy được tài khoản nhân bản, những thay đổi nhạy cảm trong bảng công bố có thể bị đọc trộm.',
  '{2}Đội chỉ công bố bảng cần chuyển, bảo vệ thông tin đăng nhập và {a}kiểm danh tính đầu bên kia.',
  'Đường kết nối cũng chỉ mở trong phạm vi cần thiết.'],
  'Limit who can read the change stream',(()=>{const S=sodo();return S.nut('s',375,570,'Bookings',{loai:'db',w:455,h:315,c:55})+b(1,S.nut('x',1480,380,'Stolen login',{ic:'user',w:540,h:235,c:54,m:m.do})+S.day('s','x',{m:m.do,net:'14 12'}))+b(2,tron('x',1730,278,46,m.do)+S.nut('t',1480,780,'Verified peer',{ic:'lock',w:540,h:235,c:54,m:m.luc,mk:'a'})+S.day('s','t',{m:m.luc})+note(490,860,'Only required tables',m.lam))})(), 7);

them('pv', 'Có đủ nửa giờ', [
  '“Chỉ được dừng nửa giờ thì em chọn cách nào?”',
  '{1}Em sẽ {a}đo trọn lần nâng trên bản phục hồi. Nếu vừa giờ và có đường lùi thì em chọn cách đó.',
  'Nếu không vừa, em tập nhân bản logic và kiểm những phần phải chuyển riêng.',
  '{2}Em chưa thể hứa chẳng ai phải chờ khi chưa đo được lúc sinh viên đặt phòng trở lại.'],
  '“Can we do it in half an hour?”',pvH('timer','Time a full rehearsal first','“Nobody will wait”'), 8);

them('bt', 'Tìm ranh giới', [
  'Bạn mở kết quả lab, chỉ ra bằng chứng ba dòng đã tới và phân biệt chúng với lượt ghi mới nhé.',
  'Rồi trên cụm tạm riêng, bạn thử chế độ liên kết và so dữ liệu với lần chép, đừng bật lại cụm cũ đã liên kết.',
  'Cuối cùng, vẽ mọi đường ghi của LabFlow và đánh dấu lúc muốn quay về phải đối soát.'],
  'Trace the last old write and the first new one',viec('Use disposable clusters',['Find evidence of catch-up','Compare copy and link modes','Mark the rollback boundary'],'coder/viet'), 8);

them('tom', 'Khép cửa tủ', [
  'Trước khi sửa bếp, {1}mình đo thử trên bản phục hồi, rồi {2}nhìn xem hai cửa có dùng chung một ngăn không.',
  'Nếu chuyển từng dòng, {3}mình chặn mọi bên ghi và kiểm mốc cuối.',
  '{4}Chỉnh bộ cấp số xong còn phải thử đặt phòng qua ứng dụng.',
  'Nhưng nếu vừa nâng cấp mà máy vẫn báo khoẻ, sao sinh viên lại không xuất được báo cáo?'],
  'Keep a way back and test the first write',tom4([['search','Check','Rehearse first',m.lam,m.nenLam],['link','Links','Shared files',m.do,m.nenDo],['lock','Fence','Verify progress',m.nau,m.nenCam],['calculator','Next ID','Test a booking',m.luc,m.nenLuc]],'coder/mung','Next: runtimes').replaceAll('font-size="38"','font-size="44"'), 8);
