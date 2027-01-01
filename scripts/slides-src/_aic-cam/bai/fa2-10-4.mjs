import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 10.4 — Deploy lên VPS phía sau Nginx. Số lấy từ: goc/fa-10-4.vi.txt (compose.yaml, nginx.conf, street.py, try_it.py)
export const meta={so:'10.4',slug:'10-04-checkpoint-deploy',web:'fa-10-4-checkpoint-deploy',ten:'Đưa FastAPI lên máy chủ sau Nginx',en:'Deploying FastAPI behind Nginx',icon:'🚚',moc:'Ô cửa',sau:'10.5 · Quan sát ứng dụng',chuong:CH[10],
bar:[['store','One window'],['link','By name'],['file-text','Nginx rules'],['hourglass','Held back'],['map-pin','Whose address'],['footprints','From the street'],['shield','Open port'],['flag','Practice']],
hoi:['Vì sao chữ chảy từng mẩu ở máy mình mà lên máy chủ lại ra một cục?','Tìm thứ đứng giữa ứng dụng và người đọc.','Nginx đang gom câu trả lời để làm gì?'],lienKet:[['Nginx','cuongthai.com/courses/nginx','luat']]};

them('on', 'Người lạ trong khoang bếp', [
  '“Ủa, anh kia là ai mà đứng trong khoang bếp, tay còn cầm hũ dưa của mình?” Xe đồ ăn vừa đỗ xuống chỗ mới, cửa nào cũng mở toang.',
  'Khách đói thì thấy cửa là vào thôi, họ có biết cửa nào dành cho mình đâu.',
  'Ứng dụng mới lên máy chủ cũng hay hở như vậy.', 'Phim này mình đóng hết các cửa, chừa đúng một ô cửa bán hàng, rồi ra ngoài phố đứng nhìn lại.'
], bia('One truck,\none window','Deploying FastAPI behind Nginx',bt('truck',1420,370,330,m.nau)+bt('door-open',1690,340,150,m.do)+nv('buddy/ngac',1450,945,370)));

them('baphong', 'Ba khoang, một ô cửa', [
  'Chiếc xe có ba khoang. {1}Ô cửa nhìn ra phố là Nginx, chuyên nhận yêu cầu rồi chuyển vào trong.',
  '{2}Khoang bếp là FastAPI. {3}Kho đồ là cơ sở dữ liệu, nằm sâu nhất.',
  'Chương trình đứng đón khách như Nginx có tên là {a}proxy ngược. Khách chỉ biết ô cửa, còn bếp với kho thì {b}không có đường nào ra phố.',
  'Muốn thêm tương ớt cũng phải nói qua ô cửa, chứ đừng trèo vào.'
], 'Guests see one window, nothing else',
  (()=>{const S=sodo();return S.nut('k',240,500,'Guest',{ic:'user',w:290,h:240,c:62,m:m.nau})+vung(450,260,1390,480,'the truck',m.nhat)+b(1,S.nut('w',690,500,'Nginx',{ic:'store',w:340,h:260,c:64,m:m.luc,p:'the window',cp:48})+S.day('k','w',{m:m.luc,day:13}))+b(2,S.nut('a',1160,500,'FastAPI',{ic:'chef-hat',w:340,h:260,c:64,m:m.cam,p:'the kitchen',cp:48})+S.day('w','a',{day:12}))+b(3,S.nut('d',1620,500,'Database',{ic:'database',w:360,h:260,c:62,m:m.lam,p:'the storeroom',cp:46})+S.day('a','d',{day:12}))+md('a',T(690,850,'reverse proxy',{c:58,m:m.luc}))+md('b',T(1390,850,'no door to the street',{c:58,m:m.do}))})(), 1);

them('goiten', 'Chỉ một chỗ có cổng', [
  'Trong tệp mô tả của Docker Compose, chuyện đó nằm ở đúng một chữ. {1}Chỉ dịch vụ web có dòng ports, nghĩa là mở cổng ra ngoài.',
  '{2}Bếp và kho không có dòng ấy. Các hộp cùng mạng vẫn gọi nhau được, {a}bằng tên, còn người ngoài phố thì chịu.',
  'Vậy mỗi lần xem một tệp như thế, bạn đếm chữ ports trước đã. Đếm ra hai là bắt đầu hỏi han rồi đấy.'
], 'Count the word “ports”: it should appear once',
  term(90,225,1740,700,'compose.yaml',m.lam,[{b:1,s:'web:'},{b:1,s:'  image: nginx:1.30-alpine'},{b:1,s:'  «x:ports: ["80:80"]»'},'',{b:2,s:'api:'},{b:2,s:'  build: .            «l:# no ports»'},{b:2,s:'db:'},{b:2,s:'  image: postgres:18-trixie   «l:# no ports»'},{b:2,s:'  # api reaches it at «v#a:db:5432»'}],{c:54,cach:74}), 2);

them('cho', 'Bếp đừng mở trước kho', [
  'Bật ba hộp cùng lúc thì hộp nào dậy trước? {1}Cơ sở dữ liệu lần đầu còn bận tạo những tệp đầu tiên.',
  '{2}Ứng dụng dậy sớm, gọi kho không ai thưa, và lăn ra chết.', '{3}Cách chữa là dặn nó {a}đợi tới khi kho báo khoẻ, chứ không phải đợi kho được bật.',
  'Bật rồi với sẵn sàng rồi khác nhau xa. Báo thức kêu rồi mà bạn đâu đã ngồi vào bàn học.'
], 'Started is not the same as healthy',
  tt([['Database','database',m.lam],['FastAPI','chef-hat',m.cam]],[['ghi',1,'creating files…',1],[2,1,'hello?',2,{m:m.do}],['ghi',2,'no answer: crash',2,{m:m.do}],[1,2,'service_healthy',3,{m:m.luc,mk:'a'}],['ghi',2,'now it starts',3,{m:m.luc}]],{c:54,bw:620}), 2);

them('luat', 'Bốn luật ở ô cửa', [
  'Tệp cấu hình của Nginx là bản nội quy dán ở ô cửa. {1}Gói nào to quá một megabyte thì trả lại.',
  '{2}Ai hỏi đường kiểm sức khoẻ từ ngoài phố thì nói không có. {3}Còn lại chuyển vào bếp, gọi bằng tên.',
  '{4}Và ô cửa {a}tự ghi địa chỉ của khách, khách khai gì cũng bỏ qua.',
  'Muốn đi sâu vào Nginx, trang mình có cả một khoá riêng.'
], 'The house rules live in nginx.conf',
  term(90,225,1740,700,'nginx.conf',m.luc,[{b:1,s:'client_max_body_size «v:1m»;'},'',{b:2,s:'location /health/ { return «v:404»; }'},'',{b:3,s:'location / {'},{b:3,s:'    proxy_pass http://«v:api»:8000;'},{b:4,s:'    proxy_set_header X-Forwarded-For «v#a:$remote_addr»;'},{b:4,s:'    proxy_set_header X-Forwarded-Proto $scheme;'},{b:3,s:'}'}],{c:54,cach:74}), 3);

them('doan1', 'Bốn mẩu chữ đi qua cửa', [
  'Bài chữ có một dòng chảy viết tay: cứ ba phần mười giây nhả ra một mẩu, tổng cộng bốn mẩu. Trên máy mình, chúng tới từng mẩu rất đẹp.',
  'Giờ cho nó đi qua một ô cửa thử viết bằng Python, gom hàng giống như Nginx. Người ngoài phố thấy gì?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Bốn mẩu tới cùng một lúc, ở tận cuối. Ứng dụng chat nào cũng dễ gặp cú này trong ngày đầu lên máy chủ.'
], 'Four pieces leave one by one. How do they arrive?',
  cau3(hoiH('hourglass'),460,['One by one, as before','Some of them get lost','All together, at the end'],2,'translator/nghi'), 4);

them('gomdem', 'Ô cửa gom cho đủ khay', [
  'Nhìn thời gian là rõ. {1}Dòng chảy kiểu chuẩn tới ở các mốc không, ba, sáu, chín phần mười giây.',
  '{2}Dòng viết tay thì cả bốn mẩu cùng ập tới sau hơn một giây. Ô cửa đã {a}gom đệm: gom đủ khay rồi mới bưng ra.',
  'Với món bình thường thì gom vậy đỡ mất công, nhưng với người đang chờ từng chữ của AI thì chỉ thấy màn hình trắng.'
], 'The gate collects the answer before passing it on',
  (()=>{const X=t=>430+t*950;return truc(430,740,1340,[],{})+[0,0.3,0.6,0.9,1.2].map(t=>T(X(t),830,t.toFixed(1)+' s',{c:50})).join('')+T(90,400,'ticks',{c:58,a:'start',giua:true,m:m.luc})+T(90,600,'by hand',{c:58,a:'start',giua:true,m:m.do})+b(1,[0,.3,.6,.9].map((t,i)=>so(i+1,X(t),400,48,m.luc)).join(''))+b(2,[1,2,3,4].map((n,i)=>so(n,X(1.2)-54+(i%2)*108,560+Math.floor(i/2)*104,46,m.do)).join('')+md('a',T(850,600,'held back…',{c:58,m:m.do})))})(), 4);

them('dauhieu', 'Một dòng dặn ô cửa', [
  'Vậy sao dòng chảy kiểu chuẩn lại lọt qua được? {1}Vì lớp có sẵn của FastAPI tự dán thêm một header, dặn ô cửa rằng {a}đừng gom cái này.',
  '{2}Bạn tự viết bằng phản hồi dạng luồng thì phải tự dán dòng ấy.',
  'Quên nó, ở máy mình chẳng thấy gì sai, vì ở nhà đâu có ô cửa nào. Lỗi chỉ ló ra trước mặt khách, đúng kiểu lỗi thích biểu diễn.'
], 'One header says: pass it on right away',
  b(1,term(90,235,1740,240,'the easy way',m.luc,['@app.get("/v1/ticks", response_class=«x:EventSourceResponse»)'],{c:50})+T(960,540,'already sends the header for you',{c:54,m:m.luc}))+b(2,term(90,610,1740,310,'by hand',m.cam,['StreamingResponse(flow(),','    media_type="text/event-stream",','    headers={«v#a:"X-Accel-Buffering": "no"»})'],{c:54,cach:76})), 4);

them('todung', 'Gói quá to dừng ở cửa', [
  'Có người gửi một gói hai megabyte. {1}Ô cửa nhìn kích thước rồi trả lại ngay bằng mã bốn một ba, {2}{a}bếp không hề hay biết.',
  'Điều đó tốt cho bếp, nhưng nhớ hai hệ quả.', '{3}Khuôn báo lỗi gọn gàng của bạn không áp dụng cho câu này, và nhật ký ứng dụng cũng trắng trơn.',
  'Khách kêu lỗi mà nhật ký không có gì, thì ngó sang sổ của ô cửa trước khi nghi khách bịa.'
], '413 comes from the gate, not from your app',
  (()=>{const S=sodo();return S.nut('g',290,440,'2 MB',{ic:'package',w:360,h:250,c:72,m:m.nau})+b(1,S.nut('w',920,440,'Nginx',{ic:'store',w:420,h:250,c:66,m:m.luc,p:'limit 1 MB',cp:48})+S.day('g','w',{day:12})+T(605,340,'413',{c:64,m:m.do}))+b(2,S.nut('a',1570,440,'FastAPI',{ic:'chef-hat',w:420,h:250,c:66,m:m.nhat,p:'never knew',cp:48,mk:'a'})+S.day('w','a',{net:'16 14',day:10,m:m.nhat}))+b(3,o2(150,690,780,190,'Not your JSON error','',m.do,{c:58,ic:'file-x'})+o2(990,690,780,190,'Not in the app log','',m.do,{c:58,ic:'search-x'}))})(), 4);

them('imlang', 'Im lặng sáu mươi giây', [
  'Ô cửa còn một tính nữa: thiếu kiên nhẫn. {1}Dòng chảy nào im re sáu mươi giây là nó cắt luôn, tưởng bếp ngủ quên.',
  'Mà mô hình AI thì đôi khi nghĩ lâu thật. {2}Nên cứ mười lăm giây, dòng chảy kiểu chuẩn gửi {a}một dấu hiệu sống bé xíu.',
  'Bạn đã gặp dấu hiệu ấy ở chương về dòng chảy, và đây chính là lý do nó tồn tại.', 'Như thỉnh thoảng nói vọng ra: em vẫn đang chiên ạ!'
], 'Sixty silent seconds and the line is cut',
  (()=>{const X=t=>430+t*17;return truc(430,740,1360,[],{})+[0,15,30,45,60,75].map(t=>T(X(t),830,t+' s',{c:50})).join('')+b(1,T(90,390,'silent',{c:58,a:'start',giua:true,m:m.do})+khuc(430,330,1360,120,0,60/80,'…',m.nhat)+tron('scissors',X(60)+70,390,60,m.do))+b(2,T(90,590,'with pings',{c:58,a:'start',giua:true,m:m.luc})+khuc(430,560,1360,60,0,1,'',m.nenLuc)+md('a',[15,30,45,60,75].map(t=>tron('heart-pulse',X(t),590,48,m.luc)).join('')))})(), 4);

them('doan2', 'Khách nào cũng một địa chỉ', [
  'Lên máy chủ xong, nhật ký ghi khách nào cũng đến từ cùng một địa chỉ.', 'Đó là địa chỉ của ô cửa, vì ứng dụng chưa tin lời ô cửa chuyển vào.',
  'Bạn lại đang giới hạn số lần gọi theo địa chỉ. Khi một người gọi quá tay thì sao?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tất cả bị chặn cùng lúc. Với bếp, cả phố là một người, mà người này ăn khoẻ kinh khủng.'
], 'Every guest has the same address. One calls too often.',
  cau3(hoiH('map-pin'),460,['Only that guest is blocked','Nobody is blocked','Everybody is blocked'],2,'reviewer/nghi'), 5);

them('tincong', 'Tin ô cửa, với một điều kiện', [
  'Cách chữa là bảo Uvicorn tin địa chỉ do ô cửa ghi. {1}Trong hộp, bài chữ đặt cài đặt ấy là dấu sao, tức là ai nói cũng tin.',
  'Nghe liều nhỉ? {2}Nó chỉ an toàn vì {a}ngoài ô cửa ra không ai chạm được vào bếp.',
  '{3}Ngày nào đó bạn mở thêm một cổng cho bếp để tiện thử, dấu sao kia lập tức thành lỗ hổng, và ai cũng khai được mình là người khác.'
], 'Trusting everybody is fine while only the gate can call',
  b(1,term(90,230,1740,210,'compose.yaml, api',m.lam,['FORWARDED_ALLOW_IPS: «v:"*"»'],{c:62}))+(()=>{const S=sodo();return b(2,S.nut('n',330,640,'Nginx',{ic:'store',w:380,h:210,c:62,m:m.luc})+S.nut('a',980,640,'FastAPI',{ic:'chef-hat',w:400,h:210,c:62,m:m.cam})+S.day('n','a',{m:m.luc,day:13})+md('a',T(655,570,'one way',{c:52,m:m.luc})))+b(3,S.nut('x',1620,640,'Liar',{ic:'user-x',w:380,h:210,c:62,m:m.do})+S.day('x','a',{m:m.do,net:'16 14',day:12})+T(960,860,'Add ports to api, and anyone can be anyone',{c:56,m:m.do}))})(), 5);

them('noidoi', 'Khai gian thử xem', [
  'Bài chữ thử khai gian thật: gửi kèm một địa chỉ bịa, rồi hỏi ứng dụng xem mình là ai.',
  '{1}Đi qua ô cửa thì lời khai vô dụng, ứng dụng vẫn nhận địa chỉ do ô cửa ghi. {2}Gõ thẳng vào bếp thì {a}bếp tin sái cổ.',
  'Bếp tin vì nó tin mọi thứ đến từ chính máy này.', 'Vậy cổng của bếp phải kín với bên ngoài, đó là điều kiện để cả hệ thống nói thật.'
], 'The same lie at the gate and at the kitchen',
  bang2(['','The lie','App says I am'],[['Gate, 8080','203.0.113.9','127.0.0.1',m.luc],['Kitchen, 8000','203.0.113.9','203.0.113.9',m.do,['a',2]]],{tu:1,chia:[.34,.33,.33],c:58}).replaceAll('font-size="40"','font-size="46"'), 5);

them('malois', 'Ba mã năm trăm, ba chuyện', [
  'Ô cửa hay trả ba mã rất dễ lẫn. {1}Năm không hai: gõ cửa bếp mà không ai mở, hoặc bếp ngã giữa chừng.',
  '{2}Năm không bốn: có người mở, nhưng đi vào rồi mãi không quay ra. Tìm câu truy vấn chậm nhé.',
  '{3}Năm không ba: có người {a}cố ý nói lúc này thì chưa.',
  'Thuộc ba câu này là bạn biết nên mở sổ nào, khỏi khởi động lại mọi thứ rồi chắp tay cầu may.'
], '502, 504 and 503 point to different places',
  bang2(['Code','What happened','Look at'],[['502','Nobody opened the door','App log',m.do],['504','Opened, never came back','Slow query',m.cam],['503','“Not right now”','Who said it, and why',m.lam,['a',1]]],{tu:1,chia:[.18,.45,.37],c:58}).replaceAll('font-size="40"','font-size="46"'), 6);

them('ngoaipho', 'Ra phố mà nhìn', [
  'Đứng trong bếp thì thấy gì cũng ổn. Vậy nên bài chữ cho một chương trình đứng ngoài phố và hỏi vào.',
  '{1}Hỏi đơn hàng thì có. {2}Hỏi sức khoẻ thì không có đường đó. {3}Gói hai megabyte bị trả lại, {4}còn dòng chảy chuẩn {a}tới đều đặn.',
  'Nói thật là bài chữ thử với một ô cửa giả viết bằng Python, chưa chạy với Nginx và Docker thật. Bạn có Docker thì chạy lại giúp mình.'
], 'Stand in the street and look at your own shop',
  term(90,225,1740,480,'uv run street.py',m.nau,[{b:1,s:'a parcel         «x:SM-2001, delivered»'},{b:2,s:'/health/ready    404'},{b:3,s:'2 MB             413'},{b:4,s:'ticks            «v#a:0.0, 0.3, 0.6, 0.9 s»'}],{c:60,cach:92})+o2(90,750,1740,160,'Tested with a stand-in gate, about 100 lines of Python','',m.cam,{c:54,ic:'info'}), 6);

them('kexau', 'Cửa kho mở lúc nào không hay', [
  'Kẻ xấu quét các cổng của máy chủ chỉ mất vài giây. {1}Cổng web thì bình thường, {2}nhưng sao cổng của cơ sở dữ liệu cũng mở?',
  'Vì có người thêm một dòng ports cho tiện ngồi nhà xem bảng. {3}Tệ hơn, Docker mở cổng này {a}vòng qua tường lửa, nên tường lửa vẫn báo đóng.',
  'Từ đó, đêm nào hắn cũng ngồi thử mật khẩu, siêng năng hơn cả người trực.'
], 'The firewall says closed. The port is open.',
  (()=>{const S=sodo();return S.nut('h',290,540,'Attacker',{ic:'user-x',w:400,h:250,c:62,m:m.do,p:'scans ports',cp:46})+b(1,S.nut('w',1420,300,'80, 443',{w:640,h:160,c:62,m:m.luc})+S.day('h','w',{m:m.luc,day:10}))+b(2,S.nut('d',1420,590,'5432',{ic:'database',w:640,h:250,c:72,m:m.do,p:'ports: ["5432:5432"]',cp:48})+S.day('h','d',{m:m.do,day:13}))+b(3,o2(300,790,1320,140,'ufw: “closed”   ≠   really closed','',m.cam,{c:60,mk:'a'}))})(), 7);

them('phong', 'Kho không có cửa ra phố', [
  'Cách phòng ngắn thôi. {1}Cơ sở dữ liệu không mở cửa nào ra phố.',
  '{2}Cần xem bên trong thì chạy lệnh ngay trong hộp đó.', '{3}Hoặc mở một cổng mà chỉ chính máy chủ gọi được, rồi vào bằng đường hầm SSH, một lối riêng của bạn.',
  '{4}Rồi sau mỗi thay đổi, {a}nhìn máy chủ từ một máy khác. Đừng tin tường lửa kể, cũng đừng tin mình nhớ.'
], 'Two ways to look inside, and one habit',
  [['database','db: no door to the street',m.lam],['terminal','docker compose exec db psql -U api tradon',m.nau],['route','ports: "127.0.0.1:5432:5432" + SSH tunnel',m.cam],['monitor-smartphone','Check from another machine',m.luc,'a']].map(([ic,t,c,k],i)=>b(i+1,o2(130,235+i*172,1660,152,t,'',c,{c:58,ic,mk:k}))).join(''), 7);

them('cty', 'Trước khi báo “lên rồi”', [
  'Ở nhóm Sao Mai, câu lên rồi chỉ được nói sau một chương trình thử khói.', '{1}Thử khói là vài phép kiểm nhanh ngay sau khi đưa bản mới lên, xem có chỗ nào bốc khói.',
  '{2}Nó đứng ngoài phố mà hỏi, đúng như khách. {3}Có gì sai thì nó thoát với mã một, và {a}việc đưa bản mới dừng lại.',
  'Nhờ vậy, người đầu tiên phát hiện lỗi không phải là khách.'
], 'A smoke test asks before the guests do',
  (()=>{const S=sodo();return b(1,S.nut('n',290,430,'New version',{ic:'rocket',w:420,h:240,c:58,m:m.nau}))+b(2,S.nut('s',930,430,'smoke.py',{ic:'flame',w:440,h:240,c:62,m:m.cam,p:'from the street',cp:48})+S.day('n','s',{day:12}))+b(3,S.nut('o',1570,330,'All is well',{w:460,h:150,c:58,m:m.luc})+S.day('s','o',{m:m.luc,day:12})+S.nut('x',1570,590,'Exit code 1',{w:460,h:150,c:58,m:m.do,mk:'a'})+S.day('s','x',{m:m.do,day:12})+T(1570,740,'the release stops',{c:52,m:m.do}))})()+T(930,850,'It must look from outside, like a guest',{c:56,m:m.lam}), 8);

them('pv', 'Phỏng vấn: chat ra một cục', [
  '“Ứng dụng chat ở máy em chảy từng chữ, lên máy chủ lại ra một cục. Em tìm ở đâu?”',
  '{1}“Dạ, em nhìn proxy phía trước, vì nó hay gom câu trả lời. Em gửi header {a}bảo nó đừng gom cho riêng dòng chảy đó.”',
  '“Sao em không tắt gom cho cả trang?”',
  '{2}“Dạ, gom giúp ứng dụng rảnh tay sớm khi khách tải chậm. Em chỉ tắt ở chỗ cần.”'
], '“It streams on my laptop but not on the server”',
  pvH('hourglass','The proxy buffers. Send X-Accel-Buffering: no','“Turn buffering off for the whole site”'), 8);

them('bt', 'Viết người đứng ngoài phố', [
  'Bạn viết chương trình thử khói, nhận một địa chỉ và trả về danh sách những gì sai. Mọi thứ ổn thì danh sách trống.',
  'Nó thử năm chuyện: đơn hàng, đường sức khoẻ, gói quá to, dòng chảy bị giữ, và lời khai gian.',
  'Hỏi ô cửa thì phải sạch. Hỏi thẳng vào bếp thì phải ra đúng ba mục. Còn phố vắng, không ai trả lời, thì nói là không có ai.'
], 'Write the visitor who checks the shop',
  viec('smoke.py',['smoke(url) returns a list of what is wrong','gate: empty.  kitchen: 3 items','No answer: nobody there, exit code 1'],'coder/viet'), 8);

them('tom', 'Xe mở bán rồi', [
  '{1}Một ô cửa ra phố, bếp và kho thì kín. {2}Đứng sau ô cửa, ba thứ đổi: địa chỉ khách, chuyện gom đệm, và trần kích thước.', '{3}Mã năm không hai, ba, bốn chỉ ba nơi khác nhau. {4}Kiểm thì đứng ngoài phố.',
  'Xe đông khách rồi, và tối nay có người nhắn: hồi trưa tôi chờ lâu quá!',
  'Hồi trưa là lúc nào, món nào, chậm ở khâu nào? Muốn trả lời được thì phải ghi sổ.'
], 'One window, checked from the street',
  tom4([['store','1 window','Nginx only',m.luc,m.nenLuc],['repeat','3 changes','address, buffer, size',m.cam,m.nenCam],['signpost','502, 503, 504','three places',m.lam,m.nenLam],['footprints','Outside','smoke test',m.nau,m.nenCam]],'coder/mung','Next: logs').replaceAll('font-size="38"','font-size="44"'), 8);
