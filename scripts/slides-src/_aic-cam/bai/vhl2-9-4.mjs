import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 9.4 — Phiếu điều xe cứu hộ. Số lấy từ: goc/vhl-9-4.vi.txt, hai vùng, phép kiểm cấu hình và ca diễn tập.
export const meta={so:'9.4',slug:'09-04-runbook-truc',web:'vhl-9-4-runbook-truc',ten:'Từ cảnh báo tới runbook tới người trực ở một tổ chức lớn',en:'From alert to runbook to on-call in a large organisation',icon:'🚚',moc:'Diễn tập bàn giao',sau:'10.1 · Vòng đời phần mềm',chuong:CH[9],
 bar:[['truck','Dispatch'],['map-pin','Region'],['book-open','Runbook'],['file-check','Validation'],['timer','Drill'],['route','Handover'],['lock','Controls'],['flag','Your turn']],lienKet:[['Kiểm thử','cuongthai.com/courses/testing','kiem']],
 hoi:['Có tài liệu rồi sao vẫn lạc đường?','Đúng tệp chưa chắc đúng vùng hoặc đúng quyền.','Đổi vùng và thử lại bằng tài khoản trực thường.']};
const road=(y,col)=>'<path d="M170 '+y+' H1750" stroke="'+col+'" stroke-width="86" stroke-linecap="round"/><path d="M170 '+y+' H1750" stroke="white" stroke-dasharray="58 37" stroke-width="7"/>';
const sign=(x,y,t,col=m.xam,c=55)=>T(x,y,t,{m:col,c,giua:true});

them('on', 'Xe đến rồi, bạn đâu', [
  'Ba giờ mười bảy sáng, bạn đang đứng cạnh chiếc xe hỏng thì bên cứu hộ gọi báo đã đến nơi.',
  'Bạn nhìn dọc đường chẳng thấy ai, còn anh lái xe đang vẫy tay rất nhiệt tình ở phía bên kia cầu.',
  'Trong ca trực LabFlow sắp kể, tin cũng tới nơi, nhưng tới đội đã bàn giao dịch vụ hai tháng trước.',
  'Mình sẽ thử cả đường đi của tin lẫn việc đầu tiên người nhận làm được.'],
  bia('Right call,\nwrong team','From alert to runbook to on-call',bt('truck',1450,358,249,m.cam)+nv('builder/ngac',1450,945,402)));

them('phieu', 'Thiếu đầu cầu', [
  'Trên phiếu điều xe chỉ ghi tên cầu, người gọi và người lái đều mặc nhiên nghĩ đến đầu cầu gần mình.',
  '{1}Anh lái xe còn gửi ảnh chứng minh anh đứng đúng chỗ, và mình cũng có thể gửi một tấm y như vậy.',
  '{2}Muốn gặp nhau thì trên phiếu phải ghi rõ mình đang đứng ở {a}đầu cầu nào.',
  'Với tin đặt phòng, chi tiết ấy là vùng đang gặp lỗi.'],
  'A bridge name alone leaves two possible locations',road(604,m.xam)+bt('car-front',338,447,170,m.do)+sign(338,774,'Caller',m.do)+b(1,bt('truck',1582,447,177,m.lam)+sign(1582,774,'Rescue crew',m.lam))+b(2,bt('map-pin',650,424,168,m.do)+md('a',sign(960,880,'Specify the end of the bridge',m.nau,60))), 1);

them('duong', 'Ai cầm phiếu', [
  'Còn chuyện gọi nhầm người thì mình lần ngược về tổng đài điều xe.',
  '{1}Khi điều kiện báo lỗi thoả mãn, hệ thống phát cảnh báo và dùng luật chuyển tin để chọn đội chịu trách nhiệm.',
  '{2}Mình xem lịch trực của đội vừa được chọn để biết {a}ai nhận việc vào giờ đó.',
  'Ghi thẳng tên anh lái vào mọi phiếu thì đến ngày anh đổi ca, có khi cả tổng đài vẫn gọi anh.'],
  'Route to a team and let the rota pick a person',tt([['Alert','bell',m.cam],['Router','split',m.nau],['Team','users',m.lam],['On-call','phone',m.luc]],[[1,2,'Booking fails',1],[2,3,'Team ID',1],['ghi',3,'Check rota',2],[3,4,'Page now',2,{mk:'a'}]],{c:45}), 1);

them('vung', 'Vùng nào cần xe', [
  'Thử xem kỹ vị trí ghi trên tin của LabFlow trong năm phút vừa qua nhé.',
  '{1}Phía tây có hai trăm bốn mươi lượt lỗi trên hai nghìn lượt đặt, chia ra là {a}mười hai phần trăm.',
  '{2}Ở vùng còn lại chỉ có hai lỗi trên một nghìn lượt.',
  'Mình mở bảng phía tây trước, vì ở đó cả số lượt hỏng lẫn tỉ lệ lỗi đều cao hơn hẳn.'],
  'The two regions have very different error rates',sign(960,282,'Failed bookings in 5 minutes',m.nau,62)+bieudo([['West',12,'12%',m.do,'a'],['Other region',.2,'0.2%',m.lam]],{y:358,cao:412,x:562,w:956,c:54})+b(1,sign(546,864,'240 / 2,000',m.do,58))+b(2,sign(1370,864,'2 / 1,000',m.lam,58)), 2);

them('gop', 'Gộp đã mất gì', [
  'Nếu đường dẫn trên phiếu lại mở bảng của cả hai vùng thì bạn trực sẽ thấy một con số khác.',
  '{1}Cộng hai vùng lại được hai trăm bốn mươi hai lỗi, cộng số lượt đặt được ba nghìn.',
  '{2}Chia ra chỉ còn khoảng {a}tám phần trăm, tính đúng mà mất luôn địa chỉ cần tới.',
  'Vì thế đường dẫn phải mở sẵn đúng dịch vụ, vùng và khoảng giờ ghi trong tin.'],
  'The overall rate hides where to start',sign(960,293,'All regions combined',m.nau,62)+b(1,sign(960,455,'(240 + 2) / (2,000 + 1,000)',m.lam,74))+b(2,md('a',sign(960,626,'242 / 3,000 ≈ 8.07%',m.do,78))+banner(757,160,'map-pin','Open booking  ·  West  ·  last 5 minutes',m.luc,{c:54})), 2);

them('giay', 'Việc đầu tiên', [
  'Cầm đúng phiếu rồi, anh lái xe cần biết đến nơi thì kiểm tra gì trước.',
  '{1}Bên mình có một trang ghi các bước đã thử cho tình huống quen thuộc, gọi là runbook.',
  '{2}Ngay trong tin gọi đã có mức ảnh hưởng, chỗ xem bằng chứng và {a}việc an toàn đầu tiên.',
  'Đặt phòng đang hỏng có thể phải gọi ngay, còn báo cáo mai mới cần thì hẹn xử lý bằng phiếu.'],
  'Make the first safe check visible in the page',hop(250,229,1420,689,{n:'#fffaf2',v:m.nau,day:6})+bt('phone',390,358,123,m.do)+sign(1030,360,'Booking failures  ·  West  ·  12%',m.do,57)+b(1,bt('book-open',390,557,119,m.lam)+sign(1030,557,'Dashboard and tested runbook',m.lam,54))+b(2,bt('calendar-check',390,760,115,m.luc)+md('a',sign(1030,760,'First check: test booking',m.luc,58))), 3);

them('doan1', 'Thử hay khởi động lại', [
  'Bạn trực biết cách khởi động lại cả đội máy, còn tài khoản thử thì vừa mở được trang đặt phòng.',
  'Bạn sẽ khởi động lại, xoá hàng chờ hay thử đặt ở vùng đang lỗi trước?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình thử đặt để xem có gặp đúng chuyện sinh viên vừa báo không.',
  'Khởi động lại có thể cắt ngang lượt đang ghi rồi khiến các máy cùng xin kết nối, còn xoá hàng chờ có thể làm mất yêu cầu.'],
  'Which first move tests the reported symptom?',cau3(hoiH('wrench'),460,['Restart the fleet','Clear the queue','Try a booking in the region'],2,'researcher/nghi'), 3);

them('nam', 'Khi nào dừng đồng hồ', [
  'Trong buổi diễn tập, bạn dùng tài khoản thử đặt một phòng ở phía tây.',
  '{1}Mốc dừng là lúc nhìn thấy xác nhận, và trong ví dụ này mình mong đợi {a}không quá năm giây.',
  '{2}Nếu kết quả khác đồ thị, mình ghi cả hai kèm vùng và giờ để đội phụ trách đối chiếu.',
  'Bước nào đụng tới dữ liệu thật thì hướng dẫn phải nói rõ ai có quyền làm.'],
  'Look for a visible confirmation within five seconds',dongho(465,555,247,1,'5 s',m.lam,{c:89,mk:'a'})+b(1,bt('calendar-check',1252,384,202,m.luc)+sign(1252,561,'Confirmation visible?',m.luc,58))+b(2,sign(1252,738,'Disagree with the graph?',m.do,48)+sign(1252,839,'Record both results',m.nau,54)), 3);

them('kiem', 'Soát phiếu trước khi gửi', [
  'Trước khi giao phiếu cho tài xế, tổng đài còn có thể bắt lỗi gì ngay tại bàn?',
  '{1}Trong lab, chương trình xem tên đội, mức khẩn, việc đầu và tên tài liệu có bị bỏ trống không.',
  '{2}Nó chỉ nhận hai mức là gọi ngay hoặc mở phiếu, rồi kiểm xem {a}tệp đã ghi có nằm ngay trong thư mục thử không.',
  'Phát hiện đường không có trên bản đồ ngay tại bàn thì đỡ mất một chuyến xe.'],
  'Check the fields and the file before release',sign(960,269,'Alert configuration',m.nau,60)+b(1,[['users','Owner'],['bell','Severity'],['play','First action'],['book-open','Runbook']].map(([ic,t],i)=>tron(ic,302+i*435,485,98,m.lam)+sign(302+i*435,674,t,m.lam,51)).join(''))+b(2,md('a',sign(960,865,'Page or ticket?   ·   Local file present?',m.luc,62))), 4);

them('truot', 'Ba chỗ trống', [
  'Cho máy kiểm cảnh báo của cả dịch vụ đặt phòng lẫn dịch vụ gửi thư, lần đầu có {1}ba lỗi đều ở phía đặt phòng.',
  'Mình để trống tên đội, quên ghi bước đầu và ghi tên một tệp chưa hề tạo.',
  '{2}Điền hai chỗ thiếu, tạo hướng dẫn rồi chạy lại đúng phép kiểm ấy, máy báo {a}không còn lỗi nào.',
  'Tin gửi thư thì qua ngay từ đầu, chẳng phải sửa gì.'],
  'The booking alert fails three checks on the first run',term(168,249,1584,654,'Configuration test',m.lam,[{b:1,s:'«d:FAIL 3»'},{b:1,s:'booking: missing owner'},{b:1,s:'booking: missing first_action'},{b:1,s:'booking: missing file'},{b:2,s:'«x#a:PASS 0»'}],{c:57,cach:100}).replaceAll('font-size="40"','font-size="44"'), 4);

them('doan2', 'Đã qua kiểm', [
  'Bạn thấy dòng báo đạt và chuẩn bị giao ca cho một người chưa từng mở trang này.',
  'Điều gì đã chắc chắn, tệp có tồn tại, người trực có quyền mở hay chỉ dẫn vẫn còn đúng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chỉ biết tệp có tồn tại, vì chương trình chưa thử quyền của người nhận và cũng chẳng đọc nội dung.',
  'Bạn đưa cả hướng dẫn cũ vào, chương trình vẫn vui vẻ gật đầu nếu các mục khác đều đủ.'],
  'What does a passing file check prove?',cau3(hoiH('file-check'),460,['The file exists','The reader has access','The advice is current'],0,'buddy/ngac'), 4);

them('tap', 'Đổi người cầm phiếu', [
  'Đến đây mình nhờ một đồng nghiệp chưa quen dịch vụ cầm điện thoại, còn mình chỉ được cầm đồng hồ.',
  '{1}Bạn ấy dùng quyền trực thông thường để mở bảng và hướng dẫn trong môi trường thử.',
  '{2}Mình ghi thời gian làm xong bước đầu, bằng chứng tìm thấy và {a}câu đầu bạn ấy phải hỏi.',
  'Nếu câu đó là bảng ở đâu thì mình vừa tìm được việc cần sửa ngay trên tin gọi.'],
  'Time a new reader using ordinary on-call access',truc(226,617,1460,[[.06,'Page'],[.48,'Open links'],[.92,'Check complete']],{c:54})+bt('phone',315,410,169,m.cam)+b(1,bt('lock',927,410,169,m.lam))+b(2,bt('timer',1569,410,169,m.luc)+md('a',sign(960,850,'Record the first question they ask',m.nau,63))), 5);

them('dem', 'Ai bị bỏ quên', [
  'Trong một lần diễn tập giả định, mình phát mười hai tin thử.',
  '{1}Chín tin tới đúng đội, trong số ấy {2}tám tin có bước đầu dùng được.',
  'Nếu báo tám trên chín thì ba tin đi lạc bỗng biến mất khỏi phép tính, dù ngoài đường vẫn còn người đứng chờ xe.',
  '{3}Mình giữ đủ {a}mười hai tin ở mẫu số, vậy chỉ hai phần ba đi được trọn đường.'],
  'Count every test page, including those that got lost',sign(960,273,'12 test pages',m.nau,63)+b(1,sign(370,466,'Right team',m.lam,54)+phan(690,392,1044,146,[['9',9,m.lam],['3 missed',3,m.do]]))+b(2,sign(370,677,'Usable check',m.luc,54)+phan(690,604,783,146,[['8',8,m.luc],['1',1,m.cam]]))+b(3,md('a',sign(960,882,'8 usable / 12 sent ≈ 66.7%',m.luc,68))), 5);

them('sai', 'Hai đầu cầu lần nữa', [
  'Nhớ phiếu điều xe thiếu tên đầu cầu không, mình vừa tìm ra một cách sửa nghe rất nhanh.',
  '{1}Cứ cho mọi đường dẫn mở bảng phía tây là mình qua được phép thử đường dẫn cho vùng ấy.',
  '{2}Đến khi thử vùng khác, người trực vẫn đứng bên tây vẫy tay như cũ.',
  'Phải lấy {a}vùng từ chính cảnh báo và hiện rõ trên bảng để người nhận đối chiếu.'],
  'A fixed West link fails for another region',(()=>{const S=sodo();return S.nut('w',370,356,'West',{ic:'bell',w:440,h:205,c:56,m:m.lam})+S.nut('d',1520,356,'West',{ic:'monitor',w:488,h:205,c:56,m:m.lam})+b(1,S.day('w','d',{t:'West link test',c:50,m:m.luc}))+b(2,S.nut('o',370,762,'Other region',{ic:'bell',w:488,h:208,c:51,m:TIM})+S.day('o','d',{m:m.do,net:'12 15',o2:55})+S.nut('r',1520,762,'Other region',{ic:'monitor',w:495,h:208,c:51,m:TIM,mk:'a'})+S.day('o','r',{m:m.luc,t:'Pass region',c:47}));})(), 6);

them('soat', 'Sửa phiếu hay nhắc người', [
  'Sau sự cố, nếu mình chỉ dặn bạn trực lần sau nhớ đổi vùng, đến lúc đổi người thì lời dặn cũng đi theo.',
  '{1}Đội cùng xem vì sao tin mở nhầm bảng và giao người sửa phép kiểm để so vùng ở hai đầu mỗi lần đổi cấu hình.',
  '{2}Rồi nhờ người khác {a}diễn lại cả hai tình huống, ghi vùng đã chọn bên cạnh kết quả.',
  'Đó là cách rà lại sự cố mà không đổ lỗi cho người cầm phiếu.'],
  'Turn the missing region into a repeatable test',tt([['Owner','user',m.nau],['Checks','file-check',m.lam],['New reader','users',m.luc]],[[1,2,'Change a link',1],['ghi',2,'Match regions',1],[2,3,'Replay both cases',2,{mk:'a'}],[3,1,'Record region and result',2,{tra:true,m:m.luc}]],{c:47}), 6);

them('cty', 'Chuyển đội thật chưa', [
  'Còn vì sao đầu phim tin lại tới đội cũ dù việc bàn giao đã xong hai tháng rồi?',
  '{1}Danh mục dịch vụ có thể đã ghi đội mới mà nơi chuyển tin vẫn giữ tên cũ.',
  'Mình so cả hai với lịch trực rồi {2}sửa tuyến để tin đến đội mới.',
  '{3}Sau đó mình gửi {a}tin thử qua kênh được phép, xem ai nhận được.',
  'Khi chưa rõ đội nào phụ trách, mình cần có nơi nhận dự phòng và người tìm nguyên nhân đi lạc.'],
  'Check the rota, fix the route, then test it',
  tt([['Catalogue','book-open',m.nau],['Router','split',m.lam],['On-call','phone',m.luc]],
    [[1,2,'New team',1],['ghi',2,'Old team',1,{m:m.do}],[3,2,'Check rota',1,{tra:true}],
     ['ghi',2,'Route to new team',2,{m:m.luc}],[2,3,'Test page',3,{mk:'a',m:m.luc}],[3,2,'Who received it?',3,{tra:true}]],{c:46}), 6);

them('chan', 'Không để lỗi cũ lên đường', [
  'Lần sau sửa cảnh báo, mình muốn bắt được phiếu thiếu ngay trước khi phát hành.',
  '{1}Đội giữ chung cấu trúc tin và đối chiếu mã đội với danh mục hợp lệ, vì điền bừa một cái tên vẫn qua phép kiểm ban đầu.',
  '{2}Thiếu thông tin thiết yếu thì dừng phát hành, {a}kể cả luật cũ sắp bật lại cũng phải kiểm.',
  'Đổi lại, phải có người giữ danh mục ấy đúng khi đội thay đổi.'],
  'Validate the owner before enabling a rule',den(333,291,510,'do')+sign(333,890,'Hold',m.do,58)+b(1,sign(1150,392,'Unknown team ID',m.do,65)+sign(1150,538,'Check the current directory',m.nau,53))+b(2,md('a',banner(703,164,'rotate-ccw','Retest disabled rules',m.lam,{x:690,w:1050,c:55}))), 7);

them('kexau', 'Ai ghi được địa chỉ', [
  'Trên phiếu điều xe có chỗ cho khách mô tả chuyện vừa xảy ra, còn địa chỉ điều hành phải do tổng đài kiểm soát.',
  '{1}Nếu lấy nguyên lời khách ghép vào đường dẫn hay lệnh, kẻ xấu có thể lái người trực đến sai nơi.',
  '{2}Mình tách dữ liệu chưa tin cậy khỏi {a}đích bấm và lệnh, giới hạn quyền sửa hướng dẫn lẫn luật chuyển tin.',
  'Thao tác ảnh hưởng cả cụm phải có người rà trước.'],
  'Keep user input out of commands and link targets',sign(960,285,'Untrusted request fields',m.do,62)+b(1,bt('message-circle',312,524,184,m.nau)+mt(468,524,1458,524,'',m.do)+tron('x',964,524,84,m.do)+bt('link',1620,524,174,m.do))+b(2,md('a',sign(960,745,'Use trusted links and commands',m.luc,61))+sign(960,885,'Restrict edits  ·  Review fleet-wide actions',m.nau,49)), 7);

them('pv', 'Gọi nhầm đội', [
  '“Em nhận nhầm tin của đội khác mà khách vẫn chưa đặt được phòng. Em làm gì trước?”',
  '{1}Em sẽ gọi ngay {a}đội có thể xử lý, chuyển cả vùng lỗi và kết quả vừa kiểm tra.',
  'Sau đó em đối chiếu danh mục với nơi chuyển tin và thử lại bằng quyền trực thường.',
  '{2}Nếu chỉ chuyển tiếp tin thì lần sau phiếu vẫn có thể đến nhầm người.'],
  '“A page reaches the wrong team. What now?”',pvH('phone','Call the owner. Retest the route.','“Just forward it.”',{c:51}), 8);

them('bt', 'Thử giao ca', [
  'Đến lượt bạn thử bỏ mức khẩn khỏi tin đặt phòng đã sửa rồi chạy lại, xem máy báo gì nhé.',
  'Tiếp theo thêm một vùng với tên đội không tồn tại và tìm cách để máy nhận ra cái tên lạ ấy.',
  'Cuối cùng đưa tin LabFlow cho một bạn dùng quyền trực thường, bấm giờ và ghi lại bằng chứng cùng câu đầu bạn ấy phải hỏi.'],
  'Try a handover without coaching the reader',viec('Three tests for your page',['Remove severity and rerun','Try an unknown team in another region','Time the first check and note questions'],'coder/viet'), 8);

them('tom', 'Gặp nhau đúng chỗ', [
  'Cuối cùng hai bên đã gặp nhau ở đúng đầu cầu nhờ {1}phiếu ghi rõ vị trí và {2}tổng đài gọi đúng ca.',
  '{3}Người nhận biết thử gì, chờ kết quả nào, còn {4}người bàn giao đã nhờ bạn khác làm lại từ đầu.',
  'Sau bài kiểm tra chương chín, mình sang chuyện bảo trì phần mềm.',
  'Bạn biết ngày nào phần mềm mình đang dùng sẽ ngừng nhận hỗ trợ không?'],
  'Test the journey all the way to the first action',tom4([['map-pin','Scope','Show region',m.cam,m.nenCam],['phone','Routing','Check rota',m.lam,m.nenLam],['book-open','Runbook','First check',m.luc,m.nenLuc],['rotate-ccw','Replay','New reader',m.do,m.nenDo]],'coder/mung','Next: end of life').replaceAll('font-size="38"','font-size="46"'));
