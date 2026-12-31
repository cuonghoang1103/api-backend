import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 2.4 — Cuống vé và phiếu xăng. Số lấy từ: goc/vhl-2-4.vi.txt, bốn demo, giá minh hoạ.
export const meta={so:'2.4',slug:'02-04-chi-phi',web:'vhl-2-4-chi-phi',ten:'Chi phí trên mỗi người dùng: kinh tế đơn vị, hoá đơn ẩn và cắt chi phí mà không cắt độ tin cậy',en:'Cost per user: unit economics, the hidden bills and cutting cost without cutting reliability',icon:'🧾',moc:'Tiền cho một lượt đi',sau:'2.5 · Kiểm toán LabFlow và mốc dự án hai',chuong:CH[2],
 bar:[['tickets','Ticket stubs'],['divide','Unit cost'],['receipt','Hidden bills'],['tags','Owners'],['bell','Daily alerts'],['scissors','What to cut'],['shield','Reliability'],['flag','Your turn']],lienKet:[],
 hoi:['Tiền xăng tăng có đáng lo không?','Đếm xem đã chở được bao nhiêu khách.','So chi phí mỗi lượt thành công và thời gian chờ trước khi cắt.']};
const dong=(x,y,t,col=m.xam,c=56)=>T(x,y,t,{m:col,c,giua:true});
const phieu=(x,ic,t,p,col)=>hop(x,270,660,550,{v:col,n:'#fffaf1',r:16})+bt(ic,x+330,405,165,col)+dong(x+330,560,t,col,54)+'<path d="M'+(x+38)+' 630 h584" stroke="'+col+'" stroke-width="5" stroke-dasharray="14 12"/>'+dong(x+330,730,p,col,65);

them('on', 'Cuối chuyến', [
  'Mười giờ tối, chị kế toán nhà xe đưa mình một xấp phiếu xăng dày hơn hẳn rồi hỏi có nên bớt một chuyến không.',
  'Mình vừa gật thì chị đặt bên cạnh một xấp cuống vé còn dày hơn nữa.',
  'Mình xin rút lại cái gật đầu.',
  'Cùng so hai xấp giấy ấy để tìm chỗ giảm tiền cho LabFlow mà sinh viên vẫn đặt được phòng nhé.'],
  bia('A bigger\nfuel bill', 'What does one successful trip cost?',bt('fuel',1440,350,220,m.nau)+nv('translator/doc',1440,945,410)));

them('ve', 'Cuống nào được tính', [
  'Chị chỉ cho mình cách tính tiền xăng trên một lượt đi, lấy tiền đã chi chia cho số khách thực sự lên xe.',
  '{1}Người gọi hỏi giá mấy lần rồi thôi đâu có để lại cuống vé nào.',
  '{2}Ở LabFlow cũng vậy, mình gom chi phí hạ tầng trong tháng rồi chia theo {a}lượt đặt phòng thành công.',
  'Nếu cứ bấm lại là được tính thêm khách thì xe mình chắc phải dài bằng cả bến.'],
  'Divide spending by completed trips',phieu(155,'fuel','Fuel receipts','Total cost',m.nau)+dong(960,545,'/',m.xam,100)+b(1,phieu(1105,'tickets','Ticket stubs','Trips taken',m.lam))+b(2,md('a',dong(960,910,'LabFlow   ·   Count successful bookings',m.luc,55))), 1);

them('nguoi', 'Một khách nhiều chuyến', [
  'Nhưng có bạn đi cả lượt về lẫn lượt lên, vậy mình đã phục vụ mấy người?',
  '{1}Đếm chuyến thì hai, đếm người chỉ một.',
  '{2}LabFlow cũng đếm mỗi người có hoạt động trong ba mươi ngày đúng một lần, dù bạn ấy đặt bao nhiêu phòng.',
  'Tính xem phục vụ {a}một người hay hoàn tất một lượt đặt tốn bao nhiêu là bước đầu tìm hiểu kinh tế đơn vị.'],
  'One active user can make several bookings',bt('user',345,515,245,m.lam)+b(1,mt(530,440,1100,330)+mt(530,590,1100,700)+bt('ticket',1260,320,185,m.nau)+bt('ticket',1260,720,185,m.nau)+dong(1595,525,'2 trips',m.nau,62))+b(2,md('a',dong(405,795,'1 active user',m.lam,62))+dong(960,915,'Count each person once in 30 days',m.luc)), 1);

them('doan1', 'Chọn tháng để xem', [
  'Mình so hoá đơn mỗi tháng với tháng liền trước nhé.',
  'Trong mô phỏng, tháng ba tăng hơn bốn mươi phần trăm, còn tháng năm tăng khoảng hai mươi phần trăm.',
  'Nếu chỉ có thế, bạn kết luận tháng ba lãng phí hơn, tháng năm lãng phí hơn hay chưa đủ dữ liệu?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chưa đủ, vì mình mới có phiếu xăng, còn thiếu số người đi.',
  'Mức tăng lớn hơn vẫn có thể đi cùng giá mỗi lượt thấp hơn.'],
  'Bill up 41.2% in March, 20% in May. Which wasted more?',cau3(hoiH('receipt'),460,['March','May','We need more data'],2,'builder/nghi'), 2);

them('tinh', 'Chia theo nghìn người', [
  'Lấy tháng năm làm thử nhé, mọi giá tiền trong ví dụ đều là giả định.',
  '{1}Mình có ba mươi lăm nghìn người hoạt động, chia thành ba mươi lăm nhóm, mỗi nhóm một nghìn người.',
  '{2}Lấy hơn một nghìn một trăm mười chín đô la tiền hạ tầng chia cho ba mươi lăm, {a}mỗi nghìn người tốn gần ba mươi hai đô la.',
  'Đây là tiền trường chi, sinh viên không phải mua vé vào phòng.'],
  'May costs nearly $32 per thousand active users',dong(960,280,'May   ·   35,000 active users',m.lam,64)+b(1,luoi(235,380,1450,[[35,m.lam]],{cot:18,n:35})+dong(960,640,'35,000 / 1,000 = 35 groups',m.lam))+b(2,md('a',dong(960,830,'$1,119.23 / 35 ≈ $31.98',m.luc,78))), 2);

them('lat', 'Lật cả hai cuốn', [
  'Giờ lật lại hai tháng vừa đoán, mỗi tháng so với tháng liền trước nhé.',
  '{1}Tháng ba đón thêm sinh viên nên dù tổng chi tăng mạnh, tiền cho mỗi nghìn người vẫn giảm nhẹ.',
  '{2}Tháng năm chỉ thêm một nghìn người mà chi phí mỗi nghìn người lại {a}tăng mười bảy phần trăm.',
  'Chính tháng tưởng ít chuyện hơn mới đáng để mình mở từng phiếu ra xem.'],
  'May was more expensive per active user',dong(960,910,'Monthly change   ·   Bill vs cost per 1,000 users',m.nau,57)+b(1,phieu(150,'trending-down','March bill +41.2%','Unit −2.2%',m.luc))+b(2,md('a',phieu(1110,'trending-up','May bill +20%','Unit +17.0%',m.do))), 2);

them('gio', 'Lần theo khoản tăng', [
  'Mình xếp các phiếu tháng tư và tháng năm thành từng nhóm, vẫn tính cho mỗi nghìn người.',
  '{1}Tiền gửi dữ liệu ra ngoài và thông báo trên mỗi nghìn người giảm nhẹ, nên mình để sang bên.',
  '{2}Tiền ghi nhật ký và sao lưu gần gấp đôi.',
  '{3}Nhưng tính số đô la tăng thêm trên mỗi nghìn người thì {a}nhóm tiền máy và các khoản cố định tăng nhiều nhất.'],
  'The fastest rise need not cost the most dollars',bang2(['USD per 1k users','April','May'],[['Data and alerts','8.39','8.05',m.lam],['Logs and backup','1.18','2.30',m.nau],['Fixed costs','17.75','21.63',m.do,['a',2]]],{tu:1,c:58,chia:[.48,.25,.27]}), 3);

them('quen', 'Chiếc xe chưa trả', [
  'Hoá ra sau đợt đông khách, mình vẫn trả tiền cho năm máy ứng dụng suốt tháng.',
  '{1}Còn một bản sao dữ liệu được thuê thêm chỉ để gánh câu tìm kiếm chậm vì thiếu chỉ mục, tức bảng tra cứu giúp tìm nhanh.',
  '{2}Mình sửa cách tìm, rồi kiểm tra sức máy trước khi {a}hạ số máy đã tăng tạm.',
  'Thuê xe chạy lễ mà quên trả thì với nhà xe ngày nào cũng là lễ.'],
  'Temporary capacity can become a permanent bill',doimay(160,235,1600,230,5)+dong(960,565,'5 servers retained all month',m.nau)+b(1,bt('database',260,775,155,m.lam)+dong(620,775,'Fix the query',m.lam,52))+b(2,mt(840,775,1010,775)+md('a',dong(1420,775,'Recheck capacity',m.luc,56))), 3);

them('an', 'Ngoài tiền thuê', [
  'Bây giờ mở một hoá đơn mẫu khác, lần này có đủ từng khoản như xăng, phí đường và tiền gửi bãi bên nhà xe.',
  '{1}Ngoài máy ứng dụng và kho dữ liệu chính cùng phần dự phòng, còn tiền bản sao đọc, truyền dữ liệu và nhật ký.',
  '{2}Cộng cả chỗ lưu bản chụp, ổ đĩa bỏ quên và máy thử, các khoản ngoài ấy chiếm {a}hơn nửa hoá đơn.',
  'Mình sẽ kiểm từng khoản trước khi cắt.'],
  'More than half the bill sits outside core services',dong(960,285,'Illustrative monthly bill   ·   $1,177.13',m.nau,60)+phan(150,400,1620,175,[['Core services',567,m.lam],['Other   51.8%',610.13,m.nau,2,'a']],{c:58})+b(1,dong(960,715,'Read replica   ·   Traffic   ·   Logs',m.lam))+b(2,dong(960,860,'Snapshots   ·   Disks   ·   Test servers',m.nau)), 3);

them('nen', 'Đo trước khi nhân', [
  'Chẳng hạn nếu trả tiền theo lượng dữ liệu gửi đi, mình đo một lần gửi danh sách bốn mươi phòng trước.',
  '{1}Trong lab, bản gốc dài hơn mười một nghìn byte, {2}nén bằng gzip thì còn {a}năm trăm bảy mươi sáu byte.',
  'Danh sách mẫu lặp nhiều nên nén rất tốt, còn ảnh đã nén thì chưa chắc.',
  'Mình phải đo trên dữ liệu thật trước khi nhân với số lượt cả tháng.'],
  'Measure the bytes in a real response',dong(960,275,'Sample list of 40 rooms',m.lam,64)+bieudo([['Original',11675,'11,675 B',m.nau],['gzip',576,'576 B',m.luc,'a']],{x:425,w:1010,c:62,y:340,cao:445})+b(2,dong(960,875,'Repeated text compresses well',m.luc)), 3);

them('nhan', 'Tìm người ký phiếu', [
  'Đến khoản tiền ổ đĩa thì mình bị kẹt vì phiếu không có tên ai để hỏi.',
  '{1}Vậy ngay lúc tạo ổ, mình ghi bốn nhãn cho biết dịch vụ nào dùng, môi trường nào, ai phụ trách và mức quan trọng ra sao.',
  '{2}Trong danh mục mô phỏng, hơn một phần tư tiền nằm ở tài nguyên thiếu nhãn.',
  'Thiếu tên thì phải {a}tìm người xác nhận, chưa được coi là đồ bỏ nhé.'],
  'An unlabelled disk needs an owner check',bt('hard-drive',380,510,270,m.lam)+b(1,['Service','Environment','Owner','Tier'].map((t,i)=>bt('tag',800,295+i*125,78,m.nau)+dong(1220,295+i*125,t,m.nau,55)).join(''))+b(2,md('a',dong(960,875,'26.7% of spend needs a tag review',m.do,62))), 4);

them('chuong', 'Cảnh báo tới muộn', [
  'Để biết lúc nào cần báo, mình xếp tiền chi bảy ngày trước từ thấp đến cao.',
  'Mình lấy số ở giữa rồi so với tiền chi hôm nay.',
  '{1}Trong sổ mô phỏng, ngày mười tám chi gần sáu mươi ba đô la, cao gần gấp ba mức giữa ấy.',
  '{2}Đợi chạm tám mươi phần trăm ngân sách tháng thì tận {a}ngày hai mươi hai mới báo.',
  'Dữ liệu tính tiền thật có thể trễ nhiều giờ, nên mình theo dõi cả lượng dữ liệu ứng dụng gửi đi mỗi giờ.'],
  'A monthly threshold misses four costly days',truc(260,590,1400,[[0,'Day 18'],[1,'Day 22']],{c:55})+b(1,bt('bell',260,385,180,m.nau)+dong(960,325,'Previous 7-day median   ·   $21.63',m.nau,54)+dong(960,435,'Day 18 spend   ·   $62.73',m.do,58))+b(2,bt('bell-ring',1660,385,175,m.do)+md('a',dong(960,830,'80% of $800 reached four days later',m.do,64))), 5);

them('doan2', 'Thử bỏ hai máy', [
  'Giờ tới đề nghị bớt chuyến lúc đầu, mình thử giảm từ ba máy xuống một trong lab.',
  'Tiền thuê máy giảm thì tiền cho mỗi triệu yêu cầu thành công chắc chắn giảm, giữ nguyên hay có thể tăng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Vẫn có thể tăng, vì nếu quá nhiều người không đi được thì số cuống vé để chia cũng ít đi.',
  'Mình mở kết quả ra đếm nhé.'],
  'Rent falls. What happens to cost per success?',cau3(hoiH('scissors'),460,['It must fall','It stays flat','It can rise'],2,'tutor/ngac'), 6);

them('sai', 'Còn sáu mươi cuống', [
  'Cùng năm trăm mười hai yêu cầu xem danh sách phòng, {1}ba máy trả lời đủ, {2}còn một máy chỉ kịp sáu mươi lượt.',
  'Những yêu cầu còn lại đều quá hạn chờ.',
  '{3}Quy đổi theo giá giả định, chi phí mỗi triệu lượt thành công tăng từ hơn hai lên hơn {a}mười đô la.',
  'Tiền thuê đúng là giảm, nhưng mình vừa tiết kiệm bằng cách để khách đứng ở bến.'],
  'The smaller bill buys far fewer successes',dong(960,260,'512 requests per test',m.lam,62)+b(1,phan(185,365,1550,120,[['3 servers   ·   512 OK',512,m.luc]]))+b(2,phan(185,555,1550,120,[['60',60,m.luc],['1 server   ·   452 timeouts',452,m.do]]))+b(3,md('a',dong(960,850,'Per million successes   ·   $2.25 → $10.29',m.do,63))), 6);

them('dung', 'Đổi cách phục vụ', [
  'Mình thử cách khác, giữ hai máy và trả thêm tiền cho Redis để cất sẵn danh sách đã nén.',
  '{1}Mỗi lượt xem lấy ngay bản đó, còn nhật ký chi tiết thì chỉ lấy mẫu mười phần trăm lượt thành công.',
  '{2}Trong lần chạy này mọi lượt đều xong.',
  'Tính theo giá giả định, mỗi triệu lượt thành công còn tốn {a}hơn một đô la.',
  'Vì đổi nhiều thứ cùng lúc, mình chưa biết riêng từng thay đổi tiết kiệm được bao nhiêu.'],
  'What did the new setup cost per million reads?',(()=>{const S=sodo();return S.nut('a',355,465,'2 servers',{ic:'server',w:430,h:255,c:55})+S.nut('r',1510,465,'Redis',{ic:'layers',w:425,h:255,c:60,m:m.luc})+b(1,S.day('r','a',{t:'Compressed list',c:46,m:m.luc})+dong(960,695,'Sample 10% of successful requests',m.lam,52))+b(2,md('a',dong(960,865,'512 OK   ·   $1.03 per million successes',m.luc,62)));})(), 6);

them('han', 'Thử thiếu máy', [
  'Bạn có dám lấy kết quả ấy để hứa rằng hỏng gì cũng chạy không?',
  '{1}Trong lab, tắt một máy ứng dụng trước khi gửi yêu cầu thì máy kia vẫn làm đủ, vì Redis còn chạy và {a}đã có dữ liệu.',
  '{2}Mình chưa thử mất Redis, chưa thử ngắt máy giữa chừng, cũng chưa xen lượt ghi.',
  'Trước khi đổi thật, đội phải thử thêm và chuẩn bị cách phục vụ khi mất bản đọc nhanh ấy.'],
  'The failure test still relied on warm Redis',doimay(135,245,740,300,2,{hong:[1]})+b(1,bt('layers',1420,355,185,m.luc)+md('a',dong(1420,535,'Warm Redis',m.luc))+dong(500,645,'1 stopped before load',m.lam,50))+b(2,dong(960,850,'Untested   ·   Redis loss, writes, mid-run failure',m.nau,54)), 7);

them('giu', 'Chọn khoản để giảm', [
  'Vậy mình đánh dấu từng phiếu, {1}màu xanh là giờ máy thử chạy khi chẳng ai dùng, có thể hẹn giờ tắt.',
  '{2}Màu vàng là báo cáo phụ, nếu muốn cho chạy chậm hơn để giảm tiền thì phải có người đồng ý đổi mức phục vụ.',
  '{3}Còn màu đỏ là {a}máy dự phòng cho việc đặt phòng, bản sao lưu và buổi tập khôi phục.',
  'Cả ba vẫn cần tiền dù tháng này chẳng có sự cố.'],
  'Protect the recovery plan when cutting costs',[['xanh','Schedule off','Idle test systems',m.luc],['vang','Agree first','Slower reports',m.nau],['do','Protect','Backup and recovery',m.do]].map(([s,t,p,col],i)=>b(i+1,den(390+i*570,250,390,s)+dong(390+i*570,735,t,col,58)+(i===2?md('a',dong(1530,865,p,col,48)):dong(390+i*570,865,p,col,48)))).join(''), 7);

them('kexau', 'Phiếu xăng lạ', [
  'Nếu bỗng thấy phiếu xăng từ nơi nhà xe chẳng có tuyến nào đi qua, mình sẽ hỏi ngay ai được phép dùng thẻ.',
  '{1}Kẻ xấu có thể lợi dụng khoá truy cập bị lộ để thuê máy đắt tiền ở vùng đội mình ít xem.',
  '{2}Mình chỉ cấp quyền cần thiết, chặn loại máy và vùng không dùng, rồi đặt {a}trần chi ngay trên dịch vụ tính tiền theo lượt.',
  'Thư cảnh báo tự nó chẳng dừng được đồng hồ tính tiền.'],
  'An alert alone cannot stop spending',(()=>{const S=sodo();return S.nut('k',340,480,'Leaked key',{ic:'key',m:m.nau,w:445,h:270,c:53})+b(1,S.nut('m',1560,480,'Costly fleet',{ic:'server',m:m.do,w:460,h:270,c:54})+S.day('k','m',{t:'Unexpected region',c:46}))+b(2,md('a',dong(960,820,'Restrict access and enforce spending caps',m.luc,62)));})(), 7);

them('cty', 'Ai cùng ký', [
  'Ở công ty, kỹ thuật, tài chính và sản phẩm cùng xem tiền đã chi đem lại bao nhiêu lượt phục vụ tốt.',
  '{1}Cách cùng quản lý tiền vận hành ấy gọi là FinOps.',
  '{2}Mỗi tuần nhóm phụ trách rà tài nguyên bỏ quên, mỗi tháng đặt chi phí đơn vị cạnh {a}độ tin cậy rồi mới chốt thay đổi.',
  'Mình cũng dọn xong mới tính chuyện ký thuê dài hạn, kẻo được giảm giá cho cả năm chạy xe rỗng.'],
  'Review unit cost alongside reliability',tt([['Finance','coins',m.nau],['Engineering','server',m.lam],['Product','users',m.luc]],[[1,2,'Itemised costs',1],[3,2,'Successful bookings',1],[2,1,'Monthly unit cost',2,{tra:true}],[2,3,'Reliability check',2,{mk:'a'}]],{c:46}), 7);

them('pv', 'Phỏng vấn', [
  'Anh thấy tháng này hoá đơn tăng ba mươi lăm phần trăm, em định tắt máy nào trước?',
  '{1}Em xin xem số người hoạt động với {a}lượt đặt thành công cùng kỳ, rồi so chi phí từng nhóm và kiểm thời gian chờ.',
  'Nếu thấy máy thử chạy suốt đêm, em hỏi nhóm phụ trách xem có việc nào cần chạy lúc đó không.',
  '{2}Đáp tắt ngay máy dự phòng thì nhanh thật, nhưng lúc xe hỏng ai đón khách đây?'],
  '“Our bill rose 35%. What would you turn off?”',pvH('receipt','Check cost per successful booking','“Switch off the spare”',{c:54}), 8);

them('bt', 'Đổi một khoản', [
  'Bạn lấy sổ tháng tư và tháng năm trong bài thực hành, tự chia lại tiền cho mỗi nghìn người.',
  'Sau đó thử chỉ nén dữ liệu và giảm nhật ký thừa, xem còn bao nhiêu tiền nằm ở các khoản khác.',
  'Cuối cùng, chạy lại bài thử danh sách phòng với tải cao hơn, ghi cả số lượt thành công lẫn chi phí cho mỗi triệu lượt ấy.'],
  'Check the receipts against completed work',viec('Keep the before and after figures',['Recalculate April and May','Try compression and leaner logs','Compare cost per million successes'],'coder/viet'), 8);

them('tom', 'Kẹp lại hai xấp', [
  'Mình kẹp phiếu xăng với cuống vé lại để nhớ {1}chia tiền theo việc đã xong và {2}mở từng khoản ra xem.',
  '{3}Thấy chi tiêu khác thường thì báo đúng người, còn {4}giảm tiền xong phải thử lại khi thiếu máy.',
  'Nếu phải ký duyệt cả đội xe cho ngày mở đăng ký, bạn sẽ mang theo bằng chứng gì?',
  'Sang bài thực hành mình cùng kiểm toán LabFlow và làm mốc dự án thứ hai nhé.'],
  'Pay less while keeping the service dependable',tom4([['ticket','Unit cost','Count successes',m.lam,m.nenLam],['receipt','Breakdown','Check extras',m.cam,m.nenCam],['bell','Alerts','Notify owners',m.nau,m.nenCam],['shield','Protection','Retest failure',m.luc,m.nenLuc]],'coder/mung','Next: LabFlow audit').replaceAll('font-size="38"','font-size="44"'));
