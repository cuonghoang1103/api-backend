import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 10.4 — Sơn lại sàn phòng sinh hoạt. Số lấy từ: goc/vhl-10-4.vi.txt, mẫu theo giờ, lab và kế hoạch ba mươi phút.
export const meta={so:'10.4',slug:'10-04-cua-so-bao-tri',web:'vhl-10-4-cua-so-bao-tri',ten:'Cửa sổ bảo trì và báo cho người dùng: chế độ chỉ đọc và trang bảo trì ở biên',en:'Maintenance windows and user communication: read-only mode and edge maintenance pages',icon:'🪧',moc:'Ngừng ghi',sau:'11.1 · Nguyên tắc chaos ở quy mô lớn',chuong:CH[10],
 bar:[['paint-roller','Wet paint'],['clock','Timing'],['message-circle','Notice'],['pause','Read only'],['search','Check status'],['globe','Edge page'],['shield-check','Reopen'],['flag','Your turn']],lienKet:[['Thiết kế API','cuongthai.com/courses/api-design','api']],
 hoi:['Đã chặn đặt mới thì sửa dữ liệu được chưa?','Còn phải đợi việc đã nhận hoàn tất.','Kiểm cả việc chạy nền, giao dịch và các máy khác trước khi đổi.']};
const say=(x,y,t,color=m.xam,c=54)=>T(x,y,t,{c,m:color,giua:true});
const floor=()=>hop(500,280,1000,560,{v:m.nau,n:'#fff5e8',day:10,r:10})+[1,2,3,4].map(i=>'<path d="M'+(500+200*i)+' 288 v544" stroke="#e3c9ae" stroke-width="5"/>').join('')+hop(470,430,65,260,{n:'#fff',r:0})+hop(1470,430,65,260,{n:'#fff',r:0});

them('on', 'Đã nhận hay chưa', [
  'Ba giờ sáng, một sinh viên vừa gửi đơn đặt phòng thì LabFlow báo đang bảo trì.',
  'Bạn ấy bấm lại, trong khi lượt đầu đã kịp giữ chỗ mà màn hình chưa báo.',
  'Bạn cùng nhóm chỉ muốn xem giờ thực hành cũng không vào được.',
  'Mình sẽ cùng bạn chọn lúc ngừng nhận đơn, giữ phần còn xem được và báo sao cho người đang chờ biết nên làm gì.'],
  bia('Did my\nbooking stick?', 'A maintenance window at LabFlow',bt('calendar-clock',1450,350,230,m.nau)+nv('buddy/lo',1450,945,405)));

them('san', 'Vết giày cuối cùng', [
  'Trong phòng sinh hoạt chung có tấm lịch treo trên tường, còn dưới chân là sàn gỗ sắp được sơn lại.',
  '{1}Bạn căng dây ở lối vào rồi nhấc con lăn lên, đúng lúc nghe có tiếng gọi từ bên trong.',
  '{2}Vẫn còn một người đang {a}đi ra cửa sau.',
  'Nếu lăn sơn ngay bây giờ thì nền nhà sẽ có đường chỉ dẫn ra cửa rất chi tiết, đầy đủ cả gót lẫn mũi.'],
  'Closing the entrance leaves people inside',floor()+say(275,350,'Entry')+say(1650,350,'Exit')+bt('paint-roller',820,415,155,m.nau)+b(1,bt('fence',505,560,180,m.do)+say(275,745,'Closed',m.do))+b(2,bt('footprints',1135,575,160,m.lam)+ten(1250,570,1660,570,{m:m.lam})+md('a',say(1110,745,'Still inside',m.lam))), 1);

them('kinh', 'Xem qua kính', [
  'Bạn đứng ngoài vẫn xem được lịch qua cửa kính mà chẳng phải giẫm lên sàn.',
  '{1}LabFlow cũng có thể cho xem lịch cũ trong lúc từ chối lượt đặt mới, gọi là chế độ {a}chỉ đọc.',
  '{2}Nếu lịch lấy từ bản lưu tạm, mình ghi rõ giờ cập nhật.',
  'Còn khi thay đổi khiến chương trình cũ hiểu sai cả lịch thì phải che kính, tạm dừng luôn phần xem.'],
  'Keep the timetable only while it is reliable',bt('eye',325,480,215,m.lam)+b(1,mt(510,475,1130,475,'Read only',m.luc,{mk:'a',dy:-85,c:62})+bt('calendar-days',1440,455,250,m.luc))+b(2,say(1440,655,'Last updated',m.luc)+banner(785,145,'eye-off','Suspend reads if the schedule is wrong',m.do)), 1);

them('gio', 'Giờ vắng nhất', [
  'Vậy lúc nào ít người cần vào phòng nhất để mình sơn sàn?',
  '{1}Trong mẫu giả định, từ hai giờ sáng có ba mươi mốt lượt, {2}đến ba giờ chỉ còn {a}mười chín, {3}rồi lại tăng lên.',
  'Nhưng nếu lần tập đã mất bảy mươi phút thì nguyên giờ vắng nhất cũng không đủ.',
  'Mình tính cả giờ bên cạnh, lượt tra trạng thái và những việc chạy theo lịch.',
  'Khoảng dành cho lần sửa ấy gọi là cửa sổ bảo trì.'],
  'The quietest hour may be too short',say(960,264,'Sample calls · 70 min needed')+cdung([['02:00',31,m.lam],['03:00',19,m.luc,'a'],['04:00',22,m.lam]],{tu:1,h:415,y:825,c:56,cn:60}), 2);

them('doan1', 'Hẹn nửa giờ', [
  'Với một việc khác, đội được dừng ba mươi phút, trong đó sửa mất mười tám phút và kiểm mất năm phút.',
  'Chừa sáu phút để quay về bản cũ và bốn phút đợi người cuối ra thì vừa đủ, dư một phút hay thiếu ba phút?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Thiếu ba phút nhé. Tính cả thời gian sửa, kiểm tra và phần dành để lùi bản, mình cần hai mươi chín phút.',
  'Cộng thêm bốn phút chờ là ba mươi ba phút.',
  'Mình cùng trải từng đoạn ra xem nhé.'],
  'Do 4 + 18 + 5 + 6 minutes fit into 30?',cau3(hoiH('timer'),460,['Exactly enough','1 minute spare','3 minutes short'],2,'coder/nghi'), 2);

them('tinh', 'Cộng cả thời gian đợi', [
  'Mười tám cộng năm cộng sáu bằng hai mươi chín phút, vừa kịp trước lúc mình hứa mở lại.',
  '{1}Bây giờ thêm bốn phút đợi ở đầu, cả kế hoạch dài {a}ba mươi ba phút.',
  '{2}Vạch đỏ là lúc sinh viên quay lại theo lời hẹn, mà đội mình có thể vẫn đang khôi phục bản cũ.',
  'Đội phải xin bắt đầu sớm hơn hoặc bớt việc, chứ không thể xoá phần lùi cho vừa hình.'],
  'The wait pushes recovery past the deadline',say(820,270,'18 + 5 + 6 = 29 min')+phan(150,350,1450,135,[['Change · 18',18,m.lam],['Test · 5',5,m.luc],['Undo · 6',6,TIM]])+b(1,phan(150,620,1650,135,[['4',4,m.nau],['Change · 18',18,m.lam],['Test · 5',5,m.luc],['',6,TIM]])+md('a',say(810,864,'Wait 4 min → 33 min total',m.nau,60)))+b(2,'<path d="M1650 295 V795" stroke="#c0392b" stroke-width="8" stroke-dasharray="14 10"/>'+say(1650,250,'30 min',m.do)), 2);

them('bao', 'Dán lịch trước', [
  'Khi đã thu gọn công việc cho vừa giờ, mình thử viết thông báo để dán ngoài cửa nhé.',
  '{1}Từ ba giờ đến ba giờ rưỡi sáng giờ địa phương, LabFlow dự kiến tạm ngừng nhận đặt phòng mới.',
  '{2}Bạn vẫn xem được lịch, còn nếu vừa gửi đơn thì vui lòng {a}kiểm tra lịch sử trước khi gửi lại.',
  'Bạn đọc đến đây đã biết có cần thức chờ hay cứ đi ngủ tiếp rồi đấy.'],
  'Tell students what they can still do',hop(220,250,1480,660,{n:m.nen,v:m.nau,day:7})+bt('calendar-clock',420,425,185,m.nau)+b(1,say(1060,375,'03:00 to 03:30 · Local time',m.nau,62)+say(1060,495,'New bookings paused',m.do))+b(2,say(960,660,'Timetable available',m.luc)+md('a',say(960,800,'Check booking history before retrying',m.lam,60))), 3);

them('doan2', 'Ai còn ở trong', [
  'Đến giờ căng dây, máy trong lab đã nhận một lượt ghi và đang làm dở.',
  'Khi mình bật chỉ đọc, lượt đó bị huỷ ngay, biến thành lượt đọc, hay vẫn có thể làm xong?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Nó vẫn có thể làm xong vì công tắc chỉ kiểm lúc nhận việc mới.',
  'Lệnh cũ đã đi qua cửa trước khi mình căng dây rồi.'],
  'What happens to the write already inside?',cau3(hoiH('fence'),460,['Cancelled immediately','Converted into a read','It can still finish'],2,'translator/ngac'), 4);

them('lab', 'Hai phía sợi dây', [
  'Mình giữ lượt đầu ở trong để bạn thấy rõ hai phía của sợi dây.',
  '{1}Bên ngoài, cả bốn lượt đọc trong lab đều qua được, còn {2}sáu lượt ghi mới đều bị từ chối.',
  '{3}Bên trong vẫn có {a}một lượt đang làm, nên mình chưa thể bắt đầu sửa dữ liệu.',
  'Trông cửa vào yên ắng thế thôi, đừng vội nhúng con lăn vào thùng sơn.'],
  'The lab still has one active write',say(470,285,'New requests')+say(1460,285,'Already inside')+'<path d="M960 340 V900" stroke="#b85a2b" stroke-width="10" stroke-dasharray="22 15"/>'+b(1,lo(160,390,650,135,4,4,m.luc)+say(485,580,'4 reads served',m.luc))+b(2,lo(160,675,650,135,6,6,m.do)+say(485,880,'6 writes refused',m.do))+b(3,bt('footprints',1425,555,210,m.lam)+md('a',say(1425,770,'1 active write',m.lam,64))), 4);

them('het', 'Lúc nào được sơn', [
  'Bây giờ mình cho lượt đầu đi tiếp, máy báo tạo thành công và chẳng còn lượt ghi nào đang chạy.',
  '{1}Ở hệ thống thật, đến lúc này mình còn phải kiểm tra xem cơ sở dữ liệu có giao dịch nào đang ghi không.',
  '{2}Trong lab, mình mở lại rồi gửi thêm một lượt, máy báo thành công lần nữa.',
  'Hai lượt thành công đưa {a}bộ đếm trong bộ nhớ lên hai, còn sáu lượt bị chặn thì không tính.'],
  'The lab counts successful writes in memory',
  tt([['Client','user',m.nau],['Lab server','server',m.lam]],[
    [2,1,'201 · Created',0,{tra:true}],['ghi',2,'0 active',0],
    [1,2,'New write after reopening',2],[2,1,'201 · Created',2,{tra:true}],
    ['ghi',2,'Count: 2',2,{m:m.luc,mk:'a'}]
  ],{c:48,cao:610})+b(1,say(960,895,'In production, check the database for active writes',m.nau,48)), 4);

them('cua', 'Cửa bên hông', [
  'Nhưng phòng sinh hoạt còn có lối bên hông mà thợ hay dùng để chuyển đồ.',
  '{1}Bạn làm mờ nút đặt trên trang thì ứng dụng điện thoại cũ vẫn gửi được yêu cầu.',
  '{2}Việc chạy nền và đối tác cũng có thể ghi mà chẳng cần nhìn thấy cái nút nào.',
  'Mình chặn ngay nơi dịch vụ nhận việc rồi kiểm {a}từng máy đã áp dụng cùng quyết định chưa.'],
  'Disabling a button leaves other entrances open',(()=>{const S=sodo();return S.nut('w',350,365,'Website',{ic:'monitor',w:420,h:225,c:54})+S.nut('g',1480,560,'Service',{loai:'app',w:520,h:355,c:60})+b(1,tron('x',535,275,45,m.do)+S.nut('p',350,745,'Phone',{ic:'smartphone',w:420,h:225,c:54,m:m.lam})+S.day('p','g',{m:m.lam,o2:85}))+b(2,S.nut('j',885,365,'Jobs',{ic:'clock',w:355,h:225,c:52,m:m.nau})+S.day('j','g',{m:m.nau,o2:-85})+md('a',say(1350,865,'Check every instance',m.do)))})(), 4);

them('api', 'Máy đọc thông báo nào', [
  'Sợi dây ngăn được người vào, nhưng ứng dụng điện thoại cần biết vì sao nó phải dừng.',
  '{1}Với lệnh mới bị chặn, dịch vụ trả mã tạm thời không phục vụ được và gợi ý {a}thử lại sau sáu mươi giây như trong lab.',
  '{2}Đó là lúc nên thử lại, còn giờ mở thật có thể khác.',
  'Nếu trả mã thành công kèm trang bảo trì, điện thoại có thể báo đã đặt được phòng.'],
  'Give the app an error it can recognise',bt('smartphone',300,555,285,m.lam)+b(1,term(590,265,1170,435,'Booking API',m.nau,['HTTP/1.1 503 Service Unavailable','«v#a:Retry-After: 60»','Cache-Control: no-store'],{c:54,cach:92}).replaceAll('font-size="40"','font-size="46"'))+b(2,say(1130,825,'Retry hint only · Check booking status',m.do,55)), 5);

them('ma', 'Tìm đơn trước', [
  'Quay lại bạn sinh viên lúc ba giờ, lượt đầu của bạn ấy có thể đã qua cửa rồi mới mất liên lạc.',
  '{1}Trong trường hợp này, mình đưa bạn ấy đến chỗ tra trạng thái theo {a}mã thao tác đã gửi.',
  '{2}Nếu lịch sử xác nhận có chỗ, bạn ấy dừng ở đó, khỏi gửi thêm.',
  'Lịch công khai dù ghi còn phòng cũng không trả lời được câu hỏi riêng của bạn ấy.'],
  'Look up an uncertain request before retrying',tt([['Student','user',m.lam],['Bookings','calendar',m.nau]],[[1,2,'Submit booking',0],[2,1,'Reply lost',0,{rot:true,m:m.do}],[1,2,'Look up operation ID',1,{mk:'a'}],[2,1,'Already booked',2,{tra:true,m:m.luc}],['ghi',1,'No retry',2]]), 5);

them('bien', 'Biển ngoài hiên', [
  'Có hôm phải che kín cửa kính để sửa cả phòng, vậy treo thông báo ở đâu?',
  '{1}Nếu đặt tờ giấy bên trong, người đến xem phải mở được cửa mới biết cửa đang đóng.',
  '{2}Mình treo biển ngoài hiên, tức là để nơi tiếp nhận yêu cầu ở ngoài cùng tự trả trang bảo trì.',
  'Nơi này gọi là {a}tầng biên, vẫn phải trả lời được khi máy gốc đã tắt.'],
  'Keep the notice outside the closed room',(()=>{const S=sodo();return S.nut('u',325,505,'Visitor',{loai:'user',w:380,h:310,c:56})+S.nut('o',1560,505,'Origin',{loai:'app',w:435,h:315,c:60})+b(1,tron('x',1750,375,48,m.do)+say(1560,765,'Offline',m.do))+b(2,S.nut('e',920,505,'Edge',{ic:'globe',w:395,h:285,c:60,m:m.luc,mk:'a'})+S.day('u','e',{hai:true,m:m.luc})+say(760,845,'Notice served independently',m.luc))})(), 6);

them('thu', 'Tắt hẳn máy gốc', [
  'Trước giờ hẹn, mình thử tắt máy gốc trong môi trường diễn tập rồi mở trang từ bên ngoài.',
  '{1}Nếu chỉ thấy một trang trắng vì thông báo vẫn phải nhờ máy gốc, mình sửa ngay lúc này.',
  '{2}Trang cần ghi rõ thao tác bị ảnh hưởng, khoảng giờ dự kiến và {a}nơi xem tin tiếp theo.',
  'Người đang chờ cần biết bao giờ quay lại, chứ đâu cần xem sơ đồ phòng máy.'],
  'Test the notice with the origin offline',bt('server-off',360,440,240,m.do)+say(360,640,'Origin off',m.do)+b(1,bt('file-x',960,440,205,m.do)+say(960,640,'Blank page',m.do))+b(2,bt('file-check',1550,440,205,m.luc)+say(1550,640,'Notice visible',m.luc)+banner(780,145,'message-circle','Impact · Expected times · Updates',m.lam,{mk:'a'})), 6);

them('cty', 'Sắp hết giờ hẹn', [
  'Đang đợi người cuối ra mà số việc còn lại mãi không giảm, bạn trực tìm xem việc nào đã chạy lâu nhất.',
  '{1}Đội cùng người có quyền quyết định quay về bản cũ bàn xem nên hoãn hay bớt việc.',
  '{2}Nếu cần kéo dài, đội báo giờ dự kiến mới {a}trước khi hết giờ đã hẹn.',
  'Đừng để sinh viên đến đúng giờ rồi phải đoán xem có ai còn ở trong ấy không.'],
  'Update the estimate before the promise expires',truc(200,580,1500,[[.08,'03:00'],[.9,'03:30',m.do]],{c:57})+bt('timer',320,395,160,m.nau)+b(1,bt('users',900,390,170,m.lam)+say(900,270,'Review the oldest job',m.lam))+b(2,bt('message-circle',1310,395,165,m.luc)+md('a',say(960,830,'Send the update before 03:30',m.luc,65))), 7);

them('kexau', 'Ai được căng dây', [
  'Nếu ai đi ngang cũng căng được sợi dây thì chỉ cần một người là cả phòng phải đứng ngoài.',
  '{1}Kẻ xấu bật được chế độ bảo trì cũng có thể làm mọi người mất dịch vụ.',
  '{2}Mình thử bằng tài khoản khách để chắc chắn {a}khách không đổi được chế độ.',
  'Người có quyền phải ghi lý do, và khi muốn kéo dài thì còn cần người xem xét.'],
  'Restrict the switch and review extensions',(()=>{const S=sodo();return S.nut('g',340,375,'Guest',{ic:'user',w:410,h:225,c:55})+S.nut('s',1450,565,'Maintenance',{ic:'lock',w:625,h:310,c:57,m:m.nau})+b(1,S.day('g','s',{m:m.do,net:'14 10',o2:-75}))+b(2,tron('x',825,430,65,m.do)+S.nut('a',340,770,'Operator',{ic:'shield-check',w:410,h:235,c:54,m:m.luc})+S.day('a','s',{m:m.luc,o2:75})+md('a',say(843,290,'Denied',m.do))+say(1320,865,'Log the reason',m.luc))})(), 7);

them('mo', 'Tháo biển cả hai nơi', [
  'Sơn đã khô, mình tháo dây rồi thử một lượt đặt trước khi báo mọi người vào lại.',
  '{1}Bạn mở trình duyệt mới thấy lịch, còn bạn vừa xem thông báo vẫn thấy tờ giấy cũ vì máy còn giữ bản lưu tạm.',
  '{2}Đội kiểm cả hai nơi và tầng biên rồi mới báo {a}phần nào đã hoạt động trở lại.',
  'Nếu hàng đợi vẫn còn việc, mình nói rõ để người dùng khỏi gửi thêm.'],
  'Check a fresh browser and a returning one',tt([['Fresh','monitor',m.lam],['Edge','globe',m.nau],['Returning','history',TIM]],[[1,2,'Open page',0],[2,1,'Schedule',1,{tra:true,m:m.luc}],['ghi',3,'Old notice?',1,{m:m.do}],[3,2,'Check again',2],[2,3,'Schedule',2,{tra:true,m:m.luc,mk:'a'}]]), 7);

them('dong', 'Đừng để cùng ùa vào', [
  'Lúc cửa mở, những người đã đợi sẵn có thể cùng bước vào một lúc.',
  '{1}Với hệ thống lớn, hàng nghìn máy cùng hẹn giờ thử lại sẽ dồn việc lên dịch vụ vừa mở lại.',
  '{2}Đội nhận lại từng đợt và theo dõi {a}hàng đợi có ngắn dần không trước khi tăng tiếp.',
  'Sơn thì khô rồi, nhưng mình cũng muốn giữ nguyên cái cửa.'],
  'Stagger retries and watch the queue',say(960,270,'Reopening · Same waiting crowd')+b(1,lo(150,390,1080,145,9,9,m.do)+mt(1270,465,1480,465,'',m.do)+bt('door-open',1630,460,155,m.do))+b(2,[0,1,2].map(i=>lo(150+i*385,650,305,145,3,3,m.luc)).join('')+mt(1270,720,1480,720,'',m.luc)+bt('door-open',1630,720,155,m.luc)+md('a',say(960,890,'Admit in waves · Watch queue length',m.luc))), 7);

them('pv', 'Công tắc có tác dụng không', [
  '“Em chứng minh chế độ chỉ đọc hoạt động thế nào?”',
  '{1}Em cho một lượt ghi chạy trước rồi bật chế độ chỉ đọc. Em kiểm lượt mới bị chặn mà lịch vẫn xem được.',
  'Sau đó em đợi {a}lượt đầu hoàn tất và kiểm cả việc nền lẫn giao dịch còn mở.',
  '{2}Nút đặt đã mờ thì em vẫn phải thử trên điện thoại. Ứng dụng cũ có thể còn gửi được đơn.'],
  '“How do you prove read-only mode works?”',pvH('fence','Refuse new writes and drain old ones','“The button is grey”'), 8);

them('bt', 'Tập đổi chế độ', [
  'Giờ bạn chạy bài thử rồi đếm riêng số lượt ghi thành công và số lượt bị từ chối nhé.',
  'Tiếp theo, bạn tăng số lượt ghi mới trong lúc bảo trì lên mười hai.',
  'Bạn đoán xem số nào sẽ đổi rồi đối chiếu với kết quả nhé.',
  'Cuối cùng, dùng số đo một tuần để chọn giờ cho LabFlow, viết thông báo trước và sau kèm cách kiểm người cuối đã ra.'],
  'Practise the switch before announcing a time',viec('Plan a LabFlow window',['Count successful and refused writes','Try 12 new writes during the pause','Pick a time and draft both notices'],'coder/viet'), 8);

them('tom', 'Nhìn lại sàn nhà', [
  'Trước khi sơn, {1}mình chọn khoảng đủ dài để còn kịp lùi và báo rõ giờ cho người dùng.',
  '{2}Căng dây rồi vẫn phải chờ người cuối ra, {3}còn lịch đáng tin thì cứ để xem qua kính.',
  '{4}Biển ngoài hiên phải đọc được cả khi phòng đóng và được gỡ khi mở lại.',
  'Sau bài kiểm tra chương này, nếu chủ động làm một phần hệ thống gặp lỗi, bạn sẽ dựa vào đâu để biết phải dừng?'],
  'Plan the wait as well as the work',tom4([['clock','Window','Allow rollback',m.nau,m.nenCam],['fence','Drain','Wait for writes',m.do,m.nenDo],['eye','Read','Reliable data',m.lam,m.nenLam],['globe','Edge','Check notices',m.luc,m.nenLuc]],'coder/mung','Next: chaos tests').replaceAll('font-size="38"','font-size="44"'), 8);
