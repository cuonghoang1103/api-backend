import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 7.2 — Khoảng trắng trên tờ lời bình. Số lấy từ: goc/fa-7-2.vi.txt, bản tin, ping và lab đọc byte.
export const meta={so:'7.2',slug:'07-02-dinh-dang-du-lieu-sse',web:'fa-7-2-sse-format',ten:'Định dạng dữ liệu SSE',en:'The SSE wire format',icon:'📻',moc:'Dòng trống',chuong:CH[7],sau:'7.3 · Stream phản hồi LLM qua FastAPI',
 bar:[['radio','Live desk'],['file-text','Fields'],['quote','Text'],['timer','Silence'],['flag','Endings'],['shield','Safe notes'],['pencil','Reader'],['check','Recap']],lienKet:[],
 hoi:['Hai dòng nội dung là hai tin à?','Còn phải xem giữa chúng có dòng trống không.','Nếu nằm chung một tin, bên đọc nối nội dung bằng dấu xuống dòng.']};
const inChu=(x,y,t,mau=m.xam,c=56)=>T(x,y,t,{giua:true,m:mau,c});
const toGiay=(x,y,w,h)=>hop(x,y,w,h,{n:'#fffaf1',v:m.vien,r:18})+'<path d="M'+(x+72)+' '+y+' v'+h+'" stroke="#e7b69b" stroke-width="5"/>';
const dong=(x,y,t,mau=m.lam,c=50)=>T(x,y,t,{m:mau,c,a:'start',giua:true,mono:true});
const trong=(x,y,w)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="89" rx="12" fill="'+m.nenLuc+'" stroke="'+m.luc+'" stroke-dasharray="18 10" stroke-width="5"/>';
const lon=s=>s.replaceAll('font-size="40"','font-size="44"').replaceAll('font-size="38"','font-size="44"');

them('on','Đọc cả lời nhắc',[
 'Bạn phụ trách lời bình ôm mặt khi nghe mình nhắc cả hội trường uống một ngụm nước.',
 'Hoá ra câu đó chỉ dành cho mình, còn tin để đọc tiếp nằm tận dòng dưới.',
 'Trên màn hình của tài xế cũng có những dòng cần hiện lên và những dòng chỉ để máy đọc.',
 'Mình sẽ chỉ bạn cách tách đúng từng tin ngay cả khi chữ tới đứt quãng.'],
 bia('Read this\nout loud?','The SSE wire format',bt('radio',1450,338,235,m.nau)+nv('buddy/lo',1450,940,410)));

them('giay','Giữ lại nửa câu',[
 'Bạn phụ trách gõ lời bình trực tiếp, còn mình nhìn chữ hiện dần trước mặt để đọc.',
 '{1}Dòng đầu ghi xe đã tới, rồi con trỏ đứng im, mình suýt loan tin xe tới đích.',
 '{2}May mà chờ thêm một chút, vì dòng sau mới ghi rõ là tới điểm xuất phát.',
 '{3}Hai đứa hẹn cứ thấy {a}một dòng bỏ trống bên dưới nội dung thì mình mới đọc cả tin.'],
 'One blank line tells the announcer to read',toGiay(150,260,970,620)+bt('mic',1490,460,230,m.cam)+b(1,dong(265,398,'The van is here',m.lam,54))+b(2,dong(265,550,'at the start.',m.lam,54))+b(3,md('a',trong(260,673,780))+mt(1140,718,1390,718,'',m.luc)+inChu(1570,718,'Read it',m.luc,60)), 1);

them('sse','Một đường tin',[
 'Thay bạn gõ lời bình bằng máy chủ, còn mình nhường chỗ cho trình duyệt của tài xế.',
 '{1}Trình duyệt hỏi một lần, máy chủ giữ câu trả lời mở để gửi tiếp mỗi khi có tin.',
 'Cách gửi sự kiện từ máy chủ bằng những dòng chữ có quy ước như vậy gọi tắt là {a}SSE.',
 '{2}Khi đơn chuyển từ đang chờ sang đã lên xe, cả hai tin có thể về trên cùng kết nối.'],
 'One open response carries successive updates',tt([['Driver','monitor',m.nau],['Server','server',m.lam]],[[1,2,'Open feed',1,{}],[2,1,'text/event-stream',1,{m:m.lam,mk:'a'}],[2,1,'waiting',2,{m:m.cam}],[2,1,'on_truck',2,{m:m.luc}]],{c:52}), 1);

them('mau','Hai ô trên tờ tin',[
 'Để viết một bản tin như thế, mình bắt đầu từ hai thứ tài xế cần biết.',
 '{1}Mỗi lần có thay đổi, mình đưa ra mã đơn kèm {a}trạng thái mới.',
 '{2}Với kiểu phản hồi chuyên gửi sự kiện của FastAPI, hai giá trị ấy được viết thành một bản ghi theo định dạng JSON.',
 'Trên đường truyền, bạn thấy dòng chứa nội dung mở đầu bằng nhãn dữ liệu.'],
 'FastAPI wraps an ordinary record in a data field',lon(term(125,240,960,415,'Python',m.lam,['class Step(BaseModel):','    code: str',{b:1,s:'    «v#a:status: str»'}]))+inChu(1440,345,'SSE response',m.nau,52)+inChu(1440,490,'EventSourceResponse',m.lam,48)+b(2,toGiay(125,720,1660,187)+dong(245,815,'data: {"code":"SM-2052","status":"waiting"}',m.lam,50)), 2);

them('nhan','Đọc theo loại',[
 'Có lúc người đọc còn cần biết đây là tin hành trình hay lời nhắn riêng.',
 '{1}Muốn ghi thêm loại tin, mình dùng đối tượng mô tả một sự kiện, tên là ServerSentEvent.',
 '{2}Trên tờ lời bình này, nhãn trên cùng chỉ loại tin, dòng dưới mới là nội dung.',
 '{3}Nếu bỏ nhãn loại đi, trình duyệt sẽ dùng tên mặc định {a}message, nên mình cần nghe đúng tên mới nhận được.'],
 'The event field selects which listener hears it',inChu(960,275,'ServerSentEvent',m.lam,62)+b(1,toGiay(125,370,1660,344)+dong(245,461,'event: step',m.nau,54))+b(2,dong(245,585,'data: {"code":"SM-2052","status":"on_truck"}',m.lam,48))+b(3,banner(775,145,'radio','No event field? Listen for message',m.luc,{mk:'a'})), 2);

them('so','Nhớ bản tin nào',[
 'Đúng lúc đang nghe thì tai nghe rè rồi mất tiếng, bạn nối lại từ đâu?',
 '{1}Trong ví dụ này, người đọc nhớ số hiệu mười bảy ghi trên bản tin vừa nhận.',
 '{2}Khi tự nối lại, trình duyệt gửi kèm {a}số hiệu đã nhớ để máy chủ biết người nghe tới đâu.',
 'Đó là thông tin giúp nối tiếp, còn muốn nghe bù thì bên phát phải có cách tìm lại những tin bị lỡ.'],
 'A reconnect can carry the last event ID',(()=>{const S=sodo();return S.nut('s',390,405,'Server',{ic:'radio',w:480,h:230,c:62,m:m.lam})+S.nut('b',1530,405,'Browser',{ic:'monitor',w:480,h:230,c:62,m:m.nau})+b(1,S.day('s','b',{t:'id: 17',c:54})+bt('unplug',960,575,110,m.do))+b(2,mt(1500,802,420,802,'Last-Event-ID: 17',m.luc,{dy:-71,c:58,mk:'a'})+inChu(960,902,'Replay depends on the server',m.xam,48))})(), 2);

them('doan1','Hai dòng bên nhau',[
 'Trên tờ tin có hai dòng nội dung sát nhau, sau đó mới có một dòng trống.',
 'Bạn nhận được hai tin riêng, một tin có xuống dòng, hay một tin với hai phần dính liền?',
 'Dừng video và đoán nhé.|2.6',
 '{1}Mình nhận một tin có xuống dòng vì nhãn nội dung lặp lại chỉ thêm chữ vào tin đang viết.',
 'Phải tới dòng trống thì người đọc mới được phép cất tiếng.'],
 'Two data fields share one blank line at the end',cau3(dong(720,267,'data: two')+dong(720,338,'data: lines')+trong(714,385,520),500,['Two events','One with a line break','One without a break'],1,'translator/nghi'), 3);

them('chu','Một câu hai cách viết',[
 'Cùng lời nhắn hai dòng ấy, bạn thử nhìn kỹ xem dấu xuống dòng đi đâu nhé.',
 '{1}Nếu gửi theo dạng JSON, cả chuỗi nằm trong dấu nháy, còn chỗ xuống dòng được viết bằng ký hiệu để bên nhận giải mã.',
 '{2}Nếu gửi nguyên văn, thư viện ghi {a}nhãn nội dung trước từng dòng, rồi bên đọc ghép lại như mình vừa đoán.',
 'Đổi cách viết giữa chừng là người nhận phải đoán thêm lần nữa.'],
 'The same note has two wire representations',inChu(495,275,'data  ·  JSON',m.lam)+inChu(1410,275,'raw_data  ·  text',m.nau)+toGiay(110,372,820,520)+toGiay(985,372,820,520)+b(1,dong(215,454,'event: note')+dong(215,578,'data: "two\\nlines"')+trong(215,680,645))+b(2,dong(1090,454,'event: note',m.nau)+md('a',dong(1090,578,'data: two',m.nau)+dong(1090,677,'data: lines',m.nau))+trong(1090,756,645)), 3);

them('im','Đừng đọc lời nhắc',[
 'Còn câu nhắc uống nước ở đầu phim thì ghi thế nào để mình khỏi mời cả hội trường lần nữa?',
 '{1}Dòng bắt đầu bằng dấu hai chấm là lời chú thích, nên bộ đọc bỏ qua.',
 '{2}Máy chủ có thể gửi lời nhắc kiểu ấy trong lúc chờ tin mới để máy trung gian vẫn thấy dữ liệu đi qua.',
 'Nhờ vậy đường truyền {a}đỡ bị đóng vì im lặng mà tài xế chẳng nhận thêm đơn nào.'],
 'A comment crosses the line without making news',(()=>{const S=sodo();return S.nut('s',327,400,'Server',{ic:'server',w:415,h:230,c:52,m:m.lam})+S.nut('p',960,400,'Proxy',{ic:'network',w:415,h:230,c:52,m:m.nau})+S.nut('b',1590,400,'Browser',{ic:'monitor',w:415,h:230,c:52,m:m.luc})+b(1,dong(200,711,': ping',m.nau,78)+inChu(1480,728,'No new event',m.luc))+b(2,S.day('s','p')+S.day('p','b')+md('a',inChu(955,626,'Traffic seen',m.nau,56)))})(), 4);

them('nhip','Thu ngắn khoảng đợi',[
 'Trong ví dụ này, nhịp gửi chú thích mặc định là mười lăm giây. Máy thử rút xuống còn một giây cho dễ xem.',
 '{1}Hàm báo đơn đầu tiên đã tới rồi nghỉ hai giây rưỡi trước khi gửi tin thứ hai.',
 '{2}Ngay trong khoảng nghỉ ấy, bạn thấy {a}hai lời chú thích đi qua.',
 'Nhìn màn hình tài xế thì vẫn chỉ có hai tin đơn hàng, dù trên dây còn có cả tiếng nhắc đều đều.'],
 'Two quiet pings fit between the lab updates',lon(term(120,225,1660,390,'Lab  ·  1 s ping interval',m.lam,['async def depot():','    yield {"arrived": "SM-2001"}',{b:1,s:'    «v:await asyncio.sleep(2.5)»'},{b:1,s:'    yield {"arrived": "SM-2002"}'}]))+truc(260,810,1400,[[0,'0.04 s'],[1,'2.54 s']],{c:48})+b(2,md('a',inChu(826,710,': ping',m.nau)+inChu(1386,710,': ping',m.nau))+inChu(826,858,'1.05 s',m.nau,48)+inChu(1386,858,'2.05 s',m.nau,48)), 4);

them('doi','Hẹn lúc thử lại',[
 'Nhưng nếu tín hiệu vẫn mất thì người nghe nên đợi bao lâu mới gọi lại?',
 '{1}Bản tin mẫu có một dòng đề nghị chờ hai nghìn mili giây.',
 '{2}Một giây có một nghìn mili giây, nên chia cho một nghìn, mình được {a}hai giây.',
 'Trình duyệt có thể đợi lâu hơn mới thử nối lại. Nhịp gửi chú thích chỉ dùng khi đường truyền còn mở.'],
 'The retry field suggests a delay',toGiay(165,255,1590,250)+b(1,dong(290,384,'retry: 2000',m.nau,76))+b(2,phan(225,585,1470,143,[['1,000 ms',1,m.lam],['1,000 ms',1,m.luc]],{c:56})+md('a',inChu(960,859,'2,000 / 1,000 = 2 seconds',m.luc,68))), 4);

them('doan2','Tắt tiếng sau câu cuối',[
 'Người bình luận đọc hết rồi tắt mic, còn máy chủ gửi xong dữ liệu rồi đóng đường truyền bình thường.',
 'Bộ đọc có sẵn của trình duyệt sẽ tự hiểu là xong, thử nối lại, hay tự báo là quét đơn thất bại?',
 'Dừng video và đoán nhé.|2.6',
 '{1}Bộ đọc có thể thử nối lại, vì hết dữ liệu vẫn chưa nói rõ công việc đã xong.',
 'Cứ thế mình có thể được nghe lại nguyên buổi bình luận ngoài ý muốn.'],
 'What can EventSource do when the stream ends?',cau3(hoiH('mic-off'),460,['Mark the job done','Reconnect','Invent a failure event'],1,'researcher/ngac'), 5);

them('ba','Chỉ im thì chưa biết',[
 'Thay vì để người nghe đoán mò, mình hẹn hai lời kết rõ ràng.',
 '{1}Nếu quét hết đơn, máy chủ gửi tin hoàn tất để trang web biết mà đóng bộ đọc.',
 '{2}Nếu máy quét gặp trục trặc, máy chủ còn gửi được thì báo thất bại bằng một loại tin riêng. Trang cũng đóng bộ đọc sau tin này.',
 '{3}Còn khi chỉ thấy mất tiếng, mình coi kết quả là {a}chưa rõ, vì chưa nghe được lời kết nào cả.'],
 'Only an explicit ending tells us the outcome',hang([['check','done','Close the reader',m.luc],['triangle-alert','failed','Close and show the error',m.nau],['unplug','No final event','Outcome unknown',m.do,'a']],{tu:1,c:62,cp:54}), 5);

them('lo','Mất cả tin đã tìm',[
 'Đến cả những đơn máy quét đã tìm ra cũng chưa chắc hiện đủ trên màn hình.',
 '{1}Trong lab, hàm quét đưa ra hai đơn rồi gặp lỗi mà bên gửi không bắt lại.',
 '{2}Lần đo này phía nhận chỉ thấy {a}đơn đầu tiên trước khi đường truyền đứt.',
 'Chỉ đếm ở bên gửi thì cũng như nhìn số câu đã gõ rồi tin rằng khán giả nghe đủ từng câu.'],
 'The scan found two parcels but only one arrived',lon(term(125,250,1170,430,'Scanner',m.nau,['async def scan() -> AsyncIterator[dict]:',{b:1,s:'    yield {"found": "SM-2001"}'},{b:1,s:'    yield {"found": "SM-2002"}'},'    …']))+b(1,bt('unplug',1555,455,184,m.do))+b(2,phan(160,760,1600,146,[['SM-2001 received',1,m.luc,0,'a'],['SM-2002 missing',1,m.do]],{c:52})), 5);

them('bat','Còn nói được thì báo',[
 'Làm lại lần quét ấy, mình để hàm sinh bắt lỗi ngay trong lúc còn có thể gửi tin.',
 '{1}Chi tiết máy quét nào gặp sự cố thì mình ghi riêng vào nhật ký máy chủ.',
 '{2}Lần này tài xế thấy đủ hai đơn rồi mới nhận {a}tin thất bại.',
 'Nhờ vậy ứng dụng biết có thể thử lại mà chẳng cần biết địa chỉ máy quét.'],
 'Keep diagnostics private and report a failed scan',lon(term(110,240,1210,595,'Server',m.lam,[{b:1,s:'«v:log = logging.getLogger("tradon")»'},'…','async def careful():','    try:','        …',{b:1,s:'    except ConnectionError:'},{b:1,s:'        …'}]))+b(2,inChu(1560,346,'found',m.luc)+inChu(1560,501,'found',m.luc)+md('a',inChu(1560,656,'failed',m.do,68))+inChu(1560,797,'again: true',m.nau,48)), 5);

them('kexau','Người lạ sửa lời bình',[
 'Giờ có người gửi lời nhắn cho bàn bình luận, tự chừa một dòng trắng rồi viết tiếp lời tuyên bố đã xong.',
 '{1}Nếu mình ghép nguyên lời nhắn vào bản tin bằng tay, người gửi có thể làm xuất hiện thêm {a}một tin kết thúc giả.',
 '{2}Trong lab, cả hai cách đóng gói của thư viện đều giữ lời nhắn trong một tin duy nhất.',
 'Vậy mình để thư viện lo xuống dòng, còn tên loại và số hiệu không được chứa dấu xuống dòng.'],
 'A note must stay one note',inChu(960,285,'Events seen by the lab reader',m.lam)+b(1,phan(190,413,1540,130,[['note',1,m.lam],['done',1,m.do,0,'a']])+inChu(960,360,'By hand',m.nau,46))+b(2,inChu(960,655,'JSON or raw text',m.luc,52)+phan(190,720,1540,140,[['note',1,m.luc]],{tong:2})), 6);

them('cty','Cùng đọc một quy ước',[
 'Ở Sao Mai Express, mình sẽ mời người viết phía gửi và người làm màn hình tài xế cùng đọc một tin mẫu.',
 '{1}Hai bên chọn một cách viết nội dung cho cả luồng, chẳng hạn đều dùng JSON để phía nhận giải mã nhất quán.',
 '{2}Rồi cả nhóm thử ngắt sau tin đầu và kiểm tra xem trang có phân biệt được {a}mất kết nối với hoàn tất hay không.'],
 'Both teams need the same rules for the feed',tt([['API','server',m.lam],['Driver app','monitor',m.nau]],[[1,2,'JSON payload',1,{}],['ghi',2,'Decode JSON',1,{m:m.luc}],[1,2,'Connection lost',2,{rot:true,m:m.do}],['ghi',2,'No done event',2,{mk:'a',m:m.nau}]],{c:50}), 6);

them('cat','Cắt đúng giữa một chữ',[
 'Còn một thử thách cho người viết bộ đọc là đường truyền có thể cắt ngay giữa một chữ tiếng Việt.',
 '{1}Mình thử chia cùng bản tin ra thành từng mẩu nhỏ, xuống tận mức mỗi mẩu một byte.',
 '{2}Bộ đọc trong lab vẫn cho {a}cùng danh sách sự kiện như lúc nhận nguyên khối.',
 'Như vậy ranh giới giữa hai lần nhận dữ liệu chẳng quyết định được chỗ kết thúc một tin.'],
 'Changing the cut points preserves the events',inChu(960,288,'Lab  ·  same input bytes',m.lam)+lo(224,378,1472,112,1,1,m.lam)+b(1,lo(224,557,1472,112,14,14,m.nau))+b(2,banner(772,142,'check','1, 2, 3 or 7 bytes per chunk: same events',m.luc,{mk:'a'})), 7);

them('pv','Phỏng vấn',[
 '“Em nhận đủ một dòng nội dung, rồi đường truyền đứt ngay sau dấu xuống dòng, em có giao tin ấy không?”',
 '{1}Em sẽ {a}chờ dòng trống để biết người gửi đã viết hết tin.',
 'Nếu luồng kết thúc mà thiếu dấu chốt đó, em bỏ phần dở dang vì có thể còn dòng nội dung nữa.',
 '{2}Trả lời rằng em cứ nhận được dòng nào là giao dòng ấy sẽ tách nhầm một lời nhắn dài thành nhiều tin.'],
 '“Does one complete data line count as an event?”',pvH('file-text','Wait for the blank line','“Deliver every line”'), 7);

them('bt','Ngồi vào bàn đọc',[
 'Giờ bạn thử tự viết bộ đọc cho bàn bình luận nhé.',
 'Đầu tiên, chia dữ liệu theo mấy cỡ vừa xem rồi đối chiếu nội dung và số hiệu từng tin.',
 'Tiếp theo, kiểm tra xem bộ đọc có giao ngay tin đầu mà chưa cần lấy mẩu sau không.',
 'Cuối cùng, bạn bỏ dòng trống chốt tin cuối rồi đếm lại xem còn bao nhiêu tin được giao.'],
 'Test the reader before trusting the feed',viec('Read the same input three ways',['Vary chunk size and compare IDs','Check when the first event arrives','Remove the last blank line'],'coder/viet'), 7);

them('tom','Hết lời bình',[
 '{1}Ở bàn bình luận, dòng trống chốt một tin có nội dung, còn lời nhắc uống nước thì mình giữ riêng.',
 '{2}Hai bên thống nhất cách viết dữ liệu và để thư viện đóng gói.',
 '{3}Số hiệu giúp báo mình đã nghe tới đâu, còn {4}lời kết cho biết xong hay hỏng.',
 'Nếu mô hình ngôn ngữ gõ lời bình từng cụm ngắn, mình chuyển tiếp thế nào qua FastAPI?'],
 'The listener needs a complete event',lon(tom4([['file-text','Blank line','Deliver data',m.lam,m.nenLam],['quote','Encoding','Use one format',m.nau,m.nenCam],['history','Last ID','On reconnect',m.luc,m.nenLuc],['flag','Outcome','Done or failed',m.do,m.nenDo]],'coder/mung','Next: LLM')), 8);
