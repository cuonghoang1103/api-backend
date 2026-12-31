import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 8.4 — Xe chở hồ sơ đi nhầm nơi. Số lấy từ: goc/vhl-8-4.vi.txt, đồng hồ diễn tập, sổ gửi và lab SQLite.
export const meta={so:'8.4',slug:'08-04-lo-du-lieu',web:'vhl-8-4-lo-du-lieu',ten:'Khi lộ dữ liệu: 24 giờ đầu của người vận hành, song song với quy trình sự cố',en:'When data leaks: the operator’s first 24 hours, alongside the incident process',icon:'🚚',moc:'Ngày đầu',sau:'9.1 · Bốn tín hiệu vàng, USE và RED',chuong:CH[8],
 bar:[['truck','Dispatch'],['pause','Contain'],['archive','Evidence'],['key-round','Access'],['calculator','Count'],['clock','Notify'],['play','Recovery'],['flag','Handover']],lienKet:[],
 hoi:['Lịch xuất đã tắt, sao còn lượt gửi mới?','Xe nhận lệnh trước đó vẫn có thể đang chạy.','Kiểm cả hàng chờ, bên gửi và đầu nhận trước khi kết luận đã chặn được.']};
const caption=(x,y,t,color=m.xam,c=58)=>T(x,y,t,{c,m:color,giua:true});
const crate=(x,y,id,color)=>hop(x-160,y-105,320,210,{n:m.nen,v:color,day:7,r:16})+hop(x-38,y-100,76,58,{n:color,r:2})+caption(x,y+30,id,color,58);
const road=(y)=>'<path data-hinh="1" d="M130 '+y+' H1790" stroke="'+m.nhat+'" stroke-width="8" stroke-dasharray="40 24"/>';

them('on', 'Còn năm phút', [
  'Chín giờ mười, bác bảo vệ gọi với theo mình, xe chở hồ sơ đặt phòng vừa giao nhầm khu nhà rồi.',
  'Mình quay lại thì xe chuyến sau đã đỗ ngay trước chốt, năm phút nữa là đi.',
  'Trong buổi diễn tập của LabFlow, chính việc xuất dữ liệu tự động đang gửi báo cáo sai nơi.',
  'Mình cùng trực ngày đầu, chặn chuyến kế tiếp và giữ đủ dấu vết để biết ai có thể bị ảnh hưởng nhé.'],
  bia('Five minutes\nto departure','A data leak · The first 24 hours',bt('truck',1440,355,245,m.nau)+nv('builder/lo',1440,945,395)));

them('doan1', 'Bạn cầm bộ đàm', [
  'Bạn đang cầm bộ đàm, bên điều phối muốn xem hết sổ chuyến, còn người ở kho đề nghị huỷ ngay hồ sơ.',
  'Bạn chọn đọc sổ trước, huỷ hồ sơ hay tạm giữ xe ở chốt?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Giữ xe nhé, vì đọc xong có khi xe đã tới nơi, còn huỷ hồ sơ thì mất dấu vết.',
  'Giữ ở chốt còn cho mình cách mở lại sau khi kiểm.'],
  'What is your first instruction over the radio?',cau3(hoiH('radio'),460,['Read the whole ledger','Destroy the records','Hold the truck'],2,'translator/nghi'), 1);

them('chan', 'Chỉ dừng chuyến đi nhầm', [
  'Chín giờ mười cộng thêm năm phút là {1}chín giờ mười lăm, lúc hệ thống định gửi lô tiếp theo.',
  '{2}Mình tạm dừng bên xuất dữ liệu và kiểm xem lô ấy còn đi được không.',
  '{3}Nếu đường đặt phòng bình thường vẫn an toàn thì cứ để {a}sinh viên đặt tiếp.',
  'Bác bảo vệ giữ xe chở hồ sơ, đâu cần bắt cả lớp đứng ngoài sân.'],
  'Hold the export while safe bookings continue',caption(400,310,'09:10',m.nau,84)+truc(285,610,1350,[],{c:54})
  +b(1,caption(1510,310,'09:15',m.do,84)+caption(960,310,'+ 5 min',m.xam,64))
  +b(2,bt('truck',400,485,195,m.nau)+mt(565,470,1340,470,'Pause export',m.do,{dy:88,c:48})+tron('pause',1510,475,95,m.do))
  +b(3,bt('calendar',375,810,140,m.luc)+md('a',caption(1060,810,'Safe bookings stay open',m.luc,67))), 2);

them('lich', 'Xe đã cầm lệnh', [
  'Người điều phối báo đã thôi phát lệnh, nhưng bác tài chỉ vào tờ lệnh mình đang cầm từ trước.',
  '{1}Tắt lịch xuất thì lịch ấy thôi tạo việc mới, nhưng trong hàng chờ vẫn có thể còn việc cũ.',
  '{2}Chương trình chạy nền có khi đã nhận việc và đang chuẩn bị gửi.',
  'Vì thế mình kiểm cả hàng chờ lẫn {a}bên gửi, rồi {3}nhờ bên nhận xem có lượt nào mới tới không.'],
  'Stopping the schedule leaves earlier work in play',(()=>{const S=sodo();return S.nut('s',285,405,'Schedule',{ic:'calendar',w:355,h:240,c:54,m:m.xam})
  +b(1,S.nut('q',745,405,'Queue',{ic:'list',w:330,h:240,c:56,m:m.cam})+bt('x',520,405,95,m.do)+caption(745,640,'Old jobs',m.nau,50))
  +b(2,S.nut('w',1190,405,'Sender',{ic:'truck',w:335,h:240,c:56,m:m.do,mk:'a'})+S.day('q','w')+caption(1190,640,'In flight',m.do,50))
  +b(3,S.nut('d',1640,405,'Receiver',{ic:'archive',w:345,h:240,c:54,m:m.lam})+S.day('w','d',{net:'12 14'})+caption(960,855,'Check for arrivals after the stop',m.lam,64));})(), 2);

them('song', 'Hai người cùng trực', [
  'Trong lúc mình giữ chuyến xe, một bạn khác đã báo người chỉ huy sự cố, không đợi mình đếm đủ hồ sơ.',
  '{1}Bạn ấy ghi giờ nhận tin và đúng điều đã quan sát, rồi {2}mình bổ sung giờ thay đổi hệ thống.',
  '{3}Cả hai cùng ghi rõ {a}chỗ nào chưa biết, chẳng hạn bên nhận đã mở tệp hay chưa.',
  'Nhờ vậy người phụ trách có thể bắt đầu đánh giá việc thông báo ngay.'],
  'Incident coordination runs alongside containment',caption(340,400,'Operations',m.lam,55)+caption(340,695,'Incident lead',m.nau,54)
  +mt(590,400,1760,400,'',m.lam)+mt(590,695,1760,695,'',m.nau)
  +b(1,caption(800,615,'09:10 report',m.nau,51))+b(2,caption(1110,315,'Log the pause time',m.lam,56))
  +b(3,md('a',caption(1440,825,'Opened? Unknown',m.do,55))), 2);

them('giu', 'Giữ sổ chuyến', [
  'Bây giờ tới lượt cuốn sổ mà lúc nãy mình chưa kịp đọc.',
  '{1}Giữ cấu hình việc xuất và nhật ký liên quan trước khi chúng bị ghi đè, còn nếu phải chặn ngay thì chặn trước.',
  '{2}Cất bản gốc ở nơi hạn chế người xem, ghi nguồn, giờ thu, người giữ và cách kiểm bản ấy còn nguyên.',
  '{3}Lúc tra cứu mình dùng {a}bản sao, để khỏi viết luôn lời nhắc mua bút vào sổ gốc.'],
  'Protect the original and investigate a copy',bt('book-open',340,410,210,m.nau)+caption(340,620,'Dispatch log',m.nau)
  +b(1,bt('settings',340,810,140,m.nau)+caption(690,810,'Job settings',m.nau,50))
  +b(2,mt(490,410,780,410)+bt('archive',960,410,220,m.lam)+caption(960,620,'Restricted',m.lam))
  +b(3,mt(1110,410,1390,410,'',m.luc)+bt('copy',1555,410,205,m.luc)+md('a',caption(1555,620,'Working copy',m.luc))+caption(1380,810,'Track custody and integrity',m.xam,47)), 3);

them('kexau', 'Có người xin chụp sổ', [
  'Đúng lúc ấy có người nhắn tin tự xưng là thành viên đội ứng cứu, nhờ bạn gửi ảnh cả sổ chuyến để kiểm cho nhanh.',
  '{1}Kẻ xấu có thể dùng tin báo giả khiến chính mình đưa dữ liệu tới thêm một nơi sai nữa.',
  '{2}Bạn xác minh đầu mối được chỉ định rồi dùng {a}kênh riêng đã duyệt.',
  'Trên phiếu hỗ trợ nhiều người xem, mình không đính kèm hồ sơ gốc.'],
  'A fake request can cause another disclosure',tt([['Caller','phone',m.do],['Operator','user'],['Lead','shield',m.luc]],[[1,2,'Send the ledger',0],['ghi',2,'Hold the file',1,{m:m.do}],[2,3,'Verify contact',2],[3,2,'Private channel',2,{tra:true,mk:'a'}]],{c:50}), 3);

them('quyen', 'Giấy đi đường nào', [
  'Hỏi xong đầu mối, mình quay lại xem chuyến xe dùng giấy đi đường nào.',
  '{1}Nếu thông tin đăng nhập có quyền đọc hoặc gửi dữ liệu liên quan đã lộ, mình thu hồi rồi cấp lại qua đường đã duyệt.',
  '{2}Kiểm cả quyền tương đương và {a}phiên còn mở, vì đổi mật khẩu chưa chắc đã đóng phiên.',
  'Đổi cả những khoá chẳng liên quan có khi lại chặn luôn người đang giúp mình.'],
  'Start with identities that can read or send',(()=>{const S=sodo();return S.nut('a',365,475,'Sender',{ic:'truck',w:440,h:290,c:68})
  +b(1,S.nut('c',970,475,'Exposed pass',{ic:'key-round',w:460,h:290,c:54,m:m.do})+S.day('a','c')+caption(970,760,'Revoke and replace',m.do,52))
  +b(2,S.nut('p',1570,475,'Sessions',{ic:'users',w:420,h:290,c:59,m:TIM,mk:'a'})+S.day('c','p')+caption(960,885,'Keep responder access available',m.luc,56));})(), 4);

them('lab', 'Thử trên dữ liệu giả', [
  'Mình thử thu hồi trong một cơ sở dữ liệu nhỏ nằm ngay trong bộ nhớ, tên là SQLite.',
  '{1}Lúc đầu bên gửi đang bật, thông tin đăng nhập ở bản đầu và có hai phiên đang hoạt động.',
  '{2}Trong một giao dịch, nghĩa là cùng thành công hoặc cùng huỷ, mình tắt gửi, vô hiệu cả hai phiên và tăng số phiên bản.',
  '{3}Máy thử báo {a}không còn phiên hoạt động, còn sổ gửi vẫn nguyên.'],
  'The lab changes controls and keeps the ledger',caption(960,280,'SQLite · One transaction',m.lam,60)
  +b(1,caption(420,440,'Sending on',m.do)+caption(420,585,'Generation 1',m.do)+caption(420,730,'2 sessions',m.do))
  +b(2,mt(735,590,1170,590,'',m.nau)+caption(1480,440,'Sending off',m.luc)+caption(1480,585,'Generation 2',m.luc))
  +b(3,md('a',caption(1480,730,'0 sessions',m.luc))+caption(960,880,'Delivery records unchanged',m.lam,57)), 4);

them('doan2', 'Đèn tắt thì xe dừng chưa', [
  'Bài thử báo đã tắt gửi và chẳng còn phiên nào hoạt động, vậy mình vừa chứng minh được gì?',
  'Xe đã dừng hết, nơi nhận đã từ chối giấy cũ hay chỉ là trạng thái trong bài thử đã đổi?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỉ trạng thái trong bài thử thôi, vì cái công tắc trong bảng đâu lái xe thay bác tài.',
  'Nó cũng chẳng thay người ở đầu kia kiểm giấy được.'],
  'What do the lab results actually prove?',cau3(hoiH('toggle-left'),460,['All deliveries stopped','Old credentials rejected','The lab state changed'],2,'coder/ngac'), 4);

them('kiem', 'Hai đầu cùng kiểm', [
  'Muốn biết xe có dừng thật, mình cần thấy bên gửi kiểm công tắc ngay trước khi truyền.',
  '{1}Với dữ liệu giả, bạn thử xem trong lúc tạm dừng có việc nào lọt qua không.',
  '{2}Ở đầu nhận, kiểm riêng xem thông tin cũ và phiên thử đã thu hồi có bị {a}từ chối không.',
  'Tăng số phiên bản mà người kiểm giấy vẫn nhận bản cũ thì chẳng giải quyết được gì.'],
  'Verify the pause and the rejection separately',caption(395,300,'Sender',m.lam,70)+caption(1525,300,'Receiver',m.nau,70)+road(720)
  +b(1,bt('truck',395,545,240,m.lam)+den(770,340,340,'do')+caption(490,845,'Pending job held',m.lam))
  +b(2,bt('key-round',1250,540,180,m.nau)+mt(1380,540,1540,540)+tron('x',1650,540,83,m.do)+md('a',caption(1440,845,'Old access denied',m.do))), 4);

them('so', 'Bốn kiện trong sổ', [
  'Giờ mình mở bản sao sổ gửi của bài thử, bên trong có bốn lượt ghi bằng mã giả.',
  '{1}Ba lượt đã đi mang mã mười một, mười một lần nữa, rồi mười hai.',
  '{2}Gộp các mã trùng nhau thì ba lượt gửi ấy chỉ liên quan đến {a}hai người.',
  '{3}Kiện cuối mang mã mười ba còn đang chờ, mình giữ lại để kiểm nhưng không cộng vào số đã gửi.'],
  'Three deliveries describe two people',caption(720,285,'Sent',m.lam,65)+caption(1580,285,'Pending',m.nau,65)
  +b(1,[11,11,12].map((v,i)=>crate(335+i*405,525,String(v),i<2?m.lam:TIM)).join(''))
  +b(2,md('a',caption(730,815,'3 events · 2 people',m.luc,70)))
  +b(3,crate(1580,525,'13',m.nau)+caption(1580,815,'Keep apart',m.nau)), 5);

them('hieu', 'Một trăm hai mươi là gì', [
  'Đổi sang ví dụ sổ lớn hơn nhé, mình thấy năm trăm bốn mươi lần gửi thành công.',
  '{1}Sau khi gộp các mã trùng nhau còn bốn trăm hai mươi mã sinh viên.',
  '{2}Trừ đi một lượt đầu cho mỗi mã, mình còn {a}một trăm hai mươi lượt gửi thêm.',
  'Vậy có bao nhiêu sinh viên được nhắc đến nhiều lần?',
  'Mình chưa biết đâu, vì chỉ một mã cũng có thể lặp lại rất nhiều lần.'],
  'One student ID can appear many times',caption(960,305,'540 successful deliveries',m.lam,70)
  +phan(150,440,1620,180,[['420 first deliveries · One per student',420,m.lam,1],['120 extra',120,m.nau,2]],{c:56})
  +b(2,md('a',caption(960,755,'540 − 420 = 120 extra deliveries',m.nau,66))+caption(960,885,'How many students appear more than once? Unknown',m.do,52)), 5);

them('doc', 'Ai mở kiện', [
  'Người chỉ huy hỏi tiếp, vậy có bao nhiêu người đã mở tệp ở nơi nhận?',
  '{1}Mình chỉ cho bạn ấy dòng ghi giao thành công, nghĩa là dữ liệu đã tới một đích.',
  '{2}Số bản ghi trong tệp, số người được nhắc đến và số người đã xem là những chuyện khác nhau.',
  'Nếu thiếu bằng chứng đáng tin từ bên nhận, mình ghi {a}chưa biết.',
  'Nếu ghi chưa ai mở tệp thì mình đã khẳng định một điều chưa kiểm được đấy.'],
  'Proof of delivery cannot tell us who opened a file',tt([['Sender','truck'],['Receiver','archive',m.luc],['Viewer','eye',TIM]],[[1,2,'Deliver file',1],[2,1,'Receipt',1,{tra:true}],['ghi',2,'Access evidence?',2],['ghi',3,'Unknown',2,{mk:'a',m:m.do}]],{c:50}), 5);

them('ranh', 'Ngay lúc sang ca', [
  'Xe vừa rời kho đúng lúc giao ca, cả hai ca cùng ghi vào sổ thì một chuyến lại được tính hai lần.',
  '{1}Mình lọc đúng nơi nhận rồi tính từ đầu khoảng, còn sự kiện đúng mốc cuối thì để cho {a}khoảng sau.',
  '{2}Riêng số người thì phải gộp mã trên cả khoảng điều tra, vì cùng một sinh viên có thể xuất hiện ở cả hai ca.',
  'Nguồn nào còn thiếu mình cũng ghi bên cạnh.'],
  'A truck leaving at handover counts toward shift B',truc(235,560,1450,[[.06,'Start'],[.5,'Handover'],[.94,'End']],{c:50})
  +b(1,bt('truck',960,360,175,m.nau)+caption(490,355,'Shift A',m.lam,58)+md('a',caption(1410,355,'Shift B',m.luc,58))+mt(1070,420,1290,420,'',m.luc))
  +b(2,caption(960,815,'Deduplicate people across both shifts',m.nau,66)), 5);

them('gio', 'Hai chiếc đồng hồ', [
  'Từ lúc biết gửi sai nơi, đội mình theo dõi ngày trực đầu tiên, còn người phụ trách đã bắt đầu xem nghĩa vụ thông báo.',
  '{1}Hai mươi bốn giờ là khoảng diễn tập của mình, đừng lấy nó làm hạn báo tin.',
  '{2}Với trường hợp phải báo trong bảy mươi hai giờ như ví dụ này, mình tính từ {a}lúc phát hiện.',
  'Mình gửi giờ ấy đi ngay, dù con số người liên quan còn đang được kiểm.'],
  'The exercise and the notification clock differ',caption(960,285,'Only if the reporting rule applies',m.nau,54)
  +b(1,dongho(510,590,210,1/3,'24 h',m.lam,{p:'Exercise',c:78,cp:52}))
  +b(2,dongho(1410,590,210,1,'72 h',m.nau,{p:'From discovery',c:78,cp:52})+md('a',caption(960,580,'Same start',m.xam,46))), 6);

them('cty', 'Báo ai và báo gì', [
  'Trong ví dụ ấy, phát hiện lúc chín giờ mười sáng thứ hai thì cộng ba ngày là {1}chín giờ mười sáng thứ năm.',
  '{2}Ở công ty, mình gửi cho người phụ trách giờ phát hiện, loại thông tin đặt phòng liên quan và số đã xác nhận, tách riêng ước tính.',
  '{3}Họ xem {a}vai trò của tổ chức và loại vi phạm để xác định nghĩa vụ theo quy định áp dụng.',
  'Bạn trực đừng tự coi mọi vụ đều có chung một hạn nhé.'],
  'Pass on discovery time while the count is open',caption(400,325,'Mon 09:10',m.lam,74)
  +b(1,mt(650,335,1260,335,'+ 72 h',m.nau,{dy:-70,c:54})+caption(1510,325,'Thu 09:10',m.nau,74))
  +b(2,caption(960,550,'Affected fields · Confirmed counts · Estimates',m.lam,55))
  +b(3,bt('scale',405,795,175,m.nau)+md('a',caption(1140,795,'Check roles and scope first',m.nau,62))), 6);

them('mo', 'Đổi giấy chưa đổi đích', [
  'Bên gửi báo giấy đi đường mới đã dùng được, còn bác bảo vệ lại hỏi một câu rất hay, trên giấy ghi giao đi đâu?',
  '{1}Thông tin đăng nhập mới vẫn có thể đưa báo cáo đến nhầm nơi như cũ.',
  '{2}Trước khi cho gửi lại, mình xác nhận đích đã sửa rồi cho {a}dữ liệu giả đi hết đường và đối chiếu kết quả với bên nhận.',
  '{3}Đến khi kết quả khớp, mình mới quyết định có cho gửi những tệp đang chờ không.'],
  'A working credential can still lead to the wrong place',(()=>{const S=sodo();return S.nut('s',360,555,'New pass',{ic:'key-round',w:430,h:240,c:62})
  +b(1,S.nut('w',1500,365,'Wrong site',{ic:'building',w:480,h:215,c:56,m:m.do})+S.day('s','w',{m:m.do,o1:-65}))
  +b(2,S.nut('r',1500,795,'Verified site',{ic:'building',w:480,h:215,c:56,m:m.luc})+S.day('s','r',{m:m.luc,o1:65})+md('a',caption(850,860,'Dummy data',m.luc,50)))
  +b(3,caption(690,275,'Review before release',m.nau,54));})(), 7);

them('ca', 'Trước khi giao bộ đàm', [
  'Đến cuối ngày đầu, bạn nhận ca hỏi nếu lại thấy một chuyến xe đi thì phải làm gì.',
  '{1}Mình chỉ cho bạn ấy giờ gửi cuối đã xác nhận và giờ dừng bên gửi, {2}ghi riêng tình trạng hàng chờ.',
  '{3}Rồi ghi tên người kiểm đích, công tắc cần xem trước và {4}{a}ai có quyền giữ lệnh dừng.',
  'Bàn giao xong mà bạn ấy vẫn phải gọi hỏi mình công tắc ở đâu thì coi như mình chưa được nghỉ.'],
  'The next shift needs a decision it can repeat',bang2(['If another delivery appears','Check first'],[['Timeline','Last delivery and stop time',m.lam],['Pending work','Queue and sender',m.nau],['Destination','Who verified it?',TIM],['Pause control','Who can keep it off?',m.luc,['a',1]]],{tu:1,c:54,chia:[.48,.52]}), 7);

them('pv', 'Trả lời trong một hơi', [
  '“Còn năm phút nữa là gửi tiếp. Em đọc nhật ký trước hay chặn chuyến này trước?”',
  '{1}Em chặn đường gửi ngay rồi kiểm cả việc đang chạy dở. Em {a}giữ nhật ký và cấu hình liên quan.',
  'Em báo người chỉ huy giờ phát hiện, trường dữ liệu có thể bị lộ và những gì chưa xác nhận.',
  '{2}Nếu xoá ngay thư mục xuất thì em có thể mất luôn bằng chứng duy nhất.'],
  '“Would you finish reading the logs first?”',pvH('archive','Stop the flow and preserve evidence.','“Delete the export folder.”',{c:51}), 8);

them('bt', 'Đổi một dòng sổ', [
  'Bạn chạy bài thử rồi ghi riêng số lượt đã gửi, số người có dữ liệu trong đó và số lượt chờ.',
  'Tiếp theo, cho kiện thứ tư đi trước lúc chặn, đoán ba con số rồi chạy lại để so.',
  'Trên phiếu sự cố LabFlow, ghi giờ phát hiện và trường dữ liệu bị ảnh hưởng.',
  'Thêm cách xác nhận đã dừng gửi và một câu hỏi còn bỏ ngỏ.'],
  'Change one entry and recount',viec('Use the fictional ledger',['Count deliveries, people and pending jobs','Mark event 4 sent and compare','Draft a note with one open question'],'coder/viet'), 8);

them('tom', 'Chuyến kế tiếp', [
  'Trước khi rời chốt, nhớ {1}chặn chuyến đi sai và kiểm cả xe đã nhận lệnh.',
  '{2}Giữ sổ gốc, rồi {3}đếm riêng lượt gửi và người có dữ liệu liên quan.',
  '{4}Báo sớm những gì đã biết và chỉ mở lại sau khi thử đúng đích.',
  'Làm bài kiểm tra chương này xong, mình sẽ dùng bốn tín hiệu vàng để tìm chỗ trục trặc trước khi điện thoại reo.'],
  'Before the next truck leaves',tom4([['pause','Contain','Check the queue',m.do,m.nenDo],['archive','Preserve','Keep originals',m.lam,m.nenLam],['users','Count','Remove repeats',m.cam,m.nenCam],['check','Report','Test recovery',m.luc,m.nenLuc]],'coder/mung','Next: 4 signals'), 8);
