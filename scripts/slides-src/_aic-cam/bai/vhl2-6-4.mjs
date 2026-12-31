import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 6.4 — Đèn pin trong túi ứng phó. Số lấy từ: goc/vhl-6-4.vi.txt, GitLab, diễn tập giả định và lab PostgreSQL.
export const meta={so:'6.4',slug:'06-04-dien-tap-dr',web:'vhl-6-4-dien-tap-dr',ten:'Diễn tập phục hồi có bấm giờ: phục hồi, kiểm, đo — và những bản sao lưu im lặng của GitLab 2017',en:'Timed DR drills: restore, verify, measure — and GitLab 2017’s silent backups',icon:'🔦',moc:'Đồng hồ dừng ở đâu',sau:'7.1 · Lập bản đồ dữ liệu cá nhân',chuong:CH[6],
bar:[['flashlight','Emergency kit'],['history','GitLab'],['clipboard-check','Evidence'],['file-x','Broken copy'],['timer','Timed drill'],['bell','Alert'],['lock','Privacy'],['flag','Your turn']],
hoi:['Khôi phục xong mà thiếu lượt đặt dự kiến thì báo gì?','Báo trượt phần kiểm dữ liệu.','Ghi mốc thật, phần thiếu và việc cần làm trước khi mở lại.'],lienKet:[['Kiểm thử','cuongthai.com/courses/testing','vai']]};
const note=(x,y,t,col=m.xam,c=54)=>T(x,y,t,{c,m:col,giua:true});
const slip=(x,y,id,room,col)=>hop(x,y,345,190,{v:col,day:6,r:15})+note(x+172,y+52,'ID '+id,col,48)+note(x+172,y+130,'Room '+room,col,54);

them('on', 'Tấm nhãn xanh', [
  'Chín giờ tối, bạn trực ký túc xá mở túi dụng cụ phòng cháy để tập tìm lối ra khi mất điện.',
  'Trên túi có nhãn xanh ghi đã kiểm, bên trong có đèn pin.',
  'Bạn bấm một cái rồi phải mượn điện thoại soi xem nút bật ở đâu.',
  'Hoá ra bạn bấm đúng rồi, đèn chẳng sáng.',
  'Mình sẽ cùng bạn thử bản sao lưu của LabFlow và bấm giờ tới lúc có bằng chứng dùng được.'],
  bia('Checked.\nStill dark.','A timed recovery drill',bt('flashlight-off',1450,365,235,m.do)+nv('cuongmini/ngac',1450,945,395)));

them('nhan', 'Ai kiểm cái gì', [
  'Hỏi lại người dán nhãn thì bạn ấy bảo được giao kiểm xem đã bỏ đèn vào túi chưa.',
  '{1}Tin xanh mỗi đêm của nhóm đặt phòng cũng có thể chỉ xác nhận đã chép xong tệp.',
  '{2}Tệp vẫn có thể bị cắt dở, hoặc nguyên vẹn đến từng byte nhưng {a}lấy nhầm cơ sở dữ liệu.',
  'Chẳng ai nói dối, mình chỉ vừa hỏi một câu khác với câu người ta đã kiểm.'],
  'A green job can mean only that a file was copied', bt('package-check',355,450,240,m.luc)+note(355,665,'Packed',m.luc,64)+b(1,mt(550,450,804,450,'',m.luc)+bt('file-check',960,450,220,m.luc)+note(960,665,'File copied',m.luc,62))+b(2,mt(1120,450,1350,450,'',m.do)+bt('flashlight-off',1530,450,205,m.do)+note(1530,665,'Still dark',m.do,62)+md('a',note(960,860,'Even an intact file can hold the wrong database',m.nau,56))), 1);

them('gitlab', 'Khi cần mới biết', [
  'Ngày ba mươi mốt tháng một năm hai nghìn không trăm mười bảy, GitLab gặp sự cố khi xử lý việc nhân bản dữ liệu.',
  '{1}Theo báo cáo sau sự cố, dữ liệu trên máy chính bị xoá nhầm và một số cách phục hồi dự kiến không dùng được.',
  '{2}Đội phải khôi phục từ {a}bản chụp trước đó.',
  'Nếu bạn phụ trách ca trực, làm sao để biết một đường phục hồi đã hỏng trước khi cần đến nó?'],
  'GitLab had to use an earlier snapshot', note(960,270,'31 January 2017',m.nau,64)+(()=>{const S=sodo();return S.nut('p',370,585,'Primary',{loai:'db',w:425,h:265,c:58})+b(1,tron('x',560,450,42,m.do)+note(370,820,'Data deleted',m.do,53)+S.nut('f',1440,465,'Unavailable',{loai:'store',w:585,h:190,c:54,m:m.do})+S.day('f','p',{net:true,m:m.do,o2:-55,t:'Planned paths',c:48,ten:false}))+b(2,S.nut('s',1440,815,'Earlier snapshot',{loai:'store',w:585,h:195,c:54,m:m.luc,mk:'a'})+S.day('s','p',{o2:55,t:'Restore',m:m.luc,c:48}));})(), 2);

them('de', 'Túi thứ hai', [
  'Quay về LabFlow nhé, ví dụ đêm nào bạn trực cũng nhận tin sao lưu thành công.',
  '{1}Đến buổi tập thì công cụ từ chối bản mới nhất, bạn bèn lấy bản trước ra và mở được.',
  '{2}Nhưng bên hỗ trợ có phiếu xác nhận cho một lượt đặt được {a}chốt sau lượt cuối trong bản này.',
  'Trước khi kết luận thiếu dữ liệu, mình phải hỏi đã hứa giữ được tới lúc nào.'],
  'The older copy opens. Is it recent enough?', bt('archive',410,410,220,m.lam)+note(410,605,'Newest copy',m.lam,56)+b(1,tron('x',610,350,60,m.do)+bt('archive',1470,410,220,m.nau)+note(1470,605,'Older copy',m.nau,56)+tron('check',1670,350,60,m.luc))+b(2,truc(240,820,1425,[[.2,'Last restored booking'],[.83,'Later booking confirmed',m.do]],{c:48})+md('a',bt('mail',1423,715,125,m.do))), 2);

them('doan1', 'Mã cuối có bắt buộc không', [
  'Mình xem giờ chốt của ba lượt đặt nhé, chỉ có lượt đầu được xác nhận trước mốc đã hứa.',
  'Lượt thứ hai có mã lớn nhất, còn lượt thứ ba là lượt mới nhất. Bạn cần tìm lượt nào trong bản phục hồi?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tìm lượt đầu nhé, vì hai lượt kia được chốt sau mốc đã hứa nên dù thiếu cả hai thì mình vẫn có thể đạt mục tiêu.'],
  'Which booking must the copy contain?', cau3(hoiH('mail'),460,['First: confirmed before the target','Second: highest ID, after the target','Third: newest, after the target'],0,'coder/nghi'), 3);

them('doclap', 'Phiếu nằm ngoài túi', [
  'Khi kiểm đèn, mình giữ danh sách dụng cụ ở ngoài túi, để mất cả túi vẫn biết trong đó phải có gì.',
  '{1}Trước khi sao lưu, mình ghi riêng một lượt đã xác nhận, giờ xác nhận và phòng cần tìm.',
  '{2}Để chính chương trình chọn tệp tự tính đáp án thì nó chọn nhầm bản hôm qua cũng ra {a}đúng số của hôm qua.',
  'Chấm kiểu ấy mình cũng muốn tự chấm bài thi.'],
  'Keep the expected result outside the restore', (()=>{const S=sodo();return S.nut('b',335,580,'Backup',{loai:'store',w:420,h:240,c:54})+b(1,S.nut('e',1440,390,'Outside record',{ic:'clipboard-check',w:680,h:255,c:56,cp:46,p:'Booking, time, room',m:m.luc})+S.day('e','b',{o2:-42,t:'Compare',m:m.luc,c:50}))+b(2,S.nut('w',1440,800,'Self-check',{ic:'x',w:680,h:235,c:54,cp:46,p:'Yesterday matches itself',m:m.do,mk:'a'})+S.day('b','w',{o1:42,net:true,m:m.do,t:'Same source',c:46}));})(), 3);

them('cut', 'Giữ nguyên bản tốt', [
  'Đã có danh sách rồi, mình thử xem công cụ có nhận ra chiếc đèn hỏng không.',
  '{1}Trong lab, mình sao lưu bảng ba lượt đặt thành một tệp nén rồi cất nguyên bản tốt.',
  '{2}Mình chép riêng đúng {a}hai mươi bốn byte đầu sang tệp khác và đưa tệp ngắn ấy cho công cụ phục hồi.',
  '{3}Công cụ từ chối, đúng điều mình mong thấy trong lượt thử này.'],
  'Damage only a disposable copy in the lab', note(960,275,'Lab · compressed backup',m.lam,62)+b(1,bt('file-check',380,490,230,m.luc)+note(380,685,'Original intact',m.luc,54))+b(2,mt(585,490,1335,490,'First 24 bytes only',m.nau,{dy:-85,c:55,mk:'a'})+bt('file-x',1510,490,220,m.do)+note(1510,685,'Truncated copy',m.do,54))+b(3,note(960,860,'bad_dump = rejected',m.luc,72)), 4);

them('doan2', 'Một lần từ chối', [
  'Bạn trực thấy phép thử báo đạt ngay sau khi phục hồi báo lỗi, vậy mình vừa chứng minh được gì?',
  'Mọi bản còn lại đều tốt, công cụ bắt được mọi kiểu hỏng hay riêng tệp cắt lần này bị từ chối?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỉ riêng lần cắt này thôi, vì mình chưa đưa những tệp khác vào thử, cũng chưa thử một tệp lành mà thiếu bảng.'],
  'The short file failed to load. What did we prove?', cau3(hoiH('file-x'),460,['Every other copy is good','All damage is detectable','This short file was rejected'],2,'researcher/nghi'), 4);

them('bat', 'Bấm giờ bản tốt', [
  'Giờ mới đến lượt bản tốt, bạn đặt ngón tay lên đồng hồ nhé.',
  '{1}Trong lab, lúc tạo cơ sở dữ liệu riêng để nhận bản này thì mình {a}bắt đầu tính giờ.',
  '{2}Mình cho phục hồi với yêu cầu gặp lỗi thì dừng, còn nếu nạp xong thì chuyển sang kiểm dữ liệu.',
  'Thời gian tạo bản sao và thử tệp bị cắt đều nằm ngoài lần bấm giờ này.'],
  'The lab timer starts with a fresh database', truc(230,620,1470,[[.06,'Bad copy'],[.4,'Create'],[.66,'Restore'],[.93,'Verify']],{c:50})+bt('file-x',318,430,170,m.nhat)+b(1,md('a',bt('timer',818,405,225,m.luc))+note(818,845,'Start timing',m.luc,57))+b(2,bt('database',1200,430,180,m.lam)+bt('clipboard-check',1597,430,185,m.luc)+mt(1185,845,1610,845,'Stop on error',m.do,{dy:-64,c:46})), 5);

them('ba', 'Đủ số nhưng đúng phòng không', [
  'Đèn đã có trong túi, giờ phải xem có đúng chiếc mình định lấy không.',
  '{1}Bản tốt trong lab trả ba dòng, mã lớn nhất là ba, đúng với dữ liệu tạo theo thứ tự ở đây.',
  '{2}Mình còn có thể kiểm thêm xem {a}mã ba có đúng phòng như đã ghi riêng không.',
  'Vì nếu thiếu một lượt mà có lượt khác thế vào thì đếm đi đếm lại đến tối vẫn ra ba.'],
  'Three rows and a maximum ID of three are a start', note(960,275,'Expected lab bookings',m.nau,58)+slip(180,370,1,'A',m.lam)+slip(788,370,2,'B',m.lam)+slip(1395,370,3,'C',m.luc)+b(1,note(960,690,'Observed: 3 rows   ·   max ID 3',m.xam,62))+b(2,md('a',note(960,855,'Extra check: does ID 3 match room C?',m.luc,62))), 5);

them('ghi', 'Bật rồi tắt', [
  'Thử bật đèn một lần rồi tắt đi, mình cũng làm như vậy với lượt đặt tiếp theo.',
  '{1}Trong cùng một giao dịch, tức là nhóm thao tác có thể cùng huỷ, mình thêm lượt thứ tư và đọc lại tên phòng vừa ghi.',
  '{2}Đọc đúng rồi mình huỷ giao dịch, đếm lại {a}vẫn ba dòng thì mới dừng đồng hồ.',
  'Đây là phép thử ghi trực tiếp trên cơ sở dữ liệu riêng.'],
  'Write a test booking, read it and roll it back', tt([['Lab','flask-conical',TIM],['Restored DB','database',m.lam]],[[1,2,'Begin transaction',1],[1,2,'Insert booking 4',1],[2,1,'Read room D',1,{tra:true}],[1,2,'Roll back',2],[2,1,'3 rows remain',2,{tra:true,mk:'a'}]],{c:51}), 5);

them('gio', 'Ba lượt giống phép kiểm', [
  'Trong lab, lần đầu tính từ lúc tạo cơ sở dữ liệu đến khi kiểm xong mất {1}một trăm năm mươi hai phần nghìn giây.',
  '{2}Lần thứ hai và {3}lần thứ ba đều nhanh hơn một chút, nhưng các phép kiểm vẫn cho cùng kết quả.',
  '{4}Mình giữ cả khoảng đo và ghi rõ {a}đã thử trực tiếp ở cơ sở dữ liệu.',
  'Bạn sinh viên còn chưa mở trang, mình chưa thể bảo bạn ấy đặt được phòng rồi.'],
  'The same database checks took 139 to 152 ms', cdung([['First run',152,m.lam],['Repeat A',142,m.luc],['Repeat B',139,m.luc]],{tu:1,y:720,h:410,c:54,cn:50,sf:v=>v+' ms'})+b(4,md('a',note(960,890,'Database only · application still untested',m.nau,56))), 5);

them('vai', 'Đưa đèn cho người trực', [
  'Muốn biết người trực có bật được đèn không thì phải đưa túi cho chính người ấy.',
  '{1}Tài khoản quản trị đọc được bảng chưa chắc tài khoản ứng dụng đã được quyền đọc.',
  '{2}Trong môi trường riêng, mình chặn thông báo và thanh toán thật trước khi thử.',
  'Dùng đúng phiên bản ứng dụng và {a}quyền thông thường, mình đăng nhập, đặt thử rồi kiểm xác nhận trên cả trang lẫn API.'],
  'Test with the permissions the application will use', (()=>{const S=sodo();return S.nut('d',1500,560,'Restored DB',{loai:'db',w:520,h:300,c:60})+b(1,S.nut('a',355,370,'Admin',{loai:'user',w:440,h:205,c:56})+S.day('a','d',{o2:-60,t:'Can read',c:48,m:m.nau}))+b(2,S.nut('u',355,730,'App role',{loai:'app',w:440,h:205,c:56,mk:'a'})+S.day('u','d',{o2:60,t:'Test booking',c:48,m:m.luc})+note(1210,885,'Isolate payments and notifications',m.do,52));})(), 6);

them('du', 'Hai mươi hay ba mươi lăm', [
  'Trong ví dụ này, đội nhận tin ngay khi dịch vụ ngừng.',
  'Mình bấm giờ từ lúc ấy và làm từng việc nối tiếp nhau.',
  '{1}Tìm bản sao mất năm phút, chờ cấp quyền ba phút, {2}rồi mới tới hai mươi phút phục hồi.',
  '{3}Kiểm thêm bảy phút, cộng lại thành {a}ba mươi lăm phút.',
  'Nếu chỉ báo hai mươi phút thì mất hẳn mười lăm phút, mà người đứng trong tối nhớ từng phút đấy.'
],
  'A 20-minute restore can mean 35 minutes down', note(960,280,'Example · consecutive steps in minutes',m.nau,59)+phan(155,400,1610,185,[['Find 5',5,m.nau,1],['3',3,TIM,1],['Restore 20',20,m.lam,2],['Check 7',7,m.luc,3]],{c:50})+b(1,note(454,675,'Access',TIM,48))+b(3,md('a',note(960,842,'5 + 3 + 20 + 7 = 35 minutes',m.luc,74))), 6);

them('bao', 'Ai nghe thấy', [
  'Bấm xong rồi, mình còn muốn thử xem ai biết chiếc đèn vừa hỏng.',
  '{1}Đến hạn chưa có bản sao, phục hồi gặp lỗi hay cả buổi tập bị bỏ qua đều phải báo cho người trực cụ thể.',
  '{2}Mình dùng bản hỏng trong môi trường riêng để thử xem tin có {a}đến được người ấy khi đường thường dùng đã mất không.',
  'Trên bảng có một chấm đỏ mà chẳng ai nhìn thì nó cũng im như nhãn xanh.'],
  'The on-call person must get the failure alert', tt([['Drill','timer',m.nau],['Monitor','bell',m.lam],['On call','user',m.luc]],[[1,2,'Restore failed',1],[2,3,'Usual path',2,{m:m.do,rot:true}],[2,3,'Surviving path',2,{m:m.luc,mk:'a'}],['ghi',3,'Alert received',2,{m:m.luc}]],{c:48}), 6);

them('cty', 'Đổi người cầm túi', [
  'Ở công ty mình muốn buổi sau có người khác nhận túi, còn người chuẩn bị được ngồi im.',
  '{1}Bạn trực cầm hướng dẫn, chọn đúng bản, ghi tuổi bản sao, mốc cứu được và kết quả từng bước để người duyệt quyết định mở hay dừng.',
  '{2}Cả đội thay phiên thử các bản khác nhau, thường xuyên kiểm từng phần và định kỳ tập với dữ liệu đủ lớn.',
  'Nhớ giữ {a}lượt thành công chậm nhất cùng những lần trượt, đừng chỉ khoe kỷ lục.'],
  'Rotate the copies and the people running the drill', bt('clipboard-list',330,455,235,m.nau)+note(330,670,'Instructions',m.nau)+b(1,mt(520,455,795,455)+bt('user',960,455,210,m.lam)+note(960,670,'Next operator',m.lam)+mt(1125,455,1390,455)+bt('clipboard-check',1550,455,220,m.luc)+note(1550,670,'Open or hold',m.luc))+b(2,md('a',note(960,850,'Keep the slowest success and all failures',m.nau,65))), 6);

them('kexau', 'Dọn sau buổi tập', [
  'Lúc cất túi, mình phát hiện trong đó còn tờ danh sách cũ có thông tin đã được gỡ ở bản đang dùng.',
  '{1}Người không còn xem được thông tin ấy trên dịch vụ có thể tìm lại nó nếu được vào nơi diễn tập.',
  '{2}Mình hạn chế quyền, ghi ai vào lúc nào, tách người kiểm khỏi người được xoá bản sao.',
  '{3}Xong việc thì {a}dọn cả bản dữ liệu thử đi nhé.'],
  'A restored copy can bring back removed data', (()=>{const S=sodo();return S.nut('p',395,435,'Live service',{loai:'db',w:510,h:280,c:56,p:'Details removed',cp:46})+b(1,S.nut('d',1505,435,'Restored copy',{loai:'db',w:555,h:280,c:55,p:'Old details visible',cp:46,m:m.do})+note(940,435,'Older data',m.nau,48))+b(2,note(960,690,'Limit access and log every visit',m.lam,62))+b(3,md('a',note(960,850,'Remove the test copy afterwards',m.luc,60)));})(), 7);

them('pv', 'Ca trực báo gì', [
  'Người phỏng vấn hỏi, bản mới hỏng, bản trước nạp xong nhưng thiếu lượt đã hứa giữ, em báo sao?',
  '{1}Em báo chưa đạt, ghi rõ bản đã dùng, {a}mốc thực sự cứu được, lượt còn thiếu và thời gian tính cả lần hỏng.',
  'Em cũng ghi việc phải xử lý trước khi mở lại.',
  '{2}Nếu em chỉ báo đã nạp thành công thì người nghe lại tưởng chiếc đèn đã sáng.'],
  '“The restore finished. Can we reopen?”', pvH('clipboard-x','Hold and report the missing booking','“The restore finished”',{c:52}), 8);

them('bt', 'Giao túi cho đồng nghiệp', [
  'Bạn thử vẽ lại khoảng bấm giờ của lab và khoanh những việc còn thiếu để tính cho cả sự cố.',
  'Tiếp theo, tạo bản hợp lệ chỉ có hai dòng nhưng vẫn đòi ba, rồi xem chương trình dừng ở đâu.',
  'Cuối cùng, giao cho đồng nghiệp một bản LabFlow để phục hồi riêng, kèm bằng chứng, hạn chót và điều kiện dừng.',
  'Ghi lại mỗi lần người ấy phải quay sang hỏi bạn.'],
  'Could a colleague run your drill unaided?', viec('Hand over the drill',['Mark time outside the lab clock','Restore 2 rows while expecting 3','Record every question from a colleague'],'coder/viet'), 8);

them('tom', 'Đèn soi được gì', [
  'Lần tới nhìn nhãn xanh, bạn nhớ {1}mở đúng túi, {2}đối chiếu với danh sách để riêng và {3}để người trực tự bật đèn.',
  '{4}Bấm giờ cả lúc đi tìm túi và kiểm xem tin báo hỏng có đến nơi không nhé.',
  'Làm xong bài kiểm tra chương sáu, mình sẽ theo dấu tờ danh sách cũ.',
  'Thông tin cá nhân nằm ở đâu, đi qua đâu và còn ai đọc được?'],
  'Prove that the kit works in the right hands', tom4([['archive','Restore','Right copy',m.lam,m.nenLam],['clipboard-list','Verify','Outside record',m.luc,m.nenLuc],['flashlight','Try it','Normal access',m.nau,m.nenCam],['timer','Measure','Test alerts too',m.do,m.nenDo]],'coder/mung','Next: data maps').replaceAll('font-size="38"','font-size="44"'), 8);
