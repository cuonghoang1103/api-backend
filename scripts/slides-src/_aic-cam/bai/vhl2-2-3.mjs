import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 2.3 — Bộ đàm điều xe. Số lấy từ: goc/vhl-2-3.vi.txt, demo 1–4 và lịch sự kiện.
export const meta={so:'2.3',slug:'02-03-autoscale',web:'vhl-2-3-autoscale',ten:'Tự co giãn chạy được: tín hiệu, thời gian khởi động, giới hạn và tăng máy trước sự kiện',en:'Autoscaling that works: signals, warm-up time, limits and scaling ahead of events',icon:'📻',moc:'Đã gọi khác với đã tới',sau:'2.4 · Chi phí trên mỗi người dùng',chuong:CH[2],
 bar:[['radio','Dispatch'],['activity','Signals'],['timer','Warm-up'],['repeat','Flapping'],['lock','Limits'],['calendar-days','Before opening'],['shield-check','Guardrails'],['flag','Your turn']],lienKet:[['Redis','cuongthai.com/courses/redis','nap']],
 hoi:['Đã gọi thêm máy, sao khách vẫn chờ?','Máy mới còn phải khởi động và qua kiểm tra.','Với đợt mở đăng ký, tăng máy và nạp sẵn dữ liệu trước giờ mở.']};
const ghi=(x,y,s,col=m.xam,c=58)=>T(x,y,s,{c,m:col,giua:true});
const xe=(x,y,col)=>bt('bus-front',x,y,180,col);
const hangcho=(x,y,n)=>Array.from({length:n},(_,i)=>bt('user',x+i*110,y,95,m.nau)).join('');

them('on', 'Tiếng bộ đàm', [
  'Tám giờ, mình đứng chờ xe bổ sung ở bến xe, nghe bộ đàm báo đã gọi thêm ba chiếc mà trước mặt vẫn chỉ có hai.',
  'Bạn điều xe gật đầu, mình cũng gật đầu, rồi cả hai cùng nhìn ra đường.',
  'Hoá ra người ta vừa trả lời đã nhận lệnh.',
  'Mình cùng canh xem phải gọi từ lúc nào để máy của LabFlow kịp làm việc ngay khi mở đăng ký nhé.'],
  bia('On the way\nor ready?', 'Timing an autoscaling decision',bt('radio',1440,350,230,m.cam)+nv('cuongmini/ngac',1440,945,405)));

them('goi', 'Hai hàng trên bảng', [
  'Mình xin đứng cạnh bạn điều xe và thấy trên bảng có hai hàng riêng.',
  '{1}Hàng trên ghi số xe cần có, gồm cả ba chiếc còn đang trên đường.',
  '{2}Hàng dưới chỉ ghi xe {a}đã mở cửa đón khách, nên lúc này mình vẫn phải chờ.',
  'Khi phần mềm tự nhìn lượng việc rồi gọi thêm máy hoặc cho máy nghỉ, mình gọi đó là tự co giãn.'],
  'Only ready coaches can take passengers',ghi(380,395,'Requested')+ghi(380,755,'Ready')+b(1,[0,1,2,3,4].map(i=>xe(770+i*230,395,i<2?m.lam:m.cam)).join(''))+b(2,xe(770,755,m.luc)+xe(1000,755,m.luc)+md('a',ghi(1480,755,'2 of 5',m.luc,70))), 1);

them('doan1', 'Nhìn ra bến', [
  'Bác tài đang ngồi yên chờ bến cho xuất phát, còn hàng khách ngoài sân cứ dài ra.',
  'Muốn phát hiện sớm người đang ùn lại, bạn nhìn vòng tua máy, đếm người chờ hay đợi có người bỏ về?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Đếm hàng chờ nhé, vì xe đứng yên thì máy chạy nhẹ dù ngoài sân rất đông.',
  'Đợi khách bỏ về rồi mới gọi xe thì mình đã bỏ lỡ lúc hàng bắt đầu dài ra.'
],
  'Which signal reveals a growing crowd early?',cau3(hoiH('eye'),460,['Engine speed','People waiting','Passengers leaving'],1,'researcher/nghi'), 1);

them('cpu', 'Vì sao máy trông nhàn', [
  'Trên máy chủ, thứ giống đồng hồ vòng tua là chỉ số cho biết bộ xử lý, gọi tắt là CPU, bận đến đâu.',
  '{1}Nén video cần tính toán nhiều, nên nhìn mức bận ấy có ích.',
  '{2}Còn khi đặt phòng, ứng dụng có thể ngồi chờ kho dữ liệu trả lời, mọi chỗ xử lý đã kín mà {a}CPU vẫn nhàn.',
  'Lúc ấy mình đếm xem mỗi máy đang giữ bao nhiêu yêu cầu chưa xong.'],
  'Waiting for data can leave the CPU idle',(()=>{const S=sodo();return S.nut('a',380,530,'Application',{ic:'server',w:485,h:265,c:53})+b(1,bt('video',960,315,145,m.nau)+ghi(960,425,'Video uses CPU',m.nau,48))+b(2,S.nut('d',1540,530,'Database',{ic:'database',w:450,h:265,c:55,m:m.lam})+S.day('a','d',{t:'Waiting',m:m.lam,c:48})+md('a',ghi(960,830,'Busy slots   ·   Low CPU',m.luc,68)));})(), 2);

them('mu', 'Bảng đo đứng yên', [
  'Trong lab, mình thử luật chỉ gọi thêm máy khi CPU đạt bảy mươi phần trăm.',
  '{1}Ở đây mức bận được mô phỏng, cao nhất ghi trên bảng còn chưa tới ba mươi phần trăm.',
  '{2}Trong khi đó hàng chờ đo trên máy phục vụ thật đã lên tới {a}một trăm tám mươi tám lượt.',
  'Không có lệnh gọi nào phát ra, dù hơn một nghìn lượt đã hết thời gian chờ trong đợt cao điểm.'],
  'CPU stays below the trigger in this run',ghi(960,270,'Scale at 70% CPU',m.nau)+b(1,muc(165,420,1590,'Highest CPU reading shown',.298,'29.8%',{tran:.7,h:105,c:54}))+b(2,hangcho(305,685,5)+md('a',ghi(1300,685,'188 queued',m.do,70))+ghi(960,875,'1,015 timeouts   ·   No scale-out',m.do)), 2);

them('doi', 'Đổi cách gọi', [
  'Vẫn đợt tải ấy, lần sau mình gọi khi mỗi máy giữ quá nhiều việc.',
  'Nếu nhóm chậm phải đợi lâu hơn hẳn thì mình cũng gọi thêm máy.',
  '{1}Hai máy thành bốn rồi thành năm, cả đợt không còn lượt nào hết hạn.',
  '{2}Mình gộp cả đợt cao điểm để xem chín mươi chín phần trăm lượt trả lời nhanh nhất mất bao lâu.',
  'Mốc ấy gọi là p chín mươi chín, ở đây là {a}một trăm năm mươi lăm phần nghìn giây.',
  'Mục tiêu chỉ cho phép một trăm thôi.'],
  'All requests finish, yet the delay target slips',doimay(150,275,540,265,2)+b(1,mt(730,405,965,405,'',m.luc)+doimay(1010,275,785,265,5,{moi:[2,3,4]})+ghi(960,635,'2 → 4 → 5 servers   ·   0 timeouts',m.luc))+b(2,md('a',ghi(960,835,'Full peak phase   ·   p99 = 155 ms   ·   Target ≤ 100 ms',m.do,64))), 2);

them('tinh', 'Bấm giờ từ lúc nào', [
  'Để tìm khoảng chậm ấy, mình bấm giờ ngay khi hàng bắt đầu dài ra.',
  '{1}Bạn điều xe phải nhìn thấy khách rồi mới gọi, bên mình cũng mất thời gian gom số liệu trước khi xin máy.',
  '{2}Có máy rồi còn phải khởi chạy ứng dụng, kiểm tra xem nhận việc được chưa và {a}làm nóng bằng vài lượt thử.',
  'Bấm giờ từ lúc xe đã đến bến thì bác tài nào cũng nhanh.'],
  'Time the whole journey to useful capacity',truc(230,615,1460,[[0,'Detect'],[.25,'Provision'],[.5,'Start'],[.75,'Check'],[1,'Warm up']],{c:48})+['eye','server','power','clipboard-check','flame'].map((ic,i)=>b(i<2?1:2,bt(ic,230+i*365,405,175,i<2?m.lam:m.nau))).join('')+b(2,md('a',ghi(960,860,'Stop when the server can carry its load',m.luc))), 3);

them('lanh', 'Hai lần cùng phát hiện', [
  'Trong một bài thử rút ngắn thời gian, hai lần gọi đều diễn ra khoảng một phần tư giây sau khi tải tăng.',
  '{1}Lần chuẩn bị sẵn, chưa đầy một giây đã có đủ bốn máy nhận việc.',
  '{2}Lần khởi động từ đầu phải chờ hơn ba giây tính từ lúc tải tăng, có tới {a}bốn trăm năm mươi mốt lượt hết hạn.',
  'Vậy chỉnh cho bộ đàm kêu sớm hơn chút nữa chưa chắc giúp được nhiều.'],
  'Similar call times, very different arrival times',ghi(960,280,'Time from surge to four ready servers',m.lam)+bieudo([['Prepared',752,'752 ms',m.luc],['Cold start',3014,'3,014 ms',m.do]],{x:480,w:960,y:330,cao:430,c:56})+b(2,md('a',ghi(960,865,'Timeouts   ·   0 vs 451',m.do,68))), 3);

them('doan2', 'Xe vừa vào bến', [
  'Xe thứ ba vừa đến, lượng khách vẫn vậy mà mỗi xe lại trống thêm ghế.',
  'Tỉ lệ ghế có khách giảm từ tám mươi xuống khoảng năm mươi ba phần trăm.',
  'Cứ đến lượt kiểm tra, nếu mức ấy từ sáu mươi phần trăm trở xuống thì mình rút một xe.',
  'Lần kiểm tra tới, xe thứ ba ở lại, quay về hay chờ đủ khách?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Xe thứ ba quay về vì mức sử dụng đã xuống dưới ngưỡng, dù khách chẳng hề ít đi.',
  'Chờ thêm nghe hợp lý, nhưng mình quên ghi vào luật.'],
  'Remove at ≤60%. What happens at 53%?',cau3(hoiH('repeat'),460,['Stay','Go back at the next check','Wait for more passengers'],1,'reviewer/ngac'), 4);

them('lap', 'Lời gọi quen thuộc', [
  'Rút xong còn hai xe, tỉ lệ ấy lại lên tám mươi phần trăm, vượt ngưỡng gọi thêm là bảy mươi lăm phần trăm.',
  '{1}Bạn nghe quen không, đúng chiếc vừa đi lại được mời quay đầu.',
  '{2}Mình hạ ngưỡng rút xuống bốn mươi lăm phần trăm và cho bộ điều khiển nghỉ ba nhịp sau khi đổi.',
  'Trong mười sáu phút tải lên xuống của mô phỏng, số lần đổi giảm từ mười hai còn {a}một.'],
  'In this test, fleet changes fell from 12 to 1',(()=>{const strip=(y,arr,col)=>arr.map((n,i)=>hop(250+i*92,y-60*(n-2)-30,70,60*n,{n:col,r:10})).join('');return ghi(960,260,'Servers each minute   ·   16 minutes',m.lam)+b(1,strip(455,[3,2,3,2,2,3,2,3,2,3,3,2,2,3,2,2],m.nau)+ghi(960,610,'Remove at 60% or below   ·   12 changes',m.nau,48))+b(2,strip(765,Array(16).fill(3),m.luc)+md('a',ghi(960,918,'45% or below and a pause   ·   1 change',m.luc,48)));})(), 4);

them('tran', 'Bến còn chỗ không', [
  'Giờ bạn điều xe hỏi nếu khách cứ tới thì gọi thêm đến khi có tổng cộng bao nhiêu chiếc.',
  '{1}Mỗi xe vào bến cần chỗ đỗ, giống mỗi máy ứng dụng có thể xin một nhóm kết nối tới kho dữ liệu chung.',
  '{2}Trong ví dụ nối thẳng, kho có một trăm chỗ, dành ba cho quản trị đặc biệt và mười hai cho việc khác.',
  'Còn {a}tám mươi lăm chỗ cho ứng dụng.'],
  'Reserve database slots before counting servers',luoi(155,260,610,[[85,m.lam],[12,m.cam],[3,m.do]])+b(1,ghi(1300,335,'100 connections',m.lam,65))+b(2,ghi(1300,505,'3 reserved',m.do)+ghi(1300,635,'12 for other jobs',m.nau)+md('a',ghi(1300,830,'85 for the app',m.lam,70))), 5);

them('tien', 'Hai giới hạn', [
  'Mỗi máy có thể dùng mười hai chỗ, lấy tám mươi lăm chia mười hai rồi bỏ phần lẻ, {1}mình cho phép tối đa bảy máy.',
  '{2}Tính riêng khoản tiền giả định được phép chi trong một ngày có sự cố thì đủ thuê năm mươi tám máy.',
  '{3}Mình lấy số nhỏ hơn là {a}bảy, vì có tiền thuê xe vẫn chưa chắc bến còn chỗ.',
  'Lúc vắng cũng cần giữ đủ máy để chịu được một máy hỏng.'],
  'The tighter limit sets the maximum',tinh([['Connections','85 / 12','7 servers',m.lam],['Daily budget','$112.50 / $1.92','58 servers',m.nau],['Use the lower','min(7, 58)','7 servers',m.luc,'a']],{y:275,cao:640,c:54}), 5);

them('nghen', 'Cùng đợi một nơi', [
  'Ngay cả dưới trần bảy máy cũng có lúc mình nên đặt bộ đàm xuống.',
  '{1}Nếu mọi xe đều đợi cùng một lối ra đang bị chặn, thêm xe vào chỉ làm bến chật hơn.',
  '{2}Khi cả đội máy cùng đợi một bảng dữ liệu bị khoá, mình tìm chỗ {a}đang giữ khoá trước.',
  'Độ trễ cho biết khách đang chờ, còn phải xem họ chờ ở đâu mới quyết được có gọi máy hay không.'],
  'More servers cannot release a database lock',(()=>{const S=sodo();return S.nut('d',1510,560,'Locked table',{ic:'lock',m:m.do,w:490,h:290,c:55,mk:'a'})+b(1,xe(295,425,m.lam)+xe(295,710,m.lam)+mt(445,425,760,535)+mt(445,710,760,595)+bt('ban',920,565,200,m.do))+b(2,ghi(960,880,'Find the lock holder first',m.luc,66));})(), 5);

them('gio', 'Canh theo giờ hẹn', [
  'Nếu khách đến rải rác và xe chạy ra bến kịp, cứ nhìn hàng chờ mà gọi.',
  '{1}Nhưng trong bài thử mở đăng ký lúc tám giờ, chỉ một giây là tải từ bốn mươi lên ba trăm sáu mươi lượt mỗi giây.',
  '{2}Máy mới cần hai giây để khởi động, còn hai máy cũ gánh không nổi.',
  'Lúc này mình đã biết giờ hẹn thì nên {a}gọi trước.'],
  'The surge arrives before the new servers',ghi(960,270,'08:00   ·   40 → 360 requests per second',m.lam)+bieudo([['Demand rises',1,'1 s',m.do],['Server starts',2,'2 s',m.nau]],{x:590,w:945,y:330,cao:430,c:56})+b(2,md('a',ghi(960,865,'Schedule extra capacity before opening',m.luc))), 6);

them('nap', 'Thiếu danh sách', [
  'Mình gọi đủ xe nhưng quên đưa cho các bác tài danh sách đón khách, ai cũng phải quay về hỏi bến.',
  '{1}LabFlow cũng vậy, năm máy đã chờ sẵn mà nơi giữ bản sao để đọc nhanh, gọi là Redis, vẫn trống.',
  '{2}Khi không thấy danh sách, các máy cùng phải hỏi kho dữ liệu, trong lab mình mô phỏng đoạn chờ này.',
  'Mình {a}nạp sẵn danh sách phòng rồi thử đọc trước khi cho sinh viên vào.'],
  'Prepare the room list as well as the servers',(()=>{const S=sodo();return doimay(155,250,1610,180,5)+b(1,S.nut('r',395,640,'Redis',{ic:'layers',w:430,h:220,c:60})+S.nut('d',1520,640,'Database',{ic:'database',w:475,h:220,c:55})+ghi(960,645,'List missing',m.do,49)+mt(850,450,550,505,'',m.lam)+mt(1070,450,1370,505,'',m.do))+b(2,md('a',ghi(960,890,'Load the list and test a read first',m.luc)));})(), 6);

them('dau', 'Hai giây đầu', [
  'Nhìn đúng hai giây đầu của lần chạy trong lab nhé.',
  '{1}Đợi đông mới gọi máy thì chỉ khoảng một phần tư số lượt thành công.',
  '{2}Có sẵn năm máy thì tất cả đều xong, nhưng nếu chưa nạp danh sách, mốc chờ của nhóm chậm vẫn vượt mục tiêu.',
  '{3}Nạp sẵn rồi, mốc ấy còn khoảng {a}bốn mươi mốt phần nghìn giây, lúc này mình mới dám cất bộ đàm.'],
  'The first two seconds tell three different stories',bang2(['Strategy','Completed','p99'],[['React','168 / 701','350 ms',m.do],['5 ready, cold','701 / 701','161.5 ms',m.nau],['5 ready, warm','701 / 701','41.4 ms',m.luc,['a',2]]],{tu:1,c:58,chia:[.4,.31,.29],y:230,cao:560})+ghi(960,895,'Target p99 ≤ 100 ms',m.lam,55), 6);

them('cty', 'Hẹn cả giờ về', [
  'Ở công ty, bên phụ trách sự kiện chốt giờ mở với đội vận hành, rồi cả đội tập trước lịch đi và về.',
  '{1}Theo lịch mẫu, nửa giờ trước khi mở thì tăng máy, còn mười phút thì nạp dữ liệu và thử đọc.',
  '{2}Qua đỉnh, mình hạ dần số máy, đợi {a}lượt đang làm xong mới tắt.',
  'Hẹn cả hai chiều cùng lúc, kẻo hết khách rồi mình vẫn đều đặn trả tiền chờ.'],
  'Schedule the return trip at the same time',truc(260,515,1400,[[0,'−30 min'],[.33,'−10 min'],[.51,'Open'],[.95,'After peak']],{c:49})+b(1,bt('server',260,340,155,m.lam)+bt('layers',722,340,155,m.nau)+bt('door-open',974,340,155,m.luc)+ghi(535,780,'Add servers and warm up',m.lam,51))+b(2,bt('power',1590,340,155,m.nau)+md('a',ghi(1420,780,'Drain before stopping',m.luc,51))), 7);

them('kexau', 'Yêu cầu tốn tiền', [
  'Có người lại cố tình làm cho hàng chờ dài mãi, bằng những lượt tìm kiếm tốn công mà ít khi dùng lại được kết quả.',
  '{1}Nếu cứ thấy đông là gọi máy, chính mình phải trả tiền cho các lượt ấy.',
  '{2}Mình giới hạn tần suất theo tài khoản ngay từ cửa, đặt cảnh báo chi tiêu và {a}giữ trần số máy.',
  '{3}Khi đã đầy thì trả lời bận sớm để bảo vệ lượt đặt phòng.'],
  'Costly searches can keep the fleet busy',(()=>{const S=sodo();return S.nut('s',335,440,'Search',{ic:'search',w:400,h:245,c:58})+b(1,S.nut('a',955,440,'Scale out',{ic:'server',w:430,h:245,c:55})+S.nut('b',1570,440,'Bill rises',{ic:'coins',w:400,h:245,c:55,m:m.do})+S.day('s','a')+S.day('a','b'))+b(2,md('a',ghi(960,705,'Rate limits   ·   Alerts   ·   Server cap',m.luc,60)))+b(3,ghi(960,875,'Refuse excess work early',m.nau));})(), 7);

them('pv', 'Đổi ngưỡng được không', [
  'Anh thấy khách chờ lâu mà CPU vẫn thấp, hạ ngưỡng gọi máy xuống hai mươi lăm phần trăm được chứ?',
  '{1}Em sẽ xem {a}số lượt chưa xong trên mỗi máy và kiểm tra kho dữ liệu còn sức không.',
  'Nếu phần lớn thời gian là chờ dữ liệu, máy làm được ít việc hơn thì mức dùng bộ xử lý còn có thể giảm.',
  '{2}Chỉ đáp cứ hạ ngưỡng là xong thì vẫn đang nhìn vòng tua để đếm khách.'],
  '“Should we lower the CPU trigger to 25%?”',pvH('activity','Check in-flight work and database load','“Just lower the trigger”',{c:52}), 8);

them('bt', 'Tập một vòng điều xe', [
  'Bạn thử kéo dài thời gian chờ dữ liệu trong lab rồi xem luật dựa vào bộ xử lý có gọi thêm máy không.',
  'Sau đó ghi giờ phát lệnh và giờ máy mới đầu tiên nhận được việc, lấy hiệu để biết mình phải đợi bao lâu.',
  'Cuối cùng, mình giữ nguyên số máy đã gọi trước rồi so hai giây đầu khi có và chưa có danh sách phòng trong Redis.'],
  'Replay the dispatch decision',viec('Keep a dispatch log',['Increase the wait for data','Time the first ready server','First 2 seconds with and without warm Redis'],'coder/viet'), 8);

them('tom', 'Radio im rồi', [
  'Đến lượt bạn cầm bộ đàm, nhớ {1}nhìn hàng khách và {2}tính cả thời gian xe đi tới bến.',
  '{3}Gọi trong giới hạn chỗ đỗ và tiền thuê, rồi {4}gặp chuyến đã hẹn thì chuẩn bị cả xe lẫn danh sách từ trước.',
  'Xe đã chạy, chị kế toán đặt hai xấp giấy trước mặt mình.',
  'Chia tiền xăng cho số vé đã dùng, mỗi người lên xe tốn bao nhiêu?'
],
  'Call early enough for passengers to board',tom4([['users','Signal','Count work',m.lam,m.nenLam],['clock','Delay','Time readiness',m.cam,m.nenCam],['lock','Limits','Slots and cost',m.nau,m.nenCam],['calendar-days','Schedule','Warm up first',m.luc,m.nenLuc]],'coder/mung','Next up: cost per user').replaceAll('font-size="38"','font-size="44"'));
