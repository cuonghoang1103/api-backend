import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 7.6 — Quầy đóng rồi, còn đọc được gì? Số lấy từ: goc/fa-7-6.vi.txt, hợp đồng, giới hạn và thang điểm lab.
export const meta = {so:'7.6',slug:'07-06-lab-noi-lai',web:'fa-7-6-lab',ten:'Lab 7: luồng dữ liệu sống sót khi đứt kết nối',en:'Lab 7: a stream that survives a broken connection',icon:'🔢',moc:'Đĩa số năm',sau:'8.1 · Exception handler tuỳ biến',chuong:CH[7],
 bar:[['list-ordered','Number plates'],['send','Ask once'],['bookmark','Resume'],['clock','Deadlines'],['flag','Finish'],['bell','Wake up'],['shield-check','Review'],['flask-conical','Test']],
 hoi:['Nhận đủ chữ rồi thì đã xong chưa?','Còn phải nhận sự kiện cuối có số riêng.','Chỉ khi đã nhận cả sự kiện cuối mới hết phần để đọc.'],lienKet:[['Testing','cuongthai.com/courses/testing','bt']]};
const txt=(x,y,s,color=m.xam,c=55)=>T(x,y,s,{c,m:color,giua:true});
const dish=(x,y,num,color=m.lam)=>`<g transform="translate(${x} ${y})"><ellipse cy="27" rx="113" ry="53" fill="${color}"/><ellipse rx="114" ry="58" fill="#fff8e9" stroke="${color}" stroke-width="9"/><ellipse rx="85" ry="40" fill="none" stroke="${color}" stroke-width="3"/></g>`+txt(x,y,String(num),color,58);
const strip=(x,y,n,start,col)=>Array.from({length:n},(_,i)=>dish(x+265*i,y,start+i,col)).join('');
const marker=(x,y,s,col)=>bt('bookmark',x,y,105,col)+txt(x,y+106,s,col,48);

them('on', 'Xin bỏ qua bốn đĩa', [
  '“Cho mình từ đĩa thứ năm nhé”, bạn vừa quay lại quầy sushi đã vội dặn bếp.',
  'Bạn chỉ rời ghế một lát mà băng chuyền đã đi qua vài đĩa, còn bốn đĩa đầu thì bạn ăn rồi.',
  'Khách đang đọc câu trả lời của Sao Mai Express cũng muốn nhận đúng từ kế tiếp sau lúc mất mạng.',
  'Trong bài thực hành này, mình cùng bạn thiết kế phép thử xem có từ nào bị mất hay lặp lại không.'],
  bia('Start me at\nplate five','Lab 7 · A stream that resumes',dish(1440,340,5,m.cam)+nv('researcher/chi',1440,945,440)));

them('mot', 'Ai còn làm khi ghế trống?', [
  'Nếu cứ thấy khách rời ghế là bếp bỏ phần đang làm thì bạn quay lại phải gọi từ đầu.',
  '{1}Mỗi câu hỏi có một người viết riêng. Đó là một việc chạy độc lập để nhận từng từ mô hình gửi về.',
  '{2}Người viết ghi thêm từng từ vào cuối danh sách, giống như bếp xếp đĩa theo số.',
  'Dù khách mở thêm màn hình, mô hình vẫn chỉ được gọi {a}một lần cho câu hỏi đó.'],
  'One writer keeps the list growing', (()=>{const s=sodo();return s.nut('m',360,385,'Model',{loai:'ai',w:425,h:227,c:60})+b(1,s.nut('w',1480,385,'Writer',{ic:'pencil',w:490,h:227,c:60,m:m.lam})+s.day('m','w',{t:'Words',c:49,o1:65,o2:65})+s.day('w','m',{t:'One call',c:49,mk:'a',o1:-65,o2:-65,m:m.lam}))+b(2,strip(430,670,5,1,m.lam)+txt(960,872,'Append each word in order',m.nau))})(), 1);

them('hai', 'Hai người hai mốc', [
  'Bạn thử vẽ danh sách ấy ra giấy, rồi rủ một người ngồi cạnh cùng xem.',
  '{1}Bạn vừa nhận đĩa thứ tư, còn người bên cạnh mới nhận đĩa thứ hai.',
  '{2}Mỗi người tự đánh dấu chỗ của mình, nên bạn lấy tiếp cũng không làm mất phần của người kia.',
  'Trong bài thực hành, dấu ấy là {a}số của sự kiện gần nhất từng màn hình đã nhận.'],
  'Each screen has its own place in the list', txt(960,275,'Shared history',m.nau)+strip(300,460,6,1,m.lam)+b(1,marker(1095,630,'You',m.luc)+marker(565,630,'Neighbour',m.cam))+b(2,md('a',txt(960,895,'Last event ID per reader',m.lam))), 1);

them('tao', 'Lấy mã trước', [
  'Bạn bắt đầu từ lúc khách đặt món, khi bếp còn chưa làm xong đĩa đầu tiên.',
  '{1}Trang gửi câu hỏi dài từ một đến năm trăm ký tự, máy chủ nhận việc rồi trả ngay {a}mã nhận diện câu trả lời.',
  '{2}Trang dùng mã đó để xem phần chữ đã viết cùng trạng thái hiện tại, kể cả khi người viết còn làm.',
  'Nếu phải chờ viết xong mới có mã thì khách lấy gì để theo dõi?'],
  'Accept the question before the answer is ready', term(90,225,1740,305,'FastAPI',m.lam,[{b:1,s:'@app.post("/v1/answers", status_code=202)'},'…',{b:2,s:'@app.get("/v1/answers/{id}")'}]).replaceAll('font-size="40"','font-size="44"')+b(1,txt(430,670,'202 Accepted',m.lam,68)+md('a',txt(430,814,'Answer ID',m.nau)))+b(2,mt(750,735,1120,735,'Look up',m.nau)+txt(1465,670,'State',m.luc,68)+txt(1465,814,'Text so far',m.luc)), 2);

them('doan1', 'Gọi lại hay nối tiếp?', [
  'Khách giữ mã câu trả lời và đã nhận bốn từ thì mất mạng, trong lúc đó người viết vẫn làm tiếp.',
  'Khi mạng trở lại, bạn gửi câu hỏi mới, đọc lại từ thứ tư hay nhận tiếp từ thứ năm?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Bắt đầu ở vị trí thứ năm vì số bốn đánh dấu phần đã nhận.',
  'Gửi câu hỏi lần nữa thì bếp có thể vui vì thêm đơn, còn người trả tiền thì chưa chắc.'],
  'The fourth word arrived. What should come next?', cau3(hoiH('bookmark'),455,['Ask again','Replay word 4','Resume at word 5'],2,'builder/nghi'), 3);

them('lai', 'Mã nào chỉ chỗ nào?', [
  'Chỗ này có hai loại mã dễ lẫn, bạn ghi mỗi mã vào một dòng trên bản vẽ nhé.',
  '{1}Mã câu trả lời chọn đúng danh sách đang theo dõi. Khi tự nối lại, trình duyệt gửi {a}số thứ tự của tin vừa nhận.',
  '{2}Máy chủ gửi phần sau mốc ấy rồi chờ nếu đã đuổi kịp người viết mà câu vẫn chưa xong.',
  'Đọc tới cuối danh sách lúc này chưa có nghĩa là quầy đã đóng.'],
  'The answer ID and the event ID do different jobs', tt([['Screen','monitor',m.nau],['Server','server',m.lam]],[[1,2,'Answer ID selects the list',0],[1,2,'Last-Event-ID: 4',1,{mk:'a'}],[2,1,'5 · next word',2,{tra:true}],['ghi',2,'Wait if writing',2,{m:m.cam}]]), 3);

them('truoc', 'Kiểm trước khi gửi', [
  'Bạn thử thay số thứ tự sự kiện bằng một số âm xem chuyện gì xảy ra.',
  '{1}Theo đề, số âm hay chữ không đọc được thành số đều phải bị báo là dữ liệu không hợp lệ.',
  '{2}Còn nếu mã câu trả lời không tồn tại, khách phải nhận lỗi {a}không tìm thấy.',
  'Mình kiểm cả hai trước khi bắt đầu gửi luồng, vì lúc chữ đã ra thì muộn để đổi mã phản hồi rồi.'],
  'Reject a bad position before streaming starts', (()=>{const s=sodo();return s.nut('v',415,545,'Request',{loai:'web',w:485,h:245,c:63})+b(1,s.nut('bad',1450,365,'422',{w:600,h:220,c:68,p:'Invalid position',cp:48,m:m.do})+s.day('v','bad',{t:'Invalid',c:45,o1:-75}))+b(2,s.nut('lost',1450,735,'404',{w:600,h:220,c:68,p:'Unknown answer',cp:48,m:m.nau,mk:'a'})+s.day('v','lost',{t:'No answer',c:45,o1:75}))})(), 3);

them('vang', 'Ghế cuối vừa trống', [
  'Quay lại quầy nhé, một bạn đi rửa tay nhưng bạn cùng bàn vẫn đang lấy đĩa.',
  '{1}Bếp cứ làm tiếp, chỉ khi người đọc cuối cùng rời đi thì mới tính khoảng chờ thêm, mặc định {a}ba mươi giây.',
  '{2}Có người trở lại kịp thì bỏ hẹn dừng, còn nếu từ đầu chẳng ai tới thì cũng cần giới hạn chờ.',
  'Nếu không, bếp có thể bận rộn phục vụ một dãy ghế rất lịch sự, chẳng ghế nào đòi ăn.'],
  'A brief absence should not cancel the writer', txt(960,270,'While the answer is still being written',m.nau)+truc(180,655,1530,[[.12,'Last reader leaves'],[.6,'Reader returns'],[.9,'Deadline']],{c:45})+b(1,mt(364,460,1557,460,'30 s grace period',m.cam,{c:55,mk:'a'}))+b(2,tron('user',1098,565,57,m.luc)+txt(960,860,'Back in time · keep writing',m.luc)), 4);

them('giu', 'Quầy đóng rồi', [
  'Còn khi quầy đóng thật rồi, khách đến muộn vẫn muốn biết mình đã nhận được những gì.',
  '{1}Dù người viết dừng vì lý do gì, mặc định câu trả lời vẫn được lưu thêm {a}sáu trăm giây kể từ lúc dừng.',
  '{2}Sau khoảng đó, tra mã cũ sẽ nhận lỗi không tìm thấy.',
  'Bạn đặt hai đồng hồ cạnh nhau để nhớ một cái chờ khách, một cái giữ phần đã viết.'],
  'Retention starts when writing ends', dongho(480,515,200,1,'30 s',m.cam,{p:'No readers',c:83})+b(1,dongho(1440,515,200,1,'600 s',m.lam,{p:'After completion',c:82,mk:'a'}))+b(2,txt(960,904,'After retention expires: 404',m.do)), 4);

them('het', 'Chiếc biển cũng có số', [
  'Đến đây mình đặt lên băng chuyền một tấm biển báo hết, và biển cũng mang số như một đĩa.',
  '{1}Chẳng hạn câu trả lời có mười lăm từ, mỗi từ chiếm một số liên tiếp từ một đến mười lăm.',
  '{2}Cộng thêm một cho tin cuối, mình được {a}số mười sáu.',
  'Tin này báo hoàn tất hoặc báo thất bại, mỗi câu trả lời chỉ được có đúng một tin cuối.'],
  'Number the final event as well as the words', txt(960,275,'A 15-word answer',m.nau)+b(1,dish(310,493,1)+txt(575,490,'…',m.nau,80)+strip(805,493,2,14,m.lam))+b(2,hop(1310,365,440,265,{v:m.luc,n:m.nenLuc})+md('a',txt(1530,450,'16',m.luc,77))+txt(1530,550,'done / failed',m.luc,48)+txt(960,790,'15 words + 1 final event = 16 events',m.nau,62)+txt(960,903,'Exactly one ending',m.luc,49)), 5);

them('doan2', 'Thấy đủ chữ rồi', [
  'Bạn thấy đủ mười lăm từ thì mất mạng ngay trước lúc nhận biển báo hết.',
  'Trình duyệt báo đã nhận tới số mười lăm khi tự nối lại trong hạn lưu.', 'Bạn nhận lại từ cuối, chỉ nhận tin kết thúc hay chẳng nhận gì nữa?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Bạn vẫn thiếu tin kết thúc nên máy chủ gửi riêng tin đó.',
  'Câu nhìn tròn nghĩa thật đấy, nhưng đâu thể dựa vào dấu chấm để đoán bếp đã đóng.'],
  'Last-Event-ID is 15. What will the server send?', cau3(hoiH('flag'),455,['The last word again','Only the final event','No more data'],1,'translator/ngac'), 5);

them('du', 'Không quay lại nữa', [
  'Bây giờ thử nối thêm lần nữa sau khi đã nhận cả tấm biển.',
  '{1}Máy chủ thấy câu đã kết thúc và người đọc đã có đủ nên trả mã báo {a}không còn nội dung.',
  '{2}Với bộ nghe tự nối lại của trình duyệt, tức là EventSource, phản hồi ấy có nghĩa là dừng hẳn việc quay lại.',
  'Khác với lúc hết hạn lưu, ở đây câu trả lời vẫn còn để bạn tra cứu.'],
  'After the final ID the server can return 204', tt([['Browser','monitor',m.lam],['Server','server',m.nau]],[[1,2,'Last-Event-ID: 16',0],[2,1,'204 No Content',1,{tra:true,mk:'a'}],['ghi',1,'Stop retries',2,{m:m.luc}],['ghi',2,'Answer retained',2,{m:m.lam}]]), 5);

them('dung', 'Khách chủ động dừng', [
  'Có lúc khách chẳng đi đâu cả, chỉ muốn nhắn bếp rằng ăn đến đây đủ rồi.',
  '{1}Khi câu trả lời đang viết dở, nút dừng phải ngắt cả đường tới mô hình. Bấm lại khi mã còn hiệu lực vẫn nhận cùng phản hồi thành công.',
  '{2}Phần chữ đã viết vẫn đọc được, trạng thái là {a}đã dừng, còn tin cuối báo thất bại với lý do đã dừng.',
  'Bạn kiểm riêng hai chỗ ấy nhé.'],
  'Stop writing without erasing the words', term(90,235,1740,235,'Stop request',m.nau,[{b:1,s:'@app.delete("/v1/answers/{id}",'},{b:1,s:'            status_code=204)'}]).replaceAll('font-size="40"','font-size="44"')+b(1,txt(960,565,'First stop: 204    ·    Repeat: 204',m.nau))+b(2,md('a',txt(960,709,'State: stopped',m.lam,63))+banner(810,125,'flag','Final event: failed    ·    Reason: stopped',m.do)), 5);

them('loi', 'Phân biệt các kết cục', [
  'Ngoài nút dừng và lúc hết hạn chờ khách, bạn còn phải thử các cách mô hình kết thúc.',
  '{1}Nếu mô hình báo xong hoặc đã đủ năm mươi từ, mình tính là {a}hoàn tất và đóng nguồn.',
  '{2}Theo đề, chỉ mã thành công hai trăm được chấp nhận. Gặp mã khác, mình báo máy bận.',
  '{3}Bạn thử để một giây trôi qua mà không có từ mới, dù vẫn có dữ liệu khác.', 'Rồi thử {4}ngắt đường truyền trước tin báo xong và so hai lý do dừng.'],
  'Test the model’s stopping conditions separately', bang2(['Model behaviour','Result'],[['End signal or 50 words','done',m.luc,'a'],['Status other than 200','busy',m.do],['No word for 1 s','silent',m.cam],['Ends without a signal','cut_off',m.nau]],{tu:1,chia:[.61,.39],c:49}).replaceAll('font-size="40"','font-size="44"'), 5);

them('chuong', 'Lỡ tiếng chuông', [
  'Khi thử các kết cục, có lần khách vẫn ngồi đợi dù đĩa đã tới.',
  '{1}Bạn nhìn quầy chưa thấy gì, vừa quay đi thì bếp đặt đĩa xuống và rung chuông.',
  '{2}Bạn quay lại mới bắt đầu đợi tiếng chuông, mà bếp đã nghỉ rồi thì ai rung lần nữa?',
  'Trong cùng một vòng xử lý, mình tìm xem có chỗ {a}nhường lượt giữa lúc kiểm tra và lúc bắt đầu chờ không.'],
  'A reader can miss the only wake-up', truc(200,635,1490,[[.12,'Check'],[.5,'Ring'],[.88,'Start waiting']],{c:50})+bt('eye',379,455,165,m.lam)+b(1,bt('bell',945,455,165,m.cam))+b(2,bt('hourglass',1511,455,165,m.do)+md('a',txt(960,850,'Did the reader yield between check and wait?',m.do,54))), 6);

them('kexau', 'Khách gọi rồi bỏ đi', [
  'Bạn thử nghĩ xem người cố tình đặt hết phần này tới phần khác rồi bỏ đi sẽ khiến bếp bận thế nào.',
  '{1}Trong bài thực hành, nếu chẳng ai đến đọc, hết khoảng chờ thì công việc phải dừng, kể cả khi mô hình còn muốn viết.',
  '{2}Với bốn mươi câu bị bỏ lại, bộ chấm kiểm tra sau khi dọn. Còn {a}bao nhiêu câu đang chạy và bao nhiêu câu vẫn lưu?',
  'Đó là hai việc khác nhau.'],
  'Check that abandoned work really ends', luoi(145,330,615,[[40,m.cam]],{n:40,cot:8})+txt(450,826,'40 abandoned',m.nau)+b(1,txt(1280,312,'After cleanup',m.nau))+b(2,term(815,410,990,370,'Expected counts',m.lam,['«v#a:0 still speaking»','0 remembered']).replaceAll('font-size="40"','font-size="44"')+txt(1310,880,'Work and storage',m.luc,48)), 7);

them('cty', 'Khi đổi máy', [
  'Dọn đúng hạn là tốt, nhưng nếu máy khởi động lại trước hạn thì sao?',
  '{1}Đề giữ danh sách trong bộ nhớ của một tiến trình. Khởi động lại thì mất danh sách ấy.',
  '{2}Khi cần nhiều tiến trình, nhóm có thể dùng {a}bảng chung để lưu mã câu trả lời, số thứ tự và sự kiện.',
  'Cách khách xin đọc tiếp vẫn như cũ.'],
  'In-memory history belongs to one process', (()=>{let s=sodo();return b(1,s.nut('p',345,485,'Lab',{loai:'app',w:430,h:255,c:58,p:'Memory',cp:45})+s.dau('p')+txt(345,760,'Restart',m.do))+b(2,s.nut('a',910,365,'Worker A',{loai:'worker',w:405,h:205,c:47})+s.nut('b',910,735,'Worker B',{loai:'worker',w:405,h:205,c:47})+s.nut('db',1555,550,'Shared table',{loai:'db',w:490,h:300,c:54,mk:'a'})+s.day('a','db',{o2:-62})+s.day('b','db',{o2:62})+txt(1330,911,'Answer ID · Number · Event',m.luc,48))})(), 7);

them('diem', 'Máy chấm phần nào?', [
  'Đến lúc tự chấm, bạn chạy bộ kiểm tra khi chương trình đã sẵn sàng nhé.',
  '{1}Mười ba nhóm, mỗi nhóm năm điểm, nhân lên là {a}sáu mươi lăm điểm do máy chấm.',
  '{2}Phần còn lại nhờ một người khác thử trang, xem phép thử bạn viết và đọc cách bạn tách người viết khỏi người đọc.',
  'Nếu chỉ một nhóm đo thời gian báo lỗi lúc máy rất bận, bạn chạy lại để đối chiếu.'],
  'The automated checks cover 65 points', term(90,215,1740,255,'Expected full score',m.lam,['$ uv run check_lab7.py',{b:1,s:'«v#a:65 of 65 points»'}]).replaceAll('font-size="40"','font-size="44"')+b(1,txt(960,565,'13 × 5 = 65 automated points',m.lam,60))+phan(140,665,1640,118,[['Checker',65,m.lam,1],['Page',15,m.luc,2],['Test',10,m.cam,2],['Code',10,m.nau,2]])+b(2,txt(960,885,'Human review: page 15 · test 10 · code 10',m.nau,49)), 7);

them('pv', 'Phỏng vấn', [
  '“Em thấy trang nhận chữ tiếp rồi, như vậy đã đủ kết luận không mất từ nào chưa?”',
  '{1}Em sẽ đối chiếu {a}dãy số trước và sau khi ngắt. Em kiểm tra cả phần chữ, tin cuối và số lần gọi mô hình.',
  '{2}Em không thể chỉ đếm từ, vì thiếu một từ rồi lặp một từ khác thì tổng vẫn thế.',
  'Em muốn phép thử bắt được cả hai lỗi ấy.'],
  '“Does reconnecting prove that nothing was lost?”', pvH('list-ordered','Compare IDs, text and the final event','“The word count matches”',{c:50}), 8);

them('bt', 'Tự làm đứt luồng', [
  'Tới lượt bạn làm khách khó tính ở quầy nhé.',
  'Đầu tiên, vẽ một người viết với hai người đọc rồi dựng dần cho tới khi bảy nhóm đầu đạt.',
  'Tiếp theo, viết phép thử ngắt sau từ thứ tư và cố tình làm sai để thấy phép thử bắt được cả thiếu lẫn lặp.',
  'Cuối cùng, giữ mã câu trả lời sau dấu thăng trên địa chỉ. Thử mất mạng rồi tải lại trang để xem có đúng câu cũ không.'],
  'Make the test fail on a gap or a duplicate', viec('Test the same answer throughout',['Draw two readers and pass seven groups','Break after word 4 and inject both faults','Reconnect and reload with the same ID'],'coder/viet'), 8);

them('tom', 'Đúng đĩa số năm', [
  'Bạn quay lại vừa kịp lấy đĩa số năm, còn bếp chẳng phải làm lại bốn đĩa đầu.',
  '{1}Một người viết cho mỗi câu hỏi, {2}mỗi người đọc nhớ mốc riêng và {3}cả biển báo hết cũng có số.',
  '{4}Khi quầy vắng thì có hạn chờ, khi quầy đóng thì có hạn lưu.',
  'Nếu khách quay lại sau hạn lưu, mình viết cách xử lý ngoại lệ riêng thế nào để trang báo lỗi dễ hiểu?'],
  'Resume from the next numbered event', tom4([['pencil','One writer','One model call',m.lam,m.nenLam],['bookmark','Readers','Own position',m.cam,m.nenCam],['flag','Last event','Number it too',m.luc,m.nenLuc],['clock','Deadlines','Grace and retention',m.nau,m.nenCam]],'coder/mung','Next: handlers').replaceAll('font-size="38"','font-size="44"'), 8);

