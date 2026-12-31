import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 6.5 — Tờ kiểm cuối ca. Số lấy từ: goc/fa-6-5.vi.txt, yêu cầu và kết quả mẫu check_lab6.
export const meta={so:'6.5',slug:'06-05-lab',web:'fa-6-5-lab',ten:'Lab 6: không tin nào bị mất',en:'Lab 6: no message gets lost',icon:'📋',moc:'Đối soát',sau:'7.1 · StreamingResponse căn bản',chuong:CH[6],
 bar:[['clipboard-check','Audit'],['truck','Buttons'],['inbox','Outbox'],['key','Same key'],['timer','Retry rules'],['power','Crash test'],['shield','Review'],['flag','Lab 6']],
 hoi:['Nhiều cuộc gọi hơn số đơn có nghĩa là trả tiền trùng không?','Chưa hẳn, một tin có thể phải gửi lại.','Đối tác cần nhận ra khoá cũ trước khi tính tiền.'],lienKet:[['Background Jobs','cuongthai.com/courses/background-jobs','hopthu']]};
const chu=(x,y,s,mau=m.xam,c=58)=>T(x,y,s,{c,m:mau,giua:true});
const toKiem=(x,y,k)=>'<g data-hinh="1" transform="translate('+x+' '+y+') scale('+k+')">'+hop(-195,-172,390,344,{n:m.nenCam,v:m.nau,day:10})+hop(-88,-202,176,60,{n:m.nau})+[-78,15,108].map((dy,i)=>bt('package',-120,dy,65,m.nau)+bt('check',0,dy,61,m.luc)+(i===1?hop(94,dy-27,54,54,{v:m.do,r:6}):bt('check',120,dy,61,m.lam))).join('')+'</g>';

them('on', 'Ô trống cuối ca', [
  'Trên tờ kiểm cuối ca, bạn thu ngân chỉ cho mình một ô còn bỏ trống.',
  'Hộp bánh đã giao, tin báo đã gửi, nhưng bên trả tiền cho tiệm chưa xác nhận.',
  'Mình vừa định gửi lại thì bạn thu ngân hỏi, “Nhỡ bên kia trả tiền hai lần thì sao?”',
  'Trong bài thực hành này bạn sẽ tự thử ngắt máy để kiểm xem từng hộp có được tính đúng một lần không.'],
  bia('One box,\none payment','Lab 6 · No message gets lost',toKiem(1450,370,.78)+nv('researcher/doc',1450,955,415)));

them('mat', 'Hai chuyện cùng một dấu hiệu', [
  'Trong lab, chuỗi cửa hàng Lá Sen là bên nhận tin từ Sao Mai Express để trả tiền cho tiệm.',
  '{1}Nếu tin chưa tới, bên mình ngồi đợi mãi cũng không có xác nhận.',
  '{2}Nhưng nếu Lá Sen đã tính tiền mà chỉ mất {a}câu trả lời trên đường về thì ô xác nhận cũng trống y hệt.',
  'Ngồi nhìn ô ấy lâu hơn chắc chỉ làm mình mỏi mắt.'],
  'Silence leaves two possibilities', tt([['Courier','truck',m.lam],['La Sen','store',m.nau]],[[1,2,'A · Notice lost',1,{rot:true,m:m.do}],[1,2,'B · Notice arrives',2,{m:m.luc}],[2,1,'B · Reply lost',2,{tra:1,rot:true,m:m.do,mk:'a'}]],{c:56}), 1);

them('to', 'Đặt bút trước khi viết mã', [
  'Thay vì đoán chuyện gì vừa xảy ra, mình rủ bạn kẻ tờ kiểm trước khi viết mã.',
  '{1}Tài xế bấm nút, ứng dụng lưu tin.',
  'Chương trình gửi nhận việc, gọi đối tác, nghe trả lời rồi ghi kết quả.',
  '{2}Nếu mất điện giữa hai bước bất kỳ, mình cần biết {a}trong bảng còn gì và ai sẽ làm tiếp.',
  'Bạn cứ để trống câu nào chưa biết, lát nữa mình quay lại đúng ô đó.'],
  'Mark every place the process could stop', toKiem(335,545,1)+b(1,truc(725,520,930,[[0,'Press'],[.5,'Call'],[1,'Result']],{c:52})+[955,1425].map(x=>bt('power-off',x,365,135,m.do)).join(''))+b(2,md('a',chu(1190,815,'What remains? Who resumes?',m.lam,58))), 1);

them('nut', 'Hai nút của tài xế', [
  'Sau khi kiểm tra ứng dụng còn hoạt động, mình thử hai nút của tài xế.',
  '{1}Khi đơn đang trên xe, tài xế có thể báo giao thành công hoặc báo hoàn hàng.',
  '{2}Mã lạ thì báo không tìm thấy, còn đơn có thật mà trạng thái không cho phép thì báo {a}xung đột.',
  'Riêng chuyện bấm lại cùng nút mình muốn bạn thử kỹ hơn.'],
  'One parcel has two possible outcomes', term(100,235,1720,435,'main.py',m.lam,['@app.post("/v1/parcels/{code}/delivered")','def delivered(code: str, db: Db):','    …',{b:1,s:'@app.post("/v1/parcels/{code}/returned")'},{b:1,s:'def returned(code: str, db: Db):'},'    …'])+b(2,chu(500,815,'404 · Unknown code',m.nau)+md('a',chu(1380,815,'409 · Conflict',m.do))), 2);

them('doan1', 'Tám lần bấm', [
  'Tài xế đã giao hàng, thấy mạng chập chờn nên bấm cùng một nút tới tám lần cho một đơn.',
  'Tạo tám tin, tạo một tin rồi báo xung đột khi bấm lại, hay giữ một tin và trả lời như cũ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Cách cuối mới đúng đề, vì lần bấm lại có thể chỉ để lấy câu trả lời bị mất.',
  'Ngón tay làm việc tám lần chứ xe đâu có chạy tám chuyến.'],
  'Eight taps on the same delivery button', cau3(hoiH('smartphone'),460,['Eight events','One event, then conflicts','Same reply and one event'],2,'translator/nghi'), 2);

them('dong', 'Nếu cùng bấm', [
  'Bấm lần lượt thì dễ nhìn, còn nếu hai yêu cầu cùng đọc thấy đơn vẫn trên xe thì sao?',
  '{1}Bạn thử vẽ hai ngón tay cùng chỉ vào một dòng trên tờ kiểm và nghĩ xem lúc nào cần giữ riêng dòng đó.',
  '{2}Sau khi một bên báo giao thành công, bên kia mà báo hoàn thì phải nhận {a}xung đột.',
  'Mục tiêu là mỗi đơn có nhiều nhất một tin dù ai tới trước.'],
  'Test two callers against the same parcel', (()=>{const S=sodo();return S.nut('p',1480,555,'Parcel API',{loai:'app',w:550,h:335,c:62})+b(1,S.nut('a',410,370,'Delivered',{ic:'check',w:500,h:220,c:58,m:m.luc})+S.day('p','a',{t:'200 OK',o1:-75,m:m.luc,c:50}))+b(2,S.nut('b',410,790,'Returned',{ic:'undo',w:500,h:220,c:58,m:m.do})+S.day('p','b',{t:'409 Conflict',o1:75,m:m.do,c:49,mk:'a'}));})(), 2);

them('hopthu', 'Hai ô đi cùng', [
  'Giờ bạn nhìn sang ô tin phải gửi bên cạnh kết quả giao hàng.',
  '{1}Nếu mất điện mà chỉ còn dấu đã giao, lấy gì nhắc người sau báo cho Lá Sen?',
  '{2}Bảng giữ các tin cần gửi đi như thế gọi là {a}outbox.',
  'Nhờ ghi tin và đổi trạng thái trong cùng giao dịch, mình lưu được cả hai hoặc không thay đổi gì.'],
  'The parcel and its notice must commit together', chu(960,285,'After a crash',m.nau,62)+b(1,chu(405,465,'Broken',m.do)+phan(690,390,1050,155,[['Delivered',1,m.lam],['No notice',1,m.do]]))+b(2,chu(405,755,'Committed',m.luc)+phan(690,680,1050,155,[['Delivered',1,m.lam],['Outbox row',1,m.luc,0,'a']])), 3);

them('doc', 'Đọc lại tờ kiểm', [
  'Khi kiểm hai ô ấy, mình muốn bạn xem được danh sách tin ngay cả lúc đối tác không trả lời.',
  '{1}Mỗi dòng cho biết mã tin, mã đơn, chuyện gì đã xảy ra, trạng thái, số lần thử và lỗi ngắn nếu có.',
  '{2}Bạn có thể lọc riêng những tin {a}đang chờ để xem.',
  'Phần nhận yêu cầu của tài xế chỉ lo ghi nhận, việc gọi đối tác thuộc về chương trình gửi chạy riêng.'],
  'Find the event without calling the partner', term(110,240,1700,330,'main.py',m.lam,['@app.get("/v1/events")','…',{b:1,s:'    if state:'},'        …'])+b(1,chu(960,695,'ID · code · kind · state · tries · error',m.lam))+b(2,md('a',chu(960,865,'Filter by state: waiting',m.luc,59))), 3);

them('goi', 'Đừng nhét cả tờ vào hộp', [
  'Đến lượt chương trình gửi, bạn thử gấp tờ kiểm lại sao cho bên nhận chỉ đọc được đúng phần cần biết.',
  '{1}Trong thân tin có mã đơn, kết quả giao hay hoàn, số tiền thu hộ và {a}thời điểm tài xế bấm nút kèm múi giờ.',
  '{2}Nếu phải thử lại thì mốc ấy vẫn là lúc bấm, dù đồng hồ trên máy đã chạy thêm một đoạn.',
  'Còn dấu để nhận ra tin cũ nằm ở đâu?'],
  'Only four fields belong in the body', bt('package',365,465,220,m.nau)+b(1,lo(650,300,1100,340,4,4,m.lam,{cot:2,c:57,o:['code','kind','cod','at']})+md('a',chu(960,735,'at = original tap with time zone',m.lam,57)))+b(2,chu(960,890,'Keep the same time on retry',m.luc,50)), 4);

them('khoa', 'Một dấu trên mọi bản', [
  'Trên tờ kiểm, mình cho mỗi tin một dấu riêng để bên nhận biết hai bản nào thuộc cùng một tin.',
  '{1}Khi gửi, dấu ấy đi trong phần đầu yêu cầu và được gọi là {a}khoá chống lặp.',
  '{2}Lá Sen ghi nhớ những khoá đã tính tiền, gặp lại thì không trả thêm.',
  'Bạn thử nghĩ nếu mỗi lần gửi mình đóng dấu mới thì bên kia còn cách nào nhận ra bản cũ không?'],
  'The partner remembers a key for each event', tt([['Worker','settings',m.lam],['La Sen','store',m.nau]],[[1,2,'Idempotency-Key: A',1,{mk:'a'}],['ghi',2,'Pay once',1,{m:m.luc}],[1,2,'Same key · A',2,{}],['ghi',2,'Already paid',2,{m:m.luc}]],{c:51}), 4);

them('doan2', 'Mất lời xác nhận', [
  'Ngay lần gọi đầu, Lá Sen vừa tính tiền thì đường truyền đứt, bên gửi chỉ thấy im lặng.',
  'Bạn sẽ đánh dấu xong luôn, gửi lại cùng khoá, hay tạo tin mới để chắc bên kia đọc được?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Gửi lại cùng khoá, vì bên gửi đâu biết tiền đã được tính hay chưa.',
  'Đánh dấu xong có thể bỏ mất một tin chưa tới, còn khoá mới có thể làm tiệm được trả hai lần.'],
  'First call paid, reply lost. What now?', cau3(hoiH('key'),460,['Mark done','Retry with the same key','Create a new event'],1,'buddy/lo'), 4);

them('phan', 'Ba hướng xử lý', [
  'Để quyết định lúc nào được đánh dấu xong, bạn thử chia câu trả lời của đối tác thành ba nhóm.',
  '{1}Báo thành công thì kết thúc và xoá lỗi cũ, còn bốn mã trên hình là những trường hợp đề bắt {a}dừng ngay.',
  '{2}Các lỗi khác, kể cả không nối được hoặc im lặng hai giây, thì hẹn thử lại nếu còn lượt.',
  'Đến lần thứ năm vẫn thất bại, tin phải dừng để người trực xem.'],
  'Sort responses before planning a retry', term(110,235,1700,290,'worker.py',m.lam,['MOST = 5',{b:1,s:'«v#a:HOPELESS = {400, 404, 410, 422}»'}],{c:57})+b(1,chu(440,680,'2xx → done',m.luc)+chu(1340,680,'Listed codes → dead',m.do))+b(2,chu(960,855,'Other errors → retry within limit',m.nau,56)), 5);

them('nghi', 'Hai lời hẹn', [
  'Khoảng nghỉ đầu lấy từ cấu hình, mặc định là sáu mươi giây.',
  'Các khoảng sau lần lượt gấp đôi, gấp bốn rồi gấp tám lần mức đầu.',
  '{1}Đề chỉ cho dư một giây, mà thêm mười phần trăm vào sáu mươi giây là dư tới sáu giây.',
  '{2}Nếu đối tác báo quá nhiều yêu cầu và xin yên ba giây, mình còn phải tôn trọng {a}mốc ấy.',
  'Xin nghỉ ba giây đâu có nghĩa là cho phép rút ngắn một phút.'],
  'Respect both waiting periods', cdung([['Wait 1',1,m.lam],['Wait 2',2,m.lam],['Wait 3',4,m.nau],['Wait 4',8,m.nau]],{x:130,w:960,y:825,h:475,sf:v=>v+'×'})+b(1,chu(1460,405,'Extra ≤ 1 s',m.lam,54)+chu(1460,500,'10% of 60 s = 6 s',m.do,48))+b(2,md('a',chu(1460,610,'Retry-After: 3',m.nau,53))+chu(1460,780,'Keep the longer wait',m.luc,48)), 5);

them('tay', 'Chạy lại bằng tay', [
  'Có tin đã ngừng thử, người trực sửa được nguyên nhân rồi muốn cho gửi lại.',
  '{1}Bạn kiểm xem chỉ tin đã ngừng mới được nhận thêm năm lượt, còn {a}khoá cũ phải giữ nguyên.',
  '{2}Nếu tìm không thấy tin thì báo không tìm thấy, nếu tin đang chờ hoặc đã xong thì báo xung đột.',
  'Khi tin đã quay về hàng chờ, bấm lại ngay cũng không được cấp thêm lượt.'],
  'A manual retry keeps the original identity', (()=>{const S=sodo();return S.nut('e',360,455,'Dead',{w:450,h:235,ic:'pause',m:m.do,c:65})+b(1,S.nut('w',1510,455,'Waiting',{w:475,h:235,ic:'timer',m:m.luc,c:65})+S.day('e','w',{t:'202 · Same key',c:52,mk:'a'}))+b(2,chu(500,795,'404 · Missing',m.nau)+chu(1360,795,'409 · Not dead',m.do));})(), 5);

them('han', 'Ba mốc khác nhau', [
  'Trên tờ kiểm, bạn chừa giúp mình ba chỗ ghi thời gian vì rất dễ lẫn hai con số đầu.',
  '{1}Tin mới cần được gửi trong vòng hai giây, còn hai giây im lặng là giới hạn chờ đối tác khi đang gọi.',
  '{2}Nếu chương trình dừng giữa cuộc gọi thì một chương trình khác phải nhận lại trong vòng {a}mười giây.',
  'Lần vừa dở vẫn phải được tính, nên bạn thử tìm chỗ lưu lượt cho kịp nhé.'],
  'Three deadlines protect different things', bieudo([['First send',2,'2 s',m.lam],['Silence',2,'2 s',m.nau],['Reclaim',10,'10 s',m.luc,'a']],{c:55}).replace('data-b="2"','data-b="1"').replace('data-b="3"','data-b="2"'), 6);

them('ngat', 'Ngắt giữa cuộc gọi', [
  'Mình quay lại ô chưa điền lúc đầu, ngay chỗ đối tác đang nhận tin mà chương trình gửi bỗng dừng.',
  '{1}Mình phải đóng giao dịch trước khi gọi đối tác và tránh để hai chương trình cùng nhận một việc.',
  '{2}Bạn nhớ lại cách {a}giữ việc có thời hạn ở bài trước nhé.',
  'Thử chọn hạn sao cho đủ gọi xong mà vẫn kịp giao lại khi có sự cố.'],
  'Leave the database free during the call', tt([['Database','database',m.luc],['Worker','settings',m.lam],['Partner','store',m.nau]],[[2,1,'Claim',0,{}],[2,3,'Call',1,{}],['ghi',2,'Stops',1,{m:m.do}],['ghi',1,'Lease expires',2,{m:m.lam,mk:'a'}]],{c:53}), 6);

them('dem', 'Đọc dòng cuối', [
  'Ở nhóm thử cuối, cứ khoảng một giây bộ chấm lại ngắt máy chủ hoặc một chương trình gửi.',
  'Tài xế cứ bấm lại đến khi được trả lời.',
  '{1}Mẫu có bảy mươi ba lượt gọi cho sáu mươi đơn, tức là nhiều hơn {a}mười ba lượt.',
  '{2}Vậy mà bên nhận chẳng thiếu tin nào, cũng chẳng tính tiền trùng lần nào.',
  'Đừng cố làm cho số lượt gọi của bạn giống hệt lần mẫu nhé.'],
  'More calls than parcels can still be correct', chu(960,295,'Sample run · 60 parcels',m.lam,64)+b(1,phan(155,440,1610,165,[['60',60,m.lam],['+13',13,m.nau,0,'a']])+chu(960,705,'73 − 60 = 13 extra calls',m.nau))+b(2,chu(960,870,'0 lost · 0 doubled',m.luc,69)), 6);

them('kexau', 'Lợi dụng nút bấm', [
  'Bạn thử đóng vai người cố tình bấm lại nút giao hàng để tiệm được tính tiền thêm lần nữa.',
  'Nếu mỗi lần bấm lại sinh khoá mới thì bên nhận thấy toàn tin mới, tờ kiểm của mình chẳng giúp được gì.',
  '{1}Mình kiểm cả giới hạn một tin mỗi đơn lẫn việc đối tác {a}nhớ khoá đã tính.',
  '{2}Lab bỏ đăng nhập để tập trung vào tin, nên đừng dùng kết quả này để kết luận ai được phép bấm.'],
  'Repeated taps must not mint fresh keys', (()=>{const S=sodo();return S.nut('u',335,460,'Many taps',{ic:'smartphone',w:460,h:270,c:57})+b(1,S.nut('p',1510,460,'Paid keys',{loai:'db',w:515,h:300,c:59,mk:'a'})+S.day('u','p',{t:'One event key',c:53}))+b(2,banner(710,160,'lock','Lab scope · No login checks',m.nau,{c:58}));})(), 7);

them('cty', 'Nhờ người khác dò', [
  'Ở Sao Mai Express, mình nhờ một người khác cầm tờ kiểm đi lần theo từng chỗ ngắt điện.',
  '{1}Máy chấm mười ba nhóm, mỗi nhóm năm điểm, nhân lên được {a}sáu mươi lăm điểm.',
  '{2}Người đọc xem tờ kiểm và bài thử bạn tự viết, rồi tìm trong mã ba bước nhận việc, gọi và ghi kết quả.',
  'Một lần chạy qua hết vẫn có thể bỏ sót lỗi hiếm.'],
  'The grader checks only part of the work', chu(960,290,'Machine and human review',m.lam,62)+b(1,md('a',chu(960,475,'13 × 5 = 65 automated points',m.luc,71)))+b(2,phan(125,660,1670,170,[['Checklist · 15',15,m.nau],['Test · 10',10,m.lam],['Code · 10',10,TIM]])), 7);

them('pv', 'Phỏng vấn', [
  '“Em có cam kết mỗi tin chỉ gọi sang đối tác một lần không?”',
  '{1}“Dạ, mất phản hồi thì em có thể phải gọi lại, nhưng em giữ {a}cùng khoá cho cùng tin.”',
  '“Vậy ai ngăn trả tiền lần nữa?”',
  '“Đối tác phải nhớ khoá và chỉ tính khi gặp khoá mới.”',
  '{2}Nhìn ô trống đầu phim là mình hiểu vì sao chỉ phía gửi cẩn thận thôi vẫn chưa đủ.'],
  '“Can you guarantee a single call?”', pvH('key','Reuse the key and check it at the receiver','“One call guaranteed”',{c:49}), 7);

them('bt', 'Tự chấm trước khi nộp', [
  'Bạn bắt đầu bằng tờ kiểm và nhờ một người đọc xem còn thiếu chỗ ngắt nào không.',
  'Bạn viết phép thử phải báo lỗi nếu ứng dụng lưu đơn và tin trong hai giao dịch riêng.',
  'Thêm chương trình gửi rồi chạy bộ chấm ba lượt liền trên cơ sở dữ liệu riêng của lab.',
  'Bộ chấm xoá sạch dữ liệu trước mỗi lượt.',
  'Mỗi lượt cần đủ sáu mươi lăm điểm máy nhé.'],
  'Run the lab in an isolated database', viec('Use disposable lab data',['Get plugs.md reviewed','Make test_outbox.py catch split commits','Run check_lab6.py three times'],'coder/viet'), 8);

them('tom', 'Khép tờ kiểm', [
  '{1}Trên tờ kiểm, kết quả giao và tin đi cùng nhau, {2}mọi lần gửi lại đều mang dấu cũ.',
  '{3}Bên nhận nhớ dấu để khỏi tính trùng, {4}còn mình thử ngắt giữa chừng để xem ai làm tiếp.',
  'Giờ kế toán muốn tải cả tệp đơn hàng của nhiều năm.',
  'Mình muốn gửi dần để kế toán nhận được dòng đầu ngay khi máy còn đang chuẩn bị phần cuối.'],
  'What makes the checklist balance?', tom4([['inbox','Outbox','Save both',m.lam,m.nenLam],['key','Retry','Same key',m.nau,m.nenCam],['check','Receiver','Count once',m.luc,m.nenLuc],['power','Interrupt','Test recovery',m.do,m.nenDo]],'coder/mung','Next: streams').replaceAll('font-size="38"','font-size="44"'), 8);
