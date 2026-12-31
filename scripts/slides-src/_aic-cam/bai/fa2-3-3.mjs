import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 3.3 — Dây đeo và số lều. Số lấy từ: goc/fa-3-3.vi.txt, bảng quyền và thử vai.
export const meta={so:'3.3',slug:'03-03-auth-dep',web:'fa-3-3-auth-dep',ten:'Xác thực bằng dependency',en:'Auth as a dependency',icon:'⛺',moc:'Xác thực',sau:'3.4 · Dependency dạng class và ghi đè khi test',chuong:CH[3],
 bar:[['tent','Tent check'],['user','Who'],['users','Role'],['package','Which parcel'],['table','Access table'],['shield','Proof'],['message-circle','Interview'],['flag','Your turn']],lienKet:[],
 hoi:['Biết người hỏi là khách thì cho xem mọi đơn à?','Cần so người gửi trên từng đơn với khách đang hỏi.','Trong ví dụ, đơn người khác và mã lạ đều báo không tìm thấy.']};
const ink=(x,y,s,col=m.xam,c=58)=>T(x,y,s,{c,m:col,giua:true});
const badge=(x,y,s,col)=>'<path d="M'+(x-110)+' '+y+'l110 155 110 -155" stroke="'+col+'" stroke-width="34" fill="none"/>'+hop(x-196,y+150,392,236,{v:col,n:'#fffaf2',day:9})+bt('user',x,y+218,88,col)+ink(x,y+323,s,col,64);
const roles=sodo(), pair=sodo(), proxy=sodo();
const box=(s,id,x,y,t,ic,col=m.lam)=>s.nut(id,x,y,t,{ic,w:425,h:215,m:col,c:52});
const matrix=[['C10',1,0,0,0],['C08',0,1,1,0],['D09',1,0,0,0],['D07',0,1,0,0],['P01',0,1,0,0],['P02',0,0,1,0],['P03',1,0,0,0],['Q01',1,1,1,0]];
const row=([who,...cells],i)=>ink(240,345+80*i,who,m.xam,48)+cells.map((v,j)=>hop(410+j*348,310+80*i,320,70,{r:14,n:v?'#dcf3df':'#f2f2f2'})+ink(570+348*j,345+i*80,v?'200':'404',v?m.luc:m.xam,46)).join('');

them('on', 'Chui nhầm lều', [
  'Bạn trực vừa kéo khoá lều đã thấy mình ngồi xếp túi ngủ của người khác.',
  'Mình còn tự tin giơ thẻ trại viên lên để chứng minh mình ở đúng chỗ.',
  'Trên thẻ có tên mình thật, chỉ có số lều là khác.',
  'Mình sẽ chỉ bạn cách kiểm tra người đang hỏi và cả quyền xem đúng đơn người ấy muốn mở.'],
  bia('Wrong tent','Who can see this parcel?',bt('tent',1450,335,235,m.luc)+nv('reviewer/ngac',1450,945,445)));

them('the', 'Đọc hết tấm thẻ', [
  'Bạn trực hỏi tên để dò danh sách, rồi xem mình là trại viên hay người phụ trách.',
  '{1}Đến khi mình xin vào lều, bạn còn phải so {a}số lều được phân với số in trên cửa.',
  'Mình đã trả lời rất trôi chảy hai câu đầu.',
  'Giá như câu cuối cũng được tính điểm trung bình thì tối ấy mình đỡ phải ôm túi ngủ đi một vòng.'],
  'The right name can lead to the wrong tent',badge(400,280,'Camper',m.lam)+b(1,md('a',ink(400,810,'Tent 1',m.lam))+bt('tent',1510,485,370,m.nau)+ink(1510,810,'Tent 2',m.nau)+tron('x',960,550,103,m.do)), 1);

them('ai', 'Tra người hỏi', [
  'Ở Sao Mai, danh sách mẫu có hai mươi ba người, mỗi người có mã riêng.',
  'Trong bài thử, người gọi ghi mã vào một dòng thông tin gửi kèm yêu cầu, gọi là header.',
  '{1}Hàm đầu tiên lấy mã đó dò danh sách, tìm thấy thì trao lại {a}hồ sơ người dùng.',
  'Bạn để ý đây mới là cách tra theo lời tự khai, ai cũng có thể viết lên tấm thẻ ấy.'],
  'The lab looks up a claimed ID',term(110,245,1000,450,'Lookup',m.lam,['    if x_user not in PEOPLE:','        …',{b:1,s:'    return «x#a:PEOPLE[x_user]»'}])+badge(1490,250,'D06',m.lam)+b(1,banner(775,155,'user','X-User: D06      200 OK      driver      SG',m.luc)), 2);

them('la', 'Thẻ trống và thẻ lạ', [
  'Bạn thử bỏ hẳn thẻ đi rồi thử lại với một mã không ai trong danh sách có.',
  'Cả hai lần dịch vụ đều hỏi mình là ai, vì chẳng tìm được hồ sơ nào để trao.',
  '{1}Trên hình là {a}mã lỗi chưa xác thực.',
  'Nếu đã không biết người đang hỏi thì chưa có cơ sở để xét vai trò của người ấy.'],
  'Missing and unknown IDs get the same reply',tt([['Caller','phone'],['Lookup','search',m.lam]],[[1,2,'No header',0],[2,1,'401 Unauthorized',1,{m:m.do,mk:'a'}],[1,2,'X-User: X99',1],[2,1,'401 Unauthorized',1,{m:m.do}]]), 2);

them('nhan', 'Chỉ nhận hồ sơ', [
  'Khi tìm được người, mình muốn mọi đường cần hồ sơ đều dùng được kết quả ấy.',
  'Mình đặt một tên ngắn cho kiểu người kèm lời nhờ FastAPI gọi hàm tìm.',
  '{1}Từ đây, đường xem thông tin cá nhân chỉ khai {a}tham số nhận hồ sơ rồi trả về.',
  'Đến lúc thay cách kiểm danh tính, mình sửa phần đi tìm người mà vẫn giữ cách nhận này.'],
  'The route receives a person',term(105,270,1250,555,'Profile',m.lam,['@app.get("/me")',{b:1,s:'def me(«x#a:me: Me») -> Person:'},{b:1,s:'    return me'}])+ink(715,885,'Me uses Depends(get_person)',m.lam)+b(1,bt('user',1580,450,185,m.luc)+ink(1580,675,'200 OK',m.luc)), 2);

them('doan1', 'Cùng một điều phối', [
  'Một điều phối viên trong bài thử vừa xem được tiền thu, bây giờ dùng đúng thẻ ấy để xin xoá khách hàng.',
  'Hệ thống cho xoá, hỏi lại danh tính hay từ chối vì thiếu quyền?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Hệ thống từ chối vì thiếu quyền, bởi chỉ quản lý mới được xoá.',
  'Mã trên thẻ vẫn khớp hồ sơ điều phối, nên hỏi lại tên cũng chẳng biến điều phối thành quản lý.'],
  'Can P01 delete a customer after viewing takings?',cau3(hoiH('users'),465,['Allow deletion','Ask for identity again','Deny permission'],2,'builder/nghi'), 3);

them('vai', 'Quyền gắn với việc', [
  'Việc xét người này được làm gì gọi là phân quyền.',
  'Ở đây, quản lý và điều phối cùng xem được tiền thu, còn khách thì bị từ chối.',
  '{1}Cho nên cùng là điều phối, lúc xem tiền thì được, lúc xoá khách lại {a}không đủ quyền.',
  'Mình phải hỏi tên trước vì hàm kiểm vai cần chính hồ sơ vừa tìm được.'],
  'One role can have different permissions',box(roles,'p',340,565,'Dispatcher','user')+box(roles,'v',1510,355,'Takings','coins',m.luc)+roles.day('p','v',{t:'200 OK',c:48,m:m.luc})+b(1,box(roles,'d',1510,785,'Delete','trash',m.do)+roles.day('p','d',{t:'403 Forbidden',c:46,m:m.do,mk:'a'})), 3);

them('tao', 'Tạo phép kiểm', [
  'Mình không muốn viết lại cả hàm chỉ vì danh sách vai được phép thay đổi theo công việc.',
  'Vì vậy mình viết một hàm nhận danh sách vai rồi tạo ra {a}hàm kiểm dành cho việc đó.',
  '{1}Khi có yêu cầu, hàm bên trong nhận hồ sơ và so vai với danh sách đã chọn.',
  'Vai phù hợp thì hồ sơ đi tiếp, nên đường xem tiền biết ai vừa hỏi.'],
  'Build a check for each allowed set',term(115,225,1185,660,'Role factory',m.lam,['def allow(*roles: str):','    def «v#a:check»(me: Me) -> Person:',{b:1,s:'        if me.role not in roles:'},{b:1,s:'            …'},{b:1,s:'        return me'},'    return check'])+b(1,den(1560,245,425,'xanh')+ink(1560,790,'Role accepted',m.luc,53)), 3);

them('thu', 'Dừng ở đâu', [
  'Mình thử tháo thẻ rồi xin xem tiền thu để bạn thấy hàm nào chưa cần chạy.',
  'Không tìm ra người, chương trình dừng ở bước đầu.',
  '{1}Giờ đeo thẻ khách vào nhé, lần này hồ sơ tới được {a}hàm kiểm vai nhưng vẫn chưa tới đường xem tiền.',
  'Nhìn hai lỗi khác nhau, mình biết cần xem lại bước nào trước.'],
  'Where does the takings request stop?',tt([['Client','phone'],['Identity','user'],['Role','users',m.nau]],[[1,2,'No badge',0],[2,1,'401',0,{m:m.do}],[1,2,'C01',1],[2,3,'Customer',1,{mk:'a'}],[3,1,'403',1,{m:m.do}]]), 3);

them('ngoac', 'Hai thời điểm', [
  'Nhưng ở bài đầu mình dặn bạn đừng thêm ngoặc sau tên hàm, sao ở đây lại gọi hàm ngay?',
  'Vì lúc khai báo, mình chỉ gọi hàm tạo để nhận về {a}một hàm kiểm, giống như đã có sẵn hàm tìm người.',
  '{1}Đến khi khách gửi yêu cầu, FastAPI mới gọi hàm kiểm ấy.',
  'Bạn cứ hỏi thứ mình đưa cho Depends có còn gọi được không là sẽ phân biệt được.'],
  'Build now, check on the request',truc(355,555,1220,[[0,'Declaration'],[1,'Request']],{c:50})+ink(405,360,'allow("manager")',m.nau)+md('a',ink(405,805,'Returns check',m.nau))+b(1,ink(1510,360,'FastAPI',m.lam)+ink(1510,805,'Calls check',m.lam)), 3);

them('mon', 'Quay lại số lều', [
  'Đến đây mình vẫn có thể đi nhầm lều, vì vai trại viên chẳng nói mình ngủ lều nào.',
  'Với đơn hàng cũng vậy, biết khách được xem đơn chưa đủ để cho khách xem tên người nhận của bất kỳ đơn nào.',
  '{1}Mình phải đặt {a}hồ sơ người hỏi cạnh chính đơn đang được tra.',
  'Thiếu một trong hai thì không so được người gửi trên đơn với khách đang hỏi.'],
  'Which parcel belongs to this customer?',box(pair,'p',365,350,'Person','user')+box(pair,'o',365,790,'Parcel','package',m.nau)+b(1,box(pair,'c',1510,575,'Compare','search',m.luc)+pair.day('p','c',{t:'Person ID',c:46,mk:'a'})+pair.day('o','c',{t:'Sender ID',c:46})), 4);

them('so', 'Mỗi vai so một chỗ', [
  'Bạn nhìn hai dòng trả kết quả so sánh nhé.',
  'Với khách, mình so mã người gửi, còn với tài xế thì so {a}mã người được giao chở đơn ấy.',
  '{1}Điều phối viên lại phải cùng kho với đơn, riêng quản lý trong ví dụ được xem mọi đơn có thật.',
  'Như vậy chỉ cần đổi đơn đang hỏi, cùng một người cũng có thể nhận câu trả lời khác.'],
  'Match the field that belongs to the role',term(105,230,1300,510,'Parcel policy',m.lam,['    if me.role == "customer":','        return parcel["sender"] == me.id','    if me.role == "driver":','        return «v#a:parcel["driver"]» == me.id'])+bt('truck',1620,445,185,m.lam)+ink(1620,635,'D09',m.lam)+b(1,banner(795,140,'building','Dispatcher: same depot     Manager: all existing parcels',m.luc,{c:47})), 4);

them('doan2', 'Đơn của người khác', [
  'Một khách có hồ sơ trong danh sách hỏi đúng mã một đơn do khách khác gửi.',
  'Theo cách làm của bài thử, dịch vụ hỏi lại danh tính, báo thiếu quyền hay báo không tìm thấy?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Lần này dịch vụ báo không tìm thấy. Nếu chỉ đơn có thật mới báo thiếu quyền thì người hỏi biết ngay mã nào tồn tại.',
  'Mình không muốn tiết lộ cả chuyện đó.'],
  'What does C08 get for SM-2001?',cau3(hoiH('package'),470,['401 Unauthorized','403 Forbidden','404 Not Found'],2,'coder/nghi'), 4);

them('giau', 'So hai lượt', [
  'Mình thử lần lượt một đơn của người khác và một mã chẳng có trong danh sách đơn.',
  'Bạn nhìn hai phản hồi nhé, cả hai cùng báo {a}không tìm thấy.',
  '{1}Người thử lần lượt nhiều mã không thể phân biệt hai trường hợp này chỉ bằng mã trạng thái.',
  'Mình vẫn phải kiểm quyền thật trước khi đưa đơn ra.'],
  'The status hides whether a private parcel exists',tt([['C08','user'],['Parcels','package',m.nau]],[[1,2,'SM-2001',0],[2,1,'404 Not Found',0,{m:m.do}],[1,2,'SM-0001',0],[2,1,'404 Not Found',0,{m:m.do,mk:'a'}],['ghi',1,'Same status',1]]), 4);

them('bang', 'Đọc ngang rồi dọc', [
  'Giờ mình trải kết quả thử ra để bạn kiểm tra từng người.',
  'Đọc ngang dòng khách đầu tiên thì chỉ ô đầu cho xem, còn dòng khách thứ hai cho xem hai đơn khác.',
  '{1}Rồi bạn kéo mắt xuống tận dòng quản lý và nhìn ngược lên {a}cột cuối nhé.',
  'Mã cuối không tồn tại, nên cả quản lý cũng không xem được mã đó.'],
  'Read across a person or down a parcel', ['SM-2001','SM-2005','SM-2011','SM-0001'].map((v,i)=>{const t=ink(570+348*i,252,v,m.lam,49);return i===3?md('a',t):t}).join('')+matrix.map((r,i)=>i<2?row(r,i):b(1,row(r,i))).join(''), 5);

them('dem', 'Đếm cả lần chặn', [
  'Mỗi hàng là một người thử bốn mã, mình có tám người trong bảng.',
  '{1}Lấy tám nhân bốn, mình cần đối chiếu {a}ba mươi hai câu trả lời với quy định đã đặt ra.',
  'Đừng bỏ qua ô bị chặn nhé, vì nếu ô ấy bỗng cho xem thì thông tin của người khác có thể đã lộ.',
  'Một bảng toàn màu xanh ở đây lại làm mình lo.'],
  'Every denial deserves a test too',luoi(200,230,350,[[4,m.lam],[4,m.nau],[4,m.lam],[4,m.nau],[4,m.lam],[4,m.nau],[4,m.lam],[4,m.nau]],{cot:4,n:32})+ink(1170,365,'8 people',m.lam,76)+ink(1170,530,'4 codes each',m.nau,76)+b(1,md('a',ink(1170,765,'8 × 4 = 32 checks',m.luc,78))), 5);

them('kexau', 'Thẻ viết tay', [
  'Có một cách qua mặt cả bảng ấy, bạn còn nhớ tấm thẻ tự ghi không?',
  'Người lạ chỉ cần điền mã quản lý là dịch vụ mẫu tra ra hồ sơ quản lý.',
  '{1}Trong hệ thống thật, dịch vụ cần tự kiểm bằng chứng có chữ ký, chẳng hạn một {a}token.',
  'Dù mình có viết chức danh bằng nét chữ đẹp đến đâu thì cũng chẳng thay được bằng chứng ấy.'],
  'A handwritten identity can be forged',badge(410,255,'Q01',m.do)+ink(410,785,'Claim',m.do)+b(1,bt('shield-check',1490,450,285,m.luc)+md('a',ink(1490,785,'Verify signed token',m.luc))+tron('x',925,480,85,m.do)), 6);

them('cty', 'Hai việc ở cổng', [
  'Nếu nhóm vận hành phải để cổng phía trước chuyển danh tính vào trong, người duyệt cần kiểm hai việc đi cùng nhau.',
  'Cổng phải xoá dòng danh tính do khách gửi trước khi đặt thông tin đã kiểm.',
  '{1}Đồng thời phải chặn đường đi thẳng tới {a}dịch vụ bên trong.',
  'Chỉ làm việc đầu thì vẫn còn người mang thẻ tự viết đi vòng qua cổng.'],
  'Strip outside claims and block direct access',box(proxy,'u',335,405,'Client','phone')+box(proxy,'g',960,405,'Gateway','shield',m.nau)+box(proxy,'s',1585,405,'Service','server',m.luc)+proxy.day('u','g')+proxy.day('g','s')+ink(960,615,'Replace header',m.nau,48)+b(1,ten(335,760,840,760,{m:m.do,net:'15 14'})+tron('x',960,760,62,m.do)+md('a',ink(1450,760,'No direct path',m.do))), 6);

them('pv', 'Phỏng vấn', [
  '“Em đã kiểm vai khách hàng rồi, vì sao còn phải đọc đơn để xét quyền?”',
  '{1}Em biết khách có thể xem đơn, nhưng em chỉ cho xem khi {a}mã người gửi trùng mã khách đang hỏi.',
  'Em thử cả đơn người khác lẫn mã không tồn tại để so kết quả.',
  '{2}Nếu em chỉ nói đã đăng nhập là đủ thì người ở lều bên cạnh cũng vào lều em được mất.'],
  '“Is the customer role enough?”',pvH('package','Match the sender ID to the caller.','“Being signed in is enough.”'), 7);

them('bt', 'Tự thử theo kho', [
  'Bạn thử viết phép kiểm cho nhóm đường của kho, để quản lý vào mọi kho còn điều phối chỉ vào kho mình.',
  'Sau đó đặt đường đếm đơn cá nhân ở ngoài nhóm ấy cho khách và tài xế.',
  'Cuối cùng, in bảng theo từng người và đổi kho trong lúc vẫn giữ nguyên mã điều phối.',
  'Bạn có thấy cùng một người được vào kho này mà bị chặn ở kho kia không?'],
  'Keep the dispatcher fixed and switch depots',viec('Build a depot policy',['Guard the depot router','Count personal parcels separately','Compare P01 in HN and HUE'],'coder/viet'), 8);

them('tom', 'Đúng lều', [
  '{1}Trước hết mình cần biết người hỏi là ai, và tấm thẻ tự ghi chỉ dùng để tập.',
  '{2}Mình kiểm vai theo việc muốn làm, {3}rồi so người với từng đơn như so số lều.',
  '{4}Cuối cùng mình thử cả những ô phải từ chối.',
  'Đến lượt người trực bộ đàm đếm số lần gọi. Thử luật một phút mà khỏi chờ một phút được không?'],
  'Check the person, action and parcel',tom4([['user','Identity','Verify proof',m.lam,m.nenLam],['users','Role','Which action?',m.nau,m.nen],['tent','Match','Which parcel?',m.luc,m.nenLuc],['table','Test','Include denials',m.cam,m.nen]],'coder/mung','Next: classes').replaceAll('font-size="38"','font-size="44"'), 8);
