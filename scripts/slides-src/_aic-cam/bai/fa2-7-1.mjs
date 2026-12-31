import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 7.1 — Dịch theo cụm. Số lấy từ: goc/fa-7-1.vi.txt, đo xuất đơn và ngắt luồng.
export const meta={so:'7.1',slug:'07-01-streamingresponse-can-ban',web:'fa-7-1-streamingresponse',ten:'StreamingResponse căn bản',en:'StreamingResponse basics',icon:'🎙️',moc:'Gửi từng phần',chuong:CH[7],sau:'7.2 · Định dạng dữ liệu SSE',
 bar:[['mic','Live speech'],['file-text','Export'],['timer','Timing'],['pause','Slow reader'],['flag','Finish'],['unplug','Cleanup'],['shield','Limits'],['pencil','Practice']],lienKet:[['Python','cuongthai.com/courses/python','sinh']],
 hoi:['Tải bắt đầu ngay thì cũng xong sớm à?','Chưa biết, còn tuỳ kích thước mỗi mẩu.','Đo riêng lúc nhận byte đầu và lúc nhận đủ.']};
const chu=(x,y,t,mau=m.xam,c=58)=>T(x,y,t,{c,m:mau,giua:true});
const song=(x,y,mau)=>[28,58,106,68,130,82,40,64,28].map((h,i)=>hop(x+i*22,y-h/2,13,h,{r:6,n:mau})).join('');
const phong=s=>s.replaceAll('font-size="40"','font-size="44"').replaceAll('font-size="38"','font-size="44"');

them('on','Vỗ tay muộn',[
 '“Cảm ơn các bạn đã đến” vừa vang lên trong tai nghe của mình thì diễn giả đã xuống tận hàng ghế cuối.',
 'Người phiên dịch đợi nghe hết bài mới bật mic, nên mình vừa nghe lời chào vừa vỗ tay tạm biệt.',
 'Kế toán ở Sao Mai Express cũng đang đợi như vậy khi tải danh sách đơn hàng.',
 'Mình sẽ dùng FastAPI để gửi phần đầu sớm mà vẫn chuyển hết tệp trong thời gian hợp lý.'],
 bia('A very late\nhello','StreamingResponse basics',song(1340,340,m.cam)+nv('translator/ngac',1440,940,425)));

them('cum','Chọn chỗ ngắt',[
 'Mời bạn vào buồng dịch với mình, thử nghe câu mời cả hội trường đứng lên chụp ảnh.',
 '{1}Đợi hết bài mới dịch thì trong ảnh chỉ còn mỗi người cầm mic.',
 '{2}Nhưng cứ mỗi từ lại bật rồi tắt mic, mình bận bấm nút hơn cả dịch.',
 '{3}Thử nói liền {a}một cụm đủ nghĩa rồi lấy hơi, người nghe đã kịp đứng lên trong lúc mình nghe tiếp.'],
 'A phrase gives listeners time to act',bt('mic',240,560,200,m.lam)+bt('headphones',1680,560,200,m.luc)+truc(420,780,1060,[[0,'Start'],[1,'End']],{c:48})+
 b(1,chu(780,295,'Wait for the whole talk',m.do,50)+song(1290,295,m.do))+
 b(2,Array.from({length:13},(_,i)=>bt('mic',447+i*82,485,58,m.cam)).join(''))+
 b(3,md('a',song(430,665,m.luc))+song(850,665,m.luc)+song(1270,665,m.luc)), 1);

them('gui','Một lần hỏi',[
 'Giờ thay bài nói bằng danh sách một trăm nghìn đơn mà kế toán muốn tải.',
 'Máy chủ có thể {1}gửi phần đầu trong lúc những dòng cuối còn chưa được tạo ra.',
 'Cách trả lời dần như thế gọi là truyền theo luồng.',
 '{2}Trong FastAPI, mình chọn kiểu phản hồi {a}StreamingResponse để chuyển tiếp từng phần qua cùng một lần trả lời.',
 'Kế toán chỉ bấm tải một lần, chứ bấm mỗi dòng một lần thì mình ngại nhờ lắm.'],
 'One request can start a long download',(()=>{const S=sodo();return S.nut('s',365,475,'FastAPI',{w:480,h:250,ic:'server',c:64})+S.nut('r',1555,475,'Accounts',{w:480,h:250,ic:'monitor',c:62})+b(1,S.day('s','r',{t:'First rows',c:50,m:m.luc})+chu(365,765,'More to come',m.lam,50))+b(2,md('a',chu(1260,765,'StreamingResponse',m.luc,68)))})(), 1);

them('sinh','Đưa ra rồi nghỉ',[
 'Vậy ai chuẩn bị phần đầu để gửi đi khi chưa có cả tệp?',
 'Mình viết một hàm biết tạm dừng và nhớ đang làm tới đâu, gọi là hàm sinh.',
 '{1}Trong ví dụ này, hàm sinh đưa ra tên các cột trước nhờ từ khoá {a}yield.',
 '{2}Khi được hỏi tiếp, hàm mới đi vào vòng lặp tạo từng dòng đơn hàng, giống người phiên dịch vừa lấy hơi xong.'],
 'The generator can pause after the header',phong(term(115,240,1310,410,'Python',m.lam,['def lines() -> Iterator[str]:',{b:1,s:'    «v#a:yield» "code,sender,depot,status,cod\\n"'},{b:2,s:'    for n in range(100_000):  # orders'},'        …']))+b(1,bt('pause',1630,440,172,m.cam))+b(2,banner(748,155,'file-text','Column names first, then 100,000 orders',m.luc)), 2);

them('doan1','Nghe từ đầu',[
 'Cùng một tệp, bạn đoán cách nào tải xong muộn nhất trên máy thử?',
 'Gom hết rồi gửi, gửi từng dòng, hay gom từng nghìn dòng một?',
 'Dừng video và đoán nhé.|2.6',
 '{1}Gửi từng dòng về đích muộn nhất, dù mình cũng từng chọn cách gom hết vì phải đợi lâu mới thấy chữ.',
 'Hoá ra lúc thấy chữ đầu tiên và lúc nhận đủ tệp là hai mốc khác nhau.'],
 'Which download finishes last in the lab?',cau3(hoiH('timer'),460,['The whole file','One row at a time','Groups of 1,000'],1,'buddy/nghi'), 2);

them('dau','Mốc bắt đầu',[
 'Ở máy tải, mình bấm giờ từ lúc gửi yêu cầu đến lúc nhận được chút dữ liệu đầu tiên của tệp.',
 '{1}Bản gom hết bắt mình chờ gần ba phần mười giây trong lab.',
 '{2}Hai bản truyền dần đều hiện {a}không giây trên đồng hồ chỉ ghi đến hai chữ số sau dấu phẩy.',
 'Đường truyền vẫn mất thời gian đấy, có điều đồng hồ này không cho mình thấy rõ khoảng ngắn ấy.'],
 'Both streaming times to first byte round to zero',chu(960,285,'Lab  ·  time to first byte',m.lam,60)+b(1,bt('timer',435,530,208,m.cam)+chu(435,735,'Whole file',m.nau)+chu(435,860,'0.29 s',m.nau,80))+b(2,bt('timer',1350,530,208,m.luc)+chu(1350,735,'Single rows or batches',m.luc)+md('a',chu(1350,860,'0.00 s',m.luc,80))), 3);

them('goi','Bớt lần bật mic',[
 'Gửi từng dòng thì giống như cứ nói một từ lại phải bật mic một lần.',
 '{1}Với hàm sinh viết kiểu thông thường trong lab, máy phải chuyển việc sang luồng phụ rồi quay về mỗi lần lấy thêm.',
 'Lặp lại chừng một trăm nghìn lần thì riêng việc chuyển qua chuyển lại đã tốn công.',
 '{2}Mình gom {a}một nghìn dòng rồi nối thành một mẩu, để mỗi lần chuyển việc mang được nhiều dữ liệu hơn.'],
 'Batching cuts the number of handoffs',phong(term(115,220,1230,305,'One row',m.nau,['def bricks():',{b:1,s:'    «c:yield from lines()»'}])+term(115,590,1230,330,'One batch',m.luc,['def pallets():',{b:2,s:'    for pack in batched(lines(), «v#a:1000»):'},{b:2,s:'        «x:yield "".join(pack)»'}]))+b(1,bt('repeat',1580,346,130,m.nau)+chu(1580,470,'Per row',m.nau,48))+b(2,bt('layers',1580,725,140,m.luc)+chu(1580,864,'Per batch',m.luc,48)), 3);

them('cuoi','Tính thời gian bớt được',[
 'Giờ mình đo thời gian nhận đủ cùng một tệp ba phẩy năm megabyte nhé.',
 'Trong lab, {1}gửi từng dòng mất hơn mười bốn giây, còn {2}gửi theo nhóm chỉ mất khoảng ba phần mười giây.',
 '{3}Lấy thời gian đầu trừ thời gian sau, kế toán đỡ chờ {a}gần mười bốn giây.',
 'Bản gom hết cũng xong rất nhanh, vậy lý do gì khiến mình vẫn thích chia nhóm?'],
 'The same 3.5 MB arrives much sooner in batches',chu(960,275,'Lab  ·  time to last byte',m.lam)+bieudo([['Per row',14.04,'14.04 s',m.do],['Per batch',0.31,'0.31 s',m.luc]],{y:360,cao:380,c:56,w:885})+b(3,md('a',chu(960,851,'14.04 s − 0.31 s = 13.73 s saved',m.luc,72))), 3);

them('nho','Chỗ để bản dịch',[
 'Bạn nhìn sang bộ nhớ mà máy thử theo dõi trong lúc xuất tệp nhé.',
 '{1}Gom hết thì các dòng rời và bản nối có lúc cùng chiếm chỗ, mức cao nhất lên gần mười bảy megabyte.',
 '{2}Gửi từng dòng chỉ quanh năm megabyte, mà {3}gom theo nhóm cũng {a}chỉ nhỉnh hơn một chút.',
 'Nếu chỉ tra một đơn nhỏ, mình trả gọn một lần cho dễ xử lý lỗi.'],
 'Batches keep peak memory close to single rows',cdung([['Whole file',16.8,m.nau],['Per row',5,m.lam],['Per batch',5.2,m.luc,'a']],{tu:1,y:825,h:480,c:54,cn:60,sf:v=>v.toFixed(1)+' MB'}), 3);

them('cham','Khi tai nghe rè',[
 'Nếu tai nghe rè, bạn giơ tay xin mình chậm lại, mình sẽ ngừng nói một chút.',
 '{1}Máy tải chậm thì dữ liệu đang chờ gửi có thể dần lấp đầy chỗ trống.',
 '{2}Khi việc gửi phải chờ, máy chủ cũng {a}chưa hỏi hàm sinh lấy mẩu kế tiếp.',
 'Đó là áp lực ngược, nên mình chẳng cần bắt kế toán bấm xác nhận sau từng dòng.'],
 'A full buffer can slow the producer',(()=>{const S=sodo();return S.nut('g',360,400,'Generator',{w:470,h:230,ic:'file-text',c:56})+S.nut('r',1560,400,'Slow reader',{w:490,h:230,ic:'headphones',c:55})+b(1,S.day('g','r',{t:'Sending',c:48})+muc(865,680,875,'Send buffer',1,'Full',{c:54,m:m.do}))+b(2,bt('pause',360,662,125,m.nau)+md('a',chu(360,825,'Wait to resume',m.nau,54)))})(), 4);

them('doan2','Kịp đổi câu chào không',[
 'Bạn đặt đoạn kiểm tra bưu cục ngay đầu thân hàm sinh, trước chỗ đưa ra dòng đầu.',
 'Nếu bưu cục không có thật, máy thử nhận báo không tìm thấy, báo thành công rồi đứt, hay chẳng nhận gì?',
 'Dừng video và đoán nhé.|2.6',
 '{1}Máy thử nhận báo thành công rồi đứt. Máy chủ đã gửi mã trạng thái trước khi chạy thân hàm sinh.',
 'Chưa gửi dòng đơn nào vẫn có thể là quá muộn.'],
 'An unknown depot is checked inside the generator',cau3(hoiH('map-pin'),460,['404 Not Found','200, then a cut','No response at all'],1,'reviewer/ngac'), 5);

them('som','Hỏi trước khi bật mic',[
 'Lỡ chào nhầm hội trường rồi thì tắt mic cũng chẳng thu lại được lời chào.',
 'Muốn đổi lời báo đầu tiên, tức mã trạng thái, mình phải {1}kiểm tra trước khi phản hồi bắt đầu.',
 'Mình giao việc ấy cho một hàm mà FastAPI gọi trước khi vào phần xử lý chính.',
 '{2}Nhờ vậy, với bưu cục không tồn tại trong lab, máy tải nhận đúng lỗi {a}không tìm thấy.'],
 'Check the depot before starting the response',phong(term(115,260,1210,530,'Dependency',m.lam,['def known(depot: str) -> str:',{b:1,s:'    if depot not in DEPOTS:'},{b:1,s:'        raise HTTPException('},{b:1,s:'            404, "no such depot")'},'    return depot']))+b(2,bt('map-pin',1580,382,150,m.do)+md('a',chu(1580,563,'404',m.do,92))+chu(1580,702,'no such depot',m.do,56)), 5);

them('het','Câu chào cuối',[
 'Qua được bước kiểm tra rồi, đang đọc dở mà mic tắt thì sao?',
 '{1}Trong lab, máy báo thành công, gửi được hai dòng đơn rồi đường truyền đứt.',
 'Người chỉ đếm dòng nhận được rất dễ tin rằng bưu cục có đúng hai đơn.',
 '{2}Hai bên hẹn một lời chào cuối, tức {a}dòng xác nhận hoàn tất. Thiếu dòng ấy thì chưa thể coi là xong.'],
 'A success status can precede a broken download',tt([['Server','server',m.lam],['Client','monitor',m.nau]],[[1,2,'200 OK',1,{}],[1,2,'parcel 0',1,{}],[1,2,'parcel 1',1,{}],[1,2,'# complete',2,{rot:true,m:m.do,mk:'a'}]],{c:52}), 5);

them('don','Người nghe tháo tai nghe',[
 'Lần này người nghe chủ động tháo tai nghe giữa buổi, vậy ai tắt mic?',
 'Máy thử lần lượt ngắt giữa chừng ở cả hai bản rồi {1}đợi thêm một giây mới xem nhật ký.',
 '{2}Chỉ bản biết nhường việc trong lúc chờ, tức bản bất đồng bộ, ghi nhận {a}đã dọn sau năm lượt.',
 'Bản thường chưa ghi gì, nên mình chưa biết khi nào hàm sinh ấy dọn xong.'],
 'Only one cleanup appears by the lab check',truc(270,515,1380,[[0,'Start'],[0.43,'Disconnect',m.do],[1,'Read log']],{c:48})+bt('unplug',863,340,146,m.do)+b(1,chu(1320,375,'Wait 1 s',m.nau))+b(2,banner(730,158,'check','async def: cleaned up after 5',m.luc,{mk:'a',c:60})), 6);

them('tra','Chừa chỗ để dừng',[
 'Muốn trả kết nối sớm, mình viết hàm sinh bất đồng bộ cho những luồng kéo dài.',
 '{1}Trong lúc chờ mà không chặn việc khác, hàm có cơ hội nhận yêu cầu huỷ.',
 '{2}Mình đặt việc trả tài nguyên vào phần dọn dẹp khi rời hàm, gọi là {a}finally.',
 'Còn kết nối đọc đơn thì dùng tới đâu mượn tới đó, đọc xong phần nào trả ngay phần ấy.'],
 'Give cancellation a chance to run cleanup',phong(term(115,225,1200,700,'Async generator',m.lam,['async def with_async():','    n = 0','    try:','        while True:','            …',{b:1,s:'            «l:await asyncio.sleep(0.2)»'},{b:2,s:'    «v#a:finally:»'},{b:2,s:'        …'}]))+b(1,bt('pause',1570,360,120,m.cam)+chu(1570,478,'Can stop',m.nau,50))+b(2,bt('unplug',1570,684,155,m.luc)+chu(1570,837,'Release',m.luc,54)), 6);

them('kexau','Cố tình nghe chậm',[
 'Nhưng nếu người nghe cứ giơ tay xin chậm lại mà chẳng chịu rời đi thì sao?',
 '{1}Kẻ xấu có thể mở hai trăm lượt xuất rồi mỗi giây chỉ đọc một byte trên mỗi luồng.',
 'Máy chủ phải giữ chỗ cho những lượt còn dang dở ấy.',
 '{2}Mình kiểm tra đăng nhập trước khi gửi, giới hạn {a}số luồng đồng thời mỗi người và đặt hạn cho cả lượt xuất.'],
 'Slow readers can tie up many exports',chu(960,266,'One account',m.do)+b(1,luoi(165,365,540,[[100,m.do]])+luoi(730,365,540,[[100,m.do]])+chu(1550,425,'200 streams',m.do,53)+chu(1550,528,'1 B/s each',m.nau,52))+b(2,bt('shield',1550,686,132,m.luc)+md('a',chu(1550,825,'Limit per user',m.luc,52))+chu(1550,903,'Set a deadline',m.luc,46)), 7);

them('cty','Bản đã thu xong',[
 'Ở Sao Mai Express, mình sẽ hỏi kế toán xem bản xuất đã có sẵn hay vẫn đang tạo.',
 '{1}Nếu còn đang tạo và cần tải ngay, đội phát triển có thể gửi từng nhóm dòng.',
 '{2}Nếu đã có trọn tệp, nhóm gửi {a}đường dẫn để tải và nhờ máy chủ phía trước lo chuyển tệp.',
 'Cũng như đã có bản thu rồi thì mình cho người phiên dịch nghỉ uống nước thôi.'],
 'An existing file can be served by link',duocMat(['Send batches','Check the end'],[['Share a link','a'],'Serve the file'],{h1:'Still generating',h2:'Already saved',ic1:'mic',ic2:'file-text',c:52}).replaceAll(m.do,m.lam).replaceAll(m.nenDo,m.nenLam), 7);

them('pv','Phỏng vấn',[
 '“Tệp tải về thiếu mất mấy dòng cuối nhưng máy báo thành công, em giải thích thế nào?”',
 '{1}Em sẽ xem {a}dòng xác nhận cuối tệp vì mã thành công đã gửi từ trước khi tạo dòng đầu tiên.',
 'Nếu thiếu dấu kết, em sẽ báo tải chưa đủ và xem nhật ký máy chủ.',
 '{2}Còn nếu em bảo cứ đổi mã lỗi lúc đang gửi dở thì em vừa đòi rút lại lời đã phát qua mic.'],
 '“Why is the file short after a 200?”',pvH('file-text','Check the final marker','“Change the status halfway”'), 8);

them('bt','Tự xuất đơn',[
 'Đến lượt bạn làm bản xuất để kế toán mở bằng bảng tính.',
 'Trước tiên, thử một ghi chú có dấu phẩy và một ô trông như phép tính, xem dữ liệu còn nguyên và an toàn không.',
 'Rồi bạn đếm xem có bao nhiêu mẩu ngắn hơn kích thước yêu cầu.',
 'Cuối cùng, bạn cho nguồn dữ liệu gặp lỗi rồi xem dòng cuối ghi gì.', 'Thử thêm một lần ngắt sớm và xem nguồn có đóng ở cả hai lần không.'],
 'Test the export from both ends',viec('CSV export lab',['Try commas and formula-like text','Count short chunks','Break the source, then cancel a run'],'coder/viet'), 8);

them('tom','Nghe đến đâu',[
 '{1}Trở lại buồng dịch, nói theo cụm giúp người nghe bắt đầu sớm mà mình đỡ bật tắt mic.',
 '{2}Trước khi chào, mình kiểm tra đã vào đúng hội trường, cũng như kiểm tra quyền trước khi gửi.',
 '{3}Bên nhận chờ lời xác nhận cuối, còn {4}bên gửi nhớ dọn khi người nghe rời đi.',
 'Nhưng nếu một câu bị cắt giữa hai mẩu, làm sao trình duyệt biết đâu mới là hết một bản tin?'],
 'From the first phrase to the last',phong(tom4([['mic','Batch','Send in groups',m.lam,m.nenLam],['shield','Validate','Before sending',m.nau,m.nenCam],['flag','Finish','Check the end',m.luc,m.nenLuc],['unplug','Clean up','On cancellation',m.do,m.nenDo]],'coder/mung','Next: SSE')), 8);
