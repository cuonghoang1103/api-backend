import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 2.1 — Cuốn sổ chuyến Tết. Số lấy từ: goc/vhl-2-1.vi.txt, demo 1–4.
export const meta={so:'2.1',slug:'02-01-du-bao',web:'vhl-2-1-du-bao',ten:'Dự báo tải từ dữ liệu thật: mùa vụ, tăng trưởng, tỉ lệ đỉnh/trung bình',en:'Forecasting load from real data: seasons, growth, peak-to-average',icon:'📈',moc:'Chuyến đông nhất',sau:'2.2 · Đo sức một máy và khoảng dư',chuong:CH[2],
 bar:[['bus','Departures'],['calendar-days','Seasons'],['list-filter','Clean logs'],['chart-column','Peak ratio'],['zoom-in','Ten seconds'],['split','Spread arrivals'],['shield-check','Protection'],['flag','Your turn']],lienKet:[],
 hoi:['Biết tổng khách cả ngày đã đủ xếp xe chưa?','Cần biết khách dồn vào chuyến nào.','Với LabFlow, đếm riêng lượt ghi trong mười giây đông nhất.']};
const chu=(x,y,t,col=m.xam,c=58)=>T(x,y,t,{c,m:col,giua:true});
const chuyen=(x,n)=>bt('bus',x,385,230,m.lam)+Array.from({length:n},(_,i)=>bt('user',x-150+i%3*150,605+Math.floor(i/3)*128,108,i<3?m.luc:m.do)).join('');

them('on', 'Chỗ trống lúc trưa', [
  '“Hết chỗ rồi bạn ơi.” Bạn bán vé xe về quê nói thế lúc tám giờ sáng. Anh điều hành lại chỉ vào sổ bảo còn.',
  'Mình ghé nhìn thì đúng là còn, nhưng toàn ghế của chuyến trưa.',
  'Mà trưa mình phải có mặt ở quê rồi.',
  'Cùng mở cuốn sổ ấy ra xem phải đếm thế nào mới dự báo được lúc đông nhất cho LabFlow nhé.'
],
  bia('Which trip\nis full?', 'Forecasting the registration rush',bt('bus',1440,360,240,m.cam)+nv('buddy/lo',1440,945,405)));

them('so', 'Tách từng chuyến', [
  'Ví dụ nhà xe nhỏ của mình còn ba ghế mỗi chuyến, nên mình kẻ riêng một cột cho mỗi giờ khởi hành.',
  '{1}Sáu người muốn đi lúc tám giờ, {2}còn chuyến trưa chẳng ai hỏi.',
  'Chia đều thì vừa đẹp ba người mỗi chuyến, nhưng {a}ba bạn màu đỏ trên hình vẫn đứng ở bến.',
  'Mình thử mời các bạn ấy ngồi lên con số trung bình xem sao.'
],
  'Three seats left per trip. Who has to wait?',chu(525,250,'08:00')+chu(1395,250,'12:00')+b(1,chuyen(525,6))+b(2,chuyen(1395,0)+chu(1395,630,'3 empty seats',m.lam)+md('a',chu(525,890,'3 left behind',m.do))), 1);

them('mua', 'Lật sổ theo lịch', [
  'Lật tiếp mấy trang, bạn sẽ thấy chuyến về quê đông hẳn lên trước Tết rồi lại vắng.',
  '{1}Cái nhịp cứ đến hẹn lại lên ấy gọi là {a}mùa vụ.',
  '{2}Cũng đúng dịp ấy, trường nghỉ nên hệ đặt phòng thực hành LabFlow lại ít người dùng.',
  'Lấy lịch bán vé xe để dự báo lượt đặt phòng thì mình sẽ gọi cả đội đi trực lúc sinh viên đang ở quê.'],
  'One holiday sends demand in opposite directions',bt('calendar-days',960,425,205,m.cam)+md('a',chu(960,610,'Tet',m.nau,72))+b(1,bt('bus',350,450,210,m.lam)+mt(540,545,760,305,'',m.luc)+chu(370,695,'Ticket sales rise',m.luc))+b(2,bt('school',1550,450,210,m.lam)+mt(1160,305,1380,545,'',m.do)+chu(1510,695,'Bookings fall',m.do)+chu(960,870,'Use your own calendar',m.nau,62)), 2);

them('doan1', 'So tháng nào', [
  'Tháng chín mở học kỳ, lượt truy cập LabFlow tăng vọt so với tháng tám.',
  'Muốn xem nhu cầu tăng bao nhiêu sau một năm, bạn so tháng chín với tháng tám, tháng chín năm ngoái hay tháng nghỉ hè?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn tháng chín năm ngoái để hai bên cùng có đợt mở kỳ.',
  'Tháng tám ở gần hơn nhưng lại thiếu đúng sự kiện kéo cả trường vào.'],
  'Which month makes a fair comparison?',cau3(hoiH('calendar-days'),460,['August','Last September','Summer break'],1,'translator/nghi'), 2);

them('tang', 'Lấy nhịp tăng', [
  'Khi đã ghi đủ hai năm, mình lấy số lượt mỗi giây lúc đông nhất từng tháng chia cho mức cao nhất cùng tháng năm trước.',
  '{1}Xếp mười hai kết quả từ thấp đến cao rồi lấy trung bình hai số giữa, mình được {a}trung vị.',
  '{2}Trong mẫu mô phỏng, mức tăng cả năm ấy tương đương gần bốn phần trăm mỗi tháng nếu tháng sau tăng tiếp trên nền tháng trước.',
  'Riêng Tết nhớ căn theo mùng một, vì ngày dương có thể đổi.'],
  'Compare matching months to estimate growth',chu(960,275,'12 year-on-year ratios',m.lam)+luoi(180,375,1560,[[5,m.nhat],[2,m.cam],[5,m.nhat]],{cot:12,n:12})+b(1,md('a',chu(960,625,'Median = 1.586×',m.nau,74)))+b(2,chu(960,845,'1.586^(1/12) − 1 ≈ 3.92% per month',m.luc,62)), 2);

them('thu', 'Che sáu trang cuối', [
  'Để biết mình đoán có sát không, bạn che sáu tháng cuối của bộ số mẫu đi.',
  '{1}Chỉ dùng hai năm đầu để dự báo, rồi mở từng trang đối chiếu, cách này gọi là kiểm định ngược.',
  '{2}Tháng năm mình đoán khoảng tám mươi bảy yêu cầu mỗi giây, nhưng trong mô phỏng lại có {a}hơn một trăm hai mươi lăm.',
  'Hoá ra khoa mở thêm lớp đột xuất, mà sổ cũ thì đâu được mời họp.'],
  'Test the forecast on six hidden months',phan(150,265,1620,140,[['24 months of history',24,m.lam],['6 hidden',6,TIM]],{c:48})+bieudo([['May forecast',86.5,'86.5 req/s',m.lam],['May actual',125.2,'125.2 req/s',m.do,'a']],{y:480,cao:440,x:530,w:885,c:54}), 2);

them('dem', 'Ai đi qua cửa', [
  'Giờ mình đi tìm số liệu cho cuốn sổ ấy, bắt đầu ngay ở cửa vào của LabFlow.',
  '{1}Nhật ký ở đây ghi cả lượt lấy được câu trả lời có sẵn lẫn lượt gặp lỗi.',
  '{2}Nhưng có chương trình cứ đều đặn hỏi máy còn chạy không, giống anh phụ xe lên xuống kiểm ghế.',
  '{a}Đếm anh ấy vào danh sách khách thì phải bán cho anh cả xấp vé.'],
  'The access log counts more than passengers',(()=>{const S=sodo();return S.nut('g',950,475,'Entrance',{ic:'door-open',w:420,h:260,c:56})+b(1,S.nut('l',1570,475,'Log',{ic:'book-open',w:350,h:260,c:60})+S.day('g','l')+chu(1460,765,'Cache hits and errors',m.lam,52))+b(2,S.nut('p',345,475,'Probe',{ic:'activity',w:400,h:260,c:58,m:m.nau})+S.day('p','g')+md('a',chu(430,765,'Count separately',m.nau)));})(), 3);

them('ba', 'Ba giờ sáng', [
  'Bạn xem thử một ngày thường trong nhật ký mẫu nhé, đồng hồ ở các nơi đã được quy về cùng múi giờ.',
  '{1}Ba giờ sáng có hơn một nghìn lượt, nhưng trừ chín trăm năm mươi lượt quét tự động và sáu mươi lượt kiểm máy thì {a}còn chín.',
  '{2}Giờ đông khách thật là hai giờ chiều với ba trăm bốn mươi lượt.',
  'May mà mình chưa gọi bác tài dậy.'],
  'The 3 am peak disappears after filtering',chu(960,290,'03:00     1,019 requests',m.nau,66)+b(1,phan(155,400,1610,145,[['950 scans',950,m.do],['',60,m.cam],['',9,m.luc]])+md('a',chu(960,665,'1,019 − 950 − 60 checks = 9',m.luc,64)))+b(2,chu(960,865,'14:00     340 real requests',m.lam,66)), 3);

them('ghi', 'Hỏi giờ hay mua vé', [
  'Ngay cả khách thật cũng có người chỉ hỏi giờ, có người mua vé và cần mình ghi lại ghế.',
  '{1}Ở LabFlow, mình tách xem lịch, đặt phòng và đăng nhập thành ba nhóm vì chúng dùng sức máy khác nhau.',
  '{2}So hai giờ đông nhất của ngày thường và ngày đăng ký trong mẫu, tổng lượt tăng khoảng bảy lần.',
  '{3}Riêng lượt ghi tăng tới {a}hơn ba mươi mốt lần, nên phải thử đúng phần việc ấy.'],
  'Writes grow much faster than total traffic',b(1,chu(960,285,'Reads    ·    Writes    ·    Logins',m.lam,62))+bang2(['Peak hour','Regular','Opening','Ratio'],[['All requests','340','2,400','7.06×',m.lam],['Writes','37','1,158','31.3×',m.do,['a',3]]],{tu:2,y:375,cao:535,c:58,chia:[.31,.23,.23,.23]}), 3);

them('tyle', 'Chọn mẫu số', [
  'Quay lại riêng ngày đăng ký nhé, mình muốn biết giờ đông nhất gấp mấy lần một giờ trung bình của chính ngày ấy.',
  '{1}Mình đếm được hai nghìn bốn trăm lượt trong khung từ tám đến chín giờ.',
  '{2}Một giờ trung bình hôm ấy có khoảng ba trăm hai mươi chín lượt.',
  '{3}Chia hai nghìn bốn trăm cho số ấy, mình được hơn bảy lần.',
  'Đấy là {a}tỉ lệ đỉnh trên trung bình.',
  'Lần này mẫu số đã đổi, nên bạn nhớ ghi rõ đang so với giờ nào.'],
  'Use the same day for both rates',bieudo([['Peak hour',2400,'2,400',m.do],['Mean hour',329,'329',m.lam]],{y:240,cao:440,c:64})+b(3,md('a',chu(960,820,'Peak / average = 2,400 / 329 ≈ 7.29×',m.nau,68))), 4);

them('doan2', 'Cùng một giờ', [
  'Bây giờ cả đoàn cùng đến bến ngay khi mở cửa, nhưng tổng khách trong giờ ấy vẫn như cũ.',
  'Nếu chỉ nhìn cột đếm theo giờ, bạn thấy nó cao hơn, thấp hơn hay bằng trước?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Cột vẫn bằng trước, vì dồn khách vào đầu giờ chẳng làm tăng tổng số.',
  'Cái cao lên là số người cùng chờ, mà mình lại chưa kẻ cột để ghi.'],
  'What happens to the hourly count?',cau3(hoiH('clock'),460,['It rises','It falls','It stays the same'],2,'builder/ngac'), 4);

them('zoom', 'Nhìn sát giờ mở', [
  'Mình đổi sang một ngày mô phỏng khác có hơn ba mươi ba nghìn lượt, rồi gom lại theo từng khoảng ngắn dần.',
  '{1}Tính ra mỗi giây, giờ đông nhất chưa tới bốn lượt, {2}phút đông nhất đã gần tám mươi tám.',
  '{3}Riêng mười giây đông nhất, trung bình mỗi giây có {a}hơn ba trăm sáu mươi sáu lượt.',
  '{4}Gom từng giây thì có lúc tới sáu trăm bảy mươi sáu lượt, đủ khiến mình phải xem lại sức máy.'],
  'Shorter windows reveal the rush',chu(960,270,'33,450 requests   ·   Peak requests per second',m.nau,54)+cdung([['Hour',3.61,m.lam],['Minute',87.58,m.lam],['10 seconds',366.5,m.nau,'a'],['Second',676,m.do]],{tu:1,y:845,h:450,c:56,cn:50}), 5);

them('rai', 'Đổi giờ lên xe', [
  'Thay vì hẹn cả đoàn cùng đến, nhà xe có thể hẹn từng nhóm đến cách nhau một chút.',
  '{1}Trong lab, mình cho từng nhóm bắt đầu đăng ký cách nhau một chút.',
  'Lần đầu các nhóm vào trong mười lăm giây, lần sau mình rải ra năm phút.',
  '{2}Vẫn từng ấy yêu cầu mà đỉnh đo trong mười giây giảm còn {a}gần bốn mươi lăm lượt mỗi giây.',
  'Đổi lại, nhóm đi sau phải đợi tới lượt, nên nhà trường cần báo lịch rõ ràng.'],
  'Staggering arrivals lowers the ten-second peak',chu(960,280,'Time between first and last groups   ·   Peak requests per second',m.lam,55)+bieudo([['15 seconds',366.5,'366.50',m.do],['5 minutes',44.9,'44.90',m.luc,'a']],{y:355,cao:430,c:62})+b(2,chu(960,870,'Same daily total and hourly peak',m.nau)), 5);

them('dai', 'Chừa chỗ cho bất ngờ', [
  'Nếu chưa chắc trường chia được mấy đợt, mình gửi ba mức dự báo kèm lịch giả định.',
  '{1}Với tháng chín trong mô phỏng ban đầu, mức cơ sở là điều mình chờ đợi.',
  '{2}Đội chọn mức cao hơn để chuẩn bị máy, {3}rồi thử cả tình huống đông bất thường.',
  'Hai hệ số này do mình {a}chọn để dự phòng, chưa thể suy ra xác suất đủ chỗ từ chúng.'],
  'September planning margins are choices',chu(960,265,'Forecast peak in requests per second',m.nau)+cdung([['Base',141.8,m.lam],['Plan ×1.25',177.2,m.luc],['Storm ×1.60',226.8,m.do,'a']],{tu:1,h:450,y:840,c:60,cn:54}), 6);

them('du', 'Khi vẫn đoán thiếu', [
  'Thuê đủ xe cho ngày đông nhất suốt năm thì tốn tiền, nhưng thiếu xe mà cứ nhận khách sẽ khiến cả bến đứng chờ.',
  '{1}Trong một lần thử máy thật ở lab, cứ nhận hết thì chỉ hơn một trăm lượt xong kịp.',
  '{2}Lần sau mình chỉ cho bốn lượt chờ, còn dư thì báo bận ngay.',
  'Cũng máy ấy làm kịp {a}hai trăm năm mươi chín lượt.',
  'Những bạn bị từ chối vẫn cần biết khi nào nên thử lại.'],
  'In this test, turning some away helped more finish',chu(960,265,'368 requests per run',m.lam,60)+b(1,chu(960,385,'Unlimited queue')+phan(165,445,1590,140,[['109 OK',109,m.luc],['259 timed out',259,m.do]]))+b(2,chu(960,710,'4 waiting places')+phan(165,770,1590,140,[['259 OK',259,m.luc,0,'a'],['109 refused',109,m.nau]])), 6);

them('kexau', 'Đoàn khách giả', [
  'Còn một kiểu đoán thừa mà kẻ xấu cố tình gây ra bằng cách cho chương trình gửi yêu cầu rác đều đặn.',
  '{1}Nếu mình coi đó là khách mới thì hệ thống có thể tự thuê thêm máy và cứ thế tính tiền.',
  '{2}Mình giới hạn tần suất ngay cửa vào, theo dõi riêng lượt bị chặn và đặt {a}trần số máy.',
  'Bỏ khỏi sổ khách vẫn phải giữ số để xem cửa có chịu nổi không.'],
  'Fake growth can trigger real spending',(()=>{const S=sodo();return S.nut('b',335,475,'Bot',{ic:'bot',m:m.do,w:360,h:250,c:60})+b(1,S.nut('f',950,475,'Forecast',{ic:'chart-column',w:440,h:250,c:56})+S.nut('s',1570,475,'Servers',{ic:'server',w:400,h:250,c:54})+S.day('b','f',{m:m.do})+S.day('f','s'))+b(2,chu(380,790,'Rate limit',m.luc)+chu(960,790,'Separate logs',m.luc)+md('a',chu(1540,790,'Fleet cap',m.luc)));})(), 7);

them('cty', 'Ai biết lịch', [
  'Nhưng có một việc cửa vào không báo trước được, đó là khoa sắp mở thêm lớp.',
  '{1}Mỗi quý, trưởng nhóm vận hành ngồi với bên sản phẩm và tiếp thị để ghép lịch sự kiện vào dự báo.',
  '{2}Các bên chốt mức chi và cách xử lý phần vượt, rồi trong {a}bốn mươi tám giờ sau sự kiện, đội trực so đỉnh thực với dự báo.',
  'Lần tới mình biết phải hỏi ai trước khi xếp chuyến.'],
  'Agree on a plan and check it within 48 hours',tt([['Product','calendar-days',m.nau],['Operations','server',m.lam],['Team','users',m.luc]],[[1,2,'Event dates',1],[2,3,'Proposed capacity',1],[3,2,'Budget and limits',2,{tra:true}],[2,1,'Actual vs forecast',2,{mk:'a'}]],{c:50}), 7);

them('pv', 'Câu hỏi tuyển dụng', [
  'Anh có trung bình mười yêu cầu mỗi giây, thuê máy chịu được mười lăm thì ổn chứ em?',
  '{1}Em chưa dám chốt, cho em xem {a}mười giây đông nhất lúc mở đăng ký và bao nhiêu lượt trong đó cần ghi.',
  'Em sẽ thử đúng hỗn hợp ấy trên máy định thuê.',
  '{2}Nếu chỉ nhân đôi mức trung bình thì mình vẫn chưa biết có bao nhiêu khách cùng đi chuyến tám giờ.'
],
  '“Ten per second on average. Is fifteen enough?”',pvH('clock','Test the ten-second peak and write mix','“Double the average”',{c:54}), 8);

them('bt', 'Tự đổi lịch', [
  'Bạn thử mở lại nhật ký mẫu, tính cả lượt quét rồi xem giờ đông nhất ngày thường chuyển đi đâu.',
  'Tiếp theo, trải thời điểm đăng ký ra năm phút và đo riêng tốc độ ghi cao nhất trong mười giây để so với lúc chưa chia đợt.',
  'Cuối cùng, chạy thử cùng một đợt tải với hai cách nhận khách, đếm số lượt xong kịp và số lượt bị từ chối.'],
  'Change one assumption at a time',viec('Keep both results',['Include scans and find the peak','Spread arrivals and compare writes','Count completions and refusals'],'coder/viet'), 8);

them('tom', 'Gấp sổ chuyến', [
  'Giờ nhìn cuốn sổ, mình biết {1}phải so đúng mùa và {2}tách người hỏi giờ với người mua vé.',
  '{3}Đếm ngay lúc khách dồn tới rồi {4}chuẩn bị phương án nếu khách đông hơn dự kiến.',
  'Khách muốn đi chuyến tám giờ, vậy một máy của LabFlow đón được bao nhiêu lượt mỗi giây mà sinh viên vẫn kịp đặt phòng?'
],
  'Plan for the busiest departure',tom4([['calendar-days','Season','Match dates',m.lam,m.nenLam],['split','Workload','Isolate writes',m.cam,m.nenCam],['zoom-in','Peak','Zoom in',m.nau,m.nenCam],['shield-check','Overflow','Limit queues',m.luc,m.nenLuc]],'coder/mung','Next up: one server').replaceAll('font-size="38"','font-size="44"'));
