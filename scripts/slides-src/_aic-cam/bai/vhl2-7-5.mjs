import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 7.5 — Hai mặt giấy tiếp nhận. Số lấy từ: goc/vhl-7-5.vi.txt
export const meta = { so: '7.5', slug: '07-05-phap-ly', web: 'vhl-7-5-phap-ly', ten: 'Pháp luật Việt Nam về dữ liệu cá nhân: Luật 91/2025/QH15, đồng ý, quyền và thông báo vi phạm', en: 'Vietnam’s personal data rules in practice: Law 91/2025/QH15, consent, rights and breach notices', icon: '📅', moc: 'Phản hồi, thực hiện và báo vi phạm', sau: '7.6 · Giữ, xoá và ẩn danh', chuong: CH[7],
  bar: [["clipboard","Receipt"],["users","Consent"],["file-text","Rights"],["calendar","Deadlines"],["shield","Incident"],["clock","Hours"],["eye","Evidence"],["flag","Practice"]], lienKet: [],
  hoi: ["Đã trả lời thì đóng phiếu được chưa?","Cần kiểm kết quả ở từng nơi thực hiện.","Hạn thông báo vi phạm có mốc tính riêng."] };
const cap=(x,y,s,col=m.xam,c=54)=>T(x,y,s,{m:col,c,giua:true});
const paper=s=>hop(200,225,1520,705,{n:'#fff9ee',v:m.cam,day:6})+cap(960,328,s,m.nau,62)+'<path d="M245 390h1430" stroke="#dab57d" stroke-width="5" stroke-dasharray="16 10"/>';
const option=(x,s,on)=>hop(x-210,580,90,90,{v:m.lam})+(on?bt('check',x-165,625,78,m.luc):'')+cap(x+78,625,s,m.lam,51);

them('on', 'Đã nhận hay đã xong', [
  'Bốn giờ chiều thứ sáu, bạn sinh viên đưa mình mảnh giấy của quầy hẹn phòng khám và hỏi sao vẫn còn thư quảng cáo.',
  'Mình đọc chữ đã nhận rồi lật mặt sau tìm chữ đã làm, nhưng mặt sau trắng tinh.',
  'Có khi mình cũng từng gộp hai việc ấy vào một nút đóng phiếu.',
  'Mình cùng tách các hạn và tìm bằng chứng trước khi báo xong nhé.'],
  bia('Received\nor resolved?','Two sides of a request',bt('clipboard',1450,340,208,m.cam)+nv('tutor/ngac',1450,945,420)));

them('mat', 'Lật mặt sau', [
  'Đổi quầy hẹn thành bàn hỗ trợ LabFlow, chiều thứ sáu bạn ấy xin ngừng quảng cáo và xoá tài khoản.',
  '{1}Thứ hai đội trả lời rồi đóng phiếu.',
  '{2}Đến thứ ba, chương trình chạy theo lịch lại chuyển địa chỉ sang bên gửi thư.',
  'Người duy nhất chưa nghe tin mình đã giải quyết xong có vẻ là {a}chương trình xuất dữ liệu.'],
  'A reply can leave an export running', tt([['Student','user'],['Support','users'],['Provider','mail']],[[1,2,'Friday request',0],[2,1,'Monday reply',1,{tra:true}],[2,3,'Tuesday export',2,{m:m.do,mk:'a'}]]), 1);

them('luat', 'Dựa vào đâu', [
  'Trước khi viết phần tính hạn, mình cùng xem căn cứ ghi trên phiếu.',
  '{1}Luật Bảo vệ dữ liệu cá nhân của Việt Nam có hiệu lực từ ngày đầu năm hai nghìn không trăm hai mươi sáu.',
  '{2}Nghị định hướng dẫn trên hình có hiệu lực {a}cùng ngày.',
  'Phần này giúp đội kỹ thuật hiểu quy định ở thời điểm cuối năm ấy, còn việc cụ thể cần người phụ trách pháp lý kiểm lại.'],
  'Which rules guide the desk in Vietnam?', truc(250,565,1420,[[.5,'1 Jan 2026',m.luc]],{c:62})+b(1,cap(960,290,'Law 91/2025/QH15',m.lam,72))+b(2,cap(960,445,'Decree 356/2025/ND-CP',TIM,62)+md('a',cap(960,855,'Same effective date',m.luc))), 1);

them('vai', 'Ai chọn mục đích', [
  'Trên phiếu có chỗ ghi người chịu trách nhiệm, điền tên ai đây?',
  '{1}Bên quyết định dùng dữ liệu làm gì và bằng cách nào là bên kiểm soát.',
  '{2}Bên làm theo yêu cầu trên cơ sở hợp đồng là bên xử lý trong luồng ấy.',
  '{3}Riêng dịch vụ gửi thư, mình đọc {a}công việc thực tế trong hợp đồng rồi mới ghi vai, vì có tổ chức vừa quyết định vừa trực tiếp làm.'],
  'Identify the role for each data flow', (()=>{const S=sodo();return cap(960,265,'Who decides how and why?')+b(1,S.nut('c',425,535,'Controller',{ic:'clipboard',w:590,h:265,c:64}))+b(2,S.nut('p',1495,535,'Processor',{ic:'mail',w:595,h:265,c:64,m:TIM})+S.day('c','p')+cap(960,430,'Instructions',m.nau,49))+b(3,banner(780,145,'search','Check actual work and contract',m.luc,{mk:'a'}))})(), 2);

them('chon', 'Hai ô riêng', [
  'Bạn đặt phòng chứ đâu phải đăng ký đọc quảng cáo lúc rảnh.',
  '{1}Khi xin đồng ý, mình nói rõ dữ liệu nào, dùng làm gì, ai chịu trách nhiệm cùng quyền và nghĩa vụ của bạn.',
  '{2}Rồi để bạn {a}tự chọn riêng từng mục đích, không ép nhận quảng cáo mới cho đặt.',
  '{3}Mình lưu cả phiên bản thông báo, lựa chọn, mục đích và thời điểm để kiểm lại được.'],
  'Let the student choose each purpose', paper('Consent · Article 9')+b(1,cap(960,455,'Data, purpose, responsibility, rights and duties',m.xam,48))+b(2,option(590,'Booking',true)+md('a',option(1220,'Advertising',false)))+b(3,cap(960,820,'Save notice version, purpose, decision and time',m.lam,48)), 2);

them('doan1', 'Ô để trống', [
  'Bạn sinh viên để trống ô quảng cáo rồi đi học.',
  'Mình tính là đã đồng ý ngay, đợi hai ngày rồi tính là đồng ý, hay vẫn chưa có đồng ý cho quảng cáo?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Vẫn chưa có nhé, vì im lặng không phải lựa chọn đồng ý theo điều chín.',
  'Để tờ giấy nằm trên bàn lâu hơn thì cùng lắm mình được thêm một tờ giấy bám bụi.'],
  'The advertising box is blank. Now what?', cau3(hoiH('mail'),455,['Consent now','Consent after two days','No consent for ads'],2,'translator/nghi'), 2);

them('rut', 'Tách việc ở mặt sau', [
  'Quay lại chiều thứ sáu, lần này bạn từng đồng ý nhận quảng cáo và giờ muốn rút.',
  '{1}Mình ghi yêu cầu sao cho kiểm lại được rồi chuyển chỉ dẫn tới bên xử lý, xem căn cứ cho lần gửi tiếp theo.',
  'Việc rút không áp dụng ngược cho lần xử lý trước đó.',
  '{2}Còn yêu cầu {a}xoá tài khoản có ngoại lệ riêng cần xem, nên mình mở thêm một việc.'],
  'Withdrawal and deletion need separate checks', paper('Friday · two requests')+b(1,cap(960,490,'Withdraw consent for advertising',m.nau,62)+cap(960,570,'Instruct the processor',m.xam))+b(2,md('a',cap(960,720,'Delete account',m.lam,62))+cap(960,805,'Check exceptions',m.xam)), 3);

them('quyen', 'Còn những ô nào', [
  'Nếu bạn ấy muốn xem thông tin trước khi quyết định xoá thì mình ghi thêm đúng việc ấy.',
  '{1}Bạn có thể yêu cầu xem, sửa hay nhận dữ liệu của mình.',
  '{2}Bạn cũng có thể yêu cầu hạn chế hoặc phản đối việc xử lý.',
  '{3}Nếu có lý do chính đáng khiến không sửa hay xoá được, bên phụ trách phải {a}báo lại cho bạn, đừng để mặt sau trống trơn.'],
  'Record the right being exercised', hang([['eye','Access','View, correct or obtain',m.lam],['hand','Processing','Restrict or object',TIM],['mail','Cannot correct or delete?','Tell the requester',m.nau,'a']],{tu:1,c:55,cp:50}), 3);

them('lich', 'Đếm ngày làm việc', [
  'Theo điều năm của nghị định hướng dẫn, hạn phản hồi là hai ngày làm việc.',
  '{1}Trong lab mình nhận yêu cầu vào thứ sáu ngày năm tháng sáu, bắt đầu đếm từ hôm sau.',
  '{2}Lịch giả định nghỉ cuối tuần và nghỉ thêm thứ hai ngày tám.',
  '{3}Thứ ba mới là ngày làm việc đầu tiên, nên {a}thứ tư ngày mười tháng sáu là hạn phản hồi trên lịch mẫu.'],
  'The reply clock counts working days', cap(960,265,'Lab calendar · June 2026',m.nau)+truc(170,595,1580,[],{c:46})+['Fri 5','Sat 6','Sun 7','Mon 8','Tue 9','Wed 10'].map((s,i)=>b(i===0?1:i<4?2:3,cap(285+i*270,435,s,i>3?m.luc:m.xam)+tron(i===0?'mail':i<4?'x':'check',285+i*270,595,72,i===0?m.lam:i<4?m.nhat:m.luc))).join('')+b(2,cap(690,815,'Weekend + mock holiday',m.nau,48))+b(3,md('a',cap(1520,815,'Day 1       Day 2',m.luc,52))), 4);

them('ngay', 'Chọn đúng hàng', [
  'Mặt sau ghi hạn thực hiện theo ngày, bạn tìm đúng hàng rồi xem ai xử lý nhé.',
  '{1}Với yêu cầu rút đồng ý, mình có mười lăm ngày nếu làm trực tiếp.',
  'Qua bên xử lý hoặc bên thứ ba thì hạn là hai mươi ngày.',
  '{2}Với yêu cầu xem hay sửa, hai mốc tương ứng là mười và mười lăm ngày.',
  '{3}Riêng xoá thì mình có hai mươi ngày nếu làm trực tiếp, còn qua những bên ấy là {a}ba mươi ngày.'],
  'Count calendar days for actions in this lab', bang2(['Action','Direct','Via processor or third party'],[['Withdraw, restrict, object','15 days','20 days',m.nau],['View, correct, obtain','10 days','15 days',m.lam],['Delete','20 days','30 days',m.luc,['a',2]]],{tu:1,c:53,chia:[.42,.16,.42]}).replaceAll('font-size="40"','font-size="44"'), 4);

them('xoa', 'Lật qua tháng bảy', [
  'Cùng lấy ngày năm tháng sáu trong lab làm điểm đầu nhé.',
  '{1}Cộng hai mươi ngày nếu xoá trực tiếp, mình đến ngày hai mươi lăm tháng sáu.',
  '{2}Cộng ba mươi ngày nếu qua bên ngoài thì sang {a}ngày năm tháng bảy.',
  'Lịch mẫu chưa điều chỉnh ngày cuối, nên khi làm thật cần kiểm cả lịch, ngày bắt đầu lẫn quy tắc ngày cuối với người phụ trách pháp lý.'],
  'The deletion date depends on the route', cap(960,265,'Lab · start on 5 June',m.nau)+b(1,muc(220,425,1480,'Direct · 20 days',2/3,'25 June',{c:54}))+b(2,muc(220,675,1480,'External · 30 days',1,'5 July',{c:54,m:m.luc,mk:'a'})+cap(960,900,'No final-day adjustment',m.nau,49)), 4);

them('themhan', 'Đừng cộng sẵn', [
  'Bạn thấy cuối phiếu có ô gia hạn thì khoan cộng vào nhé.',
  '{1}Chỉ gia hạn một lần khi đủ điều kiện và phải xem mức tối đa của đúng loại yêu cầu.',
  '{2}Ví dụ xoá qua bên ngoài, nếu được thêm đủ hai mươi ngày thì từ ngày năm sang {a}ngày hai mươi lăm tháng bảy.',
  '{3}Mình chạy thử xin thêm lần nữa thì chương trình trong lab từ chối.'],
  'An extension is conditional and limited', truc(270,565,1390,[[.1,'5 July'],[.9,'25 July',m.luc]],{c:55})+b(1,cap(960,265,'Lab · external deletion only'))+b(2,mt(410,460,1520,460,'Up to 20 extra days',m.luc,{c:57,mk:'a',dy:-55}))+b(3,banner(780,145,'ban','Second extension rejected',m.do)), 4);

them('nguy', 'Tờ báo sự cố', [
  'Bây giờ quầy nhận tin có người lấy nhầm hồ sơ, mình mở một tờ ghi sự cố riêng.',
  '{1}Ghi thời điểm xảy ra nếu biết, tách khỏi lúc phát hiện rồi báo ngay đội phụ trách đánh giá.',
  '{2}Khoản một điều hai mươi ba xét nguy cơ gây hại theo luật, chẳng hạn xâm phạm {a}danh dự hoặc tài sản của người có dữ liệu.',
  'Chỉ thấy thư vẫn gửi thì chưa đủ để kết luận.'],
  'A suspected breach needs its own assessment', paper('Incident · Article 23(1)')+b(1,cap(960,500,'Occurred vs detected',m.lam,65))+b(2,md('a',cap(960,665,'Assess the listed potential harms',m.do,58))+cap(960,815,'Examples include honour and property')), 5);

them('doan2', 'Đặt mốc đầu', [
  'Với vi phạm thuộc khoản ấy, bạn bắt đầu tính giờ từ khi phát hiện, từ báo cáo cuối hay sáng ngày làm việc kế tiếp?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình ghi giờ phát hiện ngay, dù đội còn đang tìm hiểu phạm vi.',
  'Báo cáo cuối giúp kể lại cho rõ chuyện gì xảy ra, nhưng nếu ngồi đợi nó rồi mới bấm giờ thì mình đã bỏ mất thời gian.'],
  'When does the Article 23(1) clock start?', cau3(hoiH('clock'),455,['Detection','Final report','Next working day'],0,'builder/ngac'), 5);

them('bao', 'Đúng người nhận', [
  'Khi thuộc trường hợp đó, {1}bên xử lý phải báo kịp thời cho bên kiểm soát hoặc bên vừa kiểm soát vừa xử lý.',
  '{2}Hai nhóm kiểm soát ấy và bên thứ ba phải báo cho cơ quan chuyên trách bảo vệ dữ liệu cá nhân.',
  'Hạn báo là chậm nhất {a}bảy mươi hai giờ từ khi phát hiện.',
  '{3}Hai nhóm kiểm soát còn phải lập biên bản và phối hợp với cơ quan chuyên trách.'],
  'Who notifies the specialist authority?', (()=>{const S=sodo();return S.nut('p',340,365,'Processor',{ic:'mail',w:440,h:220,c:54})+b(1,S.nut('c',955,365,'Controller',{ic:'users',w:530,h:245,c:53,p:'or dual role',cp:46})+S.day('p','c'))+b(2,S.nut('t',955,725,'Third party',{ic:'user',w:530,h:205,c:54})+S.nut('a',1580,540,'Authority',{ic:'shield',w:440,h:245,c:55,m:m.do,p:'Within 72 h',cp:49})+S.day('c','a')+S.day('t','a')+md('a',cap(1550,820,'From detection',m.do,48)))+b(3,cap(660,910,'Controllers document and cooperate',m.lam,47))})(), 6);

them('gio', 'Cuối tuần vẫn chạy', [
  'Cũng là bốn giờ chiều thứ sáu, lần này đó là lúc phát hiện vi phạm thuộc trường hợp vừa nói.',
  '{1}Qua thứ bảy rồi chủ nhật, đồng hồ vẫn chạy liên tục.',
  '{2}Đủ bảy mươi hai giờ là {a}bốn giờ chiều thứ hai, kể cả khi quầy nghỉ.',
  'Còn việc báo cho người bị ảnh hưởng phải kiểm quy định riêng áp dụng, đừng lấy mốc này gán cho mọi thông báo.'],
  'The breach clock runs through the weekend', dongho(420,540,243,1,'72 h',m.do,{p:'From detection'})+cap(1280,310,'Friday 16:00',m.lam,63)+b(1,mt(1280,390,1280,680)+cap(1560,535,'Weekend',m.nau,48))+b(2,md('a',cap(1280,795,'Monday 16:00',m.do,67))), 6);

them('cty', 'Trở lại thứ ba', [
  'Quay về tờ yêu cầu ban đầu, ở công ty mỗi điểm nhận có người phụ trách.',
  '{1}Đội xếp việc theo hạn sắp đến, tách việc chưa phản hồi khỏi việc chưa hoàn thành.',
  '{2}Mình hỏi bên gửi thư đã nhận chỉ dẫn chưa, rồi kiểm {a}lần xuất kế tiếp.',
  '{3}Nếu tệp lại có địa chỉ ấy trong danh sách quảng cáo thì mình vẫn phải để phiếu mở.',
  'Thư trả lời viết hay đến đâu cũng chẳng giúp bạn ấy bớt nhận quảng cáo đâu nhé.'],
  'Recheck the next scheduled export', tt([['Support','users'],['Export','file-text'],['Provider','mail']],[[1,2,'Action still open',1],[1,3,'Confirm withdrawal instruction',2],[2,1,'Next export',2,{mk:'a',tra:true}],['ghi',1,'Address still listed',3,{m:m.do}]]), 7);

them('kexau', 'Ai đứng bên kia quầy', [
  'Nhưng có người chìa giấy xin xem dữ liệu của bạn khác rồi giục sắp đến hạn, đưa nhanh cho mình đi.',
  '{1}Nếu vì sợ trễ mà giao luôn, quầy vừa giúp người mạo danh lấy hồ sơ.',
  '{2}Mình xác minh tương xứng với yêu cầu và chỉ trả qua {a}kênh đã xác thực.',
  'Đừng mặc định đòi thêm cả tập giấy tờ rồi lại phải tìm tủ để cất nhé.'],
  'Verify before handing over a record', (()=>{const S=sodo();return S.nut('q',370,540,'Request',{ic:'file-text',w:470,h:275,c:57})+b(1,S.nut('r',1470,365,'Impersonator',{ic:'ban',w:650,h:235,c:59,m:m.do})+S.day('q','r',{net:'12 12',m:m.do,ten:false}))+b(2,S.nut('v',1470,770,'Verified channel',{ic:'shield-check',w:650,h:235,c:56,m:m.luc,mk:'a'})+S.day('q','v',{m:m.luc})+cap(525,865,'Proportionate checks',m.lam))})(), 7);

them('pv', 'Trả lời bằng bằng chứng', [
  '“Một sinh viên vừa rút lại sự đồng ý. Em làm gì trước?”',
  '{1}Em xác minh người gửi yêu cầu và ghi rõ mục đích. Rồi em tìm {a}từng nơi còn dùng dữ liệu cho mục đích ấy.',
  'Em giữ bằng chứng bên nhận đã thực hiện và theo dõi riêng hạn trả lời.',
  '{2}Nếu chỉ nói em đã gửi thư xác nhận, mình mới đọc được mặt trước tờ giấy thôi.'],
  '“How do you handle a withdrawal?”', pvH('clipboard','Check each destination','“I sent a reply”'), 8);

them('bt', 'Đổi lịch nghỉ', [
  'Bạn thử tính hạn xem dữ liệu trực tiếp cho tờ yêu cầu thứ sáu rồi so với ngày phản hồi.',
  'Bỏ ngày nghỉ giả định trong lab, chạy lại và thử xin gia hạn lần thứ hai xem chuyện gì đổi.',
  'Sau cùng, lập phiếu sửa địa chỉ qua bên gửi thư ngoài, ghi hai hạn cùng bằng chứng bạn muốn xem trước khi đóng.'],
  'What changes if Monday is a working day?', viec('Use the sample calendar',['Compare reply and access dates','Remove the holiday and retry','Draft a correction ticket'],'coder/viet'), 8);

them('tom', 'Lật phiếu trước khi đóng', [
  'Trước khi trả tờ giấy, mình kiểm {1}lựa chọn theo từng mục đích và {2}hạn trả lời theo ngày làm việc.',
  '{3}Mặt sau ghi hạn thực hiện cùng bằng chứng từng nơi, còn {4}vi phạm thuộc diện vừa học thì tính giờ từ lúc phát hiện.',
  'Nhưng nếu vừa xác nhận xoá xong mà ngày mai phải phục hồi bản lưu cũ, địa chỉ ấy có quay lại không?'],
  'What belongs on the back of the receipt?', tom4([['check','Choice','Per purpose',m.lam,m.nenLam],['calendar','Reply','Working days',m.cam,m.nenCam],['clipboard','Action','Verify results',m.luc,m.nenLuc],['clock','Breach','From detection',m.do,m.nenDo]],'coder/mung','Can it come back?').replaceAll('font-size="38"','font-size="44"'), 8);
