import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 7.4 — Chiếc khay ở cuối quầy. Số lấy từ: goc/fa-7-4.vi.txt, hai thử nghiệm Chromium và phần thực hành.
export const meta = { so:'7.4', slug:'07-04-nhan-sse', web:'fa-7-4-frontend-sse', ten:'Nhận SSE từ frontend React', en:'Consuming SSE from a React frontend', icon:'🍣', moc:'Nhận từng từ', sau:'7.5 · WebSocket trong FastAPI', chuong:CH[7],
 bar:[['eye','Watch'],['refresh-cw','Resume'],['send','Ask'],['layers','Decode'],['monitor','React'],['square','Stop'],['shield','Protect'],['flag','Practice']],
 hoi:['Vì sao khay chỉ còn một đĩa?','Mỗi lần thêm lại lấy khay trống lúc đầu.','Đưa React cách nối từ vào phần chữ mới nhất.'], lienKet:[['Web Security','cuongthai.com/courses/web-security','kexau']] };
const label=(x,y,t,color=m.xam,c=56)=>T(x,y,t,{c,m:color,giua:true});
const plate=(x,y,color=m.cam)=>`<g transform="translate(${x} ${y})"><ellipse rx="133" ry="45" fill="#fff" stroke="${color}" stroke-width="10"/><rect x="-80" y="-63" width="160" height="68" rx="32" fill="#fff9eb" stroke="#725542" stroke-width="5"/><path d="M-100 -38 Q-95 -116 30 -87 Q104 -78 99 -25 Q10 -60 -100 -38" fill="#ef7854"/><path d="M-52 -44 l26 -42 M-7 -47 l25 -39 M37 -43 l23 -31" stroke="#ffd2a9" stroke-width="10"/></g>`;
const tray=(y,words,col)=>hop(540,y-86,1240,172,{v:col,n:'#fffaf0',r:50})+words.map((w,i)=>label(715+i*300,y,w,col,55)).join('');

them('on', 'Khay của khách cuối quầy', [
  'Bạn ngồi cuối quầy sushi vừa đặt đĩa cá hồi lên khay thì đĩa trứng biến mất.',
  'Bạn nhìn sang mình làm gì, đũa mình còn nguyên trong túi mà.',
  'Trên trang hỏi về đơn hàng cũng có chuyện lạ như thế, mỗi từ mới hiện lên lại xoá mất từ trước.',
  'Mình sẽ cùng bạn đón từng phần câu trả lời trong React và giữ cho câu còn nguyên.'],
  bia('The missing\nwords','Reading SSE in React',plate(1440,365)+nv('buddy/ngac',1440,945,415)));

them('dia', 'Đĩa đến trước', [
  'Nhìn từ cuối quầy, mình thấy bếp đặt từng đĩa lên băng chuyền.',
  '{1}Khi đĩa đầu tới tay, mình có thể lấy ngay dù bếp vẫn đang cuốn phần tiếp theo.',
  '{2}Máy chủ cũng gửi từng tin xuống trang qua một kết nối, cách gửi ấy gọi là {a}SSE.',
  'Nếu trang đợi đủ cả câu mới hiện thì khách vẫn phải ngồi nhìn khay trống.'],
  'Each plate can reach the tray on its own', label(320,300,'Kitchen',m.nau)+label(1530,300,'Your tray',m.luc)+hop(125,500,1090,115,{v:m.nau,n:m.nenCam,r:56})+Array.from({length:10},(_,i)=>tron('chevron-right',190+i*106,558,37,m.nau)).join('')+plate(320,445)+plate(840,445)+hop(1290,415,480,235,{v:m.luc,r:70})+b(1,plate(1530,520,m.luc))+b(2,banner(770,140,'send','SSE sends updates over one connection',m.lam,{mk:'a'})), 1);

them('don', 'Chờ tin đơn hàng', [
  'Ở Sao Mai Express, bạn mở trang theo dõi một đơn hàng đã gửi.',
  '{1}Bạn chỉ muốn biết lúc nào bưu cục nhận đơn, lúc nào gói xong, nên cứ ngồi đợi tin mới.',
  '{2}Trình duyệt có sẵn một công cụ để mở luồng và nhận từng tin như vậy, tên là {a}EventSource.',
  'Mình chỉ cần cho trình duyệt biết địa chỉ nhận tin.'],
  'One request can bring several updates', term(90,235,1740,255,'Browser',m.lam,[{b:2,s:"const source = new «v#a:EventSource»('/steps');"}]).replaceAll('font-size="40"','font-size="44"')+b(1,truc(205,795,1490,[[.18,'1 received'],[.8,'2 packed']],{c:54})+bt('package',473,650,145,m.cam)+bt('box',1397,650,145,m.luc)), 1);

them('nga', 'Đứt sau đĩa thứ hai', [
  'Máy thử lại cố tình ngắt đường truyền ngay sau tin đóng gói.',
  '{1}May mà trên mỗi đĩa có một số thứ tự, và trình duyệt còn nhớ vừa nhận đến {a}số hai.',
  '{2}Khi tự nối lại, trình duyệt gửi kèm số ấy trong phần thông tin đầu yêu cầu.',
  'Máy chủ tra danh sách rồi gửi bước thứ ba, lúc kiện hàng đã lên xe.'],
  'The browser remembers the last event ID', tt([['Browser','monitor',m.nau],['FastAPI','server',m.lam]],[[2,1,'2 packed',0],['ghi',1,'Last ID = 2',1,{mk:'a'}],[1,2,'Last-Event-ID: 2',2],[2,1,'3 on_truck',2,{tra:true}]]), 2);

them('doan1', 'Ai giữ thứ tự?', [
  'Trình duyệt vẫn gửi số hai nhưng máy chủ cứ mở danh sách từ đầu mỗi lần có người hỏi.',
  'Ngay khi nối lại, bước thứ ba hiện trước, bước đầu hiện lại hay trình duyệt tự lọc tin trùng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Bạn sẽ thấy lại bước đầu vì chính máy chủ chọn tin gửi ra.',
  'Trình duyệt nhớ số để báo lại, chứ có biết kiện hàng nào vừa lên xe đâu.'],
  'What appears first if the server ignores the ID?', cau3(hoiH('list-ordered'),455,['Step 3 appears first','Step 1 comes back','The browser filters repeats'],1,'researcher/nghi'), 2);

them('dong', 'Khi quầy báo hết', [
  'Khi máy chủ dùng số thứ tự ấy, mỗi lượt gửi tối đa hai bước nên sau hai lượt mình đã nhận bốn bước.',
  '{1}Lượt thứ ba mang bước thứ năm cùng tin báo hết, vậy là đủ cả hành trình.',
  '{2}Trang nhận tin báo hết thì {a}đóng bộ nghe để trình duyệt khỏi quay lại.',
  'Quầy đã dọn xong mà mình cứ kéo ghế ngồi xuống thì hơi ngại.'],
  'Close the listener when the final signal arrives', phan(120,265,1680,130,[['1 · 2',2,m.lam],['3 · 4',2,m.nau],['5',1,m.luc,1]])+b(1,label(960,495,'2 + 2 + 1 = 5 steps in 3 connections',m.luc,62))+term(90,590,1740,340,'Browser',m.lam,["source.addEventListener('done', () => {",{b:2,s:'  «v#a:source.close()»;'},'  …','});']).replaceAll('font-size="40"','font-size="44"'), 2);

them('hoi', 'Khách muốn hỏi', [
  'Nhưng bạn ngồi cuối quầy lại muốn hỏi xem phần của mình đang ở đâu.',
  '{1}Bộ nghe vừa dùng chỉ mở yêu cầu lấy tin, gọi là GET, nên không gửi kèm câu hỏi trong thân yêu cầu được.',
  '{2}Nó cũng không cho mình tự thêm trường xác thực ở đầu yêu cầu.',
  'Lúc cần gửi câu hỏi đi trước, mình chuyển sang {a}fetch.'],
  'A question needs room in the request', (()=>{const s=sodo();return s.nut('b',335,520,'Browser',{loai:'web',w:420,h:250,c:60})+s.nut('s',1585,520,'Server',{loai:'app',w:420,h:250,c:60})+b(1,s.day('b','s',{t:'EventSource · GET',c:48,o1:-80,o2:-80}))+b(2,s.day('b','s',{t:'fetch · POST + body',c:48,m:m.luc,o1:80,o2:80,mk:'a'})+banner(770,140,'key-round','Use fetch for an Authorization header',m.luc))})(), 3);

them('gui', 'Gửi trước rồi đọc dần', [
  'Để thử riêng phần nhận chữ, lần này máy chủ phát một câu có sẵn thay cho mô hình. Bạn gõ câu hỏi rồi bấm gửi.',
  '{1}Trang gói phần chữ vào thân yêu cầu và gửi bằng phương thức {a}POST.',
  '{2}Trong lần thử trên trình duyệt, sau chưa đầy nửa giây đã thấy mấy từ đầu dù máy chủ còn đang trả lời.',
  'Đổi lại, nếu đường truyền đứt thì mình phải tự viết cách nối lại.'],
  'POST the question and read the answer in parts', term(90,220,1740,470,'Ask',m.lam,["const response = await fetch('/chat', {",{b:1,s:"  method: '«v#a:POST»',"},'  …',{b:1,s:'  body: JSON.stringify({ text }),'},'  …','});']).replaceAll('font-size="40"','font-size="44"')+b(2,dongho(280,832,105,0.45,'0.45 s',m.cam,{c:46})+label(1060,825,'SM-2052 is on the',m.lam,76)), 3);

them('manh', 'Vạch cắt qua đĩa', [
  'Bạn nhìn qua một khe nhỏ bên cạnh băng chuyền, lần đầu chỉ thấy nửa đĩa.',
  '{1}Lần sau bạn thấy nửa còn lại và cả chiếc đĩa kế bên.',
  '{2}Mỗi lần đọc dữ liệu cũng chỉ lấy được một mẩu, còn {a}ranh giới giữa các tin có thể nằm ngay giữa mẩu ấy.',
  'Nếu cứ đọc được một mẩu là hiện một từ thì có lúc bạn đưa cả nửa đĩa lên khay.'],
  'A read can end halfway through an event', plate(650,365)+b(1,plate(1260,365,m.luc))+phan(340,500,1220,115,[['Read A',1,m.cam],['Read B',3,m.lam,1]])+'<path d="M645 230 V480" stroke="#b23a27" stroke-width="8" stroke-dasharray="15 9"/>'+b(2,phan(340,720,1220,120,[['Event 1',1,m.luc,0,'a'],['Event 2',1,m.luc]])+label(960,905,'Two different boundaries',m.nau,46)), 4);

them('chu', 'Ghép chữ trước', [
  'Có khi vạch cắt còn lọt vào giữa một chữ có dấu trong tên thành phố Huế.',
  '{1}Máy gửi chữ dưới dạng những đơn vị nhỏ gọi là byte, một chữ có thể cần đến vài đơn vị.',
  '{2}Mình cho cả luồng đi qua bộ ghép chữ {a}TextDecoderStream để giữ phần đang dở qua các lần đọc.',
  'Đến đây mình có chữ nguyên vẹn, nhưng vẫn chưa biết tin đã đủ chưa.'],
  'Decode the bytes before splitting the text', (()=>{const s=sodo();return label(960,280,'One character across two reads',m.nau)+b(1,s.nut('x',345,490,'First bytes',{w:440,h:160,c:54,m:m.cam})+s.nut('y',345,775,'More bytes',{w:440,h:160,c:54,m:m.lam}))+b(2,s.nut('d',1100,630,'TextDecoderStream',{w:600,h:235,c:49,mk:'a',m:m.luc})+s.day('x','d',{o2:-65})+s.day('y','d',{o2:65})+mt(1420,630,1550,630)+label(1680,630,'Text',m.luc,66))})(), 4);

them('du', 'Dành chỗ cho phần dở', [
  'Với cách máy thử viết tin, dấu kết thúc là một dòng trống.',
  '{1}Mình ghép phần còn dư của lượt trước vào đầu mẩu chữ mới rồi mới tách theo dấu ấy.',
  '{2}Phần cuối chưa gặp dấu thì {a}để dành cho lần đọc sau, dù nhìn qua có vẻ đủ chữ rồi.',
  'Những tin đã trọn mới được mở ra để lấy từ đưa lên trang.'],
  'Keep the unfinished tail for the next read', term(90,230,1740,410,'Stream reader',m.lam,["let rest = '';",'…',{b:1,s:"const events = (rest + value)"},{b:1,s:"  .split('\\n\\n');"},{b:2,s:'«v#a:rest = events.pop();»'}]).replaceAll('font-size="40"','font-size="44"')+b(1,phan(160,690,1600,115,[['Complete event',2,m.luc],['Tail',1,m.cam,2]]))+b(2,label(1490,884,'Keep for later',m.cam)), 4);

them('doan2', 'Khay nào được lấy ra?', [
  'Lúc bạn bấm gửi, ô trả lời còn trống. Mỗi lần có từ mới, trang lại nối từ ấy vào phần chữ trống ban đầu.',
  'Cuối cùng bạn thấy cả câu, chỉ từ đầu hay chỉ từ cuối?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỉ từ cuối thôi, vì lần nào mình cũng lấy một chiếc khay trống.',
  'Có gửi lại từng từ lần nữa thì cách xếp này vẫn làm mất các đĩa trước.'],
  'What text remains after the last update?', cau3(hoiH('layers'),455,['The entire sentence','Only the first word','Only the last word'],2,'tutor/nghi'), 5);

them('khay', 'Nối vào chữ mới nhất', [
  'Lần này mình dặn người xếp đĩa lấy đúng chiếc khay đang dùng.',
  '{1}Trong React, mình đưa vào một hàm nhận phần chữ mới nhất rồi nối thêm từ vừa tới.',
  '{2}Bạn nhìn xuống hai hàng dưới, chữ đã có vẫn nằm yên khi {a}từ tiếp theo xuất hiện.',
  'Đũa mình vẫn còn nguyên trong túi, cuối cùng cũng được minh oan.'],
  'Give React a rule for adding the next word', term(90,240,1740,255,'React',m.lam,[{b:1,s:'setText((before) => before + word)'}]).replaceAll('font-size="40"','font-size="44"')+b(1,label(300,642,'Previous',m.lam)+tray(642,['SM-2052','is','on'],m.lam))+b(2,label(300,852,'Next',m.luc)+tray(852,['SM-2052','is','on'],m.luc)+md('a',label(1615,852,'the',m.luc))), 5);

them('huy', 'Rời ghế', [
  'Được minh oan rồi thì mình đứng dậy, nhưng bếp vẫn tiếp tục làm phần của mình nếu chẳng ai báo dừng.',
  '{1}Trang giữ một công tắc huỷ yêu cầu đang chạy, gọi là {a}AbortController.',
  '{2}Mình nối công tắc với nút dừng, rồi cũng dùng nó khi gửi câu mới hoặc rời màn hình.',
  'Chỉ xoá chữ trên trang thì máy chủ vẫn có thể làm tiếp.'],
  'Leaving the screen should cancel the request', truc(200,500,1500,[[.16,'Request starts'],[.84,'Cancel',m.do]],{c:48})+b(1,md('a',label(960,280,'AbortController',m.lam,66))+mt(440,410,1460,410,'Active request',m.lam))+b(2,tron('x',1500,410,54,m.do))+b(2,[[350,'Stop','square'],[960,'New question','send'],[1570,'Leave','log-out']].map(([x,t,i])=>tron(i,x,789,68,m.cam)+label(x,911,t)).join('')), 6);

them('dem', 'Đếm bên bếp', [
  'Làm sao biết bếp có nhận được lời nhắn dừng của mình?',
  '{1}Trong lần thử, máy chủ đã phát đủ mười ba từ cho câu đầu, rồi người thử hỏi lại và bấm dừng giữa chừng.',
  '{2}Đợi thêm một giây rưỡi, bộ đếm chung chỉ mười bảy từ.',
  'Lấy mười bảy trừ mười ba còn {a}bốn từ ở lượt sau, phù hợp với việc máy chủ dừng sớm.'],
  'Count work on the server after Stop', b(1, label(960,305,'First answer · 13 words',m.lam,62))+phan(140,425,1640,145,[['Full answer',13,m.lam,1],['Stopped',4,m.cam,2]])+b(2,label(960,697,'Server total after 1.5 s = 17',m.nau)+md('a',label(960,849,'17 − 13 = 4 words',m.luc,78))), 6);

them('cty', 'Cùng dùng một quầy', [
  'Ở công ty, bạn trực có thể mở nhiều thẻ cùng theo dõi đơn rồi thắc mắc sao ảnh mãi chưa lên.',
  '{1}Với phiên bản HTTP trên hình, nếu trình duyệt cho sáu kết nối tới cùng máy chủ thì sáu luồng dài đã {a}chiếm hết chỗ.',
  '{2}Nhóm vận hành có thể cho máy đứng trước dùng phiên bản mới hơn để nhiều luồng đi chung một kết nối.'],
  'Tabs can compete for the same connections', label(960,290,'HTTP/1.1 · same server',m.nau)+b(1,lo(155,375,1300,180,6,6,m.cam)+Array.from({length:6},(_,i)=>bt('monitor',273+i*212,465,95,m.nau)).join('')+bt('image',1650,465,155,m.do)+muc(165,680,1580,'Connections in use',1,'6 / 6',{c:50,m:m.do,mk:'a'}))+b(2,label(960,878,'HTTP/2 can share a connection',m.luc)), 7);

them('kexau', 'Chữ của ai?', [
  'Còn ảnh xuất hiện khi chẳng ai yêu cầu thì đáng để xem kỹ.',
  '{1}Kẻ xấu có thể ghi vào đơn một đoạn mã rồi dụ mô hình nhắc lại trong câu trả lời.',
  'Nếu trang coi câu trả lời là mã dựng trang, trình duyệt của bạn trực có thể chạy lệnh của người lạ.',
  '{2}Mình để React hiện câu trả lời dưới dạng {a}văn bản để đoạn lạ chỉ còn là chữ.'],
  'Show untrusted replies as text', tt([['Order','package',m.nau],['Model','bot',m.lam],['React','monitor',m.luc]],[[1,2,'Order note',1],[2,3,'Copied markup',1],['ghi',3,'Text only',2,{m:m.luc,mk:'a'}]]), 7);

them('pv', 'Phỏng vấn', [
  '“Em dùng EventSource cho mọi màn hình được không?”',
  '{1}Em dùng {a}EventSource cho bảng theo dõi vì chỉ cần nhận tin, và máy chủ biết gửi tiếp sau số nào.',
  'Còn khi phải gửi câu hỏi trong thân yêu cầu, em chọn fetch và tự lo chuyện nối lại.',
  '{2}Nếu em bảo cách nào cũng tự nối thì ai sẽ viết phần xử lý lúc mất mạng?'],
  '“Can we use EventSource for every screen?”', pvH('send','EventSource for updates, fetch for POST','“Both reconnect on their own”',{c:50}), 8);

them('bt', 'Thử cắt giữa chữ', [
  'Bạn thử viết riêng hàm đọc để trang chỉ lo hiện chữ nhé.',
  'Trước tiên, cho máy thử chia câu thành từng mẩu năm byte rồi xem tên thành phố Huế có còn đúng dấu không.',
  'Sau đó so kết quả khi có tin báo xong với khi đường truyền tự hết giữa chừng.',
  'Cuối cùng, dừng sau hai từ rồi kiểm tra cả phần chữ lẫn số luồng còn mở bên máy chủ.'],
  'Test the reader with five-byte chunks', viec('Build a reader outside React',['Check accents across five-byte chunks','Compare done with a cut stream','Stop after two words and count streams'],'coder/viet'), 8);

them('tom', 'Khay còn đủ đĩa', [
  'Giờ bạn ngồi cuối quầy đã có đủ đĩa trên khay.',
  '{1}Khi chỉ cần theo dõi, mình để trình duyệt tự nối lại, {2}còn khi có câu hỏi thì mình gửi trước rồi đọc dần.',
  '{3}Mỗi lần đọc, mình giữ phần dở và chỉ nối từ trọn vào chữ mới nhất.',
  '{4}Lúc rời ghế mình báo dừng, nhưng nếu khách muốn liên tục đổi món ngay khi bếp đang gửi đĩa thì sao?'],
  'Keep the whole answer on the tray', tom4([['eye','Watch','EventSource',m.lam,m.nenLam],['send','Ask','POST with fetch',m.cam,m.nenCam],['layers','Append','Keep the tail',m.nau,m.nenCam],['square','Cancel','Abort on exit',m.luc,m.nenLuc]],'coder/mung','Next: WebSocket').replaceAll('font-size="38"','font-size="44"'), 8);

