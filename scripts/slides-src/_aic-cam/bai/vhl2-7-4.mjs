import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 7.4 — Con dấu trên hồ sơ. Số lấy từ: goc/vhl-7-4.vi.txt
export const meta = { so: '7.4', slug: '07-04-quyen-toi-thieu', web: 'vhl-7-4-quyen-toi-thieu', ten: 'Quyền tối thiểu và nhật ký kiểm toán: vai trên CSDL, truy cập khẩn cấp và dấu vết chống sửa', en: 'Least privilege and audit logs: database roles, break-glass access and tamper-evident trails', icon: '🗄️', moc: 'Từ quyền thực tế tới dấu vết', sau: '7.5 · Luật dữ liệu cá nhân', chuong: CH[7],
  bar: [["stamp","Shared stamp"],["users","Roles"],["database","Rows"],["eye","Audit"],["search","Verify"],["timer","Emergency"],["shield","Review"],["flag","Practice"]], lienKet: [],
  hoi: ["Ai xem hồ sơ khi dùng chung tài khoản?","Chỉ tên tài khoản chưa đủ để nhận diện người thao tác.","Nối mã yêu cầu với người và dịch vụ, kiểm cả lần bị từ chối."] };
const word=(x,y,s,col=m.xam,c=55)=>T(x,y,s,{m:col,c,giua:true});
const sheet=(x,y,a,r)=>hop(x,y,1520,210,{v:m.lam,n:m.nenLam})+word(x+280,y+105,'Student '+a,m.lam)+word(x+840,y+105,r,m.luc,72)+bt('mail',x+1320,y+105,105,m.nau);
const file=(x,y,a,r)=>hop(x,y,620,185,{v:m.lam,n:m.nenLam})+word(x+310,y+90,a+' · '+r,m.lam,64);

them('on', 'Con dấu của ai', [
  'Bạn lễ tân phòng khám đưa mình tờ yêu cầu xem hồ sơ có đóng dấu rất ngay ngắn.',
  'Đến ô người xem thì cả hai cùng cúi sát xuống đọc. Ở đấy ghi đúng hai chữ phòng khám.',
  'Muốn hỏi ai đã mở tủ, chắc mình phải hỏi cả phòng.',
  'Mình cùng thu hẹp phần được xem và để lại dấu vết đủ tìm đúng người nhé.'],
  bia('Who opened\nthe file?','One stamp for the whole clinic',bt('stamp',1460,350,210,m.nau)+nv('reviewer/doc',1460,940,405)));

them('dau', 'Một dấu chung', [
  'Tại LabFlow, bạn hỗ trợ cần tìm phòng cho một sinh viên nên mượn tài khoản ứng dụng.',
  '{1}Đăng nhập được, bạn ấy bỗng có thể xem cả bảng, thậm chí xoá dòng dù chỉ đang tìm số phòng.',
  '{2}Sinh viên hỏi ai đã xem thì cơ sở dữ liệu chỉ biết {a}tài khoản dùng chung.',
  'Con dấu ấy vừa mở quá nhiều ngăn vừa chẳng cho biết tay ai cầm.'],
  'A shared account hides the human reader', (()=>{const S=sodo();return S.nut('s',340,520,'Support',{ic:'user',w:420,h:235,c:62})+b(1,S.nut('a',945,520,'App login',{ic:'stamp',w:410,h:235,c:56})+S.day('s','a')+S.nut('d',1560,520,'Read + delete',{loai:'db',w:490,h:280,c:54,m:m.do})+S.day('a','d'))+b(2,banner(770,150,'eye','Audit entry names only the shared login',m.do,{mk:'a'}))})(), 1);

them('vai', 'Tách việc trước', [
  'Mình đặt từng việc lên bàn rồi mới chia quyền.',
  '{1}Bạn làm báo cáo cần đếm lượt theo phòng, còn {2}ứng dụng cần thêm lượt đặt.',
  '{3}Lần này đội đổi cấu trúc bảng cần thêm một cột.',
  'Gom các quyền cần cho một việc rồi đặt tên cho nhóm ấy, mình có một vai.',
  'Khi mỗi bên chỉ nhận phần cần dùng, đó là {a}quyền tối thiểu.'],
  'Different jobs need different permissions', hang([['chart-column','Reports','Count by room',m.lam],['calendar','Booking app','Insert bookings',m.luc],['wrench','Migration','Add a column',TIM]],{tu:1,c:58,cp:52,cao:525})+b(3,banner(780,145,'shield','Least privilege for each job',m.luc,{mk:'a'})), 2);

them('cot', 'Cửa sổ trên bìa', [
  'Để bạn lễ tân tra phòng, mình đặt lên hồ sơ một tấm bìa khoét cửa sổ vừa đúng ô phòng.',
  '{1}Trong cơ sở dữ liệu, mình có thể tạo một khung nhìn chỉ đọc để hiện {a}những cột cần thiết như vậy.',
  '{2}Nhưng kéo hết tập giấy qua cửa sổ vẫn thấy phòng của từng người.',
  'Vậy còn phải chọn đúng tờ nào được đi qua nữa.'],
  'A read-only view can expose fewer columns', sheet(200,280,'A','R1')+sheet(200,575,'B','R2')+b(1,hop(140,253,680,560,{n:'#dbe9f5',v:m.lam})+hop(1250,253,540,560,{n:'#dbe9f5',v:m.lam})+bt('eye-off',1510,535,175,m.lam)+md('a',word(437,542,'Read-only view',m.lam,56)))+b(2,word(960,907,'Both rooms are still visible',m.do)), 2);

them('doan1', 'Chọn người thử', [
  'Mình vừa đặt luật để mỗi sinh viên chỉ thấy dòng của mình.',
  'Bạn sẽ kiểm bằng chủ bảng cho tiện, vai mà ứng dụng thực sự dùng hay tài khoản quản trị cao nhất?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn vai ứng dụng nhé, vì chủ bảng và người quản trị cao nhất có thể bỏ qua luật này.',
  'Cầm chìa mở cả tủ rồi thử kéo ngăn nào cũng thấy nhẹ lắm.'],
  'Who should test what the app can see?', cau3(hoiH('database'),455,['Table owner','Actual application role','Superuser'],1,'cuongmini/nghi'), 3);

them('lab', 'Cùng quyền đọc', [
  'Trong lab mình cho hai vai sinh viên cùng quyền đọc bảng trên PostgreSQL.',
  '{1}Trước khi lọc, vai đầu đếm được hai dòng.',
  '{2}Bật luật so chủ từng dòng với vai hiện tại, bạn đầu chỉ thấy phòng một, bạn sau chỉ thấy phòng hai.',
  'Cách lọc ấy gọi là {a}bảo mật mức dòng, viết tắt là RLS, còn quyền đọc ban đầu vẫn giữ nguyên.'],
  'Row security narrows the same read grant', word(960,278,'Both roles have SELECT',m.lam)+b(1,file(165,375,'A','R1')+file(165,630,'B','R2'))+b(2,mt(880,515,1150,515,'RLS',m.luc,{mk:'a'})+o2(1200,325,555,200,'Student A','R1 only',m.luc,{cp:55})+o2(1200,625,555,200,'Student B','R2 only',TIM,{cp:55})), 3);

them('dem', 'Một dòng bớt đi đâu', [
  'Thử đếm cùng sinh viên đầu tiên nhé. {1}Lấy hai dòng lúc trước trừ một dòng đang thấy, vậy là một dòng đã khuất sau tấm bìa.',
  '{2}Bạn thứ hai vẫn đọc được dòng ấy nên mình biết dữ liệu chưa biến mất.',
  '{3}Mình thử xoá bằng vai đầu thì bị từ chối vì {a}chưa được cấp quyền xoá, chứ chẳng phải vì bảng đang trống.'],
  'A hidden row is still in the table', cdung([['A before',2,m.lam],['A after',1,m.luc],['B after',1,TIM]],{tu:1,mot:true,x:130,w:1070,h:445,cn:62,c:54})+b(1,word(1500,370,'2 - 1 = 1',m.lam,66))+b(2,word(1500,520,'Hidden from A',TIM,49))+b(3,md('a',word(1500,715,'DELETE denied',m.do,50))), 3);

them('noi', 'Người sau mượn bàn', [
  'Ngoài lab, nhiều sinh viên có thể lần lượt dùng chung một đường nối tới cơ sở dữ liệu.',
  '{1}Cứ để nguyên con dấu người trước trên bàn thì người sau có thể bị nhận nhầm.',
  '{2}Ứng dụng phải truyền danh tính đã xác thực theo cách đáng tin rồi xoá dấu vết danh tính khỏi phiên khi trả kết nối.',
  '{3}Thử hai người liên tiếp và kiểm {a}vai đang có hiệu lực ở lượt sau.'],
  'A reused connection needs a fresh identity', tt([['App','box'],['Pool','server'],['Database','database']],[[1,2,'Student A',1],[2,3,'Verified identity A',1],['ghi',2,'Clear identity',2],[1,2,'Student B',3],[2,3,'Check identity B',3,{mk:'a'}]]), 3);

them('vet', 'Ai đóng dấu', [
  'Biết lượt sau là ai rồi, mình quay lại tờ yêu cầu lúc chín giờ.',
  '{1}Lần này ghi cả người thao tác và dịch vụ, làm gì trên hồ sơ nào, lúc nào.',
  '{2}Ghi thêm mã yêu cầu và {a}kết quả, kể cả lần bị từ chối.',
  'Lịch sử giúp kiểm tra lại như vậy gọi là nhật ký kiểm toán, đâu cần chép luôn địa chỉ người đặt vào đấy.'],
  'An audit entry must explain a decision', bt('stamp',350,480,235,m.nau)+word(350,710,'09:00',m.nau)+b(1,o2(665,245,1100,275,'Operator + service','Action, record and time',m.lam,{c:65,cp:55}))+b(2,o2(665,610,1100,265,'Request ID + outcome','Include denials',m.luc,{c:62,cp:54,mk:'a'})), 4);

them('xich', 'Dấu nối tiếp', [
  'Nếu ai sửa lại chữ trên tờ đầu thì mình phát hiện bằng cách nào?',
  '{1}Máy tính một dấu ngắn từ nội dung tờ đầu, gọi là giá trị băm.',
  '{2}Sang tờ thứ hai, máy dùng cả {a}dấu trước lẫn nội dung mới để tính dấu tiếp theo.',
  'Cứ nối như vậy thì mình có một chuỗi băm.',
  'Bạn tính lại từ đầu sẽ thấy sửa tờ trước có thể làm lệch cả dấu cuối đấy.'],
  'How the second digest is made', (()=>{const S=sodo();return S.nut('a',350,430,'Read',{ic:'eye',w:415,h:225,c:62})+b(1,S.nut('b',960,430,'Digest 1',{ic:'stamp',w:420,h:225,c:58,m:TIM,mk:'a'})+S.day('a','b'))+b(2,S.nut('c',1560,430,'Digest 2',{ic:'stamp',w:440,h:225,c:58,m:m.luc})+S.nut('d',1560,795,'Export',{ic:'download',w:440,h:200,c:58})+S.day('b','c')+S.day('d','c')+word(630,790,'Digest 1 + export',TIM))})(), 4);

them('doan2', 'Gửi dấu cuối', [
  'Mình tính xong cả chuỗi rồi, bạn giữ dấu cuối để đối chiếu ở đâu?',
  'Ngay trên tờ cuối, trong yêu cầu khách gửi hay nơi được bảo vệ độc lập?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn nơi độc lập, vì người sửa được cả tập giấy có thể thay luôn dấu đính trên tập.',
  'Còn giao cho khách tự mang mốc đến thì mình lại phải hỏi ai xác nhận mốc ấy.'],
  'Where should the reference digest live?', cau3(hoiH('stamp'),455,['On the last page','In the incoming request','Under separate control'],2,'buddy/ngac'), 4);

them('kiem', 'Giữ mốc rồi sửa thử', [
  'Trong lab, mình ghi lần đọc rồi đến lần xuất, giữ dấu cuối ở ngoài bảng.',
  '{1}Tính lại từ hai hành động thì dấu cuối khớp mốc đã giữ.',
  '{2}Đổi hành động đầu rồi tính lại, lần này {a}không khớp nữa.',
  'Đấy là cách phát hiện thay đổi so với mốc, còn nếu ngay từ đầu người ghi đã khai sai thì con dấu chẳng biết cãi đâu.'],
  'The edited history fails verification', word(960,270,'Reference held outside the table',TIM)+b(1,file(160,370,'Read','Export')+mt(850,460,1230,460)+word(1500,465,'Match',m.luc,68))+b(2,file(160,685,'Change','Export')+mt(850,775,1230,775)+md('a',word(1500,775,'Mismatch',m.do,67))), 5);

them('dai', 'Khi tủ đầy', [
  'Bài thử chỉ có hai hành động, còn một triệu lượt đọc mỗi ngày thì chẳng ai ngồi lật từng tờ được.',
  '{1}Mình cho máy kiểm thứ tự từng tờ, từng chỗ nối và dấu cuối, luôn dùng cùng một cách ghi dữ liệu.',
  '{2}Đội tạo chỉ mục theo {a}mã yêu cầu để tìm nhanh. Bạn thử bấm giờ khi tra một lượt kéo dài qua nửa đêm nhé.'],
  'A long trail needs more than a final check', truc(230,550,1470,[[.15,'Before'],[.5,'Midnight'],[.85,'After']],{c:52})+word(960,270,'Example · 1,000,000 reads per day')+b(1,[450,965,1480].map(x=>bt('stamp',x,425,130,TIM)).join(''))+b(2,banner(760,155,'search','Time a lookup by request ID',m.luc,{mk:'a'})), 5);

them('gap', 'Phải mở thêm ngăn', [
  'Giờ bạn trực cần mở thêm một ngăn để xử lý sự cố thật gấp.',
  '{1}Trước khi mở, ghi lý do, ai duyệt, ngăn nào và được dùng đến lúc nào.',
  '{2}Cách cấp thêm quyền tạm thời trong tình huống khẩn ấy gọi là truy cập khẩn cấp.',
  '{3}Nếu hết giờ mà việc chưa xong thì xin {a}quyết định gia hạn mới, đừng lấy bút kéo dài vạch giờ cũ.'],
  'Emergency access starts with a decision', tt([['On call','user'],['Approver','stamp'],['Access','lock']],[[1,2,'Why, scope, end time',1],[2,3,'Temporary grant',2],[1,2,'New decision?',3,{mk:'a'}]]), 6);

them('kexau', 'Tay còn giữ ngăn kéo', [
  'Nhưng thu con dấu rồi mà người kia vẫn giữ tay trong ngăn kéo thì sao?',
  '{1}Người lạm quyền có thể thử dùng lại phiên đã mở từ lúc được cấp quyền tạm.',
  '{2}Mình báo khi có người dùng quyền ấy và nhờ người thứ hai kiểm cả việc thu quyền lẫn {a}phiên đang mở.',
  'Thử lại bằng phiên đã lưu mới biết đường ấy thực sự đóng chưa.'],
  'A saved session can outlive a grant', word(960,265,'Grant ends here',m.nau)+truc(190,500,1540,[[.5,'Expiry',m.do]],{c:52})+b(1,mt(305,412,1600,412,'Saved session?',m.do,{dy:-53,c:52}))+b(2,banner(720,160,'lock','Revoke the grant and check active sessions',m.luc,{mk:'a'})), 6);

them('cty', 'Rà theo hai chiều', [
  'Ở công ty, người rà chọn một phiếu đã duyệt rồi tìm lần mở hồ sơ tương ứng.',
  '{1}Sau đó mình làm ngược, lấy một dòng nhật ký và đi tìm {a}phiếu duyệt của nó.',
  'Chỉ đi xuôi thì lần mở không có phiếu dễ bị bỏ qua.',
  '{2}Bản thân tập dấu vết có thể chứa dữ liệu cá nhân nên đội cũng quy định ai đọc và bao lâu thì xoá.'],
  'Follow a ticket in both directions', (()=>{const S=sodo();return S.nut('t',395,510,'Approval',{ic:'stamp',w:480,h:295,c:62,m:TIM,mk:'a'})+S.nut('e',1530,510,'Event',{ic:'file-text',w:450,h:295,c:64})+mt(655,445,1280,445,'Find event',m.lam)+b(1,mt(1280,585,655,585,'Find approval',TIM,{dy:60}))+b(2,banner(790,135,'eye','Limit readers and retention for the log itself',m.luc))})(), 7);

them('nhom', 'Một dấu mượn từ nhóm', [
  'Có lần rà quyền, bạn nhìn danh sách cấp trực tiếp mà chẳng thấy dấu nào cho phép đọc.',
  '{1}Khoan kết luận, vì tham gia một nhóm cũng có thể khiến vai ấy thừa hưởng quyền của nhóm.',
  '{2}Mình hỏi cơ sở dữ liệu xem {a}thực tế được làm gì rồi thử lại với vai thường.',
  'Đừng để ứng dụng sở hữu luôn bảng chỉ vì lúc tạo bảng đang tiện đăng nhập.'],
  'Group membership can add effective rights', tt([['Role','user'],['Group','users'],['Database','database']],[[1,2,'Membership',1],[2,3,'Read grant',1],[1,3,'Check effective permissions',2,{mk:'a'}]]), 7);

them('pv', 'Cấp đến đâu', [
  '“Bên hỗ trợ cần tra đúng một hồ sơ. Em cấp quyền gì?”',
  '{1}Em chỉ cho xem {a}đúng hồ sơ và những trường cần thiết. Em kiểm nhật ký có ghi ai xem hồ sơ nào.',
  'Nếu cần thêm, em xin quyền tạm có người duyệt.',
  '{2}Cho mượn tài khoản ứng dụng thì mình lại dùng chung con dấu. Lúc ấy khó biết ai đã mở tủ.'],
  '“Support needs one file. What do you grant?”', pvH('eye','One record, necessary fields','“Borrow the app login”',{c:52}), 8);

them('bt', 'Đổi tờ thứ hai', [
  'Bạn chạy lab và ghi số dòng thấy được trước và sau khi bật chính sách nhé.',
  'Giữ mốc cũ, thử sửa hành động thứ hai trên dữ liệu giả rồi đối chiếu kết quả với dự đoán.',
  'Sau đó lập bảng quyền cho hỗ trợ, ứng dụng đặt phòng và bên đổi cấu trúc, mỗi vai chọn một việc phải bị từ chối.'],
  'Test a refusal for each role', viec('Use the temporary lab',['Compare visible row counts','Edit the second dummy event','Choose a denial for each role'],'coder/viet'), 8);

them('tom', 'Trả con dấu', [
  'Giờ nhìn tờ yêu cầu, mình biết phải tìm gì rồi.',
  '{1}Chia vai theo việc và {2}thử cả dòng được xem lẫn dòng phải giấu bằng đúng vai ấy.',
  '{3}Giữ mốc kiểm toán riêng, còn {4}quyền khẩn thì đóng cả phiên khi hết hạn.',
  'Nếu sinh viên gửi yêu cầu xem và sửa thông tin, từ lúc nào mình phải tính giờ trả lời?'],
  'Make access narrow and traceable', tom4([['users','Roles','By job',m.lam,m.nenLam],['eye','Rows','Test both',m.cam,m.nenCam],['stamp','Audit','External mark',m.luc,m.nenLuc],['timer','Emergency','End sessions',m.do,m.nenDo]],'coder/mung','When is a reply due?').replaceAll('font-size="38"','font-size="44"'), 8);
