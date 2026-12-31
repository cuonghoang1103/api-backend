import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 0.9 — Lần ngược phiếu lấy phụ tùng. Số lấy từ: goc/fa-0-9.vi.txt.
export const meta={so:'0.9',slug:'00-09-bat-dau-khi-khong-co',web:'fa-0-9-bat-dau-khi-khong-co',ten:'Bắt đầu tại đây (2/2) — API không validate dữ liệu, và cách học khoá này',en:'Start here (2/2) — APIs without validation, and how to study this course',icon:'📋',moc:'Phiếu phụ tùng',sau:'0.1 · Cài đặt FastAPI',chuong:CH[0],
  bar:[['clipboard','Parts slip'],['search','Trace back'],['shield','Validate'],['book','Docs'],['clock','Capacity'],['wrench','Choose'],['map','Study plan'],['flag','Practice']],
  hoi:['Kho từ chối ghi thì sửa kho trước à?','Em xem lại số lượng trên phiếu gốc.','Chặn sai kiểu trước khi ghi và giữ lại một ca thử.'],
  lienKet:[['Python','cuongthai.com/courses/python','nen'],['PostgreSQL','cuongthai.com/courses/postgresql','nen']]};
const source=sodo(), rules=sodo();
const say=(x,y,t,col=m.xam,c=56)=>T(x,y,t,{c,m:col,giua:true});
const slip=(x,q,col)=>hop(x,295,650,570,{v:col,day:9})+hop(x+190,250,270,88,{n:col})+say(x+325,445,'PARTS REQUEST',col,48)+say(x+325,560,'Inner tubes')+'<path d="M'+(x+50)+' 625h550" stroke="'+col+'" stroke-dasharray="14 10" stroke-width="6"/>'+say(x+325,745,q,col,68);

them('on', 'Phiếu lại về', [
  '“Sao phiếu này lại về tay mình nữa?”',
  'Bạn phụ kho ở trạm sửa xe đạp đã thuộc cả nếp gấp trên tờ phiếu xin lấy săm.',
  'Kho còn săm, người đặt vẫn đợi, mà cứ mang phiếu đi ghi sổ là bị trả về.',
  'Mình sẽ cùng bạn lần ngược đến ô viết sai rồi dùng chính lỗi ấy để học cách thử một API.'],
  bia('Back again?', 'The case of the rejected parts slip',bt('clipboard',1440,340,235,m.nau)+nv('researcher/doc',1440,940,430)));

them('phieu', 'Cùng nghĩa khác kiểu', [
  'Mình mở phiếu ra, ô số lượng ghi bằng chữ tiếng Anh, nghĩa là hai.',
  '{1}Trên phiếu mẫu của trạm, số lượng lại được ghi bằng chữ số.',
  'Đọc lên thì hai tờ nghe y hệt, bạn phụ kho còn giơ đúng hai ngón tay cho mình xem.',
  'Nhưng phần mềm ghi sổ chờ nhận một số nguyên để còn tính tiền.'],
  'The same quantity can arrive in two forms', slip(150,'“two”',m.nau)+b(1,slip(1120,'2',m.luc)+bt('calculator',960,580,180,m.lam)), 1);

them('gui', 'Điện thoại gửi gì', [
  'Trên điện thoại cũng có một ô số lượng như vậy.',
  'Bạn nhìn phần bên phải của dòng trên màn hình nhé, {a}từ chỉ số hai đang nằm trong dấu nháy.',
  'Chương trình nhận được một đoạn chữ, dù người đặt định mua hai chiếc săm.',
  '{1}Nếu chỗ tiếp nhận cứ chuyển nguyên xi, thứ đi tiếp vào phép tính giá vẫn là đoạn chữ đó.'],
  'Look at the value the phone actually sent', term(130,250,1660,250,'Phone request',m.lam,['{"quantity": «v#a:"two"»}'],{c:68})+b(1,bt('smartphone',340,735,230,m.lam)+mt(550,735,1350,735,'Text passes through',m.do,{c:54,dy:-62})+bt('calculator',1550,735,225,m.do)), 1);

them('doan1', 'Nên nhìn đâu', [
  'Bạn phụ kho báo phần mềm không ghi được dòng mới và đưa bạn xem đúng tờ phiếu vừa rồi.',
  'Bạn sẽ mua thêm săm, thử ghi lại nguyên phiếu, hay xem kiểu của ô số lượng trước?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình xem số lượng trước, vì lỗi xuất hiện lúc ghi nhưng chữ đã có từ lúc gửi.',
  'Ghi lại bao nhiêu lần thì chữ vẫn là chữ.'],
  'The write failed. What do you check first?', cau3(hoiH('clipboard'),455,['Order more tubes','Retry the same write','Check the quantity type'],2,'translator/nghi'), 2);

them('vet', 'Dấu vết đến muộn', [
  'Ta thử đi xuôi một lượt để thấy vì sao dễ tìm nhầm chỗ.',
  'Điện thoại gửi chữ, {1}API không kiểm tra nên chuyển tiếp đến nơi lưu dữ liệu lâu dài, gọi là cơ sở dữ liệu.',
  '{2}Nếu nơi ấy từ chối ghi, dòng báo lỗi có thể chỉ xuất hiện trong nhật ký của hệ thống.',
  'Người đang cầm điện thoại lại chẳng thấy {a}ô nào cần sửa.'],
  'The first visible failure can be far downstream', source.nut('p',310,465,'Phone',{loai:'phone',w:365,h:245,c:54})+source.nut('a',930,465,'API',{loai:'app',w:355,h:245,c:60})+source.nut('d',1570,465,'Database',{loai:'db',w:445,h:270,c:55})+b(1,source.day('p','a',{t:'Text',c:46})+source.day('a','d',{t:'Text',c:46}))+b(2,md('a',say(345,795,'Which field?',m.nau))+say(1505,795,'Write rejected',m.do)+bt('file-x',1020,780,160,m.do)), 2);

them('lap', 'Chiếc phiếu quay vòng', [
  'Có trạm nhận phiếu trước rồi mới cử người đi ghi sổ sau.',
  'Trong chương trình, phần việc được để lại làm sau như thế gọi là tác vụ nền.',
  'Nếu tác vụ hỏng vì sai kiểu rồi cứ thử lại với cùng dữ liệu, {1}tờ phiếu quen thuộc lại quay về.',
  'Đến lúc này nếp gấp trên phiếu còn đáng tin hơn lời hứa lần sau sẽ khác.'],
  'A retry can bring the same mistake back', say(960,585,'“two”',m.do,80)+b(1,vong([['clipboard','Same slip'],['database','Try to save'],['x','Type error'],['refresh-cw','Retry']]).replace(/<text[^>]*>Type error/,s=>s.replace('<text','<text transform="translate(65 0)"')).replaceAll(m.luc,m.do)), 2);

them('chan', 'Chặn trước khi ghi', [
  'Muốn cắt vòng lặp ấy, mình ghi rõ ô nào bắt buộc và mỗi ô nhận kiểu gì trong một lớp của Python.',
  'Bản mô tả dùng để kiểm dữ liệu ấy gọi là {a}mô hình Pydantic.',
  '{1}FastAPI kiểm ngay khi nhận phiếu, rồi báo về điện thoại rằng dữ liệu ở ô số lượng không hợp lệ.',
  '{2}Chưa có việc ghi nào cần thử lại cả.'],
  'Validation returns the problem to the sender', tt([['Phone','smartphone'],['FastAPI','server'],['Database','database']],[[1,2,'“two”'],['ghi',2,'Pydantic model',0,{mk:'a'}],[2,1,'422 · quantity',1,{tra:true,m:m.do}],['ghi',3,'No write',2]]), 3);

them('kexau', 'Phiếu cố tình sai', [
  'Bây giờ có người biết cứ phiếu sai thì trạm lại tốn công ghi đi ghi lại.',
  'Người đó cố tình gửi {1}số lượng bằng chữ để phần việc chạy sau cứ vướng đúng lỗi cũ.',
  'Mình giữ quy tắc số nguyên ở nơi nhận và {2}chỉ chuyển dữ liệu qua bước này khi hợp lệ.',
  'Bạn nhìn phía bên phải xem, lần này {a}không có phiếu sai nào sang đó.'],
  'A background task needs checked input', bt('clipboard',315,450,245,m.nau)+den(935,245,485,'do')+bt('cog',1550,450,230,m.lam)+b(1,mt(485,460,785,460,'“two”',m.do,{c:54}))+b(2,say(935,840,'Integer required',m.do)+md('a',say(1535,840,'No job started',m.lam))), 3);

them('so', 'Hướng dẫn cũ', [
  'Có khi người đặt chẳng cố tình làm gì cả.',
  'Trạm đã đổi cách ghi số lượng mà trên tường vẫn treo tờ hướng dẫn cũ cho phép viết bằng chữ.',
  '{1}Bạn làm giao diện đọc đúng tờ ấy, gửi thử thì bị từ chối, đành gọi sang hỏi mình.',
  'Mình cũng nhìn lên tường rồi mới nhận ra {a}người viết hướng dẫn chính là mình.'],
  'Handwritten instructions can fall behind', say(960,280,'Quantity rule',m.nau,68)+truc(255,605,1410,[[.1,'Old guide'],[.9,'Current code']],{c:48})+md('a',say(396,465,'Words allowed',m.nau))+b(1,say(1524,465,'Integer only',m.luc)+banner(775,157,'x','The old example fails',m.do)), 4);

them('doan2', 'Việc còn phải viết', [
  'Nếu tài liệu lấy kiểu dữ liệu từ cùng bản mô tả đang dùng để kiểm, phần nào mình còn phải khai thêm?',
  'Kiểu của số lượng, lỗi do chính mình đặt ra, hay cả hai phần đều tự có?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình vẫn phải khai lỗi tự đặt, vì nhìn vào một số nguyên thì đâu biết trạm sẽ báo gì khi hết săm.',
  'Còn kiểu của số lượng đã có ngay trong bản mô tả.'],
  'What still needs documenting by hand?', cau3(hoiH('book'),455,['The quantity type','Custom errors','Nothing at all'],1,'reviewer/nghi'), 4);

them('chung', 'Một mẫu cho hai nơi', [
  'Vậy mỗi lần sửa phiếu, mình mở lại {a}trang tài liệu để xem kiểu số lượng được ghi thế nào.',
  '{1}Cả phần kiểm tra lẫn phần mô tả kiểu đều lấy từ một mẫu, nên mình đỡ phải chép lại bằng tay.',
  '{2}Ngay trên trình duyệt, mình thử lại yêu cầu cũ rồi xem lỗi có chỉ đúng ô không.',
  'Thấy đúng chữ trên trang mới là nửa việc thôi.'],
  'One model feeds both checks and docs', term(105,240,650,215,'Browser',m.lam,['«v#a:/docs»'],{c:68})+rules.nut('m',430,710,'Model',{loai:'worker',w:460,h:245,c:58})+b(1,rules.nut('d',1460,355,'Docs · integer',{ic:'book',w:600,h:210,c:54,m:m.lam})+rules.nut('c',1460,710,'Check · integer',{ic:'shield',w:600,h:210,c:54,m:m.luc})+rules.day('m','d')+rules.day('m','c'))+b(2,say(960,910,'Try the bad request again',m.nau,48)), 4);

them('cho', 'Đủ phiếu đúng vẫn phải chờ', [
  'Giờ phiếu nào cũng đúng, nhưng mỗi người cầm phiếu đều phải chờ máy trả lời câu hỏi về phụ tùng.',
  'FastAPI giao hàm xử lý đồng bộ cho nhóm luồng. Mỗi lượt chờ như vậy giữ một luồng, tức một chỗ làm việc.',
  'Lấy ví dụ có {1}bốn mươi chỗ và từng ấy lượt cùng bắt đầu, mỗi lượt chờ {a}ba mươi giây.',
  '{2}Lấy bốn mươi trừ bốn mươi, chẳng còn chỗ trống cho lượt cùng loại đến sau.'],
  'Valid requests can still fill every slot', say(960,280,'Synchronous calls',m.lam)+b(1,luoi(155,390,800,[[40,m.nau]],{n:40})+dongho(1420,550,205,1,'30 s',m.nau,{mk:'a'}))+b(2,say(960,884,'40 slots − 40 in use = 0 free',m.do,62)), 5);

them('nho', 'Để dành chỗ làm việc', [
  'Khách đến sau đưa phiếu ghi đẹp đến mấy cũng phải đứng chờ ngoài kho.',
  'Với hàm xử lý bất đồng bộ, mình có thể {1}nhường lượt cho việc khác khi chờ máy sinh chữ.',
  'Khi máy có thêm chữ, mình {2}gửi tiếp cho người hỏi.',
  'Nếu gọi hàm chặn ngay trên vòng xử lý, mọi {a}việc khác trên cùng vòng cũng phải chờ.'],
  'A waiting task can give others a turn', say(960,290,'Waiting for text')+phan(160,390,1600,145,[['A',1,m.lam],['Waiting',3,m.nau],['A',1,m.lam]])+b(1,md('a',phan(480,620,960,140,[['Other work',3,m.luc]])))+b(2,say(960,875,'Resume A when text arrives',m.lam)), 5);

them('cty', 'Thêm công cụ có đáng không', [
  'Ở trạm mình, người phụ trách kỹ thuật còn phải quyết định có nên thêm một chương trình mới chỉ để ghi phiếu không.',
  '{1}Nếu đội đã có hệ thống làm được việc ấy thì thêm Python nghĩa là phải chăm sóc thêm một bộ công cụ.',
  '{2}Còn khi nhóm đã dùng thư viện Python để tìm câu trả lời trong tài liệu phụ tùng, mình sẽ cân nhắc {a}FastAPI.',
  'Lúc ấy nhóm cần đưa chính chức năng đó cho ứng dụng khác gọi.'],
  'Does the team already need Python?', duocMat(['Basic records','Reuse existing tools'],[['FastAPI','a'],'Expose Python search'],{h1:'Existing service',h2:'Python library',ic1:'clipboard',ic2:'search',c:52}).replaceAll(m.do,m.lam).replaceAll(m.nenDo,m.nenLam), 6);

them('duong', 'Hai cách tra món', [
  'Chẳng hạn bạn đã biết cách tra một món phụ tùng theo mã ở bộ công cụ tên là Express.',
  'Để chuyển sang FastAPI, bạn nhìn xem phần nào trong địa chỉ được thay bằng mã món hàng.',
  '{1}Cách đánh dấu có khác, nhưng {a}chỗ dành cho mã vẫn nằm ngay sau tên nhóm hàng.',
  'Bạn mới học cứ nhìn phần đổi được ấy, chưa cần nhớ cách viết.'],
  'Both routes pick an item by ID', term(110,230,1700,225,'Express',m.nau,['app.get("/items/:id", …)'],{c:62})+b(1,term(110,505,1700,225,'FastAPI',m.lam,['@app.get("/items/«v#a:{id}»")'],{c:62})+say(960,865,'Same item ID, different notation',m.luc)), 6);

them('nen', 'Học đến đâu chuẩn bị đến đó', [
  'Để tự viết phần tra cứu, trước hết bạn ôn lại hàm, lớp, ghi chú kiểu và cách nhường lượt trong Python.',
  '{1}Đến chương bốn, mình cần biết cách hỏi dữ liệu bằng SQL để tra những gì đã lưu.',
  '{2}Còn công cụ đóng gói chương trình tên là {a}Docker thì sang chương mười mới cần.',
  'Đỡ phải bày hết đồ nghề ra chỉ để ghi một tờ phiếu.'],
  'Start with Python and add tools as needed', truc(210,640,1490,[[.08,'Start'],[.5,'Chapter 4'],[.92,'Chapter 10']],{c:50})+bt('code',329,410,190,m.lam)+say(329,845,'Python',m.lam)+b(1,bt('database',955,410,190,m.luc)+say(955,845,'SQL',m.luc))+b(2,bt('package',1581,410,190,m.nau)+md('a',say(1581,845,'Docker',m.nau))), 7);

them('maphoc', 'Giữ lại một dự án', [
  'Mình rủ bạn giữ một dự án suốt khoá, chẳng hạn ứng dụng hỏi tài liệu phụ tùng của trạm.',
  '{1}Ba chương đầu, ta nhận câu hỏi, kiểm dữ liệu rồi dùng chung phần xử lý giống nhau.',
  '{2}Tiếp đến mình lưu câu hỏi và kiểm tra người gửi là ai.',
  '{3}Khi đã gửi được câu trả lời từng phần, ta tập xử lý lỗi, viết kiểm thử và đóng gói.',
  'Cuối khoá bạn còn đo lại xem ứng dụng chịu được bao nhiêu việc cùng lúc.'],
  'Grow one API throughout the course', bang2(['Chapters','Parts manual API'],[['1–3','Accept and check questions',m.lam],['4–5','Store data and verify users',m.luc],['6–14','Stream, test, ship and measure',m.nau]],{tu:1,chia:[.3,.7],c:49}), 7);

them('thu', 'Học bằng một phiếu sai', [
  'Bạn không cần đợi đến chương kiểm thử mới thử tờ phiếu sai.',
  'Mỗi lần sửa một chức năng, mình mở tài liệu, đọc lại kiểu dữ liệu rồi gửi cả mẫu đúng lẫn mẫu sai.',
  '{1}Sau đó mình viết một đoạn chương trình nhỏ tự so kết quả với điều mình mong đợi, gọi là {a}kiểm thử tự động.',
  'Hôm sau quên mất phiếu ghi gì thì đoạn kiểm thử vẫn nhớ hộ mình.'],
  'Save the failing example as a test', tt([['You','user'],['API','server'],['Test','check',m.luc]],[[1,2,'Valid quantity'],[1,2,'“two”'],[2,1,'422 · quantity',0,{tra:true,m:m.do}],[3,2,'Repeat and check',1,{mk:'a',m:m.luc}]]), 7);

them('pv', 'Buổi phỏng vấn', [
  '“Em vừa viết chức năng nhận phiếu, làm sao biết chương trình bắt đúng lỗi số lượng?”',
  '{1}Em gửi số nguyên trước, rồi chỉ đổi ô số lượng thành chữ như trong ví dụ.',
  'Em kiểm cả phản hồi báo dữ liệu sai lẫn {a}tên ô được chỉ ra, rồi giữ lại phép thử đó.',
  '{2}Nếu em chỉ bảo đã thấy lỗi thì người hỏi vẫn chưa biết lỗi nằm ở đâu.'],
  '“How would you test a parts request?”', pvH('clipboard','Check 422 and the field','“I saw an error”'), 8);

them('bt', 'Tự soạn hai phiếu', [
  'Bạn thử vẽ hai tờ phiếu cùng đặt một món phụ tùng, chỉ khác cách ghi số lượng nhé.',
  'Dưới mỗi tờ, ghi xem yêu cầu có đến được bước lưu hay dừng lại trước đó.',
  'Rồi nhờ một bạn khác nhìn riêng lời báo lỗi bạn viết và khoanh ô cần sửa.',
  'Nếu người đọc khoanh nhầm, mình vừa tìm được chỗ cần viết rõ hơn.'],
  'Design a test before writing the API', viec('Change just one field',['Draw two parts slips','Predict which one reaches storage','Can a friend find the bad field?'],'coder/viet'), 8);

them('tom', 'Gấp phiếu lại', [
  '{1}Tờ phiếu quay lại mãi nhắc mình kiểm tra dữ liệu ngay khi nhận.',
  '{2}Dùng chung một mẫu để kiểm và viết tài liệu giúp người gửi biết từng ô cần gì.',
  '{3}Khi có lượt phải chờ, mình xem việc khác có được làm tiếp không.',
  '{4}Còn khi học, mình giữ một dự án và thêm phép thử sau mỗi lần sửa.',
  'Muốn thử trên máy của mình, ta cài FastAPI và chạy máy chủ đầu tiên thế nào nhỉ?'],
  'Keep the slip that used to come back', tom4([['shield','Validate','Before saving',m.luc,m.nenLuc],['book','Docs','Same model',m.lam,m.nenLam],['clock','Waits','Let others run',m.cam,m.nenCam],['check','One project','Test each change',m.nau,m.nenCam]],'coder/mung','Next: install').replaceAll('font-size="38"','font-size="44"'), 8);
