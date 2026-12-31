import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 2.2 — Khoang hành lý và xe dự phòng. Số lấy từ: goc/vhl-2-2.vi.txt, demo 1–4.
export const meta={so:'2.2',slug:'02-02-headroom',web:'vhl-2-2-headroom',ten:'Đo năng lực một node, khoảng dư, N+1 và điểm gãy',en:'Measuring one node’s capacity, headroom, N+1 and the breaking point',icon:'🧳',moc:'Rút một xe',sau:'2.3 · Tự co giãn và tăng máy trước sự kiện',chuong:CH[2],
 bar:[['luggage','Baggage'],['timer','Open load'],['chart-line','Breaking point'],['database','Shared slots'],['gauge','Headroom'],['server','One down'],['shield','Safeguards'],['flag','Your turn']],lienKet:[['Kiểm thử','cuongthai.com/courses/testing','cty']],
 hoi:['Dư bốn mươi mốt phần trăm có chịu được mất một máy?','Còn tuỳ máy ấy chiếm bao nhiêu phần của cụm.','Tính lại sức phục vụ sau khi rút máy rồi đo thời gian chờ.']};
const nhan=(x,y,s,mau=m.xam,c=56)=>T(x,y,s,{m:mau,c,giua:true});
const khoang=(x,y,day)=>hop(x,y,710,245,{v:m.lam,day:8,n:m.nenLam,r:35})+Array.from({length:4},(_,i)=>bt('luggage',x+100+170*i,y+120,145,i<day?m.lam:'#becbd4')).join('');

them('on', 'Hai khoang đều còn chỗ', [
  'Bác tài vừa mở khoang hành lý đã nhờ mình chuyển hết va li sang xe bên cạnh.', 'Lúc ấy mới tám giờ năm phút mà xe mình phải nằm lại bến.',
  'Mình mở cả hai khoang ra xem, bên nào cũng còn chỗ. Thế mà chuyển được một lúc thì cửa khoang bên kia không đóng được nữa.',
  'Hai máy chủ của LabFlow cũng có thể gặp cảnh ấy. Mình sẽ cùng bạn đo sức từng máy rồi tính xem cần dự phòng bao nhiêu.'
],
  bia('Will the\nbags fit?', 'Server capacity and spare room',bt('luggage',1440,360,250,m.nau)+nv('researcher/lo',1440,945,415)));

them('khoang', 'Chiếc va li dưới đất', [
  'Ví dụ mỗi khoang vừa bốn va li, xe mình có ba chiếc còn xe kia có hai.',
  '{1}Nhìn riêng thì khoang nào cũng rộng rãi, nhưng khi gom lại mình cần chỗ cho {a}năm chiếc.',
  '{2}Chiếc cuối cùng phải nằm dưới đất, dù mình đã rất cẩn thận quay bánh xe vào trong.',
  'Với máy chủ, mình cũng thử gom việc lại như thế, chỉ có cách đo sức chứa là khác.'],
  'Free space on both coaches can still fall short',khoang(160,230,3)+khoang(1050,230,2)+b(1,mt(530,510,735,620)+mt(1390,510,1185,620)+md('a',nhan(960,550,'3 + 2 = 5')))+b(2,khoang(605,670,4)+bt('luggage',1480,775,170,m.do)+nhan(1630,905,'1 left',m.do)), 1);

them('hendo', 'Chậm đến đâu', [
  'Ở bến, xếp vừa mà đến giờ xe chạy vẫn chưa xong thì khách cũng trễ hẹn.',
  '{1}Trong bài thử một máy, mình xếp thời gian trả lời từ nhanh đến chậm, rồi nhìn mốc bao phủ chín mươi chín phần trăm lượt đầu.',
  '{2}Mốc ấy phải trong vòng {a}một trăm phần nghìn giây và tỉ lệ lỗi dưới nửa phần trăm.',
  'Phải giữ được cả hai thì mình mới tính mức tải ấy vào kế hoạch.'],
  'Passing takes both speed and reliability',luoi(175,260,610,[[99,m.lam],[1,m.cam]])+b(1,nhan(1295,345,'99th percentile',m.lam,66))+b(2,md('a',nhan(1295,565,'p99 ≤ 100 ms',m.luc,80))+nhan(1295,775,'Errors < 0.5%',m.luc,72)), 1);

them('mo', 'Khách không chờ nhau', [
  'Lúc mình đang loay hoay xếp va li thì khách vẫn mang đồ đến, có lúc mấy người đến sát nhau.',
  '{1}Muốn thử đúng cảnh ấy, mình hẹn sẵn các thời điểm gửi yêu cầu, xen kẽ khoảng ngắn với khoảng dài.',
  '{2}Cứ đến giờ là gửi, {a}không chờ lượt trước xong, cách này gọi là thử tải mở.',
  'Nếu máy chậm mà mình cũng tự chậm theo thì hàng chờ trông đẹp hẳn.'],
  'Open load keeps arriving during a slow reply',tt([['Generator','timer',m.nau],['Server','server',m.lam]],[[1,2,'First request',0],[1,2,'Next arrival',1],[1,2,'Another arrival',2,{mk:'a'}],[2,1,'First reply',2,{tra:true,m:m.luc}]],{c:54}), 2);

them('bac', 'Thử từng bậc', [
  'Mình dùng một máy mô phỏng có sáu chỗ xử lý song song, mỗi chỗ làm xong một lượt lại nhận lượt khác.',
  '{1}Cứ năm yêu cầu có bốn lượt xem phòng và một lượt đặt, giữ nguyên tỉ lệ ấy suốt bài thử.',
  '{2}Mình tăng nhịp gửi từng bậc, mỗi bậc {a}mười giây.',
  'Phần xử lý ở đây chỉ giả lập thời gian chờ, nên đừng mang con số này đi thuê máy thật nhé.'],
  'Keep the mix fixed as arrivals increase',doimay(190,255,450,350,1)+nhan(415,700,'6 slots',m.lam,64)+b(1,phan(765,310,985,165,[['4 reads',4,m.lam],['1 write',1,m.nau]],{c:46}))+b(2,truc(795,670,930,[[.04,'50/s'],[.33,'90/s'],[.62,'125/s'],[.91,'150/s']],{c:48})+md('a',nhan(1250,865,'10 seconds per step',m.luc))), 2);

them('cong', 'Nơi đường cong đổi hướng', [
  'Đọc từ trái qua nhé, mỗi chấm là một bậc tải máy thử vừa chạy.',
  '{1}Ở ba bậc đầu, mốc trả lời cho chín mươi chín phần trăm lượt gần như đi ngang.',
  '{2}Đến khoảng một trăm năm mươi lượt mỗi giây, đường cong bắt đầu nhấc lên rõ rệt.',
  'Mình gọi khúc cong ấy là {a}đầu gối, nó có thể đổi chỗ nếu việc nặng hơn.'],
  'Where does p99 start to climb?',(()=>{const D=[[50,46.8],[90,46.3],[125,50.5],[150,62.8],[185,78.2]];return dothi([['',m.lam,D.slice(0,3),1],['',m.nau,D.slice(2),2]],{x:255,w:1240,mx:190,my:100,y:820,h:510,vx:D.map(([v])=>[v,String(v)]),vy:[[50,'50'],[100,'100']],ty:'p99 (ms)',tx:'Target requests per second',c:60}).replaceAll('font-size="38"','font-size="44"')+D.map(([x,y],i)=>b(i<3?1:2,'<circle cx="'+(255+x*1240/190)+'" cy="'+(820-y*5.1)+'" r="13" fill="'+(i<3?m.lam:m.nau)+'"/>')).join('')+b(2,md('a',nhan(1234,325,'Knee',m.nau,56))+mt(1234,370,1234,475,'',m.nau))})(), 3);

them('gay', 'Thêm việc mà xong ít hơn', [
  'Trong lần đo này, {1}vừa tăng lên hai trăm mười lăm lượt mỗi giây thì đã có hàng trăm lượt hết hạn chờ.',
  '{2}Đẩy lên hai trăm năm mươi thì mỗi giây chỉ còn {a}sáu mươi tám lượt thành công.',
  'Máy vẫn bận vì có những việc khách đã bỏ cuộc mà nó còn làm tiếp.',
  'Đấy là dấu hiệu mình đã đi qua điểm gãy.'],
  'More arrivals can mean fewer successes',nhan(960,275,'Target rate    →    Successful requests per second',m.nau,55)+bieudo([['215/s',179.3,'179.3',m.cam],['250/s',68,'68',m.do,'a']],{y:335,cao:450,c:62,x:425,w:1050})+b(2,nhan(960,875,'Timeouts rise from 271 to 1,750',m.do)), 3);

them('doan1', 'Mốc nào để xếp xe', [
  'Bậc cao nhất còn đạt là một trăm tám mươi lăm lượt mỗi giây.',
  'Máy có sáu chỗ, mỗi lượt mất trung bình hai mươi tám phần nghìn giây.',
  'Chia sáu cho thời gian ấy tính bằng giây, mình được trần lý thuyết khoảng hai trăm mười bốn lượt mỗi giây.',
  'Muốn chừa chỗ ngay từ đầu vùng cong, bạn lấy một trăm năm mươi, một trăm tám mươi lăm hay hai trăm mười bốn?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình lấy một trăm năm mươi nhé, vì bậc cuối còn đạt đã sát vùng chờ lâu.',
  'Còn trần lý thuyết thì chẳng tính thời gian xếp hàng.'],
  'Which rate leaves room at the start of the knee?',cau3(hoiH('gauge'),460,['150 requests per second','185 requests per second','214 requests per second'],0,'tutor/nghi'), 3);

them('giu', 'Chỗ dỡ hành lý', [
  'Có khi xe đến vẫn đều, nhưng xe trước dỡ hành lý lâu hơn nên xe sau không có chỗ đỗ.',
  '{1}Khi bến hoạt động ổn định, mình lấy số xe vào đỗ mỗi giờ nhân với thời gian đỗ trung bình tính bằng giờ.',
  '{2}Bạn sẽ biết {a}trung bình bao nhiêu chỗ đang bận, đó là định luật Little.',
  'Giờ thay chỗ đỗ bằng kết nối mà ứng dụng mượn để hỏi cơ sở dữ liệu nhé.'],
  'Longer stays keep more bays occupied',(()=>{const S=sodo();return S.nut('x',350,460,'Parking arrivals/h',{ic:'bus',w:470,h:290,c:54})+b(1,nhan(650,460,'×',m.nau,80)+S.nut('t',960,460,'Mean hours',{ic:'clock',w:475,h:290,c:54}))+b(2,nhan(1270,460,'=',m.nau,80)+S.nut('b',1570,460,'Busy bays',{ic:'map-pin',w:440,h:290,c:55,m:m.luc,mk:'a'})+nhan(960,805,'Mean occupancy = rate × mean stay',m.luc,65));})(), 4);

them('ketnoi', 'Mượn lâu gấp tám', [
  'Bài thử tiếp theo có mười hai kết nối, mỗi giây cần làm một trăm mười lượt.',
  '{1}Mỗi lượt giữ một kết nối trung bình hai mươi phần nghìn giây, đổi ra giây rồi nhân lên thì cần trung bình hai phẩy hai chỗ.',
  '{2}Nếu giữ lâu gấp tám, muốn theo kịp sẽ cần trung bình {a}gần mười tám chỗ.',
  'Bến chỉ có mười hai, nên phần còn lại phải chờ dù lượng khách chẳng tăng.'],
  'Twelve connections cannot cover the slower case',nhan(960,265,'110 requests per second   ·   12 slots',m.lam)+cdung([['110 × 0.020 s',2.2,m.luc],['110 × 0.160 s',17.6,m.do,'a']],{tu:1,h:438,y:840,c:54,cn:53,tran:12,trant:'12 slots'}), 4);

them('du', 'Đo phần để trống', [
  'Quay lại kế hoạch tháng chín của LabFlow, mình làm tròn đỉnh dự kiến thành một trăm bảy mươi bảy lượt mỗi giây.',
  '{1}Hai máy cùng định mức một trăm năm mươi cho tổng ba trăm, nếu chia việc đều và phía sau còn đủ kết nối.',
  '{2}Lấy đỉnh chia cho tổng ấy, mình dùng năm mươi chín phần trăm.',
  'Phần để trống là {a}bốn mươi mốt phần trăm, gọi là khoảng dư.'],
  'Measure headroom against the planned capacity',nhan(960,280,'September peak   ·   177 requests per second',m.lam)+b(1,nhan(960,460,'2 × 150 = 300 requests per second',m.nau,68))+phan(150,590,1620,185,[['Used  59%',59,m.lam,2],['Spare  41%',41,m.luc,2,'a']],{c:62})+b(2,nhan(960,895,'177 / 300 = 59%',m.lam,60)), 5);

them('doan2', 'Mất nửa đội xe', [
  'Hai máy giống nhau đang dư bốn mươi mốt phần trăm, bây giờ rút một máy và giữ nguyên lượng việc.',
  'Máy còn lại sẽ dưới định mức, vừa đúng hay vượt định mức?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Vượt rồi, vì mất một máy là mất nửa sức cả cụm, nhiều hơn phần mình để trống.',
  'Giờ mình mới hiểu vì sao cửa khoang hành lý không đóng được.'],
  'One of two servers stops. Where does that leave us?',cau3(hoiH('server-off'),460,['Below the rating','Right at the rating','Above the rating'],2,'buddy/ngac'), 5);

them('vuot', 'Vượt mốc nào', [
  'Cụ thể, {1}một trăm bảy mươi bảy chia cho một trăm năm mươi là một trăm mười tám phần trăm định mức.',
  '{2}Mình đã dùng hết phần dự phòng, nhưng chưa thể bảo máy đã gãy.',
  'Trong lab, máy phát nhắm tới {a}một trăm tám mươi lăm lượt mỗi giây.',
  'Thực tế máy chỉ gửi được trung bình một trăm bảy mươi bảy lượt mỗi giây.',
  'Tất cả đều thành công, nên tỷ lệ lỗi bằng không.'
],
  'Over the rating does not prove failure',doimay(170,245,600,330,2,{hong:[1]})+b(1,nhan(1310,410,'177 / 150 = 118%',m.nau,76))+b(2,truc(180,795,1550,[[.1,'150 rated',m.lam],[.432,'177 now',m.nau],[.9,'215 failed',m.do]],{c:48})+md('a',nhan(849,655,'185/s target · 177/s sent · 0% errors',m.luc,46))+mt(849,700,849,775,'',m.luc)), 5);

them('themxe', 'Thêm một chiếc', [
  'Mình gọi số máy ít nhất đủ gánh đỉnh theo định mức là N, ở đây là hai.',
  '{1}Chuẩn bị thêm một máy để mất một vẫn đủ hai, đó là {a}N cộng một.',
  '{2}Nếu một máy đã rút ra bảo trì mà còn muốn chịu thêm một máy hỏng thì cần bốn.',
  'Với giá minh hoạ trong bài, mình trả thêm hai mươi bốn đô la mỗi tháng cho chiếc thứ tư.'],
  'Count maintenance and failure separately',md('a',nhan(420,315,'N + 1',m.lam,64))+b(1,doimay(820,210,750,215,3,{hong:[2]})+nhan(420,440,'$72 / month',m.lam,50))+b(2,nhan(420,650,'N + 2',m.luc,64)+nhan(420,770,'$96 / month',m.luc,50)+doimay(820,555,1000,215,4,{hong:[2],tat:[3]})+nhan(1280,890,'2 serving   ·   1 failed   ·   1 in repair',m.nau,48)), 6);

them('lon', 'Đổi sang đội lớn', [
  'Nhưng thử tính cho dịch vụ lớn cần một nghìn tám trăm lượt mỗi giây xem sao.',
  '{1}Theo định mức cũ cần mười hai máy, thêm một là mười ba.',
  '{2}Nếu muốn chừa ba mươi lăm phần trăm lúc đủ máy, mình lấy sáu mươi lăm phần trăm định mức.',
  'Vậy mỗi máy nhận chín mươi bảy phẩy năm lượt mỗi giây.',
  '{3}Chia rồi làm tròn lên thành {a}mười chín máy, mình lấy số lớn hơn để thoả cả hai yêu cầu.'],
  'For a larger fleet, headroom may cost more',nhan(960,275,'1,800 requests per second',m.lam,63)+tinh([['One spare','1,800 / 150 + 1','13 servers',m.lam],['65% target','150 × 0.65','97.5 req/s',m.nau],['Round up','1,800 / 97.5','19 servers',m.luc,'a']],{y:355,cao:585,c:54}), 6);

them('dien', 'Rút thật một máy', [
  'Thử rút máy trong lab nhé, lần này dùng cụm khác, mỗi máy chỉ có bốn chỗ xử lý.',
  '{1}Bộ chia việc chuyển yêu cầu mới sang các máy còn chạy, trong khi tải vẫn nhắm tới hai trăm hai mươi lăm lượt mỗi giây.',
  '{2}Từ ba máy còn hai, khoảng sáu mươi chín phần trăm lượt sau đó thành công.',
  '{3}Từ bốn còn ba thì {a}cả năm trăm lẻ ba lượt sau đều xong.'],
  'Compare new requests after a server fails',b(1,nhan(960,270,'Load balancer   ·   225 requests per second',m.lam))+b(2,doimay(170,360,780,230,3,{hong:[2]})+nhan(1410,470,'337 / 490 OK',m.do,72))+b(3,doimay(170,665,1040,230,4,{hong:[3]})+md('a',nhan(1480,775,'503 / 503 OK',m.luc,70))), 6);

them('do', 'Hai lượt đang dở', [
  'Đừng vội đóng sổ khi thấy tất cả lượt mới đều thành công, vì mình vừa đếm những lượt gửi sau khi máy hỏng.',
  '{1}Ngay lúc ngắt máy, {a}hai lượt gửi từ trước vẫn đang xử lý trên máy ấy nên bị ngắt giữa chừng.',
  '{2}Xe dự phòng chở được khách đến sau, nhưng va li trong khoang xe hỏng đâu tự nhảy sang xe mới.',
  'Vì thế mình ghi riêng cả những lượt đang xử lý lúc ngắt.'],
  'Two earlier requests were still in flight',tt([['Client','user',m.nau],['Failed node','server-off',m.do],['Survivor','server',m.luc]],[[1,2,'2 in flight',0],[2,1,'Interrupted',1,{rot:true,m:m.do,mk:'a'}],[1,3,'New requests',2,{}],[3,1,'503 completed',2,{tra:true,m:m.luc}]],{c:47}), 6);

them('kexau', 'Đừng loại cả đội', [
  'Kẻ xấu có thể liên tục đòi xuất báo cáo nặng, khiến máy bận tới mức chậm trả lời cả câu hỏi còn chạy không.',
  '{1}Nếu bộ chia việc cứ thấy chậm là loại máy, việc sẽ dồn sang các máy khác rồi chúng cũng chậm theo.',
  '{2}Mình giới hạn lượt xuất, giữ {a}phép kiểm thật nhẹ và giới hạn số máy được loại cùng lúc.',
  'Quá sức thì báo bận sớm để làm nốt việc đã nhận.'],
  'Slow checks can shrink the fleet again',(()=>{const S=sodo();return S.nut('r',360,465,'Reports',{ic:'file-text',m:m.nau,w:440,h:250,c:56})+b(1,S.nut('c',960,465,'Slow check',{ic:'timer',m:m.do,w:455,h:250,c:52})+S.nut('e',1560,465,'Ejection',{ic:'server-off',m:m.do,w:430,h:250,c:56})+S.day('r','c')+S.day('c','e'))+b(2,nhan(360,785,'Limit exports',m.luc,50)+md('a',nhan(960,785,'Cheap checks',m.luc,50))+nhan(1560,785,'Cap ejections',m.luc,50));})(), 7);

them('cty', 'Đo lại sau khi đổi', [
  'Ở công ty, đội vận hành cùng nhóm làm ứng dụng chọn mức dự phòng theo việc khách có thể đợi bao lâu.',
  '{1}Mỗi quý và sau bản phát hành lớn, họ dùng máy riêng phát tải vào môi trường thử có dữ liệu và dịch vụ phía sau giống thực tế.',
  '{2}Nhóm so lại {a}định mức từng phiên bản rồi diễn tập mất máy.',
  'Chứ thay cả khoang xe mà vẫn dán nhãn sức chứa cũ thì mình hơi lo.'],
  'Retest the rating after major changes',tramB([['timer','Separate generator',m.lam],['database','Real dependencies',m.nau],['server-off','Failure drill',m.luc]],{y:470,c:50,r:115,buoc:i=>i===2?2:1})+b(2,md('a',nhan(960,855,'Compare capacity across releases',m.luc,64))), 7);

them('pv', 'Câu hỏi về sức máy', [
  'Em đo trần một máy khoảng hai trăm mười bốn lượt mỗi giây, vậy hai máy gánh bốn trăm lượt được chứ?',
  '{1}Em sẽ lấy {a}định mức đã thử, ở đây hai máy chỉ được ba trăm, rồi tính tiếp khi rút một máy.',
  'Em còn kiểm tra kết nối ở kho dữ liệu dùng chung.',
  '{2}Nếu chỉ nhân đôi trần lý thuyết rồi gật đầu thì mình quên mất khách phải đợi bao lâu.'],
  '“Can two servers handle 400 requests per second?”',pvH('gauge','Plan for 300, then test a loss','“Double the theoretical limit”',{c:52}), 8);

them('bt', 'Ba phép thử', [
  'Bạn thử tăng thời gian xử lý trung bình trong mô phỏng lên bốn mươi hai phần nghìn giây rồi tìm bậc cao nhất còn đạt.',
  'Tiếp theo, giữ lượng yêu cầu đến như cũ và đo số kết nối bận khi kho dữ liệu trả lời chậm hơn.',
  'Cuối cùng, rút một máy trong cụm thử, đếm riêng lỗi ở nhóm gửi trước và nhóm gửi sau lúc rút.'],
  'Record what changed after each test',viec('Run three lab checks',['Find the last passing step at 42 ms','Count busy connections','Split errors by arrival time'],'coder/viet'), 8);

them('tom', 'Đóng cửa khoang', [
  'Trước khi đóng cửa khoang, mình {1}đo sức từng máy theo thời gian chờ và lỗi, rồi {2}xem mỗi việc giữ chỗ bao lâu.',
  '{3}Tính phần còn trống lúc đủ máy và {4}thử lại lúc rút một máy ra.',
  'Nếu chỉ đông một lúc, mình có thể gọi thêm xe rồi trả ngay sau chuyến.',
  'Nhưng phải gọi sớm bao lâu để xe kịp đón khách?'
],
  'Check both the full fleet and the survivors',tom4([['timer','Rating','Delay and errors',m.nau,m.nenCam],['database','Slots','Mean stay',m.lam,m.nenLam],['gauge','Headroom','Free capacity',m.luc,m.nenLuc],['server-off','N + 1','Test a loss',m.do,m.nenDo]],'coder/mung','Next up: autoscaling').replaceAll('font-size="38"','font-size="44"'));
