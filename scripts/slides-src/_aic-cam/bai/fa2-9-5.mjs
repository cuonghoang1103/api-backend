import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 9.5 — Lab 9: bộ test biết đỏ. Số lấy từ: goc/fa-9-5.vi.txt (12 luật, check_lab9.py, thang điểm)
export const meta={so:'9.5',slug:'09-05-lab',web:'fa-9-5-lab',ten:'Lab 9: bộ test biết đỏ',en:'A test suite that can go red',icon:'🔎',moc:'Lab',sau:'10.1 · Uvicorn nhiều worker',chuong:CH[9],
bar:[['bug','32 broken'],['scroll-text','12 rules'],['pencil','Half a line'],['users','Edges, races'],['table-2','Look inside'],['paintbrush','Harmless'],['gauge','Score'],['flag','Practice']],
hoi:['Bộ test xanh hết rồi thì nộp được chưa?','Xem đã có bản hỏng nào làm nó đỏ chưa.','Trong hợp đồng, nửa sau của mỗi câu đã có test nào hỏi tới chưa?'],lienKet:[]};

them('on', 'Ba mươi hai món hỏng', [
  '“Có ba mươi hai món hỏng trộn trong lô này, bạn nhặt giúp nhé.” Bác quản đốc nói xong thì thong thả đi pha trà.',
  'Bạn nhìn hàng đồ chơi bóng loáng, món nào trông cũng ngoan ngoãn như nhau.',
  'Ở lab này bạn chính là người kiểm hàng.', 'API đã viết xong và chạy đúng, việc của bạn là bộ test, và mình sẽ đếm xem nó nhận ra bao nhiêu món hỏng.'
], bia('32 broken toys\nlook just fine','Lab 9: a test suite that can go red',[['toy-brick',1230,m.lam],['car',1450,m.do],['rocket',1670,m.cam]].map(([ic,x,c])=>bt(ic,x,330,160,c)).join('')+nv('tutor/lo',1450,945,380)));

them('api', 'Một ngày của tài xế', [
  'Thứ cần kiểm nằm sẵn trong một tệp, dài chừng hai trăm dòng.',
  'Nó kể một ngày của tài xế.', '{1}Nhận đơn mang đi, {2}giao từng đơn rồi nhắn tin cho người nhận, {3}đếm tiền thu hộ, {4}trong khi {a}văn phòng ngồi nghe bảng tin trực tiếp.',
  'Đọc hết một lượt trước khi viết gì nhé. Bạn sẽ thấy toàn mặt quen, chương nào cũng góp một chút.'
], 'tour.py is finished and correct, you write the tests',
  cot([['truck','Take','up to 6 parcels',m.lam],['package-check','Deliver','then one SMS',m.luc],['banknote','Cash','money collected',m.cam],['radio','Live','the office listens',m.nau,'a']],{tu:1,noi:true}), 1);

them('cham', 'Cỗ máy phá đồ', [
  'Bộ chấm làm việc như một người thợ nghịch ngợm. {1}Nó lấy bản đúng, bẻ hỏng đúng một chỗ, {2}rồi chạy bộ test của bạn.',
  '{3}Bạn đỏ thì tính là đã bắt được món ấy. {4}Vẫn xanh thì món hỏng vừa {a}lọt ra cửa hàng.',
  'Làm vậy ba mươi hai lần. Kiểu kiểm này có tên hẳn hoi: thử bằng cách cố ý gây lỗi.'
], 'Break one thing, run the tests, repeat 32 times',
  (()=>{const S=sodo();return b(1,S.nut('t',330,480,'tour.py',{ic:'file-code',w:440,h:260,c:62,m:m.lam,p:'one line broken',cp:46}))+b(2,S.nut('p',960,480,'Your tests',{ic:'flask-conical',w:440,h:260,c:62,m:m.nau})+S.day('t','p',{day:12}))+b(3,S.nut('r',1600,345,'Red',{w:420,h:220,c:66,m:m.luc,p:'caught, +2',cp:46})+S.day('p','r',{m:m.luc,day:12}))+b(4,S.nut('g',1600,615,'Green',{w:420,h:220,c:66,m:m.do,p:'it slipped out',cp:46,mk:'a'})+S.day('p','g',{m:m.do,day:12}))+T(960,860,'Mutation testing',{c:66,m:m.nau})})(), 1);

them('luat', 'Phiếu tiêu chuẩn mười hai luật', [
  'Muốn biết món nào hỏng thì phải có phiếu tiêu chuẩn, ở đây là mười hai luật.',
  '{1}Bốn luật đầu nói ai được vào và ai được xem. {2}Bốn luật kế nói về chuyện nhận đơn.',
  '{3}Hai luật nữa cho việc giao hàng, {4}một luật tiền nong, một luật bảng tin.',
  'Bạn sót điều gì thì bộ chấm {a}gọi đúng số của luật đó, nên bạn biết quay lại đọc chỗ nào.'
], '12 rules are the contract you test',
  b(1,phan(90,300,1740,200,[['R1 to R4',4,m.lam],['',4,'#dedede'],['',2,'#dedede'],['',2,'#dedede']],{c:60})+T(380,570,'Who may enter',{c:50,m:m.lam}))+b(2,phan(90,300,1740,200,[['R1 to R4',4,m.lam],['R5 to R8',4,m.nau],['',2,'#dedede'],['',2,'#dedede']],{c:60})+T(960,570,'Taking parcels',{c:50,m:m.nau}))+b(3,phan(90,300,1740,200,[['R1 to R4',4,m.lam],['R5 to R8',4,m.nau],['R9, R10',2,m.luc],['',2,'#dedede']],{c:60})+T(1395,570,'Delivery',{c:50,m:m.luc}))+b(4,phan(90,300,1740,200,[['R1 to R4',4,m.lam],['R5 to R8',4,m.nau],['R9, R10',2,m.luc],['R11, R12',2,m.cam]],{c:60})+T(1685,570,'Cash, live',{c:50,m:m.cam}))+md('a',o2(330,700,1260,190,'Missed R6?  Read R6 again.','',m.do,{c:68,ic:'search'})), 2);

them('doan1', 'Một chuyến có đơn hỏng', [
  'Luật sáu kể thế này: tài xế xin mang hai đơn, một đơn tốt, một đơn đã giao từ hôm trước. API phải từ chối cả chuyến.',
  'Bài test cần đòi điều gì? Mã từ chối là đủ, mã từ chối và đơn tốt vẫn còn chờ, hay phải đúng câu chữ báo lỗi?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Phải xem cả đơn tốt. Bản hỏng vẫn nói không, nhưng đã kịp xếp đơn tốt lên xe rồi.'
], 'One good parcel, one bad. What must the test check?',
  cau3(hoiH('truck'),460,['The 409 is enough','409, and the good one still waits','The exact error text'],1,'translator/nghi'), 2);

them('kexau', 'Nửa sau của câu', [
  'Giả sử bạn là kẻ đi tìm lỗ hổng, bạn nhìn vào đâu? Chẳng ai nhìn con đường suôn sẻ, chỗ ấy được thử đủ rồi.',
  '{1}Hắn đọc nửa sau của mỗi câu: và không gì thay đổi, {2}đúng câu trả lời như khi đơn không tồn tại, {3}trong cùng một lúc.',
  'Mã viết vội, dù bởi người hay AI, hay {a}thiếu đúng những nửa câu ấy trước tiên. Bộ test đi kèm cũng im re.'
], 'Attackers read the second half of the sentence',
  [['409 …','… and nothing changes',m.nau],['404 …','… the same answer as an unknown parcel',m.lam],['201 …','… for one driver, at the same moment',m.do,'a']].map(([t,p,c,k],i)=>T(120,330+i*230,t,{c:76,a:'start',m:m.nau,giua:true})+b(i+1,o2(450,240+i*230,1380,180,p,'',c,{c:60,mk:k}))).join(''), 3);

them('butchi', 'Cầm bút chì mà đọc', [
  'Cách phòng rẻ tới mức buồn cười, đó là một cây bút chì.',
  'Đọc từng luật, {1}gạch dưới mỗi chữ “chỉ”, {2}mỗi chữ “đúng”, {3}mỗi chữ “không thì” và {4}“không gì”.',
  '{a}Mỗi chữ được gạch là một bài test phải viết. Trong lab này có hơn hai mươi chữ như vậy.',
  'Làm xong bạn có sẵn danh sách việc, khỏi ngồi nhìn màn hình trống mà nghĩ xem nên thử gì.'
], 'Underline four words, write a test for each',
  [['only',m.lam,'Only drivers may take'],['exactly',m.luc,'The exact amount of cash'],['otherwise',m.cam,'Otherwise 409'],['nothing',m.do,'Nothing changes']].map(([t,c,p],i)=>{const x=510+(i%2)*900,y=320+Math.floor(i/2)*230;return b(i+1,T(x,y,t,{c:92,m:c})+`<path data-hinh="1" d="M${x-200} ${y+34} Q${x-60} ${y+50} ${x+60} ${y+32} T${x+200} ${y+38}" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>`+T(x,y+100,p,{c:50}));}).join('')+md('a',o2(460,760,1000,150,'1 underlined word = 1 test','',m.nau,{c:60,ic:'pencil'})), 3);

them('nguoi', 'Một đơn, nhiều cặp mắt', [
  'Luật hai và luật ba dễ nhất là lập một bảng người cho đúng một đơn.',
  '{1}Cửa hàng gửi, tài xế đang giữ, điều phối và quản lý thì được xem. {2}Cửa hàng khác hay tài xế khác thì không tìm thấy.',
  '{3}Rồi đem câu trả lời ấy so với câu của một mã chưa từng có, {a}hai câu phải giống hệt nhau.',
  'Lệch một chữ là người lạ biết đơn ấy có thật.'
], 'Who may see SM-2018?',
  b(1,T(500,280,'200',{c:84,m:m.luc})+[['C02','sent it'],['D08','has it'],['P01','dispatcher'],['Q01','manager']].map(([t,p],i)=>o2(110+(i%2)*400,320+Math.floor(i/2)*200,380,175,t,p,m.luc,{c:66,cp:46})).join(''))+b(2,T(1410,280,'404',{c:84,m:m.do})+[['C01','another shop'],['D05','another driver']].map(([t,p],i)=>o2(1020+i*400,320,380,175,t,p,m.do,{c:66,cp:46})).join(''))+b(3,o2(1020,520,780,175,'SM-9999','does not exist',m.nau,{c:66,cp:46}))+md('a',T(960,840,'Both 404 answers must be identical',{c:66,m:m.do})), 4);

them('mep', 'Đúng sáu, rồi bảy', [
  'Một chuyến nhận từ một tới sáu đơn.', 'Lỗi hay nấp ở hai đầu, nên mình thử {1}sáu đơn thì được, {2}bảy đơn thì không, và {3}danh sách rỗng thì cũng không.',
  '{4}Thêm một trò nữa: {a}ghi cùng một đơn hai lần.',
  'Kho Sài Gòn đang có chín đơn chờ, vừa đủ cho bạn thử bảy đơn một lúc. Bác quản đốc tính trước cả rồi.'
], 'Test both edges: 6 passes, 7 does not',
  [['6 parcels',6,'201',m.luc],['7 parcels',7,'422',m.do],['0 parcels',0,'422',m.do],['Twice the same',2,'422',m.do,'a']].map(([t,n,r,c,k],i)=>{const y=300+i*165;return b(i+1,T(110,y,t,{c:58,a:'start',giua:true})+(n?Array.from({length:n},(_,j)=>bt('package',760+j*115,y,92,k?m.cam:c)).join(''):T(760,y,'[ ]',{c:64,m:m.nhat,giua:true}))+(k?md(k,T(1700,y,r,{c:76,m:c,giua:true})):T(1700,y,r,{c:76,m:c,giua:true})));}).join(''), 4);

them('gianh', 'Ba tài xế, một kiện', [
  'Luật bảy có ba tài xế cùng vồ một chuyến trong cùng một lúc. {1}Đúng một người được, hai người kia bị từ chối.',
  '{2}Bộ đồ nghề quay lui giao dịch chỉ có một đường nối, nên ở đây nó bó tay.',
  '{3}Bạn cần fixture thứ hai, {a}mở kết nối thật cho từng người, xong việc thì đổ lại bảng.',
  'Cả bộ test chỉ một bài dùng tới nó, đừng cho bài nào khác vào chơi ké.'
], 'Three drivers grab the same parcels at once',
  (()=>{const S=sodo();return ['D03','D06','D09'].map((t,i)=>S.nut('d'+i,280,330+i*200,t,{ic:'user',w:360,h:160,c:60,m:m.nau})).join('')+S.nut('a',900,530,'POST /v1/rounds',{ic:'server',w:560,h:240,c:56,m:m.lam})+[0,1,2].map((i)=>S.day('d'+i,'a',{day:10})).join('')+b(1,ten(1195,530,1345,530,{day:12})+o2(1360,250,430,160,'201','',m.luc,{c:80})+o2(1360,450,430,160,'409','',m.do,{c:80})+o2(1360,650,430,160,'409','',m.do,{c:80}))+b(3,md('a',T(960,905,'Fixture “crowd”: one connection each',{c:58,m:m.luc})))+b(2,'')})(), 4);

them('nhin', 'Đừng chỉ hỏi người bị kiểm', [
  'Có một cái bẫy nhìn rất hợp lý. {1}Bạn nhận đơn qua API, rồi hỏi lại cũng chính API ấy, và nó bảo đơn đã lên xe.',
  'Cả hai câu đều từ một miệng mà ra. {2}Đơn ở trong tay ai, có ghi sự kiện nào không, nó đâu có kể.',
  '{3}Chuyện quan trọng thì {a}tự mở bảng ra nhìn. Nhớ bảo session quên trí nhớ cũ trước, nếu không nó đọc lại điều nó còn nhớ.'
], 'Look at the table yourself',
  (()=>{const S=sodo();return S.nut('t',330,520,'Test',{ic:'flask-conical',w:380,h:240,c:64,m:m.nau})+b(1,S.nut('a',1020,340,'API',{ic:'server',w:380,h:220,c:64,m:m.cam})+S.day('t','a',{m:m.cam,day:11}))+b(2,S.nut('d',1610,520,'Tables',{loai:'db',w:380,h:270,c:64,m:m.lam,p:'driver, events',cp:46})+S.day('a','d',{m:m.nhat,net:'16 14'}))+b(3,md('a',mt(540,600,1400,600,'db.expire_all(), then look',m.luc,{dy:70,c:58,day:14})))})(), 5);

them('dauvet', 'Đếm dấu vết để lại', [
  'Nhận đơn hay giao đơn đều phải để lại đúng một dòng sự kiện. {1}Bạn đếm trước, {2}làm việc, {3}rồi {a}đếm lại.',
  'Giao một đơn mà sổ thêm hai dòng là hỏng, chẳng thêm dòng nào cũng hỏng.',
  'Tin nhắn cũng vậy.', 'Gửi đúng số điện thoại, đúng một lần, và hôm nhà cung cấp sập thì đơn vẫn là đã giao, kèm lời thú thật rằng chưa báo được cho ai.'
], 'Count the events before and after',
  [['before','n',m.lam],['deliver','1 call',m.nau],['after','n + 1',m.luc,'a']].map(([t,p,c,k],i)=>{const X=380+i*580,z=T(X,520,p,{c:110,m:c});return b(i+1,(i?ten(X-580+200,490,X-200,490,{day:14}):'')+T(X,350,t,{c:60})+(k?md(k,z):z));}).join('')+o2(150,680,790,200,'1 SMS','right phone, once',m.cam,{c:68,cp:48,ic:'message-square'})+o2(980,680,790,200,'"told": false','provider down, still 200',m.do,{c:64,cp:48,ic:'cloud-off'}), 5);

them('live', 'Bảng tin của văn phòng', [
  'Luật cuối đòi đúng bài tủ của phim trước. {1}Điều phối mở bảng tin và nghe câu chào.',
  '{2}Lúc ấy tài xế mới nhận đơn, và {a}sự kiện phải chạy ra ngay trên đường dây đang mở.',
  '{3}Cúp máy xong thì đếm lại, danh sách người nghe phải trống.',
  'Tài xế và cửa hàng thử mở cũng bị từ chối. Bảng tin ấy dành cho văn phòng thôi.'
], 'Open, read hello, do the work, read on',
  tt([['Office','monitor',m.lam],['API','server',m.nau],['Driver','truck',m.luc]],[[1,2,'GET /v1/live',1,{m:m.lam}],[2,1,'hello',1,{tra:1,m:m.luc}],[3,2,'POST /v1/rounds',2,{m:m.nau}],[2,1,'on_truck',2,{tra:1,m:m.luc,mk:'a'}],['ghi',2,'listeners == 0',3,{m:m.luc}]],{c:56,bw:380}), 5);

them('doan2', 'Sơn lại thì có hỏng không', [
  'API thêm một trường mới vào câu trả lời, chẳng ai mất gì. Bài test của bạn thì so nguyên cả câu trả lời với bản cũ.',
  'Kết quả sẽ thế nào? Xanh vì chẳng có gì hỏng, đỏ và đỏ oan, hay đỏ đúng vì có lỗi thật?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Đỏ oan. Món đồ chơi chỉ được sơn thêm một vệt màu mà bạn vứt nó vào thùng hàng hỏng.'
], 'One new field appears. Your test compares it all.',
  cau3(hoiH('paintbrush'),460,['Green, nothing broke','Red, for no good reason','Red, it found a real bug'],1,'buddy/nghi'), 6);

them('vohai', 'Ba lớp sơn vô hại', [
  'Bộ chấm thử bạn cả chuyện này. Nó đổi {1}câu chữ báo lỗi, {2}thêm một trường, {3}đảo thứ tự các bước kiểm, và bộ test phải vẫn xanh.',
  'Bài test đỏ dù chẳng có gì hỏng gọi là test giòn.',
  'Cách tránh là {a}so đúng những trường bạn đang nói tới, không thêm chữ nào.',
  'Kiểm hàng khó tính thì tốt, khó tính nhầm chỗ thì xưởng nghỉ làm hết.'
], 'Compare only what you mean to say',
  [['message-square','Other words','in an error'],['circle-plus','One more field','in the answers'],['arrow-up-down','Another order','of the checks']].map(([ic,t,p],i)=>b(i+1,tron(ic,380+i*580,370,96,m.luc)+T(380+i*580,540,t,{c:58,m:m.luc})+T(380+i*580,610,p,{c:48}))).join('')+md('a',term(90,690,1740,230,'test_may_look',m.lam,['answer.json().items() >= «v:{"status": "on_truck"}».items()'],{c:54})), 6);

them('diem', 'Điểm nằm ở đâu', [
  'Một trăm điểm chia ra nhìn là biết ngay bên nào nặng. {1}Bắt đủ ba mươi hai món hỏng được sáu mươi tư điểm.',
  '{2}Mười hai điểm cho ba lớp sơn vô hại. {3}Sáu điểm khi bản đúng phải xanh.',
  '{4}Rồi {a}tám điểm cho nết ở sạch: không đụng tới dữ liệu của bạn, và chạy ngược thứ tự vẫn xanh.',
  'Máy chấm tới chín mươi thôi, {5}mười điểm cuối để người chấm.'
], 'Most points come from catching mistakes',
  bieudo([['32 mistakes',64,'64',m.do],['3 harmless changes',12,'12',m.cam],['Correct is green',6,'6',m.luc],['Clean, any order',8,'8',m.lam,'a'],['A person reads it',10,'10',m.nau]],{tu:1}), 7);

them('tentest', 'Tên test là một câu', [
  'Mười điểm ấy đến từ một câu hỏi: chỉ đọc tên các bài test, người lạ có biết cái gì vừa hỏng không?',
  '{1}Đặt tên là test số ba thì lúc đỏ, đồng đội phải mở mã ra dò.', '{2}Đặt tên thành câu, như hai tài xế một kiện hàng, thì {a}đọc tên là hiểu chuyện.',
  'Tên dài một chút cũng chẳng sao, nó chỉ hiện ra lúc có chuyện, mà lúc ấy ai cũng cần nghe cho rõ.'
], 'A red test should explain itself',
  b(1,term(90,240,1740,220,'pytest',m.do,['«d:FAILED» test_tour.py::test_3'],{c:62})+T(960,540,'“So… what broke?”',{c:60,m:m.do}))+b(2,term(90,610,1740,220,'pytest',m.luc,['«d:FAILED» test_tour.py::«v#a:test_two_drivers_one_parcel»'],{c:58})+T(960,910,'“The race for one parcel!”',{c:60,m:m.luc})), 7);

them('cty', 'Đoán trước khi chấm', [
  'Nhóm Sao Mai có một thói quen dễ thương.', 'Trước khi chạy bộ phá đồ, ai cũng {1}ghi ra giấy mình đoán bắt được bao nhiêu món, {2}rồi mới chạy để so.',
  '{3}Chỗ đoán lệch là chỗ mình tưởng đã kiểm mà chưa.',
  'Bộ chấm cũng có giới hạn: {a}ba mươi hai lỗi trong danh sách không phải là mọi lỗi trên đời.', 'Điểm tối đa nghĩa là bắt hết những món người ta đã trộn vào.'
], 'Write down your guess, then run it',
  cot([['pencil','Guess','on paper first',m.cam],['play','Run','check_lab9.py',m.lam],['scan-search','Compare','where was I wrong?',m.luc]],{tu:1,noi:true,cao:480})+md('a',T(960,850,'32 known mistakes, not every mistake',{c:60,m:m.do})), 8);

them('pv', 'Câu hỏi về bộ test', [
  '“Bộ test của em phủ được bao nhiêu phần trăm mã?”',
  '{1}“Em có con số ấy, nhưng dòng mã được chạy qua chưa chắc đã được kiểm. Em {a}cố ý làm hỏng mã rồi đếm bao nhiêu lần test nhận ra.”',
  '“Em chọn chỗ để làm hỏng thế nào?”',
  '{2}“Em đi theo hợp đồng của API, nhất là nửa sau của câu, như không gì thay đổi hay đúng một người được.”'
], '“How good is your test suite?”',
  pvH('bug','Count the broken versions it catches','“Everything is green”'), 8);

them('bt', 'Ba tiếng làm người kiểm hàng', [
  'Bài này khoảng ba tiếng. Trước hết dựng phòng tập như bài trước, viết đúng một bài test, chạy hai lần liền phải xanh cả hai.',
  'Rồi đi từ luật một tới luật mười hai, mỗi bài test một cái tên thành câu.',
  'Ghi số bạn đoán ra giấy, chạy bộ chấm. Sót luật nào thì đọc lại đúng câu ấy, tìm chữ mình lướt qua. Đạt khi máy cho đủ chín mươi.'
], 'Reach 90 of 90 points',
  viec('Test tour.py',['Practice room first, one test, run twice','Rules R1 to R12, one sentence per name','Guess, run check_lab9.py, read again'],'coder/viet'), 8);

them('tom', 'Rời bàn thử', [
  '{1}Xanh chưa nói lên nhiều, đếm số lần biết đỏ mới đáng tin. {2}Kiểm nửa sau của câu, {3}tự mở bảng ra nhìn, {4}và so đúng điều mình muốn nói.',
  'Bộ test của bạn đã biết đỏ rồi, giờ API có thể rời xưởng.',
  'Chương mới bắt đầu ở một chiếc xe bán đồ ăn. Trên xe chỉ có một người nấu, mà người ấy ngất đúng giờ đông khách thì ai bán?'
], 'Green says little, count how often it goes red',
  tom4([['bug','32 of 32','Red when broken',m.do,m.nenDo],['pencil','Second half','Of every rule',m.cam,m.nenCam],['table-2','Look inside','The table itself',m.lam,m.nenLam],['paintbrush','Harmless','Stays green',m.luc,m.nenLuc]],'coder/mung','Next: workers').replaceAll('font-size="38"','font-size="44"'), 8);
