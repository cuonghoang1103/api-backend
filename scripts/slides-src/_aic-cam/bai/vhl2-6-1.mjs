import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 6.1 — Hai câu hỏi ngoài cửa tiệm. Số lấy từ: goc/vhl-6-1.vi.txt, mốc sự cố, lab và bảng diễn tập.
export const meta={so:'6.1',slug:'06-01-rpo-rto-quy-mo',web:'vhl-6-1-rpo-rto-quy-mo',ten:'RPO và RTO ở quy mô lớn: phục hồi một terabyte thật ra mất bao lâu?',en:'RPO and RTO at scale: how long does restoring a terabyte really take?',icon:'🔑',moc:'Hai khoảng thời gian',sau:'6.2 · Phục hồi về một thời điểm',chuong:CH[6],
bar:[['key-round','Spare keys'],['history','Data loss'],['timer','Downtime'],['archive','Backups'],['calculator','One terabyte'],['route','Full restore'],['lock','Access'],['flag','Your turn']],
hoi:['Đặt phòng lại được đúng hạn là đạt cả hai mục tiêu chưa?','Còn phải kiểm mốc dữ liệu cứu được.','Đếm cả những lượt đã xác nhận mà lịch mới còn thiếu.'],lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','lab']]};
const label=(x,y,t,color=m.xam,c=56)=>T(x,y,t,{c,m:color,giua:true});
const ring=(x,y,count,color)=>'<circle cx="'+x+'" cy="'+y+'" r="105" fill="none" stroke="'+color+'" stroke-width="14"/>'+Array.from({length:count},(_,i)=>bt('key-round',x-95+95*i,y+140,135,color)).join('');

them('on', 'Chìa vừa thay', [
  'Mười giờ sáng, bạn đến mở tiệm mới biết mình mất chùm chìa khoá, đành chạy sang hàng xóm lấy bộ dự phòng.',
  'Bạn mở được cửa ngoài, còn cửa trong thì chịu, vì vừa thay ổ mà quên gửi chìa mới.',
  'Khách đứng sau lưng hỏi bao giờ mới vào được.',
  'Với LabFlow, mình sẽ tính xem dữ liệu có thể cũ bao lâu và khi nào sinh viên mới đặt phòng lại được.'],
  bia('The missing\nkey','RPO, RTO and a one-terabyte restore',bt('key-round',1450,355,240,m.cam)+nv('buddy/ngac',1450,945,400)));

them('chum', 'Bộ chìa bên hàng xóm', [
  'Nhìn hai chùm chìa này nhé, bên trái là bộ bạn cần, bên phải là bộ đã gửi.',
  '{1}Muốn biết thiếu gì thì nhớ lại xem từ lần gửi cuối mình đã thay những ổ nào.',
  '{2}Còn muốn trả lời khách, bạn phải tính cả lúc chạy đi lấy chìa lẫn lúc {a}mở được hết cửa.',
  'Chạy nhanh nhất phố cũng chẳng làm chùm chìa mọc thêm chiếc nào.'],
  'A spare set can be out of date', ring(480,375,3,m.lam)+ring(1440,375,2,m.nau)+label(480,675,'Keys needed')+label(1440,675,'Spare set')+b(1,bt('x',1550,515,106,m.do)+label(1440,375,'Old',m.do,52))+b(2,md('a',mt(440,900,1480,900,'Time until every door opens',m.luc,{dy:-65,c:60}))), 1);

them('lui', 'Nhìn về trước sự cố', [
  'Ở LabFlow, mình cũng bắt đầu từ lần cuối còn giữ được đủ thay đổi.',
  '{1}Trong ví dụ này, hệ thống ngừng lúc mười giờ, nhưng dữ liệu chỉ cứu được đến chín giờ năm mươi lăm.',
  '{2}Khoảng lùi đo được là {a}năm phút, còn giới hạn nhóm chấp nhận cho khoảng lùi ấy gọi là RPO.',
  'Nếu nhóm chỉ cho lùi hai phút thì lần này mình đã vượt giới hạn rồi.'],
  'RPO limits how far back the data may go', truc(300,555,1320,[[0,'09:55',m.luc],[1,'10:00',m.do]],{c:60})+bt('archive',300,385,190,m.luc)+b(1,bt('server-off',1620,385,190,m.do)+mt(1450,400,465,400,'Last recoverable state',m.lam,{c:54,dy:-65}))+b(2,muc(230,785,1460,'RPO target: 2 min',1,'5 min at risk',{c:54,h:95,m:m.lam,tran:.4,mk:'a'})), 2);

them('doan1', 'Có bao nhiêu lượt mất', [
  'Bạn trực nghe thiếu năm phút liền chuẩn bị gọi cho sinh viên để xin lại lịch.',
  'Chỉ biết khoảng lùi ấy, mình kết luận mất năm lượt, mất ít nhất một lượt hay có thể chẳng mất lượt nào?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Có thể chẳng mất lượt nào nếu lúc ấy mọi người chỉ xem lịch, vì đồng hồ đếm phút chứ có đếm người bấm đặt đâu.'],
  'Five minutes at risk. How many bookings are gone?', cau3(hoiH('calendar'),460,['Five bookings','At least one','Possibly none'],2,'builder/nghi'), 2);

them('khop', 'Một khoản đã trả', [
  'Muốn biết ai thực sự thiếu lịch, mình tìm bằng chứng ở nơi khác, chẳng hạn mã tham chiếu bên thanh toán.',
  '{1}Lịch được phục hồi về trước lúc đặt, còn dữ liệu thanh toán lại có cả giao dịch sau đó.',
  'Bạn thấy tiền đã thu mà phòng vẫn trống.',
  '{2}Với hai phần chung lịch sử, mình chọn {a}một mốc nhất quán rồi đối chiếu từng mã với bên thu tiền.'],
  'A payment needs its matching booking', (()=>{const S=sodo();return S.nut('p',410,455,'Paid',{loai:'db',w:490,h:260,c:68})+b(1,S.nut('b',1510,455,'No booking',{loai:'db',w:540,h:260,c:64,m:m.do})+S.day('p','b',{t:'Mismatch',m:m.do,c:52}))+b(2,md('a',label(960,735,'One consistent recovery point',m.luc,68))+label(960,865,'Check external payment references'));})(), 2);

them('mo', 'Chừng nào vào được', [
  'Giờ quay lại với người đang chờ ngoài cửa, bạn ấy muốn biết khi nào đặt được phòng.',
  '{1}Cơ sở dữ liệu đã nhận kết nối, nhưng ứng dụng vẫn chưa đặt được thì mình cứ để đồng hồ chạy.',
  '{2}Đến mười giờ bốn mươi hai mới đặt được, vậy đã ngừng {a}bốn mươi hai phút.',
  'Mục tiêu cho thời gian gián đoạn này gọi là RTO.'],
  'Downtime ends when students can book again', tt([['Student','user',m.nau],['LabFlow','calendar',m.lam],['Database','database',m.luc]],[[1,2,'10:00   Book',0],[3,2,'Connected',1,{tra:1}],[2,1,'Still closed',1,{rot:true,m:m.do}],[2,1,'10:42   Booked',2,{tra:1}],['ghi',2,'42 min down',2,{mk:'a'}]],{c:48}), 3);

them('dat', 'Hai kết quả', [
  'Đặt hai kết quả cạnh nhau thì bạn sẽ hiểu vì sao cùng một sự cố mà nhóm có hai câu trả lời.',
  '{1}Được phép lùi hai phút, thực tế lùi năm phút, nên trượt mục tiêu về dữ liệu.',
  '{2}Còn nếu hẹn mở trong một giờ thì bốn mươi hai phút là {a}kịp hẹn.',
  'Chìa mang về kịp mà thiếu chiếc mới thì mình vẫn phải ghi cả hai chuyện.'],
  'One incident can pass one target and miss the other', label(510,275,'RPO goal: 2 min',m.nau)+label(1410,275,'RTO goal: 1 hour',m.lam)+b(1,dongho(510,595,215,1,'5 min',m.do,{p:'Missed by 3 min',c:74,cp:54}))+b(2,dongho(1410,595,215,42/60,'42 min',m.luc,{p:'Within target',mk:'a',c:74,cp:54})), 3);

them('loai', 'Cất những gì', [
  'Để biết chuyến đi lấy dữ liệu kéo dài bao lâu, trước hết mình mở xem bên kia giữ những gì.',
  '{1}Nếu giữ mô tả và nội dung, khi nạp lại có thể phải dựng cả chỉ mục để tìm nhanh, đó là sao lưu logic.',
  '{2}Còn sao lưu vật lý chép {a}tệp của cả cụm, kèm đủ nhật ký thay đổi để có thể khởi đầu nhất quán.'],
  'Two backups bring back different things', (()=>{const S=sodo();return S.nut('d',355,575,'Database',{loai:'db',w:460,h:310,c:62})+b(1,S.nut('l',1430,380,'Logical',{loai:'store',w:690,h:255,c:58,cp:48,p:'Definitions and data'})+S.day('d','l',{m:m.nau}))+b(2,S.nut('f',1430,780,'Physical',{loai:'store',m:m.lam,w:690,h:255,c:58,cp:48,p:'Cluster files and log',mk:'a'})+S.day('d','f',{m:m.lam}));})(), 4);

them('lab', 'Ba lần bấm giờ', [
  'Trong lab, mình tạo bảng có hai mươi lăm nghìn dòng, nhiều chữ lặp lại và một chỉ mục để PostgreSQL chặn mã đặt phòng trùng nhau.',
  '{1}Máy thử tạo bản logic có nén trong một trăm bốn mươi bảy phần nghìn giây.',
  '{2}Nạp vào nơi trống mất {a}một trăm ba mươi tám phần nghìn giây, đếm lại đủ dòng.',
  '{3}Cột cuối đo lúc tạo bản vật lý, đừng lấy nó trả lời khách đang chờ mình mở cửa nhé.'],
  'Only one lab timer measures a restore', cdung([['Logical dump',147,m.lam],['Restore',138,m.luc,'a'],['Base backup',435,m.nau]],{tu:1,y:835,h:495,c:56,cn:52,sf:v=>v+' ms'})+label(570,300,'Lab · 25,000 rows',m.lam,62), 4);

them('doan2', 'Chọn tử số', [
  'Biết thời gian nạp rồi, mình muốn ước tính cho một terabyte dữ liệu gốc.',
  'Bạn lấy số byte của tệp nén, của bảng gốc kèm chỉ mục hay của cả cụm chia cho thời gian ấy?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Lấy bảng gốc kèm chỉ mục nhé, vì tệp nén đã thu nhỏ phần chữ lặp, còn cả cụm lại chứa thêm những tệp khác.'],
  'Which byte count belongs in the restore rate?', cau3(hoiH('scale'),460,['Compressed dump','Original table and index','Entire cluster'],1,'tutor/ngac'), 5);

them('tinhgio', 'Một terabyte', [
  'Mình đổi thời gian vừa đo ra giây, rồi {1}lấy hơn mười lăm triệu byte gốc chia cho số giây ấy.',
  'Tốc độ nạp vào khoảng một trăm mười triệu byte mỗi giây.',
  '{2}Một terabyte ở đây là một nghìn tỷ byte, chia cho tốc độ chưa làm tròn thì được hơn chín nghìn giây.',
  '{3}Vậy sinh viên phải đợi khoảng {a}hai tiếng rưỡi riêng cho bước nạp nếu giữ được nhịp này.'],
  'At the first lab rate, 1 TB takes about 2.5 hours', label(960,280,'138 ms = 0.138 s',m.lam,60)+tinh([['Bytes/s','15,220,736 / 0.138','≈ 110 million',m.lam],['1 TB','10¹² / rate','≈ 9,067 s',m.nau],['Load only','9,067 / 3,600','≈ 2.5 h',m.luc,'a']],{y:365,cao:570,c:51,chia:[.22,.46]}), 5);

them('lai', 'Cùng máy cùng bảng', [
  'Mình vừa định nhắn giờ mở cửa thì thấy còn hai lần đo nữa trên cùng máy.',
  '{1}Đặt lần đầu cạnh {2}lần thứ hai và {3}lần thứ ba, bạn thấy lần chậm nhất mất hai trăm mười sáu phần nghìn giây.',
  '{4}Thay đúng số ấy vào phép tính thì riêng bước nạp đã lên {a}gần bốn giờ.',
  'May mà mình mới gõ tin nhắn, ngón tay vẫn còn ở bàn phím, chưa chạm nút gửi.'],
  'The slowest repeat points to nearly four hours', bieudo([['Lab run A',138,'138 ms',m.lam],['Lab run B',214,'214 ms',m.nau],['Lab run C',216,'216 ms',m.do]],{y:215,cao:500,c:54,w:915})+b(4,md('a',label(960,835,'1 TB at the last rate ≈ 14,191 s',m.do,72))), 5);

them('duong', 'Lấy từ đúng kho', [
  'Cả ba lượt vừa xem đều lấy dữ liệu ngay trên máy thử, mà bảng nhỏ còn nằm vừa trong bộ nhớ.',
  '{1}Khi bản sao nằm ở vùng khác, riêng lúc {a}tải về có khi lâu hơn lúc nạp.',
  '{2}Mình thử với nhiều cỡ dữ liệu giống thật, lấy từ đúng kho dự định dùng và ghi cả lượt chậm nhất.',
  'Nhà hàng xóm ở ngay cạnh hay ở cuối phố cũng đáng hỏi đấy.'],
  'Measure the trip from the actual backup store', vung(125,285,560,600,'Remote region',m.nau,{c:46})+vung(1235,285,560,600,'Recovery site',m.lam,{c:46})+bt('archive',405,530,225,m.nau)+label(405,760,'Backup')+b(1,mt(710,530,1210,530,'Fetch',m.nau,{c:64,dy:-75,mk:'a'})+bt('database',1515,530,225,m.lam))+b(2,label(1515,760,'Restore')+label(960,750,'Time both',m.luc,48)), 6);

them('cong', 'Cộng cả đường về', [
  'Giờ xét ví dụ diễn tập, dùng bản vật lý và làm từng bước nối tiếp.',
  '{1}Lấy quyền mất năm phút, tải về hai mươi phút rồi phục hồi mất một trăm ba mươi phút.',
  '{2}Làm lại các thay đổi ghi trong nhật ký, gọi là phát lại WAL, mất thêm hai mươi lăm phút.',
  '{3}Kiểm và mở cửa thêm mười phút nữa mới đủ {a}một trăm chín mươi phút.'],
  'Five consecutive steps take 190 minutes', label(960,290,'Physical recovery · minutes',m.lam,60)+phan(160,440,1596,165,[['',5,m.xam,1],['20',20,m.nau,1],['Restore   130',130,m.lam,1],['25',25,TIM,2],['10',10,m.luc,3]],{c:46})+b(1,label(325,700,'Access 5 + fetch 20',m.nau,46))+b(2,label(1380,700,'Replay 25',TIM,46))+b(3,label(1695,700,'Open 10',m.luc,46)+md('a',label(960,865,'5 + 20 + 130 + 25 + 10 = 190 min',m.luc,66))), 6);

them('dong', 'Hai việc cùng lúc', [
  'Nhưng nếu vừa nhận được một phần đã nạp luôn thì sao, mình có cộng nguyên hai khoản nữa không?',
  '{1}Bạn nhìn đoạn hai thanh trùng nhau về thời gian, lúc ấy đồng hồ chỉ chạy một lần.',
  '{2}Mình đo từ khi bắt đầu tải đến khi {a}cả hai việc cùng xong.',
  'Còn đường phục hồi logic trong lab thì bỏ hẳn khoản phát lại nhật ký riêng ấy.'],
  'Overlapping steps share time on the clock', truc(205,735,1500,[[.04,'Start'],[.94,'Finish']],{c:50})+o2(265,290,810,150,'Fetch','',m.nau,{c:60})+b(1,o2(815,500,800,150,'Restore','',m.lam,{c:60})+'<path d="M815 260V700 M1075 260V700" stroke="#774fa0" stroke-dasharray="10 12" stroke-width="5"/>')+b(2,md('a',label(960,900,'Measure elapsed time once',m.luc,62))), 6);

them('cty', 'Ai hứa giờ', [
  'Khi phòng đào tạo hỏi bao giờ mở, mình mời người phụ trách lịch cùng xem kết quả từng lượt thử.',
  '{1}Mô tả môn học có thể đăng lại, còn một lượt đặt đã xác nhận thì khó dựng lại hơn.',
  '{2}Nếu dữ liệu tăng lên mười terabyte, ngay nhịp nhanh ban đầu cũng cần khoảng {a}hai mươi lăm giờ.',
  'Thử nạp song song mà kho vẫn quá chậm thì cân nhắc giữ sẵn phần lớn dữ liệu ở đích.'],
  'Agree on what must survive before promising a time', label(960,280,'What can we reconstruct?',m.nau,66)+b(1,bt('file-text',430,480,180,m.lam)+label(430,650,'Republish a description')+bt('calendar-check',1430,480,180,m.luc)+label(1430,650,'Protect confirmed slots'))+b(2,banner(760,160,'timer','10 TB at the first rate ≈ 25 hours',m.do,{mk:'a',c:65})), 7);

them('kexau', 'Ai được lấy chìa', [
  'Có một người mình chẳng muốn gặp ngoài cửa, đó là người muốn lấy trộm cả lịch sử đặt phòng.',
  '{1}Chỉ cần đọc được một bản sao đầy đủ là họ có thể xem luôn những lượt cũ.',
  '{2}Mình giới hạn quyền, mã hoá bản sao rồi thử xem đúng người trực có lấy được {a}khoá giải mã lúc gặp sự cố không.',
  'Lần này quên chìa thì dù tải xong vẫn phải đứng ngoài.'],
  'Protect the archive and test access to its key', tt([['Stranger','user',m.do],['Archive','archive',m.nau],['Operator','user',m.luc]],[[1,2,'Read history',1],[2,1,'Access denied',2,{rot:true,m:m.do}],[3,2,'Authorised read',2],[2,3,'Encrypted copy',2,{tra:true}],['ghi',3,'Test key access',2,{mk:'a',m:m.luc}]] ), 7);

them('pv', 'Một con số được không', [
  'Người phỏng vấn hỏi, nếu phải phục hồi một terabyte thì em báo bao lâu?',
  '{1}Em hỏi đang giữ loại bản nào và ở đâu, rồi đo cả đường tới lúc đặt được phòng.',
  'Em sẽ báo {a}một khoảng từ nhiều lượt đo trên dữ liệu giống thật.',
  '{2}Còn nếu em đáp hai tiếng rưỡi cho chắc thì anh chỉ cần hỏi lại, chắc là lần chạy nào thế em?'],
  '“How long to restore a terabyte?”', pvH('timer','Time the full path over several runs','“Definitely 2.5 hours”',{c:53}), 8);

them('bt', 'Bạn thử hẹn giờ', [
  'Bây giờ bạn thử tính hai khoảng khi hệ thống ngừng lúc mười một giờ, cứu được tới mười giờ năm mươi bảy.',
  'Bạn đặt được phòng lại lúc mười một giờ hai mươi lăm nhé.',
  'Sau đó tăng bảng thử lên năm mươi nghìn dòng, đếm lại và so tốc độ theo byte gốc.',
  'Cuối cùng, đề xuất riêng hai mục tiêu cho lượt đặt và cho thời khoá biểu công khai của LabFlow.'],
  'Can LabFlow keep the same promise?', viec('Make a recovery worksheet',['10:57  →  11:00  →  11:25','Restore 50,000 rows and compare rates','Set targets for bookings and timetables'],'coder/viet'), 8);

them('tom', 'Khách vào được rồi', [
  'Lần sau cầm chùm chìa dự phòng, bạn nhớ {1}kiểm xem thiếu thay đổi nào và {2}bấm giờ cho tới khi khách vào được.',
  'Khi tính cho dữ liệu lớn, {3}giữ cùng loại byte ở hai đầu và {4}đo cả chuyến đi nhiều lần.',
  'Giả sử bạn vừa xoá nhầm cả lịch đặt phòng.',
  'Làm sao lấy lại đúng những lượt đã có ngay trước lúc xoá?'
],
  'Two targets and a measured journey', tom4([['history','RPO','History at risk',m.nau,m.nenCam],['timer','RTO','Time to reopen',m.luc,m.nenLuc],['database','Same units','Original bytes',m.lam,m.nenLam],['repeat','Repeat','End to end',m.do,m.nenDo]],'coder/mung','Next up: PITR').replaceAll('font-size="38"','font-size="44"'), 8);
