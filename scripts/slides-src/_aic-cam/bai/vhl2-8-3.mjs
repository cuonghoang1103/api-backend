import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 8.3 — Tấm thẻ đã trả. Số lấy từ: goc/vhl-8-3.vi.txt, ví dụ sáu máy và kết quả cấu hình mẫu.
export const meta={so:'8.3',slug:'08-03-truy-cap',web:'vhl-8-3-truy-cap',ten:'Truy cập hạ tầng: chỉ khoá SSH, máy trung chuyển, MFA, thu hồi quyền khi nghỉ việc và nhật ký phiên',en:'Infrastructure access: SSH keys only, bastions, MFA, offboarding and session logs',icon:'🪪',moc:'Truy cập',sau:'8.4 · Khi lộ dữ liệu',chuong:CH[8],
 bar:[['id-card','Returned badge'],['key-round','Keys'],['shield','Bastion'],['settings','Lab'],['book-open','Sessions'],['user-minus','Offboarding'],['clock','Expiry'],['flag','Handover']],lienKet:[],
 hoi:['Đã thu thẻ rồi, sao vẫn thấy tên người cũ?','Kiểm cả phiên đang mở và danh tính dùng cho việc chạy tự động.','Phải thấy việc vẫn chạy bằng quyền mới và quyền đã thu hồi bị từ chối.']};
const line=(x,y,t,color=m.xam,c=58)=>T(x,y,t,{c,m:color,giua:true});
const badge=(x,y,who,ic,color)=>hop(x-260,y-160,520,320,{n:'#fff',v:color,day:9,r:34})+hop(x-65,y-135,130,20,{n:color,r:10})+bt(ic,x,y-32,132,color)+line(x,y+100,who,color,52);

them('on', 'Thẻ nằm trên bàn', [
  'Sáng thứ hai, bác bảo vệ chỉ cho mình một dòng lạ trong sổ vào nhà.',
  'Người có tên vừa trả thẻ chiều thứ sáu, thẻ vẫn nằm trên bàn bác, ngay dưới cốc trà.',
  'Ở LabFlow, một việc xuất tệp hằng tuần cũng vừa chạy dưới tên người đã rời đội.',
  'Mình sẽ lần theo cái tên ấy để bàn giao công việc và kiểm cho chắc quyền cũ đã hết nhé.'],
  bia('The badge\ncame back','Why is the name still in the log?',bt('id-card',1450,360,245,m.lam)+nv('researcher/doc',1440,945,410)));

them('so', 'Hai chỗ cùng ghi tên', [
  'Bác lật lại sổ và thấy bên giao nhận vẫn được phép chuyển tài liệu vào phòng theo giấy uỷ quyền mang tên bạn ấy.',
  '{1}Trả thẻ cá nhân đâu có làm tờ giấy nằm ở bàn bên tự biến mất.',
  '{2}Ở LabFlow, quản trị viên đã gỡ quyền trên bảng điều khiển nhưng {a}bộ đặt lịch vẫn dùng thông tin đăng nhập cũ.',
  'Mình cần biết còn nơi nào chấp nhận cái tên ấy.'],
  'One name can survive in another system',badge(465,465,'Personal badge','user',m.lam)+badge(1455,465,'Delivery permit','file-text',m.nau)
  +b(1,bt('x',230,805,115,m.do)+line(595,805,'Console access revoked',m.do,48))
  +b(2,bt('check',1200,805,110,m.luc)+md('a',line(1510,805,'Scheduler active',m.luc,54))), 1);

them('loi', 'Lập sơ đồ lối vào', [
  'Bạn thử đứng trong phòng máy nhìn ngược ra xem những ai có thể làm thay đổi cái máy trước mặt.',
  '{1}Có người thao tác qua bảng điều khiển, có chương trình đưa bản mới lên, lại có tài khoản dành cho lúc khẩn cấp.',
  '{2}Người trực còn có thể mở một kết nối bảo mật để làm việc từ xa, gọi là {a}SSH.',
  'Mỗi đường ấy cần một cách kiểm khi bàn giao.'],
  'Trace every route that can change the server',(()=>{const S=sodo();return S.nut('h',960,580,'Server',{ic:'server',w:420,h:260,c:62,m:m.lam})
  +[['Console',345,350,'monitor'],['Deploy',1575,350,'package'],['Emergency',1575,810,'siren'],['SSH',345,810,'key-round']].map(([t,x,y,ic],i)=>b(i===3?2:1,S.nut(t,x,y,t,{ic,w:440,h:205,c:54,m:i===3?m.luc:m.nau,mk:i===3?'a':undefined})+S.day(t,'h',{o2:y<580?-70:70,den:x<960?'trai':'phai'}))).join('');})(), 1);

them('khoa', 'Ai cầm thẻ', [
  'Trước hết, trên đường làm việc từ xa, làm sao máy biết người tới có đúng chìa?',
  '{1}Bạn giữ phần riêng của cặp khoá, còn máy chủ dùng phần công khai để kiểm xem bạn có {a}khoá riêng tương ứng không.',
  '{2}Đội mình cấp danh tính riêng cho từng người, vì nếu cùng mượn một thẻ thì sổ chỉ ghi được tên trên thẻ.',
  'Dùng chung khoá thì lúc một người nghỉ, cả đội lại phải đổi khoá.'],
  'The private key stays with its holder',badge(420,470,'Private key','key-round',m.lam)
  +b(1,badge(1500,470,'Public key','server',m.luc)+mt(700,470,1220,470,'Proof',m.luc,{c:58,dy:-78,mk:'a'}))
  +b(2,line(960,820,'Separate identities keep the log useful',m.nau,64)), 2);

them('doan1', 'Khoá có mấy phần', [
  'Bạn nghe nói bên này giữ khoá riêng, bên kia giữ khoá công khai, vậy lần đăng nhập ấy đã kiểm mấy yếu tố?',
  'Một yếu tố, hai yếu tố hay cứ có hai máy thì tự động đủ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỉ một thôi, vì máy đang kiểm đúng một việc là bạn có giữ khoá riêng không.',
  'Cần thêm bằng chứng thuộc loại khác mới gọi là xác thực nhiều yếu tố, viết tắt là MFA.'],
  'How many factors does a key pair prove?',cau3(hoiH('key-round'),460,['One factor','Two factors','Two hosts are enough'],0,'reviewer/nghi'), 2);

them('tram', 'Phòng trực bắt buộc', [
  'Dù vào bằng cửa chính hay cửa khẩn cấp, bạn đều phải ghé phòng trực trước.',
  '{1}Máy giúp bạn vào máy riêng theo lối đã duyệt gọi là {a}máy trung chuyển.',
  '{2}Nếu máy này kiểm yếu tố thứ hai, bạn thử xem có lối nào bỏ qua bước ấy không.',
  'Kể cả lúc khẩn cấp, máy đích chỉ nên nhận kết nối quản trị từ máy trung chuyển.',
  'Mình còn bật MFA ở bảng điều khiển và chuẩn bị cách phục hồi máy trung chuyển.'],
  'Every admin path must pass through the bastion',(()=>{const S=sodo();return S.nut('u',340,450,'Operator',{loai:'user',w:410,h:270,c:60})
  +b(1,S.nut('b',960,450,'Bastion',{ic:'shield',w:435,h:270,c:64,m:m.luc,mk:'a'})+S.day('u','b'))
  +b(2,S.nut('t',1580,450,'Private host',{ic:'server',w:465,h:270,c:55,m:m.lam})+S.day('b','t',{m:m.luc})+line(960,720,'MFA at the bastion · Even in emergencies',m.luc,66)+line(960,855,'Console MFA and bastion recovery',m.nau,54));})(), 3);

them('ham', 'Đến phòng nào', [
  'Qua phòng trực rồi, bạn vẫn cần biết giấy phép dẫn mình tới phòng nào trong khu nhà.',
  '{1}Chẳng hạn, người được duyệt có thể dùng kết nối đã xác thực để chuyển tiếp một kết nối khác tới bảng quản trị dữ liệu riêng.',
  'Cách mang kết nối bên trong như vậy gọi là {a}đường hầm SSH.',
  '{2}Đội mạng cần giới hạn cả đích lẫn dịch vụ được phép tới, rồi thử tới tận nơi.'],
  'A tunnel should reach only approved services',line(960,280,'Authenticated SSH session',m.lam,62)+hop(165,380,1590,330,{v:m.lam,n:m.nenLam,day:9,r:155})
  +b(1,bt('monitor',355,545,150,m.lam)+mt(495,555,1425,555,'Forwarded connection',m.luc,{c:56,dy:-67,mk:'a'})+bt('database',1560,545,145,m.luc))
  +b(2,line(960,850,'Verify the destination and the service',m.nau,61)), 3);

them('giay', 'Quy định trên giấy', [
  'Giờ bạn được giao bỏ cách đăng nhập bằng mật khẩu ở máy đích, còn cổng đã kiểm thêm yếu tố thứ hai.',
  '{1}Bạn tìm thấy dòng mình muốn trong tệp cấu hình, nhưng máy còn có thể đọc tệp khác hay áp dụng điều kiện riêng.',
  'Vì vậy mình đưa tên người dùng và địa chỉ nơi họ kết nối vào công cụ kiểm tra của máy chủ.',
  '{2}Khi đó mình mới biết thiết lập nào {a}thực sự có hiệu lực cho lần kết nối ấy.'],
  'Check what applies to this user and source',bt('file-text',340,420,205,m.lam)+line(340,625,'Main file',m.lam)
  +b(1,bt('files',950,420,200,m.cam)+line(950,625,'Other rules',m.nau)+mt(500,420,775,420))
  +b(2,mt(1120,420,1380,420)+bt('settings',1555,420,205,m.luc)+md('a',line(1555,625,'Effective',m.luc))+line(960,845,'sshd -T -C …   ·   Specify the user and source address',m.lam,57)), 4);

them('lab', 'Đọc kết quả thử', [
  'Trong bài thử, công cụ đọc hai cấu hình tạm mà không mở máy chủ nhận kết nối.',
  '{1}Lần đầu cho dùng mật khẩu và {2}cho phép máy hỏi đáp qua bàn phím.',
  'Lần sau, cả hai cách ấy đều tắt, còn {3}{a}kiểm bằng khoá công khai vẫn bật.',
  '{4}Cả hai lần đều cấm đăng nhập thẳng bằng tài khoản có quyền cao nhất trên máy.'],
  'Two settings change in the OpenSSH lab',bang2(['Method','Before','After'],[['Password','Yes','No',m.nau],['Keyboard interactive','Yes','No',m.nau],['Public key','Yes','Yes',m.luc,['a',2]],['Root login','No','No',m.lam]],{tu:1,chia:[.5,.25,.25],c:54}), 4);

them('doan2', 'Dòng chữ có mở cửa không', [
  'Bạn thấy kết quả lần sau đúng như mong đợi, vậy mình dám ký xác nhận điều gì?',
  'Máy đã đọc thiết lập ấy, bạn trực chắc chắn vào được hay yếu tố thứ hai đã được kiểm?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chỉ ký phần đọc thiết lập, vì chưa có ai thử kết nối hay đưa bằng chứng thứ hai.',
  'Đọc nội quy phòng trực đâu có nghĩa là bạn đã đi qua phòng trực.'],
  'What did the configuration check prove?',cau3(hoiH('file-check'),460,['The settings were read','The operator can connect','MFA was enforced'],0,'buddy/ngac'), 4);

them('thu', 'Đừng khoá mình ở ngoài', [
  'Trước khi đổi thật, mình thử đường phục hồi rồi giữ phiên làm việc cũ trong lúc một đồng nghiệp được phép mở phiên mới.',
  '{1}Nhờ bạn ấy dùng khoá tới đúng máy đích và kiểm xem máy có từ chối đăng nhập bằng mật khẩu không.',
  '{2}Nhưng nếu chính bước hỏi đáp qua bàn phím đang dùng để kiểm yếu tố thứ hai thì {a}đừng tắt theo mẫu.',
  'Mình muốn bỏ mật khẩu, đâu muốn bỏ luôn cả ca trực.'],
  'Keep a recovery session while testing a new one',tt([['Operator','user'],['Target','server',m.lam],['Tester','user',m.luc]],[['ghi',1,'Stay connected',0],[3,2,'Approved key',1],[2,3,'Access works',1,{tra:true}],[2,3,'Password denied',1,{m:m.do}],['ghi',2,'Preserve MFA',2,{mk:'a'}]],{c:48}), 4);

them('nhatky', 'Ghép hai trang sổ', [
  'Cuối ca, bác bảo vệ lật sổ vào và sổ ra, tìm hai dòng cùng số thẻ.',
  '{1}Ở đây mình dùng {a}mã phiên để nối danh tính, nơi tới và quyết định duyệt với giờ bắt đầu, giờ kết thúc và kết quả.',
  '{2}Nếu còn ghi cả những gì hiện trên màn hình thì phải hạn chế người xem.',
  'Vì ngay lúc sửa lỗi, màn hình có thể hiện thông tin riêng của sinh viên.'],
  'A session ID connects approval to outcome',truc(240,575,1440,[[.07,'Start'],[.5,'Session'],[.93,'End']],{c:56})
  +b(1,line(335,360,'Who?',m.lam)+md('a',line(960,360,'Session ID',m.nau,70))+line(1580,360,'Outcome',m.luc)+line(960,480,'Approved target',m.lam,47))
  +b(2,bt('lock',385,830,130,m.do)+line(1080,830,'Restrict access to recordings',m.do,58)), 5);

them('phien', 'Người đã vào từ trước', [
  'Đang dò sổ, bạn thấy có dòng ghi giờ vào từ thứ sáu mà chưa có giờ ra.',
  '{1}Gỡ khoá công khai có thể ngăn lần đăng nhập mới bằng khoá ấy, nhưng {a}phiên cũ vẫn có thể hoạt động.',
  '{2}Bạn kiểm danh sách kết nối hiện tại và kết thúc phiên cần đóng theo quy trình đã duyệt.',
  'Thu thẻ ở cổng chẳng tự đưa người đang ở trong phòng ra ngoài.'],
  'Removing a key can leave an old session open',line(340,365,'Existing',m.lam)+line(340,675,'New login',m.nau)+mt(540,365,1070,365,'',m.lam)
  +b(1,mt(1075,365,1510,365,'Still open',m.lam,{c:54,dy:-80,mk:'a'})+mt(545,675,935,675,'',m.nau)+tron('x',1050,675,72,m.do)+line(1440,675,'Key removed',m.do))
  +b(2,bt('power',1640,365,145,m.do)+line(960,865,'Close active sessions separately',m.do,64)), 5);

them('dem', 'Một người có mấy dòng', [
  'Tới đây mình mới hiểu tại sao bác bảo vệ thở dài khi nghe tin khu nhà sắp mở thêm phòng.',
  '{1}Ví dụ đội có hai mươi người, mỗi người được cấp quyền riêng trên sáu máy.',
  '{2}Hai mươi nhân sáu là {a}một trăm hai mươi lượt cấp quyền phải quản lý.',
  '{3}Chỉ một người rời đội thôi, mình đã phải lần theo cả một hàng sáu chấm trên hình rồi.'],
  'One departure can mean six local checks',line(440,265,'6 servers',m.lam,52)+luoi(350,320,180,[[6,m.do],[114,m.lam]],{cot:6,n:120})
  +b(1,line(1190,345,'20 people',m.lam,70))
  +b(2,md('a',line(1190,560,'20 × 6 = 120 grants',m.nau,72)))
  +b(3,mt(810,750,565,337,'',m.do)+line(1240,765,'6 checks per person',m.do,60)), 6);

them('taptrung', 'Một nơi ra quyết định', [
  'Nếu có một nơi quản lý danh tính chung, bạn có thể cấp quyền ngắn hạn và rà thành viên từng nhóm dễ hơn.',
  '{1}Nhưng quyết định chỉ có tác dụng khi từng máy {a}thực sự áp dụng nó.',
  '{2}Đội vận hành cần đối chiếu định kỳ và giữ lối phục hồi riêng nếu dịch vụ danh tính hỏng.',
  'Lối ấy cũng phải được diễn tập có người giám sát.'],
  'Central decisions still need local enforcement',(()=>{const S=sodo();return S.nut('i',405,500,'Identity service',{ic:'users',w:560,h:300,c:57,m:TIM})
  +b(1,S.nut('s',1515,500,'Target host',{ic:'server',w:490,h:300,c:58,m:m.lam})+S.day('i','s',{t:'Revoke',c:52})+md('a',line(1515,785,'Verify locally',m.luc)))
  +b(2,line(575,830,'Rehearse recovery',m.nau,64));})(), 6);

them('sau', 'Máy đang tắt', [
  'Bây giờ năm máy xác nhận đã gỡ quyền, còn máy cuối đang tắt nên chẳng trả lời.',
  '{1}Lấy năm chia sáu, mình mới kiểm được khoảng {a}tám mươi ba phần trăm số nơi cần kiểm.',
  '{2}Bạn giữ phiếu mở và hẹn thử lại khi máy ấy bật lên, xem quyền cũ có quay lại không.',
  'Máy ngủ thì cứ để máy ngủ, đừng ký thay nó nhé.'],
  'An offline host leaves a gap in the evidence',doimay(175,255,1570,260,6,{moi:[0,1,2,3,4],tat:[5]})
  +b(1,md('a',line(790,650,'5 / 6 ≈ 83% verified',m.luc,76)))
  +b(2,bt('clock',1610,660,145,m.nau)+line(960,860,'Keep the ticket open until the last check',m.nau,56)), 6);

them('giao', 'Hai phép thử ngược chiều', [
  'Còn tờ giấy ở bàn giao nhận thì sao, công việc xuất tệp vẫn cần chạy vào tuần tới mà?',
  '{1}Bạn chuyển việc sang danh tính riêng của dịch vụ, chỉ cấp quyền cần thiết rồi kiểm lần chạy kế tiếp.',
  '{2}Sau khi thu hồi quyền cá nhân, mình còn dùng {a}tài khoản thử đã thu hồi để kiểm việc khởi chạy bị từ chối.',
  'Đừng mượn thông tin đăng nhập của người đã nghỉ để thử nhé.'],
  'The job should run and the revoked account should fail',tt([['Service','settings',m.luc],['Export','file-text',m.lam],['Test user','user',m.do]],[[1,2,'Scheduled run',1],[2,1,'File ready',1,{tra:true}],['ghi',3,'Revoked',2,{m:m.do,mk:'a'}],[3,2,'Start request',2],[2,3,'Denied',2,{m:m.do}]],{c:52}), 6);

them('cty', 'Ai ký từng dòng', [
  'Ở công ty, mình nhờ mỗi người phụ trách ghi tên họ lên phiếu bàn giao, kèm giờ kiểm và kết quả.',
  'Nhóm quản lý danh tính xác nhận đã vô hiệu hoá tài khoản và gỡ người cũ khỏi nhóm, {1}còn người trông máy trung chuyển kiểm các phiên đang mở.',
  '{2}Người quản lý lịch cho biết việc xuất tệp dùng tài khoản nào và {3}{a}đội máy đích đưa bằng chứng từ chối.',
  'Bạn nhớ rà cả quyền khẩn, kho mã và bảng điều khiển bên ngoài trước khi khép phiếu.'],
  'Each owner records a result and a time',hang([['users','Identity team','Account and groups',m.lam],['shield','Bastion owner','Active sessions',m.nau],['clock','Scheduler owner','Service identity',TIM],['server','Target owner','Proof of denial',m.luc,'a']],{c:58,cp:53}), 7);

them('kexau', 'Giấy phép còn hạn', [
  'Bác bảo vệ tìm thấy tờ uỷ quyền cũ vẫn còn hạn dù người được cấp đã làm xong việc từ lâu.',
  '{1}Nếu thông tin quản trị ấy lọt ra ngoài, kẻ xấu có thể dùng phần quyền còn hiệu lực.',
  '{2}Bạn rút ngắn thời hạn và giới hạn nơi được tới, đặt cảnh báo khi thấy cách dùng bất thường.',
  '{3}Gặp một phiên {a}ngoài giờ, mình cùng người phụ trách xem lại trước khi kết luận.'],
  'Access can outlast the work',truc(235,615,1450,[[.08,'Start'],[.47,'Job done'],[.9,'Expiry']],{c:52})
  +b(1,mt(920,480,1530,480,'Unused access',m.do,{c:54,dy:-85}))
  +b(2,bt('timer',520,405,215,m.luc)+line(520,855,'Shorten the grant',m.luc))
  +b(3,md('a',line(1350,855,'Review late sessions',m.nau))), 7);

them('pv', 'Câu hỏi bàn giao', [
  '“Tệp xuất đã tới đúng giờ sau khi bàn giao. Em đóng phiếu được chưa?”',
  '{1}Em sẽ xem việc đó chạy dưới tên nào. Rồi em kiểm xem {a}tài khoản thử đã thu hồi có bị từ chối không.',
  'Em còn nhờ đội trực kiểm phiên cũ trên máy trung chuyển.',
  '{2}Tệp tới đúng giờ chỉ cho em biết việc vẫn chạy. Em còn phải kiểm xem quyền cũ đã hết chưa.'],
  '“The export arrived. Is offboarding complete?”',pvH('user-minus','Verify the runner and test denial.','“The file proves it.”',{c:54}), 8);

them('bt', 'Thử với cấu hình riêng', [
  'Bạn mở kết quả bài thử và khoanh hai dòng đã đổi giữa hai lần đọc.',
  'Sau đó trên cấu hình tạm trong môi trường thử, bật lại riêng phần hỏi đáp qua bàn phím và xem dòng nào đổi theo.',
  'Cuối cùng, lập bảng bàn giao cho LabFlow, mỗi lối có một người kiểm và một bằng chứng, kể cả việc đặt lịch lẫn phiên còn mở.'],
  'Prepare a handover someone else can check',viec('Use the disposable lab setup',['Circle the two changed settings','Retest keyboard interaction alone','Map each path to an owner and evidence'],'coder/viet'), 8);

them('tom', 'Khép sổ', [
  'Giờ bác bảo vệ đã biết vì sao tên cũ lại xuất hiện rồi nhé.',
  '{1}Cấp danh tính riêng, rồi {2}kiểm thêm yếu tố khác trên đường qua máy trung chuyển.',
  '{3}Giữ nhật ký để nối được từng phiên với người vào và nơi tới.',
  '{4}Khi bàn giao, thử xem việc còn chạy được không và quyền cũ đã hết chưa.',
  'Nhưng nếu sổ cho thấy có người vừa đọc nhầm báo cáo riêng của sinh viên thì trong ngày đầu mình làm gì?'],
  'Close the register only after checking both outcomes',tom4([['id-card','Identity','One per person',m.lam,m.nenLam],['shield','Bastion','Check MFA',m.cam,m.nenCam],['book-open','Session','Who went where',m.luc,m.nenLuc],['user-minus','Revoke','Test denial',m.do,m.nenDo]],'coder/mung','Next: a possible leak'), 8);
