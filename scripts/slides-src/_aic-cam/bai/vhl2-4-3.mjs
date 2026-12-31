import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 4.3 — Mở rộng từng bậc khi đủ bằng chứng. Số lấy từ: goc/vhl-4-3.vi.txt, ví dụ xác suất, luật Python và phép chia nhóm Node.
export const meta = { so:'4.3', slug:'04-03-canary', web:'vhl-4-3-canary', ten:'Hai lượt tốt đã đủ chưa?', en:'Are two successes enough?', icon:'🍽️', moc:'Phát hành canary và luật dừng', sau:'4.4 · Migration cơ sở dữ liệu ở quy mô lớn', chuong:CH[4],
  bar:[['utensils','Two orders'],['ticket','Stable groups'],['timer','Good outcomes'],['chart-line','Evidence'],['list-checks','Decision rule'],['split','Two releases'],['shield-check','Safety'],['flag','Your turn']],
  lienKet:[['Observability','cuongthai.com/courses/observability-monitoring','do']],
  hoi:['Bản mới đạt mục tiêu rồi, sao vẫn phải so với bản cũ?', 'Cùng loại lượt đặt, bản mới có thể kém bản cũ quá mức đội đã chấp nhận dù cả hai cùng đạt mục tiêu.', 'Nếu thiếu dữ liệu từ một nhóm, giữ nguyên tỷ lệ và kiểm tra đường đo.'] };

const word = (x,y,t,color=m.xam,c=54) => T(x,y,t,{giua:true,c,m:color});
const dish = (x,y,name,color) => bt('soup',x,y,190,color)+word(x,y+151,name,color);
const group = (x,y,n) => luoi(x,y,470,[[n,m.cam],[100-n,m.lam]]);

them('on','Bảng xanh hết',[
  'Hai giờ chiều, bạn vừa cho một phần trăm tài khoản dùng bản đặt phòng mới của LabFlow.',
  'Một phút sau, bảng theo dõi xanh hết nên bạn định mở luôn cho tất cả, vừa lúc người ngồi cạnh kéo tay áo bạn.',
  'Bản mới chỉ nhận hai lượt, đều là phòng thường nên chưa ai thử bước thu cọc thiết bị bạn vừa sửa.',
  'Mình cùng viết luật để máy biết lúc nào chờ, dừng hay mở rộng nhé.'],
  bia('Two bookings.\nAll green.', 'Should the new release go to everyone?',bt('chart-line',1440,350,235,m.luc)+nv('researcher/nghi',1440,945,385)));

them('com','Hai suất cơm',[
  'Căng tin vừa đổi thực đơn, trong đó có món mì đựng trong tô phải đặt cọc, nên cô bán hàng muốn thử cách thu tiền mới.',
  '{1}Hai khách đầu tiên đều gọi cơm và ăn rất ngon, còn {2}chiếc tô cần thử thì {a}vẫn nằm trên kệ.',
  'Nếu bạn hỏi cô thu tiền cọc có đúng không, cô chỉ có thể trả lời là cơm hôm nay rất ngon.'],
  'Two rice orders tell us nothing about the deposit',
  bt('utensils',960,535,240,m.nau)+word(960,755,'New menu',m.nau)
  + b(1,dish(320,350,'Rice',m.luc)+dish(320,745,'Rice',m.luc))
  + b(2,bt('cooking-pot',1585,480,300,m.cam)+word(1585,700,'Bowl deposit',m.cam)+md('a',word(1585,840,'0 orders',m.do,70))),1);

them('nhom','Hai thực đơn cùng lúc',[
  'Cô giữ thực đơn cũ cho phần lớn khách và {1}đưa thực đơn mới cho một nhóm nhỏ để so kết quả trong cùng buổi trưa.',
  'Trong phần mềm, cách phát hành như thế gọi là {a}canary.',
  '{2}Nếu cả hai bên cùng chậm vì dùng chung một bếp, bạn sẽ kiểm tra bếp trước khi đổ lỗi cho món mới.',
  'Ở LabFlow, bếp chung có thể là cơ sở dữ liệu, còn món mình cần thử là lượt đặt phòng có thu cọc.'],
  'A small group tries the new version',
  (()=>{const S=sodo();
    return S.nut('a',290,570,'Accounts',{loai:'user',w:375,c:48})+S.nut('old',875,350,'Old',{loai:'app',w:345,c:54})+S.day('a','old',{m:m.lam,day:18})
    + b(1,S.nut('new',875,795,'New',{loai:'app',w:345,m:m.cam,c:54})+S.day('a','new',{m:m.cam,day:7})+md('a',word(580,835,'Canary',m.cam,48)))
    + b(2,S.nut('db',1580,570,'Database',{loai:'db',w:400,c:50,m:m.do})+S.day('old','db',{m:m.lam,o2:-42})+S.day('new','db',{m:m.cam,o2:42})+word(1580,760,'Both slow',m.do,54));})(),1);

them('doan1','Phiếu theo khay',[
  'Ở căng tin, bạn gọi mì theo thực đơn mới nhưng đến quầy tính tiền lại bị đưa sang thực đơn cũ.',
  'Khi tỷ lệ chưa đổi, cách nào giữ bạn ở nguyên nhóm?',
  'Một là bốc thăm từng bước, hai là giờ gửi từng yêu cầu hay ba là mã tài khoản cố định?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn ba. Giờ gửi và kết quả bốc thăm có thể đổi, còn mã tài khoản thì vẫn thế.',
  'Khi tăng tỷ lệ, mình giữ các đơn đang dở ở bản ban đầu.'],
  'Same rollout percentage. What keeps you in one group?',
  cau3(hoiH('ticket'),460,['Draw lots at each step','Time of each request','A stable account key'],2,'builder/nghi'),2);

them('phieu','Đổi số hay đổi ngưỡng',[
  'Cô dán một số lên mỗi khay, rồi {1}mời khách có số dưới một trăm dùng thực đơn mới.',
  'Trong bài thử, máy cũng tính một số từ tài khoản và đợt phát hành, gọi cách tính ấy là {a}băm.',
  '{2}Mình tăng ngưỡng lên một nghìn mà giữ nguyên mã đợt, nên những người vào trước vẫn ở lại.',
  'Nếu chỉ xem một trang công khai thì chia theo từng lượt cũng có thể hợp lý.'],
  'Raise the threshold and keep the same keys',
  bt('ticket',280,540,240,m.nau)+word(280,730,'Account + release',m.nau,48)
  + mt(435,535,720,535,'',m.nau)+md('a',word(575,455,'Hash',m.nau,48))
  + word(1240,285,'Bucket 0 to 9,999',m.lam,60)
  + b(1,muc(770,445,950,'1% threshold',0.01,'< 100',{m:m.cam,c:48,h:86}).replace('width="18"','width="9.5"'))
  + b(2,muc(770,715,950,'10% threshold',0.1,'< 1,000',{m:m.cam,c:48,h:86})),2);

them('bac','Ai bị rơi khỏi nhóm',[
  'Mình chạy thử với mười nghìn tài khoản, rồi so danh sách sau mỗi lần nâng ngưỡng.',
  '{1}Bậc một phần trăm có chín mươi bảy người, {2}bậc mười phần trăm có chín trăm sáu mươi ba, {3}và bậc cuối có tất cả.',
  '{a}Không ai bị rơi khỏi nhóm, nhưng tỷ lệ lượt gọi có thể khác vì có bạn đặt nhiều phòng hơn hẳn.',
  'Đổi mã đợt giữa chừng thì số trên khay có thể đổi theo.'],
  'The group grows without losing members',
  [1,10,100].map((n,i)=>b(i+1,group(145+i*580,300,n)+word(380+i*580,250,n+'%',m.cam,60)
    +word(380+i*580,835,['97 accounts','963 accounts','10,000 accounts'][i],m.nau,51))).join('')
  + b(3,md('a',word(490,930,'0 lost at every step',m.luc,48))+word(1370,930,'Traffic share may differ',m.lam,48)),2);

them('do','Thế nào là một lượt tốt',[
  'Có khách gọi mì mà bếp đã hết, cô báo ngay thì bạn còn kịp chọn món khác.',
  'Ở LabFlow, {1}báo hết chỗ cũng được tính là tốt như xác nhận có chỗ, miễn là trả lời đúng trong {a}năm giây.',
  '{2}Lỗi bất ngờ hay trả lời muộn đều làm giảm tỷ lệ lượt đặt đủ điều kiện được quyết định đúng hạn.',
  'Mình gọi tỷ lệ đó là chỉ số chất lượng dịch vụ, viết tắt là SLI.'],
  'A correct refusal can be a good outcome',
  dongho(940,535,225,1,'5 s',m.lam,{c:92,mk:'a',p:'Decision deadline'})
  + b(1,bt('circle-check',300,375,140,m.luc)+word(300,515,'Room booked',m.luc,48)+bt('circle-check',300,715,140,m.luc)+word(300,855,'Full, as reported',m.luc,48))
  + b(2,bt('circle-x',1590,375,140,m.do)+word(1590,515,'Unexpected error',m.do,48)+bt('timer-off',1590,715,140,m.do)+word(1590,855,'Too late',m.do,48)),3);

them('so','Cùng đạt mà vẫn kém',[
  'Mình lấy một ví dụ khác, {1}bản mới có bốn trăm chín mươi lăm lượt tốt trên năm trăm, chia ra được chín mươi chín phần trăm.',
  '{2}Bản cũ có chín trăm chín mươi tám lượt tốt trên một nghìn, tức chín mươi chín phẩy tám phần trăm.',
  '{3}Cả hai đạt mục tiêu chín mươi chín phần trăm, nhưng bản mới kém {a}không phẩy tám điểm phần trăm.',
  'Bạn cần thống nhất trước xem chênh lệch ấy có chấp nhận được không.'],
  'Both meet the target, but the gap matters',
  word(960,280,'Target: 99% good',m.nau,64)+b(1,word(420,460,'New',m.cam,64)+word(1000,460,'495 of 500',m.cam,66)+word(1570,460,'99%',m.cam,84))
  + b(2,word(420,635,'Old',m.lam,64)+word(1000,635,'998 of 1,000',m.lam,66)+word(1570,635,'99.8%',m.lam,84))
  + b(3,md('a',word(960,855,'Gap: 0.8 percentage points',m.do,66))),3);

them('mon','So cùng món',[
  'Trước khi dùng khoảng chênh ấy, mình muốn biết khách mỗi bên đã gọi món gì.',
  '{1}Nếu bên cũ chủ yếu bán cơm còn bên mới bán nhiều mì phải đặt cọc, hai bên có thể khác ngay từ đầu.',
  '{2}Dù một trăm lượt thường đều tốt, bạn vẫn tách riêng lượt đặt cần cọc rồi {a}so cùng loại ở hai bản, vì số chung dễ che mất lỗi thật.'],
  'Compare the same booking path on both versions',
  word(405,280,'Old version',m.lam,62)+word(1515,280,'New version',m.cam,62)
  + b(1,dish(405,450,'Standard',m.lam)+dish(1515,450,'Deposit',m.cam))
  + b(2,bt('wallet',405,790,140,m.lam)+bt('wallet',1515,790,140,m.cam)+mt(530,790,1390,790,'Compare deposits',m.luc,{dy:-70,c:54,mk:'a'})),3);

them('xac','Hai lượt xanh',[
  'Giờ mình quay lại hai lượt đầu và giả sử mỗi lượt độc lập, với xác suất lỗi thật là một phần trăm.',
  '{1}Vậy một lượt có chín mươi chín phần trăm cơ hội qua, {2}còn hai lượt cùng qua thì mình nhân hai xác suất ấy.',
  '{3}Kết quả là hơn {a}chín mươi tám phần trăm, nên ngay cả bản có lỗi cũng rất dễ làm bảng xanh hết.',
  'Bạn trực lúc nãy kéo tay áo bạn đúng lúc đấy.'],
  'A faulty version can easily pass two attempts',
  bt('dice-1',325,440,210,m.cam)+bt('dice-2',1595,440,210,m.cam)
  + b(1,word(325,680,'99% pass',m.luc,60))
  + b(2,word(1595,680,'99% pass',m.luc,60)+word(960,445,'0.99 × 0.99',m.nau,85))
  + b(3,md('a',word(960,840,'98.01% chance of seeing no errors',m.do,64))),4);

them('tram','Ba trăm lượt',[
  'Với ba trăm lượt độc lập, {1}mình nhân ba trăm số với nhau, mỗi số đều là không phẩy chín chín.',
  '{2}Cơ hội không thấy lỗi giảm xuống {a}gần năm phần trăm, nên trong ví dụ này mình muốn đợi tới hàng trăm lượt.',
  'Dù vậy, nhiều lượt từ cùng một tài khoản hay máy có thể cùng vướng một nguyên nhân, nên phép tính chưa đảm bảo mọi đường đều an toàn.'],
  'More independent attempts make errors easier to see',
  word(960,300,'Chance of seeing no errors',m.nau,62)
  + bieudo([['2 attempts',98.01,'98.01%',m.cam],['300 attempts',4.9,'≈ 4.9%',m.luc,'a']],{x:515,y:410,cao:510,w:995,c:52}),4);

them('u','Đợi tới lúc bếp tính tiền',[
  'Cô bán mì còn phải chờ tới lúc khách trả tô mới biết khoản cọc có được hoàn lại đúng không.',
  '{1}Với hệ thống cũng vậy, ngoài số lượt hoàn tất, mình đặt một thời gian quan sát tối thiểu, gọi là {a}thời gian ủ.',
  '{2}Nếu việc liên quan mỗi giờ mới chạy, đợi mười phút có thể bỏ qua hẳn.',
  'Lúc vắng khách, mình thử có kiểm soát đúng đường vừa sửa và vẫn giữ nhóm nhỏ.'],
  'The observation window must include the job',
  truc(210,620,1500,[[0,'Start'],[1/6,'10 min',m.cam],[1,'1 hour',m.lam]],{c:52})
  + b(1,phan(210,385,1500,114,[['',10,m.cam]],{tong:60})+md('a',word(350,305,'Bake time',m.cam,58)))
  + b(2,bt('clock',1610,300,125,m.lam)+word(1270,300,'Hourly job',m.lam,58)+word(960,850,'The first check can miss it',m.do,64)),4);

them('luat','Máy xét theo thứ tự',[
  'Bây giờ mình đặt luật cho bài thử, với các ngưỡng do mình chọn riêng cho ví dụ này.',
  '{1}Máy dừng ngay nếu có ít nhất năm lượt xấu và tỷ lệ lỗi {a}trên ba phần trăm.',
  '{2}Nếu chưa tới mức đó, máy giữ nguyên cho tới khi đủ cả năm trăm lượt và mười phút.',
  '{3}Đủ rồi thì máy mới so với mục tiêu và mức lỗi của bản cũ.'],
  'Check severe failures before waiting for data',
  bt('list-checks',270,565,240,m.nau)+word(270,765,'Decision rule',m.nau,48)
  + b(1,den(590,230,195,'do')+word(1190,280,'Stop immediately',m.do,60)+md('a',word(1190,365,'≥ 5 bad and > 3% errors',m.do,54)))
  + b(2,den(590,485,195,'vang')+word(1190,530,'Hold for both',m.cam,60)+word(1190,620,'500 attempts and 10 minutes',m.cam,54))
  + b(3,den(590,740,195,'xanh')+word(1190,785,'Then compare',m.luc,60)+word(1190,872,'Target and baseline',m.luc,54)),5);

them('doan2','Mẫu nhỏ mà lỗi nhiều',[
  'Một lượt lỗi trong hai lượt nghe đáng sợ, còn năm lượt lỗi trong hai mươi lượt thì tỷ lệ thấp hơn.',
  'Trong phút đầu, luật vừa đặt làm gì, một là dừng cả hai, hai là chỉ dừng trường hợp thứ hai hay ba là chờ cả hai?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỉ dừng trường hợp thứ hai, vì nó vượt mức ba phần trăm và đủ năm lỗi, còn trường hợp đầu thiếu số lỗi tối thiểu.'],
  'Which case stops the rollout immediately?',
  cau3(word(960,340,'1 of 2 bad     or     5 of 20 bad',m.do,72),460,['Stop both','Stop only the second','Hold both'],1,'translator/ngac'),5);

them('moc','Hai điều kiện để qua',[
  'Với trường hợp chưa phải dừng khẩn, mình đợi đủ số lượt và thời gian rồi xét hai điều kiện.',
  '{1}Nếu tỷ lệ tốt dưới chín mươi chín phần trăm thì dừng.',
  '{2}Tỷ lệ lỗi làm mốc là {a}không phẩy hai phần trăm, mình cho phép cao hơn tối đa nửa điểm phần trăm.',
  '{3}Vậy nếu lỗi vượt quá không phẩy bảy phần trăm thì máy vẫn dừng, dù đã đạt mục tiêu.'],
  'Passing the target alone is not enough',
  (()=>{const S=sodo();
    return S.nut('s',245,580,'Sample',{ic:'clipboard-list',w:270,h:180,c:48})
    + b(1,S.nut('a',690,580,'SLI ≥ 99%',{w:345,h:180,m:m.lam,c:48})+S.day('s','a',{m:m.lam}))
    + b(2,S.nut('b',1190,580,'Errors ≤ 0.7%',{w:395,h:180,m:m.cam,c:48})+S.day('a','b',{m:m.cam})+md('a',word(1190,345,'0.2% + 0.5 points',m.cam,54)))
    + b(3,S.nut('c',1650,580,'Advance',{w:295,h:180,m:m.luc,c:48})+S.day('b','c',{m:m.luc})+word(960,835,'Either check fails: stop',m.do,66));})(),5);

them('tach','Tách đôi ở bậc mười',[
  'Mình thử hai bản mới trong hai đợt riêng, cùng bắt đầu ở mức một phần trăm.',
  'Mỗi đợt có năm mươi lượt tốt trong phút đầu nên phải chờ thêm.',
  'Ở lần kiểm sau, cả hai bản đều đạt năm trăm lượt tốt trong mười phút.',
  'Vậy mỗi đợt đều lên mức mười phần trăm.',
  'Trong năm nghìn lượt mỗi đợt, {1}bản ổn định có chín lượt xấu, còn {2}bản kia có một trăm mười ba.',
  '{3}Bản kia chỉ còn {a}gần chín mươi tám phần trăm lượt tốt nên máy dừng, còn bản ổn định đi tiếp.'
],
  'Two separate rollouts diverge at 10%',
  word(960,260,'1%: 50 good → Hold · 500 good → Advance',m.nau,50)+word(960,365,'10%: 5,000 attempts each',m.cam,54)
  + bieudo([['Stable',9,'9 · 0.18%',m.luc],['Regression',113,'113 · 2.26%',m.do]],{x:445,w:935,y:420,cao:375,c:50})
  + b(3,md('a',word(960,875,'97.74% good · Stop the second release',m.do,58))),6);

them('het','Khi nhóm cũ biến mất',[
  'Chỉ bản ổn định đi tới bậc cuối, khi {1}tất cả tài khoản đều dùng bản mới.',
  'Trong mô phỏng, {2}máy đếm một trăm lẻ một lượt xấu trên năm mươi nghìn lượt và vẫn cho qua.',
  'Giờ chẳng còn ai dùng bản cũ để so cùng lúc, nên {3}mốc không phẩy hai phần trăm trở thành {a}số liệu lịch sử.'],
  'At 100%, the baseline comes from history',
  b(1,group(160,310,100)+word(395,865,'100% on new',m.cam,60))
  + b(2,word(1220,385,'101 bad of 50,000',m.lam,70)+word(1220,560,'Pass',m.luc,80))
  + b(3,md('a',word(1220,790,'Historical baseline: 0.2%',m.nau,58))),6);

them('cty','Cái bảng im lặng',[
  'Lúc trực, bạn có thể gặp một bảng xanh vì {1}bản mới đã ngừng gửi số đo, giống quầy tính tiền không đưa phiếu cho cô bán hàng.',
  '{2}Khi hai bản cùng chạy, mình chờ {a}số liệu mới từ cả hai nhóm rồi mới tính chuyện mở rộng.',
  'Khi chỉ còn bản mới, mình so số đo mới nhất với mốc lịch sử.',
  '{3}Riêng chuyện thu cọc trùng cần tín hiệu riêng, vì chỉ một lần được xác minh là người phụ trách dừng ngay để kiểm tra.'],
  'Missing measurements call for a hold',
  bt('monitor',305,530,270,m.lam)+word(305,760,'Dashboard',m.lam)
  + b(1,word(1110,320,'New version: no data',m.nhat,64))
  + b(2,bt('circle-pause',685,525,120,m.cam)+md('a',word(1250,490,'Both versions: wait for fresh data',m.cam,48))+word(1250,600,'At 100%: compare with history',m.lam,48))
  + b(3,bt('circle-stop',685,800,120,m.do)+word(1250,800,'Duplicate charge: stop now',m.do,50)),7);

them('kexau','Khách tự chọn thực đơn',[
  'Nếu cho khách tự ghi số lên khay, kẻ xấu có thể {1}chọn đúng bản mới còn ít người thử.',
  '{2}Vì thế máy chủ tự xếp nhóm theo tài khoản đã xác thực và {a}kiểm tra quyền như nhau ở cả hai bản.',
  '{3}Bạn thử bằng tài khoản ở từng nhóm, vì dù thực đơn có đổi thì khách vẫn không được phép bước vào bếp.'],
  'The server chooses the version',
  (()=>{const S=sodo();
    return S.nut('u',280,575,'Client',{loai:'user',w:335,c:50})+S.nut('r',950,575,'Server',{loai:'auth',w:370,c:50})
    + b(1,S.day('u','r',{t:'Version?',m:m.do,c:46})+word(620,365,'Ignore client choice',m.do,48))
    + b(2,S.nut('a',1585,350,'Old',{loai:'app',w:350,c:50})+S.nut('b',1585,800,'New',{loai:'app',w:350,c:50,m:m.cam})
      + S.day('r','a',{m:m.lam})+S.day('r','b',{m:m.cam})+md('a',word(950,820,'Same permissions',m.luc,52)))
    + b(3,word(960,930,'Test both groups',m.nau,50));})(),7);

them('pv','Chạy bao lâu',[
  'Người phỏng vấn hỏi, em để nhóm thử dùng bản mới bao lâu thì mở rộng?',
  '{1}Em xem phần vừa sửa chạy lúc nào. Nếu mỗi giờ mới chạy, em chờ {a}nó hoàn tất và đếm đủ số lượt cần thử.',
  'Một giờ vắng khách chẳng nói được gì về cách thu cọc.',
  '{2}Chỉ nhìn bảng xanh trong mười phút thì mình chưa biết có ai thử đặt phòng cần cọc chưa.'
],
  '“How long should a canary run?”',
  pvH('clock','Wait for the job and enough real bookings.','“Ten green minutes always suffice.”',{c:50}),8);

them('bt','Đến lượt bạn',[
  'Bạn thử luật với bốn lỗi trong năm trăm lượt sau mười phút, nhớ so cả mục tiêu lẫn mức chênh với bản cũ.',
  'Rồi cho lỗi xuất hiện ngay bậc đầu và xem máy dừng sớm nhất ở khoảng đo nào.',
  'Cuối cùng, chọn một quy tắc đặt phòng mới cho LabFlow, viết rõ ai thử, cần bao nhiêu lượt, đợi bao lâu và chuyện gì khiến bạn dừng ngay.'],
  'Write your own decision rule',viec('Test the boundaries',['4 bad out of 500 after 10 minutes','Start errors at the first step','Plan a LabFlow trial and a stop rule'],'coder/viet'),8);

them('tom','Trở lại hai suất cơm',[
  'Nhớ hai suất cơm nhé, {1}mình thử đúng món vừa đổi, {2}giữ nguyên nhóm và {3}so cùng loại lượt đặt.',
  '{4}Khi đủ số lượt và thời gian thì mới mở rộng, trừ khi đã có lý do để dừng ngay.',
  'Cả hai bản cùng dùng một bảng dữ liệu.',
  'Vì sao vừa xin đổi cấu trúc bảng là có cả hàng người đứng chờ?'
],
  'Evidence comes before expansion',
  tom4([['utensils','Path','Test the change',m.cam,m.nenCam],['ticket','Group','Keep the key',m.lam,m.nenLam],['chart-line','Compare','Same path',m.luc,m.nenLuc],['timer','Decide','Time and count',m.do,m.nenDo]],'coder/mung','Next: table locks').replaceAll('font-size="38"','font-size="44"'));
