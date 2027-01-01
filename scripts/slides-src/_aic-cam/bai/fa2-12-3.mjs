import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 12.3 — Tệp tải lên và địa chỉ do người dùng đưa. Số lấy từ: goc/fa-12-3.vi.txt (visit.py, place.py, guest.py, which.py, try_it.py)
export const meta={so:'12.3',slug:'12-03-tep-va-dia-chi',web:'fa-12-3-tep-va-dia-chi',ten:'Kiện hàng dán nhãn và cậu chạy việc',en:'Uploaded files and addresses',icon:'📦',moc:'Nhờ vả',sau:'12.4 · Căn phòng nói quá nhiều',chuong:CH[12],
bar:[['package','Two favours'],['file-up','The file name'],['folder-check','Where it leads'],['footprints','The errand'],['spell-check','Many spellings'],['globe','Check the IP'],['user-x','A real bank'],['flag','Practice']],
hoi:['Cấm chữ localhost rồi, sao máy vẫn tự gọi vào nhà mình?','Một địa chỉ có mấy cách viết?','Vậy nên kiểm chữ viết, hay kiểm nơi nó dẫn tới?'],lienKet:[['Web Security','cuongthai.com/courses/web-security','kexau'],['Nginx','cuongthai.com/courses/nginx','viecvat']]};

them('on', 'Đặt lên bàn giám đốc', [
  'Một kiện hàng tới nhà hát, trên nhãn ghi: đặt lên bàn giám đốc, đè lên kịch bản tối nay. Cậu phụ việc mới vào làm y như nhãn.',
  'Tối đó diễn viên cầm nhầm kịch bản của người lạ. “Ơ, sao vở này nhân vật chính lại là anh bán vé?”',
  'Cậu ấy đâu làm gì sai, cậu ấy chỉ nghe lời. Máy chủ của bạn cũng ngoan y như vậy.'
], bia('The label said:\non the desk','Uploaded files and addresses',bt('package',1420,370,320,m.nau)+bt('tag',1690,340,150,m.do)+nv('coder/ngac',1450,945,370)));

them('haiviec', 'Hai kiểu nhờ vả', [
  'Bài này có hai câu nhờ, nghe đều dễ thương. {1}Giữ hộ tôi cái này: khách gửi tệp, kèm một cái tên do họ đặt.',
  '{2}Đi lấy hộ tôi cái kia: khách đưa một địa chỉ, {a}và máy chủ của bạn tự mình đi tới đó.',
  'Cả hai lần, thứ nguy hiểm đều là một mẩu chữ chỉ đường. Mình thử trên ứng dụng tập, máy của mình, thư mục bỏ đi thôi nhé.'
], 'Both favours carry directions from a stranger',
  (()=>{const S=sodo();return S.nut('g',320,540,'Guest',{ic:'user',w:400,h:250,c:64,m:m.nau})+b(1,S.nut('k',1250,350,'“Keep this for me”',{ic:'package',w:960,h:250,c:62,m:m.lam,p:'a file, with a name',cp:50})+S.day('g','k',{day:13,m:m.lam}))+b(2,S.nut('l',1250,730,'“Fetch that for me”',{ic:'footprints',w:960,h:250,c:62,m:m.cam,p:'an address',cp:50,mk:'a'})+S.day('g','l',{day:13,m:m.cam}))})(), 1);

them('doan1', 'Tấm ảnh tên lạ', [
  'Ứng dụng nhận ảnh, cất vào thư mục ảnh bằng đúng cái tên khách gửi.', 'Một tệp tới nơi, tên của nó chỉ đường leo lên hai tầng rồi tới tệp chương trình chính.',
  'Máy chủ đáp hai trăm linh một. Lần khởi động kế tiếp, trang chủ nói gì?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Nhà này giờ là của tôi. Chương trình của người lạ đang chạy bằng quyền của bạn.'
], 'The name says: two floors up, main.py. After a restart?',
  cau3(hoiH('file-image'),460,['Same page, one more photo','The server refuses to start','A stranger’s program answers'],2,'tutor/nghi'), 2);

them('dienlai', 'Hai yêu cầu, không mật khẩu', [
  'Xem lại chậm hơn. {1}Yêu cầu đầu đi chiều xuống: cái tên chỉ đường tới tệp cấu hình, và máy chủ đọc to khoá bí mật ra.',
  '{2}Yêu cầu sau đi chiều lên: tấm ảnh giả đè lên chương trình. {3}Khởi động lại là xong, {a}người lạ cầm luôn khoá và quyền của bạn.',
  'Không có mật khẩu nào bị bẻ. Chỉ có cậu phụ việc quá ngoan.'
], 'Read one file, overwrite another, wait',
  tt([['Stranger','user-x',m.do],['Your app','server',m.lam],['Disk','hard-drive',m.nau]],[[1,2,'show me this photo',1],[2,3,'reads the settings',1,{m:m.do}],[2,1,'your key',1,{tra:1,m:m.do}],[1,2,'keep this photo',2],[2,3,'over main.py',2,{m:m.do}],['ghi',2,'restart',3,{m:m.do,mk:'a'}]],{c:48,bw:440}), 2);

them('tenban', 'Tên do bạn đặt', [
  'Cách khoẻ nhất: đừng dùng tên của khách. {1}Bạn đặt tên mới, một dãy ngẫu nhiên, {2}còn đuôi tệp suy ra {a}từ mấy byte đầu.',
  'Bài về tệp và bài thực hành Chương tám đã làm vậy rồi, nên kiện hàng dán nhãn gì cũng vào đúng kệ.',
  'Tên gốc của khách mà quý quá thì cất nó trong bảng, như một dòng chữ để hiển thị. Đừng cho nó đụng vào ổ đĩa.'
], 'The label is torn off at the door',
  (()=>{const S=sodo();return S.nut('a',330,430,'“any name”',{ic:'package',w:460,h:260,c:58,m:m.nau})+b(1,S.nut('b',960,430,'uuid4().hex',{ic:'dices',w:480,h:260,c:58,m:m.lam,p:'your name',cp:48})+S.day('a','b',{day:13}))+b(2,S.nut('c',1590,430,'.jpg',{ic:'file-image',w:440,h:260,c:66,m:m.luc,p:'from the first bytes',cp:44,mk:'a'})+S.day('b','c',{day:13}))+T(960,740,'The guest’s name lives in a table, not on the disk',{c:58,m:m.nau})})(), 2);

them('dandau', 'Nó dẫn tới đâu', [
  'Có lúc buộc phải nhận một cái tên.', '{1}Khi đó hãy đi thử theo nó tới tận cùng, {2}rồi hỏi đúng một câu: {a}nơi dừng chân có còn nằm trong thư mục ảnh không?',
  'Đừng nhìn cái tên xem có mặt mũi đàng hoàng không. Kẻ xấu ăn mặc đẹp lắm.',
  'Thám tử theo dấu chân tới cuối đường, chứ không đứng khen đôi giày.'
], 'Walk to the end, then ask one question',
  b(1,term(90,235,1740,370,'place.py',m.luc,['def inside(name: str) -> bool:','    end = (PHOTOS / name)«v:.resolve()»',{b:2,s:'    return end«x#a:.is_relative_to(PHOTOS)»'}],{c:60,cach:92}))+b(2,o2(90,670,850,230,'door.jpg','inside',m.luc,{c:62,cp:56,ic:'check'})+o2(980,670,850,230,'../main.py','OUTSIDE',m.do,{c:62,cp:56,ic:'x'})), 3);

them('doan2', 'Rửa cho sạch rồi cất', [
  'Có người nghĩ cách khác: thấy cụm chấm chấm gạch chéo thì xoá đi, còn lại coi như sạch.',
  'Đây là một cái tên kỳ cục có bốn dấu chấm và hai gạch chéo.', 'Để yên thì nó chỉ là một thư mục tên buồn cười, vô hại. Rửa xong nó thành gì?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Thành đúng cái tên trèo ra ngoài. Chính việc rửa đã làm ra thuốc độc.'
], '....//main.py after replace("../", "")',
  cau3(hoiH('droplets'),460,['....//main.py, still harmless','main.py, clean','../main.py, outside'],2,'buddy/nghi'), 3);

them('rua', 'Rửa thì đẻ ra tên mới', [
  'Đặt hai cách cạnh nhau trên máy tập. {1}Tên bình thường thì cách nào cũng cho vào.',
  '{2}Tên bốn chấm: hỏi nơi đến thì vô hại, {a}rửa xong lại lọt ra ngoài. {3}Đường dẫn bắt đầu bằng gạch chéo thì vứt hết phần đứng trước nó.',
  'Từ chối thì không đẻ ra gì. Rửa thì đẻ ra một cái tên mới mà chưa ai kiểm.'
], 'Where it ends up, and what washing does',
  bang2(['Name','As it is','After washing'],[['door.jpg','inside','inside',m.luc],['....//main.py','inside','OUTSIDE',m.do,['a',2]],['/etc/hosts','OUTSIDE','OUTSIDE',m.cam]],{tu:1,chia:[.4,.28,.32],c:62}).replaceAll('font-size="40"','font-size="46"'), 3);

them('hienanh', 'Tấm ảnh biết nói', [
  'Lúc đưa tệp ra cũng phải khéo.', '{1}Có loại ảnh bên trong chứa được cả mã chạy, và nếu nó mở dưới địa chỉ của bạn, trình duyệt tin đó là trang của bạn.',
  '{2}Vậy ảnh thì khai rõ kiểu và {a}dặn trình duyệt đừng đoán. {3}Thứ khác thì bắt tải xuống thay vì mở ra.',
  'Sang nhất là phục vụ từ một địa chỉ riêng. Khách ồn ào thì mời ra sân, đừng mời vào phòng khách.'
], 'A stranger’s file, under your address',
b(1,o2(90,235,1740,190,'An SVG or HTML file can run a script','the browser believes it is your page',m.do,{c:60,cp:50,ic:'file-code'}))+b(2,term(90,455,1740,270,'a photo',m.lam,['FileResponse(path, media_type="image/jpeg",','  headers={"X-Content-Type-Options": "«v#a:nosniff»"})'],{c:54,cach:84}))+b(3,term(90,755,1740,190,'anything else',m.luc,['FileResponse(path, «x:filename="report.pdf"»)'],{c:54})), 3);

them('viecvat', 'Cậu bé đi lấy đồ hộ', [
  'Giờ tới câu nhờ thứ hai. {1}Người lạ ở ngoài không vào được cổng. {2}Nhưng API của bạn thì ở sẵn bên trong, nơi mọi thứ tin nhau.',
  '{3}Hắn bảo: thử giúp tôi địa chỉ này. {a}Và cậu bé tự đi tới két, lấy đồ, mang ra tận cửa.',
  'Trò này tên là SSRF, giả mạo yêu cầu từ phía máy chủ. Hắn chẳng cần trèo tường, hắn chỉ cần nhờ.'
], 'He cannot get in. Your server is in already',
  (()=>{const S=sodo();return vung(1010,230,830,680,'inside: everybody trusts',m.lam)+b(1,S.nut('h',330,340,'Stranger',{ic:'user-x',w:420,h:230,c:62,m:m.do})+T(800,310,'no entry',{c:54,m:m.do})+S.nut('d',1430,400,'Redis, metrics, keys',{ic:'vault',w:640,h:230,c:54,m:m.nau})+S.day('h','d',{day:11,m:m.do,net:'16 14'}))+b(2,S.nut('a',1430,760,'Your API',{ic:'server',w:460,h:210,c:62,m:m.lam}))+b(3,S.day('h','a',{day:12,m:m.cam})+T(560,800,'“try this address”',{c:52,m:m.cam})+S.day('a','d',{day:14,m:m.do})+md('a',T(1640,600,'goes itself',{c:50,m:m.do})))})(), 4);

them('tucam', 'Sáu cách viết một địa chỉ', [
  'Bạn phòng xa rồi: cấm mấy chữ hay thấy, như localhost. Bài chữ thử trên máy tập với sáu cách viết khác nhau của chính máy mình.',
  '{1}Một cách bị chặn. {2}{a}Năm cách còn lại đi thẳng vào nhà, lấy được chìa khoá.',
  'Đổi chữ hoa, viết tắt, viết thành một con số dài, máy đều hiểu.', 'Danh sách cấm chỉ biết những gì bạn nghĩ ra trong một buổi tối, còn hắn có cả tháng.'
], 'A list of forbidden words stops 1 of 6',
  b(1,doimay(110,270,280,300,1,{cot:1,m:m.luc,chu:()=>'422'})+T(250,650,'refused',{c:56,m:m.luc}))+b(2,doimay(420,270,1400,300,5,{cot:5,hong:[0,1,2,3,4],chu:()=>'200'})+md('a',T(1120,650,'“the key of the house”',{c:60,m:m.do})))+T(960,820,'6 spellings, 1 machine: your own',{c:60}), 5);

them('haicach', 'Hai câu trả lời đúng', [
  '{1}Cách một, gần như lúc nào cũng đủ: đừng nhận địa chỉ. Khách gửi tên đối tác, {a}địa chỉ thật nằm trong bảng của bạn.',
  '{2}Cách hai, khi buộc phải nhận địa chỉ bất kỳ: tra xem nó dẫn tới số máy nào, kiểm số ấy, rồi gọi đúng số vừa kiểm.',
  'Cách một không có dòng chữ nhỏ nào ở cuối trang. Chọn được thì chọn nó, tối ngủ ngon hơn.'
], 'A name from your list, or a checked IP',
  b(1,term(90,235,1740,280,'best: no address at all',m.luc,['{"partner": "«v#a:vnpost»"}','PARTNERS = {"vnpost": "«x:https://…»"}'],{c:58,cach:88}))+b(2,(()=>{const S=sodo();return [['address','link',m.nau],['IP','hash',m.lam],['check','shield-check',m.cam],['call that IP','phone',m.luc]].map(([t,ic,c],i)=>S.nut('n'+i,290+i*447,730,t,{ic,w:390,h:230,c:56,m:c})+(i?S.day('n'+(i-1),'n'+i,{day:11}):'')).join('')})()), 6);

them('hailan', 'Hỏi hai lần, hai câu trả lời', [
  'Sao phải gọi đúng số vừa kiểm? {1}Bạn hỏi cái tên lần đầu, nó chỉ ra một nơi đàng hoàng. Kiểm xong, đạt.',
  '{2}Rồi bạn gọi bằng cái tên, tức là hỏi lại lần nữa. {a}Lần này nó chỉ vào trong nhà bạn.',
  'Ảo thuật gia tráo lá bài đúng lúc bạn chớp mắt. Chữa bằng cách cầm chặt lá bài đã xem, đừng úp xuống bàn.'
], 'Check once, then call the very same IP',
  tt([['Your API','server',m.lam],['Name server','book-open',m.cam],['Your safe','vault',m.do]],[[1,2,'where is sly.example?',1],[2,1,'outside: fine',1,{tra:1}],[1,2,'where is it? (again)',2],[2,1,'inside!',2,{tra:1,m:m.do}],[1,3,'and off it goes',2,{m:m.do,mk:'a'}]],{c:48,bw:440}), 6);

them('global', 'Câu hỏi đúng cho một con số', [
  'Python biết số máy nào thuộc về bên trong. {1}Số của chính máy mình, số mạng nội bộ: không phải toàn cầu.',
  '{2}Có số nằm trong mạng di động, chẳng phải riêng tư mà cũng chẳng toàn cầu. {3}Có số toàn cầu {a}mà lại gọi cả một nhóm máy.',
  '{4}Nên hỏi đủ hai câu: có toàn cầu không, và có gọi cả nhóm không. Đạt cả hai mới được đi.'
], 'is_global, and not is_multicast',
  bang2(['IP','global','multicast'],[['127.0.0.1','False','False',m.do],['100.64.0.1','False','False',m.do],['224.0.0.1','True','True',m.cam,['a',2]],['8.8.8.8','True','False',m.luc]],{tu:1,chia:[.44,.28,.28],c:60}).replaceAll('font-size="40"','font-size="46"'), 6);

them('them', 'Dặn dò trước khi đi', [
  'Đi đường xa thì mẹ nào chẳng dặn. {1}Chỉ đi cửa có khoá, đúng cổng bốn bốn ba. {2}Ai chỉ sang chỗ khác thì đừng đi theo.',
  '{3}Đi có giờ về, mang vác có hạn. {4}Và về nhà thì {a}đừng kể lại bên kia nói gì, chỉ cần nói có người trả lời.',
  'Câu cuối quan trọng lắm. Cậu bé kín miệng thì có đi nhầm cũng mang về được ít thôi.'
], 'Four rules for every errand',
  [['lock','https only, port 443 only',m.lam],['corner-up-right','follow_redirects=False',m.nau],['timer','A time limit and a size limit',m.cam],['message-circle-off','Never show what the other side said',m.do,'a']].map(([ic,t,c,k],i)=>b(i+1,o2(150,235+i*172,1620,152,t,'',c,{c:60,ic,mk:k}))).join(''), 6);

them('cty', 'Nó nấp dưới tên khác', [
  'Nhóm Sao Mai rà cả dự án mà không thấy chữ webhook nào, thở phào.', 'Rồi có người hỏi: chỗ nào máy chủ mở một địa chỉ do người khác viết?',
  '{1}Ảnh đại diện bằng đường dẫn. {2}Xem trước một liên kết vừa dán. {3}Nhập dữ liệu từ địa chỉ. {4}{a}Công cụ xuất PDF tự đi tải ảnh trong trang.',
  'Bốn chỗ. Cả phòng im lặng, rồi ai đó đi pha thêm trà.'
], 'Where does my server open somebody’s address?',
  [['circle-user','Avatar from a link',m.lam],['link','Link preview',m.nau],['import','Import from a URL',m.cam],['file-text','PDF export',m.do,'a']].map(([ic,t,c,k],i)=>b(i+1,o2(110+(i%2)*870,250+Math.floor(i/2)*320,830,280,t,'',c,{c:64,ic,mk:k}))).join(''), 6);

them('kexau', 'Hơn một trăm triệu người', [
  'Chuyện có thật, năm hai nghìn không trăm mười chín.', '{1}Có người nhờ cánh cổng cấu hình ẩu của một ngân hàng lớn ở Mỹ đi lấy hộ một địa chỉ.',
  '{2}Đó là địa chỉ đặc biệt trên đám mây, chuyên phát khoá cho máy ở bên trong.', 'Nó phát thật. {3}Khoá ấy mở được một kho đơn đăng ký, {a}dữ liệu của hơn một trăm triệu người.',
  'Một địa chỉ sai, cộng với một chiếc chìa mở được quá nhiều cửa.'
], '2019: one errand, one key, 100 million people',
  (()=>{const S=sodo();return b(1,S.nut('a',300,430,'The gate',{ic:'door-open',w:400,h:270,c:60,m:m.nau,p:'“fetch this for me”',cp:42}))+b(2,S.nut('b',900,430,'Cloud metadata',{ic:'cloud',w:520,h:270,c:56,m:m.cam,p:'hands out a key',cp:48})+S.day('a','b',{day:13}))+b(3,S.nut('c',1540,430,'Applications',{ic:'folder-open',w:500,h:270,c:60,m:m.do,p:'the key opens it all',cp:46})+S.day('b','c',{day:13,m:m.do})+md('a',T(960,760,'more than 100,000,000 people',{c:72,m:m.do})))})(), 7);

them('phong', 'Phải đủ hai nửa', [
  'Phòng thế nào? {1}Nửa đầu: mọi địa chỉ đều đi qua bài kiểm vừa rồi. {2}Nửa sau: {a}máy chủ chỉ cầm những chìa nó cần.',
  'Cánh cổng trước tiệm đâu cần chìa mở kho đơn đăng ký.',
  '{3}Trên đám mây còn có bản mới của địa chỉ phát khoá, đòi thêm một lời chào mà cậu chạy việc không biết nói.', 'Máy nào dùng được thì chỉ cho phép bản đó.'
], 'Check the address, and shrink the key',
  b(1,o2(90,250,850,290,'Check the address','the IP, not the spelling',m.lam,{c:62,cp:52,ic:'shield-check'}))+b(2,o2(980,250,850,290,'Shrink the key','only what this server needs',m.cam,{c:62,cp:50,ic:'key-round',mk:'a'}))+b(3,o2(90,610,1740,270,'Newer cloud metadata (IMDSv2)','asks for a header the errand boy does not send',m.luc,{c:62,cp:52,ic:'cloud'})), 7);

them('pv', 'Phỏng vấn: khách đưa một địa chỉ', [
  '“Khách nhập một địa chỉ để mình gọi tới. Em kiểm nó thế nào?”',
  '{1}“Dạ, trước hết em hỏi có nhận tên đối tác thay cho địa chỉ được không. Nếu không, {a}em tra ra số máy, kiểm số ấy rồi gọi đúng nó.”',
  '“Chặn chữ localhost không đủ à?”',
  '{2}“Dạ không, một máy có rất nhiều cách viết. Và một địa chỉ bên ngoài vẫn chuyển hướng vào trong được, nên em tắt luôn việc đi theo.”'
], '“The user gives us a URL. How do you check it?”',
  pvH('shield-check','Resolve it, check the IP, call that IP','“We block the word localhost”'), 8);

them('bt', 'Người gác cổng cho địa chỉ', [
  'Bạn viết hàm nhận một địa chỉ, trả về số máy được phép gọi, hoặc từ chối.',
  'Chỉ đường có khoá, đúng cổng, không kèm tên người dùng. Mọi số máy của cái tên đều phải đạt, một cái xấu là đủ để từ chối cả nhóm.',
  'Bài thử có mười sáu địa chỉ ranh mãnh, từ chối đủ mười sáu. Xong thì rà dự án của mình, và mang theo ấm trà.'
], '3 good addresses pass, 16 of 16 bad ones do not',
  viec('errand.py',['where_to(url, resolve) → one IP','Every IP of the name must be fine','16 of 16 refused'],'coder/viet'), 8);

them('tom', 'Cậu phụ việc đã khôn hơn', [
  '{1}Tên tệp do bạn đặt. {2}Kiểm nó dẫn tới đâu, đừng kiểm nó trông ra sao.', '{3}Từ chối thì yên, rửa thì đẻ ra tên mới. {4}Địa chỉ tốt nhất là không nhận địa chỉ.',
  'Giờ cậu phụ việc biết hỏi lại trước khi nghe lời rồi.',
  'Nhưng trong nhà còn một thứ hay nói hơn cả cậu ấy: mấy câu báo lỗi.', 'Bài sau, mình đứng ngoài cửa nghe thử xem căn nhà tự kể những gì.'
], 'The new assistant asks before obeying',
  tom4([['tag','Your own name','for every file',m.lam,m.nenLam],['footprints','Where it leads','not how it looks',m.luc,m.nenLuc],['ban','Refuse','never wash',m.do,m.nenDo],['list-checks','No address','a name from a list',m.cam,m.nenCam]],'coder/mung','Next: errors').replaceAll('font-size="38"','font-size="44"'), 8);
