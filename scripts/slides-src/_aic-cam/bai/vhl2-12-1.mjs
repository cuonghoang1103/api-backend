import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 12.1 — Bến còn người, luồng đã đóng. Số lấy từ: goc/vhl-12-1.vi.txt
export const meta = {so:"12.1",slug:"12-01-meta-2021",web:"vhl-12-1-meta-2021",
 ten:"Meta, 10/2021: một lệnh trên mạng xương sống, DNS tự rút lui, và đường vào ngoài băng",
 en:"Meta, October 2021: a backbone command, DNS that withdrew itself, and out-of-band access",chuong:CH[12],
 icon:'⛴️',moc:'Đường vào ngoài băng',sau:'12.2 · CrowdStrike và phát hành từng bước',
 bar:[['ship','Ferry'],['network','Backbone'],['route','DNS routes'],['wrench','Access'],['search','Preflight'],['gauge','Return'],['shield-check','Approval'],['flag','Your turn']],lienKet:[],
 hoi:['Máy DNS vẫn chạy mà sao chẳng ai hỏi được?','Các điểm DNS đã rút quảng bá đường đi.','Thử cả đường quản trị khi mất kết nối chung.']};
const nhan=(x,y,t,mau=m.xam,c=58)=>T(x,y,t,{c,m:mau,giua:true});
const nuoc='<path d="M130 685 '+ 'q70 55 140 0 t140 0 '.repeat(6)+'" fill="none" stroke="#336791" stroke-width="12"/>';

them('on','Bến vẫn sáng',[
  'Sáu giờ sáng, bạn đứng ở bến phà, nhìn rõ người trực bên kia sông mà không sao sang được.',
  'Trong ví dụ này, chính người trực vừa báo ngừng đón khách và thợ sửa bến cũng đang đứng cạnh bạn.',
  'Chuyện gì khiến cả người đến sửa cũng mắc kẹt?',
  'Lần theo sự cố của Meta, mình sẽ cùng bạn thử xem lúc cần cứu hệ thống thì còn lối nào vào.'],
  bia('Still there,\nout of reach','Meta · 4 October 2021',bt('ship',1450,350,235,m.lam)+nv('buddy/lo',1450,945,405)));

them('ben','Cờ đón khách',[
  'Ở bến bên kia, có một quầy chỉ cho khách biết muốn tới từng xã thì phải đi lối nào.',
  '{1}Khi đường từ bến vào trong còn thông, quầy cho kéo cờ để phà đưa khách sang hỏi đường.',
  '{2}Đường bị chặn thì quầy {a}hạ cờ, phà bên này ngừng chở khách tới đó.',
  'Bạn có vẫy lại nhiệt tình đến mấy thì cũng chỉ được tập thể dục buổi sáng thôi.'],
  'The flag tells the ferry when to cross',
  nuoc+bt('ship',330,530,260,m.lam)+bt('house',1540,492,280,m.nau)+nhan(330,830,'Ferry')+nhan(1540,830,'Directions desk')+b(1,bt('flag',1280,345,155,m.luc)+mt(540,475,1160,475,'Road open',m.luc,{c:54,dy:-70}))+b(2,md('a',bt('flag-off',1280,570,150,m.do))+nhan(860,600,'Road closed',m.do)), 1);

them('mang','Từ điện thoại vào trong',[
  'Giờ mình quay về ngày mùng bốn tháng mười năm hai nghìn không trăm hai mươi mốt.',
  '{1}Theo mô tả của Meta, yêu cầu từ điện thoại có thể tới một cơ sở nhỏ gần bạn trước.',
  '{2}Cơ sở ấy chuyển yêu cầu đến trung tâm dữ liệu lớn để xử lý. Phản hồi quay về theo đường cũ.',
  'Đoạn đường đi sâu vào trong ấy thuộc {a}mạng xương sống nối các cơ sở với nhau.'],
  'The backbone links sites to data centres',
  (()=>{const S=sodo();return S.nut('p',290,535,'Phone',{ic:'smartphone',w:350,h:260,c:56})+b(1,S.nut('e',820,535,'Local site',{ic:'house',w:385,h:260,c:55})+S.day('p','e',{hai:true}))+b(2,S.nut('d',1580,535,'Data centre',{loai:'db',w:465,h:290,c:55})+S.day('e','d',{hai:true})+md('a',nhan(1180,310,'Backbone',m.lam,68))+nhan(960,840,'Requests travel in · Replies travel back'));})(), 2);

them('lenh','Đo sức mạng',[
  'Trong lúc bảo trì, đội vận hành có thể tạm tách một phần mạng ra để làm việc.',
  '{1}Lần ấy có một lệnh nhằm đánh giá mạng còn bao nhiêu khả năng phục vụ.',
  '{2}Công cụ kiểm lệnh có lỗi nên đã để lệnh đi qua, và {3}kết nối trên mạng xương sống bị ngắt {a}trên toàn cầu.',
  'Báo cáo cho mình biết thứ tự này nhưng không ghi giờ chạy lệnh.'],
  'A capacity check cut backbone connections',
  truc(290,660,1350,[[0,'Command'],[.5,'Checker'],[1,'Backbone']],{c:54})+b(1,bt('gauge',290,460,220,m.lam))+b(2,bt('bug',965,460,220,m.cam))+b(3,bt('unplug',1640,460,220,m.do)+md('a',nhan(960,865,'Global loss of connectivity',m.do,74))), 2);

them('ten','Ai trả lời',[
  'Đường vào trong đã đứt, còn quầy chỉ đường thì sao?',
  'Trên mạng, khi cần tìm địa chỉ ứng với một cái tên, mình hỏi hệ thống tên miền, gọi tắt là {1}DNS.',
  'Máy chuyên trả lời cho vùng tên mình quản lý gọi là máy chủ có thẩm quyền.',
  '{2}Muốn hỏi, trước hết bạn phải gửi được câu hỏi tới {a}địa chỉ của chính máy ấy.'],
  'A DNS question needs a route to the server',
  tt([['Resolver','search'],['DNS','server',m.luc]],[[1,2,'Address for this name?',1],[2,1,'Answer for this zone',1,{tra:true}],[1,2,'No route',2,{rot:true,m:m.do,mk:'a'}]],{c:55}), 3);

them('co','Ai hạ cờ',[
  'Lá cờ ở bến tương ứng với lời báo cho mạng khác biết có đường tới một đích.',
  '{1}Các mạng trao đổi những lời báo ấy qua giao thức gọi là BGP.',
  '{2}Ở Meta, khi không liên lạc được với trung tâm dữ liệu, các điểm DNS {a}rút quảng bá đường đi.',
  'Máy vẫn chạy nhưng từ bên ngoài chẳng còn đường tới để hỏi nữa.'],
  'DNS sites withdrew their BGP routes',
  bt('globe',290,475,250,m.lam)+nhan(290,705,'Other networks')+bt('server',1590,475,250,m.luc)+nhan(1590,705,'DNS running',m.luc)+b(1,mt(1390,405,500,405,'Route available',m.luc,{c:58,dy:-78}))+b(2,mt(1390,600,500,600,'Route withdrawn',m.do,{mk:'a',c:56,dy:-75})+nhan(960,865,'Lost contact with data centres',m.do)), 3);

them('doan1','Nhiều bến',[
  'Một bến hạ cờ thì phà còn có thể ghé bến khác.',
  'Nếu mọi bến đều kiểm cùng một con đường vừa bị chặn, phà sẽ tới bến gần nhất, chẳng tới bến nào hay tới tất cả?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chẳng bến nào còn giương cờ vì tất cả cùng thấy đường bị chặn, dù bến gần nhất chỉ cách vài nhịp chèo.'],
  'Every landing checks the same blocked road',
  cau3(hoiH('anchor'),460,['The nearest landing','No landing','Every landing'],1,'reviewer/nghi'), 3);

them('sua','Thợ mắc kẹt',[
  'Giờ nhìn sang người thợ cạnh bạn, đáng lẽ còn một chiếc thuyền riêng cho đội sửa bến.',
  '{1}Lối quản trị tách khỏi đường phục vụ khách như vậy được gọi là đường ngoài băng.',
  '{2}Meta kể là đội sửa mất cả đường thường lẫn {a}đường ngoài băng. Nhiều công cụ nội bộ cũng bị ảnh hưởng vì cần tra tên.',
  'Chuyện chiếc thuyền giúp mình hình dung, còn báo cáo không nói hai lối hỏng hệt nhau.'],
  'Engineers lost both access paths',
  bt('wrench',310,520,215,m.lam)+nhan(310,740,'Engineers')+bt('server',1570,565,275,m.lam)+nhan(1570,800,'Site')+b(1,nhan(940,285,'Regular access')+md('a',nhan(940,620,'Out of band',m.lam)))+b(2,[410,730].map(y=>mt(500,y,845,y,'',m.do)+tron('x',960,y,69,m.do)+mt(1070,y,1360,y,'',m.nhat,{net:'15 15'})).join('')), 4);

them('tainoi','Đến tận nơi',[
  'Khi chẳng còn lối từ xa, {1}kỹ sư phải đến tận nơi và làm thủ tục truy cập an toàn nên mất thêm thời gian.',
  '{2}Đội đã từng diễn tập sự cố lớn, dù chưa thử mất toàn bộ mạng xương sống toàn cầu.',
  'Kinh nghiệm ấy giúp họ {a}đưa dịch vụ trở lại thận trọng, vì khách quay về cùng lúc có thể gây áp lực cả lên hệ thống điện.'],
  'Recovery required a visit to the site',
  truc(315,655,1300,[[0,'Travel'],[.5,'Secure entry'],[1,'Gradual return']],{c:49})+b(1,bt('footprints',315,445,210,m.nau)+bt('lock',965,445,210,m.cam))+b(2,md('a',bt('gauge',1615,445,210,m.luc))+nhan(960,860,'Watch the load on power systems',m.nau)), 4);

them('dem','Đếm lại lối vào',[
  'Đến đây mình rời câu chuyện của Meta để thử hai bảng điều khiển của LabFlow.',
  '{1}Cả hai cùng tra một danh bạ để tìm máy. Mất danh bạ thì lấy hai lối trừ hai lối bị chặn, bằng {a}không.',
  '{2}Thêm bảng thứ ba mà vẫn tra cùng danh bạ thì cả ba lối đều bị chặn.',
  'Mình chỉ được thêm một trang để bấm thử cho đỡ sốt ruột.'],
  'Count working paths after a directory failure',
  (()=>{const S=sodo();return S.nut('d',1430,520,'Directory',{ic:'book-open',w:575,h:270,c:64,hong:true})+S.nut('p',380,330,'Primary',{w:465,h:205,c:55,ic:'monitor'})+S.nut('s',380,565,'Spare',{w:465,h:205,c:55,ic:'monitor'})+S.day('p','d')+S.day('s','d')+b(1,md('a',nhan(1180,825,'2 − 2 = 0',m.do,74)))+b(2,S.nut('t',380,805,'Third',{w:465,h:205,c:55,ic:'monitor'})+S.day('t','d')+nhan(1590,825,'3 − 3 = 0',m.do,74));})(), 5);

them('lab','Hai đèn xanh',[
  'Trong lab, mình dùng các tệp nhỏ thay cho những thứ bạn cần trên đường vào, không gọi ra mạng.',
  '{1}Trước khi sửa, chương trình kiểm xem có đủ phần xác nhận danh tính, danh bạ và bảng điều khiển rồi đọc tên máy.',
  '{2}Lúc đầu cả hai lối đều qua, nhưng bỏ phần danh bạ thì {a}cả hai đều dừng trước khi sửa.',
  'Hai đèn xanh ban sáng chẳng hứa gì cho buổi chiều cả.'],
  'Preflight checks depend on current conditions',
  bang2(['Lab','Primary','Spare'],[['Start','Ready','Ready',m.luc],['No directory','Blocked','Blocked',m.do,['a',2]]],{tu:1,c:62,chia:[.38,.31,.31],cao:510})+b(1,nhan(960,855,'Identity · Directory · Console · Target',m.lam)), 5);

them('doan2','Tới đúng đâu',[
  'Mình trả lại danh bạ riêng cho lối dự phòng, bảng điều khiển báo đang nối với máy A.',
  'Yêu cầu sửa máy B thì chương trình sẽ sửa luôn, tự đổi sang máy khác hay từ chối?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Nó từ chối vì tìm được đường chưa có nghĩa là đã tới đúng máy, còn tự đổi đích thì lại cần kiểm tra phiên mới.'],
  'Connected to A with a request to repair B',
  cau3(hoiH('monitor'),460,['Repair now','Switch automatically','Refuse the repair'],2,'translator/ngac'), 5);

them('phien','Đúng phiên',[
  'Lần cuối trong lab, mình yêu cầu sửa đúng máy A rồi kiểm lại thấy đường đã thông và lối dự phòng vẫn dùng được.',
  '{1}Khi làm thật, mình đọc tên đích ngay trên {a}phiên kết nối sắp dùng để sửa.',
  '{2}Nếu đóng phiên ấy rồi mở lại, bạn có thể gặp máy khác.',
  'Khổ nhất là mình chào đúng người rồi quay sang nhờ người bên cạnh làm hộ.'],
  'Verify the target on the session you will use',
  tt([['Operator','user'],['Console','monitor',TIM]],[[1,2,'Read target',1],[2,1,'A matches request',1,{tra:true,mk:'a'}],[1,2,'Repair on this session',1,{m:m.luc}],['ghi',2,'New session? Check again',2,{m:m.do}]],{c:49}), 5);

them('demdoc','Phà chở bao nhiêu',[
  'Bến mở lại rồi, có nên cho cả đoàn khách sang ngay không?',
  'Trong ví dụ đặt phòng, mỗi giây có tám trăm lượt đọc, nhưng {1}nơi giữ sẵn kết quả thường trả lời được ba phần tư.',
  'Nơi ấy gọi là bộ nhớ đệm, nên máy gốc chỉ phải lo {2}một phần tư còn lại.',
  'Chia tám trăm cho bốn, mình được {a}hai trăm lượt mỗi giây.'],
  'A warm cache answers three quarters of reads',
  nhan(960,310,'LabFlow · 800 reads per second',m.lam,66)+phan(160,430,1600,180,[['Cache · 3/4',3,m.lam,1],['Origin · 1/4',1,m.luc,2]],{c:54})+b(2,md('a',nhan(960,810,'800 / 4 = 200 reads/s',m.luc,76))), 6);

them('trong','Khi chưa có sẵn',[
  'Máy gốc phục vụ được bốn trăm lượt mỗi giây, bình thường còn dư sức.',
  '{1}Nhưng nếu chưa có gì trong bộ nhớ đệm, cả tám trăm lượt có thể dồn về máy gốc.',
  '{2}Lấy tám trăm chia bốn trăm được hai. Tải lúc này {a}gấp đôi sức phục vụ nên bạn mở lịch có thể phải đợi.',
  'Mình cho từng nhóm vào, vừa đếm lượt tới máy gốc vừa đo thời gian chờ từ bên ngoài.'],
  'An empty cache can push load to twice capacity',
  muc(200,310,1500,'Origin capacity',.5,'400 reads/s',{c:58,h:95})+b(1,muc(200,565,1500,'Cold start',1,'800 reads/s',{m:m.do,c:58,h:95}))+b(2,md('a',nhan(960,850,'Load / capacity = 800 / 400 = 2',m.do,70))), 6);

them('cty','Ai cho rút đường',[
  'Trước khi đổi mạng ở công ty, bạn trực so danh sách đường sắp bị rút với phạm vi đã được duyệt.',
  '{1}Nếu một cơ sở sắp mất {a}lối quản trị cuối cùng, mình dừng lại nhờ người khác xem cùng.',
  '{2}Khi diễn tập, người trực thử từ đúng chỗ mình sẽ ngồi để sửa.',
  'Đứng sẵn bên kia sông rồi báo sang được thì dễ quá.'],
  'Who checks the last management path?',
  bt('user',310,470,225,m.lam)+nhan(310,675,'On call')+bt('server',1600,470,225,m.lam)+nhan(1600,675,'Site')+b(1,mt(470,495,1440,495,'Last path at risk',m.do,{dy:-95,c:62,mk:'a'})+nhan(960,605,'Stop for review',m.do))+b(2,banner(765,155,'search','Test from the real starting point',m.luc,{c:60})), 7);

them('kexau','Ai lái thuyền',[
  'Chiếc thuyền riêng tiện như thế, mình có để ai muốn lái lúc nào cũng được không?',
  '{1}Kẻ xấu có thể lợi dụng quyền cứu hộ cấp mãi mãi để vào máy cả khi chẳng có sự cố.',
  '{2}Đội mình chỉ cấp quyền có thời hạn cho người được phân công, có {a}người duyệt độc lập.',
  '{3}Khi mạng trở lại, mình kiểm tra nơi lưu đã nhận nhật ký ghi rõ đích và giờ sử dụng chưa.'],
  'Emergency access needs an end time',
  truc(310,630,1300,[[0,'Request'],[.5,'Approval'],[1,'Expiry']],{c:52})+b(1,bt('key-round',310,430,210,m.do))+b(2,md('a',bt('user-check',960,430,210,m.luc))+bt('timer-off',1610,430,210,m.nau))+b(3,nhan(960,850,'After recovery · Check target and time in logs',m.lam,54)), 7);

them('pv','Phỏng vấn',[
  'Anh thấy em có hai bảng điều khiển rồi, em chứng minh đường dự phòng dùng được thế nào?',
  '{1}Em sẽ bỏ danh bạ chung trong môi trường diễn tập rồi nhờ người trực đăng nhập, {a}đọc tên đích qua đường dự phòng.',
  'Em còn bấm giờ cả bước duyệt để biết mình mất bao lâu.',
  '{2}Nếu chỉ đưa anh hai địa chỉ khác nhau thì em vẫn chưa biết chúng cùng cần gì.'],
  '“How would you prove the spare works?”',
  pvH('search','Read the target without the shared directory','“Two different addresses”',{c:49}), 8);

them('bt','Đến lượt bạn',[
  'Bạn thử tìm trong kết quả lab dòng nào cho thấy đường vẫn ngắt dù đã tra được danh bạ.',
  'Tiếp theo, chỉ trong thư mục tạm của bài thử, bỏ phần xác nhận danh tính dự phòng trước lần cuối rồi so kết quả với dự đoán.',
  'Cuối cùng vẽ lối vào LabFlow tới một thao tác chỉ đọc và khoanh chỗ cả hai đường cùng đi qua.'],
  'Test one dependency at a time',
  viec('Trace the route to a read-only check',['Find the blocked repair','Remove spare identity in the lab','Circle shared dependencies'],'coder/viet'), 8);

them('tom','Nhìn lại lá cờ',[
  'Nhìn từ bờ sông, mình nhớ {1}máy còn chạy vẫn có thể mất đường tới khi cờ hạ.',
  '{2}Muốn biết thợ có sang được thì thử lúc mất đường chung, rồi {3}kiểm đúng đích ngay trên phiên đang dùng.',
  '{4}Khi mở lại, cho khách sang từng nhóm vừa sức.',
  'Nhưng nếu thứ đi tới hàng triệu máy lại là một tệp nội dung của CrowdStrike, mình sẽ chia nhóm từ lúc nào?'],
  'Can the repair crew still get across?',
  tom4([['flag','Routes','Watch the flag',m.lam,m.nenLam],['ship','Access','Run a drill',m.nau,m.nenCam],['monitor','Target','Same session',m.luc,m.nenLuc],['gauge','Return','Small groups',m.do,m.nenDo]],'coder/mung','Next: CrowdStrike').replaceAll('font-size="38"','font-size="44"'), 8);
