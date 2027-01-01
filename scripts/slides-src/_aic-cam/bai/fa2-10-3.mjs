import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 10.3 — Biến môi trường và secret ở production. Số lấy từ: goc/fa-10-3.vi.txt (take_off.py, from_files.py, close_the_door.py, 10-3-lab)
export const meta={so:'10.3',slug:'10-03-bien-moi-truong-prod',web:'fa-10-3-bien-moi-truong-prod',ten:'Đưa chìa khoá cho ứng dụng lúc khởi động',en:'Production settings and secrets',icon:'🔑',moc:'Chìa khoá',sau:'10.4 · Lên máy chủ sau Nginx',chuong:CH[10],
bar:[['key-round','Test key'],['shield-check','Strict'],['route','Ways in'],['circle-help','Which wins'],['heart-pulse','Two questions'],['refresh-cw','Restart loop'],['eye','Says too much'],['flag','Practice']],
hoi:['Kiểm cả cơ sở dữ liệu trong câu hỏi còn sống không?','Xem người hỏi sẽ làm gì khi nghe câu trả lời là không.','Bật lại ứng dụng có làm cơ sở dữ liệu khoẻ lên không?'],lienKet:[['Docker','cuongthai.com/courses/docker','baduong']]};

them('on', 'Chìa nhựa của tiệm khoá', [
  'Trên ổ khoá của căn nhà mới vẫn cắm chiếc chìa nhựa dùng thử của tiệm. Cả nhóm dọn nhà đứng khựng lại, thùng còn trên vai.',
  'Chiếc chìa ấy tiệm nào cũng phát, nên ai trong phố cũng có thể có một cái y hệt.',
  'Ứng dụng của bạn cũng hay dọn lên máy chủ với đúng chiếc chìa để tập.', 'Phim này mình cho nó tự soát ổ khoá trước khi mở cửa, rồi đưa chìa thật vào mà không ai nhìn thấy.'
], bia('New house,\nold test key','Production settings and secrets',bt('house',1420,360,320,m.nau)+bt('key-round',1680,330,160,m.cam)+nv('reviewer/ngac',1450,945,370)));

them('macdinh', 'Quên thì rơi vào đâu', [
  'Ai cũng có lúc quên đặt một cài đặt. Câu hỏi hay hơn là quên rồi thì ứng dụng rơi vào chế độ nào?',
  '{1}Mặc định dễ dãi thì trên máy chủ nó mở cửa đón cả phố, mà bạn chẳng hay.',
  '{2}Mặc định nghiêm thì ở bàn làm việc nó càu nhàu, {a}bạn mất một phút đặt lại cho đúng.',
  'Thà cánh cửa tự khoá khi quên, còn hơn tự mở. Kẹt ngoài cửa thì bực thật, nhưng còn đủ đồ đạc.'
], 'If you forget, land on the strict side',
  (()=>{const S=sodo();return S.nut('q',330,540,'You forgot',{ic:'circle-help',w:440,h:260,c:62,m:m.nau,p:'TRADON_MODE',cp:46})+b(1,S.nut('d',1330,370,'Default: dev',{w:900,h:230,c:62,m:m.do,p:'an open door on the server',cp:50})+S.day('q','d',{m:m.do,day:12}))+b(2,S.nut('p',1330,720,'Default: production',{w:900,h:230,c:62,m:m.luc,p:'one minute lost at your desk',cp:50,mk:'a'})+S.day('q','p',{m:m.luc,day:12}))})(), 1);

them('lop', 'Danh sách soát trước cửa', [
  'Lớp Settings bạn đã quen giờ nghiêm hơn. {1}Chế độ không ghi gì thì là production.',
  '{2}Khoá ký vé phải đủ ba mươi hai ký tự, thiếu là không chạy.',
  '{3}Rồi ở production có thêm một hàm soát cuối: {a}tài liệu API còn mở, hoặc khoá có chữ để tập, thì từ chối khởi động.',
  'Kiểu dữ liệu giấu chữ giúp khoá không in ra màn hình. Nó in mấy dấu sao, trông bí ẩn mà lành.'
], 'Settings refuse to start with something forgotten',
  term(90,225,1740,700,'settings.py',m.lam,[{b:1,s:'mode: Literal["dev", "production"] = «v:"production"»'},'database_url: SecretStr',{b:2,s:'token_key: Annotated[SecretStr, Field(min_length=32)]'},'show_docs: bool = False',{b:3,s:'if self.mode == "dev": return self'},{b:3,s:'if self.show_docs:'},{b:3,s:'    raise ValueError(«v#a:"no open /docs in production"»)'},{b:3,s:'if "practice" in …:'},{b:3,s:'    raise ValueError(«v:"this token_key is a practice key"»)'}],{c:52,cach:72}), 1);

them('thu', 'Bốn lần xin mở cửa', [
  'Bài chữ thử bốn lần. {1}Không đặt gì cả: đứng yên, và nói rõ thiếu địa chỉ cơ sở dữ liệu với khoá.',
  '{2}Mang khoá để tập từ bàn làm việc lên: đứng yên. {3}Quên đóng tài liệu: đứng yên.',
  '{4}Đủ hết thì chạy, và {a}khoá chỉ hiện ra mười dấu sao.',
  'Hỏng ngay lúc khởi động, kèm lời giải thích, dễ chịu hơn hẳn chạy êm rồi hỏng lúc nửa đêm.'
], 'Fail at the start, and say what is missing',
  term(90,225,1740,700,'take_off.py',m.nau,[{b:1,s:'nothing set: «d:stays on the ground»'},{b:1,s:'    database_url | Field required'},{b:1,s:'    token_key | Field required'},{b:2,s:'the key from the desk: «d:stays on the ground»'},{b:3,s:'docs left open: «d:stays on the ground»'},{b:4,s:'complete: «x:takes off», mode production,'},{b:4,s:'          key «v#a:**********»'}],{c:56,cach:90}), 2);

them('docs', 'Giấu bản đồ cho hết', [
  'Tắt trang tài liệu rồi, đã kín chưa? Trang ấy chỉ là tờ bìa.',
  '{1}Danh sách đầy đủ mọi đường nằm trong một tệp khác, là bản mô tả mà trang tài liệu đọc.',
  '{2}Giấu trang mà quên tệp thì {a}người lạ vẫn đọc được cả bản đồ ngôi nhà, chỉ thiếu mỗi phần trang trí.',
  'Nên trên máy chủ mình tắt cả hai, bằng cùng một công tắc trong Settings.'
], 'Hiding /docs is not enough',
  (()=>{const S=sodo();return S.nut('x',330,560,'Stranger',{ic:'user',w:420,h:260,c:62,m:m.nau})+b(1,S.nut('d',1250,360,'/docs',{ic:'book-open',w:760,h:220,c:66,m:m.luc})+S.day('x','d',{m:m.luc,net:'16 14',day:11})+T(1700,375,'off',{c:62,m:m.luc,a:'start'}))+b(2,S.nut('o',1250,740,'/openapi.json',{ic:'map',w:760,h:220,c:62,m:m.do})+S.day('x','o',{m:m.do,day:12})+md('a',T(1680,755,'open',{c:62,m:m.do,a:'start'})))})(), 2);

them('baduong', 'Ba cách trao chìa', [
  'Chìa không nằm trong thùng, vậy nó vào nhà bằng đường nào? Có ba cách quen dùng.',
  '{1}Biến môi trường: nơi nào cũng hiểu, một dòng là xong. {2}Tệp bí mật: {a}chỉ ai được quyền đọc tệp mới thấy.',
  '{3}Két của nền tảng: đổi khoá ở một chỗ, có sổ ghi ai đã lấy, đổi lại phải nuôi thêm một thứ luôn chạy.',
  'Mới bắt đầu thì hai cách đầu đủ dùng, đừng mua két sắt để cất một chiếc chìa xe đạp.'
], 'Three ways to hand over a key',
  bang2(['Way','You get','Watch out'],[['Variable','Works everywhere','Easy to see',m.cam],['File','Only its reader sees it','File rights',m.luc,['a',1]],['Vault','One place, a log','One more service',m.lam]],{tu:1,chia:[.24,.42,.34],c:58}).replaceAll('font-size="40"','font-size="46"'), 3);

them('lo', 'Biến môi trường hay bị thấy', [
  'Biến môi trường tiện, nhưng nhiều con mắt nhìn được nó.',
  '{1}Ai chạy được lệnh soi container thì đọc thấy nguyên văn. {2}Tiến trình con sinh ra cũng thừa hưởng hết.',
  '{3}Khó chịu nhất là {a}bộ báo lỗi hay chụp luôn cả biến môi trường rồi gửi đi nơi khác.',
  'Nó giống tờ giấy dán trên tủ lạnh. Trong nhà thì tiện, còn khách đến chơi cũng đọc được.'
], 'Who else can read an environment variable?',
  (()=>{const S=sodo();return S.nut('e',400,560,'TOKEN_KEY=…',{ic:'sticky-note',w:560,h:280,c:58,m:m.cam})+[['docker inspect','terminal',m.nau],['child processes','git-fork',m.lam],['error reports','bug',m.do]].map(([t,ic,c],i)=>b(i+1,S.nut('n'+i,1380,330+i*230,t,{ic,w:700,h:190,c:58,m:c,mk:i===2?'a':undefined})+S.day('e','n'+i,{m:c,day:11}))).join('')})(), 3);

them('doan1', 'Hai chiếc chìa cùng tên', [
  'Bạn đã chuyển khoá sang tệp, đẹp đẽ gọn gàng. Nhưng trên máy chủ vẫn sót biến môi trường cũ, cùng tên, mang chiếc khoá để tập.',
  'Pydantic sẽ dùng cái nào? Dùng tệp vì mới hơn, dùng biến, hay báo lỗi vì trùng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Dùng biến. Biến môi trường thắng tệp, và nó thắng trong im lặng.'
], 'A file and a variable share one name. Which wins?',
  cau3(hoiH('key-round'),460,['The file','The variable','An error about both'],1,'builder/nghi'), 4);

them('tep', 'Đọc chìa từ tệp', [
  'Chuyển sang tệp thì lớp Settings không phải sửa chữ nào. {1}Bạn chỉ cần chỉ cho nó thư mục.',
  '{2}Trong đó mỗi tệp mang tên một cài đặt, nội dung là giá trị. Khoá trong bài đọc vào đủ bốn mươi ba ký tự.',
  '{3}Tệp thì chỉ người dùng chạy ứng dụng được đọc. Và nhớ {a}gỡ biến cũ đi, vì bạn vừa thấy ai thắng rồi đấy.',
  'May là hàm soát chìa để tập vẫn đứng gác ở cửa.'
], 'The same class reads a folder of files',
  term(90,225,1740,260,'main.py',m.lam,[{b:1,s:'settings = Settings(«v:_secrets_dir="/run/secrets"»)'}],{c:58})+b(2,o2(90,540,850,170,'tradon_database_url','',m.nau,{c:58,ic:'file-key'})+o2(90,740,850,170,'tradon_token_key','',m.nau,{c:58,ic:'file-key'}))+b(3,o2(1010,540,820,170,'Readable by app only','',m.luc,{c:58,ic:'lock'})+o2(1010,740,820,170,'Remove the old variable','',m.do,{c:56,ic:'trash-2',mk:'a'})), 4);

them('haihoi', 'Có nhà không, mời vào chưa', [
  'Dọn xong rồi, cứ vài giây lại có người gõ cửa, và họ hỏi hai câu khác nhau.',
  '{1}Câu đầu: có ai trong nhà không? Nghe trả lời không thì người ấy phá cửa, tức là giết tiến trình rồi bật lại.',
  '{2}Câu sau: đã tiếp khách được chưa? {a}Chưa thì họ chỉ đứng chờ, tạm chưa đưa khách vào.',
  'Cùng một chữ không, mà một bên bật lại, một bên chờ. Trả lời lẫn là to chuyện.'
], 'Two questions, two very different reactions',
  bang2(['','Who asks','If the answer is no'],[['/health/live','The restarter','Kill it, start again',m.do],['/health/ready','Who sends guests','No guests for now',m.luc,['a',2]]],{tu:1,chia:[.32,.31,.37],c:58}).replaceAll('font-size="40"','font-size="46"'), 5);

them('bagiay', 'Ba giây mất cơ sở dữ liệu', [
  'Bài chữ đóng cửa cơ sở dữ liệu ba giây, và hỏi cả hai câu suốt lúc ấy.',
  '{1}Câu còn sống trả lời khoẻ từ đầu tới cuối, vì nó chỉ hỏi về chính nó. {2}Câu sẵn sàng đổi sang chưa, rồi {a}tự trở lại khi cửa mở.',
  '{3}Tiến trình chẳng cần ai bật lại. Kho kết nối tự vứt những đường dây đã chết và nối dây mới.'
], 'live stays green, ready goes red and comes back',
  truc(330,700,1440,[],{})+T(110,390,'live',{c:62,a:'start',giua:true,m:m.luc})+T(110,570,'ready',{c:62,a:'start',giua:true,m:m.lam})+[[1,'1 s'],[4,'4 s']].map(([k,t])=>`<path data-hinh="1" d="M${330+1440*k/6} 300 V730" stroke="${m.nhat}" stroke-width="6" stroke-dasharray="14 12"/>`+T(330+1440*k/6,790,t,{c:52})).join('')+T(330+1440*2.5/6,275,'database closed',{c:50,m:m.do})+b(1,khuc(330,330,1440,120,0,1,'200',m.luc))+b(2,khuc(330,510,1440,120,0,1/6,'200',m.luc)+khuc(330,510,1440,120,1/6,4/6,'503',m.do)+md('a',khuc(330,510,1440,120,4/6,1,'200',m.luc)))+b(3,T(1050,900,'pool_pre_ping: same process, new connections',{c:54,m:m.nau})), 5);

them('doan2', 'Người bật lại hỏi nhầm', [
  'Có người nối nhầm dây: người lo bật lại đi hỏi câu sẵn sàng, câu có kiểm cả cơ sở dữ liệu.',
  'Cơ sở dữ liệu nghỉ ba giây thì ứng dụng sẽ ra sao? Đứng chờ rồi chạy tiếp, bị giết đi bật lại, hay chỉ chậm hơn chút?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Bị giết rồi bật lại, dù nó chẳng bệnh gì. Mà bật lại thì cơ sở dữ liệu cũng đâu có khoẻ lên.'
], 'The restarter asks /ready. The database naps 3 s.',
  cau3(hoiH('refresh-cw'),460,['It waits, then goes on','It is killed and restarted','It is only a bit slower'],1,'buddy/nghi'), 6);

them('giet', 'Ba giây thành mấy phút', [
  'Tệ hơn nữa, máy nào cũng dùng chung cơ sở dữ liệu ấy.', '{1}Vậy là cả dàn trả lời chưa cùng một lúc, {2}và {a}cả dàn bị giết cùng một lúc.',
  '{3}Bật lên, cơ sở dữ liệu còn mệt, lại bị giết tiếp. Cơn chợp mắt ba giây kéo thành mấy phút cả trang nằm im.',
  'Cho nên câu còn sống chỉ được hỏi về chính nó, tuyệt đối không hỏi hộ ai.'
], 'A 3 second nap becomes minutes of silence',
  b(1,doimay(110,280,500,300,4,{cot:2,m:m.lam,chu:()=>'503'})+T(360,660,'all say 503',{c:54,m:m.cam}))+b(2,ten(640,430,760,430,{day:13})+md('a',doimay(790,280,500,300,4,{cot:2,hong:[0,1,2,3],chu:()=>''}))+T(1040,660,'all killed',{c:54,m:m.do}))+b(3,ten(1320,430,1420,430,{day:13})+tron('refresh-cw',1600,430,140,m.do)+T(1600,660,'again and again',{c:54,m:m.do})+T(960,850,'live must ask only about itself',{c:62,m:m.luc})), 6);

them('ma', 'Hai đường ngắn ngủn', [
  'Mã cho hai câu hỏi ngắn tới mức hơi ngượng. {1}Câu còn sống trả về một câu cố định, chẳng đụng tới ai.',
  '{2}Câu sẵn sàng chạy một truy vấn bé xíu xuống cơ sở dữ liệu. {3}Hỏng thì trả {a}đúng hai chữ chưa sẵn sàng.',
  '{4}Nhớ đặt giới hạn thời gian cho cả việc nối lẫn truy vấn, chứ người hỏi thăm sức khoẻ mà bị giữ lại nửa tiếng thì kỳ lắm.'
], 'One asks itself, the other asks the database',
  term(90,225,1740,690,'main.py',m.luc,[{b:1,s:'@app.get("/health/live")'},{b:1,s:'async def live(): return {"ok": True}'},'',{b:2,s:'@app.get("/health/ready")'},{b:2,s:'def ready():'},{b:2,s:'    … db.execute(text("SELECT 1"))'},{b:3,s:'    … raise HTTPException(503, «v#a:"not ready"»)'},'',{b:4,s:'# connect_timeout 2 s, statement_timeout 1 s'}],{c:54,cach:70}), 6);

them('curl', 'Trong thùng không có curl', [
  'Có một cái bẫy làm mất cả buổi chiều. {1}Bạn chép dòng kiểm sức khoẻ dùng curl vào cấu hình Docker.',
  '{2}Bản slim không cài curl, cũng chẳng có wget. {a}Lệnh lần nào cũng hỏng, và container bị dán nhãn ốm dù khoẻ re.',
  '{3}Thứ có sẵn là Python, nên mình dùng luôn thư viện chuẩn của nó để hỏi. Gặp mã lỗi thì nó tự thoát với tín hiệu hỏng.'
], 'The slim image has Python, but no curl',
  b(1,term(90,240,1740,200,'health check',m.do,['«d:curl» -f http://127.0.0.1:8000/health/live'],{c:60}))+b(2,o2(90,480,1740,140,'curl: not found   →   “unhealthy” forever','',m.do,{c:60,mk:'a'}))+b(3,term(90,680,1740,240,'health check',m.luc,['python -c "import urllib.request as r;','           r.urlopen(\'http://127.0.0.1:8000/health/live\')"'],{c:52,cach:74})), 6);

them('kexau', 'Chủ nhà nhiệt tình quá', [
  'Đường kiểm sức khoẻ không cần đăng nhập, nên kẻ xấu gõ cửa đó trước tiên.',
  '{1}Có nhà trả lời nhiệt tình quá mức: không nối được máy này, sai mật khẩu của người dùng kia.', '{2}Hắn vừa hỏi một câu mà {a}có luôn địa chỉ, tên đăng nhập và loại cơ sở dữ liệu.',
  '{3}Lại thêm, mỗi lần hỏi tốn một đường nối xuống cơ sở dữ liệu. Hắn hỏi một nghìn lần mỗi giây thì cửa kẹt luôn.'
], 'A polite error message gives away the house',
  b(1,term(90,235,1740,250,'GET /health/ready',m.do,['{"db": "connection to «d:<address>» failed:','  password authentication failed for user «d:api»"}'],{c:54,cach:78}))+b(2,md('a',[['map-pin','Address',m.do],['user','User name',m.cam],['database','Database',m.nau]].map(([ic,t,c],i)=>tron(ic,330+i*330,630,74,c)+T(330+i*330,765,t,{c:48,m:c})).join('')))+b(3,o2(1290,560,540,220,'× 1000 per second','each takes a connection',m.do,{c:54,cp:42})), 7);

them('phong', 'Nói ít, nhớ lâu', [
  'Cách phòng là ít lời lại. {1}Với bên ngoài chỉ nói sẵn sàng hay chưa, {2}còn lý do thì ghi vào nhật ký cho người nhà đọc.',
  '{3}Nginx chặn luôn đường ấy từ ngoài phố. Dịch vụ canh ở xa thì cho nó một đường vô hại khác.',
  '{4}Và {a}nhớ câu trả lời chừng một giây. Mười người hỏi cùng lúc thì xuống hỏi cơ sở dữ liệu một lần thôi, chín người kia nghe ké.'
], 'Say little outside, remember the answer',
  [['message-square','ready / not ready','nothing more',m.luc],['notebook-pen','The reason','goes into the log',m.lam],['shield','Nginx','no /health/ from outside',m.nau],['timer','1 second','10 callers, 1 check',m.cam,'a']].map(([ic,t,p,c,k],i)=>b(i+1,o2(90+(i%2)*880,240+Math.floor(i/2)*330,860,300,t,p,c,{c:66,cp:50,ic,mk:k}))).join(''), 7);

them('cty', 'Tờ giấy trước giờ lên máy chủ', [
  'Ở nhóm Sao Mai, chẳng ai phải nhớ giùm ai. {1}Danh sách soát nằm trong mã, quên gì thì ứng dụng tự nói.',
  '{2}Khoá của máy chủ và khoá ở bàn làm việc khác nhau hoàn toàn. {3}Mỗi khoá có một người biết cách đổi, và đã đổi thử ít nhất một lần.',
  '{4}Còn sống và sẵn sàng thì {a}nối đúng người hỏi, và có người thử đóng cửa cơ sở dữ liệu xem dàn máy cư xử ra sao.'
], 'Four habits before going live',
  [['list-checks','The checklist lives in code',m.lam],['key-round','Desk key ≠ server key',m.cam],['refresh-cw','Someone has changed a key once',m.nau],['database','We tried closing the database',m.luc,'a']].map(([ic,t,c,k],i)=>b(i+1,o2(190,235+i*172,1540,152,t,'',c,{c:62,ic,mk:k}))).join(''), 8);

them('pv', 'Phỏng vấn: sống và sẵn sàng', [
  '“Hai đường kiểm sức khoẻ khác nhau chỗ nào?”',
  '{1}“Dạ, một đường hỏi tiến trình còn đó không, hỏng thì bật lại. Đường kia hỏi {a}nhận khách được chưa, chưa thì tạm ngưng đưa khách.”',
  '“Vậy đường còn sống có nên kiểm cơ sở dữ liệu không?”',
  '{2}“Không ạ. Cơ sở dữ liệu nghỉ một chút là cả dàn bị giết oan, mà bật lại cũng chẳng giúp gì.”'
], '“What is the difference between live and ready?”',
  pvH('heart-pulse','live: restart me.  ready: send no guests yet','“live also checks the database”'), 8);

them('bt', 'Ba người bạn, một câu trả lời', [
  'Ứng dụng cần cơ sở dữ liệu, bộ nhớ đệm và nhà cung cấp tin nhắn. Bạn viết hàm hỏi cả ba cùng lúc, mỗi nơi có hạn giờ riêng.',
  'Kết quả chỉ được là ổn, hỏng hoặc quá chậm, không lọt một chữ nào của lỗi gốc.',
  'Sau đó viết thêm lớp biết nhớ câu trả lời trong chốc lát. Mười người gọi cùng lúc mà phép kiểm chỉ chạy một lần là đạt.'
], 'Ask three services at once, remember the answer',
  viec('readiness.py',['look(checks, seconds): ok, failed, too slow','No text of the error in the result','Remembered: ten callers, asked 1'],'coder/viet'), 8);

them('tom', 'Nhà mới có mặt tiền', [
  '{1}Quên thì rơi vào chế độ nghiêm. {2}Chìa vào lúc khởi động, qua biến hoặc tệp.', '{3}Còn sống thì chỉ hỏi chính mình, sẵn sàng thì hỏi cả cơ sở dữ liệu. {4}Với người lạ thì nói ít thôi.',
  'Chìa đã đúng, cửa đã khoá, nhưng nhà còn nằm trong hẻm, chưa ai ghé được.',
  'Giờ phải có mặt tiền nhìn ra phố, và một người đứng đón khách. Ai đứng đó nhỉ?'
], 'Strict by default, quiet to strangers',
  tom4([['shield-check','Strict','If you forget',m.lam,m.nenLam],['key-round','At start','Variable or file',m.cam,m.nenCam],['heart-pulse','2 questions','live, ready',m.luc,m.nenLuc],['message-square-off','Say little','ready / not ready',m.do,m.nenDo]],'coder/mung','Next: Nginx').replaceAll('font-size="38"','font-size="44"'), 8);
