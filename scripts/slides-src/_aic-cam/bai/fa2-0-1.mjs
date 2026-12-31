import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 0.1 — Hộp đồ nghề và yêu cầu xoá không xoá gì. Số lấy từ: goc/fa-0-1.vi.txt.
export const meta={so:'0.1',slug:'00-01-cai-dat',web:'fa-0-1-cai-dat',ten:'0.1 — Cài đặt FastAPI và chạy server đầu tiên',en:'0.1 — Installing FastAPI and running your first server',icon:'🧰',moc:'Tra Đơn',sau:'0.2 · Cấu trúc dự án',chuong:CH[0],
  bar:[['wrench','Tools'],['folder','Setup'],['server','Server'],['search','Bare app'],['code','FastAPI'],['calculator','Price'],['shield','Local only'],['flag','Lab']],
  hoi:['Báo thành công thì đơn đã bị xoá chưa?','Bản viết tay chỉ tra mã.','Kiểm tra cả cách gọi lẫn đường dẫn.'],lienKet:[['API Design','cuongthai.com/courses/api-design','sai']]};
const bare=sodo(), output=sodo(), setup=sodo(), access=sodo();
const line=(x,y,t,col=m.xam,c=54)=>T(x,y,t,{m:col,c,giua:true});
const tray=(x,col,icons,title)=>hop(x,330,715,430,{n:m.nen,v:col,day:9})+hop(x+202,245,310,85,{v:col,day:12})+icons.map((ic,i)=>bt(ic,x+190+i*335,540,188,col)).join('')+line(x+357,865,title,col);

them('on', 'Chiếc cờ lê mất tích', [
  'Anh thợ ở trạm xe đạp nhấc hộp đồ nghề lên. Bên dưới là chiếc cờ lê mình tìm từ lúc mở cửa.',
  'Mình đã lục cả hộp, trừ đúng chỗ đặt hộp.',
  'Lát nữa bạn sẽ thấy máy tính cũng có thể tìm nhầm chỗ ngay khi chúng ta mới cài xong đồ nghề.',
  'Mình cùng cài FastAPI, chạy máy chủ đầu tiên và thử xem máy có trả lời đúng việc được nhờ không nhé.'],
  bia('Under the\ntoolbox','Install FastAPI and start a server',bt('wrench',1440,350,240,m.cam)+nv('buddy/lo',1440,940,420)));

them('hop', 'Mỗi việc một ngăn', [
  'Trạm đang chờ phụ tùng từ hãng giao hàng giả định Sao Mai Express.',
  'Mình muốn tự tra xem đơn đã tới đâu, nên rủ bạn làm dịch vụ Tra Đơn bằng Python.',
  'Hộp đồ nghề có hai ngăn. {1}Một bên có dụng cụ nhận và trả lời qua mạng, {2}bên kia có dụng cụ tra đơn.',
  'Bên đầu là máy chủ, còn bên quyết định {a}trả thông tin gì là ứng dụng.'],
  'The server listens and the app looks things up', b(1,tray(155,m.lam,['server','send'],'Server · HTTP'))+b(2,md('a',tray(1050,m.luc,['search','package'],'App · parcel data'))), 1);

them('cai', 'Lấy đúng bộ dụng cụ', [
  'Để có đúng bộ đồ nghề, bạn lấy bản nén của dự án Tra Đơn trên hình rồi giải nén.',
  'Mở cửa sổ lệnh trong {1}thư mục dự án, nơi mình sẽ gõ lệnh cho máy làm việc.',
  'Bạn cần có sẵn công cụ quản lý môi trường tên là uv.',
  '{2}Chạy dòng dưới tên thư mục để công cụ ấy lấy {a}Python, FastAPI và những gói còn lại theo phiên bản của dự án.'],
  'Install the versions used by the project', bt('package',250,335,170,m.nau)+line(985,340,'fastapi-tra-don-v1.zip',m.nau,68)+b(1,setup.nut('f',435,665,'tra-don',{loai:'box',ic:'folder',w:570,h:275,m:m.lam,c:60})+b(2,line(480,885,'uv sync',m.nau,62)))+b(2,setup.nut('p',1440,665,'Python 3.14',{p:'FastAPI + packages',m:m.luc,w:665,h:285,c:60,cp:48,mk:'a'})+setup.day('f','p')), 2);

them('hai', 'Hai cửa sổ cùng thư mục', [
  'Trong bộ này có sẵn chương trình đọc dữ liệu và chương trình gửi câu hỏi, mình để nguyên cả hai.',
  '{1}Dòng trên hình chuẩn bị riêng một thư mục sạch cho ví dụ viết tay rồi chỉ bạn cách đi vào đó.',
  'Bạn mở thêm một cửa sổ lệnh và cho {a}cả hai cùng vào thư mục vừa tạo.',
  '{2}Bên trái giữ máy chủ chạy, bên phải dùng để hỏi, khỏi phải tắt máy chủ mỗi lần cần gõ.'],
  'Use two terminals in the same example folder', bt('folder',230,345,160,m.cam)+b(1,line(1050,345,'uv run fresh.py 0-1-bare',m.nau,64)+md('a',line(960,550,'lessons/0-1-bare',m.lam,64)))+b(2,o2(125,680,770,230,'Terminal A','Keep server running',m.lam,{cp:46})+o2(1025,680,770,230,'Terminal B','Send requests',m.luc,{cp:46})), 2);

them('tay', 'Ai nhấc máy', [
  'Bên trái, chương trình đứng nghe yêu cầu tên là {a}Uvicorn.',
  'Nó nghe ở một cổng, tức con số giúp chương trình gửi biết cần gặp ai trên máy này.',
  '{1}Hàm viết tay nhận thông tin yêu cầu, một hàm để nhận thêm dữ liệu và một hàm để gửi câu trả lời.',
  'Đấy là thoả thuận ASGI mình gặp ở phần trước, giờ bạn nhìn thấy ngay {2}ba đầu vào của hàm.'],
  'Uvicorn passes the request to your app', bare.nut('u',390,390,'Uvicorn',{loai:'app',w:500,h:250,c:62,mk:'a'})+b(1,bare.nut('a',1510,390,'bare.py',{loai:'worker',w:480,h:250,c:62})+bare.day('u','a',{t:'ASGI',c:50}))+b(2,term(115,610,1690,275,'bare.py',m.nau,['async def app(«v:scope, receive, send»):'],{c:58})), 3);

them('chay', 'Lần đầu tra thử', [
  'Khi đã có đủ hàm mẫu trong thư mục viết tay, bạn chạy dòng đầu bên trái rồi cứ để yên.',
  '{1}Sang bên phải, nhờ chương trình gửi thử hỏi về đơn phụ tùng trên hình.',
  '{2}Máy báo thành công và trong câu trả lời có dòng ghi {a}đã giao.',
  'Mình mừng hụt, vì đây là dữ liệu giả để học, trạm nào đã nhận gói gì đâu.'],
  'Start the server before asking a question', banner(240,180,'server','A · uv run uvicorn bare:app --port 8000',m.lam,{c:55})+b(1,term(100,500,1720,425,'B · request',m.luc,['$ uv run ask.py /parcels/SM-2001',{b:2,s:'«x:200 OK»'},{b:2,s:'…'},{b:2,s:'  "status": «x#a:"delivered"»,'}],{c:49})), 3);

them('doan1', 'Bấm nhầm việc', [
  'Người gửi có thể nói rõ muốn xem hay muốn xoá, cách nói mình muốn làm gì ấy gọi là phương thức.',
  'Vẫn mã đơn vừa tra, bạn thử đoán bản viết tay sẽ làm gì khi được nhờ xoá?',
  'Xoá thật, từ chối, hay báo thành công rồi trả lại đơn?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Máy trả lại đơn vì hàm chỉ tra theo mã, chưa hề kiểm người gửi nhờ việc gì.'],
  'What if the caller asks to delete the parcel?', cau3(hoiH('trash-2'),455,['Delete the parcel','Reject the request','Return the parcel with 200'],2,'builder/nghi'), 4);

them('sai', 'Đúng mã sai ngăn', [
  'Nhìn hai dòng trên nhé, một người đòi xoá đơn, người kia hỏi hoá đơn.',
  'Bạn che hết phần bên trái đi, {1}chỉ để lại mã cuối cùng, giống như lấy dụng cụ theo số mà chẳng nhìn tên ngăn.',
  'Hàm viết tay làm đúng như vậy nên {2}cả hai đều nhận thông tin đơn hàng và {a}dấu hiệu thành công.',
  'Chưa có đơn nào bị xoá cả.'],
  'The bare app looks only at the last segment', line(530,335,'DELETE /parcels/',m.do,56)+line(530,555,'GET /invoices/',m.nau,56)+b(1,o2(890,245,455,180,'SM-2001','',m.lam)+o2(890,465,455,180,'SM-2001','',m.lam))+b(2,md('a',line(1580,335,'200 OK',m.do,60))+line(1580,555,'200 OK',m.do,60)+banner(735,170,'package','Same parcel returned twice',m.nau)), 4);

them('doi', 'Đổi bộ đồ nghề', [
  'Mình đổi sang bản dùng FastAPI để xem khai báo thêm tên ngăn và việc cần làm có ích gì.',
  '{1}Bạn dừng máy chủ cũ bằng tổ hợp phím trên hình rồi trở lại thư mục dự án.',
  'Từ đó, {2}tạo ví dụ mới và đưa cả hai cửa sổ vào thư mục mới theo chỉ dẫn.',
  'Nhờ để riêng như vậy mình vẫn còn nguyên bản viết tay để lát nữa so sánh.'],
  'Stop the old server before switching examples', bt('folder',345,430,210,m.nau)+line(345,630,'0-1-bare')+b(1,mt(550,430,1300,430,'Ctrl+C',m.do,{c:60,dy:-70}))+b(2,bt('folder',1530,430,210,m.luc)+line(1530,630,'0-1-fastapi')+line(960,855,'uv run fresh.py 0-1-fastapi',m.lam,64)), 5);

them('route', 'Ghép việc với địa chỉ', [
  'Trong tệp chính của ví dụ mới, sau khi tạo ứng dụng, mình ghi ngay trên hàm rằng đây là chỗ {a}xem đơn.',
  'Phần nằm trong ngoặc nhọn dành cho mã đơn thay đổi theo từng yêu cầu.',
  '{1}Khi cách gọi và đường dẫn cùng khớp, FastAPI đưa mã đó vào hàm bên dưới.',
  'Bộ gồm phương thức, đường dẫn và hàm trả lời như vậy được gọi là {2}một đường xử lý.'],
  'Match both the method and the path', term(110,245,1700,350,'main.py',m.lam,['«v#a:@app.get»("/parcels/{code}")',{b:1,s:'def one_parcel(«x:code»: str):'},'    …'],{c:60})+b(1,line(960,705,'GET /parcels/SM-2001',m.luc,60))+b(2,line(960,875,'Route = method + path + handler',m.nau,54)), 5);

them('loi', 'Đường hay phương thức', [
  'Lệnh trên hình cho máy chủ tự chạy lại khi lưu tệp, còn mình hỏi từ bên phải.',
  'Lần này, {1}yêu cầu xoá đến đúng đường tra đơn nhưng bị từ chối vì ở đây chỉ cho xem.',
  'Máy còn nói rõ {a}phương thức nào được phép dùng.',
  '{2}Còn người hỏi hoá đơn nhận câu trả lời không tìm thấy, vì chẳng có đường nào nhận việc ấy.',
  'Nghe hai lời từ chối khác nhau, người gọi biết nên sửa cách hỏi hay xem lại địa chỉ.'],
  'A wrong method differs from a missing path', line(960,267,'uv run fastapi dev',m.lam,58)+tt([['Caller','user'],['FastAPI','server']],[[1,2,'DELETE /parcels/SM-2001'],[2,1,'405 · allow: GET',1,{m:m.do,tra:true,mk:'a'}],[1,2,'GET /invoices/SM-2001',2],[2,1,'404 Not Found',2,{m:m.nau,tra:true}]],{y:340,cao:620}), 5);

them('gia', 'Khi cân nặng là chữ', [
  'Trạm còn muốn hỏi giá gửi phụ tùng, nên trong ví dụ có thêm một hàm nhận cân nặng.',
  'Bạn nhìn chỗ khai báo {a}số có phần thập phân ngay sau tên đầu vào nhé.',
  '{1}Gửi hai ký rưỡi theo cách viết trên hình thì FastAPI đổi được thành số cho hàm tính giá.',
  '{2}Còn nếu mình chỉ ghi là nặng thì máy báo dữ liệu không hợp lệ, dù người khiêng rất đồng ý với mình.'],
  'The price function expects a number', term(105,225,1710,260,'main.py',m.lam,['@app.get("/price")','def price(weight_kg: «v#a:float»):'],{c:50})+b(1,term(105,525,1710,410,'Terminal B',m.luc,['$ uv run ask.py /price weight_kg==2.5','«x:200 OK»',{b:2,s:'$ uv run ask.py /price weight_kg==heavy'},{b:2,s:'«d:422 Unprocessable Content»'}],{c:49})), 6);

them('tinh', 'Nửa ký đi đâu', [
  'Hai ký rưỡi gửi về vẫn là hai ký rưỡi, vậy tại sao tiền cước chỉ tính thêm hai ký?',
  '{1}Hàm mẫu lấy phần nguyên của cân nặng, nên còn hai để tính tiền.',
  '{2}Mỗi ký tính thêm ba nghìn, nhân hai là sáu nghìn, cộng với mười lăm nghìn ban đầu thành {a}hai mươi mốt nghìn.',
  'Đây là cách tính của ứng dụng mẫu, bạn đổi quy tắc thì phải sửa hàm tính giá.'],
  'This pricing rule drops the fraction', line(960,275,'2.5 kg',m.lam,68)+b(1,line(960,435,'int(2.5) = 2',m.nau,62))+b(2,phan(190,550,1540,165,[['15,000',15000,m.lam],['3,000 × 2',6000,m.luc]])+md('a',line(960,865,'15,000 + 6,000 = 21,000',m.luc,64))), 6);

them('doan2', 'Ngăn nào riêng tư', [
  'Trong đơn còn một ô ghi chú dành riêng cho nhân viên, và hàm tra đang trả cả đơn.',
  'Theo bạn, FastAPI tự giấu vì nhận ra tên ô, xoá ô khi trống, hay vẫn gửi cả ô ấy?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Ô ghi chú vẫn đi theo, dù trong đơn mẫu chưa viết gì.',
  'Biết người ta hỏi đúng ngăn đâu có nghĩa là biết dụng cụ nào chỉ thợ mới được cầm.'],
  'What happens to the staff note in this reply?', cau3(hoiH('lock'),455,['Hide it by name','Drop it when empty','Return the field too'],2,'researcher/nghi'), 6);

them('noi', 'Gọi thử không cần cổng', [
  'Muốn biết chính xác ứng dụng gửi gì, mình có thể thử ngay trong chương trình.',
  '{1}Đoạn thử trong bài đưa thông tin hỏi giá cùng hai hàm nhận và gửi thẳng cho ứng dụng theo thoả thuận ASGI.',
  '{2}Mình thấy phần mở đầu báo thành công, rồi đến phần nội dung có cân nặng và tiền cước.',
  'Lần này {a}không cần mở cổng, vì chính đoạn thử đã làm phần việc giao câu hỏi.'],
  'You can call the app without opening a port', tt([['Test','check'],['App','code']],[[1,2,'Scope, receive, send',1],[2,1,'Start · 200',2,{tra:true}],[2,1,'Body · 2.5 kg · 21000',2,{tra:true}],['ghi',1,'No port',2,{mk:'a'}]]), 6);

them('trang', 'Thử thật trong tài liệu', [
  'Còn nếu muốn thử qua trình duyệt, mình giữ máy chủ chạy và mở trang tài liệu trên hình.',
  '{1}Bạn sẽ thấy cả đường tra đơn lẫn đường tính giá vì FastAPI đã tạo bản mô tả cho cả hai.',
  'Bạn {a}bật chế độ thử rồi bấm nút thực thi mới gửi yêu cầu thật nhé.',
  '{2}Nếu mất mạng mà trang trắng trơn, mình vẫn thử bằng cửa sổ thứ hai trước khi kết luận máy chủ hỏng.'],
  'The docs page sends real requests', line(960,295,'/docs',m.lam,72)+b(1,o2(125,405,790,220,'GET /parcels/{code}','',m.lam,{c:56})+o2(1000,405,790,220,'GET /price','',m.luc,{c:56})+md('a',line(960,725,'Try it out → Execute',m.luc,58)))+b(2,line(960,895,'Blank page? Check the API separately',m.nau)), 7);

them('ten', 'Dụng cụ che mất hộp', [
  'Bạn nhớ chiếc cờ lê lúc mở cửa chứ? Có khi cài xong thư viện mà máy vẫn chẳng tìm ra.',
  'Bạn thử xem tệp tự viết có {a}trùng tên với thư viện muốn dùng không.',
  'Khi tìm trong thư mục của bạn trước, {1}Python gặp chính tệp ấy rồi quay lại đọc nó.',
  '{2}Đổi tên tệp của mình đi, chứ cài thêm một lần nữa vẫn để cái hộp ngay trên chiếc cờ lê.'],
  'A local file can hide the installed library', truc(250,595,1370,[[.1,'Project folder'],[.9,'Installed library']],{c:46})+md('a',line(387,370,'fastapi.py',m.do,62))+line(1483,370,'fastapi',m.lam,62)+b(1,tron('x',387,510,54,m.do))+b(2,banner(760,165,'file-text','Rename the local file',m.luc)), 7);

them('kexau', 'Bàn bên cũng mở được', [
  'Bạn ngồi ở quán cà phê, máy tính mở được tài liệu mà điện thoại lại không vào được.',
  'Đó là vì chế độ lập trình mặc định chỉ nghe trên {a}chính máy của bạn.',
  '{1}Nếu mở rộng cho cả mạng, người bàn bên có thể thấy danh sách đường và thử gọi khi ứng dụng chưa hỏi mật khẩu.',
  '{2}Mình giữ mặc định, chỉ thử điện thoại ở mạng tin cậy rồi tắt ngay khi xong.'],
  'Keep development access on your own computer', md('a',line(960,295,'Development · local only',m.luc,64))+access.nut('pc',960,530,'Laptop',{loai:'web',m:m.luc,c:52,w:360,h:235})+b(1,access.nut('p',300,530,'Phone',{loai:'phone',c:50,w:340,h:235})+access.nut('u',1620,530,'Others',{loai:'user',m:m.do,c:50,w:340,h:235})+access.day('p','pc',{t:'If shared',m:m.do,c:46})+access.day('u','pc',{t:'If shared',m:m.do,c:46}))+b(2,banner(765,160,'lock','Trusted network only for phone tests',m.lam)), 7);

them('cty', 'Ai kiểm đầu ra', [
  'Quay về hãng giao hàng, nhóm phụ trách Tra Đơn cần thống nhất khách được xem những ô nào.',
  'Trong buổi xem lại mã, mình sẽ nhờ người viết mở {1}câu trả lời thật để cả nhóm cùng xem.',
  'Nếu còn {a}ô ghi chú nội bộ, dù trống, mình vẫn đề nghị giới hạn phần trả về trước khi cho khách dùng.',
  '{2}Việc ai được xem đơn nào cũng cần quy định riêng.'],
  'Review what leaves the parcel service', output.nut('p',365,495,'Parcel',{loai:'app',w:470,h:260,c:65})+b(1,output.nut('s',1400,330,'status',{p:'delivered',m:m.luc,w:680,h:200,c:56,cp:48})+output.nut('n',1400,650,'internal_note',{p:'Staff only',m:m.do,w:680,h:200,c:56,cp:48,mk:'a'})+output.day('p','s')+output.day('p','n'))+b(2,line(960,850,'Also check who may see this parcel',m.nau)), 7);

them('pv', 'Phỏng vấn tại trạm', [
  '“Cài FastAPI rồi, em còn cần máy chủ làm gì?”',
  '{1}Khi có người hỏi qua mạng, em vẫn cần máy chủ nghe ở cổng và chuyển yêu cầu cho {a}ứng dụng.',
  'Ứng dụng chọn hàm phù hợp, rồi máy chủ gửi kết quả về cho người hỏi.',
  '{2}Nếu em nói cứ gọi thử được trong chương trình là điện thoại cũng gọi được thì em đã bỏ quên đoạn đường qua mạng.'],
  '“Does FastAPI replace the server?”', pvH('server','Server listens, app decides','“Local test proves access”'), 8);

them('bt', 'Ba việc tại bàn thử', [
  'Đến lượt bạn, mình dành ba mươi lăm phút cho bàn thử này nhé.',
  'Trước hết sửa bản viết tay rồi thử lại hai yêu cầu sai, xem máy đã phân biệt được hai lỗi chưa.',
  'Sau đó thêm cách đếm đơn đang chờ ở mỗi bưu cục, nhớ thử cả một nơi không có trong danh sách.',
  'Cuối cùng bạn đếm riêng dòng lo chuyện giao hàng và dòng lo giao tiếp trong từng bản.'],
  'Try both versions on the same requests', viec('35 minutes · compare the results',['Retry the wrong method and path','Count waiting parcels by depot','Count parcel lines and HTTP lines'],'coder/viet'), 8);

them('tom', 'Cất hộp đồ nghề', [
  '{1}Mình cài đúng bộ đồ nghề của dự án rồi mở hai cửa sổ để vừa chạy vừa hỏi.',
  '{2}Máy chủ nghe ở cổng, còn ứng dụng quyết định câu trả lời.',
  '{3}FastAPI chọn hàm và kiểm kiểu theo những gì mình khai.',
  '{4}Riêng chuyện giấu ghi chú của nhân viên thì mình vẫn phải lo.',
  'Hộp đồ nghề đầy rồi, mình cất mỗi thứ ở đâu để sửa một chỗ khỏi phải lục tung cả hộp?'],
  'Which work belongs to the app?', tom4([['wrench','Setup','Two terminals',m.cam,m.nenCam],['server','Server','Listen on a port',m.lam,m.nenLam],['code','FastAPI','Routes and types',m.luc,m.nenLuc],['lock','Our job','Protect notes',m.do,m.nenDo]],'coder/mung','Next: folders').replaceAll('font-size="38"','font-size="44"'), 8);
