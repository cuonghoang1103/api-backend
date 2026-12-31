import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 11.1 — Diễn tập chuyển tin. Số lấy từ: goc/vhl-11-1.vi.txt
export const meta = {so:'11.1',slug:'11-01-nguyen-tac',web:'vhl-11-1-nguyen-tac',ten:'Nguyên tắc chaos ở quy mô lớn: trạng thái ổn định, giả thuyết và bán kính ảnh hưởng',en:'Chaos principles at scale: steady state, hypotheses and blast radius',icon:'📻',moc:'Đếm ở đầu nhận',sau:'11.2 · Tiêm lỗi trong lab',chuong:CH[11],
 bar:[['radio','Drill'],['list-checks','Good reads'],['split','Control'],['users','Blast radius'],['timer','Stop rule'],['eye','Recheck'],['lock','Permissions'],['flag','Your turn']],lienKet:[],
 hoi:['Máy thay đã chạy, vậy là đạt chưa?','Sinh viên đã nhận đúng lịch kịp lúc chưa?','Đếm cả lượt hết hạn bên gọi và so với nhóm đối chứng.']};
const label=(x,y,t,mau=m.xam,c=58)=>T(x,y,t,{m:mau,c,giua:true});
const radio=(x,y,color)=>hop(x-75,y-90,150,200,{n:'#fff',v:color,day:10})+bt('radio',x,y-15,105,color)+'<path d="M'+(x-44)+' '+(y-90)+' v-72 m5 220 h78" stroke="'+color+'" stroke-width="13" stroke-linecap="round"/>';

them('on', 'Chờ tin', [
  'Tám giờ sáng thứ hai, mình cầm bộ đàm trong buổi diễn tập, nghe rõ từng chữ mà vẫn chạy nhầm sân.',
  'Bên kia vừa đọc xong địa điểm tập kết của buổi trước.',
  'Bạn phụ trách âm thanh hỏi mình có nghe rõ không, mình bảo rõ đến mức chạy luôn rồi.',
  'Cùng xem cách thử LabFlow để biết sinh viên có nhận đúng lịch kịp lúc và khi nào mình phải dừng nhé.'],
  bia('Did the message\nget through?','Chaos engineering at scale',radio(1460,355,m.cam)+nv('buddy/lo',1460,945,415)));

them('san', 'Bấm giờ ở đâu', [
  'Chuyển sang máy phát dự phòng rất nhanh thì đội truyền tin có thể vui rồi.',
  '{1}Còn bạn ở đầu nhận phải chờ nghe hết địa điểm mới biết đường đi.',
  '{2}Ở LabFlow, máy dự phòng đã nhận việc tra lịch phòng. Nhưng danh sách còn đang tải thì mình {a}chưa dừng đồng hồ.',
  'Đến khi hiện ra, phòng cuối có khi đã thuộc về bạn khác.'],
  'Time the message all the way to the receiver',
  radio(290,500,m.lam)+label(290,715,'Spare ready')+b(1,mt(420,490,1450,490,'Meeting point',m.nau,{c:60,dy:-75})+radio(1600,500,m.luc)+label(1600,715,'Message heard'))+b(2,bt('timer',960,655,170,m.cam)+md('a',label(960,875,'Keep timing until the room list arrives',m.nau))), 1);

them('nen', 'Chọn buổi để so', [
  'Muốn biết mình đợi có lâu hơn thường lệ không, bạn lấy buổi nào ra so?',
  '{1}Tối chủ nhật, có khi cả nhóm chỉ còn mình bạn thức để xem lịch.',
  '{2}Mình chọn những sáng mở lịch có lượng người và loại yêu cầu gần giống nhau.',
  'Khoảng kết quả thường thấy trong những buổi ấy gọi là {a}trạng thái ổn định, vẫn có hôm nhanh hôm chậm.'],
  'Compare wait times on similar booking mornings',
  label(960,275,'Who is checking the schedule?')+b(1,bt('moon',400,470,180,m.nhat)+bt('user',400,675,120,m.nhat)+label(400,855,'Quiet Sunday',m.nhat))+b(2,[1080,1510].map(x=>bt('sun',x,470,180,m.cam)+bt('users',x,675,140,m.lam)).join('')+md('a',label(1295,855,'Similar Mondays',m.luc))), 1);

them('dem', 'Đếm cả lượt chờ', [
  'Ở đầu nhận mình ghi một dấu cho mỗi lần hỏi, kể cả lần bên kia im lặng.',
  '{1}Với LabFlow, dấu xanh nghĩa là đúng danh sách và về trong hai trăm phần nghìn giây.',
  '{2}Ví dụ có chín mươi tám dấu xanh trong một trăm lượt, mình chia rồi nhân một trăm, được {a}chín mươi tám phần trăm.',
  'Tỷ lệ này là chỉ số mức dịch vụ, viết tắt là SLI.'],
  'Every request counts, even without a reply',
  luoi(135,270,620,[])+b(1,luoi(135,270,620,[[98,m.luc],[2,m.do]])+label(1280,380,'Correct within 200 ms',m.luc))+b(2,label(1280,585,'98 / 100 × 100',m.lam,78)+md('a',label(1280,790,'98% good',m.luc,86))), 2);

them('doan1', 'Chờ mạng', [
  'Máy đọc đang đợi mạng, bộ xử lý lại khá nhàn, còn nhiều sinh viên chờ đến hết hạn.',
  'Bạn quyết định dừng theo mức bận của bộ xử lý, tỷ lệ lượt tốt hay thời gian khởi động máy?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn tỷ lệ lượt tốt vì chờ mạng cũng làm sinh viên lỡ phòng.',
  'Máy có thể khởi động nhanh rồi ngồi chờ cùng bạn.'],
  'Which signal should stop the experiment?',
  cau3(hoiH('gauge'),460,['CPU usage','Fraction of good reads','Startup time'],1,'reviewer/nghi'), 2);

them('cap', 'Hai đội nhận tin', [
  'Quay lại sân tập, mình cho hai đội nhận cùng một bản tin, chỉ giữ tin của đội thử lại một lúc.',
  '{1}Đội nhận như thường giúp mình có cái để so, gọi là nhóm đối chứng.',
  '{2}Với cùng dữ liệu và cùng loại yêu cầu, mình chỉ làm chậm {a}đường đọc của nhóm thử.',
  'Cách chủ động tạo trục trặc sát thực tế để kiểm một dự đoán như vậy gọi là thử nghiệm chaos.'],
  'Only the test route gets a delay',
  (()=>{const S=sodo();return S.nut('d',340,575,'Same data',{loai:'db',w:410,h:250,c:52})+b(1,S.nut('c',1530,380,'Control',{w:450,h:235,ic:'users',c:60,m:m.luc})+S.day('d','c',{t:'Direct',c:52,m:m.luc}))+b(2,S.nut('t',1530,775,'Test',{w:450,h:235,ic:'users',c:60,m:m.cam})+S.day('d','t',{t:'Added delay',c:52,m:m.cam,mk:'a'}))})(), 3);

them('gia', 'Ghi trước khi đo', [
  'Giờ bạn viết dự đoán ra giấy rồi đưa mình giữ hộ, để lát nữa khỏi tiện tay sửa.',
  '{1}Dù một máy đọc chậm đi, cứ mỗi trăm lượt thì nhóm đối chứng vẫn có ít nhất chín mươi lăm lượt tốt.',
  '{2}Nhóm thử cũng phải đạt {a}từng ấy trong mỗi lô của mình.',
  'Đây là giả thuyết vì chỉ cần một nhóm xuống dưới mức ấy là số đo bác được ngay.'],
  'Both groups must meet the target separately',
  label(960,285,'Prediction with one slow reader')+b(1,muc(190,455,1540,'Control',.95,'≥ 95 / 100',{c:56,h:100,m:m.luc}))+b(2,muc(190,760,1540,'Test',.95,'≥ 95 / 100',{c:56,h:100,m:m.cam,mk:'a'})), 3);

them('doan2', 'Cùng xuống', [
  'Cả hai nhóm cùng xuống chín mươi lượt tốt khi kho dữ liệu chung đang bận.',
  'Bạn kết luận độ trễ vô hại, quy hết cho độ trễ, hay dừng để tìm nguyên nhân?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình dừng vì cả hai đều hụt mức đã hứa.',
  'Hai con số bằng nhau chưa tách được ảnh hưởng của kho chung, nên cũng chưa thể bảo thêm trễ chẳng sao.'],
  'Both groups drop to 90. What do we know?',
  cau3(hoiH('database'),460,['The delay is harmless','The delay explains everything','Stop and investigate'],2,'researcher/ngac'), 3);

them('chung', 'Kênh dùng chung', [
  'Ngoài kho dữ liệu còn có gì dùng chung nữa nhỉ? Bạn nhớ hai đội dùng bộ đàm chứ?',
  '{1}Nếu cùng dùng một kênh, một đội cứ giữ nút nói thì đội kia hết đường báo tin.',
  '{2}Tương tự, lượt xem lịch chờ lâu có thể giữ hết {a}kết nối dùng chung khiến lượt đặt phòng cũng phải đợi.',
  'Phạm vi có thể bị vạ lây gọi là bán kính ảnh hưởng.'],
  'A slow reader can block bookings too',
  (()=>{const S=sodo();return radio(260,380,m.cam)+b(1,mt(400,370,1450,370,'Channel held open',m.do,{c:54,dy:-60})+radio(1600,380,m.do))+b(2,S.nut('r',315,765,'Lookup',{ic:'list',w:370,h:225,c:52})+S.nut('p',960,765,'Shared pool',{ic:'link',w:495,h:225,c:54,m:m.do,mk:'a'})+S.nut('w',1600,765,'Booking',{ic:'hourglass',w:385,h:225,c:52})+S.day('r','p',{m:m.do})+S.day('w','p',{net:'12 10',m:m.cam}))})(), 4);

them('tran', 'Trong lúc chờ dừng', [
  'Mỗi giây có mười lượt đọc mới, mà sau ba mươi giây mình mới phát hiện vấn đề.',
  '{1}Mười nhân ba mươi là ba trăm lượt đã vào trong lúc chờ đo.',
  '{2}Gỡ trễ mất thêm năm giây, tức thêm năm mươi lượt nữa.',
  '{3}Vậy có tới {a}ba trăm năm mươi lượt mới có thể bị ảnh hưởng, chưa tính ai đã chờ từ trước.'],
  'How many more reads can arrive before rollback?',
  label(960,270,'10 reads per second')+phan(155,405,1610,150,[['Detection · 30 s',300,m.lam,1],['5 s',50,m.cam,2]])+b(1,label(530,670,'10 × 30 = 300',m.lam))+b(2,label(1390,670,'Undo · 10 × 5 = 50',m.nau))+b(3,md('a',label(960,855,'300 + 50 = 350 new reads',m.do,72))), 4);

them('tach', 'Sân tập riêng', [
  'Giờ bạn thử tính lại nhé. Nếu số lượt đọc mỗi giây tăng gấp mười thì trong cùng quãng chờ, số lượt mới cũng tăng gấp mười.',
  '{1}Mình giới hạn cả thời gian lẫn số lượt và xem kết quả riêng từng cơ sở để nhóm nhỏ khỏi bị che khuất.',
  '{2}Buổi đầu chỉ dùng tài khoản giả với dữ liệu riêng trong lab.',
  'Mình chặn {a}mọi đường từ chương trình thử sang nơi đặt phòng thật.'],
  'Keep the first drill off the live service',
  vung(120,260,1010,620,'Lab',m.lam,{c:50})+bt('users',355,535,170,m.lam)+bt('database',865,535,170,m.lam)+b(1,label(625,760,'Time cap + request cap',m.nau))+b(2,mt(475,535,740,535,'Test only',m.lam)+bt('ban',1275,535,170,m.do)+bt('server',1600,535,195,m.luc)+md('a',label(1560,760,'Live bookings',m.do,50))), 4);

them('tre', 'Ai bị muộn', [
  'Trong lab này danh sách đã đúng sẵn, nên mình chỉ bấm giờ trên dữ liệu mô phỏng.',
  '{1}Ban đầu lượt nào cũng mất tám mươi phần nghìn giây.',
  '{2}Mỗi vòng, số lượt chậm tăng thêm hai. Mỗi lượt chậm phải đợi thêm một trăm năm mươi phần nghìn giây.',
  '{3}Cộng vào thành {a}hai trăm ba mươi, thế là mấy lượt ấy trễ hẹn dù bản tin vẫn đến nơi.'],
  'A delayed read misses the lab deadline',
  bieudo([['Normal',80,'80 ms',m.lam],['Extra wait',150,'150 ms',m.cam],['Delayed',230,'230 ms',m.do,'a']],{x:505,w:1000,y:320,cao:610,c:52})+label(960,255,'Deadline · 200 ms',m.nau), 5);

them('dung', 'Vòng nào dừng', [
  'Mỗi vòng tượng trưng cho một phút và bên đối chứng luôn đủ một trăm lượt tốt.',
  '{1}Trong lần chạy mô phỏng, nhóm thử bắt đầu với chín mươi tám, {2}rồi còn chín mươi sáu.',
  '{3}Đến phút thứ ba chỉ còn {a}chín mươi bốn, nên chương trình dừng ngay.',
  'Mình vẫn còn thời gian thử, nhưng đâu có giải thưởng cho đội chịu chờ lâu nhất.'],
  'The first batch below 95 stops the drill',
  label(960,265,'Control · 100 good reads every minute',m.luc,50)+[98,96,94].map((v,i)=>{const x=410+i*550;return label(x,885,'Minute '+(i+1),m.xam,50)+b(i+1,luoi(x-192,345,384,[[v,m.lam],[100-v,m.do]])+(i===2?s=>md('a',s):s=>s)(label(x,795,v+(i===2?' · STOP':''),i===2?m.do:m.lam,56)))}).join(''), 5);

them('lai', 'Sau khi gỡ', [
  'Chương trình dừng tạo trễ rồi, bạn bên sân kia vẫn có thể đang đợi tin cũ.',
  '{1}Mình kiểm xem dấu bật trễ đã mất chưa, rồi đo một lô mới, trong mô phỏng được {a}một trăm lượt tốt.',
  '{2}Khi thử với dịch vụ, mình còn xem yêu cầu cũ nhất đã chờ bao lâu.',
  'Số liệu đặt sẵn chỉ giúp kiểm cách dừng và gỡ, chưa cho biết LabFlow chịu được tới đâu.'],
  'Check a fresh batch after removing the delay',
  tt([['Monitor','eye'],['Lab','flask-conical',m.cam]],[ [1,2,'Remove delay',1],[2,1,'Rule gone',1,{tra:true}],[2,1,'100 / 100 on recheck',1,{tra:true,mk:'a'}],[1,2,'Oldest pending request?',2]],{c:52}), 6);

them('vang', 'Không có tin', [
  'Còn nếu đến giờ báo mà cả sân im phăng phắc thì sao?',
  '{1}Mình xem lần cuối nhận số đo là lúc nào và có bao nhiêu lượt gọi.',
  'Không có lượt nào thì chẳng có gì để chia, dù màn hình vẫn giữ màu xanh từ sáng.',
  '{2}Theo kế hoạch thử, cứ {a}thiếu mẫu đúng hẹn là tự gỡ trễ, vì chờ thêm chỉ khiến nhiều lượt gặp rủi ro.'],
  'A blank report is a reason to stop',
  truc(240,590,1410,[[.1,'Last sample'],[.55,'Report due'],[.94,'Undo']],{c:48})+b(1,bt('circle-check',381,410,170,m.luc)+bt('circle-help',1016,410,170,m.cam))+b(2,bt('undo',1565,410,170,m.do)+md('a',label(960,835,'Missing sample · remove delay',m.do,66))), 6);

them('cty', 'Ai cầm còi', [
  'Ở công ty, người trực đặt phòng đứng tên phiếu thử và cùng đội duyệt phạm vi trước buổi tập.',
  '{1}Bạn ấy thử dừng qua {a}một đường riêng, rồi cố tình bỏ một lần báo để xem có tự gỡ không.',
  '{2}Nếu cả bộ điều khiển cũng ngừng chạy, quy tắc gây trễ phải tự hết hạn khi không được gia hạn.',
  'Chưa kiểm được việc ấy thì mình cứ ở lại lab.'],
  'The owner needs an independent stop switch',
  bt('user',310,460,210,m.lam)+label(310,665,'On call')+bt('timer',1570,460,210,m.cam)+label(1570,665,'Delay rule')+b(1,mt(470,460,1410,460,'Independent stop',m.luc,{mk:'a',c:58,dy:-85}))+b(2,banner(770,145,'timer-off','No renewal? The rule expires.',m.nau,{c:60})), 7);

them('kexau', 'Giữ nút nói', [
  'Bạn nhớ người giữ nút nói làm cả đội mất lượt chứ?',
  '{1}Kẻ xấu có quyền gia hạn có thể cứ kéo dài độ trễ khiến sinh viên lỡ giờ đặt phòng.',
  '{2}Mình giới hạn đích, đặt hạn, ghi nhật ký và chỉ cấp quyền cho vai chuyên trách.',
  '{3}Rồi mình dùng tài khoản thử mang quyền ứng dụng thường để kiểm xem cả tạo mới lẫn gia hạn có đều {a}bị từ chối không.'],
  'Who can prolong the delay?',
  hang([['timer','Repeated renewals','Students miss out',m.do],['lock','Dedicated role','Fixed target, expiry, log',m.lam],['ban','App account','Create and renew denied',m.luc,'a']],{tu:1,c:56,cp:49}), 7);

them('pv', 'Phỏng vấn', [
  'Anh hỏi nhé, em biết lần thử vừa rồi có ích bằng cách nào?',
  '{1}Em đưa anh xem dự đoán đã ghi và {a}kết quả từng nhóm trước và sau khi gỡ trễ.',
  'Nếu chỉ nhóm thử hụt rồi hồi lại, em sẽ đổi vai hai nhóm để xem có phải đường ấy vốn nhận việc khó hơn.',
  '{2}Còn trả lời em đã làm chậm được một máy thì anh vẫn chưa biết sinh viên gặp chuyện gì.'],
  '“What did the experiment teach you?”',
  pvH('split','Compare both groups after cleanup.','“I slowed a reader down.”'), 8);

them('bt', 'Bạn cầm bộ đàm', [
  'Đến lượt bạn cầm bộ đàm, thử nâng ngưỡng lên chín mươi bảy rồi ghi lô nào khiến chương trình dừng.',
  'Sau đó đổi thành chín mươi bốn, để ý lúc số lượt tốt vừa bằng ngưỡng thì chuyện gì xảy ra.',
  'Cuối cùng chọn một lượt đọc của LabFlow và viết phiếu thử cho bạn trực khác làm theo.',
  'Bạn ấy có tìm được đường dừng khi mất liên lạc không?'],
  'Write your own stop rule',
  viec('Take charge of the drill',['Try 97 and record the stop','Try 94 and watch equality','Plan one isolated LabFlow read'],'coder/viet'), 8);

them('tom', 'Trở lại sân tập', [
  'Lần này ra sân, {1}mình đếm tin đúng và kịp ở đầu nhận, {2}rồi ghi mức cả hai đội phải đạt trước khi thử.',
  '{3}Mình khoanh cả những chỗ dùng chung và {4}chuẩn bị cách dừng độc lập rồi đo lại.',
  'Còn nếu bên kia đã trả lời mà mình vẫn chưa nghe thấy thì sao?',
  'Bài sau mình thử giữ câu trả lời rồi cắt kết nối, xem lúc nào gửi lại dễ đặt trùng phòng.'],
  'Count the messages that arrive in time',
  tom4([['radio','Receiver','Correct and timely',m.lam,m.nenLam],['split','Hypothesis','Both groups',m.luc,m.nenLuc],['users','Blast radius','Shared resources',m.cam,m.nenCam],['undo','Stop','Undo and recheck',m.do,m.nenDo]],'coder/mung','Next: lab faults').replaceAll('font-size="38"','font-size="44"'), 8);
