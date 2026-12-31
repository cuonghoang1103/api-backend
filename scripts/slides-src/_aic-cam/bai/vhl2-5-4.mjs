import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 5.4 — Cuốn bản đồ độc bản. Số lấy từ: goc/vhl-5-4.vi.txt, ví dụ sau giờ trưa và lab giữ khoá.
export const meta={so:'5.4',slug:'05-04-truy-van-cham',web:'vhl-5-4-truy-van-cham',ten:'Truy vấn chậm trên production: pg_stat_statements, chờ khoá và dừng truy vấn an toàn',en:'Slow queries in production: pg_stat_statements, lock waits and killing safely',icon:'🗺️',moc:'Ai đang giữ khoá?',sau:'5.5 · Bảo trì định kỳ',chuong:CH[5],
bar:[['map','One atlas'],['search','Wait chain'],['lock','Locks'],['pause','Intervention'],['flask-conical','Lab'],['calculator','Totals'],['shield-check','Controls'],['flag','Your turn']],lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','cho']],
hoi:['Có nên ngắt phiên lâu nhất?','Tìm xem nó chặn ai, hỏi người phụ trách trước.','Sau can thiệp phải kiểm dữ liệu và thời gian đặt phòng.']};
const atlas=(x,y)=>bt('map',x,y,215,m.nau)+T(x,y+180,'Only copy',{c:55,m:m.nau});

them('on', 'Đọc xong rồi mà', [
  'Sau giờ trưa, mình hỏi bạn ngồi cạnh cửa thư viện đã xem xong cuốn bản đồ độc bản chưa.',
  'Bạn ấy bảo xong lâu rồi, trong khi cả hàng người vẫn đứng đợi cuốn sách ngay dưới khuỷu tay bạn ấy.',
  'Bên LabFlow, một sinh viên cũng đợi tới mười hai giây mới thấy trang đặt phòng trả lời.',
  'Mình sẽ cùng bạn tìm đúng người đang cản đường và xem lúc nào nên can thiệp.'],
  bia('Who has\nthe atlas?', 'Slow queries and lock waits',bt('map',1440,365,245,m.nau)+nv('buddy/lo',1440,945,400)));

them('hangcho', 'Dõi theo cuốn sách', [
  'Ở phòng đọc này, mỗi lần chỉ một người được mang cuốn bản đồ về bàn.',
  '{1}Đọc xong trang cuối là một chuyện, {2}đem sách trả thủ thư để người sau mượn lại là chuyện khác.',
  'Trong cơ sở dữ liệu cũng vậy, bạn sửa xong một dòng rồi mà nếu giao dịch còn mở thì người khác vẫn có thể phải đợi.',
  'Vì sao phải đợi nhỉ? Vì phiên của bạn vẫn đang giữ {a}khoá trên dòng ấy.'],
  'A reader can finish and still hold the book', atlas(360,470)+b(1,mt(550,470,860,470,'Done',m.lam,{c:54,dy:-65})+bt('user',1030,470,200,m.lam))+b(2,bt('lock',1300,470,140,m.do)+bt('users',1620,470,210,m.xam)+T(1620,650,'Waiting',{c:55})+md('a',T(960,865,'Statement finished, lock still held',{c:70,m:m.do}))), 1);

them('doan1', 'Xem gì trước', [
  'Bạn trực thấy một báo cáo chạy rất lâu, một câu tra phòng chạy hàng nghìn lần và ba mươi lượt đặt đang chờ.',
  'Bạn xem báo cáo trước, đếm lượt tra trước hay tìm bên đang chặn các lượt đặt?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tìm bên chặn trước, vì người đọc lâu nhất có khi đang đọc sách nấu ăn, chẳng hề đụng tới cuốn bản đồ.'],
  'Thirty bookings are waiting. Where do you look?', cau3(hoiH('search'),460,['Inspect the longest report','Count lookups','Trace the blockers'],2,'builder/nghi'), 1);

them('cho', 'Đang chạy hay đang chờ', [
  'Vậy mình đi từ cuối hàng, hỏi người đang chờ xem bạn cần gì.',
  '{1}Trong bảng hoạt động của PostgreSQL, một phiên ghi là đang hoạt động vẫn có thể đang chờ khoá.',
  '{2}Xem cả loại việc phải đợi lẫn sự kiện cụ thể, rồi so giờ bắt đầu câu lệnh với giờ mở giao dịch.',
  '{a}Giao dịch có thể đã bắt đầu từ lâu trước khi câu hiện tại chạy.'],
  'An active query can be waiting for a lock', T(960,285,'pg_stat_activity',{c:65,m:m.lam})+b(1,T(960,430,'active   ·   wait_event_type = Lock',{c:60,m:m.do}))+b(2,truc(190,720,1530,[[.14,'Transaction starts'],[.68,'Query starts'],[.97,'Now']],{c:48})+md('a',mt(405,620,1210,620,'Already open',m.nau,{c:50,dy:-45}))), 2);

them('lan', 'Ai chờ ai', [
  'Biết bạn cuối hàng cần bản đồ, mình hỏi tiếp xem ai đang giữ nó.',
  '{1}Đưa mã tiến trình của phiên đợi vào hàm trên hình, mình nhận về mã các tiến trình đang chặn phiên ấy.',
  '{2}Nhưng người ôm bản đồ có thể đang đợi người khác trả tập chú giải mới tra tiếp được.',
  'Cứ {a}lần theo như vậy tới khi mình giải thích được vì sao cả hàng đứng yên.'],
  'A blocker may itself be waiting', (()=>{const S=sodo();return T(960,300,'pg_blocking_pids(pid)',{c:66,m:m.lam})+S.nut('w',320,590,'Booking',{ic:'calendar',w:410,h:260,c:58,m:m.lam})+b(1,S.nut('h',960,590,'Atlas holder',{ic:'map',w:450,h:260,c:58,m:m.nau})+S.day('w','h'))+b(2,S.nut('l',1590,590,'Legend holder',{ic:'book-open',w:450,h:260,c:53,m:m.do,mk:'a'})+S.day('h','l')+T(960,870,'Each arrow means “waits for”',{c:56}));})(), 2);

them('ranh', 'Dưới khuỷu tay', [
  'Quay lại bạn ngồi cạnh cửa, lần này mình thấy bạn ấy đã gấp sách, còn tay vẫn đặt lên bìa.',
  '{1}Trên màn hình có một trạng thái tương tự, câu cuối đã xong nhưng {a}giao dịch vẫn mở và phiên đang rảnh.',
  '{2}Nếu khoá vẫn còn thì bảo dừng câu đang chạy chẳng giúp gì, vì còn câu nào đang chạy đâu.',
  'Mình cần nhờ người phụ trách kết thúc giao dịch.'],
  'An idle transaction may have no query to cancel', T(960,295,'idle in transaction',{c:76,m:m.nau})+b(1,phan(165,420,1590,165,[['Query',1,m.lam],['Idle',2,m.nau]],{c:60})+md('a',T(960,700,'Transaction still open',{c:65,m:m.nau})))+b(2,T(960,865,'Ask the owner to finish it',{c:58,m:m.luc})), 3);

them('huy', 'Dừng đọc một trang', [
  'Nếu bạn ấy vẫn đang đọc và có thể dừng an toàn, mình chỉ cần xin bạn ấy dừng việc đang làm.',
  '{1}Huỷ câu lệnh cũng vậy, mình gửi yêu cầu dừng {a}câu đang chạy, kết nối có thể vẫn dùng được.',
  '{2}Nếu lỗi xảy ra khi ứng dụng đã chủ động mở giao dịch, bên gọi thường phải huỷ giao dịch ấy rồi mới làm tiếp.',
  'Chút nữa mình sẽ thử xem ai còn ở lại phòng đọc.'],
  'Cancel targets the current statement', tt([['Operator','user',m.lam],['Session','database',m.nau]],[[1,2,'pg_cancel_backend',1,{}],['ghi',2,'Stop current statement',1,{m:m.do,mk:'a'}],['ghi',2,'Roll back if needed',2,{}],[2,1,'Connection may survive',2,{tra:1,m:m.luc}]],{c:49}), 4);

them('ngat', 'Rời phòng đọc', [
  'Còn mời người đọc rời hẳn phòng thì mọi việc bạn ấy đang làm dở cũng phải bỏ lại.',
  '{1}Ngắt phiên làm khách mất kết nối và {a}huỷ phần thay đổi chưa xác nhận.',
  '{2}Nếu người phụ trách không thể kết thúc giao dịch an toàn, người có quyền phải cân nhắc thiệt hại của việc chờ với phần việc sẽ mất.',
  'Đừng để đến lúc lấy lại được sách mới phát hiện người ta sắp chép xong trang cuối.'],
  'Termination ends the whole session', (()=>{const S=sodo();return T(960,290,'pg_terminate_backend',{c:64,m:m.do})+S.nut('s',410,560,'Session',{loai:'app',w:500,h:245,c:62})+b(1,S.nut('d',1460,560,'Rollback',{ic:'undo',w:560,h:245,c:64,m:m.do,mk:'a'})+S.day('s','d',{t:'Disconnect',c:48}))+b(2,T(960,860,'Weigh waiting against lost work',{c:65}));})(), 4);

them('lab', 'Hai người cùng sửa', [
  'Thử trên cụm tạm nhé, mình chỉ can thiệp vào hai phiên tạo riêng cho bài lab.',
  '{1}Phiên đầu đổi mã từ một thành hai rồi chạy lệnh ngủ hai mươi giây.',
  'Giao dịch vẫn mở nên phiên ấy còn giữ khoá.',
  '{2}Phiên thứ hai muốn sửa chính dòng ấy thành ba nên phải đợi.',
  'Bài thử kiểm xem phiên đầu đang ngủ và {a}phiên sau thật sự bị chặn rồi mới đi tiếp.'
],
  'Two lab sessions try to change the same row', tt([['Holder','lock',m.nau],['Row','database',m.lam],['Writer','pen',TIM]],[[1,2,'1 to 2',1,{}],['ghi',1,'Sleep 20 s',1,{}],[3,2,'1 to 3',2,{}],[3,1,'Blocked by holder',2,{m:m.do,mk:'a'}]],{c:52}), 5);

them('doan2', 'Ai còn ở lại', [
  'Giờ mình huỷ câu lệnh của phiên đang chờ, bạn đoán cuốn bản đồ sẽ về tay ai?',
  'Phiên giữ khoá vẫn còn, cả hai phiên cùng biến mất hay dòng đã đổi thành ba?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Phiên giữ khoá vẫn còn, vì mình vừa bảo người xếp hàng thôi đợi, chứ người cầm bản đồ có nghe ai gọi mình đâu.'],
  'Cancel the waiting writer. What happens?', cau3(hoiH('map'),460,['The holder remains','Both sessions vanish','The row changes to 3'],0,'researcher/nghi'), 5);

them('ketqua', 'Đọc dòng cuối', [
  'Trong lần chạy của bài lab, chương trình bên đợi thoát sau lỗi, đó là cách chương trình ấy xử lý lỗi.',
  '{1}Bài thử đếm vẫn còn một phiên giữ khoá, rồi mới yêu cầu ngắt phiên đó và đợi nó thoát.',
  '{2}Đọc lại, mã vẫn là {a}một, vì cả hai lần sửa đều chưa được xác nhận.',
  'Nếu chỉ nhìn thông báo đã gửi yêu cầu thành công thì mình bỏ mất đoạn hay nhất rồi.'],
  'Neither edit survives the lab', T(960,290,'Writer cancelled',{c:70,m:TIM})+b(1,mt(460,505,1400,505,'Terminate the remaining holder',m.do,{dy:-55,c:54})+bt('lock',310,505,155,m.nau)+bt('power-off',1570,505,165,m.do))+b(2,banner(730,185,'database','Read back the original ID of 1',m.luc,{mk:'a',c:65})), 5);

them('tong', 'Cộng cả giờ', [
  'Hàng đã thông rồi, giờ thủ thư mới có thời gian cộng xem cả buổi bận nhất vì việc gì.',
  '{1}Ví dụ trong một giờ, báo cáo chạy đúng một lần mất tám giây.',
  '{2}Mỗi lượt tra phòng chỉ mất hai mươi phần nghìn giây, nhưng bạn thử nhân lên với mười nghìn lượt xem.',
  'Cộng lại mất {a}hai trăm giây, bạn thấy vì sao mình muốn sửa câu ngắn trước rồi đấy.'],
  'A quick lookup can outweigh a long report', bieudo([['Report',8,'8 s',m.nau],['Lookups',200,'200 s',m.lam,'a']],{cao:475,c:60})+b(2,T(960,845,'20 ms × 10,000 = 200,000 ms',{c:74,m:m.lam})), 6);

them('bot', 'Tiết kiệm cho ai', [
  'Nếu mỗi lần tra phòng bớt được năm phần nghìn giây thì một sinh viên chắc khó nhận ra.',
  '{1}Nhưng cộng cả mười nghìn lượt tra trong giờ ấy thì tổng thời gian chạy câu này giảm {a}năm mươi giây.',
  '{2}Đừng hứa với sinh viên là bạn sẽ vào phòng sớm hơn năm mươi giây nhé.',
  'Đó là thời gian cộng trên mọi lượt, trong đó có thể có cả thời gian chờ.'],
  'Small savings add up across calls', T(960,300,'5 ms saved per lookup',{c:72})+b(1,phan(170,435,1580,190,[['Remaining 150 s',150,m.lam],['Saved 50 s',50,m.luc,0,'a']],{c:55}))+b(2,T(960,825,'Total across calls, which can include waits',{c:64,m:m.nau})), 6);

them('so', 'Sổ thống kê', [
  'Để khỏi cộng bằng tay, mình cần một cuốn sổ gom những lần hỏi giống nhau lại.',
  '{1}Phần mở rộng trên hình làm việc ấy cho PostgreSQL, mỗi nhóm câu có số lần gọi, tổng thời gian thực thi và thời gian trung bình.',
  '{2}Đọc cả ba cạnh nhau mới thấy vì sao {a}tổng cao dù mỗi lần chạy nhanh.',
  'Tổng ấy có thể tính cả lúc đợi, nên nhìn vào đó mình chưa biết CPU làm việc bao lâu.'],
  'Read calls, total and mean together', T(960,300,'pg_stat_statements',{c:70,m:m.lam})+b(1,bang2(['calls','total_exec_time','mean_exec_time'],[['10,000','200,000 ms','20 ms',m.lam,['a',1]]],{y:425,cao:290,chia:[.22,.39,.39],c:57}))+b(2,T(960,860,'Execution time can include waits',{c:60,m:m.nau})), 6);

them('chenh', 'Một phút dài tám mươi giây', [
  'Sổ này cộng dồn nên mình chụp lại ở đầu và cuối khoảng cần xem.',
  '{1}Trong một phút, tổng tăng từ ba trăm lên ba trăm tám mươi giây, trừ đi được {a}tám mươi giây.',
  '{2}Đồng hồ vẫn chạy đúng đấy, nhiều phiên có thể làm việc cùng lúc mà.',
  'Trước khi tin phép trừ, mình kiểm số lượt tăng thêm, xem thống kê có bị đặt lại hay mất dòng nào không.'],
  'Concurrent calls can add up to more than a minute', truc(245,555,1420,[[0,'Start'],[1,'1 min later']],{c:52})+b(1,T(270,395,'300 s',{c:72})+T(1610,395,'380 s',{c:72})+md('a',T(960,395,'+80 s',{c:86,m:m.lam})))+b(2,T(960,830,'Overlapping calls   ·   Check for resets',{c:60,m:m.nau})), 6);

them('cty', 'Trước khi bấm', [
  'Quay về ca trực ở công ty, bạn trực lưu sơ đồ ai đợi ai trước khi nó biến mất.',
  '{1}Mình hỏi người phụ trách rồi kiểm lại tài khoản, ứng dụng, tuổi giao dịch và việc đang làm ngay trước khi gửi yêu cầu.',
  '{2}Mã tiến trình chép từ trước có thể đã thuộc {a}phiên khác.',
  '{3}Gửi xong còn phải xem việc đã dừng chưa, còn bao nhiêu phiên đợi và đặt phòng mất bao lâu.'],
  'Verify the target again before sending a signal', hang([['search','Before sending','Owner, app, age, current work',m.lam],['triangle-alert','Recheck the PID','It may belong to another session',m.do,'a'],['timer','After sending','Verify exit or cancellation and time bookings',m.luc]],{tu:1,c:56,cp:46}), 7);

them('han', 'Thư viện hẹn giờ', [
  'Nếu ai cũng ôm bản đồ tới hết buổi thì cả phòng chẳng làm được việc gì.',
  '{1}Với trang đặt phòng, mình chọn hạn chạy câu lệnh theo thời gian người dùng có thể chờ, chỉ áp dụng trong giao dịch cần giới hạn.',
  '{2}Báo cáo có thể cần hạn khác, và {a}gọi lại ngay mỗi khi hết hạn cũng dễ làm cả nhóm kết nối bận trở lại.',
  'Bạn vừa mời một người ra, người ấy đã quay lại đầu hàng.'],
  'Set a deadline that fits the work', T(960,300,'Inside the booking transaction',{c:62})+b(1,T(960,475,"SET LOCAL statement_timeout = '800ms'",{c:60,m:m.lam,mono:true})+T(960,605,'Example only',{c:49}))+b(2,banner(760,155,'rotate-ccw','Immediate retries can fill the pool again',m.do,{mk:'a',c:56})), 7);

them('kexau', 'Báo cáo công khai', [
  'Một người cũng có thể chiếm hết lượt phục vụ nếu trang báo cáo công khai cho lọc bao nhiêu tuỳ thích.',
  '{1}Mình giới hạn số kết quả, dành riêng một phần sức cho báo cáo và đặt hạn chạy.',
  '{2}Mình tách vai ứng dụng khỏi vai quản trị.',
  'Hai phiên dùng chung một vai thì một phiên có thể ngắt phiên kia đấy.',
  '{3}Khi so số liệu, dùng {a}mã truy vấn và hạn chế người xem mẫu gốc để tránh lộ thông tin sinh viên trong tham số.'],
  'Bound public reports and protect diagnostics', bt('file-text',340,475,210,m.nau)+T(340,675,'Public report',{c:55})+b(1,mt(510,475,795,475)+o2(830,335,925,280,'Limit rows and time','Separate report budget',m.lam,{c:62,cp:52}))+b(2,T(960,765,'Sessions sharing a role can end each other',{c:52,m:m.do}))+b(3,md('a',T(960,885,'Compare query IDs and restrict raw samples',{c:57,m:m.luc}))), 7);

them('pv', 'Phỏng vấn', [
  'Anh đưa em danh sách đã xếp theo tuổi giao dịch, em ngắt phiên đầu tiên nhé?',
  '{1}Khoan anh, em muốn xem {a}phiên ấy đang chặn ai và hỏi xem người phụ trách có thể kết thúc giao dịch được không.',
  'Nếu buộc phải ngắt, em kiểm lại phần bị huỷ và thử đặt phòng.',
  '{2}Cứ thấy lâu nhất là ngắt thì mất điểm, vì có khi mình dừng đúng báo cáo hữu ích mà chẳng giúp ai trong hàng.'],
  '“End the session with the oldest open transaction?”', pvH('search','Who is blocked? Ask the owner.','“End it because it’s first on the list”',{c:55}), 8);

them('bt', 'Đổi vai trong lab', [
  'Trong bài thử, mỗi lần đợi ngắn kéo dài ít nhất năm mươi phần nghìn giây. Ba lần cộng lại cần ít nhất bao lâu?',
  'Sau đó chỉ trên cụm tạm, thử huỷ câu của bên giữ khoá khi nó đang ngủ và để bên kia làm xong, đoán mã trước khi đọc.',
  'Cuối cùng tìm một lượt đặt bị chặn ở bản thử LabFlow, ghi hai phiên và tuổi giao dịch mà không ghi dữ liệu cá nhân.'],
  'Predict the final row before changing the lab', viec('Use only the disposable lab',['Add up three 50 ms sleeps','Cancel the holder’s query. Predict the ID.','Record an anonymised wait chain'],'coder/viet'), 8);

them('tom', 'Trả bản đồ', [
  'Cuối cùng cuốn bản đồ cũng về tay thủ thư rồi.',
  '{1}Khi có người chờ, lần theo tới người giữ sách và {2}phân biệt dừng việc đang làm với ngắt cả phiên.',
  '{3}Kiểm lại dữ liệu sau khi can thiệp, rồi {4}so tổng thời gian trong cùng khoảng để chọn câu cần sửa.',
  'Nhưng khi sửa xong một dòng, bản cũ còn nằm đó chiếm chỗ thì ai sẽ dọn?'],
  'What to check before and after intervening', tom4([['search','Trace','Find blockers',m.lam,m.nenLam],['pause','Choose','Query or session',m.nau,m.nenCam],['eye','Verify','Read back',m.luc,m.nenLuc],['timer','Compare','Same interval',m.cam,m.nenCam]],'coder/mung','Next: maintenance').replaceAll('font-size="38"','font-size="44"'));
