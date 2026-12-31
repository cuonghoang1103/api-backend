import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 3.5 — Cờ tính năng và công tắc ngắt. Số lấy từ: goc/vhl-3-5.vi.txt, ví dụ thanh toán và mô phỏng bốn máy.
export const meta = {
  so: '3.5', slug: '03-05-cong-tac', web: 'vhl-3-5-cong-tac',
  ten: 'Cờ tính năng và công tắc ngắt trong vận hành', en: 'Feature flags and kill switches in operations', icon: '🎚️', moc: 'Tắt phần đắt',
  sau: '3.6 · Chuẩn bị một ngày cao điểm', chuong: CH[3],
  bar: [['gift','The ribbon'],['toggle-left','The switch'],['radio','Propagation'],['clock','Expiry'],['flask-conical','Rehearsal'],['activity','Evidence'],['lock','Permissions'],['flag','Your turn']],
  lienKet: [['Tác vụ nền','cuongthai.com/courses/background-jobs','nen']],
  hoi: ['Bảng điều khiển báo đã tắt. Bạn kiểm tra gì tiếp?', 'So phiên bản trên từng máy với số cuộc gọi phía dịch vụ nhận.', 'Thử thanh toán và ghi riêng lúc việc cũ kết thúc.']
};
const note = (x,y,t,color=m.xam,c=54) => T(x,y,t,{c,m:color,giua:true});
const stall = (x,y,t,color) => bt('store',x,y,185,color)+note(x,y+155,t,color,50);

them('on', 'Hai màn hình', [
  'Mười giờ bốn phút, bạn trực cửa hàng vừa tắt gợi ý phụ kiện vì khách phải đợi thêm hai giây mới thấy nút trả tiền.',
  'Bảng điều khiển báo đã tắt, vậy mà đồng nghiệp ở thành phố khác gửi ảnh chụp trang vẫn chậm như cũ.',
  'Bạn tin màn hình nào?',
  'Mình sẽ cùng bạn theo dấu lệnh tắt tới tận cuộc gọi cuối cùng.'
], bia('Switch off\nStill waiting','How far did the command travel?',bt('toggle-left',1440,345,260,m.do)+nv('translator/lo',1440,945,400)));

them('ruy', 'Túi giấy ở hội chợ', [
  'Ở hội chợ, mình bán quà và muốn thử in tên khách lên túi giấy, nên mời nhân viên thử trước.',
  '{1}Cùng một quầy, bạn nhìn {a}tấm biển nhỏ để biết nên in tên hay dùng túi trơn.',
  '{2}Trong ứng dụng, thiết lập chọn đường đi như thế gọi là cờ tính năng.',
  'Mình vừa in xong thì khách bảo túi này để tặng bạn, thế là lại phải hỏi tên ai.'
], 'One setting selects two paths in the same app',
  stall(305,500,'One stall',m.lam)+
  b(1,mt(445,500,785,500,'Read sign',m.nau,{dy:-70,c:48,mk:'a'})+bt('flag',945,500,235,m.cam))+
  b(2,ten(1090,455,1390,345,{m:m.luc})+ten(1090,545,1390,720,{m:m.lam})+
    bt('printer',1550,335,165,m.luc)+note(1550,475,'Print a name',m.luc,48)+bt('shopping-bag',1550,715,165,m.lam)+note(1550,855,'Plain bag',m.lam,48)+note(945,730,'Feature flag',m.nau,58)), 1);

them('tat', 'Đổi biển trước khi in', [
  'Cả đoàn khách tới cùng lúc, bạn đổi biển để người bán dùng túi trơn ngay từ đầu.',
  '{1}Trong cửa hàng, mình đặt {a}công tắc ngắt ngay trước lúc gọi dịch vụ gợi ý.',
  '{2}Khi tắt, khách vẫn thấy giá, chọn cách giao hàng và trả tiền bình thường.',
  'Nếu cứ in tên rồi mới đổi túi thì bạn vẫn mất từng ấy công.'
], 'Check the switch before the expensive call',
  (()=>{const S=sodo();return S.nut('p',310,575,'Checkout',{loai:'web',w:385,h:220,c:52})+
    b(1,S.nut('f',890,575,'Kill switch',{ic:'toggle-left',w:385,h:220,m:m.do,c:50,mk:'a'})+S.day('p','f',{m:m.lam}))+
    b(2,S.nut('s',1510,345,'Suggestions',{loai:'app',w:440,h:200,c:50,mo:true})+
      S.nut('t',1510,795,'Payment',{ic:'credit-card',w:440,h:200,c:52,m:m.luc})+
      S.day('f','s',{m:m.do,net:'15 18',o1:-60})+S.day('f','t',{m:m.luc,o1:60})+note(1165,270,'Skip',m.do,48)+note(1135,875,'Continue',m.luc,46))})(), 2);

them('tiet', 'Hai giây ở đâu?', [
  'Vì sao khách phải chờ lâu thế?',
  '{1}Giả sử riêng trang thanh toán cần năm mươi phần nghìn giây rồi đợi gợi ý thêm hai giây.',
  '{2}Bỏ qua độ trễ khác, bạn tắt gợi ý thì {a}tiết kiệm đúng hai giây cho mỗi lượt.',
  'Nếu hai việc vốn chạy độc lập, máy có thể nhẹ đi mà khách vẫn đợi như cũ.'
], 'A blocking call adds two seconds to checkout',
  note(960,275,'Checkout waits for suggestions',m.xam,58)+
  b(1,phan(150,370,1620,155,[['',50,m.luc],['2,000 ms for suggestions',2000,m.cam]],{c:54})+note(960,610,'50 + 2,000 = 2,050 ms',m.nau,68))+
  b(2,bt('toggle-left',320,805,155,m.do)+note(770,805,'50 ms left',m.luc,65)+md('a',note(1430,805,'2 seconds saved',m.luc,55))), 2);

them('nen', 'Ai còn in tên?', [
  'Quầy đã đổi sang túi trơn, nhưng phía sau vẫn có người in tên lên túi cho cả buổi chiều.',
  '{1}Cửa hàng cũng có thể có tiến trình nền làm mới gợi ý mỗi phút, kể cả lúc chẳng ai mở trang.',
  '{2}Mình tìm mọi nơi tạo việc và cho chúng đọc {a}cùng một quyết định.',
  'Bạn nhớ thử cả bản ứng dụng cũ trên điện thoại, vì bản ấy có thể gọi riêng dịch vụ gợi ý.'
], 'Other callers can keep the service busy',
  (()=>{const S=sodo();return S.nut('s',1510,565,'Suggestions',{loai:'app',w:445,h:225,c:52})+
    S.nut('w',330,310,'Checkout',{loai:'web',w:420,h:175,c:48})+S.day('w','s',{m:m.nhat,net:true,o2:-65})+note(910,260,'Skipped',m.nhat,48)+
    b(1,S.nut('n',330,565,'Background job',{loai:'worker',w:440,h:185,c:48})+S.day('n','s',{m:m.cam,t:'Every minute',c:48,dy:-62}))+
    b(2,S.nut('p',330,820,'Old app',{loai:'phone',w:420,h:175,c:48})+S.day('p','s',{m:m.do,o2:65})+md('a',note(940,900,'Check the same flag',m.luc,48)))})(), 2);

them('tin', 'Tấm biển đổi giữa buổi', [
  'Nếu mỗi quầy chỉ đọc biển lúc mở cửa, muốn đổi ý bạn phải gọi cả đội ra nhận ca lại.',
  '{1}Mình cho ứng dụng đang chạy đọc quyết định mới ngay giữa buổi, cách này gọi là {a}cấu hình động.',
  '{2}Người trực phát bản có số thứ tự, rồi từng máy báo lại mình đang dùng bản nào.',
  'Bạn biết quầy nào còn treo biển cũ rồi đấy. Còn máy nào vẫn gọi thì phải hỏi bên nhận.'
], 'Each server reports its active revision',
  (()=>{const S=sodo();return S.nut('op',290,560,'Operator',{loai:'user',w:355,h:215,c:48})+
    b(1,S.nut('f',835,560,'Revision 42',{ic:'file-text',w:395,h:225,c:50,m:m.lam,mk:'a'})+S.day('op','f',{m:m.lam})+note(835,760,'Suggestions off',m.do,48))+
    b(2,[['A: 42',320,m.luc],['B: 42',565,m.luc],['C: 41',810,m.do]].map(([t,y,color],i)=>S.nut('n'+i,1580,y,t,{loai:'app',w:370,h:180,c:52,m:color})+S.day('f','n'+i,{m:color,o1:65*(i-1)})).join(''))})(), 3);

them('hoi', 'Vừa quay lưng thì có lệnh', [
  'Bạn vừa ghé bảng thông báo rồi quay lưng đi thì người trực dán lệnh mới.',
  '{1}Nếu mỗi máy tự hỏi {a}năm giây một lần, lệnh ấy có thể phải đợi gần năm giây mới được thấy.',
  '{2}Bạn còn phải cộng thời gian lấy, kiểm tra và áp dụng.',
  'Gửi thẳng lệnh tới máy có thể nhanh hơn, nhưng mất liên lạc thì vẫn cần cách lấy lại tin bị lỡ.'
], 'A change can just miss the last check',
  truc(260,655,1380,[[0,'Last check'],[1,'Next check']],{c:48})+
  b(1,bt('file-plus',375,350,180,m.do)+note(375,490,'New order',m.do,48)+md('a',note(1050,390,'Nearly 5 seconds',m.nau,66))+ten(450,540,1600,540,{m:m.cam,day:12}))+
  b(2,note(960,865,'Then fetch, validate and apply',m.lam,58)), 3);

them('doc', 'Đọc tại quầy', [
  'Nếu cứ bán một món lại chạy ra bảng xem có cần in tên không, bạn sẽ mỏi chân trước cả khách đi hội chợ.',
  '{1}Mình giữ bản đã kiểm tra {a}trong bộ nhớ của máy để mỗi lượt thanh toán đọc ngay tại chỗ.',
  '{2}Như vậy, lúc dịch vụ cấu hình chậm, khách vẫn có thể trả tiền mà chẳng phải đợi nó trả lời.'
], 'Checkout reads the local copy',
  (()=>{const S=sodo();return S.nut('c',300,560,'Checkout',{loai:'web',w:370,h:210,c:50})+
    b(1,S.nut('m',960,560,'Local copy',{ic:'memory-stick',w:400,h:210,c:48,m:m.luc,mk:'a'})+S.day('c','m',{m:m.luc,t:'Read',dy:-65,c:48}))+
    b(2,S.nut('r',1610,560,'Settings',{loai:'app',w:360,h:210,c:48})+S.day('m','r',{m:m.cam,t:'Refresh',dy:-65,c:46,net:true})+note(960,820,'No remote lookup per payment',m.luc,60))})(), 3);

them('moc', 'Ba tiếng tích', [
  'Giờ mình đặt ba mốc lên đồng hồ, vì đổi biển xong vẫn có người đang in dở tên khách.',
  '{1}Bạn ra lệnh đúng mười giờ bốn phút, rồi {2}máy cuối áp dụng sau {a}năm giây.',
  '{3}Một cuộc gọi vừa bắt đầu trước đó có thể kéo dài thêm hai giây nữa.',
  'Bạn ghi riêng thời gian lan lệnh và thời gian chờ việc cũ kết thúc nhé.'
], 'The last call can outlive the switch',
  truc(270,605,1360,[],{c:46})+
  b(1,tron('toggle-left',270,605,90,m.do)+note(270,440,'10:04:00',m.do,60)+note(270,775,'Send',m.do,52))+
  b(2,tron('server',1240,605,90,m.lam)+note(1240,440,'10:04:05',m.lam,60)+note(1190,775,'Last update',m.lam,48)+md('a',note(755,290,'5 seconds to propagate',m.lam,54)))+
  b(3,tron('check',1630,605,90,m.luc)+note(1630,440,'10:04:07',m.luc,60)+note(1630,775,'Last finish',m.luc,48)+note(1435,900,'2 more seconds',m.nau,50)), 3);

them('han', 'Giấy phép có hạn', [
  'Quầy cuối hội chợ không nghe được lệnh mới, vậy mình cho người bán một giấy phép chỉ dùng được trong thời gian ngắn.',
  '{1}Máy cũng chỉ được tiếp tục gợi ý khi {a}quyền còn hạn, và phải kiểm tra thành công mới được gia hạn.',
  '{2}Quyền có hạn ấy gọi là lease.',
  'Mạng đứt lúc vắng khách thì bạn cũng mất gợi ý, dù dịch vụ vẫn khoẻ.'
], 'Permission expires without a successful check',
  stall(330,470,'Remote stall',m.lam)+
  b(1,ten(470,470,725,470,{m:m.nau})+dongho(960,500,195,0.75,'Valid',m.cam,{p:'Time limited',mk:'a',c:74}))+
  b(2,mt(1190,470,1430,470,'Expires',m.do,{dy:-65,c:48})+bt('toggle-left',1610,470,235,m.do)+note(1610,660,'Stop calls',m.do,48)+note(960,865,'Renew only after a valid check',m.luc,58)), 4);

them('doan1', 'Máy còn giữ bản cũ', [
  'Máy kiểm tra xong ở giây số không rồi mất liên lạc, mà giấy phép chỉ có hiệu lực bốn giây.',
  'Sang giây thứ tư, máy vẫn giữ bản cho phép gợi ý, vậy nó làm gì?',
  'Một là gọi tiếp, hai là ngừng gọi, hay ba là tự khởi động lại?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Máy {a}ngừng gọi vì quyền đã hết hạn, dù bản cũ vẫn còn trong bộ nhớ và máy chưa hề khởi động lại.'
], 'What happens at second 4 without contact?',
  cau3(hoiH('timer-off'),460,['Keep calling','Stop making calls','Restart the process'],1,'reviewer/nghi')+b(1,md('a',note(290,350,'Lease expired',m.luc,48))), 4);

them('doan2', 'Số nào cho lệnh mới?', [
  'Quầy đã nhận bản bốn mươi hai, bây giờ bạn muốn in tên lên túi như trước.',
  'Bạn gửi bản nào, một là bốn mươi mốt, hai là dùng lại bốn mươi hai, hay ba là bốn mươi ba?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Gửi {a}bản bốn mươi ba mang nội dung cũ, vì bản nhỏ hơn sẽ bị bỏ qua.',
  'Nếu trùng số thì mình chẳng biết lệnh nào mới hơn.'
], 'Which revision restores the old setting?',
  nv('coder/ngac',285,930,450)+bt('history',285,330,180,m.cam)+
  [41,42,43].map((v,i)=>note(730+i*430,330,'Revision '+v,m.lam,50)+bt('file-text',730+i*430,535,205,m.lam)+note(730+i*430,740,['Use 41','Reuse 42','Use 43'][i],m.xam,50)).join('')+
  b(1,tron('x',730,875,65,m.do)+tron('x',1160,875,65,m.do)+md('a',tron('check',1590,875,65,m.luc))), 4);

them('lab', 'Bốn quầy cùng chạy', [
  'Trong mô phỏng, mỗi quầy là một máy, cứ bật gợi ý thì máy ấy bắt đầu năm mươi cuộc gọi mỗi giây.',
  '{1}Ở giây thứ hai, người trực gửi {a}bản mới để tắt, nhưng máy cuối đã mất liên lạc từ sau lần kiểm tra đầu.',
  '{2}Ba máy còn lại nhận lệnh sau những khoảng khác nhau.',
  'Bạn nhìn số cuộc gọi vừa bắt đầu để biết ai vẫn đang làm việc nhé.'
], 'Four servers start 50 calls each per second',
  [0,1,2,3].map(i=>stall(310+435*i,400,'Server '+('ABCD'[i]),m.lam)).join('')+
  b(1,md('a',note(960,245,'Revision 2 goes out at second 2',m.do,58))+note(1615,750,'Offline',m.do,55)+bt('wifi-off',1615,855,110,m.do))+
  b(2,[5,2,1].map((v,i)=>note(310+435*i,750,v+' s delay',m.nau,55)).join('')+note(740,895,'Count new calls',m.xam,56)), 5);

them('tinh', 'Lệnh tắt chẳng đi đâu', [
  'Lần đầu, các máy chỉ đọc biển lúc mở cửa, nên chẳng máy nào biết bạn đã đổi lệnh.',
  '{1}Bốn máy nhân năm mươi lượt mỗi giây là hai trăm lượt.',
  '{2}Trong mười giây sau lệnh, bạn có thêm {a}hai nghìn cuộc gọi tốn sức.',
  'Mình có bấm thêm vài lần thì máy vẫn bình thản in tên lên túi.'
], 'A startup setting ignores the new order',
  bt('toggle-left',310,550,265,m.do)+note(310,770,'Off at control desk',m.do,46)+
  b(1,note(1160,360,'4 × 50 = 200 calls per second',m.lam,58)+ten(625,555,765,555,{m:m.do,net:true})+tron('x',855,555,55,m.do))+
  b(2,note(1250,570,'200 × 10 seconds',m.nau,60)+md('a',note(1160,790,'2,000 calls after the order',m.do,58))), 5);

them('quay', 'Một giây bật lại', [
  'Lần sau, máy chịu nhận tin mới, nhưng {1}quầy mất liên lạc cứ làm mãi, mỗi giây vẫn có năm mươi lượt.',
  '{2}Đến giây thứ tám, ba quầy kia nhận lại bản cũ và bật lên, khiến số lượt {a}vọt lên hai trăm.',
  '{3}Sang giây sau, chúng lại tắt.',
  'Bạn thấy vì sao người trực cần đánh số cho từng lần đổi biển rồi đấy.'
], 'An old message briefly turns three servers on',
  cdung([['Second 7',50,m.cam],['Second 8',200,m.do,'a'],['Second 9',50,m.cam]],{x:130,w:1660,y:760,h:410,tu:1,c:66,cn:50})+
  note(960,905,'New calls per second',m.xam,48), 5);

them('giu', 'Lúc nào im hẳn?', [
  'Lần cuối, mình bỏ qua bản cũ và đặt hạn bốn giây.',
  '{1}Máy mất liên lạc ngừng ở giây thứ tư, nhưng {2}máy chậm nhất còn kết nối phải tới giây thứ bảy mới nhận lệnh.',
  '{3}Vậy phải mất {a}năm giây từ lúc bấm đến khi không còn cuộc gọi mới.',
  'Bạn cộng các lượt sau lệnh, máy thử đếm được năm trăm.'
], 'New calls stop five seconds after the command',
  truc(220,760,1460,[[0,'Send at 2'],[0.4,'Expiry at 4'],[1,'Stop at 7']],{c:48})+
  phan(220,445,1460,160,[['200',1,m.do,1],['150',1,m.cam,1],['50',1,m.lam,2],['50',1,m.lam,2],['50',1,m.lam,2]],{c:54})+
  b(1,note(470,320,'Offline server stops',m.nau,52))+
  b(2,note(1370,320,'Last update arrives',m.lam,52))+
  b(3,md('a',note(960,900,'5 seconds, 500 calls',m.luc,60))), 5);

them('im', 'Màn hình im lặng', [
  'Nếu quầy cuối mất liên lạc, có khi bạn cũng mất luôn báo cáo từ quầy ấy.',
  '{1}Mình đối chiếu danh sách máy phải báo về với những máy đã gửi số liệu.',
  '{2}Rồi mình hỏi {a}bên nhận xem còn cuộc gọi nào tới không và thử thanh toán một lần.',
  'Màn hình im lặng có khi chỉ vì nó cũng đang mất liên lạc.'
], 'Check the receiving service for new calls',
  (()=>{const S=sodo();return S.nut('s',1530,540,'Suggestions',{loai:'app',w:460,h:215,c:50,mk:'a'})+
    b(1,doimay(120,260,680,450,4,{cot:2,hong:[3]})+note(460,810,'Missing report',m.do,58))+
    b(2,mt(830,540,1275,540,'Calls arriving?',m.nau,{dy:-62,c:48})+note(1530,785,'Test checkout',m.luc,52))})(), 6);

them('kexau', 'Ai được động vào biển?', [
  'Có người muốn lợi dụng quyền bật lại gợi ý cho cả hệ thống để đẩy chi phí lên cao.',
  '{1}Mình cấp cho người trực quyền dừng việc phụ trong {a}dịch vụ mình quản lý.',
  '{2}Nếu việc bật lại gợi ý trên toàn hệ thống có rủi ro cao thì phải có người khác duyệt.',
  '{3}Mỗi lần đổi đều ghi vào nhật ký mà người thao tác không sửa được.'
], 'Risky changes need a second person',
  tt([['Operator','user',m.lam],['Owner','shield-check',m.luc],['Log','book-open',m.nau]],[
    ['ghi',1,'Local stop',1,{m:m.do,mk:'a'}],[1,2,'Request global enable',2,{}],[2,1,'Approve',2,{tra:true}],[1,3,'Record change',3,{}],['ghi',3,'No edits',3,{m:m.do}]
  ],{c:46}), 7);

them('cty', 'Biển nào nên tháo?', [
  'Ở công ty, đội sản phẩm đã quyết định in tên lên túi thì mình tháo biển thử nghiệm xuống.',
  '{1}Với mỗi cờ tạm, mình ghi rõ ai phụ trách, ngày nào xem lại và khi nào thì gỡ được.',
  '{2}Còn {a}công tắc khẩn cấp cần giữ lâu dài, nên trước mỗi đợt bán, đội trực thử cả lúc bật lẫn lúc tắt.',
  'Bạn muốn biết trang dự phòng hỏng trước khi cần tới nó.'
], 'Remove trial flags and rehearse emergency ones',
  bt('flag',430,410,225,m.nau)+bt('toggle-left',1460,410,240,m.lam)+
  b(1,note(430,640,'Temporary flag',m.nau,60)+note(430,755,'Owner and review date',m.nau,48)+note(430,845,'When can we remove it?',m.do,46))+
  b(2,md('a',note(1460,640,'Emergency switch',m.lam,56))+note(1460,760,'Test both settings',m.luc,48)+bt('check',960,580,180,m.luc)), 7);

them('pv', 'Phỏng vấn lúc bật lại', [
  'Người phỏng vấn hỏi, thanh toán đã ổn, em bật lại gợi ý ngay chứ?',
  '{1}Em xin người phụ trách cho bật thử trên {a}một nhóm nhỏ.',
  'Em theo dõi cả số lượt gọi gợi ý lẫn tỷ lệ thanh toán thành công.',
  '{2}Bảng theo dõi báo xanh chưa đủ để em bật lại cho tất cả. Em cần biết khách có trả tiền được không.'
], '“When would you turn suggestions back on?”',
  pvH('users','Try a small group and check payments','“The dashboard is green, so enable it everywhere”',{c:52}), 8);

them('bt', 'Đi tìm cuộc gọi cuối', [
  'Bạn rút hạn xuống hai giây rồi chạy lại, xem máy cuối có ngừng sớm hơn không.',
  'Sau đó cho máy cuối nhận tin trễ sáu giây, theo dõi riêng {a}giây thứ tám xem nó nhận bản nào.',
  'Cuối cùng, viết hướng dẫn tắt một tính năng phụ của LabFlow, ghi rõ ai phụ trách và lúc nào được bật lại.',
  'Bạn nhờ một đồng nghiệp chỉ có quyền xem thử làm theo nhé.'
], 'Trace the last call in the rehearsal',
  viec('Watch the delayed server',['Try a 2-second lease','Delay the last update by 6 seconds','Write a LabFlow switch guide'],'coder/viet')+md('a',note(670,285,'',m.lam,48)), 8);

them('tom', 'Trước lúc mở hội', [
  'Bạn nhớ {1}đổi biển trước khi in tên, rồi {2}đánh số từng lệnh để máy nhận ra tin cũ.',
  '{3}Nếu mất liên lạc, quầy phải ngừng in tên khi giấy phép hết hạn.',
  '{4}Bạn kiểm tra bên nhận xem còn cuộc gọi gợi ý nào tới không.',
  'Còn bảy ngày nữa là mở đăng ký.',
  'Ngoài thử công tắc này, đội mình cần chuẩn bị gì để đón được lượt bấm đầu tiên?'
], 'A switch works when the calls stop',
  nv('coder/mung',1510,945,465)+noi(1230,230,575,'Next: rehearsal',{duoi:1510,c:46})+
  [['toggle-left','Check before the call',m.do],['file-text','Number each change',m.lam],['timer','Expire old permission',m.nau],['activity','Verify incoming calls',m.luc]].map(([ic,t,color],i)=>b(i+1,tron(ic,205,305+i*180,65,color)+T(325,305+i*180,t,{a:'start',c:52,giua:true,m:color}))).join(''), 8);
