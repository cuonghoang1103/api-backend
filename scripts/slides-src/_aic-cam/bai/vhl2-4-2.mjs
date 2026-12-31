import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 4.2 — Thay máy khi khách còn chờ. Số lấy từ: goc/vhl-4-2.vi.txt, ví dụ sáu máy, hai bài thử Node và thời hạn tắt.
export const meta = { so: '4.2', slug: '04-02-blue-green', web: 'vhl-4-2-blue-green', ten: 'Trang cuối đâu rồi?', en: 'Where is the last page?', icon: '🖨️', moc: 'Cuốn chiếu, blue-green và tắt êm', sau: '4.3 · Phát hành canary có phân tích tự động', chuong: CH[4],
  bar: [['printer','Missing page'],['split','New arrivals'],['server','Rolling'],['copy','Blue and green'],['flask-conical','The test'],['timer','Shutdown'],['shield-check','Limits'],['flag','Your turn']],
  lienKet: [['Kiểm thử','cuongthai.com/courses/testing','thu']],
  hoi: ['Máy chủ báo thành công rồi, sao khách vẫn thiếu trang cuối?', 'Máy có thể gửi mã trạng thái trước khi gửi hết nội dung. Hãy kiểm tra tài liệu ở phía người nhận.', 'So lúc đứt kết nối với lúc máy cũ nhận tín hiệu dừng.'] };

const txt = (x,y,s,color=m.xam,c=54) => T(x,y,s,{c,m:color,giua:true});
const page = (x,y,color,done) => hop(x,y,190,240,{n:'#fff',v:color,day:7,r:14})
  + (done ? [54,99,144,189].map(d=>'<path d="M'+(x+30)+' '+(y+d)+' h130" stroke="'+color+'" stroke-width="10"/>').join('') : bt('x',x+95,y+120,120,color));

them('on','Thiếu trang cuối',[
  'Chín giờ sáng, một sinh viên mở báo cáo thực hành vừa tải từ LabFlow rồi kéo xuống cuối để xem kết quả.',
  'Bạn ấy kéo thêm lần nữa, nhưng trang cuối biến mất đúng lúc đội mình thay chương trình tạo báo cáo.',
  'Máy chủ đã gửi mã báo thành công, còn bạn ngồi bên cạnh bấm muộn hơn lại tải đủ.',
  'Mình cùng tìm chỗ trang giấy bị mất và tính xem cần giữ máy cũ chạy bao lâu nhé.'],
  bia('Where is the\nlast page?', 'HTTP 200, but the last page is missing', bt('file-x',1470,350,230,m.do)+nv('builder/ngac',1470,945,390)));

them('in','Chuyển phòng in',[
  'Gần trường có tiệm in đang chuyển sang phòng bên, đúng lúc máy cũ vừa nhả ra mấy trang đầu của một tập tài liệu.',
  '{1}Nhân viên treo biển {a}mời khách mới sang phòng bên, còn bạn đã trả tiền thì vẫn đứng chờ cạnh máy cũ.',
  '{2}Anh thợ thấy phòng vắng khách nên rút điện luôn, thế là bạn được mang về một tập tài liệu nhẹ hơn hẳn.'],
  'The sign moves before the last page is ready',
  bt('printer',410,410,250,m.lam)+txt(410,605,'Old printer',m.lam)
  + bt('printer',1510,410,250,m.luc)+txt(1510,605,'New printer',m.luc)
  + b(1,bt('users',965,365,160,m.nau)+mt(1080,385,1350,385,'',m.luc)+md('a',txt(960,540,'New orders',m.luc))
    + bt('user',180,800,145,m.nau)+txt(485,800,'Waiting for pages',m.nau,48))
  + b(2,bt('unplug',960,795,165,m.do)+txt(1410,795,'Power cut mid-print',m.do,52)),1);

them('dau','Biên nhận đến trước',[
  'Ở tiệm in bạn cầm biên nhận trước, còn trên mạng thì máy chủ có thể gửi {1}mã báo thành công ngay khi bắt đầu trả lời.',
  '{2}Với tài liệu lớn, bạn nhận được {a}phần đầu trong lúc máy vẫn đang viết phần sau.',
  '{3}Nếu máy tắt giữa chừng thì nhật ký vẫn có thể ghi thành công dù bạn chẳng nhận được trang cuối.'],
  'The status arrives before the body',
  tt([['Browser','monitor',m.nau],['Server','server',m.lam]],[[1,2,'Download report',0],[2,1,'200 OK',1,{tra:true}],[2,1,'First pages',2,{tra:true,mk:'a'}],[2,1,'Last page',3,{rot:true,m:m.do}]],{c:52}),1);

them('doan1','Đếm từ phía nào',[
  'Bạn trực mở nhật ký thấy toàn dòng báo thành công, còn sinh viên gửi ảnh chụp tài liệu thiếu trang.',
  'Bạn tin vào phép kiểm nào, một là mã trạng thái, hai là nội dung nhận đủ và đúng hay ba là máy chủ còn sống?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn nội dung ở phía người nhận, vì mã thành công có thể tới trước lúc đứt kết nối.',
  'Máy còn sống cũng chẳng cho mình biết trang cuối đã tới chưa.'],
  'What proves a complete download?',cau3(hoiH('file-check'),460,['A successful status code','The full expected body','A live server'],1,'buddy/nghi'),1);

them('rut','Treo biển trước',[
  'Muốn giữ trang cuối, bạn nhờ người đứng cửa {1}chỉ khách mới sang phòng bên, rồi {2}để máy cũ in hết phần đang dở.',
  'Khi thay chương trình đang chạy, mình cũng tách việc mới ra khỏi máy cũ và chờ việc cũ xong, gọi là {a}rút cạn kết nối.',
  'Đội định tuyến quyết định yêu cầu đi đâu, còn ứng dụng phải làm cho xong phần đã nhận.'],
  'Draining keeps old work on the old server',
  (()=>{const S=sodo();
    return S.nut('u',245,580,'Clients',{loai:'user',w:300,c:50})+S.nut('r',885,580,'Router',{loai:'lb',w:350,c:50})+S.day('u','r',{t:'Download',c:46})
    + S.nut('n',1590,350,'New',{loai:'app',w:350,m:m.luc,c:50})+S.nut('o',1590,800,'Old',{loai:'app',w:350,c:50})
    + b(1,S.day('r','n',{m:m.luc})+txt(1235,310,'New work',m.luc,48))
    + b(2,S.day('r','o',{m:m.lam,net:'18 10'})+md('a',txt(1170,870,'Finish old work',m.lam,46)));})(),2);

them('san','Máy đang sáng đèn',[
  'Nhưng trước khi treo biển, bạn ghé phòng bên và thấy máy in sáng đèn mà chưa có giấy.',
  '{1}Với chương trình mới, hỏi nó còn hoạt động không là phép kiểm sống.',
  '{2}Hỏi nó có nhận được {a}lượt tiếp theo không là phép kiểm sẵn sàng, vì nó còn phải nạp mẫu báo cáo và mở kết nối.',
  'Nếu dịch vụ chung đang chậm mà bạn khởi động lại cả đội máy, chúng lại ùa tới xin mở kết nối cùng lúc.'],
  'Alive and ready answer different questions',
  bt('server',960,485,245,m.lam)+txt(960,690,'Report server',m.lam)
  + b(1,den(330,260,420,'xanh')+txt(330,770,'Alive',m.luc,70)+txt(330,865,'Process running',m.luc,48))
  + b(2,den(1590,260,420,'do')+md('a',txt(1590,770,'Not ready',m.do,70))+txt(1590,865,'Loading template',m.do,48)),2);

them('thu','In thử một tập',[
  'Vậy mình đưa máy mới một đơn in thật bằng tài khoản thử, rồi mở tài liệu ra xem tới tận trang cuối.',
  '{1}Trước khi đổi đường, mình ghi {a}phiên bản trả lời để biết đã gặp đúng máy mới.',
  '{2}Đổi đường xong, mình thử lại qua lối khách vẫn đi, vì lần trước có thể đã gọi thẳng vào máy.',
  'Máy in thử rất đẹp mà biển chỉ sai phòng thì khách vẫn đứng đợi.'],
  'Test a real report before and after the switch',
  (()=>{const S=sodo();
    return S.nut('t',295,565,'Tester',{loai:'user',w:350,c:50})+S.nut('n',1590,565,'New build',{loai:'app',w:400,c:48,m:m.luc})
    + b(1,S.day('t','n',{t:'Direct test',c:48,m:m.lam,mk:'a'})+txt(960,360,'Check version and last page',m.lam,56))
    + b(2,S.nut('r',930,790,'Router',{loai:'lb',w:350,c:48})+S.day('t','r',{m:m.luc})+S.day('r','n',{m:m.luc})+txt(930,930,'Repeat through the router',m.luc,48));})(),2);

them('cuon','Thay từng máy',[
  'Tiệm có nhiều máy in thì có thể chuyển từng chiếc, để những chiếc còn lại tiếp tục nhận đơn.',
  '{1}Với dịch vụ, mình cũng thay một nhóm nhỏ rồi {2}đợi máy mới {a}sẵn sàng trước khi rút nhóm kế.',
  'Cách đưa bản mới lên từng đợt như thế gọi là cuốn chiếu.',
  'Đỡ phải thuê cả phòng thứ hai, nhưng mình phải tính xem những máy còn lại có gánh nổi giờ đông khách không.'],
  'Rolling updates replace a few servers at a time',
  txt(300,385,'First batch',m.nau)+txt(300,765,'Next batch',m.nau)
  + b(1,doimay(620,240,1140,290,6,{tat:[0]})+txt(1190,550,'One server offline',m.nhat,46))
  + b(2,doimay(620,620,1140,290,6,{moi:[0],tat:[1]})+md('a',txt(710,930,'Ready',m.luc,46))),3);

them('doan2','Rút được mấy máy',[
  'Giờ cao điểm cần bốn trăm năm mươi lượt mỗi giây, còn sáu máy của bạn mỗi máy xử lý được một trăm lượt mà vẫn kịp hẹn.',
  'Nếu không thêm máy và không có sự cố, bạn rút được nhiều nhất bao nhiêu, một máy, hai máy hay ba máy?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỉ một máy thôi, vì rút hai thì bốn máy còn lại chỉ làm được bốn trăm lượt.',
  'Rút ba thì càng thiếu, dù bạn vẫn thấy một nửa số máy sáng đèn.'],
  '6 servers at 100 req/s each. Demand is 450 req/s.',
  cau3(hoiH('server'),460,['One server','Two servers','Three servers'],0,'tutor/nghi'),3);

them('suc','Năm mươi lượt thiếu',[
  'Mình tính lại xem mỗi giây {1}năm máy phục vụ được bao nhiêu lượt nhé.',
  'Năm nhân một trăm là năm trăm lượt, đủ cho bốn trăm năm mươi lượt đang tới.',
  '{2}Nếu rút thêm một máy thì bốn nhân một trăm chỉ còn bốn trăm, {a}thiếu năm mươi lượt so với nhu cầu.',
  'Đang thay một máy mà thêm một máy hỏng thì cũng thiếu như vậy, nên muốn chịu được sự cố bạn phải tăng sức dự phòng.'],
  'Taking two servers offline leaves a gap of 50 req/s',
  bieudo([['5 × 100',500,'500',m.luc],['4 × 100',400,'400',m.do,'a']],{x:410,w:1150,y:310,cao:625,c:58}) + txt(960,260,'Demand: 450 req/s',m.nau,56),3);

them('hai','Hai phòng in',[
  'Nếu mình muốn đổi cả phòng một lượt thì {1}chuẩn bị sẵn phòng mới, in thử rồi {2}chỉ khách mới sang đó.',
  'Trong ví dụ này, nhóm cũ màu xanh dương gọi là blue, còn nhóm mới màu xanh lá gọi là green.',
  'Cách dùng hai nhóm như thế có tên {a}blue-green, và mình vẫn để nhóm cũ chạy cho tới khi các đơn dở hoàn tất.', 'Giữ nhóm cũ giúp quay về nhanh, miễn là nó còn đọc được dữ liệu mới.'],
  'Blue serves old requests while green takes new ones',
  (()=>{const S=sodo();
    return S.nut('r',310,575,'Router',{loai:'lb',w:360,c:50})+S.nut('b',1510,350,'Blue',{loai:'app',w:460,c:60})+S.day('r','b',{m:m.lam})
    + txt(840,340,'In progress',m.lam,56)+b(1,S.nut('g',1510,800,'Green',{loai:'app',w:460,m:m.luc,c:60})+txt(1510,925,'Tested',m.luc,46))
    + b(2,S.day('r','g',{m:m.luc})+md('a',txt(840,845,'New requests',m.luc,56)));})(),4);

them('tien','Cả hai cùng mở',[
  'Hai phòng cùng mở thì mình phải trả tiền cho cả hai, mà còn có một khoản dễ quên ở phía sau.',
  '{1}Hai nhóm sáu máy là mười hai máy cùng chạy.',
  '{2}Giả sử mỗi máy chạy một tiến trình, mỗi tiến trình mở mười kết nối tới cùng một cơ sở dữ liệu.',
  '{3}Mười hai nhân mười là {a}một trăm hai mươi kết nối, nên trước khi chuyển, bạn phải kiểm tra nơi ấy có chịu nổi không.'],
  'Both groups share one database',
  doimay(110,250,800,340,6,{cot:3})+doimay(1010,250,800,340,6,{cot:3,m:m.luc})
  + b(1,txt(960,660,'6 + 6 = 12 servers, one process each',m.nau,60))
  + b(2,bt('database',275,830,150,m.cam)+txt(710,830,'12 × 10 connections',m.cam,54))
  + b(3,md('a',txt(1420,830,'= 120 total',m.do,78))),4);

them('may','Hai tiến trình thật',[
  'Giờ mình dựng lại chuyện mất trang trong bài thử với hai chương trình đang chạy, mỗi chương trình là một tiến trình.',
  '{1}Bên gửi đợi cả tám lượt bên cũ bắt đầu trả lời, rồi {2}ra hiệu dừng và gửi tám lượt mới sang nhóm mới.',
  '{3}Mỗi máy gửi phần đầu, đợi {a}ba trăm phần nghìn giây rồi mới gửi nốt.',
  'Khoảng chờ ấy cho mình cơ hội bắt gặp đúng lúc máy đang in dở.'],
  'Stop blue after eight responses begin',
  truc(210,580,1500,[[0.05,'Start',m.lam],[0.47,'Signal',m.do],[0.93,'End',m.luc]],{c:52})
  + b(1,txt(285,345,'8 on blue',m.lam,66)+bt('file-text',285,475,125,m.lam))
  + b(2,bt('power',915,425,165,m.do)+txt(1605,345,'8 on green',m.luc,66)+bt('file-text',1605,475,125,m.luc))
  + b(3,mt(290,800,1595,800,'',m.nau,{hai:true})+md('a',txt(940,880,'300 ms between body parts',m.nau,58))),5);

them('cat','Rút điện',[
  'Lần đầu mình dùng tín hiệu dừng ngay, tên là SIGKILL, nên chương trình cũ chẳng có cơ hội chạy đoạn dọn dẹp.',
  '{1}Tám lượt bên mới nhận đủ, còn {2}tám lượt bên cũ đã báo thành công nhưng {a}thiếu phần cuối.',
  'Trong lần chạy của bài chữ, tám trên mười sáu lượt bị rơi, dù cả mười sáu đều đã nhận mã thành công.',
  'Nếu tín hiệu tới muộn và máy cũ đã kịp gửi nốt thì số lượt rơi có thể khác.'],
  'SIGKILL cuts off eight responses in the lab',
  txt(960,300,'16 successful status codes',m.nau,70)
  + b(1,page(255,435,m.luc,true)+txt(675,550,'8 complete',m.luc,54)+txt(675,645,'Green',m.luc,48))
  + b(2,page(1035,435,m.do,false)+md('a',txt(1460,550,'8 incomplete',m.do,54))+txt(1460,645,'Blue',m.lam,48)
    + phan(160,790,1600,130,[['8 complete',8,m.luc],['8 lost',8,m.do]],{c:54})),5);

them('em','Cho máy làm nốt',[
  'Lần sau mình đổi sang tín hiệu SIGTERM để chương trình có cơ hội chạy đoạn xử lý đã đăng ký.',
  '{1}Nó báo chưa sẵn sàng, ngừng nhận kết nối mới và {2}gửi nốt nội dung cho những người đang chờ.',
  '{3}Trong lần thử này, bên nhận đọc đủ {a}cả mười sáu lượt, đổi lại máy cũ thoát muộn hơn.',
  'Khi làm xong còn phải trả tài nguyên đang giữ, cả quá trình ấy gọi là tắt êm.'],
  'SIGTERM gives the handler time to finish',
  bt('server',270,520,235,m.lam)+txt(270,725,'Blue',m.lam,60)
  + b(1,mt(430,520,790,520,'Stop intake',m.cam,{dy:-80,c:44})+bt('clock',960,520,230,m.cam))
  + b(2,mt(1110,520,1450,520,'Finish replies',m.luc,{dy:-80,c:46})+bt('file-check',1600,520,230,m.luc))
  + b(3,md('a',txt(960,855,'16 complete · 0 lost',m.luc,80))),5);

them('cty','Đợi biển có hiệu lực',[
  'Trong bài thử, bên gửi tự chọn máy nên vừa ra hiệu dừng là mọi lượt mới đã sang đúng nơi.',
  'Ngoài đời, {1}người treo biển còn phải đợi người đứng cửa nhận được tin, trong lúc ấy máy cũ vẫn phục vụ.',
  '{2}Khi xác nhận {a}đường mới đã có hiệu lực, đội vận hành mới gửi tín hiệu dừng.',
  'Ở công ty, bạn trực đo riêng khoảng chờ qua bộ định tuyến thật và đếm số việc bị dừng khi hết hạn.'],
  'Wait for the router before sending the signal',
  tt([['Operator','user',m.nau],['Router','split',m.cam],['Blue','server',m.lam]],[[1,2,'Stop routing to blue',0],[2,3,'Last arrival',1],[2,1,'Switch confirmed',2,{tra:true,mk:'a'}],[1,3,'Stop signal',2,{m:m.do}]],{c:46}),6);

them('dong','Câu hỏi cuối cùng',[
  'Một báo cáo còn dở có thể cần hỏi cơ sở dữ liệu lần cuối, giống như tiệm in cần lấy thêm giấy cho trang cuối.',
  '{1}Nếu đóng hết kết nối tới kho dữ liệu ngay, trình duyệt vẫn chờ mà ứng dụng đã phải báo lỗi.',
  '{2}Mình ngừng nhận thêm việc chạy ngầm, đợi {a}việc cần dữ liệu xong rồi mới đóng kết nối.',
  'Với kết nối kéo dài, bạn theo dõi riêng để biết khi nào khách đã nhận xong.'],
  'Keep database connections until work finishes',
  (()=>{const S=sodo();
    return S.nut('a',295,505,'Report',{loai:'app',w:370,c:50})+S.nut('d',1590,505,'Database',{loai:'db',w:400,c:48})
    + b(1,S.day('a','d',{t:'Last query',c:52,m:m.lam})+txt(960,305,'Still working',m.cam,62))
    + b(2,md('a',txt(620,815,'Work finished',m.luc,58))+mt(875,815,1065,815,'',m.luc)+txt(1410,815,'Close connections',m.luc,52));})(),6);

them('han','Mười giây có đủ không',[
  'Thử tính thời hạn tắt với ba khoản nối tiếp nhau, vì lượt cuối có thể tới ngay trước lúc đổi đường xong.',
  '{1}Chuyển đường mất tối đa ba giây, {2}lượt thường dài nhất mất tám giây, {3}dọn dẹp thêm hai giây.',
  'Ba cộng tám cộng hai là {a}mười ba giây theo giả định này.',
  '{4}Nếu nền tảng buộc dừng sau mười giây, lượt cuối có thể bị cắt ngay trước khi xong.'],
  'A ten-second cutoff can interrupt the last request',
  phan(155,375,1610,160,[['Route · 3 s',3,m.cam,1],['Last request · 8 s',8,m.lam,2],['2 s',2,m.luc,3]],{c:50})
  + b(3,md('a',txt(960,840,'3 + 8 + 2 = 13 seconds',m.luc,76))+txt(1620,285,'Cleanup',m.luc,48))
  + b(4,'<path d="M1393 320 V645" stroke="#c0392b" stroke-width="10" stroke-dasharray="18 12"/>'+txt(1393,700,'Forced stop at 10 s',m.do,54)),6);

them('kexau','Khách giữ máy mãi',[
  'Kẻ xấu có thể giữ kết nối mở mãi, giống như khách cứ giữ máy in mà chẳng chịu cho in trang cuối.',
  '{1}Nếu chờ mọi người xong mới nghỉ thì máy cũ cứ phải chạy, nên {2}mình giới hạn thời gian yêu cầu và số phiên dài.',
  '{3}Tới {a}hạn chót thì đóng kết nối còn mở, đồng thời cho khách thật cách tải tiếp hoặc nối lại.'],
  'A connection can outlive the rollout',
  bt('plug',315,475,230,m.do)+txt(315,700,'Open session',m.do)
  + b(1,mt(480,475,750,475,'',m.do)+bt('hourglass',960,475,230,m.cam)+txt(960,700,'Still waiting',m.cam))
  + b(2,mt(1130,475,1400,475,'',m.cam)+bt('timer-off',1600,475,230,m.do)+md('a',txt(1600,700,'Deadline',m.do)))
  + b(3,txt(960,875,'Limit long sessions · Allow resuming',m.luc,58)),7);

them('pv','Vì sao khách phàn nàn',[
  'Người phỏng vấn hỏi, nhật ký triển khai sạch sẽ thế này thì tại sao khách vẫn phàn nàn?',
  '{1}Em sẽ kiểm tra khách có nhận đủ tài liệu không, rồi so {a}giờ đứt kết nối với lúc gửi tín hiệu tới máy cũ.',
  'Nếu phần đầu đã gửi trước lúc ấy thì nhật ký vẫn có thể báo thành công.',
  '{2}Mã báo thành công chưa chứng minh khách đã nhận đủ tài liệu. Kết nối có thể đứt giữa chừng.'
],
  '“The logs look fine. Why are users complaining?”',
  pvH('file-check','Check the body and compare the two times.','“The status proves it arrived.”',{c:50}),8);

them('bt','Thử lúc đang tải',[
  'Bạn chạy bài thử hai tiến trình, tính tỷ lệ rơi khi dừng ngay rồi so với cách chỉ đếm mã trạng thái.',
  'Sau đó đổi nhóm cũ thành bốn lượt và nhóm mới thành mười hai, đoán trước rồi đếm nội dung đủ ở cả hai lần chạy.',
  'Cuối cùng, thử tải báo cáo và đặt phòng lúc LabFlow thay máy cuốn chiếu, nhớ ghi phiên bản, kết quả và trạng thái đặt phòng cuối cùng.'],
  'Test from the client side',viec('Watch the last page',['Count complete downloads and status codes','Try 4 old requests and 12 new ones','Check the final booking in LabFlow'],'coder/viet'),8);

them('tom','Trang cuối đã về',[
  'Nhớ chuyện tiệm in nhé, {1}khách phải nhận đủ trang cuối và {2}máy mới phải sẵn sàng trước khi bạn chỉ đường.',
  '{3}Thay từng nhóm hay mở hai phòng đều cần tính sức phục vụ, rồi {4}để máy cũ làm nốt trước khi trả tài nguyên.',
  'Máy mới in thử đẹp, nhưng gặp khách thật lại in sai thì sao?',
  'Bạn sẽ cho nhóm nào sang trước để thử?'
],
  'Keep the last page in the plan',
  tom4([['file-check','Delivery','Full body',m.luc,m.nenLuc],['printer','Readiness','Test first',m.lam,m.nenLam],['server','Capacity','Count servers',m.cam,m.nenCam],['timer','Drain','Finish work',m.nau,m.nenCam]],'coder/mung','Next: canary releases').replaceAll('font-size="38"','font-size="44"'));
