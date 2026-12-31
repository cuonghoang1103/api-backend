import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 0.8 — Tranh thủ lúc chờ keo khô. Số lấy từ: goc/fa-0-8.vi.txt.
export const meta = { so:'0.8', slug:'00-08-bat-dau-tai-day', web:'fa-0-8-bat-dau-tai-day', ten:'Bắt đầu tại đây (1/2) — FastAPI là gì, ASGI khác WSGI ra sao, vì sao startup AI chọn nó', en:'Start here (1/2) — What FastAPI is, ASGI vs WSGI, and why AI startups pick it', icon:'🚲', moc:'Chờ keo khô', sau:'0.9 · API thiếu kiểm tra dữ liệu', chuong:CH[0],
  bar:[['bike','The patch'],['smartphone','API'],['list-checks','Types'],['clock','WSGI'],['play','ASGI'],['bot','AI chat'],['shield','Checks'],['flag','Try it']],
  hoi:['Trong lúc chờ chữ tiếp theo, máy làm gì?', 'Có thể phục vụ lượt khác nếu lời gọi nhường lượt.', 'Một lời gọi chặn có thể giữ cả vòng xử lý.'], lienKet:[] };
const A=sodo(), B=sodo();
const label=(x,y,t,col=m.xam,c=58)=>T(x,y,t,{m:col,c,giua:true});
const wheel=(x,y,col)=>'<g transform="translate('+x+' '+y+')" stroke="'+col+'" fill="none"><circle r="148" stroke-width="26"/>'+Array.from({length:8},(_,i)=>'<path transform="rotate('+i*45+')" d="M0 0V135" stroke-width="6"/>').join('')+'<circle r="22" fill="white" stroke-width="10"/><rect x="-46" y="-166" width="92" height="36" rx="12" fill="'+m.cam+'" stroke="white" stroke-width="5"/></g>';

them('on', 'Chờ keo khô', [
  'Năm giờ chiều, mình dắt xe đạp vào trạm thì thấy anh thợ ngồi nhìn một miếng vá.',
  'Xe mình chỉ cần siết lại cái chuông, mà anh bảo phải chờ keo bên chiếc kia khô đã.',
  'Mình thử rung chuông, cả cái chuông xoay theo tay.',
  'Đến cuối bài, bạn sẽ giải thích được vì sao chuyện chờ keo lại giúp một nhóm làm ứng dụng trò chuyện chọn FastAPI.'],
  bia('While the glue\ndries', 'FastAPI and the art of waiting',bt('bike',1450,350,290,m.cam)+nv('builder/ngac',1450,945,410)));

them('keo', 'Hai việc chung một thợ', [
  'Miếng vá cần thời gian, còn cái chuông cần đôi tay đang rảnh kia.',
  'Thử để anh thợ {1}siết chuông cho mình trong lúc keo khô, rồi {2}quay lại kiểm tra miếng vá.',
  'Keo vẫn khô như cũ mà mình được về sớm hơn.',
  'Chỗ đáng để ý là anh thợ biết lúc nào có thể {a}rời tay khỏi chiếc xe đầu.'],
  'A patch can dry while a bell gets fixed', wheel(340,485,m.lam)+label(340,755,'Drying',m.lam)+truc(270,855,1380)+b(1,bt('bell',960,485,255,m.cam)+md('a',label(960,755,'Tighten bell',m.nau)))+b(2,wheel(1580,485,m.luc)+label(1580,755,'Check patch',m.luc)), 1);

them('api', 'Hỏi trạm qua điện thoại', [
  'Trên đường về, mình muốn dùng điện thoại hỏi trạm xem chiếc xe vá săm đã xong chưa.',
  'Bạn đã viết được hàm tra tình trạng xe bằng Python, nhưng điện thoại biết gọi hàm ấy bằng cách nào?',
  'Hai bên cần thoả thuận {1}gửi mã xe ra sao và {2}nhận lại thông tin gì.',
  'Phần giao tiếp mà chương trình dành cho chương trình khác dùng ấy gọi là {a}API.'],
  'An API tells the phone how to ask', tt([['Phone','smartphone'],['Shop','bike',m.luc]],[[1,2,'Bike ID',1],[2,1,'Repair status',2,{tra:true}],['ghi',2,'API',2,{mk:'a'}]],{c:56}), 2);

them('web', 'Chương trình nhận lời nhắn', [
  'Cứ theo thoả thuận đó, điện thoại gửi câu hỏi qua mạng theo cách các trang web vẫn dùng, gọi là {1}HTTP.',
  'Phía trạm có một chương trình lắng nghe rồi chuyển câu hỏi cho ứng dụng của bạn.',
  'Mình gọi chương trình đứng ra nghe ấy là {a}máy chủ.',
  '{2}Câu trả lời đi ngược lại đúng chiếc điện thoại vừa hỏi.'],
  'HTTP carries the question to the server', A.nut('p',300,490,'Phone',{loai:'phone',w:340,h:260,c:56})+A.nut('s',960,490,'Server',{loai:'app',w:350,h:260,c:56,mk:'a'})+A.nut('a',1620,490,'Python',{loai:'worker',w:350,h:260,c:56})+b(1,A.day('p','s',{t:'HTTP',c:48})+A.day('s','a'))+b(2,mt(1620,790,300,790,'Repair status',m.luc,{c:52})), 2);

them('khung', 'Phần việc lặp lại', [
  'Tra tình trạng xe cần một hàm, còn nhận lịch sửa lại cần hàm khác.',
  'Nếu tự viết phần nhận câu hỏi, bạn còn phải chọn đúng hàm cho từng việc.',
  'Có sẵn một bộ khung giúp mình {1}nối từng địa chỉ với hàm tương ứng để làm API bằng Python.',
  'Bộ khung ấy là {a}FastAPI, được một lập trình viên công bố vào tháng mười hai năm hai nghìn không trăm mười tám.'],
  'FastAPI connects a request to your function', B.nut('f',430,540,'FastAPI',{loai:'app',w:520,h:310,c:76,mk:'a'})+b(1,B.nut('r',1480,360,'Check status',{ic:'search',w:580,h:230,c:54,m:m.lam})+B.nut('b',1480,740,'Book repair',{ic:'calendar',w:580,h:230,c:54,m:m.luc})+B.day('f','r',{t:'Lookup',c:46})+B.day('f','b',{t:'Booking',c:46}))+label(430,825,'December 2018',m.nau,48), 2);

them('kieu', 'Cỡ bánh ghi bằng gì', [
  'Khi đặt lịch, trạm muốn biết cỡ bánh để chuẩn bị săm.',
  'Mình ghi cỡ bánh bằng số nguyên, còn có khách ghi rất thật lòng là bánh khá lớn.',
  'Trong Python, bạn có thể ghi chú ngay bên cạnh một đầu vào xem mình muốn nhận {1}kiểu dữ liệu nào.',
  '{a}Ghi chú ấy được gọi là type hint.'],
  'A type hint states what the function expects', wheel(375,545,m.lam)+label(375,815,'Wheel size')+o2(805,250,945,240,'“Fairly big”','Customer input',m.nau,{cp:46,c:65})+b(1,o2(805,605,945,260,'Type hint','Integer',m.lam,{mk:'a',c:66,cp:56})), 3);

them('doan1', 'Ghi chú có tự kiểm không', [
  'Bạn ghi rõ cỡ bánh là số nguyên, rồi khách gửi cụm từ “khá lớn”.',
  'Theo bạn, chính Python tự chặn, FastAPI dùng khai báo để kiểm tra, hay phải chờ đến lúc thay săm?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Đáp án thứ hai, vì ghi chú kiểu trong Python tự nó chưa buộc người gọi làm đúng.',
  'Ở đây bộ khung đọc được ghi chú ấy nên mới biết cần kiểm gì.'],
  'Who rejects “fairly big” before booking?', cau3(hoiH('bike'),455,['Python alone','FastAPI uses the hint','The mechanic finds out later'],1,'buddy/nghi'), 3);

them('kiem', 'Ai đối chiếu', [
  'Việc đối chiếu dữ liệu với điều đã khai báo có tên là kiểm tra tính hợp lệ.',
  'FastAPI nhờ một thư viện tên là {1}Pydantic làm phần việc ấy.',
  'Nếu cụm từ “khá lớn” không đổi được thành số nguyên, {2}người gửi nhận lỗi dữ liệu không hợp lệ.',
  'Bạn nhìn đường về màu đỏ nhé, {a}hàm đặt lịch còn chưa chạy.'],
  'Bad input stops before the booking function', tt([['Phone','smartphone'],['FastAPI','server'],['Booking','calendar',m.luc]],[[1,2,'Fairly big'],['ghi',2,'Pydantic',1],[2,1,'422',2,{m:m.do,tra:true}],['ghi',3,'Not called',2,{mk:'a',m:m.do}]]), 3);

them('docs', 'Cùng một lời khai', [
  'Bây giờ bạn làm màn hình đặt lịch cũng cần biết cỡ bánh ghi thế nào.',
  'FastAPI dùng chính khai báo vừa rồi để sinh bản mô tả mà máy đọc được, theo chuẩn {1}OpenAPI.',
  'Mở {a}trang tài liệu tương tác trên trình duyệt, bạn có thể thử gửi dữ liệu ngay.',
  '{2}Còn địa chỉ bên dưới cho bạn một cách khác để đọc tài liệu.'],
  'The same declaration powers the docs', term(105,310,700,500,'FastAPI',m.lam,['«v#a:/docs»',{b:2,s:'«l:/redoc»'}],{c:76,cach:155})+b(1,bt('file-text',1310,345,190,m.luc)+label(1310,535,'OpenAPI',m.luc,74)+label(1310,685,'Wheel size · integer')+label(1310,815,'Try it in the browser',m.nau,52)), 3);

them('cho', 'Thợ theo sát một xe', [
  'Quay lại trạm, lần này khách hỏi qua khung trò chuyện và phải chờ máy bên ngoài trả lời.',
  'Ở đây chỉ có một thợ, làm xong một việc mới nhận việc khác.',
  'Trong chương trình, anh thợ ấy ứng với một {a}worker đồng bộ chạy một luồng.',
  '{1}Dù chỉ đang chờ, người ấy cũng chưa nhận được câu hỏi của mình về cái chuông.'],
  'A synchronous worker stays with one request', md('a',label(960,300,'One synchronous worker',m.lam))+phan(180,415,1560,155,[['Chat in progress',1,m.lam]])+b(1,bt('bell',370,765,165,m.nau)+mt(525,765,1000,765,'Next request')+o2(1040,655,670,215,'Waiting','No free worker',m.do,{cp:46})), 4);

them('wsgi', 'Quy ước giao việc', [
  'Máy chủ và ứng dụng cũng phải thoả thuận cách giao việc cho nhau.',
  'Một chuẩn giao tiếp như thế tên là {a}WSGI, thường gặp với cách xử lý đồng bộ vừa xem.',
  '{1}Nếu mỗi lượt tra xe đều kết thúc nhanh thì làm lần lượt cũng ổn.',
  '{2}Vấn đề lộ ra khi một cuộc trò chuyện kéo dài mà chỉ có một người nhận việc.'],
  'WSGI works well for short requests', term(100,235,1720,210,'Server interface',m.lam,['«v#a:WSGI»'],{c:66})+b(1,label(360,595,'Lookups')+phan(640,530,1100,130,[['A',1,m.luc],['B',1,m.lam],['C',1,m.luc]]))+b(2,label(360,815,'Long chat')+phan(640,750,1100,130,[['A only',3,m.nau]])), 4);

them('tinh', 'Hai lượt liên tiếp', [
  'Lấy ví dụ mỗi cuộc trò chuyện trả lời dần trong hai mươi giây.',
  'Hai khách cùng hỏi, một người xử lý lần lượt, mình bỏ qua thời gian chuyển lượt nhé.',
  '{1}Hết hai mươi giây đầu khách thứ hai mới bắt đầu được phục vụ.',
  '{2}Cộng thêm hai mươi giây nữa, phải đến giây thứ {a}bốn mươi khách thứ hai mới nhận đủ câu trả lời.'],
  'Two chats in sequence take 40 seconds', truc(210,670,1500,[[0,'0 s'],[.5,'20 s'],[1,'40 s']],{c:48})+b(1,phan(210,365,750,180,[['Chat A',20,m.lam]]))+b(2,phan(960,365,750,180,[['Chat B',20,m.nau]])+md('a',label(960,880,'20 s + 20 s = 40 s',m.luc,70))), 4);

them('asgi', 'Lúc được rời tay', [
  'Nếu lúc chờ chữ tiếp theo mà anh thợ được rời tay thì sao?',
  'Có một chuẩn giao tiếp cho phép ứng dụng tạm nhường lượt rồi tiếp tục khi {a}có dữ liệu, tên là ASGI.',
  'Nhờ vậy, trong cùng một tiến trình đang chạy, {1}câu hỏi khác có thể được tiếp nhận trong lúc câu đầu chờ.',
  '{2}Khi chữ mới về, chương trình lại tiếp tục câu đầu.'],
  'ASGI lets waiting requests share a process', tt([['Chat A','bot'],['ASGI','server',m.luc],['Chat B','bot',m.nau]],[[1,2,'Question A'],['ghi',2,'Wait for text',0,{mk:'a'}],[3,2,'Question B',1],[2,1,'More text',2,{tra:true}]]), 5);

them('doan2', 'Ai viết nhanh hơn', [
  'Mỗi câu trả lời vẫn cần hai mươi giây bên máy sinh chữ, và máy ấy phục vụ được nhiều người cùng lúc.',
  'Đổi cách chờ thì máy sinh chữ nhanh gấp đôi, khách sau có thể bắt đầu sớm hơn, hay phải thêm thợ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Khách sau có thể bắt đầu sớm hơn vì tận dụng được khoảng chờ.',
  'Anh thợ có siết chuông nhanh đến mấy thì keo cũng đâu có mau khô hơn.'],
  'What changes when the app can yield?', cau3(hoiH('clock'),455,['Text arrives twice as fast','The next chat can start sooner','Another worker is required'],1,'tutor/nghi'), 5);

them('chan', 'Có hẹn mà không buông', [
  'Muốn tận dụng khoảng chờ, mình có thể khai báo hàm có khả năng tạm dừng như {a}trên hình.',
  'Nhưng nếu bên trong hàm lại gọi một việc giữ chặt lượt chạy đến lúc xong thì sao?',
  '{1}Các việc khác trên cùng vòng xử lý vẫn phải chờ, vì lời gọi ấy chặn cả vòng.',
  '{2}Khi dùng await, mình cần chờ một việc thực sự nhường lượt, như anh thợ chịu buông bánh xe.'],
  'A blocking call can still hold up the app', term(110,305,660,520,'Python',m.lam,['«v#a:async def»',{b:2,s:'«x:await»'}],{c:66,cach:170})+b(1,phan(860,340,890,150,[['Blocking call',1,m.do]]))+b(2,phan(860,625,890,150,[['A',1,m.lam],['B',2,m.luc],['A',1,m.lam]])+label(1305,865,'B runs while A waits',m.luc,48)), 5);

them('ai', 'Chữ về từng đợt', [
  'Nhìn từ điện thoại, bạn thấy một phần câu trả lời hiện lên, rồi {1}thêm một phần nữa.',
  'Cách gửi dần như vậy gọi là {a}streaming.',
  'Nhóm khởi nghiệp làm ứng dụng trò chuyện bằng AI có thể dùng FastAPI để chuyển từng phần chữ về cho khách.',
  '{2}Ở những khoảng chờ xen giữa, ứng dụng còn có cơ hội lo cho cuộc trò chuyện khác.'],
  'A chat can send text as it arrives', bt('smartphone',340,520,390,m.lam)+o2(660,250,1060,175,'Your bike…','',m.lam,{c:64})+b(1,o2(660,495,1060,175,'Your bike is ready.','',m.luc,{c:64})+md('a',label(340,850,'Streaming',m.nau)))+b(2,label(1190,850,'Between parts: serve B',m.luc)), 6);

them('cty', 'Chọn theo việc', [
  'Dự án {a}vLLM có một máy chủ nhận yêu cầu theo cách tương thích với OpenAI.',
  'Nhóm phát triển dùng FastAPI để viết phần máy chủ ấy.',
  'Còn ở trạm, người phụ trách kỹ thuật sẽ hỏi nhóm cần làm gì trước.',
  '{1}Nếu chủ yếu nhận câu hỏi và gửi chữ dần, mình nghiêng về FastAPI.',
  '{2}Nếu cần cả trang quản trị dựng sẵn cho một ứng dụng lớn, mình sẽ cân nhắc Django.'],
  'Which jobs does the team need to cover?', banner(240,180,'bot','vLLM uses FastAPI for its HTTP server',m.lam,{mk:'a'})+b(1,the1(100,510,830,395,m.luc,{ic:'bot',t:'FastAPI',p:'Streaming chat',cp:50}))+b(2,the1(990,510,830,395,m.nau,{ic:'monitor',t:'Django',p:'Built-in admin',cp:50})), 6);

them('kexau', 'Gửi thẳng dữ liệu sai', [
  'Dù chọn cách nào, mình vẫn gặp chuyện cỡ bánh khá lớn lúc đầu.',
  'Lần này có người cố tình {1}gửi chữ thẳng tới máy chủ, bỏ qua màn hình chỉ cho nhập số.',
  'Nếu mình chỉ kiểm trên màn hình thì hàm đặt lịch có thể nhận dữ liệu sai.',
  'Vì thế mình khai kiểu ngay tại nơi nhận yêu cầu để {2}FastAPI {a}từ chối trước khi đặt lịch.'],
  'Check the request even if the screen checks it', tt([['Sender','user',m.do],['Screen','monitor'],['FastAPI','server',m.luc]],[[1,3,'Text instead of a number',1,{m:m.do}],['ghi',3,'Integer check',2],[3,1,'422 · Invalid input',2,{tra:true,m:m.do,mk:'a'}]]), 7);

them('pv', 'Câu hỏi phỏng vấn', [
  '“Em chọn cách giao tiếp nào cho khung trò chuyện có nhiều người cùng chờ chữ?”',
  '{1}Em chọn ASGI vì khi một lượt chờ dữ liệu và {a}nhường quyền chạy, cùng tiến trình có thể phục vụ người khác.',
  'Nếu gọi một hàm chặn ngay trong vòng xử lý thì em lại làm những người khác chờ theo.',
  '{2}Em mà hứa máy sinh chữ nhanh gấp đôi thì chắc phải xin phép cái máy trước.'],
  '“Why use ASGI for chat?”', pvH('clock','Serve others while waiting','“Twice as fast”'), 7);

them('bt', 'Vẽ hai lượt chờ', [
  'Bạn lấy giấy vẽ một đường dành cho miếng vá, đánh dấu lúc bôi keo và lúc kiểm tra lại nhé.',
  'Bên dưới, bạn thử đặt việc siết chuông vào đoạn trống rồi xem ai về trước.',
  'Cuối cùng, đổi hai chiếc xe thành hai cuộc trò chuyện cùng đến và vẽ lại khi lời gọi bị chặn.',
  'Bạn có nhìn thấy chỗ khách thứ hai mất lượt không?'],
  'Can you fit the bell repair into the wait?', viec('One mechanic, two bikes',['Mark the drying time','Fit in the bell repair','Redraw two chats with a blocking call'],'coder/viet'), 8);

them('tom', 'Chuông đã kêu', [
  '{1}Nhờ có API, điện thoại biết cách hỏi trạm sửa xe.',
  '{2}FastAPI dùng khai báo kiểu để kiểm dữ liệu và viết tài liệu cho người gọi.',
  '{3}Theo cách đồng bộ quen thuộc, một người nhận việc phải theo đến hết lượt.',
  '{4}Với ASGI, lúc chờ chữ mình có thể nhường lượt, như anh thợ tranh thủ siết chuông lúc chờ keo khô.',
  'Bài sau, mình thử bỏ khâu kiểm tra xem dữ liệu sai đi được bao xa nhé.'],
  'What did we gain while the glue dried?', tom4([['smartphone','API','How to ask',m.lam,m.nenLam],['list-checks','Types','Checks and docs',m.luc,m.nenLuc],['clock','Sync WSGI','One at a time',m.nau,m.nenCam],['bell','ASGI','Yield on waits',m.cam,m.nenCam]],'coder/mung','Next: bad input').replaceAll('font-size="38"','font-size="44"'), 8);
