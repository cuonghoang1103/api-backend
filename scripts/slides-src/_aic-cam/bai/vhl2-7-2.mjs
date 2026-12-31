import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 7.2 — Túi nhỏ trong tủ hồ bơi. Số lấy từ: goc/vhl-7-2.vi.txt
export const meta = { so: '7.2', slug: '07-02-ma-hoa', web: 'vhl-7-2-ma-hoa', ten: 'Mã hoá khi truyền và khi lưu: TLS, đĩa, bucket, cột dữ liệu và quản lý khoá', en: 'Encryption in transit and at rest: TLS, disks, buckets, columns and key management', icon: '🔐', moc: 'Lớp bảo vệ đi theo dữ liệu', sau: '7.3 · Kho bí mật và xoay tự động', chuong: CH[7],
  bar: [["archive","Locker"],["send","Transit"],["lock","Field"],["key-round","Keys"],["shield","Checks"],["refresh-cw","Rotation"],["eye","Access"],["flag","Practice"]], lienKet: [],
  hoi: ["Tệp xuất có đi kèm khoá đĩa không?","Bản xuất logic có thể chứa bản rõ.","Muốn giữ kín địa chỉ trong tệp, cân nhắc mã hoá trường trước khi ghi."] };
const txt=(x,y,s,color=m.xam,c=57)=>T(x,y,s,{m:color,c,giua:true});
const locker=(x,t)=>hop(x,245,550,650,{v:m.lam,n:m.nenLam,day:10})+txt(x+275,345,t,m.lam)+[0,1,2].map(i=>hop(x+95+i*130,680,100,16,{n:m.lam,r:6})).join('');
const bag=(x,y)=>'<path d="M'+(x-205)+' '+(y-155)+'h410l38 245q8 70 -65 70h-356q-73 0 -65 -70Z" fill="#fff1de" stroke="'+m.nau+'" stroke-width="10"/>'+hop(x-212,y-175,424,42,{n:m.nau})+bt('lock',x,y-32,135,m.nau)+txt(x,y+95,'Contact',m.nau);

them('on', 'Tờ giấy ngoài tủ', [
  'Sáu giờ chiều, bạn mình ở hồ bơi xin mượn khăn rồi đọc vanh vách số điện thoại trên tờ giấy rơi ra cùng khăn.',
  'Mình vừa khoá tủ cẩn thận lắm mà.',
  'Hoá ra lúc lấy khăn mình mang luôn tờ giấy ra ngoài, còn cái khoá thì vẫn làm việc rất tốt ở trong kia.',
  'Mình cùng xem dữ liệu rời tủ lúc nào để chọn chỗ mã hoá nhé.'],
  bia('Outside\nthe locker','What travels with an export?',bt('lock',1460,338,205,m.lam)+nv('builder/lo',1460,945,440)));

them('dia', 'Khăn mang đi được', [
  'Tờ giấy ấy giống địa chỉ liên hệ trong một lượt đặt phòng của LabFlow.',
  '{1}Nếu ai đó chỉ sao được đĩa đã mã hoá mà không có khoá thì họ gặp dữ liệu khó đọc.',
  '{2}Nhưng cơ sở dữ liệu đang chạy mở được tệp, nên khi bạn nhờ nó xuất bảng, bạn có thể nhận {a}địa chỉ đọc được ngay.',
  'Người ta gọi dạng đọc được ấy là bản rõ.'],
  'Disk encryption stays with the disk', locker(165,'Disk')+b(1,bt('lock',440,540,175,m.lam)+txt(440,810,'Encrypted',m.lam))+b(2,mt(770,565,1180,565,'Export')+bt('file-text',1490,460,255,m.do)+md('a',txt(1490,715,'Plaintext',m.do))), 1);

them('kho', 'Quầy trả đồ', [
  'Đổi từ tủ bạn tự khoá sang quầy giữ đồ thì sao?',
  'Bạn đưa đúng thẻ, quầy lấy khăn ra trả, có ai bê cả tủ về đâu.',
  '{1}Nơi chứa các tệp trên dịch vụ lưu trữ đối tượng gọi là bucket, cũng có thể mã hoá lúc cất.',
  '{2}Khi một tài khoản được phép tải xuống, dịch vụ vẫn có thể trả {a}bản rõ cho tài khoản ấy.'],
  'An authorised download can return plaintext', tt([['Reader','user'],['Storage','cloud',m.cam],['Bucket','archive',m.luc]],[[2,3,'Store encrypted',1],[1,2,'Allowed download',2],[2,1,'Plaintext',2,{tra:true,mk:'a'}]]), 1);

them('chang', 'Chuyển khăn qua quầy', [
  'Giờ đi ngược về lúc bạn gửi đồ qua từng quầy.',
  'Mỗi đoạn có người nhận và mở gói, rồi người ấy tự chọn cách chuyển tiếp.',
  '{1}Trên mạng, cách bảo vệ một kết nối khi truyền gọi là TLS.',
  '{2}Trình duyệt dùng cách ấy đến cổng, nhưng cổng đọc xong lại mở {a}kết nối mới tới ứng dụng.',
  'Đoạn sau có được bảo vệ hay không phải kiểm riêng.'],
  'A protected connection ends at the gateway', (()=>{const S=sodo();return S.nut('u',350,510,'Browser',{w:420,h:250,c:58,ic:'monitor'})+S.nut('g',960,510,'Gateway',{w:415,h:250,c:58,ic:'server'})+S.nut('a',1570,510,'App',{w:400,h:250,c:60,ic:'box'})+b(1,S.day('u','g',{m:m.luc})+txt(660,335,'TLS',m.luc))+b(2,S.day('g','a',{m:m.do})+md('a',txt(1265,335,'TLS?',m.do))+banner(770,145,'eye','The gateway can read the request',m.nau))})(), 2);

them('doan1', 'Đúng quầy chưa', [
  'Cổng đã mã hoá đường tới ứng dụng, nhưng liệu có giao nhầm quầy không?',
  'Bạn thử bằng cách khoá đĩa, đổi tên tệp hay cho ứng dụng trình giấy xác nhận của dịch vụ khác?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn cách cuối, vì tờ giấy ấy, gọi là chứng thư, ghi tên một dịch vụ khác.',
  'Cổng phải từ chối kết nối dù giấy có thật, còn khoá đĩa thì đâu kiểm được tên người nhận.'],
  'Which test checks the identity of the peer?', cau3(hoiH('shield'),455,['Lock the disk','Rename the file','Show another service’s certificate'],2,'researcher/nghi'), 2);

them('tui', 'Túi riêng cho tờ giấy', [
  'Đúng quầy rồi, mình vẫn ngại tờ giấy theo khăn ra ngoài.',
  '{1}Lần này mình khoá riêng tờ giấy trong một chiếc túi nhỏ trước khi gửi.',
  '{2}Cũng vậy, ứng dụng mã hoá riêng cột liên hệ trước khi ghi xuống cơ sở dữ liệu.',
  '{3}Bây giờ, dù bạn xuất nguyên bảng ấy, phần địa chỉ vẫn là {a}bản mã nếu chưa được giải mã ở đâu khác.'],
  'Encrypt the contact before it reaches storage', bt('file-text',285,490,220,m.nau)+b(1,mt(435,510,665,510)+bag(955,510))+b(2,mt(1240,510,1440,510)+bt('database',1620,495,260,m.lam))+b(3,banner(780,145,'lock','Exported contact stays encrypted',m.luc,{mk:'a'})), 3);

them('gia', 'Tìm một đoạn địa chỉ', [
  'Bạn làm báo cáo muốn tìm các địa chỉ có cùng một đoạn chữ thì bắt đầu thấy bất tiện.',
  '{1}Mỗi lần mã hoá có thêm giá trị ngẫu nhiên mới nên tìm chữ như trước rất khó.',
  '{2}Nếu chỉ người gửi thư cần mở túi, mình cho báo cáo dùng {a}mã gửi thư thôi.',
  'Đỡ gọi dịch vụ mở khoá, lại bớt một nơi nhìn thấy địa chỉ.'],
  'Can the report work with a delivery ID?', tt([['Report','file-text'],['Store','database'],['Sender','mail']],[[1,2,'Find part of email',1,{rot:true,m:m.do}],[2,1,'Delivery ID',2,{tra:true,mk:'a'}],[2,3,'Encrypted field',2]]), 3);

them('chia', 'Chìa nào mở túi', [
  'Đến đây bạn hỏi mình cất chìa túi ở đâu thì đúng lúc rồi.',
  '{1}Chìa trực tiếp khoá địa chỉ gọi là khoá dữ liệu, viết tắt là DEK.',
  '{2}Để khỏi bỏ chìa trần ngay cạnh túi, mình dùng một khoá khác mã hoá chính chiếc chìa ấy.',
  'Chiếc thứ hai mình để ở {a}quầy riêng để bọc chìa túi.'],
  'One key protects the address, another the key', bag(1490,530)+b(1,bt('key-round',960,500,200,m.luc)+txt(960,705,'DEK',m.luc)+mt(1095,515,1200,515)+txt(1230,315,'Encrypts',m.luc))+b(2,bt('key-round',360,500,230,TIM)+md('a',txt(360,705,'KEK',TIM))+mt(525,515,815,515)+txt(670,315,'Wraps',TIM)), 4);

them('quay', 'Chìa lớn ở lại quầy', [
  'Khoá ở quầy gọi là khoá bọc, viết tắt là KEK. Quầy ấy chính là dịch vụ quản lý khoá, thường gọi là KMS.',
  '{1}Ứng dụng nhờ quầy bọc chìa túi qua đường truyền được bảo vệ.',
  '{2}Quầy trả lại chìa đã bọc để cất cùng bản mã, còn {a}khoá chính ở lại quầy.',
  '{3}Nhớ ghi kèm cách mã hoá, phiên bản khoá và các giá trị để kiểm tra, kẻo lần sau đứng trước túi mà không biết hỏi quầy mở bằng gì.'],
  'The master key stays at the key service', tt([['App','box'],['KMS','key-round',TIM],['Database','database']],[[1,2,'Wrap DEK over TLS',1],['ghi',2,'KEK stays here',2,{mk:'a'}],[2,1,'Wrapped DEK',2,{tra:true}],[1,3,'Ciphertext + wrapped DEK + metadata',3]]), 4);

them('tem', 'Tem kiểm tra', [
  'Trên miệng túi mình cần một chiếc tem để biết nội dung có bị đổi hay không.',
  '{1}Cách mã hoá trong lab tạo kèm một dấu kiểm như thế, gọi là thẻ xác thực.',
  '{2}Mỗi lần dùng cùng khoá phải chọn một giá trị {a}không lặp lại, gọi là nonce.',
  '{3}Khi mở, dù đã đọc ra được vài chữ, ứng dụng vẫn phải chờ kiểm thẻ xong mới đưa cho người dùng.'],
  'Check the authentication tag before use', bag(460,560)+b(1,txt(1290,320,'AES-256-GCM',m.lam)+txt(1290,460,'Authentication tag',m.nau))+b(2,md('a',txt(1290,610,'Unique nonce per key',TIM)))+b(3,banner(790,140,'shield-check','Verify before releasing plaintext',m.luc)), 4);

them('doan2', 'Túi nguyên tem', [
  'Lúc niêm túi, mình dùng mã lượt đặt bốn mươi hai để máy kiểm tra cùng với nội dung.',
  'Giờ bạn giữ nguyên túi nhưng đưa mã lượt bốn mươi ba khi mở. Máy đọc được, từ chối hay tự sửa số?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Máy từ chối vì mã lúc mở khác mã lúc niêm.',
  'Tem vẫn nguyên đấy, nhưng túi này vốn dành cho lượt đặt khác.'],
  'Sealed for 42. Open with 43?', cau3(hoiH('lock'),455,['Open normally','Reject the record','Fix the number'],1,'translator/ngac'), 5);

them('lab', 'Thử trên bản sao', [
  'Mã lượt đặt và tên trường mà hai bên cùng đưa vào phép kiểm gọi là dữ liệu xác thực bổ sung.',
  '{1}Mình chạy lab với địa chỉ giả, đổi một byte trên bản sao thì máy từ chối mở.',
  '{2}Giữ nguyên nội dung rồi đưa {a}mã lượt khác cũng bị từ chối.',
  'Như vậy mình vừa thử riêng được cả chuyện ai đó sửa giấy lẫn chuyện giao nhầm túi.'],
  'The lab checks both bytes and context', (()=>{const S=sodo();return S.nut('p',420,560,'Booking 42',{ic:'lock',w:510,h:320,c:67})+b(1,S.nut('x',1400,375,'Changed byte',{ic:'x',w:680,h:250,c:62,m:m.do,p:'Rejected',cp:48})+S.day('p','x'))+b(2,S.nut('y',1400,775,'Booking 43',{ic:'x',w:680,h:250,c:62,m:m.do,p:'Rejected',cp:48,mk:'a'})+S.day('p','y'))})(), 5);

them('xoay', 'Đổi chìa quầy', [
  'Bây giờ quầy đổi khoá bọc, có cần gọi mọi người lên bờ để đóng túi lại không?',
  '{1}Mình mở lớp bọc cũ để lấy lại đúng chìa túi, rồi {2}bọc chìa ấy bằng khoá mới.',
  '{3}Trong lab, dùng lớp bọc mới vẫn đọc ra đúng địa chỉ ban đầu.',
  'Mình gọi việc đổi phiên bản khoá ấy là xoay khoá, còn {a}nội dung đã mã hoá vẫn nguyên.'],
  'Rewrap the key and leave the pouch sealed', bag(1495,540)+b(1,o2(155,245,830,160,'Version 1','Wrapped DEK',m.nau,{cp:46})+mt(570,420,570,505)+txt(570,567,'Same DEK',TIM))+b(2,mt(570,625,570,705)+o2(155,725,830,160,'Version 2','Rewrapped DEK',m.luc,{cp:46}))+b(3,md('a',txt(1495,815,'Unchanged',m.luc))), 6);

them('thoigian', 'Khi nào xong', [
  'Túi vẫn nằm yên mà quầy thì bận đấy nhé.',
  '{1}Trong ví dụ có một triệu bản ghi, mỗi giây bọc lại được hai trăm chìa.',
  '{2}Chia ra mất năm nghìn giây, tức {a}tám mươi ba phút hai mươi giây.',
  '{3}Suốt khoảng đó có người mang chìa bọc kiểu cũ tới, có người mang kiểu mới, chưa kể thời gian phải thử lại nếu quầy chậm.'],
  'How long will a million rewraps take?', txt(960,265,'Example · 1,000,000 records')+b(1,txt(960,410,'1,000,000 / 200 per second',m.lam,70))+b(2,phan(130,520,1660,145,[['5,000 seconds',5000,m.lam]])+md('a',txt(960,745,'83 min 20 s',m.nau,66)))+b(3,txt(960,895,'Both versions must open',m.luc)), 6);

them('cty', 'Bên đọc đi trước', [
  'Vì thế ở công ty, {1}nhóm ứng dụng cho bên đọc hiểu cả hai kiểu trước rồi {2}mới đổi bên ghi và bọc lại từng lô.',
  '{3}Người phụ trách phục hồi thử mở bản lưu cũ bằng quyền sẽ có sau khi đổi.',
  'Trước khi cho khoá cũ nghỉ, đội đếm số chìa vẫn bọc kiểu cũ và kiểm {a}các bản cần cứu theo chính sách đã duyệt.'],
  'Readers must understand both versions first', truc(205,560,1490,[],{c:50})+[[1,375,'book-open','Read both',m.lam],[2,940,'pencil','Write new',m.cam],[3,1520,'archive','Restore old',m.luc]].map(([i,x,ic,t,col])=>b(i,tron(ic,x,560,110,col)+txt(x,785,t,col))).join('')+b(3,md('a',txt(960,290,'Check required backups before retirement',m.luc))), 6);

them('dua', 'Đừng đè địa chỉ mới', [
  'Đang đến lượt mình thì bạn vừa sửa địa chỉ, mà quầy vẫn cầm thông tin cũ.',
  '{1}Vì thế lúc ghi lại, chương trình so cả phiên bản khoá lẫn {a}lần sửa bản ghi.',
  '{2}Nếu lần sửa đã khác, mình đọc lại rồi mới quyết định có thử tiếp không.',
  '{3}Còn nếu mất liên lạc với dịch vụ khoá, mình ghi nhận lỗi và giữ nguyên lớp bọc cũ.'],
  'A fresh edit can race with rotation', tt([['Job','refresh-cw'],['Database','database'],['KMS','key-round',TIM]],[[1,2,'Version + revision',1,{mk:'a'}],[2,1,'No match: reread',2,{tra:true}],[1,3,'Service offline',3,{rot:true,m:m.do}],['ghi',1,'Keep old wrap',3]]), 6);

them('kexau', 'Người cầm cả hai quyền', [
  'Còn ai có thể lấy cả túi lẫn chìa đây?',
  '{1}Nếu chương trình làm báo cáo có quyền đọc bảng và mở khoá hàng loạt, kẻ chiếm được nó cũng có thể đọc địa chỉ.',
  '{2}Mình thử bằng vai báo cáo và đòi quầy {a}từ chối mở trường liên hệ.',
  'Dữ liệu cá nhân mã hoá rồi vẫn cần hạn giữ và kiểm quyền, nên nhớ ghi ai dùng khoá nào, kết quả gì, tránh ghi bản rõ.'],
  'Who can actually open the contact?', (()=>{const S=sodo();return S.nut('r',390,570,'Report job',{ic:'file-text',w:490,h:285,c:60})+b(1,S.nut('d',1480,370,'Read table',{ic:'database',w:580,h:235,c:58})+S.day('r','d'))+b(2,S.nut('k',1480,765,'Decrypt denied',{ic:'ban',w:610,h:245,c:56,m:m.do,mk:'a'})+S.day('r','k',{m:m.do}))})(), 7);

them('pv', 'Hỏi về tệp xuất', [
  '“Đĩa đã mã hoá rồi, sao em còn muốn mã hoá riêng cột địa chỉ?”',
  '{1}Em sẽ hỏi {a}ai được lấy tệp xuất. Họ có cần đọc địa chỉ không?',
  'Nếu tệp đi nhiều nơi, em mã hoá địa chỉ trước khi ghi và giữ khoá chính ở dịch vụ riêng.',
  '{2}Nếu em chỉ dựa vào khoá đĩa thì tệp xuất vẫn có thể mang theo địa chỉ đọc được.'],
  '“Why encrypt a column on an encrypted disk?”', pvH('file-text','Who gets a readable export?','“The disk lock travels with it”',{c:54}), 8);

them('bt', 'Tự kiểm ba việc', [
  'Bạn chạy lại lab và chỉ xem phần nào đổi khi quầy thay khoá bọc nhé.',
  'Rồi giữ nguyên bản gốc, đổi một byte trên bản sao thẻ xác thực và quan sát kết quả khi mở.',
  'Cuối cùng, vẽ đường địa chỉ từ trình duyệt đến bản lưu, khoanh nơi có bản rõ và ghi ai sẽ thử phục hồi sau lần đổi khoá.'],
  'Test the pouch and the reader', viec('Work with a dummy contact',['Compare the two wrappers','Change a copy of the tag','Mark plaintext and test recovery'],'coder/viet'), 8);

them('tom', 'Khăn và túi', [
  'Lần sau đi bơi, chắc mình cất tờ giấy trước khi cho mượn khăn.',
  '{1}Kiểm từng đoạn truyền xem có giao đúng người nhận không, rồi {2}xem khoá ở tủ hay đi theo từng trường.',
  '{3}Tách khoá bọc khỏi dữ liệu và {4}thử cứu bản cũ trước khi cho khoá nghỉ.',
  'Nhưng trước khi xin quầy mở khoá, ứng dụng lấy gì để chứng minh mình là ai?'],
  'Which protection travels with the data?', tom4([['send','Transit','Verify peers',m.lam,m.nenLam],['lock','Storage','Disk or field?',m.cam,m.nenCam],['key-round','Wrap','Separate KEK',m.do,m.nenDo],['archive','Recover','Test old data',m.luc,m.nenLuc]],'coder/mung','Who gets a key?').replaceAll('font-size="38"','font-size="44"'), 8);
