import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 11.2 — Diễn tập tiếp tế bằng giỏ kéo. Số lấy từ: goc/vhl-11-2.vi.txt
export const meta={so:'11.2',slug:'11-02-tiem-loi',web:'vhl-11-2-tiem-loi',ten:'Tiêm lỗi trong lab: kết nối chậm và đứt, tiến trình bị giết, đĩa đầy',en:'Injecting faults in the lab: slow and broken connections, killed processes, full disks',icon:'🧺',moc:'Giữ giỏ ở đâu',sau:'11.3 · Mẫu bền vững qua thí nghiệm',chuong:CH[11],
 bar:[['package','Supplies'],['split','Proxy'],['timer','Timing'],['unplug','Cut'],['server','Processes'],['hard-drive','Quota'],['shield','Safety'],['flag','Practice']],lienKet:[],hoi:['Giỏ chưa về thì gửi phiếu mới nhé?','Có thể bên kho đã giao hàng.','Tra theo mã cũ trước khi gửi lại.']};
const note=(x,y,t,color=m.xam,c=56)=>T(x,y,t,{m:color,c,giua:true});
const basket=(x,y,color)=>'<path d="M'+x+' '+y+' l-92 110 h184 Z" fill="none" stroke="'+color+'" stroke-width="9"/>'+hop(x-102,y+110,204,120,{v:color,n:m.nenCam,day:9})+bt('package',x,y+170,95,color);

them('on', 'Giỏ mắc giữa đường', [
  'Bạn kéo dây mãi mà giỏ tiếp tế vẫn chưa về. Buổi diễn tập mới bắt đầu lúc chín giờ sáng.',
  'Nhìn sang bên kia khe núi, bạn thấy người giữ kho đang thong thả uống nước.',
  'Bạn ấy bảo đã giao từ lâu, còn bạn đang định xin thêm một giỏ y hệt.',
  'Vào lab mình sẽ thử giữ rồi cắt đường chuyển để biết lúc nào gửi lại có thể đặt trùng phòng.'],
  bia('Where is\nthe basket?','Fault injection in the lab',basket(1460,230,m.cam)+nv('builder/ngac',1460,945,420)));

them('day', 'Ba cách mất hàng', [
  'Trước khi xin thêm, bạn xem sợi dây đang ở tình trạng nào nhé.',
  '{1}Có khi kho từ chối ngay, mình còn chưa gửi được phiếu xin hàng.',
  '{2}Có khi phiếu đã đi rồi dây mới đứt, hoặc {3}dây vẫn nguyên mà {a}giỏ cứ đứng giữa đường.',
  'Ứng dụng báo lỗi rất gọn lúc bị từ chối vẫn có thể hết chỗ nhận việc khi nhiều lượt cùng đứng chờ.'],
  'An open line can leave you waiting',
  [260,835,1460].map(x=>'<path d="M'+(x-170)+' 340 h340" stroke="#888" stroke-width="10"/>').join('')+b(1,tron('ban',260,340,75,m.do)+note(260,720,'Refused',m.do))+b(2,hop(1370,282,180,120,{n:'#fff'})+bt('unplug',1460,340,115,m.do)+note(1460,720,'Cut after send',m.do))+b(3,basket(835,340,m.cam)+md('a',note(835,720,'Stalled',m.nau))+note(960,880,'Waiting calls still occupy slots',m.lam)), 1);

them('tram', 'Trạm giữa', [
  'Để tập riêng với một đội, mình đặt trạm trung chuyển giữa đường, nhận phiếu rồi chuyển sang kho.',
  'Trong lab, bên gọi mở đường truyền dữ liệu theo thứ tự, gọi là kết nối TCP. {1}Chương trình nhận rồi chuyển tiếp có tên là {a}proxy.',
  '{2}Nó mở một kết nối khác tới tiến trình trả lời trên cùng máy.',
  'Mỗi kết nối trong bài chỉ trao đổi ngắn một lần, nên bạn theo được cả đường đi lẫn đường về.'],
  'The proxy joins two separate TCP connections',
  (()=>{const S=sodo();return S.nut('u',285,515,'Caller',{ic:'monitor',w:350,h:250,c:54})+b(1,S.nut('p',960,515,'Proxy',{ic:'split',w:350,h:250,c:58,m:m.cam,mk:'a'})+S.day('u','p',{t:'TCP',c:50,hai:true}))+b(2,S.nut('w',1635,515,'Worker',{ic:'server',w:350,h:250,c:54,m:m.luc})+S.day('p','w',{t:'TCP',c:50,hai:true})+note(960,835,'One local exchange per connection'))})(), 2);

them('giu', 'Giữ chiều về', [
  'Bây giờ bạn đứng ở trạm giữa, cứ chuyển phiếu đi như thường.',
  '{1}Kho soạn hàng xong và chuyển giỏ về đến chỗ bạn rồi, {2}bạn mới giữ lại {a}tám mươi phần nghìn giây trong bài thử.',
  'Bấm giờ bên kho thì chẳng thấy quãng đợi ấy đâu.',
  '{3}Mình đo bên gọi từ lúc bắt đầu kết nối tới lúc đóng xong, tính luôn thời gian thiết lập đường đi.'],
  'Delay the reply after the worker finishes',
  tt([['Caller','monitor'],['Proxy','split',m.cam],['Worker','server',m.luc]],[[1,2,'Request'],[2,3,'Forward',1],[3,2,'Done',1,{tra:true}],['ghi',2,'Hold 80 ms',2,{mk:'a'}],[2,1,'Reply and close',3,{tra:true}]]), 2);

them('doan1', 'Xin giỏ nữa không', [
  'Lần này trạm giữ giỏ lâu đến mức bên xin hàng bỏ cuộc, còn kho đã ghi xuất hàng.',
  'Ở LabFlow, hết hạn chờ thì bạn đặt lại bằng mã mới, báo chắc chắn thất bại hay tra theo mã đã gửi?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tra theo mã yêu cầu ban đầu nhé. Phòng có thể đã được giữ rồi.',
  'Nếu gửi lại, mình giữ nguyên mã thao tác. Đổi mã ấy thì có khi cả đội lại chia ra họp ở hai phòng.'],
  'The booking timed out. What now?',
  cau3(hoiH('package'),460,['Retry with a new ID','Declare failure','Look up the original ID'],2,'translator/nghi'), 2);

them('hangso', 'Xếp theo thời gian', [
  'Biết phải đo ở đâu rồi, mình gửi cùng lúc hai mươi lượt và xếp những lượt nhận đúng câu trả lời từ nhanh đến chậm.',
  '{1}Nếu đủ cả hai mươi, lấy hai mươi nhân không phẩy chín năm rồi làm tròn lên.',
  '{2}Mình đọc thời gian ở vị trí {a}thứ mười chín, gọi là phân vị chín mươi lăm theo cách lấy hạng gần nhất.',
  'Lượt cuối chậm thêm vẫn không đổi vị trí mình đọc.'],
  'Rank successful calls from fastest to slowest',
  note(960,295,'20 successful calls',m.lam)+lo(145,440,1630,155,20,20,m.lam)+b(1,note(960,750,'20 × 0.95 = 19',m.nau,72))+b(2,mt(1643,320,1643,427,'',m.do)+md('a',note(960,890,'p95 · time at rank 19',m.do))), 3);

them('cham', 'Hai lô bình thường', [
  'Trong lần đo của bài lab, đủ hai mươi lượt tốt ở cả ba lô trên hình.',
  '{1}Ban đầu là tám phần nghìn giây. {2}Giữ giỏ lại thì tăng lên {a}tám mươi ba phần nghìn giây.',
  '{3}Gỡ lỗi rồi thay tiến trình, mình đo được bảy phần nghìn giây.',
  'Máy bạn có thể cho số khác, nên mình so lô chậm với hai lô bình thường trên cùng máy.'],
  'All 20 replies arrive, but the wait changes',
  cdung([['Before',8,m.lam],['Held reply',83,m.cam,'a'],['After restart',7,m.luc]],{tu:1,h:455,c:56,cn:52,sf:v=>v+' ms'})+note(960,265,'Lab p95 · 20 / 20 each'), 3);

them('cat', 'Cắt chiều đi', [
  'Giờ mình quay lại lô ngay sau lần giữ giỏ, đợi hết lô cũ mới đổi cách thử.',
  '{1}Trạm nhận phiếu rồi cắt đường ngay, {a}chưa chuyển gì sang kho.',
  '{2}Cả hai mươi lượt đều hỏng và lần này mình biết tiến trình phía sau chưa nhận được yêu cầu nào.',
  'Nhìn mỗi số lượt hỏng, bạn khó phân biệt cảnh này với lúc kho đã giao mà giỏ không về.'],
  'Cut before forwarding and the worker sees nothing',
  (()=>{const S=sodo();return S.nut('p',930,500,'Relay',{w:390,h:255,c:58,ic:'split',m:m.cam})+S.nut('w',1600,500,'Worker',{w:380,h:255,c:56,ic:'server',mo:true})+b(1,S.nut('u',315,500,'Caller',{w:380,h:255,c:56,ic:'monitor'})+S.day('u','p')+bt('scissors',1260,500,145,m.do)+md('a',note(1460,785,'Nothing forwarded',m.do)))+b(2,note(465,785,'0 / 20 good',m.do,70))})(), 4);

them('doan2', 'Cột trống', [
  'Người làm báo cáo hỏi mình, cả lô hỏng thế thì điền thời gian nào cho các lượt tốt?',
  'Bạn chọn không giây, lấy hạn chờ nửa giây hay để là không có số liệu?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Không có số liệu vì chẳng còn lượt tốt nào để xếp hạng.',
  'Hạn chờ là quy định của bên gọi, còn ghi không giây thì lô hỏng bỗng thành nhà vô địch.'],
  'Zero successes. What goes in the p95 column?',
  cau3(hoiH('timer'),460,['0 seconds','500 ms','NA'],2,'tutor/ngac'), 4);

them('mat', 'Đổi người giữ kho', [
  'Muốn biết chuyện gì xảy ra khi người giữ kho rời vị trí, mình phải nối lại dây trước.',
  '{1}Trong lab, nhóm thử trả trạm về bình thường rồi buộc tiến trình con dừng ngay bằng tín hiệu SIGKILL.',
  '{2}Đợi nó thoát hẳn mới đo, cả lô lại thất bại.',
  '{3}Khởi động tiến trình thay thế thì {a}đủ hai mươi lượt nhận đúng câu trả lời.'],
  'Restore the route before stopping the worker',
  truc(220,610,1480,[[.08,'Route restored'],[.5,'Worker gone'],[.92,'New worker']],{c:46})+b(1,bt('link',338,405,175,m.lam)+bt('server-off',960,405,175,m.do))+b(2,note(960,830,'0 / 20',m.do,72))+b(3,bt('server',1582,405,175,m.luc)+md('a',note(1582,830,'20 / 20',m.luc,72))), 5);

them('sao', 'Kho phụ nghỉ', [
  'Bây giờ có thêm một kho phụ, mình thử kéo giỏ trực tiếp từ đó rồi cho kho phụ nghỉ.',
  '{1}Đường phụ mất hết lượt tốt, còn {2}đường chính vẫn đủ {a}hai mươi trên hai mươi.',
  'Nhưng hai tiến trình chỉ biết trả cùng một câu mẫu, chẳng có dữ liệu nào được chép qua cả.',
  'Nếu chỉ cần nhắc lại câu mẫu thì mình cũng làm bản sao được đấy.'],
  'The primary still answers when the copy stops',
  note(960,280,'Separate workers · same canned reply')+b(1,doimay(225,365,520,320,1,{hong:[0]})+note(485,810,'Copy down · 0 / 20',m.do))+b(2,bt('split',960,535,135,m.nhat)+doimay(1135,365,520,320,1,{m:m.luc})+md('a',note(1395,810,'Primary · 20 / 20',m.luc))), 5);

them('cho', 'Giỏ có hạn', [
  'Giỏ kéo có vạch sức chứa, nên bạn có thể tập xử lý hết chỗ mà chẳng cần đổ đầy cả kho.',
  '{1}Trong mô phỏng, ứng dụng cho dùng một trăm đơn vị, lần đầu lấy sáu mươi.',
  '{2}Xin thêm năm mươi thì tổng thành một trăm mười nên bị từ chối trọn lượt.',
  '{3}Chỗ đã dùng vẫn là sáu mươi, thành ra {a}bốn mươi cuối cùng vừa khít.'],
  'Refusing a load leaves the basket unchanged',
  note(960,265,'Application quota · 100 units')+b(1,muc(185,425,1550,'Accepted',.6,'60 / 100',{c:51,h:85}))+b(2,note(960,650,'60 + 50 = 110 · refused',m.do,66))+phan(185,765,1550,130,[['60 kept',60,m.lam,1],['40 added',40,m.luc,3,'a']]), 6);

them('tep', 'Đĩa thật', [
  'Cái vạch trên giỏ chỉ cho mình biết ứng dụng có từ chối đúng lúc không.',
  '{1}Đĩa thật hết chỗ có thể khiến một tệp chỉ ghi được một phần, điều mô phỏng vừa rồi chưa thử.',
  '{2}Nếu LabFlow lưu tệp rồi mới ghi vào bảng, mình thử cho bước lưu thất bại.',
  'Rồi mình thử mở {a}từng tệp mà ứng dụng báo đã lưu xong, xem người đọc có nhận đủ nội dung không.'],
  'Does the reader get the whole file?',
  bt('hard-drive',305,495,240,m.lam)+note(305,720,'Full disk')+b(1,mt(480,495,780,495)+bt('file-warning',960,495,225,m.do)+note(960,720,'Partial write',m.do))+b(2,mt(1140,495,1430,495,'',m.do)+bt('table',1600,495,220,m.nau)+md('a',note(1600,720,'Listed as ready?',m.do,50))+note(960,880,'Open the file and check all its contents',m.luc)), 6);

them('huy', 'Bên nào đã nghỉ', [
  'Có bạn đã buông dây về ăn trưa mà bên kho vẫn soạn hàng cho bạn ấy.',
  '{1}Mình hẹn giờ báo huỷ sau hai trăm phần nghìn giây.',
  'Nhưng có khi giỏ về muộn mà chuông còn chưa reo.',
  '{2}Vậy lúc nhận giỏ, mình nhìn đồng hồ. Quá hạn thì mình bỏ kết quả ấy.',
  '{3}Còn muốn biết kho đã rảnh chưa, mình xem {a}bên dịch vụ còn bao nhiêu việc đang chạy.'],
  'The caller can quit while work continues',
  tt([['Caller','monitor'],['Service','server',m.cam]],[[1,2,'Read'],['ghi',1,'Set timer · 200 ms',1],[2,1,'Reply before timer fires',2,{tra:true}],['ghi',1,'Check elapsed time',2,{m:m.do}],['ghi',2,'Still working?',3,{mk:'a'}]],{c:48}), 7);

them('cty', 'Ai trả lời', [
  'Ở công ty, trước khi công nhận hệ thống đã chuyển sang máy dự phòng, bạn trực hỏi máy nào vừa trả lời.',
  '{1}Đội dữ liệu đối chiếu với một lượt ghi đã biết, còn mình giữ một kết nối cũ qua lúc đổi đường.',
  '{2}Kết nối mới đi qua trạm giữa nhưng {a}đường cũ có thể vẫn đi thẳng.',
  'Khởi động lại hết thì mình vô tình dọn mất chính thứ cần xem.'],
  'An old connection may bypass the new proxy',
  bt('monitor',270,580,190,m.lam)+bt('database',1650,580,190,m.luc)+b(1,mt(380,520,1540,520,'',m.nau,{cong:420})+md('a',note(960,250,'Existing connection',m.nau)))+b(2,bt('split',960,710,165,m.cam)+mt(375,640,835,710,'New',m.lam,{dy:75})+mt(1085,710,1545,640,'Via proxy',m.lam,{dy:75})+note(960,885,'Verify server identity and a known write',m.luc,50)), 7);

them('kexau', 'Đầu dây bên kia', [
  'Nếu ai cũng được buộc đầu dây sang kho mình thích thì trạm diễn tập có thể chuyển hàng ra ngoài sân tập.',
  '{1}Kẻ xấu cũng có thể lợi dụng quyền chọn đích để chuyển yêu cầu tới nơi ngoài phạm vi cho phép.',
  '{2}Mình chỉ nhận kết nối cục bộ, cố định đích là {a}tiến trình con của lab.',
  'Khi thoát, chương trình đóng các kết nối và chỉ dừng những tiến trình con nó tạo.'],
  'Limit the relay to the lab worker',
  vung(125,280,1100,590,'Local only',m.lam,{c:48})+bt('split',350,560,190,m.cam)+b(1,bt('ban',1365,560,160,m.do)+bt('globe',1645,560,175,m.do)+note(1590,760,'Outside',m.do))+b(2,mt(490,560,820,560,'Pinned',m.luc)+bt('server',980,560,185,m.luc)+md('a',note(960,765,'Lab child',m.luc))), 7);

them('pv', 'Phỏng vấn', [
  'Bên phỏng vấn hỏi, em đã thử tắt hẳn rồi, còn làm chậm làm gì nữa?',
  '{1}Em muốn biết mỗi lượt {a}giữ kết nối bao lâu và người khác có lấy được chỗ không.',
  'Tắt hẳn có thể báo lỗi ngay, còn lúc chậm thì cả nhóm kết nối có thể bị giữ hết.',
  '{2}Nếu em chỉ bảo cả hai cùng báo lỗi thì mình bỏ sót đúng quãng chờ ấy.'],
  '“Why test a slow worker as well as a dead one?”',
  pvH('timer','Measure how long each slot stays busy.','“Both just cause errors.”'), 8);

them('bt', 'Lượt kéo của bạn', [
  'Bạn thử tăng thời gian giữ giỏ rồi so với hai lô bình thường trên máy của bạn nhé.',
  'Khi đọc phân vị, đặt số lượt tốt ngay bên cạnh để biết mình còn đang đo ai.',
  'Tiếp đó đổi lượt xin cuối thành bốn mươi mốt và xem dung lượng đã dùng.',
  'Cuối cùng vẽ đường đặt phòng, đánh dấu nơi có thể mất xác nhận sau khi đã ghi.'],
  'Change one condition per batch',
  viec('Run the supply drill',['Compare delay and success counts','Request 41 last and check usage','Mark where a reply can vanish'],'coder/viet'), 8);

them('tom', 'Kéo giỏ về', [
  'Trước khi cất dây, {1}mình ghi rõ giữ giỏ chiều về hay cắt chiều đi.',
  '{2}Mình đo bên gọi cùng số lượt tốt, {3}tách mất tiến trình khỏi mất dữ liệu và {4}phân biệt hạn mức với đĩa thật.',
  'Nhưng nếu cứ thấy giỏ chậm là cả đội gửi thêm phiếu thì kho còn làm nổi không?',
  'Lần tới ở võ đường, mình thử bốn cách để người đến sau vẫn có chỗ tập.'],
  'Follow the basket both ways',
  tom4([['split','Fault','Which direction?',m.cam,m.nenCam],['timer','Timing','Count successes',m.lam,m.nenLam],['server','Process','Check the data',m.luc,m.nenLuc],['hard-drive','Quota','Real disks differ',m.nau,m.nenCam]],'coder/mung','Next: resilience').replaceAll('font-size="38"','font-size="44"'), 8);
