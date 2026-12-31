import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 12.2 — Cuộn chỉ cuối ở đâu. Số lấy từ: goc/vhl-12-2.vi.txt
export const meta = {so:"12.2",slug:"12-02-crowdstrike-2024",web:"vhl-12-2-crowdstrike-2024",
 ten:"CrowdStrike, 07/2024: một tệp nội dung, hàng triệu máy Windows và phát hành từng bước cho cả dữ liệu",
 en:"CrowdStrike, July 2024: one content file, millions of Windows machines and staged rollout for data",chuong:CH[12],
 icon:'🧵',moc:'Quy tắc và bộ đọc',sau:'12.3 · Cloudflare và AWS',
 bar:[['shirt','Pattern'],['clock','Window'],['asterisk','Wildcard'],['flask-conical','Lab'],['pause','Hold'],['wrench','Recovery'],['shield-check','Trust'],['flag','Practice']],lienKet:[],
 hoi:['Bộ kiểm gật đầu rồi, vì sao máy vẫn lỗi?','Mẫu khai nhiều trường hơn số đầu vào thực tế.','Thử phép so ở trường cuối trên từng đời bộ đọc.']};
const chu=(x,y,s,mau=m.xam,c=60)=>T(x,y,s,{m:mau,c,giua:true});
const chi=(x,y,col)=>hop(x-65,y-95,130,190,{n:col,r:12})+[-95,95].map(d=>hop(x-83,y+d-12,166,24,{n:m.nau,r:9})).join('')+[-60,-20,20,60].map(d=>'<path d="M'+(x-55)+' '+(y+d)+' l110 -15" stroke="white" opacity=".65" stroke-width="7"/>').join('');

them('on','Chiếc áo chưa thêu',[
  'Bạn vừa nạp mẫu hoa mới thì cả dãy máy thêu cùng dừng. Xưởng mới mở lúc bảy giờ sáng.',
  'Trong câu chuyện này, chẳng ai thay máy hay động đến một con ốc nào.',
  'Bạn cầm tờ mẫu mỏng tang mà phải đi kiểm từng chiếc máy trong xưởng.',
  'Qua sự cố CrowdStrike, mình sẽ tìm chỗ mẫu và máy hiểu khác nhau. Rồi mình thử mẫu sao cho ít máy gặp lỗi nhất.'],
  bia('Same machine,\nnew pattern','CrowdStrike · July 2024',chi(1460,355,TIM)+nv('builder/ngac',1460,945,400)));

them('chi','Chỉ màu nào cũng được',[
  'Trên tờ mẫu của xưởng, mỗi ô ghi một yêu cầu về màu của cuộn chỉ ở vị trí tương ứng.',
  '{1}Riêng ô cuối có dấu sao, nghĩa là màu nào cũng được nên bạn chẳng cần ngẩng lên nhìn.',
  '{2}Mẫu mới đòi {a}chỉ xanh ở ô cuối, bạn mới phát hiện giá chỉ kết thúc ngay trước chỗ đó.',
  'Hoá ra bấy lâu mình gật đầu rất tự tin với cả một khoảng không.'],
  'The last spool was never there',
  [350,750,1150].map((x,i)=>chi(x,410,[TIM,m.cam,m.luc][i])).join('')+'<path d="M165 557 H1330" stroke="#705339" stroke-width="19"/>'+chu(750,710,'End of the thread rack')+b(1,bt('asterisk',1550,390,175,m.nau)+chu(1550,570,'Any colour',m.nau,50))+b(2,md('a',chu(1550,720,'Blue?',m.lam,75))+chu(960,880,'A specific colour forces a check',m.do)), 1);

them('gio','Đồng hồ của bên phát',[
  'Rời xưởng thêu, mình đặt hai mốc trong báo cáo sơ bộ của CrowdStrike lên cùng một trục thời gian.',
  'Hôm ấy là ngày mười chín tháng bảy năm hai nghìn không trăm hai mươi tư. {1}Hãng phát hành nội dung phản ứng nhanh lúc bốn giờ chín phút.',
  '{2}Đến năm giờ hai mươi bảy phút, hãng {a}hoàn tác phần lỗi.',
  'Cả hai mốc đều dùng UTC, giờ chuẩn chung để so thời điểm ở các múi giờ khác nhau.'],
  'CrowdStrike released and then reverted content',
  chu(960,305,'19 July 2024 · UTC',m.lam,72)+truc(305,660,1290,[[0,'04:09'],[1,'05:27']],{c:63})+b(1,bt('send',305,490,175,m.cam)+chu(305,860,'Release'))+b(2,bt('undo',1595,490,175,m.luc)+md('a',chu(1595,860,'Revert',m.luc))), 2);

them('phut','Khoảng giữa hai mốc',[
  'Bạn lấy bốn giờ chín phút làm điểm xuất phát, đi tới {1}năm giờ chín phút là tròn một giờ.',
  'Đổi ra sáu mươi phút rồi {2}cộng thêm mười tám phút nữa, mình được {a}bảy mươi tám phút.',
  'Đồng hồ này đo khoảng từ phát hành tới hoàn tác. Còn bao giờ máy của bạn dùng lại được thì mình chưa biết.'],
  'The release window lasted 78 minutes',
  chu(960,295,'04:09 to 05:27 UTC')+phan(140,410,1640,175,[['To 05:09 · 60 min',60,m.lam,1],['18 min',18,m.cam,2]],{c:58})+b(2,md('a',chu(960,730,'60 + 18 = 78 minutes',m.nau,76))+chu(960,880,'Device recovery time unknown',m.xam,52)), 2);

them('pham','Máy nào trong khoảng ấy',[
  'Muốn biết máy nào nằm trong phạm vi sự cố, mình còn cần biết máy đang chạy gì.',
  '{1}Đó là máy Windows chạy phần mềm cảm biến từ bản bảy chấm mười một trở lên, có kết nối trong khoảng ấy và nhận bản cập nhật.',
  '{2}Microsoft ước tính khoảng {a}tám triệu rưỡi thiết bị chịu ảnh hưởng.',
  'Con số này cũng chưa cho biết có bao nhiêu máy cần người đến sửa tận nơi.'],
  'Which Windows devices were in scope?',
  doimay(175,255,1570,245,7)+b(1,chu(960,590,'Sensor 7.11+ · Online · Update received',m.lam,61))+b(2,md('a',chu(960,765,'About 8.5 million devices',m.do,82))+chu(960,890,'Microsoft estimate',m.nau,51)), 2);

them('mau','Từ mẫu đến máy',[
  'Quay lại tờ mẫu, máy thêu vốn đã biết kiểm màu, còn mỗi bông hoa lại cần màu khác nhau.',
  'Cảm biến Falcon cũng có sẵn những phép kiểm trong chương trình.',
  '{1}Mỗi loại mẫu liệt kê những ô dữ liệu cảm biến có thể kiểm tra. Mỗi ô gọi là một trường.',
  '{2}Bản mẫu cụ thể đặt {a}điều kiện cho từng trường, nên đổi nội dung đã đủ để máy xử lý khác đi.'],
  'Content selects what existing code checks',
  (()=>{const S=sodo();return S.nut('r',1500,540,'Reader',{ic:'cpu',w:540,h:325,c:68})+b(1,S.nut('t',420,360,'Template type',{w:585,h:245,c:56,p:'Declares fields',cp:46,ic:'list'})+S.day('t','r'))+b(2,S.nut('i',420,780,'Instance',{w:585,h:245,c:58,p:'Sets conditions',cp:46,ic:'file-text',mk:'a'})+S.day('i','r')+chu(1500,820,'Same code',m.lam));})(), 3);

them('lech','Thiếu một đầu vào',[
  'Báo cáo nguyên nhân ngày sáu tháng tám giải thích chỗ lệch ở mẫu dùng cho việc trao đổi giữa các tiến trình.',
  'Việc trao đổi ấy gọi tắt là IPC, còn mẫu thì {1}khai hai mươi mốt trường đầu vào.',
  '{2}Khi chạy, mã cảm biến chỉ đưa ra {a}hai mươi giá trị.',
  'Bạn nhìn sát mép phải nhé, mẫu đòi ô thứ hai mươi mốt mà hàng dưới lại trống. Giá chỉ hết chỗ rồi đấy.'],
  'The IPC template expected one more field',
  chu(960,290,'6 August 2024 · Root cause report',m.nau)+b(1,chu(540,440,'Declared fields · 21',m.lam)+lo(155,505,1610,117,21,21,m.lam))+b(2,md('a',chu(550,738,'Runtime inputs · 20',m.luc))+lo(155,795,1610,117,21,20,m.luc)+bt('arrow-down',1710,711,120,m.do)), 3);

them('doan1','Mẫu cũ đã thử gì',[
  'Các tệp trước có dấu sao ở vị trí cuối mà vẫn chạy được.',
  'Theo bạn, máy đã tự thêm một giá trị, bỏ qua phép đọc hay tìm thấy một cuộn chỉ bí mật?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Dấu sao cho phép khớp mà bỏ qua phép đọc, nên chẳng cần thêm giá trị nào và giá chỉ cũng chẳng có ngăn bí mật.'],
  'How did the old pattern work?',
  cau3(hoiH('asterisk'),460,['Add a value','Skip the read','Find a hidden spool'],1,'tutor/nghi'), 3);

them('doc','Lần phải so thật',[
  'Ngày mười chín tháng bảy có hai bản mẫu mới, và {1}một bản có vấn đề vẫn qua vì bộ kiểm có lỗi.',
  '{2}Bộ diễn giải nạp quy tắc từ Channel File hai trăm chín mươi mốt. Lần này nó phải so giá trị ở {a}vị trí thứ hai mươi mốt.',
  '{3}Bộ diễn giải đọc quá giới hạn đầu vào, gây ra một lỗi khiến Windows sập.',
  'Lần này câu hỏi về màu chỉ buộc mình phải nhìn lên giá.'],
  'A real comparison exposed the missing input',
  tt([['Validator','list'],['Reader','cpu',TIM],['Inputs','database',m.lam]],[[1,2,'Channel File 291',1],[2,3,'Read field 21',2,{mk:'a'}],[3,2,'Out of bounds',3,{rot:true,m:m.do}],['ghi',2,'Windows crash',3,{m:m.do}]],{c:49}), 3);

them('thu','Lab danh sách',[
  'Để xem tận mắt, mình thay giá chỉ bằng danh sách hai mươi giá trị trong lab.',
  '{1}Bộ kiểm chỉ đếm quy tắc nên cả hai mẫu đều qua. Mẫu toàn dấu sao chạy trên một trăm máy giả mà chẳng gặp lỗi.',
  '{2}Đổi riêng ô cuối thành điều kiện cụ thể rồi gửi cùng lúc, {a}cả trăm máy giả báo lỗi.',
  'Python báo lỗi khi đọc quá cuối danh sách, còn chương trình bắt lỗi ấy để đếm số máy bị ảnh hưởng.'],
  'Both patterns pass the lab validator',
  bang2(['Last rule','Delivered','Errors'],[['Wildcard','100','0',m.luc],['Compare','100','100',m.do,['a',2]]],{tu:1,chia:[.4,.3,.3],c:68,cao:535})+chu(960,865,'Python lab · 20 inputs per simulated machine',m.lam,53), 4);

them('dot','Chặn sau năm máy',[
  'Thay vì gửi cả xưởng, trong lab mình chia một trăm máy thành các đợt năm, hai mươi rồi bảy mươi lăm.',
  '{1}Cả năm máy đầu báo lỗi nên mình dừng luôn, lấy một trăm trừ năm còn {a}chín mươi lăm máy chưa nhận.',
  '{2}Thử thêm bước so số quy tắc với số đầu vào thì gói bị chặn ngay trước khi gửi.',
  'Chia đợt vẫn có giá vì nhóm đầu đã gặp lỗi rồi.'],
  'Stopping after five protects the other 95',
  luoi(125,245,645,[])+b(1,luoi(125,245,645,[[5,m.do]])+chu(1280,360,'Lab · 5 errors',m.do,67)+md('a',chu(1280,515,'100 − 5 = 95 held',m.lam,72)))+b(2,chu(1280,720,'Check 21 against 20',m.nau)+chu(1280,845,'0 delivered',m.luc,73)), 4);

them('chot','Ba chỗ chặn',[
  'Sau sự cố, CrowdStrike bổ sung những cách chặn ở các thời điểm khác nhau.',
  '{1}Khi chuyển mã thành chương trình, tức lúc biên dịch, có bước kiểm số trường.',
  '{2}Khi chạy, bộ đọc kiểm {a}giới hạn đầu vào, như nhìn xem giá còn chỗ rồi mới với tay lấy chỉ.',
  '{3}Còn lúc đưa nội dung ra cho nhiều máy, hãng phát hành theo từng đợt.'],
  'Three safeguards catch different problems',
  hang([['code','Compile','Check field count',m.lam],['cpu','Run','Check bounds',m.luc,'a'],['send','Release','Limit each batch',m.nau]],{tu:1,c:70,cp:58,wt:630}), 4);

them('doan2','Bốn tin vui',[
  'Đổi sang ví dụ khác nhé, bạn giao gói cho năm máy thử rồi nhận bốn tin báo khởi động tốt.',
  'Bảng hiện bốn trên bốn đều khoẻ, bạn mở đợt sau, giữ lại hay kết luận máy cuối đã hỏng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình giữ lại vì bảng chỉ đếm máy trả lời, còn im lặng thì chưa đủ biết máy cuối khoẻ hay hỏng.'],
  'Five deliveries and four good reports',
  cau3(hoiH('mail'),460,['Expand now','Hold the next batch','Declare a failure'],1,'buddy/ngac'), 5);

them('im','Đếm cả máy im',[
  'Mình ghi trên bảng số máy đã nhận gói trước, rồi mới tô màu cho từng máy trả lời.',
  '{1}Bốn máy báo tốt trên năm máy đã nhận, vậy vẫn {a}thiếu một báo cáo.',
  '{2}Bạn trực xem lần cuối máy ấy báo còn hoạt động là lúc nào và tìm bằng chứng đã xử lý đúng một quy tắc đại diện.',
  'Chỉ bật được máy mà chưa thêu nổi bông hoa nào thì mình vẫn chờ.'],
  'Use deliveries as the denominator',
  doimay(115,245,1690,266,5)+b(1,[0,1,2,3].map(i=>bt('check',284+i*338,594,100,m.luc)).join('')+md('a',chu(1636,594,'?',m.nau,95))+chu(960,722,'4 of 5 reported · 1 unknown',m.nau,63))+b(2,chu(960,865,'Last signal · Representative rule result',m.lam)), 5);

them('cty','Chọn máy thêu thử',[
  'Ở công ty, mình nhờ người phụ trách phát hành chọn nhóm đầu có đủ các đời bộ đọc và môi trường đang dùng.',
  '{1}Với mỗi nhóm, thử đúng điều kiện buộc đọc ô cuối, vì chọn toàn máy chỉ đi qua dấu sao thì dễ bỏ sót lỗi.',
  '{2}Ngoài đếm ô, đội còn so {a}tên theo thứ tự để bắt cả trường hợp hai ô đổi chỗ.'],
  'A matching count can hide swapped fields',
  chu(960,290,'LabFlow · Same count',m.lam)+b(1,chu(345,465,'Reader')+chu(345,800,'Pattern')+['Room','Time'].map((s,i)=>o2(680+i*580,370,470,160,s,'',m.lam,{c:64})).join(''))+b(2,md('a',['Time','Room'].map((s,i)=>o2(680+i*580,720,470,160,s,'',m.do,{c:64})+bt('x',915+i*580,625,95,m.do)).join(''))), 5);

them('bancu','Bản sửa ở ngoài',[
  'Còn một lý do để giữ mẫu cũ ngay tại xưởng, bạn thử nghĩ tới máy dừng từ lúc khởi động.',
  '{1}Máy chủ đã thu hồi gói lỗi nhưng chương trình trên máy bạn chưa chạy tới bước tải bản sửa.',
  '{2}Vì vậy khi lập kế hoạch, mình giữ {a}bản tốt tại máy và chuẩn bị cả cách sửa riêng từng chiếc.',
  'Đây là tình huống dự phòng, chưa thể suy ra mọi máy trong sự cố đều cần sửa tay.'],
  'A stalled startup can keep the fix out of reach',
  (()=>{const S=sodo();return S.nut('s',365,455,'Server',{w:460,h:270,ic:'server',c:64})+S.nut('p',1510,455,'Device',{w:490,h:270,ic:'monitor',c:63})+b(1,mt(1220,455,785,455,'Update stalled',m.do,{c:55,dy:-100})+tron('x',695,455,65,m.do))+b(2,S.nut('l',1510,810,'Local copy',{w:510,h:205,c:55,ic:'file-check',mk:'a',m:m.luc})+S.day('l','p',{m:m.luc})+chu(615,820,'Plan independent recovery',m.nau,59));})(), 6);

them('kexau','Mẫu được phép gửi',[
  'Nếu ai đó chiếm được quyền gửi mẫu, họ có thể phát tán quy tắc gây lỗi tới nhiều máy.',
  '{1}Mình yêu cầu duyệt, lưu phiên bản và kiểm chữ ký để chặn gói không được xác thực.',
  '{2}Nhưng một gói ký đúng vẫn có thể đòi cuộn chỉ nằm ngoài giá, nên trước khi kích hoạt mình kiểm cả {a}khả năng tương thích với máy nhận.'],
  'A valid signature cannot guarantee a fit',
  tt([['Package','file-text'],['Checks','shield-check',m.lam],['Device','monitor',m.luc]],[[1,2,'Unsigned',1],['ghi',2,'Reject',1,{m:m.do}],[1,2,'Signed',2],['ghi',2,'Wrong fields',2,{mk:'a',m:m.do}],[2,3,'Blocked',2,{rot:true,m:m.do}]],{c:48}), 7);

them('pv','Phỏng vấn',[
  'Anh chỉ đổi dữ liệu thôi, sao em lại xin thời gian phát hành từng đợt?',
  '{1}Vì máy dùng dữ liệu ấy ngay lúc khởi động, em muốn thấy nhóm đầu {a}chạy được quy tắc mới rồi mới mở rộng.',
  'Đợt sau phải chờ thêm, nhưng nếu nhóm đầu gặp lỗi thì mình còn kịp dừng trước khi gửi tiếp.',
  '{2}Em mà chỉ báo máy chủ đã gửi xong thì anh vẫn chưa biết bên nhận có chạy được không.'],
  '“Why stage a data update?”',
  pvH('cpu','Show the new rule running on devices','“Delivery succeeded”',{c:53}), 8);

them('bt','Tự thử ô cuối',[
  'Bạn chạy lab rồi đối chiếu số máy chưa nhận gói giữa lần gửi một lượt và lần chia đợt.',
  'Tiếp theo, đổi ô cuối về dấu sao, giữ bước kiểm bổ sung rồi đoán xem gói có đi được không trước khi chạy lại.',
  'Với LabFlow, chọn bộ quy tắc nạp lúc khởi động và viết điều kiện giữ đợt sau nếu thiếu báo cáo.'],
  'Try the wildcard with the guard still on',
  viec('Change one rule in the lab',['Count machines spared','Restore the star and predict delivery','Write a hold rule for LabFlow'],'coder/viet'), 8);

them('tom','Trở lại xưởng',[
  'Trước khi cho cả xưởng chạy, {1}so mẫu với đầu vào thật và {2}thử một lần buộc máy nhìn tới cuộn chỉ cuối.',
  '{3}Chia đợt rồi chờ bằng chứng từ bên nhận, {4}đồng thời giữ bản tốt ngay tại máy để còn đường lui.',
  'Bài sau, nếu tệp cấu hình vượt giới hạn rồi lan khắp mạng, hay hai chương trình cùng sửa một danh sách, mình chặn ở đâu?'],
  'What has the machine actually done?',
  tom4([['list','Inputs','Count and order',m.lam,m.nenLam],['asterisk','Last field','Force a read',m.nau,m.nenCam],['pause','Batches','Wait for proof',m.luc,m.nenLuc],['copy','Recovery','Keep a copy',m.do,m.nenDo]],'coder/mung','Next: Cloudflare').replaceAll('font-size="38"','font-size="44"'), 8);
