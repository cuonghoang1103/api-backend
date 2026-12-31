import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 4.4 — Đổi mẫu nhãn mà giữ được tên người nhận. Số lấy từ: goc/fa-4-4.vi.txt, mục 1–6.
export const meta = { so:'4.4', slug:'04-04-alembic', web:'fa-4-4-alembic', ten:'Migration với Alembic', en:'Migrations with Alembic', icon:'🏷️', moc:'Đổi bảng', sau:'4.5 · Hai người cùng bấm một lúc', chuong:CH[4],
  bar:[['tag','Labels'],['history','Revisions'],['pencil','Rename'],['map-pin','District'],['search','Blind spots'],['layers','Two versions'],['shield','Permissions'],['flag','Practice']],
  lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','cho']],
  hoi:['Đã đổi mẫu nhãn, sao chậu cũ vẫn thiếu ô quận?', 'Mẫu mới chưa sửa được nhãn trên chậu.', 'Đọc từng bước đổi bảng trước khi chạy.'] };

const chu = (x,y,t,mau=m.xam,c=58)=>T(x,y,t,{c,m:mau,giua:true});
const nhan = (x,y,t,p,mau)=>'<path d="M'+x+' '+y+' l100 -120 h490 v240 h-490 Z" fill="#fff7ef" stroke="'+mau+'" stroke-width="7"/><circle cx="'+(x+85)+'" cy="'+y+'" r="16" fill="'+mau+'"/>'+chu(x+340,y-46,t,mau,48)+chu(x+340,y+45,p);
them('on','Cầm bút chờ ô quận',[
  'Bạn bán cây ở vườn ươm xoay mãi cái chậu, tay vẫn cầm bút.','“Ô ghi quận đâu rồi nhỉ?”',
  'Mẫu nhãn trên máy có ô quận hẳn hoi.',
  'Tiếc là cái chậu chưa xem mẫu mới.','Mình cùng tìm cách sửa bảng đơn hàng bằng Alembic sao cho thêm được ô mà vẫn giữ nguyên tên khách nhé.'],
  bia('A missing\nfield','Migrations with Alembic',bt('tag',1460,340,224,m.nau)+nv('builder/ngac',1460,942,440)));

them('mau','Mẫu và nhãn thật',[
  'Nhìn hai bên nhé, bên trái là mẫu để in, bên phải là nhãn buộc trên chậu đã bán.',
  '{1}Bạn kẻ thêm một ô trên mẫu thì {a}nhãn đang buộc vẫn chỉ có mã và người nhận.',
  'Ở Sao Mai Express, phần khai báo trong Python cũng là một mẫu như thế.',
  'Mình gọi mẫu ấy là model, còn muốn biết đang lưu được gì thì phải xem bảng thật.'],
  'The design changed. The old label stayed put.',
  chu(452,292,'Model',m.lam)+chu(1440,292,'Existing row',m.nau)+nhan(135,505,'Code','Receiver',m.lam)+md('a',nhan(1120,505,'Code','Receiver',m.nau))+b(1,o2(195,690,532,155,'+ District','',m.luc)+bt('circle-x',1440,770,140,m.do)), 1);

them('im','Lỗi tới muộn',[
  'Thử nhờ công cụ tạo bảng làm lại một lượt với mẫu mới xem sao.',
  'Trong lab, {a}lần gọi thứ hai thấy bảng cùng tên đã có nên đi tiếp, chẳng báo lỗi gì.',
  '{1}Bạn nhìn kết quả kiểm tra ngay bên dưới, vẫn chỉ có hai cột cũ.',
  '{2}Đến lúc chương trình đọc đơn theo mẫu mới thì người tra đơn mới gặp lỗi thiếu cột quận.'],
  'Creating missing tables skips existing ones',
  term(105,235,1120,480,'Lab',m.lam,['Yesterday.metadata.create_all(engine)','«v#a:Today.metadata.create_all(engine)»',{b:1,s:'«x:no error; [\'code\', \'receiver\']»'}]).replaceAll('font-size="40"','font-size="44"')+b(1,chu(1520,400,'2 columns',m.lam,66)+lo(1300,480,440,140,2,2,m.lam))+b(2,banner(765,155,'circle-x','column parcels.district does not exist',m.do)), 1);

them('buoc','Phiếu sửa nhãn',[
  'Thay vì gửi lại mẫu, bạn viết một phiếu chỉ cách sửa nhãn cũ, đánh số rồi ghi cả cách quay về.',
  'Với bảng dữ liệu, một bước sửa như vậy gọi là {a}migration.',
  '{1}Mình lưu các bước cạnh mã nguồn để cả nhóm đọc được.',
  '{2}Công cụ quản lý những bước ấy là Alembic, nó còn ghi trong cơ sở dữ liệu xem mình đã làm đến đâu.'],
  'Keep the steps in Git and the position in the database',
  (()=>{const s=sodo();return s.nut('step',395,510,'Migration',{ic:'file-text',w:520,h:310,c:60,mk:'a'})+b(1,chu(395,795,'Git',m.lam)+s.nut('tool',960,510,'Alembic',{ic:'history',w:380,h:250,c:56,m:TIM})+s.day('step','tool'))+b(2,s.nut('db',1520,510,'0001',{loai:'db',w:480,h:320,c:74})+s.day('tool','db')+chu(1520,795,'Current revision',m.luc,52));})(), 2);

them('doan1','Bản nháp đã làm gì',[
  'Mình chỉ cho công cụ biết nơi kết nối và mẫu bảng mong muốn, rồi nhờ máy so hai bên để viết nháp.',
  'Máy vừa báo tạo tệp xong, vậy bảng đã đổi, mới có đề nghị, hay dữ liệu đã được sao lưu?',
  'Dừng video và đoán nhé.|2.6','{1}Mới có đề nghị thôi, thứ vừa tạo là tệp hướng dẫn.',
  'Chữ xong nghe mừng quá, mình cũng suýt đi tìm cái bảng chưa hề được tạo.'],
  'What did autogenerate just finish?',cau3(hoiH('file-text'),465,['Changing the table','Writing a proposal','Backing up the data'],1,'researcher/nghi'), 2);

them('len','Đọc rồi mới chạy',[
  'Mình mở phiếu đầu tiên trong một cơ sở dữ liệu thử mới, thấy đúng yêu cầu tạo bảng có mã, người nhận và phí.',
  '{1}Giờ mới cho chạy {a}các bước còn thiếu đến bước cuối.',
  '{2}Hỏi lại vị trí hiện tại, máy thử báo đã tới bước một.',
  'Có bảng rồi, mình thêm hai đơn vào để lát nữa còn biết sửa xong có mất tên ai không.'],
  'Apply the reviewed steps, then check the revision',
  term(110,230,1030,490,'Alembic',m.lam,['$ uv run look.py 0001','…',{b:1,s:'$ uv run alembic «v#a:upgrade head»'},{b:2,s:'$ uv run alembic current'},{b:2,s:'«x:0001 (head)»'}]).replaceAll('font-size="40"','font-size="44"')+b(1,bt('database',1485,415,234,m.luc))+b(2,chu(1485,655,'0001',m.luc,82)+phan(135,785,1650,140,[['Code',1,m.lam],['Receiver',1,m.nau],['Fee',1,m.luc]])), 2);

them('doan2','Đổi một chữ',[
  'Có bạn muốn đổi chữ chỉ người nhận trên mẫu sang một từ khác cùng nghĩa, hai tên khách thì giữ nguyên.',
  'Theo bạn, máy sẽ đề nghị đổi tên cột, bỏ qua vì hiểu hai chữ đồng nghĩa, hay thêm cột mới rồi bỏ cột cũ?',
  'Dừng video và đoán nhé.|2.6','{1}Máy đề nghị thêm rồi bỏ, vì khi so hai bản nó chỉ thấy một tên xuất hiện và một tên biến mất.'],
  'How will the draft handle receiver becoming recipient?',cau3(hoiH('pencil'),465,['Rename the column','Ignore the synonym','Add a column and drop the old one'],2,'buddy/ngac'), 3);

them('cat','Một nhát cắt nhầm',[
  'Bạn thử dán ô trắng cạnh ô có tên khách xem, tên đâu tự chạy sang ô mới.',
  '{1}Trong bản nháp, cột mới bắt buộc có giá trị nhưng lại thiếu giá trị mặc định.','Với hai đơn cũ, PostgreSQL sẽ chặn ngay bước thêm cột.',
  '{2}Nếu cho phép trống, bước sau có thể {a}xoá luôn cột đang giữ tên.',
  'Lúc ấy mình có một bảng rất đúng mẫu và chẳng biết giao cho ai.'],
  'An empty replacement can cost you both names',
  nhan(110,470,'Receiver','Name',m.lam)+b(1,nhan(1180,470,'Recipient','Empty',m.do)+mt(745,470,1130,470,'Add',m.nau,{dy:-62,c:54})+chu(1460,685,'Required? Blocked',m.do,48))+b(2,banner(765,160,'scissors','If nullable, the draft can drop the names',m.do,{mk:'a'})), 3);

them('doi','Giữ nguyên phần đã viết',[
  'Vậy trên máy thử chỉ chạy một bản chương trình, mình sửa phiếu để đổi ngay tiêu đề trên ô đã viết.',
  'Chiều đi đổi từ tên cũ sang tên mới, chiều về thì đổi ngược lại.',
  '{1}Sau khi chạy, mình đọc lại hai đơn và thấy {a}cả hai tên vẫn còn.',
  '{2}Nếu chỉ thích tên mới trong Python, mình có thể dùng tên ấy để chỉ thẳng vào cột cũ, khỏi sửa bảng.'],
  'A column rename keeps both names intact',
  chu(400,320,'receiver',m.lam,68)+chu(1480,320,'recipient',m.luc,68)+mt(630,310,1240,310,'Upgrade',m.luc,{dy:-52})+mt(1240,380,630,380,'Downgrade',m.nau,{dy:50})+b(1,term(110,500,970,420,'After upgrade',m.luc,['code     recipient  fee','-------  ---------  -----','SM-3001  «x#a:Lan»        15000','SM-3002  Minh       0','(2 rows)']).replaceAll('font-size="40"','font-size="44"'))+b(2,chu(1460,620,'Python alias?',m.lam)+chu(1460,745,'Keep the column',m.luc,54)), 3);

them('quan','Quận của đơn cũ',[
  'Còn ô quận từ đầu phim thì sao, lần này rõ ràng là cần thêm thật.',
  'Mình thử bắt mọi đơn có quận ngay khi thêm cột, nhưng {1}hai đơn trước đó đều thiếu.',
  '{2}Trong lab, cả bước sửa chạy chung một giao dịch, nghĩa là làm hỏng thì huỷ cả bước.',
  'Hỏi lại vị trí, mình thấy {a}vẫn ở bước hai, chưa phải đi nhặt từng mảnh nhãn.'],
  'Required immediately? Existing rows block the change',
  tt([['Alembic','history',m.lam],['PostgreSQL','database',m.luc]],[[1,2,'Add required district',0],[2,1,'Null values',1,{m:m.do,tra:true}],[1,2,'Current revision?',2],[2,1,'0002',2,{tra:true,m:m.luc,mk:'a'}]]), 4);

them('dien','Bao giờ được bắt buộc',[
  'Lần này mình chừa ô trước, tạm cho phép để trống.',
  '{1}Trong lab, mình điền chữ “chưa rõ” vào cả hai chỗ thiếu.','Hai ô thiếu trừ hai ô vừa điền thì {a}không còn ô nào thiếu giá trị.',
  '{2}Giờ mình mới cấm giá trị thiếu, gọi là NULL.','Chuỗi chữ rỗng vẫn qua được luật này.',
  'Bạn giao hàng đọc chữ chưa rõ vẫn phải hỏi lại quận, vì có chữ và có địa chỉ đúng là hai chuyện khác nhau.'],
  'Fill the old rows before enforcing the rule',
  chu(960,280,'District on existing parcels')+phan(150,365,1620,155,[['Missing',1,m.nau],['Missing',1,m.nau]])+phan(150,560,1620,155,[['unknown',1,m.lam,1],['unknown',1,m.lam,1]])+b(1,md('a',chu(490,845,'2 − 2 = 0 NULLs',m.lam,63)))+b(2,bt('lock',1090,825,98,m.luc)+chu(1460,830,'NOT NULL',m.luc,66)), 4);

them('lui','Đi về mất gì',[
  'Bạn vừa hỏi được quận thật và ghi vào nhãn, giờ thử quay về mẫu cũ trên máy thử nhé.',
  '{1}Đường về của bước ba {a}bỏ hẳn cột quận, nên những quận vừa ghi cũng đi theo.',
  '{2}Lên lại thì bước điền chỉ biết viết chưa rõ.',
  'Mình thử cả hai chiều để thấy rõ cái giá ấy trước khi định dùng đường về để cứu dữ liệu.'],
  'Downgrade can remove data that upgrade cannot restore',
  term(110,240,1210,445,'Lab',m.nau,['def downgrade() -> None:',{b:1,s:'    «d#a:op.drop_column("parcels", "district")»'},{b:1,s:'$ uv run alembic downgrade 0002'},{b:1,s:'$ uv run alembic current'},{b:1,s:'0002'}]).replaceAll('font-size="40"','font-size="44"')+b(1,bt('trash-2',1520,430,202,m.do)+chu(1520,630,'District lost',m.do))+b(2,banner(760,158,'undo-2','Upgrade again: unknown',m.lam)), 4);

them('thieu','Đọc cả phần thiếu',[
  'Có khi phiếu chẳng có dòng nào sai mà vẫn thiếu việc, nên mình so với danh sách đã định làm.',
  'Trong một phép thử riêng, nhóm muốn giới hạn độ dài tên, thêm cách tra nhanh, đặt giá trị mặc định và chặn phí âm.',
  '{1}Máy thử chỉ đề nghị tạo {a}chỉ mục, tức phần giúp tra nhanh.',
  '{2}Bốn việc trừ một còn ba việc phải xem lại, kể cả luật chặn phí âm.'],
  'This lab draft spotted one of four changes',
  chu(960,290,'Four requested changes',m.xam,55)+phan(120,402,1680,175,[['Length',1,m.nhat,2],['Index',1,m.luc,1,'a'],['Default',1,m.nhat,2],['Fee check',1,m.nhat,2]])+b(1,chu(960,705,'add_index ix_parcels_receiver',m.luc,56))+b(2,chu(960,855,'4 − 1 = 3 missing',m.do,72)), 5);

them('hai','Hai người đọc nhãn',[
  'Quay lại lần đổi tên thành công, bạn còn nhớ vì sao mình nhấn mạnh chuyện chỉ chạy một bản chương trình không?',
  'Ở vườn, người ca cũ vẫn tìm đúng chữ quen trên nhãn trong lúc người ca mới đã tới.',
  '{1}Đổi tên ngay thì {a}bản cũ hỏi cột đã biến mất.',
  '{2}Bản mới đọc được cả hai đơn cũng chẳng giúp gì cho khách đang gặp bản cũ.'],
  'A direct rename breaks the old reader',
  (()=>{const s=sodo();return s.nut('db',1490,565,'recipient',{loai:'db',w:570,h:330,c:64})+b(1,s.nut('old',390,370,'Old app',{loai:'app',w:450,h:235,c:57,m:m.do,mk:'a'})+s.day('old','db',{t:'receiver?',o2:-75,m:m.do,c:50}))+b(2,s.nut('new',390,770,'New app',{loai:'app',w:450,h:235,c:57,m:m.luc})+s.day('new','db',{t:'recipient',o2:75,m:m.luc,c:50}));})(), 6);

them('dot','Giữ hai ô một thời gian',[
  'Mình giữ cả hai ô một thời gian, gọi là nới ra rồi thu lại.',
  '{1}Đầu tiên thêm ô mới được phép trống, bản chuyển tiếp ghi cả hai nhưng vẫn đọc ô cũ.',
  '{2}Khi mọi bản đều ghi cả hai ô, mình chép đủ tên sang ô mới rồi chuyển sang đọc ô mới.',
  '{3}Mình bắt buộc điền ô mới và cho phép bỏ trống ô cũ trước khi ngừng ghi ô cũ.','{4}Khi chẳng còn bản nào dùng ô cũ, mình mới {a}bỏ ô ấy.'],
  'Keep both fields until every app can let go',
  bang2(['Phase','Write','Read'],[['Add nullable','Both','receiver',m.lam],['Copy, switch','Both','recipient',m.nau],['Require new, relax old','recipient','recipient',TIM],['Drop old','recipient','recipient',m.luc,['a',0]]],{tu:1,chia:[.46,.27,.27],c:48}).replaceAll('font-size="40"','font-size="44"'), 6);

them('cho','Báo cáo chưa xong',[
  'Chọn đúng thứ tự rồi, mình còn phải chọn lúc sửa, vì ngay lúc ấy có thể có người đang đọc báo cáo dài.',
  'Lệnh sửa cần giữ riêng bảng nên phải đợi, rồi người tra đơn đến sau cũng có thể mắc kẹt.',
  '{1}Trong lab mình giới hạn mỗi lần chờ lấy khoá ở {a}ba giây.',
  'Quá hạn thì bước sửa bỏ cuộc để mình thử lại khi vắng hơn.'],
  'Bound the wait for a table lock',
  truc(160,565,1580,[[.12,'Report'],[.49,'ALTER',m.nau],[.86,'Lookup',m.lam]],{c:48})+bt('file-text',350,380,150,m.xam)+bt('lock',934,380,150,m.nau)+bt('search',1519,380,150,m.lam)+b(1,banner(748,166,'timer','Lab lock timeout: 3 seconds',m.do,{mk:'a',c:60})), 6);

them('cty','Ai sửa mẫu',[
  'Ở công ty, mình muốn người duyệt nhìn thấy phiếu sửa ngay cạnh phần khai báo mới trước khi đồng ý.',
  '{1}Nhóm có thể cho máy so lại sau khi chạy thử để bắt trường hợp sửa mẫu mà quên viết bước tương ứng.',
  '{2}Nhưng nhớ ba việc bị bỏ sót nhé, {a}người duyệt vẫn phải đối chiếu từng yêu cầu.',
  'Khi phát hành, nhóm chạy bước sửa riêng, tránh để từng tiến trình tự chạy lúc khởi động.'],
  'Review the intent and run migrations separately',
  tt([['Author','pencil',m.lam],['Checks','search',m.nau],['Reviewer','eye',m.luc]],[[1,3,'Model and migration',0],[1,2,'Test upgrade',1],[2,3,'Compare',1],['ghi',3,'Check intent',2,{mk:'a'}],[3,1,'Approve separate run',2,{tra:true,m:m.luc}]]), 7);

them('kexau','Tách quyền sửa bảng',[
  'Chạy riêng còn giúp mình tách quyền của người sửa mẫu khỏi quyền của người ghi tên khách.',
  '{1}Nếu kẻ xấu lợi dụng lỗi web để gửi lệnh riêng bằng tài khoản chủ, họ có thể xoá cả bảng.',
  '{2}Trong lab, {a}tài khoản web chỉ được đọc, thêm và sửa dòng nên không bỏ được bảng.',
  'Tên khách vẫn có thể bị sửa, nên mình vẫn phải vá lỗi ban đầu.'],
  'Reserve table ownership for migrations',
  chu(960,282,'Same attempt to drop the table')+b(1,bt('key',510,480,190,m.do)+chu(510,680,'Owner',m.do,68)+chu(510,818,'Table at risk'))+b(2,bt('shield-check',1410,480,190,m.luc)+md('a',chu(1410,680,'Web role',m.luc,68))+chu(1410,818,'Blocked in the lab')), 7);

them('pv','Câu hỏi phỏng vấn',[
  '“Máy so lại thấy khớp rồi, em cho chạy trên dữ liệu thật nhé?”',
  '{1}“Em muốn {a}đọc cả hai chiều và thử trên bảng đã có đơn trước đã.',
  'Em sẽ kiểm tên người nhận còn nguyên và thử xem bảng có từ chối phí âm như yêu cầu không.”',
  '{2}Trả lời rằng máy đã gật thì em cũng gật là bỏ qua chính những việc máy không nhìn thấy.'],
  '“A clean check means we can ship?”',pvH('search','Test existing rows and rules','“The check passed”'), 8);

them('bt','Tự thử tiền thu hộ',[
  'Đến lượt bạn thêm ô tiền thu hộ bắt buộc, đơn cũ ghi không đồng và không đơn nào được mang số âm.',
  'Trước hết xin bản nháp bước bốn rồi ghi riêng việc sai và việc thiếu.',
  'Tiếp theo viết cả hai chiều, chạy lên, lùi rồi lên lại trên máy thử.',
  'Cuối cùng xem hai đơn cũ và thử thêm đơn âm năm đồng xem chính cơ sở dữ liệu có chặn không.'],
  'Can the database reject a negative amount?',viec('Cash on delivery',['Review the draft for revision 0004','Upgrade, downgrade, upgrade','Check old rows and try −5'],'coder/viet'), 8);

them('tom','Giao đúng chậu',[
  '{1}Ở vườn, đổi mẫu trên máy chưa sửa được nhãn đã buộc, cũng như tạo bảng không sửa bảng cũ.',
  '{2}Đọc phiếu xem sai gì, thiếu gì, rồi {3}điền đủ ô cũ trước khi bắt buộc.',
  '{4}Quyền sửa bảng thì mình giữ riêng cho việc đổi bảng.',
  'Hai khách cùng bấm đặt một chậu thì mình ghi tên ai vào ô người nhận?'],
  'What protects the names on the labels?',tom4([['tag','Model','Check the table',m.lam,m.nenLam],['search','Draft','Find omissions',m.nau,m.nenCam],['lock','Required','Fill first',m.luc,m.nenLuc],['key','Owner','Separate role',m.do,m.nenDo]],'coder/mung','Next: two buyers').replaceAll('font-size="38"','font-size="44"'), 8);
