import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 12.5 — Cả lớp chờ ảnh từ đài thiên văn. Số lấy từ: goc/vhl-12-5.vi.txt
export const meta = {so:"12.5",slug:"12-05-discord-ticketmaster",web:"vhl-12-5-discord-ticketmaster",
 ten:"Discord chuyển kho tin nhắn làm ĐÚNG, và đỉnh tải của Ticketmaster 2022",
 en:"Discord’s message-store migration done right, and Ticketmaster’s 2022 peak",chuong:CH[12],
 icon:'🔭',moc:'Gom lượt đọc và kiểm kho mới',sau:'13.1 · Chuẩn bị ngày mở đăng ký',
 bar:[['telescope','Observatory'],['database','Busy partition'],['users','Shared work'],['flask-conical','Lab'],['copy','Migration'],['ticket','Ticketmaster'],['shield-check','Access'],['flag','Practice']],lienKet:[],
 hoi:['Cùng kênh thì gom hết được không?','Có thể khác trang hoặc khác quyền xem.','Chỉ chia sẻ việc đang chạy khi kết quả được phép trả giống nhau.']};
const chu=(x,y,s,mau=m.xam,c=58)=>T(x,y,s,{c,m:mau,giua:true});
const troi=(x,y,ic,t)=>hop(x,y,540,325,{n:'#1e304e',r:30})+[[75,70],[410,95],[135,145],[452,245],[327,57],[50,227]].map(([a,d])=>'<circle cx="'+(x+a)+'" cy="'+(y+d)+'" r="5" fill="white"/>').join('')+bt(ic,x+270,y+146,160,m.vang)+chu(x+270,y+270,t,'#fff',48);

them('on','Một trăm người ngước nhìn',[
  'Tám giờ tối, bạn phụ trách đài thiên văn của trường vừa bật màn hình thì cả lớp cùng xin xem ảnh.',
  'Trong ví dụ này, chín mươi bạn muốn xem Mặt Trăng, mười bạn còn lại muốn xem một hành tinh.',
  'Bạn có cần mở kho ảnh một trăm lần không?',
  'Mình cùng xem Discord giảm việc lặp khi chuyển kho tin nhắn rồi thử xem cách ấy giúp gì lúc đông người đặt chỗ.'],
  bia('One sky,\nmany viewers','Discord and Ticketmaster · Handling a rush',bt('telescope',1440,345,245,TIM)+nv('cuongmini/ngac',1440,945,410)));

them('anh','Hai màn hình',[
  'Bạn phụ trách đang lấy ảnh Mặt Trăng thì mình chạy tới xin xem đúng tấm ấy.',
  '{1}Bạn chỉ cần bảo mình đợi cùng các bạn khác rồi cho cả nhóm xem chung khi ảnh hiện lên.',
  '{2}Còn nhóm muốn nhìn hành tinh phải đợi {a}một ảnh khác.',
  'Chứ không lẽ mình phóng lớn một cái hố trên Mặt Trăng rồi bảo cả nhóm cứ xem tạm.'],
  'One fetch can serve viewers of the same image',
  bt('telescope',960,465,236,m.nau)+chu(960,680,'Archive')+b(1,troi(125,335,'moon','Moon')+mt(815,500,687,500)+chu(395,825,'90 viewers',m.lam,65))+b(2,md('a',troi(1255,335,'orbit','Planet'))+mt(1100,500,1230,500)+chu(1525,825,'10 viewers',TIM,65)), 1);

them('nong','Một kênh bận',[
  'Bây giờ đổi ảnh thành tin nhắn của Discord, trước đây được lưu trong Cassandra.',
  '{1}Tin cùng kênh và cùng khoảng thời gian được xếp chung thành một nhóm bản ghi, gọi là phân vùng.',
  '{2}Khi kênh ấy đông, nhiều lượt đọc có thể dồn vào {a}một phân vùng duy nhất.',
  'Những người đọc kênh vắng cũng có thể phải chờ vì dùng chung máy đang bận.'],
  'One busy partition can slow down its neighbours',
  chu(960,285,'Cassandra · Channel and time interval',m.lam)+b(1,[0,1,2].map(i=>lo(195+530*i,620,465,175,5,5,i===1?m.nau:m.lam)).join('')+chu(960,892,'Partitions on a shared machine'))+b(2,md('a',[620,790,960,1130,1300].map(x=>mt(x,375,960+(x-960)*.47,585,'',m.do)).join(''))), 2);

them('tep','Một lần đọc',[
  'Mà một lần mở kho chưa chắc đã nhẹ, vì có khi phải tìm ở nhiều tệp trên ổ mới trả lời được.',
  '{1}Nếu máy chưa kịp gộp những tệp nhỏ lại, mỗi lượt đọc có thể phải làm thêm việc.',
  '{2}Discord chuẩn bị chuyển sang ScyllaDB nhưng cũng sửa cả {a}đường vào kho.',
  'Đổi máy nhanh hơn mà mình cứ xin cùng một ảnh mãi thì vẫn phí.'],
  'A single read can touch several files',
  bt('search',355,485,215,m.lam)+chu(355,700,'One read')+[0,1,2,3].map(i=>bt('file-text',815+i*242,490,172,m.nau)).join('')+mt(505,485,690,485)+b(1,chu(1180,685,'Compaction backlog',m.nau))+b(2,md('a',chu(960,870,'Reduce repeated reads before they reach storage',m.lam,55))), 2);

them('duong','Hẹn nhau ở đâu',[
  'Muốn đợi chung thì trước hết phải gặp nhau ở cùng một chỗ.',
  '{1}Discord đặt dịch vụ dữ liệu giữa nơi tiếp nhận yêu cầu và kho tin nhắn.',
  '{2}Họ dùng mã kênh để đưa các lượt cùng kênh về {a}cùng một tiến trình.',
  'Cách này gọi là băm nhất quán, giúp hạn chế số kênh phải đổi chỗ khi mình thêm hay bớt máy.',
  'Ở đài thiên văn, thêm người trực thì mình cũng chỉ chuyển vài nhóm sang màn hình mới.'],
  'Channel routing brings related reads together',
  (()=>{const S=sodo();return S.nut('a',325,550,'API',{ic:'users',w:365,h:275,c:66})+S.nut('d',1600,550,'Store',{loai:'db',w:420,h:275,c:64})+b(1,S.nut('p',945,550,'Data service',{ic:'cpu',w:520,h:275,c:58})+S.day('p','d'))+b(2,S.day('a','p')+md('a',chu(960,285,'Same channel, same process',m.lam,65))+chu(960,795,'Consistent hashing',TIM,60)+chu(960,897,'Add or remove a server · Limit channel moves',m.xam,50));})(), 3);

them('gom','Người đến sau',[
  'Người đầu tiên hỏi một dòng tin nhắn, dịch vụ liền ghi vào bảng việc đang làm rồi đọc kho.',
  '{1}Người sau cần đúng dòng ấy khi lần đọc còn đang chạy thì đợi chung, cách này gọi là gom yêu cầu trùng.',
  '{2}Khi kho trả về, dịch vụ đưa {a}kết quả cho từng người đang đợi.',
  'Mình đứng cuối nhóm mà vẫn được xem ảnh cùng lúc, chẳng cần nhón chân qua vai ai.'],
  'Later callers join a read in progress',
  tt([['Viewers','users'],['Service','cpu',TIM],['Store','database',m.luc]],[[1,2,'First request',0],[2,3,'Read once',0],[1,2,'Join the wait',1],[3,2,'Result',2,{tra:true}],[2,1,'Reply to each',2,{tra:true,mk:'a'}]],{c:48}), 3);

them('doan1','Cùng kênh khác trang',[
  'Giờ cả lớp có quyền xem như nhau, cùng đọc một kênh trong lúc truy vấn chưa xong.',
  'Chín mươi bạn mở trang đầu, mười bạn mở trang kế, cần ít nhất một, hai hay một trăm truy vấn nếu gom theo trang?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Hai truy vấn vì cùng kênh giúp gặp nhau nhưng hai trang cần hai câu trả lời khác nhau.'],
  'Same channel and permissions, two pages',
  cau3(hoiH('files'),460,['One query','Two queries','A hundred queries'],1,'buddy/nghi'), 3);

them('tinh','Chín mươi tám lượt',[
  'Mỗi chấm trên hình là một bạn, các bạn xem cùng trang thì mình tô cùng màu.',
  '{1}Chín mươi cộng mười là một trăm lượt đọc, ban đầu lượt nào cũng gọi xuống kho.',
  '{2}Giờ trừ đi hai lượt còn phải gọi, mình tránh được chín mươi tám lượt.',
  '{3}Chia số ấy cho một trăm, mức giảm là {a}chín mươi tám phần trăm trong đúng lô này, còn cả ngày thì chưa biết.'],
  'Two overlapping groups save 98 queries',
  luoi(140,248,650,[[90,m.lam],[10,m.nau]])+b(1,chu(1300,340,'90 + 10 = 100 reads',m.lam,62))+b(2,chu(1300,555,'100 − 2 = 98 saved',m.nau,62))+b(3,md('a',chu(1300,775,'98 / 100 = 98%',m.luc,76))), 4);

them('lab','Trả đúng người',[
  'Trong lab, mình cho hàm giả làm kho đợi năm phần nghìn giây để các lượt đọc kịp gặp nhau.',
  '{1}Lần đầu chưa gom, máy thử đếm một trăm lượt gọi.',
  '{2}Lần sau chỉ hai lượt nhưng mình còn kiểm từng câu trả lời xem có đúng trang người ấy hỏi không.',
  'Mỗi lần đều có {a}một trăm câu trả lời đúng. Chứ gửi cho cả lớp mỗi ảnh Mặt Trăng thì cũng nhanh lắm.'],
  'Both lab runs returned the right page every time',
  bieudo([['Separate',100,'100 calls',m.lam],['Shared',2,'2 calls',m.luc]],{x:520,w:890,y:230,cao:510,c:61})+b(2,banner(775,145,'check','100 correct replies per run',m.luc,{mk:'a',c:59})), 4);

them('doan2','Tới muộn',[
  'Giờ cả lớp xem ảnh xong rồi, mình mới tới xin lại trang đầu trong lần chạy có gom.',
  'Tổng số lượt gọi kho vẫn là hai, tăng lên ba hay lại thành một trăm?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tăng lên ba vì bảng chỉ giữ việc đang chạy, xong rồi thì bỏ, nên mình mở một truy vấn mới chứ đâu cần gọi cả lớp quay lại.'],
  'A new request arrives after the batch finishes',
  cau3(hoiH('clock'),460,['Stay at 2','Rise to 3','Jump to 100'],1,'reviewer/ngac'), 4);

them('loi','Chung cả lỗi',[
  'Đợi chung cũng có cái giá của nó, vì nếu lấy ảnh thất bại thì cả nhóm cùng nhận lỗi.',
  '{1}Dù thành công hay thất bại, mình bỏ mục ấy khỏi bảng để lần sau còn thử lại được.',
  '{2}Nếu chỉ một bạn bỏ về sớm, mình huỷ {a}phần chờ của bạn ấy thôi.',
  'Tắt luôn màn hình thì đúng là một người về, cả lớp tan học.'],
  'A failed shared read affects every waiter',
  truc(280,650,1340,[[0,'Read'],[.5,'Remove entry'],[1,'Retry']],{c:53})+bt('users',280,435,210,m.lam)+b(1,bt('x',950,435,185,m.do)+bt('refresh-cw',1620,435,190,m.luc))+b(2,md('a',chu(960,865,'One viewer leaves? Cancel only their wait',m.nau,57))), 4);

them('ghi','Hai kho cùng nhận',[
  'Hiểu cách giảm việc lặp rồi, mình quay lại chuyện chuyển kho của Discord.',
  'Trong ví dụ đài thiên văn, khi chuyển kho ảnh, bạn vẫn chụp thêm ảnh mới mỗi tối.',
  '{1}Với tin nhắn mới, đội ghi vào cả Cassandra lẫn {a}ScyllaDB.',
  '{2}Như vậy trong lúc chép phần lịch sử sang, đội còn phải kiểm xem lượt ghi mới có đến được đích hay không.'],
  'New messages went to both stores',
  (()=>{const S=sodo();return S.nut('m',420,550,'New writes',{ic:'message-circle',w:540,h:280,c:61})+S.nut('c',1420,370,'Cassandra',{loai:'db',w:615,h:245,c:61})+S.day('m','c')+b(1,S.nut('s',1420,780,'ScyllaDB',{loai:'db',w:615,h:245,c:61,mk:'a'})+S.day('m','s'))+b(2,chu(540,865,'Verify new arrivals',m.lam));})(), 5);

them('dai','Đã chép tới đâu',[
  'Với công cụ đầu tiên, đội ước tính sẽ mất ba tháng để chép xong.',
  '{1}Đội đổi cách, chia dữ liệu thành từng dải, chép xong dải nào ghi lại tại máy bằng SQLite để lần sau biết chép tiếp từ đâu.',
  'Đó là {a}mốc tiến độ, giống đánh dấu ngăn ảnh đã chuyển.',
  '{2}Ước tính mới còn chín ngày cho dự án ấy, nhưng dấu đã chuyển chưa chứng minh ảnh bên kia đúng.'],
  'Checkpoints tell the copier where to resume',
  chu(960,285,'First estimate · 3 months',m.nau,66)+b(1,lo(160,400,1600,180,8,5,m.luc)+md('a',chu(960,680,'SQLite checkpoint · Completed ranges',m.lam)))+b(2,chu(960,865,'Revised estimate · 9 days',m.luc,68)), 5);

them('cham','Ngăn cuối',[
  'Có những ngăn ảnh nhìn ngoài gọn gàng mà bên trong đầy giấy ghi tấm nào đã bỏ.',
  '{1}Kho tin nhắn cũng lưu dấu một lần xoá cho tới khi có thể bỏ dữ liệu tương ứng an toàn, gọi là dấu xoá.',
  '{2}Ở Discord, vài dải cuối chứa nhiều dấu ấy đến mức đọc quá hạn chờ.',
  'Đội {a}gộp tệp tại những dải bị ảnh hưởng rồi mới chép xong.'],
  'Tombstones slowed the final ranges',
  chu(960,290,'A slow range · Read timeout',m.do,65)+b(1,Array.from({length:9},(_,i)=>bt(i%4?'trash-2':'file-text',200+i*190,475,135,i%4?m.nau:m.lam)).join(''))+b(2,md('a',mt(955,600,955,725))+chu(960,840,'Compact affected files and finish copying',m.luc,60)), 5);

them('cty','So ảnh rồi mới chuyển',[
  'Để biết ảnh có đúng, mình mở cùng một ảnh từ cả hai kho rồi đặt cạnh nhau.',
  '{1}Discord gửi một phần nhỏ lượt đọc tới cả hai bên để so kết quả. Đội còn thử cụm mới dưới tải thật trước khi chuyển vai chính.',
  '{2}Ở công ty, mình sẽ đề nghị người duyệt xem cả {a}dải chờ lâu nhất và thống nhất khi nào cần dừng chuyển.'],
  'Compare sampled reads before switching over',
  troi(170,290,'moon','Cassandra')+b(1,troi(1210,290,'moon','ScyllaDB')+bt('equal',960,460,185,m.luc)+chu(960,715,'Compare results · Test real load',m.lam))+b(2,md('a',chu(960,870,'Review the oldest unfinished range',m.nau))), 5);

them('ve','Người và vé',[
  'Từ chuyện cùng xem ảnh, mình chuyển sang lúc nhiều người cùng muốn có chỗ.',
  '{1}Theo Ticketmaster, hơn ba triệu rưỡi người đăng ký trước. {2}Hơn hai triệu vé được bán ngày mười lăm tháng mười một năm hai nghìn không trăm hai mươi hai.',
  'Hãng cho biết có chương trình truy cập tự động và lượng truy cập đạt kỷ lục.',
  'Đợt mở bán chung {a}bị huỷ.'],
  'Registrations count people and sales count tickets',
  bt('users',475,385,220,m.lam)+bt('ticket',1430,385,220,m.nau)+b(1,chu(475,600,'Over 3.5 million',m.lam,70)+chu(475,690,'People registered',m.lam,52))+b(2,chu(1430,600,'Over 2 million',m.nau,70)+chu(1430,690,'Tickets sold · 15 Nov 2022',m.nau,50)+md('a',chu(960,875,'General sale cancelled',m.do,65))), 6);

them('donvi','Không chia được',[
  'Mình suýt lấy hai con số đó chia cho nhau rồi tự hỏi đang tính cái gì.',
  '{1}Một bên đếm người, bên kia đếm vé, chẳng bên nào đếm lượt gọi trong từng giây.',
  '{2}Muốn đo phần có thể gom, mình phải biết những lượt nào {a}cần cùng câu trả lời trong lúc truy vấn còn chạy.',
  'Không thể lấy mức giảm trong lớp học áp luôn cho ngày bán vé.'],
  'The totals cannot tell us the request rate',
  bang2(['Known','Unknown'],[['People and tickets','Requests per second',m.nau],['Lab savings','Overlapping reads at sale',m.lam,['a',1]]],{tu:1,c:57,cao:560})+chu(960,868,'Measure overlap in the actual traffic',m.lam), 6);

them('giu','Suất dùng kính',[
  'Ở đài thiên văn, cả lớp có thể xem chung ảnh mà chỉ một bạn được giữ một suất dùng kính.',
  '{1}Trong hệ đặt chỗ của mình, nhiều người có thể cùng xem trang công khai báo còn chỗ.',
  '{2}Khi họ xin giữ chỗ, mỗi lượt cần {a}quyết định riêng xem ai được giữ và còn chỗ không.',
  'Đây là cách mình thiết kế ví dụ, không phải mô tả bên trong Ticketmaster.'],
  'Sharing a view does not reserve a slot',
  tt([['Students','users'],['LabFlow','monitor',m.nau],['Slots','database',m.luc]],[[1,2,'View status',1],[2,1,'Shared view',1,{tra:true}],[1,2,'Request hold',2],[2,3,'Check each hold',2,{mk:'a'}],[3,2,'Decision',2,{tra:true}]],{c:47}), 6);

them('kexau','Ảnh riêng',[
  'Ngay cả lúc chỉ xem ảnh, kẻ xấu có thể xin cùng trang với người được xem ảnh riêng để xem lén ảnh đó.',
  '{1}Mình kiểm quyền trước rồi ghép phạm vi được xem, kênh và vị trí bắt đầu trang thành {a}khoá tìm việc đang chạy.',
  '{2}Nếu có bộ lọc làm đổi kết quả thì thêm cả bộ lọc, đồng thời giới hạn số khoá và số lượt chờ theo tài khoản.'],
  'Permissions belong in the sharing key',
  (()=>{const S=sodo();return S.nut('p',390,550,'Same page',{w:525,h:250,c:57,ic:'file-text'})+b(1,S.nut('a',1420,360,'Public scope',{w:630,h:215,c:60,ic:'users',m:m.lam})+S.nut('b',1420,675,'Private scope',{w:630,h:215,c:60,ic:'lock',m:TIM})+S.day('p','a')+S.day('p','b')+md('a',chu(960,882,'Scope + channel + cursor',m.lam)))+b(2,chu(453,300,'Include filters',m.nau));})(), 7);

them('pv','Phỏng vấn',[
  'Anh đưa em hai lượt cùng kênh, em có gom luôn cho nhanh không?',
  '{1}Em kiểm quyền, trang và bộ lọc, vì nếu hai câu trả lời khác nhau mà đều đúng thì {a}phải để riêng.',
  'Kể cả khi giống nhau, em chỉ dùng chung truy vấn còn đang chạy.',
  '{2}Nói cứ cùng kênh là gom thì có bạn xin xem hành tinh lại được ngắm Mặt Trăng.'],
  '“Is the channel enough to share a read?”',
  pvH('search','Check scope, page and filters','“Same channel is enough”',{c:51}), 8);

them('bt','Một người một ảnh',[
  'Bạn chạy lab rồi so số lần gọi kho trước và sau khi người đến muộn xuất hiện.',
  'Tiếp theo cho mỗi bạn một khoá riêng, đoán rồi đếm cả lượt gọi lẫn số câu trả lời đúng.',
  'Cuối cùng chọn trang có thể xem chung trong LabFlow và thử bằng hai tài khoản khác quyền để kiểm xem thông tin riêng có lọt sang nhau không.'],
  'Test both efficiency and isolation',
  viec('Change what the viewers ask for',['Count calls before and after','Try one key per viewer','Test two permission scopes'],'coder/viet'), 8);

them('tom','Đến ngày mở cửa',[
  'Khi cả lớp ngước nhìn, {1}mình đưa người cùng kênh về một nơi. {2}Mình chỉ gom lượt đang chạy nếu được phép trả cùng kết quả.',
  '{3}Chuyển kho thì so ảnh và thử tải trước, còn {4}giữ suất dùng kính phải xét từng người.',
  'Sang ngày mở đăng ký của LabFlow, mình sẽ hứa phục vụ tới mức nào, theo dõi những gì và chuẩn bị bao nhiêu máy?'],
  'What can the whole class share?',
  tom4([['users','Route','By channel',m.lam,m.nenLam],['eye','Share','Same answer',m.nau,m.nenCam],['copy','Migrate','Compare first',m.luc,m.nenLuc],['ticket','Reserve','One decision each',m.do,m.nenDo]],'coder/mung','Next: Preparation').replaceAll('font-size="38"','font-size="44"'), 8);
