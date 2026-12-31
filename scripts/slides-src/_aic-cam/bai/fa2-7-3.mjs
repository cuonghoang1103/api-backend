import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 7.3 — Hai đầu cầu và bộ đếm từ. Số lấy từ: goc/fa-7-3.vi.txt, mô hình giả và bốn lần thử lỗi.
export const meta={so:'7.3',slug:'07-03-stream-phan-hoi-llm',web:'fa-7-3-stream-llm',ten:'Stream phản hồi LLM qua FastAPI',en:'Streaming an LLM response through FastAPI',icon:'🎧',moc:'Dừng cả hai đầu',chuong:CH[7],sau:'7.4 · Nhận SSE từ frontend React',
 bar:[['headphones','Two lines'],['send','Relay'],['timer','First word'],['unplug','Disconnect'],['clock','Deadlines'],['repeat','Retry'],['shield','Budget'],['flag','Practice']],lienKet:[['LLM Apps','cuongthai.com/courses/llm-apps','dem']],
 hoi:['Đóng trang rồi còn tốn tiền được không?','Có, nếu phía nguồn vẫn tạo chữ.','Đo lại cả số mẩu đã sinh lẫn số kết nối còn mở ở nguồn.']};
const nhan=(x,y,t,mau=m.xam,c=56)=>T(x,y,t,{giua:true,m:mau,c});
const dem=(x,y,t,mau)=>hop(x-203,y-110,406,220,{n:m.toi,v:mau,r:30,day:8})+T(x,y,t,{m:'#ffffff',c:98,giua:true,mono:true});
const dayNoi=(x,y,mau)=>'<path d="M'+x+' '+y+' h70 q20 0 30 32 t30 32 h80 q20 0 30 -32 t30 -32 h70" stroke="'+mau+'" stroke-width="14" fill="none" stroke-linecap="round"/>';
const ro=s=>s.replaceAll('font-size="40"','font-size="44"').replaceAll('font-size="38"','font-size="44"');

them('on','Còn ai nghe không',[
 '“Bạn còn nghe được không?” Mình hỏi đến lần thứ ba mới phát hiện chiếc tai nghe bên khách đang nằm trên ghế.',
 'Ở đầu cầu bên kia, người bình luận vẫn nói say sưa, còn bộ đếm tính tiền theo lời cứ nhảy.',
 'Bạn làm phiên dịch đứng giữa thì phải báo dừng cho ai?',
 'Mình sẽ cùng bạn chuyển từng phần câu trả lời qua FastAPI. Khi khách đi, mình kiểm tra xem phía phát có dừng không.'],
 bia('Talking to\nan empty seat','Streaming an LLM response through FastAPI',bt('headphones',1450,340,228,m.nau)+nv('coder/lo',1450,945,420)));

them('hai','Hai đường riêng',[
 'Trước mặt người phiên dịch có hai đường riêng, một đường nghe lời bình, một đường nói cho khách.',
 '{1}Trong ứng dụng hỏi về đơn hàng, phía nói là mô hình ngôn ngữ lớn, gọi tắt là LLM.',
 '{2}Ở giữa, FastAPI vừa nhận chữ vừa chuyển tiếp cho người đang mở trang.',
 'Vì có tới {a}hai đường, thấy đèn phía khách tắt chưa đủ để kết luận phía mô hình đã ngừng làm việc.'],
 'The relay sits between two connections',nhan(960,295,'Interpreter',m.lam,60)+bt('headphones',960,510,235,m.lam)+b(1,bt('mic',275,495,196,m.nau)+nhan(275,730,'LLM',m.nau,68)+dayNoi(430,480,m.nau))+b(2,nhan(960,730,'FastAPI',m.lam,68)+bt('monitor',1645,495,196,m.luc)+dayNoi(1145,480,m.luc)+nhan(1645,730,'Reader',m.luc,68)+md('a',nhan(596,887,'Model side',m.nau,52)+nhan(1310,887,'Reader side',m.luc,52))), 1);

them('dem','Đồng hồ đếm lời',[
 'Để tập mà không tốn tiền, mình dùng một mô hình giả trả lời giống nhau mỗi lần hỏi.',
 '{1}Cứ một phần mười giây, mô hình trong lab lại nói thêm một từ và tăng bộ đếm.',
 '{2}Ở dịch vụ thật, đơn vị thường dùng để tính tiền là một mẩu chữ gọi là {a}token.',
 'Một từ có thể gồm nhiều mẩu, nên mình chỉ dùng cách đếm mỗi từ một lượt cho mô hình giả này.'],
 'The lab counts words as stand-ins for tokens',nhan(960,254,'Simulated model  ·  no charge',m.lam,58)+b(1,truc(290,604,1320,[[0,'Start'],[0.5,'0.1 s'],[1,'0.2 s']],{c:52})+dem(290,445,'0',m.nhat)+dem(950,445,'1',m.lam)+dem(1610,445,'2',m.lam))+b(2,banner(783,144,'coins','Real billing units can be parts of words',m.nau,{mk:'a'})), 1);

them('chung','Dùng lại máy liên lạc',[
 'Mỗi câu hỏi mới, mình cần mở một lượt nói chuyện riêng với mô hình.',
 'Nhưng nếu mỗi lần lại lắp một bộ máy liên lạc mới thì hỏi câu thứ hai cũng mất công như câu đầu.',
 '{1}Mình tạo sẵn một đối tượng gửi yêu cầu khi ứng dụng khởi động rồi {a}cho các lượt hỏi dùng chung.',
 '{2}Nhờ vậy ứng dụng có thể dùng lại kết nối sẵn có khi phù hợp, trong khi từng câu trả lời vẫn tách riêng.'],
 'Share the client across requests',ro(term(110,260,1160,520,'Application lifespan',m.lam,['@asynccontextmanager','async def lifespan(app: FastAPI):','    model.start()','    async with httpx2.AsyncClient(','        base_url=model.URL, timeout=30','    ) as client:',{b:1,s:'        yield {"client": «v#a:client»}'}]))+b(1,bt('server',1520,495,174,m.lam)+nhan(1520,655,'Shared client',m.lam,52))+b(2,bt('message-circle',1380,286,102,m.luc)+bt('message-circle',1660,286,102,m.luc)+nhan(960,880,'Separate responses can reuse connections',m.luc,52)), 2);

them('nhan','Nghe lúc còn đang nói',[
 'Có máy rồi mà phía mình cứ thu hết lời bình mới chịu phát lại thì khách vẫn ngồi chờ.',
 '{1}Khi gọi mô hình, mình chọn cách nhận dần để có thể đọc ngay lúc câu trả lời còn đang tới.',
 '{2}Với kiểu gọi thông thường trong ví dụ, thư viện đợi {a}đủ nội dung rồi mới trả về.',
 'Viết hàm sinh ở đầu ra cũng chẳng giúp thấy chữ sớm nếu đầu vào cứ gom hết như vậy.'],
 'The incoming response must stream too',(()=>{const S=sodo();return S.nut('m',345,408,'Model',{ic:'mic',w:437,h:235,c:60,m:m.nau})+S.nut('a',1575,408,'FastAPI',{ic:'server',w:437,h:235,c:60,m:m.lam})+b(1,S.day('m','a',{t:'client.stream',c:56,m:m.luc})+nhan(960,570,'Read as data arrives',m.luc,50))+b(2,nhan(400,780,'client.post',m.nau,58)+lo(610,715,660,124,8,8,m.nau)+md('a',nhan(1540,780,'Wait for all',m.do,54)))})(), 2);

them('dich','Đặt tên cho người nghe',[
 'Nhận được lời rồi, người phiên dịch còn phải nói theo cách khách hiểu.',
 '{1}Với mô hình giả, mình kiểm tra phản hồi có báo lỗi không rồi đọc những dòng mang dữ liệu.',
 '{2}Gặp phần có chữ, mình chuyển thành một sự kiện SSE báo có thêm chữ.',
 '{3}Đến phần tổng kết, mình gửi {a}tin hoàn tất kèm số mẩu đã dùng. Đổi mô hình thì trang vẫn nghe cùng tên sự kiện.'],
 'Translate model output into app events',ro(term(110,280,1180,550,'Model response',m.lam,['    async with ask as answer:',{b:1,s:'        «v:answer.raise_for_status()»'},'        async for line in (','            answer.aiter_lines()','        ):',{b:1,s:'            if line.startswith("data: "):'},'                …']))+b(2,nhan(1560,330,'event: word',m.lam,54)+nhan(1560,440,'data: "six "',m.lam,48))+b(3,md('a',nhan(1560,644,'event: done',m.luc,54))+nhan(1560,759,'data: {"tokens": 15}',m.luc,44)), 2);

them('doan1','Câu cuối tới lúc nào',[
 'Một bên đợi đủ câu mới trả, bên kia chuyển từng từ ngay khi mô hình giả gửi tới.',
 'Trong lab, bên chuyển từng từ xong sớm hơn, xong muộn hơn, hay cùng lúc theo đồng hồ đo?',
 'Dừng video và đoán nhé.|2.6',
 '{1}Đồng hồ ghi hai bên xong cùng lúc, vì chuyển sớm không khiến mô hình nói nhanh hơn.',
 'Khách có thể đọc dần trong lúc màn hình bên kia vẫn chưa hiện chữ nào.'],
 'Which version finishes first in the lab?',cau3(hoiH('timer'),460,['Streaming finishes first','Streaming finishes later','Same measured finish'],2,'tutor/nghi'), 3);

them('doc','Cùng về đích',[
 'Nhìn mốc cuối của hai lần đo, {1}cả hai đều mất hơn một giây rưỡi.',
 'Nhưng trong lúc bản gom hết còn chờ, {2}bản chuyển từng từ đã cho người dùng bắt đầu đọc từ khoảng một phần mười giây.',
 'Tới gần cuối mình còn thấy {a}chữ sáu hiện trước dấu chấm.',
 'Vậy khi thử giao diện, mình cần nhìn cả lúc bắt đầu có chữ lẫn lúc nhận tin hoàn tất.'],
 'Readers can start before the final punctuation',nhan(395,315,'Whole reply',m.nau)+nhan(385,570,'Live relay',m.lam)+truc(665,776,1015,[[0,'Start'],[1,'1.55 s']],{c:50})+b(1,mt(665,315,1680,315,'Wait for the full answer',m.nau,{dy:76,c:46})+bt('check',1740,315,90,m.luc)+bt('check',1740,570,90,m.luc))+b(2,mt(730,570,1680,570,'Read along',m.lam,{dy:76,c:48})+md('a',nhan(1500,490,'“six ” at 1.45 s',m.lam,48))+nhan(960,903,'First word around 0.1 s',m.luc,50)), 3);

them('roi','Đặt tai nghe xuống',[
 'Đang đọc đến đây mình mới phát hiện đã hỏi nhầm đơn, thế là mình đóng trang.',
 '{1}Trong lab, khi khách rời đi, bộ đếm phía mô hình chỉ mười từ trong cả hai lần thử.',
 '{2}Đợi thêm hai giây, bản bất đồng bộ vẫn đứng ở mười, còn bản thường đã nhảy tới {a}hai mươi chín.',
 'Khách đi rồi mà phần lời bình cho chiếc ghế trống còn dài hơn cả phần khách đã nghe.'],
 'Read the model meter again after the user leaves',nhan(960,280,'Words generated in the lab',m.lam)+b(1,nhan(745,399,'At disconnect',m.xam,48)+nhan(320,560,'Async',m.luc,60)+nhan(320,830,'Sync',m.nau,60)+dem(745,560,'10',m.lam)+dem(745,830,'10',m.lam))+b(2,nhan(1490,399,'2 s later',m.xam,48)+ten(998,560,1230,560,{m:m.luc})+ten(998,830,1230,830)+dem(1490,560,'10',m.luc)+md('a',dem(1490,830,'29',m.do))), 4);

them('thua','Phần không ai nghe',[
 'Mình thử tách riêng phần chẳng ai nghe ở bản thường nhé.',
 '{1}Lấy hai mươi chín từ ở lần xem sau trừ mười từ lúc khách vừa đi, còn {a}mười chín từ phát thêm.',
 '{2}Mà lúc xem lại, phía mô hình vẫn còn một kết nối mở, nên con số ấy có thể còn tăng.',
 'Đó là lý do mình đo cả số từ lẫn số đường còn mở, dù lần tập này miễn phí.'],
 'The sync run added 19 words after disconnect',nhan(960,280,'Lab  ·  29 words after the wait',m.xam)+phan(155,400,1610,180,[['10 before',10,m.lam],['19 extra',19,m.do,1,'a']],{c:60})+b(1,nhan(960,710,'29 − 10 = 19 words',m.do,74))+b(2,nhan(960,879,'1 connection still open',m.nau,54)), 4);

them('dong','Ngắt ngược về nguồn',[
 'Muốn dừng lời bình, tín hiệu phải đi ngược từ ghế người nghe về tận đầu cầu phát.',
 '{1}Trong bản bất đồng bộ của lab, khách ngắt kết nối thì hàm sinh nhận yêu cầu huỷ trong lúc chờ dữ liệu.',
 '{2}Khi rời phần quản lý kết nối với mô hình, ứng dụng đóng luôn lượt nhận đang mở.',
 '{3}Nhìn lại phía mô hình giả, mình thấy {a}không còn đường nào mở và bộ đếm đã đứng yên.'],
 'Cancellation needs to reach the model',tt([['Reader','monitor',m.nau],['FastAPI','server',m.lam],['Model','mic',m.luc]],[[1,2,'Disconnect',1,{m:m.do}],['ghi',2,'Cancel wait',1,{}],[2,3,'Close stream',2,{}],['ghi',3,'10 words, 0 open',3,{m:m.luc,mk:'a'}]],{c:48}), 4);

them('don','Trả đúng đường',[
 'Nhìn vào phần dọn dẹp của bản có xử lý lỗi, bạn thấy mình đóng cái gì không?',
 '{1}Mình yêu cầu {a}đóng chính nguồn đang cấp chữ cho câu hỏi này khi rời hàm sinh.',
 '{2}Còn bộ máy liên lạc dùng chung vẫn dành cho những lượt hỏi khác.',
 'Khách tháo tai nghe mà mình rút điện cả phòng phiên dịch thì những người còn lại sẽ có khá nhiều câu hỏi mới.'],
 'Close the current stream and keep the shared client',ro(term(130,280,1030,490,'Per response',m.lam,['    try:','        …','    «l:finally:»',{b:1,s:'        «v#a:await words.aclose()»'}]))+b(1,bt('unplug',1475,348,138,m.do)+nhan(1475,481,'This stream',m.do,54))+b(2,bt('server',1475,660,152,m.luc)+nhan(1475,818,'Shared client',m.luc,54)), 4);

them('gio','Ba lần nhìn đồng hồ',[
 'Đổi phía nhé, khách còn nghe mà đầu cầu phát cứ im thì mình chờ đến bao giờ?',
 '{1}Trong lab, mình dành hai giây để thiết lập kết nối.',
 '{2}Mỗi lần đọc, mình chờ dữ liệu tối đa một giây. Dữ liệu tới có thể chưa đủ một từ.',
 '{3}Và dù bên kia cứ đều đặn nói tiếp, mình vẫn có {a}hạn chung bốn giây cho việc lấy câu trả lời.'],
 'Three lab limits cover different waits',nhan(960,275,'Model request  ·  lab settings',m.xam)+b(1,dongho(370,570,186,1,'2 s',m.lam,{p:'Connect',cp:52}))+b(2,dongho(960,570,186,1,'1 s',m.nau,{p:'Read gap',cp:52}))+b(3,dongho(1550,570,186,1,'4 s',m.do,{p:'Total',cp:52,mk:'a'})), 5);

them('cho','Chỉ canh lúc chờ',[
 'Mốc bốn giây ấy mình tính một lần từ đầu, rồi dùng lại mỗi khi xin phần tiếp theo.',
 '{1}Mình chỉ cho phép đồng hồ ngắt việc đang làm khi hàm còn chờ nguồn trả chữ.',
 '{2}Khi có chữ, hàm sinh giao lại cho phần gửi rồi tạm nghỉ.',
 'Nếu để đồng hồ ngắt cả lúc ấy, mình có thể vô tình huỷ luôn {a}việc gửi đang diễn ra.'],
 'Apply the deadline while waiting for new data',truc(230,746,1450,[[0,'Start'],[1,'Deadline',m.do]],{c:50})+nhan(960,279,'One deadline for the entire reply',m.do,60)+b(1,phan(230,445,1450,163,[['Wait for text',1,m.lam],['',1,m.nhat],['Wait again',1,m.lam]],{c:52}))+b(2,hop(719,450,472,153,{n:m.nau,r:12})+nhan(955,526,'Yield',m.trang,60)+md('a',nhan(955,665,'Caller runs',m.nau,46))), 5);

them('loi','Nghe được năm từ',[
 'Cùng nghe được năm từ rồi dừng, liệu hai khách có gặp cùng một lỗi không?',
 '{1}Trong lab, một lần nguồn im quá lâu, lần kia đường truyền đứt giữa câu.',
 '{2}Mình đổi mỗi lỗi thành một lý do ngắn gọn rồi gửi trong tin thất bại để trang web có thể giải thích.',
 'Nhờ đó người đọc biết vì sao phải dừng, còn chi tiết kỹ thuật mình giữ trong nhật ký.'],
 'Five words can precede two different failures',ro(term(110,265,1120,560,'Error mapping',m.lam,['def reason(error: Exception) -> str:','    match error:','        …','        case httpx2.TimeoutException():',{b:2,s:'            return «v:"silent"»'},'        …','        case _:',{b:2,s:'            return «v:"cut_off"»'}]))+b(1,nhan(1520,360,'5 words',m.lam,60)+nhan(1520,645,'5 words',m.lam,60))+b(2,nhan(1520,472,'silent  ·  1.5 s',m.nau,50)+nhan(1520,757,'cut_off  ·  0.6 s',m.do,50)), 5);

them('doan2','Xin nói lại từ đầu',[
 'Màn hình khách đã hiện năm từ thì nguồn bị đứt, bạn xử lý thế nào?',
 'Tự gọi lại rồi nối thêm chữ, báo đứt để khách chọn thử lại, hay coi như đã xong?',
 'Dừng video và đoán nhé.|2.6',
 '{1}Mình báo đứt và cho khách chọn, vì lần trả lời mới có thể lặp lại đoạn đầu đã hiện.',
 'Người phiên dịch mà cứ tự đọc lại lời chào thì khách tưởng mình đang tập phát âm.'],
 'Five words are visible when the source cuts out',cau3(hoiH('repeat'),460,['Retry and append','Offer a retry','Mark it done'],1,'builder/ngac'), 6);

them('truoc','Chưa có từ nào',[
 'Còn nếu đầu cầu báo bận ngay từ đầu, khách chưa nghe được chữ nào cả.',
 '{1}Trong bài tập, mình đợi hai phần mười giây rồi thử lại một lần.',
 '{2}Nếu vẫn bận, mình báo thất bại để khách biết đường thử sau.',
 'Máy chủ dựa vào việc đã {a}gửi từ đầu tiên hay chưa, vì không biết lúc nào màn hình hiện chữ.'],
 'Has the relay sent the first word yet?',(()=>{const S=sodo();return S.nut('a',355,410,'Busy',{ic:'clock',w:410,h:210,c:60,m:m.nau})+b(1,S.nut('b',960,410,'Retry once',{ic:'repeat',w:465,h:210,c:56,m:m.lam})+S.day('a','b'))+b(2,S.nut('c',1565,410,'Still busy',{ic:'ban',w:460,h:210,c:56,m:m.do})+S.day('b','c')+nhan(1565,615,'Report failure',m.do,50)+banner(750,150,'eye','Text sent? Let the reader choose',m.luc,{mk:'a'}))})(), 6);

them('kexau','Ai trả tiền cho ghế trống',[
 'Bây giờ có người cố tình gửi cả nghìn câu hỏi, câu nào cũng đòi trả lời càng dài càng tốt.',
 '{1}Nếu mô hình vẫn nói sau khi khách đi thì kẻ xấu chẳng cần ngồi nghe mà mình vẫn có thể mất tiền.',
 '{2}Mình kiểm tra đăng nhập, giới hạn độ dài câu hỏi rồi đếm cả phần trả lời để dừng đúng mức.',
 '{3}Mỗi người còn có {a}hạn mức hằng ngày và chỉ được mở một hoặc hai luồng cùng lúc.'],
 'Limit both questions and generated output',bt('user',268,469,162,m.lam)+b(1,bt('mic',1648,469,162,m.do)+mt(420,469,1490,469,'1,000 long requests',m.do,{dy:-114,c:64}))+b(2,nhan(490,658,'Cap input length',m.lam)+nhan(1410,658,'Stop at output cap',m.nau))+b(3,banner(782,135,'shield','Per user: daily quota and concurrent streams',m.luc,{mk:'a',c:48})), 7);

them('cty','Kiểm tra trước khi mở',[
 'Ở Sao Mai Express, nếu phụ trách phần hỏi đáp, mình sẽ rủ nhóm vận hành thử lại cảnh chiếc ghế trống.',
 '{1}Một người đóng trang giữa câu, người kia xem bộ đếm phía nguồn còn tăng không và còn bao nhiêu kết nối mở.',
 '{2}Rồi nhóm phụ trách chi phí đặt thêm hạn mức ngày ở nhà cung cấp cùng {a}cảnh báo sớm.',
 'Có tiếng chuông lúc gần chạm hạn vẫn dễ nghe hơn tiếng hỏi ai dùng hết tiền rồi.'],
 'Check the provider side before launch',hang([['unplug','Leave mid-answer','Watch usage and open streams',m.lam],['bell','Provider budget','Set a daily cap and early alert',m.luc,'a']],{tu:1,c:56,cp:48}), 7);

them('pv','Phỏng vấn',[
 '“Em đã thấy trang ngừng hiện chữ, vậy đã đủ bằng chứng là mô hình dừng chưa?”',
 '{1}Chưa ạ, em sẽ kiểm tra {a}bộ đếm ở nguồn ngay lúc ngắt rồi xem lại sau một khoảng chờ.',
 'Em cũng xem kết nối cho lượt hỏi ấy còn mở không, vì nguồn im một lát vẫn có thể nói tiếp.',
 '{2}Nếu em chỉ đưa ảnh màn hình đứng yên thì em mới chứng minh được phía khách thôi.'],
 '“The screen stopped. Did the model stop?”',pvH('gauge','Check usage and open streams','“The screen is still”'), 8);

them('bt','Đổi vai với khách',[
 'Đến lượt bạn viết bộ chuyển tiếp cho mô hình giả rồi đổi vai làm khách.',
 'Trước hết thử một câu dài với giới hạn ba từ, xem tin cuối báo lý do dừng thế nào.',
 'Tiếp theo, so lần nguồn chỉ bận lúc đầu với lần cứ bận mãi, đếm số tin kết thúc.',
 'Cuối cùng bạn ngắt sau từ đầu tiên rồi nhìn bộ đếm kết nối để tự chấm phần dọn dẹp.'],
 'Exercise the relay from both ends',viec('Use the simulated model',['Limit a long reply to three words','Compare busy once with always busy','Leave early and count open streams'],'coder/viet'), 8);

them('tom','Khép hai đường',[
 '{1}Người phiên dịch nhận tới đâu chuyển tới đó, dùng tên sự kiện mà trang web hiểu.',
 '{2}Khách rời ghế thì mình kiểm tra tận đầu phát, còn {3}nguồn chậm thì mình canh lúc nối, lúc im và hạn chung.',
 '{4}Đã gửi chữ mà bị đứt thì để khách quyết định có nghe lại không.',
 'Trình duyệt đã nhận từng tin rồi. Làm sao để React nối chữ vào câu và dừng khi người đọc bấm huỷ?'],
 'Keep both ends of the conversation in view',ro(tom4([['send','Relay','App events',m.lam,m.nenLam],['gauge','Meter','Check the source',m.luc,m.nenLuc],['clock','Limits','Connect, read, total',m.nau,m.nenCam],['repeat','Retry','Let users choose',m.do,m.nenDo]],'coder/mung','Next: React')), 8);
