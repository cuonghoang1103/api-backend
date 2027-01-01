import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 12.5 — Lab 12: người khác tấn công dự án của bạn. Số lấy từ: goc/fa-12-5.vi.txt (check_lab12.py, doors.py, proof.py, report.md)
export const meta={so:'12.5',slug:'12-05-lab',web:'fa-12-5-lab',ten:'Mời thám tử tới nhà',en:'Lab: somebody attacks your project',icon:'🔎',moc:'Khám nhà',sau:'13.1 · Quán phở giờ trưa',chuong:CH[12],
bar:[['search','The detective'],['file-pen','A paper first'],['house','A strange house'],['door-open','From outside'],['camera','The proof'],['wrench','The fix'],['git-commit-horizontal','He reads commits'],['flag','Your turn']],
hoi:['Bộ chấm báo không còn lỗ nào. Nhà mình an toàn chưa?','Nó tìm được những lỗ nào?','Mười bốn lỗ nó biết. Vậy những lỗ nó không biết thì sao?'],lienKet:[['Web Security','cuongthai.com/courses/web-security','baocao'],['Testing','cuongthai.com/courses/testing','thanhtest']]};

them('on', 'Thám tử rút ra một tờ giấy', [
  'Chuông cửa reo. Thám tử nổi tiếng nhất thành phố bước vào, kính lúp trong túi áo, chó săn đứng ngoài hiên.',
  'Chủ nhà hồi hộp chờ câu đầu tiên. “Thưa ông, mời ông ký vào đây đã.”',
  'Hơi cụt hứng. Nhưng tờ giấy ấy là chỗ khác nhau giữa một thám tử và một tên trộm. Hôm nay hai người cùng khám nhà của bạn.'
], bia('First, please\nsign here','Lab: somebody attacks your project',bt('search',1420,370,320,m.nau)+bt('file-pen',1690,340,150,m.do)+nv('researcher/chi',1450,945,370)));

them('tumat', 'Mắt mình không thấy', [
  'Vì sao phải nhờ người khác? {1}Bạn biết phải bấm nút nào, nên chẳng bao giờ bấm nút còn lại.',
  '{2}Người lạ thì bấm hết, bấm ngược, bấm hai lần, {a}rồi hỏi một câu ngây thơ làm cả nhà im bặt.',
  'Giống như đọc lại lá thư của chính mình: mắt đọc điều mình định viết, không đọc điều đang nằm trên giấy.'
], 'You press the right button, he presses all of them',
  b(1,T(440,300,'You',{c:64,m:m.lam})+luoi(220,350,460,[[5,'#c9d3dc'],[1,m.lam],[10,'#c9d3dc']],{n:16,cot:4}))+b(2,T(1400,300,'A stranger',{c:64,m:m.do})+luoi(1180,350,460,[[16,m.do]],{n:16,cot:4})+md('a',T(960,900,'“And what does this one do?”',{c:60,m:m.nau}))), 1);

them('giayphep', 'Năm dòng, hai chữ ký', [
  'Tờ giấy có năm dòng. {1}Khám cái gì. {2}Khám ở đâu: máy của người khám, dữ liệu bịa.', '{3}Từ mấy giờ tới mấy giờ. {4}Không làm gì. {5}Ai được đọc báo cáo.',
  '{a}Cả hai cùng ký. Giữa bạn bè nghe hơi trịnh trọng, nhưng ở công ty đó là ranh giới với phạm pháp.',
  'Không có chữ ký thì đừng khám nhà ai, dù bạn có lòng tốt cỡ nào. Lòng tốt không mở được cửa đồn công an.'
], 'No signature, no search',
  [['folder-git-2','What','this folder, this commit',m.lam],['laptop','Where','your own machine, invented data',m.lam],['clock','When','Saturday, 14:00 to 17:00',m.nau],['ban','What not','no slowing down, nothing else',m.do],['eye','Who may know','only the owner, until it is fixed',m.luc]].map(([ic,t,p,c],i)=>b(i+1,o2(130,222+i*136,560,122,t,'',c,{c:54,ic})+T(740,222+i*136+61,p,{c:54,a:'start',giua:true}))).join('')+md('a',T(960,945,'signed by both',{c:52,m:m.luc})), 2);

them('nhala', 'Ngôi nhà có mười bốn lỗ', [
  'Làm một mình thì sao? Bài có sẵn một ngôi nhà lạ: dịch vụ gửi hàng nhỏ, hơn hai trăm dòng, chạy ngon, khách hài lòng.',
  '{1}Và nó có mười bốn lỗ. {2}Sáu dịch vụ thì một cái đã hỏng sẵn, {a}nên điểm khởi đầu là hai mươi lăm trên một trăm.',
  'Bộ chấm nhất định không nói lỗ nằm ở đâu. Nó chỉ mỉm cười, đúng kiểu một ông quản gia biết hết mọi chuyện.'
], 'It works, customers are happy, and it leaks',
  b(1,term(90,235,1740,330,'uv run check_lab12.py house',m.do,['«d:14 of 14 holes are open»','5 of 6 services work','«v:25 of 100 points»'],{c:60,cach:84}))+b(2,doimay(230,640,1460,220,6,{cot:6,m:m.luc,hong:[2],chu:()=>''})+md('a',T(960,920,'6 services, 1 broken from the start',{c:54}))), 3);

them('doan1', 'Không vé mà được chê tờ khai', [
  'Đừng vội đọc mã, người lạ làm gì có mã. Bắt đầu từ ngoài, đi gõ từng cửa với tay không.',
  'Có cửa đáp bốn không một. Có cửa lại đáp bốn hai hai, tức là chê dữ liệu gửi lên thiếu trường. Cửa bốn hai hai đang nói điều gì?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Nó đã cho bạn vào rồi, chỉ chê tờ khai thôi. Cửa ấy không hỏi vé.'
], 'No ticket, and the door says 422. Meaning?',
  cau3(hoiH('door-open'),460,['The door is locked','You are in, your form is wrong','The door does not exist'],1,'translator/nghi'), 4);

them('gocua', 'Dòng cuối cùng', [
  'Đây là vài dòng của lượt gõ cửa. {1}Đăng ký và đăng nhập đáp bốn hai hai: phải thế, người chưa có vé mới cần hai cửa này.',
  '{2}Cửa đơn hàng đáp bốn không một, đẹp. {3}{a}Còn dòng cuối cùng: phiên bản không, mở toang, và không có trên bản đồ.',
  'Thám tử gạch chân dòng ấy hai lần. Chưa tới năm phút, chưa đọc dòng mã nào.'
], 'Eleven doors, and look at the last one',
  term(90,240,1740,600,'uv run doors.py house',m.lam,[{b:1,s:'POST  /v1/people           422  OPEN'},{b:1,s:'POST  /v1/login            422  OPEN'},{b:2,s:'GET   /v1/parcels          «x:401»'},{b:2,s:'PATCH /v1/parcels/{code}   «x:401»'},{b:2,s:'«l:…»'},{b:3,s:'«d#a:GET   /v0/parcels/{code}   200  OPEN»'}],{c:60,cach:88}), 4);

them('camhoi', 'Năm câu hỏi ở mỗi cửa', [
  'Rồi đứng ở mỗi cửa, hỏi năm câu của cả chương.', '{1}Có gì vào mà không nên vào, có gì ra mà không nên ra? {2}Dữ liệu có thành mệnh lệnh không?',
  '{3}Tên tệp do ai đặt, địa chỉ ai mở? {4}Câu trả lời hay thời gian có khác nhau không?',
  '{5}Và lúc nào cũng vậy: {a}làm lại y hệt với tấm vé của người hàng xóm. Câu này rẻ nhất mà hay trúng nhất.'
], 'The same five questions at every door',
  [['arrow-left-right','What goes in, what comes out?','12.1',m.lam],['quote','Does data become a command?','12.2',m.nau],['package','Whose name, whose address?','12.3',m.cam],['timer','Does the answer or the time differ?','12.4',m.do],['users','Again, with the neighbour’s ticket','5.5',m.luc,'a']].map(([ic,t,p,c,k],i)=>b(i+1,o2(110,225+i*142,1420,128,t,'',c,{c:56,ic,mk:k})+T(1680,225+i*142+64,p,{c:60,m:c,giua:true}))).join(''), 4);

them('doan2', 'Đọc thì không, còn sửa?', [
  'Bình có một đơn hàng. An có tài khoản riêng, thử đọc đơn của Bình: không tìm thấy, bốn không bốn. Giỏi, cửa này có hỏi chủ.',
  'Giờ An không đọc nữa, mà gửi lệnh đổi địa chỉ đúng đơn đó. Chuyện gì xảy ra?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Hai trăm. Hàng của Bình đang trên đường tới nhà An.'
], 'An cannot read it. Can An change it?',
  cau3(hoiH('map-pin'),460,['404 again, the same check','403, forbidden','200, the address is changed'],2,'coder/nghi'), 5);

them('bangchung', 'Bằng chứng thay cho cảm giác', [
  'Chỗ này có vẻ không an toàn: đó là một ý kiến. {1}Bằng chứng là một chương trình nhỏ ai cũng bật lên được.',
  '{2}Nó in ra bốn dòng: Bình thấy địa chỉ của mình, An đọc không được, An sửa được, {a}rồi Bình thấy địa chỉ lạ.',
  'Hai dòng cuối là đủ cho cuộc họp. Không ai cãi nhau với một địa chỉ đã đổi.'
], 'A finding without proof is an opinion',
  b(1,T(960,270,'“Sorting looks unsafe to me”',{c:60,m:m.xam}))+b(2,term(90,340,1740,480,'uv run proof.py',m.nau,['Binh sees:    67 Hoa Sua Street','An may read:  «x:404»','An may write: «d:200»','Binh sees:    «v#a:1 An\'s own door»'],{c:62,cach:98})), 5);

them('duongdi', 'Hai cửa, một câu hỏi bị quên', [
  'Vì sao đọc thì chặn mà sửa thì không? {1}Lệnh đọc có hỏi: đơn này của ai. {2}Lệnh sửa {a}quên hỏi câu ấy, chỉ xem bạn có vé hay chưa.',
  'Hai hàm nằm cạnh nhau, viết cách nhau vài hôm, và ở giữa có một ly cà phê.',
  '{3}Cách vá là một câu duy nhất: hỏi đúng câu mà lệnh đọc đã hỏi. Không phải đơn của mình thì bốn không bốn.'
], 'GET asks “whose is it?”, PATCH forgot',
  (()=>{const S=sodo();return S.nut('n',290,540,'An',{ic:'user-x',w:320,h:250,c:68,m:m.do})+b(1,S.nut('g',900,350,'“Whose is it?”',{ic:'shield-check',w:560,h:230,c:58,m:m.luc,p:'GET',cp:50})+S.day('n','g',{day:12,m:m.luc})+T(1500,350,'404',{c:96,m:m.luc,giua:true}))+b(2,S.nut('p',900,730,'“Have a ticket?”',{ic:'ticket',w:560,h:230,c:58,m:m.do,p:'PATCH',cp:50,mk:'a'})+S.day('n','p',{day:12,m:m.do})+T(1500,700,'200',{c:96,m:m.do,giua:true}))+b(3,T(1500,830,'ask it here too',{c:56,m:m.luc,giua:true}))})(), 5);

them('baocao', 'Báo cáo có người chịu đọc', [
  'Mỗi phát hiện viết thành một khối, ngắn thôi, để sáng thứ Hai có người đọc hết.', '{1}Cái gì. {2}Ai làm được. {3}Mất gì. {4}Bằng chứng ở đâu. {5}Vá thế nào.',
  'Dòng cuối là {a}tên bài test sẽ canh chỗ này mãi mãi.',
  'Đừng viết dài như tiểu thuyết trinh thám. Người đọc chỉ muốn biết hung thủ và cái khoá cần thay.'
], 'One finding, one block, six lines',
  term(90,225,1740,690,'report.md',m.lam,['«v:3. A customer can change another’s address    HIGH»',{b:1,s:'What    PATCH does not ask who the owner is'},{b:2,s:'Who     anybody with a free account'},{b:3,s:'Damage  the goods go to a strange house'},{b:4,s:'Proof   «x:uv run proof.py»'},{b:5,s:'Fix     ask what GET asks, else 404'},{b:5,s:'Test    «v#a:test_a_neighbour_cannot_…»'}],{c:52,cach:86}), 5);

them('nang', 'Nặng cỡ nào', [
  'Tìm được mười cái thì sửa cái nào trước? Hỏi hai câu: {1}ai làm được, và {2}làm rồi thì mất gì.',
  '{3}Ai cũng làm được mà mất dữ liệu của người khác: {a}sửa hôm nay. {4}Chỉ người trong nhà làm được mà lộ có một chi tiết: tháng sau.',
  'Hai câu hỏi ấy cứu bạn khỏi buổi họp dài về màu của chữ khẩn cấp.'
], 'Two questions put the list in order',
  b(1,T(720,250,'anybody',{c:56,m:m.nau})+T(1450,250,'only staff',{c:56,m:m.nau}))+b(2,T(110,440,'others’',{c:50,a:'start',m:m.lam})+T(110,500,'data',{c:50,a:'start',m:m.lam})+T(110,730,'one',{c:50,a:'start',m:m.lam})+T(110,790,'detail',{c:50,a:'start',m:m.lam}))+o2(1110,290,690,270,'soon','',m.cam,{c:60})+o2(380,600,690,270,'soon','',m.cam,{c:60})+b(3,o2(380,290,690,270,'today','',m.do,{c:84,ic:'flame',mk:'a'}))+b(4,o2(1110,600,690,270,'next month','',m.luc,{c:68,ic:'calendar'})), 5);

them('xaykin', 'Bịt cửa kiểu xây kín nhà', [
  'Giờ mới đọc mã, chép ra một bản và vá trên đó. Có một cách bịt lỗ rất nhanh: xây kín cả nhà, chẳng ai vào được, kể cả chủ.',
  'Bộ chấm biết mánh này. {1}Mười bốn lỗ được bảy mươi điểm, {2}{a}sáu dịch vụ vẫn chạy được ba mươi điểm còn lại.',
  'Vá xong nghĩa là lỗ đóng mà khách vẫn gửi được hàng, và chú O’Hara vẫn giữ được cái tên có dấu nháy của mình.'
], 'Closed holes, and services that still work',
  b(1,phan(110,330,1700,230,[['14 holes: 70 points',70,m.lam],['',30,'#d9e0e6']],{c:62}))+b(2,phan(110,330,1700,230,[['14 holes: 70 points',70,m.lam],['6 services: 30',30,m.luc]],{c:56})+md('a',T(1500,650,'must keep working',{c:56,m:m.luc})))+T(960,820,'14 × 5  +  6 × 5  =  100',{c:76}), 6);

them('chamthu', 'Bộ chấm cũng bị khám', [
  'Làm sao tin bộ chấm? Người ta khám nó từ hai phía. {1}Hai lời giải dựng khác kiểu đều được một trăm.',
  '{2}Còn ba mươi hai bản vá nửa vời {a}đều mất điểm, trong đó có trò rửa tên tệp và danh sách từ cấm mà bạn đã gặp.',
  'Nửa vời thì ở đâu cũng vậy, trông rất giống xong. Cho tới khi có người khám.'
], 'The grader was tested from both sides',
  b(1,T(400,290,'2 full solutions',{c:58,m:m.luc})+luoi(290,450,220,[[2,m.luc]],{n:2,cot:2})+T(400,810,'100 points each',{c:62,m:m.luc}))+b(2,T(1290,290,'32 half fixes',{c:58,m:m.do})+luoi(930,350,720,[[32,m.do]],{n:32,cot:8})+md('a',T(1290,810,'every one loses points',{c:62,m:m.do}))), 6);

them('khonglo', 'Không còn lỗ nào hở', [
  '{1}Bộ chấm ghi một trăm điểm, bạn đi mua trà sữa. Khoan. {2}Câu ấy nghĩa là mười bốn lỗ đã đóng.',
  '{3}Nó {a}không hề nói ngôi nhà đã an toàn. Nó chỉ tìm được những thứ nó biết tìm.',
  'Thám tử giỏi không bao giờ nói nhà này không có trộm. Ông ấy nói: tôi đã xem những chỗ này, vào ngày này.'
], '“0 of 14 open” is not “the house is safe”',
  b(1,term(90,235,1740,320,'uv run check_lab12.py',m.luc,['«x:0 of 14 holes are open»','6 of 6 services work','«v:100 of 100 points»'],{c:60,cach:82}))+b(2,o2(90,620,850,260,'It means','these 14 are closed',m.luc,{c:64,cp:56,ic:'check'}))+b(3,o2(980,620,850,260,'It does not mean','the house is safe',m.do,{c:64,cp:56,ic:'x',mk:'a'})), 6);

them('thanhtest', 'Để nó đóng luôn', [
  'Vài tháng sau có người dọn mã cho đẹp, và cái lỗ lặng lẽ quay về.', '{1}Nên mỗi bằng chứng biến thành một bài test, tên của nó kể lại câu chuyện.',
  '{2}Nó phải từng đỏ một lần: chạy với ngôi nhà cũ thì đỏ, {a}chạy với bản đã vá thì xanh.',
  'Bài test chưa bao giờ đỏ thì giống con chó chưa bao giờ sủa. Có thể nó hiền, có thể nó đồ chơi.'
], 'Red on the old house, green on the new one',
  b(1,term(90,235,1740,420,'test_holes.py',m.lam,['def «v:test_a_neighbour_cannot_change_my_address»(','        an, binh):','    answer = an.patch(path, json={"address": …})','    assert answer.status_code == «x:404»'],{c:54,cach:88}))+b(2,o2(90,710,850,200,'house.py','red',m.do,{c:62,cp:56,ic:'x'})+o2(980,710,850,200,'main.py','green',m.luc,{c:62,cp:56,ic:'check',mk:'a'})), 6);

them('cty', 'Vá nhầm tầng', [
  'Nhóm Sao Mai nhận báo cáo, họp nhanh, ai cũng có cách vá.', '{1}“App bỏ cái nút đó rồi.” {2}“Nginx chặn hai dấu chấm rồi.” {3}“Có ai biết địa chỉ đâu.”',
  'Thám tử mở máy, đi vòng qua cả ba trong vài phút, uống nốt ly trà.',
  '{4}Thứ đứng trước mã của bạn thì đều đi vòng được. {a}Luật phải nằm đúng nơi có dữ liệu.'
], 'Everything in front of your code can be bypassed',
  (()=>{const S=sodo();return [['The app','“no button now”',m.nau],['Nginx','“blocks ..”',m.cam],['Secrecy','“who knows?”',m.xam]].map(([t,p,c],i)=>b(i+1,S.nut('n'+i,300+i*430,400,t,{w:390,h:220,c:58,m:c,p,cp:44}))).join('')+b(4,S.nut('d',1610,400,'Your code',{ic:'database',w:380,h:270,c:58,m:m.luc,p:'the rule is here',cp:44,mk:'a'})+ten(120,760,1600,760,{m:m.do,day:13})+ten(1610,760,1610,550,{m:m.do,day:13})+T(860,850,'he simply walks around the first three',{c:56,m:m.do}))})(), 7);

them('kexau', 'Hắn đọc bản vá của bạn', [
  'Kẻ xấu lần này ngồi đọc lịch sử commit công khai của bạn, như đọc báo buổi sáng. {1}Có dòng ghi: sửa lỗi tiêm ở chỗ sắp xếp đơn.',
  '{2}Bản mới chưa cài khắp nơi, nên với hắn {a}đó là tờ hướng dẫn sử dụng.',
  '{3}Rồi hắn suy ra: chỗ này có một lỗ thì chỗ khác có em của nó. Sắp xếp đơn hàng vá rồi à, vậy thử sắp xếp hoá đơn.'
], 'A public fix is an instruction sheet',
  tt([['Your repo','git-commit-horizontal',m.lam],['He','user-x',m.do],['Old server','server',m.nau]],[[1,2,'“fix … in sort”',1],[2,3,'the same hole',2,{m:m.do}],['ghi',3,'not updated yet',2,{m:m.do,mk:'a'}],[2,1,'and sort in invoices?',3,{m:m.cam}]],{c:48,bw:440}), 7);

them('phong', 'Tìm luôn đứa em', [
  'Phòng thế nào? {1}Đưa bản mới lên máy chủ trước, kể chuyện sau.',
  '{2}Và mỗi phát hiện có thêm một câu hỏi: {a}còn chỗ nào mình cũng làm như vậy?', '{3}Tìm đúng kiểu mã ấy trên cả dự án, rồi ghi kết quả vào báo cáo.',
  'Lỗ hổng hiếm khi là con một. Nhà nó thường đông anh em, và rất giống nhau.'
], 'Ship first, tell later, then look for its brother',
  b(1,o2(90,235,1740,190,'Update every server, then talk about it','',m.lam,{c:62,ic:'rocket'}))+b(2,o2(90,460,1740,190,'“Where else did we do the same?”','',m.cam,{c:62,ic:'search',mk:'a'}))+b(3,term(90,690,1740,230,'the whole project',m.nau,['grep -rni «v:"order by {"» .'],{c:64})), 7);

them('pv', 'Phỏng vấn: em thấy một cái lỗ', [
  '“Em tìm ra một lỗ trong dịch vụ của nhóm khác. Em làm gì trước?”',
  '{1}“Dạ, em viết bằng chứng nhỏ nhất với dữ liệu bịa, gửi riêng cho chủ dịch vụ, {a}kèm ai làm được và mất gì.”',
  '“Còn nếu đó là một cửa hàng ngoài đời?”',
  '{2}“Dạ, không có giấy đồng ý thì em không thử. Em chỉ khám nhà nào đã mời em.”'
], '“You found a hole in another team’s service”',
  pvH('file-search','A small proof, sent to the owner in private','“I post it in the big group chat”'), 8);

them('bt', 'Bốn tiếng của thám tử', [
  'Một tiếng khám từ ngoài, không đọc mã, thấy gì ghi nấy kèm bằng chứng. Nửa tiếng nữa có mã trong tay.',
  'Viết báo cáo xong mới được hỏi ông quản gia: trong mười bốn lỗ, bạn tìm ra mấy? Ghi con số ấy lại, kèm ngày.',
  'Rồi vá tới một trăm điểm, viết ít nhất năm bài test từng đỏ. Cuối cùng, mời người khác khám dự án Chương mười một của bạn.'
], 'Report first, then ask the grader',
  viec('main.py',['1 hour outside, 30 minutes with the code','Your report before --show','100 of 100, and 5 tests that were red once'],'coder/viet'), 8);

them('tom', 'Khám xong, ký tên', [
  '{1}Có giấy mới khám. {2}Có bằng chứng mới là phát hiện. {3}Vá là lỗ đóng mà nhà vẫn ở được. {4}Có một lỗ thì tìm em của nó.',
  'Thám tử gấp giấy, bắt tay, ra về. Con chó săn thì muốn ở lại, vì nhà bạn có xúc xích.',
  'Nhà đã chắc cửa. Chỉ còn một chuyện khoá nào cũng chịu: trưa nay cả khu phố cùng đói, và ai cũng tử tế gõ cửa nhà bạn một lượt.'
], 'Signed, proved, closed, and its brother too',
  tom4([['file-pen','A paper','before the search',m.lam,m.nenLam],['camera','A proof','not an opinion',m.cam,m.nenCam],['wrench','A fix','and it still works',m.luc,m.nenLuc],['users','Its brother','search everywhere',m.do,m.nenDo]],'coder/mung','Next: rush hour').replaceAll('font-size="38"','font-size="44"'), 8);
