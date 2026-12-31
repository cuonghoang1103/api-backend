import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 2.3 — Quản lý cấu hình với pydantic-settings. Số lấy từ: goc/fa-2-3.vi.txt
export const meta = { so:'2.3', slug:'02-03-settings', web:'fa-2-3-settings', ten:'Quản lý cấu hình với pydantic-settings', en:'Settings management with pydantic-settings', chuong:CH[2], lienKet:[], icon:'🎛️', moc:'Cấu hình', sau:'2.4 · Serialize',
  bar:[['power','Switches'],['list','Checks'],['layers','Priority'],['type','Typos'],['lock','Secrets'],['history','Read once'],['users','Practice'],['flag','Recap']],
  hoi:['Đã che khoá mà vẫn lộ khi khởi động?', 'Bảng đã kiểm và dữ liệu vừa nhập là hai thứ khác nhau.', 'Bỏ đầu vào khỏi thông báo lỗi.'] };

const chu=(x,y,s,mau=m.xam,c=60)=>T(x,y,s,{c,m:mau,giua:true});
const congtac=(x,on)=>bt('lightbulb',x,455,210,on?m.cam:m.nhat)+hop(x-210,595,420,155,{r:78,n:on?m.nau:m.lam})+'<circle cx="'+(x+(on?126:-126))+'" cy="672" r="62" fill="white"/>'+chu(x+(on?-70:70),672,on?'ON':'OFF','#fff',55);
const lop=(y,s,v,mau,k)=>hop(245,y,1430,150,{v:mau,r:18})+bt('sliders-horizontal',370,y+75,90,mau)+T(510,y+75,s,{a:'start',giua:true,c:58,m:mau})+(k?md(k,chu(1480,y+75,v,mau,76)):chu(1480,y+75,v,mau,76));

them('on', 'Đèn vẫn sáng', [
  'Đèn trên máy may mẫu vẫn sáng trưng, bạn trực xưởng liền gọi mình lại xem.',
  'Trên bảng chỉnh máy, người trực vừa ghi số không vào ô bật đèn.',
  'Cả hai cùng cúi xuống xem có phải số không trông giống chữ O không.',
  'Với máy chủ cũng có chuyện tương tự, và mình sẽ chỉ bạn cách phát hiện cấu hình sai trước khi nhận khách.'],
  bia('Zero, but\nstill on?','Settings with pydantic-settings',bt('lightbulb',1450,360,240,m.cam)+nv('buddy/lo',1450,940,410)));

them('denmay', 'Hai cách hiểu', [
  'Chữ viết rõ lắm, chỉ có người đọc bảng là hiểu sai câu hỏi thôi.',
  '{1}Mình hỏi Python xem đoạn chữ có gì bên trong không, thì đúng là có, có hẳn một chữ số không.',
  '{2}Nhưng người trực muốn nói hãy {a}tắt đèn, nên phải đọc theo quy ước của công tắc.',
  'Nếu ô ấy quyết định có mở trang tài liệu hay không, hiểu nhầm một chữ là đủ phiền rồi.'],
  'The text “0” is still nonempty', chu(960,280,'Input: “0”',m.nau,72)+b(1,congtac(500,true)+chu(500,830,'Nonempty text',m.nau))+b(2,congtac(1420,false)+md('a',chu(1420,830,'Boolean setting',m.lam))), 1);

them('bang', 'Ai điền bảng', [
  'Ở Sao Mai, người bật máy chủ có thể đưa cho chương trình những đoạn chữ ngay lúc khởi động.',
  'Mỗi đoạn có tên riêng để tìm, gọi là một biến môi trường.',
  '{1}Nhiều chương trình dùng chung môi trường, giống mấy máy may treo bảng chỉnh cạnh nhau trong xưởng.',
  '{2}Mình thêm {a}một tiền tố, tức phần đầu tên dành riêng cho ứng dụng tra đơn để khỏi vặn nhầm nút của máy bên cạnh.'],
  'Give each application its own prefix', (()=>{const S=sodo();return S.nut('e',415,555,'Environment',{w:610,h:330,ic:'sliders-horizontal',c:58})+b(1,S.nut('p',1450,350,'Other app',{w:650,h:230,loai:'app',c:62})+S.day('e','p'))+b(2,S.nut('t',1450,755,'TRADON_',{w:690,h:300,ic:'package',p:'PAGE_SIZE',m:m.lam,c:60,cp:52,mk:'a'})+S.day('e','t',{t:'Prefix',c:50}))})(), 1);

them('khai', 'Gắn kiểu cho công tắc', [
  'Thay vì tự đi tìm từng nút, mình khai cả bảng bằng lớp đọc cấu hình có tên BaseSettings.',
  '{1}Ngay cạnh ô mở tài liệu, mình ghi đây là công tắc mặc định tắt.',
  '{2}Pydantic đọc cả bốn cách viết trên hình thành {a}giá trị tắt, kể cả số không viết dưới dạng chữ.', 'Muốn tắt trang tài liệu, ứng dụng phải dùng giá trị ấy.',
  'Bạn trực có thể đứng thẳng dậy được rồi.'],
  'Read switch values as booleans', term(115,235,1690,370,'Python  ·  pydantic-settings',m.lam,['class Settings(BaseSettings):','    …',{b:1,s:'    show_docs: «v:bool» = False'}],{c:54}).replaceAll('font-size="40"','font-size="44"')+b(2,chu(605,780,'off   ·   0   ·   no   ·   false',m.lam)+ten(1060,780,1270,780)+md('a',chu(1530,780,'False',m.luc,84))), 2);

them('thieu', 'Nút không có vị trí sẵn', [
  'Tắt tài liệu khi không ai dặn gì thì được, nhưng còn địa chỉ kho dữ liệu và khoá bí mật thì sao?',
  '{1}Mình yêu cầu điền cả hai ô. Nếu dùng chuỗi rỗng làm mặc định, có khi tới lần đăng nhập đầu tiên mới lộ lỗi.',
  '{2}Trong bài thử thiếu cả hai, bước tạo cấu hình {a}thất bại và báo đủ hai tên cùng lúc.',
  'Bạn trực khỏi phải sửa xong một lỗi rồi ngồi chờ lỗi kia xuất hiện.'],
  'Missing essentials should stop startup', tt([['Startup','power'],['Settings','sliders-horizontal'],['Operator','user']],[[1,2,'Read settings',1],[2,3,'database_url missing',2,{m:m.do}],[2,3,'token_key missing',2,{m:m.do}],[2,1,'Invalid settings',2,{m:m.do,mk:'a'}]]), 2);

them('vuot', 'Xoay quá vạch', [
  'Điền đủ rồi thì mình thử xoay nút số đơn trên một trang tới một trăm.',
  '{1}Đúng là số nguyên đấy, nhưng bảng này chỉ cho từ một tới năm mươi.',
  '{2}Lấy một trăm trừ năm mươi, vậy mỗi trang đã {a}vượt giới hạn đúng năm mươi đơn.',
  'Máy báo lỗi để người trực chọn lại, chứ không tự ý chọn hộ một con số vừa mắt hơn.'],
  'A valid integer can still be outside the range', chu(960,295,'Requested: 100 parcels per page',m.nau)+truc(210,595,1500,[[.01,'1'],[.5,'50'],[1,'100']],{c:50})+phan(210,410,1500,135,[['Limit',50,m.lam,1],['Excess',50,m.do,2]])+b(2,md('a',chu(960,830,'100 − 50 = 50 over',m.do,74))), 2);

them('chong', 'Bảng nào đang có hiệu lực', [
  'Có hôm mình nhìn đúng nút, đúng máy, vẫn đoán sai số đơn sẽ hiện ra.',
  'Trên bảng gốc, nút số đơn mỗi trang đặt sẵn ở {1}mười.',
  'Nhưng người ngồi tại máy có một tờ chỉ dẫn riêng phủ lên bảng ấy, tức là tệp cấu hình trên máy.',
  '{2}Tệp ghi hai mươi nên chương trình trong bài thử dùng {a}hai mươi, còn số mười vẫn nằm nguyên trong mã.'],
  'A local file overrides the default', term(130,235,1660,299,'Python  ·  default',m.lam,['class Settings(BaseSettings):','    …',{b:1,s:'    page_size: int = 10'}]).replaceAll('font-size="40"','font-size="44"')+b(2,chu(960,635,'TRADON_PAGE_SIZE=20',TIM)+md('a',chu(960,845,'File wins: 20',m.luc,79))), 3);

them('doan1', 'Bốn số cùng xuất hiện', [
  'Giữ nguyên tệp ấy, bạn trực đặt thêm ba mươi trong môi trường, còn mình truyền thẳng bốn mươi khi tạo bảng trong chương trình.',
  'Máy lấy hai mươi, ba mươi hay bốn mươi?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Bốn mươi thắng vì giá trị đưa trực tiếp được ưu tiên cao nhất trong bốn nguồn đang xét.',
  'Môi trường đúng là thắng tệp, nhưng vẫn phải nhường khi mình đưa số ngay lúc tạo bảng.'],
  'File 20, environment 30, argument 40. Who wins?', cau3(hoiH('layers'),460,['20','30','40'],2,'builder/nghi'), 3);

them('bac', 'Gỡ từng lớp', [
  'Bạn thử cùng mình nhấc từng tờ chỉ dẫn trên bảng xuống, mỗi lần lại đọc riêng ô số đơn nhé.',
  '{1}Bỏ số truyền trực tiếp đi, mình thấy ba mươi của môi trường.',
  '{2}Bỏ cả biến ấy, mình lại thấy hai mươi trong tệp, rồi {3}thiếu cả dòng trong tệp mới tới {a}mười mặc định.',
  'Thứ tự ấy xét cho từng ô, nên sửa số đơn ở một nơi vẫn có thể giữ khoá lấy từ nơi khác.'],
  'Look up one field at a time', lop(225,'Python argument',40,m.luc)+b(1,lop(410,'Environment',30,m.lam))+b(2,lop(595,'Local file',20,TIM))+b(3,lop(780,'Default',10,m.nau,'a')), 3);

them('go', 'Thiếu một chữ cái', [
  'Mình vừa gõ hụt chữ cuối của tên biến số đơn, vậy mà máy vẫn chạy vui vẻ.',
  '{1}Tên lạ trong môi trường có thể thuộc chương trình khác nên bị bỏ qua, thành thử {a}hai mươi trong tệp vẫn thắng.',
  '{2}Gõ hụt đúng chữ ấy trong tệp riêng thì cấu hình của bài lại báo thừa ô.',
  'Đấy cũng là lý do mình dành riêng tệp này cho ứng dụng tra đơn.'],
  'The same typo has two different outcomes', (()=>{const S=sodo();return S.nut('t',475,555,'TRADON_PAGE_SIZ',{p:'Missing final E',w:720,h:280,c:52,cp:46})+b(1,S.nut('e',1510,365,'File: 20',{m:m.luc,w:535,h:235,c:60,mk:'a'})+S.day('t','e',{t:'Environment',c:45}))+b(2,S.nut('f',1510,755,'Extra input',{w:535,h:235,c:61,m:m.do})+S.day('t','f',{t:'File',c:50,m:m.do}))})(), 4);

them('che', 'Nắp che trên bảng', [
  'Có một ô trên bảng mà bạn đứng cạnh mình cũng không nên đọc được, đó là khoá bí mật.',
  '{1}Mình dùng kiểu chữ có nắp che tên là SecretStr, để khi in bảng đã kiểm xong thì chỉ thấy {a}dấu sao.',
  '{2}Chương trình vẫn dùng được khoá thật, vì nắp che chỉ giúp mình tránh vô tình phô ra lúc in.',
  'Bạn đếm sao cũng chẳng biết khoá dài bao nhiêu đâu.'],
  'A masked display protects a validated key', term(110,240,1700,320,'Python  ·  cached settings example',m.lam,['class Settings(BaseSettings):','    …',{b:1,s:'    token_key: «v:SecretStr»'}],{c:52}).replaceAll('font-size="40"','font-size="44"')+b(1,bt('lock',330,745,165,m.luc)+md('a',chu(800,770,'**********',m.luc,76)))+b(2,ten(1110,750,1300,750)+chu(1540,750,'Display',m.nau)), 5);

them('doan2', 'Khoá đúng vẫn lộ', [
  'Bạn trực nhập khoá đủ dài nhưng quên địa chỉ kho dữ liệu, và mình chưa bật chế độ ẩn đầu vào khi báo lỗi.',
  'Bản báo lỗi chỉ hiện tên ô thiếu, hiện khoá dưới dạng sao hay có thể hiện nguyên khoá?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Khoá thật có thể xuất hiện vì lỗi thiếu địa chỉ kèm theo cả những thứ chương trình đã nhận.',
  'Nắp che trên bảng hoàn chỉnh chưa giúp gì ở bước này.'],
  'The key is valid but the address is missing. Safe?', cau3(hoiH('lock'),460,['Only the missing field','A masked key','The raw key can appear'],2,'researcher/ngac'), 5);

them('kexau', 'Hai lối ra của lỗi', [
  'Nếu ai đọc được nhật ký khởi động, họ có thể nhặt khoá từ chính dòng báo thiếu địa chỉ ấy.',
  '{1}Mình bật tuỳ chọn ẩn đầu vào để phần chữ chỉ còn tên ô và lý do.',
  '{2}Khi tự lấy danh sách lỗi để ghi, mình còn phải yêu cầu {a}bỏ đầu vào ở lần lấy ấy.',
  'Nếu cứ lấy danh sách như thường thì giá trị vẫn có thể nằm trong đó.'],
  'Hide input in text and in structured errors', tt([['Error','file-text'],['Filter','shield',m.luc],['Log','book']],[[1,2,'Text',1],['ghi',2,'hide_input_in_errors=True',1],[2,3,'Field required',1,{m:m.luc}],[1,2,'Error list',2],[2,3,'include_input=False',2,{m:m.luc,mk:'a'}]]), 5);

them('doc', 'Đọc trước khi đón khách', [
  'Giờ bảng đã sẵn sàng, bạn có muốn cứ mỗi lần may thêm một đường lại dừng máy đọc lại cả bảng không?',
  '{1}Mình bọc hàm đọc không có tham số bằng bộ nhớ đệm, nghĩa là giữ lại kết quả lần đầu.',
  '{2}Rồi mình gọi hàm ấy ngay khi khởi động để phát hiện lỗi sớm.',
  '{3}Những lần gọi tiếp trong cùng tiến trình nhận lại {a}đúng đối tượng đã giữ.'],
  'Read settings at startup and reuse the result', term(115,235,1690,430,'Python  ·  settings',m.lam,[{b:1,s:'@lru_cache'},'def get_settings() -> Settings:','    print("reading the settings")','    return Settings()']).replaceAll('font-size="40"','font-size="44"')+b(2,chu(475,815,'Startup: read',m.nau))+b(3,ten(785,815,1100,815)+md('a',chu(1460,815,'Calls: reuse',m.luc))), 6);

them('thu', 'Đổi bảng để thử', [
  'Nhưng đang thử giao diện mà cần trang thật ngắn thì có phải chạy đi vặn lại nút trên máy không?',
  '{1}Mình nhờ FastAPI đưa cấu hình vào hàm xử lý qua một hàm cung cấp cấu hình có thể thay được.',
  '{2}Trong bài thử, mình thay hàm ấy rồi kiểm tra xem giới hạn mỗi trang có đúng là {a}hai đơn không.',
  '{3}Bỏ phần thay thế đi, trang lại nhận mức mười mà môi trường trên máy chẳng đổi gì.'],
  'Override the provider for one test', tt([['Test','flask-conical'],['FastAPI','code'],['Handler','sliders-horizontal']],[[2,3,'Inject settings',1],[1,2,'Override provider',2],[2,3,'page_size: 2',2,{mk:'a',m:m.luc}],[1,2,'Clear override',3],[2,3,'page_size: 10',3,{m:m.luc}]]), 6);

them('cty', 'Bảng mẫu cho đồng nghiệp', [
  'Đồng nghiệp mới vào xưởng cần biết máy có những nút nào, đâu cần mang cả bảng đang dùng về nhà.',
  '{1}Nhóm mình thống nhất đưa vào kho mã một bản mẫu chỉ liệt kê tên, để trống các giá trị.',
  '{2}Tệp riêng trên máy được đưa vào danh sách loại trừ của Git ngay từ đầu.',
  'Nếu khoá đã từng lọt vào kho mã thì phải {a}thay khoá, xoá dòng ấy thôi chưa đủ.'],
  'Share setting names and keep real values private', (()=>{const S=sodo();return S.nut('g',1490,465,'Git',{ic:'folder',w:520,h:310,c:70})+b(1,S.nut('t',425,350,'Names only',{w:610,h:220,c:59,m:m.luc})+S.day('t','g',{t:'Share',m:m.luc,c:50}))+b(2,S.nut('s',425,665,'Real values',{w:610,h:220,c:59,m:m.do})+ten(750,665,955,665)+tron('x',1050,665,65,m.do)+md('a',chu(960,880,'Exposed key? Replace it.',m.do)))})(), 7);

them('pv', 'Vì sao dừng', [
  'Người phỏng vấn hỏi, “Thiếu mỗi cái khoá, cứ chạy rồi lúc cần mới báo có được không?”',
  '{1}“Em muốn chương trình dừng khi {a}người trực còn đang nhìn, để sửa luôn những ô sai trong cùng một lượt.”',
  '{2}“Nếu em cho khoá mặc định là chữ rỗng, có khi người phát hiện lại là khách đăng nhập lúc sáu giờ rưỡi sáng.”',
  'Chắc khách cũng chẳng định nhận thêm ca trực đâu.'],
  '“Why refuse to start over a missing key?”', pvH('power','Fail while the operator is there','“Use an empty key”',{c:54}), 7);

them('bt', 'Máy nghỉ qua đêm', [
  'Bạn nhận bảng chỉnh giờ gửi tin cho Sao Mai, lần này chỉ dùng biến môi trường có chung tiền tố trên hình.',
  'Trước hết, đặt giới hạn số tin mỗi phút từ một tới sáu trăm, mặc định sáu mươi.',
  'Sau đó thử bật gửi thật khi thiếu khoá và kiểm tra xem chương trình có dừng mà không lộ giá trị không.',
  'Cuối cùng, in các giờ yên lặng từ chín giờ tối đến trước bảy giờ sáng, để ý lúc qua nửa đêm nhé.'],
  'Try the overnight quiet period', viec('SMS_  ·  environment only',['Limit messages per minute','Try send mode without a key','Test quiet hours from 21 to just before 7'],'coder/viet'), 8);

them('tom', 'Tắt đèn ra về', [
  'Bạn trực có thể tắt đèn ra về sau khi mình kiểm lại bảng lần cuối.',
  '{1}Mỗi nút có kiểu và giới hạn riêng, còn {2}mỗi ô lấy giá trị theo thứ tự ưu tiên của các nguồn.',
  '{3}Mình bỏ đầu vào khỏi lỗi rồi {4}đọc cấu hình ngay khi khởi động và giữ lại dùng tiếp.',
  'Khi gửi kết quả ra ngoài, làm sao đổi tên ô mà bên trong vẫn giữ tên cũ?'],
  'What belongs on the control panel?', tom4([['power','Types','Set limits',m.lam,m.nenLam],['layers','Sources','Check priority',m.cam,m.nenCam],['lock','Errors','Omit input',m.do,m.nenDo],['history','Startup','Read and reuse',m.luc,m.nenLuc]],'coder/mung','Next: aliases').replaceAll('font-size="38"','font-size="44"'), 8);
