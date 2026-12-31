import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 5.5 — Tập sổ tháo rời của thư viện. Số lấy từ: goc/vhl-5-5.vi.txt, lab và các ví dụ dự báo.
export const meta={so:'5.5',slug:'05-05-bao-tri',web:'vhl-5-5-bao-tri',ten:'Bảo trì định kỳ: autovacuum, phình bảng, vòng quay mã giao dịch và tạo lại chỉ mục trực tuyến',en:'Routine maintenance: autovacuum, bloat, transaction ID wraparound and online reindex',icon:'📒',moc:'Chỗ trống và tuổi giao dịch',sau:'6.1 · RPO, RTO và phục hồi một terabyte',chuong:CH[5],
bar:[['book','Space'],['flask-conical','Lab'],['list','Index'],['refresh-cw','Autovacuum'],['history','Wraparound'],['chart-column','Forecast'],['shield-check','Protection'],['flag','Your turn']],lienKet:[],
hoi:['Tệp không co thì dọn có ích gì?','Chỗ trong bảng có thể dùng lại dù đĩa chưa trống thêm.','Kiểm riêng chỉ mục và tuổi giao dịch trước khi quyết định làm tiếp.']};
const binder=(x,y,used,col)=>hop(x,y,680,375,{n:'#fffaf1',v:m.nau,day:9})+[85,190,295].map(d=>hop(x-24,y+d,78,24,{n:m.xam,r:10})).join('')+Array.from({length:10},(_,i)=>hop(x+82+i%5*115,y+45+Math.floor(i/5)*155,93,130,{n:used.includes(i)?col:'#fff',v:used.includes(i)?col:m.vien,r:8,day:4})).join('');

them('on', 'Kệ vẫn đầy', [
  'Sáng nay thủ thư nhờ mình cất sổ mượn sách kỳ mới, mà mình đẩy mãi chẳng vừa kệ.',
  'Tối qua chính tay mình đã dọn gần hết phiếu cũ, sao sáng ra vẫn thiếu chỗ?',
  'Đội đặt phòng LabFlow cũng vừa xoá dữ liệu tạm của kỳ trước mà đĩa vẫn báo đầy.',
  'Mình sẽ cùng bạn đo xem chỗ nào dùng lại được và tính xem còn bao lâu để lo bảo trì.'],
  bia('Still out\nof space?', 'Routine PostgreSQL maintenance',bt('library',1440,370,245,m.cam)+nv('coder/nghi',1440,945,400)));

them('bia', 'Túi trống trong sổ', [
  'Mở tập sổ ra nhé, mỗi trang có nhiều túi nhỏ để cài phiếu mượn sách.',
  '{1}Rút phiếu cũ thì mình có thể cài phiếu mới vào {a}đúng túi vừa trống.',
  '{2}Nhưng gáy sổ vẫn dày như trước, trên kệ chẳng rộng thêm chút nào.',
  'Hoá ra tối qua mình dọn rất chăm, chỉ có điều thủ thư cần chỗ cho một cuốn khác.'],
  'Empty pockets can take new slips', binder(160,325,[0,1,2,3,4,5,6,7,8,9],m.lam)+b(1,mt(875,515,1065,515)+binder(1110,325,[9],m.lam)+md('a',T(1450,805,'Reusable pockets',{c:59,m:m.luc})))+b(2,T(505,805,'Same binder size',{c:59,m:m.nau})), 1);

them('phieucu', 'Ai còn cần phiếu', [
  'Nhưng có phiếu mình chưa được rút, vì bạn đang kiểm sổ từ đầu buổi còn cần đối chiếu bản cũ.',
  '{1}Trong PostgreSQL, nhiều giao dịch cùng diễn ra thì một dòng có thể có nhiều phiên bản.',
  '{2}Dù mình vừa xoá dòng ấy, giao dịch mở từ trước vẫn có thể cần nhìn thấy nó.',
  '{3}Khi không còn ai cần nữa, việc dọn để dùng lại chỗ ấy gọi là {a}vacuum.'],
  'An older transaction can still need the old row', tt([['Reader','eye',m.lam],['Table','database',m.nau],['Writer','pen',TIM]],[[1,2,'Read old row',1,{}],[3,2,'Delete',2,{}],[2,1,'Still visible',2,{tra:1}],[1,2,'Finish',3,{}],['ghi',2,'Vacuum can reclaim',3,{mk:'a',m:m.luc}]],{c:46}), 1);

them('doan1', 'Dọn thành công chưa', [
  'Dọn xong mà tệp vẫn chiếm từng ấy byte, theo bạn thứ gì có thể tăng nhờ lần dọn này?',
  'Dung lượng của ổ đĩa, chỗ trống bên trong bảng hay số dòng đang dùng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỗ bên trong bảng đấy, vì rút phiếu khỏi túi không làm chiếc kệ dài ra, cũng chẳng tạo thêm lượt mượn sách nào.'],
  'The file stayed the same size. What could grow?', cau3(hoiH('book-open'),460,['Disk capacity','Reusable table space','Live row count'],1,'cuongmini/ngac'), 1);

them('lab', 'Giữ lại phần đuôi', [
  'Thử xem vì sao bài lab lại cố ý giữ mấy trang cuối nhé.',
  '{1}Chỉ trên bảng dùng một lần, bài thử tạm tắt dọn tự động, chèn mười nghìn dòng rồi xoá chín nghìn dòng đầu.',
  '{2}Một nghìn dòng còn lại nằm về {a}cuối bảng.',
  'Nếu phần đuôi trống hẳn thì lúc lấy được khoá cần thiết, cách dọn thông thường có thể cắt bớt phần ấy.'],
  'The lab keeps the last 1,000 rows', T(960,295,'Disposable table   ·   10,000 rows',{c:65})+phan(140,420,1640,180,[['First 9,000 deleted',9000,m.nau,1],['',1000,m.luc,2]])+b(2,mt(1695,785,1695,635,'',m.luc)+md('a',T(950,810,'1,000 live rows at the tail',{c:65,m:m.luc}))), 2);

them('do', 'Đo cả sổ lẫn mục lục', [
  'Bên cạnh sổ mượn có cuốn mục lục chỉ chỗ để tìm phiếu, đó là hình ảnh của chỉ mục.',
  '{1}Trong lần chạy lab này, sau khi xoá, phần dữ liệu bảng chiếm hơn hai triệu bốn trăm nghìn byte.',
  '{2}Dọn xong, cả phần dữ liệu lẫn chỉ mục khoá chính đều {a}giữ nguyên kích thước.',
  'Chỉ nhìn con số trên đĩa, mình chưa biết có bao nhiêu túi bên trong dùng lại được.'],
  'Measure the table and its index separately', bang2(['Lab','Table bytes','Index bytes'],[['After delete','2,416,640','245,760',m.lam],['After vacuum','2,416,640','245,760',m.nau,['a',1]]],{tu:1,c:64,chia:[.35,.35,.3],cao:540})+b(2,T(960,870,'1,000 live rows throughout',{c:60,m:m.luc})), 2);

them('chi', 'Làm lại mục lục', [
  'Giờ mình giữ nguyên tập sổ, chỉ viết lại cuốn mục lục cho những phiếu còn dùng.',
  '{1}Trước khi dựng lại, chỉ mục trong lab chiếm gần hai trăm bốn mươi sáu nghìn byte.',
  '{2}Sau đó chỉ còn khoảng bốn mươi mốt nghìn, trừ hai số trên hình thì giảm gần {a}hai trăm lẻ năm nghìn byte.',
  'Phần dữ liệu bảng vẫn như cũ, nên đừng lấy mức giảm ấy dự báo cho cả kho.'],
  'Only the rebuilt index shrank in this run', bieudo([['Before',245760,'245,760 B',m.nau],['After',40960,'40,960 B',m.luc]],{y:250,cao:460,c:56,w:840})+b(2,md('a',T(960,840,'245,760 − 40,960 = 204,800 bytes',{c:66,m:m.luc}))), 3);

them('doi', 'Đặt hai cuốn ở đâu', [
  'Có cách nào viết mục lục mới mà thư viện vẫn cho mượn sách bình thường không?',
  '{1}Dựng lại chỉ mục đồng thời cho phép tiếp tục ghi, nhưng phải chừa chỗ cho {a}cả bản cũ lẫn bản mới.',
  '{2}Một số bước vẫn cần khoá, và trong lab thì không có lượt đặt nào chạy cùng lúc.',
  'Khi diễn tập có tải, mình đo thời gian đặt phòng và kiểm chỉ mục còn hợp lệ không nếu bị ngắt.'],
  'Online reindex needs room for both copies', (()=>{const S=sodo();return T(960,275,'REINDEX INDEX CONCURRENTLY',{c:61,m:m.lam})+S.nut('t',355,560,'Table',{loai:'db',w:440,h:300,c:66})+b(1,S.nut('o',1420,430,'Old index',{ic:'book',w:600,h:195,c:55,m:m.nau})+S.nut('n',1420,695,'New index',{ic:'book-open',w:600,h:195,c:55,m:m.luc,mk:'a'})+S.day('t','o',{o1:-60})+S.day('t','n',{o1:60}))+b(2,T(960,915,'Allow for locks and check latency',{c:55}));})(), 3);

them('phinh', 'Khi nào gọi là phình', [
  'Thủ thư nhìn tập sổ dày nhất rồi hỏi mình có nên đóng lại cuốn này cho gọn không.',
  '{1}Nếu cuốn ấy ghi nhiều lượt mượn nhất thì dày cũng phải thôi.',
  '{2}Phần dung lượng vượt nhu cầu của những dòng còn sống mới gọi là {a}phình bảng.',
  'Mình so cùng bảng qua các đợt tải tương đương, vì viết lại cả bảng có thể chặn người dùng và cần thêm chỗ.'],
  'A large table may just hold more live rows', binder(160,325,[0,1,2,3,4,5,6,7,8,9],m.lam)+b(1,T(500,820,'Many live rows',{c:57,m:m.lam}))+b(2,binder(1110,325,[0,1,9],m.nau)+md('a',T(1450,820,'Check for bloat',{c:57,m:m.nau}))+T(960,262,'Compare like workloads',{c:52})), 3);

them('nen', 'Ca dọn tự động', [
  'Thư viện đông thì không thể cứ đợi mình rảnh mới đi dọn sổ được.',
  '{1}PostgreSQL có cơ chế chạy nền quyết định lúc nào cần dọn từng bảng, tên là {a}autovacuum.',
  '{2}Muốn biết có theo kịp không, mình xem số phiên bản hết dùng ước tính qua nhiều lần đo, cùng nhịp sửa và xoá.',
  'Thấy thủ thư đi qua đi lại suốt buổi, chưa chắc xấp phiếu chờ dọn đã thấp đi.'],
  'Autovacuum can run often and still fall behind', T(960,290,'pg_stat_user_tables',{c:64,m:m.lam})+b(1,bt('refresh-cw',460,520,235,m.luc)+md('a',T(460,755,'last_autovacuum',{c:58,m:m.luc})))+b(2,bt('layers',1430,520,235,m.nau)+T(1430,755,'n_dead_tup',{c:58,m:m.nau})+T(960,905,'Compare trends with updates and deletes',{c:51})), 4);

them('toc', 'Cộng phần còn lại', [
  'Ví dụ mỗi phút có bốn mươi nghìn phiên bản hết dùng.',
  '{1}Bên dọn xử lý ba trăm nghìn trong mười phút, chia ra mỗi phút được ba mươi nghìn.',
  '{2}Lấy số phát sinh trừ số dọn được thì mỗi phút còn dư mười nghìn.',
  '{3}Cứ thế một giờ là thêm {a}sáu trăm nghìn phiên bản chờ dọn, dù người dọn chẳng nghỉ phút nào.'],
  'Cleanup trails arrivals by 10,000 per minute', muc(190,305,1530,'New per minute',1,'40,000',{c:54,h:85,m:m.nau})+b(1,muc(190,545,1530,'Cleaned per minute',.75,'300,000 / 10 = 30,000',{c:54,h:85,m:m.lam}))+b(2,T(960,765,'40,000 − 30,000 = 10,000',{c:63}))+b(3,md('a',T(960,900,'+600,000 in one hour',{c:69,m:m.do}))), 4);

them('doan2', 'Thêm người dọn', [
  'Nếu xấp phiếu cứ cao dần, bạn gọi thêm người đến ngay, tắt dọn tự động hay kiểm xem ai còn cần phiếu cũ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Hỏi xem ai còn dùng phiếu trước nhé, vì cả phòng cùng đến cũng không được rút tờ mà người đối chiếu đang dùng.',
  'Tắt dọn thì việc càng tồn, nên mình kiểm tra xem lần dọn hiện tại đã đi tới đâu.'],
  'The backlog keeps growing. What do you check first?', cau3(hoiH('layers'),460,['Add workers immediately','Disable autovacuum','Check old transactions'],2,'tutor/nghi'), 4);

them('vong', 'Số phiếu quay vòng', [
  'Giờ thủ thư đưa mình một dụng cụ đánh số phiếu, xoay tới số cuối thì nó quay về đầu.',
  '{1}Nếu cứ dựa vào số lớn hay nhỏ để phân biệt trước sau, đến lúc ấy mình dễ nhầm phiếu cũ với phiếu mới.',
  '{2}Mã giao dịch cũng nằm trong một dãy hữu hạn rồi {a}quay vòng như thế.',
  'Vì vậy ngay cả cuốn sổ lâu không thêm phiếu vẫn cần được để mắt tới.'],
  'Transaction IDs eventually wrap around', bt('stamp',360,505,265,m.nau)+T(360,740,'Numbering stamp',{c:55})+b(1,mt(855,455,1650,455,'First ID to last ID',m.lam,{c:57,dy:-75}))+b(2,ten(1650,540,855,540,{cong:-390,m:m.nau,day:14})+md('a',T(1250,855,'Wraparound',{c:69,m:m.nau}))), 5);

them('dong', 'Dấu dành cho bản cũ', [
  'Với những phiếu đủ cũ, thủ thư có thể đánh dấu để sau này khỏi phải dựa vào số ban đầu nữa.',
  '{1}Khi dọn, hệ thống cũng có thể đánh dấu phiên bản dòng cũ theo cách gọi là {a}đóng băng.',
  'Nhờ vậy qua vòng mới người đọc vẫn thấy được dữ liệu ấy.',
  '{2}Nếu nguy cơ quay vòng trở nên nghiêm trọng, PostgreSQL có thể từ chối cấp mã mới để bảo vệ dữ liệu.'],
  'Freezing protects old rows across the wrap', (()=>{const S=sodo();return S.nut('o',340,470,'Old row',{ic:'file-text',w:440,h:260,c:64,m:m.nau})+b(1,S.nut('f',960,470,'Frozen',{ic:'snowflake',w:420,h:260,c:64,m:m.lam,mk:'a'})+S.nut('r',1580,470,'Still visible',{ic:'eye',w:455,h:260,c:62,m:m.luc})+S.day('o','f')+S.day('f','r'))+b(2,banner(740,170,'shield-alert','Severe risk can stop new ID allocation',m.do,{c:59}));})(), 5);

them('tuoi', 'Tuổi tính bằng gì', [
  'Thế nhìn vào đâu để biết còn cách mốc cần lo bao xa?',
  '{1}Trong lab, máy thử vừa dựng báo tuổi mười ba, nghĩa là từ mốc cũ của cơ sở dữ liệu tới giờ cách nhau mười ba {a}mã giao dịch.',
  '{2}Bạn mà đọc thành mười ba ngày thì cụm này còn lớn tuổi hơn cả buổi thực hành rồi.',
  'Máy càng bận càng phải xem tuổi tăng nhanh đến đâu, dù đĩa vẫn còn rộng.'],
  'Database age counts transaction IDs', T(960,285,'age(datfrozenxid)',{c:68,m:m.lam})+truc(260,650,1400,[[0,'Old marker'],[1,'Now']],{c:54})+b(1,mt(260,535,1660,535,'13 transaction IDs in this lab',m.lam,{dy:-65,c:62,mk:'a'}))+b(2,T(960,880,'Track ID use per hour',{c:58,m:m.nau})), 5);

them('gio', 'Bao lâu tới cảnh báo', [
  'Ví dụ đội bạn tính ra còn ba mươi triệu mã nữa là chạm mức cảnh báo do đội đặt.',
  '{1}Nếu mỗi giờ dùng năm triệu mã, lấy ba mươi chia năm thì còn khoảng {a}sáu giờ.',
  '{2}Sáng mở đăng ký đông hơn, khoảng ấy có thể ngắn lại, nên mình kiểm bảng già nhất và tiến độ dọn ngay.',
  'Khi chạm ngưỡng dọn để chống quay vòng, hệ thống vẫn còn cách điểm phải ngừng cấp mã một đoạn.'],
  'Six hours to the alert at this rate', T(960,280,'30 million IDs left to the alert',{c:66})+b(1,lo(155,390,1610,185,6,6,m.lam,{o:Array(6).fill('5M'),c:58})+md('a',T(960,715,'30M / (5M per hour) = 6 hours',{c:65,m:m.lam})))+b(2,T(960,870,'Higher traffic shortens the window',{c:55,m:m.do})), 5);

them('du', 'Còn mấy tuần trên kệ', [
  'Trở lại chuyện kệ sách, mình đo xem mỗi tuần đĩa đầy thêm bao nhiêu.',
  'Một gibibyte nhỉnh hơn một tỉ byte.',
  '{1}Ví dụ cùng bảng, cùng giờ mỗi tuần, dung lượng tăng từ tám mươi lên tám mươi sáu rồi chín mươi hai gibibyte.',
  '{2}Mỗi tuần tăng sáu gibibyte. Nếu cứ thế thì ba mươi gibibyte mình chừa ra sẽ đủ dùng trong {a}năm tuần.',
  'Đầu kỳ nhớ so với đầu kỳ trước, đừng lấy tuần cả trường đang nghỉ nhé.'
],
  'How long will the 30 GiB reserve last?', cdung([['Week 1',80,m.lam],['Week 2',86,m.lam],['Week 3',92,m.nau]],{tu:1,mot:true,y:695,h:350,c:50,cn:58,sf:v=>v+' GiB'})+b(2,md('a',T(960,910,'30 GiB / (6 GiB per week) = 5 weeks',{c:60,m:m.luc}))), 6);

them('cty', 'Lịch của đội', [
  'Ở công ty, bạn trực ghi cả giờ đo lẫn tên cơ sở dữ liệu để ca sau so đúng bảng.',
  '{1}Với một nghìn bảng, đội tách riêng bảng già nhất, bảng tăng nhanh nhất và bảng tồn việc nhiều nhất.',
  '{2}Trước khi duyệt viết lại cả bảng, nhóm phụ trách tính phần tiết kiệm, chọn giờ bảo trì và {a}chừa chỗ tạm.',
  'Còn phải dành chỗ cho nhật ký ghi trước và chỉ mục mới nữa.'],
  'Rank the oldest and fastest growing tables separately', T(960,285,'1,000 tables   ·   Record database and time',{c:57})+b(1,[['history','Oldest',m.nau],['trending-up','Fastest growth',m.lam],['layers','Most pending',TIM]].map(([ic,t,col],i)=>tron(ic,390+i*570,495,104,col)+T(390+i*570,705,t,{c:55,m:col})).join(''))+b(2,banner(785,150,'hard-drive','Reserve temporary space, WAL and index space',m.luc,{c:54,mk:'a'})), 6);

them('kexau', 'Sửa đi sửa lại', [
  'Một bạn cứ đổi đi đổi lại nội dung cùng một phiếu, thủ thư phải dọn bao nhiêu bản cũ cho vừa?',
  '{1}Kẻ xấu cũng có thể liên tục cập nhật cùng bản ghi khiến việc bảo trì tăng lên.',
  '{2}Mình hạn chế lượt ghi thừa, kiểm khách chỉ sửa được dữ liệu thuộc phạm vi của họ và báo khi nhịp sửa bất thường.',
  '{3}Quyền bảo trì phải {a}tách khỏi ứng dụng công khai.'],
  'Repeated updates create cleanup work', bt('file-pen',305,425,195,m.nau)+b(1,mt(480,425,1100,425,'Repeated edits',m.do,{c:55,dy:-60})+bt('layers',1440,425,230,m.do)+T(1440,625,'Old versions',{c:53}))+b(2,T(960,745,'Limit writes and check ownership',{c:60,m:m.lam}))+b(3,md('a',T(960,895,'Separate maintenance privileges',{c:58,m:m.luc}))), 7);

them('pv', 'Phỏng vấn', [
  'Anh vừa dọn xong mà đĩa vẫn báo đầy, giờ em làm gì?',
  '{1}Em kiểm xem bên trong bảng có {a}chỗ dùng lại không, vì cuối tệp còn dòng sống thì tệp có thể vẫn dài như cũ.',
  'Em đo riêng chỉ mục trước khi đề xuất dựng lại.',
  '{2}Nếu trả lời cứ viết lại cả bảng ngay thì mất điểm, vì đang thiếu chỗ mà cách đó lại cần thêm chỗ và có thể chặn truy cập.'],
  '“Vacuum finished. Why is the disk still full?”', pvH('search','Check reusable space and live rows at the tail','“Run VACUUM FULL right now”',{c:49}), 8);

them('bt', 'Thử đổi đầu và cuối', [
  'Đến lượt bạn dùng số đo lab tính phần trăm dòng còn sống và số byte chỉ mục giảm được.',
  'Lần này, trên bảng thử của lab, bạn xoá chín nghìn dòng cuối thay vì chín nghìn dòng đầu.',
  'Đoán xem tệp có co lại không rồi đo trước và sau khi dọn.',
  'Cuối cùng theo dõi một bảng LabFlow hay sửa trong một tuần, ghi dung lượng, số dòng hết dùng và tuổi để chọn lúc cần điều tra.'],
  'Delete from the opposite end and compare', viec('Test the tail of the file',['Calculate live share and index savings','Delete the last 9,000 and measure','Track size, dead rows and age'],'coder/viet'), 8);

them('tom', 'Xếp sổ kỳ mới', [
  'Giờ thủ thư biết nên giữ lại tập sổ nào cho kỳ tới rồi.',
  '{1}Chỗ trong sổ khác chỗ trên kệ, {2}bên dọn phải theo kịp lượng phiếu cũ, và {3}tuổi giao dịch cần theo dõi cả khi kệ còn rộng.',
  '{4}Làm mục lục mới thì nhớ dành chỗ cho cả hai cuốn.',
  'Còn nếu phải khôi phục cả kho một terabyte, bạn dám hẹn bao lâu thì sinh viên đặt phòng lại được?'],
  'What to measure before the next term', tom4([['book','Reuse','Inside the file',m.lam,m.nenLam],['layers','Backlog','Track the trend',m.nau,m.nenCam],['timer','Age','Count IDs',m.cam,m.nenCam],['list','Reindex','Room for both',m.luc,m.nenLuc]],'coder/mung','Next: restore 1 TB').replaceAll('font-size="38"','font-size="44"'));
