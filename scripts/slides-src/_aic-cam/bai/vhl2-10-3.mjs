import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 10.3 — Máy đọc hạn trên hộp sữa. Số lấy từ: goc/vhl-10-3.vi.txt, ví dụ chín giờ đến trưa và lab hai phòng.
export const meta={so:'10.3',slug:'10-03-nang-cap-runtime',web:'vhl-10-3-nang-cap-runtime',ten:'Nâng cấp runtime, ảnh nền và thư viện mà không gặp bất ngờ',en:'Upgrading runtimes, base images and dependencies without surprises',icon:'🥛',moc:'Kiểm tương thích',sau:'10.4 · Cửa sổ bảo trì và báo cho người dùng',chuong:CH[10],
 bar:[['scan-line','Labels'],['layers','Layers'],['search','Compare'],['file-check','Contract'],['cpu','Native code'],['timer','Late failures'],['shield-check','Release'],['flag','Your turn']],lienKet:[['Kiểm thử','cuongthai.com/courses/testing','lab']],
 hoi:['Bản dựng qua rồi, sao báo cáo vẫn hỏng?','Có thành phần chỉ nạp khi xuất báo cáo.','Thử đúng thao tác trên ảnh cuối và loại máy đích.']};
const print=(x,y,t,color=m.xam,c=54)=>T(x,y,t,{c,m:color,giua:true});
const carton=(x,tag,value,color)=>'<path d="M'+(x-210)+' 425 l90 -135 h240 l90 135 v440 h-420 z" fill="#fffaf2" stroke="'+color+'" stroke-width="9" stroke-linejoin="round"/><path d="M'+(x-210)+' 425 h420 M'+(x-120)+' 281 h240" stroke="'+color+'" stroke-width="15"/>'+bt('milk',x,520,135,color)+print(x,665,tag,color,56)+print(x,775,value,m.xam,64);

them('on', 'Chờ đến trưa', [
  'Bạn trực vừa thay chương trình tạo báo cáo của LabFlow lúc chín giờ. Máy trả lời đều nên bạn ấy yên tâm đi học.',
  'Đến trưa, sinh viên đầu tiên bấm xuất báo cáo thì chương trình thoát luôn.',
  'Bạn sinh viên mở lại trang đặt phòng thì thấy số ghế trống cũng biến mất.',
  'Mình cùng lần ngược hai dấu vết ấy để tìm cách thử bản nâng cấp trước khi giao cho cả trường nhé.'],
  bia('It worked\nat nine', 'What did the first export touch?',bt('file-x',1450,365,230,m.do)+nv('coder/ngac',1450,945,410)));

them('sua', 'Dòng chữ trên hộp', [
  'Ở căng tin trường, bạn thử đặt hộp sữa trước máy đọc hạn dùng nhé.',
  '{1}Hộp cũ ghi hạn dùng ở dòng máy vẫn tìm, còn hộp mới in cùng ngày ấy dưới một nhãn khác.',
  '{2}Bạn nhìn qua là hiểu, nhưng máy cứ báo {a}không tìm thấy hạn dùng.',
  'Xoay hộp thêm một vòng cho máy đọc lại cũng được, mình từng làm thế cho đỡ ngượng.'],
  'The date stayed put. The label changed.',carton(390,'Use by','Friday',m.lam)+bt('scan-line',960,435,220,m.nau)+b(1,carton(1530,'Expires','Friday',TIM))+b(2,md('a',print(960,670,'No “Use by”',m.do,60))+print(960,765,'label found',m.do)), 1);

them('lop', 'Thay những gì', [
  'Trước khi trách hộp sữa, bạn xem cả máy đọc lẫn bộ phận gắn thêm để nhận ra chữ.',
  '{1}Ở ứng dụng, thứ thực thi chương trình gọi là {a}môi trường chạy, chẳng hạn như Node.',
  '{2}Nó giống bộ phận điều khiển máy đọc, nhận chỉ dẫn rồi làm theo.',
  '{3}Thân máy cung cấp những thứ bộ điều khiển cần, giống lớp chứa công cụ và thư viện hệ điều hành.',
  'Lớp này gọi là ảnh nền.'],
  'The runtime and the base image work together',print(960,280,'App code')+b(1,md('a',o2(480,385,960,170,'Node · Runtime','',m.lam,{c:64})))+b(2,bt('cpu',320,470,175,m.lam)+ten(960,325,960,370))+b(3,o2(200,605,1520,250,'Base image','System tools and libraries',m.nau,{c:66,cp:54})), 2);

them('goi', 'Đầu đọc thay rời', [
  'Khi cần nhận ra chữ trên hộp, bộ điều khiển mới gọi đến đầu đọc gắn thêm.',
  '{1}Ứng dụng cũng gọi đến những phần viết sẵn như thế, gọi chung là {a}thư viện phụ thuộc.',
  '{2}Chẳng hạn một thư viện nhận thông tin phòng rồi trả về dữ liệu để trang đặt phòng hiển thị.',
  'Nếu nó đổi nhãn, trang vẫn tìm theo nhãn cũ như chiếc máy ở căng tin.'],
  'A library can change what the caller sees',tt([['Page','monitor',m.lam],['Library','package',TIM]],[[1,2,'Format room details',1,{mk:'a'}],[2,1,'Return labelled fields',2,{tra:true}],['ghi',1,'Read the old label',2,{m:m.nau}]],{c:54}), 2);

them('goc', 'Giữ hộp đã đọc được', [
  'Muốn biết bộ phận nào gây lỗi, mình giữ một hộp đã đọc đúng để thử đi thử lại.',
  '{1}Với LabFlow, mình lưu kết quả xuất báo cáo cùng phiên bản môi trường chạy và loại máy đã dựng.',
  '{2}Để nhận đúng ảnh cũ, đội lưu dấu nhận diện tính từ nội dung ảnh, gọi là {a}mã băm.',
  'Mình giữ cả tệp khoá ghi các phiên bản thư viện đã chọn.'],
  'Keep the build that passed and its output',(()=>{const S=sodo();return S.nut('i',420,465,'Known input',{ic:'scan-line',w:540,h:330,c:56,m:m.lam})+b(1,S.nut('o',1490,465,'Expected file',{ic:'file-check',w:540,h:330,c:56,m:m.luc})+S.day('i','o',{t:'Export',m:m.luc,c:54,dy:-75}))})()+b(2,banner(745,160,'package','Runtime · Platform · Digest · Lockfile',TIM,{mk:'a',c:58})), 3);

them('doi', 'Thay từng món', [
  'Giờ mình thay từng món, lần nào cũng đưa đúng hộp ấy qua máy.',
  '{1}Dòng đầu là bản cũ vẫn xuất được báo cáo với ảnh nền A.',
  '{2}Mình chỉ đổi môi trường chạy, giữ nguyên ảnh A thì vẫn xuất được.',
  '{3}Đến khi đổi sang ảnh B mới thấy lỗi, nên mình giữ dòng ấy để so với {4}lần dựng lại đã qua.',
  'Nếu môi trường mới buộc phải đi cùng ảnh mới, mình ghi rõ đã thử {a}cả cặp và tách thư viện ra thử sau.'],
  'Keep the failed export in the comparison',bang2(['Runtime','Base','Export'],[['Old','A','Pass',m.nau],['Next','A','Pass',m.luc],['Next','B','Fail',m.do],['Next','C · rebuilt','Pass',m.lam]],{tu:1,c:54,cao:575,chia:[.32,.36,.32]}).replaceAll('font-size="40"','font-size="46"')+b(4,md('a',print(960,875,'Record any required pair',m.nau))), 3);

them('doc', 'Đọc như người dùng máy', [
  'Trước khi thay thư viện, mình tìm trong ghi chú từng bản ở giữa xem những hàm mình đang gọi có gì đổi khác.',
  '{1}Có hàm nào bị bỏ, có mặc định nào thay đổi, hay cảnh báo nào giờ thành lỗi không?',
  '{2}Nếu cách gọi vốn hợp lệ giờ hỏng hoặc cho kết quả khác, đó là thay đổi {a}phá vỡ tương thích.',
  'Mình tìm nơi từng phát cảnh báo để thử lại chính chỗ đó.'],
  'A warning can become an error',(()=>{const S=sodo();return S.nut('c',345,550,'Same call',{ic:'send',w:430,h:285,c:58})+b(1,S.nut('w',1470,380,'Warning',{ic:'triangle-alert',m:m.nau,w:550,h:245,c:58})+S.day('c','w',{t:'Old',dy:-91,c:52}))+b(2,S.nut('e',1470,770,'Error',{ic:'x',m:m.do,w:550,h:245,c:58,mk:'a'})+S.day('c','e',{t:'New',dy:90,c:52,m:m.do}))})(), 3);

them('doan1', 'Bảy ghế đi đâu', [
  'Thử hai thư viện giả định với phòng còn bảy chỗ, cả hai đều trả đúng con số ấy nhưng bản sau đổi tên trường.',
  'Bạn sẽ kiểm tra tiến trình, tìm số bảy trong nhật ký hay kiểm xem trường số ghế có giá trị đúng bằng bảy?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn cách cuối, vì số bảy vẫn có thể xuất hiện trong nhật ký dưới nhãn mà trang không biết đọc.',
  'Máy vẫn chạy ngon lành mà trang lại chẳng tìm thấy số ghế đấy.'],
  'Which check catches a renamed field?',cau3(hoiH('scan-text'),460,['Check the process','Look for 7 in the logs','Check that seats equals 7'],2,'tutor/nghi'), 4);

them('nhan', 'Đọc đúng nhãn', [
  'Trên hình, bên trái là nhãn cũ trang đặt phòng vẫn đọc, bên phải là nhãn mới chứa cùng con số.',
  '{1}Thoả thuận về tên trường và giá trị mà bên gọi trông đợi được gọi là {a}hợp đồng.',
  '{2}Bài thử so toàn bộ kết quả, kể cả tên phòng, với điều đã hứa.',
  'Ở đây thư viện do mình đặt ra để thử, đừng vội gửi thư báo lỗi cho đội làm Node nhé.'],
  'The caller looks for seats and finds no field',carton(375,'seats','7',m.lam)+carton(1545,'available','7',TIM)+b(1,md('a',print(960,385,'Contract',m.lam,64))+print(960,500,'room + seats'))+b(2,bt('x',960,665,145,m.do)+print(960,820,'Wrong field',m.do)), 4);

them('lab', 'Hai phòng cùng trượt', [
  'Mình thử đọc dữ liệu của cả phòng đã kín chỗ lẫn phòng còn bảy ghế.',
  '{1}Trong lab, bản cũ qua cả hai, {2}còn bản mới trượt cả hai vì cùng đổi nhãn.',
  '{3}Mình lấy số ghế dưới nhãn mới rồi trả về dưới nhãn cũ, thế là {a}cả hai phép kiểm đều qua.',
  'Đoạn ấy chỉ đổi nhãn, chẳng kê thêm chiếc ghế nào vào phòng.'],
  'An adapter restores both test cases',cdung([['Old',2,m.lam],['New',0,m.do],['Adapted',2,m.luc,'a']],{tu:1,y:810,h:395,cn:68,c:56,max:2})+print(960,270,'Lab · Tests passed out of 2'), 4);

them('khong', 'Phòng đã kín', [
  'Tại sao mình cứ giữ phòng hết chỗ trong bài thử dù đã có một phòng còn ghế?',
  '{1}Khi trang báo số ghế còn lại là con số không, mình biết {a}phòng đã đầy.',
  '{2}Còn nếu thiếu hẳn con số ấy thì mình chưa biết trong phòng còn bao nhiêu chỗ.',
  'Nếu xử lý cả hai như nhau, mình có thể khiến sinh viên đi tìm chiếc ghế không có thật.'],
  'Zero seats and missing data mean different things',print(960,265,'What can the page tell a student?')+b(1,bt('users',510,510,205,m.lam)+print(510,710,'0 seats left',m.lam,60)+md('a',print(510,835,'Full',m.do,76)))+b(2,bt('search',1400,510,200,m.nau)+print(1400,710,'Missing field',m.nau,60)+print(1400,835,'Unknown',m.nau,76)), 4);

them('doan2', 'Chín giờ đến trưa', [
  'Còn chuyện báo cáo, máy bắt đầu trả lời kiểm tra lúc chín giờ, đến mười hai giờ mới có người bấm xuất.',
  'Mười hai trừ chín là ba giờ, vậy đã chứng minh xuất được, mới biết máy trả lời, hay chắc chắn ảnh nền hỏng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình mới biết máy trả lời, vì trong ba giờ ấy chưa ai gọi phần tạo báo cáo.',
  'Đầu đọc chưa gặp hộp sữa nào cả.'],
  'What did three hours of green checks prove?',cau3(hoiH('clock'),460,['Exports work','The worker responds','The base image is broken'],1,'builder/ngac'), 5);

them('nap', 'Lần đầu nạp', [
  'Cứ mỗi lần được hỏi còn chạy không, máy chỉ cần trả một dòng chữ là xong.',
  '{1}Đến trưa có người cần tệp, ứng dụng mới nạp bộ phận đã được biên dịch cho máy chạy.',
  'Bộ phận ấy gọi là {a}mô đun native.',
  '{2}Nếu nó không khớp với máy, người đầu tiên phát hiện ra lại là sinh viên đang chờ lấy báo cáo.'],
  'The first export loads the native module',tt([['Student','user',m.nau],['Worker','server',m.lam],['Module','cpu',TIM]],[['ghi',2,'09:00 · Ready',0],[1,2,'12:00 · Export',1],[2,3,'Load native code',1,{mk:'a'}],[3,2,'Load failed',2,{m:m.do,tra:true}],[2,1,'No report',2,{rot:true,m:m.do}]]), 5);

them('khop', 'Cùng đầu đọc khác thân máy', [
  'Đầu đọc lắp vừa thân máy này chưa chắc gắn được vào thân máy khác.',
  '{1}Mã đã biên dịch có thể cần đúng loại bộ xử lý và đúng cách giao tiếp với môi trường chạy.',
  '{2}Nó còn trông vào những hàm cơ bản của hệ thống do {a}thư viện C cung cấp.',
  'Nếu ảnh cuối thiếu phần nó cần, dựng thành công rồi vẫn có thể lỗi khi nạp.'],
  'Compiled code has to fit the target machine',print(960,265,'Native module',TIM,64)+bt('cpu',960,455,200,TIM)+b(1,ten(820,475,420,690)+ten(1100,475,1500,690)+print(360,800,'CPU type',m.lam,60)+print(1560,800,'Runtime API',m.lam,60))+b(2,ten(960,605,960,710,{m:m.luc})+md('a',print(960,800,'C library',m.luc,60))), 5);

them('anh', 'Thử đúng nơi', [
  'Bên trái là glibc, một thư viện C có trong nhiều ảnh.',
  'Bên phải là Alpine, một bản Linux thường dùng thư viện C tên musl.',
  '{1}Khi mang tệp đã biên dịch sang bên kia, có thể bạn không tìm thấy bộ nạp mà nó cần.',
  '{2}Mình dựng lại cho đúng nơi chạy. Trên từng loại máy đích, mình dùng {a}ảnh cuối xuất thử tệp nhỏ bằng dữ liệu giả.',
  'Mở tệp ra so với mẫu mới biết người dùng nhận được gì.'],
  'Test the rebuilt module in the final image',(()=>{const S=sodo();return S.nut('g',410,475,'glibc',{ic:'package',w:510,h:245,c:65,m:m.lam})+S.nut('m',1510,475,'musl',{ic:'package',w:510,h:245,c:65,m:TIM})+print(410,270,'Build environment')+print(1510,270,'Alpine target')+b(1,S.day('g','m',{t:'Loader?',dy:-90,c:52,m:m.do})+print(960,640,'May fail to load',m.do))})()+b(2,banner(745,155,'file-check','Rebuild for target · Export and compare',m.luc,{mk:'a'})), 6);

them('nhom', 'Ai đã xuất thật', [
  'Khi phép thử qua, mình chỉ đưa bản mới tới một nhóm nhỏ trước, cách làm này gọi là canary.',
  '{1}Nếu cả nhóm chỉ xem lịch công khai thì máy mới vẫn chưa đụng đến phần vừa sửa.',
  '{2}Mình cần thấy {a}kết quả xuất báo cáo trên nhóm ấy trước khi mở rộng.',
  'Nhìn hộp sữa suốt buổi cũng chẳng thay được một lần đưa qua máy đọc.'],
  'Choose a canary that actually exports reports',doimay(210,265,1500,250,4,{moi:[0]})+print(395,580,'Canary',m.luc)+print(1140,580,'Existing fleet',m.lam)+b(1,bt('eye',330,790,140,m.nau)+print(650,790,'Reads alone?',m.nau))+b(2,bt('file-check',1070,790,145,m.luc)+md('a',print(1440,790,'Require export',m.luc))), 6);

them('cty', 'Những máy ít bật', [
  'Ở công ty có khi nhiều dịch vụ cùng dùng một ảnh nền mà mỗi nơi gắn một đầu đọc khác nhau.',
  '{1}Đội phụ trách ảnh hỏi từng bên dùng thao tác nào, rồi chọn một dịch vụ thử trước cho {a}mỗi nhóm thao tác.',
  '{2}Cả việc cuối tháng mới chạy cũng cần có người thử.',
  'Đợi đến cuối tháng để nghe tin thì lúc ấy mình đã thay máy cho cả trường rồi.'],
  'Pilot each use of a shared base image',(()=>{const S=sodo();return S.nut('b',360,565,'One base',{ic:'package',w:435,h:280,c:60})+b(1,S.nut('a',1430,385,'Report export',{ic:'file-text',w:640,h:255,c:56,m:m.lam,mk:'a'})+S.day('b','a',{t:'Pilot',dy:-92,c:48}))+b(2,S.nut('z',1430,760,'Month-end job',{ic:'calendar',w:640,h:255,c:56,m:m.nau})+S.day('b','z',{t:'Pilot',dy:95,c:48}))})(), 7);

them('lui', 'Cất máy cũ', [
  'Mình vẫn cất chiếc máy cũ để có thể đem ra dùng lại nếu cần.',
  '{1}Nhưng nếu hộp giao tới từ sáng đều mang nhãn mới thì mang máy cũ ra cũng chưa chắc đọc được.',
  '{2}Vì thế trước khi lùi, bạn kiểm xem {a}dữ liệu bản mới đã ghi có còn dùng được với bản cũ không.',
  'Giữ được ảnh cũ mới giải quyết một nửa câu hỏi thôi.'],
  'Can the old image read the new data?',carton(410,'New label','Friday',TIM)+b(1,mt(680,565,1170,565,'Readable?',m.nau,{c:54,dy:-85})+bt('scan-line',1490,430,235,m.lam)+print(1490,625,'Old reader',m.lam))+b(2,md('a',print(1300,840,'Test new writes before rollback',m.luc,52))), 7);

them('kexau', 'Món lạ gửi kèm', [
  'Lúc đang vội thay đầu đọc, mình rất dễ bỏ qua một món lạ gửi kèm trong hộp.',
  '{1}Kẻ xấu có thể lợi dụng đợt nâng để đưa vào một gói chưa được duyệt.',
  '{2}Bạn so tệp khoá trước và sau để tìm {a}gói phát sinh, rồi kiểm tra nguồn của nó.',
  'Đội cũng giới hạn người được phát hành và giữ thông tin đăng nhập lúc dựng ở ngoài ảnh chạy.'],
  'Review unexpected changes in the lockfile',print(360,355,'Before')+lo(620,265,1000,175,3,2,m.lam,{o:['App','Driver'],c:54})+b(1,print(360,605,'After')+lo(620,515,1000,175,3,3,m.nau,{o:['App','Driver','Extra?'],c:54}))+b(2,banner(785,140,'shield-check','Verify the source before publishing',m.luc,{mk:'a'})), 7);

them('pv', 'Dựng được sao vẫn lỗi', [
  '“Dựng ảnh thành công mà xuất tệp lại hỏng. Em kiểm gì?”',
  '{1}Em thử xuất trên {a}ảnh đang phục vụ sinh viên. Rồi em so bộ xử lý và thư viện hệ thống với nơi dựng.',
  'Em cũng giữ một mẫu rỗng và một mẫu nhiều dòng để so sau khi sửa.',
  '{2}Máy báo khoẻ chỉ cho em biết nó còn trả lời. Em vẫn cần mở thử tệp sinh viên nhận được.'],
  '“It built. Why did the export fail?”',pvH('cpu','Export on the target machine','“Health checks pass”'), 8);

them('bt', 'Đưa hộp qua máy', [
  'Đến lượt bạn chạy bài thử rồi tìm đúng chỗ bên gọi đọc số ghế còn lại.',
  'Bạn thử sửa đoạn đổi nhãn như trên hình nhé.',
  'Gặp giá trị mà JavaScript coi như trống, đoạn này sẽ lấy một ghế làm mặc định.',
  'Trước khi chạy lại, bạn đoán xem phòng nào sẽ trượt.',
  'Cuối cùng, chọn một thao tác của LabFlow cần mã biên dịch, ghi kết quả từng lần dựng và điều kiện để lùi.'],
  'Put the same input through every build',viec('Try the two-room exercise',['Find the field the caller reads','Try result.available || 1','Log each build and a rollback rule'],'coder/viet'), 8);

them('tom', 'Đọc được hạn dùng', [
  'Giờ mình có thể trả hộp sữa cho căng tin rồi, vì đã biết {1}cần giữ mẫu đúng để thử từng lớp.',
  '{2}Mình kiểm nhãn ngay chỗ bên gọi đọc và {3}thử tính năng thật trên ảnh cuối.',
  '{4}Nhóm nhỏ dùng được tính năng ấy rồi mới mở rộng.',
  'Nếu lần tới phải ngừng nhận đặt phòng để thay máy, mình sẽ báo thế nào cho người vừa điền xong cả mẫu đơn?'],
  'Make the first export part of the test',tom4([['layers','Layers','Keep a baseline',m.lam,m.nenLam],['scan-line','Contract','Check labels',m.nau,m.nenCam],['cpu','Final image','Run the export',m.cam,m.nenCam],['users','Canary','Prove usage',m.luc,m.nenLuc]],'coder/mung','Next: downtime').replaceAll('font-size="38"','font-size="44"'), 8);
