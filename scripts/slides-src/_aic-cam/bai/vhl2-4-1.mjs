import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 4.1 — Lần theo thay đổi từ một lượt đặt lỗi. Số lấy từ: goc/vhl-4-1.vi.txt, tình huống hai cơ sở, sổ thay đổi và mô phỏng.
export const meta = { so: '4.1', slug: '04-01-nguon-su-co', web: 'vhl-4-1-nguon-su-co', ten: 'Chuyện gì vừa đổi?', en: 'What just changed?', icon: '📋', moc: 'Mã, cấu hình, dữ liệu và sổ thay đổi', sau: '4.2 · Deploy cuốn chiếu và blue-green không rơi request', chuong: CH[4],
  bar: [['phone-call', 'The call'], ['key-round', 'Three changes'], ['clock', 'First failure'], ['book-open', 'Change log'], ['route', 'Replay'], ['flask-conical', 'One test'], ['lock', 'Access'], ['flag', 'Your turn']],
  lienKet: [['Debug có phương pháp', 'cuongthai.com/courses/debug-co-phuong-phap', 'cap']],
  hoi: ['Vừa phát hành xong thì có lỗi, lùi ngay được không?', 'So lượt lỗi với lượt tốt và xem nhóm nào đã nhận bản mới. Kiểm tra bản cũ còn đọc được dữ liệu rồi thử lùi ở nhóm nhỏ.', 'Nếu lỗi vẫn còn, kiểm tra cả cấu hình, dữ liệu và dịch vụ bên ngoài.'] };

const label = (x, y, t, color = m.xam, c = 56) => T(x, y, t, { c, m: color, giua: true });
const stamp = (x, y, ic, t, color) => bt(ic, x, y, 160, color) + label(x, y + 140, t, color);

them('on', 'Điện thoại vẫn reo', [
  'Chín giờ mười hai, một sinh viên gọi tới quầy đăng ký của LabFlow, bảo em thấy phòng trống mà bấm đặt mãi chẳng được.',
  'Bạn vừa đưa bản mới lên lúc chín giờ nên xung phong trả về bản cũ ngay.',
  'Mười phút sau, bản cũ chạy rồi mà điện thoại vẫn reo, lần này đến lượt bạn muốn gọi ai đó.',
  'Nhiều sự cố bắt đầu từ một thay đổi, nên mình cùng tìm xem vừa có gì đổi rồi thử với một tài khoản nhé.'],
  bia('What just\nchanged?', '09:12 · West campus can see rooms but cannot book', bt('phone-call', 1450, 348, 230, m.do) + nv('buddy/lo', 1450, 945, 380)));

them('bien', 'Căn nhà vẫn ở đấy', [
  'Bạn đem giấy tới nhà số sáu để xin xác nhận, nhưng sáng nay người ta vừa thay biển số nhà ở cả dãy.',
  '{1}Bạn cứ theo địa chỉ cũ thì vẫn gõ được cửa, chỉ có điều {a}người mở cửa chẳng biết bạn là ai.',
  '{2}Ở LabFlow, chỗ kiểm tra sinh viên đủ điều kiện đặt phòng cũng có một địa chỉ quen như thế.',
  'Nếu đường tới đó đổi thì bạn có thể gọi đúng địa chỉ mà vẫn gặp rắc rối.'],
  'One address can lead to a different door',
  stamp(290, 480, 'mail', 'Address 6', m.nau) + stamp(1540, 355, 'house', 'Old door', m.luc)
  + mt(395, 450, 1430, 355, 'Yesterday', m.luc, {dy: -65})
  + b(1, mt(395, 510, 1430, 700, 'Today', m.do, {dy: 65}) + stamp(1540, 700, 'house', 'New door', m.do) + md('a', label(1680, 700, '?', m.do, 74)))
  + b(2, label(865, 870, 'LabFlow calls the same address', m.lam)), 1);

them('quay', 'Ai được nhận chìa khoá', [
  'Trước khi lần theo địa chỉ, mình ghé quầy giao chìa khoá xem nhân viên quyết định thế nào.',
  '{1}Bạn ấy đọc tên sinh viên rồi tra danh sách theo hướng dẫn, giống như chương trình làm theo {a}mã bạn viết.',
  '{2}Quầy cho phép chờ bao lâu là một lựa chọn có thể chỉnh riêng, mình gọi đó là cấu hình.',
  '{3}Còn tên trên danh sách là dữ liệu, tức những gì bạn ấy dựa vào để giao chìa khoá.'],
  'Three changes can affect one booking',
  bt('key-round', 960, 773, 175, m.nau) + label(960, 913, 'Room key', m.nau)
  + [[335,'book-open','Instructions','Code',m.lam],[960,'timer','Wait limit','Config',m.cam],[1585,'clipboard-list','Student list','Data',m.luc]].map(([x,ic,t,k,color],i) =>
    b(i+1, stamp(x, 335, ic, t, color) + (i ? label(x, 555, k, color, 48) : md('a',label(x, 555, k, color, 48))) + mt(x, 605, 960 + (i-1)*110, 670, '', color))).join(''), 2);

them('doan1', 'Tên biến mất', [
  'Đợt nhập lịch vừa ghi đè danh sách đủ điều kiện, thế là tên bạn sinh viên biến mất.',
  'Chạy lại chương trình hôm qua thì lấy lại được gì, một là tên trên danh sách, hai là hạn đăng ký đã lỡ hay ba là cách xét cũ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỉ có cách xét cũ thôi, vì chương trình vẫn đọc danh sách vừa bị ghi đè.',
  'Muốn lấy lại tên thì phải tìm được dữ liệu cũ, còn chuyện quá hạn phải nhờ phòng đào tạo.'],
  'What comes back when you roll back code?', cau3(hoiH('clipboard-list'), 460, ['The missing name', 'The missed deadline', 'The old instructions'], 2, 'translator/nghi'), 2);

them('gia', 'Lùi được tới đâu', [
  'Thế nên mỗi khi có người bảo cứ đổi đi, hỏng thì lùi, mình hỏi có bao nhiêu người bị ảnh hưởng và bao lâu mới phát hiện.',
  '{1}Bản lỗi trên một máy có thể chỉ chạm tới vài bạn, nhưng {2}một lần sửa cả bảng có thể chặn hết sinh viên.',
  'Nếu lúc phát hiện đã {a}quá hạn đăng ký, bạn có khôi phục được bảng thì vẫn còn người lỡ hẹn.'],
  'A restored list cannot reopen a deadline',
  truc(235, 680, 1440, [[0.05, 'Change'], [0.49, 'Deadline',m.do], [0.94,'Recovery',m.luc]], {c: 52})
  + b(1, stamp(307, 376, 'server', 'One machine', m.lam))
  + b(2, stamp(941, 376, 'calendar-x', 'All students blocked', m.do) + stamp(1589, 376, 'database', 'List restored', m.luc)
    + md('a',label(960, 875, 'Who missed the deadline?', m.do, 68))), 2);

them('cap', 'Hai lượt đặt cạnh nhau', [
  'Quay lại cuộc gọi lúc chín giờ mười hai, bạn trực tìm một lượt đặt hỏng rồi lấy thêm một lượt thành công gần giờ đó.',
  '{1}Cả hai đều đặt phòng bằng bản tám, {2}nhưng phía tây vướng ở bước {a}kiểm tra điều kiện, còn phía đông đi qua được.',
  'Mình so cả thời gian chờ thực tế và nơi nhận cuộc gọi kiểm tra, vì cùng một bản vẫn có thể lỗi riêng với dữ liệu phía tây.'],
  'The same build can behave differently',
  (() => { const S = sodo();
    return S.nut('w', 315, 380, 'West', {loai:'user',w:340,c:52}) + S.nut('e',315,770,'East',{loai:'user',w:340,c:52})
      + b(1, [380,770].map((y,i) => S.nut('b'+i,935,y,'Build 8',{loai:'app',w:360,c:50}) + S.day(i?'e':'w','b'+i,{t:'Book',c:46})).join(''))
      + b(2, S.nut('bad',1600,380,'Failed',{loai:'ext',hong:true,w:340,c:52}) + S.nut('ok',1600,770,'Passed',{loai:'ext',m:m.luc,w:340,c:52})
        + S.day('b0','bad',{t:'Eligibility',mk:'a',c:46,m:m.do}) + S.day('b1','ok',{t:'Eligibility',c:46,m:m.luc})); })(), 3);

them('gio', 'Đồng hồ nào đúng', [
  'Lượt bạn vừa xem có khi đã là lượt thứ mấy rồi, vì đâu phải ai gặp lỗi cũng nhấc máy gọi ngay.',
  '{1}Mình tìm lượt lỗi sớm nhất còn dấu vết rồi đưa các giờ về cùng múi giờ để so.',
  '{2}Nếu hai đồng hồ có thể lệch tới một phút, một thay đổi ghi {a}sau lỗi ba mươi giây vẫn đáng xem.',
  'Chậm hơn trên giấy thôi, ngoài đời nó có thể đã tới trước.'],
  'Allow for clock differences',
  truc(245, 615, 1430, [[0.1,'−60 s'],[0.5,'First failure',m.do],[0.9,'+60 s']], {c:54})
  + b(1, bt('circle-x',960,390,180,m.do) + mt(960,493,960,584,'',m.do))
  + b(2, bt('settings',1246,390,170,m.cam) + mt(1246,493,1246,584,'',m.cam)
    + md('a',label(1246,255,'+30 s',m.cam,64)) + label(960,850,'Clocks may differ by 1 minute',m.lam,64)), 3);

them('lich', 'Ba dòng trước lỗi', [
  'Mình xếp các mốc đã biết lên cùng một trục, bắt đầu từ {1}chín giờ, khi bản tám tới cả hai cơ sở.',
  '{2}Tám phút sau, phía tây nhập lịch mới, rồi {3}đến chín giờ mười một, phía đông đổi thời gian chờ.',
  '{4}Một phút sau đó, phía tây báo lỗi trong khi phía đông vẫn đặt được phòng.',
  'Bây giờ bạn thử che dòng ghi giờ đi và nhìn xem {a}phía tây đã nhận những gì.'],
  'Which changes reached the west campus?',
  truc(200, 590, 1510, [], {c:48})
  + [[230,380,'09:00','Both get v8',m.lam],[1170,765,'09:08','West calendar',m.luc],[1522.5,380,'09:11','East timeout',m.cam],[1640,765,'09:12','West fails',m.do]].map(([x,y,t,s,color],i) =>
    b(i+1, '<path d="M'+x+' 590 V'+(y<590?520:680)+'" stroke="'+color+'" stroke-width="8"/>' + label(x,y,t,color,68) + (i===3 ? md('a',label(x,y+82,s,color,48)) : label(x,y+82,s,color,48)))).join(''), 3);

them('doan2', 'Dòng nào còn đáng xem', [
  'Bạn trực bảo cứ kiểm tra thay đổi gần nhất cho nhanh, vì nó chỉ cách lúc có điện thoại một phút.',
  'Bạn giữ dòng nào, một là chỉ thời gian chờ, hai là chỉ lịch mới hay ba là lịch mới và bản tám?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình giữ cả lịch và bản tám, vì mã mới có thể đọc sai lịch mới.',
  'Dòng gần nhất nghe hấp dẫn thật, nhưng nó chỉ đổi cách phía đông làm việc.'],
  'Which internal changes stay on the list?', cau3(hoiH('list-filter'),460,['East timeout only','West calendar only','West calendar and build 8'],2,'researcher/ngac'), 3);

them('ngoai', 'Địa chỉ quen', [
  'Còn một chỗ mình chưa hỏi tới, đó là bên nhận cuộc gọi kiểm tra điều kiện.',
  '{1}Địa chỉ vẫn thế nhưng họ có thể đổi đường đi bên trong, giống dãy nhà thay biển lúc sáng.',
  '{2}Bạn ghi xem phản hồi có {a}thêm trường nào hay chậm hơn trước không, kèm nguồn và mức chắc chắn.',
  'Nếu nhà cung cấp báo vừa đổi đường thì mình có thêm đầu mối, còn muốn biết nó gây lỗi hay không thì phải thử.'],
  'The provider can change the route',
  (() => { const S=sodo();
    return S.nut('a',310,570,'LabFlow',{loai:'app',w:370,c:48}) + S.nut('b',925,570,'Address',{loai:'ext',w:370,c:48}) + S.day('a','b',{t:'Call',c:46})
    + b(1, S.nut('c',1590,345,'Route 6',{loai:'lb',w:355,c:48}) + S.nut('d',1590,795,'Route 7',{loai:'lb',w:355,c:48,m:m.do})
      + S.day('b','c',{m:m.lam}) + S.day('b','d',{m:m.do}))
    + b(2, md('a',label(610,850,'New field or slower reply?',m.do,54))); })(), 4);

them('so', 'Một dòng trong sổ', [
  'May là đội mạng có ghi lại lúc đổi đường, nên mình mở sổ thay đổi ra xem.',
  '{1}Chín giờ mười, phía tây chuyển từ đường sáu sang đường bảy để gọi nơi kiểm tra điều kiện.',
  '{2}Đội mạng ghi cả lý do và dẫn tới bằng chứng, trong đó có một lượt thử hỏng ở phía tây và một lượt tốt ở phía đông.',
  '{3}Mình thích nhất dòng cuối, vì nó chỉ cách {a}cho riêng tài khoản thử đi đường cũ.'],
  'A change log gives you a way back',
  bt('book-open',310,550,300,m.nau) + label(310,780,'Network team',m.nau)
  + b(1, label(1150,340,'09:10 · West eligibility check',m.lam,62) + label(1150,475,'Route 6  →  Route 7',m.cam,82))
  + b(2, label(1150,640,'Evidence: West failed, East passed',m.do,52))
  + b(3, md('a',label(1150,820,'Test one account on route 6',m.luc,62))), 4);

them('tyle', 'Một con số dễ yên tâm', [
  'Đường bảy nhận bao nhiêu phần trăm lượt đặt trong giờ vừa rồi nhỉ?',
  '{1}Trong ví dụ này có hai nghìn lượt, {2}trong đó bốn trăm lượt đi đường bảy, nên lấy bốn trăm chia hai nghìn được {a}hai mươi phần trăm.',
  '{3}Nếu cả nhóm ấy đều lỗi và các lượt khác đều tốt, tỷ lệ thành công chung vẫn là tám mươi phần trăm.',
  'Bạn sinh viên phía tây thì bấm lần nào cũng trượt.'],
  'An 80% success rate can hide a total failure',
  b(1,label(960,320,'2,000 bookings in one hour',m.nau,72))
  + b(2,label(960,480,'400 of 2,000 = 20%',m.do,86))
  + phan(145,635,1630,145,[['Route 7',400,m.do,2,'a'],['Other routes',1600,m.luc,3]],{c:48})
  + b(3,label(310,870,'0% succeed',m.do,50) + label(1140,870,'100% succeed',m.luc,50)), 4);

them('lab', 'Mười giây trong máy thử', [
  'Trong lab, mình chia một nghìn lượt truy cập cho hai cơ sở và đổi thứ tự so với ca trực lúc nãy.',
  '{1}Trong mười giây, mình đưa bản tám lên rồi nhập lịch phía tây.',
  'Sau đó phía đông đổi thời gian chờ, rồi phía tây mới chuyển sang đường bảy.',
  '{2}Mình đặt sẵn luật gây lỗi cho phía tây từ {a}giây thứ sáu, nên lần này người ra đề biết đáp án trước.'
],
  'A lab replay with a different order of changes',
  truc(195,570,1520,[[0,'0 s'],[0.2,'2 s'],[0.4,'4 s'],[0.6,'6 s'],[1,'10 s']],{c:50})
  + b(1, label(195,390,'Build 8',m.lam) + label(499,790,'West calendar',m.luc,48) + label(803,390,'East timeout',m.cam,48) + label(1107,790,'West route 7',m.do,48))
  + b(2,md('a',label(1400,390,'West fails',m.do,64)) + mt(1110,490,1690,490,'',m.do)), 5);

them('loc', 'Bỏ qua phía đông', [
  'Giờ mình đóng vai bạn trực, chỉ nhìn thấy {1}lượt lỗi đầu tiên ở phía tây vào giây thứ sáu.',
  '{2}Dòng nội bộ mới nhất là thời gian chờ phía đông, nên mình gạch nó ra rồi đọc ngược từ lúc lỗi.',
  '{3}Đường bảy vừa đổi, lịch đã vào trước đó {a}bốn giây, còn bản tám đã chạy sáu giây.',
  'Thứ tự ấy giúp mình chọn chỗ thử trước, chứ đứng đầu danh sách chưa có nghĩa là có tội.'],
  'Filter by campus before sorting by time',
  label(960,300,'West: first failure at 6 s',m.do,70)
  + b(1,bt('search',300,550,210,m.lam))
  + b(2,label(1130,490,'East timeout',m.nhat,64) + '<path d="M900 490 H1360" stroke="#c0392b" stroke-width="8"/>')
  + b(3, label(390,790,'Route 7 · now',m.do,58) + md('a',label(960,790,'Calendar · 4 s ago',m.luc,54)) + label(1530,790,'Build 8 · 6 s ago',m.lam,54)), 5);

them('lai', 'Lùi từng thứ', [
  'Mình phát lại đúng những lượt vừa rồi, giữ cả thứ tự lẫn cơ sở của từng lượt.',
  '{1}Ban đầu máy thử đếm được một trăm chín mươi tư lỗi, {2}và khi chỉ lùi ứng dụng thì vẫn {a}đủ từng ấy.',
  '{3}Lần này mình giữ ứng dụng mới, chỉ trả đường đi về như cũ, thế là hết lỗi.',
  'Khác với chuyện điện thoại lúc đầu, ở đây mình biết chắc vì chính mình đã viết luật gây lỗi.'],
  'Same requests, one change per replay',
  bieudo([['Original run',194,'194 errors',m.do],['Old app only',194,'194 errors',m.do,'a'],['Old route only',0,'0 errors',m.luc]],{x:535,w:900,c:50}).replace(/<rect data-hinh="1"[^>]*width="16"[^>]*\/>/, ''), 5);

them('thu', 'Thử một tài khoản', [
  'Về lại LabFlow, mình nhờ đội mạng cho đúng một tài khoản thử đi đường sáu.',
  '{1}Trước hết bạn đặt qua đường bảy để thấy lỗi, {2}rồi dùng {a}cùng tài khoản và cùng đầu vào qua đường sáu.',
  '{3}Nếu lượt sau thành công, mình thử lại với tài khoản thứ hai trước khi mở rộng.',
  'Đổi cả tài khoản lẫn đường đi ngay từ đầu thì bạn chẳng biết thứ nào giúp mình đặt được phòng.'],
  'Keep the account and input fixed',
  tt([['Tester','user',m.nau],['Route 7','route',m.do],['Route 6','route',m.luc]],[[1,2,'Same booking',1],[2,1,'Fails',1,{m:m.do,tra:true}],[1,3,'Same booking',2,{mk:'a'}],[3,1,'Succeeds?',2,{tra:true}],[1,3,'Repeat with another account',3]],{c:46}),6);

them('sau', 'Người còn chờ', [
  'Giờ giả sử đường cũ đã giúp đặt được phòng, mình vẫn cần biết {1}lượt tốt đầu tiên sau khi sửa đến lúc nào.',
  '{2}Có bạn đã bỏ đi trước đó, cũng có bạn bấm lại vì chẳng biết lần trước hệ thống đã ghi nhận chưa.',
  'Bạn trực đối chiếu những lượt còn mơ hồ với {a}danh sách đặt phòng để xem ai cần được trả lời.',
  'Điện thoại im rồi cũng có thể vì người ta đang đi tìm phòng khác.'],
  'Check what happened to earlier bookings',
  truc(240,610,1440,[[0.06,'First failure',m.do],[0.55,'Fix',m.lam],[0.92,'First success',m.luc]],{c:50})
  + b(1,stamp(1565,340,'calendar-check','Booked',m.luc))
  + b(2, stamp(326,340,'phone-off','Left early',m.do) + stamp(1032,340,'rotate-ccw','Tried again',m.cam)
    + md('a',label(960,855,'Check the booking records',m.lam,66))),6);

them('cty', 'Sổ cho ca sau', [
  'Ở công ty, mình nhờ công cụ phát hành ghi giờ từng nhóm nhận bản mới, rồi {1}để dịch vụ báo lại bản nó thực sự nạp.',
  '{2}Nếu dừng nửa chừng thì người phụ trách ghi cả phần đã chạy lẫn lần lùi, vì bản mới có thể đã ghi dữ liệu.',
  '{3}Bạn trực sau chỉ cần chọn vùng và giờ lỗi để tìm {a}người phụ trách cùng giá trị cũ, khỏi gọi bạn dậy hỏi.'],
  'Record what actually ran in each region',
  bang2(['Source','What goes in the log'],[['Release tool','Time and group',m.lam],['Service','Build actually loaded',m.lam],['Release owner','Partial rollout and rollback',m.cam],['On-call lookup','Owner and previous value',m.luc,'a']],{tu:1,c:50,chia:[0.32,0.68]}).replace(/data-b="(\d)"/g, (_, k) => `data-b="${Math.max(1,k-1)}"`).replaceAll('font-size="40"','font-size="44"'),7);

them('kexau', 'Dòng bị xoá', [
  'Nếu người đổi cấu hình cũng xoá được sổ, {1}hắn có thể đổi đường đi rồi xoá luôn dòng ghi tên mình.',
  '{2}Mình giao nơi giữ sổ cho một đội quản trị riêng, cho dịch vụ {a}chỉ ghi thêm và cho người điều tra đọc.',
  '{3}Bạn trực còn so bản đang chạy với dòng cuối để tìm chỗ thiếu, vì sổ trông có vẻ đầy đủ mà vẫn có thể thiếu một lần đổi.',
  'Mật khẩu và hồ sơ sinh viên thì để ngoài sổ nhé.'],
  'Separate the right to change and erase',
  bt('book-open',960,545,260,m.nau) + label(960,742,'Change log',m.nau)
  + b(1,stamp(310,340,'eraser','Delete evidence',m.do) + mt(425,365,810,500,'',m.do))
  + b(2,stamp(310,735,'server','Append only',m.luc) + mt(420,735,810,600,'',m.luc) + md('a',label(310,625,'Service',m.luc,46))
    + stamp(1580,340,'search','Read only',m.lam) + mt(1110,485,1450,370,'',m.lam))
  + b(3,stamp(1580,760,'list-checks','Live version',m.cam) + mt(1450,720,1110,600,'',m.cam)),7);

them('pv', 'Lùi ngay không', [
  'Người phỏng vấn hỏi bạn vừa phát hành năm phút trước, giờ có lỗi thì em lùi ngay không?',
  '{1}Em xem lỗi có đi theo {a}nhóm nhận bản mới không. Trước khi thử lùi ở nhóm nhỏ, em kiểm tra bản cũ còn đọc được dữ liệu không.',
  'Nếu nhóm ấy hồi phục thì em mở rộng, đồng thời vẫn xem những thay đổi khác.',
  '{2}Nếu lùi hết chỉ vì vừa phát hành thì mình dễ bỏ qua lần đổi đường ở phía tây.'
],
  '“We shipped five minutes ago. Roll back?”',
  pvH('search','Check the data, then test a small rollback.','“The latest change must be guilty.”',{c:48}),8);

them('bt', 'Đến lượt bạn', [
  'Bạn chạy mô phỏng trong bài chữ rồi tính xem bao nhiêu phần trăm lượt đặt lỗi và lùi mã cứu được bao nhiêu lượt.',
  'Tiếp theo, chuyển cả lần đổi đường lẫn điều kiện gây lỗi sang phía đông, rồi xem danh sách cần kiểm tra đổi thế nào.',
  'Cuối cùng, lập sổ cho LabFlow và đưa bạn cùng nhóm mã một lượt hỏng, xem bạn ấy có tìm được người phụ trách và giá trị cũ không.'],
  'Try the investigation yourself',viec('Replay the bookings',['Count failures before and after rollback','Move the route change and fault east','Hand a failed request to a teammate'],'coder/viet'),8);

them('tom', 'Trở lại quầy', [
  'Lần sau nghe điện thoại reo, bạn nhớ {1}xem cả mã, cấu hình và dữ liệu, rồi {2}so hai lượt đặt để khoanh vùng.',
  '{3}Sổ cho biết thứ gì đã tới từng nhóm, còn {4}phép thử với cùng đầu vào giúp bạn kiểm tra từng nghi vấn.',
  'Thế nếu bạn đã quyết định lùi bản mà một sinh viên vẫn đang chờ trả lời, làm sao thay máy mà giữ được lượt ấy?',
  'Mình gặp bạn ở bài cuốn chiếu và blue-green nhé.'],
  'Follow the booking back to the change',
  tom4([['settings','Changes','Code, config, data',m.lam,m.nenLam],['search','Compare','Fail vs pass',m.cam,m.nenCam],['book-open','Log','By group',m.luc,m.nenLuc],['flask-conical','Test','One change',m.do,m.nenDo]],'coder/mung','Next: safe rollouts').replaceAll('font-size="38"','font-size="44"'));
