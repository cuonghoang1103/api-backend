import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 12.3 — Bảng tàu lúc lặp dòng, lúc trống trơn. Số lấy từ: goc/vhl-12-3.vi.txt
export const meta = {so:"12.3",slug:"12-03-cloudflare-aws",web:"vhl-12-3-cloudflare-aws",
 ten:"Cloudflare 11/2025 và AWS us-east-1: tệp cấu hình lan toàn cầu, tự động hoá đua nhau và phụ thuộc một vùng",
 en:"Cloudflare November 2025 and AWS us-east-1: global config files, automation races and regional dependency",chuong:CH[12],
 icon:'🚆',moc:'Tệp, thứ tự ghi và phụ thuộc vùng',sau:'12.4 · GitLab và khôi phục dữ liệu',
 bar:[['train-front','Departures'],['file-text','Cloudflare'],['list','Limits'],['clock','AWS 2025'],['history','Late writes'],['network','AWS 2021'],['shield-check','Controls'],['flag','Practice']],lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','ghi']],
 hoi:['Kiểm rồi sao vẫn ghi bản cũ?','Bản đang dùng đã đổi trong lúc chờ.','So ngay trong lượt ghi và giữ bản đang được dùng khi dọn.']};
const ch=(x,y,s,mau=m.xam,c=58)=>T(x,y,s,{m:mau,c,giua:true});
const bangTau=(x,y,ds)=>hop(x,y,675,510,{n:'#233344',r:22})+bt('train-front',x+80,y+75,85,m.vang)+ch(x+390,y+75,'Departures','#fff',64)+ds.map((t,i)=>ch(x+338,y+205+i*116,t,m.vang,55)).join('');

them('on','Sân ga buổi sáng',[
  '“Chuyến của mình sao lại có hai dòng?” Bạn chỉ lên bảng giờ tàu ở sân ga lúc tám giờ sáng.',
  'Vừa kịp nghĩ hay là hôm nay được đi cả lượt về, bạn quay sang bảng khác lại thấy trống trơn.',
  'Đây là nhà ga giả định của mình.',
  'Qua ba báo cáo của Cloudflare và AWS, mình sẽ lần theo tờ lịch, người thay lịch và đường liên lạc với ga điều hành.'],
  bia('Where did the\ntrains go?','Cloudflare and AWS · Three incident reports',bt('train-front',1460,355,236,m.nau)+nv('researcher/ngac',1460,945,410)));

them('ga','Lịch lấy từ đâu',[
  'Ở ga này, mỗi bảng đều nhận cùng một tờ lịch do phòng điều hành ghép lại.',
  '{1}Một hôm người lập lịch được xem thêm danh sách của ga bên cạnh mà vẫn chỉ tìm theo tên chuyến.',
  '{2}Kết quả là cùng một chuyến được {a}chép hai lần rồi gửi đi khắp nơi.',
  'Thêm bảng chỉ giúp mình có thêm chỗ đứng xem cùng một lỗi.'],
  'A wider search can duplicate a departure',
  bangTau(135,275,['North','South'])+b(1,bt('copy',955,440,150,m.nau)+mt(845,610,1060,610))+b(2,md('a',bangTau(1100,275,['North','South','North']))+ch(960,883,'Same name across two lists',m.nau)), 1);

them('quyen','Thêm quyền xem',[
  'Tại Cloudflare ngày mười tám tháng mười một năm hai nghìn không trăm hai mươi lăm, mình theo giờ UTC.',
  '{1}Lúc mười một giờ năm phút, thay đổi quyền bắt đầu cho phép xem thêm thông tin mô tả bảng trong ClickHouse.',
  '{2}Câu truy vấn để dựng tệp chỉ chọn theo tên bảng, {a}không giới hạn tên cơ sở dữ liệu, nên kết quả bắt đầu có dòng trùng.'],
  'The query filtered by table name alone',
  (()=>{const S=sodo();return ch(960,275,'18 Nov 2025 · 11:05 UTC',m.lam,65)+S.nut('q',420,605,'Query',{ic:'search',w:495,h:295,c:66})+S.nut('a',1480,470,'Table metadata',{w:610,h:205,c:54,loai:'db'})+S.day('q','a')+b(1,S.nut('b',1480,795,'More metadata',{w:610,h:205,c:54,loai:'db',m:m.nau})+S.day('q','b'))+b(2,md('a',ch(575,865,'No database filter',m.do,65)));})(), 2);

them('tran','Đếm thứ gì',[
  'Từng dòng ấy mô tả một đầu vào của mô hình nhận diện hoạt động tự động, gọi là một đặc trưng.',
  '{1}Tệp mang danh sách này đi toàn mạng tăng lên khoảng gấp đôi về kích thước.',
  '{2}Bộ đọc nhận tối đa {a}hai trăm đặc trưng, nhưng tệp lỗi chứa nhiều hơn thế.',
  'Phần mềm trung gian chuyển yêu cầu gặp lỗi khi nạp tệp, và từ mười một giờ hai mươi phút lưu lượng bị ảnh hưởng nghiêm trọng.'],
  'The reader had a limit of 200 features',
  ch(960,285,'Bot Management · File size',m.lam)+b(1,muc(180,427,1560,'Before',.5,'Original',{c:48})+muc(180,622,1560,'After',1,'About twice as large',{m:m.nau,c:48}))+b(2,banner(770,160,'triangle-alert','11:20 UTC · Over 200 features',m.do,{mk:'a',c:62})), 2);

them('doan1','Khi được khi không',[
  'Cứ năm phút lại có lượt dựng tệp, còn quyền xem đang đổi dần trong cụm.',
  'Lỗi lúc mất lúc hiện, bạn chọn cách giải thích nào, đồng hồ sai, máy tự khởi động lại hay tệp tốt và lỗi thay nhau tới?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Báo cáo ghi nhận tệp thay nhau tới vì truy vấn có thể gặp phần cụm chưa đổi quyền, không cần máy khởi động lại.'],
  'Why did failures come and go?',
  cau3(hoiH('timer'),460,['Clock error','Automatic restarts','Alternating files'],2,'builder/nghi'), 2);

them('dung','Dừng nơi phát',[
  'Khi quyền đã đổi hết ở các máy liên quan, lỗi kéo dài liên tục.',
  '{1}Cloudflare phải dừng cả việc dựng lẫn phát tệp lỗi, vì thay lịch trên bảng mà phòng điều hành vẫn gửi tiếp thì đâu lại vào đấy.',
  '{2}Họ nạp bản tốt đã biết rồi khởi động lại phần mềm trung gian chính.',
  '{3}Đến {a}mười bốn giờ ba mươi phút, phần lớn lưu lượng chính đã bình thường, các phần khác còn cần thêm thời gian.'],
  'Stop the source before restoring a good file',
  truc(330,645,1260,[[0,'Stop builds'],[.5,'Restore file'],[1,'14:30 UTC']],{c:54})+b(1,bt('circle-stop',330,405,220,m.do))+b(2,bt('file-check',960,405,220,m.luc))+b(3,bt('activity',1590,405,220,m.lam)+md('a',ch(960,835,'Most core traffic back to normal',m.luc,65))), 2);

them('sau','Lab sáu dòng',[
  'Trong lab mình thu nhỏ tờ lịch còn ba tên, rồi chép cả danh sách thêm một lần.',
  '{1}Ba cộng ba thành sáu dòng, trong khi bộ đọc thử chỉ nhận bốn, vậy {a}thừa hai dòng.',
  '{2}Thiếu bước kiểm thì bộ đọc báo lỗi.',
  'Kiểm số dòng và tên trùng trước thì chương trình từ chối tệp mới, còn trong bộ nhớ vẫn giữ ba mục cũ.',
  'Đếm dung lượng thôi dễ bỏ sót cả một hàng dài tên ngắn.'],
  'The lab reader counts entries, not bytes',
  ch(960,285,'Python lab · A B C + A B C')+b(1,phan(180,395,1560,175,[['Limit · 4',4,m.lam],['Extra · 2',2,m.do]],{c:60})+md('a',ch(960,695,'3 + 3 − 4 = 2 over',m.do,65)))+b(2,ch(960,865,'Reject file · Keep 3 entries in memory',m.luc)), 3);

them('trong','Bảng thứ hai',[
  'Giờ mình sang bảng trống, lần này chẳng có chuyện thừa dòng.',
  'Mình đến Bắc Virginia ngày mười chín tháng mười năm hai nghìn không trăm hai mươi lăm.', '{1}Từ hai mươi ba giờ bốn mươi tám phút, việc tra tên gặp lỗi.',
  '{2}Ứng dụng cần tìm địa chỉ điểm truy cập DynamoDB của vùng qua {a}DNS.',
  'Khác với đoạn trước, đồng hồ trong báo cáo AWS lần này tính theo giờ mùa hè Thái Bình Dương.'],
  'DynamoDB DNS lookups failed in us-east-1',
  ch(960,294,'Northern Virginia · October 2025',m.lam,62)+b(1,ch(960,460,'19 Oct · 23:48 PDT',m.nau,80))+b(2,bt('monitor',315,705,200,m.lam)+ch(315,885,'App')+mt(490,710,1115,710,'DynamoDB address?',m.do,{c:51,dy:-70,mk:'a'})+tron('x',1210,710,62,m.do)+bt('network',1570,710,185,m.luc)+ch(1570,890,'DNS resolver',m.luc,54)), 4);

them('ke','Hai người thay lịch',[
  'Ở ga, một người soạn lịch đánh số từng bản rồi giao cho nhiều người thay bảng.',
  '{1}Bên AWS, bộ lập kế hoạch tạo các phiên bản chứa địa chỉ cùng trọng số, tức con số giúp chia lượt giữa các địa chỉ.',
  '{2}Những chương trình riêng áp dụng kế hoạch cho từng điểm truy cập.',
  'Một bên kiểm thấy bản mình mới hơn nhưng phải {a}thử lại nhiều lần, trong lúc bên khác đã ghi bản mới hơn nữa.'],
  'A newer plan arrived during retries',
  tt([['Slow','timer',m.nau],['Endpoint','database'],['Fast','zap',m.luc]],[['ghi',2,'Addresses and weights',1],[1,2,'Check version',2],['ghi',1,'Retrying',2,{mk:'a'}],[3,2,'Newer plan',2,{m:m.luc}]],{c:49}), 4);

them('don','Tờ lịch bị dọn',[
  'Khi bên chậm hoàn tất, {1}bản cũ lại được treo lên bảng của vùng.',
  '{2}Khâu dọn của bên nhanh xoá bản cũ ấy trong lúc bảng vẫn trỏ tới nó, nên {a}chẳng còn địa chỉ nào.',
  'Đội vận hành phải can thiệp bằng tay vì hệ thống tự động không còn sửa được trạng thái này.',
  'Lúc bên chậm kiểm thì bản họ cầm còn mới, đến lúc ghi thì đã cũ mất rồi. Mình gọi tình huống này là điều kiện đua.'],
  'Cleanup removed the plan still in use',
  (()=>{const S=sodo();return S.nut('e',425,495,'Endpoint',{w:530,h:285,ic:'signpost',c:66})+b(1,S.nut('p',1490,495,'Old plan',{w:545,h:285,c:66,ic:'file-text'})+S.day('e','p',{t:'Uses',c:56}))+b(2,tron('x',1745,354,64,m.do)+ch(1490,805,'Deleted',m.do,68)+md('a',ch(625,805,'No addresses left',m.do,76)));})(), 4);

them('hoi','Khi nào gọi lại được',[
  'Đến hai giờ hai mươi lăm phút sáng ngày hai mươi tháng mười, {1}thông tin tra tên đã được khôi phục.',
  'Nhưng bên gọi còn giữ câu trả lời cũ trong bộ nhớ đệm, nên phải đợi bản ghi hết hạn mới tra lại được.',
  '{2}Việc kết nối lại diễn ra tới {a}hai giờ bốn mươi phút.',
  'Bảng ở ga đã thay rồi, tờ lịch trong túi bạn vẫn là tờ cũ.'],
  'Restoring DNS came before the last reconnections',
  ch(960,270,'20 October · PDT',m.lam,68)+truc(300,688,1320,[[0,'02:25'],[1,'02:40']],{c:60})+b(1,bt('database',300,480,180,m.luc)+ch(340,870,'DNS restored',m.luc))+b(2,mt(530,525,1385,525,'Cached records expire',m.nau,{dy:-78,c:56})+bt('plug',1620,480,180,m.lam)+md('a',ch(1550,870,'Reconnected',m.lam))), 4);

them('doan2','Ghi muộn trong lab',[
  'Trong lab, bảng đang dùng bản một, bạn cầm bản hai vừa kiểm xong thì đồng nghiệp treo bản ba.',
  'Nếu bạn cứ treo bản hai rồi đồng nghiệp dọn mọi bản dưới ba, bảng sẽ chỉ tới bản nào, một, hai hay ba?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Vẫn trỏ tới bản hai vì bạn treo sau cùng, dù bản hai đã bị dọn mất và bản ba vẫn còn nguyên.'],
  'Which version does the pointer name after cleanup?',
  cau3(hoiH('history'),460,['Version 1','Version 2','Version 3'],1,'translator/nghi'), 5);

them('lap','Cố định thứ tự',[
  'Mình xếp sẵn thứ tự đó trong Python để lần nào cũng thử lại được.',
  '{1}Không có chốt, bảng trỏ tới bản hai mà chẳng còn địa chỉ nào, giống tờ lịch mất khỏi bảng.',
  '{2}Nếu so lại ngay khi ghi và giữ bản đang dùng khi dọn, mình thấy {a}bản ba với một địa chỉ.',
  'Lần thử này thay cả hai điều kiện nên chưa nói được tác dụng riêng của từng cái.'],
  'Check both the pointer and its destination',
  bang2(['Lab','Active plan','Addresses'],[['No guards','2','0',m.do],['Both guards','3','1',m.luc,['a',1]]],{tu:1,c:62,chia:[.36,.32,.32],cao:530})+ch(960,850,'Check 2 · Write 3 · Try 2 · Clean up',m.lam), 5);

them('ghi','Khoá khi ghi',[
  'Muốn hai người không cùng thay bảng, mình cho từng người giữ quyền sửa trong lúc đối chiếu và ghi.',
  '{1}Trong ví dụ PostgreSQL, khoá dòng khiến người sửa cùng một đích phải đợi đến lượt.',
  '{2}Ngay lúc cập nhật, mình chỉ nhận bản {a}mới hơn có danh sách địa chỉ khác rỗng.',
  'Mình mất thêm thời gian chờ mà vẫn phải kiểm xem từng địa chỉ có dùng được không.'],
  'The update checks the current version under lock',
  tt([['Writer','user'],['Row','database',m.lam],['Peer','user',TIM]],[[1,2,'Lock row',1],[3,2,'Wait',1,{m:m.nau}],['ghi',2,'Newer? Any addresses?',2,{mk:'a'}],[1,2,'Commit',2,{m:m.luc}]],{c:48}), 5);

them('nghen','Một lần khác',[
  'Mình lùi về ngày bảy tháng mười hai năm hai nghìn không trăm hai mươi mốt, vẫn ở vùng ấy, lần này theo giờ chuẩn Thái Bình Dương.',
  '{1}Lúc bảy giờ ba mươi phút, việc tự động tăng sức phục vụ làm kết nối giữa mạng chính và mạng nội bộ tăng vọt.',
  '{2}Chờ lâu, bên gọi thử lại khiến đường càng tắc, ngay cả việc {a}theo dõi tức thời cũng bị ảnh hưởng.'],
  'In 2021 retries added to network congestion',
  ch(960,290,'7 Dec 2021 · 07:30 PST',m.nau,67)+bt('network',325,535,190,m.lam)+ch(325,720,'Main network',m.lam,51)+bt('server',1575,535,190,TIM)+ch(1575,720,'Internal network',TIM,51)+b(1,mt(500,440,1410,440,'Connections',m.lam,{c:46,dy:-50}))+b(2,[510,570,630].map(y=>mt(500,y,1410,y,'',m.do)).join('')+md('a',ch(960,865,'Retries rise · Live monitoring suffers',m.do))), 6);

them('vung','Lối đổi đường',[
  'Đội vận hành dùng nhật ký rồi chuyển lưu lượng tra tên nội bộ khỏi đường tắc.',
  '{1}Đến chín giờ hai mươi tám phút, lỗi tra tên đã hết, dù những ảnh hưởng khác còn kéo dài.',
  '{2}Với LabFlow, mình sẽ thử xem hai ga còn chạy nhưng cùng cần {a}một ga duyệt đổi đường thì sao.',
  'Có tàu ở khắp nơi mà xin phép cho chạy lại chỉ có một số điện thoại thì cũng hồi hộp đấy.'],
  'Can both regions reroute without central approval?',
  (()=>{const S=sodo();return ch(960,273,'AWS · Internal DNS rerouted',m.lam)+b(1,ch(960,405,'09:28 PST · DNS errors cleared',m.luc))+b(2,S.nut('a',375,695,'Region A',{w:480,h:240,c:57,ic:'server'})+S.nut('b',1545,695,'Region B',{w:480,h:240,c:57,ic:'server'})+S.nut('c',960,695,'Approval',{w:430,h:240,c:57,ic:'lock',m:m.nau,mk:'a'})+S.day('a','c')+S.day('b','c')+ch(960,910,'LabFlow drill'));})(), 6);

them('cty','Ai ra hiệu dừng',[
  'Trong buổi diễn tập riêng ở công ty, mình nhờ bạn trực thử đổi đường khi mất vùng cấp quyền.',
  '{1}Còn lúc phát cấu hình, người phụ trách chọn nhóm nhỏ có đủ các đời bộ đọc rồi xem từng vùng đang dùng bản nào, từ bao giờ.',
  '{2}Nếu một vùng {a}không còn đích dùng được thì phải báo động, dù bên phát vừa nhắn đã gửi thành công.'],
  'Verify usable destinations in every region',
  ch(960,290,'Example rollout · Delivery succeeded',m.lam)+b(1,doimay(145,395,740,260,3,{m:m.luc})+ch(510,750,'Region A · Check age',m.luc,51))+b(2,doimay(1035,395,740,260,3,{tat:[0,1,2]})+md('a',ch(1405,750,'Region B · No target',m.do,51))+ch(960,890,'Alert on missing destinations',m.do)), 7);

them('kexau','Hai quyền khác nhau',[
  'Nếu cùng một tài khoản vừa thay lịch vừa dọn lịch, kẻ xấu chiếm được nó có thể đưa lên danh sách rỗng rồi dọn mất bản trước.',
  '{1}Mình tách quyền phát và quyền dọn cho hai vai khác nhau, chỉ nhận nguồn đã duyệt.',
  '{2}Một bước kiểm độc lập sẽ chặn {a}danh sách rỗng, còn nhật ký giúp mình biết trước đó bảng từng dùng bản nào.'],
  'Separate publishing from cleanup',
  bt('send',435,410,215,m.lam)+ch(435,620,'Publisher')+bt('trash-2',1485,410,215,m.nau)+ch(1485,620,'Cleaner')+b(1,bt('lock',960,410,160,m.luc)+ch(960,620,'Separate roles',m.luc,51))+b(2,banner(750,165,'ban','Reject empty lists · Log prior version',m.do,{mk:'a',c:58})), 7);

them('pv','Phỏng vấn',[
  '“Anh chạy cả buổi vẫn chưa thấy hai bên đua nhau ghi. Em thử lại thế nào?”',
  '{1}Em cho một bên dừng ngay sau khi kiểm. Đợi bên kia ghi xong rồi {a}mới cho bên đầu tiếp tục.',
  'Em còn chạy bước dọn và kiểm xem địa chỉ có còn không.',
  '{2}Chỉ chạy thêm nhiều lần thì em vẫn chưa biết hai bên có ghi đúng thứ tự mình cần thử không.'],
  '“How can you reproduce the race?”',
  pvH('pause','Pause after checking. Let the peer write.','“Run it more often”',{c:49}), 8);

them('bt','Thay một điều kiện',[
  'Bạn so cả sáu dòng trong lab với giới hạn của bộ đọc nhé. Rồi đếm xem trong đó có mấy tên khác nhau.',
  'Sau đó cho phép ghi muộn nhưng giữ bản đang dùng lúc dọn. Bạn đoán phiên bản và số địa chỉ rồi chạy lại nhé.',
  'Cuối cùng chọn một tệp tự sinh của LabFlow và viết điều kiện ngăn lượt ghi cũ thay bản mới.'],
  'Change just one guard in the lab',
  viec('Check the list and the writer',['Compare row count · Count unique names','Keep only the cleanup guard','Define a LabFlow write condition'],'coder/viet'), 8);

them('tom','Trước giờ tàu chạy',[
  'Trước khi gửi lịch, {1}đếm đúng thứ bảng chứa được và kiểm dòng trùng.',
  'Lúc thay lịch thì {2}so phiên bản ngay khi ghi, rồi {3}giữ lại bản còn được dùng lúc dọn.',
  '{4}Khi mất một vùng, thử xem ai còn đổi đường được.',
  'Sang bài GitLab, nếu dữ liệu đã bị xoá, mình dựa vào đâu để tin là có thể lấy lại?'],
  'Will the board still show a usable timetable?',
  tom4([['list','File','Count entries',m.lam,m.nenLam],['lock','Write','Check now',m.nau,m.nenCam],['trash-2','Cleanup','Keep active',m.luc,m.nenLuc],['network','Region','Test rerouting',m.do,m.nenDo]],'coder/mung','Next: GitLab').replaceAll('font-size="38"','font-size="44"'), 8);
