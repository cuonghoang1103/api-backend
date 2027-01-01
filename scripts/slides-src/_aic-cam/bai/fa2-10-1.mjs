import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 10.1 — Uvicorn nhiều worker vs Gunicorn + Uvicorn. Số lấy từ: goc/fa-10-1.vi.txt (crew.py, 10-1-door)
export const meta={so:'10.1',slug:'10-01-uvicorn-gunicorn',web:'fa-10-1-uvicorn-gunicorn',ten:'Mấy worker là vừa, và ai trông chúng',en:'Workers and who watches them',icon:'🚚',moc:'Worker',sau:'10.2 · Dockerfile cho production',chuong:CH[10],
bar:[['terminal','Commands'],['users','More hands'],['heart-crack','A death'],['eye','Who watches'],['x','Multiply'],['activity','Alive, stuck'],['door-open','Open port'],['flag','Practice']],
hoi:['Tăng số worker lên thật nhiều là nhanh hơn đúng không?','Xem API đang chờ hay đang tính toán.','Số kết nối cơ sở dữ liệu nhân lên thành bao nhiêu?'],lienKet:[['Docker','cuongthai.com/courses/docker','trong'],['Linux & Bash','cuongthai.com/courses/linux-bash','trong']]};

them('on', 'Người nấu duy nhất', [
  'Người nấu duy nhất trên xe đồ ăn vừa xỉu vì khói ớt, nằm im sau quầy, cái vá vẫn gác trên chảo.',
  'Bên ngoài, hàng khách vẫn dài ra, ai cũng nghĩ là món này chắc phải nấu kỹ lắm.',
  'API của bạn cũng đang có đúng một người nấu. Phim này mình đưa thêm người lên xe, rồi cử một người đứng đếm quân số.'
], bia('One cook fainted,\nthe queue grows','Workers and who watches them',bt('caravan',1450,350,320,m.cam)+[1130,1210].map((x,i)=>bt('user',x,560,80,m.nhat)).join('')+nv('buddy/lo',1450,945,370)));

them('lenh', 'Ba câu lệnh bật xe', [
  'Trước khi tuyển người, mình xem lại cách nổ máy. Có ba lệnh hay gặp, và cả ba đều bật Uvicorn.',
  '{1}Bản dev tự khởi động lại khi bạn sửa tệp, hợp để ngồi ở bàn. {2}Bản run thì nghe ở mọi địa chỉ của máy.',
  '{3}Gọi thẳng uvicorn thì {a}chỉ máy này gọi vào được, trừ khi bạn mở thêm. Đứng sau Nginx cùng máy thì đây là khởi đầu an toàn nhất.'
], 'Three commands, one Uvicorn underneath',
  bang2(['Command','Listens on','Use it'],[['fastapi dev','127.0.0.1','At your desk',m.lam],['fastapi run','0.0.0.0','In a container',m.cam],['uvicorn main:app','127.0.0.1','Behind Nginx',m.luc,['a',1]]],{tu:1,chia:[.4,.29,.31],c:58}).replaceAll('font-size="40"','font-size="46"'), 1);

them('them', 'Thêm người lên xe', [
  'Thêm cờ workers bốn là trên xe có bốn người nấu, gọi là bốn worker.',
  '{1}Mỗi worker là một tiến trình riêng, có Python riêng, bộ nhớ riêng, và kho kết nối riêng. {2}Cả bốn cùng bán qua một ô cửa, tức là một cổng.',
  '{3}Còn một tiến trình cha đứng ở cửa. {a}Nó không nấu món nào, việc của nó là nhìn xem ai còn đứng vững.'
], 'One port, four processes, one parent',
  (()=>{const S=sodo();return b(3,S.nut('p',960,320,'Parent',{ic:'eye',w:460,h:180,c:62,m:m.nau,mk:'a'}))+b(1,[0,1,2,3].map((i)=>S.nut('w'+i,300+i*440,645,'worker '+(i+1),{ic:'chef-hat',w:370,h:190,c:58,m:m.lam})).join(''))+b(3,[0,1,2,3].map((i)=>ten(840+i*80,418,300+i*440,540,{m:m.nau,net:'14 12',day:8})).join(''))+b(2,`<path data-hinh="1" d="M130 790 H1790" stroke="${m.cam}" stroke-width="16" stroke-linecap="round"/>`+T(960,880,'one port: 8000',{c:62,m:m.cam}))})(), 1);

them('doan1', 'Tám khách cùng gọi món', [
  'Bài chữ thử với một món chỉ toàn tính toán, mỗi phần mất chừng ba phần mười giây.',
  'Tám khách gọi cùng lúc, một worker làm hết hai phẩy bốn giây.', 'Có bốn worker thì còn bao nhiêu: vẫn chừng ấy, chưa tới một giây, hay đúng ba phần mười giây?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chưa tới một giây. Đủ bốn người cùng nấu, nhưng tám phần thì thế nào cũng có người phải nấu hơn một lượt.'
], '8 guests, 0.3 s of thinking each. With 4 workers?',
  cau3(hoiH('users'),460,['Still 2.4 s','Under 1 s','Exactly 0.3 s'],1,'researcher/nghi'), 2);

them('do', 'Nhanh hơn, chưa tới bốn lần', [
  'Kết quả đo thật: {1}hai phẩy bốn giây với một worker, {2}không phẩy chín giây với bốn worker.',
  'Tính nhẩm thì phải còn không phẩy sáu. Có điều hệ điều hành là người chia khách, và {a}nó chia không đều tăm tắp.',
  'Có người nấu ba phần, có người làm một phần rồi đứng thổi khói ớt. Bao giờ cũng nên đo, đừng tin phép chia.'
], 'Calculation gets faster, though not exactly 4 times',
  term(90,220,1740,220,'crew.py',m.lam,[{b:1,s:'1 worker(s): 8 guests, «d:2.4 s», 1 cooks'},{b:2,s:'4 worker(s): 8 guests, «x:0.9 s», 4 cooks'}],{c:58,cach:74})+b(1,cdung([['1 worker',2.4,m.do],['',0,m.luc],['',0,m.luc]],{tu:0,y:865,h:310,c:60,cn:54,max:2.4,sf:(v)=>v?v+' s':''}))+b(2,cdung([['',0,m.do],['4 workers',0.9,m.luc,'a'],['Ideal',0.6,'#a8a8a8']],{tu:0,y:865,h:310,c:60,cn:54,max:2.4,sf:(v)=>v?v+' s':''})), 2);

them('chocho', 'Chờ thì khác nấu', [
  'Vậy API nào cũng nên có thật nhiều worker? Còn tuỳ nó bận kiểu gì.',
  '{1}Món phải thái phải băm liên tay thì thêm người mới nhanh. {2}Món chỉ đợi nước sôi thì {a}một người canh được cả dãy nồi.',
  'Đường bất đồng bộ đợi cơ sở dữ liệu thuộc loại thứ hai, một worker chờ hộ được hàng trăm khách.', 'Thuê thêm bốn người chỉ để ngồi nhìn nước thì hơi phí.'
], 'More workers help thinking, not waiting',
  b(1,T(110,280,'Calculating',{c:60,a:'start',m:m.do})+[0,1,2].map((i)=>khuc(110+i*560,320,540,120,0,1,'guest '+(i+1),m.do)).join('')+T(960,520,'one after another',{c:52}))+b(2,T(110,640,'Waiting for the database',{c:60,a:'start',m:m.luc})+[0,1,2].map((i)=>khuc(110+i*70,675+i*78,900,66,0,1,'guest '+(i+1),m.luc)).join('')+md('a',T(1510,790,'1 worker, hundreds of waits',{c:50,m:m.luc,w:560,d:2,giua:true}))), 2);

them('nga', 'Một người xỉu', [
  'Giờ tới chuyện khói ớt. Bài chữ có một đường làm tiến trình chết tức thì, giống khi hết bộ nhớ.',
  '{1}Xe một người nấu: một trăm khách kế tiếp {a}bị từ chối cả một trăm.',
  '{2}Xe bốn người: một người ngã, một trăm khách kế tiếp không ai phải về tay không.',
  '{3}Đếm lại thì vẫn đủ bốn, trong đó có một người mới.'
], 'One process dies. What do the next 100 guests see?',
  T(480,285,'1 worker',{c:62,m:m.do})+T(1440,285,'4 workers',{c:62,m:m.luc})+b(1,luoi(250,330,460,[[100,m.do]],{n:100,cot:10})+md('a',T(480,890,'100 turned away',{c:58,m:m.do})))+b(2,luoi(1210,330,460,[[100,m.luc]],{n:100,cot:10})+T(1440,890,'0 turned away',{c:58,m:m.luc}))+b(3,o2(780,480,360,190,'4 cooks','1 of them new',m.nau,{c:60,cp:44})), 3);

them('cha', 'Người đứng cửa', [
  'Người mới ấy ở đâu ra? {1}Tiến trình cha liên tục hỏi từng worker còn sống không.',
  '{2}Có đứa không trả lời, nó {a}bật ngay một worker mới vào chỗ trống.',
  '{3}Còn chạy một tiến trình duy nhất thì chẳng có cha nào cả.', 'Người nấu ngã là xe tắt đèn, cho tới khi có ai đó nhớ ra mà quay lại.'
], 'The parent keeps asking and replaces the dead',
  tt([['Parent','eye',m.nau],['worker 2','chef-hat',m.lam],['worker 5','chef-hat',m.luc]],[[1,2,'still alive?',1,{m:m.nau}],[2,1,'yes',1,{tra:1,m:m.luc}],[1,2,'still alive?',2,{m:m.nau,rot:true}],[1,3,'start a new one',2,{m:m.luc,mk:'a'}],['ghi',1,'1 process: no parent',3,{m:m.do}]],{c:56,bw:380}), 3);

them('trong', 'Ai trông người trông', [
  'Nghe tới đây bạn hỏi ngay: vậy người đứng cửa mà xỉu thì sao?',
  '{1}Khi ấy tới lượt hệ điều hành. {2}Trên máy chủ thường là systemd với dòng tự khởi động lại, {3}còn trong Docker là chính sách khởi động lại của container.',
  '{a}Phải có một trong hai, kể cả khi bạn chỉ chạy một worker.',
  'Chuỗi trông nom này dừng ở máy chủ, còn chính cái máy thì phải có người khác canh.'
], 'Something must restart the parent too',
  (()=>{const S=sodo();return S.nut('w',340,560,'Workers',{ic:'chef-hat',w:400,h:250,c:62,m:m.lam})+S.nut('p',930,560,'Parent',{ic:'eye',w:400,h:250,c:62,m:m.nau})+S.day('p','w',{day:12,m:m.nau})+b(1,T(1560,250,'Operating system',{c:58,m:m.luc}))+b(2,S.nut('s',1560,400,'systemd',{w:520,h:220,c:62,m:m.luc,p:'Restart=always',cp:48})+S.day('s','p',{m:m.luc,day:12}))+b(3,S.nut('d',1560,720,'Docker',{w:520,h:220,c:62,m:m.luc,p:'restart: unless-stopped',cp:44})+S.day('d','p',{m:m.luc,day:12}))+md('a',T(630,850,'Pick one, even with 1 worker',{c:56,m:m.do}))})(), 4);

them('gunicorn', 'Thế còn Gunicorn', [
  'Đọc hướng dẫn cũ, bạn sẽ gặp Gunicorn đi kèm Uvicorn. {1}Hồi trước Uvicorn chưa biết thay tiến trình đã chết, nên Gunicorn làm hộ phần đứng cửa.',
  '{2}Nay Uvicorn tự làm được, {a}lớp ghép nối cũ đã bị đánh dấu lỗi thời.',
  '{3}Công ty bạn vẫn quen Gunicorn thì cũng ổn, nó có loại worker riêng cho ứng dụng bất đồng bộ. Dự án mới thì một mình Uvicorn là đủ.'
], 'Gunicorn used to do the parent’s job',
  term(90,225,1740,680,'which command?',m.luc,[{b:1,s:'# then: Uvicorn could not replace a dead worker'},{b:1,s:'gunicorn main:app -k «d:uvicorn.workers.UvicornWorker»'},'',{b:2,s:'# now: one tool is enough'},{b:2,s:'«v#a:uvicorn main:app --workers 4»'},'',{b:3,s:'# also fine: Gunicorn with its own ASGI worker'},{b:3,s:'gunicorn main:app -k asgi -w 2'}],{c:54,cach:76}), 4);

them('doan2', 'Nhân lên thành mấy', [
  'Mỗi worker có kho kết nối riêng: giữ sẵn mười, lúc đông mượn thêm mười. Bạn chạy bốn worker.',
  'Lúc căng nhất, cơ sở dữ liệu nhận bao nhiêu kết nối? Mười, hai mươi, hay tám mươi?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tám mươi. Kho nằm trong bộ nhớ của từng worker nên chẳng ai dùng chung với ai, có mấy người nấu là có ngần ấy cái tủ.'
], '4 workers, pool 10 + 10 each. How many connections?',
  cau3(hoiH('database'),460,['10','20','80'],2,'tutor/nghi'), 5);

them('nhan', 'Hai cái trần', [
  'Thêm worker thì phải làm phép nhân trước.',
  '{1}PostgreSQL mặc định cho cả nhà dùng chung một trăm kết nối, {a}riêng bạn có thể ôm tới tám mươi.',
  '{2}Bộ nhớ cũng vậy. Mỗi worker nạp lại mọi thứ một lần, hai trăm mega nhân bốn là tám trăm, trong khi máy chỉ có chừng một giga.',
  'Cơ sở dữ liệu mà ở chung máy ấy thì hai bên giẫm chân nhau suốt.'
], 'Multiply before you add workers',
  b(1,T(960,280,'Connections:  4 × (10 + 10) = 80',{c:62,m:m.do})+md('a',muc(170,340,1580,'',.8,'80 of 100',{m:m.do})))+b(2,T(960,610,'Memory:  4 × 200 MB = 800 MB',{c:62,m:m.cam})+muc(170,670,1580,'',.8,'800 MB of about 1 GB',{m:m.cam})), 5);

them('ban', 'Mỗi người một cuốn sổ', [
  'Thứ gì để trong biến của Python thì mỗi worker có một bản.',
  '{1}Bộ đếm lượt gọi, danh sách người nghe, giới hạn tốc độ, bạn đã gặp cả ở mấy chương trước.',
  '{2}Đoạn khởi động cũng chạy đủ bốn lần. Trong đó có lệnh hẹn gửi thư mỗi sáng thì {a}khách nhận bốn lá thư giống hệt nhau.',
  'Lịch sự gấp bốn lần, mà nghe như làm phiền. Việc chỉ cần một lần thì để cho bên lo lịch riêng.'
], 'What lives in memory exists four times',
  [0,1,2,3].map((i)=>hop(110+i*435,240,395,300,{n:m.nenLam,v:m.lam,day:8,r:26})+T(307+i*435,310,'worker '+(i+1),{c:54,m:m.lam})).join('')+b(1,[0,1,2,3].map((i)=>bt('notebook-pen',307+i*435,430,120,m.nau)).join(''))+b(2,[0,1,2,3].map((i)=>ten(307+i*435,560,307+i*435,650,{day:10})+bt('mail',307+i*435,730,130,m.do)).join('')+md('a',T(960,890,'4 identical letters',{c:62,m:m.do}))), 5);

them('baonhieu', 'Bắt đầu từ số nhân', [
  'Vậy mấy người là vừa? {1}Bắt đầu bằng số nhân của bộ xử lý, {2}rồi đo và chỉnh. Nhiều hơn thì trong xe chật, họ chỉ giẫm lên chân nhau.',
  '{3}Còn trong Kubernetes, hệ thống lo chạy nhiều container, người ta thường {a}để mỗi container một worker rồi tăng số container.',
  'Khi đó phần đếm quân số đã có người khác lo, bạn khỏi cần đếm hai lần.'
], 'Start with the number of cores, then measure',
  cot([['cpu','Count cores','workers = cores',m.lam],['gauge','Measure','Chapter 13',m.cam],['boxes','Kubernetes','1 worker, more containers',m.luc,'a']],{tu:1}), 5);

them('treo', 'Còn đứng mà không nấu', [
  'Khó chịu nhất là người nấu vẫn đứng đó, mắt mở, mà tay không động đậy.',
  '{1}Uvicorn hỏi dấu hiệu sống, đứa nào im quá năm giây thì bị thay.', '{2}Nhưng người trả lời câu hỏi ấy {a}là một luồng phụ, vòng lặp chính có kẹt cứng nó vẫn đáp là khoẻ.',
  '{3}Vì vậy cần thêm một người bên ngoài gọi thử một đường kiểm sức khoẻ. Phải bưng ra được món thì mới tính là đang nấu.'
], 'Alive is not the same as working',
  b(1,dongho(330,480,170,.35,'5 s',m.lam,{})+T(330,770,'no answer: replaced',{c:48}))+b(2,o2(620,310,560,170,'Side thread','“I am fine”',m.luc,{c:58,cp:46})+o2(620,540,560,170,'Event loop','stuck',m.do,{c:58,cp:46,mk:'a'})+T(900,820,'both inside one worker',{c:48}))+b(3,o2(1290,525,500,200,'GET /health','asked from outside',m.nau,{c:58,cp:46,ic:'heart-pulse'})+ten(1285,625,1190,625,{day:12})), 6);

them('kexau', 'Cửa hông của xe', [
  'Bạn đã đặt Nginx làm ô cửa bán hàng phía trước, có khoá, có giới hạn. {1}Khách thường thì đi qua đó.',
  '{2}Kẻ xấu đi một vòng quanh xe, gõ thử từng chỗ, và {a}cổng của ứng dụng trả lời hắn luôn.',
  'Hoá ra có người lỡ cho nó nghe ở mọi địa chỉ.', '{3}Từ cửa hông ấy, không còn mã hoá, không giới hạn cỡ, cũng chẳng giới hạn số lần thử đăng nhập.'
], 'Port 8000 answers beside Nginx, not behind it',
  (()=>{const S=sodo();return S.nut('n',980,360,'Nginx',{ic:'shield-check',w:420,h:220,c:62,m:m.luc})+S.nut('a',1600,560,'App :8000',{ic:'server',w:420,h:240,c:58,m:m.lam})+S.day('n','a',{m:m.luc,day:11})+b(1,S.nut('k',310,360,'Guest',{ic:'user',w:360,h:220,c:60,m:m.nau})+S.day('k','n',{m:m.luc,day:11}))+b(2,S.nut('x',310,740,'Attacker',{ic:'user-x',w:360,h:220,c:60,m:m.do})+md('a',mt(510,770,1370,650,'',m.do,{day:14})))+b(3,T(1010,870,'no HTTPS, no size limit, no rate limit',{c:52,m:m.do}))})(), 7);

them('phong', 'Bịt cửa hông', [
  'Cách phòng gọn thôi. {1}Nginx cùng máy thì cho ứng dụng chỉ nghe ở địa chỉ nội bộ. {2}Trong Docker thì chỉ mở cổng của Nginx ra ngoài.',
  '{3}Đừng bảo Uvicorn tin mọi nơi gửi chuyển tiếp.', 'Tin như thế thì kẻ xấu tự ghi địa chỉ người gửi, và lần thử mật khẩu nào cũng thành khách mới.',
  '{4}Rồi {a}đứng từ một máy khác mà gọi thử, phải không vào được mới yên.'
], 'Check it from another machine',
  term(90,225,1740,660,'server',m.luc,['# same machine as Nginx',{b:1,s:'uvicorn main:app «v:--host 127.0.0.1»'},'',{b:2,s:'# Docker: publish only the Nginx port'},{b:3,s:'# never  «d:--forwarded-allow-ips "*"»'},'',{b:4,s:'$ curl http://your-server:8000/'},{b:4,s:'«v#a:# must fail»'}],{c:56,cach:74}), 7);

them('cty', 'Bốn câu trước khi tăng', [
  'Ở Sao Mai Express, ai muốn tăng số worker thì phải trả lời vài câu.',
  '{1}API đang tính toán hay đang chờ? {2}Số kết nối nhân lên có quá trần không? {3}Có gì nằm trong bộ nhớ mà mỗi người sẽ giữ một bản không?',
  '{4}Và nếu cả tiến trình cha biến mất thì {a}cái gì bật nó dậy?',
  'Trả lời được bốn câu mới đổi con số, chứ đổi trước rồi cầu may thì khói lắm.'
], 'Four questions before changing the number',
  [['cpu','Thinking or waiting?',m.lam],['database','Connections × workers?',m.cam],['notebook-pen','Anything kept in memory?',m.nau],['refresh-cw','What restarts the parent?',m.luc,'a']].map(([ic,t,c,k],i)=>b(i+1,o2(90+(i%2)*880,240+Math.floor(i/2)*330,860,300,t,'',c,{c:58,ic,mk:k}))).join(''), 8);

them('pv', 'Phỏng vấn về worker', [
  '“Vì sao em chạy nhiều worker?”',
  '{1}“Dạ hai lý do.', 'Việc tính toán chạy được song song thật, và {a}khi một tiến trình chết thì còn cái khác phục vụ, tiến trình cha sẽ thay người mới.”',
  '“Vậy sao em không để hẳn ba mươi worker?”',
  '{2}“Vì bộ nhớ và số kết nối cũng nhân ba mươi. Em bắt đầu bằng số nhân của máy rồi đo.”'
], '“Why do you run several workers?”',
  pvH('users','Parallel work, and a spare when one dies','“More is always faster”'), 8);

them('bt', 'Tự làm người đứng cửa', [
  'Bạn viết một hàm giữ cho nhiều chương trình luôn chạy. Mỗi giây nó nhìn năm lần, thấy cái nào chết thì bật lại.',
  'Trong bài thử có một chương trình bật lên là chết ngay.', 'Bật lại mãi thì mất trọn một nhân xử lý, nên chết ba lần là bỏ cuộc với nó.',
  'Hết giờ thì tắt tất cả cho lịch sự và trả về số lần đã bật lại. Làm đúng thì ra con số ba.'
], 'Write the parent yourself: new starts: 3',
  viec('door.py: keep_open(commands, seconds)',['Popen starts, poll() looks, 5 times a second','Give up after 3 deaths','Terminate all, return the new starts'],'coder/viet'), 8);

them('tom', 'Chất lên chiếc xe nào', [
  '{1}Một tiến trình chết phải có cái thay, {2}và phải có ai trông cả người trông.', '{3}Thêm worker thì nhân số kết nối và bộ nhớ, {4}còn cổng của ứng dụng thì giấu sau Nginx.',
  'Quân số đủ rồi, nhưng mọi thứ vẫn bày trong căn bếp ở nhà bạn.',
  'Muốn chở đi thì phải đóng thùng, và thùng nặng quá thì xe chẳng leo nổi dốc. Xếp gì vào, bỏ gì lại đây?'
], 'More cooks, one door, someone who counts',
  tom4([['refresh-cw','Replace','The dead worker',m.luc,m.nenLuc],['eye','Watch','The parent too',m.nau,m.nenCam],['x','Multiply','Pool and memory',m.cam,m.nenCam],['lock','Hide','Port 8000',m.do,m.nenDo]],'coder/mung','Next: packing').replaceAll('font-size="38"','font-size="44"'), 8);
