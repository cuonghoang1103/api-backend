import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 12.4 — Cuộn băng cất riêng. Số lấy từ: goc/vhl-12-4.vi.txt
export const meta = {so:"12.4",slug:"12-04-gitlab-2017",web:"vhl-12-4-gitlab-2017",
 ten:"GitLab, 01/2017 nhìn từ vận hành dữ liệu: bản sao trễ, nhầm máy và sao lưu chưa từng thử",
 en:"GitLab, January 2017, seen from data operations: replication lag, the wrong host and untested backups",chuong:CH[12],
 icon:'📼',moc:'Đích thật và dữ liệu phục hồi',sau:'12.5 · Discord và Ticketmaster',
 bar:[['mic','Recording'],['history','Lag'],['archive','Recovery'],['monitor','Target'],['timer','Age'],['search','Evidence'],['lock','Permissions'],['flag','Practice']],lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','vai']],
 hoi:['Lịch sao lưu chạy đều có đủ không?','Kiểm cả nơi nhận và tuổi dữ liệu bên trong.','Phục hồi riêng rồi đọc giao dịch đã biết và đo thời gian xác minh.']};
const tenBang=(x,y,s,mau=m.xam,c=58)=>T(x,y,s,{c,m:mau,giua:true});
const bang=(x,y,s,col)=>bt('cassette-tape',x,y,296,col)+tenBang(x,y+212,s,col,56);
const doan=(y,mat)=>Array.from({length:12},(_,i)=>hop(470+i*109,y,90,156,{r:13,n:i===mat?'#fff':i>mat&&mat>=0?'#ddd':m.nenLam,v:i===mat?m.do:m.lam})+(i===mat?bt('x',515+i*109,y+78,78,m.do):bt('audio-lines',515+i*109,y+78,75,i>mat&&mat>=0?m.nhat:m.lam))).join('');

them('on','Băng nào được xoá',[
  'Chín giờ tối, bạn vừa thu xong cuộc phỏng vấn ở câu lạc bộ thì được nhờ xoá cuộn băng chép dở.',
  'Trước mặt bạn là hai máy giống nhau, trên cả hai cuộn đều dán cùng một nhãn, phỏng vấn.',
  'Bạn sẽ bấm nút nào?',
  'Qua chuyện GitLab, mình sẽ cùng bạn kiểm xem đang cầm đúng bản chưa và nếu mất bản gốc thì thật sự lấy lại được gì.'],
  bia('Which tape\nis the copy?','GitLab · 31 January 2017',bt('cassette-tape',1440,365,250,m.lam)+nv('translator/lo',1440,945,400)));

them('thu','Nghe lại một đoạn',[
  'Trong phòng thu giả định này, máy chính thu lời, còn máy thứ hai chép theo từng đoạn vừa thu xong.',
  '{1}Máy thứ hai mà chậm thì bạn nghe bên này đã đến lời cảm ơn, bên kia vẫn đang giới thiệu khách mời.',
  '{2}Câu lạc bộ còn cất riêng một cuộn để sau này nghe lại.',
  'Muốn biết cuộn ấy thu tới đâu, mình phải {a}mở nghe thử.'],
  'The live copy and the archive serve different jobs',
  bang(340,475,'Main deck',m.lam)+tenBang(340,820,'Closing words')+b(1,bang(960,475,'Live copy',m.nau)+tenBang(960,820,'Introduction')+mt(530,470,765,470))+b(2,bang(1570,475,'Archive',m.luc)+md('a',tenBang(1570,820,'Play it back',m.luc))), 1);

them('tai','Bình luận không gửi được',[
  'Giờ mình rời phòng thu, về ngày ba mươi mốt tháng một năm hai nghìn không trăm mười bảy, theo giờ UTC.',
  '{1}Khoảng bảy giờ tối, đội GitLab thấy tải cơ sở dữ liệu tăng và nghi có thư rác.',
  'Về sau họ tìm thấy {2}một việc xoá dữ liệu chạy ngầm cũng góp phần.',
  'Một số người dùng lúc ấy {a}không bình luận được trên các trang theo dõi vấn đề và yêu cầu gộp mã.'],
  'Some comments could no longer be posted',
  tenBang(960,280,'31 January 2017 · UTC',m.nau,68)+b(1,bt('database',410,500,210,m.lam)+tenBang(410,695,'Around 19:00')+tenBang(410,825,'Load rising',m.nau))+b(2,bt('trash-2',1505,500,190,m.nau)+tenBang(1505,695,'Background job')+mt(1330,500,600,500,'Added load',m.nau,{dy:-75,c:54})+md('a',tenBang(1350,825,'Some posts failed',m.do))), 2);

them('dut','Mất đoạn nối',[
  'Đến khoảng mười một giờ đêm, bản sao PostgreSQL đã chậm hơn máy chính.',
  '{1}Muốn theo kịp, nó cần những đoạn ghi lại thay đổi để áp dụng lần lượt, gọi là nhật ký ghi trước, viết tắt là WAL.',
  '{2}Nhưng máy chính đã bỏ mất đoạn bản sao cần, lại không có {a}kho lưu nhật ký để lấy bù.',
  'Giống như chép tiếp cuộc phỏng vấn mà thiếu hẳn đoạn khách trả lời.'],
  'A missing WAL segment blocked catch-up',
  tenBang(960,278,'Around 23:00 UTC · Missing history',m.nau)+b(1,tenBang(265,465,'Needed')+doan(387,-1))+b(2,tenBang(265,717,'Available')+doan(639,5)+md('a',tenBang(960,897,'No WAL archive to fill the gap',m.do))), 2);

them('nham','Trên máy nào',[
  'Để dựng lại bản sao, đội thử chép lại từ máy chính.',
  '{1}Việc sao chép có vẻ đứng yên nên họ kiểm cả số kết nối dành cho nhân bản.',
  '{2}Trong lúc xử lý, thao tác xoá thư mục dữ liệu diễn ra trên {a}máy chính, dù đích cần dựng lại là bản sao.',
  'Thao tác được dừng nhanh nhưng một phần lớn dữ liệu đã mất.'],
  'The deletion reached the primary',
  (()=>{const S=sodo();return S.nut('p',420,480,'Primary',{w:520,h:310,c:65,loai:'db'})+S.nut('r',1500,480,'Replica',{w:530,h:310,c:65,loai:'replica'})+b(1,S.day('p','r',{t:'Copy stalled?',c:52})+tenBang(1500,815,'Rebuild target',m.lam))+b(2,bt('trash-2',190,817,125,m.do)+md('a',tenBang(525,817,'Data lost',m.do,65)));})(), 2);

them('lich','Cuộn cất riêng đâu rồi',[
  'Đến lúc cần tới cuộn cất riêng, đội tìm ở nơi nhận mà không thấy bản sao lưu gần đây.',
  '{1}Việc sao lưu chạy trên máy ứng dụng và chọn phải công cụ xuất dữ liệu bản chín chấm hai.',
  '{2}Máy chủ lại dùng bản {a}chín chấm sáu, công cụ cũ gặp lỗi rồi dừng.',
  'Thế mà tại sao thư báo lỗi lại không đến tay người trực?'],
  'The backup job picked an older export tool',
  tt([['App host','monitor'],['Database','database',m.luc],['Archive','archive',TIM]],[['ghi',1,'pg_dump 9.2',1],[1,2,'Export',1],['ghi',2,'PostgreSQL 9.6',2,{mk:'a'}],[2,1,'Error',2,{m:m.do}],[1,3,'No recent backup',2,{rot:true,m:m.do}]],{c:46}), 3);

them('thuBao','Thư dừng ở đâu',[
  'Trước khi nhận thư, hệ thống thư điện tử có thể kiểm xem thư có đạt yêu cầu xác thực của miền gửi không.',
  '{1}Bên nhận từ chối thư báo lỗi vì thiếu thiết lập cần thiết cho chính sách xác thực tên miền gọi là DMARC.',
  '{2}Vậy lúc thử cảnh báo, mình muốn thấy {a}người trực nhận được thư.',
  'Hộp thư yên tĩnh quá đôi khi lại khiến mình mất ngủ.'],
  'The error email was rejected',
  bt('mail',320,470,245,m.lam)+tenBang(320,695,'Error email')+bt('user',1600,470,245,m.nau)+tenBang(1600,695,'On call')+b(1,mt(510,500,1100,500,'DMARC issue',m.do,{c:58,dy:-85})+tron('x',1220,500,85,m.do))+b(2,md('a',tenBang(960,860,'Test delivery to a real recipient',m.luc,66))), 3);

them('anh','Mốc đã xác nhận',[
  'Một số máy khác có ảnh chụp ổ đĩa, nhưng máy cơ sở dữ liệu chưa bật cách lưu ấy.',
  '{1}May là còn bản chụp thủ công dành cho môi trường thử, tạo khoảng năm giờ hai mươi phút chiều hôm đó.',
  '{2}Đội đưa cơ sở dữ liệu về {a}mốc ấy. Kho mã và trang tài liệu được lưu riêng.',
  'Khoảng bảy giờ tối thì tải tăng. Đến khoảng mười một giờ đêm, bản sao đã tụt lại.',
  'Từ hai mốc ấy, mình chưa biết khoảng mất dữ liệu kết thúc lúc nào.',
  'Ngay trong báo cáo, hai phần lại ghi hai thời điểm kết thúc khác nhau.'],
  'The confirmed database recovery point was 17:20 UTC',
  truc(310,610,1250,[[0,'17:20'],[100/340,'~19:00'],[1,'~23:00']],{c:55})+tenBang(310,735,'Snapshot',m.luc,48)+tenBang(678,735,'Load rises',m.nau,48)+tenBang(1560,735,'Replica behind',m.do,48)+b(1,bt('camera',310,435,210,m.luc))+b(2,md('a',mt(1550,380,530,380,'Restore to snapshot',m.luc,{c:55,dy:-92}))+tenBang(960,890,'Git and wikis stored separately',m.lam)), 3);

them('doan1','Cửa sổ cũ',[
  'Giờ bạn trực LabFlow mở phiên vào bản sao, rồi trong lúc đi lấy nước, máy ấy được chọn làm máy chính.',
  'Bạn tin màu cửa sổ, tên máy hay hỏi lại vai trò ngay trên phiên đó?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Phải hỏi lại rồi dừng việc dành cho bản sao, vì tên máy vẫn đúng và màu vẫn đẹp như lúc mình đi lấy nước.'],
  'The replica changed roles during your break',
  cau3(hoiH('monitor'),460,['Window colour','Host name alone','Current session role'],2,'researcher/nghi'), 4);

them('vai','Hai điều phải khớp',[
  'Vậy mình ghi trước tên máy và vai trò đã được duyệt cho việc dựng lại.',
  '{1}Ngay trên phiên sắp dùng, mình kiểm tên máy vì nhiều máy có thể chung tên cụm và tên cơ sở dữ liệu.',
  'Còn vai trò thì mình đối chiếu qua trạng thái phục hồi. {2}Trong lab, chỉ {a}máy được duyệt và đang làm bản sao mới qua.',
  'Đúng cuộn băng rồi đấy, còn bên trong có đủ hay không thì phải nghe thử.'],
  'Verify the host and the role on the live session',
  tenBang(960,285,'Lab · Approved pair B + replica',m.lam,65)+b(1,tenBang(960,450,'Check host identity and recovery state',m.nau,55))+b(2,bang2(['Host','Role','Result'],[['A','Primary','Stop',m.do],['B','Replica','Match',m.luc,['a',2]]],{y:550,cao:390,chia:[.25,.4,.35],c:53})), 4);

them('khac','Bản nào giúp việc gì',[
  'Bản chép song song giúp mình phát tiếp khi máy thu chính ngừng chạy, miễn là nó đã chép kịp.',
  '{1}Còn nếu cần nghe lại câu trả lời trước khi bị sửa, mình phải tìm bản lưu riêng có câu ấy.',
  '{2}Thế nên mình theo dõi phần lịch sử còn để chép, đồng thời {a}phục hồi thử bản lưu ở nơi tách biệt.',
  'Hai việc này trả lời hai câu hỏi khác nhau.'],
  'Can you keep serving or go back in time?',
  bang(460,465,'Live replica',m.lam)+tenBang(460,830,'Keep serving')+b(1,bang(1440,465,'Separate backup',m.luc))+b(2,md('a',tenBang(1440,830,'Restore an earlier state',m.luc))), 4);

them('tuoi','Ngày trên vỏ băng',[
  'Bạn vừa thay vỏ băng hôm nay thì lời phỏng vấn bên trong có mới lên ngày nào không?',
  '{1}Trong ví dụ của mình, bây giờ là phút một trăm nhưng dữ liệu bên trong bản gần nhất dừng ở phút ba mươi.',
  '{2}Lấy một trăm trừ ba mươi, bản này đã {a}bảy mươi phút tuổi.',
  'Nếu chỉ xem giờ sửa tệp, mình có thể nhầm ngày thay vỏ với ngày thu.'],
  'Read the timestamp inside the backup',
  truc(245,650,1420,[[0,'0'],[.3,'30'],[1,'100']],{c:60})+b(1,bt('cassette-tape',671,440,200,m.lam)+bt('clock',1665,440,185,m.nau)+tenBang(1165,305,'Lab · Minutes'))+b(2,mt(820,475,1500,475,'Data age',m.nau,{c:55,dy:-75})+md('a',tenBang(960,855,'100 − 30 = 70 minutes',m.nau,74))), 5);

them('han','Mở được vẫn quá hạn',[
  'Đội lên lịch sao lưu mỗi giờ. Còn dữ liệu bên trong thì mình đặt giới hạn riêng, cũ nhất là sáu mươi phút.',
  '{1}Lấy bảy mươi trừ sáu mươi thì bản ấy đã {a}quá hạn mười phút, dù mở được và đủ dòng.',
  '{2}Nếu bạn đặt phòng sau thời điểm chụp thì bản này chưa có lượt đặt của bạn.'],
  'A readable backup can still be too old',
  muc(180,315,1540,'Maximum age',60/70,'60 min',{m:m.lam,c:60,h:80})+b(1,muc(180,550,1540,'Data age',1,'70 min',{m:m.do,c:60,h:80})+md('a',tenBang(960,745,'70 − 60 = 10 minutes late',m.do,67)))+b(2,tenBang(960,890,'Check for the recent booking',m.lam)), 5);

them('doan2','Mới nhưng thiếu',[
  'Trong lab cần thấy bốn dòng, bản ở phút chín mươi lăm mới có ba dòng khi đồng hồ chỉ phút một trăm.',
  'Bạn đánh dấu đạt, quá cũ hay thiếu dòng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Bản này mới năm phút, còn trong hạn nhưng thiếu một dòng, nên không thể đánh dấu đạt chỉ vì nó còn mới.'],
  'Three rows at minute 95, checked at minute 100',
  cau3(hoiH('list'),460,['Pass','Too old','Wrong row count'],2,'coder/ngac'), 5);

them('lab','Bốn lần thử',[
  'Mình gom bốn mẫu trong lab lại, mỗi mẫu chỉ dùng tệp nhỏ để mô phỏng kết quả phục hồi.',
  '{1}Tệp rỗng bị loại ngay, {2}bản đủ dòng mà cũ cũng bị loại.',
  '{3}Hai bản cùng ở phút chín mươi lăm thì chỉ {4}{a}bản có bốn dòng qua được.',
  'Ở đây mình chỉ kiểm dữ liệu mẫu, còn khi trực thật mình cần dựng lại cả cơ sở dữ liệu rồi đọc thử.'],
  'Only one sample meets both lab checks',
  bang2(['Minute','Rows','Lab result'],[['Empty','None','Empty',m.do],['30','4','Stale',m.do],['95','3','Wrong count',m.do],['95','4','Pass',m.luc,['a',2]]],{tu:1,chia:[.3,.25,.45],c:55}), 6);

them('nguon','Một nguồn biến mất',[
  'Khi đọc lịch sử phục hồi, mình thường hỏi lần gần nhất mỗi nguồn được xác nhận thành công là lúc nào.',
  '{1}Ví dụ nguồn A từng qua rồi thất bại, nguồn B chỉ có lần thất bại.',
  '{2}Lọc lấy lần thành công thì vẫn thấy mốc cũ của A nhưng {a}B biến mất hẳn.',
  'Phải có danh sách nguồn cần kiểm lấy từ nơi khác, kẻo mình chỉ điểm danh những bạn đã có mặt.'],
  'A success-only query can hide a missing source',
  (()=>{const S=sodo();return tenBang(960,282,'Expected sources · A and B',m.lam)+b(1,S.nut('a',430,492,'A · Pass, fail',{w:565,h:205,c:53,ic:'database'})+S.nut('b',430,782,'B · Fail',{w:565,h:205,c:56,ic:'database'}))+b(2,S.nut('q',1485,492,'A · Last pass',{w:600,h:205,c:54,ic:'check',m:m.luc})+S.day('a','q',{t:'Filter',c:50})+md('a',tenBang(1465,780,'B is missing',m.do,72)));})(), 6);

them('cty','Ai kiểm nơi nhận',[
  'Ở công ty, mình nhờ một bên độc lập kiểm nơi nhận và báo cả khi chính phép kiểm bị lỗi.',
  '{1}Đội phục hồi chọn nguồn lớn nhất và đường lưu trữ chậm nhất để đo thời gian dựng lại.',
  '{2}Người phụ trách ứng dụng xác nhận đọc được lượt đặt đã biết rồi mình mới {a}dừng đồng hồ.',
  'Nếu dừng ngay khi vừa chép xong thì còn thiếu cả đoạn nghe lại.'],
  'Include verification in the recovery time',
  tt([['Checker','search'],['Restore','database',m.nau],['App','monitor',m.luc]],[[1,2,'Check arrival',0],['ghi',2,'Restore largest source',1],[3,2,'Read booking',2],[2,3,'Verified',2,{tra:true,mk:'a'}],['ghi',3,'Stop timer',2]],{c:48}), 6);

them('kexau','Ai được bỏ băng',[
  'Nếu người ghi băng cũng tự quyết lúc nào được vứt băng, kẻ xấu chiếm tài khoản ấy có thể rút ngắn thời gian giữ bản lưu.',
  '{1}Mình tách quyền ghi khỏi quyền quyết định {a}thời hạn lưu.',
  '{2}Sau đó thử xem tài khoản ứng dụng thông thường có bị chặn khi muốn xoá bản lưu hay tắt phép kiểm độc lập không.',
  'Dữ liệu cá nhân phục hồi ra cũng chỉ dành cho người có quyền xem.'],
  'Who can change how long a backup survives?',
  bang(430,450,'Backup writer',m.lam)+b(1,bt('lock',960,460,178,m.nau)+bt('timer',1500,465,235,m.luc)+md('a',tenBang(1500,662,'Retention owner',m.luc)))+b(2,banner(770,150,'ban','App cannot delete backups or disable checks',m.do,{c:52})), 7);

them('pv','Phỏng vấn',[
  'Anh thấy lịch sao lưu tối nào cũng chạy, em có dám hứa lấy lại được lượt đặt gần nhất không?',
  '{1}Em sẽ phục hồi riêng, đọc thử giao dịch và báo anh {a}mốc dữ liệu thật cùng thời gian kiểm xong.',
  'Giao dịch sau mốc ấy em cần tìm thêm bằng chứng.',
  '{2}Nếu chỉ nói em thấy tệp mới tinh thì có khi em vừa kiểm đúng cái vỏ băng.'],
  '“Can you recover my latest booking?”',
  pvH('search','Restore, read and report the data time','“The file looks new”',{c:50}), 8);

them('bt','Đúng ranh giới',[
  'Bạn thử thêm hai bản đều có bốn dòng, một bản ở phút bốn mươi, một bản ở phút ba mươi chín rồi xem màu nào hiện ra.',
  'Tiếp theo giữ nguyên tên máy đã duyệt nhưng đổi vai trong lab, xem còn được phép qua không.',
  'Cuối cùng chọn một lượt đặt của LabFlow để đọc sau phục hồi và ghi ai sẽ biết khi phép kiểm ngừng chạy.'],
  'Try the two sides of the age limit',
  viec('Test the boundary and the target',['Compare minutes 40 and 39','Change the role on the same host','Pick a booking and a check owner'],'coder/viet'), 8);

them('tom','Nghe tới câu nào',[
  'Quay lại phòng thu, {1}muốn chép tiếp thì phải còn đủ đoạn, còn {2}trước khi xoá phải biết mình đang chạm đúng máy và đúng vai.',
  '{3}Với cuộn cất riêng, xem nó thu tới lúc nào rồi {4}mở nghe lại đoạn mình cần.',
  'Bài sau, Discord kiểm gì trước khi chuyển kho tin nhắn, và chuyện gì xảy ra khi khách cùng đổ tới Ticketmaster?'],
  'What proof would you take back to the studio?',
  tom4([['history','WAL','Mind the gap',m.lam,m.nenLam],['monitor','Target','Host and role',m.nau,m.nenCam],['clock','Age','Data time',m.do,m.nenDo],['cassette-tape','Restore','Read it back',m.luc,m.nenLuc]],'coder/mung','Next: Discord').replaceAll('font-size="38"','font-size="44"'), 8);
