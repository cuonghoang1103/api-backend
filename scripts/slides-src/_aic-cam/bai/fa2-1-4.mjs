import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 1.4 — Đèn báo ở quầy trả đồ. Số lấy từ: goc/fa-1-4.vi.txt, mục 1–4 và chín lượt thử.
export const meta={so:'1.4',slug:'01-04-ma-trang-thai',web:'fa-1-4-http-status',ten:'Mã trạng thái HTTP và HTTPException',en:'Status codes and raising HTTPException',icon:'🚦',moc:'Báo kết quả',sau:'1.5 · OpenAPI trong thực tế',chuong:CH[1],
bar:[['bell','Signal'],['plus','Created'],['ban','Cancellation'],['triangle-alert','Exceptions'],['file-text','Error format'],['lock','Private input'],['list','Checks'],['flag','Your turn']],hoi:['Có chữ báo lỗi trong nội dung là đủ chưa?','Chưa, chương trình có thể chỉ đọc mã trạng thái.','Phải kiểm cả mã thực sự gửi đi.'],lienKet:[]};
const line=(x,y,s,col=m.xam,c=60)=>T(x,y,s,{c,m:col,giua:true});
const lamp=(x,y,col,ic)=>hop(x-133,y-133,266,266,{v:m.xam,n:'#34353b',r:55})+tron(ic,x,y,104,col);
const branch=sodo(),merge=sodo();
const receipt=(x,y,t,s,col)=>hop(x,y,730,340,{v:col,day:6})+line(x+365,y+95,t,col,67)+'<path d="M'+(x+28)+' '+(y+170)+'h674" stroke="'+col+'" stroke-width="5" stroke-dasharray="12 10"/>'+line(x+365,y+254,s,m.xam,52);

them('on', 'Đèn xanh nhầm', [
  'Tiền ly trà vừa về tài khoản thì bạn ở quầy gọi mình ra lấy đúng ly ấy.',
  'Mình đã xin huỷ rồi, sao lại được cả trà lẫn tiền?',
  'Người trực quầy chỉ vào đèn xanh báo đã huỷ, còn mẩu giấy bên dưới ghi quá muộn.',
  'Mình cùng sửa cách báo kết quả để cả người lẫn máy đều hiểu đúng nhé.'],
  bia('Refunded\nand delivered?', 'Status codes and raising HTTPException',lamp(1440,352,m.luc,'check')+nv('builder/lo',1440,945,415)));

them('den', 'Ai nhìn đèn', [
  'Trong chuyện giả định ở Sao Mai, cửa hàng cũng xin huỷ một đơn đã lên xe.',
  'Tín hiệu đầu câu trả lời là một con số cho biết kết quả, gọi là mã trạng thái HTTP.',
  '{1}Phần chữ giải thích rõ đã muộn, {2}nhưng chương trình cửa hàng thấy mã thành công là {a}hoàn tiền ngay.',
  'Đèn xanh ấy mới là thứ mình phải sửa đầu tiên.'],
  'The refund program acts on the status code', lamp(380,455,m.luc,'check')+line(380,705,'200 OK',m.luc,78)+b(1,receipt(935,265,'Too late','Already on the truck',m.do))+b(2,md('a',line(1300,797,'Refund issued',m.do,72))+mt(600,770,950,770,'',m.do)), 1);

them('tao', 'Tạo đơn', [
  'Để hiểu chiếc đèn này, mình theo một đơn mới từ khi quầy nhận yêu cầu tạo đơn.',
  '{1}Ngay chỗ khai đường nhận đơn, mình chọn {a}mã báo đã tạo cho trường hợp hàm làm xong việc.',
  '{2}Trong ví dụ, phần đầu câu trả lời còn có một dòng cho biết địa chỉ của đơn vừa tạo.',
  'Bên gọi có thể lưu địa chỉ ấy để lần sau tìm lại.'],
  'Creation reports success and a location', term(100,238,1200,365,'Python',m.lam,['@app.post("/parcels", «v#a:status_code=201»)','…'])+b(1,line(1565,356,'201',m.luc,94)+line(1565,480,'Created',m.luc,58))+b(2,banner(708,190,'map-pin','location: /parcels/SM-2121',m.lam,{c:65})), 2);

them('huy', 'Huỷ lúc còn chờ', [
  'Lấy chính địa chỉ vừa lưu, cửa hàng gửi yêu cầu huỷ ngay.',
  '{1}Trong bản thử này, đơn vẫn đang chờ nên quầy đổi được trạng thái sang đã huỷ.',
  '{2}Đèn báo việc đã xong và {a}không có nội dung kèm theo.',
  'Chương trình cửa hàng có thể dừng ở đây. Cố đọc phần thân thì giống mình lật đi lật lại tờ giấy trắng.'],
  'A successful cancellation returns no body', tt([['Shop','store'],['API','server',m.nau],['Parcel','package',m.luc]],[[1,2,'Cancel SM-2121'],[2,3,'Check status',1],[3,2,'waiting',1,{tra:true}],[2,1,'204 No Content',2,{tra:true,mk:'a'}]]), 2);

them('doan1', 'Đơn đã giao', [
  'Mình đổi sang một mã có thật nhưng đơn đã giao, còn yêu cầu huỷ vẫn viết đúng.',
  'Quầy báo không tìm thấy, báo tình trạng hiện tại không cho huỷ, hay báo đã huỷ xong?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn câu giữa vì đơn có thật, chỉ có việc huỷ là không làm được nữa.',
  'Báo không tìm thấy sẽ khiến cửa hàng mất công dò lại một mã vốn đã đúng.'],
  'The parcel was delivered. Can we cancel it?', cau3(truc(270,290,1380,[[0,'waiting'],[.5,'on_truck'],[1,'delivered',m.nau]],{c:54}),465,['404  ·  missing parcel','409  ·  state conflict','204  ·  cancelled'],1,'translator/nghi'), 3);

them('nga', 'Tra trước khi huỷ', [
  'Vậy quầy phải tra đơn trước khi xem có huỷ được hay không.',
  '{1}Ở đường huỷ này, nếu tra chẳng ra đơn nào thì quầy báo không tìm thấy và dừng luôn.',
  '{2}Còn đơn đã giao thì câu trả lời báo {a}xung đột với tình trạng hiện tại.',
  'Nhờ tách hai trường hợp, cửa hàng biết lúc nào nên xem lại tình trạng đơn thay vì cứ gửi lại yêu cầu cũ.'],
  'Check existence before checking the current state', branch.nut('q',360,540,'Look up',{w:440,h:275,c:59,ic:'search',m:m.lam})+b(1,branch.nut('m',1420,379,'404 Not Found',{p:'SM-1',w:660,h:270,c:58,cp:49,m:m.do,ic:'x'})+branch.day('q','m',{o1:-58}))+b(2,branch.nut('d',1420,770,'409 Conflict',{p:'SM-2001 · delivered',w:660,h:270,c:58,cp:47,m:m.nau,ic:'package',mk:'a'})+branch.day('q','d',{o1:58})), 3);

them('dung', 'Dừng từ hàm phụ', [
  'Chỗ tra mã nằm sâu trong một hàm phụ, làm sao báo thẳng cho người gọi biết {a}không có đơn?',
  '{1}Mình tạo một ngoại lệ mang theo mã và lời giải thích, tên là HTTPException.',
  '{2}Khi mình phát ngoại lệ ấy, luồng xử lý bình thường dừng ngay tại đây và máy trả lỗi.',
  'Hàm huỷ chưa kịp chạm vào trạng thái đơn, nên chẳng có chuyện vừa từ chối vừa huỷ.'],
  'A helper can stop the request early', term(100,230,1100,660,'Python',m.lam,['def get_or_404(code: str) -> dict:','    if «v#a:code not in PARCELS»:','        …','    return PARCELS[code]','…','def cancel(code: str):','    parcel = get_or_404(code)','    …'])+b(1,line(1515,360,'raise',m.do,74)+line(1515,465,'HTTPException',m.do,54))+b(2,lamp(1515,713,m.do,'x')+line(1515,922,'404',m.do,57)), 4);

them('doan2', 'Trả lại ngoại lệ', [
  'Hàm này không có mẫu đầu ra và dùng mã thành công mặc định. Một bạn trả ngoại lệ không tìm thấy như kết quả thường.',
  'Đèn báo không tìm thấy, lỗi máy chủ hay thành công?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Đèn vẫn báo thành công vì hàm đã trả dữ liệu bình thường.',
  'Mã không tìm thấy chỉ nằm trên tờ giấy bên dưới, chẳng đổi được đèn.'],
  'What if the function returns the exception?', cau3(line(960,320,'return HTTPException(404, "no parcel SM-1")',m.lam,53),460,['404  ·  not found','500  ·  server fault','200  ·  success'],2,'buddy/ngac'), 4);

them('cap', 'Hai cách sai', [
  'Bạn nhìn câu trả lời thật trong hai bản thử nhé.',
  '{1}Bản đầu có hẳn một ô trong nội dung mang tên mã trạng thái, trông thuyết phục đến mức mình suýt đọc nhầm.',
  '{2}Bản sau trả một cặp gồm từ điển báo lỗi và con số, máy lại gửi thành {a}danh sách hai phần tử.',
  'Cả hai đều giữ nguyên tín hiệu thành công ở đầu câu trả lời.'],
  'Two different bodies can carry the same wrong signal', lamp(960,350,m.luc,'check')+line(960,552,'200 OK',m.luc,63)+b(1,receipt(165,600,'Object','"status_code": 404',m.nau))+b(2,md('a',receipt(1025,600,'List','Object and 404',m.do))), 4);

them('chung', 'Phiếu báo lỗi', [
  'Dùng ngoại lệ đúng cách thì đèn đã báo đúng, nhưng người viết ứng dụng vẫn phải đoán xem lời giải thích có dạng gì.',
  'Có một cách trình bày lỗi chung gọi là Problem Details.',
  '{1}Dù kho đã đầy {2}hay dữ liệu khách nhập chưa hợp lệ, ví dụ này đều gửi mã, tiêu đề và {a}một câu giải thích.',
  'Trang web có thể đọc cùng những ô ấy mỗi lần.'],
  'Give refusals a consistent shape', line(960,270,'Problem Details',m.lam,70)+bang2(['Status and title','Detail'],[['409  ·  Conflict','the depot is full',m.nau],['422  ·  Unprocessable Content','some values do not fit',m.do,'a']],{tu:1,y:390,cao:490,c:49,chia:[.52,.48]}), 5);

them('gom', 'Ai viết phiếu', [
  'Mình giao việc đổi ngoại lệ thành câu trả lời cho một hàm riêng, gọi là trình xử lý ngoại lệ.',
  '{1}Một hàm nhận những lời từ chối như kho đầy.',
  '{2}Hàm khác nhận lỗi từ {a}tờ khai, bổ sung tên từng ô sai và lý do.',
  'Cả hai cùng nhờ một chỗ viết phần chung của phiếu.'],
  'Route errors and form errors share a format', merge.nut('out',1460,560,'Problem Details',{w:660,h:310,c:55,ic:'file-text',m:m.luc})+b(1,merge.nut('a',435,375,'HTTPException',{w:630,h:245,c:56,ic:'ban',m:m.do})+merge.day('a','out',{o2:-62}))+b(2,merge.nut('b',435,765,'Invalid form',{w:630,h:245,c:56,ic:'clipboard',m:m.nau,mk:'a'})+merge.day('b','out',{o2:62})), 5);

them('cha', 'Còn đường lạ', [
  'Có những yêu cầu bị từ chối trước cả khi đến được hàm mình viết.',
  '{1}Khi khách gõ đường lạ, tầng bên dưới FastAPI tên là Starlette có thể tự báo {a}không tìm thấy.',
  '{2}Lớp HTTPException của FastAPI kế thừa lớp cùng tên của Starlette.',
  'Mình đăng ký xử lý lớp cha để nhận cả lỗi từ ứng dụng, đường lạ và cách gọi sai.',
  'Nếu chỉ đón lớp con thì vẫn sót.'],
  'Handle the parent exception to cover unknown routes', tt([['Caller','user'],['Starlette','server',m.nau],['Handler','file-text',m.luc]],[[1,2,'Unknown path'],[2,3,'404',1,{mk:'a'}],[3,1,'Problem Details',2,{tra:true}],[1,2,'Wrong method',2],[2,3,'405',2]]), 5);

them('giu', 'Giữ lời chỉ dẫn', [
  'Khi thay cách viết phiếu, mình cũng báo cho bên nhận biết {a}dạng nội dung mới như dòng trên hình.',
  '{1}Trong bản thử, khách yêu cầu xoá ở chỗ chỉ nhận tạo đơn.',
  'Máy từ chối nhưng vẫn chỉ rõ cách gọi được phép.',
  '{2}Lúc đổi nội dung, mình chuyển tiếp cả những dòng hướng dẫn ở đầu câu trả lời.',
  'Đỡ cho khách phải thử từng cách như dò mật mã.'],
  'Keep the allowed method in the response headers', term(100,250,1140,460,'Python',m.lam,['…','    kind = "«v#a:application/problem+json»"','    …'])+b(1,line(1510,335,'405',m.do,88)+line(1510,486,'allow: POST',m.luc,61))+b(2,banner(780,145,'arrow-right','Keep the original headers',m.lam)), 5);

them('kin', 'Đừng chép mật khẩu', [
  'Còn một thứ mình muốn bỏ hẳn khỏi phiếu báo lỗi.',
  'Ngoài {a}địa chỉ thư điện tử, tờ đăng nhập có cả mật khẩu.',
  '{1}Trong bản thử mặc định, lỗi mật khẩu quá ngắn chép lại cả mật khẩu. Giá trị ấy có thể lọt vào nhật ký.',
  '{2}Người nhập chỉ cần biết ô nào sai và lý do, nên mình bỏ giá trị đã gửi ra khỏi phần báo lỗi.'],
  'Show the field and reason without copying the value', hop(160,265,750,600,{v:m.lam,day:6})+bt('lock',535,400,148,m.lam)+md('a',line(535,570,'Email',m.lam,65))+line(535,735,'Password  •••••',m.nau,62)+b(1,line(1380,345,'Password too short',m.do,55))+b(2,tron('check',1380,520,86,m.luc)+line(1380,710,'Field + reason',m.luc,60)+line(1380,823,'No input value',m.luc,55)), 6);

them('vocuc', 'Lỗi khi viết lỗi', [
  'Chép lại đầu vào còn khiến chính việc viết phiếu bị lỗi.',
  '{1}Trong bài thử cân nặng, một nghìn kilôgam vượt trần nên máy báo dữ liệu không hợp lệ.',
  '{2}Số thứ hai lớn đến mức Python đọc thành {a}vô cực, cũng bị từ chối.',
  'JSON không biểu diễn được vô cực. Máy chủ gặp lỗi khi chép lại giá trị ấy vào câu trả lời.'],
  'Quoting an infinite value breaks the error reply', tt([['Input','hash'],['Check','list',m.nau],['JSON','file-text',m.luc]],[[1,2,'1e3'],[2,1,'422',1,{tra:true,m:m.nau}],[1,2,'1e999',2],[2,3,'Infinity',2,{rot:true,m:m.do,mk:'a'}],[3,1,'500',2,{tra:true,m:m.do}]]), 6);

them('kexau', 'Giữ phần bên trong', [
  'Kẻ xấu có thể chờ đúng lúc chương trình gặp lỗi như thế.',
  '{1}Nếu quên tắt chế độ hiện chi tiết để tìm lỗi, mình có thể gửi cả tên hàm và dòng mã cho người lạ.',
  '{2}Vì thế mình để chế độ ấy tắt và xem chi tiết trong {a}nhật ký máy chủ.',
  'Khách chỉ cần biết phía quầy đang có trục trặc, đâu cần đọc hết những gì nhân viên đang sửa.'],
  'Keep crash details in the server log', line(960,280,'Unexpected failure',m.do,69)+b(1,bt('file-text',420,520,205,m.nau)+line(420,725,'Traceback',m.nau)+mt(620,510,1270,510,'Debug enabled',m.do,{dy:-68,c:51})+bt('user',1500,520,205,m.do)+line(1500,725,'Caller',m.do))+b(2,md('a',line(960,888,'Debug off    ·    Log details on the server',m.luc,58))), 6);

them('dem', 'Chín lượt gõ', [
  'Làm sao biết đã thử đủ các tình huống trong bài thực hành?',
  'Trong kết quả mẫu có hai lần xung đột và ba lần dữ liệu sai, rồi hai lần không tìm thấy.',
  'Thêm một lần dùng sai cách gọi và một lần máy chủ gặp lỗi.',
  '{1}Cộng các cột được {a}chín lượt thử.',
  'Mỗi lần thử, mình xem cả tín hiệu lẫn nội dung để khỏi bỏ sót một tờ giấy viết sai.'],
  'Nine lab requests cover five error codes', cdung([['409',2,m.nau],['422',3,m.do],['404',2,m.lam],['405',1,TIM],['500',1,m.xam]],{y:690,h:360,c:50,cn:50})+b(1,md('a',line(960,876,'2 + 3 + 2 + 1 + 1 = 9',m.lam,70))), 7);

them('cty', 'Ai quyết định hoàn tiền', [
  'Trước khi nối hai chương trình, mình rủ nhóm làm đơn và nhóm hoàn tiền cùng xem hai tình huống.',
  '{1}Gặp xung đột thì bên cửa hàng cần {a}xem lại đơn, dù khách đang sốt ruột.',
  '{2}Ở tình huống khác, quầy xác nhận đã huỷ thì chương trình mới chuyển sang hoàn tiền.',
  'Hai bên cần thống nhất tín hiệu này vì thư viện đâu biết cửa hàng bán gì.'],
  'Agree on the signal before issuing refunds', tt([['Shop','store'],['API','server',m.nau],['Refund','coins',m.luc]],[[1,2,'Cancel'],[2,1,'409 · conflict',1,{tra:true,m:m.do}],['ghi',1,'Review parcel',1,{mk:'a'}],[1,2,'Another parcel',2],[2,1,'204 · cancelled',2,{tra:true}],[1,3,'Refund',2]]), 7);

them('pv', 'Phỏng vấn', [
  'Người phỏng vấn hỏi, “Em bắt mọi lỗi rồi trả một câu xin lỗi cho gọn được không?”',
  '{1}Với trường hợp dự liệu được, em {a}phát ngoại lệ kèm mã phù hợp để chương trình bên kia hiểu.',
  'Lỗi bất ngờ thì em để máy chủ báo lỗi và giữ chi tiết trong nhật ký.',
  '{2}Trả một lời xin lỗi như dữ liệu thường có thể lại bật đèn xanh, mà bên hoàn tiền thì đọc đèn.'],
  '“Why not catch every error and return a message?”', pvH('ban','Raise an HTTPException','“Return an error object”',{c:50}), 7);

them('bt', 'Thử đổi trạng thái', [
  'Giờ bạn thử viết đường đổi trạng thái đơn, rồi yêu cầu đưa một đơn đã giao về trạng thái chờ.',
  'Tiếp theo, bạn so một yêu cầu có trạng thái lạ với một yêu cầu có mã đơn không tồn tại.',
  'Cuối cùng, chạy đủ chín lượt trong lab, xem lời từ chối có cùng dạng và có lộ chi tiết bên trong không.',
  'Dấu chấm than nào xuất hiện cũng đáng để dừng lại đọc nhé.'],
  'Check each refusal from the caller’s side', viec('Run all nine lab requests',['Test a forbidden state change','Compare an unknown state and parcel','Check error format and private details'],'coder/viet'), 8);

them('tom', 'Đèn và giấy', [
  'Lần này quầy từ chối huỷ thì mình chỉ nhận ly trà thôi.',
  '{1}Mã trạng thái báo kết quả cho máy, {2}còn khi cần dừng để từ chối, mình phát ngoại lệ.',
  '{3}Mẩu giấy giải thích theo một dạng chung và {4}không chép lại dữ liệu khách gửi.',
  'Bên gọi dùng OpenAPI thế nào để sinh khai báo kiểu và phát hiện tên trường bị đổi?'],
  'Make the signal match the message', tom4([['bell','Status','Signal outcome',m.lam,m.nenLam],['ban','Raise','Stop on refusal',m.nau,m.nen],['file-text','One format','Explain why',m.luc,m.nenLuc],['lock','Privacy','Omit raw input',m.do,m.nenDo]],'coder/mung','Next: OpenAPI').replaceAll('font-size="38"','font-size="44"'), 8);
