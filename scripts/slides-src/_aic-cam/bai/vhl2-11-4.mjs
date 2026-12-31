import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 11.4 — Thử tải cầu mô hình. Số lấy từ: goc/vhl-11-4.vi.txt
export const meta={so:'11.4',slug:'11-04-tai-va-loi',web:'vhl-11-4-tai-va-loi',ten:'Tải cộng lỗi: game day ở quy mô lớn và đo những gì',en:'Load plus faults: game days at scale and what to measure',icon:'🌉',moc:'Xe cuối qua cầu',sau:'12.1 · Meta và mạng xương sống',chuong:CH[11],
 bar:[['truck','Bridge'],['clock','Timing'],['users','Traffic'],['bell','Detection'],['timer','Recovery'],['clipboard-list','Follow-up'],['shield','Checks'],['flag','Meta']],lienKet:[],hoi:['Mở lại cầu rồi, cất đồng hồ được chưa?','Còn xe nào phải chờ không?','Đo từ lúc mất sức phục vụ đến khi đủ sức và hết hàng.']};
const textAt=(x,y,t,color=m.xam,c=56)=>T(x,y,t,{m:color,c,giua:true});
const bridge=(x,y,w)=>'<path d="M'+x+' '+y+' h'+w+' m-'+w+' 22 h'+w+' M'+(x+w*.12)+' '+(y+22)+' v105 M'+(x+w*.88)+' '+(y+22)+' v105 M'+(x+w*.12)+' '+(y+120)+' q'+(w*.38)+' -165 '+(w*.76)+' 0" stroke="'+m.lam+'" stroke-width="13" fill="none"/>';
const convoy=(x,y,n,color)=>Array.from({length:n},(_,i)=>bt('truck',x+i*140,y,115,color)).join('');

them('on', 'Xe cuối ở đâu', [
  '“Xong rồi nhé!” Mình reo lên khi bạn vừa mở lại lối qua cầu trên sa bàn.',
  'Bạn chỉ xuống cuối bàn, nơi đoàn xe đồ chơi còn xếp hàng dài đến tận cốc cà phê của mình.',
  'Hoá ra mình chỉ bấm giờ sửa cầu.',
  'Cùng thử tải LabFlow lúc vắng và lúc đông để biết khi nào sinh viên thật sự hết chờ nhé.'],
  bia('The last truck\nacross','Game days under load',bridge(1190,350,550)+convoy(1320,310,3,m.cam)+nv('researcher/chi',1470,945,400)));

them('lich', 'Thả xe thế nào', [
  'Trước khi thử lại, bạn đánh dấu mỗi lần một xe đến đầu cầu.',
  '{1}Một trăm xe rải đều trong một giây khác hẳn cả trăm xe đến cùng lúc.',
  '{2}Danh sách ghi lúc từng yêu cầu tới dịch vụ gọi là {a}dấu vết lượt tới.',
  'Trong buổi diễn tập cả đội, còn gọi là game day, mình giữ cả những đoạn dồn và những khoảng nghỉ ấy.'],
  'Keep bursts and quiet gaps in the replay',
  textAt(960,258,'100 arrivals in one second')+truc(555,480,1160,[],{c:48})+truc(555,865,1160,[],{c:48})+b(1,textAt(295,440,'Even',m.lam)+luoi(555,350,1160,[[100,m.lam]],{cot:50,n:100}))+b(2,md('a',textAt(295,760,'Burst',m.nau))+luoi(555,540,300,[[100,m.cam]])+textAt(1320,735,'Quiet gap',m.nhat)), 1);

them('loai', 'Xe nào qua cầu', [
  'Giờ mình mang toàn xe nhẹ đến thử, còn xe chở nặng thì để ngay ngắn trong hộp cho đỡ xước.',
  '{1}Làm vậy cũng như đo toàn lượt xem lịch trong khi đến giờ đăng ký, sinh viên chủ yếu gửi yêu cầu đặt phòng.',
  '{2}Mình phối hợp đúng loại việc rồi đếm {a}số lượt làm xong mỗi giây trước khi tạo lỗi.',
  'Có thế mới biết bình thường cầu chịu được bao nhiêu.'],
  'Match the work people actually do',
  bridge(155,540,660)+bridge(1105,540,660)+[290,490,690].map(x=>bt('car',x,499,135,m.nhat)).join('')+b(1,textAt(490,765,'Reads only',m.nhat)+bt('car',1240,499,135,m.lam)+convoy(1445,500,2,m.nau)+textAt(1435,765,'Reads and writes',m.lam))+b(2,md('a',textAt(960,895,'Measure completions per second',m.luc))), 1);

them('moc', 'Ba dấu bấm giờ', [
  'Trở lại đầu cầu, mình nhờ bạn ghi giờ ngay khi đóng bớt lối, coi đó là mốc không.',
  '{1}Từ lúc ấy đến lúc bộ quan sát có đủ bằng chứng để báo là thời gian phát hiện.',
  '{2}Cũng từ mốc không đến khi đủ sức phục vụ và {a}hết hàng chờ là thời gian hồi phục.',
  'Nếu đợi chuông reo mới bấm thì báo cáo mất luôn cả quãng im lặng trước đó.'],
  'Start both clocks when capacity drops',
  truc(255,775,1400,[[0,'Loss',m.do],[.42,'Alert',m.nau],[1,'Recovered',m.luc]],{c:50})+bt('timer',255,290,130,m.do)+b(1,mt(255,460,843,460,'Time to detect',m.nau,{c:50,dy:-65}))+b(2,mt(255,665,1655,665,'Time to recover · full capacity and empty queue',m.luc,{mk:'a',c:50,dy:-65})), 2);

them('suc', 'Mất một máy', [
  'Lab cho xe đến đều để mình tính được ngay trên giấy, mỗi xe ứng với một lượt yêu cầu.',
  '{1}Ban đầu cả hệ thống làm được một trăm lượt mỗi giây.',
  '{2}Một máy phụ trách bốn mươi lượt ngừng hoạt động thì chỉ còn {a}sáu mươi lượt mỗi giây.',
  '{3}Sau năm giây máy thay thế mới sẵn sàng, cả hai lần thử đều như vậy.'],
  'Five seconds with less capacity',
  bieudo([['Normal',100,'100/s',m.lam],['One down',60,'60/s',m.do,'a'],['After 5 s',100,'100/s',m.luc]],{x:485,w:1020,c:56}), 3);

them('vang', 'Thử lúc vắng', [
  'Lần đầu mình thả ba mươi xe mỗi giây, vừa thả vừa phải nhặt xe bên kia về cho kịp.',
  '{1}Trong mô phỏng, ngay cả khi mất máy, sức phục vụ vẫn là sáu mươi lượt mỗi giây.',
  '{2}Vì chỉ có ba mươi lượt tới nên {a}không ai phải xếp hàng.',
  'Nếu chỉ nhìn đầu cầu, có lẽ mình chẳng biết đã mất một máy.'],
  'At 30 arrivals per second the queue stays empty',
  convoy(255,450,3,m.lam)+bridge(770,510,945)+b(1,textAt(1230,320,'Capacity · 60/s',m.lam,66))+b(2,mt(645,445,1570,445,'',m.luc)+textAt(410,720,'Arrivals · 30/s')+md('a',textAt(1235,805,'Peak queue · 0',m.luc,70))), 3);

them('dong', 'Đuôi hàng mỗi giây', [
  'Lần sau giữ nguyên chiếc cầu, mình tăng lên chín mươi lượt mỗi giây.',
  '{1}Chín mươi đến mà chỉ sáu mươi qua, cuối giây đầu còn ba mươi lượt.',
  '{2}Thêm một giây thì có sáu mươi lượt đợi, {3}cứ thế qua năm giây là {a}một trăm năm mươi.',
  'Đấy là đoàn xe kéo dài đến cốc cà phê, giờ mình phải tìm chỗ khác đặt cốc rồi.'],
  'The queue grows by 30 every second',
  textAt(960,265,'90 − 60 = 30 more per second')+[30,60,90,120,150].map((v,i)=>{const x=300+330*i;return textAt(x,898,(i+1)+' s',m.xam,48)+b(Math.min(i+1,3),hop(x-90,835-v*2.8,180,v*2.8,{n:m.cam,r:9})+(i===4?md('a',textAt(x,370,'150',m.do,62)):textAt(x,790-v*2.8,String(v),m.nau,50)))}).join(''), 3);

them('doan1', 'Chuông bên nào reo trước', [
  'Cuối mỗi giây chương trình nhìn hàng, đủ bốn mươi lượt thì báo, còn phép kiểm máy chạy cuối giây thứ tư.',
  'Theo bạn lúc vắng báo trước, lúc đông báo trước hay cùng lúc vì mất cùng một máy?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Lúc đông báo trước vì cuối giây thứ hai đã có sáu mươi lượt đợi.',
  'Máy hỏng giống nhau nhưng hàng bên vắng chẳng bao giờ chạm ngưỡng.'],
  'Which run raises the alarm first?',
  cau3(hoiH('bell'),460,['Light traffic','Heavy traffic','Both at the same time'],1,'coder/nghi'), 4);

them('bao', 'Ai nghe chuông', [
  'Vậy con số hai giây lúc đông và bốn giây lúc vắng cho mình biết gì về bạn trực?',
  '{1}Mình chốt thời gian phát hiện ngay khi {a}quy tắc báo lỗi.',
  'Lab vẫn chạy tiếp để đo hồi phục, còn bạn trực thì chưa nhận được tin nào.',
  '{2}Khi diễn tập thật, mình ghi thêm lúc tin đến và lúc người trực xác nhận.',
  'Bạn ấy có nhanh đến đâu cũng không thể trả lời một tin còn chưa gửi.'],
  'A rule firing and a person responding are different',
  tt([['Rule','bell'],['Channel','mail',m.cam],['On call','user',m.luc]],[['ghi',1,'2 s busy · 4 s quiet',1,{mk:'a'}],[1,2,'Notification',2],[2,3,'Delivered',2],[3,2,'Acknowledged',2,{tra:true}]]), 4);

them('du', 'Còn bao nhiêu sức', [
  'Đúng năm giây kể từ lúc mất máy, mình mở lại đủ lối qua cầu.',
  '{1}Mình suýt lấy một trăm năm mươi chia luôn cho một trăm, cứ như xe mới sẽ lịch sự đứng chờ ở nhà.',
  '{2}Mỗi giây vẫn có chín mươi lượt tới nên chỉ dư {a}mười lượt để giảm hàng.',
  '{3}Chia một trăm năm mươi cho mười, mình cần thêm mười lăm giây.'],
  'New arrivals keep coming after the repair',
  textAt(960,280,'Restored capacity · 100 / s')+b(1,textAt(960,425,'150 waiting',m.nau,66))+phan(165,545,1590,145,[['New arrivals · 90',90,m.lam,2],['10',10,m.luc,2,'a']])+b(3,textAt(960,850,'150 / 10 = 15 more seconds',m.luc,68)), 5);

them('doc', 'Hàng dài rồi ngắn', [
  'Nối hai đoạn vừa tính lại, {1}năm giây thiếu máy làm hàng dài dần lên, {2}rồi mười lăm giây đủ máy mới dọn xong.',
  'Tính từ lúc mất máy là {a}hai mươi giây hồi phục ở mức tải cao.',
  '{3}Nếu đợi cuối buổi mới nhìn, cả hai lần bạn đều thấy hàng trống.',
  'Mình giữ cả đường biểu diễn để bạn thấy đỉnh hàng nằm đúng lúc máy thay thế lên.'],
  'The queue reaches zero at 20 seconds',
  dothi([['',m.do,[[0,0],[5,150]],1],['',m.lam,[[5,150],[20,0]],2]],{x:270,y:810,w:1350,h:440,mx:20,my:150})+textAt(270,900,'0 s')+b(1,textAt(608,299,'150 at 5 s',m.do))+b(2,md('a',textAt(1620,895,'20 s',m.lam)))+b(3,textAt(1350,345,'Both end at zero',m.luc)), 5);

them('doan2', 'Lúc vắng sao lại lâu', [
  'Lúc vắng hàng luôn trống, máy thay thế lên ngay đầu giây thứ sáu và chương trình chốt số cuối mỗi giây.',
  'Bạn ghi hồi phục sau bốn giây, năm giây hay sáu giây?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Sáu giây, vì lúc đó mới qua trọn một giây đủ máy và hết hàng.',
  'Năm giây là lúc máy sẵn sàng, còn bốn là lúc phát hiện.'],
  'No queue and a spare at 5 s. Recovery time?',
  cau3(hoiH('clock'),460,['4 seconds','5 seconds','6 seconds'],2,'reviewer/ngac'), 5);

them('doi', 'Đặt hai lần cạnh nhau', [
  'Đặt hai đồng hồ cạnh nhau, bạn thấy hôm đông báo sớm hơn mà hết chờ muộn hơn.',
  '{1}Lúc vắng, phát hiện sau bốn giây rồi ghi nhận hồi phục ở giây thứ sáu.',
  '{2}Lúc đông, chuông reo sau hai giây mà phải tới {a}giây hai mươi mới xong.',
  'Nếu muốn đo từ lúc chuông reo đến khi xong, mình ghi riêng khoảng đó để khỏi lẫn.'],
  'Earlier detection can come with later recovery',
  textAt(350,260,'Since loss',m.nhat,48)+b(1,textAt(350,410,'Quiet',m.lam)+dongho(840,410,130,.2,'4 s',m.nau,{p:'Detect'})+dongho(1470,410,130,.3,'6 s',m.luc,{p:'Recover'}))+b(2,textAt(350,800,'Busy',m.do)+dongho(840,800,130,.1,'2 s',m.nau)+dongho(1470,800,130,1,'20 s',m.luc,{mk:'a'})), 5);

them('thu', 'Đổi một điều', [
  'Đội đặt phòng muốn thử dọn hết hàng trong mười giây tính từ lúc mất máy.',
  '{1}Giữ nguyên năm giây đầu, sau đó nâng sức phục vụ lên một trăm hai mươi lượt mỗi giây trong mô hình.',
  '{2}Trừ chín mươi lượt mới còn ba mươi, nên hàng cũ chỉ mất {a}năm giây nữa là hết.',
  'Vừa kịp nếu sức bổ sung đến đúng lúc, còn chi phí thì phép tính này chưa trả lời.'],
  'Test extra capacity against a ten-second target',
  textAt(960,270,'Same peak · 150 waiting')+b(1,textAt(960,425,'120 − 90 = 30 spare per second',m.lam,64))+phan(160,560,1600,150,[['Reduced · 5 s',5,m.cam,1],['Drain · 5 s',5,m.luc,2,'a']])+b(2,textAt(960,855,'150 / 30 = 5 s · 10 s total',m.luc,65)), 6);

them('cty', 'Phiếu còn mở', [
  'Ở công ty mình gửi bạn trực vận hành một phiếu để bạn ấy biết khi nào có thể đóng việc.',
  '{1}Đội đặt phòng hẹn ngày thử lại với cùng lịch gửi yêu cầu. Lần trước, lúc đông nhất có một trăm năm mươi lượt chờ.',
  '{2}Ở cả hai mức tải, người duyệt kiểm xem hàng chờ có hết trong {a}mười giây kể từ lúc mất máy không.',
  '{3}Còn một câu cần hỏi, xe qua hết hay ai nhấc bớt xe ra?'],
  'Give the reviewer a repeatable test',
  hang([['clipboard-list','Booking team · Jan 8, 2027','Peak 150 at 90/s',m.lam],['timer','Replay both loads','Empty by 10 s from loss',m.luc,'a'],['search','Operations review','Account for every request',m.nau]],{tu:1,c:51,cp:48}), 6);

them('nguoi', 'Đếm người hay xe', [
  'Một trăm năm mươi lượt chờ chưa chắc là từng ấy sinh viên, vì có người bấm lại nhiều lần.',
  '{1}Mình dùng mã giả để nối từng lần thử với {a}yêu cầu ban đầu.',
  '{2}Hàng cũng có thể ngắn đi vì có bạn bỏ cuộc giữa chừng.',
  'Mình đếm cả lượt bị huỷ sau khi vào hàng, rồi cộng với lượt xong, còn đợi và bị từ chối.',
  'Tổng ấy phải khớp với số lượt tới.',
  'Rồi xem lượt nào về muộn và bao nhiêu người thật sự đặt được phòng.'],
  'A short queue can hide abandoned requests',
  (()=>{const S=sodo();return S.nut('u',355,555,'Original ID',{ic:'user',w:445,h:250,c:54,mk:'a'})+b(1,[0,1].map(i=>S.nut('t'+i,1010,380+i*360,i?'Retry':'First call',{w:355,h:185,c:50})+S.day('u','t'+i)).join(''))+b(2,S.nut('e',1600,555,'Booked?',{ic:'calendar',w:375,h:235,c:57,m:m.luc})+S.day('t0','e')+S.day('t1','e')+textAt(960,910,'Arrivals = completed + pending + refused + cancelled',m.nau,50))})(), 7);

them('sot', 'Nhìn chỗ chậm nhất', [
  'Bạn nhấc cốc cà phê lên thấy hết xe, nhưng có khi đợt kế tiếp đang tới sát mép bàn.',
  '{1}Trước buổi tập mình thống nhất phải ổn định bao lâu, rồi xem nhiều khoảng liên tiếp và thử lại cả hành trình.',
  '{2}Khi tải lớn, mình tách theo cơ sở và thao tác, xem {a}lượt đợi lâu nhất.',
  'Máy thay thế có làm được đúng việc của nhóm chậm nhất không?'],
  'Look beyond the first empty queue',
  bridge(210,480,1500)+convoy(270,440,2,m.nau)+convoy(1400,440,2,m.lam)+b(1,textAt(960,380,'A brief gap',m.nhat)+textAt(960,705,'Watch consecutive intervals',m.lam,64))+b(2,md('a',textAt(960,875,'Oldest wait by campus and operation',m.nau))), 7);

them('kexau', 'Xe rời sa bàn', [
  'Nếu ai đó lái chương trình tạo tải sang hệ thống thật thì mấy lượt đặt giả có thể chiếm mất phòng của sinh viên.',
  '{1}Mình chỉ cho gửi tới đường thử đã duyệt và chặn khi chạm trần số lượt.',
  '{2}Đích đổi hoặc mất số đo thì {a}dừng ngay.',
  'Trước khi chạy mình kiểm thêm rằng người dùng thật không nhận được tin nhắn từ buổi diễn tập.'],
  'Keep synthetic bookings away from real rooms',
  (()=>{const S=sodo();return S.nut('l',340,570,'Load tool',{ic:'gauge',w:430,h:250,c:55})+b(1,S.nut('t',1520,370,'Test route',{ic:'flask-conical',w:460,h:220,c:52,m:m.luc})+S.day('l','t',{t:'Capped',m:m.luc,c:50}))+b(2,S.nut('r',1520,760,'Live rooms',{ic:'ban',w:460,h:220,c:52,m:m.do})+md('a',textAt(935,770,'Stop on change',m.do,50))+bt('octagon-x',920,620,120,m.do))})(), 7);

them('pv', 'Phỏng vấn', [
  'Nếu đội sản phẩm hỏi đã sửa xong trong năm giây thật chưa, em trả lời sao?',
  '{1}Em nói cả hai lần thay máy đều mất năm giây, nhưng lúc đông còn {a}mười lăm giây dọn hàng.',
  'Em sẽ đưa thêm số lượt đặt hoàn tất đúng hạn trước khi hứa với sinh viên.',
  '{2}Còn bảo cứ thấy máy xanh là xong thì mình lại quên đoàn xe cuối bàn.'],
  '“What would you tell the product team?”',
  pvH('truck','Both runs: 5 s to replace. Busy run: 15 s more.','“Green means recovered.”'), 8);

them('bt', 'Bạn thả xe', [
  'Tới lượt bạn, thả tám mươi lượt mỗi giây rồi ghi hàng dài bao nhiêu ngay khi máy thay thế lên.',
  'Sau đó thử một trăm lượt mỗi giây và xem đến hạn ba mươi nhịp, chương trình ghi gì ở phần hồi phục.',
  'Cuối cùng vẽ hai lịch đến cho LabFlow, chọn lúc báo, điều kiện hết chờ và người nhận thử lại.'],
  'Try two new arrival rates',
  viec('Take over the bridge',['80/s · count at replacement','100/s · inspect recovery at the limit','Write two traces and a review plan'],'coder/viet'), 8);

them('tom', 'Cất sa bàn', [
  'Cất sa bàn nhé, {1}mình giữ đúng lịch xe đến, {2}bấm giờ từ lúc mất sức phục vụ và {3}tính phần còn dư để dọn hàng.',
  '{4}Muốn đóng việc phải thử lại và đếm người làm xong.',
  'Nhưng nếu con đường bị mất cũng là đường đội trực cần để vào sửa thì sao?',
  'Sang chương sau, mình lần theo sự cố mạng xương sống của Meta vào tháng mười năm hai nghìn không trăm hai mươi mốt.'],
  'Watch the last truck cross',
  tom4([['truck','Arrivals','Replay the mix',m.lam,m.nenLam],['timer','Time zero','Capacity loss',m.do,m.nenDo],['users','Queue','Spare capacity',m.cam,m.nenCam],['check','Review','Verify outcomes',m.luc,m.nenLuc]],'coder/mung','Next: Meta').replaceAll('font-size="38"','font-size="44"'), 8);
