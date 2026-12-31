import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 4.5 — Kiểm trước khi nhận, dừng ở vùng đầu và khôi phục bằng bản mới. Số lấy từ: goc/vhl-4-5.vi.txt, ví dụ sức chịu, hai bài thử và sự cố Cloudflare.
export const meta = {so:'4.5',slug:'04-05-cau-hinh',web:'vhl-4-5-cau-hinh',ten:'Ai đóng cả bốn cửa?',en:'Who closed all four doors?',icon:'🎟️',moc:'Kiểm, phát và lùi cấu hình',sau:'5.1 · Nhân bản streaming trong vận hành',chuong:CH[4],
  bar:[['door-closed','Four doors'],['file-check','Validation'],['server','Capacity'],['send','Rollout'],['history','Rollback'],['eye','Live checks'],['shield','Access'],['flag','Your turn']],
  lienKet:[['Kiểm thử','cuongthai.com/courses/testing','maycu']],
  hoi:['Đang dùng bản hai, sao không gửi lại bản một để lùi?', 'Bên nhận phải từ chối bản cũ đến muộn. Hãy phát lại giá trị tốt trong bản có số cao hơn.', 'Kiểm tra giá trị thật trên máy và thử lại lượt đặt từng gặp lỗi.']};

const note = (x,y,t,color=m.xam,c=54) => T(x,y,t,{c,m:color,giua:true});
const gate = (x,y,color,t) => bt('door-closed',x,y,180,color)+note(x,y+150,t,color,50);
const sheet = (x,y,rev,limit,color) => hop(x,y,400,365,{n:'#fff',v:color,day:7,r:20})
  + bt('file-text',x+200,y+85,120,color)+note(x+200,y+205,'Revision '+rev,color,50)+note(x+200,y+295,'Limit '+limit,color,64);

them('on','Chẳng ai được vào',[
  'Đến giờ mở cửa, kỹ thuật viên đang kiểm lại số ghế nên bạn trực muốn cho sinh viên vào đặt phòng chậm hơn một chút.',
  'Bạn ấy nhập số không vào ô giới hạn, rồi vài giây sau cả bốn vùng của LabFlow đều hiện trang chờ.',
  'Máy hiểu rất đúng là chẳng ai được vào, còn bạn trực thì chỉ muốn giảm tốc độ.',
  'Mình cùng viết cách kiểm trước khi nhận, dừng ở vùng đầu và lùi cấu hình nhé.'],
  bia('Who closed\nall four doors?', 'One setting sent every student to the waiting page',bt('door-closed',1460,350,235,m.do)+nv('translator/lo',1460,945,385)));

them('phieu','Phiếu gửi tới cửa rạp',[
  'Một rạp hát có bốn cửa cùng nhận phiếu điều hành, trên đó ghi số khách được vào cùng lúc và thời gian chờ.',
  '{1}Người ở cửa đọc phiếu rất dễ, nhưng {2}thấy giới hạn bằng {a}không thì phải hỏi lại trước khi gạt phiếu cũ đi.',
  'Với phần mềm, tệp chứa các giá trị như thế gọi là cấu hình, và đôi khi nó tới mọi máy chỉ trong vài giây.'],
  'A readable instruction can still be wrong',
  bt('mail',290,515,245,m.nau)+note(290,750,'New instructions',m.nau,48)
  + b(1,mt(450,515,720,515,'',m.nau)+sheet(760,340,2,0,m.cam))
  + b(2,mt(1190,515,1440,515,'',m.do)+gate(1580,515,m.do,'Nobody enters')+md('a',note(960,845,'Check the meaning first',m.do,60))),1);

them('bo','Cả bộ đi cùng nhau',[
  'Bạn thử lấy giới hạn ở phiếu mới rồi ghép với thời gian chờ ở phiếu cũ xem, có khi chẳng ai từng thử cách ghép ấy.',
  '{1}Vì vậy mình đánh số từng bộ giá trị đi cùng nhau, gọi số đó là {a}phiên bản.',
  '{2}Việc đưa từng bộ tới các máy theo thứ tự mình kiểm soát gọi là triển khai cấu hình.',
  'Chuyển nhanh giúp tắt phần đang tốn sức, nhưng một lỗi cũng đi nhanh như vậy.'],
  'Keep related settings in one revision',
  (()=>{const S=sodo();
    return S.nut('f',315,540,'Settings',{ic:'file-text',w:400,c:50,m:m.nau})+S.nut('a',1570,540,'Receiver',{loai:'app',w:410,c:50})
    + b(1,md('a',note(930,320,'One revision',m.cam,68))+note(930,435,'Limit and wait time',m.cam,52))
    + b(2,S.day('f','a',{t:'Send together',c:52,m:m.luc})+note(960,820,'Test the pair as a unit',m.lam,60));})(),1);

them('size','Phong bì nhỏ',[
  'Trước khi đọc phiếu, bạn nhìn xem nó có vừa chỗ nhận không, vì một phong bì nhỏ vẫn có thể chứa tờ giấy gấp rất nhiều lần.',
  '{1}Bên nhận thật phải giới hạn số byte {a}ngay lúc đọc, trước khi dành ra vùng nhớ lớn.',
  '{2}Giải nén tới đâu, mình đếm số byte tới đó. Vượt giới hạn là dừng ngay.'],
  'Limit input and output as you decompress',
  bt('mail',280,540,210,m.nau)+note(280,735,'Incoming file',m.nau,48)
  + b(1,mt(420,540,660,540,'',m.cam)+bt('ruler',815,540,215,m.cam)+md('a',note(815,735,'Cap while reading',m.cam,48)))
  + b(2,mt(965,540,1190,540,'',m.lam)+bt('file-text',1495,500,400,m.lam)+note(1495,805,'Stop at the output limit',m.lam,50)),2);

them('doan1','Số không lọt qua đâu',[
  'Phiếu vừa đủ nhỏ, chữ viết rõ ràng và ô giới hạn ghi số không.',
  'Bước nào phát hiện lỗi, một là kiểm cách viết, hai là kiểm kiểu dữ liệu hay ba là kiểm khoảng giá trị cho phép?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn ba, vì máy đọc được số không và nó đúng là số nguyên.',
  'Giá trị ấy đóng cửa khi bạn chỉ muốn cho khách đi chậm hơn.'],
  'Which check catches an unwanted zero?',cau3(hoiH('file-check'),460,['Syntax','Data type','Allowed range'],2,'researcher/ngac'),2);

them('kiem','Bốn lần nhìn một phiếu',[
  'Sau khi kiểm kích thước, mình {1}thử đọc tệp xem cách viết có đúng cú pháp không.',
  '{2}Đọc được rồi thì kiểm cấu trúc, nghĩa là đủ các ô bắt buộc và từng ô có đúng kiểu.',
  '{3}Cuối cùng mới xét {a}ý nghĩa, chẳng hạn giới hạn phải nằm trong khoảng cho phép.',
  'Trong ví dụ này, số không đã đi qua hai cửa đầu với vẻ mặt rất ngay thẳng.'],
  'A valid number can fail the range check',
  note(960,280,'Limit = 0',m.nau,76)
  + b(1,tron('check',335,540,110,m.luc)+note(335,750,'Readable',m.luc,60))
  + b(2,mt(470,540,815,540,'',m.luc)+tron('check',960,540,110,m.luc)+note(960,750,'Integer',m.luc,60))
  + b(3,mt(1090,540,1440,540,'',m.do)+tron('x',1585,540,110,m.do)+md('a',note(1585,750,'Out of range',m.do,56))),2);

them('nut','Muốn đóng thì nói rõ',[
  'Có lúc bạn thật sự cần dừng nhận khách, vậy sao mình không để số không làm việc ấy luôn?',
  '{1}Bạn trực sau nhìn phiếu sẽ phải đoán đây là lỗi nhập hay chủ ý của người trước.',
  '{2}Mình dùng {a}công tắc riêng có tên rõ nghĩa, ghi ai phụ trách và giờ cần xem lại.',
  'Như thế, người mở cửa trở lại biết cần hỏi ai, thay vì họp cả đội để giải nghĩa một con số.'],
  'Use an explicit switch to pause admissions',
  bt('file-question',350,465,250,m.cam)+note(350,715,'Limit = 0?',m.cam,66)
  + b(1,note(350,850,'Mistake or intent?',m.do,50))
  + b(2,bt('toggle-right',1260,430,310,m.lam)+md('a',note(1260,680,'Pause admissions',m.lam,66))+note(1260,840,'Owner and review time',m.nau,54)),2);

them('suc','Từng cửa đều ổn',[
  'Giờ mỗi cửa đều nhận một phiếu hợp lệ, nhưng khách vào rồi lại dùng chung một phòng.',
  '{1}Giả sử tám máy mỗi máy nhận mười lượt cùng lúc, tổng cộng tám mươi.',
  '{2}Tăng lên mười lăm thì tám nhân mười lăm là {a}một trăm hai mươi lượt.',
  '{3}Cơ sở dữ liệu chung chỉ chịu được chín mươi, vậy mức mới vượt sức nó dù riêng từng máy thấy hợp lý.'],
  'A safe limit per server can overload the database',
  doimay(135,225,1650,230,8)
  + b(1,muc(210,555,1500,'8 × 10',80/120,'80 active',{m:m.luc,h:75,c:50}))
  + b(2,muc(210,765,1500,'8 × 15',1,'120 active',{m:m.do,h:75,c:50,mk:'a'}))
  + b(3,'<path d="M1335 565 V875" stroke="#404040" stroke-width="8" stroke-dasharray="14 12"/>'+note(1335,925,'Database limit: 90',m.nau,52)),3);

them('maycu','Cửa có máy đọc cũ',[
  'Vào tháng mười một của năm hai nghìn không trăm hai mươi lăm, sự cố Cloudflare liên quan đến tệp cấu hình dùng để quản lý bot.',
  '{1}Tệp lớn hơn dự kiến và vượt giới hạn của phần mềm đọc nó.',
  '{2}Quay lại rạp của mình, bạn thử phiếu với {a}máy đọc cũ nhất còn dùng, vì bên gửi có thể chẳng biết giới hạn ấy.',
  'Mình thử cả tệp rỗng, tệp lớn bất thường và giá trị sát từng ngưỡng.'],
  'Test generated files on the oldest reader',
  (()=>{const S=sodo();
    return S.nut('f',340,550,'Generator',{loai:'worker',w:405,c:48})+S.nut('r',1560,550,'Reader',{loai:'app',w:405,c:52})
    + b(1,S.day('f','r',{t:'File exceeds limit',c:54,m:m.do})+bt('file-warning',960,330,170,m.do))
    + b(2,md('a',note(960,820,'Oldest reader: empty, large, near limits',m.lam,54)));})(),3);

them('phat','Cùng một phiếu tới bốn vùng',[
  'Mình chạy mô phỏng với bốn vùng, mỗi vùng dự kiến nhận một trăm lượt trong khoảng thử.',
  '{1}Cả bốn đang dùng bản một, rồi {2}bên phát gửi bản hai có giới hạn bằng không cho tất cả.',
  '{3}Máy thử đếm được {a}bốn trăm lượt thất bại, vì cả bốn vùng đều cài bản mới.',
  'Lúc này bạn muốn hỏi cửa nào còn mở để so, mà chẳng còn cửa nào.'],
  'Sending the bad file everywhere loses 400 visits',
  b(1,note(960,295,'Start: 4 regions on revision 1',m.lam,64))
  + b(2,[0,1,2,3].map(i=>gate(310+i*430,555,m.do,'Revision 2')).join(''))
  + b(3,md('a',note(960,870,'4 × 100 = 400 failed visits',m.do,76))),4);

them('chan','Vùng đầu giữ phiếu cũ',[
  'Lần này bên phát chỉ gửi một vùng trước, còn bên nhận kiểm giới hạn từ một tới một trăm.',
  '{1}Vùng đầu từ chối số không nên {2}bên phát {a}dừng ngay, ba vùng còn lại chưa nhận tệp.',
  '{3}Trong mô phỏng, cả bốn vẫn dùng bản một và không có lượt nào thất bại.',
  'Bước kiểm bảo vệ cửa đầu, còn cách chia đợt giữ phiếu sai khỏi đi xa hơn.'],
  'The first rejection stops distribution',
  bt('send',235,535,200,m.nau)+note(235,725,'Publisher',m.nau,48)
  + b(1,mt(380,540,615,540,'',m.cam)+bt('file-x',770,530,215,m.do)+note(770,725,'Rejected',m.do))
  + b(2,md('a',note(1170,335,'Stop here',m.do,66))+bt('circle-stop',1130,535,160,m.do)+[0,1,2].map(i=>bt('door-closed',1410+i*150,535,110,m.lam)).join('')+note(1560,725,'3 untouched',m.lam,48))
  + b(3,note(960,890,'4 on revision 1 · 0 failed',m.luc,68)),4);

them('that','Phiếu qua rồi thì sao',[
  'Nhưng nếu phiếu ghi mười lăm thì bước kiểm khoảng vẫn cho qua, bạn nhớ chuyện tám máy lúc nãy chứ?',
  '{1}Mình dùng tài khoản thử đặt phòng ở vùng đầu, xem {a}bản đang chạy và kết quả thật.',
  '{2}Rồi mình so thời gian đợi của lượt cũ nhất với vùng còn dùng bản cũ.',
  '{3}Nếu vùng mới lỗi, người phụ trách dừng phát và khôi phục giá trị tốt trước khi mở rộng.'],
  'Compare the first region with an unchanged one',
  tt([['Tester','user',m.nau],['First region','server',m.cam],['Unchanged','server',m.lam]],[[1,2,'Book a room',1],[2,1,'Version and result',1,{tra:true,mk:'a'}],[1,3,'Compare waiting times',2],[2,1,'Stop on failure',3,{m:m.do,tra:true}]],{c:46}),4);

them('nhan','Máy nhận giữ gì',[
  'Giờ mình đứng ở cửa đầu và theo dõi bộ nhận trong bài thử, ban đầu đang dùng bản một với mức ba mươi.',
  '{1}Tệp hỏng, chuỗi dài hơn một trăm hai mươi tám byte và giới hạn bằng không lần lượt bị từ chối.',
  '{2}Cả ba lần, {a}mức ba mươi vẫn giữ nguyên, rồi {3}bản hai với mức năm mươi mới được nhận.',
  'Đây là phép thử trên chuỗi đã có sẵn trong bộ nhớ.'],
  'Rejected inputs leave the active values alone',
  sheet(175,350,1,30,m.lam)
  + b(1,bt('file-x',960,420,180,m.do)+note(960,620,'Syntax, size, limit',m.do,48))
  + b(2,md('a',note(960,800,'Keep 30',m.lam,58)))
  + b(3,mt(1110,480,1285,480,'',m.luc)+sheet(1345,350,2,50,m.luc)),5);

them('doan2','Gửi lại phiếu nào',[
  'Vùng đầu đã dùng bản hai với mức năm mươi, nhưng bạn muốn khôi phục mức ba mươi của bản một.',
  'Bạn gửi gì, một là bản một cũ, hai là bản ba với mức ba mươi hay ba là sửa bản hai rồi gửi lại?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn phương án hai, gửi bản ba với mức ba mươi. Số phiên bản phải cao hơn số đang dùng.',
  'Gửi bản cũ sẽ bị từ chối, còn dùng lại số hai khiến hai quyết định mang cùng một số.'],
  'How do you restore the original limit?',cau3(hoiH('history'),460,['Resend revision 1','Send revision 3 with limit 30','Edit and resend revision 2'],1,'coder/nghi'),5);

them('lui','Số tiến, giá trị lùi',[
  'Bạn xem thứ tự phiếu tới cửa nhé, {1}bản hai đã nâng mức lên năm mươi thì bản một đến muộn bị bỏ qua.',
  '{2}Bản ba mới hơn bản hai, mà mức {a}ba mươi cũng hợp lệ, nên người đứng cửa nhận phiếu và áp dụng lại mức cũ.',
  'Nếu một bản hai đi lạc tới sau đó, cửa cũng từ chối vì số của nó thấp hơn.',
  'Thế là mình lùi giá trị mà vẫn giữ được thứ tự quyết định.'],
  'Restore the value with a higher revision',
  truc(210,610,1510,[[0.05,'Revision 2',m.cam],[0.48,'Late revision 1',m.do],[0.92,'Revision 3',m.luc]],{c:48})
  + b(1,note(350,375,'Limit 50',m.cam,68)+bt('circle-x',935,385,190,m.do)+note(935,520,'Rejected',m.do,48))
  + b(2,md('a',note(1580,375,'Limit 30',m.luc,68))+note(960,865,'Older messages cannot overwrite it',m.lam,60)),5);

them('giu','Một lượt, một phiếu',[
  'Một khách đang qua cửa thì phiếu mới tới, bạn có đổi cách tính giữa lúc người ấy đang đi không?',
  '{1}Mỗi lượt xử lý nên lấy {a}một bộ giá trị ngay từ đầu và dùng tới cuối.',
  '{2}Nếu đọc lại từng ô giữa chừng, bạn có thể ghép giới hạn của bản này với thời gian chờ của bản khác.',
  'Mình giữ bản tốt trước đó tới khi bản mới qua phép thử thật, để còn đường về.'],
  'One request should use one revision',
  truc(230,620,1460,[[0,'Start'],[0.52,'New file',m.cam],[1,'Finish']],{c:48})
  + b(1,phan(230,390,1460,120,[['Request keeps revision 3',1,m.lam,0,'a']],{c:50}))
  + b(2,note(960,835,'Avoid mixing limits and timeouts',m.do,62)),6);

them('xac','Tải xong chưa chắc đã dùng',[
  'Đội phát báo đã chuyển xong, nhưng bạn đứng cửa vẫn đang cầm tờ phiếu cũ.',
  '{1}Mình theo dõi riêng bản đã tải, {2}bản được chấp nhận và {3}bản {a}đang dùng trong tiến trình.',
  'Trả tệp về giá trị cũ trong kho mã cũng chưa chắc sửa được máy đang giữ giá trị lỗi trong bộ nhớ.',
  'Bạn kiểm lại trên máy rồi thử đúng thao tác từng hỏng trước khi kết thúc.'],
  'Check what the process actually uses',
  bt('download',320,455,205,m.cam)+bt('file-check',960,455,205,m.lam)+bt('server',1600,455,205,m.luc)
  + b(1,note(320,665,'Downloaded',m.cam,56)+note(320,800,'Revision 2',m.cam,62))
  + b(2,note(960,665,'Accepted',m.lam,56)+note(960,800,'Revision 1',m.lam,62))
  + b(3,md('a',note(1600,665,'In use',m.luc,56))+note(1600,800,'Revision 1',m.luc,62)),6);

them('cty','Vùng đầu quá lớn',[
  'Ở công ty, nếu vùng đầu có hai trăm năm mươi nghìn người thì thử cả vùng vẫn là một lần đánh cược lớn.',
  '{1}Đội mình chọn {a}một nhóm máy nhỏ, thử những lượt đặt thường gặp rồi giới hạn số máy được cập nhật cùng lúc.',
  '{2}Người trực theo dõi những nơi lỡ đợt cập nhật và thử cách chúng bắt kịp khi nối lại.',
  'Nếu máy cần tự phục hồi lúc mất liên lạc, mình lưu bản tốt để dùng sau khi khởi động lại.'],
  'Start smaller than a whole region',
  note(960,290,'First region: 250,000 people',m.nau,68)
  + b(1,doimay(155,405,1610,300,8,{moi:[0,1]})+md('a',note(370,805,'Small test group',m.luc,48)))
  + b(2,note(1280,805,'Check missed updates',m.lam,48)),7);

them('kexau','Phiếu giả',[
  'Kẻ xấu chỉ cần quyền phát phiếu là có thể đổi cách cả rạp nhận khách.',
  '{1}Mình giới hạn người được phát và người được duyệt thay đổi toàn hệ thống.',
  '{2}Cửa nhận kiểm {a}nguồn gốc và xem nội dung có bị sửa trên đường đi không, rồi từ chối cả phiếu cũ dù đúng nguồn.',
  '{3}Nhật ký ghi phiên bản cùng dấu vết nội dung, còn bí mật thì để ngoài.'],
  'Verify the sender and the file before applying it',
  (()=>{const S=sodo();
    return S.nut('p',300,515,'Publisher',{loai:'auth',w:380,c:48})+S.nut('r',1570,515,'Receiver',{loai:'app',w:390,c:48})
    + b(1,note(300,770,'Restricted access',m.do,48))
    + b(2,S.day('p','r',{t:'Check origin and integrity',mk:'a',c:48,m:m.luc})+bt('shield-check',940,330,180,m.luc))
    + b(3,note(1170,810,'Log revision and content fingerprint',m.lam,50));})(),7);

them('pv','Lùi cấu hình thế nào',[
  'Người phỏng vấn hỏi, em vừa phát cấu hình làm khách không đặt được phòng thì em lùi thế nào?',
  '{1}Em dừng phân phối rồi phát lại {a}bộ giá trị tốt gần nhất với số phiên bản cao hơn. Em kiểm tra từng máy bị ảnh hưởng.',
  'Em thử lại lượt đặt từng lỗi trước khi mở tiếp.',
  '{2}Chỉ sửa tệp trong kho mã thì chưa đủ, vì máy đang chạy vẫn có thể giữ cấu hình lỗi.'
],
  '“How do you roll back a bad configuration?”',pvH('history','Stop delivery and issue a newer revision.','“Revert the file and leave.”',{c:50}),8);

them('bt','Thử ba lần đổi',[
  'Bạn hạ trần bên nhận xuống bốn mươi rồi chạy lại, xem bản hai có mức năm mươi được nhận không.',
  'Tiếp theo, bỏ bước kiểm khoảng trong mô phỏng nhưng dừng khi vùng đầu báo lỗi, rồi đếm lượt thất bại.',
  'Cuối cùng, chọn một thiết lập LabFlow, ghi khoảng hợp lệ, sức máy, phép thử và giá trị cần khôi phục, rồi nhờ đồng nghiệp chỉ ra lúc phải dừng.'],
  'Test the receiver and the rollout',viec('Try a new limit',['Lower the cap to 40','Stop after the first regional failure','Ask a teammate when to stop'],'coder/viet'),8);

them('tom','Bốn cửa mở lại',[
  'Nhớ bốn cửa rạp nhé, {1}kiểm cả ý nghĩa của phiếu, {2}phát từng đợt rồi {3}xem máy thật sự đang dùng gì.',
  '{4}Khi cần lùi, mình đưa giá trị cũ vào một phiên bản mới hơn.',
  'Bạn làm bài kiểm tra chương bốn rồi sang phần cơ sở dữ liệu nhé.',
  'Nếu vừa đặt phòng xong mà đọc ở máy giữ bản sao lại chẳng thấy gì, lượt đặt của bạn đi đâu rồi?'],
  'Treat a configuration change as a release',
  tom4([['file-check','Validate','Check meaning',m.cam,m.nenCam],['send','Stage','Small group',m.lam,m.nenLam],['eye','Verify','Active values',m.luc,m.nenLuc],['history','Restore','New revision',m.do,m.nenDo]],'coder/mung','Next: read replicas').replaceAll('font-size="38"','font-size="44"'));
