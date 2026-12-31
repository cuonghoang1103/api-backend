import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 5.2 — Hai bàn cùng hứa một chỗ đọc. Số lấy từ: goc/vhl-5-2.vi.txt, diễn tập và kết quả lab.
export const meta={so:'5.2',slug:'05-02-failover',web:'vhl-5-2-failover',ten:'Chuyển dự phòng: thăng cấp bản sao, não chia đôi, rào chắn và bấm giờ',en:'Failover: promoting a replica, split-brain, fencing and timing it',icon:'⏱️',moc:'Một nơi nhận ghi',sau:'5.3 · Kết nối ở quy mô lớn',chuong:CH[5],
 bar:[['armchair','One seat'],['split','Two histories'],['shield-check','Fencing'],['timer','Outage'],['flask-conical','Lab'],['search','Verification'],['lock','Authority'],['flag','Your turn']],lienKet:[],
 hoi:['Máy mới ghi được rồi, mở lại chưa?','Còn phải chứng minh máy cũ không thể nhận ghi kể cả khi bật lại.','Thử đặt và đọc lại qua ứng dụng rồi tìm các phiên còn nối nhầm.']};
const seat=(x,y,col)=>bt('armchair',x,y,230,col)+T(x,y+185,'Reading seat',{c:52,m:col});
const desk=(x,y,t,col)=>bt('library',x,y,155,col)+T(x,y+145,t,{c:52,m:col});

them('on', 'Hai người cùng đúng', [
  'Mười giờ, hai bạn sinh viên cùng kéo chiếc ghế sát cửa sổ thư viện về phía mình.',
  'Mỗi bạn đưa ra một giấy xác nhận, một tờ do bàn phía đông cấp, tờ kia từ bàn phía tây.',
  'Mình kiểm lại thì mỗi bàn đúng là chỉ hứa chiếc ghế ấy một lần.',
  'Làm sao đổi bàn nhận đăng ký mà tránh được cảnh này, và phải bấm giờ từ lúc nào?'],
  bia('One seat,\ntwo claims','Failover and the cost of two writers',bt('armchair',1440,360,240,m.nau)+nv('builder/lo',1440,945,420)));

them('goi', 'Bàn đông im tiếng', [
  'Quay lại lúc bàn phía tây gọi sang phía đông mà chẳng ai nhấc máy.',
  '{1}Có thể bàn đông đã đóng, nhưng cũng có thể đường điện thoại giữa hai bên bị đứt.',
  '{2}Sinh viên ở ngay bên đó vẫn bước tới {a}đăng ký bình thường, chẳng biết đầu dây bên kia đang sốt ruột.',
  'Mình mà bảo bàn tây cứ nhận thay thì chiếc ghế cạnh cửa sổ bắt đầu gặp rắc rối.'],
  'A silent desk might still be taking bookings', desk(350,400,'West desk',m.lam)+desk(1570,400,'East desk',m.nau)+b(1,mt(525,400,810,400)+bt('phone-off',960,400,170,m.do)+mt(1395,400,1110,400))+b(2,bt('users',570,790,155,m.luc)+mt(720,790,1380,790,'Walk-ins welcome',m.luc,{mk:'a',dy:-65,c:56})+bt('check',1570,790,180,m.luc)), 1);

them('doi', 'Khi nào cần đổi', [
  'Ở LabFlow, bàn đông là máy chính còn bàn tây giữ bản sao đề phòng sự cố.',
  '{1}Khi có sự cố mà mình chuyển việc phục vụ sang máy khác, đó là {a}chuyển dự phòng.',
  '{2}Còn nếu hai máy đều khoẻ và cả đội đã hẹn giờ đổi vai thì đây là chuyển có kế hoạch.',
  'Dù đổi vì lý do gì, cả ứng dụng cũng chỉ được gửi lệnh ghi tới một nơi.'],
  'Only one desk may accept writes', bang2(['Reason','Change'],[['Incident','Failover',m.nau,['a',1]],['Planned handover','Switchover',m.lam]],{tu:1,c:64,cao:470,chia:[.55,.45]})+banner(740,175,'pen','One authorised writer',m.luc,{c:72}), 1);

them('nhanh', 'Ngã rẽ', [
  'Để bàn tây nhận đăng ký, mình phải cho phép bên ấy tự ghi tiếp từ phần đã chép được.',
  '{1}Bản sao kết thúc phục hồi và thành máy chính ghi được, thao tác đó gọi là {a}thăng cấp.',
  '{2}Từ đây lịch sử dữ liệu rẽ sang một nhánh mới, còn máy cũ vẫn giữ lịch sử riêng.',
  'Đổi vai cho bên này đâu có tự thu bút bên kia.'],
  'Promotion starts a new history', truc(160,565,585,[[.46,'Shared past']],{c:52})+b(1,tron('pen',895,565,92,m.cam)+md('a',T(895,755,'Promote',{c:56,m:m.nau})))+b(2,mt(995,525,1390,320,'',m.luc)+mt(995,605,1390,805,'',m.nhat)+T(1595,345,'New branch',{c:56,m:m.luc})+T(1595,825,'Old branch',{c:56})), 2);

them('nao', 'Hai quyết định', [
  'Nhìn xem chuyện gì xảy ra nếu cả hai bên đều được cầm bút.',
  '{1}Bàn đông kiểm sổ mình, ghế trống nên nhận bạn đầu tiên.',
  '{2}Bàn tây cũng kiểm rất cẩn thận, thấy trống và nhận bạn còn lại, đó là tình trạng {a}não chia đôi.',
  'Cả hai máy đều tuân thủ quy tắc mỗi ghế chỉ nhận một người, tiếc là chiếc ghế không tự chia đôi theo.'],
  'Each desk can pass its own uniqueness check', seat(960,485,m.nau)+b(1,desk(330,485,'East',m.lam)+mt(460,485,790,485,'Booked',m.lam,{c:50,dy:-65})+T(330,805,'Student A',{c:60,m:m.lam}))+b(2,desk(1590,485,'West',TIM)+mt(1460,485,1130,485,'Booked',TIM,{c:50,dy:-65})+T(1590,805,'Student B',{c:60,m:TIM})+md('a',T(960,825,'Split-brain',{c:68,m:m.do}))), 2);

them('doan1', 'Biển mới', [
  'Bạn trực vừa tắt máy cũ, nhưng người ca sau có thể bật lại.',
  'Để ngăn máy ấy nhận ghi, bạn đổi tên dịch vụ, khởi động lại ứng dụng hay giữ biện pháp cô lập đã kiểm chứng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn cách cuối, vì đổi biển chỉ đường chẳng đuổi được người đang đứng ở bàn cũ, còn mở lại ứng dụng vẫn có thể nối nhầm.'],
  'The old server can restart. What protects writes?', cau3(hoiH('power'),460,['Rename the service','Restart the app','Maintain verified isolation'],2,'tutor/nghi'), 3);

them('rao', 'Khoá cửa nhận đăng ký', [
  'Thư viện cần khoá cửa nhận đăng ký ở bàn đông từ bên ngoài, để người mở bàn sáng mai vẫn không nhận được khách.',
  '{1}Tước khả năng nhận ghi của máy cũ trước khi thăng cấp máy mới gọi là {a}dựng rào chắn.',
  '{2}Chẳng hạn, cô lập máy ở biên mạng hoặc thu hồi quyền dùng kho lưu trữ chung.',
  'Rồi thử lại khi máy bật lên xem rào còn giữ được không.'],
  'Fence the old primary before promotion', (()=>{const S=sodo();return S.nut('app',320,470,'App',{loai:'app',w:380,h:235,c:64})+S.nut('old',1570,470,'Old primary',{loai:'db',w:470,h:300,c:60,m:m.nau})+b(1,S.nut('lock',910,470,'Fence',{ic:'lock',m:m.do,w:380,h:255,c:64,mk:'a'})+S.day('app','lock')+bt('ban',1215,470,120,m.do))+b(2,T(960,785,'Block network access or revoke storage access',{c:60})+T(960,890,'Test again after restart',{c:52,m:m.luc}));})(), 3);

them('cong', 'Còn cửa nào mở', [
  'Mình từng chỉ nhìn lối chính rồi yên tâm, vì biển tên mới đã trỏ sang đúng chỗ.',
  '{1}Nhưng đổi tên trong DNS vẫn để nguyên những kết nối đang mở.',
  '{2}Bạn trực còn phải kiểm tra cả đường nối trực tiếp, việc chạy theo lịch và khả năng tự khởi động lại.',
  '{3}Nếu không được phép đặt trùng mà chưa chắc máy cũ đã bị chặn, mình {a}tạm ngừng nhận đặt và chỉ hiện lịch kèm giờ cập nhật.'],
  'Check every way back to the old primary', (()=>{const S=sodo(),old=S.nut('p',1500,490,'Old primary',{loai:'db',w:500,h:340,c:64,m:m.do});return old+['Open session','Direct client','Scheduled job'].map((t,i)=>b(i?2:1,S.nut('s'+i,425,300+i*190,t,{w:570,h:145,c:53,m:m.lam})+S.day('s'+i,'p',{o2:(i-1)*85,m:m.nau}))).join('')+b(3,banner(805,135,'lock','Isolation uncertain? Read only',m.do,{mk:'a',c:56}));})(), 3);

them('bam', 'Bắt đầu từ phía sinh viên', [
  'Lượt đặt đầu tiên vừa thất bại, bạn trực còn đang tìm nguyên nhân mà sinh viên đã phải chờ rồi.',
  '{1}Trong ví dụ này, lượt ghi đầu tiên lỗi đúng mười giờ, cả đội mất mười hai giây mới phát hiện.',
  '{2}Dựng rào thêm tám giây, cộng lại là {a}hai mươi giây trước khi bắt đầu thăng cấp.',
  'Nếu giờ mình mới bấm đồng hồ thì vừa tặng cho đội mình hai mươi giây miễn phí.'],
  'Start the clock at the first failed write', T(960,310,'10:00:00   ·   First failure',{c:68})+phan(150,425,1620,205,[['Detect   12 s',12,m.lam,1],['Fence   8 s',8,m.nau,2]],{c:64})+b(2,md('a',T(960,830,'12 + 8 = 20 s before promotion',{c:72,m:m.nau}))), 4);

them('het', 'Khi nào dừng', [
  'Đừng dừng đồng hồ khi công cụ vừa báo xong nhé.',
  '{1}Thăng cấp mất năm giây, {2}ứng dụng mất thêm mười giây nối lại, rồi {3}đặt thử mất hai giây nữa.',
  'Cộng cả hai mươi giây ban đầu nhé. Nếu từng bước nối tiếp nhau thì từ lỗi đầu tới lúc đặt thử thành công là {a}ba mươi bảy giây.',
  'Mình ghi cả lúc thao tác trọn vẹn đầu tiên thành công lẫn lúc nhóm kết nối chậm nhất rời máy cũ.'],
  'A five-second promotion can mean a 37-second outage', dongho(435,535,240,20/37,'20 s',m.nau,{p:'Already elapsed',c:85})+b(1,T(1220,320,'+ 5 s    Promote',{c:60}))+b(2,T(1220,460,'+ 10 s    Reconnect',{c:60}))+b(3,T(1220,600,'+ 2 s    Test booking',{c:60})+md('a',T(1220,820,'37 s total',{c:88,m:m.luc}))), 4);

them('lab', 'Đo trong lab', [
  'Giờ nhìn chiếc đồng hồ trong lab, bạn sẽ thấy nó được bấm muộn hơn hẳn.',
  '{1}Trong lab, mình dựng hai hệ thống PostgreSQL tạm, một máy chính và một bản sao.',
  'Mình đợi bản sao ghi nhận lượt đặt đầu rồi tắt hẳn máy chính.',
  '{2}Lúc này mới tính từ khi yêu cầu thăng cấp đến khi ghi được dòng tiếp theo.',
  '{3}Đồng hồ chỉ đếm giây nguyên, mà hai lần xem giờ lại rơi vào cùng một giây.',
  'Trừ ra thì kết quả bằng {a}không giây.'
],
  'The lab clock covers a smaller interval', truc(200,600,1500,[],{c:52})+b(1,bt('power-off',375,445,165,m.nau)+T(375,720,'Old server off',{c:54}))+b(2,bt('timer',945,445,165,m.lam)+T(945,720,'Promote',{c:54})+bt('pen',1560,445,165,m.luc)+T(1560,720,'First write',{c:54})+mt(945,270,1560,270))+b(3,md('a',T(1250,875,'0 s at whole-second resolution',{c:55,m:m.lam}))), 5);

them('doan2', 'Đếm dòng', [
  'Chỉ trong lab cách ly, bài thử cố ý bật lại máy cũ và để mỗi bên ghi thêm một dòng cùng mã.',
  'Đếm thấy mỗi bên hai dòng, bạn kết luận dữ liệu giống nhau, cần xem nội dung hay máy cũ đã an toàn?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Phải xem nội dung, vì đếm giấy xác nhận đâu cho biết tên người đang cầm giấy, mà máy cũ rõ ràng vẫn nhận ghi.'],
  'Both databases have two rows. What follows?', cau3(hoiH('files'),460,['The data matches','Compare the values','The old server is safe'],1,'coder/ngac'), 5);

them('dong', 'Đọc đúng mã', [
  'Mở hai sổ ra, dòng đầu của cả hai vẫn giống nhau như lúc chưa bàn giao.',
  '{1}Nhưng ở mã hai, bên trái ghi là cũ, {2}còn bên phải lại ghi là mới, cùng một mã mà hai kết quả khác nhau.',
  '{3}Cuối bài thử, máy cũ được tắt và cổng cũ ngừng trả lời.',
  'Điều đó chỉ chứng minh nó đã dừng {a}ngay lúc kiểm, chưa biết sáng mai mở bàn lên sẽ ra sao.'],
  'The same ID holds different values', [0,1].map(i=>{const x=170+i*900,col=i?m.luc:m.nau;return T(x+340,290,i?'New primary':'Old primary',{c:62,m:col})+o2(x,345,680,140,'1    original','',m.lam,{c:60})+b(i+1,o2(x,510,680,155,i?'2    new':'2    old','',col,{c:78}));}).join('')+b(3,banner(765,160,'power-off','Old port offline at check time only',m.nau,{mk:'a',c:58})), 5);

them('don', 'Chưa nghe trả lời', [
  'Ngoài lab, máy chính có thể hỏng trước khi bản sao bất đồng bộ kịp nhận lượt đặt cuối đã xác nhận.',
  '{1}Cũng có khi máy chính đã ghi xong thì mạng đứt, nên bạn chẳng nhận được câu trả lời.',
  '{2}Lúc ấy mình tra {a}mã thao tác và đối soát những lượt chưa rõ kết quả trước khi thu tiền hay xác nhận thêm ghế.',
  'Khoảng cách rất nhỏ tính bằng byte giữa hai máy cũng không cho mình biết chính xác ghế của bạn còn hay mất.'],
  'A lost reply leaves the booking uncertain', tt([['Student','user',m.nau],['App','monitor',m.lam],['Primary','database',m.luc]],[[1,2,'Reserve',0,{}],[2,3,'Write',0,{}],['ghi',3,'Committed',1,{}],[3,2,'Reply',1,{rot:true,m:m.do}],['ghi',2,'Check operation ID',2,{mk:'a',m:m.luc}]],{c:46}), 6);

them('thu', 'Đi thử như sinh viên', [
  'Vậy làm sao biết đã đến lúc nhận đặt phòng trở lại?',
  '{1}Từ mạng ứng dụng, dùng tài khoản đặt phòng kiểm máy đích đã ra khỏi phục hồi và cho phép ghi.',
  '{2}Trong môi trường thử, dùng mã mới ghi vào bảng thử riêng rồi {a}đọc lại qua ứng dụng.',
  '{3}Đồng thời thử riêng đường cũ, nếu vẫn ghi được thì giữ cửa đóng, dù bên mới vừa trả lời rất nhanh.'],
  'Test both the new route and the old one', hang([['database','New target','Recovery false, read-only off',m.lam],['search','Fresh reference','Write and read back',m.luc,'a'],['ban','Old route','Must reject writes',m.do]],{tu:1,c:60,cp:52}), 6);

them('cty', 'Ca diễn tập', [
  'Ở công ty, trước buổi diễn tập, cả đội ghi rõ ai duyệt đổi vai và ai xác minh bàn cũ đã khoá.',
  '{1}Bạn trực lưu từng lần thử kèm giờ và kết quả, kể cả lần đầu chờ mãi rồi hết hạn.',
  '{2}Lần sau thành công cũng đừng {a}xoá lần đầu, vì sinh viên đứng đầu hàng đâu được bấm lại từ đầu.',
  'Sau buổi tập, đội cùng kiểm nhóm kết nối nào còn giữ đường về máy cũ.'],
  'Keep every probe result, even a timeout', truc(220,595,1460,[[.15,'First probe'],[.8,'Next probe']],{c:54})+b(1,bt('timer-off',435,370,180,m.do)+T(435,535,'Timeout',{c:56,m:m.do}))+b(2,bt('check',1390,370,180,m.luc)+T(1390,535,'Success',{c:56,m:m.luc})+md('a',T(960,850,'Keep both timestamps and outcomes',{c:66,m:m.lam}))), 7);

them('kexau', 'Ai được đổi vai', [
  'Nếu người đi đăng ký cũng được quyền mở bàn nhận đăng ký, chẳng mấy chốc mình lại phải đi tìm thêm ghế.',
  '{1}Kẻ xấu chiếm tài khoản ứng dụng có quyền thăng cấp thì có thể tạo thêm một nơi ghi xung đột.',
  '{2}Mình chỉ cho đổi vai qua đường quản trị được phép, yêu cầu {a}bằng chứng cô lập và ghi lại quyết định.',
  'Rồi mình thử xem tài khoản ứng dụng có thể tự đổi vai hay đi vòng qua địa chỉ đã duyệt không.'],
  'Keep promotion out of application accounts', (()=>{const S=sodo();return S.nut('p',1520,545,'Promote',{ic:'pen',w:470,h:255,c:66,m:m.luc})+b(1,S.nut('u',370,360,'App account',{loai:'app',w:520,h:230,c:57})+mt(670,360,845,360)+tron('ban',975,360,90,m.do))+b(2,S.nut('a',370,760,'Admin',{ic:'lock',w:520,h:235,c:60,m:m.nau})+S.nut('v',960,760,'Proof',{ic:'shield-check',w:370,h:230,c:58,mk:'a',m:m.luc})+S.day('a','v')+S.day('v','p',{m:m.luc}));})(), 7);

them('pv', 'Máy cũ trở lại', [
  'Anh hỏi khó hơn nhé, máy cũ đã lên lại, em xử lý thế nào?',
  '{1}Em vẫn giữ máy đó cách ly, {a}bảo toàn lịch sử rồi so từng lệnh ghi khác nhau trước khi dựng lại thành bản sao.',
  'Em cũng kiểm xem có nhóm ứng dụng nào vừa nối về đó không.',
  '{2}Nếu cho máy cũ nhận ghi ngay thì hai máy có thể lại cùng giao chiếc ghế cạnh cửa sổ.'
],
  '“The old primary is back. Now what?”', pvH('lock','Stay isolated and compare histories','“Take writes again right away”',{c:53}), 8);

them('bt', 'Đến lượt bạn', [
  'Bạn thử khoanh trên trục thời gian những đoạn đồng hồ trong lab đã bỏ qua nhé.',
  'Rồi ở cụm tạm, bỏ lần bật lại nguy hiểm và thêm phép kiểm đường cũ trước khi thăng cấp, xem kết quả thay đổi thế nào.',
  'Cuối cùng viết cho LabFlow ai duyệt, cách cô lập và cách tra lượt đặt chưa rõ kết quả, rồi diễn tập bấm giờ bằng tài khoản thử.'],
  'Run a drill with a test account', viec('Measure the full interruption',['Mark the missing intervals','Skip restart and check the old route','Time a LabFlow booking drill'],'coder/viet'), 8);

them('tom', 'Chỉ một bàn nhận đăng ký', [
  'Trả chiếc ghế cạnh cửa sổ về đúng chỗ nhé.',
  '{1}Chỉ một bàn được nhận đăng ký, nên {2}rào bên cũ phải chịu được cả lần mở cửa hôm sau.',
  '{3}Bấm giờ từ lỗi đầu đến lúc đặt lại thành công, rồi {4}tra từng mã còn chưa rõ kết quả.',
  'Bây giờ nếu một nghìn tiến trình cùng nối lại, liệu máy mới có kịp nhận nổi lượt đặt đầu tiên không?'],
  'One seat needs one writer', tom4([['pen','One writer','One decision',m.lam,m.nenLam],['lock','Fence','Survive restart',m.nau,m.nenCam],['timer','Time it','From first error',m.cam,m.nenCam],['search','Reconcile','Check each ID',m.luc,m.nenLuc]],'coder/mung','Next: reconnecting').replaceAll('font-size="38"','font-size="44"'));
