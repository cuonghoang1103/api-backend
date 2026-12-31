import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 5.1 — Ngăn thẻ báo còn sách. Số lấy từ: goc/vhl-5-1.vi.txt, ví dụ tốc độ và lab tạm dừng.
export const meta = {so:'5.1',slug:'05-01-nhan-ban',web:'vhl-5-1-nhan-ban',ten:'Nhân bản streaming trong vận hành: độ trễ, bản sao đọc và đọc-sau-ghi',en:'Streaming replication in production: lag, read replicas and read-after-write',icon:'📚',moc:'Đọc sau khi ghi',sau:'5.2 · Chuyển dự phòng',chuong:CH[5],
 bar:[['book-open','Catalogue'],['send','WAL'],['pause','Replay'],['gauge','Lag'],['bookmark','Read after write'],['file-text','Reports'],['shield-check','Controls'],['flag','Your turn']],lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','moc']],
 hoi:['Đã nhận đủ mà vẫn thấy phòng trống?','Bản sao còn phải áp dụng thay đổi.','So mốc phát lại trên đúng máy sắp đọc rồi mới mở giao dịch đọc.']};
const card=(x,title,state,color)=>hop(x,360,580,390,{v:color,n:'#fffaf0',day:8})+bt('book-open',x+100,465,105,color)+T(x+345,485,title,{c:54})+'<path d="M'+(x+25)+' 560 h530" stroke="'+color+'" stroke-width="5"/>'+T(x+290,675,state,{c:70,m:color});

them('on', 'Ai đang cầm sách?', [
  '“Bạn lấy hộ mình cuốn này nhé?” Lúc tám giờ hai phút, bạn vừa mượn cuốn cuối cùng thì có người hỏi đúng cuốn ấy.',
  'Bạn chỉ vào cuốn sách dưới tay mình, còn người kia chỉ vào thẻ tra cứu ghi rõ là còn.',
  'Ở LabFlow cũng có bạn đặt được phòng rồi mà lịch vẫn báo trống.',
  'Mình sẽ lần theo lượt đặt ấy để tìm chỗ chậm và chọn nơi đọc cho đúng.'
],
  bia('Still\navailable?', 'Streaming replication and stale reads',bt('book-open',1440,350,240,m.cam)+nv('translator/ngac',1440,945,410)));

them('the', 'Một thẻ chưa sửa', [
  'Ở thư viện này, thủ thư ghi vào sổ mượn rồi chuyển từng phiếu thay đổi sang bàn tra cứu.',
  '{1}Phiếu của bạn đã nằm ngay trước mặt người phụ trách ngăn thẻ.',
  '{2}Nhưng bạn ấy còn đang sửa thẻ khác nên {a}thẻ của cuốn bạn mượn vẫn ghi là còn sách.',
  'Nếu cứ tin vào thẻ, chắc mình phải cho mượn luôn cả cái ba lô đang đựng sách.'],
  'The loan is real. The card is behind.', card(130,'Loan book','On loan',m.lam)+b(1,bt('file-text',960,370,170,m.cam)+mt(740,560,1180,560,'Delivered',m.cam,{dy:90,c:56}))+b(2,md('a',card(1210,'Catalogue','Available',m.do))), 1);

them('wal', 'Phiếu đi đâu', [
  'Bây giờ thay sổ mượn bằng máy chính của LabFlow, nơi nhận yêu cầu đặt phòng.',
  '{1}Những phiếu mô tả thay đổi trên trang dữ liệu nằm trong nhật ký ghi trước, gọi tắt là {a}WAL.',
  '{2}Máy chính gửi liên tục các bản ghi ấy sang máy giữ bản sao vật lý.',
  'Nhờ có bản sao này, nhiều người có thể tra lịch mà máy chính đỡ phải trả lời từng người.'],
  'PostgreSQL streams a log of changes', (()=>{const S=sodo();return S.nut('p',360,500,'Primary',{loai:'db',w:480,h:340,c:68})+b(1,S.nut('w',960,500,'WAL',{ic:'file-text',w:310,h:235,c:62,m:TIM,mk:'a'})+S.day('p','w'))+b(2,S.nut('r',1560,500,'Replica',{loai:'replica',w:480,h:340,c:68})+S.day('w','r')+T(360,825,'Takes bookings',{c:56})+T(1560,825,'Serves reads',{c:56}));})(), 2);

them('phat', 'Sửa từng thẻ', [
  'Đến bàn tra cứu, phiếu còn đi qua mấy bước nữa.',
  '{1}Bản sao nhận bản ghi, ghi xuống rồi bảo đảm bản ghi đã được lưu bền vững.',
  '{2}Sau đó nó mới lần lượt làm theo từng chỉ dẫn, giống như mở ngăn kéo sửa từng thẻ.',
  'Việc ấy gọi là {a}phát lại. Khi bản sao phát lại cả bản ghi xác nhận giao dịch, {3}bạn mở lại lịch thì có thể thấy phòng đã được đặt.'],
  'When can a fresh read see the booking?', tt([['Primary','database',m.lam],['Replica','copy',TIM],['Student','user',m.nau]],[[1,2,'WAL arrives',1,{}],['ghi',2,'Write and flush',1,{}],['ghi',2,'Replay through commit',2,{m:m.luc,mk:'a'}],[3,2,'New read',3,{}],[2,3,'Booked',3,{tra:1,m:m.luc}]],{c:48}), 2);

them('moc', 'Tìm khoảng hở', [
  'Muốn tìm chỗ chậm, mình đánh dấu xem mỗi bước đi tới đâu trong nhật ký, mỗi vị trí ấy gọi là LSN.',
  '{1}Trên máy chính, so mốc hiện tại với mốc đã gửi để tìm phần còn nằm bên này.',
  '{2}Rồi so mốc gửi với mốc bên kia báo đã ghi và đã lưu bền. Tin báo về có thể hơi chậm.',
  '{3}So mốc {a}phát lại với mốc lưu bền, mình ước lượng còn bao nhiêu phiếu chờ sửa thẻ.'],
  'Compare WAL positions on the primary', T(960,295,'pg_stat_replication',{c:64,m:m.lam})+truc(210,650,1490,[],{c:48})+[[1,1620,'current',m.lam],[1,1300,'sent_lsn',m.lam],[2,975,'write_lsn',TIM],[2,630,'flush_lsn',TIM],[3,300,'replay_lsn',m.luc]].map(([k,x,t,col],i)=>b(k,bt('bookmark',x,555,140,col)+(i===4?md('a',T(x,765,t,{c:49,m:col})):T(x,765,t,{c:49,m:col})))).join('')+b(3,mt(315,425,615,425,'Pending',m.do,{dy:-38})), 2);

them('doan1', 'Đoán khi dừng bút', [
  'Trong lab, hai máy cùng có một dòng rồi mình đợi bản sao dừng hẳn việc phát lại.',
  'Máy chính thêm một nghìn dòng, bản sao nhận đủ. Đọc trên bản sao lúc này, bạn thấy một nghìn lẻ một dòng, một dòng hay chẳng còn dòng nào?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Vẫn một dòng vì dừng bút đâu có xoá thẻ cũ, còn cả nghìn phiếu mới thì vẫn nằm nguyên trên bàn.'],
  'Replay paused. How many rows can you see on the replica?', cau3(hoiH('pause'),460,['1,001 rows','1 row','No rows'],1,'buddy/nghi'), 3);

them('lab', 'Cho chạy tiếp', [
  'Đặt hai lần đọc cạnh nhau nhé, lần đầu bên gửi vẫn báo đang truyền.',
  '{1}Trong lần chạy của bài lab, phần đã nhận mà chưa phát lại dài hơn ba trăm ba mươi nghìn byte.',
  '{2}Cho chạy tiếp rồi đợi phát lại qua mốc cần đọc, bản sao hiện đủ {a}một nghìn lẻ một dòng.',
  'Mình chẳng phải đặt lại phòng nào, chỉ cần cho người sửa thẻ cầm bút lên.'],
  'The same replica before and after replay', bang2(['Lab','Primary','Replica'],[['Paused','1,001','1',m.do],['Caught up','1,001','1,001',m.luc,['a',2]]],{tu:1,c:68,y:240,cao:455,chia:[.4,.3,.3]})+b(1,banner(745,155,'pause','Gap while paused   ·   330,784 bytes',m.nau,{c:60})), 3);

them('tang', 'Phiếu đến nhanh hơn', [
  'Không ai dừng bút mà phiếu cứ chất lên thì tính phần tồn thế nào?',
  'Một mebibyte nhỉnh hơn một triệu byte.',
  'Ví dụ mỗi giây {1}máy chính tạo mười hai mebibyte nhật ký, {2}còn bản sao chỉ xử lý được chín.',
  '{3}Lấy mười hai trừ chín, mỗi giây mình nợ thêm ba.',
  'Cứ thế trong hai mươi giây, phần việc tồn tăng thêm {a}sáu mươi mebibyte, dù cả hai máy đều đang làm việc.'
],
  'Work builds up at 3 MiB per second', bieudo([['Generated',12,'12 MiB/s',m.lam],['Replayed',9,'9 MiB/s',m.luc]],{y:245,cao:425,w:850,c:58})+b(3,banner(710,195,'plus','(12 − 9) × 20 = 60 MiB',m.do,{mk:'a',c:76})), 4);

them('giam', 'Lúc nào theo kịp', [
  'Bây giờ máy chính bớt bận, mỗi giây chỉ sinh sáu mebibyte.',
  '{1}Bản sao vẫn làm được chín, nhưng phải dành sáu cho phiếu mới, còn dư ba để giải quyết chỗ tồn.',
  '{2}Lấy sáu mươi chia ba thì cần thêm {a}hai mươi giây nếu tốc độ giữ nguyên.',
  'Mình từng định chia cho chín, cứ như cả thư viện sẽ nghỉ mượn sách để chờ mình vậy.'],
  'Only spare capacity drains the backlog', T(960,305,'Replay capacity   ·   9 MiB/s',{c:66})+phan(170,410,1580,210,[['New work   6',6,m.lam,1],['Backlog   3',3,m.luc,1]],{c:60})+b(2,md('a',T(960,830,'60 MiB / (3 MiB/s) = 20 s',{c:84,m:m.luc}))), 4);

them('doan2', 'Đồng hồ cũ', [
  'Thư viện vắng suốt buổi, giờ sửa thẻ cuối cùng đã cách đây khá lâu.',
  'Bạn trực thấy giờ phát lại cũ thì nên báo động ngay, đếm người đang xem hay kiểm khoảng cách tính bằng byte?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Kiểm khoảng cách nhé, vì chẳng có phiếu mới thì đồng hồ vẫn chạy dù ngăn thẻ đã đúng hết rồi.',
  'Đếm người xem cũng chẳng cho biết còn bao nhiêu phiếu.'],
  'The last replay was ages ago. What next?', cau3(hoiH('clock'),460,['Page the team','Count readers','Check the byte gap'],2,'researcher/nghe'), 4);

them('do', 'Bấm giờ từ đâu', [
  'Biết còn bao nhiêu phiếu rồi, bạn sinh viên vẫn muốn biết phải đợi bao lâu mới thấy phòng của mình.',
  '{1}Mình ghi một lượt đặt thử và bắt đầu bấm giờ lúc ứng dụng báo thành công.',
  '{2}Sau đó mở lịch qua đúng đường ứng dụng mà sinh viên dùng, đến khi {a}thấy lượt đặt mới dừng.',
  'Nếu cứ đứng cạnh máy chính mà hỏi thì mình đang đo một chuyến đi khác hẳn.'],
  'Time the read through the actual app', truc(250,695,1400,[[0,'Confirmed'],[.5,'Calendar'],[1,'Visible']],{c:52})+b(1,bt('timer',250,480,210,m.cam))+b(2,bt('monitor',950,480,210,m.lam)+md('a',bt('calendar-check',1650,480,210,m.luc))+mt(400,480,790,480)+mt(1100,480,1490,480)), 4);

them('ve', 'Mang theo mốc', [
  'Để bạn ấy đọc được việc mình vừa ghi, thủ thư có thể ghi thêm số phiếu lên giấy hẹn.',
  '{1}Ở đây mình dùng chế độ xác nhận thông thường, đợi máy chính lưu bền giao dịch.',
  '{2}Ghi thành công rồi mới lấy mốc đã lưu bền trên {a}chính máy đó, gửi kèm kết quả cho ứng dụng.',
  'Mốc này có thể đi xa hơn vì còn người khác đặt phòng, nhưng đã bao gồm lượt của bạn.'],
  'Return a WAL position with the confirmation', tt([['App','monitor',m.lam],['Primary','database',m.luc]],[[1,2,'Book room',0,{}],[2,1,'Durable commit',1,{tra:1}],[1,2,'pg_current_wal_flush_lsn()',2,{mk:'a'}],[2,1,'LSN for this read',2,{tra:1,m:m.luc}]],{c:50}), 5);

them('doc', 'Kiểm rồi mới mở', [
  'Cầm mốc rồi thì hỏi đúng bản sao sắp phục vụ bạn xem đã phát lại tới đó chưa.',
  '{1}So bằng kiểu vị trí của PostgreSQL nhé, vì so như chữ có thể xếp sai thứ tự.',
  'Nếu chưa có mốc phát lại thì mình cũng coi như chưa đạt. {2}Đạt rồi mới {a}mở giao dịch đọc để lấy ảnh dữ liệu mới.',
  'Nếu cứ giữ ảnh cũ từ trước, thẻ trong ngăn đã sửa xong mà bức ảnh bạn cầm vẫn ghi còn sách.'],
  'Check the chosen replica before starting a read', T(960,300,'On the selected replica',{c:62,m:TIM})+b(1,T(960,465,'COALESCE(pg_last_wal_replay_lsn() >= $1::pg_lsn, false)',{c:51,m:m.lam,mono:true}))+b(2,mt(960,535,960,675)+banner(700,190,'eye','Reached target? Start a fresh read',m.luc,{c:64,mk:'a'})), 5);

them('lui', 'Nếu mốc chưa tới', [
  'Nhưng nếu thẻ chưa sửa thì mình không thể bắt sinh viên đứng đó tới giờ đóng cửa.',
  '{1}Chưa đạt mốc, phép kiểm hỏng hoặc hết thời gian cho phép thì quay về đọc ở {a}máy chính.',
  '{2}Cách này giúp trả lời đúng, đổi lại nhiều người quay về cùng lúc có thể làm máy chính quá tải.',
  'Vì thế mình chừa sức cho nó và ghi riêng cả trường hợp ứng dụng quên gửi mốc.'],
  'Bound the wait and keep capacity in reserve', (()=>{const S=sodo();return S.nut('a',360,485,'Calendar',{loai:'app',w:460,h:260,c:60})+b(1,S.nut('p',1500,485,'Primary',{loai:'db',w:540,h:300,c:64,mk:'a'})+S.day('a','p',{t:'Late or failed',c:50,m:m.nau}))+b(2,banner(750,170,'users','Reserve room for returning readers',m.nau,{c:60}));})(), 5);

them('bc', 'Ai giữ thẻ cũ', [
  'Có khi người sửa thẻ phải đợi vì có bạn đang dùng thẻ cũ để làm báo cáo.',
  '{1}Khi máy chính dọn phiên bản dòng cũ, việc phát lại có thể xung đột với báo cáo còn cần phiên bản ấy.',
  '{2}PostgreSQL có thể {a}hoãn phát lại hoặc huỷ truy vấn báo cáo trên bản sao.',
  'Trước khi tăng hạn chờ, mình xem số lần xung đột và báo cáo đã chạy bao lâu.'],
  'A long report can hold up replay', bt('file-text',390,410,210,m.lam)+T(390,615,'Long report',{c:62})+b(1,bt('trash-2',1530,410,210,m.nau)+T(1530,615,'Cleanup',{c:62})+mt(560,410,815,410)+mt(1360,410,1105,410)+tron('x',960,410,100,m.do))+b(2,banner(750,165,'pause','Delay replay or cancel the report',m.do,{c:64,mk:'a'})), 6);

them('cty', 'Ai được đọc ở đâu', [
  'Ở công ty, mình rủ nhóm phụ trách từng trang chốt xem thông tin cũ bao lâu thì còn dùng được.',
  '{1}Danh mục công khai có thể đọc ở bản sao, còn trang xác nhận cần thấy ngay lượt vừa đặt.',
  '{2}Khi có mười bản sao, bạn trực theo dõi {a}từng máy theo từng đường đọc và tách chỗ chạy báo cáo.',
  'Trước khi rút máy chậm ra, nhớ xem các máy còn lại có gánh nổi không nhé.'],
  'Set a freshness rule for each route', T(960,270,'10 replicas',{c:60})+doimay(140,330,1640,200,10)+b(1,T(960,625,'Catalogue: some lag  ·  Confirmation: fresh',{c:58,m:m.lam}))+b(2,banner(730,180,'gauge','Track each replica and read path',m.luc,{mk:'a',c:64})), 6);

them('kexau', 'Số phiếu chưa tồn tại', [
  'Nếu ai cũng tự ghi được số lên giấy hẹn thì có người sẽ ghi số phiếu còn lâu mới phát ra.',
  '{1}Kẻ xấu gửi mốc ở tương lai để giữ yêu cầu chờ mãi.',
  '{2}Mình chỉ nhận mã đã xác thực, gắn với {a}đúng thao tác của người gửi và luôn giới hạn thời gian chờ.',
  '{3}Đổi máy chính rồi còn phải kiểm lịch sử cụm và xem máy mới có lượt đặt ấy trước khi tin mốc cũ.'],
  'A forged future position can keep a read waiting', truc(230,465,1440,[[.12,'Replay'],[.48,'Current']],{c:52})+b(1,bt('bookmark',1580,340,160,m.do)+T(1580,530,'Forged target',{c:50,m:m.do}))+b(2,md('a',T(960,720,'Verify user and action  ·  Limit wait',{c:64,m:m.luc})))+b(3,T(960,870,'New primary? Verify the write again',{c:54,m:m.nau})), 7);

them('pv', 'Phỏng vấn', [
  'Máy chính báo vẫn đang truyền mà sao lịch bên em còn trống?',
  '{1}Em sẽ so mốc đã nhận với {a}mốc đã phát lại, vì trong lab em thấy nhận đủ vẫn chỉ đọc được dòng đầu.',
  'Sau đó em kiểm tra xung đột rồi bấm giờ qua trang đặt phòng.',
  '{2}Chỉ chọn máy trả lời nhanh nhất thì vẫn có thể đọc phải lịch cũ.'
],
  '“Streaming, but the calendar is stale?”', pvH('search','Compare receive and replay positions','“Pick the fastest replica”',{c:54}), 8);

them('bt', 'Thử với lịch', [
  'Đến lượt bạn mở bài lab và đếm xem lúc dừng bút còn bao nhiêu lượt đặt chưa hiện ra.',
  'Sau đó đổi điểm cuối của dãy chèn thành năm trăm lẻ một, đoán rồi đo xem số byte chênh có giảm đúng một nửa không.',
  'Cuối cùng thử cả trang lịch lẫn trang xác nhận của LabFlow khi dừng phát lại, ghi máy đã đọc và kết quả mỗi trang.'],
  'Test both pages while replay is paused', viec('Follow one booking through LabFlow',['Count invisible bookings','Stop at 501 and measure the gap','Log the source and result per page'],'coder/viet'), 8);

them('tom', 'Trả sách', [
  'Giờ bạn có thể giải thích vì sao sách ở trong ba lô mà thẻ vẫn ghi còn rồi đấy.',
  '{1}Nhận phiếu xong còn phải sửa thẻ, và {2}muốn biết người đọc chờ bao lâu thì bấm giờ ngay trên ứng dụng.',
  '{3}Kiểm mốc trước khi mở lượt đọc mới, {4}quá hạn thì về máy chính đã chừa sức.',
  'Nhưng nếu chính máy ấy ngừng trả lời, ai được phép nhận lượt đặt tiếp theo?'],
  'What makes a booking visible?', tom4([['file-text','Replay','Apply changes',m.lam,m.nenLam],['timer','Time it','Use the app',m.cam,m.nenCam],['bookmark','Check LSN','Then read',m.luc,m.nenLuc],['database','Fallback','Reserve room',m.do,m.nenDo]],'coder/mung','Next up: failover').replaceAll('font-size="38"','font-size="44"'));
