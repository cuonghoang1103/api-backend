import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 12.1 — Nhận thừa trường, trả thừa trường. Số lấy từ: goc/fa-12-1.vi.txt (nosy.py, four.py, OWASP API Top 10 2023)
export const meta={so:'12.1',slug:'12-01-thua-truong',web:'fa-12-1-thua-truong',ten:'Chiếc hộp hai đáy trong tờ khai',en:'Too many fields, in and out',icon:'🎩',moc:'Hai đáy',sau:'12.2 · Chữ biến thành lệnh',chuong:CH[12],
bar:[['scale','The rule'],['search','Count first'],['log-in','Going in'],['log-out','Going out'],['filter','Round the filter'],['list-checks','OWASP'],['user-x','He copies you'],['flag','Practice']],
hoi:['Khách tự ghi chức quản lý, sao máy cũng nhận?','Khi gộp hai tờ, tờ nào đè lên tờ nào?','Vậy tờ của máy chủ phải đặt bên nào?'],lienKet:[['Web Security','cuongthai.com/courses/web-security','kexau'],['API Design','cuongthai.com/courses/api-design','owasp']]};

them('on', 'Chức vụ: giám đốc', [
  'Ảo thuật gia đưa chiếc hộp rỗng cho cả rạp xem. Rỗng thật. Rồi ông ấy lôi ra một con thỏ, hai chiếc khăn và cái đồng hồ của bạn.',
  '“Hộp có hai đáy!” Vị thám tử hàng ghế đầu cười, vì ông ấy gõ thử đáy hộp trước khi vỗ tay.',
  'Tờ khai trong API của bạn cũng có thể có hai đáy: một dòng viết thêm bằng tay, chức vụ giám đốc, và máy nhận luôn.'
], bia('A box with\ntwo bottoms','Too many fields, in and out',bt('wand-sparkles',1420,370,310,m.nau)+bt('rabbit',1690,340,150,m.cam)+nv('reviewer/ngac',1450,945,370)));

them('luat', 'Luật của cả chương', [
  'Chương này bạn đổi vai, tự gõ vào đáy hộp của mình. {1}Chỉ với chương trình của bạn, trên máy bạn, dữ liệu bịa.',
  '{2}Hoặc chương trình mà chủ của nó {a}đã cho phép bằng văn bản.',
  '{3}Thử một cái thôi trên trang người khác là phạm pháp, ở Việt Nam và gần như mọi nơi, kể cả khi có ý tốt.', 'Thám tử giỏi cũng phải có giấy mời, không có giấy thì gọi là trèo rào.'
], 'Only your own app, on your own machine',
  b(1,o2(90,240,850,280,'Your own app','127.0.0.1, invented data',m.luc,{c:66,cp:52,ic:'laptop'}))+b(2,o2(980,240,850,280,'Written permission','from its owner',m.lam,{c:62,cp:52,ic:'file-check',mk:'a'}))+b(3,o2(90,600,1740,280,'“Just one little try” on somebody else’s site','against the law, even if nothing breaks',m.do,{c:62,cp:54,ic:'ban'})), 1);

them('doan1', 'Vị khách gửi thừa một dòng', [
  'Bạn mở ứng dụng Tra Đơn, bản viết vội một chiều thứ Sáu. Một vị khách đăng ký, điền tên, điền thư, rồi viết thêm vai trò: quản lý.',
  'Máy chủ ấy đáp thế nào?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tạo xong, và người mới là quản lý thật. Không lỗi, không cảnh báo, không ai trong văn phòng hay biết.'
], 'The form asks for two fields. He sends three',
  cau3(hoiH('file-user'),460,['422, unknown field','Created, extra line ignored','Created, as a manager'],2,'tutor/nghi'), 2);

them('tomo', 'Vị khách tò mò làm việc', [
  'Đừng tìm bằng mắt, tìm bằng máy. Bài chữ có một chương trình tò mò: {1}nó gửi tờ khai cho đúng, {2}rồi gửi lại, mỗi lần kèm một trường thừa.',
  '{3}Sau đó nó soi câu trả lời, {a}xem có trường nào chưa ai cho phép ra ngoài.',
  'Nói cách khác, nó gõ vào mọi mặt hộp và nghe tiếng rỗng. Kiên nhẫn hơn mình nhiều, và không bao giờ đòi cà phê.'
], 'It knocks on every side of the box',
  (()=>{const S=sodo();return S.nut('n',330,560,'nosy.py',{ic:'search',w:460,h:270,c:66,m:m.lam})+b(1,S.nut('a',1280,310,'The form, as asked',{w:980,h:170,c:58,m:m.luc})+S.day('n','a',{day:12}))+b(2,S.nut('b',1280,560,'The form + one extra field',{w:980,h:170,c:58,m:m.cam})+S.day('n','b',{day:12}))+b(3,S.nut('c',1280,810,'Read the answer: anything strange?',{w:980,h:170,c:54,m:m.nau,mk:'a'})+S.day('n','c',{day:12}))})(), 2);

them('haihai', 'Hai mươi hai cái lỗ', [
  'Kết quả của bản viết vội. {1}Đường đăng ký nhận luôn vai trò, mã số, tiền cước, trạng thái. {2}Đường sửa địa chỉ cho sửa luôn tiền cước.',
  '{3}Đường xem đơn trả ra cả số điện thoại và ghi chú nội bộ. {4}{a}Tổng cộng hai mươi hai lỗ.',
  'Ghi con số đó lại đã, khoan vá. Không có số ban đầu thì về sau chẳng ai biết vá xong có khác gì.'
], 'Write the first number down before you fix anything',
  term(90,225,1740,700,'uv run nosy.py old',m.do,[{b:1,s:'POST /v1/people'},{b:1,s:'   role: \'manager\'  «d:WAS TAKEN»'},{b:2,s:'PATCH /v1/parcels/SM-2006'},{b:2,s:'   fee: 1  «d:WAS TAKEN»'},{b:3,s:'GET /v1/parcels/SM-2006'},{b:3,s:'   strange: «d:internal_note, phone, driver …»'},{b:4,s:'«v#a:22 holes»'}],{c:56,cach:92}), 2);

them('vao', 'Tờ nào đè lên tờ nào', [
  'Vì sao khách tự phong chức được? {1}Tờ khai cho phép trường lạ, lý do rất dễ thương: để khỏi mất gì.',
  '{2}Rồi máy chủ gộp hai tờ lại. Khi gộp hai từ điển, {a}bên phải thắng, mà đứng bên phải lại là người gọi.',
  '{3}Sửa bằng cách đổi chỗ: tờ của khách bên trái, tờ của máy chủ bên phải. Trò ảo thuật nằm gọn trong chỗ đứng.'
], 'When two dicts merge, the right one wins',
  term(90,225,1740,620,'main.py',m.lam,[{b:1,s:'ConfigDict(«d:extra="allow"»)   «l:# so nothing gets lost»'},'',{b:2,s:'{"role": "customer"} | «d#a:new.model_dump()»'},{b:2,s:'          «l:# the caller stands on the right»'},'',{b:3,s:'new.model_dump() | «x:{"id": id, "role": "customer"}»'}],{c:54,cach:88}), 3);

them('haito', 'Mỗi nhóm người một tờ', [
  'Còn chuyện tiền cước? {1}Khách và văn phòng dùng chung một tờ sửa đơn, {2}mà {a}tờ giấy thì đâu biết ai đang cầm bút.',
  '{3}Cách vá: mỗi chiều, mỗi nhóm người, một tờ riêng. Tờ của khách chỉ có đúng ô địa chỉ.',
  'Tốn thêm vài lớp ngắn. Đổi lại, sếp không phải giải thích vì sao có đơn cước một đồng.'
], 'The form does not know who is holding the pen',
  (()=>{const S=sodo();return b(1,S.nut('k',330,330,'Customer',{ic:'user',w:420,h:220,c:58,m:m.nau})+S.nut('v',330,620,'Office',{ic:'building',w:420,h:220,c:58,m:m.lam}))+b(2,S.nut('c',960,475,'Change',{w:460,h:250,c:60,m:m.do,p:'address, fee',cp:50,mk:'a'})+S.day('k','c',{day:12,m:m.do})+S.day('v','c',{day:12,m:m.do}))+b(3,o2(1290,220,540,220,'Customer form','address only',m.luc,{c:52,cp:50})+o2(1290,510,540,220,'Office form','address, fee',m.lam,{c:54,cp:50})+T(960,840,'one form for each direction and each group',{c:58,m:m.luc}))})(), 3);

them('ra', 'Chiều ra cũng có đáy', [
  'Chiều ra khó thấy hơn. Màn hình điện thoại chỉ hiện trạng thái, nên ai cũng tưởng khách chỉ thấy trạng thái.',
  '{1}Nhưng dưới lớp màn hình, cả hàng dữ liệu đã đi ra: {2}{a}số điện thoại người nhận, ghi chú nội bộ, tên tài xế.',
  'Người hỏi đâu nhất thiết phải là cái app của bạn. Mở công cụ của trình duyệt là thấy hết, như đứng sau sân khấu nhìn ông ảo thuật.'
], 'The screen shows 1 thing, the answer carries 14',
  (()=>{const S=sodo();return S.nut('m',400,520,'On the screen',{ic:'smartphone',w:560,h:420,c:58,m:m.luc,p:'status: on the way',cp:50})+b(1,S.nut('d',1330,520,'In the answer',{ic:'braces',w:920,h:420,c:58,m:m.cam,p:'14 fields',cp:56})+S.day('d','m',{day:13}))+b(2,md('a',T(1300,820,'phone · internal_note · driver · sender',{c:50,m:m.do})))})(), 4);

them('khongcon', 'Từ hai mươi hai về không', [
  'Chiều ra thì cũng viết một tờ, ghi từng trường được phép ra ngoài. {1}Khai kiểu trả về là FastAPI tự lọc.',
  '{2}Chiều vào thì cấm trường lạ. {3}Cho vị khách tò mò chạy lại: {a}không còn lỗ nào.',
  'Hai mươi hai về không, con số ấy mới đáng dán lên tường. Nói vá rồi, chắc ổn, thì dán lên tường người ta cười.'
], '22 holes, then 0',
  b(1,term(90,235,1740,170,'going out',m.luc,['def one(code: str) «x:-> ParcelOut:»'],{c:60}))+b(2,term(90,450,1740,170,'coming in',m.lam,['ConfigDict(«v:extra="forbid"»)'],{c:60}))+b(3,luoi(120,700,640,[[22,m.do]],{n:22,cot:11})+T(440,880,'before: 22',{c:56,m:m.do})+md('a',o2(990,680,840,210,'after: 0 holes','nosy.py new',m.luc,{c:66,cp:48,ic:'check'}))), 4);

them('doan2', 'Bốn đường, một cái lọc', [
  'Có cái lọc rồi, bạn yên tâm trả cả đơn hàng đầy đủ theo bốn cách.', 'Trả từ điển, trả lớp dài hơn, trả cả trang danh sách, và tự dựng phản hồi.',
  'Cả bốn đều hứa chỉ gửi hai trường. Có đường nào thất hứa không?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Đường thứ tư. Nó gửi đủ mười bốn trường, kèm luôn số điện thoại.'
], 'Four routes promise 2 fields. Which one lies?',
  cau3(hoiH('filter'),460,['The page with a list','The longer class','The response you built yourself'],2,'buddy/nghi'), 5);

them('vong', 'Lối đi vòng qua cái lọc', [
  'Cái lọc chỉ lọc thứ mà hàm của bạn trả về cho FastAPI. {1}Ba đường đầu đi qua nó.',
  '{2}Ai tự dựng phản hồi thì đưa thẳng ra cửa, {a}và trang tài liệu vẫn hiện tờ ngắn, vì tài liệu tin vào lời hứa.',
  '{3}Vậy tìm trong mã các chữ này. Chỗ nào có là chỗ đó phải tự tay lọc trước khi gửi.'
], 'Build your own response, skip the filter',
  (()=>{const S=sodo();return S.nut('f',300,420,'Function',{ic:'square-function',w:400,h:240,c:58,m:m.nau})+b(1,S.nut('l',960,310,'Filter',{ic:'filter',w:360,h:210,c:60,m:m.luc})+S.nut('g',1610,310,'2 fields',{w:380,h:170,c:62,m:m.luc})+S.day('f','l',{day:12,m:m.luc})+S.day('l','g',{day:12,m:m.luc}))+b(2,S.nut('x',1610,560,'14 fields',{w:380,h:170,c:62,m:m.do,mk:'a'})+S.day('f','x',{day:12,m:m.do,net:'18 14'}))+b(3,term(90,730,1740,190,'search your code for',m.cam,['«v:JSONResponse(»   «v:Response(»   «v:StreamingResponse(»'],{c:56}))})(), 5);

them('loctay', 'Tự lọc thì lọc thế nào', [
  'Nếu buộc phải tự dựng phản hồi, bạn làm giúp FastAPI phần việc của nó.', '{1}Đưa dữ liệu qua tờ khai ngắn trước, {2}rồi mới đổi thành chữ và gói lại.',
  'Hai trường vào phong bì, {a}mười hai trường ở lại nhà.',
  'Viết dài hơn chút, mà đọc vào ai cũng thấy: ở đây có người đứng gác.', 'Còn nếu không cần dựng tay thì thôi, trả về bình thường là khoẻ nhất.'
], 'Filter by hand, then pack',
  b(1,term(90,235,1740,300,'main.py',m.luc,['short = «v:Short.model_validate(FULL)»',{b:2,s:'return JSONResponse(«x:short.model_dump(mode="json")»)'}],{c:58,cach:92}))+b(2,md('a',phan(160,630,1600,170,[['2 go',2,m.luc],['12 stay at home',12,'#7a7a7a']],{c:56}))+T(960,890,'FULL has 14 fields',{c:54})), 5);

them('owasp', 'Danh sách ai cũng biết', [
  'Chuyện hôm nay có tên trong danh sách của OWASP, một tổ chức phi lợi nhuận gom các cách ứng dụng bị xâm nhập.', '{1}Mục một: đúng chìa, nhưng vào phòng của người khác.',
  '{2}Mục ba, {a}bài này: phòng của tôi, nhưng ngăn kéo ấy thì không phải.',
  '{3}Mục năm: khách gọi được đường của quản lý. Danh sách có mười mục, và trong khoá này bạn đã gặp gần hết.'
], 'API1, API3 and API5 are cousins',
  bang2(['','In one sentence'],[['API1','the right key, somebody else’s room',m.lam],['API3','my room, but not this drawer',m.do,['a',1]],['API5','a customer uses the manager’s door',m.cam]],{tu:1,chia:[.2,.8],c:64}).replaceAll('font-size="40"','font-size="46"'), 6);

them('giayto', 'Danh sách khác giấy chứng nhận', [
  '“Chúng tôi đạt chuẩn OWASP.” Câu ấy nghe oai mà chẳng nói lên gì. {1}Danh sách kể các loại lỗi, nó không biết lỗi của bạn nằm ở đâu.',
  '{2}Có loại máy quét chịu thua: {a}một số điện thoại mua hết bốn mươi trên bốn mươi chỗ. Lần mua nào cũng đúng luật.',
  'Chỉ người hiểu chuyện buôn bán mới thấy kỳ. Thám tử giỏi đọc cả sổ thu chi, không riêng dấu chân.'
], 'Every sale was legal. 40 of 40 seats, one phone',
  b(1,o2(90,240,820,300,'A list of kinds','it cannot see your bugs',m.lam,{c:64,cp:52,ic:'list'})+o2(90,600,820,280,'A scanner','sees 40 good answers',m.nau,{c:64,cp:52,ic:'scan-search'}))+b(2,luoi(1050,260,720,[[40,m.do]],{n:40,cot:8})+md('a',T(1410,850,'40 of 40, one number',{c:56,m:m.do}))), 6);

them('kexau', 'Hắn chép lại lời bạn', [
  'Kẻ xấu có phải đoán tên trường không? Không, bạn mách cho hắn.', '{1}Thứ gì đi ra với cái tên nào thì chắc cũng đi vào được với cái tên đó.',
  '{2}Hắn lấy nguyên câu trả lời, đổi một giá trị, rồi gửi ngược lại cả cụm.', '{a}Nếu máy chủ lịch sự bỏ qua thứ lạ, hắn nhận ra ngay: ở đây chẳng ai đọc kỹ.',
  'Lịch sự với người lạ là tốt. Riêng chỗ này thì khó tính giùm.'
], 'He reads your answer, changes one value, sends it back',
  tt([['Attacker','user-x',m.do],['Your API','server',m.lam]],[[1,2,'GET parcel',1],[2,1,'… status, fee …',1,{tra:1}],['ghi',1,'changes one value',2,{m:m.do}],[1,2,'PATCH, everything back',2,{m:m.do}],[2,1,'200, silently',2,{m:m.cam,tra:1,mk:'a'}]],{c:52,bw:460}), 7);

them('phong', 'Khó tính có lợi', [
  '{1}Mọi tờ khai đi vào đều cấm trường lạ. Trường thừa đầu tiên trở thành mã bốn hai hai, {2}và {a}nằm lại trong nhật ký của bạn.',
  'Một người gửi liên tiếp nhiều mã như thế là đang gõ đáy hộp. Bạn biết trước khi hắn tìm được gì.',
  '{3}Chiều ra thì viết từng trường một. Lười viết là đang ký giấy cho đi tất cả.'
], 'A strict form also rings the alarm',
  (()=>{const S=sodo();return b(1,S.nut('a',330,400,'Extra field',{ic:'file-plus',w:460,h:260,c:60,m:m.do})+S.nut('b',960,400,'422',{w:380,h:230,c:96,m:m.cam})+S.day('a','b',{day:13}))+b(2,S.nut('c',1580,400,'Your log',{ic:'notebook-text',w:440,h:260,c:60,m:m.lam,p:'many 422 = a signal',cp:44,mk:'a'})+S.day('b','c',{day:13}))+b(3,o2(210,680,1500,190,'Going out: every field is written down by hand','',m.luc,{c:58,ic:'pencil'}))})(), 7);

them('cty', 'Con số trên cửa phòng', [
  'Nhóm Sao Mai dán một con số lên cửa: số lỗ mà chương trình tò mò tìm được. {1}Tuần đầu là hai mươi hai.',
  '{2}Mỗi lần thêm một đường mới, chương trình tò mò chạy trong bộ test, {a}và con số phải đứng yên ở không.',
  'Có hôm số nhảy lên một, vì ai đó thêm cột tiện tay. Đổi lại cả nhóm được bữa chè, do người ấy đãi.'
], 'Nosy runs with the tests, the number stays at 0',
  (()=>{const S=sodo();return b(1,S.nut('a',360,460,'22',{w:420,h:330,c:150,m:m.do})+T(360,740,'week 1',{c:54}))+b(2,S.nut('b',960,460,'nosy.py in the tests',{ic:'search',w:520,h:330,c:52,m:m.lam})+S.nut('c',1560,460,'0',{w:420,h:330,c:150,m:m.luc,mk:'a'})+S.day('a','b',{day:13})+S.day('b','c',{day:13})+T(1560,740,'every week after',{c:54}))})(), 8);

them('pv', 'Phỏng vấn: gán hàng loạt', [
  '“Mass assignment là gì, và em chặn nó thế nào?”',
  '{1}“Dạ, là người gọi đặt được trường không dành cho mình, ví dụ vai trò. {a}Em viết tờ khai riêng cho từng nhóm người và cấm trường lạ.”',
  '“Còn chiều ra?”',
  '{2}“Dạ, em khai kiểu trả về với từng trường. Chỗ nào tự dựng phản hồi thì em lọc tay, vì chỗ đó đi vòng qua cái lọc.”'
], '“What is mass assignment?”',
  pvH('file-lock','One strict form per group of people','“The app never shows that field”'), 8);

them('duongdan', 'Nhìn vào tận trong ngăn', [
  'Dữ liệu ngoài đời lồng nhau như hộp trong hộp. {1}Tài xế là một ngăn được phép, {2}tên tài xế trong đó cũng được phép.',
  '{3}Nhưng {a}số điện thoại nằm cùng ngăn thì không, và nhà riêng của anh ấy lại càng không.',
  'Vì vậy mỗi trường có một đường dẫn, đọc như địa chỉ. Cho phép cái ngăn là một chuyện, cho phép từng món bên trong là chuyện khác.'
], 'driver is allowed, driver.phone is not',
  (()=>{const S=sodo();return b(1,S.nut('d',400,540,'driver',{ic:'folder-open',w:460,h:260,c:66,m:m.luc}))+b(2,S.nut('n',1300,320,'driver.name',{ic:'check',w:760,h:190,c:62,m:m.luc})+S.day('d','n',{day:12,m:m.luc}))+b(3,S.nut('p',1300,560,'driver.phone',{ic:'x',w:760,h:190,c:62,m:m.do,mk:'a'})+S.day('d','p',{day:12,m:m.do})+S.nut('h',1300,800,'driver.home',{ic:'x',w:760,h:190,c:62,m:m.do})+S.day('d','h',{day:12,m:m.do}))})(), 8);

them('bt', 'Tự làm chiếc kính lúp', [
  'Bạn viết hàm tìm trường lạ. Nó nhận một câu trả lời bất kỳ, lồng sâu bao nhiêu cũng được, và một tập đường dẫn cho phép.',
  'Trường được phép thì vẫn phải nhìn tiếp vào trong. Tài xế được phép chưa có nghĩa là số điện thoại tài xế cũng được.',
  'Xong thì soi vào dự án của chính bạn, và ghi con số đầu tiên lại. Cao cũng đừng buồn, nó sinh ra để giảm mà.'
], 'Find every field that nobody allowed',
  viec('strange.py',['strange_fields(answer, allowed)','Paths: driver.name, items[].code','Then: every GET of your own project'],'coder/viet'), 8);

them('tom', 'Hộp chỉ còn một đáy', [
  '{1}Đếm lỗ trước, vá sau. {2}Mỗi chiều, mỗi nhóm người, một tờ khai. {3}Bên phải thắng khi gộp. {4}Phản hồi tự dựng thì đi vòng qua cái lọc.',
  'Khách không còn viết thêm được dòng nào vào tờ khai của bạn.',
  'Nhưng nếu dòng khách viết không phải là một trường, mà là một mẩu lệnh thì sao? Bài sau, chữ của khách tự đứng dậy và biết đi.'
], 'The box has one bottom now',
  tom4([['search','Count first','then fix',m.lam,m.nenLam],['files','One form','per group',m.luc,m.nenLuc],['merge','Right side wins','keep it yours',m.cam,m.nenCam],['filter','Own response','no filter',m.do,m.nenDo]],'coder/mung','Next: SQL').replaceAll('font-size="38"','font-size="44"'), 8);
