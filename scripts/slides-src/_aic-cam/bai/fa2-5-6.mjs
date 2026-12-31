import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 5.6 — Lab 5, ma trận ai được làm gì. Số lấy từ: goc/fa-5-6.vi.txt, đề và thang điểm.
export const meta={so:'5.6',slug:'05-06-ma-tran-quyen',web:'fa-5-6-lab',ten:'Lab 5: ma trận ai được làm gì',en:'Lab 5: the matrix of who may do what',icon:'📋',moc:'Lab 5',chuong:CH[5],sau:'6.1 · BackgroundTasks có sẵn của FastAPI',
bar:[['clipboard-check','Duty roster'],['user','Identity'],['grid-2x2','Matrix'],['truck','Delivery'],['refresh-cw','Renewal'],['clipboard-check','Marking'],['shield','Review'],['flag','Your lab']],
hoi:['Quản lý thấy hết đơn, có được báo đã giao không?','Việc đó dành cho tài xế được giao đơn.','Còn phải xem đơn đã ở trên xe chưa.'],lienKet:[['Testing','cuongthai.com/courses/testing','do']]};

const note=(x,y,t,col=m.xam,c=54)=>T(x,y,t,{m:col,c,giua:true});
const roster=(roles,jobs)=>{
 const x=600,w=1180/roles.length;
 return roles.map((r,j)=>note(x+(j+.5)*w,295,r,m.nau,46)).join('')+
 jobs.map(([t,row],i)=>{
 const y=440+170*i;
 return T(125,y,t,{a:'start',c:48,giua:true})+row.map((v,j)=>{
 const a=x+j*w;
 return hop(a+5,y-73,w-10,146,{n:'#faf7f2',v:m.vien,day:3,r:16})+b(i+1,typeof v==='string'?note(a+w/2,y,v,m.lam,45):bt(v?'check':'x',a+w/2,y,88,v?m.luc:m.do))
 }).join('')
 }).join('')
};
them('on','Dòng bị tẩy',[
'Người gác kho bảo tàng đưa mình hai bảng phân công, cùng một nét chữ mà có một dòng khác hẳn.',
'Người vừa xin chuyển hiện vật có tên trên bản mình cầm, còn bản treo trên tường đã xoá tên rồi.',
'Mình theo bản nào đây?',
'Bạn sẽ tự lập bảng ai được làm gì cho Sao Mai, rồi thử ngay khi phân công vừa đổi.'],
bia('Whose shift\nis it?','Lab 5 · Who may do what?',bt('clipboard-check',1445,345,202,TIM)+nv('tutor/doc',1445,940,430)));

const setup=sodo();
them('nen','Chuẩn bị ca trực',[
'Trước khi phân công, mình dọn riêng một chỗ để tập nhé.', '{1}Bộ chấm sẽ xoá sạch cơ sở dữ liệu của bài thực hành này rồi tự tạo bảng.',
'{2}Bạn cần một tệp mô tả các bảng người, tài khoản và đơn hàng, cùng một tệp chứa ứng dụng.',
'{3}Bảng tài khoản chỉ giữ bản băm mật khẩu. Lúc các bảng còn trống, ứng dụng vẫn phải {a}khởi động được, giống ca trực chưa có ai đến nhận việc.'],
'Use a fresh lab database that the grader can reset',
setup.nut('grade',370,480,'Grader',{loai:'worker',w:450,h:270,c:55})+b(1,setup.nut('base',1480,480,'Lab database',{loai:'db',w:580,h:345,c:56})+setup.day('grade','base',{t:'Reset tables',c:49}))+b(2,note(960,755,'tables.py  ·  metadata      +      main.py  ·  app',m.lam))+b(3,md('a',note(960,893,'Start with empty tables',m.luc))), 1);

them('vao','Hai lần bị từ chối',[
'Việc đầu ca là nhận ra người đang hỏi. Bạn thử đăng nhập bằng một tên không có tài khoản, rồi thử tên có thật nhưng sai mật khẩu.',
'{1}Nếu cùng nghe một câu từ chối mà một lần nhanh hơn hẳn, người đứng bấm giờ vẫn có thể đoán ra sự khác biệt.',
'{2}Bộ chấm so cả thời gian, nên mình cần hai lần từ chối {a}gần ngang nhau.'],
'Compare the message and the time for both failures',
tt([['Grader','timer'],['App','server']],[[1,2,'Unknown account'],[2,1,'401 · same message',1,{m:m.do}],[1,2,'Wrong password',1],[2,1,'401 · same message',1,{m:m.do}],['ghi',1,'Similar timing',2,{mk:'a',m:m.luc}]]), 2);

them('pham','Xin làm một phần việc',[
'Nhận ra người rồi, mình mới xem người ấy xin làm gì. Ví dụ người trực chỉ xin kiểm kê, dù bình thường còn được chuyển hiện vật.',
'{1}Ở Sao Mai, khi đăng nhập bạn cũng có thể xin riêng quyền đọc đơn. Những quyền mình xin cấp hợp thành phạm vi yêu cầu, gọi là scope.',
'{2}Trong số quyền mình xin, máy chỉ cấp {a}quyền mà vai trò cho phép.','Nếu không xin cụ thể thì mình nhận đủ quyền của vai trò.'],
'A request can narrow what a role allows',
note(960,270,'Driver · role permissions')+phan(210,355,1500,140,[['Read parcels',1,m.lam],['Write parcels',1,m.nau]])+b(1,note(585,600,'Requested scope',m.lam))+b(2,phan(210,700,750,145,[['Read only',1,m.luc,null,'a']])+note(1335,770,'Write omitted',m.nhat)), 2);

them('doan1','Tên biến mất',[
'Quay lại dòng bị xoá nhé. Lần này chỉ tài khoản bị xoá, hồ sơ vẫn còn và giấy phép truy cập vẫn còn hạn.',
'Máy cho làm tiếp, cho xem thôi, hay yêu cầu đăng nhập lại?',
'Dừng video và đoán nhé.|2.6',
'{1}Theo đề, máy phải từ chối vì tài khoản không còn.','Chỉ tra hồ sơ như ở bài làm vé có chữ ký thì chưa đủ.'],
'The account is gone but the token has time left',
cau3(hoiH('user-minus'),455,['Keep working','Read only','401 · Sign in again'],2,'researcher/nghi'), 2);

const current=sodo();
them('nay','Bản đang treo',[
'Thế nếu tài khoản vẫn còn mà người điều phối vừa chuyển bưu cục thì sao? Bản phân công đang treo mới là bản mình cần xem.',
'{1}Với mỗi yêu cầu cần vé, bạn phải biết tài khoản còn tồn tại không, rồi đối chiếu {a}vai trò và bưu cục hiện tại.',
'{2}Cái giá là phải tra lại, nhưng nhờ vậy người chuyển đi không tiếp tục xem đơn ở nơi cũ chỉ vì giấy còn hạn.'],
'Use the current role and depot on each request',
current.nut('api',400,525,'Request',{loai:'app',w:510,h:320,c:57})+current.nut('db',1500,525,'People',{loai:'db',p:'Accounts',w:530,h:365,c:58,cp:48})+b(1,current.day('api','db',{t:'Account active?',o1:-75,o2:-75,c:48})+current.day('db','api',{t:'Role + depot',mk:'a',o1:75,o2:75,m:m.luc,c:48}))+b(2,note(960,855,'Extra lookup · current assignment',m.luc)), 2);

them('bang','Kẻ bảng bằng tay',[
'Giờ bạn trải tờ giấy ngang ra, mỗi cột dành cho một vai trò, mỗi hàng là một câu hỏi.', 'Đó là ma trận quyền mình cần viết trước khi thử.',
'{1}Hàng đầu ghi phần đơn mỗi người nhìn thấy, từ đơn khách gửi tới toàn bộ đơn của quản lý.',
'{2}Thêm hàng ghi chú nội bộ, rồi {3}hàng xem tổng cước.','Hai người cùng đọc được đơn chưa chắc cùng xem được tiền.'],
'Start with what each role may see',
roster(['Customer','Driver','Dispatcher','Manager'],[['Parcels',['Sent','Assigned','Depot','All']],['Staff note',[0,1,1,1]],['Fee totals',[0,0,'Depot','All']]]), 3);

them('tao','Theo một đơn mới',[
'Mình theo một đơn mới nhé.', '{1}Khách phải đứng tên mình, người điều phối chỉ tạo ở bưu cục mình, còn quản lý tạo được ở mọi bưu cục.',
'{2}Cho quản lý thử tạo đơn với người gửi không phải khách, rồi thử riêng một mã đơn đã có.',
'{3}Khi tạo được đơn, mình cần thấy trạng thái {a}đang chờ và cước mười lăm nghìn đồng.', 'Chỉ khi đơn đã giao, bưu cục mới cộng cước ấy vào tổng, còn tiền thu hộ thì để riêng.'],
'A new parcel starts out waiting for a driver',
term(105,245,1080,495,'Python · input fields',m.lam,['class NewParcel(Form):','    …',{b:1,s:'    sender: str'},'    …',{b:1,s:'    depot: Literal["HN", "HUE", "SG"]'},'    …'])+b(2,note(1500,373,'Sender role · 422',m.do,48)+note(1500,528,'Duplicate · 409',m.nau,48))+b(3,note(1500,682,'Created · 201',m.luc)+md('a',note(960,868,'Waiting · 15,000 VND fee · count only after delivery',m.luc,50))), 3);

them('giao','Ai được phân công',[
'Ai được phân công tài xế cho đơn đang chờ? {1}Trên bảng, mình đánh dấu người điều phối và quản lý.',
'{2}Đến hàng báo đã giao, chỉ cột tài xế được đánh dấu, còn {3}sửa số tiền thu hộ lại dành riêng cho quản lý.',
'Bạn thấy chỗ dễ nhầm chưa, quản lý nhìn được hết đơn mà vẫn không thể ngồi tại bàn báo đã giao hộ tài xế.'],
'Seeing every parcel does not grant every action',
roster(['Customer','Driver','Dispatcher','Manager'],[['Assign driver',[0,0,1,1]],['Mark delivered',[0,1,0,0]],['Edit COD',[0,0,0,1]]]), 3);

them('nguoi','Nhận tên tài xế',[
'Bây giờ người điều phối đã chọn đúng đơn ở bưu cục của mình và gửi lên mã tài xế.',
'{1}Mẫu đầu vào yêu cầu mã là chuỗi ký tự. Nhìn kiểu dữ liệu thì biết tài xế làm ở đâu được nhỉ?',
'{2}Mình thử chọn tài xế ở {a}bưu cục khác xem ứng dụng có báo dữ liệu không hợp lệ không.'],
'A driver ID alone cannot establish the depot',
term(110,275,990,530,'Python · assignment input',m.lam,['class Driver(Form):',{b:1,s:'    driver: «v:str»'}])+b(1,bt('truck',1460,350,165,m.lam))+b(2,md('a',note(1460,555,'Different depot',m.do))+note(1460,705,'422',m.do,84)+note(1460,850,'Invalid input')), 4);

them('doan2','Giao hai lần',[
'Đổi sang đúng tài xế, đưa đơn lên xe rồi báo đã giao thành công. Bây giờ chính tài xế ấy bấm báo đã giao thêm lần nữa.',
'Máy nên báo không tìm thấy, nhận thêm lần nữa hay báo trạng thái không còn phù hợp?',
'Dừng video và đoán nhé.|2.6',
'{1}Trạng thái không còn phù hợp, vì tài xế vẫn thấy đơn nhưng đơn đã giao thì đâu còn ở trên xe.'],
'The assigned driver reports delivery twice',
cau3(hoiH('truck'),455,['404 · Not found','Accept it again','409 · State conflict'],2,'builder/ngac'), 4);

them('loi','Thứ tự từ chối',[
'Mình xét yêu cầu đã đúng mẫu nhé. Sai cấu trúc dữ liệu thì ứng dụng có thể báo lỗi trước khi tìm đơn.',
'{1}Mình theo thứ tự trong đề, kiểm đăng nhập rồi kiểm quyền đã cấp. {2}Đủ quyền đó mới xét đơn có nằm trong phần được xem không.',
'{3}Thấy đơn rồi mới hỏi có đúng việc của người này không, sau đó mới xét dữ liệu và trạng thái.'],
'Check a well-formed parcel request in this order',
bang2(['First failing check','Response'],[['Identity or scope','401 unauthenticated  /  403 missing scope',m.nau],['Parcel visibility','404 outside the visible set',m.lam],['Action, data, state','403 wrong role  /  422 invalid  /  409 conflict',m.do]],{tu:1,chia:[.34,.66],c:46}).replaceAll('font-size="40"','font-size="44"'), 4);

them('phieu','Lần này dùng điện thoại',[
'Lần này bên gọi là điện thoại và máy tính tiền ở tiệm.',
'{1}Phiếu nằm trong phần dữ liệu gửi lên dưới dạng JSON, còn trong bảng chỉ được lưu dạng không thể đem đổi.', '{2}Phiếu có hạn ba mươi ngày, còn giấy phép truy cập dài nhất chín trăm giây.',
'{3}Đề yêu cầu {a}quyền nhận lại không tăng sau mỗi lần đổi.','Thử thu hẹp vai trò, đổi phiếu, rồi mở rộng vai trò và đổi tiếp.','Nếu phiếu mới cứ giữ phạm vi ban đầu, quyền vừa mất có thể quay lại.'],
'The lab sends its refresh token in JSON',
term(110,245,1000,400,'Python · renewal input',m.lam,['class Refresh(Form):',{b:1,s:'    refresh_token: str'}])+b(2,dongho(1480,445,182,1,'900 s',m.lam,{p:'Access limit',c:68})+note(600,748,'One use within 30 days',m.nau))+b(3,md('a',note(960,894,'Test for lost rights returning on the next renewal',m.luc))), 5);

them('dua','Không chừa giây nào',[
'Bạn còn nhớ khoảng ân hạn ở bài gia hạn không? Lần này đề bỏ hẳn khoảng ấy.', 'Bộ chấm cho tám yêu cầu cùng đưa ra một phiếu hợp lệ.',
'{1}Chỉ một lượt được đổi, {2}bảy lượt còn lại bị yêu cầu đăng nhập lại.',
'{3}Trong ca này, máy phát hiện dùng lại và phải đóng cả bó. Thử đổi cả phiếu mới của người thắng nhé.'],
'One exchange wins but reuse ends that family',
note(960,285,'8 simultaneous requests · no grace')+phan(130,420,1660,160,[['1',1,m.luc,1],['7 × 401',7,m.do,2]])+b(3,bt('ban',380,790,145,m.do)+note(1090,795,'The winner’s new slip is revoked',m.do)), 5);

them('mat','Đóng bao nhiêu bó',[
'Bạn đăng nhập ở hai nơi để phân biệt hai mức thu hồi nhé.', '{1}Đăng xuất ở một nơi thì bó phiếu tương ứng chấm dứt, nơi kia vẫn đổi được.',
'{2}Còn khi đổi mật khẩu thành công, mọi bó phiếu của người ấy đều phải hết hiệu lực.',
'Mật khẩu mới cần dài từ mười hai đến một trăm hai mươi tám ký tự.', 'Mật khẩu không được chứa mã người dùng, dù viết hoa hay thường. Thử cả hai cách nhé.'],
'Logout ends one family, a password change ends all',
note(540,270,'Logout')+note(1380,270,'Password changed')+[540,1380].map((x,i)=>[0,1].map(j=>bt(j?'monitor':'smartphone',x-160,465+j*270,145,m.lam)+b(i+1,tron(i||!j?'x':'check',x+140,465+j*270,68,i||!j?m.do:m.luc))).join('')).join('')+b(2,note(960,909,'12–128 characters · exclude user ID in any case',m.nau,49)), 5);

them('diem','Chia điểm',[
'Đến lúc bàn giao ca trực, mình tính xem máy chấm được bao nhiêu phần công việc nhé.',
'{1}Có mười ba nhóm, mỗi nhóm năm điểm, nhân lên được {a}sáu mươi lăm điểm.',
'{2}Người soát chấm mười lăm điểm cho bảng thử.','Cách gom luật và nửa trang tự nhận xét mỗi phần được mười điểm.',
'Được trọn điểm tự động rồi mà vẫn chưa đến lúc cất bút đâu.'],
'The automated checks account for 65 points',
note(960,272,'13 groups · 5 points each')+b(1,md('a',note(960,430,'13 × 5 = 65',m.lam,82)))+phan(130,555,1660,150,[['Grader · 65',65,m.lam,1],['15',15,m.luc,2],['10',10,m.nau,2],['10',10,TIM,2]])+b(2,note(960,848,'Peer review · tests + shared rule + written review',m.xam,48)), 6);

them('do','Cần một lần đỏ',[
'Muốn đạt bài này, bạn phải từng thấy bài kiểm của mình báo đỏ.',
'{1}Bạn chạy ma trận tự viết khi còn đủ phép lọc. {2}Sau đó, tạm bỏ phép lọc đơn ở một đường trên bản tập rồi chạy lại.',
'Nếu mọi ô vẫn xanh thì mình vừa phát hiện một việc cần sửa trong bộ kiểm. {3}Khi đã thấy lỗi, nhớ khôi phục phép lọc và chạy lại.'],
'Prove that your own tests can catch a missing check',
note(960,280,'Your own access matrix')+b(1,den(390,385,370,'xanh')+note(390,863,'Baseline'))+b(2,den(960,385,370,'do')+note(960,863,'Filter removed',m.do))+b(3,den(1530,385,370,'xanh')+note(1530,863,'Restored',m.luc)), 6);

them('kexau','Nửa trang tự soi',[
'Trong nửa trang tự nhận xét, mình bắt đầu từ câu trả lời đúng đề mà vẫn có thể lộ thông tin.',
'{1}Một khách tạo đơn và nhận thông báo trùng mã. Theo bạn, khách vừa biết thêm điều gì?',
'{2}Mình ghi lại rủi ro ấy mà vẫn giữ nguyên yêu cầu của đề.','Rồi mình kiểm thêm giới hạn số lần thử mật khẩu trong một phút.'],
'What might a duplicate-code response reveal?',
tt([['Customer','user'],['App','server']],[[1,2,'New parcel',1],[2,1,'409 · duplicate code',1,{m:m.do}],['ghi',1,'What did I learn?',1],['ghi',2,'Login attempts per minute?',2,{m:m.lam}]]), 7);

them('cty','Người soát ca',[
'Nếu nhận ca ở Sao Mai, mình sẽ nhờ người soát tìm chỗ duy nhất quy định ai thấy đơn nào.',
'{1}Có chỗ chung thì khi đổi phân công, nhóm đỡ phải nhớ sửa từng đường.', '{2}Nhưng người soát vẫn cần xem các đường có thật sự dùng chung luật ấy không.',
'Nếu dùng giấy phép có chữ ký, mình kiểm xem chương trình có đòi hạn dùng không.','Mình cũng xem có ai để khoá ngay trong mã không.'],
'Peer review goes beyond the grader',
duocMat(['One visibility rule','One place to update'],['Every route uses it','Expiry required','No embedded key'],{h1:'Design',h2:'Review',ic1:'filter',ic2:'search'}), 7);

them('pv','Phỏng vấn',[
'“Em được trọn điểm tự động rồi, sao còn mất công viết bảng thử riêng?”',
'{1}Vì em muốn biết nếu ai quên kiểm quyền ở một đường thì {a}ca thử nào sẽ báo cho nhóm biết.',
'Em còn phải xem người cần làm việc có bị từ chối nhầm không, chứ chặn hết thì ai giao hàng?',
'{2}Trả lời rằng máy đã kiểm mọi trường hợp là hứa nhiều hơn điều em chứng minh được.'],
'“Why write tests if the grader gives full marks?”',
pvH('list-checks','Show a test that catches a gap','“It covers every case”'), 7);

them('bt','Bắt tay vào lab',[
'Bạn có hai trăm phút thực hành, thử chia việc theo ba lượt nhé. Đầu tiên dựng bảng và đăng nhập, rồi thử cả giấy phép giả của lab.',
'Tiếp theo hoàn thành ma trận và phần gia hạn, đối chiếu điểm máy chấm với từng nhóm yêu cầu.',
'Cuối cùng cho người soát xem lần bộ kiểm bắt được lỗi, bản đã sửa và nửa trang bạn tự đánh giá.'],
'Your submission needs more than a score',viec('Lab 5 · 200 minutes',['Build tables and test sign-in','Check permissions and renewal','Show a failed test, the fix and your review'],'coder/viet'), 8);

them('tom','Hết ca',[
'{1}Người gác kho giữ lại bản phân công hiện tại, {2}đối chiếu đúng hiện vật rồi {3}mới xem ai được phép chuyển hiện vật ấy.',
'{4}Còn mình giữ cả lần thử báo đỏ để biết bảng kiểm thật sự phát hiện được việc làm sai.',
'Giờ khách gửi đơn xong, mình muốn trả lời ngay rồi làm tiếp việc còn lại ở phía sau. FastAPI có sẵn cách nào cho mình nhỉ?'],
'Which roster should the keeper trust?',tom4([['users','Current role','Check again',m.lam,m.nenLam],['package','Parcel','Visible to whom?',m.nau,m.nenCam],['truck','Action','Role and state',m.luc,m.nenLuc],['list-checks','Tests','Catch a failure',m.do,m.nenDo]],'coder/mung','Next: after reply').replaceAll('font-size="38"','font-size="44"'), 8);
