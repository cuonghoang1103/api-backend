import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 0.8 — Vận hành bằng lời đời thường. Số lấy từ: thí nghiệm 1, 2, 3, lịch sử nghề và các sự cố Meta, CrowdStrike trong goc/vhl-0-8.vi.txt.
export const meta = {
  so: '0.8', slug: '00-08-bat-dau-tai-day', web: 'vhl-0-8-bat-dau-tai-day',
  ten: 'Vận hành bằng lời đời thường', en: 'Keeping services running', icon: '🛠️', moc: 'Vận hành', sau: '0.9 · Bắt đầu tại đây (2/2)', chuong: CH[0],
  bar: [['building', 'The lift'], ['layers', 'Busy hours'], ['timer', 'Changing versions'], ['gauge', 'Time limits'], ['activity', 'The trade'], ['shield-check', 'Outages'], ['users', 'Safe changes'], ['flag', 'Your turn']],
  hoi: ['Máy đang chạy thì người dùng đã đặt được phòng chưa?', 'Chưa chắc, còn phải thử cả đường đi của lượt đặt.', 'Xem kết quả và thời gian chờ từ phía sinh viên.'], lienKet: []
};

const chu = (x,y,t,mau,c=54) => T(x,y,t,{c,m:mau,giua:true});
const nhan = (t,mau=m.nau) => chu(960,875,t,mau,54);
const duong = (D,t,mau=m.luc) => tramB(D,{y:470,r:115,c:50}) + md('a',nhan(t,mau));
const soSanh = (D,t) => bieudo(D,{y:250,cao:528,x:630,w:860,c:50}) + md('a',nhan(t));
const tong = (D,t) => nv('coder/mung',1525,945,455)+noi(1235,225,575,t,{c:46,duoi:1525})+
  D.map(([ic,h,p,mau],i)=>b(i+1,bt(ic,195,310+i*175,115,mau)+
    T(300,310+i*175,h+' · '+p,{a:'start',m:mau,c:50,giua:true,w:900,d:2}))).join('');

them('on', 'Thang chạy mà người vẫn đợi', [
  'Tám giờ sáng, bạn đứng ở tầng trệt bấm gọi thang máy, còn bác bảo vệ cứ chỉ lên bảng báo tầng.',
  'Thang vẫn chạy đấy, nhưng cứ đến tầng bạn là nó đã đầy người.',
  'Giờ đổi sang trang đặt phòng, máy chủ vẫn trả lời mà sinh viên cứ chờ mãi thì ai lo?',
  'Mình sẽ kể bạn nghe nghề vận hành ra đời từ câu hỏi ấy, rồi xem vì sao có ngày cả mạng xã hội đứng hình.'
], bia('Keeping services\nrunning','The lift works. Can you get in?',bt('building',1440,360,250,m.cam)+nv('tutor/chi',1440,945,410)));

them('nghe', 'Ai lo sau ngày bàn giao', [
  'Lúc bàn giao thang, {1}người lắp chỉ cần cho bạn xem nó đi lên rồi đi xuống được.',
  'Nhưng khi cả nhà chuyển vào, {2}ban quản lý còn phải tính giờ nào đông, lúc nào sửa và làm sao đưa người ra nếu thang kẹt.',
  'Với phần mềm cũng vậy, {3}từ lúc có người dùng thật, bạn phải lo {a}họ làm được việc mỗi ngày.',
  'Đó là vận hành.'
], 'Operations starts when people rely on you',
  duong([['wrench','Install',m.cam],['users','Move in',m.lam],['building','Keep it running',m.luc]],'Can residents get where they need to go?'), 1);

them('nut', 'Một nút bấm đi xa', [
  'Bạn thử nhìn đường đi của lần bấm nút gọi thang nhé.',
  'Nút sáng lên vì {1}bộ điều khiển nhận được tín hiệu, nhưng còn phải {2}điều được cabin đến đón bạn.',
  'Trên trang đặt phòng, {3}máy ứng dụng nhận yêu cầu rồi {4}kiểm tra xem còn chỗ không.',
  'Máy phải giữ được chỗ và ghi đơn thành công rồi mới gửi bạn {a}mã xác nhận.', 'Chứ bấm cho đèn sáng thì mình cũng làm được.'
], 'A lit button only confirms a call',
  tt([['Resident','user',m.nau],['Controller','cpu',m.lam],['Lift','building',m.luc]],[[1,2,'Call',1],[2,1,'Light on',1,{tra:true}],[2,3,'Send car',2],[3,1,'Doors open',2,{tra:true}]],{c:52,cao:490})+b(3,chu(340,824,'Booking request',m.nau))+b(4,mt(600,824,1100,824,'Reserve and save',m.lam)+md('a',chu(1470,824,'Confirmation',m.luc))), 1);

them('dong', 'Cả nhà cùng đi', [
  'Cũng cái thang đó, {1}ba bạn đi thử lúc vắng thì tha hồ chọn chỗ đứng.',
  'Đến giờ đi làm, {2}cả nhà cùng xuống thì người đến sau phải đợi, rồi thấy lâu quá lại bấm thêm.',
  'Trên mạng, mỗi lần bấm lại có thể {3}gửi thêm một yêu cầu thật, khiến máy đã bận càng bận hơn.',
  'Cái vòng {a}chờ lâu rồi thử lại ấy có thể làm cả trang tê liệt.'
], 'Retries can make a busy service slower',
  bt('server',1650,540,230,m.lam)+chu(1650,725,'Busy server',m.lam,48)+
  b(1,chu(320,305,'Quiet hour',m.lam,48)+[0,1,2].map(i=>bt('user',640+i*125,305,95,m.lam)).join(''))+
  b(2,chu(320,530,'Rush hour',m.cam,48)+
    Array.from({length:5},(_,i)=>bt('user',640+i*125,530,95,m.cam)).join('')+ten(1240,530,1500,530,{m:m.cam}))+
  b(3,chu(320,740,'After retries',m.do,48)+
    Array.from({length:7},(_,i)=>bt(i<5?'user':'rotate-ccw',640+i*125,740,95,i<5?m.cam:m.do)).join('')+
    md('a',nhan('Longer waits trigger more retries',m.do))), 2);

them('doan1', 'Chọn người cần hỏi', [
  'Giờ bác bảo vệ bảo trung bình ai cũng đợi ít thôi, còn bạn vừa đứng chờ mãi.',
  'Nếu chỉ được xem thêm một thứ, bạn chọn số tầng, thời gian của nhóm đợi lâu nhất hay số lần đèn sáng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn nhóm đợi lâu nhất, vì mức trung bình dễ che mất chuyện của bạn, còn đèn sáng đâu có đưa bạn lên nhà.'
], 'The average looks fine. What would you check?',
  cau3(hoiH('clock'),460,['Number of floors','The longest waits','How often the light came on'],1,'reviewer/nghi'), 2);

them('duoi', 'Một người đứng lại', [
  'Lấy ví dụ có một trăm lượt đặt phòng, {1}chín mươi chín lượt xong nhanh, còn {2}một lượt đợi đến mười giây rồi hết giờ.',
  'Nếu chỉ nhìn trung bình, bạn dễ bỏ qua đúng người đang sắp bấm lại.',
  'Nên mình xếp các lượt từ nhanh đến chậm rồi nhìn {a}những lượt cuối hàng.',
  'Lúc ấy bạn mới thấy chuyện mà bác bảo vệ bỏ sót.'
], 'One long wait can hide in an average',
  luoi(180,230,680,[]) + b(1,luoi(180,230,680,[[99,m.lam]])+chu(1360,380,'99 quick replies',m.lam,64))+b(2,luoi(180,230,680,[[99,m.lam],[1,m.do]])+md('a',chu(1360,645,'1 timeout after 10 s',m.do,62))), 2);

them('sua', 'Sửa thang khi đang chở người', [
  'Đến hôm sửa thang, bạn gặp một chuyện khó hơn, vì trong thang vẫn có người.',
  'Ban quản lý phải {1}chuyển khách mới sang thang khác, {2}để chuyến đang đi tới nơi rồi {3}mới ngắt điện.',
  'Với trang đặt phòng, mình cũng chuyển lượt mới sang máy khác và chờ máy cũ trả lời xong.',
  'Cách ấy gọi là {a}tắt êm, còn tắt ngay thì nhanh cho người đứng ngoài thôi.'
], 'Let the last trip finish before shutdown',
  bt('users',270,525,180,m.lam)+chu(270,690,'New arrivals',m.lam,48)+
  b(1,mt(395,480,705,325,'Redirect',m.lam,{dy:-105})+bt('building',845,325,180,m.lam)+chu(845,465,'Other lift',m.lam,48))+
  hop(715,560,270,230,{n:m.nenCam,v:m.cam,day:7})+bt('users',850,675,150,m.cam)+
  b(2,mt(1010,675,1270,675,'Arrive',m.luc,{dy:-60})+bt('door-open',1410,675,175,m.luc)+chu(1410,810,'Passengers exit',m.luc,48))+
  b(3,bt('power-off',1500,330,185,m.do)+chu(1500,475,'Switch off last',m.do,48)+md('a',nhan('Graceful shutdown'))), 3);

them('doan2', 'Chọn lúc tắt', [
  'Trong phòng thử, mình gửi mười lượt đặt phòng rồi ra lệnh tắt khi sáu lượt còn đang chạy.',
  'Nếu ngắt ngay mọi kết nối thì bao nhiêu lượt nhận được trả lời, cả mười, sáu hay bốn?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỉ bốn lượt đã xong, vì sáu lượt kia còn đang trên đường nên chưa có câu trả lời để gửi về.'
], 'Ten bookings, six still in progress',
  cau3(hoiH('power'),460,['All ten','Six replies','Four replies'],2,'buddy/ngac'), 3);

them('doi', 'Chờ thêm một chút', [
  'Máy thử đo được {1}tắt ngay chỉ mất một phần nghìn giây, nhưng sáu lượt bị ngắt.',
  'Còn khi {2}đợi cho xong, máy mất khoảng một trăm bảy mươi phần nghìn giây và {a}cả mười lượt đều nhận được trả lời.',
  'Mình chịu chậm thêm một chút để sinh viên khỏi phải đặt lại.',
  'Dù vậy vẫn phải đặt hạn chờ, kẻo một lượt treo giữ cả đội đứng đó đến sáng.'
], 'A short wait saves six replies in the lab',
  soSanh([['Abrupt · 1 ms',4,'4 of 10',m.do],['Graceful · 170 ms',10,'10 of 10',m.luc]],'Replies received before shutdown'), 3);

them('gio', 'Một tháng được hỏng bao lâu', [
  'Chờ bao lâu thì được, và cả tháng có thể mất dịch vụ bao lâu?',
  'Giả sử đội hứa trang đặt phòng chạy được {1}chín mươi chín phẩy chín phần trăm thời gian trong ba mươi ngày.',
  'Mỗi ngày có hai mươi bốn giờ, mỗi giờ sáu mươi phút, nên {2}nhân lên được bốn mươi ba nghìn hai trăm phút.',
  'Lấy {3}một phần nghìn số đó, bạn còn {a}khoảng bốn mươi ba phút để xử lý mọi lần gián đoạn.'
], 'How much downtime fits in thirty days?',
  dongho(295,534,165,0.999,'99.9%',m.luc,{c:70,p:'30 days'})+b(1,chu(1130,365,'0.1% downtime',m.lam,64))+b(2,chu(1130,550,'30 × 24 × 60 = 43,200 minutes',m.xam,62))+b(3,md('a',chu(1130,748,'43,200 × 0.001 = 43.2 minutes',m.do,62))), 4);

them('themso', 'Thêm một số chín', [
  'Nếu bạn thêm một số chín vào lời hứa, {1}quỹ hơn bốn mươi ba phút {2}co lại còn {a}hơn bốn phút.',
  'Lúc ấy đợi người trực mở máy rồi mới tìm cách chuyển khách sang thang khác thì dễ quá giờ.',
  'Đội phải chuẩn bị cách chuyển tự động và có máy dự phòng, mà cả hai đều tốn tiền.',
  'Thế nên chọn mức nào còn tuỳ việc người dùng có thể chờ được bao lâu.'
], 'One more nine cuts downtime tenfold',
  soSanh([['99.9%',43.2,'43.2 min',m.lam],['99.99%',4.32,'4.32 min',m.do]],'Allowed downtime in 30 days'), 4);

them('tay', 'Từ cài tay đến viết chương trình', [
  'Ngày trước, người quản trị phải {1}vào từng máy để cài và sửa, như bác thợ đi từng tầng kiểm nút gọi thang.',
  'Máy càng nhiều thì càng khó nhớ máy nào đã sửa, máy nào còn thiếu.',
  'Năm hai nghìn không trăm linh ba, {2}Google lập đội dùng chương trình để làm những việc lặp lại và {3}đo xem dịch vụ đáng tin đến đâu.',
  'Cách làm đó gọi là {a}kỹ thuật độ tin cậy hệ thống, viết tắt là SRE.'
], 'Engineers began automating routine work',
  chu(485,275,'Manual updates',m.nau,58)+
  b(1,doimay(120,365,740,295,3,{m:m.luc,tat:[2]})+
    chu(350,727,'Patched',m.luc,48)+chu(740,727,'Missed',m.do,48))+
  b(2,chu(1400,275,'Google · 2003',m.lam,58)+bt('code',1400,445,165,m.lam)+
    [1150,1400,1650].map(x=>ten(1400,547,x,625,{m:m.lam})).join('')+
    doimay(1025,635,750,185,3,{m:m.luc}))+
  b(3,md('a',nhan('Site reliability engineering · measure uptime',m.luc))), 5);

them('chung', 'Ai trực khi có lỗi', [
  'Nhưng nếu người lắp thang bàn giao xong là về, còn người trực chẳng biết vừa thay gì thì sự cố vẫn khó sửa.',
  'Vậy {1}đội viết phần mềm và {2}đội trông máy cùng chuẩn bị cách đưa bản mới ra, rồi {3}cùng chịu trách nhiệm khi có lỗi.',
  'Phong trào ấy mang tên {a}DevOps, lan rộng từ cuộc gặp ở Bỉ năm hai nghìn không trăm linh chín.',
  'Giờ người bấm nút đổi bản cũng có lý do để nghe điện thoại.'
], 'Developers and operators share responsibility',
  duong([['code','Developers',m.lam],['server','Operators',TIM],['users','Shared duty',m.luc]],'DevOps · Belgium, 2009'), 5);

them('meta', 'Khi nút gọi mất liên lạc', [
  'Có hôm người trực muốn sửa mà ngay cả bộ điều khiển cũng không liên lạc được với các tầng.',
  'Ngày bốn tháng mười, năm hai nghìn không trăm hai mươi mốt, {1}Meta chạy một lệnh kiểm tra sức chứa của mạng trong lúc bảo trì.',
  '{2}Bộ kiểm tra lệnh gặp lỗi nên để lệnh đi qua, làm đứt {a}kết nối giữa các trung tâm dữ liệu.',
  'Vậy người dùng bên ngoài thấy gì?'
], 'A maintenance command cut Meta’s network',
  (()=>{const S=sodo();
    const left=S.nut('a',360,630,'Data centre',{loai:'db',w:400,h:240,c:50});
    const right=S.nut('b',1560,630,'Data centre',{loai:'db',w:400,h:240,c:50});
    return left+right+chu(960,255,'Meta · 4 October 2021',m.nau,52)+
      b(1,bt('terminal',450,380,140,m.lam)+mt(560,380,1280,380,'Capacity check',m.lam,{dy:-58,c:48}))+
      b(2,bt('shield-alert',1420,380,145,m.do)+chu(1640,380,'Check fails',m.do,44)+
        mt(580,630,860,630,'',m.do,{net:'18 12'})+mt(1340,630,1060,630,'',m.do,{net:'18 12'})+
        tron('x',960,630,80,m.do)+md('a',nhan('Backbone links severed',m.do)));
  })(), 6);

them('mat', 'Không tìm thấy đường', [
  '{1}Máy chủ DNS giúp bạn tra địa chỉ của Facebook.',
  'Hôm ấy, các máy này mất liên lạc với trung tâm dữ liệu.',
  'Chúng ngừng báo cho các mạng khác biết đường đến mình.',
  'Thế là {2}người dùng không tra được địa chỉ Facebook hay Instagram.',
  'WhatsApp cũng gặp cảnh ấy.',
  '{3}Công cụ sửa lỗi cũng cần mạng ấy. Kỹ sư phải tới tận nơi.',
  'Cứ như cần lên phòng máy mà thang lại đang kẹt.',
  'Sự cố kéo dài {a}khoảng sáu giờ.'
], 'The repair tools relied on the same network',
  bt('globe',285,475,230,m.lam)+chu(285,660,'Internet',m.lam,50)+
  b(1,ten(430,475,795,475,{m:m.do,net:'18 18'})+tron('x',635,475,60,m.do)+
    chu(635,340,'Routes withdrawn',m.do,46)+bt('server',935,475,200,m.cam)+chu(935,660,'Name servers',m.cam,50))+
  b(2,['Facebook','Instagram','WhatsApp'].map((t,i)=>chu(1540,290+i*145,t,m.do,54)+bt('circle-x',1300,290+i*145,78,m.do)).join(''))+
  b(3,bt('wrench',1300,745,88,m.lam)+chu(1590,745,'On-site repair',m.lam,46)+md('a',nhan('Outage · about 6 hours',m.do))), 6);

them('cap', 'Một lần đổi cho mọi máy', [
  'Một kiểu hỏng khác là thay cùng một bộ điều khiển cho cả toà nhà trong một lượt.',
  'Tháng bảy, năm hai nghìn không trăm hai mươi bốn, {1}CrowdStrike gửi bản cập nhật tới hàng loạt máy cùng lúc.',
  '{2}Lỗi trong bản cập nhật khiến nhiều máy Windows hiện màn hình xanh, {3}rồi nhiều nơi phải sửa từng chiếc.',
  'Microsoft ước tính {a}tám triệu rưỡi máy bị ảnh hưởng.'
], 'One update reached millions of machines',
  bt('file',310,525,230,m.lam)+chu(310,730,'CrowdStrike update',m.lam,46)+
  b(1,[310,525,740].map(y=>ten(485,525,980,y,{m:m.lam})).join(''))+
  b(2,[310,525,740].map(y=>bt('monitor',1130,y,170,m.lam)+hop(1079,y-43,102,66,{n:m.lam,r:6})).join('')+
    chu(1550,310,'Blue screens',m.lam,52))+
  b(3,bt('wrench',1390,525,110,m.cam)+chu(1630,525,'Manual fixes',m.cam,44)+
    md('a',nhan('Microsoft estimate · 8.5 million devices',m.do))), 6);

them('cty', 'Thử trước trên một nhóm nhỏ', [
  'Ở công ty, đội vận hành kiểm tệp trước rồi cho một nhóm nhỏ dùng bản mới.',
  'Trong mô phỏng, {1}gửi thẳng thì cả mười nghìn lượt đều lỗi.','Còn {2}thử trên một phần trăm số lượt thì {a}chỉ một trăm lượt gặp lỗi.', 'Thấy vậy, hệ thống tự dừng phát hành và quay về bản cũ.',
  '{3}Kiểm được tệp quá lớn ngay từ đầu thì chặn được cả lỗi ấy.',
  'Đổi lại, đội phải chờ kết quả và giữ hai bản cùng chạy.'
], 'A small rollout limits damage in a simulation',
  bieudo([['Full rollout',10000,'10,000',m.do],['1% trial',100,'100',m.cam,'a'],['File blocked',0,'0',m.luc]],{y:250,cao:528,x:630,w:860,c:50})+nhan('Failed requests out of 10,000'), 7);

them('kexau', 'Người bấm nút không biết mỏi', [
  'Bạn còn nhớ vòng chờ lâu rồi bấm lại chứ?',
  'Kẻ xấu có thể {1}dùng chương trình gửi yêu cầu đặt phòng liên tục, khiến {2}sinh viên thật phải chờ sau cả đống lượt giả.',
  'Đội vận hành có thể {3}giới hạn số lượt mỗi người được gửi trong một khoảng thời gian ngay ở cửa vào.',
  'Nhưng đặt {a}giới hạn quá thấp thì chính người đang cần đặt phòng cũng bị chặn.'
], 'A rate limit protects the booking service',
  bt('server',1650,445,195,m.lam)+chu(1650,610,'Bookings',m.lam,48)+
  b(1,bt('bot',250,425,175,m.do)+chu(250,585,'Bot',m.do,48)+
    Array.from({length:7},(_,i)=>bt('send',610+i*115,445,83,m.do)).join('')+ten(1380,445,1520,445,{m:m.do}))+
  b(2,bt('user',465,445,110,m.lam)+chu(510,310,'Student waits',m.lam,48))+
  b(3,bt('shield-check',250,760,150,m.luc)+mt(375,760,795,760,'Rate limit',m.luc,{dy:-62,c:50})+
    bt('ban',920,760,125,m.do)+chu(1275,760,'Block excess traffic',m.luc,48)+md('a',nhan('Too strict? Real students get blocked',m.do))), 7);

them('pv', 'Câu hỏi lúc nửa đêm', [
  'Mình hỏi bạn nhé, mười nghìn người cùng đặt phòng lúc nửa đêm thì em làm gì trước?',
  '{1}Em sẽ xem họ phải đợi bao lâu, lỗi ở đâu và máy nào đã hết sức xử lý.',
  'Nếu người dùng cứ thử lại, em sẽ giới hạn lượt đến để giữ đường đặt phòng còn chạy.',
  '{2}Còn nếu chỉ nói em thuê máy lớn hơn thì dễ mất điểm, vì em chưa biết {a}chỗ nào đang nghẽn.'
], '“Ten thousand bookings at midnight. What first?”',
  pvH('search','Find the bottleneck. Check waits and errors.','“I’d just rent a bigger machine.”'), 8);

them('bt', 'Ba việc đầu tiên', [
  'Tới bạn nhé.',
  '{1}Giả sử đặt phòng cần đủ bốn tầng, mỗi tầng sẵn sàng chín mươi chín phẩy chín phần trăm thời gian.',
  'Giờ tăng lên sáu tầng nhé.',
  'Nếu các tầng hỏng độc lập, bạn dự tính dịch vụ sẽ gián đoạn bao lâu trong ba mươi ngày?',
  'Trong bài thử tắt máy, bạn giữ nguyên lúc ra lệnh tắt.',
  '{2}Tăng thời gian xử lý mỗi lượt từ hai trăm lên bốn trăm phần nghìn giây rồi đếm lượt bị ngắt.',
  'Cuối cùng {3}chọn một sản phẩm, ghi {a}giờ đông nhất, dữ liệu riêng tư và lỗi đáng sợ nhất.'
], 'Try it on your own machine',
  nv('coder/viet',1560,930,520)+chu(600,285,'Three things to record',m.nau,62)+b(1,chu(650,417,'4 to 6 required layers · 99.9% each',m.lam,48)+chu(650,495,'Independent failures · downtime in 30 days?',m.lam,46))+b(2,chu(650,635,'400 ms per request: how many drop?',m.cam,48))+b(3,md('a',chu(650,815,'Your project: peak, privacy, worst failure',m.luc,48))), 8);

them('tom', 'Chuyện sau bàn giao', [
  'Vậy {1}vận hành bắt đầu khi người ta cần dùng thang mỗi ngày, còn {2}đo thì phải nhìn cả người đợi lâu.',
  'Khi sửa, {3}mình để chuyến đang đi tới nơi và {4}thử thay đổi trên một nhóm nhỏ trước.',
  'Tối thứ Năm, bạn vừa ngồi cạnh anh trực thì sinh viên báo trang đặt phòng cứ quay vòng.',
  'Bạn được bấm nút nào trước?'
], 'What happens after handover?',
  tong([['building','Operations','Daily service',m.cam],['clock','Waits','Check slow replies',m.lam],['power','Shutdown','Finish current work',m.luc],['users','Rollout','Start small',TIM]],'Next: a day on the job'), 8);
