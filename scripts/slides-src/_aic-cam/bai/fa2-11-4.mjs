import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 11.4 — Deploy dự án và checklist cuối khoá. Số lấy từ: goc/fa-11-4.vi.txt (smoke.py, rehearse.py, compose.yaml, bảng CV)
export const meta={so:'11.4',slug:'11-04-deploy-tong-ket',web:'fa-11-4-deploy-tong-ket',ten:'Đưa lên sân khấu, và kể lại',en:'Going live and telling the story',icon:'🎻',moc:'Đêm diễn',sau:'12.1 · Chiếc hộp hai đáy',chuong:CH[11],
bar:[['theater','Rehearsal'],['arrow-right-left','Start order'],['cpu','One process'],['list-checks','Can you?'],['file-text','Half a page'],['mic','Your story'],['user-x','First visitor'],['flag','Practice']],
hoi:['Đủ bảy mươi điểm, sao qua cổng chữ lại ra một cục?','Có gì đứng giữa mà bộ chấm không có?','Vậy diễn tập phải có đủ những ai?'],lienKet:[['Deploy VPS','cuongthai.com/courses/deploy-vps','thutukhoidong'],['LLM Apps','cuongthai.com/courses/llm-apps','bacthang']]};

them('on', 'Hàng ghế thứ ba có người hỏi', [
  '“Bản này em viết thật à?” Người lạ ở hàng ghế thứ ba hỏi, micro chuyền tới tay bạn, cả khán phòng quay lại nhìn.',
  'Tập trong phòng kín thì ai cũng chơi hay. Đêm diễn có tấm màn, có ánh đèn, và có câu hỏi đó.',
  'Bài này đưa phòng chat của bạn ra sân khấu, đứng sau cổng thật, rồi mình soạn cùng nhau một câu trả lời thật thà mà vẫn hay.'
], bia('“Did you really\nwrite this?”','Going live and telling the story',bt('theater',1420,370,320,m.nau)+bt('mic',1690,340,150,m.cam)+nv('cuongmini/lo',1450,945,370)));

them('khoi', 'Thử khói', [
  'Trước đêm diễn, chạy một vòng như khách thật.', '{1}Từ ngoài phố đi vào, {2}đăng nhập, hỏi một câu, nghe chữ chảy, {3}rồi {a}mở lại xem đã lưu chưa, và dọn sạch.',
  'Vòng đi nhanh này tên là thử khói. Ngày xưa thợ điện cắm máy mới vào, đứng nhìn xem có bốc khói không.',
  'Mất vài giây thôi, mà chạm đủ mọi thứ đang nối với nhau.'
], 'A smoke test walks in from the street',
  (()=>{const S=sodo();return b(1,S.nut('a',290,430,'Street',{ic:'footprints',w:360,h:270,c:60,m:m.nau,p:'as a guest',cp:48})+S.nut('b',750,430,'Gate',{ic:'door-open',w:360,h:270,c:60,m:m.lam,p:'port 8080',cp:48})+S.day('a','b',{day:12}))+b(2,S.nut('c',1210,430,'Your app',{ic:'server',w:380,h:270,c:60,m:m.cam,p:'ask, listen',cp:48})+S.day('b','c',{day:12}))+b(3,S.nut('d',1650,430,'Table',{ic:'database',w:340,h:270,c:60,m:m.luc,p:'saved?',cp:48,mk:'a'})+S.day('c','d',{day:12})+T(960,750,'log in → ask → words → saved → tidy up',{c:60,m:m.nau}))})(), 1);

them('doan1', 'Bảy mươi điểm đi qua cổng', [
  'Lời giải của tác giả được đủ bảy mươi điểm, từng từ đều chảy đẹp. Rồi họ đặt nó sau cánh cổng, đúng kiểu ngoài đời.',
  'Không sửa dòng nào. Lần chạy đầu tiên, chương trình thử khói ghi gì?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tới cùng một lúc. Mọi từ đập vào mặt khách thành một cục, dù bộ chấm vừa khen hết lời.'
], '70 of 70. Then we put a gate in front. What happens?',
  cau3(hoiH('door-open'),460,['one by one, as before','ALL AT ONCE','nothing at all'],1,'translator/nghi'), 1);

them('motdong', 'Một dòng mã bị quên', [
  'Vì sao vậy? {1}Cánh cổng có thói quen gom hàng cho đủ rồi mới giao.', '{2}Muốn nó đừng gom thì phải dặn bằng một header, mà {a}lời giải ấy tự dựng dòng chảy nên quên dặn.',
  'Bộ chấm không thấy, vì nó không có cánh cổng nào. {3}Diễn tập thấy ngay trong một giây.',
  'Luật rút ra: tập với đủ mọi người sẽ đứng giữa mình và khán giả, kể cả bác kéo màn.'
], 'The missing line, and what the smoke test sees now',
  b(2,term(90,235,1740,170,'the header that says “do not collect”',m.cam,['«v#a:X-Accel-Buffering: no»'],{c:60}))+b(1,T(960,490,'the gate collects words by default',{c:56,m:m.do}))+b(3,term(90,560,1740,370,'uv run rehearse.py',m.luc,['outside /health/ready  404','words arrive           «x:one by one»','saved                  «x:done 15»'],{c:58,cach:88})), 1);

them('thutukhoidong', 'Ai bước ra trước', [
  'Trên máy chủ thật, thứ tự bước ra là cả một chuyện. {1}Cơ sở dữ liệu khoẻ đã.', '{2}Rồi chương trình chuẩn bị chạy đúng một lần và {a}phải kết thúc tốt đẹp.',
  '{3}Sau đó ứng dụng mới lên, {4}và cánh cổng lên cuối.',
  'Hoán đổi hai bước là có đêm mở màn mà nhạc công còn đang tìm ghế.'
], 'Each one waits for the one before',
  (()=>{const S=sodo();return b(1,S.nut('a',280,430,'db',{ic:'database',w:360,h:270,c:66,m:m.lam,p:'healthy',cp:50}))+b(2,S.nut('b',735,430,'prepare',{ic:'clipboard-check',w:380,h:270,c:62,m:m.cam,p:'once, then exit 0',cp:44,mk:'a'})+S.day('a','b',{day:12}))+b(3,S.nut('c',1190,430,'api',{ic:'server',w:360,h:270,c:66,m:m.luc,p:'your app',cp:50})+S.day('b','c',{day:12}))+b(4,S.nut('d',1640,430,'gate',{ic:'door-open',w:360,h:270,c:66,m:m.nau,p:'last',cp:50})+S.day('c','d',{day:12}))+T(960,740,'Compose waits, so you do not have to',{c:58})})(), 2);

them('compose', 'Viết thứ tự ra giấy', [
  'Trong Compose, bước chuẩn bị là thêm một dịch vụ dùng chung ảnh với ứng dụng. {1}Nó đợi cơ sở dữ liệu khoẻ.',
  '{2}Còn ứng dụng đợi {a}tới khi bước chuẩn bị hoàn tất thành công, chứ không phải chỉ vừa bật lên.',
  'Phần này tác giả nói thẳng là chưa chạy thật trong bài, mới đối chiếu với tài liệu.', 'Nên lần đầu bật lên, bạn nhớ chạy thử khói rồi hẵng tin.'
], 'One extra service, same image',
  term(90,225,1740,640,'compose.yaml',m.lam,['prepare:','  command: ["python", "prepare.py"]',{b:1,s:'  depends_on: { db: { condition: «x:service_healthy» } }'},'','api:','  depends_on:',{b:2,s:'    prepare: { condition: «v#a:service_completed_successfully» }'}],{c:52,cach:80}), 2);

them('mottientrinh', 'Hai phòng, một nhạc công', [
  'Dự án này chạy một tiến trình, và đó là quyết định. {1}Những từ mới nhất nằm trong bộ nhớ của tiến trình đang viết.',
  '{2}Bật hai tiến trình thì {a}cứ hai người nghe lại có một người lạc sang phòng bên, nơi chẳng ai biết gì về bài đó.',
  '{3}Một tiến trình vẫn giữ được hàng trăm người đang chờ, vì ngồi chờ gần như chẳng tốn gì. Khán giả ngồi im là khán giả rẻ nhất.'
], 'With two processes, half the listeners get lost',
  (()=>{const S=sodo();return S.nut('g',300,520,'Listeners',{ic:'users',w:420,h:250,c:60,m:m.nau})+b(1,S.nut('a',980,370,'Process 1',{ic:'cpu',w:520,h:250,c:60,m:m.luc,p:'holds the words',cp:48})+S.day('g','a',{day:13,m:m.luc}))+b(2,S.nut('b',980,690,'Process 2',{ic:'cpu',w:520,h:250,c:60,m:m.do,p:'knows nothing',cp:48,mk:'a'})+S.day('g','b',{day:13,m:m.do}))+b(3,T(1560,340,'1 process',{c:58,m:m.luc})+T(1560,420,'hundreds waiting',{c:52,m:m.luc})+T(1560,690,'1 of 2 is lost',{c:52,m:m.do}))})(), 3);

them('bacthang', 'Khi nào thì leo tiếp', [
  'Khi một tiến trình thật sự không đủ, có bậc thang sẵn. {1}Hôm nay: từ nằm trong bộ nhớ, khởi động lại thì đứt câu đang viết.',
  '{2}Bậc hai: cho từ đi qua Redis, tiến trình nào cũng đọc được, {a}đổi lại có thêm một thứ có thể hỏng.',
  '{3}Bậc ba: người viết dọn ra ở riêng, khởi động lại API không phiền ai, nhưng phải trông hai nhà.',
  'Bậc nào cũng có tiền thuê của nó cả.'
], 'Every step up has a price',
  bang2(['Step','What changes','What it costs'],[['1. today','words in memory','a restart cuts answers',m.luc],['2.','words in a Redis stream','one more thing can fail',m.cam,['a',2]],['3.','a separate writer','two things to watch',m.do]],{tu:1,chia:[.2,.4,.4],c:54}).replaceAll('font-size="40"','font-size="46"'), 3);

them('lamduoc', 'Đếm lại những gì đã học', [
  'Bài chữ có một danh sách, bạn đi hết mà không tra gì.', '{1}Nói được vì sao một giấc ngủ làm mọi người đứng lại. {2}Phát phiên cơ sở dữ liệu và lấy về được.',
  '{3}Làm xong việc dù tiến trình chết. {4}Chảy tiếp {a}sau khi ra khỏi thang máy.',
  'Chỗ nào ngập ngừng thì mở đúng bài đó ra. Ngập ngừng một chỗ là bình thường, ngập ngừng cả trang thì mai mình đi lại từ đầu.'
], 'Where do you hesitate? Open that lesson',
  bang2(['I can …','Lesson'],[['say why time.sleep stops everybody','1.6',m.lam],['hand out a session and get it back','3.3',m.nau],['finish a job when the process dies','6.4',m.cam],['go on after the lift','7.6',m.luc,['a',0]]],{tu:1,chia:[.78,.22],c:58}).replaceAll('font-size="40"','font-size="46"'), 4);

them('nuatrang', 'Nửa trang, không dài hơn', [
  'Đi kèm dự án là nửa trang giấy, dài hơn thì chẳng ai đọc.', '{1}Nó là gì và bật lên bằng ba lệnh nào. {2}Ba quyết định, kèm cách khác và lý do.',
  '{3}{a}Nó không làm được gì. {4}Và nếu là của người khác thì bạn sẽ tấn công chỗ nào trước.',
  'Hai mục cuối nghe như tự bóc phốt. Thật ra đó là hai mục người ta nhớ lâu nhất.'
], 'Four paragraphs, half a page',
  [['play','What it is, and 3 commands to start it',m.lam],['git-compare','3 decisions: the other way, and why not',m.cam],['circle-off','What it cannot do',m.do,'a'],['crosshair','Where you would attack it first',m.nau]].map(([ic,t,c,k],i)=>b(i+1,o2(150,235+i*172,1620,152,t,'',c,{c:60,ic,mk:k}))).join(''), 5);

them('quyetdinh', 'Một quyết định trông ra sao', [
  '“Từ được lưu mỗi nửa giây.” Mới có vậy thì ai nghe cũng gật rồi quên.',
  '{1}Thêm cách khác: lưu sau từng từ thì ba trăm lần ghi một câu trả lời. {2}Thêm lý do: {a}chỉ lưu lúc cuối thì khởi động lại là mất sạch.',
  'Bây giờ người đọc thấy bạn đã đứng giữa hai cái dở và chọn cái đỡ dở hơn. Kỹ sư kiếm sống bằng đúng việc đó.'
], 'A decision needs its rejected alternatives',
  (()=>{const S=sodo();return S.nut('m',960,350,'Save every half second',{ic:'check',w:900,h:230,c:64,m:m.luc})+b(1,S.nut('a',480,730,'After every word',{ic:'pen-line',w:760,h:270,c:58,m:m.do,p:'300 writes per answer',cp:52})+S.day('m','a',{day:12,m:m.do,net:'18 14'}))+b(2,S.nut('b',1440,730,'Only at the end',{ic:'plug-zap',w:760,h:270,c:58,m:m.do,p:'a restart loses everything',cp:52,mk:'a'})+S.day('m','b',{day:12,m:m.do,net:'18 14'}))})(), 5);

them('doan2', 'Có nên nói là nhờ AI', [
  'Tới lúc viết hồ sơ xin việc. Bạn có nhờ AI viết nháp phần chia trang, rồi tự sửa lại vì nó gợi ý sai.',
  'Kể chuyện đó ra, giấu đi, hay đợi bị hỏi mới nói?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Kể ra trước, và kể cho chính xác. Người phỏng vấn nào cũng mặc định là có AI, họ chỉ tò mò bạn có hiểu không.'
], 'An AI helped you. What do you do in the interview?',
  cau3(hoiH('bot'),460,['Say nothing and hope','Admit it only when asked','Say it first, exactly'],2,'buddy/nghi'), 6);

them('cv', 'Hai cách viết cùng một dự án', [
  '{1}Yếu: nền tảng cấp doanh nghiệp, mở rộng cực tốt. {2}Mạnh: {a}câu trả lời chảy từng từ, sống qua đứt mạng và khởi động lại.',
  '{3}Yếu: phục vụ mười nghìn người. {4}Mạnh: ba mươi người cùng nghe, một lần gọi mô hình, đo trên máy tính của tôi.',
  'Câu mạnh nhỏ hơn, mà có cái để hỏi tiếp. Còn câu yếu chỉ có cái để cười, và người cười không phải bạn.'
], 'Small and true beats big and empty',
  b(1,o2(90,240,850,300,'“Enterprise-grade,','scales extremely well”',m.do,{c:60,cp:58,ic:'x'}))+b(2,o2(980,240,850,300,'Words flow one by one','survives a lost line and a restart',m.luc,{c:58,cp:48,ic:'check',mk:'a'}))+b(3,o2(90,590,850,300,'“10,000 users”','says who?',m.do,{c:60,cp:52,ic:'x'}))+b(4,o2(980,590,850,300,'30 listeners, 1 model call','measured on my laptop',m.luc,{c:56,cp:48,ic:'check'})), 6);

them('bangai', 'Bốn cột cho mỗi lần nhờ', [
  'Muốn kể chính xác thì phải ghi từ buổi đầu. {1}Mỗi lần một dòng: hỏi gì, {2}lấy gì, {3}sửa gì, {4}và {a}kiểm bằng cách nào.',
  'Ví dụ chuyện chia trang: máy gợi ý bỏ qua mấy hàng đầu, bạn đổi sang dấu trang, và có một bài test cho thấy vì sao.',
  'Kèm một luật: dòng nào bạn không giải thích được thì không vào dự án, bất kể ai viết, kể cả chính bạn lúc hai giờ sáng.'
], 'One line every time an AI helps',
  (()=>{const S=sodo();return [['Asked','paging query','message-circle',m.lam],['Took','the draft','download',m.nau],['Changed','OFFSET → id <','pencil',m.cam],['Checked','with a test','flask-conical',m.luc]].map(([t,p,ic,c],i)=>b(i+1,S.nut('n'+i,295+i*443,440,t,{ic,w:390,h:300,c:62,m:c,p,cp:46,mk:i===3?'a':undefined})+(i?S.day('n'+(i-1),'n'+i,{day:11}):''))).join('')+T(960,760,'Cannot explain it? It stays out.',{c:64,m:m.do})})(), 6);

them('chuyen', 'Câu chuyện ba phút', [
  'Người ta không nhớ danh sách công nghệ, người ta nhớ chuyện. {1}Bắt đầu bằng rắc rối: câu trả lời biến mất khi cửa thang máy đóng.',
  '{2}Bạn quyết định gì. {3}Rồi {a}chỗ nào hỏng, và bạn nhận ra bằng cách nào. {4}Giờ bạn biết thêm điều gì.',
  'Đoạn hỏng là đoạn hay nhất, đừng cắt. Phim mà nhân vật chính không vấp thì ai xem hết.'
], 'Three minutes, shaped like a day at work',
  (()=>{const X=140,W=1640;return truc(X,640,W,[],{})+[['Trouble','the lift closes','triangle-alert',m.do],['Decision','what I chose','git-branch',m.lam],['It broke','how I noticed','bug',m.cam],['Now I know','what changed','lightbulb',m.luc]].map(([t,p,ic,c],i)=>b(i+1,tron(ic,X+W*(.125+i*.25),400,76,c)+T(X+W*(.125+i*.25),540,t,{c:58,m:c})+(i===2?md('a',T(X+W*(.125+i*.25),730,p,{c:50})):T(X+W*(.125+i*.25),730,p,{c:50})))).join('')+T(960,860,'0:00  →  3:00',{c:54,m:m.xam})})(), 6);

them('kexau', 'Người đầu tiên bấm vào', [
  'Hồ sơ của bạn có đường dẫn chạy thử. Người bấm đầu tiên là kẻ xấu, trước mọi công ty rất lâu.',
  '{1}Tài khoản thử ghi sẵn cho ai cũng vào được. Hắn cho chương trình {a}trò chuyện suốt đêm với mô hình trả tiền, bằng khoá của bạn.',
  '{2}Hắn lục lịch sử kho mã, thấy chính cái khoá bạn đã xoá ở lần cất thứ ba.', '{3}Rồi phóng to ảnh chụp màn hình, đọc được cả địa chỉ cơ sở dữ liệu.'
], 'Your demo link has a very eager visitor',
  term(90,225,1740,620,'what he finds',m.do,[{b:1,s:'README    «d#a:a guest account, and a paid model»'},'',{b:2,s:'git log -p'},{b:2,s:'  - CHAT_KEY=«d:••••••••»      «l:# deleted, still here»'},'',{b:3,s:'screenshot.png    «d:postgresql://…»'}],{c:56,cach:90}), 7);

them('phong', 'Dọn phòng trước khi mở cửa', [
  '{1}Bản chạy thử nói chuyện với mô hình giả, hoặc có hạn mức ngày cho tất cả cộng lại, ở mức bạn mất được.', '{2}Tài khoản khách làm mới mỗi đêm.',
  '{3}Khoá nào từng nằm trong lịch sử thì coi như đã lộ: {a}đổi khoá mới, xoá thôi là chưa đủ.',
  '{4}Ảnh nào sắp đăng thì nhìn một lần bằng mắt của hắn. Mắt hắn tinh hơn mắt bạn bè like dạo nhiều.'
], 'Four habits before you share the link',
  [['drama','A pretend model, or one daily limit for all',m.lam],['moon','A fresh guest account every night',m.nau],['key-round','A key in the history is lost: replace it',m.do,'a'],['image','Look at every screenshot with his eyes',m.luc]].map(([ic,t,c,k],i)=>b(i+1,o2(150,235+i*172,1620,152,t,'',c,{c:58,ic,mk:k}))).join(''), 7);

them('cty', 'Dự án không bao giờ ra mắt', [
  '“Còn trang đăng nhập với chế độ tối nữa thôi, rồi mình đăng.” Ba tháng sau, ứng dụng vẫn nằm trong máy.', 'Còn bạn thì quên mất vì sao mình làm nó.',
  '{1}Nhóm Sao Mai chốt ngày trước, việc sau. {2}Tới ngày thì đưa ra, {a}kèm danh sách thật thà những gì còn thiếu.',
  'Bài chữ nói thẳng: sáu mươi điểm mà cho người ta xem được, ấn tượng hơn một trăm điểm chỉ kể bằng miệng.'
], 'Pick the date first, then cut the work',
  b(1,dongho(360,530,200,.75,'Friday',m.cam,{c:70})+T(360,850,'the date is fixed',{c:54,m:m.cam}))+b(2,md('a',o2(720,280,1080,240,'60 points, shown','with an honest list of what is missing',m.luc,{c:66,cp:50,ic:'eye'}))+o2(720,600,1080,240,'100 points, only described','“just the dark mode left”',m.do,{c:62,cp:50,ic:'eye-off'})), 8);

them('pv', 'Phỏng vấn: máy chủ thứ hai', [
  '“Mai công ty cho em thêm một máy chủ. Trong dự án này, cái gì hỏng trước?”',
  '{1}“Dạ, dòng chảy hỏng trước. {a}Các từ mới nhất nằm trong bộ nhớ một tiến trình, nên người nghe rơi sang máy kia sẽ không thấy gì.”',
  '“Rồi em sửa sao?”',
  '{2}“Dạ, cho từ đi qua Redis để máy nào cũng đọc được.', 'Và việc dọn câu dở lúc khởi động phải viết lại, vì giờ có thể máy kia đang viết.”'
], '“You get a second server. What breaks first?”',
  pvH('cpu','The live words: they are in one process','“Nothing, it scales”'), 8);

them('bt', 'Im lặng nhìn người khác bật', [
  'Chạy diễn tập với dự án của bạn, xem chữ có chảy từng từ qua cổng không. Viết nửa trang giấy và ba lệnh khởi động.',
  'Rồi đưa cho một người chưa biết khoá này, và ngồi im nhìn họ bật. Ngứa miệng lắm, ráng nhịn.',
  'Cuối cùng quay mình kể chuyện trong ba phút, một lần tiếng Việt, một lần tiếng Anh. Câu nào chính bạn nghe cũng không tin thì bỏ.'
], 'Somebody else starts it, and you say nothing',
  viec('README.md',['rehearse.py says: one by one','A stranger starts it with 3 commands','Record your story: 3 minutes, twice'],'coder/viet'), 8);

them('tom', 'Màn đã kéo', [
  '{1}Diễn tập với đủ mọi thứ đứng giữa. {2}Giới hạn mà bạn gọi được tên là một quyết định.', '{3}Khoá lộ thì đổi. {4}Phần nào của mình, phần nào nhờ, nói cho rõ.',
  'Dự án của bạn đã ra tới ngoài phố, có đường dẫn, có người xem.',
  'Người xem kỹ nhất sẽ không vỗ tay.', 'Bài sau mình đổi vai, ngồi vào ghế của anh ta, và tự tìm chiếc hộp hai đáy trong ứng dụng của chính mình.'
], 'The curtain is up',
  tom4([['theater','Rehearse','with the gate',m.lam,m.nenLam],['git-branch','Name the limit','a decision',m.cam,m.nenCam],['key-round','Leaked key','replace it',m.do,m.nenDo],['mic','Tell the truth','whose part is whose',m.luc,m.nenLuc]],'coder/mung','Next: attack it').replaceAll('font-size="38"','font-size="44"'), 8);
