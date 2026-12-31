import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 7.6 — Ảnh bảng nhắc hẹn. Số lấy từ: goc/vhl-7-6.vi.txt
export const meta = { so: '7.6', slug: '07-06-xoa-an-danh', web: 'vhl-7-6-xoa-an-danh', ten: 'Giữ, xoá và ẩn danh hoá: log, bản sao lưu và môi trường thử nghiệm', en: 'Retention, deletion and anonymisation: logs, backups and test environments', icon: '📷', moc: 'Xoá qua các bản sao và thử phục hồi', sau: '8.1 · Vá lỗi có kỷ luật', chuong: CH[7],
  bar: [["bell","Reminders"],["search","Counts"],["clock","Retention"],["archive","Restore"],["users","Groups"],["flask-conical","Test data"],["shield","Controls"],["flag","Practice"]], lienKet: [],
  hoi: ["Tra tài khoản không thấy, mở lại được chưa?","Kiểm phiên và thư chờ gửi rồi xác minh từng đích.","Nơi không trả lời phải ghi chưa biết."] };
const say=(x,y,s,col=m.xam,c=55)=>T(x,y,s,{m:col,c,giua:true});
const board=(x,s,full)=>hop(x,280,615,435,{n:'#214c47',v:m.nau,day:12})+say(x+308,395,s,'#fff',55)+(full?bt('user',x+308,570,152,'#fff'):bt('eraser',x+308,570,140,'#fff'));

them('on', 'Tiếng chuông sau khi xoá', [
  '“Em xoá tài khoản từ hôm qua rồi mà sáng nay vẫn có thư nhắc đặt phòng.”',
  'Một bạn sinh viên gửi mình tin nhắn ấy kèm ảnh báo xoá thành công.',
  'Vậy sao thư vẫn tới?',
  'Đến buổi tập phục hồi một tháng sau, tài khoản lại hiện ra.',
  'Mình cùng tìm cách dọn đủ và kiểm trước khi mở cửa trở lại nhé.'],
  bia('Deleted,\nyet reminded','The message that survived',bt('bell',1450,345,215,m.cam)+nv('buddy/lo',1450,945,425)));

them('bang', 'Bảng nhắc hẹn', [
  'Ở phòng khám, cuối ngày bạn trực chụp lại bảng nhắc hẹn rồi mang danh sách cần gọi sang bàn điện thoại.',
  '{1}Mình đến muộn hơn một chút và lau tên trên bảng.',
  '{2}Sáng ra bạn trực cầm danh sách gọi rất đúng giờ.',
  'Muốn ngăn cuộc gọi ấy thì tối qua mình còn phải chạy sang {a}bàn điện thoại, chứ lau bảng lần nữa chỉ tổ mỏi tay thôi.'],
  'The call list was made before the board changed', board(130,'Appointment',true)+mt(805,490,1150,490,'Copy')+bt('clipboard',1490,450,245,m.nau)+b(1,hop(290,460,300,220,{n:'#214c47'})+bt('eraser',438,570,143,'#fff'))+b(2,md('a',say(1490,680,'Phone desk',m.do))+banner(810,125,'phone','The old list can still trigger a call',m.do)), 1);

them('nut', 'Ba cách hiểu nút xoá', [
  'Trên LabFlow, mình hỏi nút xoá đã làm đến đâu rồi.',
  '{1}Nếu chỉ khoá tài khoản thì bạn không đăng nhập được nữa.',
  '{2}Nếu đánh dấu đã xoá thì dòng kia có thể còn nguyên địa chỉ và lịch sử.',
  '{3}Kể cả xoá hẳn dòng ấy, mình vẫn phải kiểm {a}những việc đã xếp hàng từ trước, giống danh sách ở bàn điện thoại.'],
  'What did the delete button actually do?', hang([['lock','Disable','Login blocked',m.lam],['flag','Mark as deleted','Stored fields may remain',m.nau],['trash','Remove account row','Check pending jobs',m.do,'a']],{tu:1,c:56,cp:49}), 1);

them('ma', 'Tìm theo số nào', [
  'Khó một chút là bàn điện thoại đánh số cuộc gọi, còn trên bảng mình ghi số hồ sơ.',
  '{1}Hàng chờ gửi thư cũng có thể tra theo mã giao thư riêng.',
  '{2}Trước khi dọn bảng nối hai loại mã, mình phải tìm được {a}việc đang chờ ứng với tài khoản.',
  'Nếu xoá đường tra trước, mình lại đứng giữa phòng hỏi có ai nhớ số nào đi với số nào không.'],
  'Keep the lookup until pending mail is found', (()=>{const S=sodo();return S.nut('a',340,475,'Account ID',{w:440,h:235,c:57,ic:'user'})+b(1,S.nut('q',1560,475,'Delivery ID',{w:485,h:235,c:58,ic:'mail',m:m.nau,mk:'a'}))+b(2,S.nut('l',960,475,'Lookup',{w:405,h:235,c:60,ic:'link',m:TIM})+S.day('a','l')+S.day('l','q')+banner(765,145,'search','Find pending mail before removing the link',m.luc))})(), 2);

them('doan1', 'Còn mấy dòng', [
  'Vào lab nhé, tài khoản đầu có hai phiên đăng nhập, một dòng nhật ký, một dòng xuất và một dòng trong bản chụp.',
  'Chỉ xoá dòng tài khoản thì số dòng liên quan còn lại là không, bốn hay năm?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Còn năm, vì mình chưa đụng tới bốn nơi kia.',
  'Bốn là số nơi cần đi tìm, riêng chỗ giữ phiên đã có hai dòng rồi.'],
  'What remains after deleting the account row?', cau3(hoiH('trash'),455,['0 rows','4 rows','5 rows'],2,'coder/nghi'), 2);

them('dem', 'Đếm từng chỗ', [
  'Mình chạy lại bài thử với dữ liệu giả trong bộ nhớ.',
  '{1}Bắt đầu từ hai phiên, cộng một dòng nhật ký được ba.',
  '{2}Cộng tiếp dòng xuất và dòng bản chụp, đúng là {a}năm dòng liên quan tới tài khoản đầu.',
  '{3}Dọn theo mã tài khoản ấy xong, mình thấy số không ở cả bốn chỗ.',
  'Tài khoản thứ hai nằm ngoài phạm vi nên mình để yên nhé.'],
  'Count related rows for the target account', cdung([['Sessions',2,m.lam],['Logs',1,m.cam],['Exports',1,TIM],['Snapshot',1,m.nau]],{tu:1,mot:true,x:130,w:1640,y:705,h:320,c:54,cn:56})+b(2,md('a',say(960,267,'2 + 1 + 1 + 1 = 5',m.nau,62)))+b(3,say(960,905,'After cleanup: 0 in all four places',m.luc,54)), 2);

them('giu', 'Tờ nào còn phải giữ', [
  'Dọn xong lab rồi, mình có nên hẹn ngày lau sạch mọi bảng cùng một lúc không?',
  '{1}Phiên có thể kết thúc lúc đăng xuất, còn nhật ký tìm lỗi có thể cần giữ vài ngày để điều tra.',
  '{2}Nếu có căn cứ phải giữ một giao dịch, mình {a}tách nó khỏi việc dùng hằng ngày và giới hạn người đọc.',
  'Đội phụ trách phải giải thích việc giữ lại theo quy trình đã duyệt.'],
  'Retention follows the remaining purpose', tt([['User','user'],['Service','server'],['Archive','archive']],[[1,2,'Log out',1],['ghi',2,'End session',1],[2,3,'Required record only',2,{mk:'a'}],['ghi',3,'Restrict access',2]]), 3);

them('anh', 'Bức ảnh tối qua', [
  'Nhớ bức ảnh chụp bảng lúc đóng cửa không?',
  '{1}Ví dụ đội giữ bảy bản chụp hằng ngày và xoá tài khoản một người ngay sau lần chụp mới nhất.',
  '{2}Nếu bảng hỏng rồi mình nhìn ảnh để viết lại thì {a}tên vừa lau lại xuất hiện rất ngay ngắn.',
  'Bản chụp trong lab là bảng sửa được, còn bản lưu thật có thể không cho sửa và có hạn riêng.'],
  'An old snapshot can undo the cleanup', say(960,280,'Example · 7 daily snapshots',m.lam)+b(1,Array.from({length:7},(_,i)=>bt('camera',240+i*240,460,145,i===6?m.do:m.lam)).join(''))+b(2,truc(260,680,1400,[[.1,'Snapshot'],[.5,'Delete'],[.9,'Restore']],{c:49})+md('a',say(960,890,'The old account returns',m.do))), 3);

them('quyet', 'Ghi ngoài khung ảnh', [
  'Muốn viết lại đúng, mình cần danh sách những gì phải lau sau khi chụp.',
  '{1}Nếu viết danh sách ấy ngay lên bảng thì lúc quay về ảnh cũ mình mất luôn lời dặn.',
  '{2}Vì thế mình giữ quyết định xoá đã duyệt ở {a}nơi được bảo vệ riêng bên ngoài dữ liệu phục hồi.',
  'Danh sách này cũng phải có người được đọc, lý do giữ và hạn xoá riêng.'],
  'Keep deletion decisions outside the restore', board(160,'Old snapshot',true)+b(1,bt('rotate-ccw',960,505,168,m.nau))+b(2,bt('clipboard',1480,435,215,m.luc)+md('a',say(1480,650,'Separate decisions',m.luc,50))+banner(795,130,'lock','Protect this list and set its own expiry',m.lam)), 4);

them('tap', 'Cửa vẫn đóng', [
  'Có danh sách rồi, mình đóng cửa phòng để tập dựng lại bảng.',
  '{1}Đội phục hồi bản cũ ở nơi cô lập, áp dụng lại các quyết định xoá còn hiệu lực rồi tra tài khoản giả.',
  '{2}Mình kiểm thêm {a}phiên còn mở và thư chờ gửi của những tài khoản đã xoá xong.',
  '{3}Cả hai phép kiểm phải chạy thành công và không tìm thấy dòng nào.',
  'Mình còn chờ người phụ trách xác nhận các ngoại lệ rồi mới mở cửa nhé.'],
  'Restore in isolation before serving users', (()=>{const S=sodo();return S.nut('s',340,480,'Backup',{loai:'db',w:430,h:275,c:62})+b(1,S.nut('r',940,480,'Isolated copy',{ic:'lock',w:510,h:260,c:58})+S.day('s','r'))+b(2,S.nut('m',1570,480,'Sessions',{ic:'mail',w:445,h:270,c:56,p:'Pending mail',cp:45,mk:'a'})+S.day('r','m'))+b(3,banner(760,145,'ban','Reopen after both checks pass and exceptions are confirmed',m.do))})(), 4);

them('doan2', 'Chỗ trống trên bảng', [
  'Phiên và thư chờ đều đã kiểm xong, riêng chỗ giữ tệp xuất không trả lời.',
  'Bạn ghi không còn dòng nào, ghi chưa biết hay bỏ hẳn nơi ấy khỏi danh sách?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình ghi chưa biết và chưa đóng việc này cho tới khi có bằng chứng.',
  'Ô trống do chưa ai về báo khác hẳn số không do có người đến tận nơi đếm nhé.'],
  'The export service did not respond', cau3(hoiH('cloud'),455,['Zero remaining','Unknown','Remove the destination'],1,'researcher/ngac'), 4);

them('gia', 'Bảng tập cho người mới', [
  'Bây giờ có bạn muốn dùng ảnh chụp bảng để tập cho người mới, hứa sẽ che hết tên.',
  '{1}Nhưng nếu thay tên bằng mã cố định còn nối về được thì mình mới dùng {a}bí danh thôi.',
  '{2}Mình dựng riêng một bảng giả có hai nhóm, mỗi nhóm hai người, rồi thử xem thêm một cột làm lộ bao nhiêu chi tiết.',
  'Mình chỉ làm phép so này trên dữ liệu giả nhé.'],
  'Use fictional rows for the privacy test', board(165,'Stable ID',true)+b(1,md('a',say(475,830,'Pseudonym',m.nau)))+b(2,luoi(1150,300,440,[[2,m.lam],[2,TIM]],{cot:2,n:4})+say(1370,830,'Synthetic groups',m.luc)), 5);

them('nhom', 'Thêm một cột phòng', [
  'Trên bảng giả, {1}nhìn riêng nhãn nhóm thì người nào cũng có một bạn trùng nhãn với mình.',
  '{2}Thêm số phòng vào, mỗi nhóm có một bạn ở phòng một, bạn kia ở phòng hai.',
  '{3}Thế là kích thước nhóm nhỏ nhất từ hai xuống {a}một.',
  'Mình chẳng hề mở lại cột tên, chỉ cần hỏi thêm phòng nào là bốn tổ hợp đã khác nhau hết.'],
  'One room column splits every pair', say(960,265,'Synthetic data only',m.nau)+b(1,phan(180,365,1560,135,[['A · 2',2,m.lam],['B · 2',2,TIM]],{c:56}))+b(2,phan(180,610,1560,135,[['A · R1',1,m.lam],['A · R2',1,m.luc],['B · R1',1,TIM],['B · R2',1,m.nau]],{c:52}))+b(3,md('a',say(960,873,'Smallest group: 2 to 1',m.do,62))), 5);

them('noi', 'So với bảng giả thứ hai', [
  'Mình đem bảng tập so với một bảng đối chiếu cũng hoàn toàn giả trong lab.',
  '{1}Ghép theo nhóm và phòng thì máy đếm bốn cặp khớp.',
  '{2}Nhìn kỹ dữ liệu mẫu, mỗi tổ hợp bên kia chỉ xuất hiện {a}đúng một lần.',
  'Bốn cặp ở đây ứng với bốn dòng khác nhau, còn riêng phép đếm tổng không cho mình biết từng dòng khớp mấy lần.'],
  'Four matches need an extra check', say(400,270,'Sample',m.lam)+say(1510,270,'Fixture',TIM)+['A · R1','A · R2','B · R1','B · R2'].map((s,i)=>say(400,410+i*125,s,m.lam)+say(1510,410+i*125,s,TIM)+b(1,mt(620,410+i*125,1280,410+i*125,'',m.luc))).join('')+b(2,md('a',say(960,925,'One match per row in this fixture',m.luc,50))), 5);

them('k', 'Có bạn giống mình', [
  'Nếu mình đòi mỗi tổ hợp đã chọn có ít nhất hai người thì bảng thêm phòng vừa trượt.',
  '{1}Cách đặt mức tối thiểu như vậy gọi là {a}k ẩn danh, ở đây mình chọn hai.',
  '{2}Ngay cả khi đủ người, nếu cả nhóm cùng có một kết quả riêng tư, biết bạn thuộc nhóm nào vẫn có thể làm lộ kết quả ấy.',
  'Mình phải xem cả nội dung nhóm tiết lộ.'],
  'A group size cannot guarantee privacy', say(960,275,'Synthetic example')+b(1,luoi(180,360,610,[[2,m.lam]],{cot:2,n:2})+md('a',say(485,790,'k = 2',m.lam,74)))+b(2,mt(840,510,1110,510)+bt('eye',1450,495,225,m.do)+say(1450,790,'Same private result',m.do,49)), 5);

them('thu', 'Bảng tập tách khỏi quầy', [
  'Lúc này người mới vẫn cần tập đúng tình huống gây lỗi, chẳng hạn phòng chỉ được đặt vào vài ngày đặc biệt.',
  '{1}Mình tạo dữ liệu có đúng những ngày và phòng hay gặp lỗi cho môi trường thử.',
  '{2}Rồi mình chặn cả đường gửi thư lẫn đường thanh toán {a}thật.',
  'Đã cất công làm bảng giả thì đừng để bàn điện thoại chăm chỉ gọi khách thật nhé.'],
  'Keep test data away from real services', tt([['Fixtures','calendar'],['Staging','flask-conical'],['Live','cloud',m.do]],[[1,2,'Dates and rooms',1],[2,3,'Real mail',2,{rot:true,m:m.do,mk:'a'}],[2,3,'Real payments',2,{rot:true,m:m.do}]]), 6);

them('cty', 'Ai về báo rồi', [
  'Trở lại bảng thật ở công ty, mỗi nơi nhận việc xoá có người phụ trách và hàng chờ riêng.',
  '{1}Mình lưu xác nhận từng nơi, kiểm lần xuất tiếp theo và thử lại an toàn những việc còn thiếu.',
  '{2}Khi báo cáo, bên cạnh số đã xong mình ghi cả số quá hạn và {a}yêu cầu dở lâu nhất.',
  'Bạn đang chờ ấy sẽ chẳng vui hơn khi biết mọi người khác đều xong rồi.'],
  'Track outstanding work per destination', (()=>{const S=sodo();return S.nut('j',330,540,'Deletion',{ic:'trash',w:425,h:255,c:62})+b(1,S.nut('a',975,370,'Exports',{ic:'file-text',w:435,h:225,c:56})+S.nut('b',975,735,'Provider',{ic:'mail',w:435,h:225,c:56})+S.day('j','a')+S.day('j','b'))+b(2,S.nut('r',1580,540,'Oldest open',{ic:'timer',w:465,h:280,c:56,p:'Overdue count',cp:45,m:m.do,mk:'a'})+S.day('a','r')+S.day('b','r'))})(), 7);

them('kexau', 'Đừng đưa cả giẻ lau', [
  'Nhưng trước khi giao việc lau bảng, mình còn phải kiểm người xin xoá.',
  '{1}Nếu ai cũng có thể chỉ vào một tên và yêu cầu lau đi, người khác có thể mất cả lịch sử.',
  '{2}Mình xác minh yêu cầu, chuyển các ngoại lệ cho người có trách nhiệm xem xét và giới hạn tài khoản được {a}xoá hàng loạt.',
  'Lúc ghi nhận kết quả thì ghi số lượng, tránh chép lại nội dung vừa xoá.'],
  'Who can erase a whole board?', board(155,'History',true)+b(1,bt('eraser',980,500,158,m.do))+b(2,bt('shield-check',1490,440,200,m.luc)+md('a',say(1490,645,'Limit bulk deletion',m.luc,50))+banner(790,145,'check','Verify the request and record counts only',m.lam)), 7);

them('pv', 'Đề nghị sửa ảnh cũ', [
  '“Em xoá được một dòng trong mọi bản lưu không?”',
  '{1}Em kiểm bản nào không cho sửa và cần giữ bao lâu. Rồi em giới hạn người được mở những bản ấy.',
  'Em sẽ {a}áp dụng lại quyết định xoá trước khi cho khách dùng bản phục hồi.',
  '{2}Nếu chỉ nói em sửa được trong lab, mình quên mất bức ảnh thật có thể bị khoá rồi.'],
  '“Can you edit every backup?”', pvH('archive','Reapply before reopening','“I edited the lab table”',{c:52}), 8);

them('bt', 'Thử bỏ phòng', [
  'Bạn chạy lab và so bốn số đếm trước với sau khi dọn nhé.',
  'Sau đó bỏ phòng khỏi phép nối hai bảng giả rồi đếm số cặp có thể khớp, để riêng số dòng chỉ khớp một lần.',
  'Cuối cùng, lập danh sách kiểm cho tài khoản thử còn thư chờ và ảnh cũ, ghi rõ khi nào cho phép gửi thư trở lại.'],
  'Count pairs separately from unique matches', viec('Stay with synthetic data',['Compare the four counts','Join by group alone and count pairs','Decide when mail may resume'],'coder/viet'), 8);

them('tom', 'Lau bảng xong chưa', [
  'Trước lúc rời phòng, nhớ {1}tìm cả danh sách đã mang đi và {2}giữ mỗi bản đúng hạn theo mục đích.',
  '{3}Viết lại bảng từ ảnh thì áp dụng lại quyết định xoá, còn {4}bảng tập dùng dữ liệu giả và kiểm cả tổ hợp.',
  'Làm bài kiểm tra chương này xong, sang chương sau bạn thử chọn xem giữa bao nhiêu lỗi phần mềm, lỗi nào cần vá trước nhé.'],
  'What survives an eraser?', tom4([['search','Trace','Pending work',m.lam,m.nenLam],['clock','Retain','By purpose',m.cam,m.nenCam],['archive','Restore','Reapply first',m.luc,m.nenLuc],['users','Privacy','Check groups',m.do,m.nenDo]],'coder/mung','Which patch first?').replaceAll('font-size="38"','font-size="44"'), 8);
