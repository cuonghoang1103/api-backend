import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 6.3 — Chuyển lớp trong buổi diễn tập phòng cháy. Số lấy từ: goc/vhl-6-3.vi.txt, ví dụ tải và hai đoạn Python.
export const meta={so:'6.3',slug:'06-03-dr',web:'vhl-6-3-dr',ten:'Kiến trúc phục hồi thảm hoạ: sao lưu–phục hồi, pilot light, warm standby, nhiều vùng',en:'Disaster recovery architectures: backup-restore, pilot light, warm standby, multi-site',icon:'🏫',moc:'Khi mất cả vùng',sau:'6.4 · Diễn tập phục hồi có bấm giờ',chuong:CH[6],
bar:[['school','Evacuation'],['id-card','Sign in'],['building','Four plans'],['users','Capacity'],['calculator','Cost'],['undo','Return'],['shield-check','Access'],['flag','Your turn']],
hoi:['Hai vùng đã đủ độc lập chưa?','Thử đăng nhập mới khi mất hẳn vùng đầu.','Kiểm đường lấy khoá và nơi quyết định lượt đặt cuối cùng.'],lienKet:[['System Design','cuongthai.com/courses/system-design','hai']]};
const text=(x,y,t,col=m.xam,c=56)=>T(x,y,t,{c,m:col,giua:true});
const campus=(x,col,title)=>bt('school',x,460,275,col)+text(x,705,title,col,58);
const seats=(x,y,n,live,col)=>Array.from({length:n},(_,i)=>bt('armchair',x+165*(i%3),y+145*Math.floor(i/3),120,i<live?col:'#d1d1d1')).join('');

them('on', 'Ai cấp thẻ vào lớp', [
  'Tám giờ sáng, bạn sinh viên mới đến học đúng buổi trường diễn tập phòng cháy, cả lớp chuyển sang khu bên kia.',
  'Bạn tìm được phòng, thấy thầy đang viết bảng, bạn cùng lớp còn vẫy tay giữ chỗ.',
  'Có điều bạn chưa có thẻ, mà bàn cấp thẻ lại nằm trong khu vừa đóng.',
  'Mình sẽ thử xem LabFlow có đón được người mới khi mất cả một vùng không.'],
  bia('Class moved.\nPasses didn’t.','Four disaster recovery strategies',bt('id-card',1450,365,245,m.nau)+nv('builder/lo',1450,945,400)));

them('vung', 'Khoanh khu vừa đóng', [
  'Mình khoanh một đường quanh khu vừa đóng, tạm coi như mọi thứ bên trong đều không dùng được.',
  '{1}Trong phép thử này, nhóm cơ sở có thể mất cùng nhau như thế được gọi là một vùng.',
  '{2}Đưa dịch vụ trở lại khi sự cố vượt sức dự phòng thường ngày gọi là {a}phục hồi thảm hoạ, viết tắt là DR.',
  'Tắt riêng một máy thì bàn cấp thẻ bên cạnh vẫn có thể mở.'],
  'Test the loss of a whole region', vung(135,285,720,545,'Region A',m.do,{c:46})+campus(495,m.do,'Closed campus')+b(1,bt('ban',745,405,120,m.do))+b(2,mt(885,490,1110,490,'',m.luc)+campus(1460,m.luc,'Campus B')+md('a',text(1430,875,'Disaster recovery',m.luc,60))), 1);

them('doan1', 'Thử với ai', [
  'Bạn trực đã mở được trang đặt phòng ở vùng bên kia và thấy cơ sở dữ liệu trả lời.',
  'Để kiểm tra bàn cấp thẻ, bạn tải lại trang, hỏi lại cơ sở dữ liệu hay nhờ người mới đăng nhập?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Nhờ người mới nhé, vì phiên cũ có thể còn hiệu lực, còn đọc được dữ liệu đâu có nghĩa là xin được thẻ.'],
  'The page loads in B. Which test finds a bad login?', cau3(hoiH('id-card'),460,['Refresh an open page','Query the database again','Try a fresh login'],2,'reviewer/nghi'), 2);

them('the', 'Một đường vòng về chỗ cũ', [
  'Lần theo người mới thì lộ ngay một đường vòng, bạn nhìn từ trái qua nhé.',
  '{1}Ứng dụng bên này vẫn phải nhờ bên kia kiểm tra danh tính.',
  'Nơi kiểm tra ấy gọi là dịch vụ xác thực, lại nằm ngay trong vùng đã mất.',
  '{2}Mình chạy đoạn kiểm với kết quả giả định trong bài, trang và cơ sở dữ liệu đều qua, riêng {a}đăng nhập hỏng nên phải hoãn mở.',
  'Lúc nãy mình suýt lấy thẻ của thầy để thử cho sinh viên mới.'],
  'Both sites still depend on one login service', (()=>{const S=sodo();return vung(120,285,1010,450,'Region B',m.luc,{c:45})+vung(1260,285,525,450,'Region A',m.do,{c:45})+S.nut('u',355,510,'New user',{loai:'user',w:355,h:210,c:52})+S.nut('b',885,510,'Booking',{loai:'app',w:380,h:210,c:52})+S.day('u','b')+b(1,S.nut('a',1520,510,'Login',{loai:'auth',w:340,h:210,c:56,hong:true})+S.day('b','a',{m:m.do}))+b(2,md('a',text(960,860,'Page OK   ·   Database OK   ·   Login failed   →   Hold',m.do,56)));})(), 2);

them('duong', 'Thử đi từ ngoài cổng', [
  'Sau khi sửa đường đăng nhập, mình mời bạn ấy đi lại từ ngoài cổng trong môi trường thử đã ngắt vùng đầu.',
  '{1}Tên trang có dẫn đến đúng nơi không, rồi người mới có vào được không?',
  '{2}Đến lượt đặt, máy còn phải lấy được {a}khoá để đọc dữ liệu mã hoá.',
  '{3}Bạn đặt xong thì đọc lại xác nhận, còn mình ghi rõ vùng nào đã trả lời.'],
  'Trace every step from a fresh sign-in to a booking', tt([['Student','user',m.nau],['Site B','school',m.lam],['Key store','key-round',TIM]],[[1,2,'Resolve and route',1],[1,2,'Sign in',1],[1,2,'Book room',2],[2,3,'Get key',2,{mk:'a'}],[2,1,'Read confirmation',3,{tra:true}]],{c:46}), 2);

them('sao', 'Để lại một bộ tài liệu', [
  'Để có nơi đón lớp, trường có thể chỉ gửi trước tài liệu sang khu khác, khi cần mới kê bàn và gọi thầy.',
  '{1}Tương tự, mình giữ bản sao ngoài vùng có thể mất rồi dựng lại dịch vụ khi xảy ra sự cố.',
  'Cách này gọi là {a}sao lưu và phục hồi.',
  '{2}Mình ít tốn tiền cho máy rảnh, đổi lại phải chắc lúc ấy có quyền, tệp triển khai và đủ máy để dựng.'],
  'Backup and restore starts with a safe copy', bt('archive',350,450,255,m.nau)+text(350,695,'Off-site copy',m.nau)+b(1,mt(550,455,1040,455,'Rebuild',m.nau,{c:58,dy:-85,mk:'a'})+doimay(1080,310,690,300,3)+text(1425,695,'Build after loss',m.lam))+b(2,text(960,865,'Check access, deployment files and capacity',m.luc,60)), 3);

them('loi', 'Có tài liệu nhưng chưa có lớp', [
  'Nếu chờ dựng lại từ đầu lâu quá, trường cử người ở khu bên kia nhận mọi thay đổi của giáo trình.',
  '{1}Trong hệ thống, mình cho kho dữ liệu bên kia nhận thay đổi liên tục, còn phần lớn máy ứng dụng chưa dựng.',
  'Cách giữ phần cốt lõi chạy sẵn ấy gọi là {a}pilot light.',
  '{2}Bạn vẫn phải bật phần còn lại và thử đặt phòng, cũng như giáo trình tự nó chưa đứng lớp được.'],
  'Pilot light keeps the core running', (()=>{const S=sodo();return S.nut('a',340,460,'Live data',{loai:'db',w:420,h:275,c:56})+b(1,S.nut('b',1460,460,'Ready core',{loai:'db',w:565,h:275,c:60,mk:'a'})+S.day('a','b',{t:'Keep updating',c:52,m:m.lam}))+b(2,doimay(1160,685,600,200,3,{tat:[0,1,2]})+text(600,785,'Still to start: application servers',m.nau,54));})(), 3);

them('nho', 'Đã dạy được nhóm nhỏ', [
  'Bây giờ bước vào khu bên kia, bạn thấy thầy đang dạy được một nhóm nhỏ rồi.',
  '{1}Cả đường từ đăng nhập đến đặt phòng đã chạy ở quy mô nhỏ, đó là {a}warm standby.',
  '{2}Để nhận cả lớp thì vẫn phải kê thêm bàn, tức là tăng số máy và đo xem phải đợi bao lâu.',
  'Đẩy cả trường sang ngay thì nhóm nhỏ đang học cũng có thể phải nghỉ.'],
  'Warm standby can already serve a small group', seats(290,360,6,2,m.luc)+text(455,720,'Small class',m.luc,62)+b(1,md('a',text(455,855,'Already serving',m.luc,52)))+b(2,mt(780,440,1140,440,'Scale up',m.nau,{dy:-85,c:58})+seats(1280,360,6,6,m.lam)+text(1445,720,'Full class',m.lam,62)+text(1445,855,'Time the expansion',m.nau,50)), 3);

them('hai', 'Hai nơi cùng dạy', [
  'Còn nếu cả hai khu ngày thường đều đón sinh viên thì sao?',
  '{1}Khi nhiều nơi cùng phục vụ khách như thế, mình gọi cách này là {a}multi-site, kiểu active active.',
  '{2}Khi hai bạn cùng xin chỗ cuối, hai nơi phải thống nhất ai được nhận, chứ ghế đâu có tự dài ra.',
  'Giao một nơi quyết định giúp dễ xử lý hơn, nhưng mất chỗ ghi chung ấy thì cả hai có thể cùng kẹt.'],
  'Multi-site active/active must agree on the last seat', (()=>{const S=sodo();return S.nut('a',360,395,'Site A',{loai:'app',w:450,h:220,c:60})+S.nut('b',1560,395,'Site B',{loai:'app',w:450,h:220,c:60})+b(1,md('a',text(960,320,'Both serving',m.luc,55)))+b(2,S.nut('s',960,690,'Last seat',{ic:'armchair',w:475,h:220,c:58,m:m.nau})+S.day('a','s',{tu:'duoi',den:'trai'})+S.day('b','s',{tu:'duoi',den:'phai'})+text(960,900,'One shared writer can block both sites',m.do,54));})(), 3);

them('doan2', 'Còn một khu', [
  'Mỗi vùng nhận bốn trăm lượt mỗi giây và có thể xử lý năm trăm mà vẫn trả lời kịp.',
  'Mất một vùng, mọi lượt đều chuyển sang bên còn lại, mỗi giây bên ấy dư một trăm, thiếu ba trăm hay thiếu bốn trăm?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Thiếu ba trăm, vì bên còn lại vẫn đủ sức nhận thêm một trăm trong số bốn trăm lượt vừa chuyển đến.'],
  'Each site handles 400/s with capacity for 500/s', cau3(hoiH('users'),460,['100/s spare','300/s short','400/s short'],1,'cuongmini/ngac'), 4);

them('hangdoi', 'Cổng vẫn mở', [
  'Đứng ngay cửa lớp, bạn sẽ thấy những người chưa vào được đang chờ ở đâu.',
  '{1}Bốn trăm cộng bốn trăm thành tám trăm lượt mỗi giây, nhưng phòng chờ chỉ cho năm trăm lượt đi qua.',
  'Giả sử mỗi người chỉ gửi một yêu cầu.',
  '{2}Mỗi giây ba trăm người phải đứng lại, nên sau mười giây cao điểm hàng dài thêm {a}ba nghìn người.',
  'Bạn trực thấy máy vẫn khoẻ, còn sinh viên thì thấy rất rõ lưng áo của bạn phía trước.'],
  'A limit of 500/s keeps the site up but builds a queue', text(960,305,'400 + 400 = 800 arrivals/s',m.lam,70)+phan(160,425,1600,200,[['Admit 500/s',500,m.luc,1],['Wait 300/s',300,m.do,2]],{c:62})+b(2,md('a',text(960,830,'300 × 10 s = 3,000 waiting',m.do,74))), 4);

them('rut', 'Hết đỉnh chưa hết hàng', [
  'Hết mười giây ấy, lượt đến giảm còn ba trăm năm mươi mỗi giây, cả hàng thở phào hơi sớm.',
  '{1}Lấy năm trăm trừ ba trăm năm mươi, mỗi giây hàng chờ chỉ ngắn đi một trăm năm mươi người.',
  '{2}Ba nghìn chia cho một trăm năm mươi là {a}hai mươi giây nữa mới hết hàng nếu giữ nguyên tốc độ.',
  'Mình phải tính cả lúc chờ khi hẹn giờ với sinh viên.'],
  'After the peak, the queue takes 20 seconds to clear', muc(210,315,1500,'Capacity',1,'500/s',{h:90,c:54,m:m.lam})+b(1,muc(210,565,1500,'New arrivals',350/500,'350/s',{h:90,c:54,m:m.nau})+text(1460,720,'150/s spare',m.luc,52))+b(2,md('a',text(960,870,'3,000 / 150 = 20 seconds',m.luc,70))), 4);

them('chon', 'Loại rồi mới so giá', [
  'Đến lúc tính tiền, mình lấy bảng giả định trong bài, chứ đây không phải bảng giá của AWS nhé.',
  'Chấp nhận lùi dữ liệu năm phút và ngừng ba mươi phút thì {1}dựng từ bản sao hay {2}chỉ chạy phần lõi đều lùi quá xa.',
  '{3}Bản nhỏ chạy sẵn đạt cả hai, giá {a}tám mươi đơn vị mỗi tháng.',
  '{4}Nhiều nơi cùng chạy cũng đạt nhưng tốn gấp đôi, nên trong ví dụ này mình chọn bản nhỏ.'],
  'Check both targets before comparing monthly cost', text(960,265,'Example limits   ·   RPO 5 min   ·   RTO 30 min',m.nau,58)+bang2(['Plan','Loss (min)','Down (min)','Units/mo'],[['Restore','60','180','10',m.do],['Pilot light','15','60','35',m.do],['Warm standby','5','20','80',m.luc,['a',3]],['Multi-site','1','3','160',m.lam]],{tu:1,y:350,cao:590,chia:[.36,.21,.23,.2],c:52}).replaceAll('font-size="40"','font-size="44"'), 5);

them('khong', 'Khi tiền cũng chịu', [
  'Giờ người phụ trách bảo phải mở trong năm phút và không chấp nhận mất chút lịch sử nào.',
  '{1}Phương án nhanh nhất trong bảng chỉ ngừng ba phút, nghe đến đây mình đã định chọn rồi.',
  '{2}Nhưng nhìn sang phần dữ liệu thì vẫn lùi một phút, nên chương trình trả về {a}không có phương án phù hợp.',
  'Nếu mình cứ chọn dòng đắt nhất thì khác gì tự sửa lời hứa của người ta.'],
  'Even the fastest sample plan misses zero loss', text(475,275,'Outage limit: 5 min')+text(1445,275,'Loss limit: zero')+b(1,dongho(475,555,185,3/5,'3 min',m.luc,{c:72}))+b(2,dongho(1445,555,185,1,'1 min',m.do,{c:72})+md('a',text(960,865,'No eligible plan',m.do,76))), 5);

them('cty', 'Mua gì trước', [
  'Trước khi ký mua, mình nhờ người phụ trách xác nhận cả hai giới hạn cho từng việc sinh viên cần làm.',
  '{1}Đặt phòng phải khớp với thanh toán, còn danh mục công khai có thể tạm dùng bản ghi rõ giờ cập nhật.',
  '{2}Đội vận hành thay số mẫu bằng {a}kết quả diễn tập rồi tính cả tiền sao chép và công tập lại.',
  'Có khi đội quen dựng máy còn mở nhanh hơn đội để sẵn mà lâu rồi chưa thử.'],
  'Use rehearsal results for each user journey', bt('calendar-check',435,410,200,m.luc)+bt('book-open',1485,410,200,m.lam)+b(1,text(435,620,'Reconcile payments',m.luc,54)+text(1485,620,'Show update time',m.lam,54))+b(2,md('a',text(960,795,'Use measured loss and downtime',m.nau,67))+text(960,905,'Include replication and rehearsal costs',m.xam,47)), 6);

them('ve', 'Lớp quay lại', [
  'Buổi tập kết thúc, cả lớp định quay về thì phát hiện danh sách khu cũ chưa có tên bạn mới.',
  'Ở LabFlow, trước khi cho vùng bên kia nhận lượt đặt mới, {1}mình kiểm tra xem máy ghi ở vùng cũ đã bị cô lập chưa.',
  'Giờ bên kia đang phục vụ thì cứ để sinh viên đặt phòng ở đó.',
  '{2}Mình dựng lại hoặc đối soát cho khớp, {a}kiểm lượt đặt vừa nhận rồi xin người có trách nhiệm duyệt chuyển về.',
  'Đừng để bạn ấy phải xin thẻ lần nữa.'],
  'Catch up the old site before routing users back', tt([['Student','user',m.nau],['Site B','school',m.luc],['Old site A','school',m.lam]],[['ghi',3,'Writer isolated',1,{m:m.do}],[1,2,'New booking',1],[2,3,'Catch up',2],['ghi',3,'Verify booking',2,{m:m.luc,mk:'a'}],[1,3,'Return after approval',2,{m:m.luc}]],{c:47}), 6);

them('kexau', 'Thẻ đã thu hồi', [
  'Trước khi cho cả lớp vào, mình nhờ người giữ cửa thử thêm một tấm thẻ đã thu hồi.',
  '{1}Nếu khu dự phòng còn dùng danh sách quyền cũ, người đã bị chặn có thể vòng sang đó để vào lại.',
  '{2}Hai nơi phải cùng kiểm quyền và ghi nhật ký, khi tập mình thử cả tài khoản mới lẫn tài khoản đã thu hồi.',
  '{3}Thẻ cũ mà qua được thì {a}khoan mở cửa nhé.'],
  'A revoked account must stay locked out', bt('id-card',320,455,240,m.do)+text(320,665,'Revoked',m.do)+b(1,mt(520,455,910,455,'Try site B',m.nau,{c:49,dy:-85})+bt('school',1100,455,230,m.nau))+b(2,text(960,830,'Check permissions and logs at both sites',m.lam,55))+b(3,den(1585,245,380,'do')+md('a',text(1585,700,'Admitted? Stop',m.do,50))), 7);

them('pv', 'Chứng minh tiền bỏ ra', [
  'Người phỏng vấn hỏi, sao em lại muốn trả tiền cho một bản nhỏ chạy suốt ngày?',
  '{1}Em đo xem dựng ứng dụng sau sự cố có kịp giờ hẹn không, rồi đo {a}thời gian tăng máy của bản nhỏ dưới tải.',
  'Nếu bản nhỏ giúp đạt cả hai mục tiêu, em mới so chi phí với những cách cũng đạt.',
  '{2}Đáp rằng cứ có vùng thứ hai là yên tâm thì mình quên mất bàn cấp thẻ rồi.'],
  '“Why pay for warm standby?”', pvH('timer','Measure startup and scale-up under load','“Two regions are enough”',{c:52}), 8);

them('bt', 'Đổi một dòng', [
  'Bạn chạy bảng tính với mức lùi mười lăm phút và mức ngừng một giờ, tìm cách rẻ nhất còn đạt.',
  'Sau đó quay lại cặp năm và ba mươi phút, đổi thời gian ngừng của bản nhỏ thành ba mươi lăm phút rồi xem kết quả có đổi không.',
  'Cuối cùng, vẽ đường đăng nhập mới vào LabFlow, chọn một chỗ dùng chung và thử ngắt nó trong môi trường riêng.'],
  'Change one assumption and run the comparison again', viec('Run the fictional plans',['Find the cheapest fit for 15 / 60','Try 5 / 30 with 35 min of downtime','Break one shared link in a test setup'],'coder/viet'), 8);

them('tom', 'Đón người chưa có thẻ', [
  'Nếu được dẫn lớp sang khu khác lần nữa, mình sẽ {1}đi cùng người chưa có thẻ để tìm chỗ còn phụ thuộc khu cũ.',
  'Rồi mình {2}chọn phần cần chạy sẵn theo cả hai mục tiêu, {3}tính sức đón cả lớp và {4}kiểm danh sách trước khi quay về.',
  'Bạn mở tập tài liệu dự phòng ra mới thấy nó hỏng.',
  'Làm sao biết chuyện ấy từ trước, lúc cả lớp còn đang diễn tập?'
],
  'Can the new student get in and come back?', tom4([['id-card','New login','Test isolation',m.lam,m.nenLam],['timer','Both limits','RPO and RTO',m.nau,m.nenCam],['users','Capacity','Include the wait',m.do,m.nenDo],['undo','Return','Catch up first',m.luc,m.nenLuc]],'coder/mung','Next up: drills').replaceAll('font-size="38"','font-size="44"'), 8);
