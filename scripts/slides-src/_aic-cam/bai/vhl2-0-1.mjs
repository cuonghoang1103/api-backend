import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 0.1 — Diễn tập đặt phòng trên LabFlow mini. Số lấy từ: mục 1, kết quả thử 1, 2, 3, 4 và tình huống giờ cao điểm trong goc/vhl-0-1.vi.txt.
export const meta = {
  so: '0.1', slug: '00-01-cai-lab', web: 'vhl-0-1-cai-lab',
  ten: 'Phòng lab vận hành', en: 'Your operations lab', icon: '🧪', moc: 'Dựng lab',
  sau: '0.2 · LabFlow như một sản phẩm thật', chuong: CH[0],
  bar: [['building', 'Practice safely'], ['layers', 'Four layers'], ['book-open', 'Room list'], ['calendar-days', 'Booking'], ['gauge', 'Fair tests'], ['timer', 'Load models'], ['shield-alert', 'Safety'], ['flag', 'Your turn']],
  lienKet: [['PostgreSQL', 'cuongthai.com/courses/postgresql', 'chep'], ['Redis', 'cuongthai.com/courses/redis', 'bang']],
  hoi: ['Vừa đặt phòng xong, sao tải lại chưa thấy đơn?', 'Máy chính đã ghi, nhưng bản sao có thể chưa chép đến lượt đó.', 'Nếu cần thấy ngay đơn vừa đặt, hãy đọc từ máy chính.']
};

const chu = (x, y, t, m, c = 54) => T(x, y, t, { c, m, giua: true });
const hinh = (x, y, ic, t, m, r = 108) => tron(ic, x, y, r, m) + chu(x, y + r + 62, t, m);
const nut = (S, id, x, y, t, loai, o = {}) => S.nut(id, x, y, t, { loai, c: 46, w: 330, h: 204, ...o });
const day = (S, a, z, t, m, o = {}) => S.day(a, z, { t, m, c: 44, dy: -52, ...o });

them('on', 'Năm phút sau giờ mở cửa', [
  'Giả sử lúc tám giờ năm phút sáng, bạn vừa bật máy thử tải.','Sinh viên nhắn ngay, sao đặt phòng trên LabFlow mãi chưa xong?',
  'Bạn gọi ngay cho người trực vì cả trăm kết nối thử đang chen vào hệ thống thật.',
  'Mình sẽ cùng bạn lần theo từng yêu cầu và tìm chỗ tập lại cho an toàn.',
  'Nhờ vậy bạn có thể tự đo xem sinh viên phải chờ bao lâu.'
], bia('LabFlow mini\nYour local lab', 'Where does a booking go?', 
  bt('clock-8', 1440, 320, 180, m.cam) + chu(1440, 470, '08:05', m.do, 72) + nv('builder/lo', 1440, 945, 410)));

them('rieng', 'Diễn tập ở đâu', [
  'Bạn ngắt lượt thử ngay, rồi cả đội tìm chỗ tập lại.',
  'Bạn cứ hình dung ban quản lý chung cư tập đón khách đến đặt phòng sinh hoạt chung lúc đông nhất.',
  'Nếu họ {1}mượn quầy đang mở để diễn tập thì cư dân thật lại phải nhường chỗ cho cả đoàn khách giả.',
  'Vậy nên họ {2}dựng một quầy riêng, dùng lịch giả và tập xong thì có thể {a}xoá sạch để làm lại.'
], 'A rehearsal needs its own desk',
  hinh(360, 435, 'building-2', 'Residents', m.lam) + hinh(960, 435, 'calendar-days', 'Live desk', m.lam) +
  mt(490, 435, 830, 435, 'Bookings', m.lam) +
  b(1, hinh(1560, 435, 'users', 'Test crowd', m.do) + mt(1430, 435, 1090, 435, 'Extra load', m.do)) +
  b(2, hinh(960, 785, 'laptop', 'Practice desk', m.luc, 86) + mt(1560, 685, 1080, 785, 'Redirect', m.luc, {dy: 64}) +
    md('a', chu(420, 787, 'Reset the test calendar', m.luc, 48))), 1);

them('lab', 'Hai chỗ phải tách', [
  'Quầy riêng của mình là LabFlow mini trên máy cá nhân, nơi bạn có thể thử tắt hẳn cơ sở dữ liệu.',
  'Nhưng nếu vẫn dùng {1}chìa khoá của hệ thống thật, bạn có thể ghi nhầm vào dữ liệu sinh viên.',
  'Còn nếu thử trên {2}máy dùng chung, bạn có thể chiếm hết sức xử lý của ứng dụng đang phục vụ họ.',
  'Vậy mình tách cả {3}máy chạy lẫn tài khoản, rồi chỉ cho các dịch vụ nhận kết nối từ {a}chính máy lab.'
], 'Separate the machine and the credentials',
  hinh(320, 520, 'laptop', 'Local lab', m.luc) + hinh(1600, 520, 'server', 'Live system', m.lam) +
  b(1, bt('key-round', 920, 330, 148, m.do) + chu(920, 460, 'Shared credentials', m.do)) +
  b(2, bt('cpu', 920, 640, 148, m.do) + chu(920, 770, 'Shared CPU', m.do)) +
  b(3, bt('ban', 1130, 330, 110, m.do) + bt('ban', 1130, 640, 110, m.do) +
    md('a', chu(960, 903, 'Local access only', m.luc, 64))), 1);

them('tang', 'Bốn tầng của quầy thử', [
  'Ở quầy thử, {1}đoàn khách giả gửi yêu cầu thay cho sinh viên, giống như máy tạo tải trong lab.',
  'Bên kia quầy, {2}mỗi nhân viên tiếp khách tương ứng với một tiến trình của ứng dụng Node.',
  'Họ có {3}bảng lịch để tra nhanh và khay đựng việc chờ xử lý, cả hai đều do Redis đảm nhiệm.',
  'Cuối cùng là {4}sổ gốc và sổ chép lại, tức {a}máy chính và bản sao của PostgreSQL.'
], 'Four layers handle a booking',
  (() => {
    const S = sodo();
    const khach = nut(S, 'u', 300, 570, 'Load generator', 'user', {w: 384});
    const app = nut(S, 'w', 840, 570, 'Node workers', 'app', {w: 370, n: 1});
    const redis = nut(S, 'r', 1450, 335, 'Redis', 'cache', {w: 430, p: 'Cache and queue', cp: 44, h: 238});
    const pg = nut(S, 'p', 1450, 690, 'PostgreSQL', 'db', {w: 430, p: 'Room data', cp: 44, h: 220});
    return chu(300, 340, 'LabFlow mini', m.nau, 64) + b(1, khach) +
      b(2, app + day(S, 'u', 'w', '', m.lam)) +
      b(3, redis + day(S, 'w', 'r', '', m.do, {tu: 'phai', den: 'trai', o1: -55})) +
      b(4, pg + day(S, 'w', 'p', '', m.luc, {tu: 'phai', den: 'trai', o1: 55}) +
        md('a', chu(950, 900, 'Primary and replica on one laptop', m.xam, 48)));
  })(), 2);

them('quay', 'Khách đổi người tiếp', [
  'Bạn thử hỏi lịch hai lần rồi xem ai trả lời nhé.',
  'Trong lab, {1}nhiều tiến trình cùng nhận khách qua một cửa, mỗi tiến trình như vậy gọi là một worker.',
  '{2}Lượt sau bạn có thể {a}gặp người khác, nên nếu ai cũng tự nhớ lịch thì cùng một phòng, người bảo trống, người bảo kín.',
  'Thế nên {3}cả quầy dùng chung dữ liệu ở Redis hoặc PostgreSQL, dù mỗi tiến trình thêm vào cũng tốn bộ nhớ.'
], 'Workers share data across requests',
  (() => {
    const S = sodo();
    const a = nut(S,'u', 285, 575, 'Student','user');
    const w = nut(S,'w', 930, 365, 'Worker A','worker');
    const v = nut(S,'v', 930, 790, 'Worker B','worker', {mk:'a'});
    const r = nut(S,'r', 1630, 575, 'Redis','cache');
    return a + b(1, w + day(S,'u','w','First visit',m.lam,{tu:'phai',den:'trai',o1:-50})) +
      b(2, v + day(S,'u','v','Next visit',TIM,{tu:'phai',den:'trai',o1:50,dy:60})) +
      b(3, r + day(S,'w','r','Read',m.luc,{tu:'phai',den:'trai',o2:-50}) +
        day(S,'v','r','Read',m.luc,{tu:'phai',den:'trai',o2:50,dy:60}));
  })(), 2);

them('bang', 'Lần đầu hỏi lịch', [
  'Dù gặp ai, bạn cũng muốn biết có những phòng nào, mỗi phòng có bao nhiêu chỗ.',
  'Nhân viên {1}nhìn bảng lịch trước, nhưng sáng nay bảng còn trống nên {2}phải mở sổ chép để tra.',
  'Trong LabFlow, tiến trình hỏi Redis trước, rồi đọc từ {a}bản sao khi chưa có danh sách phòng.',
  'Nó {3}cất danh sách vào Redis trong ba mươi giây rồi {4}trả lời bạn.',
  'Chỗ giữ tạm ấy gọi là bộ đệm.'
], 'A missing list sends the worker to the replica',
  tt([['Student','user',m.nau],['Worker','cog',TIM],['Redis','zap',m.do],['Replica','database',m.luc]], [
    [1,2,'List rooms',1], [2,3,'Look up list',1], [3,2,'Missing',1,{tra:true,m:m.do}],
    [2,4,'Read rooms',2,{mk:'a'}], [4,2,'Room list',2,{tra:true}],
    [2,3,'Store for 30 s',3,{m:m.do}], [2,1,'Room list',4,{tra:true}]
  ], {c:46}), 3);

them('hit', 'Lần hỏi thứ hai', [
  'Bạn vừa quay đi thì người tiếp theo hỏi đúng câu ấy.',
  'Lần này {1}nhân viên lấy ngay danh sách từ Redis rồi {2}trả về, nên {a}cả hai máy cơ sở dữ liệu đều được nghỉ.',
  'Trong lượt thử riêng về bộ đệm, {3}năm mươi mốt lần xem phòng chỉ cần hỏi cơ sở dữ liệu đúng một lần.',
  'Thế là cả nhóm dùng chung kết quả của lần tra đầu.'
], 'A cached list saves a database trip',
  (() => {
    const S = sodo();
    const u = nut(S,'u',280,425,'Student','user');
    const w = nut(S,'w',850,425,'Worker','worker');
    const r = nut(S,'r',1450,425,'Redis','cache');
    return u+w+r+day(S,'u','w','List',m.nau,{o1:-50,o2:-50})+
      b(1,day(S,'w','r','Look up',m.nau,{o1:-50,o2:-50})+day(S,'r','w','Found',m.luc,{o1:50,o2:50,dy:54}))+
      b(2,day(S,'w','u','Rooms',m.luc,{o1:50,o2:50,dy:54})+
        md('a',chu(960,685,'No database query on a hit',m.luc,56)))+
      b(3,phan(150,790,1620,112,[['',1,m.cam],['50 cache hits',50,m.lam]])+
        chu(400,757,'1 query in 51 reads',m.cam,44));
  })(), 3);

them('ghi', 'Chốt một lượt đặt', [
  'Xem lịch xong, bạn chọn phòng và nhờ nhân viên ghi tên mình vào sổ.',
  '{1}Tiến trình ghi đơn vào {a}máy chính, vì bản sao chỉ cho đọc và sẽ từ chối nếu bạn thử ghi.',
  'Ghi xong, nó {2}xoá danh sách cũ trong Redis để lần hỏi sau phải tra lại, rồi {3}đưa việc báo tin vào hàng đợi.',
  'Đến đây {4}bạn nhận mã đặt phòng, còn việc gửi thông báo có thể làm sau.'
], 'A booking goes straight to the primary',
  tt([['Student','user',m.nau],['Worker','cog',TIM],['Primary','database',m.luc],['Redis','zap',m.do]], [
    [1,2,'Book a room',1],[2,3,'Save booking',1,{mk:'a'}],[3,2,'Booking ID',1,{tra:true}],
    [2,4,'Clear room list',2,{m:m.do}],[2,4,'Queue notice',3,{m:TIM}],[2,1,'Booking ID',4,{tra:true}]
  ],{c:46}), 4);

them('chep', 'Sổ bên cạnh cập nhật thế nào', [
  'Người bên cạnh chép sổ theo cách nào nhỉ?',
  'Ở PostgreSQL, {1}máy chính ghi từng thay đổi vào nhật ký gọi là WAL.','Nó {2}liên tục gửi các dòng mới sang bản sao.',
  'Bản sao {3}làm lại từng thay đổi theo thứ tự, trong khi máy chính {a}không cần đợi nó chép xong mới báo đã ghi.',
  'Cách ấy gọi là nhân bản bất đồng bộ, nên có lúc bạn cầm mã rồi mà sổ bên cạnh vẫn bảo bạn chưa tới.'
], 'The replica replays changes as they arrive',
  (() => {
    const S = sodo();
    const p = nut(S,'p',330,525,'Primary','db',{w:400,h:240});
    const r = nut(S,'r',1590,525,'Replica','replica',{w:400,h:240});
    const w = nut(S,'w',960,525,'WAL','queue',{w:390,h:168,o:5,day:4,m:TIM});
    return p+r+b(1,w+day(S,'p','w','Log',TIM,{dy:-62}))+
      b(2,day(S,'w','r','Stream',TIM,{dy:-62}))+
      b(3,chu(1590,741,'Replay changes',m.luc,48)+md('a',chu(330,741,'No wait for replay',m.lam,48))+
        chu(960,887,'Asynchronous replication',TIM,62));
  })(), 4);

them('doan1', 'Vừa đặt đã tải lại', [
  'Giả sử vừa đặt xong, bạn mở trang xem đơn và ứng dụng hỏi thẳng bản sao.',
  'Nếu bản sao chưa chép tới dòng mới, bạn sẽ thấy gì?', 'Một là đơn mới, hai là danh sách cũ, hay ba là lỗi vì bản sao chỉ cho đọc?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Bạn thấy danh sách cũ vì bản sao vẫn đọc được những dòng đã chép, còn mã đặt phòng chỉ cho biết máy chính đã ghi.'
], 'What if the replica is still behind?',
  cau3(hoiH('calendar-days'),460,['The new booking','The old list','A read error'],1,'buddy/nghi'),4);

them('tre', 'Một lần đọc cũ kéo dài', [
  'Giờ mình đếm đơn để thêm số chỗ còn trống vào danh sách phòng nhé.',
  '{1}Nhân viên vừa xoá danh sách cũ sau lượt đặt nên phải tra lại sổ chép.',
  'Giả sử bản sao trễ {2}năm mươi phần nghìn giây nên vẫn báo còn chỗ dù bạn vừa đặt chỗ cuối.',
  'Khi đó {3}Redis có thể giữ thông tin ấy đến {a}ba mươi giây, dù bản sao đã đuổi kịp từ lâu.',
  'Để tránh chuyện ấy, ngay sau khi ghi, mình lấy danh sách từ máy chính để cất lại trong Redis.'
], 'What if the list also shows free seats?',
  chu(960,274,'Read just after a booking',m.nau,56) +
  b(1,hinh(280,522,'trash-2','List cleared',m.do,94)) +
  b(2,mt(396,522,810,522,'Read',m.cam)+hinh(950,522,'database','Replica lag',m.cam,94)+chu(950,775,'50 ms',m.cam,72))+
  b(3,mt(1070,522,1480,522,'Stale count',m.do)+hinh(1610,522,'zap','Redis',m.do,94)+md('a',chu(1610,775,'Up to 30 s',m.do,66))+
    chu(960,910,'Refill from the primary after a write',m.luc,50)),4);

them('giu', 'Khay nào đựng đơn', [
  'Nãy giờ khay chỉ đựng việc báo tin, còn trong bài thử riêng này, mình dùng nó để giữ đơn chờ ghi.',
  'Có {1}mười lăm bạn cùng tranh năm chỗ.','Redis {2}kiểm tra, trừ chỗ rồi xếp đơn vào hàng đợi liền một mạch, không ai chen ngang được.',
  'Trong lab, {3}đúng năm bạn được giữ chỗ, còn mười bạn nghe báo hết chỗ ngay.',
  'Nhưng nếu người xử lý lấy đơn ra rồi {4}gặp lỗi trước khi ghi, {a}đơn ấy có thể mất.'
], 'A separate test queues bookings before writing',
  chu(335,320,'15 requests',m.lam,60)+luoi(110,400,450,[[15,m.lam]],{cot:5,n:15})+
  b(1,mt(585,545,750,545,'',m.cam)+chu(960,320,'5 seats',m.cam,60)+lo(780,430,360,230,5,5,m.cam))+
  b(2,mt(1170,545,1340,545,'',TIM)+chu(1580,320,'Booking queue',TIM,54)+lo(1370,430,420,230,5,5,TIM))+
  b(3,chu(335,808,'10 turned away',m.do,50)+chu(960,808,'5 reserved',m.luc,52))+
  b(4,chu(1580,808,'Worker crash',m.do,48)+
    md('a',chu(960,915,'A crash before the write can lose a booking',m.do,46))),4);

them('doan2', 'Bản sao nhanh gấp hai mươi lần', [
  'Mình đo riêng hai cuốn sổ trong lab.',
  'Máy chính vừa đọc vừa ghi được hơn bốn nghìn giao dịch mỗi giây.', 'Bản sao chỉ đọc thì đạt hơn tám mươi ba nghìn.',
  'Bạn chọn kết luận nào, bản sao nhanh gấp gần hai mươi lần, máy chính yếu, hay cần đo cùng một việc?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn cách thứ ba. Hai cuốn sổ ở cùng một máy, nhưng mỗi bên làm một việc khác nhau.'
], 'Does the replica run nearly 20 times faster?',
  cau3(hoiH('gauge'),460,['Yes, nearly 20 times faster','The primary is too slow','Test the same task on both'],2,'researcher/ngac'),5);

them('so', 'Đổi một việc mỗi lần', [
  'Mình giữ nguyên máy chính và {1}đổi sang chỉ đọc.',
  'Máy chính đạt hơn tám mươi hai nghìn giao dịch mỗi giây.', 'Lần này đâu cần ghi thay đổi vào nhật ký hay tranh nhau sửa một dòng.',
  'Giờ {2}giao đúng việc ấy cho bản sao với cùng số khách, bạn thấy {a}hai con số gần nhau.',
  'Vậy {3}chia việc đọc cho bản sao để máy chính rảnh tay ghi đơn.','Mình suýt trao giải viết nhanh cho người chỉ ngồi đọc.'
], 'Primary and replica read at similar rates',
  chu(960,252,'Transactions per second in one lab run',m.xam,50)+
  bieudo([['Primary · read and write',4206.66,'4,206.66',m.cam]],{tu:0,y:310,cao:150,x:670,w:850,max:83223.13,c:46})+
  bieudo([['Primary · read only',82186.01,'82,186.01',m.lam],['Replica · read only',83223.13,'83,223.13',m.luc,'a']],{tu:1,y:460,cao:300,x:670,w:850,c:46})+
  b(3,chu(960,880,'Offload reads to free the primary for writes',m.luc,54)),5);

them('dong', 'Bốn người quay lại', [
  'Quay về quầy, mình nhờ {1}bốn người đóng vai khách, mỗi người đợi trả lời xong mới hỏi tiếp.',
  'Đây là kiểu tạo tải đóng, tiện để thử nhanh xem thêm nhân viên thì quầy phục vụ được bao nhiêu lượt.',
  'Nhưng nếu {2}quầy khựng lại trong hai trăm năm mươi phần nghìn giây, cả bốn người đều phải {a}đứng chờ.',
  'Thế là đúng lúc quầy bận nhất thì đoàn khách thử lại ngoan ngoãn đứng chờ, chẳng ai hỏi thêm.'
], 'Closed load waits for each reply',
  chu(370,300,'4 virtual users',m.lam,58)+
  b(1,[0,1,2,3].map(i=>bt('user',180+i*128,560,106,m.lam)).join('')+
    mt(675,490,1170,490,'Request',m.lam)+mt(1170,650,675,650,'Reply first',m.luc,{dy:60,net:'20 12'}))+
  hinh(1440,515,'server','Service',m.nau,156)+
  b(2,bt('pause',920,570,94,m.do)+md('a',chu(960,882,'250 ms pause · no new arrivals',m.do,62))),6);

them('mo', 'Khách đến theo giờ', [
  'Lần này mình hẹn từng người đến theo đồng hồ, {1}cứ tám phần nghìn giây lại có một yêu cầu mới.',
  'Đến lúc quầy {2}khựng lại, người sau vẫn đến đúng nhịp, nên {3}hàng chờ dài ra ngay trước mắt bạn.',
  'Cách gửi theo lịch như vậy gọi là {a}mô hình tải mở, gần với cảnh sinh viên cùng vào xem phòng lúc mở đăng ký.',
  'Nhờ thế mình đo được cả những lượt chờ mà lần thử trước bỏ sót.'
], 'Open load keeps arriving during a pause',
  chu(960,267,'One request every 8 ms',m.lam,58)+
  truc(180,700,1510,[[0.15,'Pause',m.do],[0.85,'Resume',m.luc]],{c:48})+
  b(1,Array.from({length:6},(_,i)=>mt(204+i*33.8,510,204+i*33.8,654,'',m.lam,{day:6})).join(''))+
  b(2,phan(407,375,1056,102,[['250 ms pause',250,m.do]],{c:52}))+
  b(3,Array.from({length:32},(_,i)=>mt(408+i*33.8,510,408+i*33.8,654,'',m.cam,{day:6})).join('')+
    Array.from({length:6},(_,i)=>mt(1489.6+i*33.8,510,1489.6+i*33.8,654,'',m.lam,{day:6})).join('')+
    md('a',chu(960,887,'Arrivals continue on schedule',m.cam,56))),6);

them('dem', 'Ai phải chờ lâu', [
  'Mình thử riêng từng kiểu, {1}mỗi lượt gửi tám mươi yêu cầu và gặp cùng một cú khựng.',
  'Bạn thử đếm những lượt phải đợi hơn một trăm phần nghìn giây, tức hơn một phần mười giây.',
  'Trong lab, {2}kiểu đóng có bốn lượt như vậy, còn {3}kiểu mở có {a}hai mươi mốt lượt.',
  'Lấy hai mươi mốt trừ bốn, bạn thấy {4}thêm mười bảy lượt chờ lâu chỉ vì đổi cách gửi.'
], 'The same pause leaves more people waiting',
  chu(960,270,'Requests over 100 ms',m.do,60)+
  b(1,chu(960,365,'80 requests per run',m.xam,48))+
  bieudo([['Closed load',4,'4',m.lam],['Open load',21,'21',m.do,'a']],{tu:2,y:420,cao:310,x:570,w:1050,c:56})+
  b(4,chu(960,860,'21 − 4 = 17 more long waits',m.do,72)),6);

them('kexau', 'Cửa phòng tập mở ra ngoài', [
  'Ở quầy tập, mình có thể cho cả đội mở sổ mà không hỏi mật khẩu vì lịch là giả.',
  'Trong lab, {1}PostgreSQL có chế độ tin ngay người kết nối, gọi là trust, còn Redis cũng chạy không cần mật khẩu.',
  'Nếu {2}bạn mở cổng ra ngoài và cho PostgreSQL tin cả máy lạ thì sao?', 'Người ngoài có thể đăng nhập bằng tài khoản quản trị rồi {a}xoá dữ liệu.',
  'Vậy nên {3}chỉ nhận kết nối từ chính máy lab, giữ chế độ bảo vệ của Redis và bỏ lối tắt ấy khi ra ngoài.'
], 'A lab shortcut can expose the database',
  hinh(320,515,'globe','Outside network',m.do,118)+
  b(1,hinh(1580,515,'database','PostgreSQL',m.luc,118)+chu(1580,755,'Trust mode',m.do,48))+
  b(2,mt(465,515,1430,515,'Trust external clients',m.do,{dy:-70,c:54})+
    md('a',chu(960,648,'Admin access',m.do,58)))+
  b(3,bt('shield-check',325,862,118,m.luc)+chu(1040,862,'Keep the lab local and protect Redis',m.luc,56)),7);

them('cty', 'Ai cho phép thử tải', [
  'Muốn đo sức chịu tải, đội vận hành {1}dựng môi trường thử riêng đủ các tầng và dùng dữ liệu giả giống thật.',
  'Họ {2}dùng máy riêng để tạo tải, kẻo chính máy thử hết sức mà mình lại đổ oan cho ứng dụng.',
  'Trước khi chạy, cả đội {3}chốt danh sách đích được phép và để chương trình {a}tự chặn mọi địa chỉ khác.',
  'Thế là bạn chọn nhầm hệ thống thật thì máy thử dừng ngay ở cửa, hôm nay mình chỉ đến tập thôi.'
], 'Only approved targets receive test traffic',
  (() => {
    const S = sodo();
    const g = nut(S,'g',310,575,'Load generator','user',{w:400});
    const a = nut(S,'a',910,575,'Target check','auth',{w:350,m:TIM,mk:'a'});
    const t = nut(S,'t',1600,355,'Test system','app',{w:380});
    const p = nut(S,'p',1600,790,'Live system','app',{w:380,m:m.do});
    return b(1,t+chu(1600,525,'Synthetic data',m.lam,46))+b(2,g)+b(3,a+p+day(S,'g','a','Check',TIM)+
      day(S,'a','t','Allowed',m.luc,{tu:'phai',den:'trai',o1:-50})+
      day(S,'a','p','Blocked',m.do,{tu:'phai',den:'trai',o1:50,dy:98,dx:-60,net:'17 12',ten:false})+
      bt('ban',1350,790,88,m.do));
  })(),7);

them('pv', 'Có bản sao rồi thì sao', [
  'Mình làm người phỏng vấn nhé, có bản sao rồi thì em còn cần sao lưu nữa không?',
  '{1}Bạn trả lời thế này là được. Em vẫn cần sao lưu vì nếu em xoá nhầm một đơn ở máy chính, {a}bản sao cũng xoá theo.',
  'Muốn lấy lại đơn, em phải tập khôi phục từ bản sao lưu trước khi có sự cố.',
  '{2}Còn nếu em bảo có hai máy rồi nên cứ yên tâm xoá thì dễ mất điểm đấy.'
], '“Does a replica replace a backup?”',
  pvH('database-backup','A replica repeats deletions. Test your backups.','“Two machines keep every booking safe.”',{c:52}),8);

them('bt', 'Ba lượt tự kiểm', [
  'Đến lượt bạn {1}xem phòng hai lần rồi đặt một chỗ và xem lại.',
  'Bạn ghi ra lần nào phải tra sổ, rồi {2}so sức đọc của máy chính và bản sao với cùng một loại giao dịch.',
  'Cuối cùng, {3}bạn kéo dài cú khựng lên {a}bốn trăm phần nghìn giây.', 'Xếp thời gian chờ từ ngắn đến dài, bạn lấy mốc chín mươi phần trăm, gọi là p chín mươi.', 'Hai cách gửi chênh nhau bao nhiêu ở mốc ấy?',
  'Nhớ để ý xem khi tắt lab thì các tiến trình thử đã dừng hết chưa nhé.'
], 'Try three checks in your local lab',
  nv('coder/viet',1560,930,520)+chu(610,292,'What changes each time?',m.nau,60)+
  b(1,so(1,160,470,48)+T(250,470,'Read twice, book, then read again', {c:50,a:'start',giua:true}))+
  b(2,so(2,160,650,48)+T(250,650,'Compare reads on primary and replica',{c:50,a:'start',giua:true}))+
  b(3,so(3,160,830,48)+md('a',T(250,830,'Compare p90 with a 400 ms pause',{c:50,a:'start',giua:true}))),8);

them('tom', 'Trở lại quầy thật', [
  'Mình có {1}quầy thử riêng để tập làm hỏng rồi sửa.',
  'Còn {2}lượt xem phòng hỏi Redis trước và lượt đặt đi thẳng vào máy chính.',
  'Khi đo, bạn nhớ {3}giao cùng một việc cho hai máy và {4}xem khách đến theo lịch hay {a}đợi trả lời rồi mới hỏi tiếp.',
  'Đúng giờ mở đăng ký, bạn nhận ba tin cùng lúc.',
  'Sinh viên chưa đặt được phòng, giảng viên chờ báo cáo, còn nhật ký lại lộ số điện thoại.',
  'Bạn xử lý việc nào trước?'
], 'What to remember from the lab',
  nv('coder/mung',1525,945,455)+noi(1235,225,575,'Next: LabFlow as a real product',{c:46,duoi:1525})+
  b(1,bt('laptop',195,310,115,m.cam)+chu(680,310,'Local lab · separate credentials',m.cam,50))+
  b(2,bt('calendar-days',195,485,115,m.lam)+chu(680,485,'Check Redis first · write to primary',m.lam,50))+
  b(3,bt('gauge',195,660,115,m.luc)+chu(680,660,'Compare the same task',m.luc,50))+
  b(4,bt('timer',195,835,115,TIM)+md('a',chu(680,835,'Wait or keep sending?',TIM,50))),8);
