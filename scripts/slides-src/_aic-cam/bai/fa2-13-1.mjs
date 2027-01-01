import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 13.1 — Đo cho đúng. Số lấy từ: goc/fa-13-1.vi.txt (bus.py, first.py, both.py, five.py, try_it.py)
export const meta={so:'13.1',slug:'13-01-do-cho-dung',web:'fa-13-1-do-cho-dung',ten:'Quán phở trung bình chờ hai phút',en:'Measure it properly',icon:'⏱️',moc:'Tấm biển',sau:'13.2 · Một người chan nước dùng',chuong:CH[13],
bar:[['soup','The sign'],['users','Five unlucky ones'],['flame-kindling','The first bowl'],['snail','A sick server'],['repeat','Polite or not'],['dice-5','Just luck'],['user-x','Same as attack'],['flag','Practice']],
hoi:['Trung bình chờ có hai phút, sao khách vẫn bỏ đi?','Ai là người chờ đúng hai phút?','Không ai cả. Vậy phải nói con số nào?'],lienKet:[['Performance','cuongthai.com/courses/performance-load-testing','haikieu'],['Python','cuongthai.com/courses/python','bt']]};

them('on', 'Tấm biển của quán phở', [
  'Quán phở đầu ngõ treo một tấm biển thật lớn: trung bình chờ hai phút. Bạn ngồi xuống, đói meo, tin tưởng.',
  'Mười phút trôi qua. Bàn bên cạnh ăn xong, xỉa răng, trả tiền. “Chị ơi, biển ghi hai phút mà?” “Đúng rồi em, trung bình mà em.”',
  'Biển không nói dối. Nó chỉ không nói về bạn. Người dùng API của bạn cũng đang ngồi ở cái bàn ấy.'
], bia('Two minutes,\non average','Measure it properly',bt('soup',1420,370,320,m.nau)+bt('timer',1690,340,150,m.do)+nv('cuongmini/nhay',1450,945,370)));

them('khongai', 'Không ai chờ ngần ấy', [
  'Một trăm người hỏi API. {1}Chín mươi lăm người chờ hai mươi phần nghìn giây. {2}Năm người xui chờ tròn hai giây.',
  '{3}Trung bình là một trăm mười chín phần nghìn giây, {a}và trong một trăm người, chẳng ai chờ đúng ngần ấy cả.',
  'Số trung bình giống một vị khách tưởng tượng. Bạn nấu phở cho vị ấy cả năm, và vị ấy chưa ghé lần nào.'
], 'The average guest does not exist',
  b(1,luoi(140,250,640,[[95,m.luc]],{cot:10})+T(1330,340,'95 people: 20 ms',{c:66,m:m.luc}))+b(2,luoi(140,250,640,[[95,m.luc],[5,m.do]],{cot:10})+T(1330,480,'5 people: 2,000 ms',{c:66,m:m.do}))+b(3,md('a',T(1330,680,'average: 119 ms',{c:80,m:m.nau}))+T(1330,790,'waited by nobody',{c:56})), 2);

them('doan1', 'Thước đo tên p chín lăm', [
  'Người ta dùng một cái thước khác, tên là p chín lăm: chín mươi lăm trên một trăm người chờ chừng này hoặc ít hơn.',
  'Vẫn một trăm người ấy, năm người chờ hai giây. Thước p chín lăm chỉ số mấy?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Hai mươi. Năm người xui nằm vừa khít ngoài tầm nhìn của nó.'
], '95 wait 20 ms, 5 wait 2,000 ms. p95 = ?',
  cau3(hoiH('ruler'),460,['119 ms','20 ms','2,000 ms'],1,'reviewer/nghi'), 2);

them('sauvi', 'Thêm đúng một người xui', [
  '{1}Năm người xui: p chín lăm nói hai mươi, mọi thứ êm đẹp. {2}Thêm đúng một người nữa, {a}nó nhảy lên hai nghìn.',
  '{3}Còn nếu ai cũng chờ một trăm mười chín thì trung bình y hệt dòng đầu, mà chẳng ai xui cả.',
  'Vậy đừng bao giờ đưa ra một con số lẻ loi. Đưa ba: p năm mươi là khách bình thường, p chín lăm, và p chín chín.'
], 'Three numbers, never just one',
  bang2(['Who','mean','p50','p95','p99'],[['5 unlucky','119','20','20','2000',m.luc],['6 unlucky','139','20','2000','2000',m.do,['a',3]],['all the same','119','119','119','119',m.lam]],{tu:1,chia:[.32,.17,.17,.17,.17],c:62}).replaceAll('font-size="40"','font-size="46"'), 2);

them('hiem', 'Một phần trăm có hiếm không', [
  'Một phần trăm nghe hiếm lắm. {1}Nhưng một trang trong app của bạn hỏi API tới hai mươi lần.',
  '{2}Hai mươi lần rút thăm thì {a}cứ chừng năm lượt mở trang là một lượt dính người xui.',
  '{3}Và nhớ đếm cả số lần hỏng. Trả lỗi ngay lập tức thì nhanh lắm, như quán phở đuổi khách từ cửa: chờ không giây nào.'
], '1 in 100 calls, 20 calls on a page',
  b(1,luoi(170,300,700,[[19,m.luc],[1,m.do]],{n:20,cot:10})+T(520,520,'one page: 20 calls',{c:56}))+b(2,doimay(1000,260,790,240,5,{cot:5,m:m.luc,hong:[3],chu:()=>''})+md('a',T(1395,570,'about 1 page in 5',{c:64,m:m.do})))+b(3,o2(160,690,1600,200,'Errors are fast. Always count them too','',m.cam,{c:62,ic:'triangle-alert'})), 2);

them('batdau', 'Bát đầu tiên của ngày', [
  'Khách đầu tiên của quán chờ rất lâu: phải nhóm bếp, đun nồi nước, tìm cái vá. {1}Ứng dụng vừa bật lên cũng vậy.',
  '{2}Bài chữ đo năm yêu cầu đầu: {a}yêu cầu thứ nhất mất hơn ba trăm phần nghìn giây, bốn cái sau đều dưới mười.',
  'Bát đầu đó đáng được đo riêng, vì bản mới nào cũng bắt đầu như thế. Nhưng đừng trộn nó vào nồi chung.'
], 'The first bowl has to light the stove',
  b(1,T(960,250,'cache empty, nothing connected, modules not loaded',{c:52,m:m.nau}))+b(2,cdung([['1st',329,m.do,'a'],['2nd',9,m.luc],['3rd',6,m.luc],['4th',8,m.luc],['5th',7,m.luc]],{x:200,y:800,w:1500,h:420,max:329,c:60,cn:52})+T(960,935,'ms, on the lesson’s laptop',{c:46,m:m.nhat})), 3);

them('botdau', 'Bỏ đi giây đầu tiên', [
  'Một yêu cầu trong hai trăm có làm lệch được không? {1}Có nó, trung bình chín phẩy năm. Bỏ nó, còn bảy phẩy chín.',
  '{2}{a}Lần chờ tệ nhất thì từ hơn ba trăm rớt xuống mười một.',
  'Vì thế công cụ đo của khoá, một tệp nhỏ trong thư mục dự án, tự bỏ đi giây đầu.', 'Quán phở cũng đâu mời nhà báo vào lúc đang nhóm bếp.'
], 'One request in 200 bends the numbers',
  term(90,240,1740,420,'uv run first.py',m.lam,['the first five: «d:329» 9 6 8 7 ms',{b:1,s:'with the first  mean   «v:9.5»   worst  «d:329» ms'},{b:1,s:'without         mean   «x:7.9»   worst   «x#a:11» ms'}],{c:58,cach:104}).replace('«x#a:11»','«x:11»')+b(2,md('a',T(960,790,'worst: 329 → 11 ms',{c:76,m:m.luc}))), 3);

them('maybenh', 'Máy chủ hay đứng hình', [
  'Giờ tới một máy chủ có bệnh. {1}Bình thường việc gì nó cũng làm xong trong mười phần nghìn giây.',
  '{2}Nhưng cứ bốn giây, nó {a}đứng hình trọn một giây. Như ông chủ quán đang chan nước thì đứng ngẩn ra, cố nhớ xem đã khoá cửa nhà chưa.',
  'Một phần tư thời gian là đứng im. Phép đo nào tốt thì phải thấy được một phần tư ấy.'
], '3 seconds fine, 1 second frozen, again and again',
  (()=>{const X=140,W=1640,B=(a,z,t,c)=>khuc(X,400,W,170,a/8,z/8,'',c)+T(X+W*(a+z)/16,485,t,{c:58,m:'#fff',giua:true});return truc(X,680,W,[],{})+[1,2,3,4,5,6,7,8].map(n=>T(X+W*(n-.5)/8,760,n+' s',{c:50})).join('')+b(1,B(0,3,'10 ms each',m.luc)+B(4,7,'10 ms each',m.luc))+b(2,B(3,4,'frozen',m.do)+B(7,8,'frozen',m.do)+md('a',T(960,300,'1 second in every 4',{c:62,m:m.do})))})(), 4);

them('doan2', 'Hai vị khách lịch sự', [
  'Bạn cử hai người đi đo. Mỗi người gọi một bát, chờ bát ra, ăn xong mới gọi tiếp. Suốt tám giây.',
  'Máy chủ đứng hình một phần tư thời gian. Thước p chín chín của hai vị này báo bao nhiêu?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mười lăm phần nghìn giây. Khoẻ như vâm! Vì lúc quán đứng hình, hai vị ngồi im chờ và chẳng gọi thêm gì.'
], '2 polite testers. p99 of the sick server?',
  cau3(hoiH('user-check'),460,['About 1,000 ms','About 250 ms','About 15 ms'],2,'builder/nghi'), 4);

them('ngoaikia', 'Ngoài kia không ai chờ ai', [
  'Hai vị ấy chỉ gặp đúng hai lần chậm, lọt thỏm giữa mấy trăm lần nhanh. {1}Còn khách thật thì cứ tới, mỗi giây năm mươi người.',
  '{2}Trong giây đứng hình, {a}cả năm mươi người ấy cùng đứng ngoài cửa.',
  'Bỏ sót đúng lúc đau nhất là một lỗi có tên hẳn hoi trong nghề. Tên tiếng Anh của nó dài, nhưng ý thì ngắn: người đo quá lịch sự.'
], 'During the frozen second, 50 people arrive',
  b(1,T(960,260,'50 new people every second',{c:62,m:m.nau})+luoi(120,330,500,[[50,m.luc]],{n:50,cot:10})+T(370,650,'second 1',{c:52})+luoi(710,330,500,[[50,m.luc]],{n:50,cot:10})+T(960,650,'second 2',{c:52}))+b(2,luoi(1300,330,500,[[50,m.do]],{n:50,cot:10})+md('a',T(1550,650,'frozen: 50 waiting',{c:52,m:m.do}))+T(960,850,'The polite two would have asked twice',{c:60})), 5);

them('haikieu', 'Hai phép đo, một máy chủ', [
  'Đặt cạnh nhau. {1}Đo kín: hỏi xong chờ rồi mới hỏi tiếp, và p chín chín báo mười lăm.',
  '{2}Đo mở: người cứ thế mà tới, {a}p chín chín báo gần một nghìn, p chín lăm cũng hơn tám trăm.',
  'Cùng một máy chủ, cùng một căn bệnh. Khác nhau mỗi cách đứng xếp hàng.'
], 'Same server, same illness',
  term(90,240,1740,330,'uv run both.py',m.lam,['        p50    p95    p99',{b:1,s:'closed   13     14     «x:15» ms   0 bad'},{b:2,s:'open     15    «d:820»    «d#a:979» ms   0 bad'}],{c:60,cach:84})+b(1,o2(90,640,850,250,'closed','ask, wait, ask again',m.lam,{c:66,cp:54,ic:'repeat'}))+b(2,o2(980,640,850,250,'open','they simply arrive',m.cam,{c:66,cp:54,ic:'arrow-right-to-line'})), 5);

them('chonkieu', 'Khi nào dùng kiểu nào', [
  'Đo kín không vô dụng đâu. {1}Nó trả lời câu: bếp nấu được tối đa bao nhiêu bát, và cái gì cạn trước.',
  '{2}Đo mở trả lời câu khác: tối thứ Sáu {a}có ngần này khách kéo tới thì họ phải chịu gì?',
  'Chọn thước theo câu hỏi. Đo sức nồi bằng cách đếm hàng người thì trật, mà ngược lại cũng trật.'
], 'Two questions, two switches',
  b(1,term(90,235,1740,200,'how much can it do? · -u = users',m.lam,['uv run load.py «v:-u 20» /track'],{c:64})+T(960,500,'compare before and after, find what runs out',{c:52}))+b(2,term(90,580,1740,200,'what do people suffer? · -r = rate',m.cam,['uv run load.py «v#a:-r 50» /track'],{c:64})+T(960,845,'50 new people every second',{c:52})), 5);

them('gapmay', 'Nhanh hơn năm phần trăm', [
  'Có người sửa một chỗ, đo một lần trước, một lần sau, rồi khoe: nhanh hơn năm phần trăm! Đáng tin không?',
  'Bài chữ thử đo một hàm với chính nó, năm lượt. {1}Đáng lẽ lượt nào cũng phải ra không.',
  '{2}Nó ra từ âm tám tới dương năm. {a}Đó là độ nhiễu, không phải thành tích.',
  'Giống cân mình hai lần liền rồi mừng vì nhẹ được hai lạng.'
], 'One function against itself, five times',
  (()=>{const X=960,k=85;return `<path data-hinh="1" d="M${X} 260 V800" stroke="#9a9a9a" stroke-width="6"/>`+T(X,235,'0',{c:50,giua:true})+b(1,T(330,850,'“new” is slower',{c:52,m:m.do})+T(1560,850,'“new” is faster',{c:52,m:m.luc}))+b(2,[-8,2,5,4,-2].map((v,i)=>{const w=Math.abs(v)*k,y=280+i*104,c=v<0?m.do:m.luc;return `<rect data-hinh="1" x="${v<0?X-w:X}" y="${y}" width="${w}" height="76" rx="14" fill="${c}"/>`+T(v<0?X-w-24:X+w+24,y+38,(v>0?'+':'−')+Math.abs(v)+'%',{c:56,m:c,a:v<0?'end':'start',giua:true})}).join('')+md('a',T(960,925,'nothing was changed',{c:60,m:m.nau})))})(), 6);

them('luat', 'Luật của cả chương', [
  'Từ đó có một luật dùng cho cả chương. {1}Đo trước ít nhất ba lần, đo sau ít nhất ba lần, xen kẽ nhau.',
  '{2}Lần chậm nhất của bản mới {a}phải tốt hơn lần nhanh nhất của bản cũ.',
  '{3}Không đạt thì câu trả lời thật thà là: chưa kết luận được. Câu ấy khó nói trước mặt sếp, nhưng rẻ hơn khoe nhầm.'
], 'Slowest “after” must beat fastest “before”',
  (()=>{const X=260,W=1220,P=(v)=>X+W*v/100,R=(y,D,c)=>D.map(v=>`<circle data-hinh="1" cx="${P(v)}" cy="${y}" r="26" fill="${c}"/>`).join('');return b(1,T(230,350,'before',{c:56,a:'end',m:m.nau,giua:true})+R(350,[90,81,85],m.nau)+T(230,470,'after',{c:56,a:'end',m:m.luc,giua:true})+R(470,[30,44,28],m.luc)+T(960,250,'waiting time: shorter is better',{c:50}))+b(2,md('a',T(1700,410,'faster',{c:60,m:m.luc,giua:true})))+b(3,`<path d="M120 575 H1800" stroke="#ddd" stroke-width="5"/>`+T(230,680,'before',{c:56,a:'end',m:m.nau,giua:true})+R(680,[90,81,85],m.nau)+T(230,800,'after',{c:56,a:'end',m:m.cam,giua:true})+R(800,[60,84,79],m.cam)+T(1650,740,'cannot tell',{c:52,m:m.do,giua:true}))})(), 6);

them('noiduoc', 'Con số nói được gì', [
  'Con số nào cũng có biên giới của nó. {1}Bản mới nhanh gấp ba, trên máy này, với dữ liệu này: nói được.',
  '{2}FastAPI chịu được ba nghìn yêu cầu mỗi giây: {a}đường nào, dữ liệu nào, máy nào? Câu ấy rỗng.',
  'Cạnh mỗi con số ghi đủ: ngày, phiên bản, máy, dữ liệu, kiểu tải.', '{3}Và nếu công cụ đo báo chính nó đã hết sức, thì bạn vừa đo cái thước.'
], 'A number has a home address',
  b(1,o2(90,240,1740,190,'“3 times faster, on this machine, with this data”','',m.luc,{c:58,ic:'check'}))+b(2,o2(90,460,1740,190,'“FastAPI can do 3,000 a second”','',m.do,{c:58,ic:'x',mk:'a'}))+b(3,term(90,700,1740,200,'uv run load.py -u 20 /track',m.nau,['«v:(load.py is at its limit)»'],{c:62})), 6);

them('cty', 'Đo nhầm cái máy in', [
  'Nhóm Sao Mai báo tin buồn: API chậm hơn hẳn tuần trước. Cả nhóm căng thẳng, có bạn bắt đầu cập nhật sơ yếu lý lịch.',
  '{1}Hoá ra họ đo khi đang bật chế độ lập trình: máy vừa canh tệp, {a}vừa in từng câu lệnh ra màn hình.',
  '{2}Đo thì dùng đúng thứ sẽ chạy ngoài kia, và tắt hết các công tắc gỡ lỗi. Không thì bạn đang đo tốc độ in chữ.'
], 'They measured the printing',
  b(1,term(90,240,1740,300,'not for measuring',m.do,['«d:uv run fastapi dev»','create_engine(url, «d#a:echo=True»)'],{c:62,cach:92}))+b(2,term(90,630,1740,220,'the thing that runs outside',m.luc,['«x:uv run fastapi run»'],{c:66})), 6);

them('kexau', 'Thử tải trông y như tấn công', [
  'Nhìn từ phía bên kia, {1}người thử tải và kẻ tấn công giống hệt nhau: một đám đông không gọi món, chỉ gõ cửa.',
  '{2}Nên chĩa công cụ này vào địa chỉ của người khác {a}là tấn công, kể cả chỉ một phút, kể cả bạn là khách quen ở đó.',
  '{3}Ngay cả máy bạn thuê cũng có hàng xóm. Đang thử thì hệ thống bảo vệ tỉnh giấc, và tài khoản bị khoá là của bạn.'
], 'From the other side they look the same',
  (()=>{const S=sodo();return S.nut('s',1480,500,'Their server',{ic:'server',w:460,h:290,c:62,m:m.lam,p:'“who is this?”',cp:48})+b(1,S.nut('a',420,330,'“Just a test”',{ic:'gauge',w:640,h:210,c:60,m:m.nau})+S.day('a','s',{day:13,m:m.do})+S.nut('b',420,670,'An attack',{ic:'user-x',w:640,h:210,c:60,m:m.do})+S.day('b','s',{day:13,m:m.do}))+b(2,md('a',T(960,850,'not your server = an attack',{c:62,m:m.do})))+b(3,T(960,930,'a rented one has neighbours too',{c:50}))})(), 7);

them('phong', 'Bắn vào nhà mình thôi', [
  'Vậy đo ở đâu? {1}Trên chính máy mình. {2}Hoặc một máy của bạn mà không ai khác dùng.', '{3}Hoặc nơi đã có {a}giấy đồng ý, ghi rõ từ mấy giờ tới mấy giờ.',
  '{4}Còn ở phía bạn, trang số đo phải nằm sau cổng. Nó mách người lạ biết đánh vào đâu thì đau nhất.',
  'Bảng ghi món nào nấu lâu nhất thì dán trong bếp, đừng dán ngoài cửa.'
], 'Only aim at your own kitchen',
  [['laptop','127.0.0.1',m.luc],['server','A machine that only you use',m.lam],['file-pen','Or written permission, with hours',m.nau,'a'],['lock','Your own /gauges: behind the gate',m.do]].map(([ic,t,c,k],i)=>b(i+1,o2(150,235+i*172,1620,152,t,'',c,{c:60,ic,mk:k}))).join(''), 7);

them('pv', 'Phỏng vấn: nhanh cỡ nào', [
  '“API của em trung bình trả lời trong năm mươi phần nghìn giây. Tốt không?”',
  '{1}“Dạ em chưa biết ạ. Em muốn xem {a}p chín lăm, p chín chín, số lần lỗi, và đo bằng tải kín hay tải mở.”',
  '“Kín với mở khác gì?”',
  '{2}“Dạ, kín thì người đo chờ câu trả lời rồi mới hỏi tiếp, nên lúc máy đứng hình lại chẳng ai hỏi. Khách thật thì cứ tới.”'
], '“Our average is 50 ms. Is that good?”',
  pvH('gauge','p50, p95, p99, errors, and which kind of load','“Yes, 50 ms is fast”'), 8);

them('bt', 'Vị quan toà nhỏ', [
  'Bạn viết hai hàm. Một hàm tính thước p, tự làm, không nhìn đáp án có sẵn trong công cụ.',
  'Một hàm làm quan toà: nhận các lần đo trước và sau, rồi phán nhanh hơn, chậm hơn, chưa kết luận được, hoặc về đo lại.',
  'Xong thì đo dự án của chính bạn, hai đường, mỗi đường ba lần. Ghi số kèm ngày và máy, mấy bài tới sẽ cần tới nó.'
], 'Write the judge, then measure your own project',
  viec('verdict.py',['percentile(numbers, p)','verdict(before, after) → “cannot tell”, …','2 routes, 3 runs each, with the date'],'coder/viet'), 8);

them('tom', 'Tấm biển mới', [
  '{1}Ba con số và số lần lỗi. {2}Bỏ giây đầu. {3}Tải mở khi hỏi khách chịu gì. {4}So với chính nó trước đã, để biết độ nhiễu.',
  'Quán phở thay biển rồi: chín mươi lăm trên một trăm khách có phở trong ba phút. Dài hơn, nhưng bạn dám ngồi xuống.',
  'Giờ thì biết khách chờ lâu. Nhưng bếp có tám người đứng chật cả lối đi mà phở vẫn ra chậm.', 'Ai trong số họ đang làm cả quán phải chờ?'
], 'An honest sign for the noodle shop',
  tom4([['ruler','p50 p95 p99','and the errors',m.lam,m.nenLam],['flame-kindling','First second','measured apart',m.cam,m.nenCam],['users','Open load','they do not wait',m.luc,m.nenLuc],['dice-5','Noise first','then compare',m.do,m.nenDo]],'coder/mung','Next: bottlenecks').replaceAll('font-size="38"','font-size="44"'), 8);
