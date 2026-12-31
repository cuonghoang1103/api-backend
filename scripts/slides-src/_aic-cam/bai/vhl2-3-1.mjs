import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 3.1 — Bão thử lại, tải lại trang và dấu vết của một lần mua. Số lấy từ: goc/vhl-3-1.vi.txt, ví dụ đầu bài, Ticketmaster và hai bài thử.
export const meta = {
  so: '3.1', slug: '03-01-giai-phau-dinh', web: 'vhl-3-1-giai-phau-dinh',
  ten: 'Giải phẫu một đỉnh tải', en: 'Anatomy of a peak', icon: '📞', moc: 'Bão thử lại',
  sau: '3.2 · Chặn ngay từ cửa', chuong: CH[3],
  bar: [['phone', 'One caller'], ['clock', 'Lost reply'], ['repeat', 'Retry storm'], ['layers', 'Nested calls'], ['search', 'Evidence'], ['flask-conical', 'Three runs'], ['shield-check', 'Safeguards'], ['flag', 'Your turn']],
  lienKet: [['Quan sát hệ thống', 'cuongthai.com/courses/observability-monitoring', 'vet']],
  hoi: ['Điện thoại hết giờ chờ sau khi đặt hàng. Bạn biết chắc điều gì?', 'Điện thoại đã ngừng đợi. Máy chủ vẫn có thể đang ghi đơn.', 'Tra trạng thái theo mã thao tác trước khi quyết định thử lại.']
};

const label = (x, y, t, color, c = 56) => T(x, y, t, { c, m: color, giua: true });
const call = (x, y, color) => tron('phone', x, y, 82, color);

them('on', 'Hai mã đơn', [
  'Nửa đêm, bạn trực cửa hàng tai nghe vừa mở bán thì bên chăm sóc khách hàng nhắn tin.',
  'Một bạn sinh viên đặt đúng một chiếc, vậy mà trong tài khoản lại có hai mã đơn, còn hộp thư thì trống trơn.',
  'Bạn ấy lo phải trả tiền hai lần, còn số lượt gọi vẫn tăng.',
  'Mình sẽ cùng bạn lần theo một lần mua để tìm ra ai đang gọi thêm và cách dừng cơn bão ấy.'
], bia('One purchase\nTwo orders', 'Who keeps calling after the sale opens?', bt('headphones', 1440, 350, 245, m.cam) + nv('coder/lo', 1440, 945, 390)));

them('may', 'Đầu dây bên kia', [
  'Trước khi mở nhật ký, mình rủ bạn gọi tới phòng vé sân vận động, hỏi mua một ghế.',
  '{1}Cô bán vé vừa ghi tên bạn thì {a}đường dây đứt, nên bạn chẳng nghe được câu trả lời.',
  '{2}Bạn gọi lại, gặp người khác, rồi đọc lại tên mình từ đầu cho chắc.',
  '{3}Nếu cả hai đều ghi vào sổ, bạn có thể được ngồi hai ghế, miễn là bạn biết cách ngồi cùng lúc.'
], 'A broken call can leave two bookings',
  tron('user', 310, 570, 130, m.lam) + label(310, 770, 'One fan', m.lam) +
  b(1, mt(465, 505, 1190, 365, 'Call drops', m.do, { dy: -68, mk: 'a', net: '20 14' }) +
    o2(1210, 235, 590, 260, 'First clerk', 'Seat booked', m.nau, { ic: 'ticket', cp: 48 })) +
  b(2, mt(465, 645, 1190, 730, 'Calls again', m.cam, { dy: 70 })) +
  b(3, o2(1210, 600, 590, 260, 'Second clerk', 'Seat booked', m.nau, { ic: 'ticket', cp: 48 })), 1);

them('doan1', 'Bên nào đã dừng?', [
  'Bạn sinh viên bấm đặt tai nghe rồi thấy điện thoại báo hết giờ chờ.',
  'Bạn biết chắc chuyện gì, một là máy chủ đã huỷ đơn, hai là điện thoại đã ngừng đợi, hay ba là tai nghe đã bán hết?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỉ biết {a}điện thoại đã ngừng đợi, vì đồng hồ nằm ở đầu dây của khách.',
  'Muốn biết đơn có bị huỷ hay hàng đã hết, bạn phải hỏi bên cửa hàng.'
], 'What does a timeout tell you?',
  cau3(hoiH('timer-off'), 460, ['The server cancelled the order', 'The phone stopped waiting', 'The headphones sold out'], 1, 'tutor/nghi') +
  b(1, md('a', label(290, 350, 'Phone only', m.luc, 48))), 2);

them('khoa', 'Cùng một lần mua', [
  'Lần sau gọi phòng vé, bạn đọc lại mã giữ ghế để người nghe biết bạn đang hỏi chuyện cũ.',
  '{1}Ứng dụng cũng gửi một mã như thế, gọi là {a}khoá chống trùng, ở đây mình đặt tên là K.',
  '{2}Điện thoại hết giờ chờ, nhưng kho dữ liệu đã ghi đơn.',
  '{3}Khi điện thoại hỏi lại bằng K, máy chủ tra đúng tài khoản và giỏ hàng rồi trả mã đơn cũ.'
], 'Keep the same key for one purchase',
  tt([['Phone','smartphone'], ['Orders','server',m.lam], ['Database','database',m.luc]], [
    [1,2,'Place order with K',1,{mk:'a'}], [2,3,'Save K',1,{}],
    ['ghi',1,'Timeout',2,{m:m.do}], [3,2,'Order 71',2,{tra:true}],
    [1,2,'Retry with K',3,{}], [2,1,'Order 71',3,{tra:true}]
  ]), 2);

them('tranh', 'Hai người cùng tra sổ', [
  'Dù có mã K, hai nhân viên vẫn có thể cùng mở sổ trước khi ai kịp ghi.',
  '{1}Cả hai đều thấy trang trắng, nên nếu chỉ tra rồi mới ghi, cả hai đều tưởng mình đến trước.',
  '{2}Với nhiều máy, mình nhờ cơ sở dữ liệu {a}chỉ cho phép một bản ghi cho cặp tài khoản và khoá.',
  '{3}Mình lưu kết quả cùng giao dịch tạo đơn, còn nếu khách đổi giỏ mà vẫn dùng K thì báo xung đột.'
], 'Two checks can both find an empty page',
  (() => {
    const S = sodo();
    return S.nut('a', 315, 375, 'Server A', {loai:'app',w:390,h:200,c:50}) +
      S.nut('b', 315, 765, 'Server B', {loai:'app',w:390,h:200,c:50}) +
      b(1, label(770, 300, 'No order yet', m.do, 48) + label(770, 840, 'No order yet', m.do, 48)) +
      b(2, S.nut('d', 1210, 570, 'Unique pair', {loai:'db',p:'Account + K',w:420,h:240,c:50,cp:46,mk:'a'}) +
        S.day('a','d',{m:m.lam,o2:-55}) + S.day('b','d',{m:m.lam,o2:55})) +
      b(3, mt(1435,570,1570,570,'',m.luc) + bt('receipt',1690,570,168,m.luc) + label(1690,740,'One order',m.luc,46));
  })(), 2);

them('dinh', 'Giây thứ hai', [
  'Giờ mình đếm cuộc gọi tới phòng vé, tạm bỏ qua máy gọi tự động.',
  '{1}Giây đầu có mười nghìn người gọi, mỗi người một lần, mà {a}sức máy chỉ đủ phục vụ hai nghìn lượt mỗi giây.',
  '{2}Nếu tám nghìn người còn lại gọi lại ngay giây sau, bạn lấy tám nghìn chia hai nghìn là ra bốn.',
  '{3}Vậy bạn vẫn phải xử lý lượng việc gấp bốn lần sức máy dù chẳng có thêm khách mới nào.'
], 'Second-wave demand is four times server capacity',
  cdung([['Opening',10000,m.lam],['Next second',8000,m.do]], {x:160,w:960,y:840,h:490,tu:1,c:62,cn:50,max:10000,sf:v=>v.toLocaleString('en-US')}) +
  b(1, md('a', label(1470, 335, '2,000 per second',m.luc,48)) +
    '<path d="M155 742 H1130" stroke="#2f7d4f" stroke-width="8" stroke-dasharray="16 12"/>') +
  b(3, label(1470, 565, '8,000 / 2,000',m.do,54) + label(1470, 720, '= 4×',m.do,92) + label(1470,865,'No new buyers',m.xam,46)), 3);

them('f', 'Ngón tay trên phím', [
  'Trang bán hàng chậm thế thì mình tìm phím tải lại nhanh hơn cả phím lưu.',
  '{1}Mỗi lần bấm, trang có thể hỏi lại hai chuyện, {a}còn hàng không và bạn phải trả bao nhiêu.',
  '{2}Nếu một nửa trong tám nghìn người bấm, bốn nghìn lần tải lại sinh thêm tám nghìn lượt đọc.',
  'Bạn nhớ đếm lượt đọc riêng, vì ghi đơn còn có thể phải chờ người khác ghi xong.'
], 'A refresh can send two more reads',
  (() => {
    const S = sodo();
    return S.nut('w',365,490,'4,000 refreshes',{loai:'web',w:500,h:230,c:50}) +
      b(1, S.nut('s',1490,340,'Stock',{loai:'store',w:440,h:205,c:52,mk:'a'}) +
        S.nut('p',1490,625,'Personal price',{loai:'app',w:440,h:205,c:50}) +
        S.day('w','s',{o1:-54,t:'Read stock',c:46,m:m.lam}) +
        S.day('w','p',{o1:54,t:'Read price',c:46,m:m.lam})) +
      b(2, label(960,865,'4,000 × 2 = 8,000 extra reads',m.do,66));
  })(), 3);

them('bao', 'Càng đợi càng gọi', [
  'Bạn nhìn lại phòng vé nhé, cứ mỗi lần nghe chuông thì cô bán vé lại phải ngừng ghi để nhấc máy.',
  '{1}Khách đợi lâu nên gọi lại, rồi {2}càng nhiều cuộc gọi thì người đến sau càng phải đợi lâu.',
  'Mấy vòng như thế là thành {a}bão thử lại, ngay cả khi ai cũng chỉ muốn mua một ghế.',
  'Có khi người gọi hộ bạn lại là chính phần mềm, còn bạn đang ngồi yên đợi.'
], 'Waiting can create a retry storm',
  call(340,560,m.lam) + label(340,745,'Slow reply',m.lam) +
  b(1, ten(445,535,1440,535,{cong:400,m:m.cam,day:13}) + label(960,255,'More retries',m.nau,58) +
    [0,1,2].map(i=>bt('phone-call',1510+i*110,530,94,m.cam)).join('')) +
  b(2, ten(1440,650,445,650,{cong:-345,m:m.do,day:13}) + label(960,910,'Longer wait',m.do,62) +
    md('a',label(960,590,'Retry storm',m.do,80))), 3);

them('doan2', 'Gọi hộ bao nhiêu lần?', [
  'Bạn nhờ phòng vé hỏi kho qua một người chuyển cuộc gọi.',
  'Điện thoại thử tối đa hai lần, người chuyển cũng thử hai lần cho mỗi cuộc, rồi phòng vé hỏi kho tối đa ba lần mỗi lượt.',
  'Tính cả lần đầu, kho có thể nhận tối đa bao nhiêu lượt, một là ba, hai là bảy, hay ba là mười hai?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tới {a}mười hai lượt, vì mỗi cuộc gọi lại mở ra cả loạt bên trong, nên cộng thành bảy thì thiếu.'
], 'What is the maximum number of inventory calls?',
  cau3(hoiH('layers'),460,['3 calls','7 calls','12 calls'],2,'researcher/ngac') +
    b(1,md('a',label(290,350,'2 × 2 × 3',m.luc,50))), 4);

them('nhanh', 'Mỗi nhánh lại tách đôi', [
  'Mình vẽ đường đi của một lần mua nhé.',
  'Các chương trình gửi yêu cầu cho nhau theo cách đã thống nhất, gọi là API.',
  '{1}Hai lượt từ điện thoại qua cổng API {2}có thể thành bốn lượt tới dịch vụ đặt hàng.',
  '{3}Mỗi lượt ở đó lại sinh ba câu hỏi cho kho, nên bạn thấy {a}bốn nhóm, mỗi nhóm ba.',
  'Nếu lượt trước chưa xong thì lượt sau có thể phải chờ.'
], 'Each layer can multiply the work',
  ['Phone','Gateway','Orders','Inventory'].map((t,i)=>label(240+i*470,270,t,m.xam,50)).join('') +
  tron('smartphone',240,585,90,m.lam) +
  [2,4,12].map((n,i)=>b(i+1,Array.from({length:n},(_,j)=>{
    const x=710+i*470, y=345+(j+0.5)*480/n, r=[62,44,15][i];
    const py=345+(Math.floor(j/[2,2,3][i])+0.5)*480/[1,2,4][i];
    return ten(x-470+[103,76,58][i],py,x-r-10,y,{m:[m.lam,m.cam,m.do][i],day:i===2?5:8}) +
      (i===2?'<circle cx="1650" cy="'+y+'" r="15" fill="'+m.do+'"/>':tron('phone',x,y,r,i===0?m.lam:m.cam));
  }).join('') + (i===2?md('a',label(1650,900,'4 × 3 = 12',m.do,52)):'') )).join(''), 4);

them('vet', 'Ai gọi lại?', [
  'Nhìn từ kho thì cuộc nào cũng giống nhau, vậy ai đã gọi thêm?',
  '{1}Mình ghép các lượt theo {a}mã thao tác, rồi dùng mã riêng cho từng yêu cầu để đếm từng lần gọi.',
  '{2}Điện thoại có thể ghi lại lần khách tải lại trang, còn cổng chuyển tiếp có thể tự gọi mà khách chẳng hay.',
  '{3}Thiếu dấu vết thì ghi chưa rõ, và nhớ giới hạn người được xem nhật ký có mã riêng của khách.'
], 'One purchase can have several request IDs',
  bang2(['Purchase','Request','Evidence'],[
    ['K','A','First call',m.lam,['a',0]],['K','B','Browser recorded a refresh',m.cam],
    ['K','C','Gateway retried',m.lam],['K','D','Unknown',m.do]
  ],{tu:1,c:52,chia:[0.22,0.21,0.57]}).replace('data-b="3"','data-b="2"').replace('data-b="4"','data-b="3"'), 5);

them('he', 'Đếm cuộc gọi trên mỗi lần mua', [
  'Có đủ dấu vết rồi, mình chọn đúng một đường đặt hàng và theo cùng một nhóm khách trong đợt mở bán.',
  '{1}Ví dụ mười nghìn lần mua sinh hai mươi sáu nghìn lượt gọi, tức thêm mười sáu nghìn lượt.',
  '{2}Chia tổng lượt gọi cho số lần mua riêng biệt, bạn được {a}hai phẩy sáu, gọi là hệ số khuếch đại.',
  'Nếu chia cho số đơn thành công, càng nhiều đơn hỏng thì con số càng phình dù luật thử lại vẫn y nguyên.'
], 'How many calls does one purchase generate?',
  phan(145,340,1630,175,[['10,000 first calls',10000,m.lam,1],['16,000 extra calls',16000,m.do,1]],{c:54}) +
  b(2, label(960,690,'26,000 calls / 10,000 purchases',m.xam,64) +
    md('a', label(960,865,'2.6 calls per purchase',m.luc,76))), 5);

them('ve', 'Một đợt bán vé thật', [
  'Ticketmaster bán vé cho một ca sĩ nổi tiếng. Mình thử đếm người và đếm lượt nhé.',
  '{1}Hơn ba triệu rưỡi người đăng ký trước. {2}Ngày mười lăm tháng mười một, năm hai nghìn không trăm hai mươi hai, hãng bán trước hơn hai triệu vé.',
  '{3}Hãng cho biết có {a}bot, tức chương trình tự động truy cập trang bán vé.',
  'Lượt truy cập đạt kỷ lục, còn đợt bán rộng rãi bị huỷ.',
  'Bài mười hai chấm năm mình kể kỹ hơn. Giờ bạn chưa biết mỗi người hỏi mấy lần.'
], 'Ticketmaster counted people, tickets and visits',
  truc(255,590,1430,[],{c:48}) +
  b(1,tron('users',350,590,94,m.lam) + label(350,350,'Over 3.5 million',m.lam,58) + label(350,430,'registrations',m.lam,48)) +
  b(2,tron('ticket',960,590,94,m.cam) + label(960,770,'15 Nov 2022',m.nau,50) + label(960,860,'Over 2 million sold',m.nau,52)) +
  b(3,tron('bot',1550,590,94,m.do) + md('a',label(1550,350,'Bots reported',m.do,56)) + label(1550,430,'Record traffic',m.do,48) +
    label(1550,810,'Public sale cancelled',m.do,46)), 5);

them('lab', 'Cùng một đám đông', [
  'Muốn đếm chính xác từng loại, mình dựng một đợt bán giả trong phòng thử, với {1}mười nghìn người cùng tới lúc mở cửa.',
  '{2}Mỗi giây có thêm ba trăm lượt của bot, mình tự tạo nên biết chắc lượt nào là của chúng.',
  '{3}Máy xáo trộn các lượt đến, phục vụ {a}tối đa hai nghìn lượt rồi từ chối ngay phần còn lại.',
  'Bạn giữ nguyên luật ấy trong tám giây và chỉ đổi cách người bị từ chối quay lại.'
], 'Every lab run starts with the same crowd',
  luoi(135,275,610,[[100,m.lam]]) + b(1,label(440,920,'10,000 buyers',m.lam,52)) +
  b(2,bt('bot',980,470,205,TIM) + label(980,690,'300 bot calls',TIM,50) + label(980,765,'per second',TIM,46)) +
  b(3,ten(1120,470,1305,470,{m:m.luc}) + dongho(1550,495,195,2000/10300,'2,000',m.luc,{p:'Served per second',mk:'a',c:84}) +
    label(1550,870,'Excess refused',m.do,48)), 6);

them('lai', 'Đợt thứ hai trong phòng thử', [
  'Lần chạy có bão, {1}trong hai nghìn lượt được phục vụ đầu tiên có bảy mươi lượt của bot.',
  'Vì vậy còn tám nghìn không trăm bảy mươi người quay lại ngay giây sau, mỗi người gọi đúng một lần.',
  '{2}Gần hai nghìn lượt là tải lại trang, còn hơn sáu nghìn lượt là ứng dụng tự thử.',
  '{3}Cộng ba trăm lượt bot mới, bạn thấy {a}hơn tám nghìn lượt đến dù chẳng có người mua mới.'
], 'The storm brings 8,370 calls in the next second',
  label(960,270,'Opening second',m.xam,48) +
  b(1, label(960,375,'2,000 served − 70 bot calls = 1,930 buyers',m.lam,58)) +
  label(960,540,'Next second',m.xam,48) +
  phan(130,620,1660,145,[['1,976 refreshes',1976,m.cam,2],['6,094 automatic retries',6094,m.lam,2],['',300,TIM,3]],{c:46}) +
  b(3,md('a',label(960,875,'8,070 returning buyers + 300 bot calls',TIM,56))), 6);

them('rai', 'Hẹn lệch giờ', [
  'Nếu cô bán vé hẹn cả sân gọi lại sau đúng hai giây, cô ấy vừa đặt lịch cho chính mình nghe chuông đồng loạt.',
  '{1}Trong lần thử khác, ứng dụng hẹn mỗi người một khoảng ngẫu nhiên từ một đến bốn giây, cách này gọi là {a}jitter.',
  '{2}Nhờ thế, đỉnh sau lúc mở cửa giảm từ hơn tám nghìn xuống còn hơn hai nghìn rưỡi lượt.',
  'Bạn để ý cột đầu tiên vẫn cao như cũ, vì lúc ấy chưa ai được hẹn cả.'
], 'Random delays lower the later peak',
  cdung([['Opening',10300,m.xam]],{x:120,w:560,y:845,h:495,max:10300,c:64,cn:52,sf:v=>v.toLocaleString('en-US')}) +
  cdung([['Immediate',8370,m.do],['With jitter',2563,m.luc]],{x:680,w:1120,y:845,h:495,max:10300,c:64,cn:52,sf:v=>v.toLocaleString('en-US'),tu:1}) +
  b(1, md('a',label(1510,345,'Wait 1–4 seconds',m.luc,48))) +
  b(2,ten(1130,425,1380,615,{m:m.luc,day:12})), 6);

them('gia', 'Ai còn chờ?', [
  'Nhưng người bán còn nhìn đồng hồ chốt đơn, nên mình đếm cả những người chưa được trả lời sau tám giây.',
  '{1}Bỏ cuộc ngay thì máy nhẹ nhất, mà {a}hơn tám nghìn người vẫn chưa được phục vụ.',
  '{2}Gọi dồn thì đủ cả mười nghìn người, {3}còn rải giờ thì giảm gần mười hai nghìn lượt gọi nhưng vẫn có hơn một trăm người chờ.',
  'Nếu giờ chốt sát quá, bạn phải cân nhắc khoảng hẹn ngắn hơn.'
], 'Fewer calls can leave buyers waiting',
  bang2(['Lab policy','Total calls','Unserved'],[
    ['Give up', '12,400','8,070',m.xam,['a',2]],['Retry now','33,896','0',m.do],['Spread retries','21,903','124',m.luc]
  ],{tu:1,c:60,chia:[0.4,0.3,0.3]}), 6);

them('kexau', 'Giữ ghế mà không mua', [
  'Ở sân vận động, có người còn muốn để ghế trống bằng cách cho bot giữ chỗ rồi bỏ mặc tới hạn.',
  '{1}Mình xem từng sự kiện và nhóm tài khoản để tìm ai cứ giữ đi giữ lại cùng một ghế mà không trả tiền.',
  '{2}Bạn giới hạn số chỗ được giữ cùng lúc rồi {a}mở bán lại khi hết hạn.',
  'Vì khách thật cũng có khi đổi ý, bạn cần cho họ cách xin xem lại nếu bị chặn nhầm.'
], 'Repeated holds can keep seats out of reach',
  tron('bot',280,480,112,TIM) + label(280,690,'Bot',TIM) +
  b(1,mt(415,480,760,480,'Holds again',m.do,{dy:-65,c:48}) +
    bt('armchair',945,480,300,m.do) + label(945,705,'Unpaid seat',m.do,54)) +
  b(2,mt(1125,480,1450,480,'Expires',m.luc,{dy:-65,c:48,mk:'a'}) +
    bt('ticket',1620,480,245,m.luc) + label(1620,690,'Available',m.luc,50) +
    label(960,895,'Limit active holds and review appeals',m.xam,54)), 7);

them('cty', 'Ai được gọi thêm?', [
  'Ở công ty, mình rủ đội điện thoại và đội cổng chuyển tiếp ngồi lại, chọn đúng một nơi quyết định thử lại cho mỗi thao tác.',
  '{1}Hai đội cùng đặt {a}ngân sách thử lại, ví dụ mỗi nghìn lượt đầu trong khoảng đo được thêm năm mươi lượt.',
  '{2}Hết phần ấy, ứng dụng báo tình trạng đang biết và hẹn khách kiểm tra tiếp.',
  'Bạn nhớ thử cả bản cũ, vì mình cũng hay quên cập nhật.'
], 'One layer controls retries',
  bt('phone-call',940,245,76,m.lam) + b(1,muc(175,355,1570,'First calls',1,'1,000',{c:56,h:110,m:m.lam}) +
    muc(175,600,1570,'Allowed retries',0.05,'50',{c:56,h:110,m:m.cam,mk:'a'})) +
  b(2,label(960,865,'Budget spent? Show status and suggest a time.',m.luc,50)), 7);

them('pv', 'Phỏng vấn ngày mở bán', [
  'Ngày mở bán đông thế, em có tắt hết chức năng thử lại cho máy được nghỉ không?',
  '{1}Em sẽ dành một phần công suất cho những lượt {a}thử lại an toàn. Rồi em đếm số người mua xong trước giờ chốt.',
  '{2}Thấy tải giảm, em chưa thể kết luận ai cũng mua được vé.',
  'Trong lần thử không cho gọi lại, hơn tám nghìn người vẫn chưa được phục vụ.'
], '“Would you disable every retry?”',
  pvH('clock','Allow safe retries and count buyers served by closing time','“Low traffic means everyone got through”',{c:50}), 8);

them('bt', 'Lần theo một lần đặt phòng', [
  'Bạn chạy mô phỏng trên máy của bạn rồi cộng hai cột tải lại và tự thử trong lần có bão nhé.',
  'Rồi cho mọi người đợi đúng hai giây, đoán lúc chuông lại reo và chạy thử để đếm người được trả lời.',
  'Cuối cùng, dùng tài khoản thử trên LabFlow, chọn một lượt đặt phòng bị mất phản hồi rồi vẽ các cuộc gọi qua từng tầng.',
  'Muốn biết lượt đặt ấy được ghi mấy lần, bạn đối chiếu trạng thái cuối của phòng với nhật ký giao dịch nhé.'
], 'Trace the calls and check the outcome',
  viec('Three checks', ['Count refreshes and retries','Try a fixed 2-second delay','Trace a lost reply in LabFlow'], 'coder/viet'), 8);

them('tom', 'Trước khi mở cửa', [
  'Lần sau nghe chuông dồn ở phòng vé, bạn nhớ {1}hết giờ chờ vẫn có thể đã ghi đơn, nên hãy giữ nguyên khoá.',
  '{2}Đếm riêng người mua và lượt gọi, rồi {3}chọn một nơi thử lại để các tầng khỏi nhân số lượt lên.',
  '{4}Rải giờ giúp hạ đỉnh sau, nhưng bạn vẫn phải đếm người còn chờ.',
  'Chuông ở phòng vé lại reo.',
  'Có ai ngoài cửa trả lời được câu hỏi còn vé hay không để cô bán vé rảnh tay ghi đơn?'
], 'Four checks before the next sale',
  nv('coder/mung',1530,945,475) + noi(1250,235,550,'Next: at the door',{c:46,duoi:1530}) +
  [['key-round','Keep the purchase key',m.lam],['users','Count buyers and calls',m.nau],['layers','Choose one retry owner',m.cam],['clock','Check who is still waiting',m.luc]]
    .map(([ic,t,color],i)=>b(i+1,tron(ic,205,310+i*180,67,color)+T(320,310+i*180,t,{c:54,m:color,a:'start',giua:true}))).join(''), 8);
