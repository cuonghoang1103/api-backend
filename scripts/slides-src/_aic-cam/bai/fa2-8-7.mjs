import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 8.7 — Lab 8: ảnh giao hàng. Số lấy từ: goc/fa-8-7.vi.txt, hợp đồng và thang điểm.
export const meta={so:'8.7',slug:'08-07-lab',web:'fa-8-7-lab',ten:'Lab 8: ảnh giao hàng',en:'Lab 8: photos of the delivery',icon:'📷',moc:'Lab 8',sau:'9.1 · TestClient căn bản',chuong:CH[8],
  bar:[['tags','Two IDs'],['undo','Replies'],['image','Round trip'],['ruler','Boundaries'],['users','Concurrency'],['hard-drive','Recovery'],['clipboard-list','Scoring'],['flag','Practice']],
  lienKet:[['Testing','cuongthai.com/courses/testing','bt']],
  hoi:['Tám lượt cùng gửi một ảnh cần mấy thẻ ảnh?','Một thẻ ảnh cho đơn ấy, còn mỗi lượt vẫn cần theo dõi riêng.','Thử kiểm cả thư mục sau khi mọi lượt đã xong.']};
const line=(x,y,s,color=m.xam,c=56)=>T(x,y,s,{c,m:color,giua:true});
const tag=(x,y,w,h,s,color)=>'<path d="M'+x+' '+(y+h/2)+' l75 -'+h/2+' h'+(w-75)+' v'+h+' h-'+(w-75)+' Z" fill="#fff" stroke="'+color+'" stroke-width="7"/><circle cx="'+(x+78)+'" cy="'+(y+h/2)+'" r="15" fill="'+color+'"/>'+line(x+w/2+50,y+h/2,s,color,54);

them('on', 'Hai loại số', [
  'Máy in ở quầy hành lý nhả ra bốn tờ giấy cho đúng một chiếc va li của mình. Bạn trực quầy lật từng tờ cho mình xem.',
  'Hoá ra chỉ một tờ là thẻ hành lý, mấy tờ kia là giấy báo lỗi từ những lần thử trước.',
  'Điện thoại tài xế cũng có thể gửi một ảnh giao hàng tới bốn lần khi sóng yếu.',
  'Trong lab này, bạn sẽ giữ đúng một bản ảnh và vẫn lần ra từng lượt gửi.'],
  bia('One photo,\nfour tries', 'Lab 8 · Delivery photos',bt('tags',1450,355,250,m.cam)+nv('buddy/ngac',1450,940,430)));

them('song', 'Thử lối ra', [
  'Muốn thử cách gắn mã cho yêu cầu, mình chưa cần chọn ảnh.',
  '{1}Bạn gọi thử đường kiểm tra sức khoẻ của ứng dụng, rồi tìm {a}số yêu cầu ở phần đầu phản hồi.',
  '{2}Mã hợp lệ dài từ tám đến sáu mươi tư ký tự, gồm chữ cái tiếng Anh, chữ số hoặc gạch nối.', 'Thử gửi lại cùng mã, máy vẫn phải giữ nguyên nên mã có thể trùng.',
  'Nếu thiếu hoặc sai dạng thì máy phải cấp số mới.'],
  'Start with a response you can inspect', term(110,230,1700,355,'Health check',m.lam,['@app.get("/v1/health")','def health():',{b:1,s:'    return {"ok": True}'}]).replace('font-size="40"','font-size="44"')+b(1,md('a',tag(145,690,785,175,'X-Request-ID',m.lam)))+b(2,line(1380,734,'8–64 characters',m.nau)+line(1380,851,'A–Z   a–z   0–9   -',m.xam,50)), 2);

them('vong', 'Đọc theo hai chiều', [
  'Bạn thử lần theo một lượt gửi thật trên hình, xem số ấy được gắn ở đâu.',
  '{1}Lớp ngoài lo quyền đọc của trang web, gọi là CORS. Sau lớp đánh số và bắt sự cố mới tới đường nhận.',
  '{2}Chiều về, phản hồi đi qua lớp {a}gắn số rồi qua lớp lo quyền đọc để trở lại bên gọi.',
  'Câu hỏi dò trước có thể dừng ở lớp ngoài và không cần số.'],
  'The reply crosses the layers in reverse', tt([['Page','monitor'],['CORS','globe',m.nau],['Reception','tag',m.lam],['Route','server',m.luc]],[[1,2,'POST',1],[2,3,'Request',1],[3,4,'Dispatch',1],[4,3,'Reply',2,{tra:true}],[3,2,'Add ID',2,{tra:true,mk:'a'}],[2,1,'Reply',2,{tra:true}]],{bw:370}), 2);

them('doan1', 'Thử bằng máy khác', [
  'Một trang lạ không đọc được phản hồi trong trình duyệt, vậy chương trình riêng trên máy khác có gọi được không?',
  'Bạn chọn không gọi được, gọi được nhưng vẫn phải qua kiểm tra của ứng dụng, hay được xem mọi ảnh?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Vẫn gọi được, vì trình duyệt mới là bên thi hành luật đọc khác nguồn.',
  'Quyền xem ảnh là việc ứng dụng phải tự xét.'],
  'Can a separate program call the API?', cau3(hoiH('globe'),445,['Blocked by CORS','Yes, subject to app checks','Yes, with access to every photo'],1,'tutor/nghi'), 2);

them('trang', 'Lỗi cũng cần được đọc', [
  'Vậy mình nhờ bạn mở đúng trang có trong danh sách cho phép rồi cố tình gửi tệp quá lớn.',
  '{1}Trang phải gửi được mã tài xế và đọc được cả lỗi quá lớn lẫn lỗi máy chủ, nếu mình tạo sự cố lúc thử.',
  '{2}Mình còn cần đọc được {a}số yêu cầu và thời gian phải chờ khi gửi quá dày.',
  'Không thì nút thử lại chỉ tổ mời tài xế bấm thêm cho vui.'],
  'The allowed page must see 413 and 500 too', (()=>{const S=sodo();return S.nut('p',430,485,'Allowed page',{loai:'web',w:595,h:305,c:54})+S.nut('a',1510,485,'API',{loai:'app',w:470,h:305,c:65})+b(1,S.day('p','a',{o1:-75,o2:-75,t:'X-Driver',c:46})+S.day('a','p',{o1:75,o2:75,t:'413 or 500',c:46,m:m.do}))+b(2,md('a',line(960,820,'Expose X-Request-ID and Retry-After',m.luc,62)));})(), 2);

them('loi', 'Chủ động gọi sai', [
  'Thử gọi một địa chỉ không tồn tại. Lỗi có cùng khuôn với lúc nhận nhầm tệp không?',
  '{1}Thân lỗi cần có trạng thái, mã ngắn, lời giải thích và {a}số trùng với số ở đầu phản hồi.',
  '{2}Dạng dữ liệu chung ấy gọi là khuôn báo lỗi.',
  'Nếu sai cách gọi thì ngoài khuôn này còn phải cho biết những cách gọi được phép.'],
  'Every refusal needs the same four fields', term(110,240,1700,340,'Problem details',m.nau,[{b:1,s:'    body["request_id"] = «v#a:number.get()»'},{b:2,s:'    kind = "application/problem+json"'}]).replace('font-size="40"','font-size="44"')+b(1,line(960,703,'status    ·    code    ·    detail    ·    request_id',m.lam,58))+b(2,line(960,865,'404  not_found      405  wrong_method + Allow',m.nau,50)), 2);

them('di', 'Một vòng khứ hồi', [
  'Khi đã đọc được lỗi, mình mới thử gửi một tấm ảnh tốt cho đúng đơn tài xế đang giữ.',
  '{1}Lần đầu, ứng dụng báo đã tạo và trả thẻ kèm {a}địa chỉ để lấy ảnh.',
  '{2}Bạn mở danh sách thẻ của đơn, kiểm tra ảnh cũ nhất đứng đầu rồi lấy ảnh theo địa chỉ ấy.',
  'So nội dung nhận về với tệp gốc nhé, nhìn bằng mắt thì hai tấm giống nhau dễ qua lắm.'],
  'Follow one photo all the way back', tt([['Driver','smartphone'],['API','server',m.luc]],[[1,2,'POST photo',1],[2,1,'201 · Card + Location',1,{tra:true,mk:'a'}],[1,2,'GET list',2],[2,1,'Oldest first',2,{tra:true}],[1,2,'GET photo',2],[2,1,'Original bytes',2,{tra:true}]]), 3);

them('the', 'Soi mặt thẻ', [
  'Thẻ ảnh vừa nhận có đủ thông tin để nhận ra đúng tấm ảnh đó không?',
  '{1}Thẻ ghi mã đơn, loại ảnh, số byte và mã kiểm tra nội dung. Riêng {a}mã ảnh phải khó đoán và dài ít nhất mười sáu ký tự.',
  '{2}Tên gốc chỉ dùng để hiện, bỏ cả phần thư mục và giữ tối đa một trăm ký tự.',
  'Khi trả ảnh, máy ghi đúng loại, cấm trình duyệt đoán lại và không cho bộ đệm chung giữ bản sao.'],
  'A display name is not a storage path', tag(340,265,1240,150,'SM-2052   ·   image/jpeg',m.lam)+b(1,md('a',line(960,534,'ID ≥ 16 characters   ·   bytes   ·   SHA-256',m.lam,55)))+b(2,line(960,693,'door.jpg   ·   display only   ·   ≤ 100 characters',m.nau,52)+banner(785,158,'lock','nosniff   ·   private',m.luc)), 3);

them('kexau', 'Ảnh của người khác', [
  'Có người lấy được mã ảnh của đơn khác rồi thử mở thẳng ảnh ấy.',
  '{1}Dùng mã tài xế hợp lệ ngoài đơn, thử lấy ảnh ấy rồi lấy ảnh không tồn tại. Cả hai lần đều phải báo {a}không tìm thấy.',
  '{2}Nếu hỏi danh sách của một đơn có thật mà thuộc người khác thì lại báo không có quyền.',
  'Mã tài xế trong lab chỉ là lời tự khai, thiếu mã hoặc dùng mã lạ đều bị từ chối.'],
  'Knowing the photo ID is not enough', bang2(['Request','Expected response'],[['Other driver’s photo','404 · no_such_photo',m.lam,'a'],['Missing photo','404 · no_such_photo',m.lam],['Other driver’s list','403 · not_yours',m.nau],['Unknown driver','401 · who_are_you',m.do]],{tu:1,c:49,chia:[.49,.51]}).replace('data-b="2"','data-b="1"').replaceAll(/data-b="[34]"/g,'data-b="2"').replaceAll('font-size="40"','font-size="44"'), 3);

them('bien', 'Sát giới hạn', [
  'Bây giờ đến tấm ảnh đúng hai triệu byte, vừa khít mức cho phép của lab.',
  '{1}Nếu đặt trần cả thân yêu cầu bằng đúng từng ấy thì phần biểu mẫu bọc ngoài làm tổng vượt trần, oan cho tấm ảnh.',
  '{2}Bạn thử tách hai giới hạn rồi so một ảnh {a}vừa khít với một ảnh hơn đúng một byte.',
  'Một bên phải được nhận, bên kia phải báo quá lớn.'],
  'The form needs room around the photo', term(115,230,1690,240,'Lab limits',m.lam,['MOST, EACH = 2_000_000, 5']).replace('font-size="40"','font-size="44"')+b(1,line(960,578,'Request body = file + form overhead',m.nau,55))+b(2,muc(170,729,1550,'Photo limit',1,'2,000,000 bytes',{c:49,h:64,m:m.luc,mk:'a'})+line(960,917,'2,000,001 bytes → 413',m.do,53)), 4);

them('lu', 'Khi không báo dung lượng', [
  'Có lượt vừa báo độ dài đã biết quá lớn, có lượt cứ gửi từng khúc chẳng báo trước gì cả.',
  '{1}Với lượt đầu, bạn thử từ chối ngay trong lớp đánh số để giữ được khuôn lỗi và quyền đọc của trang.',
  '{2}Còn lượt sau cần giới hạn {a}trong lúc đọc ở đường nhận.',
  'Nếu thấy lỗi quá lớn chỉ còn một dòng chữ trơn, thử tìm xem lớp nào đã trả lời trước mình.'],
  'Test both announced and unannounced sizes', (()=>{const S=sodo();return S.nut('b',400,565,'Upload',{ic:'upload',w:490,h:300,c:65})+b(1,S.nut('a',1410,370,'Reception',{ic:'tag',m:m.nau,p:'Declared too large',w:720,h:270,c:58,cp:50})+S.day('b','a'))+b(2,S.nut('r',1410,770,'Route limit',{ic:'ruler',m:m.lam,p:'While reading',w:720,h:270,c:58,cp:50,mk:'a'})+S.day('b','r'));})(), 4);

them('loai', 'Nhầm trường hay nhầm loại?', [
  'Qua được giới hạn rồi, bạn đổi mỗi lần một thứ để biết mình vừa làm hỏng chỗ nào.',
  '{1}Biểu mẫu chỉ nhận đúng một tệp ở trường ảnh, thử thay bằng chữ rồi thử gửi hai tệp.',
  '{2}Sau đó giữ biểu mẫu đúng nhưng đưa vào tệp rỗng hoặc trang web giả ảnh, đây mới là lỗi {a}sai loại.',
  'Trong ba loại ảnh cho phép, riêng WebP cần nhìn cả dấu thứ hai trong mười hai byte đầu.'],
  'Separate a bad form from a bad file', bt('file-warning',960,338,195,m.cam)+b(1,line(960,535,'422   ·   Text or multiple files in photo',m.nau,58))+b(2,md('a',line(960,697,'415   ·   Empty or unsupported file',m.do,58))+line(960,865,'JPEG     PNG     WebP (RIFF + WEBP)',m.luc,55)), 4);

them('doan2', 'Đã đủ năm', [
  'Đơn đã đủ năm thẻ, tài xế còn lượt gửi nhưng điện thoại lại gửi đúng tấm đầu tiên của đơn ấy.',
  'Máy phải báo đầy, cấp thẻ mới hay trả thẻ cũ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Trả thẻ cũ và giữ nguyên địa chỉ lấy ảnh, vì lần này đâu có thêm tấm nào.',
  'Nếu bạn báo đầy, thử xem mình vừa kiểm điều kiện nào trước.'],
  'Five cards already. What happens on a retry?', cau3(hoiH('copy'),445,['409 · Full','201 · New card','200 · Same card and Location'],2,'researcher/nghi'), 5);

them('dong', 'Cùng lúc mới khó', [
  'Gửi lại sau khi đã nhận thẻ thì dễ, giờ mình cho tám lượt cùng gửi một ảnh mới cho đơn chưa có ảnh.',
  '{1}Nếu ai cũng nhìn trước khi có người ghi, cả tám đều có thể nghĩ mình đến đầu tiên.',
  '{2}Bạn tìm đoạn cần khoá từ lúc kiểm tra đến lúc ghi thẻ, rồi kiểm tra xem chỉ có {a}một thẻ và một tệp không.',
  'Thử tiếp với nhiều ảnh khác nhau, tấm mới thứ sáu phải bị từ chối.'],
  'Eight concurrent copies must share one card', line(960,273,'Same parcel   ·   Same bytes',m.lam)+b(1,Array.from({length:8},(_,i)=>bt('image',260+i*200,448,142,m.lam)).join(''))+b(2,bt('lock',960,640,143,m.nau)+md('a',line(960,816,'1 card   ·   1 file',m.luc,65))+line(960,918,'6th distinct photo → 409',m.do,47)), 5);

them('luot', 'Mỗi tài xế một hạn mức', [
  'Nhận lại thẻ cũ vẫn tốn lượt. Thử đổi địa chỉ mạng nhưng giữ nguyên tài xế nhé.',
  '{1}Mỗi tài xế mặc định có ba mươi lượt. Lấy sáu mươi giây chia ba mươi thì {a}hai giây hồi một lượt.',
  '{2}Xem ảnh miễn phí. Với tài xế hợp lệ, chỉ lượt tự báo thân quá lớn mới được phép miễn.', 'Thử gửi hai tệp trong cùng biểu mẫu. Nếu gặp lỗi khi tách biểu mẫu trước bước đếm, mình sẽ bỏ sót lượt này.',
  'Hết lượt thì báo thời gian chờ.'],
  'Count attempts by driver, not by IP', line(960,295,'Default allowance per driver',m.nau)+b(1,luoi(135,383,770,[[30,m.lam]],{cot:10,n:30})+md('a',line(1350,499,'60 s / 30 = 2 s',m.luc,62)))+b(2,line(960,744,'View free   ·   Count even a broken form',m.xam,58)+line(960,881,'429   ·   Retry-After',m.do,65)), 5);

them('dut', 'Dừng ngay lúc ghi', [
  'Lúc thử mất kết nối, mình muốn bạn nhìn cả thư mục, vì điện thoại đã ngắt thì còn đâu mà đọc lỗi.',
  '{1}Mỗi lần thử nên dùng tên tạm riêng, bạn thử cho đĩa hỏng giữa lúc ghi để xem còn sót tệp nào không.',
  '{2}Đối chiếu từng thẻ với tệp đã nhận đủ, nhớ nguyên tắc {a}tệp trước rồi mới đến thẻ.',
  'Sau khi đĩa hoạt động lại, thử gửi tiếp để biết ứng dụng đã nhận lại được chưa.'],
  'Inspect the directory after a failure', bt('file-warning',245,370,162,m.do)+b(1,line(612,370,'Disk failure',m.do)+ten(880,370,1130,370,{m:m.do})+line(1470,370,'No leftovers',m.do))+b(2,bt('file-check',245,744,162,m.luc)+md('a',line(612,744,'File complete',m.luc))+ten(880,744,1130,744,{m:m.luc})+tag(1175,656,590,176,'Save card',m.luc)), 6);

them('vet', 'Số nào trong nhật ký?', [
  'Khi đĩa hỏng mà máy chưa bắt đầu trả lời, tài xế nên thấy gì?',
  '{1}Chỉ cần báo phía máy chủ gặp sự cố, kèm {a}số để báo lại, còn chi tiết lỗi nằm trong nhật ký cùng số ấy.',
  '{2}Bạn cho ba mươi lượt chạy đồng thời với số riêng, tìm xem có lượt nào nhận nhầm số của lượt khác không.',
  'Nếu dùng chung một biến để giữ số, bạn rất dễ phát nhầm thẻ.'],
  'Keep the traceback out of the response', tt([['Driver','smartphone'],['App','server',m.nau],['Log','file-text',m.luc]],[[1,2,'Upload',0],[2,3,'Trace + ID',1],[2,1,'500 + ID',1,{tra:true,m:m.do,mk:'a'}],['ghi',2,'30 concurrent requests',2],['ghi',2,'Check every ID',2,{m:m.luc}]]), 6);

them('cty', 'Qua ranh giới một tiến trình', [
  'Trong lab, một tiến trình giữ thẻ và bộ đếm theo tài xế trong bộ nhớ, còn ảnh nằm trên đĩa.',
  '{1}Các tiến trình ở Sao Mai có thể dùng chung bộ đếm ở {a}Redis để giữ cùng hạn mức.',
  '{2}Nhóm giữ duy nhất từng cặp đơn và mã kiểm tra ảnh trong cơ sở dữ liệu.', 'Mỗi đơn vẫn cần kiểm giới hạn năm ảnh và ghi thẻ trong cùng một bước.',
  'Ai có đường dẫn ký sẵn còn hạn cũng gửi được theo điều kiện đã ký.'],
  'Local state stops at the process boundary', (()=>{const S=sodo();return S.nut('w',410,560,'Workers',{loai:'app',w:490,h:325,c:57})+b(1,S.nut('r',1430,355,'Redis',{loai:'cache',w:685,h:255,c:56,p:'Shared driver limits',cp:46,mk:'a',m:m.nau})+S.day('w','r'))+b(2,S.nut('d',1430,772,'Photo cards',{loai:'db',w:665,h:263,c:56})+S.day('w','d')+line(488,848,'Unique: parcel + SHA-256',m.luc,48));})(), 7);

them('diem', 'Điểm còn ở đâu?', [
  'Bộ chấm có mười ba nhóm, mỗi nhóm năm điểm, nhân lên thành {1}sáu mươi lăm điểm.',
  '{2}Người chấm thử trang chọn và xem ảnh rồi đọc ba bài kiểm thử. Họ còn xem cách bạn gom lỗi và giải thích giới hạn.',
  '{3}Bạn thử đưa điện thoại cho người chưa biết bài, để người ấy tự chọn ảnh, tệp PDF rồi đoạn phim.',
  'Nếu phải đứng cạnh dịch lời báo lỗi thì mình biết sửa chỗ nào rồi.'],
  'The automated checks cover 65 points', line(960,309,'13 groups × 5 points',m.nau,64)+phan(135,435,1650,150,[['Automated 65',65,m.lam,1],['Web 15',15,m.luc,2],['10',10,m.nau,2],['10',10,TIM,2]])+b(2,line(960,718,'Tests 10     ·     Code review 10',m.xam,56))+b(3,line(960,866,'Try a photo, a PDF and a video',m.luc,60)), 7);

them('pv', 'Phỏng vấn', [
  '“Bộ chấm đã cho điểm tối đa, em chạy nhiều tiến trình được chưa?”',
  '{1}Em chưa biết vì máy chưa thử nhiều tiến trình cùng nhận ảnh hay kiểm dữ liệu sau khi khởi động lại.',
  'Em muốn kiểm tra {a}thẻ và tệp sau khi khởi động lại, rồi thử gửi trùng qua nhiều tiến trình.',
  '{2}Chỉ nói máy chấm đã đồng ý thì chưa trả lời được hai câu đó.'],
  '“Full marks. Ready for multiple workers?”', pvH('search','Check restart and shared state','“The grader passed”',{c:52}), 8);

them('bt', 'Ba lần tự thử', [
  'Bạn dành một lượt thử cho ảnh tốt, lấy ảnh về đối chiếu từng byte rồi so thẻ khi gửi lại.',
  'Lượt nữa, thử làm gián đoạn lúc ghi, bài kiểm của bạn phải báo sai nếu còn nửa tệp trong thư mục.',
  'Lượt cuối, cho tám bản đến đồng thời rồi đếm thẻ và tệp.',
  'Trước khi nộp, nhớ nhờ một người đọc thử câu báo lỗi ngay trên điện thoại nhé.'],
  'Make one test catch a leftover file', viec('Write three tests of your own',['Round trip and retry','Interrupt a write and inspect disk','Send 8 copies at once'],'coder/viet'), 8);

them('tom', 'Trả đúng thẻ', [
  'Giờ bạn có thể trả lại mình đúng một thẻ hành lý, còn số của từng lượt thì giữ để tra khi cần.',
  '{1}Cho lỗi đi cùng số, {2}kiểm quyền và tệp rồi {3}nhận đủ mới ghi thẻ.',
  '{4}Thử cả lúc nhiều bản đến cùng nhau, đừng chỉ bấm lại sau khi đã thấy kết quả.',
  'Sang chương chín, làm sao tự gửi yêu cầu rồi kiểm tra câu trả lời mà chẳng cần mở trình duyệt?'],
  'One photo can have many attempts', tom4([['tag','Trace','ID on errors',m.lam,m.nenLam],['shield','Check','Driver and file',m.cam,m.nenCam],['file-check','File first','Then the card',m.luc,m.nenLuc],['copy','Retry','Test in parallel',m.do,m.nenDo]],'coder/mung','Next: TestClient').replaceAll('font-size="38"','font-size="44"'), 8);
