import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 9.2 — Đài thời tiết đêm. Số lấy từ: goc/vhl-9-2.vi.txt, ca trực giả và ba chuỗi lỗi.
export const meta={so:'9.2',slug:'09-02-met-canh-bao',web:'vhl-9-2-met-canh-bao',ten:'Mệt mỏi cảnh báo ở quy mô lớn: chống trùng, gom nhóm, định tuyến và cảnh báo buộc hành động',en:'Alert fatigue at scale: dedup, grouping, routing and alerts that demand action',icon:'📻',moc:'Chuông trực đêm',sau:'9.3 · Chi phí quan sát',chuong:CH[9],
 bar:[['radio','Night shift'],['bell','Urgency'],['copy','Duplicates'],['split','Routing'],['bell-off','Inhibition'],['timer','Two windows'],['shield','Review'],['flag','Your turn']],lienKet:[],
 hoi:['Giảm tiếng chuông thế nào mà không bỏ sót lỗi thư?','Tách theo phạm vi và sự cố đã xác minh.','Phát lại cả lỗi độc lập và lúc nơi dùng chung phục hồi.']};
const note=(x,y,s,col=m.xam,c=56)=>T(x,y,s,{m:col,c,giua:true});
const station=(x,y)=>bt('radio-tower',x,y,140,m.lam);

them('on', 'Bản tin bị lấn át', [
  'Hai giờ mười sáng, bạn trực đài thời tiết vừa định đọc tin gió mạnh ngoài khơi thì các trạm trong đất liền đồng loạt báo mưa.',
  'Trạm nào cũng sốt ruột, vì phút trước đã báo rồi mà đến giờ vẫn còn mưa.',
  'Bên LabFlow, giữa bao nhiêu tin báo đặt phòng thất bại cũng có một lỗi gửi thư dễ bị bỏ quên như thế.',
  'Mình sẽ lọc tin để gọi đúng người mà vẫn nghe được cả hai chuyện.'],
  bia('Did we miss\nthe mail?','Alert fatigue on the night shift',bt('radio',1430,355,230,m.lam)+nv('buddy/nghe',1430,945,405)));

them('dai', 'Một trận mưa', [
  'Nhìn lên bản đồ của đài nhé, {1}một đám mây phủ lên mấy trạm liền nhau.',
  'Trạm nào cũng báo đúng, chỉ có điều mình chẳng cần đọc lại cả bản tin mỗi khi một trạm gửi số đo mới.',
  '{2}Riêng ngoài khơi đang có gió mạnh, dù tin đến cùng phút vẫn phải dành cho nó {a}một dòng riêng.',
  'Gần nhau về giờ chưa chắc đã cùng chuyện.'],
  'One rainstorm inland, a separate wind alert at sea',[290,570,850].map(x=>station(x,632)).join('')+bt('waves',1480,640,225,m.lam)+b(1,bt('cloud-rain',570,379,290,m.nau)+note(570,838,'Inland rain',m.nau,66))+b(2,bt('wind',1480,374,240,m.cam)+md('a',note(1480,838,'Offshore wind',m.cam,66))), 1);

them('goi', 'Có cần gọi ngay', [
  'Giờ bạn thay người đọc bản tin, thử hỏi người nhận sẽ làm gì ngay khi nghe điện thoại.',
  '{1}Nếu sinh viên không xác nhận được phòng và đội trực có thể can thiệp ngay, mình gọi khẩn.',
  '{2}Việc chờ được tới giờ hẹn thì mở phiếu để có người theo dõi.',
  '{3}Còn số liệu chỉ để tham khảo cứ để {a}trên bảng, khỏi nhờ điện thoại đọc hộ lúc nửa đêm.'],
  'What will the recipient do with the news?',hang([['phone-call','Page now','Intervene immediately',m.do],['calendar','Open a ticket','Schedule the work',m.cam],['monitor','Dashboard','For reference',m.lam,'a']],{tu:1,c:60,cp:52}), 2);

them('tin', 'Chỗ nào đang hỏng', [
  'Bản tin đầu tiên mình nhận là sinh viên đặt phòng mãi không xong.',
  '{1}Tìm kiếm cũng hết giờ chờ, mà cả hai dịch vụ đều hỏi cùng một cơ sở dữ liệu.',
  '{2}Đó là nơi đáng kiểm tra, còn điều mình biết chắc lúc này là {a}khách đang gặp lỗi.',
  'Mình gửi kèm cả hai quan sát để đội nhận tin có chỗ bắt đầu, khỏi phải đoán mò.'],
  'Report the impact before guessing the cause',(()=>{const S=sodo();return S.nut('b',402,378,'Booking',{ic:'calendar',w:510,h:212,m:m.do,c:52})+b(1,S.nut('s',402,694,'Search',{ic:'search',w:510,h:212,m:m.do,c:52})+S.nut('d',1480,555,'Database',{loai:'db',w:510,h:320,c:56})+S.day('s','d')+S.day('b','d'))+b(2,md('a',note(1020,900,'Both time out  ·  check the shared database',m.do,52)));})(), 2);

them('dem', 'Bản tin dài đến đâu', [
  'Mình chạy thử một ca trực giả, cho {1}đặt phòng và tìm kiếm mỗi bên mười máy.',
  '{2}Từng máy báo hai chuyện, trả lời chậm và hết giờ chờ, vậy mỗi phút có bốn mươi tin.',
  '{3}Mười phút lặp lại như thế là bốn trăm, thêm một lỗi gửi thư thành {a}bốn trăm lẻ một.',
  'Đến đây mình bắt đầu hiểu vì sao bạn trực thuộc lòng tiếng rung hơn cả nhạc chuông.'],
  'Ten rounds of reports and one mail failure',note(500,272,'Booking',m.lam)+note(1420,272,'Search',TIM)+b(1,doimay(135,340,750,290,10,{cot:5})+doimay(1035,340,750,290,10,{cot:5,m:TIM}))+b(2,note(960,727,'2 services × 10 machines × 2 signals = 40 per minute',m.nau,51))+b(3,bt('mail',410,868,106,m.cam)+md('a',note(1050,868,'40 × 10 + 1 = 401 reports',m.do,68))), 3);

them('doan1', 'Tin cũ hay mới', [
  'Cùng máy ấy báo hết giờ chờ lần nữa, nhưng lần thử sau lại mang mã yêu cầu khác.',
  'Để nhận ra tin lặp, bạn so mã yêu cầu, chỉ so tên dịch vụ hay so điều kiện và phạm vi ổn định?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn cách cuối nhé, vì mã mới biến lần nhắc thành chuyện mới, còn tên dịch vụ có thể gộp nhầm hai vùng đang hỏng riêng.'],
  'Which key recognises the same recurring alert?',cau3(hoiH('key'),460,['A new request ID','Service name alone','Stable condition and scope'],2,'translator/nghi'), 3);

them('lap', 'Giữ hai mốc giờ', [
  'Với tin của cùng trạm về cùng đợt mưa, mình giữ giờ bắt đầu rồi cập nhật giờ thấy mưa gần nhất.',
  '{1}Trong bài thử, mình đối chiếu mã sự cố, dịch vụ, máy và loại tín hiệu để nhận ra lần lặp.',
  'Cách này gọi là chống trùng.',
  '{2}Kết quả còn bốn mươi điều kiện liên quan đến cơ sở dữ liệu và {a}một cảnh báo gửi thư.'],
  'Deduplication keeps the first and latest sightings',truc(230,520,1460,[[.04,'First seen'],[.94,'Last seen']],{c:50})+Array.from({length:10},(_,i)=>bt('radio',290+146*i,366,96,m.lam)).join('')+b(1,note(960,716,'Incident + service + machine + signal',m.nau,59))+b(2,md('a',note(960,870,'40 database alerts + 1 mail alert',m.luc,65))), 3);

them('gom', 'Một tin cho mỗi đội', [
  'Bốn mươi tin khác nhau mà cùng kể về một trận mưa thì sao?',
  '{1}Mình ghép chúng vào một bản tóm tắt có đường mở từng quan sát, gọi là gom nhóm.',
  '{2}Trong mô phỏng, mỗi tin đã được gắn sẵn mã sự cố và đội phụ trách nên mình chuyển thẳng đến đội cơ sở dữ liệu.',
  '{3}Cảnh báo thư có mã khác nên được chuyển {a}riêng tới đội gửi thư.'],
  'Group by incident and route to the owner',(()=>{const S=sodo();return luoi(150,268,510,[[40,m.lam]],{n:40})+bt('mail',395,775,158,m.cam)+b(1,S.nut('d',930,378,'db-42',{w:347,h:206,ic:'database',c:54})+mt(680,378,738,378))+b(2,S.nut('o',1535,378,'Database',{ic:'phone',w:480,h:212,c:54,m:m.lam})+S.day('d','o'))+b(3,S.nut('m',930,775,'mail-7',{w:347,h:206,ic:'mail',c:54,m:m.cam})+mt(520,775,738,775)+S.nut('t',1535,775,'Messaging',{ic:'phone',w:480,h:212,m:m.cam,c:54,mk:'a'})+S.day('m','t'));})(), 4);

them('ich', 'Chuông nào có ích', [
  'Để chấm thử, mình quy ước mỗi vụ chỉ cần một hành động và tính công cho cuộc gọi đầu dẫn tới hành động ấy.',
  '{1}Gọi theo từng tin thì hai trên bốn trăm lẻ một, chỉ khoảng nửa phần trăm có ích.',
  '{2}Chống trùng đưa tỉ lệ lên gần năm phần trăm, {3}gom xong thì {a}cả hai cuộc đều có ích.',
  'Ngoài ca giả này, một vụ có thể cần nhiều người cùng làm.'],
  'The lab credits one useful call per incident',note(960,266,'Useful calls / all calls',m.nau,62)+bieudo([['Raw  2/401',.5,'0.5%',m.do],['Unique  2/41',4.88,'4.88%',m.cam],['Grouped  2/2',100,'100%',m.luc,'a']],{y:332,cao:600,x:625,w:900,c:51}), 4);

them('ghim', 'Tạm ngừng phát lại', [
  'Đài đang phát tin mưa lớn thì các trạm trong vùng vẫn đo, chỉ tạm thời khỏi chen vào sóng.',
  '{1}Ở LabFlow, mình cũng làm thế khi cảnh báo cơ sở dữ liệu còn hiệu lực.',
  'Mình chỉ chặn cuộc gọi về lỗi đặt phòng liên quan đến sự cố ấy trong cùng vùng.',
  'Cách này gọi là ghìm cảnh báo.',
  '{2}Bạn trực vẫn xem được từng dấu hiệu và đếm được {a}bao nhiêu tin bị ghìm, còn lỗi gửi thư cứ báo như thường.'],
  'Inhibit dependent pages only inside the affected scope',tt([['Booking','calendar',m.lam],['Router','split',m.nau],['On-call','phone',m.luc]],[[2,3,'DB alert active',0],[1,2,'Same fault and region',1],[2,3,'Booking page',1,{rot:true,m:m.do}],['ghi',2,'Keep evidence',2,{mk:'a'}],[2,3,'Mail incident',2,{m:m.luc}]],{c:46}), 5);

them('hoi', 'Mưa tạnh rồi sao', [
  'Rồi đài báo mưa đã tạnh mà một trạm vẫn đo được mưa, lúc ấy mình muốn nghe chính trạm đó.',
  '{1}Cơ sở dữ liệu có thể trả lời mà vẫn báo lỗi đấy.',
  'Mình bỏ ghìm khi cảnh báo gốc hết hiệu lực.',
  '{2}Nếu sinh viên vẫn chưa đặt được, cảnh báo đặt phòng {a}có thể gọi lại theo luật riêng.',
  'Tắt tiếng suốt đêm nghe hấp dẫn thật, nhưng sáng ra ai sẽ kể đoạn còn thiếu?'],
  'Let persistent symptoms through after recovery',note(352,355,'DB alert',m.nau)+note(352,573,'Booking',m.lam)+phan(590,290,1100,120,[['Active',1,m.do],['Cleared',1,m.luc,1]])+phan(590,510,1100,120,[['Still failing',2,m.cam]])+b(1,bt('bell-off',865,765,132,m.xam)+note(865,897,'Inhibited',m.xam,46))+b(2,bt('bell-ring',1415,765,132,m.do)+md('a',note(1415,897,'Eligible again',m.do,46))), 5);

them('dot', 'Mưa nặng hạt đến đâu', [
  'Nhưng mưa đến mức nào mới chen ngang bản tin, hay với LabFlow thì lỗi nhiều đến đâu mới gọi người?',
  '{1}Trong ví dụ, đội hẹn cứ một nghìn lượt thì chín trăm chín mươi chín lượt phải tốt, vậy phần cho phép lỗi là một lượt.',
  '{2}Nếu thực tế có mười hai lỗi trên cùng số lượt ấy, mình đang dùng phần cho phép {a}nhanh gấp mười hai lần.',
  'Đó là tốc độ tiêu ngân sách lỗi.'],
  'Compare the error rate with the allowance',note(960,282,'99.9% target  ·  per 1,000 requests',m.nau,62)+b(1,note(360,465,'Allowed',m.lam)+bt('droplet',698,465,88,m.lam))+b(2,note(360,656,'Observed',m.do)+Array.from({length:12},(_,i)=>bt('droplet',698+i*93,656,88,m.do)).join('')+md('a',note(960,863,'12 / 1 = 12× burn rate',m.do,78))), 6);

them('cua', 'Hai khoảng nhìn', [
  'Để khỏi gọi người đi xem một trận mưa đã tạnh, đài nhìn lượng mưa cả giờ và cả mấy phút sát lúc phát tin.',
  '{1}Mình cũng tính tốc độ tiêu cho một giờ vừa qua rồi {2}tính riêng năm phút cuối.',
  'Ở cả hai khoảng, mình chọn lượt theo cùng tiêu chí, cùng dịch vụ và cùng vùng.',
  '{3}Luật thử yêu cầu {a}cả hai mức đều ít nhất gấp mười lần mới gọi.',
  'Đây là ngưỡng để học, bạn nhé.'],
  'Check the last hour and the last five minutes',truc(215,638,1500,[[.06,'An hour ago'],[.95,'Now']],{c:54})+b(1,phan(215,270,1500,125,[['Full hour',60,m.lam]]))+b(2,phan(215,452,1500,110,[['',55,'#f3f3f3'],['',5,m.cam]])+note(1280,507,'Last 5 minutes →',m.xam,46))+b(3,md('a',note(960,856,'Page if both reach 10×',m.do,74))), 6);

them('doan2', 'Hết mưa', [
  'Trong lab, mỗi phút có một nghìn lượt, suốt giờ qua lỗi đã vượt xa mức cho phép nhưng năm phút cuối sạch lỗi.',
  'Theo luật vừa đặt, bạn gọi ngay, giữ lại để rà hay xoá luôn sự cố?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình giữ lại để rà, vì cả giờ vẫn kể chuyện cũ còn năm phút cuối chưa cho thấy lỗi tiếp diễn.',
  'Xoá đi thì mai mình chẳng còn gì để học.'],
  'The hour looks bad. The last five minutes are clean.',cau3(hoiH('cloud-rain'),460,['Page immediately','Keep it for review','Delete the incident'],1,'coder/nghi'), 6);

them('ba', 'Đổi chỗ cơn mưa', [
  'Mình phát lại ba đoạn để xem cái bẫy của từng khoảng đo.',
  '{1}Khi đã hồi phục, mức cả giờ vẫn hơn mười tám lần, nhưng nhìn riêng đoạn cuối thì bằng không.',
  '{2}Đảo lại, lỗi chỉ dồn vào năm phút cuối thì mức ấy lên hai mươi lần mà cả giờ chưa tới hai lần.',
  '{3}Trong ba đoạn này, chỉ đoạn cuối có {a}cả hai mức cùng gấp mười hai lần.',
  'Thế là điện thoại reo.'],
  'Only the ongoing case crosses both thresholds',bang2(['Lab case','60 min','5 min','Page?'],[['Recovered','18.33×','0×','No',m.lam],['Brief','1.67×','20×','No',m.cam],['Ongoing','12×','12×','Yes',m.do,['a',3]]],{tu:1,c:59,chia:[.34,.23,.23,.2]}).replaceAll('font-size="40"','font-size="46"'), 6);

them('mat', 'Trạm im lặng', [
  'Có một kiểu im lặng khác hẳn hết mưa, đó là trạm mất liên lạc.',
  '{1}Một vùng ngừng gửi số đo thì mình cần phép kiểm riêng để phát hiện {a}mẫu bị thiếu.',
  '{2}Còn đường ít khách, một lỗi cũng đủ làm tỉ lệ vọt lên vì mẫu số quá nhỏ.',
  'Với đường ấy, đội có thể yêu cầu đủ lượt quan sát hoặc chủ động thử đặt phòng để kiểm tra.'],
  'Silence can mean missing measurements',(()=>{const S=sodo();return S.nut('r',355,402,'Region',{w:410,h:240,ic:'radio-tower',c:58})+S.nut('m',1535,402,'Monitor',{w:410,h:240,ic:'monitor',c:58})+b(1,S.day('r','m',{net:'20 16',m:m.do})+tron('x',960,402,66,m.do)+md('a',note(960,589,'Missing samples',m.do,60)))+b(2,banner(722,177,'search','Low traffic? Try a test booking',m.lam,{c:60}));})(), 7);

them('cty', 'Nghe lại ca đêm', [
  'Ở công ty, mình ngồi với người nhận cuộc gọi để nghe lại một tuần trực, đánh dấu lần hữu ích, lần lặp và lần đến muộn.',
  '{1}Hai bên chọn một luật gọi quá nhiều lần, sửa rồi phát lại sự kiện cũ, xem đội thư còn nhận được tin không.',
  '{2}Mình bấm giờ từ lượt đặt lỗi đầu tới {a}hành động có ích đầu tiên.',
  'Giảm còn hai cuộc mà giúp khách muộn thêm nửa giờ thì mình chưa muốn dùng bản sửa.'],
  'Measure delay as well as page count',truc(230,610,1460,[[.08,'First failure'],[.53,'Page'],[.9,'First action']],{c:53})+b(1,bt('calendar-x',347,411,165,m.do)+bt('phone',1004,411,165,m.cam)+bt('wrench',1544,411,165,m.luc))+b(2,mt(347,782,1544,782,'',m.luc)+md('a',note(950,888,'Time to useful action',m.luc,66))), 7);

them('kexau', 'Ai được lên sóng', [
  'Nếu ai cũng có thể tự nhận là trạm đo rồi gửi tin lên đài, bản tin thật dễ bị lấn mất.',
  '{1}Kẻ xấu cũng có thể làm ngập kênh trực bằng tin giả nên mình kiểm tra nguồn trước khi nhận.',
  '{2}Quyền tắt cảnh báo chỉ giao cho người cần dùng và mỗi lần đổi đều {a}để lại lịch sử.',
  'Nội dung riêng tư của lượt đặt cũng không được đọc lên trong tin gọi người.'],
  'Verify senders and record changes to silences',tt([['Source','radio',m.cam],['Channel','bell',m.lam],['Operator','user',m.nau]],[[1,2,'Fake report',1,{rot:true,m:m.do}],[1,2,'Verified alert',1,{m:m.luc}],[3,2,'Authorised silence',2],['ghi',2,'Audit trail',2,{mk:'a'}]],{c:48}), 7);

them('pv', 'Tỉ lệ hoàn hảo', [
  '“Cuộc gọi nào cũng giúp đội trực hành động. Em yên tâm chưa?”',
  '{1}Em muốn biết vụ nào do khách báo trước. Em kiểm tin có đến đúng đội và {a}mất bao lâu mới có người xử lý.',
  'Ví dụ, cả hai cuộc gọi đều giúp đội đặt phòng xử lý lỗi.',
  '{2}Tỷ lệ vẫn là một trăm phần trăm dù chẳng ai gọi báo vụ gửi thư.'],
  '“Every page led to action. Is that enough?”',pvH('clock','Check misses, owners and time to action','“100% is enough.”',{c:54}), 8);

them('bt', 'Phát lại bản tin', [
  'Bạn mở ca trực giả, tính xem riêng bước chống trùng đã bỏ bao nhiêu lần nhắc nhé.',
  'Sau đó cho đoạn lỗi kéo dài kết thúc bằng năm phút sạch lỗi, đoán rồi chạy lại xem điện thoại có rung không.',
  'Cuối cùng chọn hai đường dùng chung một nơi trong LabFlow và một việc độc lập.',
  'Thử ghìm rồi bỏ ghìm, ghi lại đội nào nhận tin ở mỗi lần thử.'],
  'Replay the shift before changing the live rule',viec('Test what still gets through',['Count duplicate reports','End with 5 clean minutes','Check routing after recovery'],'coder/viet'), 8);

them('tom', 'Trả sóng cho đài', [
  'Đài sắp hết giờ phát, mình còn bốn điều muốn nhắn bạn trực ca sau.',
  '{1}Nhận ra tin lặp bằng dấu hiệu ổn định, rồi {2}gom đúng vụ để chuyển đúng đội.',
  '{3}Tạm ghìm thì phải có lúc cho báo lại, và {4}luôn xem cả thời gian đến lúc giúp được khách.',
  'Chuông đã bớt reo, nhưng đài vẫn giữ từng số đo, vậy tiền lưu chúng ai tính đây?'],
  'Fewer calls should still reach the right people',tom4([['copy','Dedup','Stable key',m.lam,m.nenLam],['split','Route','By incident',m.cam,m.nenCam],['bell','Resume','Test recovery',m.do,m.nenDo],['timer','Delay','Time to action',m.luc,m.nenLuc]],'coder/mung','Next: data costs').replaceAll('font-size="38"','font-size="46"'));
