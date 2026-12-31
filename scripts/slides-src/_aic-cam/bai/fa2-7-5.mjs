import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 7.5 — Đĩa kẹt ở nhánh rẽ. Số lấy từ: goc/fa-7-5.vi.txt, các thử nghiệm vị trí, phòng và hai tiến trình.
export const meta = {so:'7.5',slug:'07-05-websocket',web:'fa-7-5-websocket',ten:'WebSocket trong FastAPI: truyền hai chiều, quản lý kết nối và khi nào SSE là đủ',en:'WebSockets in FastAPI: two-way streaming, connection management and when SSE is enough',icon:'↔️',moc:'Đĩa kẹt',sau:'7.6 · Lab 7, nối lại luồng',chuong:CH[7],
 bar:[['move-horizontal','Two ways'],['map-pin','Reports'],['users','Room'],['layers','Queues'],['server','Workers'],['shield','Access'],['list','Choose'],['flag','Practice']],
 hoi:['Một khách ngừng lấy đĩa, ai phải chờ?','Nếu một lượt gửi bị kẹt, các lượt sau trong vòng lặp cũng phải chờ.','Dành một hàng chờ có giới hạn cho từng kết nối.'], lienKet:[['Redis','cuongthai.com/courses/redis','chung']]};
const note=(x,y,t,color=m.xam,c=54)=>T(x,y,t,{c,m:color,giua:true});
const roll=(x,y,col=m.luc)=>`<g transform="translate(${x} ${y})"><circle r="72" fill="white" stroke="${col}" stroke-width="8"/><circle r="48" fill="#fffbeb" stroke="#284b40" stroke-width="14"/><rect x="-25" y="-20" width="38" height="38" rx="9" fill="#f28a56"/><circle cx="21" cy="14" r="13" fill="#82af5b"/></g>`;
const rail=(x,y,w)=>hop(x,y-90,w,180,{r:88,n:'#f6f1eb',v:m.nau,day:6});
const stop=(x,y)=>hop(x,y-105,25,210,{r:10,n:m.do});

them('on', 'Đĩa đứng yên', [
  'Cuộn sushi đứng im trên băng chuyền lâu đến mức người bên cạnh quay sang hỏi mình. “Đĩa này của ai mà chờ mãi thế?”',
  'Đĩa ấy của một khách đã rời ghế, nhưng đĩa của cả dãy cũng dừng theo.',
  'Ở phòng điều phối của Sao Mai Express, chỉ một máy ngừng nhận tin cũng có thể gây chuyện tương tự.',
  'Mình sẽ mở đường truyền hai chiều trong FastAPI rồi tìm cách gỡ kẹt cho cả phòng.'],
  bia('One stuck\nplate','WebSockets in FastAPI',rail(1210,355,480)+roll(1320,355)+roll(1485,355,m.cam)+stop(1580,355)+nv('builder/lo',1440,945,422)));

them('doi', 'Hai chiều ở quầy', [
  'Trước khi gỡ kẹt, bạn nhìn thử quầy này có gì khác nhé.',
  '{1}Ở tầng trên, đĩa đi từ bếp ra ghế, còn tầng dưới đưa yêu cầu đổi món từ ghế về bếp.',
  '{2}Bếp đang gửi cá hồi thì khách vẫn có thể nhắn thêm trứng, chẳng cần chờ cá tới nơi.',
  'Một kết nối để hai phía chủ động gửi tin như vậy gọi là {a}WebSocket.'],
  'Orders can travel back while plates come out', note(320,285,'Kitchen',m.nau)+note(1600,285,'Seat',m.lam)+b(1,rail(150,465,1620)+roll(350,465)+roll(570,465)+mt(780,468,1640,468,'Plates',m.luc)+rail(150,720,1620)+mt(1500,745,280,745,'Order changes',m.lam))+b(2,md('a',note(960,902,'WebSocket · one open connection',m.nau))), 1);

them('mo', 'Tài xế lên đường', [
  'Thay chiếc ghế bằng điện thoại của tài xế, còn bếp là máy chủ điều phối.',
  '{1}Điện thoại xin mở kết nối, máy chủ {a}đồng ý thì từ đây hai bên trao đổi từng tin trên cùng đường truyền.',
  '{2}Tài xế có thể gửi vị trí mới trong khi phía điều phối có đơn muốn giao.',
  'Mỗi bên đâu cần đợi bên kia hỏi đúng câu mình đang muốn trả lời.'],
  'Accept once and exchange many messages', tt([['Driver','smartphone',m.nau],['Dispatch','server',m.lam]],[[1,2,'Open a connection',0],[2,1,'Accept',1,{mk:'a',tra:true}],[1,2,'Position',2],[2,1,'New job',2,{tra:true}]]), 1);

them('vi', 'Kiểm từng vị trí', [
  'Trong bài thử, máy chủ dùng vị trí để tìm kho gần tài xế nhất theo cách tính đơn giản trên bản đồ.',
  '{1}Mỗi tin cần hai con số, vĩ độ và kinh độ, nằm trong khoảng mà ứng dụng cho phép.',
  '{2}Mình mô tả giới hạn bằng {a}Pydantic rồi chủ động kiểm từng tin nhận được.',
  'Được mời ngồi vào quầy đâu có nghĩa là mình gọi món gì bếp cũng làm.'],
  'An open connection still needs input checks', term(90,230,1740,370,'Pydantic',m.lam,['class «v#a:Position»(BaseModel):',{b:1,s:'    lat: float = Field(ge=8, le=24)'},{b:1,s:'    lon: float = Field(ge=102, le=110)'}]).replaceAll('font-size="40"','font-size="44"')+b(1,truc(200,795,710,[[.1,'8'],[.9,'24']],{c:50})+truc(1020,795,700,[[.1,'102'],[.9,'110']],{c:50})+note(555,700,'Latitude',m.lam)+note(1370,700,'Longitude',m.luc))+b(2,note(960,920,'Check every message',m.nau,46)), 2);

them('doan1', 'Tin thứ tư', [
  'Điện thoại gửi hai vị trí đúng, rồi một vị trí ngoài vùng và một dòng chữ “Tôi ở đây”.',
  'Nếu máy chủ bắt lỗi riêng từng tin, vị trí đúng tiếp theo được tính, bị bỏ qua hay phải mở kết nối mới?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Vị trí ấy vẫn được tính vì sau khi báo lỗi, máy chủ quay lại chờ tin kế tiếp.',
  'Đóng cả đường truyền chỉ vì một tin sai thì oan cho tin sau quá.'],
  'Two bad reports arrive. What happens to the fifth?', cau3(hoiH('map-pin'),455,['Count the next valid report','Ignore it','Require a new connection'],0,'reviewer/nghi'), 2);

them('nam', 'Sổ ghi ba lượt', [
  'Bạn lần theo năm tin của máy thử từ trái sang phải nhé.',
  '{1}Hai tin đầu tìm được kho ở Huế rồi đến kho ở thành phố Hồ Chí Minh.',
  '{2}Tin cuối vẫn trả về kho Hà Nội. Bỏ hai tin lỗi ở giữa, năm trừ hai còn {a}ba lượt hợp lệ.',
  'Khi tài xế ngắt kết nối bình thường, máy chủ ghi lại số lượt ấy rồi dọn chỗ.'],
  'Five messages yield three valid reports', truc(180,620,1550,[],{c:46})+['HUE','SG','Out of range','Bad JSON','HN'].map((t,i)=>b(i<2?1:2,tron(i===2||i===3?'x':'map-pin',290+335*i,377,90,i===2||i===3?m.do:m.luc)+note(290+335*i,540,t,m.xam,46))).join('')+b(2,banner(745,150,'list-ordered','5 messages − 2 errors = 3 reports',m.luc,{mk:'a',c:62})), 2);

them('phong', 'Một món cho cả dãy', [
  'Bây giờ quầy muốn mời mỗi khách một đĩa giống nhau.',
  '{1}Trong phòng điều phối cũng vậy, khi một người gửi tin, máy chủ chuyển bản sao đến từng người, kể cả người gửi.',
  'Cách phát cho cả phòng này gọi là {a}broadcast.',
  '{2}Mỗi điện thoại có kết nối riêng với máy chủ, nên mình phải tính xem sẽ gửi cho từng người theo cách nào.'],
  'A room sends a copy to every connection', (()=>{const s=sodo();return s.nut('r',415,565,'Room',{loai:'app',w:490,h:275,c:64})+b(1,md('a',note(415,810,'Broadcast',m.nau)))+['Sender','Reader','Idle phone'].map((t,i)=>b(2,s.nut(i,1510,330+i*250,t,{loai:'phone',w:480,h:194,c:51,m:i===2?m.cam:m.luc})+s.day('r',i,{o1:(i-1)*92,m:m.lam}))).join('')})(), 3);

them('cho', 'Chờ ở từng ghế', [
  'Cách dễ viết nhất là đi dọc quầy và chờ giao xong từng đĩa mới đi tiếp.',
  '{1}Bạn nhìn vào vòng lặp nhé, máy chủ phải đợi gửi xong cho người này mới chuyển sang người kế tiếp.',
  '{2}Nếu một điện thoại ngừng đọc và đường gửi đã đầy, vòng lặp sẽ {a}mắc ở đây.',
  'Bạn ngồi phía sau có giơ cả hai tay thì đĩa cũng chẳng tới nhanh hơn.'],
  'One slow send can block the loop', term(90,218,1740,285,'Sequential delivery',m.nau,['            for other in list(sockets):',{b:1,s:'                await other.send_text('},{b:1,s:'                    text)'}]).replaceAll('font-size="40"','font-size="44"')+rail(155,735,1610)+b(2,roll(365,735)+roll(555,735)+roll(745,735,m.do)+stop(850,735)+md('a',note(855,565,'Blocked',m.do))+note(1330,735,'Still waiting',m.nau)), 3);

them('doan2', 'Đoán sau bốn giây', [
  'Trong phòng thử có một máy phát tin, một máy vẫn nhận đều và một máy chẳng đọc gì.',
  'Sau bốn giây, máy vẫn đọc có thể thiếu tin, chắc chắn nhận đủ nhờ kết nối riêng hay tự chuyển phòng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Máy ấy có thể nhận thiếu vì các kết nối tuy riêng nhưng cùng phụ thuộc vào một vòng gửi.',
  'Đĩa kẹt ở ghế khác mà mình vẫn đói.'],
  'What can happen to the active reader?', cau3(hoiH('users'),455,['Some messages may be late','Every message must arrive on time','The reader changes rooms'],0,'buddy/lo'), 3);

them('do', 'Đếm ở ghế vẫn nhận', [
  'Đúng lúc kiểm tra, máy vẫn đọc mới nhận ba mươi trong số hai trăm tin của bài thử.',
  '{1}Lấy hai trăm trừ ba mươi, còn {a}một trăm bảy mươi tin chưa tới máy ấy.',
  '{2}Chữ “chưa” ở đây đáng giá lắm, vì mình mới nhìn vào một thời điểm.',
  'Nếu báo mất hẳn từng ấy tin thì mình đã nói nhiều hơn những gì phép đo cho biết.'],
  'At four seconds the reader had 30 of 200', note(960,285,'Sequential loop · lab snapshot',m.nau)+phan(160,405,1600,150,[['30',30,m.luc],['170 pending',170,m.cam,1,'a']])+b(1,note(960,685,'200 − 30 = 170',m.nau,76))+b(2,note(960,855,'Pending at 4 s does not prove loss',m.do)), 3);

them('tach', 'Mỗi ghế một nhánh', [
  'Mình thử rẽ băng chuyền thành từng nhánh ngắn, mỗi nhánh chỉ dẫn tới một ghế.',
  '{1}Máy chủ dành cho mỗi kết nối một hàng chờ riêng chứa tối đa {a}năm mươi tin trong ví dụ này.',
  '{2}Khi có tin mới, máy chủ thử đặt bản sao vào từng hàng, không chờ điện thoại nhận xong.',
  'Nhờ vậy một nhánh đứng yên thì nhánh bên cạnh vẫn có thể chạy.'],
  'Give each connection a bounded queue', note(960,275,'One branch per seat',m.nau)+[0,1,2].map(i=>b(1,rail(225,448+i*196,950)+roll(390,448+i*196)+ (i===1?roll(565,644,m.do)+roll(740,644,m.do)+hop(835,567,25,154,{r:9,n:m.do}):b(2,mt(545,448+i*196,1050,448+i*196,'',m.luc)))+bt('smartphone',1320,448+i*196,126,m.lam))).join('')+b(1,md('a',note(1610,550,'50 max',m.lam,58))+note(1610,640,'per queue',m.nau)), 4);

them('day', 'Nhánh đầy thì sao?', [
  'Tách nhánh mà cứ nối dài mãi thì chẳng mấy chốc quầy chỉ còn chỗ để đĩa.',
  '{1}Đoạn mã này thử đặt tin vào hàng ngay, nếu hết chỗ thì nhận tín hiệu hàng đầy.',
  '{2}Trong bài thử, máy chủ {a}ngừng phục vụ nhánh đó và bỏ phần còn đợi để khách có thể kết nối lại sau.',
  'Đổi lấy việc cả phòng đi tiếp, khách chậm có thể hụt tin.'],
  'A full queue needs an explicit policy', term(90,225,1740,440,'Broadcast',m.lam,['        try:',{b:1,s:'            box.put_nowait(text)'},{b:1,s:'        except asyncio.QueueFull:'},{b:2,s:'            «v#a:box.shutdown(immediate=True)»'}]).replaceAll('font-size="40"','font-size="44"')+b(1,muc(170,755,1580,'Queue full',1,'50 / 50',{c:50,m:m.do}))+b(2,note(960,919,'Drop pending items on this branch',m.do,48)), 4);

them('cap', 'Hai việc đi cùng nhau', [
  'Vậy ai chuyển tin từ hàng chờ ra điện thoại?',
  '{1}Mỗi kết nối có một việc chuyên đọc tin đến và một việc khác chuyên lấy tin trong hàng để gửi đi.',
  '{2}Mình ghép hai việc bằng {a}TaskGroup để khi một việc gặp lỗi ngắt kết nối, việc kia cũng dừng.',
  'Khi khách rời quầy, mình xoá hàng chờ của khách đó khỏi danh sách.'],
  'Pair the reader and writer on each connection', (()=>{const s=sodo();return s.nut('p',330,570,'Phone',{loai:'phone',w:390,h:300,c:60})+b(1,s.nut('r',1290,435,'Reader',{w:490,h:160,c:52,m:m.lam})+s.nut('w',1290,720,'Writer',{w:490,h:160,c:52,m:m.luc})+s.day('p','r',{t:'In',c:46,o1:-80})+s.day('w','p',{t:'Out',c:46,o2:80,m:m.luc}))+b(2,md('a',note(1290,265,'TaskGroup',m.nau))+note(960,913,'Disconnect ends both tasks',m.do))})(), 4);

them('so', 'Đo lại cùng lúc', [
  'Mình quay lại chỗ người khách vẫn lấy đĩa và đếm sau bốn giây như lần trước.',
  '{1}Vòng gửi lần lượt cho kết quả ba mươi, còn khi tách hàng, máy vẫn đọc nhận đủ {a}hai trăm tin trong lần thử này.',
  '{2}Phòng thứ hai chỉ còn hai kết nối được ghi nhận.',
  'Bạn thấy đấy, muốn biết cách sửa có giá gì thì phải đếm cả số ghế còn khách.'],
  'The active reader got all 200 in the queue test', b(1,bieudo([['Sequential',30,'30',m.cam],['Per client',200,'200',m.luc,'a']],{tu:0,y:250,cao:460,c:54}))+b(1,note(960,774,'Messages received in 4 s',m.lam))+b(2,note(960,894,'Registered connections: 3 vs 2',m.nau)), 4);

them('hai', 'Cùng tên mà khác quầy', [
  'Thấy quầy chạy trơn, mình mở thêm một quầy cùng tên rồi mới phát hiện khách hai bên chẳng nhận cùng món.',
  '{1}Khi ứng dụng chạy bằng hai tiến trình, mỗi tiến trình giữ một danh sách kết nối trong bộ nhớ riêng.',
  '{2}Trong mười lượt thử với mười người, có lượt cả mười nhận được tin, có lượt chỉ {a}một người nhận được.',
  'Nhìn tên phòng thì chẳng đoán ra đâu.'],
  'Two workers can split a single room', b(1,note(960,280,'2 workers · 10 people per run',m.nau))+cdung([1,3,10,10,10,5,10,7,10,10].map((v,i)=>[String(i+1),v,v===10?m.luc:m.cam,i===0?'a':undefined]),{tu:2,mot:true,h:366,y:755,c:51})+note(960,912,'Run number',m.xam,46), 5);

them('chung', 'Chuyển tin qua hai quầy', [
  'Hai quầy cần cùng nhận được yêu cầu phát món, rồi mỗi quầy tự chia về đúng các ghế của mình.',
  '{1}Chẳng hạn, các tiến trình đăng ký nhận tin từ một kênh chung trong {a}Redis.',
  '{2}Khi có tin được phát lên kênh, mỗi tiến trình đang nghe chuyển bản sao vào những hàng chờ thuộc phòng đó ở phía mình.',
  'Như vậy danh sách khách vẫn nằm riêng ở từng quầy.'],
  'Publish once and let each worker deliver locally', (()=>{const s=sodo();return s.nut('c',360,565,'Redis',{loai:'db',w:415,h:300,c:64,mk:'a'})+[0,1].map(i=>{let y=360+i*430;return s.nut(i,1020,y,'Worker '+(i+1),{loai:'worker',w:410,h:220,c:50})+b(1,s.day('c',i,{o1:i?65:-65}))+b(2,lo(1390,y-65,395,130,3,2,m.lam)+mt(1240,y,1370,y))}).join('')+b(2,note(1580,575,'Local queues',m.lam,49))})(), 5);

them('kexau', 'Ai vừa gọi món?', [
  'Nhưng nếu có người gọi món dưới danh nghĩa của khách đang ngồi thì sao?',
  '{1}Một trang lạ có thể xin mở kết nối và trình duyệt có thể gửi kèm thông tin đăng nhập đã lưu trong cookie.',
  '{2}Trước khi nhận, máy chủ so địa chỉ trang gọi mà trình duyệt ghi ở trường {a}Origin với danh sách cho phép.',
  'Trong lab, chương trình tự gắn cookie. Chỉ đường có kiểm tra mới từ chối trang lạ ngay lúc mở.'],
  'Check the calling page before accepting', tt([['Test client','monitor',m.nau],['Server','server',m.lam]],[[1,2,'Cookie and Origin',1],['ghi',2,'Check Origin',2,{mk:'a'}],[2,1,'403 Forbidden',2,{m:m.do,tra:true}]]), 6);

them('han', 'Quyền có hạn', [
  'Trang đúng rồi mà vẫn còn một chuyện, khách được dùng quầy tới lúc nào?',
  '{1}Ví dụ mã đăng nhập chỉ có giá trị mười lăm phút. Quên kiểm tra thì kết nối có thể mở suốt tám tiếng.',
  '{2}Máy chủ cần nhớ hạn để {a}đóng đường truyền khi quyền hết hiệu lực.',
  'Ứng dụng lấy mã mới để quay lại, chứ đâu thể ngồi ăn bằng vé đã hết hạn.'],
  'An open socket can outlive a login', b(1,dongho(485,500,200,1,'15 min',m.cam,{p:'Token lifetime',c:73})+dongho(1435,500,200,1,'8 h',m.do,{p:'Unchecked socket',c:80}))+b(2,md('a',note(960,905,'Close at expiry · 1008',m.luc))), 6);

them('cty', 'Chọn cách nhẹ nhất', [
  'Khi nhóm điều phối nhờ làm màn hình mới, mình hỏi người dùng có thể chờ bao lâu và ai cần gửi tin.',
  '{1}Nếu mười giây kiểm tra một lần đã đủ, trang cứ hỏi lại định kỳ.',
  '{2}Nếu chỉ máy chủ cần báo ngay từng thay đổi, mình dùng {a}SSE.',
  '{3}Còn khi tài xế liên tục báo vị trí và điều phối cũng cần chủ động gửi đơn, mình mới chọn WebSocket.'],
  'Choose by frequency and direction', bang2(['What users need','One option'],[['Check every 10 seconds','Polling',m.nau],['Live updates from the server','SSE',m.lam,'a'],['Live traffic both ways','WebSocket',m.luc]],{tu:1,chia:[.62,.38],c:51}).replaceAll('font-size="40"','font-size="44"'), 7);

them('pv', 'Phỏng vấn', [
  '“Một máy vẫn nhận rất nhanh, sao vào phòng đông lại thiếu tin vậy em?”',
  '{1}Em sẽ xem vòng phát có đang chờ gửi cho một máy chậm không. Sau đó em thử {a}tách hàng chờ có giới hạn cho từng kết nối.',
  'Em cũng đo lại ở máy nhanh và kiểm tra xem máy nào bị ngắt.',
  '{2}Nếu chỉ nói thêm tiến trình là xong thì em còn phải giải thích tin đi qua các tiến trình bằng cách nào.'],
  '“Why did a fast reader fall behind?”', pvH('users','Check slow sends and try bounded queues','“Just add workers”',{c:49}), 8);

them('bt', 'Thử ở hai kho', [
  'Bạn thử làm phòng riêng cho từng kho ở Sao Mai Express nhé.',
  'Trước hết, thử vào từ một trang lạ rồi thử vào mà không gửi tên trong một giây, xem hai lần bị chặn ở đâu.',
  'Tiếp theo, gửi tin từ Huế rồi kiểm tra cả máy gửi lẫn máy ở kho khác.',
  'Cuối cùng, để một máy ngừng đọc và đếm tin ở máy vẫn đọc đều.'],
  'Test room boundaries as well as delivery', viec('One room per depot',['Compare a foreign page and a late name','Check the sender and another depot','Stop one reader and count at the other'],'coder/viet'), 8);

them('tom', 'Quầy lại chạy', [
  'Đĩa sushi cuối cùng cũng tới tay bạn ngồi cạnh mình rồi.',
  '{1}Chỉ mở đường hai chiều khi cả hai phía cần chủ động gửi, {2}và kiểm tra trang gọi trước khi nhận kết nối.',
  '{3}Cho mỗi ghế một hàng chờ ngắn, {4}còn nhiều quầy thì cùng nhận tin từ một kênh chung.',
  'Khách bị ngắt quay lại thấy đĩa đã chạy qua mất rồi, làm sao biết phải nhận tiếp từ đâu?'],
  'Keep the other seats moving', tom4([['move-horizontal','Two ways','Both sides send',m.lam,m.nenLam],['shield','Origin','Check first',m.cam,m.nenCam],['layers','Queues','Bound each one',m.luc,m.nenLuc],['server','Workers','Share a channel',m.nau,m.nenCam]],'coder/mung','Next: resume').replaceAll('font-size="38"','font-size="44"'), 8);

