import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 5.3 — Hàng chờ máy quét ở thư viện. Số lấy từ: goc/vhl-5-3.vi.txt, ví dụ thay bản, khởi động, lab và cấu hình tham khảo.
export const meta={so:'5.3',slug:'05-03-ket-noi',web:'vhl-5-3-ket-noi',ten:'Kết nối ở quy mô lớn: max_connections, chế độ PgBouncer và bão kết nối',en:'Connections at scale: max_connections, PgBouncer modes and connection storms',icon:'🔌',moc:'Ngân sách kết nối',sau:'5.4 · Truy vấn chậm trên production',chuong:CH[5],
 bar:[['scan','Borrow'],['calculator','Budget'],['flask-conical','Lab'],['zap','Storm'],['users','Pooling'],['timer','Wait time'],['shield-check','Limits'],['flag','Your turn']],lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','nho']],
 hoi:['Thêm máy ứng dụng sao lại hết kết nối?','Mỗi tiến trình có thể mở cả nhóm phiên riêng, kể cả lúc chưa có người dùng.','Tính cả lúc hai bản cùng chạy và kiểm số phiên thật khi khởi động.']};
const scanner=(x,y,col)=>hop(x-110,y-55,220,120,{n:'#fff',v:col,day:8,r:20})+'<path d="M'+(x-100)+' '+(y-72)+' l180 -66" stroke="'+col+'" stroke-width="16" stroke-linecap="round"/><circle cx="'+(x+67)+'" cy="'+(y+8)+'" r="13" fill="'+col+'"/>';

them('on', 'Không ai quét mà hết máy', [
  'Sáng nay, đúng giờ thư viện mở cửa, mình ôm tập tài liệu chạy tới thì thủ thư báo hết máy quét.',
  'Nhìn qua cửa kính, mình thấy cả dãy máy nằm im, chẳng có ai đứng cạnh.',
  'Hoá ra mấy lớp đã đăng ký giữ máy từ trước.',
  'Cùng mình tính xem vì sao LabFlow bật thêm máy ứng dụng lại hết chỗ kết nối, rồi tìm cách cho nhiều người dùng chung.'],
  bia('All taken,\nall idle','Connections, pools and sudden storms',scanner(1440,395,m.lam)+nv('researcher/ngac',1440,945,405)));

them('muon', 'Lớp trả máy cho ai', [
  'Ví dụ lớp bạn giữ mấy máy quét, ai cần thì mượn, quét xong lại trả cho lớp.',
  '{1}Mình trả máy rồi mà sinh viên lớp khác vẫn phải chờ vì {a}lớp mình còn giữ quyền dùng máy.',
  '{2}Ứng dụng cũng có một nhóm giữ sẵn các phiên làm việc với cơ sở dữ liệu, gọi là nhóm kết nối.',
  'Xử lý xong một yêu cầu, ứng dụng có thể trả phiên về nhóm để người sau mượn tiếp.'],
  'Returning a session to a pool keeps it open', bt('users',330,445,200,m.lam)+T(330,635,'Class',{c:60})+[1050,1350,1650].map(x=>scanner(x,470,m.nau)).join('')+b(1,mt(865,460,490,460,'Returned',m.lam,{dy:-65,c:52})+md('a',T(1350,645,'Still reserved',{c:62,m:m.nau})))+b(2,banner(765,155,'database','Pool keeps sessions open for reuse',m.luc,{c:60})), 1);

them('doan1', 'Năm phiên rảnh', [
  'Giờ trong nhóm còn đúng năm phiên đang mở, nhưng cả năm đều rảnh.',
  'Bạn đoán cơ sở dữ liệu tính bao nhiêu vào giới hạn, không phiên nào, một vì cùng nhóm hay cả năm?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Cả năm nhé, vì PostgreSQL đếm từng phiên đang mở, dù ứng dụng chẳng có việc nào đang chạy.',
  'Máy quét cũng đâu tự hết đặt chỗ khi mình đi ăn sáng.'],
  'Five open sessions are idle. How many count?', cau3(hoiH('coffee'),460,['None','One pool counts as one','All five'],2,'translator/nghi'), 1);

them('dem', 'Đếm vào lúc thay bản', [
  'Bây giờ thử đếm số máy quét mà các lớp có thể giữ cùng lúc nhé.',
  '{1}Ví dụ LabFlow có sáu máy, mỗi máy bốn tiến trình, mỗi tiến trình mở tối đa tám kết nối.',
  'Nhân lại được một trăm chín mươi hai phiên.',
  '{2}Lúc thay bản, thêm hai máy khi máy cũ còn chạy thì trần của cả nhóm thành {a}hai trăm năm mươi sáu.',
  'Số phiên thực sự mở có thể thấp hơn, nên mình sẽ đo lại.'],
  'Count both versions during a rollout', T(960,270,'Servers × processes × pool size',{c:59})+b(1,doimay(135,355,1130,200,6)+T(1550,480,'6 × 4 × 8 = 192',{c:54,m:m.lam}))+b(2,doimay(135,655,1130,200,8,{moi:[6,7]})+md('a',T(1550,785,'8 × 4 × 8 = 256',{c:54,m:m.luc}))), 2);

them('chia', 'Giữ lối quản trị', [
  'Nhưng cơ sở dữ liệu có giới hạn tổng số kết nối, giống số máy quét trong cả thư viện.',
  '{1}Ví dụ trần là hai trăm bốn mươi, mình chừa hai mươi cho quản trị và phục hồi.',
  '{2}Trừ tiếp ba mươi cho việc nền, còn {a}một trăm chín mươi phiên cho ứng dụng.',
  'Nhìn lại nhé, ngay cả sáu máy ban đầu cũng đã có thể vượt phần này nếu mở hết.'],
  'The app gets only part of max_connections', T(960,305,'max_connections = 240',{c:72})+phan(135,420,1650,200,[['Application   190',190,m.lam,2,'a'],['30',30,m.nau,2],['20',20,m.luc,1]],{c:64})+b(1,T(960,770,'20 for admin and recovery',{c:54,m:m.luc}))+b(2,T(960,880,'30 for background jobs',{c:54,m:m.nau})), 2);

them('nam', 'Năm hay sáu', [
  'Thế tám máy cùng chạy thì mình cho mỗi tiến trình giữ bao nhiêu?',
  '{1}Thử năm nhé, tám nhân bốn rồi nhân năm là một trăm sáu mươi, vẫn nằm trong phần được chia.',
  '{2}Nhích lên sáu thôi đã thành {a}một trăm chín mươi hai, vượt trần riêng của ứng dụng.',
  'Một chỗ xin thêm nghe rất khiêm tốn, cho tới khi tiến trình nào cũng xin như thế.'],
  'One extra slot per process breaks the budget', T(960,285,'8 servers × 4 processes   ·   Budget 190',{c:62})+b(1,muc(190,455,1540,'5 per process',160/200,'160',{c:56,h:100,tran:190/200,m:m.luc}))+b(2,muc(190,745,1540,'6 per process',192/200,'192',{c:56,h:100,tran:190/200,m:m.do,mk:'a'})), 2);

them('lab', 'Thu nhỏ thư viện', [
  'Để tận mắt thấy lúc hết chỗ, bài lab hạ trần xuống còn mười hai, dành ba chỗ cho quản trị cao nhất.',
  '{1}Mình dùng công cụ tạo tải tên là pgbench để thử chín chỗ còn lại, từng nhóm một, các phiên trong nhóm cùng mở.',
  '{2}Nhóm một, sáu rồi chín khách đều vào được, còn {a}lần thử mười khách bị từ chối.',
  'Nhớ kiểm đúng lỗi hết kết nối nhé, gõ sai lệnh cũng báo lỗi đấy.'],
  'Nine ordinary clients fit in this lab', T(960,280,'12 slots   ·   3 reserved',{c:64})+b(1,luoi(195,360,630,[[9,m.lam],[3,m.nau]],{cot:4,n:12})+T(500,920,'9 ordinary slots',{c:52,m:m.lam}))+b(2,T(1320,470,'1, 6, 9   accepted',{c:68,m:m.luc})+md('a',T(1320,705,'10   rejected',{c:74,m:m.do}))), 3);

them('sau', 'Đọc đúng kết quả', [
  'Có một chi tiết trong bài thử rất dễ nhìn lướt qua.',
  '{1}Nhóm trước đã rời đi rồi mới đến nhóm sau, và {2}tài khoản quản trị đăng nhập được {a}sau các lượt thử đó.',
  'Muốn biết quản trị vào được ngay lúc chín chỗ thường đang đầy, mình phải giữ chúng mở trong lúc kiểm.',
  'Kết quả vừa xem cũng chưa nói lên chín sinh viên đặt phòng thật nhanh đến đâu.'],
  'The admin check runs after the client tests', truc(180,625,1540,[],{c:48})+b(1,[1,6,9,10].map((v,i)=>{let x=265+i*320;return tron(v===10?'x':'check',x,430,86,v===10?m.do:m.luc)+T(x,735,v+(v===1?' client':' clients'),{c:49});}).join(''))+b(2,bt('shield-check',1600,430,180,m.lam)+md('a',T(1600,735,'Admin OK',{c:52,m:m.lam}))), 3);

them('dong', 'Ba hồi chuông cùng lúc', [
  'Trở lại thư viện, chuông vừa reo thì mọi lớp cùng đến nhận máy, dù chưa ai cần quét trang nào.',
  '{1}Sau sự cố mạng hoặc khi thay bản, các tiến trình cũng có thể cùng mở phiên như vậy, gây ra {a}bão kết nối.',
  '{2}Lấy ví dụ khác, một trăm hai mươi tiến trình, mỗi tiến trình mở năm phiên ngay khi bật.',
  'Nếu cùng khởi động trong một giây thì có tới sáu trăm lượt xin nối trong giây đó.'],
  'Opening every pool at once creates a storm', (()=>{const S=sodo();return S.nut('p',1560,485,'Database',{loai:'db',w:490,h:335,c:64})+b(1,[290,490,690].map((y,i)=>S.nut('a'+i,345,y,'Pool',{loai:'app',w:360,h:155,c:48})+S.day('a'+i,'p',{o2:(i-1)*85,m:m.do})).join('')+md('a',T(990,255,'Connection storm',{c:56,m:m.do})))+b(2,T(960,895,'120 × 5 = 600 attempts in 1 s',{c:65}));})(), 4);

them('doan2', 'Chia giờ mở máy', [
  'Bây giờ rải giờ khởi động trong mười giây, lớp nào cũng nhận đủ và vẫn giữ nguyên số máy đã đăng ký.',
  'Điều gì thay đổi, số phiên còn mở sau cùng giảm, nhịp xin nối bớt dồn hay trần cơ sở dữ liệu tăng lên?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỉ bớt dồn thôi, vì dời giờ nhận máy chẳng làm ai trả lại máy, mà thư viện cũng đâu mua thêm chiếc nào.'],
  'Spread startup over ten seconds. What changes?', cau3(hoiH('timer'),460,['Fewer sessions at the end','Less of a rush','A higher database limit'],1,'reviewer/nghi'), 4);

them('rai', 'Đỉnh và tổng', [
  'Lấy sáu trăm chia mười thì trung bình mỗi giây có sáu mươi lượt xin nối.',
  '{1}So với dồn cả sáu trăm vào một giây, máy có thêm thời gian tiếp nhận từng nhóm.',
  '{2}Nhưng nếu mở thành công và giữ hết thì cuối cùng vẫn phải đủ chỗ cho {a}sáu trăm phiên.',
  'Muốn bớt số giữ sẵn lúc vắng, mình còn phải hạ mức tối thiểu của từng nhóm.'],
  'Same 600 attempts, different arrival rates', bieudo([['All at once',600,'600/s',m.do],['Spread evenly',60,'60/s',m.luc]],{tu:1,c:56,y:230,cao:465,w:920}).replaceAll('data-b="2"','data-b="1"')+b(2,banner(735,165,'database','All connect and stay open? Both end at 600 sessions',m.lam,{c:62,mk:'a'})), 4);

them('gom', 'Thủ thư điều máy', [
  'Có cách nào để cả lớp không phải giữ máy từ sáng đến chiều không?',
  '{1}Thư viện cử một thủ thư đứng giữa, bạn nào cần mới được giao máy, xong việc thì người khác dùng tiếp.',
  '{2}Trong hệ thống, bộ gom làm việc đó tên là {a}PgBouncer, đứng giữa ứng dụng và cơ sở dữ liệu.',
  'Số khách nối tới bộ gom và số phiên nó mở phía sau là hai con số khác nhau.'],
  'PgBouncer separates clients from server sessions', (()=>{const S=sodo();return S.nut('a',330,490,'Clients',{loai:'user',w:395,h:270,c:63})+S.nut('d',1580,490,'Database',{loai:'db',w:450,h:315,c:63})+b(1,bt('users',960,280,130,m.cam))+b(2,S.nut('b',960,490,'PgBouncer',{loai:'lb',w:480,h:220,c:58,mk:'a'})+S.day('a','b')+S.day('b','d')+T(480,805,'Client connections',{c:60,m:m.nau})+T(1410,805,'Server sessions',{c:60,m:m.luc}));})(), 5);

them('chedo', 'Mượn tới khi ra về', [
  'Thủ thư hỏi mình muốn mượn tới khi ra về hay chỉ tới khi quét xong một tập tài liệu.',
  '{1}Nếu chọn cách đầu, mình quét xong tập này rồi đi tìm tập khác, máy vẫn dành cho mình.',
  '{2}Bộ gom gọi cách đó là chế độ session, khách giữ nguyên một phiên phía sau {a}cho đến khi ngắt kết nối.',
  'Tiện cho mình, nhưng bạn đang xếp hàng chỉ biết đứng nhìn chiếc máy nghỉ giải lao.'],
  'Session mode keeps the same server session',
  tt([['Client A','user',m.lam],['Server session','database',m.nau]],[[1,2,'Connect',0,{}],[1,2,'First transaction',1,{}],['ghi',2,'Still reserved for A',1,{m:m.nau}],[1,2,'Next transaction',2,{}],[1,2,'Disconnect',2,{mk:'a',m:m.luc}]],{c:48,bw:520}), 5);

them('tra', 'Xong một tập là trả', [
  'Giờ đổi cách mượn nhé, quét xong một tập thì nhường máy cho bạn kế tiếp.',
  '{1}Bên trên là cách cũ, một người giữ máy suốt buổi.',
  '{2}Bên dưới là chế độ transaction, hết giao dịch là trả phiên cho nhóm, {a}khách khác có thể mượn ngay.',
  'Mình vẫn đang ở trong thư viện, chỉ có chiếc máy quét là đã sang tay bạn khác rồi.'],
  'Transaction mode releases the session at commit',
  truc(260,825,1420,[[.03,'Connect'],[.5,'Commit'],[.96,'Disconnect']],{c:49})+b(1,T(960,275,'Session mode',{c:58,m:m.lam})+phan(260,325,1420,135,[['Client A',1,m.lam]],{c:56}))+b(2,T(960,565,'Transaction mode',{c:58,m:m.luc})+phan(260,610,1420,135,[['Client A',1,m.lam],['Client B',1,m.luc,0,'a']],{c:56})), 5);

them('nho', 'Tờ giấy để quên', [
  'Nếu để quên tờ ghi chú cạnh máy quét rồi quay lại tìm, chưa chắc mình được dùng đúng máy đó.',
  '{1}Tương tự, giao dịch sau có thể nhận phiên khác nên đừng trông chờ {a}bảng tạm hay thiết lập của phiên trước còn ở đó.',
  '{2}Khi công việc cần giữ trạng thái ấy, mình cân nhắc giữ nguyên phiên, dù chia sẻ được ít hơn.',
  'Nhớ thử cả câu lệnh chuẩn bị sẵn với đúng thư viện và phiên bản bộ gom nhé.'],
  'A later transaction may get another session', tt([['Client','user',m.nau],['Session A','database',m.lam],['Session B','database',m.luc]],[[1,2,'First transaction',0,{}],['ghi',2,'Temporary table',1,{mk:'a'}],[2,1,'Commit',1,{tra:1}],[1,3,'Next transaction',2,{}],['ghi',3,'Different session',2,{m:m.nau}]],{c:46}), 5);

them('cap', 'Đếm cả hai phía', [
  'Bài chữ có ví dụ một cơ sở dữ liệu với một người dùng. Phần này mình chỉ tính thử, chưa chạy trong lab.',
  '{1}Bộ gom nhận tối đa ba trăm khách, còn mỗi cặp cơ sở dữ liệu và người dùng có thể dùng tối đa hai mươi phiên.',
  '{2}Giờ giả sử có ba cặp cùng hoạt động, vậy một bộ gom có thể cần sáu mươi phiên.',
  '{3}Hai bộ gom như thế thì có thể lên tới {a}một trăm hai mươi phiên.',
  'Còn phải cộng riêng những việc đi thẳng vào cơ sở dữ liệu.'],
  'A pool limit applies to each database and user pair', T(960,290,'Example only   ·   Start with one database and one user',{c:55})+b(1,T(960,425,'300 clients per pooler',{c:62,m:m.nau}))+b(2,phan(190,510,1540,155,[['20',20,m.lam],['20',20,TIM],['20',20,m.luc]],{c:66})+T(960,755,'Suppose 3 pairs are active   ·   3 × 20 = 60 sessions',{c:52}))+b(3,md('a',T(960,890,'2 poolers × 60 = 120 sessions',{c:64,m:m.lam}))), 5);

them('giu', 'Đợi thư mà giữ máy', [
  'Một bạn quét xong rồi đứng cạnh máy đợi thư gửi đi, thế thì cả hàng vẫn cứ đợi theo.',
  '{1}Mình đo từ lúc xin mượn đến lúc có phiên, rồi {2}đo riêng từ lúc nhận tới lúc trả.',
  'Nếu được, mình kết thúc giao dịch rồi {a}trả kết nối đã mượn trước khi gọi bên thanh toán.',
  'Với chế độ session, khách còn nối tới bộ gom thì vẫn giữ phiên phía sau.',
  'Sau đó dùng mã đã lưu bền để tiếp tục công việc.'],
  'Measure the wait and the time spent holding a session', truc(260,615,1390,[[0,'Request'],[.36,'Borrow'],[1,'Return']],{c:52})+b(1,o2(260,325,490,175,'Wait','',m.cam,{c:67}))+b(2,o2(765,325,885,175,'Hold','',m.lam,{c:67})+banner(770,155,'phone','If safe, finish the transaction and return the connection',m.luc,{mk:'a',c:60})), 6);

them('cty', 'Có nên dùng bộ gom', [
  'Ở công ty, trước khi thêm bộ gom, nhóm phụ trách đặt phòng có thể thử cùng một thao tác theo cả hai đường.',
  '{1}Bạn trực ghi số phiên mở và thời gian chờ trước câu lệnh đầu tiên.',
  '{2}Khi hàng chờ dài ra, đối chiếu khách chờ bên bộ gom với phiên bận trong cơ sở dữ liệu.',
  '{3}Nếu ít phiên hơn mà sinh viên vẫn lỡ hạn đăng ký, {a}mình chưa thể bảo cách mới tốt hơn.'],
  'Compare the same booking with and without pooling', hang([['timer','Both paths','Open sessions and wait time',m.lam],['search','SHOW POOLS','Check pg_stat_activity too',m.nau],['calendar-check','Booking decision','Still on time?',m.luc,'a']],{tu:1,c:55,cp:50}), 6);

them('kexau', 'Một người giữ cả dãy', [
  'Hàng chờ ấy còn có thể dài ra vì một tài khoản cố ý gửi nhiều yêu cầu chạy lâu.',
  '{1}Giống một người giữ cả dãy máy quét, họ chiếm hết phần dùng chung của người khác.',
  '{2}Mình giới hạn công việc theo tài khoản, đặt hạn đợi mượn và chỉ cho bên được phép nối tới bộ gom.',
  '{3}Riêng {a}đường quản trị phải giữ lại và thử để chắc vai ứng dụng không thể chiếm chỗ ấy.'],
  'Keep one account from tying up the pool', bt('user',315,420,165,m.do)+b(1,mt(460,420,725,420,'',m.do)+[900,1190,1480,1750].map(x=>scanner(x-40,455,m.do)).join(''))+b(2,T(960,705,'Limit work per account and cap the wait',{c:63,m:m.nau}))+b(3,md('a',T(960,875,'Protect and test admin access',{c:64,m:m.luc}))), 7);

them('pv', 'Phỏng vấn', [
  'Anh vừa thêm máy để phục vụ được nhiều bạn hơn, sao bây giờ máy mới lại không đăng nhập được?',
  '{1}Vì mỗi tiến trình mang theo một nhóm kết nối, em sẽ tính lúc {a}cả hai bản còn chạy và kiểm số phiên thật khi bật máy.',
  'Em cũng xem thời gian giữ phiên và thời gian đợi khoá.',
  '{2}Nếu chỉ đáp em nâng trần ngay thì mất điểm, vì có thể thêm người tranh đúng một dòng.'],
  '“Why did adding app servers break logins?”', pvH('calculator','Count both versions at startup','“Raise the limit now”',{c:56}), 8);

them('bt', 'Thử lại với trần mới', [
  'Đến lượt bạn đổi trần trong lab lên mười ba, giữ ba chỗ riêng rồi đoán xem nhóm mười khách vào được không.',
  'Sau đó trả trần về mười hai, dành riêng bốn chỗ và thêm lượt thử tám khách, nhớ ghi nhóm nào gặp đúng lỗi giới hạn.',
  'Cuối cùng tính cho LabFlow cả lúc thay bản lẫn khởi động lại, đo đỉnh số phiên và lần đợi mượn lâu nhất.'],
  'Predict the first rejected group', viec('Change the lab limits',['13 slots, 3 reserved: try 10 clients','12 slots, 4 reserved: try 8 clients','Measure peak sessions and longest wait'],'coder/viet'), 8);

them('tom', 'Máy còn bận vì ai', [
  'Lần sau nhìn dãy máy quét nằm im, mình sẽ hỏi ai đang giữ máy.',
  '{1}Phiên rảnh vẫn tính vào trần, nên {2}chia phần cho cả bản cũ và mới khi thay bản.',
  '{3}Rải giờ mở giúp bớt dồn, còn {4}chọn lúc trả phiên phải xem việc sau có cần đúng phiên cũ không.',
  'Nếu một yêu cầu giữ phiên lâu bất thường, làm sao biết câu truy vấn nào đang chậm?'],
  'How to share a limited pool', tom4([['pause','Idle counts','Open is open',m.nau,m.nenCam],['calculator','Budget','Both versions',m.lam,m.nenLam],['timer','Stagger','Lower peaks',m.cam,m.nenCam],['users','Release','Check state',m.luc,m.nenLuc]],'coder/mung','Next: slow queries').replaceAll('font-size="38"','font-size="44"'));
