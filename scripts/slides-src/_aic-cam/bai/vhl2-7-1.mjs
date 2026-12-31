import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 7.1 — Phiếu hẹn nhiều liên. Số lấy từ: goc/vhl-7-1.vi.txt
export const meta = { so: '7.1', slug: '07-01-ban-do-du-lieu', web: 'vhl-7-1-ban-do-du-lieu', ten: 'Lập bản đồ dữ liệu cá nhân: giữ gì, chảy đi đâu, ai đọc, giữ bao lâu', en: 'Mapping personal data: what you hold, where it flows, who reads it, how long you keep it', icon: '📋', moc: 'Đường đi của một địa chỉ', sau: '7.2 · Mã hoá và quản lý khoá', chuong: CH[7],
  bar: [["copy","Copies"],["map","Routes"],["calculator","Counts"],["search","Scan"],["clock","Retention"],["send","New booking"],["shield","Readers"],["flag","Your turn"]], lienKet: [],
  hoi: ["Ai đọc được địa chỉ thư?","Phải lần tới từng bản xuất và cả dịch vụ gửi thư.","Phân biệt quyền đọc với bằng chứng đã đọc."] };
const label=(x,y,s,mau=m.xam,c=58)=>T(x,y,s,{m:mau,c,giua:true});
const slip=(x,y,t,p,color)=>hop(x,y,470,290,{v:color,n:'#fffaf2',day:7})+bt('clipboard',x+75,y+74,80,color)+label(x+286,y+74,t,color,50)+'<path d="M'+(x+25)+' '+(y+145)+'h420" stroke="'+color+'" stroke-width="5" stroke-dasharray="15 10"/>'+label(x+235,y+215,p,m.xam,50);

them('on', 'Tờ giấy bên dưới', [
  'Tám giờ sáng, bạn lễ tân phòng khám gạch địa chỉ thư trên phiếu hẹn rồi giật mình khi nhấc tờ giấy lên.',
  'Tờ bên dưới vẫn in rõ từng chữ, mà một liên nữa đã đi đâu mất rồi.',
  'Nếu bạn là người vừa nhờ sửa địa chỉ, nghe câu em sửa bản trên bàn em rồi thì có yên tâm không?',
  'Mình cùng tìm đủ các bản để biết phải nhờ ai sửa nhé.'],
  bia('One address,\nmany copies','Where did the other slip go?',bt('copy',1450,340,215,m.cam)+nv('translator/ngac',1450,940,445)));

them('lien', 'Lật từng liên', [
  'Trên bàn có liên dành cho người xếp lịch, ghi giờ và phòng.',
  '{1}Liên chuyển sang bàn nhắc hẹn cần thêm địa chỉ để gửi thư.',
  '{2}Còn bạn ngồi nghe điện thoại chỉ cần trả lời thư đi chưa, nên liên của bạn ấy ghi {a}kết quả gửi là đủ.',
  'Dùng chung một mẫu cho tiện thì tiện nhất là người in phiếu đấy.'],
  'Each copy has a different reader', slip(110,285,'Calendar','Room + time',m.lam)+b(1,slip(725,420,'Reminder','Email + time',m.cam))+b(2,slip(1340,555,'Support','Sent?',m.luc)+md('a',label(1575,905,'Status only',m.luc))), 1);

them('viec', 'Một buổi chiều', [
  'Bây giờ bạn thử đặt phòng cho buổi chiều trên LabFlow, hệ đặt phòng giả định của mình.',
  '{1}Để biết ai được đặt, ứng dụng lấy mã tài khoản từ lần đăng nhập.',
  '{2}Để giữ đúng chỗ, nó ghi phòng cùng giờ bạn chọn.',
  '{3}Trước khi xin thêm {a}địa chỉ thứ hai, bạn thử chỉ ra quyết định nào sẽ thay đổi nếu mình có địa chỉ ấy.'],
  'Start with the booking decision', tt([['Student','user'],['App','monitor',m.cam],['Bookings','database',m.luc]],[[1,2,'Choose a slot',0],['ghi',2,'Account ID',1],[2,3,'ID, room, time',2],['ghi',2,'Second email?',3,{mk:'a',m:m.do}]]), 1);

them('duong', 'Từ danh mục tới bản đồ', [
  'Liệt kê mã, phòng và giờ thì mình có danh mục dữ liệu.',
  '{1}Nhưng đến lúc nhắc lịch, chương trình chạy phía sau lại tra địa chỉ từ bảng tài khoản.',
  '{2}Rồi nó chuyển địa chỉ ấy cho {a}dịch vụ gửi thư bên ngoài.',
  'Vẽ thêm nơi nhận và lý do gửi trên từng đường như vậy, bạn bắt đầu có bản đồ luồng dữ liệu.'],
  'Follow the address past the database', (()=>{const S=sodo();return S.nut('a',350,490,'Accounts',{loai:'db',w:450,h:280,c:60})+b(1,S.nut('b',960,490,'Sender',{ic:'mail',w:390,h:240,c:62})+S.day('a','b')+label(650,285,'Lookup',m.lam))+b(2,S.nut('c',1570,490,'Provider',{ic:'cloud',w:430,h:240,c:60,m:TIM,mk:'a'})+S.day('b','c')+label(1260,285,'Send',TIM)+banner(765,155,'mail','Reminder leaves LabFlow with the address',TIM))})(), 2);

them('doan1', 'Một cột trống tên', [
  'Bên xếp lịch đưa bạn một bản đã bỏ hết tên và địa chỉ.',
  'Trong ba thứ còn lại, thứ nào có thể giúp trường nhận ra người đặt, tổng số phòng, mã nội bộ hay tiêu đề in sẵn?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn mã nội bộ vì trường còn bảng nối mã ấy với tên.',
  'Tiêu đề và tổng số phòng ở đây giống nhau cho mọi người nên chẳng giúp phân biệt ai.'],
  'Which detail can identify a student?', cau3(hoiH('user'),455,['Room count','Internal ID','Fixed heading'],1,'buddy/nghi'), 2);

them('ghep', 'Ghép lịch', [
  'Bạn bỏ luôn mã rồi đưa mình mỗi số phòng, mình cũng chịu.',
  '{1}Nhưng nếu trên phiếu còn giờ chính xác, mình có thể đem so với lịch học.',
  '{2}Nếu chỉ một người khớp thì {a}hai nguồn ghép lại đã giúp nhận ra bạn ấy.',
  'Khi xem dữ liệu cá nhân, mình hỏi người nhận còn ghép được với gì trước khi kết luận.'],
  'Room and time can point to a person', (()=>{const S=sodo();return S.nut('r',410,385,'Room + time',{ic:'clock',c:60,w:550,h:235})+b(1,S.nut('t',410,770,'Timetable',{ic:'calendar',c:60,w:550,h:235,m:TIM}))+b(2,S.nut('p',1480,580,'One match',{ic:'user',c:66,w:580,h:285,m:m.do,mk:'a'})+S.day('r','p')+S.day('t','p'))})(), 2);

them('dem', 'Đếm liên thay vì đếm người', [
  'Giờ mình phát phiếu cho {1}hai nghìn sinh viên trong ví dụ, mỗi người đặt ba lần, thành sáu nghìn lượt đặt.',
  '{2}Mỗi lượt có một lần gửi địa chỉ ra ngoài và một lần ghi địa chỉ để tìm lỗi.',
  '{3}Nhân sáu nghìn với hai, bạn có thêm {a}mười hai nghìn lần xuất hiện địa chỉ.',
  'Danh sách sinh viên vẫn vậy, chỉ có việc đi tìm các bản cần sửa là dài ra.'],
  'How often does the address appear?', tinh([['Bookings','2,000 × 3','6,000',m.lam],['Per booking','1 sent + 1 logged','2',m.cam],['Extra entries','6,000 × 2','12,000',m.do,'a']],{c:58}), 3);

them('tinh', 'Hai nơi cùng tăng', [
  'Nhìn riêng từng nơi nhé, {1}bên gửi thư đã nhận sáu nghìn lượt địa chỉ.',
  '{2}Bên ghi nhật ký để tìm lỗi cũng có {a}sáu nghìn lượt.',
  'Nếu sáng mai mình tắt phần ghi địa chỉ thì cột bên phải có thấp xuống ngay không?',
  'Nó đứng yên đấy, vì mình mới dặn đừng in thêm, còn cả tập cũ vẫn nằm nguyên trong tủ.'],
  'Stopping new logs leaves old copies', cdung([['Mail provider',6000,m.lam],['Debug log',6000,m.do,'a']],{tu:1,c:62,cn:68,h:495,sf:()=> '6,000'}), 3);

them('lab', 'Tìm nơi in thừa', [
  'Để tìm những tờ in thừa ấy, mình chạy bài thử trên một cơ sở dữ liệu nhỏ trong bộ nhớ.',
  'Bộ quét dò từng ô xem có chuỗi giống địa chỉ thư không.',
  '{1}Trong lab, bảng sinh viên có hai ô khớp như dự kiến.',
  '{2}Ghi chú đặt phòng có thêm một ô, {3}và {a}thông báo gỡ lỗi cũng có một ô dù tên cột chẳng nhắc gì đến thư.'],
  'The lab finds email in unexpected places', bieudo([['Student email',2,'2',m.luc],['Booking note',1,'1',m.cam],['Debug text',1,'1',m.do,'a']],{c:55,x:620,w:900}), 4);

them('doan2', 'Số không nói gì', [
  'Ở cột mã sinh viên, máy quét báo số không, nghĩa là chưa thấy ô nào giống địa chỉ thư.',
  'Bạn ghi gì vào biên bản, đã ẩn danh, có thể công khai, hay chưa thấy chuỗi giống địa chỉ thư?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỉ câu cuối đúng với phép thử này thôi.',
  'Trông cậy vào máy quét để xác nhận đã ẩn danh cũng như nhờ người đếm phiếu kiểm tra luôn chữ ký thật hay giả.'],
  'The ID column has zero email matches', cau3(hoiH('search'),455,['Anonymous','Safe to publish','No email pattern found'],2,'reviewer/ngac'), 4);

them('don', 'Đổi hai ô', [
  'Biết máy đếm gì rồi, mình thay nội dung ghi chú bằng lời nhắn cần liên hệ.',
  '{1}Trong thông báo tìm lỗi mình chỉ để lại trạng thái đã gửi.',
  '{2}Chạy lại thì hai chỗ ấy không còn khớp, còn {a}hai địa chỉ trong bảng sinh viên vẫn nguyên.',
  'Bạn gửi thư vẫn làm việc được, mà người xem lỗi khỏi phải đọc địa chỉ của sinh viên.'],
  'Keep the addresses the sender needs', label(425,295,'Before',m.nau)+luoi(215,360,420,[[2,m.luc],[2,m.do]],{n:4,cot:2})+b(1,mt(735,570,1185,570,'Edit 2 cells'))+b(2,label(1495,295,'After',m.luc)+luoi(1285,360,420,[[2,m.luc]],{n:4,cot:2})+md('a',label(960,890,'Only the 2 student emails still match',m.luc))), 4);

them('han', 'Viết lên mép phiếu', [
  'Giờ mình ghi hạn lên từng liên, lấy ví dụ thôi nhé.',
  '{1}Bên nhắc hẹn giữ địa chỉ và giờ hẹn trong bảy ngày, nhóm gửi thư phụ trách.',
  '{2}Còn nhóm vận hành giữ mã việc cùng kết quả trong {a}hai ngày để đội hỗ trợ tra khi có lỗi.',
  'Giữ quá ngắn thì lúc có người hỏi lại chẳng còn gì để tra, nên cần hỏi lý do và kiểm quy định trước khi chốt hạn.'],
  'Give each destination its own deadline', label(960,275,'Example retention windows',m.nau)+b(1,muc(210,450,1500,'Messaging · email and time',1,'7 days',{c:54}))+b(2,muc(210,735,1500,'Operations · job and status',2/7,'2 days',{c:54,m:m.luc,mk:'a'})), 5);

them('bancu', 'Phiếu trong tủ', [
  'Bạn quay lại phòng khám nhờ sửa, lần này mình nhớ cả tập phiếu trong tủ.',
  '{1}Bên LabFlow, bản sao lưu tạo từ trước có thể vẫn ghi địa chỉ cũ.',
  '{2}Mình đánh dấu riêng lần sao lưu ấy với {a}người phụ trách và hạn giữ.',
  'Nhờ vậy khi người dùng hỏi, bạn trực biết phải kiểm thêm đâu trước khi trả lời là đổi xong hết rồi.'],
  'A correction may miss an older backup', truc(245,550,1390,[[.12,'Backup',m.lam],[.55,'Correction',m.cam],[.91,'Check',m.luc]],{c:52})+b(1,slip(140,215,'Backup','Old email',m.lam))+b(2,banner(750,155,'archive','Record the backup owner and expiry',m.luc,{mk:'a'})), 5);

them('thu', 'Đặt lại từ đầu', [
  'Trong lab mình vừa sửa mấy ô đã lưu, nhưng còn một chỗ suýt quên đấy.',
  'Nếu chương trình vẫn ghi như cũ, lượt đặt tiếp theo lại in địa chỉ ra đẹp như trước.',
  '{1}Mình sửa chỗ ghi rồi thử đặt phòng bằng dữ liệu giả.',
  '{2}Địa chỉ vẫn đi tới bên gửi thư, còn {a}nhật ký chỉ ghi mã việc và kết quả gửi.',
  '{3}Bạn xem thêm tệp bên hỗ trợ tải về nhé, ở đó cũng phải vắng địa chỉ.'],
  'Test the writer with a fresh booking', tt([['Test','flask-conical'],['Sender','mail',m.cam],['Event log','database',m.luc],['Support','users',TIM]],[[1,2,'Fresh booking',1],['ghi',2,'Email to provider',2],[2,3,'Job ID + status',2,{mk:'a'}],[4,1,'Exported fields',3,{tra:true}]]), 6);

them('kexau', 'Mang theo cả danh bạ', [
  'Bạn thử đóng vai người chỉ được lấy thời khoá biểu nhé.',
  '{1}Nếu nút tải xuống tiện tay đưa luôn địa chỉ thư thì người lạm quyền có thể lấy cả danh bạ ngay từ nút ấy.',
  '{2}Mình giới hạn bản xuất vào {a}phòng và giờ rồi thử lại bằng tài khoản hỗ trợ.',
  'Khi ghi ai yêu cầu, vì sao và bao nhiêu dòng, nhớ đừng chép cả nội dung vào nhật ký chung.'],
  'Schedule exports can leak contact details', slip(115,390,'Schedule','Room + time',m.lam)+b(1,ten(625,485,1180,365)+slip(1250,215,'Too much','Also email',m.do))+b(2,ten(625,615,1180,780,{m:m.luc})+slip(1250,630,'Limited','Room + time',m.luc)+md('a',label(870,855,'No email',m.luc))), 7);

them('cty', 'Sau lần tải đầu', [
  'Ở công ty, mình nhờ người tải tệp kể tiếp sau khi bấm lưu.',
  '{1}Nếu họ chuyển sang thư mục chung thì mình vừa tìm được một nhóm người đọc mới.',
  '{2}Với nhà cung cấp thư, mình hỏi vùng xử lý và nơi chuyển tiếp.',
  '{3}Mỗi lần phát hành, người phụ trách từng đích đối chiếu {a}các trường thực gửi với bản đồ, nhất là khi có thêm đường mới.'],
  'Ask where the download goes next', (()=>{const S=sodo();return S.nut('d',385,370,'Download',{w:475,h:205,c:56,ic:'download'})+b(1,S.nut('f',1490,370,'Shared folder',{w:560,h:205,c:56,ic:'folder',m:m.do})+S.day('d','f'))+b(2,S.nut('m',385,650,'Provider',{w:475,h:205,c:56,ic:'mail'})+S.nut('r',1490,650,'Next recipient',{w:560,h:205,c:56,ic:'users',m:TIM})+S.day('m','r'))+b(3,banner(810,125,'search','Compare outgoing fields at release',m.luc,{mk:'a'}))})(), 7);

them('pv', 'Trả lời cho đúng', [
  'Người phỏng vấn hỏi, em đã kiểm quyền bảng tài khoản rồi, còn cần bản đồ làm gì?',
  '{1}Em muốn biết {a}ai nhận được tệp xuất, vì thêm tệp có thể đổi người đọc dù bảng vẫn nguyên.',
  '{2}Nếu em trả lời chỉ hai đội đọc được vì em thấy hai đội trên bảng, em đã bỏ sót các liên khác.',
  'Còn ai thực sự đã mở thì riêng bản đồ chưa trả lời được.'],
  '“Who could read this address?”', pvH('map','Trace the export recipients','“Just the two database teams”',{c:51}), 8);

them('bt', 'Lượt mượn thiết bị', [
  'Bạn mở bài thử rồi đếm số lượt khớp biến mất sau khi dọn nhé.',
  'Tiếp theo, thêm lượt đặt thứ ba có địa chỉ giả trong ghi chú, chạy lại xem điều kiện sửa có bỏ sót dòng mới không.',
  'Cuối cùng, đổi từ đặt phòng sang mượn thiết bị, vẽ tới tận biên nhận trả và ghi ai đọc, hạn giữ cùng cách sửa từng bản.'],
  'Can a new note escape the cleanup?', viec('Try a dummy address',['Count the matches removed','Add a third booking and scan again','Map a loan through to its receipt'],'coder/viet'), 8);

them('tom', 'Trả đủ các liên', [
  'Lúc nhấc tờ phiếu lên, bạn nhớ {1}hỏi mình cần thông tin gì để làm việc này.',
  '{2}Lần từng liên đến tận nơi nhận, rồi {3}ghi cả người đọc và hạn giữ ngay bên cạnh.',
  '{4}Sau khi sửa nơi ghi, đặt thử lần nữa xem còn in thừa không.',
  'Biết hết đường đi rồi, đến đoạn nào mình cần mã hoá và giao khoá cho ai giữ đây?'],
  'Follow every copy of one booking', tom4([['clipboard','Purpose','Which fields?',m.cam,m.nenCam],['map','Route','Every copy',m.lam,m.nenLam],['clock','Limits','Who, how long?',m.do,m.nenDo],['search','Retest','Fresh booking',m.luc,m.nenLuc]],'coder/mung','Who holds the keys?').replaceAll('font-size="38"','font-size="44"'), 8);
