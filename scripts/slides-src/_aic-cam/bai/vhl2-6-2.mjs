import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 6.2 — Chép lại công thức trước nét gạch. Số lấy từ: goc/vhl-6-2.vi.txt, ví dụ đồng hồ, lab PITR và tốc độ lưu.
export const meta={so:'6.2',slug:'06-02-pitr',web:'vhl-6-2-pitr',ten:'Bản sao lưu nền, lưu trữ WAL liên tục và phục hồi về một thời điểm, làm thật',en:'Base backups, continuous WAL archiving and point-in-time recovery, for real',icon:'📖',moc:'Dừng trước lệnh xoá',sau:'6.3 · Kiến trúc phục hồi thảm hoạ',chuong:CH[6],
bar:[['book-open','Recipe'],['clock','Target'],['archive','Archive'],['flask-conical','Lab'],['search','Evidence'],['gauge','Backlog'],['lock','Permissions'],['flag','Your turn']],
hoi:['Tại sao phải tìm mã hai?','Mã một đã nằm trong bản nền.','Mã hai cho thấy đã phát lại qua một thay đổi sau bản nền.'],lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','dung']]};
const caption=(x,y,t,col=m.xam,c=56)=>T(x,y,t,{m:col,c,giua:true});
const sheet=(x,y,t,ic,col)=>hop(x,y,365,355,{v:col,n:'#fffdf8',day:7})+bt(ic,x+182,y+122,145,col)+caption(x+182,y+265,t,col,52);
const row=(x,y,id,col)=>hop(x,y,175,140,{v:col,day:7})+caption(x+87,y+70,id,col,82);

them('on', 'Cả hai cuốn cùng trắng', [
  'Chín giờ mười, bạn phụ bếp lật sổ công thức tìm món sáng thì thấy cả trang bị gạch sạch.',
  'Bạn chạy sang bàn bên mượn cuốn người ta vẫn chép theo, mở ra thấy nét gạch còn thẳng hơn bên mình.',
  'May mà trong ngăn kéo vẫn còn bản chép cũ và tập giấy ghi từng lần sửa.',
  'Mình sẽ dùng cách ấy để cứu lịch đặt phòng vừa bị xoá nhầm.'],
  bia('Before the\nlast edit','Point-in-time recovery in PostgreSQL',bt('book-open',1440,365,250,m.nau)+nv('researcher/lo',1440,945,400)));

them('gach', 'Chép trung thành', [
  'Bên bàn kia có nhiệm vụ thấy sửa gì thì chép nấy, đâu có ai dặn nhìn mặt người gạch xem có giật mình không.',
  '{1}Ở LabFlow, bạn kỹ thuật định dọn lượt thử nhưng lại xoá hết các dòng trong bảng đặt phòng thật.',
  '{2}Lệnh hợp lệ nên máy giữ bản sao cũng {a}áp dụng thay đổi ấy.',
  'Đổi sang đọc bên đó, bạn vẫn thấy lịch trống.'],
  'A replica follows a valid delete', (()=>{const S=sodo();return S.nut('p',400,505,'Primary',{loai:'db',w:510,h:335,c:68})+S.nut('r',1520,505,'Replica',{loai:'replica',w:510,h:335,c:68})+b(1,caption(400,805,'Rows deleted',m.do,64))+b(2,S.day('p','r',{t:'Replay delete',c:53,m:m.do,mk:'a'})+caption(1520,805,'Empty too',m.do,64)+S.luong('copy',['p','r'],{bat:2,m:m.do}));})(), 1);

them('sua', 'Tập giấy ghi sửa đổi', [
  'Ta thử chép lại trên một cuốn sạch, bắt đầu từ bản cũ trong ngăn kéo.',
  '{1}Tờ đầu bảo thêm gừng, mình thêm gừng, {2}tờ sau bảo gạch cả món thì mình dừng ngay trước đó.',
  '{3}Với cơ sở dữ liệu, cuốn ban đầu là bản sao các tệp của cả cụm, gọi là {a}bản sao lưu nền vật lý.',
  'Chỉ mở cuốn ấy thôi thì món sáng vẫn thiếu gừng.'],
  'Start with a copy and replay the edits in order', sheet(140,310,'Old copy','book-open',m.lam)+b(1,mt(535,490,750,490)+sheet(778,310,'Add ginger','plus',m.luc))+b(2,bt('pause',1280,490,130,m.nau)+sheet(1410,310,'Delete','trash-2',m.do))+b(3,md('a',caption(322,820,'Base backup',m.lam,58))+caption(960,820,'Keep this edit',m.luc)+caption(1592,820,'Stop here',m.do)), 1);

them('dung', 'Đặt ngón tay vào mốc', [
  'Những chỉ dẫn để làm lại thay đổi nằm trong nhật ký ghi trước, mình gọi tắt là WAL.',
  '{1}Từ bản nền đủ sớm, máy lần lượt làm theo nhật ký đến {a}mốc mình chọn.',
  'Cách phục hồi về một thời điểm như thế gọi là PITR.',
  '{2}Nếu ngay bản nền đã chứa lệnh xoá thì bạn không thể đi lùi bằng cách đọc tiếp, dù đọc chậm từng chữ.'],
  'Recovery moves forward from an earlier base', truc(240,545,1450,[[.04,'Base',m.lam],[.54,'Target',m.luc],[.76,'Delete',m.do],[.97,'Late base',m.nau]],{c:50})+bt('archive',298,385,160,m.lam)+b(1,mt(410,385,1018,385,'Replay WAL',m.luc,{dy:-75,c:58})+md('a',bt('pause',1023,760,145,m.luc)))+b(2,bt('archive',1647,385,160,m.do)+caption(1465,850,'Too late to rewind',m.do,54)), 2);

them('doan1', 'Giờ phát hiện', [
  'Hỗ trợ báo lịch trống lúc chín giờ mười, còn nhật ký ghi giờ xác nhận lệnh xoá là chín giờ bảy phút hai mươi giây.',
  'Bạn chọn giờ hỗ trợ gọi, ngay sau khi xoá hay một mốc đã kiểm ngay trước khi xoá?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn mốc đã kiểm trước khi xoá, vì cả lúc hỗ trợ gọi lẫn ngay sau giao dịch thì nét gạch đã nằm trên giấy.'],
  'Support called at 09:10. Which time would you use?', cau3(hoiH('clock'),460,['When support called','Just after the delete','A verified point before it'],2,'translator/nghi'), 2);

them('moc', 'Khe giữa hai giao dịch', [
  'Mình đối chiếu nhật ký ứng dụng với lịch sử cơ sở dữ liệu, kiểm xem hai đồng hồ có khớp không.',
  '{1}Trong ví dụ này, cùng phút ấy, lượt đặt tốt đã xác nhận ở giây mười lăm và lệnh xoá ở giây hai mươi.',
  '{2}Chọn {a}giây mười tám thì giữ được lượt đặt mà chưa xoá.',
  'Nếu đồng hồ lệch thì mình phải xác minh lại trước khi chọn.'],
  'Choose a target between two known commits', caption(960,285,'Same clock · 09:07',m.nau,66)+truc(310,595,1300,[],{c:48})+b(1,bt('calendar-check',310,445,164,m.luc)+bt('trash-2',1610,445,164,m.do)+caption(310,700,'09:07:15',m.luc,64)+caption(1610,700,'09:07:20',m.do,64))+b(2,bt('bookmark',1090,445,165,m.lam)+md('a',caption(1090,700,'09:07:18',m.lam,64))+caption(960,870,'Booking kept · delete excluded',m.luc,58)), 2);

them('luu', 'Từng tập đã khép', [
  'Chọn được mốc rồi, mình phải tìm đủ giấy để đi đến đó.',
  '{1}Nhật ký được chia thành từng phần gọi là đoạn, giống như mình đóng những tờ sửa công thức thành từng tập.',
  '{2}Khi bật lưu trữ liên tục, PostgreSQL gọi lệnh lưu cho từng đoạn {a}đã hoàn tất.',
  'Tập còn đang viết dù nằm ngay trước mặt bạn cũng chưa chắc đã có ở kho.'],
  'Archive each completed WAL segment', caption(960,275,'WAL on the primary',m.lam,60)+b(1,lo(140,370,490,160,4,4,m.luc)+lo(715,370,490,160,4,4,m.luc)+lo(1290,370,490,160,4,2,m.nau)+caption(1535,655,'Still open',m.nau))+b(2,mt(385,550,385,715,'',m.luc)+mt(960,550,960,715,'',m.luc)+o2(145,745,1060,165,'Completed segments in archive','',m.luc,{mk:'a',c:52})), 3);

them('thu', 'Đã cất nhưng mất lời đáp', [
  'Có lúc kho cất xong một tập rồi mà lời báo đã nhận lại thất lạc trên đường về.',
  '{1}Máy gửi thử lại và thấy tên tệp ấy đã có sẵn, nghe có vẻ xong việc rồi nhỉ?',
  '{2}Tệp rỗng cũng có tên đẹp như ai, nên mình phải kiểm {a}nội dung trùng khớp hoàn toàn và tệp đã nằm an toàn ở đích.',
  'Nếu chưa chắc thì báo lỗi để thử lại.'],
  'A retry needs more than a matching file name', tt([['Primary','database',m.lam],['Archive','archive',m.nau]],[[1,2,'Store segment',0],[2,1,'Reply lost',0,{rot:true,m:m.do}],[1,2,'Retry: name exists',1],[1,2,'Compare all contents',2,{mk:'a'}],[2,1,'Confirm safe storage',2,{tra:true}]],{c:50}), 3);

them('dut', 'Thiếu một tập', [
  'Ngay cả khi lần gửi mới nhất đã thành công, mình vẫn có thể thiếu một phần công thức.',
  '{1}Kho báo tập cuối đã tới, nhưng một tập giữa đường có thể đã bị xoá từ lâu.',
  '{2}Bạn không biết trong đó dặn thêm gừng hay bỏ gừng, nên {a}không được nhảy qua.',
  'Mình kiểm đủ dãy từ bản nền đến đích rồi phát lại thử ở máy riêng.'],
  'A recent file cannot fill an earlier gap', truc(235,670,1450,[[.04,'Base'],[.96,'Target']],{c:50})+bt('archive',293,455,180,m.lam)+bt('files',630,455,160,TIM)+b(1,bt('files',1290,455,160,TIM)+bt('flag',1627,455,160,m.luc)+bt('file-x',960,455,180,m.do))+b(2,mt(290,300,850,300,'Replay',m.lam,{dy:-55,c:46})+md('a',caption(960,855,'Missing segment · replay stops',m.do,66))), 3);

them('lab', 'Cố ý xoá sạch', [
  'Để thử cả dãy, trong lab mình cho máy chính nhận lượt đặt đầu tiên rồi {1}lấy bản nền.',
  '{2}Đợi sao lưu xong mới thêm lượt thứ hai và đọc ngay giờ trên chính cơ sở dữ liệu làm mốc đích.',
  '{3}Đến đây mình làm việc thường phải hỏi đi hỏi lại xem có chắc không, đó là xoá mọi dòng trong bảng đặt phòng.',
  'Mình đếm lại trên máy chính thì thấy bảng {a}chẳng còn dòng nào.'],
  'The lab records a target after booking 2', row(180,410,'1',m.lam)+truc(240,650,1440,[[.02,'Insert'],[.29,'Base'],[.5,'Insert'],[.72,'Target'],[.96,'Delete']],{c:50})+b(1,bt('archive',658,480,180,m.lam))+b(2,row(873,410,'2',m.luc)+bt('clock',1277,480,170,m.nau))+b(3,bt('trash-2',1622,480,175,m.do)+md('a',caption(960,865,'after_delete = 0',m.do,72))), 4);

them('chot', 'Cất cả lệnh xoá', [
  'Mình còn cố tình đợi kho nhận cả đoạn chứa lệnh xoá, nghe hơi ngược phải không?',
  '{1}Trong lab, mình yêu cầu máy chuyển sang đoạn mới để đoạn vừa viết khép lại và được gửi đi.',
  '{2}Rồi mình kiểm tệp trong kho có dữ liệu và tên đoạn khớp với {a}thông tin lưu trữ trên máy chính.',
  'Lát nữa mình muốn biết lịch còn là nhờ dừng đúng mốc hay chỉ vì lệnh xoá chưa kịp tới.'],
  'The archive must contain the delete in this test', tt([['Lab','flask-conical',TIM],['Primary','database',m.lam],['Archive','archive',m.nau]],[[1,2,'pg_switch_wal()',1],[2,3,'Closed segment',1],[1,3,'Check file size',2],[3,1,'Nonempty',2,{tra:true}],[1,2,'Check last archived name',2],[2,1,'Name matches',2,{tra:true,mk:'a'}]],{c:46}), 4);

them('khoi', 'Mở bản nền riêng', [
  'Đoạn cần thử đã tới kho, mình dừng máy chính trong lab rồi làm việc trên bản nền ở thư mục riêng.',
  '{1}Mình chỉ cho bản này cách lấy từng đoạn từ kho, đặt giờ đích vừa ghi và chọn cho phép ghi khi tới đích.',
  '{2}Cuối cùng tạo {a}tệp báo hiệu phục hồi rồi mới khởi động bản ấy.',
  'Trong lúc kiểm mình giữ nó cách ly với người dùng.'],
  'Tell the copy where to read and where to stop', (()=>{const S=sodo();return S.nut('a',340,455,'Archive',{loai:'store',w:405,h:230,c:54})+S.nut('r',1480,455,'Isolated copy',{loai:'db',w:575,h:270,c:58})+b(1,S.day('a','r',{t:'restore_command',c:48,m:m.lam})+caption(960,690,'recovery_target_time   ·   recovery_target_action = promote',m.lam,49))+b(2,md('a',caption(960,855,'recovery.signal  →  start',m.luc,72)));})(), 4);

them('doan2', 'Chứng cứ trên bàn', [
  'Máy vừa khởi động, bạn cần chứng minh đã đi xa hơn bản nền mà vẫn giữ được lượt đặt trước khi xoá.',
  'Bạn chọn thấy riêng mã một, thấy cả mã một và hai hay chỉ cần thấy máy nhận kết nối?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Phải tìm cả hai mã, vì mã một có sẵn từ đầu, còn lịch trống thì máy vẫn nhận kết nối được.'],
  'Which result shows replay went beyond the base?', cau3(hoiH('search'),460,['Only ID 1','Both IDs 1 and 2','A successful connection'],1,'buddy/ngac'), 5);

them('hai', 'Mã hai là gừng', [
  'Đây là kết quả thật của lab, bạn nhìn hai cuốn sổ đặt cạnh nhau nhé.',
  '{1}Bản nền có mã một, còn khi kết thúc phục hồi thì truy vấn trả về cả mã một lẫn {a}mã hai.',
  '{2}Mã hai chính là phần gừng mình thêm sau khi chép sổ, vẫn còn nguyên dù kho giữ cả nét gạch.',
  'Bản phục hồi đã cho ghi tiếp và từ đây có lịch sử mới riêng.'],
  'Booking 2 proves the log contributed data', caption(425,310,'Base backup',m.lam,62)+caption(1440,310,'Recovered',m.luc,62)+row(338,450,'1',m.lam)+b(1,mt(635,520,1150,520,'Replay',m.luc,{c:56,dy:-75})+row(1240,450,'1',m.lam)+md('a',row(1465,450,'2',m.luc)))+b(2,caption(960,790,'restored = 1,2',m.luc,74)+caption(960,905,'New writes follow a new timeline',TIM,48)), 5);

them('sau', 'Còn việc sau đó', [
  'Nhưng cuốn sổ còn nhiều món khác, trong lúc mình tìm lại món sáng có người vừa sửa món trưa.',
  '{1}Khi quay cả cụm về giờ cũ thì những thay đổi tốt sau mốc ấy cũng không có trong bản phục hồi.',
  '{2}Nếu chỉ hỏng một bảng, mình giữ bản gốc, so từng dòng ở cụm riêng rồi {a}kiểm xung đột trước khi chép những dòng cần cứu về.',
  'Món trưa không có lỗi gì cả.'],
  'A cluster rewind can discard unrelated work', truc(235,465,1450,[[.08,'Target'],[.42,'Delete',m.do],[.87,'Good work',m.luc]],{c:50})+bt('bookmark',351,335,140,m.lam)+bt('trash-2',844,335,140,m.do)+b(1,bt('calendar-check',1496,335,150,m.luc)+caption(960,660,'Later bookings stay on the original',m.nau,56))+b(2,banner(750,170,'search','Compare rows and check conflicts first',m.luc,{mk:'a',c:60})), 5);

them('ton', 'Tập giấy chất dần', [
  'Quay lại hệ thống thật nhé, chuyện gì xảy ra nếu máy chính viết nhanh hơn kho nhận?',
  '{1}Ví dụ mỗi giây máy sinh hai mươi mebibyte nhật ký, {2}kho chuyển được mười lăm thì mỗi giây tồn thêm năm.',
  '{3}Mười phút có sáu trăm giây, nhân năm thành {a}ba nghìn mebibyte còn nằm trên máy chính.',
  'Nếu hết chỗ thì lượt đặt tiếp theo cũng gặp nguy.'],
  'A 5 MiB/s shortfall adds up to 3,000 MiB', bieudo([['Generated',20,'20 MiB/s',m.lam],['Shipped',15,'15 MiB/s',m.luc]],{y:225,cao:440,w:930,c:56})+b(3,md('a',caption(960,815,'(20 − 15) × 600 = 3,000 MiB',m.do,75))), 6);

them('cty', 'Kho im vì sao', [
  'Bạn trực ở công ty thấy giờ lưu cuối đứng yên thì hỏi ngay có tập nào đang chờ không.',
  '{1}Máy vắng có khi còn chưa viết hết tập, nên mình tạo một mốc kiểm trong buổi thử riêng.',
  '{2}Nếu tệp chờ cứ tăng, mình xem lỗi lưu gần nhất, tuổi tệp chờ lâu nhất và {a}đĩa còn trống bao nhiêu.',
  'Cả nhóm còn đưa bản sao ra ngoài vùng có thể mất rồi thử lấy lại từ nơi phục hồi.'],
  'An old archive time needs a second clue', bt('clock',960,320,160,m.nau)+caption(960,475,'Last archive time unchanged',m.nau,58)+b(1,mt(720,535,480,655,'',m.lam)+caption(470,745,'Quiet server',m.lam,60)+caption(470,855,'Test a known change',m.lam,49))+b(2,mt(1200,535,1440,655,'',m.do)+caption(1450,745,'Queue growing',m.do,58)+md('a',caption(1450,855,'Check errors and disk space',m.do,47))), 6);

them('kexau', 'Một tay xoá cả hai', [
  'Nếu người được sửa sổ cũng có quyền vứt hết giấy trong ngăn kéo thì mình chẳng còn đường nào chép lại.',
  '{1}Kẻ chiếm được tài khoản có cả hai quyền có thể xoá dữ liệu thật rồi xoá luôn lịch sử phục hồi.',
  '{2}Mình giới hạn quyền ghi kho, giao quyền đổi thời hạn lưu cho bên khác.',
  'Rồi mình thử xem {a}tài khoản ứng dụng có bị từ chối khi xoá tệp thử không.'],
  'Keep the app from erasing recovery history', (()=>{const S=sodo();return S.nut('u',350,565,'App account',{loai:'auth',w:455,c:54,h:235})+S.nut('d',1500,380,'Live data',{loai:'db',w:470,h:210,c:56})+S.nut('w',1500,790,'Archive',{loai:'store',w:470,h:215,c:56})+b(1,S.day('u','d',{m:m.do,t:'Delete',c:52}))+b(2,S.day('u','w',{m:m.luc,net:true,t:'Deletion denied',c:46,mk:'a',ten:false})+caption(430,895,'Separate retention rights',m.lam,50));})(), 7);

them('pv', 'Tệp hôm nay còn mới', [
  'Người phỏng vấn hỏi, em dựa vào đâu để nói kho nhật ký dùng được?',
  '{1}Em theo dõi tệp chờ và lỗi lưu, rồi phục hồi thử một khoảng đã biết trên máy riêng.',
  'Em tìm {a}lượt đặt tạo sau bản nền và kiểm xem đã dừng trước lệnh xoá chưa.',
  '{2}Nếu chỉ nói tệp mới nhất vừa tới thì anh vẫn có thể hỏi, còn tập ở giữa đâu rồi em?'],
  '“How do you know the WAL archive works?”', pvH('search','Recover a known later booking','“The latest file arrived”',{c:54}), 8);

them('bt', 'Thêm một lượt nữa', [
  'Bạn mở lab và giải thích vì sao tìm thấy mã một thôi vẫn chưa đủ nhé.',
  'Rồi thêm lượt thứ ba sau lúc đọc giờ đích nhưng trước khi xoá, ghi ra giấy bạn nghĩ sẽ thấy những mã nào rồi chạy thử.',
  'Cuối cùng, với LabFlow, đánh dấu lượt tốt cuối cùng, thao tác sai đầu tiên và bằng chứng cần kiểm trước khi chép về.'],
  'Test both sides of the target', viec('Try a third booking',['Explain why ID 1 is insufficient','Insert ID 3 after the target and test','List evidence needed before copying'],'coder/viet'), 8);

them('tom', 'Giữ lại gừng', [
  'Món sáng đã có gừng rồi, nhờ {1}chọn bản chép đủ sớm và {2}giữ trọn từng tập sửa đổi.',
  'Mình còn phải {3}dừng ở mốc có bằng chứng và {4}so cả những việc tốt đến sau trước khi trả lịch cho sinh viên.',
  'Nhưng nếu cả vùng đặt máy biến mất, mình cần chuẩn bị sẵn những gì ở vùng bên kia để sinh viên đặt được phòng?'
],
  'Keep the edit before the mistake', tom4([['archive','Early base','Before the error',m.lam,m.nenLam],['files','All WAL','No gaps',m.nau,m.nenCam],['clock','Target','Check commits',m.luc,m.nenLuc],['search','Reconcile','Later work',m.do,m.nenDo]],'coder/mung','Next up: regions').replaceAll('font-size="38"','font-size="44"'), 8);
