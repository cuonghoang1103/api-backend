import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 8.1 — Exception handler tuỳ biến. Số lấy từ: goc/fa-8-1.vi.txt
export const meta={so:'8.1',slug:'08-01-exception-handler',web:'fa-8-1-exception-handler',ten:'Exception handler tuỳ biến',en:'Custom exception handlers',icon:'☎️',moc:'Từ chối',sau:'8.2 · Viết middleware',chuong:CH[8],
bar:[['plane','Check-in'],['git-branch','Refusals'],['message-circle','Handlers'],['phone','Reference'],['clock','Too late'],['shield','Logs'],['users','Team'],['flag','Practice']],
hoi:['Quầy báo lỗi thì khách đọc gì?','Đọc số tra cứu của lần lỗi.','Người trực dùng số ấy tìm trong nhật ký.'],lienKet:[]};

them('on', 'Tờ giấy trắng', [
  '“Bạn đọc giúp mình mã ở góc giấy nhé”, người trực quầy thủ tục sân bay nói qua điện thoại.',
  'Mình lật tờ giấy vừa in ra, rồi lật lại cho chắc.',
  'Hai mặt đều trắng, chỉ có một cụm chữ bé xíu ở góc.',
  'May quá, đúng thứ người trực cần đấy.',
  'Mình sẽ viết hàm trả lỗi để khách biết nên làm gì và người trực tìm đúng chuyện vừa xảy ra.'
], bia('A tiny clue\nat check-in','Custom exception handlers',bt('file-search',1450,355,230,m.cam)+nv('researcher/ngac',1450,940,420)));

them('quay', 'Hai lần không in được thẻ', [
  'Khoan tra cụm chữ ấy, mình quay lại lúc xin thẻ lên tàu bay nhé.',
  '{1}Nếu mình đọc nhầm mã đặt chỗ, quầy có thể bảo mình kiểm tra lại mã.',
  '{2}Còn khi máy in hỏng, mình có đọc mã đến thuộc lòng cũng chẳng giúp được gì.',
  'Cùng ra về tay không, nhưng chỉ lần sau mới cần {a}gọi người sửa máy.'
], 'Why is there no boarding pass?',
  (()=>{const S=sodo();return S.nut('q',360,570,'Check-in',{ic:'plane',w:490,h:260,c:64,m:m.lam})+b(1,S.nut('r',1410,365,'Unknown booking',{p:'Check the reference',w:740,h:240,c:60,cp:50,m:m.cam})+S.day('q','r'))+b(2,S.nut('f',1410,775,'Call for repairs',{p:'Broken printer',w:740,h:240,c:60,cp:50,m:m.do,mk:'a'})+S.day('q','f'))})(), 1);

them('loi', 'Quy tắc dùng chung', [
  'Ở Sao Mai Express, đơn đã giao mà mình đòi đưa về trạng thái chờ thì cũng bị từ chối có lý do.',
  '{1}Khách bấm trên web hay {2}chương trình ca đêm tự chạy đều phải theo luật ấy.',
  'Nếu chỗ xét luật đòi cả hai cùng biết cách gửi phản hồi qua mạng thì hơi phiền.',
  'Ca đêm còn chẳng có trình duyệt để mở.'
], 'The same rule serves two callers',
  tt([['Web','monitor',m.lam],['move','cog',m.cam],['Night job','moon',TIM]],[[1,2,'waiting',1,{}],[2,1,'WrongStep',1,{tra:1,m:m.do}],[3,2,'waiting',2,{}],[2,3,'WrongStep',2,{tra:1,m:m.do}]],{c:52}), 1);

them('cha', 'Họ lời từ chối', [
  'Vậy phần xét luật chỉ cần báo chuyện gì trái quy định.',
  'Mình đặt một tên chung cho các ngoại lệ có nghĩa là từ chối, {a}rồi tạo lớp con riêng cho trường hợp chuyển sai bước.',
  '{1}Ở đây mỗi lớp còn giữ cả số trạng thái cho tiện tra.',
  'Nếu muốn tách hẳn phần mạng, bạn có thể đưa bảng số sang phía web.'
], 'A refusal carries a reason',
  term(120,235,1680,445,'errors.py',m.lam,['class Refusal(Exception):','    …','class «v#a:WrongStep»(Refusal):',{b:1,s:'    status, code = 409, "wrong_step"'}])+b(1,banner(750,160,'ban','SM-2001    delivered → waiting    ·    409 Conflict',m.do)), 2);

them('dem', 'Ca đêm bắt đúng họ', [
  'Ca đêm thử từng đơn.',
  '{1}Khi không tìm thấy đơn, phần xét luật báo một ngoại lệ khác, cũng thuộc họ từ chối.',
  '{2}Chương trình chỉ cần bắt {a}lớp cha để in lý do rồi xét tiếp.',
  'Nếu mã của mình bỏ sót một khoá dữ liệu, cứ để lỗi ấy nổi lên.', 'Kẻo người trực lại đi tìm một đơn chưa từng thất lạc.'
], 'The night job catches only refusals',
  tt([['Night job','moon',TIM],['move','cog',m.lam]],[[1,2,'SM-9999',0,{}],[2,1,'NoParcel',1,{tra:1,m:m.cam}],['ghi',1,'except Refusal',2,{mk:'a',m:m.luc}],['ghi',1,'Continue loop',2,{}]],{c:52}), 2);

them('doan1', 'Quầy nào nhận việc', [
  'Bên web mình đăng ký một hàm nhận cả họ trước, rồi một hàm riêng khi bưu cục đầy.',
  'Nếu gặp đúng cảnh đầy chỗ, máy gọi hàm chung, gọi cả hai hay chỉ gọi hàm riêng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỉ hàm riêng thôi, vì máy tìm từ lớp sát nhất rồi mới lần lên cha, chứ không xếp hàng theo thứ tự mình viết.'
], 'Refusal first, DepotFull second. Who handles it?',
  cau3(hoiH('git-branch'),460,['The first one','Both in turn','Only the DepotFull handler'],2,'buddy/nghi'), 2);

them('dich', 'Nơi đổi lỗi thành phản hồi', [
  'Giống nhân viên quầy, hàm này nhận lý do rồi soạn lời đáp cho khách.', 'Mình gọi đó là trình xử lý ngoại lệ.',
  '{1}Ta gắn các hàm ấy vào ứng dụng lúc chuẩn bị.',
  '{2}Đường đổi trạng thái cứ gọi phần xét luật như thường.',
  'Đơn không tồn tại đi qua {a}hàm chung vì chưa có ai đăng ký riêng cho trường hợp này.'
], 'A handler turns a refusal into a response',
  term(110,235,1700,420,'main.py',m.lam,[{b:1,s:'problems.install(app)'},'…','def move(code: str, step: Step):',{b:2,s:'    return steps.move(code, step.to)'}])+b(2,mt(1600,825,340,825,'NoParcel   ·   refused   ·   404 Not Found',m.cam,{mk:'a',c:54})+bt('monitor',215,825,140)+bt('server',1710,825,130)), 3);

them('ma', 'Đọc đúng ô', [
  'Nhìn câu trả lời cho đơn đã giao nhé.',
  '{1}Ứng dụng đọc {a}mã cố định để biết mình vừa xin đổi sai bước.',
  '{2}Người nhận thì cần một câu dễ hiểu, có thể dịch sang tiếng khác.',
  '{3}Muốn tự viết câu ngắn cho vừa màn hình, bạn lấy hai trạng thái ở các ô bên cạnh. Khỏi đoán dấu phẩy nằm đâu.'
], 'Code for software, detail for people',
  bang2(['409 Conflict','SM-2001'],[['code','wrong_step',m.lam,['a',1]],['detail','SM-2001 is delivered, cannot become waiting',m.nau],['now / wanted','delivered / waiting',m.luc]],{tu:1,chia:[.32,.68],c:52}).replaceAll('font-size="40"','font-size="44"'), 3);

them('hen', 'Bao lâu mới thử lại', [
  'Riêng lúc bưu cục đầy, câu từ chối còn kèm lời hẹn.',
  '{1}Trong ví dụ, máy đề nghị đợi ba nghìn sáu trăm giây.',
  '{2}Chia cho sáu mươi giây mỗi phút, mình được {a}sáu mươi phút.',
  'Bạn có thể hẹn ứng dụng thử lại sau một tiếng, nhưng đừng hứa với khách là đến lúc ấy bưu cục sẽ còn chỗ.'
], 'A full depot gives the caller a time to retry',
  T(960,300,'503 Service Unavailable',{c:74,m:m.do})+b(1,T(960,440,'retry-after: 3600',{c:62,m:m.lam}))+b(2,dongho(435,700,195,1,'1 h',m.luc)+md('a',T(1210,700,'3,600 / 60 = 60 min',{c:76,m:m.luc}))+T(1210,830,'Try again then',{c:56})), 3);

them('tinh', 'Chia cho bao nhiêu', [
  'Giờ mới đến lượt tờ giấy gần như trắng của mình.',
  'Hệ thống cần tính cân nặng trung bình của các đơn tại từng bưu cục.',
  '{1}Trong lần chạy của bài, hai nơi có kết quả, còn hai nơi lại báo lỗi phía máy chủ.',
  '{2}Ở những nơi đó danh sách rỗng, nên mẫu số trong phép tính là {a}số không.'
], 'An empty list breaks the average',
  T(960,355,'Average = total weight / parcel count',{c:72,m:m.lam})+b(1,phan(140,585,1640,130,[['HUE  200',1,m.luc],['DN  500',1,m.do],['HN  200',1,m.luc],['CT  500',1,m.do]]))+b(2,md('a',T(960,870,'DN and CT    ·    len(weights) = 0',{c:66,m:m.do}))), 4);

them('so', 'Số tra cứu', [
  'Mình đâu muốn khách nghe cả phép chia ấy qua điện thoại.',
  '{1}Với lỗi bất ngờ, hàm xử lý lỗi máy chủ tạo {a}một số tra cứu ngắn.',
  '{2}Khách nhận thông báo lỗi phía máy chủ kèm số ấy, còn nhật ký giữ cùng số với chi tiết kỹ thuật.',
  'Khi tra, mình đối chiếu cả đường dẫn vì hai lần lỗi có thể trùng số.'
], 'One reference goes to two places',
  term(110,240,1700,350,'Internal error',m.do,['@app.exception_handler(Exception)','…',{b:1,s:'    number = «v#a:secrets.token_hex(3)»'}])+b(2,bt('phone',240,755,130,m.lam)+T(590,780,'500 · 682beb',{c:64,m:m.lam})+bt('book-open',1070,755,130,m.luc)+T(1470,780,'fault 682beb',{c:64,m:m.luc})), 4);

them('goi', 'Tìm dòng cần đọc', [
  'Bạn trực nghe sáu ký tự rồi tìm trong nhật ký.',
  '{1}Lần này tìm ra đúng lượt tính trung bình bị lỗi và dòng chia cho không.',
  '{2}Nếu thấy cửa sổ máy chủ cũng hiện lỗi, bạn khoan đếm thêm một vụ nhé.',
  'Sau khi gửi lời đáp, {a}Starlette ném lại ngoại lệ để máy chủ còn ghi nhận.'
], 'Trace the failure without exposing it',
  tt([['Support','phone',m.lam],['Log','book-open',m.luc],['Server','server',m.nau]],[[1,2,'682beb',1,{}],[2,1,'division by zero',1,{tra:1,m:m.do}],['ghi',3,'Raised again',2,{mk:'a',m:m.cam}]]), 4);

them('doan2', 'Muộn một nhịp', [
  'Quầy đã đưa thẻ cho khách thì đâu thể sửa thẻ bằng cách bấm lại máy in.',
  'Sau mẩu đầu tiên, chương trình gặp lỗi mà không bắt được. Mình đổi mã trạng thái, gửi phản hồi thứ hai hay dòng dữ liệu bị đứt?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Dòng bị đứt, vì phần đầu mang trạng thái đã đi rồi, hàm xử lý cũng không thu về được.'
], 'The first chunk is out. Can we send a new 500?',
  cau3(hoiH('send'),460,['Change the status','Send another response','The stream breaks'],2,'tutor/nghi'), 5);

them('bien', 'Ranh giới của quầy', [
  'Trước lúc gửi, lỗi trong hàm xử lý đường dẫn hoặc hàm chuẩn bị dữ liệu có thể về quầy.',
  '{1}Qua mốc bắt đầu gửi thì {a}không đổi được phản hồi nữa.',
  '{2}Việc nền chạy sau khi trả lời nên cũng muộn rồi.',
  'Riêng với kết nối hai chiều đang mở, bạn tự định cách báo lỗi ngay trong vòng lặp trao đổi.'
], 'When can a handler still reply?',
  truc(200,525,1520,[[.12,'Route',m.lam],[.5,'Response starts',m.nau],[.86,'Background',m.do]],{c:50})+bt('cog',382,360,150)+b(1,bt('send',960,360,150,m.nau)+md('a',T(960,740,'Status is fixed',{c:64,m:m.do})))+b(2,bt('clock',1507,360,150,m.do)+T(960,880,'Open WebSocket? Handle errors in the loop.',{c:52})), 5);

them('rang', 'Một lỗi hai nghĩa', [
  'Ngay cả khi còn kịp, quầy cũng có thể dịch sai.',
  '{1}Chấm sao một đơn hai lần và bỏ trống một cột bắt buộc đều có thể khiến cơ sở dữ liệu từ chối ghi.',
  '{2}Ngay tại chỗ ghi, mình xem tên ràng buộc, chỉ đổi lỗi trùng đã hiểu thành {a}lỗi đã chấm.',
  'Quên điền cột mà bảo khách đổi ý thì hơi oan.'
], 'A database error needs context',
  (()=>{const S=sodo();return S.nut('i',410,555,'IntegrityError',{w:560,h:240,c:62,ic:'database',m:TIM})+b(1,S.nut('d',1400,360,'Duplicate rating',{w:700,h:190,c:58,m:m.cam})+S.nut('n',1400,715,'Missing value',{w:700,h:190,c:58,m:m.do})+S.day('i','d')+S.day('i','n'))+b(2,md('a',T(1400,545,'AlreadyRated · 409',{c:54,m:m.nau}))+T(1400,900,'Our bug · 500',{c:54,m:m.do}))})(), 5);

them('kexau', 'Một tên thành hai dòng', [
  'Còn có người cố tình làm khó bạn trực bằng tên bưu cục chứa dấu xuống dòng.',
  '{1}Ghi nguyên văn thì phần sau trông hệt một cảnh báo đổi bảng giá.',
  '{2}Mình giới hạn độ dài và ghi chuỗi theo cách hiện rõ {a}ký tự xuống dòng ngay trong dòng cũ.',
  'Một lựa chọn khác là ghi mỗi dòng một đối tượng JSON.'
], 'A depot name can forge a log entry',
  term(110,225,1700,340,'Depot lookup',m.lam,[{b:1,s:'    log.warning("no depot %s", depot)'},{b:2,s:'    log.warning("no depot «v#a:%r»", depot[:40])'}])+b(1,T(960,660,'WARNING no depot DN',{c:54})+T(960,745,'WARNING Q01 changed all prices',{c:54,m:m.do}))+b(2,T(960,890,"WARNING no depot 'DN\\nWARNING Q01 changed all prices'",{c:47,m:m.luc})), 6);

them('cty', 'Thoả thuận với đội giao diện', [
  'Ở Sao Mai Express, mình rủ nhóm làm giao diện thử đổi ngôn ngữ của cùng một yêu cầu.',
  '{1}Nhóm viết dịch vụ giữ nguyên mã sai bước, còn nhóm giao diện dựa vào mã ấy để chọn cách hướng dẫn khách.',
  '{2}Hai bên cùng kiểm tra câu chữ có đổi theo tiếng khách chọn không.',
  'Lần này mình được sửa dấu phẩy mà không phải xin phép ứng dụng.'
], 'Keep the code stable across languages',
  tt([['Interface','monitor',m.lam],['Service','server',m.luc]],[[1,2,'Prefer Vietnamese',1,{}],[2,1,'409 vi wrong_step',1,{tra:1}],[1,2,'Prefer English',2,{}],[2,1,'409 en wrong_step',2,{tra:1,m:m.luc}]],{c:56}), 7);

them('pv', 'Từ chối hay lỗi máy', [
  '“Em bắt hết lỗi ghi dữ liệu rồi báo xung đột cho gọn được không?”', '{1}“Em cần biết {a}ràng buộc nào vừa bị vi phạm, vì trường hợp chấm trùng mới là lời từ chối em hiểu.',
  'Nếu mã của em quên điền dữ liệu, em báo lỗi máy chủ và ghi lại để sửa.”', '{2}Trả lời rằng cứ bảo khách thử lại sẽ bỏ sót chính lỗi của mình.'
], '“Why not catch everything as a conflict?”',
  pvH('database','Check the constraint at the write','“Just ask them to retry”'), 7);

them('bt', 'Thử đổi tiếng', [
  'Đến lượt bạn soạn lời cho quầy bằng tiếng Việt và tiếng Anh.',
  'Đầu tiên, thử đổi mức ưu tiên giữa hai tiếng rồi xem ngôn ngữ trả về.',
  'Tiếp theo, gọi nhầm đường và gửi giá trị sai để so hình dạng hai câu trả lời.',
  'Cuối cùng, cố ý bỏ một bản dịch rồi viết cách tìm câu còn thiếu và kiểm tra cả chỗ trống cần điền.'
], 'Can the desk speak both languages?',
  viec('Check the replies',['Swap language preferences','Compare 404 and 422 bodies','Find missing words and placeholders'],'coder/viet'), 8);

them('tom', 'Trả lời đúng người', [
  'Tờ giấy ở quầy giờ đã đủ chữ rồi đấy.',
  '{1}Phần xét luật nêu lý do, {2}hàm xử lý gần nhất đổi lý do ấy thành lời đáp.',
  '{3}Ứng dụng đọc mã, người đọc câu, {4}còn người trực lần theo số tra cứu khi máy hỏng.',
  'Nếu muốn đo cả những lượt chẳng có lỗi gì, mình đứng ở đâu để thấy cả lúc vào lẫn lúc ra?'
], 'What belongs on the printout?',
  tom4([['ban','Rules','Name the refusal',m.cam,m.nenCam],['git-branch','Handler','Closest class',m.lam,m.nenLam],['message-circle','Readers','Code and detail',m.luc,m.nenLuc],['phone','Support','Find the entry',m.do,m.nenDo]],'coder/mung','Next: middleware').replaceAll('font-size="38"','font-size="44"'), 8);

