import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 0.2 — Kiểm móc chìa sau giờ đóng cửa. Số lấy từ: goc/fa-0-2.vi.txt.
export const meta={so:'0.2',slug:'00-02-cau-truc-du-an',web:'fa-0-2-cau-truc-du-an',ten:'0.2 — Cấu trúc dự án cho một API thật',en:'0.2 — Project structure for a real API',icon:'🔑',moc:'Bảng móc chìa',sau:'1.1 · Tham số path và query',chuong:CH[0],
  bar:[['key-round','Key board'],['folder','Files'],['link','Routers'],['database','Shared data'],['refresh-cw','Imports'],['settings','Settings'],['list-checks','Audit'],['flag','Practice']],
  lienKet:[['Python','cuongthai.com/courses/python','vonglap']],hoi:['Bảng kê khớp thì chắc đã cất hết chìa?','Chưa, có chìa không nằm trên bảng kê.','Cần nhìn cả những đường đã gắn vào ứng dụng.']};
const deps=sodo(),shared=sodo(),join=sodo();
const txt=(x,y,t,col=m.xam,c=56)=>T(x,y,t,{c,m:col,giua:true});
const rail=(x,y,w,n,col)=>hop(x,y,w,68,{n:col,r:18})+Array.from({length:n},(_,i)=>{
  const X=x+(i+.5)*w/n;
  return '<path d="M'+X+' '+(y+35)+'v84q0 28 25 15" stroke="'+m.xam+'" stroke-width="13" fill="none" stroke-linecap="round"/>'+bt('key-round',X,y+200,155,col);
}).join('');

them('on', 'Chiếc chìa cuối ca', [
  'Một chiếc chìa thừa trên bảng khiến bạn trực trạm xe đạp phải gọi mình quay lại.',
  'Mình vừa đếm theo danh sách, rõ ràng đã đủ, còn ký tên rất đẹp ở cuối trang.',
  'Bạn trực bảo mình cất bút đi rồi đếm lại từ phía mấy cái móc.',
  'Mình sẽ dùng cách đếm ấy để chia nhỏ ứng dụng Tra Đơn và tìm đường đang mở mà tài liệu bỏ sót.'],
  bia('One extra key','Organising a FastAPI project',bt('key-round',1440,350,250,m.nau)+nv('reviewer/ngac',1440,940,405)));

them('moc', 'Tách theo việc phải tìm', [
  'Trước khi đếm, mình gỡ từng chùm chìa ra, vì tìm một chiếc giữa cả nắm mất công lắm.',
  'Ở trạm này có một hàng móc dành cho xe chở đơn, {1}một hàng khác dành cho cửa kho.',
  'Mỗi chiếc chìa ứng với {a}một việc người gọi có thể yêu cầu qua mạng.',
  'Gom các đường liên quan thành từng hàng như vậy thì lúc sửa phần kho mình biết tìm ở đâu.'],
  'A row of hooks holds related keys', rail(165,350,670,1,m.lam)+txt(500,765,'Parcels',m.lam,66)+b(1,rail(1035,350,710,2,m.luc)+txt(1390,765,'Depots',m.luc,66))+md('a',txt(960,910,'One key per route',m.nau,48)), 1);

them('bon', 'Đặt đúng chỗ', [
  'Bạn mở ví dụ mới trên hình, cùng mình tìm bốn chỗ cần nhớ nhé.',
  '{1}Chỗ thứ nhất dựng ứng dụng và gắn các hàng móc, {2}chỗ thứ hai gom những đường nhận câu hỏi và trả lời.',
  '{3}Trong bài tập mình sẽ tách cách tính tiền ra riêng, để sửa giá khỏi phải sửa cách nhận yêu cầu.',
  '{4}Cuối cùng là nơi lấy dữ liệu và đọc những lựa chọn riêng của từng máy.'],
  'Four responsibilities give each file a purpose', txt(960,270,'uv run fresh.py 0-2-parts',m.nau)+bang2(['Files','Responsibility'],[['main.py','Assemble the app',m.lam],['routers/','Handle HTTP',m.luc],['price.py','Calculate fees',m.nau],['store.py · settings.py','Data and configuration',TIM]],{tu:1,y:355,cao:605,chia:[.47,.53],c:47}), 2);

them('luat', 'Một chiều là chiều nào', [
  'Có một cách thử xem mình đã tách luật tính tiền ra đủ xa chưa.',
  'Bạn thử dùng lại hàm ấy trong chương trình gửi hoá đơn ban đêm, khi không có ai hỏi qua mạng.',
  '{1}Phần nhận câu hỏi có thể nạp hàm tính tiền về dùng, trong Python mình gọi việc đó là import.',
  '{2}Cả chương trình ban đêm cũng dùng được nếu {a}hàm tính tiền chẳng cần nạp ngược phần nhận câu hỏi.'],
  'The pricing rule can stand on its own', deps.nut('r',510,340,'HTTP route',{loai:'app',w:595,h:225,c:55})+deps.nut('f',960,795,'Pricing rule',{loai:'worker',w:620,h:235,c:56,mk:'a'})+b(1,deps.day('r','f',{t:'Import',o2:-125,c:46}))+b(2,deps.nut('i',1410,340,'Nightly invoices',{loai:'cron',w:635,h:225,c:55})+deps.day('i','f',{t:'Reuse',o2:125,c:46,m:m.luc})), 2);

them('gom', 'Hàng móc rời', [
  'Mỗi hàng móc có thể lắp riêng rồi mới gắn lên bảng lớn.',
  'Trong FastAPI, nhóm đường dựng riêng như vậy gọi là router.',
  'Bạn tạo thư mục như trên hình, có tệp khởi tạo trống và hai tệp cho đơn hàng cùng bưu cục.',
  'Trong tệp chính, mình {1}gắn {a}nhóm tra đơn trước, rồi {2}gắn nhóm bưu cục để ứng dụng nhận được yêu cầu cho cả hai nhóm.'],
  'Attach each router to the application', term(110,245,1110,385,'main.py',m.lam,['from routers import depots, parcels','…',{b:1,s:'app.include_router(«v#a:parcels.router»)'},{b:2,s:'app.include_router(«x:depots.router»)'}],{c:48})+b(1,rail(1330,235,400,1,m.lam))+b(2,rail(1330,565,400,2,m.luc))+txt(620,755,'routers/   __init__.py',m.nau,52)+txt(620,870,'parcels.py   depots.py',m.xam,50), 3);

them('dau', 'Tên hàng và tên chìa', [
  'Trên hàng dành cho xe chở đơn, mình chỉ ghi tên nhóm một lần, còn từng chìa mang mã riêng.',
  'Phần địa chỉ chung đặt trước mọi đường của nhóm gọi là {a}tiền tố.',
  '{1}Ghép phần đó với chỗ dành cho mã, mình có đường tra một đơn cụ thể.',
  '{2}Còn nhãn nhóm trên trang tài liệu chỉ giúp mình tìm đúng mục, không thêm chữ vào địa chỉ.'],
  'A shared prefix goes before the local path', term(110,230,1700,385,'Parcel router',m.lam,['router = APIRouter(', '    prefix="«v#a:/parcels»", tags=["parcels"]', ')',{b:1,s:'@router.get("«x:/{code}»")'}],{c:48})+b(1,txt(960,720,'GET    /parcels/{code}',m.luc,68))+b(2,txt(960,865,'Tags group the docs',m.nau)), 3);

them('doan1', 'Dán nhãn hai lượt', [
  'Một bạn ghi phần chung ngay trên hàng móc, mình lại ghi đúng phần ấy lúc gắn hàng lên bảng.',
  'Theo bạn, máy tự bỏ phần trùng, báo lỗi khi bật, hay giữ cả hai?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Máy giữ cả hai vì việc được giao là ghép các phần theo thứ tự.',
  'Chẳng có cảnh báo nào, đến lúc dùng địa chỉ cũ mình mới nhận câu trả lời không tìm thấy.'],
  'What if both places supply the same prefix?', cau3(hoiH('link'),455,['Remove the duplicate','Fail at startup','Keep both prefixes'],2,'coder/nghi'), 3);

them('lietke', 'Nhìn địa chỉ sau khi ghép', [
  'Mình dùng chương trình nhỏ trên hình để in các đường trong bản mô tả mà trang tài liệu đang dùng.',
  'Ở ví dụ lỗi, bạn thấy {1}tên nhóm hiện liền hai lần, giống hệt hai nhãn mình vừa dán.',
  '{2}Quay về bản đúng, tên nhóm chỉ còn một lần.',
  'Trong khoá này, mình thống nhất khai phần chung ấy ngay tại nhóm để người gắn khỏi phải đoán.'],
  'Read the full path after assembly', term(105,240,1710,280,'0-2-prefix',m.nau,['$ uv run routes.py',{b:1,s:'GET    «d:/parcels/parcels»/{code}'}],{c:56})+b(2,term(105,585,1710,315,'0-2-parts',m.luc,['$ uv run routes.py','GET    «x:/parcels»/{code}','…'],{c:56})), 3);

them('chung', 'Hai nhóm một nguồn', [
  'Đường đã đúng rồi, bây giờ có hai nhóm cùng cần biết những đơn nào đang chờ.',
  '{1}Nhóm tra đơn lấy danh sách đơn từ tệp dữ liệu, {2}nhóm bưu cục cũng lấy từ đúng chỗ ấy để đếm.',
  'Khi hai nhóm dùng cùng một tên để nạp tệp trong một tiến trình, Python thường chỉ cần đọc tệp một lần.',
  'Vì thế cả hai nhóm ở đây cùng cầm {a}một từ điển tra theo mã đơn.'],
  'Two routers can read the same dictionary', shared.nut('p',380,340,'Parcels',{loai:'app',w:465,h:225,c:54})+shared.nut('d',380,765,'Depots',{loai:'app',w:465,h:225,c:54})+shared.nut('s',1470,555,'store.py',{ic:'book',p:'One dictionary',m:m.luc,w:615,h:340,c:60,cp:50,mk:'a'})+b(1,shared.day('p','s',{t:'PARCELS',o2:-80,c:46}))+b(2,shared.day('d','s',{t:'PARCELS',o2:80,c:46})), 4);

them('may', 'Chung đến đâu', [
  'Nhưng một bảng móc chỉ nằm ở một trạm, và chuyện dùng chung từ điển cũng có giới hạn.',
  'Nếu máy chủ chạy {1}hai tiến trình riêng, mỗi bên có một vùng nhớ riêng để giữ từ điển.',
  '{2}Hai bên có thể bắt đầu với nội dung giống nhau mà vẫn là hai bản khác nhau.',
  'Vì vậy về sau mình sẽ học cách đặt dữ liệu cần chia sẻ vào {a}cơ sở dữ liệu.'],
  'Two processes have separate memory', txt(960,280,'One server, separate processes')+b(1,doimay(335,340,1250,290,2))+b(2,txt(645,705,'Dictionary A',m.lam)+txt(1275,705,'Dictionary B',m.lam)+md('a',txt(960,890,'Later: a shared database',m.luc))), 4);

them('vonglap', 'Đòi chìa khi bảng chưa lắp', [
  'Thế sao không để luôn từ điển ở tệp chính cho dễ tìm?',
  'Nhìn bản thử bị lỗi nhé, {1}tệp chính đang nạp nhóm tra đơn thì nhóm ấy lại {2}quay về đòi từ điển ở tệp chính.',
  '{3}Dòng tạo từ điển nằm bên dưới nên còn chưa chạy, giống như đòi lấy chìa trên bảng lúc mình còn đang bắt vít.',
  'Kiểu hai bên quay lại cần nhau lúc nạp ấy gọi là {a}import vòng.'],
  'The router asks for data that is not ready', tt([['main.py','file-text'],['Router','link']],[[1,2,'Line 3 · load router',1],[2,1,'Import PARCELS',2,{m:m.do}],['ghi',1,'Line 5 not reached',3,{m:m.do}],['ghi',2,'Circular import',3,{mk:'a',m:m.do}]]), 5);

them('sua', 'Gỡ mũi tên ngược', [
  'Lần trước gặp lỗi nạp thư viện, mình đổi tên tệp là xong, nhưng lần này tên chẳng có gì sai.',
  'Thứ cần sửa là {1}hướng đi tìm dữ liệu, từ nhóm tra đơn đi thẳng tới nơi giữ đơn.',
  '{2}Khi cả hai nhóm lấy dữ liệu ở đó, chẳng nhóm nào phải quay về tệp chính xin chìa nữa.',
  'Bạn thử lần theo các mũi tên xem còn đường nào quay lại không.'],
  'Move the data out of the import cycle', term(115,240,1690,260,'routers/parcels.py',m.lam,[{b:1,s:'«x:from store import PARCELS»'}],{c:62})+join.nut('m',335,745,'main.py',{w:400,h:175,c:54})+join.nut('r',950,745,'Routers',{w:430,h:175,c:54,m:m.lam})+join.day('m','r')+b(2,join.nut('s',1570,745,'store.py',{w:415,h:175,c:54,m:m.luc})+join.day('r','s',{m:m.luc})), 5);

them('doc', 'Cùng chương trình hai cách đặt', [
  'Gắn bảng xong, trạm còn phải quyết định có treo danh sách chìa cho khách xem hay không.',
  'Máy lập trình cần trang tài liệu, còn trên máy phục vụ khách có nhóm lại muốn tắt đi.',
  '{1}Mình đưa lựa chọn ấy từ bên ngoài vào lúc chạy dưới dạng một mẩu chữ có tên, gọi là {a}biến môi trường.',
  '{2}Nhờ vậy hai máy chạy cùng mã, nhưng một bên hiện trang tài liệu còn bên kia thì không.'],
  'The same code can use different settings', txt(960,265,'Same application')+doimay(300,340,1320,270,2)+b(1,md('a',txt(630,685,'SHOW_DOCS=1',m.lam))+txt(1290,685,'SHOW_DOCS=0',m.lam))+b(2,txt(630,840,'Docs on',m.luc)+txt(1290,840,'Docs off',m.nau)), 6);

them('doan2', 'Số không bằng chữ', [
  'Bạn đặt công tắc bằng chữ số không rồi dùng cách đổi thẳng chuỗi ấy sang đúng hoặc sai trong Python.',
  'Bạn đoán kết quả là sai, đúng, hay máy từ chối vì đây là chữ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Kết quả là đúng vì chuỗi ấy vẫn có ký tự bên trong.',
  'Chữ số không vẫn chiếm hẳn một chỗ, giống chiếc chìa mang số không vẫn nặng tay như thường.'],
  'What does bool("0") return?', cau3(hoiH('settings'),455,['False','True','An error'],1,'tutor/nghi'), 6);

them('bat', 'Đọc đúng công tắc', [
  'Muốn công tắc làm đúng ý mình, chương trình mẫu so chữ nhận được với chữ số một.',
  '{1}Khi mình chưa đặt gì, chương trình dùng sẵn chữ số một nên trang tài liệu được bật.',
  '{2}Khi mình đưa vào chữ số không, hai bên khác nhau và trang tài liệu tắt.',
  'Bạn để ý nhé, mình mới {a}cất tờ danh sách thôi, tay chưa hề chạm vào mấy chiếc chìa.'],
  'Compare the text with “1” explicitly', txt(960,285,'SHOW_DOCS',m.lam,66)+bang2(['Input','Compare with “1”'],[['Unset → “1”','Match · docs on',m.luc],['“0”','Different · docs off',m.nau,'a']],{tu:1,y:395,cao:530,c:56}), 6);

them('cty', 'Cất chìa theo cách nào', [
  'Người kiểm từng hàng muốn gom chìa cùng loại. Người phụ trách một kho lại muốn cầm trọn bộ của kho ấy.',
  'Trong nhóm làm phần mềm, mình cũng hỏi mỗi lần sửa hoá đơn phải mở những tệp nào.',
  '{1}Gom theo loại thì xem mọi đường rất tiện.',
  '{2}Nếu thêm một ô trên hoá đơn lần nào cũng phải sang ba thư mục, cả nhóm có thể chọn gom theo {a}việc.'],
  'Group files that change together', txt(960,275,'Which files change together?')+b(1,rail(150,375,740,2,m.lam)+txt(520,760,'By type',m.lam)+txt(520,875,'All routers',m.lam,48))+b(2,rail(1030,375,740,2,m.luc)+md('a',txt(1400,760,'By feature',m.luc))+txt(1400,875,'All invoice files',m.luc,48)), 7);

them('dem', 'Kiểm đủ từng đường', [
  'Dù xếp kiểu nào, mình vẫn cần biết đã gắn những đường nào lên bảng.',
  '{1}Bản ban đầu có một đường tra đơn và hai đường về bưu cục, cộng lại là ba.',
  '{2}Trong bài tập, bạn thêm một đường tính giá nữa thì danh sách dự kiến có {a}bốn đường.',
  'Đếm đủ mới là bước đầu, vì thay nhầm một chìa bằng chiếc khác thì tổng số vẫn đẹp như thường.'],
  'Count the routes before and after pricing', txt(960,275,'Expected routes')+phan(160,400,1600,155,[['Parcel',1,m.lam,1],['Depots',2,m.luc,1],['Price',1,m.nau,2]],{tong:4})+b(1,txt(525,740,'1 + 2 = 3',m.lam,70))+b(2,md('a',txt(1385,740,'3 + 1 = 4',m.nau,70))), 7);

them('kexau', 'Chiếc chìa bỏ quên', [
  'Đến đây mới thấy chiếc chìa thừa của ca tối từ đâu ra.',
  'Một bạn thêm đường xem danh sách người để tìm lỗi, rồi quên tháo trước khi phát hành.',
  '{1}Người ngoài biết đường ấy có thể gọi và thấy thông tin lẽ ra chỉ dùng bên trong.',
  '{2}Nhóm cần so từng đường với danh sách đã duyệt để phát hiện cả {a}đường mới lẫn đường biến mất.'],
  'An extra route can expose private data', tt([['Visitor','user'],['API','server'],['Team','users']],[[1,2,'Extra route',1],[2,1,'Private data',1,{tra:true,m:m.do}],[3,2,'Compare routes',2],[2,3,'New or gone',2,{mk:'a',m:m.nau}]]), 7);

them('an', 'Kê đủ vẫn thiếu', [
  'Có bạn bảo cứ cất tờ danh sách đi là chẳng ai dùng được chìa thừa nữa.',
  'Mình thử nhìn từ phía ứng dụng nhé, {1}một đường có thể được gắn vào mà không xuất hiện trong bản mô tả.',
  'Phép so dựa riêng trên bản mô tả sẽ bỏ qua đường ấy dù người biết địa chỉ vẫn có thể gọi.',
  '{2}Mình kiểm cả {a}những đường đã gắn trong từng nhóm. Chỉ so địa chỉ thì dễ sót phương thức khác dùng chung địa chỉ.'],
  'The documentation can omit a live route', txt(380,350,'Documented',m.lam)+lo(725,235,880,205,5,4,m.lam)+b(1,txt(380,665,'Registered',m.nau)+lo(725,555,880,205,5,5,m.nau)+bt('key-round',1519,657,112,m.do))+b(2,md('a',txt(960,895,'Check inside each router too',m.luc))), 7);

them('pv', 'Câu hỏi phỏng vấn', [
  '“Báo cáo không có đường lạ, vậy em yên tâm cho khách dùng chưa?”',
  '{1}Em muốn biết báo cáo lấy danh sách từ đâu vì tài liệu có thể thiếu đường đang mở.',
  'Em sẽ kiểm cả phương thức lẫn địa chỉ của {a}từng đường đã gắn, rồi nói rõ phạm vi đã kiểm.',
  '{2}Nếu em bảo tắt trang tài liệu là đủ thì em mới cất danh sách, còn chìa vẫn treo nguyên.'],
  '“Does a clean report prove every route is safe?”', pvH('key-round','Check registered routes','“Just hide the docs”'), 8);

them('bt', 'Thử trong bản riêng', [
  'Bạn có bốn mươi phút để thử trong bản riêng, trước hết tách hàm tính phí và đối chiếu kết quả với bài trước.',
  'Tiếp theo, viết phép so danh sách được duyệt với bản mô tả rồi thử thêm và bớt một đường.',
  'Cuối cùng, dùng dữ liệu giả kiểm xem điều gì xảy ra khi đường thử không lên tài liệu.',
  'Bạn sẽ tìm thêm bằng chứng ở đâu trước khi ký tên cuối trang?'],
  'Can your check find a missing or extra key?', viec('40 minutes · isolated practice',['Move pricing and compare fees','Check added and missing routes','Try a route omitted from the docs'],'coder/viet'), 8);

them('tom', 'Hạ bảng cuối ca', [
  '{1}Mỗi nhóm đường là một hàng móc gắn vào ứng dụng, với phần đầu địa chỉ chỉ ghi một lần.',
  '{2}Mình cho phần nhận yêu cầu dùng luật tính tiền, tránh để luật phải gọi ngược lên.',
  '{3}Lựa chọn riêng từng máy đi vào từ bên ngoài.',
  '{4}Lúc kiểm thì nhớ nhìn cả móc thật để khỏi ký nhầm như mình nhé.',
  'Bài sau, mã đơn và cân nặng cùng gửi qua địa chỉ, vì sao mỗi thứ lại nằm một chỗ?'],
  'Start at the hooks when you check the board', tom4([['link','Routers','One prefix',m.lam,m.nenLam],['wrench','Rules','One-way imports',m.luc,m.nenLuc],['settings','Settings','From outside',m.cam,m.nenCam],['key-round','Audit','Check live routes',m.do,m.nenDo]],'coder/mung','Next: path, query').replaceAll('font-size="38"','font-size="44"'), 8);
