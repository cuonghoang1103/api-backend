import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 4.4 — Hàng đợi trước khoá bảng và cách lấp nhãn từng lô. Số lấy từ: goc/vhl-4-4.vi.txt, ví dụ hàng đợi, lab PostgreSQL và phép tính quy mô.
export const meta = {so:'4.4',slug:'04-04-migration',web:'vhl-4-4-migration',ten:'Ai đứng trước khoá bảng?',en:'Who is waiting for the table?',icon:'🔒',moc:'Đổi bảng và lấp dữ liệu theo lô',sau:'4.5 · Cấu hình cũng là một lần deploy',chuong:CH[4],
  bar:[['lock','The queue'],['timer','Two deadlines'],['flask-conical','Lock test'],['list','Index build'],['tags','Old rows'],['gauge','Pacing'],['shield','Access'],['flag','Your turn']],
  lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','lab']],
  hoi:['Lô trả về không dòng nào thì đã xong chưa?', 'Đếm riêng số dòng thiếu nhãn. Lô có thể đã bỏ qua mọi dòng còn thiếu vì chúng đang bị khoá.', 'Kiểm tra cả bên ghi cũ trước khi bỏ cách đọc dự phòng.']};

const textAt = (x,y,t,color=m.xam,c=54) => T(x,y,t,{m:color,c,giua:true});
const sign = (x,y,ic,t,color) => bt(ic,x,y,175,color)+textAt(x,y+145,t,color);
const people = (x,y,n,color) => Array.from({length:n},(_,i)=>bt('user',x+i*145,y,128,color)).join('');

them('on','Một cột, một phút',[
  'Giữa trưa, bạn thêm một cột nhãn vào bảng đặt phòng của LabFlow, để sinh viên nhìn tên phòng cho dễ.',
  'Lệnh vừa chạy đã xong, thế mà một bạn sinh viên ngồi đợi trang đặt phòng cả phút.',
  'Bạn nhìn đồng hồ rồi nhìn lại câu lệnh, cứ như phải có một trong hai thứ chạy sai.',
  'Mình cùng tìm xem ai đứng trước khoá bảng và cách điền nhãn cho lượt đặt cũ mà khách vẫn đặt được phòng nhé.'],
  bia('A quick change,\na long wait','Why did the booking page hang for a minute?',bt('lock',1450,345,235,m.do)+nv('reviewer/ngac',1450,945,385)));

them('duong','Người thợ đợi xe',[
  'Ở cổng trường có một đoạn đường hẹp, bác thợ muốn kẻ thêm vạch ngang nên phải đợi xe đang qua đi hết.',
  '{1}Chiếc xe đầu đã qua vạch nhưng vẫn còn trong đoạn đường ấy, nên {2}bác thợ {a}đứng chờ ở đầu đường.',
  '{3}Những người mới tới cũng phải xếp hàng sau bác, dù bác chưa kịp mở hộp sơn.'],
  'A waiting crew can hold up new arrivals',
  hop(115,400,1690,320,{n:'#f4f4f4',r:28})+'<path d="M1320 560 H1790" stroke="#bdbdbd" stroke-width="8" stroke-dasharray="30 20"/>'
  + b(1,bt('car',1520,490,175,m.lam)+textAt(1500,300,'Still inside',m.lam)+mt(1620,490,1760,490,'',m.lam))
  + b(2,bt('traffic-cone',1010,565,184,m.cam)+md('a',textAt(1010,825,'Crew waiting',m.cam))+bt('lock',1200,560,120,m.do))
  + b(3,people(235,570,5,m.nau)+textAt(510,825,'New arrivals',m.nau)),1);

them('khoa','Ai giữ đường',[
  'Đổi cấu trúc hay nội dung cơ sở dữ liệu như bạn vừa làm gọi là migration.',
  '{1}Để những việc cản nhau không diễn ra cùng lúc, hệ thống dùng {a}khoá, giống như quyền đi qua đoạn đường hẹp.',
  '{2}Tiến trình lập báo cáo đã đọc xong, nhưng vẫn giữ quyền ấy vì nhóm thao tác của nó còn mở.',
  'Nhóm thao tác đó gọi là giao dịch, và khoá có thể được giữ tới khi xác nhận hoặc huỷ.'],
  'A finished read can still hold a lock',
  tt([['Report','file-text',m.lam],['Table','database',m.nau]],[[1,2,'Begin transaction',0],[1,2,'Read with lock',1,{mk:'a'}],[2,1,'Result returned',2,{tra:true}],['ghi',1,'Still open',2,{m:m.do}]],{c:50}),1);

them('doan1','Người đến sau',[
  'Báo cáo giữ khoá đọc, rồi lệnh thêm cột xin quyền dùng riêng cả bảng và phải đợi.',
  'Một sinh viên muốn xem lịch thì sao, một là luôn đọc được, hai là có thể chờ sau lệnh thêm cột, ba là bị từ chối ngay?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn hai, vì dù hai lượt đọc có thể đi cùng nhau, giữa chúng còn có người đang xin quyền độc chiếm.'],
  'Can the next reader pass the waiting change?',cau3(hoiH('users'),460,['Always reads immediately','May wait behind the change','Immediately rejected'],1,'buddy/nghi'),1);

them('hangdoi','Ba người trước bảng',[
  'Mình xếp lại hàng theo thứ tự đến nhé, {1}báo cáo đang giữ khoá, {2}lệnh thêm cột đứng trước cửa xin quyền độc chiếm.',
  '{3}Người xem lịch tới sau có thể phải đợi {a}ngay sau lệnh ấy, rồi cả người đặt phòng cũng đứng vào hàng.',
  'Chỉ cần cột cho phép để trống và không có giá trị mặc định, việc thêm có thể rất nhanh, nhưng vẫn phải chờ đủ quyền.'],
  'A waiting exclusive lock can queue readers',
  bt('database',1570,535,280,m.lam)+textAt(1570,790,'Bookings',m.lam)
  + b(1,bt('file-text',1570,300,125,m.lam)+textAt(1180,300,'Report holds lock',m.lam,48))
  + b(2,bt('lock',1140,555,180,m.do)+textAt(1140,790,'Add column',m.do)+mt(1260,555,1400,555,'',m.do))
  + b(3,people(210,555,5,m.nau)+mt(910,555,1010,555,'',m.nau)+md('a',textAt(500,790,'Readers and writers wait',m.nau))),1);

them('dongho','Hai cái đồng hồ',[
  'Bác thợ có thể chịu khó kẻ đường cả buổi, nhưng nếu xe vẫn chạy thì bác chỉ muốn đứng đợi một lát.',
  '{1}Trong cơ sở dữ liệu, mình giới hạn riêng {a}thời gian đợi khoá để lệnh biết lúc nào nên bỏ cuộc.',
  '{2}Còn thời hạn câu lệnh tính cả lúc chờ lẫn lúc làm, nên bạn có thể cho việc tạo chỉ mục vài phút mà vẫn giới hạn lúc đợi.'],
  'Lock wait is only part of the statement',
  truc(200,620,1510,[[0,'Start'],[0.3,'Lock granted',m.cam],[1,'End',m.luc]],{c:48})
  + b(1,phan(200,385,1510,140,[['Lock wait',3,m.cam]],{tong:10,c:54})+md('a',textAt(425,300,'Lock timeout',m.cam,56)))
  + b(2,khuc(200,385,1510,140,0.3,1,'Work',m.luc).replaceAll('font-size="42"','font-size="52"')+textAt(960,855,'Statement timeout covers both',m.lam,66)),2);

them('tich','Bốn giây ngoài cửa',[
  'Bạn thử đếm người đứng sau bác thợ nhé, {1}giả sử bảng nhận ba trăm lượt ghi mỗi giây.',
  '{2}Nếu lượt mới phải đợi bốn giây thì ba trăm nhân bốn là {a}một nghìn hai trăm lượt có thể dồn lại.',
  '{3}Dịch vụ chỉ có sáu mươi kết nối thì nhiều người vẫn đứng ngoài cơ sở dữ liệu.',
  'Mình đặt hạn ngắn riêng cho phiên đổi bảng, nếu trượt thì huỷ giao dịch và tìm người chặn trước khi thử lại.'],
  'Four seconds can queue 1,200 writes',
  b(1,textAt(405,345,'300 writes per second',m.lam,58))
  + b(2,textAt(1120,345,'× 4 seconds',m.cam,64)+md('a',textAt(960,535,'= 1,200 waiting writes',m.do,82)))
  + b(3,phan(150,690,1620,110,[['',60,m.lam],['Outside the database',1140,m.nau]],{c:50})+textAt(450,885,'60 connections',m.lam,52)),2);

them('lab','Thử đọc rồi thử ghi',[
  'Để xem ai qua được, mình thử trên một cụm PostgreSQL tạm như trong bài chữ.',
  '{1}Phiên đầu thêm cột rồi cố tình {a}giữ giao dịch mở, dù lệnh đã trả kết quả.',
  '{2}Mình mở một phiên thử đọc, rồi một phiên khác thử ghi. Mỗi lần chỉ đợi khoá một trăm năm mươi phần nghìn giây.',
  '{3}Sau đó phiên đầu huỷ thay đổi để thử lại với cách tạo chỉ mục thông thường.'],
  'The lab holds the transaction open',
  tt([['Session A','monitor',m.cam],['Table','database',m.lam],['Session B','monitor',m.nau],['Session C','monitor',m.nau]],[[1,2,'Add column',1],['ghi',1,'Open',1,{mk:'a'}],[3,2,'Read · 150 ms',2],[4,2,'Write · 150 ms',2],[1,2,'Roll back',3]],{c:46}),3);

them('ketqua','Đọc được, ghi không được',[
  'Trong lab, {1}lần thêm cột khiến cả lượt đọc lẫn lượt ghi đều hết thời gian chờ.',
  'Còn khi tạo danh sách để tìm nhanh theo số phòng, mình gọi là chỉ mục, {2}lượt đọc {a}vẫn qua được nhưng lượt ghi bị chặn.',
  'Thử nghiệm ấy cho bạn biết thao tác nào xung đột, còn muốn biết bảng lớn mất bao lâu thì phải đo riêng.'],
  'A regular index blocks writes in this test',
  bang2(['Change','Read','Write'],[['Add column','Timeout','Timeout',m.do],['Regular index','Allowed','Timeout',m.luc,['a',1]]],{tu:1,c:65,chia:[0.4,0.3,0.3]}).replaceAll('font-size="40"','font-size="46"'),3);

them('dongthoi','Kẻ vạch khi xe vẫn chạy',[
  'Nếu đoạn đường đông xe, bác thợ muốn làm việc mà vẫn để xe qua, dù phải mất thêm công.',
  '{1}Với bảng đang bận, bạn cân nhắc tạo chỉ mục đồng thời để {a}lượt ghi thông thường vẫn tiếp tục.',
  '{2}Cách này vẫn cần khoá và có thể phải chờ giao dịch đang mở.',
  'Bạn cần chạy lệnh ấy bên ngoài khối giao dịch, nên nhớ kiểm tra công cụ có tự bọc lệnh vào đó không.'],
  'Concurrent index builds allow ordinary writes',
  (()=>{const S=sodo();
    return S.nut('d',1490,545,'Bookings',{loai:'db',w:460,c:52})+S.nut('u',320,360,'App',{loai:'app',w:350,c:52})
    + b(1,S.day('u','d',{o2:-38,t:'Writes continue',c:48,m:m.luc,mk:'a'})+S.nut('i',320,785,'Index build',{loai:'worker',w:420,c:48})+S.day('i','d',{m:m.cam,o2:38}))
    + b(2,textAt(1100,875,'Outside a transaction block',m.do,56));})(),4);

them('valid','Có tên chưa đủ',[
  'Trong bài thử, chỉ mục tạo đồng thời được báo hợp lệ trên bảng nhỏ lúc không có tải cạnh tranh.',
  '{1}Nếu lần tạo thất bại, bạn vẫn có thể thấy tên trong danh sách dù chính chỉ mục ấy {a}không hợp lệ.',
  '{2}Mỗi lần ghi có khi vẫn phải cập nhật nó, nên trước khi thử lại, mình kiểm tra định nghĩa và trạng thái rồi theo cách phục hồi đã duyệt.',
  'Biển chỉ đường có tên đẹp cũng chưa chắc dẫn bạn tới nơi.'],
  'Writes may still update an invalid index',
  sign(325,470,'list','Index name',m.lam)+mt(480,475,770,475,'',m.nau)
  + b(1,bt('circle-x',960,475,235,m.do)+md('a',textAt(960,680,'Invalid',m.do,64)))
  + b(2,mt(1120,475,1420,475,'',m.do)+sign(1590,470,'pencil','Write cost',m.cam)+textAt(960,870,'Check definition and validity',m.luc,62)),4);

them('nhan','Biển mới, số cũ',[
  'Trở lại cổng trường, mình muốn dán tên lên từng phòng, nhưng vẫn để số phòng cho người cầm sơ đồ cũ.',
  '{1}Trước hết bạn thêm cột nhãn cho phép trống, rồi {2}cho các lượt ghi mới điền nhãn.',
  '{3}Nếu chưa có nhãn, bên đọc {a}dùng số phòng như trước, nên hai bản ứng dụng vẫn có thể cùng chạy.',
  'Cách mở rộng trước rồi thu hẹp sau giúp mình có thời gian làm nốt các dòng cũ.'],
  'Keep the old room number during the change',
  textAt(960,285,'Booking records',m.nau,65)
  + b(1,o2(145,430,470,230,'Old booking','Room 42',m.lam,{c:52,cp:48})+textAt(380,760,'Label missing',m.nhat,48))
  + b(2,o2(1305,430,470,230,'New booking','Room 42',m.luc,{c:52,cp:48})+textAt(1540,760,'Label: room-42',m.luc,48))
  + b(3,mt(785,550,635,550,'',m.cam)+bt('eye',960,550,200,m.cam)+md('a',textAt(960,875,'Fall back to the room number',m.cam,58))),5);

them('lo','Dán nhãn từng đoạn',[
  'Bác thợ đi dọc dãy phòng, thấy cửa nào đang bận thì để lại, còn cửa đã có biển thì khỏi dán thêm.',
  '{1}Việc điền dữ liệu còn thiếu cho các dòng cũ gọi là lấp dữ liệu.',
  '{2}Mỗi lô lấy tối đa một trăm dòng theo thứ tự mã, {a}bỏ qua dòng đang bị khoá rồi kiểm tra lại nhãn còn thiếu trước khi ghi.',
  'Danh sách mã trả về cho biết mình vừa đổi dòng nào.'],
  'Skip locked rows and recheck missing labels',
  bt('tags',295,535,230,m.cam)+textAt(295,745,'Backfill',m.cam)
  + b(1,lo(590,385,1140,260,6,2,m.luc)+textAt(1160,305,'Up to 100 rows by ID',m.lam,60))
  + b(2,bt('lock',1065,515,128,m.do)+md('a',textAt(1065,755,'Skip locked row',m.do,54))+textAt(1160,895,'Update only missing labels',m.luc,54)),5);

them('lan','Mỗi lô có điểm dừng',[
  'Trong bài thử riêng có hai trăm lẻ năm lượt đặt, với số phòng luôn có và giữ nguyên.',
  '{1}Hai lần đầu mỗi lần đổi một trăm dòng, {2}lần tiếp theo đổi năm dòng rồi {3}lần cuối trả về không.',
  'Mình {a}xác nhận từng lô riêng, nên nếu việc nền bị ngắt thì lần sau chỉ cần tìm dòng còn thiếu.',
  'Gói hết vào một giao dịch thì khoá có thể tích lại tới cuối buổi.'],
  'Commit each batch separately',
  textAt(960,290,'205 bookings',m.nau,72)
  + b(1,phan(145,425,1630,140,[['100',100,m.lam],['100',100,m.luc],['',5,m.cam,2]],{tong:205,c:65}))
  + b(2,mt(1754,585,1754,695,'',m.cam)+textAt(1630,765,'5 more',m.cam,56))
  + b(3,md('a',textAt(755,765,'Commit after each batch',m.luc,60))+textAt(960,895,'Next run: 0 rows',m.nau,52)),5);

them('doan2','Không còn ai nữa?',[
  'Lần này bạn chạy lô mà chẳng nhận được mã nào, trong khi một đồng nghiệp đang sửa một lượt đặt.',
  'Bạn làm gì, một là báo xong luôn, hai là đếm riêng các dòng còn thiếu nhãn, ba là xem giờ chạy?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn hai, vì lô có thể bỏ qua đúng dòng đang bị khoá.',
  'Đồng hồ chỉ cho biết bạn đã đợi bao lâu, đâu có đếm hộ bạn được.'],
  'A batch returns no IDs. What comes next?',cau3(hoiH('search'),460,['Declare success','Count missing labels','Check the time'],1,'tutor/ngac'),5);

them('thieu','Một cửa chưa dán',[
  'Bạn nhìn lại dãy phòng thì thấy một cửa đang đóng, thế là bác thợ đã đi qua mà chưa dán biển.',
  '{1}Nếu chỉ dòng ấy còn thiếu nhãn, lô chẳng đổi dòng nào nhưng đếm riêng thì vẫn thấy thiếu {a}một nhãn.',
  '{2}Nhả khoá rồi chạy lại, mình kiểm tra số thiếu đã về không chưa.',
  'Chỉ khi mọi bên ghi đều đã cập nhật và dữ liệu đã được kiểm tra thì mới bỏ cách đọc số phòng dự phòng.'],
  'An empty batch can hide a locked row',
  sign(300,455,'lock','Row locked',m.do)
  + b(1,textAt(970,400,'0 rows updated',m.lam,70)+md('a',textAt(970,600,'1 label missing',m.do,70)))
  + b(2,mt(1230,500,1400,500,'',m.luc)+sign(1570,455,'lock-open','Retry',m.luc)+textAt(960,855,'Verify that no labels remain missing',m.luc,56)),6);

them('toc','Mười triệu dòng',[
  'Lúc này bạn hỏi nếu cả thành phố đều cần dán biển thì làm tới bao giờ.',
  '{1}Mười triệu dòng chia cho một trăm dòng mỗi lô là ít nhất một trăm nghìn lô.',
  '{2}Nếu giữ được năm lô mỗi giây thì chia tiếp cho năm, ra hai mươi nghìn giây.',
  '{3}Tính ra khoảng {a}năm giờ ba mươi ba phút, nên đừng hứa sinh viên vừa ăn trưa xong đã thấy đủ nhãn.'],
  'How long will ten million rows take?',
  tinh([['100 rows per batch','10,000,000 / 100','100,000 batches',m.lam],['5 batches per second','100,000 / 5','20,000 s',m.cam],['Elapsed time','20,000 s / 3,600','≈ 5 h 33 min',m.luc,'a']],{c:48,chia:[0.34,0.32]}),6);

them('cty','Khi nào tạm nghỉ',[
  'Mất mấy giờ cũng được, miễn là trong lúc đó sinh viên vẫn đặt được phòng.',
  '{1}Ở công ty, bạn trực nhìn độ trễ ghi, độ trễ bản sao và dung lượng đĩa còn lại.',
  '{2}Vượt ngưỡng đã thống nhất thì {a}tạm dừng, đợi ổn rồi mới tiếp.',
  'Càng ít nhãn thiếu, mình càng muốn xem cách máy tìm dòng, vì có khi nó phải quét lại rất nhiều dòng đã xong.'],
  'Pause the backfill when service suffers',
  sign(335,400,'timer','Write latency',m.lam)+sign(960,400,'copy','Replica lag',m.cam)+sign(1585,400,'hard-drive','Disk space',m.nau)
  + b(1,mt(350,660,1550,660,'',m.nhat,{net:'18 14'}))
  + b(2,md('a',textAt(960,820,'Pause at the agreed limit',m.do,68))),7);

them('kexau','Chìa khoá của đội sửa đường',[
  'Nếu ai chạy ứng dụng cũng cầm chìa khoá của đội sửa đường, {1}kẻ xấu lấy được tài khoản ấy có thể đụng tới cả cấu trúc bảng.',
  '{2}Mình tách tài khoản đổi bảng, chỉ cho người được phép chạy thay đổi đã duyệt.',
  '{3}Trước khi làm, bạn xác minh {a}cơ sở dữ liệu đích, thử quyền ở nơi dùng một lần rồi ghi lại đúng câu lệnh và nơi đã chạy.'],
  'Give schema changes a separate account',
  (()=>{const S=sodo();
    return S.nut('app',315,355,'App account',{loai:'auth',w:400,c:48})+S.nut('db',1570,565,'Database',{loai:'db',w:400,c:48})
    + b(1,S.day('app','db',{o2:-40,t:'Too much power',m:m.do,c:48}))
    + b(2,S.nut('op',315,800,'Migration',{loai:'auth',w:400,c:48,m:m.luc})+S.day('op','db',{m:m.luc,o2:40}))
    + b(3,md('a',textAt(1170,880,'Verify target and log SQL',m.luc,54)));})(),7);

them('pv','Sao nhanh mà vẫn tắc',[
  'Người phỏng vấn hỏi, em thêm cột nhanh thế mà sao cả trang đứng lại?',
  '{1}Em xem lệnh {a}đợi khoá bao lâu và giao dịch giữ khoá tới lúc nào. Lượt đọc dài có thể chặn lệnh đổi bảng.',
  'Sau đó em tìm cả những yêu cầu mới phải đợi sau lệnh ấy.',
  '{2}Nếu chỉ nhìn lúc lệnh chạy rồi đổ cho trình duyệt thì mình bỏ sót thời gian đợi khoá.'
],
  '“Why did a fast change stall the page?”',pvH('timer','Check the lock wait and transaction lifetime.','“It must be the browser.”',{c:50}),8);

them('bt','Thử với bảng dùng một lần',[
  'Bạn tạo bảng thử với hai trăm lẻ năm lượt đặt rồi đếm xem bao nhiêu lô thực sự đổi dữ liệu.',
  'Tiếp theo, bạn để lại một dòng chưa có nhãn, khoá dòng ấy ở phiên khác và so kết quả của lô với phép đếm riêng.',
  'Cuối cùng, lập kế hoạch cho LabFlow, thử cả khi bên ghi còn dùng bản cũ và viết điều kiện dừng cùng cách kiểm nhãn cuối buổi.'],
  'Try it on a disposable database',viec('Watch the missing labels',['Count nonempty batches for 205 rows','Lock the row with a missing label','Test an old writer in LabFlow'],'coder/viet'),8);

them('tom','Đường đã thông',[
  'Nhớ hàng người trước cổng nhé, {1}xem ai giữ khoá rồi {2}giới hạn thời gian chờ của phiên đổi bảng.',
  '{3}Mình chọn cách tạo chỉ mục theo nhu cầu ghi. {4}Với dòng cũ, mình điền từng lô rồi đếm số dòng còn thiếu nhãn.',
  'Lần này bạn chỉ sửa một con số trong cấu hình.',
  'Nếu con số ấy làm cả bốn cửa đóng lại, mình quay về giá trị cũ thế nào?'
],
  'Keep bookings moving while the table changes',
  tom4([['lock','Blocker','Find the holder',m.do,m.nenDo],['timer','Deadline','Limit lock waits',m.cam,m.nenCam],['list','Index','Protect writes',m.lam,m.nenLam],['tags','Backfill','Count NULL labels',m.luc,m.nenLuc]],'coder/mung','Next: configuration').replaceAll('font-size="38"','font-size="44"'));
