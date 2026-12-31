import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 3.1 — Hai nhóm xin bản đồ. Số lấy từ: goc/fa-3-1.vi.txt, thử tra đơn và đồng hồ.
export const meta = {so:'3.1',slug:'03-01-depends-co-ban',web:'fa-3-1-depends-co-ban',ten:'Depends căn bản',en:'Depends basics',icon:'🗺️',moc:'Depends',sau:'3.2 · Tiêm session cơ sở dữ liệu',chuong:CH[3],
  bar:[['map','The map'],['package','Find it'],['code','Pass a function'],['clock','One request'],['calculator','Count calls'],['shield','Group checks'],['users','Team review'],['flag','Try it']],
  hoi:['Hai nơi cùng xin giờ, đồng hồ chạy mấy lần?', 'Mặc định một lần trong cùng yêu cầu ở ví dụ này.', 'Sang yêu cầu khác thì lấy lại.'],lienKet:[]};
const label=(x,y,t,color=m.xam,c=60)=>T(x,y,t,{c,m:color,giua:true});
const routeMap=(x,y)=>hop(x-235,y-160,470,320,{n:'#fff3d7',v:m.nau})+
  '<path d="M'+(x-160)+' '+(y+80)+' q250 -50 130 -120 t170 -50" stroke="'+m.nau+'" stroke-width="12" stroke-dasharray="18 14" fill="none"/>'+
  bt('tent',x-155,y+70,100,m.luc)+bt('map-pin',x+145,y-85,94,m.do);
const lookup=sodo(), tree=sodo(), office=sodo();
const node=(s,id,x,y,t,ic,color)=>s.nut(id,x,y,t,{ic,w:445,h:210,c:54,m:color});

them('on', 'Hai bản đồ', [
  '“Bạn dẫn đường ơi, sao lều lại ở bên kia suối?”',
  'Mình giơ bản đồ lên, bạn dựng lều cũng giơ một tấm, mà hai dấu tròn nằm ở hai bờ khác nhau.',
  'Trời sắp tối, mình chỉ còn đủ sáng để tìm chỗ cắm trại một lần thôi.',
  'Mình sẽ chỉ bạn cách cho hai phần của chương trình cùng nhận đúng thứ cần dùng từ một chỗ.'],
  bia('Depends\nbasics','Who brings the map?',bt('map',1440,350,250,m.cam)+nv('buddy/lo',1440,945,440)));

them('ban', 'Một tấm cho cả chuyến', [
  'Ở câu lạc bộ, từ giờ nhóm dẫn đường và nhóm dựng lều chỉ việc ghi bản đồ vào danh sách.',
  '{1}Bạn phụ trách chuyến đi nhờ người biết đường đánh dấu bãi trại, rồi trải {a}một tấm cho cả hai nhóm cùng xem.',
  'Ai lo dựng lều thì cứ lo dựng lều.',
  'Mình đã thử vừa căng dây vừa gấp bản đồ, kết quả là gấp luôn cả dây vào trong.'],
  'Both teams ask for the same map',bt('compass',330,475,220,m.lam)+label(330,720,'Guides')+bt('tent',1590,475,220,m.luc)+label(1590,720,'Tent crew')+b(1,routeMap(960,490)+ten(480,490,690,490)+ten(1440,490,1230,490)+md('a',label(960,830,'One trip, one map',m.nau))), 1);

them('tim', 'Hai đường cùng tìm đơn', [
  'Ở hãng giao hàng giả định Sao Mai Express, khách có thể hỏi trạng thái đơn hoặc xem các sự kiện trên đường giao.',
  'Cả hai đường đều phải tìm đơn theo mã trước khi trả lời.',
  '{1}Nếu mình chép đoạn tìm vào từng đường, đến lần thêm đường mới rất dễ quên báo khi thiếu đơn.',
  'Mình gom việc ấy vào {a}một hàm để hai đường cùng xin đơn đã tìm thấy.'],
  'Two routes need one lookup rule',node(lookup,'s',370,370,'Status','search',m.lam)+node(lookup,'h',370,770,'Story','history',m.luc)+b(1,node(lookup,'p',1550,570,'Find parcel','package',m.nau)+lookup.day('s','p')+lookup.day('h','p')+md('a',label(1520,810,'One function',m.nau))), 1);

them('tra', 'Từ mã đến đơn', [
  'Để tìm được đơn, hàm cần biết mã nằm ngay trong địa chỉ khách gọi.',
  'FastAPI đọc mã ở đó và kiểm tra xem mã có đúng tiền tố quy định kèm bốn chữ số không.',
  '{1}Với mã hợp lệ và có trong danh sách, hàm lấy ra {a}cả đơn để trao lại.',
  'Nhờ vậy, phần hỏi trạng thái chỉ việc đọc trạng thái, chẳng phải tìm thêm lần nào.'],
  'The lookup returns the whole parcel',term(110,240,1070,400,'Lookup',m.lam,['    if code not in PARCELS:','        …',{b:1,s:'    return «x#a:PARCELS[code]»'}])+b(1,bt('package',1500,400,190,m.luc)+label(1500,600,'SM-2002',m.luc)+banner(755,155,'check','200 OK     "status": "returned"',m.luc)), 2);

them('doan1', 'Mã nào bị chặn', [
  'Một khách bỏ mất phần đầu của mã, khách kia gõ đúng dạng nhưng mã lại chẳng có trong danh sách.',
  'Cả hai cùng nhận lỗi không tìm thấy, cùng nhận lỗi sai dạng, hay mỗi người một lỗi?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mỗi người một lỗi, vì mã sai dạng đã bị chặn trước khi hàm tìm đơn được chạy.',
  'Muốn kết luận không tìm thấy thì ít nhất mình cũng phải đi tìm đã.'],
  'What happens to the two bad codes?',cau3(label(960,330,'2002     vs     SM-0001',m.lam,84),470,['Both get 404','Both get 422','Different errors'],2,'tutor/nghi'), 2);

them('chan', 'Dừng trước đường chính', [
  'Bạn lần theo hai lượt gọi từ trái sang phải nhé.',
  'Mã chỉ có số bị trả về ngay vì dữ liệu không hợp lệ.',
  '{1}Còn mã đúng dạng đi tiếp tới hàm tìm, nhưng hàm báo {a}không có đơn rồi dừng ở đó.',
  'Dù khách muốn xem cả hành trình, chẳng có dòng nào trong thân hàm kể hành trình được chạy ở lượt thứ hai này.'],
  'Both requests stop before the handler',tt([['Client','phone'],['Format','filter',m.cam],['Lookup','search',m.luc]],[[1,2,'2002',0],[2,1,'422',0,{m:m.do}],[1,2,'SM-0001',1],[2,3,'SM-0001',1],[3,1,'404 Not Found',1,{m:m.do,mk:'a'}]]), 2);

them('khai', 'Ghi nhu cầu', [
  'Vậy hai đường xin đơn bằng cách nào mà mình chẳng thấy lời gọi hàm tìm trong thân hàm?',
  'Bạn nhìn tên kiểu dùng chung ở hai dòng khai báo nhé.',
  '{1}Trong phần định nghĩa kiểu ấy, mình dùng {a}Depends để chỉ hàm cần gọi trước.',
  'Khi có yêu cầu, FastAPI gọi giúp rồi đặt kết quả vào đúng tham số, như bạn phụ trách đặt bản đồ trước mặt mình.'],
  'Both parameters ask for a Parcel',term(100,225,1050,475,'Routes',m.lam,['@app.get("/parcels/{code}/status")','def status(parcel: Parcel):','    …','@app.get("/parcels/{code}/story")','def story(parcel: Parcel):','    …'])+b(1,bt('package',1480,370,170,m.cam)+label(1480,590,'Parcel',m.nau,76)+banner(775,145,'search','Parcel = Annotated[dict, Depends(find_parcel)]',m.luc,{mk:'a'})), 3);

them('ten', 'Tên của cách làm', [
  'Thứ hàm cần được trao để làm việc gọi là một dependency.',
  '{1}Việc bên ngoài chuẩn bị rồi đưa thứ ấy vào tận tay hàm có tên là {a}dependency injection.',
  'Bạn thử lấy ngón tay che phần đi tìm đơn đi.',
  'Nếu vẫn kể được đường này làm gì khi có sẵn đơn, bạn đã tách việc chuẩn bị khỏi việc chính.'],
  'FastAPI supplies the argument',bt('package',310,475,240,m.cam)+label(310,710,'Dependency',m.nau)+b(1,mt(510,475,1390,475,'FastAPI',m.lam,{c:62,dy:-70})+bt('code',1570,475,245,m.luc)+label(1570,710,'Handler',m.luc)+md('a',label(960,875,'Dependency injection',m.lam,70))), 3);

them('ngoac', 'Đừng gọi sớm', [
  'Có lần mình tiện tay thêm ngoặc sau tên hàm tìm, nhìn rất ra dáng người biết gọi hàm.',
  'Khổ nỗi Python gọi thật, ngay khi đọc phần khai báo.',
  '{1}Hàm tìm cần mã đơn mà mình lại gọi thiếu đối số, nên ứng dụng chẳng khởi động được.',
  'Lúc khai báo, mình đưa chính hàm tìm cho FastAPI để khi có yêu cầu mới {a}gọi hàm.'],
  'When should the lookup run?',truc(280,550,1360,[[0,'Import',m.lam],[1,'Request',m.luc]],{c:52})+bt('code',280,390,170,m.lam)+label(450,810,'Pass find_parcel',m.lam)+b(1,bt('check',1640,390,170,m.luc)+md('a',label(1420,810,'Call with code',m.luc))), 3);

them('dem', 'Đồng hồ đặc biệt', [
  'Để thấy lúc nào hàm thực sự chạy, mình dùng một chiếc đồng hồ hơi kỳ.',
  'Mỗi lần có người nhìn, đồng hồ in một lời nhắc rồi {a}tăng số đếm cho lần sau.',
  '{1}Lần đầu đọc được một, lần tiếp theo sẽ là hai.',
  'Bạn đừng dùng chiếc này để canh giờ về trại nhé, càng sốt ruột nhìn nhiều thì càng mau đến giờ về.'],
  'Each clock call leaves a trace',term(100,300,1220,485,'Python',m.lam,['ticks = count(1)','def clock() -> int:','    print("  somebody looks at the clock")','    return «v#a:next(ticks)»'])+b(1,bt('clock',1580,430,220,m.cam)+label(1580,690,'1, 2, ...',m.nau,74)), 4);

them('nhanh', 'Ai cần giờ', [
  'Ở trại, bạn ghi giờ bắt đầu ca trực và bạn đóng dấu thời gian đều xin giờ từ chiếc đồng hồ ấy.',
  'Trong chương trình, mỗi bạn là một hàm chuẩn bị thông tin cho đường chính.',
  '{1}Cả hai hàm ấy đều cần {a}hàm đọc giờ.',
  'Muốn trả lời cho khách, mình phải có giờ trước, rồi mới ghi được ca trực và đóng được dấu.'],
  'A dependency can ask for another one',node(tree,'r',350,570,'Route','code',m.lam)+node(tree,'s',960,355,'Shift','calendar',m.nau)+node(tree,'t',960,775,'Stamp','stamp',m.nau)+tree.day('r','s')+tree.day('r','t')+b(1,node(tree,'c',1570,570,'Clock','clock',m.luc)+tree.day('s','c')+tree.day('t','c')+md('a',label(1570,830,'Shared need',m.luc,54))), 4);

them('doan2', 'Đếm lời nhắc', [
  'Giờ bạn gửi đúng một yêu cầu đầu tiên cho đường cần cả giờ vào ca lẫn dấu thời gian.',
  'Trên màn hình sẽ có hai lời nhắc nhìn đồng hồ, một lời nhắc hay chẳng có lời nào?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỉ một thôi, vì mặc định FastAPI giữ kết quả vừa lấy trong yêu cầu này.',
  'Hai chỗ cùng xin, nhưng chỗ sau đã có sẵn giờ để dùng rồi.'],
  'How many messages on the first request?',cau3(hoiH('clock'),470,['Two messages','One message','No messages'],1,'researcher/nghi'), 4);

them('lai', 'Sang lượt mới', [
  'Bạn nhìn hai số một trong kết quả đầu tiên, một cho ca trực, một cho dấu thời gian.',
  '{1}Bây giờ gọi lại đúng đường đó, cả hai số đều đổi thành {a}hai.',
  'Chỗ giữ kết quả để dùng lại gọi là bộ nhớ đệm.',
  'Với cách giữ này, yêu cầu sau không lấy giờ của yêu cầu trước, cũng như chuyến đi mới phải xin lại bản đồ.'],
  'A new request gets a fresh reading',term(100,235,1180,595,'Lab output',m.lam,['/shared','  somebody looks at the clock',"  [\'shift begun at 1\', \'stamped at 1\']",{b:1,s:'/shared'},{b:1,s:'  somebody looks at the clock'},{b:1,s:"  [\'shift begun at 2\', \'stamped at «x#a:2»\']"}])+dongho(1550,380,134,1,'1',m.cam)+b(1,dongho(1550,750,134,1,'2',m.luc)), 4);

them('rieng', 'Cần giờ mới', [
  'Nhưng nếu người đóng dấu muốn xem giờ ngay lúc đóng thì sao?',
  'Ở lượt thứ ba trong bài thử, riêng nhánh đóng dấu được dặn bỏ qua kết quả đã giữ.',
  '{1}Ca trực lấy số ba, rồi dấu nhận {a}số bốn vì đồng hồ phải chạy thêm lần nữa.',
  'Bạn chỉ nên chọn cách này khi cần lấy mới, vì công đi lấy cũng phải trả thêm.'],
  'The stamp can request a fresh reading',tt([['Shift','calendar'],['Clock','clock',m.nau],['Stamp','stamp',m.luc]],[[1,2,'Read',0],[2,1,'3',0,{tra:true}],[3,2,'use_cache=False',1],[2,3,'4',1,{tra:true,mk:'a'}]]), 5);

them('tinh', 'Ba lượt gọi', [
  'Mình đếm lại công lấy giờ trong bài thử bằng cách đếm lời nhắc in ra nhé.',
  'Hai yêu cầu đầu, mỗi yêu cầu một lần, cộng lại là hai.',
  '{1}Yêu cầu cuối cần thêm hai lần nữa, vậy tổng cộng {a}bốn lần nhìn đồng hồ.',
  'Khách chỉ gửi ba yêu cầu, nên nhìn số yêu cầu thôi thì bạn chưa biết bên trong phải làm bao nhiêu việc.'],
  'Three lab requests cost four readings',label(960,315,'Clock calls per request')+phan(135,450,1650,185,[['First: 1',1,m.lam],['Second: 1',1,m.luc],['Last: 2',2,m.nau,1]])+b(1,md('a',label(960,825,'1 + 1 + 2 = 4 calls',m.nau,86))), 5);

them('nhom', 'Kiểm cả nhóm', [
  'Có lúc cả nhóm chỉ cần qua một phép kiểm, chẳng ai cần cầm kết quả về.',
  'Mình gom các đường của văn phòng lại bằng một bộ định tuyến, gọi là router.',
  '{1}Gắn phép kiểm vào đây thì {a}đường mới thêm vào nhóm cũng phải qua kiểm tra.',
  'Gắn rộng ra cả ứng dụng thì ngay cả đường báo máy còn hoạt động cũng có thể bị chặn.'],
  'The router checks new routes too',node(office,'o',370,560,'Office','shield',m.nau)+node(office,'t',1510,360,'Takings','coins',m.lam)+office.day('o','t')+b(1,node(office,'n',1510,765,'New route','plus',m.luc)+office.day('o','n')+md('a',label(410,830,'Same check',m.luc))), 6);

them('kexau', 'Ai xem được sơ đồ', [
  'Người lạ thử mở tài liệu tự sinh để tìm những đường văn phòng mình ít để ý.',
  'Trong bài thử, dù các đường tự viết có kiểm tra chung, cả tài liệu lẫn bản mô tả máy đọc được vẫn {a}mở được.',
  '{1}Nhóm cần quyết định ai được xem, có thể tắt cả hai khi không cần.',
  'Dù giấu tài liệu, mình vẫn phải kiểm quyền trên chính đường nhận yêu cầu.'],
  'App checks can leave the docs visible',tt([['Visitor','user'],['App','server']],[[1,2,'/docs',0],[2,1,'200 OK',0,{tra:true}],[1,2,'/openapi.json',0],[2,1,'200 OK',0,{tra:true,mk:'a'}]],{cao:525})+b(1,banner(780,150,'shield','Control docs access and protect each route',m.luc)), 6);

them('cty', 'Soát đường mới', [
  'Khi nhóm mình ở Sao Mai duyệt một đường mới, người đọc mã hỏi ngay đường này thuộc nhóm nào.',
  'Đường xem tiền thu phải qua phép kiểm của văn phòng, còn đường tra đơn cần nhận hẳn đơn.',
  '{1}Riêng ví dụ văn phòng chỉ so một dòng thông tin khách gửi kèm, gọi là {a}header.',
  'Khách tự ghi được dòng ấy nên nhóm chưa thể dùng cách này để xác thực thật.'],
  'A client can write the office header',bang2(['Office demo','Response'],[['No X-Desk','403 Forbidden',m.do],['X-Desk: office','200 OK',m.luc]],{cao:465})+b(1,banner(750,160,'triangle-alert','A header alone proves no identity',m.do,{mk:'a'})), 7);

them('pv', 'Phỏng vấn', [
  '“Em gắn phép kiểm vào nhóm rồi, sao còn khai tham số ở đường tra đơn?”',
  '{1}Em cần dùng {a}đơn tìm được để trả lời, nên em xin kết quả ngay trong tham số.',
  'Còn khi chỉ cần chặn người không đủ quyền thì em có thể đặt phép kiểm chung cho nhóm.',
  '{2}Nếu em đáp cứ đặt hết ở nhóm cho gọn, em chưa giải thích được đơn vào tay hàm bằng cách nào.'],
  '“Why ask for a parameter?”',pvH('package','A parameter receives the parcel.','“Put everything on the router.”'), 7);

them('bt', 'Kệ của bạn', [
  'Đến lượt bạn sắp kệ cho từng kho nhé.',
  'Trước hết, gom việc lấy đơn theo kho và báo kho lạ vào một hàm, rồi tách riêng cách chọn một trang.',
  'Tiếp theo, cho đường xem kệ dùng cả hai phần, còn đường tìm đơn nặng nhất chỉ xin các đơn của kho.',
  'Cuối cùng, thử một kho lạ trên cả hai đường và kiểm xem bạn chỉ viết lỗi không tìm thấy ở một chỗ chưa.'],
  'Test both routes with an unknown depot',viec('Build a depot shelf',['Separate rows and paging','Share rows with the heaviest lookup','Try DN twice, find one 404 rule'],'coder/viet'), 8);

them('tom', 'Gấp bản đồ', [
  '{1}Mỗi nhóm ghi thứ cần dùng, mỗi đường khai thứ muốn nhận.',
  '{2}Mình đưa tên hàm để đến khi có yêu cầu mới đi lấy.',
  '{3}Cùng một chuyến thì hai nhóm xem chung bản đồ, sang yêu cầu mới thì hàm đọc giờ chạy lại.',
  '{4}Phép kiểm chung có thể đặt ở nhóm đường.',
  'Nhưng nếu thứ được trao là một phiên làm việc với cơ sở dữ liệu, ai sẽ đóng phiên khi xong việc?'],
  'One map for this trip',tom4([['map','Declare','What you need',m.lam,m.nenLam],['code','Pass','The function',m.nau,m.nen],['clock','Reuse','This request',m.luc,m.nenLuc],['shield','Group','Shared checks',m.cam,m.nen]],'coder/mung','Next: sessions').replaceAll('font-size="38"','font-size="44"'), 8);
