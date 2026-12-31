import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 10.1 — Xe vẫn chạy. Số lấy từ: goc/vhl-10-1.vi.txt, bảng ngày 31/12/2026 và ví dụ tám tuần.
export const meta = {so:'10.1',slug:'10-01-vong-doi',web:'vhl-10-1-vong-doi',ten:'Vòng đời phần mềm: ngày hết hỗ trợ của Node, PostgreSQL, Ubuntu và Redis',en:'Software lifecycles: end-of-life dates for Node, PostgreSQL, Ubuntu and Redis',icon:'📅',moc:'Hạn hỗ trợ',sau:'10.2 · Nâng cấp PostgreSQL',chuong:CH[10],
 bar:[['car','Service plan'],['calendar','Dates'],['search','Sources'],['list','Inventory'],['calculator','Count back'],['calendar-check','Schedule'],['shield-check','Exceptions'],['flag','Your turn']],lienKet:[],
 hoi:['Máy đang chạy tốt, sao phải đổi?','Nhánh cũ có thể không còn nhận bản vá mới.','Tra đúng gói rồi trừ cả thời gian thử lại khỏi hạn.']};
const label=(x,y,t,color=m.xam,c=58)=>T(x,y,t,{m:color,c,giua:true});

them('on', 'Xe vẫn nổ máy', [
  '“Xe vẫn nổ máy mà anh?” Bạn phụ trách xe của trường vừa nghe xưởng báo gói bảo dưỡng đã hết hạn.',
  'Bạn ấy nhìn chiếc xe trước mặt rồi lật lại hợp đồng.',
  'Ở LabFlow, bạn trực cũng vừa phát hiện máy giữ lịch đặt phòng đã qua hạn hỗ trợ.',
  'Mình cùng xem phải tra ngày nào và tính lùi ra sao để kịp thay bản cũ nhé.'],
  bia('Still running.\nStill covered?', 'Software lifecycles and upgrade dates',bt('car',1450,355,270,m.lam)+nv('reviewer/doc',1450,945,405)));

them('doan1', 'Đến hạn thì sao', [
  'Đến nửa đêm, hạn hỗ trợ mà dự án công bố cho bản mình đang dùng kết thúc.',
  'Sáng ra máy sẽ tự tắt, dữ liệu đặt phòng biến mất, hay máy vẫn có thể chạy nhưng thiếu bản vá mới?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Bạn chọn ý cuối là đúng, vì ngày ấy ghi trong cam kết của bên bảo trì.',
  'Xưởng đâu có cử người đến tháo bánh xe lúc nửa đêm.'],
  'What changes when support ends?',cau3(hoiH('clock'),460,['The server shuts down','Bookings disappear','New patches may stop'],2,'translator/nghi'), 1);

them('han', 'Ba ngày khác nhau', [
  'Trên giấy tờ xe có ngày xuất xưởng, còn trong phần mềm ngày bản ấy ra mắt gọi là ngày phát hành.',
  '{1}Ở đầu kia là ngày hết hỗ trợ, hay {a}EOL, giống ngày hết gói bảo dưỡng.',
  '{2}Giữa hai mốc ấy, đội mình tự chọn hạn phải chuyển xong để còn kịp xử lý nếu thử lần đầu chưa ổn.'],
  'Set a team deadline before support ends',truc(170,580,1550,[[.11,'Release',m.lam],[.88,'',m.do]],{c:58})+bt('car',340,410,220,m.lam)+b(1,bt('calendar-x',1534,410,185,m.do)+md('a',label(1534,640,'EOL',m.do))+label(1534,790,'Support ends',m.do))+b(2,bt('flag',985,410,180,m.luc)+label(985,640,'Team deadline',m.luc)+mt(1040,770,1280,770,'Retry',m.cam,{dy:85,c:52})), 1);

them('pg', 'Lịch vẫn mở', [
  'Đặt tờ lịch ở ngày cuối năm hai nghìn không trăm hai mươi sáu để cùng đọc bảng của bài này nhé.',
  '{1}Theo bảng, PostgreSQL mười bốn hết hỗ trợ từ ngày mười hai tháng mười một.',
  '{2}Lấy ngày tra trừ ngày ấy, mình được {a}bốn mươi chín ngày quá hạn.',
  'Sinh viên vẫn xem được lịch, nhưng đội mình cần tập nâng trên bản phục hồi ngay từ bây giờ.'],
  'PostgreSQL 14 is already overdue',label(960,290,'Snapshot · 31 Dec 2026',m.lam)+truc(210,625,1490,[[.85,'31 Dec']],{c:56})+b(1,bt('calendar-x',460,465,165,m.do)+label(460,677,'12 Nov',m.do))+b(2,mt(1400,470,600,470,'49 days overdue',m.do,{mk:'a',dy:-65,c:60})+label(960,860,'Rehearse on a restored copy',m.luc)), 2);

them('doan2', 'Đời xe mới hơn', [
  'Đến lượt bộ nhớ đệm, nơi LabFlow giữ tạm những kết quả hay được hỏi.',
  'Theo bảng, nhánh Redis nào hết hỗ trợ muộn hơn, tám chấm sáu, tám chấm hai hay cả hai cùng hết hạn?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Nhánh tám chấm hai đấy, vì hạn của nó là tháng chín năm hai nghìn không trăm ba mươi.',
  'Nhánh tám chấm sáu mới hơn mà tính theo tờ lịch này thì đã hết hỗ trợ từ tháng mười một.'],
  'Which Redis branch loses support later?',cau3(hoiH('database'),460,['Redis 8.6','Redis 8.2','Same date'],1,'buddy/ngac'), 2);

them('redis', 'Hai dòng ngược nhau', [
  'Đến ngày chốt bảng, nhánh tám chấm sáu đã quá hạn hơn một tháng.',
  '{1}Còn nhánh tám chấm hai vẫn được hỗ trợ thêm hơn một nghìn ba trăm ngày.',
  '{2}Nếu cứ chọn số lớn nhất, mình có thể vừa nâng xong đã phải {a}lên lịch nâng tiếp.',
  'Đến xưởng lấy xe mà người ta giữ luôn để làm lượt sau thì hơi ngại.'],
  'Read the date beside each version',bang2(['Redis','Support ends','Days left'],[['8.6','25 Nov 2026','−36',m.do],['8.2','1 Sep 2030','1,340',m.luc]],{cao:480,c:62,chia:[.23,.45,.32]}).replaceAll('font-size="40"','font-size="48"')+b(1,label(960,770,'8.2 gets support for longer',m.luc))+b(2,md('a',label(960,885,'Check before upgrading',m.nau))), 2);

them('goi', 'Gói nào đang trả tiền', [
  'Nhưng ngày trên bảng của xưởng có đúng với gói bảo dưỡng mà trường đã mua không?',
  '{1}Ở Ubuntu, chữ LTS cho biết đây là nhánh được hỗ trợ dài hạn.',
  '{2}Mốc tháng năm trên hình dành cho {a}hỗ trợ tiêu chuẩn của nhánh hai mươi tư chấm không bốn trong bảng mẫu.',
  'Muốn tính cả thời gian bảo trì mở rộng, bạn phải kiểm tra xem máy của mình có thuộc gói đó không.'],
  'Ubuntu coverage depends on the plan',(()=>{const S=sodo();return S.nut('h',385,570,'Ubuntu',{loai:'app',w:470,h:320,c:68})+b(1,label(385,825,'24.04 LTS',m.lam))+b(2,S.nut('s',1430,385,'Standard',{ic:'calendar',w:660,h:200,c:58,m:m.luc,mk:'a'})+S.day('h','s',{m:m.luc})+label(1430,550,'31 May 2029',m.luc)+S.nut('e',1430,775,'Extended?',{ic:'file-text',w:660,h:200,c:58,m:m.nau})+S.day('h','e',{net:'14 10'}))})(), 3);

them('nguon', 'Ai nhận bảo trì', [
  'Bảng mình đang đọc chỉ ghi lại những gì tra được vào ngày chốt, mà lịch có thể đổi.',
  '{1}Bạn tìm đúng nhánh trên trang của dự án, ghi nguồn và ngày tra rồi đối chiếu với nơi cung cấp gói mình cài.',
  '{2}Nếu hai nơi ghi khác nhau, mình hỏi bên nào còn nhận vá cho {a}đúng gói đó.',
  'Trong lúc chờ trả lời, cứ ghi là cần xác minh, đừng mượn ngày của nhánh bên cạnh.'],
  'Check who actually supplies the fixes',tt([['Team','users',m.nau],['Project','calendar',m.lam],['Vendor','package',m.luc]],[[1,2,'Branch schedule',1],[2,1,'Published date',1,{tra:true}],[1,3,'Is this build covered?',2,{mk:'a'}],[3,1,'Check contract',2,{tra:true}]],{c:50}), 3);

them('kiem', 'Chiếc xe ít đi', [
  'Lúc rà xe, chiếc dễ bị bỏ sót nhất là chiếc nằm trong góc, mỗi tháng mới lăn bánh một lần.',
  '{1}Bạn xem tệp triển khai thấy đã ghi bản mới, rồi lần theo đường lấy báo cáo của sinh viên.',
  '{2}Hoá ra nó vẫn dẫn tới {a}máy cũ thường tắt.',
  'Vì vậy mình ghi phiên bản đọc được ở nơi thực sự phục vụ từng việc, kể cả việc chạy nền.'],
  'Follow reports all the way to the server',(()=>{const S=sodo();return S.nut('u',335,570,'Student',{loai:'user',w:390,h:320,c:58})+b(1,S.nut('a',1450,380,'New server',{loai:'app',w:530,h:290,c:56})+S.day('u','a',{t:'Bookings',c:48,dy:-100}))+b(2,S.nut('b',1450,775,'Old server',{loai:'db',w:530,h:300,c:56,m:m.do,mk:'a'})+S.day('u','b',{t:'Reports',c:48,dy:100,m:m.do}))})(), 4);

them('nhom', 'Chỉ xếp một lần', [
  'Khi đã có danh sách, mình lấy hạn trừ ngày tra, nên số âm là việc cần xem trước.',
  '{1}Trong bài thử, máy chạy Node hai mươi hai còn một trăm hai mươi ngày, vượt mốc chín mươi.',
  '{2}Mốc tiếp theo là {a}một trăm tám mươi ngày, nên mình xếp máy vào nhóm này rồi dừng.',
  'Nếu ghi tiếp vào nhóm cả năm, một chiếc xe sẽ được mời đi bảo dưỡng hai lần.'],
  'Use the first cutoff that fits',label(960,280,'31 Dec 2026 · Days left')+truc(220,600,1480,[[0,'0'],[90/365,'90'],[180/365,'180'],[1,'365']],{c:56})+b(1,label(705,400,'Node 22 · 120',m.lam)+ten(706,450,706,574,{m:m.lam}))+b(2,phan(220,730,1480,135,[['',90,m.nhat],['180d',90,m.luc,0,'a'],['',185,m.nhat]])), 4);

them('cho', 'Còn bao nhiêu ngày', [
  'Một nhóm có thể chứa nhiều việc, nên lúc đặt lịch mình vẫn cần số ngày chính xác của từng máy.',
  '{1}Cùng chạy ứng dụng nhưng nhánh hai mươi hai còn ít thời gian hơn hẳn {2}nhánh hai mươi tư.',
  '{3}Máy báo cáo nằm ở giữa với {a}hơn ba trăm ngày.',
  'Nếu các việc độc lập và cần công sức ngang nhau, bạn biết nên hẹn chiếc nào trước rồi đấy.'],
  'Compare remaining days on 31 Dec 2026',bieudo([['Node 22',120,'120',m.nau],['Node 24',486,'486',m.luc],['PostgreSQL 15',315,'315',m.lam,'a']],{c:56}), 4);

them('tuan', 'Đặt chỗ thử lại', [
  'Với chiếc xe cần làm trước, bạn phải đặt cả thời gian chạy thử sau khi sửa.',
  '{1}Đội phụ trách ứng dụng dự tính bốn tuần thử bản thay thế, {2}rồi hai tuần chạy trong môi trường gần giống nơi sinh viên đặt phòng.',
  '{3}Nếu phải làm lại, đội muốn có thêm hai tuần nữa.',
  'Cộng lại là {a}tám tuần, nhân bảy ra năm mươi sáu ngày cần chừa.'],
  'Leave room for a second attempt',label(960,310,'Node 22 · Weeks needed',m.lam,66)+phan(150,460,1620,180,[['Test · 4',4,m.lam,1],['Stage · 2',2,TIM,2],['Retry · 2',2,m.nau,3]])+b(3,md('a',label(960,815,'8 weeks × 7 = 56 days',m.luc,74))), 5);

them('lui', 'Đếm ngược từ tháng tư', [
  'Giờ mình khoanh hạn của Node hai mươi hai ở ngày cuối tháng tư năm hai nghìn không trăm hai mươi bảy.',
  '{1}Lùi năm mươi sáu ngày, ngón tay dừng ở {a}ngày năm tháng ba, muộn nhất là lúc ấy phải bắt đầu.',
  '{2}Nếu trường còn cấm đổi trong hai tuần đăng ký nằm giữa khoảng này, mình phải hẹn sớm hơn nữa.',
  'Sinh viên cần đặt được phòng ngay lúc đông nhất mà.'],
  'Count back from 30 April 2027',truc(200,610,1500,[[.86,'30 Apr',m.do]],{c:60})+bt('calendar-x',1490,400,185,m.do)+b(1,mt(1340,415,540,415,'56 days',m.lam,{dy:-80,c:68})+md('a',label(510,666,'5 Mar',m.lam,64)))+b(2,mt(520,825,190,825,'',m.nau)+label(1110,825,'Start earlier for a freeze',m.nau)), 5);

them('truoc', 'Việc có hạn xa', [
  'Có lúc chiếc xe hẹn sau lại cần làm trước một phần việc.',
  'Chẳng hạn máy báo cáo muốn nói chuyện với cơ sở dữ liệu mới thì cần thay thư viện kết nối.',
  '{1}Mà thư viện ấy chỉ chạy được khi mình đã đổi môi trường chạy chương trình.',
  '{2}Vì vậy ngày phải thử {a}môi trường mới bị kéo lên sớm, dù xem riêng hạn của nó thì còn lâu.'],
  'The driver can move a runtime upgrade forward',label(960,275,'Reports need a compatible driver')+tramB([['package','Runtime',m.lam,'a'],['plug','Driver',TIM],['database','Database',m.luc]],{buoc:i=>i<2?1:0,y:510,c:58})+b(2,mt(1550,850,350,850,'Plan backwards',m.nau,{dy:-65,c:50})), 6);

them('cty', 'Buổi rà đầu tháng', [
  'Đầu tháng ở công ty, người phụ trách từng dịch vụ mang danh sách máy đang chạy ra so với lịch chung.',
  '{1}Gặp máy đã quá hạn, người ấy kiểm tra còn ai nhận vá trong lúc chờ và chốt lịch thử với đội liên quan.',
  '{2}Máy trung gian bỏ không thì sao?',
  '{3}Nếu đã chứng minh {a}không còn lượt nào đi qua, đội có thể gỡ luôn, đỡ mất công nâng một máy chẳng ai dùng.'],
  'Check traffic before retiring an old proxy',tt([['Owner','user',m.lam],['Team','users',TIM],['Proxy','server',m.nau]],[[1,2,'Cover and test date',1],[1,3,'Still in use?',2],[3,1,'No traffic',3,{tra:true,mk:'a'}],['ghi',1,'Retire proxy',3,{m:m.luc}]]), 6);

them('kexau', 'Chiếc xe còn chìa', [
  'Xe đã rút khỏi danh sách mà vẫn để người khác lấy đi được thì chưa nghỉ hẳn.',
  '{1}Một kẻ có quyền dùng bản đóng gói cũ của nhóm phát triển vẫn có thể khởi chạy phần mềm đã hết hỗ trợ.',
  '{2}Mình thu hẹp quyền sử dụng rồi loại bỏ bản đóng gói không còn cần nữa.',
  '{3}Trường hợp xin giữ tạm phải có cách bảo vệ đã thử và {a}ngày xem lại.'],
  'An old development image can still run',label(485,290,'Live service',m.luc)+doimay(140,365,690,285,2,{m:m.luc})+b(1,label(1410,290,'Old image',m.do)+bt('package',1410,500,235,m.do))+b(2,bt('lock',1630,540,125,m.nau)+label(1410,715,'Access restricted',m.lam))+b(3,banner(810,130,'calendar-check','Review temporary exceptions',m.nau,{mk:'a'})), 7);

them('pv', 'Chọn đời mới nhất', [
  '“Em chọn bản mới nhất để thay cho cả đội máy chứ?”',
  '{1}Em sẽ xem {a}còn được vá bao lâu. Rồi em thử xem thư viện đang dùng có chạy cùng được không.',
  'Em còn phải chừa thời gian cho lần nâng kế tiếp nữa.',
  '{2}Nếu chỉ nhìn số phiên bản thì em dễ chọn nhầm nhánh Redis đã hết hỗ trợ.'],
  '“Would you always take the newest version?”',pvH('calendar','Check support and compatibility','“Pick the highest number”'), 8);

them('bt', 'Đổi ngày tra', [
  'Bạn thử dời ngày tra sang mùng một tháng hai năm hai nghìn không trăm hai mươi bảy rồi chạy lại nhé.',
  'Lúc ấy, dịch vụ nhận yêu cầu đặt phòng chạy Node hai mươi hai sẽ chuyển sang nhóm nào?',
  'Rồi bạn thêm một việc chạy nền dùng Redis tám chấm sáu và so dấu của số ngày với bộ nhớ đệm.',
  'Cuối cùng, bạn thử lập lịch cả năm cho LabFlow, ghi cả cách kiểm tra chiếc máy cuối cùng đã nghỉ thật.'],
  'Try a different lookup date',viec('Build a calendar for LabFlow',['Node 22 API on 1 Feb 2027','Compare Redis 8.6 with 8.2','Plan a year and prove retirement'],'coder/viet'), 8);

them('tom', 'Trả xe', [
  'Lần sau nghe tiếng xe nổ máy, {1}bạn vẫn biết phải mở hợp đồng xem hạn hỗ trợ.',
  '{2}Mình tra đúng gói đang chạy, {3}đếm lùi cả thời gian thử lại rồi {4}kiểm tra bản cũ cuối cùng đã nghỉ.',
  'Còn chiếc máy giữ lịch đặt phòng đang quá hạn thì sao?',
  'Bài sau mình sẽ nâng PostgreSQL và tìm cách để sinh viên phải chờ ít nhất có thể.'],
  'From a working engine to a working plan',tom4([['calendar','Coverage','Check dates',m.lam,m.nenLam],['package','Package','Verify builds',m.nau,m.nenCam],['timer','Start date','Allow retries',m.cam,m.nenCam],['check','Retire','Check last host',m.luc,m.nenLuc]],'coder/mung','Next: PostgreSQL').replaceAll('font-size="38"','font-size="44"'), 8);
