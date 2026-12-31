import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 7.3 — Vòng tay theo ca. Số lấy từ: goc/vhl-7-3.vi.txt
export const meta = { so: '7.3', slug: '07-03-bi-mat', web: 'vhl-7-3-bi-mat', ten: 'Quản lý bí mật ở quy mô lớn: kho bí mật, thông tin đăng nhập ngắn hạn và xoay tự động', en: 'Secrets management at scale: vaults, short-lived credentials and automatic rotation', icon: '🎟️', moc: 'Gia hạn, đổi và thu hồi', sau: '7.4 · Quyền tối thiểu và kiểm toán', chuong: CH[7],
  bar: [["moon","Night shift"],["lock","Vault"],["timer","Renewal"],["search","Lab"],["refresh-cw","Rotation"],["ban","Revoke"],["shield","Scope"],["flag","Practice"]], lienKet: [],
  hoi: ["Quầy báo đổi xong, ai chưa đổi?","Kiểm phiên bản từng tiến trình đã nạp.","Thử cả việc chạy thưa và đối chiếu phía nhận."] };
const t=(x,y,s,col=m.xam,c=54)=>T(x,y,s,{c,m:col,giua:true});
const band=(x,y,s,col)=>hop(x-810,y-80,1620,160,{v:col,n:'#fffaf2',day:8,r:80})+[0,1,2].map(i=>'<circle cx="'+(x-730+i*55)+'" cy="'+y+'" r="16" fill="'+col+'"/>').join('')+t(x+60,y,s,col,57)+bt('watch',x+696,y,98,col);

them('on', 'Cuộc gọi nửa đêm', [
  'Đúng nửa đêm, bạn trực LabFlow gọi mình vì cả lô thư nhắc đặt phòng đang nằm chờ.',
  'Sáu giờ tối, hai đứa vừa thay thông tin đăng nhập rồi gửi thử thành công, còn cẩn thận chụp màn hình.',
  'Giờ nhìn lại, trên ảnh là chương trình mới chạy, còn chương trình lo ca đêm đã chạy từ sáng.',
  'Mình cùng lần ngược ca trực để thay đúng chỗ mà thư vẫn đi nhé.'],
  bia('The midnight\nbatch','The test email went through.',bt('moon',1450,335,200,TIM)+nv('coder/ngac',1450,945,420)));

them('vong', 'Nhìn xuống cổ tay', [
  'Hồi chiều ở hồ bơi, quầy phát vòng tay mới cho người đến nhận đồ.',
  '{1}Bạn đến sau đeo vòng mới nên lấy khăn được ngay.',
  '{2}Còn mình bơi từ sáng, ngẩng lên thấy biển đã đổi vòng, nhìn xuống tay thì {a}vòng cũ vẫn ở đấy.',
  'Hoá ra đọc thông báo rất chăm cũng chẳng làm cái vòng tự đổi màu.'],
  'New wristbands are still at the desk', band(960,300,'Desk · version 2',m.luc)+b(1,band(960,560,'New arrival · version 2',m.luc))+b(2,md('a',band(960,820,'Morning swimmer · version 1',m.do))), 1);

them('ai', 'Ai đang đeo vòng cũ', [
  'Ở LabFlow, chương trình chạy ngầm để nhận từng việc gửi thư được gọi là worker.',
  '{1}Chương trình khởi động lúc sáu giờ tối đã lấy bản hai.',
  '{2}Nhưng bạn nhìn đường dưới xem, chương trình chạy từ sáng vẫn giữ bản một trong bộ nhớ.',
  '{3}Dịch vụ gửi thư đã ngừng nhận bản một, nhưng đến {a}nửa đêm mình mới thấy cả lô thư bị kẹt.'],
  'The running job still holds version one', truc(250,380,1430,[[.08,'Morning'],[.55,'18:00'],[.94,'Midnight']],{c:48})+b(1,mt(1037,620,1620,620,'New worker · v2',m.luc,{c:50}))+b(2,mt(360,850,1620,850,'Running worker · v1 in memory',m.do,{c:52}))+b(3,md('a',tron('x',1705,850,62,m.do))), 1);

them('mat', 'Biển tên và vòng', [
  'Để nhờ bạn trực tìm lỗi, mình có thể nói tên quầy mà mình vừa tới.',
  '{1}Còn đưa luôn vòng tay thì bạn ấy có thể nhận đồ thay mình.',
  '{2}Tương tự, tên dịch vụ cho biết đi đâu, còn thứ cho phép hành động dưới danh nghĩa của chương trình gọi là {a}thông tin đăng nhập.',
  'Đừng gửi kèm thứ ấy trong phiếu nhờ hỗ trợ nhé.'],
  'A service name gives directions, not access', bt('signpost',420,420,225,m.lam)+t(420,645,'Mail service',m.lam)+b(1,bt('hand',1480,420,210,m.nau)+t(1480,645,'Can send mail',m.nau))+b(2,banner(770,140,'ban','Keep credentials out of support tickets',m.do,{mk:'a'})), 2);

them('kho', 'Quầy phát vòng', [
  'Thay vì để sẵn vòng ở mọi ngăn tủ, mình đến quầy phát vòng.',
  '{1}Nơi cất và cấp bí mật có kiểm soát ấy gọi là kho bí mật.',
  '{2}Chương trình gửi thư chứng minh mình là ai, rồi quầy đối chiếu công việc và cấp {a}đúng thứ cần dùng.',
  '{3}Cùng đến một quầy mà xin đọc bản sao lưu thì chương trình gửi thư phải bị từ chối.'],
  'The vault checks who is asking', (()=>{const S=sodo();return S.nut('w',350,540,'Mailer',{w:410,h:250,c:59,ic:'mail'})+b(1,S.nut('v',955,540,'Vault',{w:385,h:265,c:65,ic:'lock',m:TIM}))+b(2,S.day('w','v')+S.nut('m',1550,355,'Send mail',{w:495,h:235,c:55,ic:'check',m:m.luc,mk:'a'})+S.day('v','m'))+b(3,S.nut('b',1550,770,'No backups',{w:495,h:240,c:55,ic:'ban',m:m.do})+S.day('v','b',{m:m.do}))})(), 2);

them('dau', 'Lần đầu chưa có vòng', [
  'Nhưng chưa có vòng thì lần đầu đến quầy, bạn đưa gì ra?',
  'Nếu mình chép một mật khẩu dùng mãi vào mọi bản máy dựng sẵn thì lại phải giữ kín chính mật khẩu ấy.',
  '{1}Tốt hơn là để nơi chạy chương trình cấp danh tính cho nó.',
  '{2}Mình giới hạn nơi được nhận bằng chứng ấy rồi gắn quyền trong kho với {a}đúng việc gửi nhắc.'],
  'Where does the first identity come from?', tt([['Runtime','server'],['Worker','box'],['Vault','lock',TIM]],[[1,2,'Runtime identity',1],[2,3,'Proof for this vault',2],[3,2,'Reminder access',2,{tra:true,mk:'a'}]]), 2);

them('han', 'Còn bao lâu', [
  'Lần này quầy phát vòng dùng trong một giờ, hết giờ thì vòng nhặt được cũng hết tác dụng.',
  '{1}Đổi lại, chương trình phải chủ động xin gia hạn khi còn kịp xử lý lỗi.',
  '{2}Trong ví dụ, lấy sáu mươi phút trừ bốn mươi lăm phút đã dùng, mình còn {a}mười lăm phút để thử lại.',
  'Bạn trực cần biết ngay nếu lần xin đầu đã hỏng.'],
  'Renewal needs room for a retry', dongho(485,555,260,.75,'45 min',m.cam,{p:'Used',c:85})+b(1,t(1300,370,'Renew at minute 45',m.nau))+b(2,t(1300,540,'60 - 45',m.lam,83)+md('a',t(1300,720,'15 min left',m.luc,68))), 3);

them('doan1', 'Quầy đóng tạm', [
  'Đúng lúc xin gia hạn ở phút bốn mươi lăm, quầy nghỉ hai mươi phút.',
  'Vòng cũ dùng được liên tục, bị cắt ngay, hay có một khoảng hết hạn trước khi quầy trở lại?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Có khoảng trống, vì mình chỉ còn mười lăm phút mà phải đợi hai mươi phút.',
  'Quầy nghỉ không tự thu hồi vòng, cũng chẳng cộng thêm giờ cho mình.'],
  'The issuer goes offline for 20 minutes', cau3(hoiH('timer'),455,['Valid throughout','Revoked immediately','Expires before reopening'],2,'builder/nghi'), 3);

them('rai', 'Đừng cùng lên bờ', [
  'Quầy vừa mở mà cả hồ cùng lên bờ thì bạn phát vòng chắc chỉ muốn xuống bơi.',
  '{1}Một trăm chương trình cùng xin gia hạn thì quầy nhận ngay một trăm cuộc gọi.',
  '{2}Rải đều trong mười phút thì lấy một trăm chia mười, trung bình {a}mười lượt mỗi phút.',
  'Chọn khoảng rải đủ sớm để bạn đứng cuối vẫn còn thời gian thử lại nhé.'],
  'Spread renewals before the deadline', t(960,270,'100 workers · 10 minutes',m.lam)+b(1,luoi(180,360,460,[[100,m.do]])+t(410,905,'100 at once',m.do))+b(2,luoi(1200,360,460,Array.from({length:10},(_,i)=>[10,i%2?m.luc:m.lam]))+mt(710,555,1135,555,'Spread')+md('a',t(1430,905,'10/min average',m.luc))), 3);

them('quet', 'Chỉ tay vào dòng', [
  'Đến giờ kiểm xem có ai chép thông tin đăng nhập vào giấy bàn giao không, mình dùng ba dòng giả trong lab.',
  '{1}Bộ quét tìm đúng dấu hiệu đã hẹn và báo dòng thứ hai, nghĩa là {a}một dòng khớp thôi nhé.',
  '{2}Thay giá trị bằng tên để chương trình tra trong kho thì quét lại không thấy nữa.',
  'Máy chỉ biết mẫu đã dạy nên kết quả trống chưa đảm bảo sạch.'],
  'The scanner reports a line number', t(960,270,'Lab · 3 sample lines')+b(1,phan(155,395,1610,145,[['Mode',1,m.lam],['Line 2 · hit',1,m.do,0,'a'],['Status',1,m.lam]]))+b(2,phan(155,685,1610,145,[['Mode',1,m.lam],['Reference',1,m.luc],['Status',1,m.lam]])+t(960,912,'No matches for this pattern',m.luc)), 4);

them('thu', 'Hai thí nghiệm riêng', [
  'Vẫn với vòng giả, mình vặn đồng hồ trong lab tới {1}phút năm mươi chín thì còn dùng được, {2}sang phút sáu mươi thì hết hạn.',
  '{3}Bây giờ làm lại một tình huống riêng ở phút ba mươi, quầy chủ động huỷ quyền trên vòng cũ.',
  'Bạn thấy {a}vòng mới dùng được còn vòng cũ bị từ chối dù chưa đến hạn, đó là thu hồi sớm.'],
  'Expiry and revocation are different events', bang2(['Lab case','Old band','New band'],[['Minute 59','Valid','—',m.luc],['Minute 60','Expired','—',m.do],['Revoke at 30','Rejected','Valid',TIM,['a',2]]],{chia:[.43,.29,.28],c:60,tu:1}).replaceAll('font-size="40"','font-size="44"'), 4);

them('doi', 'Tìm người chưa lên bờ', [
  'Đổi vòng định kỳ thì mình muốn biết ai còn dưới nước trước khi ngừng nhận vòng cũ.',
  '{1}Trong ví dụ, bốn mươi chín chương trình đã báo bản hai, {2}riêng {a}một chương trình còn bản một.',
  'Mình tìm người phụ trách và xem lần cuối nó báo về. Việc chạy mỗi tuần một lần có thể im lặng suốt buổi đổi, đến ngày chạy mới hỏng.'],
  'One worker still reports version one', t(960,295,'Loaded versions · no secret values')+b(1,luoi(175,385,800,[[49,m.luc],[1,m.do]],{n:50})+t(1390,470,'49 on v2',m.luc,72))+b(2,md('a',t(1390,695,'1 on v1',m.do,72))+t(960,895,'Check weekly jobs separately',m.nau)), 5);

them('doan2', 'Thử vào đúng việc', [
  'Bạn vừa nạp bản mới cho chương trình cuối cùng, nó xem được trạng thái gửi thư rồi.',
  'Mình nên dừng kiểm, thử gửi tới địa chỉ giả bằng chính chương trình ấy hay chạy thử một chương trình mới?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình thử gửi từ đúng chương trình ấy, vì xem được kết quả chưa chắc đã có quyền gửi.',
  'Tấm ảnh đẹp lúc sáu giờ tối cũng chỉ cho thấy chương trình mới gửi được đấy thôi.'],
  'The new credential can read delivery status', cau3(hoiH('mail'),455,['Stop testing','Test sending on that worker','Try a new worker'],1,'tutor/nghi'), 5);

them('cty', 'Thay có người kiểm', [
  'Ở công ty, đội quản lý kho đặt hạn cho bản cũ nếu nơi cấp cho phép hai bản cùng chạy.',
  '{1}Nhóm vận hành tự động hoá việc đổi bằng cách cho chương trình nạp lại khi kho cấp bản mới.', 'Chương trình nào chưa hỗ trợ thì cần khởi động lại.',
  '{2}Bên gửi dùng địa chỉ giả không thể chuyển thư ra ngoài.',
  '{3}Mình kiểm {a}bên nhận đã chấp nhận bản mới từ từng nơi rồi mới cho bản cũ nghỉ.'],
  'Check acceptance at the receiving service', tt([['Vault','lock'],['Worker','box'],['Mail','mail']],[[1,2,'Load version 2',1],[2,3,'Isolated send test',2],[3,2,'Version 2 accepted',3,{tra:true,mk:'a'}],[2,1,'Ready to retire v1',3]]), 5);

them('lo', 'Có người nhặt vòng', [
  'Nhưng vừa phát vòng mới mà có người báo nhặt được vòng cũ ngoài cổng thì sao?',
  '{1}Khi thông tin đăng nhập đã lộ, mình ưu tiên {a}thu hồi sớm và cô lập việc bị ảnh hưởng, dù phải tạm dừng gửi thư.',
  '{2}Xoá bí mật khỏi bản mã nguồn mới nhất vẫn có thể sót bản trong lịch sử.',
  '{3}Mình giữ bằng chứng, kiểm phạm vi rồi khôi phục bằng bản thay thế.'],
  'A leak changes the order of operations', band(960,320,'Exposed band',m.do)+b(1,md('a',t(960,510,'Revoke and isolate',m.do,65)))+b(2,t(960,650,'History may still contain copies',m.nau))+b(3,banner(770,140,'shield-check','Assess exposure and recover with a replacement',m.luc)), 6);

them('cho', 'Giữ đúng mã việc', [
  'Trong lúc khôi phục, bạn trực hỏi có nên cứ bấm gửi lại đến khi được không.',
  '{1}Nếu lần nào cũng sinh việc mới, hàng chờ có thể đầy những lời nhắc giống nhau.',
  '{2}Mình giữ {a}mã việc ban đầu, giới hạn số lần thử và báo trước khi hết hạn.',
  'Khi nối lại được với quầy, chỉ chạy tiếp những việc còn chờ gửi thôi.'],
  'Retry the same job without multiplying it', (()=>{const S=sodo();return S.nut('j',365,560,'Reminder',{ic:'mail',w:485,h:260,c:60})+b(1,S.nut('q',1440,380,'Duplicate jobs',{ic:'copy',w:630,h:225,c:60,m:m.do,n:3})+S.day('j','q'))+b(2,S.nut('r',1440,770,'Same job ID',{ic:'refresh-cw',w:630,h:245,c:60,m:m.luc,mk:'a'})+S.day('j','r'))})(), 6);

them('kexau', 'Vòng tập và vòng thật', [
  'Còn một phép thử mình muốn làm trước khi giao ca.',
  '{1}Nếu vòng khu tập cũng nhận được đồ ở khu chính, ai chiếm chương trình thử có thể lấy dữ liệu thật ngoài nhiệm vụ.',
  '{2}Mình tách danh tính hai nơi và kiểm chương trình thử bị từ chối khi dùng {a}tên tham chiếu tới bí mật thật.',
  'Biết tên quầy đâu có nghĩa là được lấy đồ.'],
  'A test worker must stay out of production', tt([['Test job','flask-conical'],['Vault','lock'],['Live job','server']],[[1,2,'Live reference?',1],[2,1,'Production denied',2,{m:m.do,tra:true,mk:'a'}],[3,2,'Separate identity',2]]), 7);

them('pv', 'Quầy im tiếng', [
  '“Kho bí mật mất liên lạc rồi. Em xem gì trước?”',
  '{1}Em kiểm {a}thời gian còn lại và lần gia hạn gần nhất, sau đó báo sớm cho người trực.',
  'Nếu không xác thực được nữa, em dừng việc an toàn và giữ mã để chạy tiếp.',
  '{2}Nếu cứ thử đến sáng thì có khi vòng đã hết hạn từ lâu mà người trực vẫn chưa hay.'],
  '“What if the vault stops responding?”', pvH('clock','Time left and last renewal','“Keep retrying all night”'), 8);

them('bt', 'Vặn đồng hồ', [
  'Bạn vặn đồng hồ giả tới phút sáu mươi mốt trước khi thu hồi rồi ghi kết quả.',
  'Sau đó thử cho hai bản cùng tồn tại, đối chiếu từng bản ở phút ba mươi và phút sáu mươi.',
  'Cuối cùng, chọn việc nhắc lịch cùng việc xuất tệp định kỳ, ghi nơi lấy vòng, hạn dùng và phép thử chứng minh vòng cũ đã hết tác dụng.'],
  'Try a different handover in the lab', viec('Use dummy credentials',['Check minute 61 before revocation','Compare both at 30 and 60','Trace reminders and file exports'],'coder/viet'), 8);

them('tom', 'Giao ca không nhìn ảnh', [
  'Giao ca lần này mình nhìn xuống cổ tay từng người nhé.',
  '{1}Cấp đúng vòng theo danh tính, {2}xin gia hạn sớm và rải giờ để quầy còn kịp trả lời.',
  '{3}Đổi định kỳ thì kiểm từng bên dùng, còn {4}đã lộ thì thu hồi sớm.',
  'Khi chương trình đã chứng minh được mình là ai, mình cho phép nó làm gì trong cơ sở dữ liệu và ai kiểm lại được?'],
  'Check the wrist that still wears the old band', tom4([['user','Identity','Right job',m.lam,m.nenLam],['timer','Renew','Leave time',m.cam,m.nenCam],['check','Rotate','Test each job',m.luc,m.nenLuc],['ban','Leak','Revoke early',m.do,m.nenDo]],'coder/mung','What can it do?').replaceAll('font-size="38"','font-size="44"'), 8);
