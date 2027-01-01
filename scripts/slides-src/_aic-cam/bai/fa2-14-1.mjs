import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 14.1 — Hai mươi câu hỏi phỏng vấn. Số lấy từ: goc/fa-14-1.vi.txt (các câu 1–20, cards.py)
export const meta={so:'14.1',slug:'14-01-phong-van',web:'fa-14-1-phong-van',ten:'Buổi vấn đáp thử ở phòng trọ',en:'Twenty interview questions',icon:'🎤',moc:'Hai cái ghế',sau:'14.2 · Đề cuối khoá',chuong:CH[14],
bar:[['armchair','Two chairs'],['list-ordered','Four parts'],['layers','Twenty cards'],['database','Data and doors'],['triangle-alert','When it breaks'],['circle-help','“I don’t know”'],['user-x','A fake recruiter'],['flag','Say it aloud']],
hoi:['Em trả lời đúng hết sách, sao họ chưa gật đầu?','Trong câu trả lời, chỗ nào là của riêng em?','Chưa có. Vậy em đã tự tay đo được con số nào?'],lienKet:[['Interview Prep','cuongthai.com/courses/interview-prep','bonphan'],['Web Security','cuongthai.com/courses/web-security','aiduoc'],['Performance','cuongthai.com/courses/performance-load-testing','doithat']]};

them('on', 'Bình đeo kính râm', [
  'Trong phòng trọ, ba đứa bạn chơi trò phỏng vấn thử. Bình đeo kính râm cho ra dáng sếp, An ngồi thẳng lưng trên thùng mì.',
  'An đọc một hơi định nghĩa của async, không vấp chữ nào. Bình gật gù: “Hay. Thế chính mắt em thấy gì rồi?”',
  'Im lặng. Nghe rõ cả tiếng quạt. Cả khoá này bạn đã đo, làm hỏng và sửa. Giờ mình biến những thứ đó thành câu nói.'
], bia('“And what have\nyou seen?”','Twenty interview questions',bt('glasses',1420,370,320,m.nau)+bt('mic',1690,340,150,m.do)+nv('cuongmini/noi',1450,945,370)));

them('bonphan', 'Một phút, bốn phần', [
  'Một câu trả lời tốt có bốn phần. {1}Câu trả lời, nói trước tiên. {2}Vì sao. {3}{a}Điều chính bạn đã thấy. {4}Và giới hạn của nó.',
  'Tất cả trong khoảng một phút, rồi dừng, để họ hỏi tiếp.',
  'Dừng lại khó hơn bạn nghĩ. Người hồi hộp hay nói thêm một câu, rồi thêm một câu, rồi kể luôn chuyện con mèo.'
], 'Answer, why, what I saw, the limit. Then stop',
  truc(140,720,1600,[],{})+[['Answer','first',m.lam],['Why','one reason',m.nau],['I saw','my number',m.luc],['Limit','where it ends',m.cam]].map(([t,p,c],i)=>b(i+1,khuc(140,420,1600,190,i/4,(i+1)/4,'',c)+(i===2?md('a',T(140+1600*(i+.5)/4,515,t,{c:66,m:'#fff',giua:true})):T(140+1600*(i+.5)/4,515,t,{c:66,m:'#fff',giua:true}))+T(140+1600*(i+.5)/4,660,p,{c:52,m:c}))).join('')+T(960,830,'about one minute',{c:58}), 2);

them('doan1', 'Một trăm yêu cầu cùng chờ', [
  'Thử với câu kinh điển: def hay async def? Bạn từng đo nó ở chương một, xem còn nhớ không.',
  'Một trăm yêu cầu, mỗi cái ngủ một phần mười giây, nhưng ngủ bằng hàm ngủ thường nằm trong async def. Mất bao lâu?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Gần mười một giây. Cả tiến trình đứng chờ từng giấc ngủ một.'
], '100 × time.sleep(0.1) inside async def',
  cau3(hoiH('hourglass'),460,['About 0.2 s','About 0.4 s','About 11 s'],2,'coder/nghi'), 2);

them('vidu', 'Câu trả lời đủ bốn phần', [
  'An thử lại. {1}“Em chỉ dùng async def khi mọi chỗ chờ bên trong đều có await, còn lại thì def.”',
  '{2}“Vì chỉ có một vòng lặp, ai chờ mà không await là chặn tất cả.” {3}“{a}Em đo rồi: gần mười một giây, so với chưa tới nửa giây.”',
  '{4}“Dùng def thì có bốn mươi luồng, quá số đó lại phải chờ.” Bình tháo kính ra. Hết chuyện để bắt bẻ.'
], 'def or async def? Four short sentences',
  [['Answer','async def only if every wait has await',m.lam],['Why','one loop: a blocking wait stops everybody',m.nau],['I saw','10.85 s, against 0.37 and 0.18',m.luc],['Limit','def has 40 threads, then people wait',m.cam]].map(([t,p,c],i)=>b(i+1,o2(110,240+i*172,330,150,t,'',c,{c:58,mk:i===2?'a':undefined})+T(490,240+i*172+75,p,{c:58,a:'start',giua:true}))).join(''), 2);

them('sorieng', 'Con số của riêng bạn', [
  'Ba con số ấy là của máy trong bài chữ. {1}Bạn hãy nói số của bạn, kèm câu: trên laptop của em.',
  '{2}{a}Con số nhỏ do chính tay bạn đo hơn hẳn con số lớn trên mạng. Họ hỏi sâu thêm một nấc, bạn vẫn còn chuyện để kể.',
  'Người đọc định nghĩa thì hỏi tới nấc thứ hai là hết vốn.'
], 'Your numbers, “on my laptop”',
  b(1,cdung([['async + sleep',10.85,m.do],['def',0.37,m.lam],['await',0.18,m.luc]],{x:130,y:800,w:1000,h:470,max:10.85,c:60,cn:46})+T(630,930,'seconds for 100 requests',{c:48,m:m.nhat}))+b(2,o2(1220,350,600,340,'“On my laptop”','“I measured it”',m.luc,{c:64,cp:54,mk:'a'})), 2);

them('bando', 'Hai mươi tấm thẻ', [
  'Bài chữ có hai mươi câu, chia năm nhóm. {1}Nó chạy thế nào. {2}Cơ sở dữ liệu. {3}Ai được làm gì. {4}Khi có thứ hỏng. {5}Và {a}ngoài đời thật.',
  'Mình chỉ lướt qua mỗi nhóm thôi. Trong bài chữ, câu nào cũng ghi số bài để xem lại, nghe mà ngượng thì mở ra.'
], '20 questions in 5 groups',
  [['How it runs','1–4','workflow',m.lam],['Database','5–8','database',m.nau],['Who may do what','9–12','lock',m.do],['When something breaks','13–16','triangle-alert',m.cam],['In real life','17–20','globe',m.luc]].map(([t,p,ic,c],i)=>b(i+1,o2(140,225+i*142,1180,128,t,'',c,{c:58,ic,mk:i===4?'a':undefined})+T(1560,225+i*142+64,p,{c:68,m:c,giua:true}))).join(''), 3);

them('duongdi', 'Trước khi hàm của bạn chạy', [
  'Câu mở màn hay gặp: từ lúc yêu cầu tới cho tới lúc hàm chạy, có chuyện gì? {1}Uvicorn đọc rồi gọi ứng dụng, {2}middleware bọc ngoài, router tìm hàm.',
  '{3}Dependency chạy, Pydantic kiểm dữ liệu. {4}Rồi mới tới hàm của bạn, {a}và đường về thì lọc bớt trường.',
  'Họ sẽ hỏi tiếp: muốn ghi lại mọi yêu cầu thì đặt ở đâu? Ở middleware, vì nó thấy cả những cái bị từ chối.'
], 'Question 1: what happens before your function?',
  (()=>{const S=sodo();return [['Uvicorn','server',m.nau,'ASGI'],['Middleware','layers',m.cam,'then the router'],['Checks','shield-check',m.lam,'Depends, Pydantic'],['def …','code',m.luc,'your function']].map(([t,ic,c,p],i)=>b(i+1,S.nut('n'+i,290+i*447,420,t,{ic,w:390,h:300,c:58,m:c,p,cp:42})+(i?S.day('n'+(i-1),'n'+i,{day:11}):''))).join('')+b(4,ten(1630,680,290,680,{m:m.nhat,day:12})+md('a',T(960,765,'response model: only the allowed fields',{c:56,m:m.lam})))})(), 3);

them('suatcuoi', 'Suất cuối cùng', [
  'Nhóm dữ liệu: hai người cùng giành suất cuối. {1}Xem trước, ghi sau, thì cả hai cùng thấy còn một, và cả hai cùng được.',
  '{2}Nên xem và ghi phải nằm {a}trong một câu lệnh, cơ sở dữ liệu cho đúng một người qua.',
  'Câu nối tiếp: còn khoá chết thì sao? Hai bên lấy hai dòng ngược thứ tự nhau. Luôn lấy theo cùng một thứ tự là khỏi nhường nhau ở cửa.'
], 'Question 6: two people, one place left',
  b(1,term(90,235,1740,270,'look first, write later',m.do,['left = SELECT left …      «d:# both read 1»','UPDATE … SET left = left - 1   «d:# both win»'],{c:56,cach:90}))+b(2,term(90,580,1740,270,'look and write in one step',m.luc,['UPDATE … SET left = left - 1','«x#a:WHERE left > 0»            «l:# 1 row, or 0 rows»'],{c:56,cach:90})), 4);

them('boncau', 'Ba câu dữ liệu còn lại', [
  '{1}Hỏi lắt nhắt từng dòng: nạp gộp thì hai mươi mốt câu còn hai, và có bài test đếm số câu.', '{2}Đổi tên cột khi đang chạy: thêm trước, chép dần, vài tuần sau mới bỏ.',
  '{3}Bể kết nối to bao nhiêu: {a}tính, đừng đoán. Bốn trăm lượt mỗi giây, mỗi lượt giữ ba mươi lăm phần nghìn giây, là mười bốn.',
  'Ba chuyện ấy bạn đều đã tự tay sửa. Kể lại thôi.'
], 'Questions 5, 7 and 8 in one line each',
  [['5 · N+1','21 queries → 2','selectinload, and a test that counts',m.lam],['7 · Rename a column','add → copy → read → drop','the old version is still running',m.nau],['8 · Pool size','400 × 0.035 = 14','for all workers together',m.luc,'a']].map(([t,n,p,c,k],i)=>b(i+1,o2(90,235+i*236,1740,212,'','',c,{})+T(140,235+i*236+106,t,{c:54,a:'start',m:c,giua:true})+(k?md(k,T(1250,235+i*236+75,n,{c:60,giua:true})):T(1250,235+i*236+75,n,{c:60,giua:true}))+T(1250,235+i*236+150,p,{c:48,m:m.xam,giua:true}))).join(''), 4);

them('doan2', 'Tấm vé bị đánh cắp', [
  'Sang nhóm ai được làm gì. Một tấm vé đăng nhập kiểu JWT bị kẻ khác lấy mất. Nó còn hạn mười phút nữa.',
  'Với chính tấm vé ấy, ngay bây giờ, bạn làm được gì?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Không gì cả, tới khi nó hết hạn. Đó là cái giá của việc khỏi hỏi cơ sở dữ liệu. Vì thế nó phải sống rất ngắn.'
], 'A JWT is stolen, 10 minutes left. Now what?',
  cau3(hoiH('ticket'),460,['Delete it on the server','Nothing, until it expires','Change the user’s password'],1,'buddy/nghi'), 4);

them('aiduoc', 'Bốn câu về cái khoá', [
  '{1}Lỗ hổng hay gặp nhất: đã đăng nhập, mà không ai hỏi đơn này có phải của họ không. Đặt chủ vào câu truy vấn, trả bốn không bốn.',
  '{2}Vé thì sống vài phút, đi kèm một vé đổi thu hồi được. {3}Có ORM vẫn bị tiêm, ở chỗ mình tự ghép chữ.',
  '{4}Khách đưa địa chỉ: {a}kiểm nơi nó dẫn tới, đừng kiểm chữ viết. Bạn từng tự tay phá cả bốn cái này rồi còn gì.'
], 'Questions 9 to 12: you broke all of these yourself',
  [['9','WHERE sender = me, else 404',m.do],['10','Short life + a refresh token you can revoke',m.cam],['11','Sort columns from a dictionary, else 422',m.nau],['12','Check the IP, then call that IP',m.lam,'a']].map(([n,t,c,k],i)=>b(i+1,so(n,190,310+i*172,62,c)+o2(290,235+i*172,1500,150,t,'',c,{c:58,mk:k}))).join(''), 4);

them('thanhtoan', 'Bấm thanh toán hai lần', [
  'Nhóm khi có thứ hỏng, câu đẹp nhất: {1}khách bấm thanh toán rồi mất mạng, lại bấm lần nữa.',
  'Có thể lần đầu đã xong, chỉ câu trả lời bị rơi. {2}Nên app gửi cùng một mã cho cả hai lần.', '{3}Máy chủ thấy mã ấy rồi thì {a}trả lại đúng câu trả lời cũ.',
  'Mã được lưu cùng giao dịch với khoản tiền. Khách trả một lần, ngủ ngon, và chẳng bao giờ biết bạn vừa cứu họ.'
], 'Question 14: one key for both tries',
  tt([['Guest','user',m.nau],['Your API','server',m.lam],['Database','database',m.luc]],[[1,2,'pay, key 7b2',1],[2,3,'payment + key 7b2',1],[2,1,'answer lost',1,{rot:true,m:m.do}],[1,2,'pay again, key 7b2',2],[3,2,'7b2 is here already',3,{tra:1}],[2,1,'the first answer',3,{tra:1,m:m.luc,mk:'a'}]],{c:46,bw:440}), 5);

them('doithat', 'Bốn câu ngoài đời thật', [
  '{1}Sao biết bài test tốt? Cố ý làm hỏng chương trình, xem nó có đỏ không.', '{2}Đưa bản mới lên êm: bật bên cạnh bản cũ, chờ sẵn sàng, rồi chuyển khách.',
  '{3}Trang chậm: đo trước, đổi một thứ, đo lại. {4}Khách đông gấp đôi: {a}phục vụ một số người, xin lỗi nhanh số còn lại.',
  'Câu nào bạn cũng có một con số từ phòng thí nghiệm của mình.'
], 'Questions 17 to 20: each has a number of yours',
  [['17','Break it on purpose: does a test go red?',m.lam],['18','New beside old, wait for /health/ready',m.nau],['19','Measure, change one thing, measure',m.cam],['20','A short line, and a quick 503',m.luc,'a']].map(([n,t,c,k],i)=>b(i+1,so(n,190,310+i*172,62,c)+o2(290,235+i*172,1500,150,t,'',c,{c:58,mk:k}))).join(''), 5);

them('noitiep', 'Câu hỏi thứ hai', [
  'Câu đầu chỉ là khởi động. {1}Câu nối tiếp mới là chỗ họ xem bạn có hiểu thật không.',
  '{2}Bạn nói: thêm chỉ mục cho nhanh. Họ hỏi: {a}được gì, và phải trả giá gì? {3}Cái gì cũng có giá, người từng làm thì biết giá.',
  'Vậy nên phần giới hạn đừng để họ phải hỏi. Tự nói trước một câu, như người bán hàng tử tế chỉ luôn vết xước.'
], 'The follow-up is the real question',
  (()=>{const S=sodo();return b(1,S.nut('a',380,400,'Your answer',{ic:'message-circle',w:520,h:260,c:62,m:m.lam,p:'“an index helps”',cp:48})+S.nut('b',1440,400,'The follow-up',{ic:'circle-help',w:600,h:260,c:62,m:m.cam,p:'“and what does it cost?”',cp:48})+S.day('a','b',{day:14}))+b(2,o2(140,660,790,220,'You gain','this search is faster',m.luc,{c:62,cp:54,ic:'plus',mk:'a'}))+b(3,o2(990,660,790,220,'You pay','every write does more',m.do,{c:62,cp:54,ic:'minus'}))})(), 5);

them('khongbiet', 'Khi bạn không biết', [
  'Rồi sẽ có câu bạn chịu. {1}Câu trả lời tốt là: cái này em chưa dùng, em sẽ xem trước tiên ở chỗ này.',
  '{2}Nói cả điều chưa làm: em chạy Docker trên máy của mình, chưa làm Kubernetes. {3}{a}Nhờ vậy họ tin những phần còn lại.',
  'Bịa ra mới là thứ kết thúc buổi phỏng vấn.'
], '“I have not used it” is an answer too',
  b(1,o2(110,240,1700,200,'“I have not used it. I would look here first: …”','',m.lam,{c:58,ic:'search'}))+b(2,o2(110,470,1700,200,'“Docker yes, Kubernetes not yet”','',m.cam,{c:58,ic:'container'}))+b(3,o2(110,700,1700,200,'So they believe everything else','',m.luc,{c:62,ic:'handshake',mk:'a'})), 6);

them('ai', 'Họ sẽ hỏi về AI', [
  '“Dự án này AI viết cho em bao nhiêu?” Có sao nói vậy.', '{1}Nó viết phần nào, {2}bạn kiểm phần nào, {3}{a}nó sai ở đâu, và bạn nhận ra bằng cách nào.',
  '{4}Cuối buổi, hãy có một câu hỏi cho họ: bên mình đưa bản mới lên thế nào ạ? Câu trả lời kể rất nhiều về nơi bạn sắp ngồi.'
], 'Honest about AI, and one question for them',
  [['bot','What it wrote',m.lam],['eye','What you checked',m.nau],['bug','Where it was wrong, and how you noticed',m.do,'a'],['message-circle','“How do you ship a new version here?”',m.luc]].map(([ic,t,c,k],i)=>b(i+1,o2(150,235+i*172,1620,152,t,'',c,{c:60,ic,mk:k}))).join(''), 6);

them('cty', 'Ba ứng viên giống nhau', [
  'Nhóm Sao Mai tuyển người. Ứng viên thứ nhất trả lời rất hay. Ứng viên thứ hai hay y như vậy. {1}Người thứ ba cũng vậy, {a}đúng từng dấu phẩy.',
  '{2}Người phỏng vấn nghe hai mươi bạn mỗi tuần. Gặp câu giống hệt lần thứ ba là họ hỏi sâu thêm một nấc.',
  '{3}Hãy lấy bốn phần, đừng lấy từng chữ. Câu nào chưa có số thì mở bài ra tự đo, mất hai mươi phút, nhớ được mấy năm.'
], 'Take the four parts, not our words',
  b(1,[0,1,2].map(i=>o2(110+i*580,240,540,230,'“async def is …”','word for word',i===2?m.do:m.nhat,{c:52,cp:48,mk:i===2?'a':undefined})).join(''))+b(2,luoi(460,540,1000,[[17,'#d5dade'],[3,m.do]],{n:20,cot:10})+T(960,800,'20 candidates a week, 3 identical answers',{c:54}))+b(3,T(960,900,'20 minutes to get your own number',{c:60,m:m.luc})), 6);

them('kexau', 'Nhà tuyển dụng quá thân thiện', [
  'Kẻ xấu cũng biết mở phỏng vấn. {1}Một anh tuyển dụng rất dễ mến gửi bạn một dự án nhỏ: bật lên xem chậm ở đâu nhé.',
  '{2}Bạn cài đặt, và ngay lúc cài, {a}một đoạn mã lặng lẽ đọc khoá trên máy của bạn.',
  'Mánh này có thật, hay gặp, và nhắm đúng lập trình viên đang cần việc.'
], 'The test project that reads your keys',
  (()=>{const S=sodo();return b(1,S.nut('a',330,470,'“Recruiter”',{ic:'user-x',w:440,h:280,c:60,m:m.do,p:'so friendly',cp:50})+S.nut('b',960,470,'A test project',{ic:'folder-down',w:500,h:280,c:60,m:m.cam,p:'“just run it”',cp:50})+S.day('a','b',{day:13}))+b(2,S.nut('c',1580,470,'Your keys',{ic:'key-round',w:440,h:280,c:62,m:m.nau,p:'.env, ~/.ssh',cp:50,mk:'a'})+S.day('b','c',{day:13,m:m.do})+T(960,800,'it already runs while you install',{c:60,m:m.do}))})(), 7);

them('phong', 'Đọc trước khi bật', [
  'Phòng thế nào? {1}Đọc trước khi chạy, nhất là thứ tự chạy lúc cài đặt. {2}Mở nó {a}trong một container hay máy ảo không có khoá nào của bạn.',
  '{3}Tự tra công ty đó, viết tới địa chỉ trên trang web của họ, đừng trả lời thẳng vào thư.',
  '{4}Và chiều ngược lại: đừng khoe mã hay số liệu của chỗ làm cũ.'
], 'Four habits before you run a stranger’s code',
  [['book-open','Read it first, above all the install scripts',m.lam],['container','Run it where none of your keys are',m.luc,'a'],['search','Look up the company yourself',m.nau],['lock','Never show an old employer’s code',m.do]].map(([ic,t,c,k],i)=>b(i+1,o2(150,235+i*172,1620,152,t,'',c,{c:58,ic,mk:k}))).join(''), 7);

them('pv', 'Lượt cuối, đủ bốn phần', [
  '“Trang chậm quá. Em làm gì đầu tiên?”',
  '{1}“Dạ em đo, không đoán. {a}Em dồn tải lên đường chậm rồi xem thứ gì cạn.', 'Trong bài tập của em, danh sách nhanh lên mấy lần, em có số trước và sau.”',
  '“Sao không thêm tiến trình cho nhanh?”',
  '{2}“Dạ, nó giúp tính toán, không giúp câu truy vấn chậm.” Rồi An dừng lại. Bình im, tìm mãi không ra câu nào để hỏi thêm.'
], '“The page is slow. What do you do first?”',
  pvH('gauge','Measure, one change, measure again','“I read that caching is best practice”'), 8);

them('soatthe', 'Chương trình soát thẻ', [
  'Bài tập có một chương trình nhỏ soát thẻ trả lời. Thẻ số hai ổn. {1}Thẻ số năm: không có con số nào.',
  '{2}Thẻ mười chín: {a}nghe như đang đọc bài giảng, không giống bạn.',
  'Một cái máy chê mình nói giống máy. Hơi đau, nhưng đỡ đau hơn nghe người thật chê.'
], 'A small program that reads your answers',
  term(90,240,1740,560,'uv run cards.py sample.md',m.nau,[' 2  «x:ok»',{b:1,s:' 5  «v:no number in it»'},{b:2,s:'19  «d#a:sounds like a course, not like you»'},' ','«l:missing: 1 3 4 6 7 8 9 10 …»'],{c:60,cach:94}), 8);

them('bt', 'Hai mươi tấm thẻ của bạn', [
  'Viết mỗi câu một thẻ, đúng như bạn sẽ nói, nhiều nhất một trăm ba mươi từ, có ít nhất một con số do bạn tự đo.',
  'Rồi viết chương trình soát thẻ ấy, chạy tới khi cả hai mươi thẻ đều ổn.',
  'Cuối cùng là phần khó nhất: bật điện thoại quay, rút năm câu, nói thành tiếng, nghe lại một lần. Bốn ngày là đủ hai mươi.'
], 'Write 20 cards, check them, then say them aloud',
  viec('answers.md, cards.py',['130 words at most, 1 number of your own','cards.py says ok 20 times','5 questions a day, on video'],'coder/viet'), 8);

them('tom', 'Hai cái ghế, lần này là thật', [
  '{1}Bốn phần, rồi dừng. {2}Con số của chính bạn. {3}Nói cả giá phải trả. {4}Không biết thì nói không biết, kèm chỗ sẽ tìm.',
  'Từ dòng mã đầu tiên tới một API biết đăng nhập, biết chảy chữ, biết xin lỗi khi hết chỗ:', 'bạn đã đi hết một quãng dài bằng chính tay mình.',
  'Còn một đề cuối khoá đang chờ. Làm xong thì cất kính râm của Bình đi, lần tới người ngồi đối diện là người thật.', 'Chúc bạn nói chậm, thở đều, và được nhận.'
], 'You have seen it, so you can say it',
  tom4([['list-ordered','Four parts','then stop',m.lam,m.nenLam],['gauge','Your number','on your laptop',m.luc,m.nenLuc],['scale','The price','say it yourself',m.cam,m.nenCam],['search','“Not yet”','and where you look',m.do,m.nenDo]],'coder/mung','Good luck!').replaceAll('font-size="38"','font-size="44"'), 8);
