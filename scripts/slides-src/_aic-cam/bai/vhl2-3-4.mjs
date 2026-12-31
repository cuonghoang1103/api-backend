import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 3.4 — Bỏ tải và suy giảm có chủ đích. Số lấy từ: goc/vhl-3-4.vi.txt, ví dụ thời hạn, sức máy và bốn lần mô phỏng.
export const meta = {
  so: '3.4', slug: '03-04-bo-tai', web: 'vhl-3-4-bo-tai',
  ten: 'Bỏ bớt tải và suy giảm có chủ đích', en: 'Load shedding and graceful degradation', icon: '🏁', moc: 'Giữ phần lõi sống',
  sau: '3.5 · Cờ tính năng và công tắc ngắt trong vận hành', chuong: CH[3],
  bar: [['flag','Finish line'],['timer','Deadlines'],['gauge','Work slots'],['image','Essential work'],['flask-conical','Four runs'],['chart-column','Useful results'],['shield-check','Priority'],['flag','Your turn']],
  lienKet: [['Quan sát hệ thống','cuongthai.com/courses/observability-monitoring','do']],
  hoi: ['Khách đóng trang mà truy vấn vẫn chạy, có trả chỗ ngay không?', 'Chờ công việc thực sự dừng rồi mới trả chỗ.', 'Đối chiếu số việc đang chạy với số kết nối còn mở.']
};
const cap = (x,y,t,color=m.xam,c=54) => T(x,y,t,{m:color,c,giua:true});
const printer = (x,y,color) => bt('printer',x,y,185,color);

them('on', 'Cuốn sổ ở cuối hành lang', [
  'Chín giờ sáng, một bạn sinh viên nhìn vòng tròn quay trên trang đặt phòng rồi đứng dậy đi tìm anh kỹ thuật viên.',
  'Bạn đi hết hành lang, nhờ anh ghi tên vào sổ, rồi quay về thì trình duyệt đã bỏ cuộc.',
  'Đúng lúc ấy, màn hình của bạn trực mới báo đặt phòng thành công.',
  'Mình sẽ cùng bạn tìm cách trả lời sớm để khỏi phải đối chiếu hai cuốn sổ vào buổi chiều.'
], bia('Still spinning\nAlready booked','Which requests can still finish on time?',bt('loader',1450,355,225,m.cam)+nv('researcher/lo',1450,945,395)));

them('dich', 'Ở vạch đích', [
  'Bạn vừa chạy xong một vòng sân, giờ cần tờ kết quả để kịp nộp cho trọng tài.',
  '{1}Bạn còn xin in ảnh về đích, mà máy in đang bận tới tận sau giờ nộp.',
  '{2}Nếu người trực báo ngay {a}chưa in được ảnh, bạn còn kịp đi lấy giấy kết quả ở bàn khác.',
  'Mình thì chỉ cần tấm ảnh để chứng minh đã chạy, vì trông mình lúc ấy giống đang đi bộ.'
], 'A quick refusal leaves time for another choice',
  bt('flag',290,510,240,m.lam)+cap(290,745,'Finish line',m.lam)+
  b(1,mt(460,510,800,510,'Photo',m.do,{dy:-65,c:50})+printer(960,510,m.do)+cap(960,745,'Too late',m.do))+
  b(2,mt(1120,510,1420,510,'Try elsewhere',m.luc,{dy:-65,c:46})+bt('file-check',1590,510,225,m.luc)+md('a',cap(960,880,'Say no before printing',m.nau,58))), 1);

them('gio', 'Còn bao nhiêu giờ?', [
  'Trang đặt phòng cũng có hạn chót như ở vạch đích, chỉ là bạn tính bằng phần nghìn giây.',
  '{1}Bạn có tám trăm phần nghìn giây, trừ một trăm cho đường truyền và cổng vào thì {a}còn bảy trăm.',
  '{2}Dựa vào số đơn đang chờ và tốc độ xử lý, mình ước tính đơn mới phải đợi sáu trăm, rồi mất thêm ba trăm để ghi.',
  '{3}Cộng lại thì quá bảy trăm rồi, nên mình báo tạm bận trước khi ghi. Cách này gọi là bỏ tải.'
], 'A new booking is unlikely to meet the deadline',
  cap(960,275,'Deadline: 800 ms',m.xam,66)+
  phan(145,365,1630,150,[['',100,m.nau,1],['700 ms left',700,m.lam,1,'a']],{c:48})+
  b(1,cap(270,570,'100 ms used',m.nau,46))+
  b(2,cap(1040,635,'Estimated wait for a new booking: 600 ms',m.cam,58)+cap(960,750,'Typical write: 300 ms',m.do,58))+
  b(3,cap(960,895,'503 before the write',m.do,62)), 2);

them('doan1', 'Lúc nào từ chối?', [
  'Bạn đứng ở bàn in và chỉ còn sức giải quyết một việc trước khi hết giờ.',
  'Từ chối lượt nào ít tốn sức nhất, một là lượt mới xin vào, hai là lượt đã ghi xong, hay ba là khoản tiền chưa rõ đã thu chưa?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn {a}lượt mới, vì bạn chưa làm thay đổi gì cả.',
  'Lượt đã ghi thì phải tra kết quả, còn tiền chưa rõ thì phải đối chiếu trước khi thu lại.'
], 'Which request is cheapest to turn away?',
  cau3(hoiH('timer'),460,['A new arrival','A completed write','A payment with an unknown outcome'],0,'buddy/nghi')+b(1,md('a',cap(290,350,'Before work',m.luc,48))), 2);

them('tra', 'Đừng in lại từ đầu', [
  'Vậy nếu bạn đã bấm đặt mà màn hình trắng xoá, mình sẽ nói gì với bạn?',
  '{1}Khi chưa bắt đầu ghi, mình báo tạm bận và nếu biết lúc nào nên thử lại thì hẹn bạn chờ tới lúc ấy.',
  '{2}Còn khi máy đã bắt đầu ghi, mình giữ đường {a}tra kết quả để bạn khỏi đặt thêm lần nữa.',
  'Tờ kết quả có thể đã in xong, chỉ là bạn chưa nhận được thôi.'
], 'A missing reply can hide a successful write',
  tt([['Student','user',m.lam],['Booking','server',m.cam],['Records','database',m.luc]],[
    [1,2,'New request',0,{}],[2,1,'Busy: try later',1,{tra:true,m:m.do}],
    [1,2,'Later attempt',2,{}],[2,3,'Save booking',2,{}],[2,1,'Reply lost',2,{rot:true,m:m.do}],
    [1,2,'Check status',2,{mk:'a'}],[2,1,'Confirmed',2,{tra:true}]
  ],{c:46}), 2);

them('suc', 'Hai bàn in', [
  'Bây giờ bạn so hai bàn in, mỗi bàn có một trăm người tới trong cùng khoảng đo.',
  '{1}Bàn đầu làm hết cả trăm nhưng chỉ mười lăm người nhận kịp giờ.',
  '{2}Bàn kia nhận hai mươi, từ chối ngay tám mươi, vậy mà {a}mười tám người nhận kịp.',
  'Số kết quả đúng hạn trong cùng khoảng đo gọi là thông lượng hữu ích, còn tám mươi hai người kia vẫn cần giúp.'
], 'More people get a timely answer at desk B',
  cap(960,265,'100 arrivals at each desk',m.xam,58)+
  b(1,cap(310,455,'Desk A',m.lam)+phan(540,380,1190,150,[['15',15,m.luc],['85 late',85,m.cam]],{c:52}))+
  b(2,cap(310,690,'Desk B',m.lam)+phan(540,615,1190,150,[['18',18,m.luc,2,'a'],['',2,m.cam],['80 refused',80,m.do]],{c:52})+
    cap(960,885,'On time: 15 vs 18',m.luc,66)), 2);

them('doan2', 'Mười máy in', [
  'Ở vạch đích có mười máy in, mỗi máy bận đúng hai giây cho một tờ kết quả.',
  'Nếu cả mười máy chạy liên tục thì trung bình mỗi giây in được bao nhiêu tờ?',
  'Một là hai mươi, hai là năm, hay ba là mười?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn {a}năm, vì mỗi máy chỉ xong một tờ sau hai giây, nên mình phải chia mười cho hai.',
  'Mười thì đúng nếu mỗi máy rảnh lại sau một giây.'
], '10 printers, 2 seconds per sheet. Average output?',
  cau3(hoiH('printer'),460,['20 sheets per second','5 sheets per second','10 sheets per second'],1,'tutor/ngac')+b(1,md('a',cap(290,345,'10 / 2 = 5',m.luc,52))), 3);

them('cho', 'Máy bận lâu hơn', [
  'Ở dịch vụ đặt phòng, mỗi kết nối tới cơ sở dữ liệu giống một máy in, bận cho tới khi xong việc.',
  '{1}Mười chỗ cho phép làm mười việc cùng lúc, đó là {a}giới hạn đồng thời.',
  '{2}Nếu mỗi việc mất bốn giây thay vì hai, tốc độ chỉ còn một nửa dù số chỗ y nguyên.',
  'Bạn cứ cho năm lượt vào mỗi giây thì việc cũ chưa xong, việc mới đã đứng đợi.'
], 'Longer jobs halve the rate with the same slots',
  doimay(140,230,1640,240,10,{cot:10})+
  b(1,md('a',cap(960,515,'10 concurrent jobs',m.lam,58)))+
  bieudo([['2 seconds each',5,'5 per second',m.luc],['4 seconds each',2.5,'2.5 per second',m.do]],{tu:2,y:595,cao:340,x:540,w:900,c:48}).replace('data-b="3"','data-b="2"'), 3);

them('tha', 'Giấy còn chạy', [
  'Bạn bỏ đi rồi mà máy vẫn đang in ảnh, vậy người sau có dùng được máy ấy ngay không?',
  '{1}Khách đóng trang cũng thế, câu hỏi gửi tới cơ sở dữ liệu vẫn có thể chạy tiếp.',
  '{2}Mình chỉ trả chỗ khi {a}công việc thật sự dừng, kể cả khi gặp lỗi.',
  'Nếu ghi máy đã rảnh sớm hơn, bạn sẽ thấy bảng báo còn chỗ trong khi chẳng ai lấy được kết nối.'
], 'A closed browser can leave a query running',
  truc(200,770,1370,[[0,'Start'],[0.4,'Browser closes',m.do],[1,'Query stops',m.luc]],{c:48})+
  b(1,bt('monitor-off',790,330,175,m.do)+phan(200,545,1370,125,[['Connection still busy',1,m.cam]],{c:56}))+
  b(2,bt('circle-check',1570,330,175,m.luc)+md('a',cap(1350,475,'Release here',m.luc,56))), 3);

them('rut', 'Tờ kết quả gọn hơn', [
  'Bạn có thể giữ máy in cho kết quả thi bằng cách bỏ tấm ảnh màu khỏi tờ giấy.',
  '{1}Với trang đặt phòng, mình thay ảnh lớn bằng ảnh nhỏ có sẵn và báo tạm ngưng biểu đồ.',
  '{2}Mình vẫn giữ giá, điều kiện sử dụng và {a}xác nhận đặt phòng, cách làm này gọi là suy giảm có chủ đích.',
  'Bạn có thể thiếu ảnh đẹp, chứ thiếu điều kiện thì lượt đặt có khi mất hiệu lực.'
], 'Keep the price, terms and confirmation',
  (()=>{const S=sodo();return S.nut('p',320,565,'Room page',{loai:'web',w:390,h:230,c:50})+
    b(1,S.nut('i',1430,340,'Small photo',{ic:'image',w:500,h:190,c:50,m:m.cam})+S.day('p','i',{m:m.cam,o1:-60})+cap(1430,505,'Chart paused',m.do,48))+
    b(2,S.nut('b',1430,750,'Confirmation',{ic:'check',w:510,h:200,c:52,m:m.luc,mk:'a'})+S.day('p','b',{m:m.luc,o1:60})+cap(850,835,'Price and terms',m.luc,50))})(), 4);

them('an', 'Ảnh ở đâu rồi?', [
  'Có lần mình giấu biểu đồ trên màn hình rồi ngồi chờ máy chủ nhẹ đi.',
  '{1}Hoá ra mỗi lần mở trang, máy vẫn hỏi cơ sở dữ liệu để vẽ biểu đồ ấy.',
  '{2}Bạn phải bỏ cả {a}lượt hỏi phía sau, rồi đếm lại xem số lần truy vấn đã giảm chưa.',
  'Mình đã tiết kiệm được đúng một việc, là khỏi phải nhìn biểu đồ.'
], 'Hiding a chart can leave the query running',
  (()=>{const S=sodo();return S.nut('a',320,550,'Page',{loai:'web',w:380,h:230,c:54})+
    S.nut('d',1590,550,'Database',{loai:'db',w:390,h:230,c:48})+
    b(1,bt('eye-off',320,320,150,m.do)+S.day('a','d',{t:'Chart query still runs',dy:-65,c:50,m:m.do,o1:-60,o2:-60}))+
    b(2,mt(545,630,1380,630,'Skip the query',m.luc,{dy:106,c:52,mk:'a',net:'15 20'})+tron('x',960,630,55,m.luc)+cap(960,880,'Compare query counts',m.lam,56))})(), 4);

them('lab', 'Cùng một đợt về đích', [
  'Mình dựng lại vạch đích bằng mô phỏng, cho khách tới trong năm vòng, mỗi vòng một giây.',
  '{1}Mỗi lần có sáu việc chính và mười bốn việc phụ tới cùng lúc, thứ tự thì xáo ngẫu nhiên.',
  '{2}Máy có mười chỗ, việc chính mất hai vòng còn việc phụ mất bốn.',
  '{3}Bạn chỉ tính điểm khi việc chính xong {a}trong bốn vòng kể từ lúc tới.'
], 'Each round brings 20 jobs for 10 slots',
  truc(210,850,1480,[[0,'Round 1'],[1,'Round 5']],{c:48})+
  b(1,phan(150,280,1620,155,[['6 core',6,m.luc],['14 optional',14,m.cam]],{c:58}))+
  b(2,cap(500,565,'Core: 2 rounds',m.luc,58)+cap(1420,565,'Optional: 4 rounds',m.nau,58))+
  b(3,md('a',cap(960,715,'Core deadline: 4 rounds from arrival',m.do,58))), 5);

them('doi', 'Không ai bị từ chối', [
  'Lần đầu, mình nhận hết, ai đến trước thì in trước, kể cả khi đã quá giờ nộp kết quả.',
  '{1}Lúc đông nhất, cả mười máy đều bận mà vẫn còn bảy mươi tám lượt đứng chờ.',
  '{2}Bạn nhìn nhật ký thấy {a}không ai bị từ chối, nhưng trong ba mươi việc chính chỉ năm việc kịp giờ.',
  'Hai mươi lăm tờ còn lại đủ đẹp để mang về làm kỷ niệm.'
], 'Zero refusals can hide 25 late results',
  doimay(140,235,1640,210,10,{cot:10})+
  b(1,cap(960,515,'78 still waiting at peak',m.do,60))+
  phan(140,625,1640,150,[['5',5,m.luc,2],['25 late',25,m.cam,2]],{c:56})+
  b(2,md('a',cap(960,880,'0 refusals',m.lam,64))), 5);

them('som', 'Tới trước được in trước', [
  'Lần thứ hai, mình báo bận ngay khi hết chỗ, nên chẳng còn ai đứng chờ bên trong.',
  '{1}Trong ba mươi việc chính, bảy việc kịp giờ, còn {a}hai mươi ba việc bị từ chối.',
  '{2}Vì thứ tự tới là ngẫu nhiên, có tới mười bốn việc phụ được làm trong khi người cần kết quả phải ra về.',
  'Bạn thấy rồi đấy, từ chối nhanh cũng cần chọn đúng việc.'
], 'Early refusals still turn away core work',
  cap(960,280,'30 core jobs · No waiting inside',m.lam,60)+
  phan(140,385,1640,170,[['7 on time',7,m.luc,1],['23 refused',23,m.do,1,'a']],{c:52})+
  b(2,bt('image',450,760,220,m.cam)+cap(1150,730,'14 optional jobs finished',m.nau,60)+cap(1150,830,'Arrival order decides',m.xam,50)), 5);

them('truoc', 'Người tới trước đã chiếm máy', [
  'Lần thứ ba, mình ưu tiên in kết quả trước ảnh trong từng đợt mới tới.',
  '{1}Trong ba mươi việc chính, mười tám việc kịp giờ, còn mười hai việc bị từ chối.',
  '{2}Có tám việc phụ được nhận, và {a}máy đang in ảnh từ đợt trước đâu có rảnh ra khi bạn đổi thứ tự.',
  'Muốn dành chỗ cho kết quả, bạn cần giới hạn số máy được in ảnh cùng lúc.'
], 'Priority cannot free an occupied slot',
  bt('image',280,450,200,m.cam)+cap(280,670,'Earlier photo',m.nau,48)+
  b(1,mt(425,450,810,450,'Printing',m.cam,{dy:-65,c:50})+printer(960,450,m.cam)+cap(960,810,'Core jobs: 18 on time, 12 refused',m.lam,54))+
  b(2,mt(1460,450,1110,450,'Blocked',m.do,{dy:-65,c:50,mk:'a'})+bt('file-check',1610,450,200,m.luc)+cap(1610,670,'New result',m.luc,48)+cap(960,905,'8 optional jobs admitted',m.nau,48)), 5);

them('gon', 'Năm vòng, mười chỗ', [
  'Lần cuối, trang bỏ hẳn việc phụ, nên {1}giây đầu cả sáu việc chính đều vào được.',
  '{2}Giây sau sáu việc ấy vẫn đang chạy, chỉ còn bốn chỗ nên hai bạn nhận báo bận ngay.',
  '{3}Sang giây thứ ba, sáu chỗ cũ trống ra, rồi nhịp ấy lặp lại.',
  'Bạn cộng năm đợt thì có {a}hai mươi sáu lượt kịp giờ, còn bảy mươi việc phụ chưa từng được gửi.'
], 'Removing optional calls frees space for results',
  cdung([['First',6,m.luc],['Next',4,m.cam],['Third',6,m.luc],['Fourth',4,m.cam],['Last',6,m.luc]],{tu:1,y:745,h:405,max:6,c:64,cn:50}).replace('data-b="4"','data-b="3"').replace('data-b="5"','data-b="3"')+
  b(3,md('a',cap(960,890,'6 + 4 + 6 + 4 + 6 = 26 on time',m.luc,62))), 6);

them('do', 'Đếm cả người đứng ngoài', [
  'Nếu chỉ nhìn người được nhận, ba cách sau đều đẹp vì ai vào cũng kịp giờ.',
  '{1}Bạn thử đếm trên cùng {a}ba mươi lượt cần kết quả, kể cả người bị từ chối.',
  '{2}Lúc ấy bạn thấy chênh lệch từ năm đến hai mươi sáu lượt đúng hẹn.',
  'Mình từng vui vì thời gian trung bình giảm, tới lúc biết máy trả lời nhanh nhất khi nói không.'
], 'Count refusals when measuring useful results',
  cap(960,265,'On time out of 30 core requests',m.xam,56)+
  b(1,md('a',cap(960,365,'Include every arrival',m.nau,52)))+
  cdung([['Wait',5,m.do],['Refuse early',7,m.cam],['Priority',18,m.lam],['Skip extras',26,m.luc]],{tu:2,mot:true,y:845,h:340,c:60,cn:48}), 6);

them('kexau', 'Ai được quyền ưu tiên?', [
  'Bạn vừa dành riêng máy in cho kết quả thì có người dán chữ khẩn lên cả xấp ảnh.',
  '{1}Nếu máy tin lời khách, một tài khoản có thể chiếm hết chỗ của người đang đặt phòng.',
  '{2}Mình để máy chủ xét {a}danh tính đã xác thực và việc thực sự cần làm, rồi giới hạn việc nặng trong từng nhóm.',
  'Bạn thử gửi nhiều lượt từ một tài khoản xem còn ai đặt được nữa không.'
], 'A client cannot assign its own priority',
  tron('user',290,500,120,m.nau)+cap(290,720,'One account',m.nau,48)+
  b(1,mt(435,500,790,500,'“Urgent”',m.do,{dy:-65,c:52})+bt('images',960,500,240,m.do)+cap(960,720,'Photo jobs',m.do))+
  b(2,ten(1120,500,1400,500,{m:m.luc})+tron('shield-check',1570,500,135,m.luc)+md('a',cap(1570,720,'Verify identity',m.luc,48))+cap(960,890,'Limit costly work by group',m.lam,56)), 7);

them('cty', 'Mười máy chung một kho', [
  'Ở công ty, bạn trực thấy mười máy cùng nhận mười việc, mỗi việc cần một kết nối.',
  '{1}Cả nhóm có thể đòi một trăm kết nối trong khi kho chung chỉ chịu được sáu mươi.',
  '{2}Đội vận hành tạm chia {a}sáu chỗ mỗi máy, rồi trừ phần các dịch vụ khác cũng cần dùng.',
  'Bạn nhớ thử lúc khách dồn vào vài máy, vì có nơi còn chỗ mà nơi khác đã phải từ chối.'
], 'Ten servers share a sixty-connection limit',
  doimay(130,210,1660,210,10,{cot:10})+
  b(1,muc(170,530,1580,'Requested',1,'100',{m:m.do,c:50,h:95,tran:0.6}))+
  b(2,muc(170,755,1580,'Shared capacity',0.6,'60',{m:m.luc,c:50,h:95})+md('a',cap(960,925,'Start with 6 per server',m.lam,50))), 7);

them('pv', 'Phỏng vấn lúc đông', [
  'Người phỏng vấn hỏi, em có chịu để tỷ lệ lỗi tăng trong giờ mở bán không?',
  '{1}Bạn thử đáp, có, nếu từ chối sớm giúp {a}nhiều người đặt kịp giờ hơn, và em sẽ đo cả hai con số.',
  '{2}Nếu cứ nhận hết vì máy sẽ làm xong thì mình bỏ qua những bạn đã lỡ giờ đặt.',
  'Bạn nhớ chuyện sinh viên đi hết hành lang mà vẫn chưa biết mình đã có chỗ nhé.'
], '“Would you accept a higher error rate?”',
  pvH('timer','Count timely bookings and early refusals','“Take everything and finish later”',{c:53}), 8);

them('bt', 'Thử đổi một con số', [
  'Bạn chạy lại mô phỏng với mười hai chỗ, xem khi bỏ việc phụ thì còn ai bị từ chối không.',
  'Rồi trả về mười chỗ, tăng gấp đôi thời hạn và tìm cách nào được lợi.',
  'Cuối cùng, chọn một lượt đặt và hai cuộc gọi phụ trong LabFlow, đo chi phí trước và sau đợt đông.',
  'Bạn nhớ ghi cả những gì sinh viên nhìn thấy khi đặt trễ nhé.'
], 'Test what changes the outcome',
  viec('Measure useful results',['Try 12 slots without extras','Double the deadline with 10 slots','Compare three LabFlow calls'],'coder/viet'), 8);

them('tom', 'Giữ máy cho kết quả', [
  'Về lại vạch đích, bạn nhớ {1}báo bận trước khi ghi và {2}chỉ trả chỗ khi máy đã xong việc.',
  '{3}Bỏ ảnh thì bỏ cả lệnh in, rồi {4}đếm ai nhận kết quả kịp giờ trên tổng số người tới.',
  'Cả sân đang chờ kết quả, còn máy in vẫn bận in ảnh.',
  'Bạn đặt công tắc ở đâu để ngừng nhận việc in ảnh ngay?'
], 'Keep the finish line moving',
  nv('coder/mung',1525,945,450)+noi(1240,225,570,'Next: the switch',{c:46,duoi:1525})+
  [['timer','Refuse before writing',m.do],['printer','Release only when done',m.lam],['image-off','Skip the extra work',m.nau],['flag','Count timely results',m.luc]].map(([ic,t,color],i)=>b(i+1,bt(ic,215,315+i*175,116,color)+T(330,315+i*175,t,{a:'start',c:53,giua:true,m:color}))).join(''), 8);
