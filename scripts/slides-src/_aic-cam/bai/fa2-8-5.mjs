import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 8.5 — Tải tệp lên. Số lấy từ: goc/fa-8-5.vi.txt, weigh, stranger, three, hills, errand và cheat.
export const meta = { so:'8.5', slug:'08-05-upload-tep', web:'fa-8-5-upload-tep', ten:'Tải tệp lên', en:'File uploads', icon:'🧳', moc:'Tải tệp', sau:'8.6 · Cache với Redis', chuong:CH[8],
  bar:[['luggage','Weight'],['memory-stick','Memory'],['scale','Limits'],['scan-line','File type'],['file-check','Completion'],['link','Direct upload'],['shield-check','Policy'],['flag','Practice']],
  lienKet:[['Web Security','cuongthai.com/courses/web-security','kexau']],
  hoi:['Từ chối tệp quá nặng rồi mà sao đĩa vẫn đầy?','Bạn đặt cân ở đầu hay cuối băng chuyền?','Lúc hàm nhận biểu mẫu chạy thì tệp đã tới rồi.'] };
const label=(x,y,t,mau=m.xam,c=58)=>T(x,y,t,{m:mau,c,giua:true});
const belt=(x,y,w)=>hop(x,y,w,90,{n:m.nenXam,v:m.xam,r:45})+Array.from({length:w<500?6:10},(_,i)=>'<circle cx="'+(x+48+i*(w-96)/(w<500?5:9))+'" cy="'+(y+45)+'" r="24" fill="white" stroke="#888" stroke-width="6"/>').join('');

them('on', 'Cân ở đâu?', [
  'Chiếc cân trước mặt mình vẫn chỉ số không dù cả dãy va li đã đi qua. Bạn trực hành lý sân bay vội ra hiệu dừng băng chuyền.',
  'Hoá ra mình đặt cân ở tận cuối băng chuyền, ngay chỗ xếp đồ xuống.',
  'Ở Sao Mai, máy từ chối ảnh quá lớn mà đĩa tạm vẫn có thể đầy khi nhiều người gửi cùng lúc.',
  'Mình cùng tìm chỗ cân tệp và cách nhận ảnh lớn mà vẫn còn bộ nhớ cho việc khác nhé.'],
  bia('Where do we\nweigh it?', 'File uploads in FastAPI',bt('luggage',1450,350,230,m.cam)+belt(1220,470,460)+nv('builder/lo',1450,945,360)));

them('can', 'Va li đã xuống rồi', [
  'Bạn nhìn chiếc va li ở cuối băng chuyền nhé.',
  '{1}Nếu đợi đến đây mới bảo quá nặng thì cả đội đã phải khuân chiếc va li ấy xuống rồi.',
  'Tài xế định gửi ảnh ba megabyte, lỡ chọn nhầm tệp hai trăm megabyte cũng vậy.',
  '{2}Ta cần đặt giới hạn từ {a}đầu đường nhận, nhưng trước hết thử xem máy phải khuân bao nhiêu.'],
  'Weigh the bag before unloading it', belt(170,590,1580)+bt('luggage',1460,447,290,m.lam)+b(1,hop(1200,675,520,130,{n:m.nenDo,v:m.do})+label(1460,740,'200 MB',m.do,74)+label(1460,885,'Already unloaded',m.do))+b(2,bt('scale',460,420,240,m.luc)+md('a',label(460,790,'Check here',m.luc,70))+ten(655,450,1170,450,{m:m.cam})), 1);

them('tep', 'Nhận dưới dạng tệp', [
  'Trình duyệt có thể gói ảnh vào một biểu mẫu có nhiều phần, gọi là {1}multipart.',
  'Nếu xin cả dãy byte, mình cần chỗ trong bộ nhớ cho toàn bộ nội dung ảnh.',
  '{2}Còn nếu xin một tệp để đọc dần, mình khai kiểu {a}UploadFile.',
  'Với tệp lớn trong lần thử này, thư viện đã chuyển dữ liệu xuống đĩa tạm, mình chẳng cần nhấc cả va li lên nữa.'],
  'A file can stay on disk until you read it', (()=>{const S=sodo();return S.nut('p',420,565,'Photo',{ic:'image',w:500,h:340,c:68})+b(1,label(420,825,'multipart/form-data',m.nau,50)+S.nut('r',1450,365,'bytes',{ic:'memory-stick',w:640,h:250,p:'All in memory',cp:48,c:60,m:m.do})+S.day('p','r'))+b(2,S.nut('d',1450,780,'UploadFile',{ic:'hard-drive',w:640,h:265,p:'Large file on disk',cp:48,c:58,m:m.luc,mk:'a'})+S.day('p','d'));})(), 1);

them('doan1', 'Cầm quai hay nhấc cả chiếc?', [
  'Nhưng mình lại tò mò, vừa nhận tệp đã gọi hàm đọc mà chẳng nói cần bao nhiêu.',
  'Với tệp hai trăm megabyte, đỉnh bộ nhớ trong lần đo của bài gần bảy megabyte, gần hai trăm megabyte hay gần như bằng không?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Gần hai trăm, vì đọc không giới hạn sẽ lấy hết phần còn lại.',
  'Có quai để kéo mà mình vẫn ôm va li chạy.'],
  'UploadFile plus one full read. Peak memory?', cau3(hoiH('memory-stick'),445,['About 7 MB','About 200 MB','Almost zero'],1,'buddy/nghi'), 2);

them('doc', 'Dòng đọc quyết định', [
  'Đây là dòng khiến bộ nhớ tăng trở lại, dù mục đích của mình chỉ là xem tệp dài bao nhiêu.',
  '{1}Để đếm, chương trình phải chờ {a}đọc hết rồi mới lấy độ dài của kết quả.',
  '{2}Trong lần đo của bài, bộ nhớ mà công cụ theo dõi đạt hai trăm lẻ tám megabyte.',
  'Trong ví dụ này, vòng lặp có thể làm việc khác lúc chờ đọc. Chờ như vậy đâu làm đĩa đọc nhanh hơn.'],
  'One unbounded read brings it all back', term(110,250,1700,360,'/read',m.lam,['async def read_at_once(photo: UploadFile):',{b:1,s:'    return len(«v#a:await photo.read()»)'}]).replace('font-size="40"','font-size="44"')+b(2,muc(170,760,1570,'Tracked peak',1,'208 MB',{c:60,h:104,m:m.do})), 2);

them('tung', 'Chép từng khúc', [
  'Thử đổi cách cầm xem sao, mỗi lượt chỉ chuyển một khúc sang tệp đích.',
  '{1}Trong lần đo này, khi nhận cả dãy, bộ nhớ tăng tới hai trăm lẻ tám megabyte, {2}đọc hết một lần cũng vậy.',
  '{3}Chép từng khúc chỉ lên tới {a}bảy megabyte, tức là bớt hai trăm lẻ một megabyte ở đỉnh.',
  '{4}Đổi lại, lần chép này mất lâu hơn, nên tài xế có thể phải chờ thêm.'],
  'Copying in chunks cuts the measured peak', bieudo([['bytes',208,'208 MB',m.do],['Full read',208,'208 MB',m.nau],['Chunks',7,'7 MB',m.luc,'a']],{cao:470,c:52})+b(3,label(960,765,'208 − 7 = 201 MB',m.luc,66))+b(4,label(960,889,'Full read  0.35 s     ·     Copy  0.75 s',m.nau)), 2);

them('tran', 'Đưa cân lên đầu', [
  'Chép nhẹ tay hơn rồi, nhưng đĩa tạm vẫn phải chứa tệp lớn trong biểu mẫu.',
  '{1}Với phiên bản trong bài, mình đặt {a}trần cho cả thân yêu cầu khi tạo ứng dụng, ở đây là năm triệu byte.',
  '{2}Trong bài thử, máy trả lỗi quá lớn bằng văn bản thuần trước khi chạy hàm nhận ảnh.',
  'Nếu chỉ cho gửi một tệp, mình còn giới hạn số tệp riêng, vì nhẹ cân vẫn có thể rất nhiều kiện.'],
  'Limit the whole request before the handler runs', term(110,245,1700,300,'Application limit',m.lam,[{b:1,s:'app = FastAPI(«v#a:max_body_size=5_000_000»)'}]).replace('font-size="40"','font-size="44"')+b(2,bt('luggage',315,750,205,m.nau)+ten(475,755,795,755)+tron('x',922,755,95,m.do)+label(1400,712,'413',m.do,86)+label(1400,823,'Plain text',m.do)), 3);

them('doan2', 'Lúc nào hỏi quyền?', [
  'Một người chưa đăng nhập gửi biểu mẫu lên đường nhận ảnh không đặt trần riêng trong thí nghiệm.',
  'Máy kiểm tra đăng nhập trước, tách biểu mẫu trước, hay làm song song?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Máy tách biểu mẫu trước, vì đường này đã khai cần tệp.',
  'Ở đây, hàm kiểm quyền chung cho cả ứng dụng cũng phải chờ tách xong biểu mẫu.'],
  'The driver is signed out. What runs first?', cau3(hoiH('user'),445,['Check login','Parse the form','Run both together'],1,'researcher/ngac'), 3);

them('quyen', 'Cùng bị từ chối', [
  'Mình đặt hai lần từ chối cạnh nhau nhé.',
  '{1}Lần đầu, sau khi tách biểu mẫu, bộ kiểm tra quyền gọi là dependency mới từ chối người gửi.',
  '{2}Lần sau, đường nhận chỉ xin đối tượng đại diện cho yêu cầu, gọi là Request, và không khai phần thân.',
  '{3}Bộ kiểm tra có thể từ chối {a}trước khi hàm đọc dữ liệu, dù trên đường truyền vẫn có thể còn dữ liệu tới.'],
  'Both return 401, but the work differs', tt([['Sender','smartphone'],['FastAPI','server',m.nau],['Check','shield',m.luc]],[[1,2,'Form',1],['ghi',2,'Parse form',1],[2,3,'Check login',1],[2,1,'401 · 0.27 s',1,{tra:true,m:m.do}],[1,2,'Same form',2],[2,3,'Before read',3,{mk:'a'}],[2,1,'401 · 0.08 s',3,{tra:true,m:m.do}]]), 3);

them('nhan', 'Lật nhãn', [
  'Được phép gửi rồi, liệu mình có tin chữ ảnh ghi trên nhãn va li không?',
  '{1}Trong bài thử, một trang web tự khai là ảnh, đến cả đuôi tên cũng khớp với lời khai.',
  '{2}Mình xem {a}mười hai byte đầu để tìm dấu hiệu quen thuộc của các loại ảnh cho phép, lần này chẳng thấy gì.',
  'Chữ trên nhãn đẹp lắm, tiếc là người gửi tự viết. Có dấu hiệu đúng cũng chưa chắc cả tệp là ảnh hợp lệ.'],
  'Read the first bytes before naming the file', term(110,235,1700,340,'Photo inspection',m.lam,['async def photo(photo: UploadFile):',{b:2,s:'    found = kind(«v#a:await photo.read(12)»)'}]).replace('font-size="40"','font-size="44"')+b(1,bt('tag',240,765,160,m.cam)+label(600,715,'door.jpg')+label(600,815,'image/jpeg',m.nau))+b(2,ten(885,765,1160,765)+label(1480,765,'None',m.do,86)), 4);

them('ten', 'Tên là của ai?', [
  'Còn chiếc nhãn trông như tên chương trình này thì sao?',
  '{1}Mẫu thứ hai có dấu hiệu của ảnh PNG, nhưng tên gửi lên lại chỉ đường đi ngược ra ngoài thư mục lưu ảnh.',
  'Nếu ghép thẳng tên ấy vào đường dẫn, mình có thể ghi đè lên chương trình.',
  '{2}Máy chủ phải {a}tự đặt tên mới và lấy đuôi theo loại nhận ra, tên cũ chỉ để hiển thị nếu cần.'],
  'Generate the storage name yourself', (()=>{const S=sodo();return S.nut('f',445,560,'../../main.py',{ic:'tag',w:640,h:335,c:64,m:m.nau})+b(1,S.nut('x',1440,370,'Path supplied',{ic:'x',w:670,h:260,c:57,m:m.do})+S.day('f','x',{m:m.do}))+b(2,S.nut('n',1440,770,'Random name',{ic:'file-check',w:670,h:300,c:56,m:m.luc,p:'Detected .png',cp:48,mk:'a'})+S.day('f','n',{m:m.luc}));})(), 4);

them('kexau', 'Ảnh bung ra', [
  'Ngay cả ảnh đúng loại cũng có thể làm khó mình, như va li mở ra là đồ tràn khắp sàn.',
  '{1}Kẻ xấu gửi ảnh rộng ba mươi nghìn điểm, cao cũng từng ấy, tức {a}chín trăm triệu điểm ảnh.',
  '{2}Khi bung ra để thu nhỏ, ảnh trong ví dụ có thể cần tới gần ba gigabyte.',
  'Mình kiểm tra chiều rộng và chiều cao trước khi cho thư viện bung ảnh.'],
  'Check pixel dimensions before decoding', luoi(170,300,560,[[100,m.lam]])+label(450,230,'30,000 px',m.lam,48)+b(1,label(1290,355,'30,000 × 30,000')+md('a',label(1290,525,'900,000,000 px',m.do,76)))+b(2,label(1290,708,'Decoded: 2.7 GB',m.nau,64)+label(1290,870,'Limit width and height',m.luc,52)), 4);

them('phat', 'Khi mở ảnh', [
  'Mình còn phải lo lúc điều phối viên mở ảnh giao hàng.',
  '{1}Nếu phát nhầm trang web đội lốt ảnh từ địa chỉ ứng dụng, trình duyệt có thể chạy mã lạ trong phiên đang đăng nhập.',
  'Vì vậy mình loại cả dạng ảnh có thể chứa mã như SVG.',
  '{2}Máy ghi đúng loại đã kiểm, dặn trình duyệt {a}đừng tự đoán loại và tốt nhất phát tệp từ nguồn khác.'],
  'Serve only the types you allow', tt([['Files','file'],['Browser','monitor',m.lam]],[[1,2,'Disguised page',1,{m:m.do}],['ghi',2,'Script risk',1,{m:m.do}],[1,2,'Verified image type',2,{m:m.luc}],[1,2,'nosniff',2,{m:m.luc,mk:'a'}],['ghi',1,'Separate origin',2,{m:m.luc}]]), 4);

them('dong', 'Từng khúc tới đâu ghi tới đó', [
  'Với tệp lớn, mình bỏ lớp biểu mẫu, để cả thân yêu cầu chính là tệp.',
  '{1}Cách nhận tới đâu xử lý tới đó gọi là đọc theo luồng.',
  '{2}Mỗi khúc vừa đến góp vào {a}mã kiểm tra để hai đầu đối chiếu nội dung, rồi được ghi dưới tên tạm.',
  'Trong hàm bất đồng bộ này, mình nhờ nhóm luồng phụ ghi đĩa để việc ghi khỏi giữ cả vòng lặp chờ theo.'],
  'Stream the raw body into a temporary file', term(100,240,1720,370,'request.stream()',m.lam,['        with part.open("wb") as file:',{b:1,s:'            …'},{b:2,s:'                «v#a:sha.update(piece)»'}]).replace('font-size="40"','font-size="44"')+b(1,phan(150,692,1590,110,[['1,000,000 bytes',1000000,m.cam],['Still on the way',2072000,m.lam]]))+b(2,label(960,899,'Temporary file: 2.part',m.nau)), 5);

them('dut', 'Khi mất kết nối', [
  'Bạn thử rút dây giữa lúc chiếc va li thứ hai còn trên băng chuyền xem.',
  '{1}Trong lab, tệp đầu gửi đủ nên được đổi sang tên chính thức, còn tệp thứ hai vẫn mang tên tạm.',
  '{2}Khi mất kết nối, đoạn dọn dẹp chạy và {a}xoá phần dang dở, chỉ còn tệp đầu.',
  '{3}Lượt gửi quá trần cũng chẳng để lại thêm tệp chính thức nào.'],
  'Only a complete file gets its final name', term(115,235,1690,390,'Finish or clean up',m.lam,[{b:1,s:'        part.replace(target)'},'    finally:',{b:2,s:'        «v#a:part.unlink(missing_ok=True)»'}]).replace('font-size="40"','font-size="44"')+b(1,label(425,770,'1.scan   2.part',m.nau))+b(2,ten(700,750,1120,750)+label(1430,760,'1.scan',m.luc,74))+b(3,label(960,900,'21 MB > 20 MB    ·    413',m.do)), 5);

them('thang', 'Đường gửi thẳng', [
  'Nhưng nếu đích đến đã có băng chuyền riêng, sao mình còn khuân va li qua phòng điều hành?',
  '{1}Trình duyệt xin API cấp một địa chỉ cho phép gửi tệp, gọi là {a}URL ký sẵn.',
  '{2}Ảnh đi thẳng tới dịch vụ lưu tệp, còn gọi là kho lưu trữ đối tượng.',
  '{3}Gửi xong, trình duyệt báo lại để ứng dụng kiểm tra nội dung đã lưu, vì nhận đủ chưa nói được đấy là ảnh.'],
  'The file can bypass the API', tt([['Browser','monitor'],['API','server',m.nau],['Storage','hard-drive',m.luc]],[[1,2,'Request URL',1],[2,1,'Signed URL',1,{tra:true,mk:'a'}],[1,3,'PUT photo',2],[3,1,'201',2,{tra:true}],[1,2,'Done',3],[2,3,'Check bytes',3]]), 6);

them('han', 'Ai cầm đường dẫn?', [
  'Thẻ ghi thao tác, tên kiện và hạn dùng. Chữ ký trong ví dụ không ràng buộc nội dung bên trong kiện.',
  '{1}Trong lab, chữ ký còn bao gồm mức dung lượng cho phép, nên sửa tên hoặc nâng trần đều bị từ chối.',
  '{2}Nhưng {a}ai cầm đường dẫn cũng dùng được theo điều kiện đã ký khi còn hạn, ở đây là năm phút.',
  'Vì thế mình không ghi đường dẫn này vào nhật ký.'],
  'Anyone with the URL can use it until expiry', dongho(460,530,265,1,'5 min',m.cam,{c:86,p:'Validity window'})+b(1,label(1260,330,'PUT  ·  name  ·  5 MB',m.lam)+label(1260,487,'Edited fields: 403',m.do))+b(2,md('a',label(1260,665,'Any holder',m.nau,78))+label(1260,829,'Keep URLs out of logs',m.luc,52)), 6);

them('cty', 'Ai chịu trách nhiệm?', [
  'Nếu phụ trách ảnh ở Sao Mai, mình sẽ cùng nhóm vận hành vẽ lại đường đi rồi quyết định chỗ nào cần cân.',
  '{1}Trong mô hình gửi thẳng của bài, ứng dụng chỉ nhận yêu cầu nhỏ nên đặt trần một trăm kilobyte.',
  '{2}Dịch vụ nhận ảnh kiểm riêng mức năm megabyte, gửi sáu thì {a}bị từ chối.',
  'Đỡ chuyển tệp qua ứng dụng, đổi lại nhóm vẫn phải kiểm ảnh sau khi gửi.'],
  'Choose a limit for each receiving end', label(960,286,'Direct upload demo',m.nau)+b(1,muc(170,445,1540,'API limit',.1/6,'100 kB',{c:50,h:85}))+b(2,muc(170,687,1540,'Storage attempt',1,'6 MB',{c:50,h:85,m:m.cam,tran:5/6})+'<path d="M1453 677 V820" stroke="#c0392b" stroke-width="9"/>'+md('a',label(1395,903,'5 MB limit  ·  413',m.do,52))), 7);

them('pv', 'Phỏng vấn', [
  '“Em đã từ chối tệp nặng rồi, sao đĩa vẫn đầy?”',
  '{1}Em sẽ xem mình cân ở đâu, vì đến lúc hàm nhận biểu mẫu chạy, tệp lớn có thể đã nằm trên đĩa tạm.',
  'Em {a}đặt giới hạn thân yêu cầu từ trước và chặn cả số tệp.',
  '{2}Nếu em chỉ bảo kiểm kích thước trong hàm là đủ, em vẫn đang để cái cân ở cuối băng chuyền.'],
  '“Why is the disk full after a rejection?”', pvH('scale','Limit before parsing the form','“Check size in the handler”',{c:53}), 8);

them('bt', 'Thử lại thẻ gửi', [
  'Bạn làm thẻ riêng để xem và để ghi ảnh. Thử ghi bằng thẻ xem, máy có từ chối không?',
  'Tiếp theo, thử một thẻ vừa bị sửa vừa quá hạn, quan sát xem lỗi chữ ký có được báo trước lỗi hết hạn không.',
  'Cuối cùng, thêm chế độ chỉ dùng một lần rồi thử cùng một thẻ hợp lệ hai lượt liên tiếp, xem lần nào được nhận.'],
  'Can a viewing link also write?', viec('Test your signed links',['Try a write with a read link','Alter an expired link','Use one valid link twice'],'coder/viet'), 8);

them('tom', 'Chiếc cân đã về chỗ', [
  'Giờ chiếc cân đã ở {1}đầu băng chuyền, còn tệp lớn thì mình chuyển từng khúc.',
  '{2}Mình tự xem dữ liệu rồi đặt tên, và {3}chỉ đổi sang tên chính thức khi nhận đủ.',
  '{4}Ai cầm đường dẫn ký sẵn cũng dùng được trong hạn nên mình giữ kín.',
  'Cả nhóm cứ hỏi mãi một đơn đã giao chưa. Mình giữ tạm câu trả lời cho lần hỏi kế được không?'],
  'What travels with the file?', tom4([['scale','Limit early','Read in chunks',m.lam,m.nenLam],['scan-line','Inspect','Choose a name',m.cam,m.nenCam],['file-check','Complete','Then rename',m.luc,m.nenLuc],['link','Signed URL','Keep it private',m.do,m.nenDo]],'coder/mung','Next: Redis').replaceAll('font-size="38"','font-size="44"'), 8);
