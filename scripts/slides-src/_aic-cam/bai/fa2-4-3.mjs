import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 4.3 — Sổ ghép cây và những lần lật trang. Số lấy từ: goc/fa-4-3.vi.txt, mục 1–5 và bài thực hành.
export const meta={so:'4.3',slug:'04-03-quan-he',web:'fa-4-3-quan-he',ten:'Quan hệ dữ liệu và truy vấn',en:'Relationships and queries',icon:'🌿',moc:'Sổ ghép cây',sau:'4.4 · Migration với Alembic',chuong:CH[4],
 bar:[['leaf','Graft records'],['link','Links'],['calculator','Query count'],['list','Load together'],['book-open','One transaction'],['ban','Errors'],['eye','Public fields'],['flag','Practice']],lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','khoa']],
 hoi:['Đọc một thuộc tính có cần hỏi cơ sở dữ liệu không?','Có thể, nếu dữ liệu liên quan chưa được tải.','Đếm câu hỏi cho cả trang rồi chọn cách tải theo từng quan hệ.']};
const canhCay=(x,y,color)=>'<path d="M'+x+' '+y+' q-30 -115 0 -220 l80 -95 M'+x+' '+(y-218)+' l-95 -70" fill="none" stroke="'+m.nau+'" stroke-width="20" stroke-linecap="round"/>'+bt('leaf',x+100,y-340,105,color)+bt('leaf',x-115,y-300,100,color);
const trangSo=(x,y,t,rows,color)=>hop(x,y,555,130+rows.length*100,{v:color,n:'#fffcf3',day:7})+bt('book-open',x+65,y+64,78,color)+T(x+125,y+82,t,{c:52,a:'start',m:color})+rows.map((s,i)=>'<path d="M'+(x+28)+' '+(y+120+i*100)+' h500" stroke="#e3c9ae" stroke-width="4"/>'+T(x+277,y+189+i*100,s,{c:46})).join('');
const codeBox=s=>s.replace('font-size="40"','font-size="44"');
them('on','Ngón tay đánh dấu',[
 'Người ghi sổ ở vườn ươm chìa cuốn sổ cho mình, hai tay kẹp đầy những trang giấy.',
 '“Giữ hộ mình trang cây mẹ để mình tìm cành ghép mới nhất với, hết ngón tay rồi!”',
 'Mình vừa buông tay để chỉ một dòng thì cả hai lại phải tìm từ đầu.',
 'Với trang tra đơn, mình sẽ đếm từng lần tra cứu rồi tìm cách lấy đủ lịch sử mà đỡ phải lật sổ.'],
 bia('Hold this\npage!', 'Relationships and queries',bt('book-open',1440,353,245,m.nau)+nv('reviewer/doc',1440,945,415)));
them('so','Hai phần của sổ',[
 'Phần đầu cuốn sổ có một dòng cho mỗi cây mẹ, còn phần sau cứ ghép thêm cành là ghi thêm một dòng.',
 '{1}Trên dòng của cành, bạn chép mã cây mẹ để sau này tìm về đúng cây.',
 '{2}Vậy cùng một mã có thể xuất hiện ở {a}nhiều dòng bên phần cành ghép.',
 'Muốn biết cành nào ghép gần đây nhất, bạn gom các dòng cùng mã rồi xem dòng cuối theo thứ tự thời gian.'],
 'Several cuttings can point to one mother plant',canhCay(315,730,m.luc)+T(315,835,'Plant A',{c:60,m:m.luc})+trangSo(605,355,'Plants',['A','B'],m.lam)+b(1,trangSo(1250,355,'Cuttings',['A   ·   first','A   ·   next','B   ·   first'],m.nau))+b(2,md('a',T(1430,913,'Two entries for A',{c:53,m:m.nau}))),1);
them('khoa','Mã phải có thật',[
 'Bây giờ mỗi cây mẹ ứng với một đơn hàng, mỗi cành ghép ứng với một sự kiện trên đường đi của đơn.',
 'Bạn ghi mã đơn bên cạnh sự kiện, giống như chép mã cây mẹ vào phần sau của sổ.',
 '{1}Luật buộc mã ấy phải có thật bên bảng đơn gọi là {a}khoá ngoài.',
 '{2}Ngay cả khi một chương trình khác ghi vào, cơ sở dữ liệu vẫn chặn sự kiện trỏ tới đơn không tồn tại.'],
 'A foreign key requires a matching parcel',(()=>{const S=sodo();return S.nut('e',400,470,'Events',{loai:'db',p:'parcel',w:495,h:315,c:62,cp:51})+S.nut('p',1515,470,'Parcels',{loai:'db',p:'code',w:495,h:315,c:62,cp:51,m:m.lam})+b(1,S.day('e','p',{t:'Foreign key',c:52,mk:'a'}))+b(2,banner(750,160,'ban','SM-9999 has no matching parcel',m.do))})(),2);
them('noi','Lần theo dòng',[
 'Có mã đơn rồi, mình muốn từ trang của đơn lật sang các trang liên quan cho nhanh.',
 '{1}Trong Python, mình khai một lối đi từ đối tượng đơn đến cửa hàng gửi, một lối nữa tới danh sách sự kiện.',
 '{2}Cách nối này gọi là {a}relationship, giúp mình viết ngắn hơn mà không thêm cột hay đặt thêm luật cho bảng.',
 'Chỉ có điều, nhìn thấy lối sang trang bên chưa chắc mình đã có nội dung trang ấy.'],
 'A relationship lets Python follow the link',(()=>{const S=sodo();return S.nut('p',415,555,'Parcel',{ic:'package',w:490,h:285,c:65,m:m.lam})+b(1,S.nut('s',1460,365,'One shop',{ic:'store',w:570,h:230,c:56,m:m.luc})+S.nut('e',1460,760,'Many events',{ic:'list',w:570,h:230,c:56,m:m.nau,n:3})+S.day('p','s',{t:'shop',c:47,o1:-60})+S.day('p','e',{t:'events',c:47,o1:60}))+b(2,md('a',T(480,864,'relationship',{c:61,m:m.lam})))})(),2);
them('dem','Nghe lúc lật trang',[
 'Muốn biết mình đã lật bao nhiêu lần, mình nhờ bạn bên cạnh đánh một dấu mỗi khi nghe tiếng giấy.',
 'Trong lab, mình dùng phiên đồng bộ và gắn bộ đếm vào chỗ chuẩn bị gửi lệnh tới cơ sở dữ liệu.',
 '{1}Mỗi lần sắp gửi, mình {a}ghi lại câu lệnh, rồi đếm xem danh sách ấy dài bao nhiêu.',
 '{2}Vừa lấy xong danh sách một trăm hai mươi đơn, bộ đếm mới ghi nhận đúng một câu hỏi.'],
 'Measure the SQL sent while building the page',codeBox(term(105,265,1280,440,'Query counter',m.lam,['def counting(engine):','    seen = []','    …',{b:1,s:'        «v#a:seen.append(statement)»'}]))+bt('list',1610,465,205,m.nau)+b(2,T(960,875,'after the list:    1',{c:70,m:m.luc,mono:true})),3);
them('doan1','Tra cành cuối',[
 'Vẫn giữ bộ đếm ấy, mình lần lượt lấy sự kiện cuối trong lịch sử của từng đơn, chưa hỏi tên cửa hàng.',
 'Bạn đoán tổng số câu hỏi đang là một, hai hay một trăm hai mươi mốt?',
 'Dừng video và đoán nhé.|2.6',
 '{1}Trong lab là một trăm hai mươi mốt, vì danh sách ban đầu mới có đơn hàng.',
 'Chạm tới lịch sử của đơn nào thì chương trình lại đi hỏi riêng cho đơn ấy.'],
 'After reading each last event, what is the count?',cau3(hoiH('book-open'),455,['1 query','2 queries','121 queries'],2,'buddy/nghi'),3);
them('luoi','Dòng ngắn đắt giá',[
 'Đây là chỗ mình cứ phải nhờ bạn giữ trang, dù nhìn trên màn hình chỉ thấy một vòng lặp ngắn.',
 '{1}Đợi đến lúc mình đọc mới đi lấy phần liên quan gọi là {a}tải lười.',
 '{2}Mình chỉ dùng sự kiện cuối, nhưng mỗi lần như thế lại lấy cả danh sách sự kiện của đơn đó.',
 'Một câu ban đầu cộng thêm một câu cho mỗi đơn, người ta hay gọi kiểu này là N cộng một.'],
 'One list query plus one per parcel is N + 1',codeBox(term(110,240,1350,375,'Lazy loading',m.nau,['    for parcel in parcels:',{b:1,s:'        last = «v#a:parcel.events»[-1].kind'}]))+bt('repeat',1640,423,202,m.nau)+b(2,T(960,754,'1 + 120 = 121 queries',{c:74,m:m.do})+T(960,894,'Full history for each parcel',{c:53})),3);
them('xa','Sáu giây ở đâu',[
 'Khi ứng dụng và cơ sở dữ liệu ở cùng máy, mỗi lượt hỏi có thể nhanh đến mức mình chẳng để ý.',
 '{1}Bây giờ thử tính nếu một lượt đi và về mất năm mươi phần nghìn giây.',
 '{2}Mình nhân năm mươi với một trăm hai mươi mốt lượt nối tiếp, rồi {3}{a}chia cho một nghìn để đổi sang giây.',
 'Chỉ riêng thời gian đi về đã hơn sáu giây, đủ để khách tự hỏi mình bấm nút tra đơn chưa nhỉ.'],
 'Network delay adds up across sequential queries',tinh([['Assumption','1 round trip','50 ms',m.lam],['All trips','121 × 50 ms','6,050 ms',m.nau],['Wait','6,050 / 1,000','6.05 s',m.do,'a']],{c:53}),3);
them('nho','Cùng cửa hàng',[
 'Vậy nếu giờ mở thêm trang cửa hàng gửi cho từng đơn thì mình lại mất thêm từng ấy lượt à?',
 '{1}Trong bộ dữ liệu này, nhiều đơn cùng xuất phát từ một nơi, tất cả chỉ có mười cửa hàng.',
 '{2}Phiên làm việc còn giữ những cửa hàng đã đọc nên lần này chỉ thêm {a}mười câu hỏi, tổng cộng một trăm ba mươi mốt.',
 'Cuối cùng mình cũng có một ngón tay được nghỉ.'],
 'The session reuses shops it already knows',T(960,296,'120 parcels',{c:64})+b(1,lo(155,390,1610,155,10,10,m.lam)+T(960,638,'10 distinct shops   ·   131 queries in total',{c:55,m:m.lam}))+b(2,phan(120,730,1680,165,[['121 so far',121,m.nau],['+10',10,m.lam,0,'a']])),4);
them('gom','Lật theo nhóm',[
 'Để bạn giữ sổ được rảnh cả hai tay, mình ghi sẵn danh sách mã cây cần xem rồi mới lật sang phần cành ghép.',
 '{1}Với các đơn hàng, mình cũng báo trước cần lấy lịch sử của cả nhóm mã trong danh sách.',
 '{2}Cách gom mã rồi hỏi thêm một lượt cho nhóm này tên là {a}selectinload.',
 'Nhận các sự kiện về, chương trình ghép lại theo mã nên mình vẫn xem riêng được hành trình từng đơn.'],
 'Collect parcel codes and load events in a batch',tt([['App','code'],['Database','database',m.luc]],[[1,2,'List parcels',1],[2,1,'Parcel codes',1,{tra:1}],[1,2,'selectinload: events by code',2,{mk:'a'}],[2,1,'Events for the group',2,{tra:1,m:m.luc}]],{c:44}),4);
them('ghep','Ghi kèm một tên',[
 'Còn tên cửa hàng thì mỗi đơn chỉ cần một, mình có thể lấy kèm ngay khi hỏi danh sách đơn.',
 '{1}Cách nối thêm dữ liệu vào cùng câu hỏi như thế gọi là {a}joinedload.',
 '{2}Nếu nối luôn cả cành ghép vào từng dòng cây mẹ thì cứ thêm một cành mình lại phải chép lại thông tin cây.',
 'Đơn có nhiều sự kiện cũng vậy, bớt được một lần hỏi nhưng có thể phải mang về nhiều dữ liệu lặp.'],
 'Joining a collection repeats the parent row',trangSo(140,315,'One shop',['Parcel A  ·  Shop X'],m.lam)+b(1,md('a',T(420,750,'joinedload',{c:60,m:m.lam})))+b(2,trangSo(1110,315,'Two events',['Parcel A  ·  Event 1','Parcel A  ·  Event 2'],m.nau)+T(1385,810,'Parcel A twice',{c:55,m:m.nau})),4);
them('hai','Đo lại cùng trang',[
 'Mình kết hợp hai cách rồi đếm lại từ đầu, lần này trang có đủ cả tên cửa hàng lẫn sự kiện mới nhất.',
 '{1}Câu đầu lấy đơn kèm cửa hàng, {2}câu tiếp lấy lịch sử cho nhóm mã vừa tìm được.',
 '{3}Với một trăm hai mươi đơn trong lab, tổng cộng chỉ còn {a}hai câu hỏi thay cho một trăm ba mươi mốt.',
 'Lúc đếm một trăm hai mươi mốt, mình chưa lấy tên cửa hàng.','Nếu phải chia mã thành nhiều nhóm thì số lượt lấy lịch sử cũng tăng theo.'],
 'Same page with shops and events, fewer queries',T(960,280,'120 parcels in the lab',{c:57})+b(1,phan(125,370,1670,150,[['1  ·  Parcels and shops',1,m.lam],['2  ·  Events',1,m.luc,2]]))+b(3,bieudo([['Lazy',131,'131 queries',m.nau],['Planned',2,'2 queries',m.luc,'a']],{tu:0,y:580,cao:350,x:480,w:885,c:51})),4);
them('doan2','Một cành ghi sai',[
 'Ban đầu, cả đơn và lịch sử đều ghi đang trên xe.','Mình đổi trạng thái thành đã hoàn rồi chốt ngay, sau đó mới thêm sự kiện với mã tài xế không tồn tại.',
 'Sau khi ghi thất bại, đơn và lịch sử cùng báo đã hoàn, cùng báo trên xe hay mỗi nơi một kiểu?',
 'Dừng video và đoán nhé.|2.6',
 '{1}Mỗi nơi một kiểu, vì khoá ngoài chặn dòng sự kiện sai nhưng trạng thái đơn đã được chốt riêng từ trước.'],
 'The status was committed first. What survives?',cau3(hoiH('book-open'),455,['Both say returned','Both say on truck','The two records disagree'],2,'cuongmini/nghi'),5);
them('lech','Hai nửa cuốn sổ',[
 'Bạn mở hai phần sổ của cùng một cây mà bên này ghi đã ghép, bên kia lại chẳng có dòng nào về cành mới.',
 'Trong lab, mình đổi trạng thái đơn rồi {1}chốt ngay tại dòng màu vàng.',
 '{2}Đến khi thêm sự kiện, mã người ghi bị từ chối nên {a}lịch sử vẫn kết thúc ở lúc đơn đang trên xe.',
 'Chỉ xem trạng thái thôi thì mình đã tưởng xong việc và đi tìm xe khác rồi.'],
 'A premature commit leaves a split history',codeBox(term(100,230,1330,425,'Status changed to returned',m.nau,['    …',{b:1,s:'    «v:db.commit()»'},'    …',{b:2,s:'    db.commit()'}]))+bt('book-open',1640,435,200,m.nau)+b(2,phan(120,740,1680,160,[['Status: returned',1,m.nau],['History: on_truck',1,m.do,0,'a']])),5);
them('mot','Cùng được cùng mất',[
 'Mình làm lại từ dữ liệu ban đầu, lần này ghi cả trạng thái lẫn sự kiện rồi mới chốt một lần.',
 '{1}Nhóm thay đổi phải cùng thành công hoặc cùng bị bỏ như vậy gọi là một {a}giao dịch.',
 '{2}Vẫn mã tài xế sai ấy, cả hai phần đều giữ nguyên thông tin đơn đang trên xe.',
 'Giờ người nhập có thể kiểm tra lại mã rồi làm lại mà không phải đoán nửa nào đã ghi xong.'],
 'One transaction keeps both records in step',tt([['Session','book-open'],['Database','database',m.luc]],[[1,2,'Status and event in one transaction',1,{mk:'a'}],['ghi',2,'Unknown driver D99',2,{m:m.do}],[2,1,'Write rejected',2,{tra:1,m:m.do}],['ghi',1,'Both still on_truck',2,{m:m.luc}]],{c:44}),5);
them('loi','Sai mã nào',[
 'Khi bị từ chối, người nhập cần biết phải dò lại mã đơn hay mã người ghi sự kiện.',
 '{1}Trong ví dụ thêm sự kiện, ứng dụng xem tên luật vừa bị vi phạm để chọn lời nhắn.',
 '{2}Không tìm thấy đơn thì báo thiếu đơn, còn sai mã người ghi thì {a}nhắc người nhập sửa dữ liệu.',
 'Gặp tên luật chưa biết, mình chuyển lỗi cho nhóm điều tra.','Đoán nhầm lại khiến người ta đi tìm một đơn vẫn còn nguyên.'],
 'Match the failed constraint to a useful reply',bang2(['Foreign key','API response'],[['events_parcel_fkey','404   no such parcel',m.nau],['events_by_fkey','422   no such person',m.lam,'a']],{tu:1,c:54,chia:[0.5,0.5]}).replaceAll('font-size="40"','font-size="44"'),6);
them('in','Dòng in vô tình',[
 'Khi tra một đơn, mình muốn ghi tên cửa hàng vào nhật ký để biết vừa xem đơn của ai.',
 'Trong lab có một đường trả thẳng đối tượng đơn hàng, chưa quy định rõ khách được xem những ô nào.',
 '{1}Chỉ cần bật dòng in tên, chương trình đã phải tải {a}thông tin cửa hàng.',
 '{2}Hai lần hỏi cùng một đơn đều báo thành công, nhưng lần sau khách nhận thêm cả địa chỉ thư điện tử.'],
 'Reading the shop for a log can change the reply',tt([['App','code'],['Database','database',m.luc],['Client','user',m.nau]],[[1,2,'First lookup',0],[1,3,'200 OK without shop',0,{tra:1}],[1,2,'Second lookup',1],[1,2,'Read shop for log',1,{mk:'a'}],[2,1,'Shop with email',1,{tra:1}],[1,3,'200 OK with shop.email',2,{tra:1,m:m.do}]]),7);
them('kexau','Chỉ cho xem phần cần',[
 'Ai dò mã đơn và bật tuỳ chọn ghi nhật ký ở đường này có thể thu thập địa chỉ thư của nhiều cửa hàng.',
 '{1}Ở vườn mình chỉ chép những dòng được phép xem, dù lúc tra có mở cả cuốn sổ.',
 '{2}Trong ứng dụng, mình gắn vào đường tra đơn một {a}mẫu trả lời chỉ gồm mã đơn, trạng thái và tên cửa hàng.',
 'Dù người viết nhật ký đã đọc thêm gì, địa chỉ thư vẫn nằm ngoài mẫu ấy.'],
 'Limit the reply to the declared fields',codeBox(term(100,230,1040,690,'Public fields',m.lam,['class Shop(BaseModel):','    …','    name: str',{b:2,s:'class «v#a:ParcelOut»(BaseModel):'},'    …',{b:2,s:'    code: str'},{b:2,s:'    status: str'},{b:2,s:'    shop: Shop'}]))+b(1,bt('eye',1480,302,138,m.luc)+T(1480,429,'response_model',{c:49,m:m.luc}))+b(2,trangSo(1205,485,'Response',['code','status','shop.name'],m.luc)),7);
them('cty','Kiểm cả hai phía',[
 'Khi soát một trang danh sách, nhóm mình có thể giao người viết kiểm cả số lần hỏi lẫn những ô trả ra.',
 '{1}Bên trong, mình để bài thử báo lỗi ngay khi ai đó đọc một quan hệ chưa chuẩn bị sẵn, cách này gọi là {a}raiseload.',
 '{2}Bên ngoài, mình so từng tên trường với mẫu trả lời, kể cả trong phần cửa hàng.',
 'Như vậy thêm một ô ngoài dự kiến cũng làm bài thử báo lỗi, dù khách vẫn nhận mã thành công.'],
 'Test query behaviour and the full field set',hang([['database','raiseload','Unexpected lazy read',m.lam,'a'],['file-check','Check nested keys','Unexpected field',m.luc]],{tu:1,c:55,cp:48}),7);
them('pv','Đếm gì trước',[
 '“Trang danh sách chạy nhanh trên máy em mà khách lại kêu chậm, em xem gì trước?”',
 '{1}Em sẽ {a}đếm số câu hỏi khi tải cả trang, kể cả lúc đọc lịch sử và tên cửa hàng.',
 'Nếu mỗi đơn lại phát sinh một lượt, em thử gom lịch sử theo nhóm mã rồi đo lại cùng trang.',
 '{2}Chỉ nói máy em chạy nhanh thì khách vẫn phải ngồi chờ từng lần em lật sổ.'],
 '“Fast here, slow there. What do you check?”',pvH('list','Count all queries for the page.','“It runs fast here.”'),8);
them('bt','Một chuyến giao',[
 'Bạn thử làm danh sách đơn đang trên xe của một tài xế, xếp theo mã và kèm tên cửa hàng cùng sự kiện cuối.',
 'Với năm đơn của chuyến trong lab, bạn gắn bộ đếm xem có giữ được trong ba câu hỏi không.',
 'Bạn ghi nhận giao xong một đơn cùng sự kiện tương ứng.','Rồi mở lại danh sách xem còn mấy đơn và thử báo giao lại chính đơn ấy.'],
 'Check a driver’s run before and after delivery',viec('Follow one driver',['List parcels with shop and last event','Count queries for the five test parcels','Deliver once, reload and try again'],'coder/viet'),8);
them('tom','Khép sổ ghép cây',[
 'Bạn có thể buông tay khỏi cuốn sổ được rồi, {1}mình đã biết lần theo mã và đếm từng lượt tra.',
 '{2}Thông tin đơn lẻ có thể lấy kèm, còn danh sách cành thì gom mã để hỏi chung.',
 '{3}Hai phần sổ cần khớp nhau thì chốt cùng lần, rồi {4}chỉ chép ra những ô được phép xem.',
 'Giờ mỗi đơn cần thêm ô ghi quận.','Làm sao dùng Alembic để thêm cột ấy mà vẫn giữ nguyên tên người nhận?'],
 'Keep related records consistent',tom4([['link','Follow keys','Count queries',m.lam,m.nenLam],['list','Plan reads','Join or batch',m.luc,m.nenLuc],['book-open','Commit once','All or nothing',m.nau,m.nenCam],['eye','Public fields','Filter output',m.cam,m.nenCam]],'coder/mung','Next: Alembic').replaceAll('font-size="38"','font-size="44"'),8);
