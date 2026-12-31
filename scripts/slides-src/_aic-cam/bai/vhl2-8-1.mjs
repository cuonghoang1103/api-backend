import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 8.1 — Ruột khoá ở cửa sau. Số lấy từ: goc/vhl-8-1.vi.txt, ví dụ đội máy và lab thông báo giả.
export const meta = {so:'8.1', slug:'08-01-va-loi', web:'vhl-8-1-va-loi', ten:'Vá lỗi có kỷ luật: CVE, danh sách lỗ hổng đang bị khai thác, SBOM và cửa sổ vá', en:'Disciplined patching: CVEs, known-exploited lists, SBOMs and patch windows', icon:'🔧', moc:'Vá lỗi', sau:'8.2 · WAF và DDoS', chuong:CH[8],
 bar:[['lock','The lock'],['file-text','Advisory'],['list','Inventory'],['flag','Priority'],['server','Coverage'],['clock','Patch window'],['shield-check','Trust'],['check','Your turn']], lienKet:[],
 hoi:['Đã thay gói rồi mà vẫn có cảnh báo?','Kiểm cả máy tạo báo cáo.','Đối chiếu mã ảnh trên từng máy với bản đã vá rồi quét lại.']};
const note=(x,y,t,mau=m.xam,c=58)=>T(x,y,t,{c,m:mau,giua:true});
const door=(x,t,color)=>hop(x-200,280,400,490,{v:m.nau,n:m.nen,day:10,r:12})+hop(x-152,332,304,130,{v:m.vien,n:'#fff'})+bt('lock',x+76,590,120,color)+note(x,865,t,color,62);

them('on', 'Lại đúng cảnh báo ấy', [
  'Chiều thứ sáu, bạn trực vừa báo đã thay khoá thì bác bảo vệ mở được cửa sau bằng chìa cũ.',
  'Bạn chạy ra xem, đúng là ổ khoá mới tinh, có điều nó nằm ở cửa trước.',
  'Sáng thứ hai, đội đặt phòng LabFlow cũng nhận lại cảnh báo vừa đánh dấu đã sửa.',
  'Mình cùng tìm xem phải vá chỗ nào trước và lấy gì chứng minh đã vá hết nhé.'],
  bia('The old key\nstill works','Which doors got the new lock?',bt('key-round',1450,355,230,m.cam)+nv('reviewer/ngac',1450,945,400)));

them('ruot', 'Hai cửa chung một loại ruột', [
  'Bác bảo vệ đưa mình tờ thông báo thu hồi một loại ruột khoá của khu nhà.',
  '{1}Hai cánh cửa khác màu, lắp khác ngày, nhưng thợ dùng {a}cùng loại ruột bên trong.',
  '{2}Ở LabFlow, trang đặt phòng và chương trình chạy ngầm để tạo báo cáo cũng dùng chung một thư viện.',
  'Thay thư viện ở trang đặt phòng thì chương trình kia vẫn dùng bản cũ.'],
  'Two doors share the same faulty part',door(350,'Booking site',m.do)+door(1570,'Reports',m.do)
  +b(1,bt('lock',960,395,205,m.do)+md('a',note(960,575,'Same cylinder',m.do,62)))
  +b(2,note(960,710,'Shared library',m.lam)+mt(740,700,580,640)+mt(1180,700,1340,640)), 1);

them('ma', 'So đúng thông báo', [
  'Trước khi đi tìm thư viện ấy, mình muốn chắc cả đội đang nói về cùng một lỗi.',
  '{1}Một lỗ hổng đã công bố có thể được cấp {a}mã CVE để cả đội nhận ra đúng lỗi ấy.',
  '{2}Bạn dùng mã đó để nối kết quả quét với thông báo của hãng và phiếu cần xử lý.',
  'Rồi mở thông báo xem đúng sản phẩm nào và những phiên bản nào bị ảnh hưởng.'],
  'A CVE ID links three records',(()=>{const S=sodo();return S.nut('s',345,490,'Scan',{ic:'search',w:440,h:320,c:68})
  +b(1,S.nut('a',960,490,'Advisory',{ic:'file-text',w:460,h:320,c:66,m:m.nau})+md('a',note(960,815,'Same CVE ID',m.nau,78)))
  +b(2,S.nut('t',1575,490,'Ticket',{ic:'ticket',w:440,h:320,c:68})+S.day('s','a')+S.day('a','t'));})(), 2);

them('nhan', 'Nhìn bên trong vỏ', [
  'Có khi thợ đã thay ruột mà trên vỏ vẫn in nguyên tên cũ.',
  '{1}Bên cung cấp hệ điều hành cũng có thể đưa phần sửa về nhánh cũ mà giữ nhãn phiên bản ban đầu.',
  '{2}Mỗi lần đóng gói có một mã bản dựng. Bạn so {a}mã ấy với mã bản đã vá do bên cung cấp công bố.',
  'Chỉ nhìn cái nhãn, mình dễ gọi thợ quay lại thay luôn cả cái vỏ.'],
  'An old label can hide a backported fix',bt('tag',370,465,270,m.cam)+note(370,710,'Old label',m.cam,70)
  +b(1,bt('wrench',960,465,235,m.lam)+note(960,710,'Backport',m.lam,70)+mt(550,465,780,465))
  +b(2,mt(1140,465,1370,465)+bt('file-check',1550,465,245,m.luc)+md('a',note(1550,710,'Fixed build',m.luc,68))+note(960,875,'Check the supplier and the build ID')), 2);

them('ke', 'Tờ đặt hàng và đồ đã lắp', [
  'Muốn biết cửa nào gắn đúng loại ruột ấy, bạn lấy tờ đặt hàng hay bảng kê đồ đã lắp?',
  '{1}Tệp khoá phụ thuộc giống tờ đặt hàng. Nó ghi rõ mình định cài phiên bản nào của từng thư viện.',
  '{2}Còn bảng kê các thành phần trong sản phẩm đã dựng có tên là SBOM.',
  '{3}Bạn có thể thấy cả {a}gói của hệ điều hành mà người viết ứng dụng chưa từng ghi vào tờ đặt hàng.'],
  'The build can contain more than the lockfile',bang2(['Component','Lockfile','Build SBOM'],[['App library','Planned','Found',m.lam],['Runtime','Outside this list','Found',m.nau],['OS package','Outside this list','Found',m.luc,['a',2]]],{tu:1,chia:[.32,.36,.32],c:54}), 3);

them('anh', 'Gắn bảng kê vào đúng cửa', [
  'Bảng kê đầy đủ mà quên ghi lắp ở cửa nào thì bác bảo vệ vẫn phải đi một vòng.',
  '{1}Ở đây, gói chứa chương trình và môi trường để chạy nó được gọi là ảnh.',
  'Mình gắn bảng kê vào {a}mã cố định của chính ảnh đó.',
  '{2}Tra bản ghi triển khai theo mã này, bạn tìm được máy đang dùng ảnh và đội có thể thay nó.'],
  'Follow the image digest to the running service',(()=>{const S=sodo();return S.nut('b',340,430,'SBOM',{ic:'list',w:420,h:260,c:62})
  +b(1,S.nut('i',965,430,'Image B',{ic:'package',w:440,h:260,c:62,m:TIM})+S.day('b','i')+md('a',note(965,720,'Image digest',TIM)))
  +b(2,S.nut('w',1580,430,'Worker',{ic:'server',w:420,h:260,c:62,m:m.lam})+S.day('i','w')+note(1580,720,'Reports team',m.lam)+note(960,865,'Match the deployment record',m.nau));})(), 3);

them('diem', 'Điểm cao nói gì', [
  'Giờ bạn đang cầm hai phiếu, một phiếu ghi hơn chín điểm, phiếu kia hơn bảy điểm.',
  '{1}Thang điểm mô tả mức độ nghiêm trọng về kỹ thuật có tên là {a}CVSS.',
  'Khi so điểm, bạn nhớ xem phiên bản thang chấm và điều kiện người chấm đã giả định.',
  '{2}Con số ấy đâu biết cửa nào nhà mình mở ra đường, cửa nào nằm sâu trong kho.'],
  'CVSS measures technical severity',cdung([['Batch',9.2,m.nau],['Booking',7.1,m.lam]],{x:110,w:900,h:485,c:68,cn:54,tu:1,mot:true})
  +b(1,md('a',note(1420,355,'CVSS',m.nau,86))+note(1420,470,'Version and assumptions',m.xam,50))
  +b(2,bt('door-open',1420,660,190,m.cam)+note(1420,855,'Which door is exposed?',m.nau,50)), 4);

them('bangchung', 'Có ai dùng lỗi này chưa', [
  'Bác bảo vệ còn muốn biết đã có ai lợi dụng lỗi của loại khoá này ở đâu chưa.',
  '{1}Có một danh mục riêng ghi lại những lỗ hổng đã có bằng chứng bị khai thác.',
  'Bạn sẽ gặp danh mục ấy dưới tên {a}KEV của CISA.',
  '{2}Có tên thì kiểm sớm, còn vắng tên thì mình vẫn phải xem nhà mình có bị ảnh hưởng không.'],
  'A KEV entry means exploitation has been observed',bt('clipboard-list',370,540,320,m.lam)+md('a',note(370,810,'CISA KEV',m.lam,74))
  +b(1,mt(590,475,880,350,'',m.do)+note(1330,350,'Listed · Check early',m.do,64))
  +b(2,mt(590,605,880,735,'',m.nau)+note(1330,735,'Absent · Still check',m.nau,62)), 4);

them('doan1', 'Mở phiếu nào trước', [
  'Việc xử lý theo lô dùng dữ liệu giả có lỗi hơn chín điểm, còn lỗi hơn bảy điểm trên đường đặt phòng công khai đã bị khai thác.',
  'Bạn xem việc chạy lô trước, đường đặt phòng trước hay chờ cả hai cùng vào danh mục?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình xem đường đặt phòng trước vì người ngoài chạm tới được và đã có bằng chứng khai thác.',
  'Chờ hay chỉ nhìn điểm đều bỏ mất hai dấu hiệu ấy.'],
  'Which finding gets the first review?',cau3(hoiH('flag'),460,['Batch · 9.2','Public bookings · 7.1','Wait for both listings'],1,'builder/nghi'), 4);

them('lab', 'Đếm theo nơi lắp', [
  'Bạn nhớ giao cả phiếu chạy lô cho người xử lý và ghi hạn nhé, vì lát nữa nó sẽ xuất hiện lại.',
  '{1}Trong bài thử với tên giả, cùng một thông báo khớp cả trang đặt phòng lẫn máy làm báo cáo.',
  '{2}Thông báo kia khớp việc chạy lô, thành ra {a}hai lỗi mà có tới ba nơi cần xem.',
  'Máy thử chỉ so đúng phiên bản mẫu, ngoài thực tế còn phải xét cả khoảng phiên bản.'],
  'Two notices match three deployments in the lab',note(410,315,'Notice A',m.do,68)+note(1510,315,'Notice B',m.nau,68)
  +b(1,mt(410,395,310,565,'',m.do)+mt(460,395,880,565,'',m.do)+o2(110,590,420,165,'Web','Image A',m.do,{cp:46})+o2(735,590,440,165,'Worker','Image B',m.do,{cp:46}))
  +b(2,mt(1510,395,1560,565)+o2(1360,590,420,165,'Batch','Image C',m.nau,{cp:46})+md('a',note(960,875,'2 notices · 3 matches',m.lam,66))), 5);

them('doi', 'Còn một dòng', [
  'Mình chạy thử lần lượt, mỗi lần chỉ thay ảnh của một dịch vụ rồi đếm lại.',
  '{1}Từ ba dòng ban đầu, {2}thay ảnh của trang đặt phòng xong còn hai dòng, y như chuyện chiếc chìa khoá cũ.',
  '{3}Đổi cả ảnh của chương trình tạo báo cáo rồi thì chỉ còn {a}một dòng cảnh báo cho việc chạy lô.',
  'Bạn mở dòng ấy ra sẽ thấy tên bộ phân tích, nên thay thư viện tạo giao diện thêm lần nữa cũng chẳng ích gì.'],
  'One batch finding survives both updates',cdung([['Before',3,m.do],['Web updated',2,m.cam],['Worker updated',1,m.lam,'a']],{h:460,tu:1,c:76,cn:52})
  +b(3,note(1460,350,'parser 3.0',m.lam,58)), 5);

them('phan', 'Tính theo máy', [
  'Giờ đổi cách đếm, vì một dịch vụ có thể chạy trên nhiều máy.',
  '{1}Trong ví dụ này, mười hai máy phục vụ trang đặt phòng cộng bốn máy nền là mười sáu máy.',
  '{2}Vá xong nhóm phục vụ đặt phòng, lấy mười hai chia mười sáu được {a}bảy mươi lăm phần trăm.',
  '{3}Mình vẫn chưa yên tâm đâu. Trong nhóm còn lại có thể có chương trình duy nhất đọc được toàn bộ báo cáo sinh viên.'],
  'Which machines are in the last quarter?',doimay(180,210,1170,120,12)+doimay(1350,210,390,120,4,{m:m.nau})
  +b(1,note(960,405,'12 web + 4 workers = 16',m.lam,72))
  +phan(170,520,1580,170,[['12 web',12,m.luc,2],['4 workers',4,m.do,3]],{c:58})
  +b(2,md('a',note(735,835,'12 / 16 = 75% patched',m.luc,68)))+b(3,bt('file-text',1550,830,160,m.do)), 5);

them('doan2', 'Danh mục sạch', [
  'Bộ điều khiển báo mười sáu máy sẵn sàng, nhưng danh mục chỉ có mười lăm máy, đều sạch.',
  'Bạn đóng phiếu, tìm máy vắng mặt hay coi máy ấy cũng sạch vì đã được báo là sẵn sàng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tìm máy thiếu nhé, vì báo sẵn sàng đâu cho mình biết máy ấy đang chạy ảnh nào.',
  'Đóng phiếu lúc này giống như chỉ kiểm những cửa mình tiện đi qua rồi ký cho cả khu nhà.'],
  '16 ready, 15 inventoried. What now?',cau3(doimay(575,208,770,235,16,{cot:8}),460,['Close the ticket','Find the missing instance','Trust the readiness check'],1,'translator/ngac'), 5);

them('hen', 'Hẹn giờ thay', [
  'Khi đã tìm đủ máy, bạn hẹn với đội phụ trách một khoảng để thử và đưa bản sửa lên, gọi là {a}cửa sổ vá.',
  '{1}Mỗi tuần mình có thể cùng cả đội xem qua các bản cập nhật thường lệ.',
  'Trước khi vá, mình còn thử xem có quay về bản cũ được không.',
  '{2}Nhưng nếu lỗi đã bị lợi dụng và đúng cửa nhà mình đang mở thì cần có cách vá khẩn.',
  'Mình cân cả thiệt hại nếu chờ lẫn thời gian để thử cho an toàn.'],
  'Keep an emergency option between patch windows',md('a',note(960,290,'Patch windows',m.lam,70))+truc(240,550,1430,[],{c:52})
  +b(1,[330,1570].map(x=>bt('calendar',x,425,155,m.lam)+note(x,655,'Weekly review',m.lam)).join(''))
  +b(2,bt('siren',950,435,160,m.do)+note(950,655,'Urgent fix',m.do)+note(960,855,'Cost of waiting vs. time to test',m.nau,60)), 6);

them('thu', 'Báo cáo mở được', [
  'Trước giờ hẹn, mình lưu ảnh đang chạy rồi thử khôi phục. Để dựng lại, mình dùng ảnh nền đã duyệt, có sẵn công cụ và thư viện hệ thống.',
  '{1}Quét ảnh mới xong, mình nhờ người làm báo cáo chạy thử với dữ liệu giả.',
  '{2}Bạn ấy mở được báo cáo nhưng so với mẫu thì {a}thiếu hẳn một cột.',
  'May mà mình hỏi kết quả có đúng không. Hỏi mở được không thì đã nhận một tiếng có.'],
  'An open report can still be missing a column',note(500,310,'Expected',m.lam,68)+lo(140,410,720,340,3,3,m.lam)
  +b(1,note(1420,310,'Test report',m.nau,68)+lo(1060,410,720,340,3,2,m.nau))
  +b(2,bt('x',1650,580,130,m.do)+md('a',note(1420,870,'Missing column',m.do,64))), 6);

them('cty', 'Ký khi nào', [
  'Khi báo cáo đã khớp và quyền truy cập đúng, đội vận hành thay dần máy rồi theo dõi tỷ lệ lỗi.',
  '{1}Người phụ trách so mã ảnh tới {a}máy cuối, kiểm cả việc theo lịch chưa chạy và quét lại trước khi đóng phiếu.',
  '{2}Nếu phải lùi về bản còn lỗi thì mở lại phiếu, ghi cách bảo vệ tạm thời.',
  'Lúc bàn giao nhớ hẹn giờ kiểm tiếp, vì chữ tạm thường ở lại lâu hơn mình nghĩ.'],
  'The ticket follows the deployed version',tt([['Owner','user'],['Fleet','server',m.nau],['Ticket','ticket',TIM]],[[1,2,'Check error rate',0],[2,1,'Last digest',1,{tra:true,mk:'a'}],[1,3,'Include jobs and rescan before closing',1],[2,3,'Old flaw back? Reopen',2,{m:m.do}]],{c:49}), 6);

them('kexau', 'Thợ mang nhầm hộp', [
  'Lúc cả đội đang vội thay khoá, có người đưa một hộp linh kiện kèm tờ giấy ghi khẩn.',
  '{1}Kẻ xấu có thể gửi thông báo giả để mình tự đưa một gói chưa được phép vào hệ thống.',
  '{2}Bạn đối chiếu tin với hãng, lấy gói ở {a}kho đã duyệt và giữ lại bản ghi dựng.',
  '{3}Dù gấp mình vẫn thử trên dữ liệu tách riêng trước khi thay rộng hơn.'],
  'An urgent notice still needs a trusted source',bt('mail',325,390,200,m.cam)+note(325,580,'Urgent notice',m.nau)
  +b(1,mt(510,390,756,390,'',m.do)+bt('package',950,390,195,m.do)+note(950,580,'Unknown source',m.do)+bt('ban',1540,390,190,m.do)+note(1540,580,'Stop here',m.do))
  +b(2,md('a',note(500,825,'Approved repository',m.luc,60)))+b(3,mt(870,825,1090,825,'',m.luc)+note(1450,825,'Isolated test',m.luc,60)), 7);

them('pv', 'Buổi phỏng vấn', [
  'Người phỏng vấn hỏi, em lấy gì chứng minh bản vá đã tới chỗ làm báo cáo?',
  '{1}Em sẽ mở bản ghi triển khai và so {a}mã ảnh trên máy đang chạy với bản đã duyệt.',
  'Rồi em tạo báo cáo thử, so từng cột, quét lại và tìm máy chưa báo về.',
  '{2}Bản dựng qua kiểm tra rồi thì em vẫn cần biết máy làm báo cáo có đang chạy đúng bản ấy không.'],
  '“How do you prove the worker was patched?”',pvH('search','Match the live digest and test the report.','“The build passed.”',{c:51}), 8);

them('bt', 'Tìm thêm một cửa', [
  'Bạn chạy bài thử với danh mục giả rồi khoanh những dòng còn lại sau khi thay ảnh trang đặt phòng.',
  'Tiếp theo, thêm một việc theo lịch dùng chung ảnh cũ của máy báo cáo, giữ nguyên hai lần cập nhật rồi đếm lại.',
  'Cuối cùng chọn một ảnh của LabFlow, ghi nơi dùng ảnh và bằng chứng bạn muốn thấy trước khi ký đóng phiếu.'],
  'Find the door that was missed',viec('Trace one image',['Count matches after the web update','Add a scheduled job using image B','List users of the image and proof of repair'],'coder/viet'), 8);

them('tom', 'Trả chìa cho bác bảo vệ', [
  'Trước khi trả chìa cho bác bảo vệ, mình {1}đối chiếu thông báo của hãng rồi {2}tìm đúng từng cửa dùng ruột khoá ấy.',
  '{3}Ưu tiên nơi có người lợi dụng được lỗi và đã có bằng chứng khai thác.',
  '{4}Đến giờ vá thì thử, thay và kiểm tới máy cuối cùng.',
  'Nhưng nếu đám đông đã chen kín lối vào trong lúc chờ thợ, làm sao giữ đường cho sinh viên đặt phòng?',
  'Bài sau mình ra cổng xem nhé.'],
  'Check every door before signing off',tom4([['file-text','Advisory','Check the build',m.lam,m.nenLam],['list','SBOM','Trace the image',m.cam,m.nenCam],['flag','Priority','Check exposure',m.do,m.nenDo],['check','Window','Verify every fix',m.luc,m.nenLuc]],'coder/mung','Next: a crowded gate'), 8);
