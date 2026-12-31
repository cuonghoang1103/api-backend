import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 1.6 — Ai đang canh ấm nước? Số lấy từ: goc/fa-1-6.vi.txt, hai phép đo và bài thực hành.
export const meta={so:'1.6',slug:'01-06-def-hay-async',web:'fa-1-6-def-hay-async',ten:'def hay async def: một dòng sai, một trăm người phải chờ',en:'def or async def: one wrong line, a hundred people waiting',icon:'⏱',moc:'Chờ',sau:'1.7 · Lab 1, trang tra đơn của Sao Mai Express',chuong:CH[1],
 bar:[['coffee','Kettle'],['timer','Blocking'],['bell','Yield'],['users','Threads'],['activity','Health'],['cpu','Compute'],['shield','Limits'],['flag','Lab']],
 lienKet:[['Python','cuongthai.com/courses/python','nhuong']],hoi:['Vì sao hàm bất đồng bộ có thể làm chậm đường kiểm tra sức khoẻ?', 'Một lời gọi chặn giữ vòng lặp, khiến yêu cầu khác trên cùng vòng lặp phải chờ.', 'Thử nhiều yêu cầu cùng lúc và đo lần hỏi sức khoẻ lâu nhất.']};
const say=(x,y,t,color=m.xam,c=58)=>T(x,y,t,{c,m:color,giua:true});
const kettle=(x,y,color)=>'<g transform="translate('+x+' '+y+')" data-hinh="1"><path d="M74 -45 C215 -110 198 85 78 63 M-90 45 L-175 -70 L-130 -70 L-70 -28" stroke="'+color+'" fill="none" stroke-width="16" stroke-linejoin="round"/><path d="M-67 -66 Q-126 25 -95 94 H95 Q126 25 67 -66 Z M-80 -66 H80 M0 -66 V-93" stroke="'+color+'" fill="#fff7ef" stroke-width="14" stroke-linecap="round"/><path d="M-48 -115 q-28 -24 0 -53 M40 -115 q-28 -24 0 -53" stroke="'+color+'" stroke-width="10" fill="none" stroke-linecap="round"/></g>';
them('on','Còn đá không',[
'Người pha vừa bật ấm nước thì mình hỏi quán còn đá không.',
'Mình thấy cả thùng đá, bạn ấy cũng thấy, vậy mà nước sôi rồi mình mới nghe câu trả lời.',
'Hoá ra bạn ấy có thói quen đứng canh cái ấm, cứ như nước thấy có người nhìn thì sôi nhanh hơn.',
'Mình sẽ chỉ bạn cách chọn kiểu hàm để một việc phải chờ không giữ chân cả trăm người.'],
bia('Still waiting\nfor ice?', 'Choosing def or async def',kettle(1460,376,m.nau)+nv('buddy/lo',1460,950,415)));
them('vong','Một người đổi việc',[
'Ở khu pha chế chỉ có một người, nhưng đâu cần pha xong trà mới trả lời mình.',
'{1}Người pha bật ấm, {2}tranh thủ xem đá, rồi {3}nghe ấm reo mới quay lại pha trà.',
'Trong chương trình cũng có một nơi luân phiên cho những việc đã sẵn sàng chạy tiếp, gọi là {a}vòng lặp sự kiện.',
'Nhiều việc cùng làm dở vẫn được, miễn là đến lúc chờ, người pha chịu rời cái ấm.'],
'One person can keep several jobs moving',
truc(190,697,1530,[[.13,'Start kettle'],[.5,'Check ice'],[.87,'Make tea']],{c:52})+b(1,kettle(390,445,m.nau))+b(2,bt('snowflake',955,427,210,m.lam))+b(3,bt('bell',1440,430,135,m.cam)+bt('coffee',1640,430,140,m.luc)+md('a',say(960,888,'Event loop · resume ready tasks',m.lam))), 1);
them('thu','Thử từng người',[
'Mình thử thay thời gian đun nước bằng một khoảng chờ ngắn trong chương trình.',
'{1}Khi đo riêng từng yêu cầu trong lab, cách đầu mất một phần mười giây.',
'{2}Cách thứ hai lâu hơn chút ít, {3}còn cách thứ ba lại mất {a}một phần mười giây.',
'Bấm thử từng lần như thế, mình dễ kết luận cách nào cũng được, y như ghé quán lúc chỉ có mỗi mình.'],
'One request hides the difference',
say(960,283,'Lab · one request at a time',m.nau)+bieudo([['/wrong',.1,'0.10 s',m.do],['/plain',.12,'0.12 s',m.lam],['/awaited',.1,'0.10 s',m.luc,'a']],{y:370,cao:550,c:56}), 1);
them('chan','Đứng canh',[
'Nhìn kỹ cách đầu nhé, mình khai đây là hàm có thể tạm dừng để nhường lượt, bằng hai chữ async def.',
'{1}Vì vậy FastAPI cho hàm chạy ngay trên vòng lặp.',
'{2}Nhưng dòng chờ bên trong lại {a}giữ luôn vòng lặp suốt một phần mười giây.',
'Đó là lời gọi chặn. Kể cả gọi hàm thường từ đây, mình vẫn chặn vòng lặp nếu hàm ấy đứng chờ.'],
'A blocking sleep keeps the loop busy',
term(110,245,870,436,'Directly on the loop',m.do,['@app.get("/wrong")','async def wrong():',{b:2,s:'    «d#a:time.sleep(0.1)»'}])+b(1,bt('refresh-cw',1410,426,216,m.lam)+say(1410,633,'Event loop',m.lam))+b(2,phan(145,768,1630,135,[['Blocked for 0.1 s',1,m.do]])), 2);
them('doan1','Cho cả trăm người vào',[
'Giờ một trăm yêu cầu cùng tới trên một vòng lặp, mỗi lượt giữ người pha một phần mười giây.',
'Riêng thời gian đứng chờ cộng lại trên vòng lặp gần một phần mười giây, ba phần mười giây hay mười giây?',
'Dừng video và đoán nhé.|2.6',
'{1}Khoảng mười giây, vì các yêu cầu đến cùng lúc mà vẫn phải chờ lần lượt.',
'Muốn đợi chung một khoảng thì từng việc phải chịu nhường chỗ đã.'],
'How much loop time do 100 blocking sleeps take?',cau3(hoiH('timer'),460,['About 0.1 s','About 0.3 s','About 10 s'],2,'researcher/nghi'), 2);
them('nhan','Cộng từng lần đứng im',[
'Mỗi chấm đỏ là một lượt mà người pha phải đứng yên, mình gom mỗi hàng mười lượt cho dễ đếm.',
'{1}Mười lần một phần mười giây là một giây. {2}Mười hàng như vậy là mười giây riêng cho phần chờ.',
'{3}Tính cả lượt gửi và nhận, trong lab máy đo được {a}gần mười một giây.',
'Tất cả đều báo thành công, nhưng người cuối hàng đã phải đợi qua cả trăm lần canh ấm.'],
'The waits add up before any overhead',
luoi(135,254,640,[[10,m.do]])+b(1,say(1280,330,'10 × 0.1 s = 1 s',m.nau,72))+b(2,luoi(135,254,640,[[100,m.do]])+say(1280,559,'10 × 1 s = 10 s',m.do,72))+b(3,md('a',say(1280,798,'Lab total   10.85 s',m.lam,70))), 2);
them('nhuong','Để ấm gọi mình',[
'Bây giờ mình dùng loại ấm có chuông, để người pha rảnh tay trong lúc nước nóng dần.',
'{1}Dòng này nhờ bộ hẹn giờ báo lại sau một phần mười giây, còn việc đang pha tạm dừng ở chữ {a}await.',
'{2}Vòng lặp được làm việc khác trong lúc đợi, nên nhiều khoảng chờ có thể diễn ra cùng lúc.',
'Ấm vẫn mất từng ấy thời gian để sôi, chỉ có mình được trả lời sớm hơn.'],
'Awaiting the timer frees the loop',
term(105,222,1120,410,'A timer that yields',m.luc,['@app.get("/awaited")','async def awaited():',{b:1,s:'    «x#a:await» asyncio.sleep(0.1)'}])+bt('bell',1510,400,185,m.cam)+say(1510,570,'0.1 s',m.nau)+b(2,[0,1,2].map(i=>say(255,705+i*97,'Wait '+(i+1),m.lam,48)+hop(448+95*i,671+97*i,1125,68,{n:[m.lam,m.luc,m.cam][i]})).join('')), 3);
them('plain','Nhờ người phụ',[
'Thế còn chiếc ấm cũ chẳng có chuông, phải có người đứng canh suốt thì sao?',
'{1}Lần này chính hàm xử lý đường được khai bằng def thường nên FastAPI giao việc cho một người phụ.',
'Trong chương trình, mỗi người phụ như vậy là {a}một luồng.',
'{2}Dòng chờ vẫn giữ chân luồng ấy, còn người pha chính đã có thể quay sang trả lời câu hỏi về đá.'],
'A plain route waits on a worker thread',
term(110,245,820,470,'Same blocking call',m.lam,['@app.get("/plain")',{b:1,s:'def plain():'},{b:2,s:'    time.sleep(0.1)'}])+(()=>{const S=sodo();return S.nut('loop',1380,360,'Loop',{w:488,h:190,c:62,ic:'refresh-cw',m:m.luc})+b(1,S.nut('th',1380,780,'Thread',{w:488,h:210,c:62,loai:'worker',mk:'a'})+S.day('loop','th'))+b(2,say(520,855,'Thread waits 0.1 s',m.nau))})(), 3);
them('bonmuoi','Khi hết người phụ',[
'Nhờ được người phụ thì tốt, nhưng khu pha chế có giới hạn, chứ đâu phải gọi là có thêm người.',
'{1}Ở cấu hình mặc định trong lab, nhóm luồng nhận cùng lúc tối đa bốn mươi việc loại này.',
'{2}Nếu cả bốn mươi chỗ đều bận, yêu cầu {a}thứ bốn mươi mốt phải đợi một chỗ trống.',
'Người pha chính vẫn rảnh để nghe mình hỏi, chỉ là chưa tìm ra ai nhận canh thêm ấm.'],
'Job 41 waits for a free slot',
say(960,296,'Default thread capacity in this lab',m.lam)+b(1,lo(115,399,1110,439,40,40,m.lam,{cot:10})+say(665,911,'40 busy slots',m.lam,50))+b(2,bt('hourglass',1540,515,160,m.nau)+md('a',say(1540,711,'Job 41',m.do,72))+say(1540,823,'Waiting',m.nau)), 4);
them('dot','Ba đợt chờ',[
'Với một trăm việc dài như nhau và đủ bốn mươi chỗ trống ban đầu, mình tính nhẩm thế này.',
'{1}Đợt đầu nhận bốn mươi, {2}đợt sau thêm bốn mươi, {3}còn hai mươi việc ở đợt cuối.',
'{4}Ba đợt nhân một phần mười giây là khoảng {a}ba phần mười giây chờ.',
'Đây là cách ước lượng, chỗ nào trống sớm thì nhận việc tiếp, chẳng cần đợi cả đợt cùng xong.'],
'100 waits take roughly three rounds',
say(960,298,'100 jobs · 40 slots available',m.lam)+phan(125,433,1670,180,[['40 jobs',40,m.lam,1],['40 jobs',40,m.luc,2],['20 jobs',20,m.nau,3]],{c:60})+b(4,md('a',say(960,799,'3 × 0.1 s = 0.3 s',m.lam,84))), 4);
them('do','Đặt ba kết quả cạnh nhau',[
'Mình quay lại lần thử một trăm yêu cầu cùng tới mỗi đường, giờ bạn xem thời gian cả nhóm nhé.',
'{1}Đứng canh trên vòng lặp mất gần mười một giây, {2}nhờ nhóm luồng mất chưa đến bốn phần mười giây.',
'{3}Còn dùng hẹn giờ biết nhường lượt thì {a}chưa tới hai phần mười giây.',
'Đây là số đo một lần trong lab, máy bạn có thể khác, nên mình nhìn cả thứ tự lẫn độ chênh.'],
'Lab totals for 100 concurrent requests per route',
cdung([['/wrong',10.85,m.do],['/plain',.37,m.lam],['/awaited',.18,m.luc,'a']],{tu:1,y:835,h:500,c:62,cn:56,sf:v=>v+' s'}), 4);
them('doan2','Câu hỏi về đá',[
'Giờ mình chỉ hỏi máy chủ còn trả lời được không, đúng lúc hai mươi yêu cầu khác đang lần lượt giữ vòng lặp.',
'Lần hỏi chậm nhất trong lab mất bao lâu, gần như không phải đợi, khoảng hai giây hay một phần mười giây?',
'Dừng video và đoán nhé.|2.6',
'{1}Khoảng hai giây, vì câu hỏi ngắn vẫn phải đợi chính vòng lặp ấy rảnh.',
'Mình chỉ xin một câu trả lời mà phải đợi gần đủ hai mươi lượt đun nước.'],
'Worst health check during 20 calls to /wrong?',cau3(hoiH('activity'),460,['Almost no time','About 2 s','About 0.1 s'],1,'translator/lo'), 5);
them('doanh','Đo cả người đứng cạnh',[
'Đường kiểm tra sức khoẻ chỉ {r}trả lời một tiếng. Ta dùng đường ấy để đo ảnh hưởng lên người khác.',
'{1}Trong lúc hai mươi yêu cầu còn chạy, mình hỏi liên tục và giữ lại {a}lần lâu nhất.',
'{2}Bên cạnh đường chặn, lần ấy mất hơn hai giây.',
'Còn với hai cách kia, thời gian làm tròn trên màn hình là không, chứ đồng hồ đâu có ngừng chạy.'],
'Keep the slowest health check during the run',
term(105,232,825,396,'A short reply',m.lam,['@app.get("/health")','async def health():','    «x#r:return "ok"»'])+b(1,bt('activity',1370,359,155,m.luc)+md('a',say(1370,538,'Worst of repeated checks',m.luc,52)))+b(2,['/wrong','/plain','/awaited'].map((s,i)=>say(370+590*i,727,s,m.xam)+say(370+590*i,866,i?'0.00 s':'2.07 s',i?m.luc:m.do,76)).join('')), 5);
them('muon','Một lần hỏi quá sớm',[
'Có lần người pha vừa bật hẹn giờ đã trả lời ngay, mình suýt ghi vào sổ là mọi chuyện đều ổn.',
'{1}Nhưng sau đoạn biết nhường lượt, hàm lại đọc số đo từ chiếc cân cũ, lần này phải đứng đợi kết quả.',
'{2}Nếu chỉ hỏi lúc đầu, mình bỏ lỡ {a}đoạn chặn phía sau.',
'{3}Vì thế phép đo phải kéo dài đến lúc yêu cầu cuối cùng hoàn tất, kể cả khi lần hỏi đầu nhanh lắm.'],
'A single early check can miss a later block',
tt([['Probe','activity'],['Loop','refresh-cw',m.nau]],[[1,2,'Check during timer',0],[2,1,'Quick reply',0,{tra:true}],['ghi',2,'Old scale starts',1,{m:m.do,mk:'a'}],[1,2,'Check again',2],[2,1,'Delayed reply',3,{tra:true,m:m.do}]],{c:48}), 5);
them('tinh','Lúc tay thật sự bận',[
'Chờ nước sôi thì rảnh tay, còn đang nghiền đá bằng tay, bạn thử nhờ mình làm thêm việc xem.',
'{1}Trong lab, khi hai mươi việc tính nặng chạy ngay trên vòng lặp, lần hỏi sức khoẻ lâu nhất mất hơn hai giây.',
'{2}Giao việc tính cho luồng, lần hỏi ấy vẫn mất {a}hơn nửa giây.',
'Còn trong nhóm tính toán, yêu cầu chậm nhất vẫn mất hơn hai giây ở cả hai cách.'],
'CPU work still delays the health check',
say(960,277,'Lab · 20 computations · worst health check',m.nau,55)+bieudo([['On loop',2.29,'2.29 s',m.do],['On threads',.55,'0.55 s',m.nau,'a']],{y:375,cao:497,c:59}), 6);
them('tach','Tách việc tính',[
'Nếu nghiền đá chiếm gần hết thời gian, mình cần một nơi khác có thể làm riêng phần việc đó.',
'{1}Trong chương trình, mình có thể cho phần tính nặng chạy trong {a}tiến trình khác, có lượt xử lý riêng.',
'{2}Nếu kết quả chưa cần ngay, nhóm có thể cho việc vào hàng đợi để xử lý sau.',
'Đổi cách viết đầu hàm chẳng làm lượng đá cần nghiền ít đi chút nào.'],
'Move heavy computation to another process',
(()=>{const S=sodo();return S.nut('api',380,415,'API',{loai:'app',w:470,h:255,c:62})+b(1,S.nut('cpu',1450,415,'Process',{ic:'cpu',w:510,h:255,c:62,m:m.luc,mk:'a'})+S.day('api','cpu',{t:'Compute',c:54}))+b(2,S.nut('q',920,795,'Queue',{w:520,h:202,ic:'list',m:m.nau,c:55})+S.day('api','q',{tu:'duoi',den:'trai'})+S.day('q','cpu',{tu:'phai',den:'duoi'}))})(), 6);
them('cty','Duyệt từ trong ra',[
'Khi duyệt mã ở nhóm tra đơn, mình sẽ hỏi người viết xem từng thư viện bên trong hàm chờ theo cách nào.',
'{1}Nếu lúc chờ đều nhường được lượt, nhóm dùng hàm bất đồng bộ.',
'{2}Gặp thư viện cũ chưa rõ cách chờ, mình chọn hàm thường trước, rồi đo khi đông người.',
'{3}Nếu chỉ một lời gọi cũ chen giữa những đoạn biết nhường, mình có thể giao {a}riêng lời gọi ấy cho luồng.'],
'Choose the route by what happens inside it',
hang([['bell','All waits yield','async def',m.luc],['search','Unsure or blocking','def, then measure',m.lam],['split','One blocking call','run_in_threadpool',m.nau,'a']],{tu:1,c:56,cp:51}), 7);
them('kexau','Không còn người phụ',[
'Kẻ xấu có thể liên tục gọi một đường giữ chân người pha chính, làm những người khác cũng phải chờ.',
'{1}Ngay cả khi giao cho người phụ, bốn mươi lời gọi ra ngoài cùng treo vẫn có thể chiếm hết chỗ trong nhóm luồng.',
'{2}Mình tách việc chặn khỏi vòng lặp và đặt {a}hạn chờ cho từng lần gọi ra ngoài.',
'{3}Rồi mình giới hạn số lượt mỗi bên được gọi, để một người khó chiếm hết phần của cả quán.'],
'Bound both wait time and calls per client',
say(480,283,'Worker slots',m.lam)+lo(133,366,687,486,40,0,m.lam,{cot:8})+b(1,lo(133,366,687,486,40,40,m.do,{cot:8})+say(476,914,'40 busy',m.do,46))+b(2,bt('timer',1080,427,145,m.nau)+md('a',say(1450,427,'Set timeouts',m.nau)))+b(3,bt('users',1080,738,145,m.luc)+say(1450,738,'Limit each caller',m.luc,51)), 7);
them('pv','Phỏng vấn',[
'“Em đổi hết sang hàm bất đồng bộ cho nhanh được không?”',
'{1}Dạ, em muốn xem lúc chờ hàm có {a}nhường vòng lặp được không đã.',
'Nếu thư viện bắt đứng chờ, em sẽ giao việc ấy cho luồng rồi đo lại tốc độ trả lời của đường sức khoẻ.',
'{2}Nếu em chỉ bấm thử một lần, người phỏng vấn cứ rủ cả phòng cùng bấm là em phải đo lại.'],
'“Should every route be async?”',pvH('bell','Can the wait yield to the loop?','“It was fast on my own”'), 8);
them('bt','Thử bốn đường',[
'Giờ đến bạn thử bốn đường của bài thực hành, trước hết ghi dự đoán đường nào làm người bên cạnh phải chờ.',
'Với từng đường, gửi hai mươi yêu cầu cùng lúc và hỏi sức khoẻ liên tục đến khi cả nhóm xong.',
'Lần hỏi tệ nhất vượt nửa giây thì đánh dấu, rồi đối chiếu với dự đoán.',
'Cuối cùng, sửa cách chờ mà giữ nguyên công việc, chạy lại xem còn dòng nào bị đánh dấu không.'],
'Can you clear every flag without changing the work?',viec('Four routes · one health probe',['Predict which routes block','20 at once · flag waits over 0.5 s','Repair and measure again'],'coder/viet'), 8);
them('tom','Ấm vẫn sôi',[
'{1}Khi ấm có chuông, người pha có thể nhường lượt trong lúc chờ nước sôi.',
'{2}Ấm cần người canh thì giao cho luồng, nhưng số chỗ có hạn.',
'{3}Việc tính nặng cần cân nhắc tách sang tiến trình khác, {4}còn muốn biết ai bị chậm theo thì đo ngay lúc đông người.',
'Đến buổi thực hành, bạn sẽ tự làm trang tra đơn cho Sao Mai và kiểm tra từng kết quả trả về.'],
'Who waits while the kettle boils?',tom4([['bell','Yield','Free the loop',m.luc,m.nenLuc],['users','Threads','Limited slots',m.lam,m.nenLam],['cpu','CPU work','Other process',m.nau,m.nen],['activity','Probe','Under load',m.cam,m.nenCam]],'coder/mung','Next up  ·  Lab 1'), 8);

// Nâng cỡ chữ phụ của cửa sổ mã và thẻ tóm tắt trong riêng bài này.
for (const {slide} of canh) {
  slide.than = slide.than.replace(/font-size="(?:38|40)"/g, 'font-size="44"');
}
