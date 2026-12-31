import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 5.4 — Refresh token và đăng xuất. Số lấy từ: goc/fa-5-4.vi.txt, theft, tabs, try_devices.
export const meta={so:'5.4',slug:'05-04-phieu-gia-han',web:'fa-5-4-refresh-token',ten:'Refresh token và đăng xuất',en:'Refresh tokens and logout',icon:'📜',moc:'Gia hạn',chuong:CH[5],sau:'5.5 · Phân quyền cấp đối tượng',
bar:[['book-open','Loan record'],['refresh-cw','Rotation'],['copy','Reuse'],['timer','Grace period'],['cookie','Browser'],['log-out','Logout'],['shield','Risk'],['list','Devices']],
hoi:['Đăng xuất rồi mà vẫn tra được đơn?','Có thể giấy phép cũ vẫn còn hạn.','Thử xin giấy mới bằng phiếu cũ xem sao.'],lienKet:[['Web Security','cuongthai.com/courses/web-security','kexau']]};

const label=(x,y,s,col=m.xam,c=58)=>T(x,y,s,{c,m:col,giua:true});
const slip=(x,num,state,col)=>hop(x-192,340,384,365,{v:col,n:'#fffaf2'})+bt('file-text',x,430,120,col)+label(x,555,'Slip '+num,col)+label(x,640,state,m.xam,48);
them('on','Phiếu vừa gạch',[
'Ngón tay bạn trực kho bảo tàng dừng trên một dòng trong sổ mượn. “Phiếu gia hạn này em gạch rồi mà?”',
'Mình nhìn xuống tờ phiếu chưa có lấy một nếp gấp.',
'Ai đã dùng phiếu của mình trước thế nhỉ?',
'Đi theo tờ phiếu ấy, bạn sẽ biết cách giữ cho khách đăng nhập lâu và biết đăng xuất chặn được việc gì.'],
bia('One slip,\ntwo claims','Refresh tokens and logout',bt('copy',1440,355,222,m.nau)+nv('researcher/ngac',1440,944,435)));

them('giay','Hai loại giấy',[
'Lùi lại lúc mình mượn chiếc bình để vẽ hoa văn nhé. Kho cho mình giấy phép làm việc với hiện vật trong {a}mười lăm phút.',
'{1}Chừng ấy vừa đủ để mình vẽ xong cái quai, mà bình lại có hai quai.',
'{2}May là kho còn phát một phiếu gia hạn, có thể giữ tới ba mươi ngày nhưng chỉ đổi được một lần.'],
'One paper lets you work, the other buys more time',
dongho(490,515,225,1,'15 min',m.lam,{mk:'a',p:'Work permit'})+b(1,bt('amphora',960,515,210,m.nau))+b(2,dongho(1430,515,225,1,'30 days',m.luc,{c:78,p:'Renewal · one use'})), 1);

const route=sodo();
them('duong','Gửi đúng nơi',[
'Trên trang tra đơn của Sao Mai, mỗi lần hỏi về kiện hàng, trình duyệt gửi kèm giấy phép ngắn hạn.',
'{1}Tên của giấy phép ấy là {a}access token.',
'{2}Để xin giấy mới, trang dùng phiếu gia hạn, gọi là refresh token.',
'Tra đơn không tiêu mất phiếu.','Khác bài trước, lab này cấp đủ quyền của vai trò hiện tại cả khi đăng nhập lẫn khi gia hạn.'],
'Looking up a parcel leaves the refresh token unused',
route.nut('web',365,565,'Browser',{loai:'web',w:470,h:270,c:54})+route.nut('read',1510,370,'Parcels',{loai:'app',w:510,h:250,c:54})+route.nut('new',1510,765,'/token/refresh',{loai:'app',m:m.luc,w:510,h:250,c:50})+b(1,route.day('web','read',{t:'Access token',mk:'a',o1:-60,c:48}))+b(2,route.day('web','new',{t:'Refresh token',o1:60,m:m.luc,c:48})), 1);

them('bo','Lật sổ mượn',[
'Mỗi lần đăng nhập, mình dành riêng một trang sổ để theo dõi những tờ phiếu phát ra từ lần ấy.',
'{1}Đổi phiếu đầu, mình gạch dòng đầu rồi viết dòng thứ hai. {2}Đổi tiếp, mình lại làm y như thế.',
'Cách thay phiếu sau mỗi lần dùng gọi là {a}xoay vòng, còn mọi phiếu trên cùng trang hợp thành một bó.'],
'Each login starts a separate family of slips',
label(960,255,'One login',m.nau)+slip(355,1,'Issued',m.lam)+b(1,ten(575,530,730,530)+slip(960,2,'Issued',m.lam)+tron('x',480,420,43,m.do))+b(2,ten(1180,530,1335,530)+slip(1565,3,'Current',m.luc)+tron('x',1085,420,43,m.do)+md('a',label(960,850,'Rotation keeps the same family',m.luc))), 2);

them('so','Ghi gì vào sổ',[
'Thử mở một dòng trong sổ xem có đủ để mình in lại phiếu đem đi đổi không nhé.',
'Máy chủ {1}tạo phiếu ngẫu nhiên, rồi tính ra một giá trị để đối chiếu, gọi là dấu vân tay của phiếu.',
'{2}Trong bảng chỉ có {a}dấu vân tay cùng thông tin quản lý, nên chép nguyên dòng ấy đem nộp cũng không thành tờ phiếu.'],
'The database stores a fingerprint of each slip',
term(100,240,1110,305,'Python',m.lam,[{b:1,s:'    token = «v:secrets.token_urlsafe(32)»'}])+bt('file-text',1485,390,214,m.lam)+b(1,ten(1485,525,1485,670)+bt('fingerprint',1485,800,198,m.luc))+b(2,banner(675,190,'database','Store the fingerprint',m.luc,{w:1090,mk:'a'})), 2);

them('doi','Đổi lần đầu',[
'Khi có người mang phiếu tới, máy chủ tính lại dấu vân tay để tìm đúng dòng rồi khoá dòng đó.',
'{1}Không tìm thấy hoặc đã quá hạn thì từ chối. {2}Còn nếu phiếu hợp lệ và ô ghi giờ dùng vẫn bỏ trống, mình {a}điền giờ ngay.',
'Người đến sau phải chờ, nên lúc đọc được dòng ấy sẽ thấy phiếu đã dùng rồi.'],
'Lock the row before marking the slip as used',
term(100,235,1300,545,'Python · exchange',m.lam,['    …',{b:1,s:'    if slip is None or slip.until < now:'},{b:1,s:'        raise Refused'},{b:2,s:'    if slip.used is None:'},{b:2,s:'        «x#a:slip.used = now»'}])+bt('lock',1580,440,200,m.nau)+b(2,label(1580,655,'Used',m.luc))+label(960,882,'One exchange at a time',m.lam), 2);

them('doan1','Ai đến trước',[
'Có người chép phiếu mượn bình của mình rồi đổi trước. Mười bốn phút sau, mình đưa bản gốc vẫn còn hạn.','Đã quá khoảng chờ dành cho yêu cầu trùng.',
'Theo luật của lab, kho tin người đến trước, tin mình, hay ngừng gia hạn cả bó?',
'Dừng video và đoán nhé.|2.6',
'{1}Kho ngừng gia hạn cả bó vì phát hiện phiếu còn hạn bị dùng lại sau khoảng chờ cho phép.','Nhanh chân đâu chứng minh được ai là chủ.'],
'Who gets to keep renewing after a late replay?',cau3(hoiH('copy'),455,['The first arrival','The second arrival','Neither of them'],2,'builder/nghi'), 3);

them('trom','Đảo thứ tự',[
'{1}Trong lab, kẻ trộm đổi trước nên nhận cả giấy phép lẫn phiếu mới.',
'{2}Mười bốn phút sau, tiệm gốm đưa lại phiếu còn hạn, đã qua khoảng chờ cho phép.','Máy phát hiện dùng lại và {a}huỷ cả bó.',
'{3}Kẻ trộm đưa phiếu mới ra cũng bị từ chối.','Nếu chưa phát hiện dùng lại, kẻ trộm có thể tiếp tục gia hạn.'],
'Late reuse of a live slip ends renewal for the family',
tt([['Thief','copy',m.do],['API','server'],['Shop','store',m.luc]],[[1,2,'09:10 · copied slip',1],[2,1,'200 · new slip',1,{tra:true}],[3,2,'09:24 · same slip',2],[2,3,'401 · family closed',2,{m:m.do,mk:'a'}],[1,2,'09:38 · new slip',3],[2,1,'401 · sign in',3,{m:m.do}]]), 3);

them('luu','Một lỗi trông rất đúng',[
'Muốn biết bó phiếu đã bị huỷ thật chưa, mình phải chờ đến lần thử bằng phiếu mới ấy.',
'{1}Nếu chỉ xoá rồi báo lỗi, phần thay đổi chưa lưu có thể bị hoàn tác khi kết thúc yêu cầu.',
'{2}Bởi vậy mình {a}chốt việc xoá trước khi báo lỗi.',
'Thiếu dòng giữa, màn hình vẫn đòi đăng nhập lại rất nghiêm túc, trong khi sổ đã tự mở lại trang cũ.'],
'Save the deletion before raising the error',
term(100,270,1030,550,'Python · late reuse',m.do,['    end(db, slip.family)',{b:2,s:'    «x#a:db.commit()»'},{b:1,s:'    raise Stolen'}])+b(1,label(1490,380,'401 alone',m.do)+label(1490,470,'proves little'))+b(2,bt('database',1490,650,165,m.luc)+label(1490,825,'Family gone',m.luc)), 3);

them('doan2','Tám trang cùng tỉnh',[
'Có lần mình mở máy và thấy tám trang tra đơn còn nguyên từ hôm trước, trang nào cũng nghĩ đến lượt mình gia hạn.',
'Cả tám gửi cùng một phiếu còn hạn, chưa dùng, và máy chủ khoá dòng. Không trang nào, một trang hay cả tám trang nhận được phiếu mới?',
'Dừng video và đoán nhé.|2.6',
'{1}Chỉ một thôi, vì dù gửi cùng lúc, các trang vẫn phải chờ đến lượt ghi vào sổ.'],
'How many tabs receive a fresh slip?',cau3(hoiH('panels-top-left'),455,['None','One','All eight'],1,'buddy/ngac'), 4);

them('bay','Bảy lượt đến sau',[
'Vậy mình có tám yêu cầu, trừ đi một lượt đổi thành công, còn {1}{a}bảy lượt mang phiếu đã dùng.',
'{2}Trong lần thử không có khoảng chờ, chỉ cần một lượt như vậy là cả bó bị huỷ.',
'{3}Trang thắng thử gia hạn tiếp cũng bị từ chối. Mình chỉ định xem một đơn mà giờ phải đi tìm mật khẩu.'],
'Without grace, even the winning tab loses out',
label(960,300,'8 tabs share a slip')+phan(155,440,1610,155,[['1',1,m.luc],['7 late requests',7,m.do,1,'a']])+b(2,label(960,720,'8 − 1 = 7  ·  family closed',m.do))+b(3,label(960,865,'Winner tries again: 401',m.nau)), 4);

them('cho','Chừa mười giây',[
'Để khỏi đuổi nhầm khách, lab chừa một khoảng sau lần dùng đầu, gọi là khoảng ân hạn.',
'{1}Trong vòng {a}mười giây ấy, yêu cầu trùng chỉ nhận lời nhắn có người nhanh hơn, không được cấp thêm phiếu.',
'{2}Trong lab, trang thắng dùng phiếu mới để đổi tiếp thành công.',
'Đổi lại, một bản sao quay về quá sớm cũng chưa làm cả bó bị huỷ.'],
'Grace keeps the family alive without a second win',
term(110,240,1130,390,'Python',m.lam,['GRACE = timedelta(seconds=10)','…',{b:1,s:'    if now - slip.used <= GRACE:'},{b:1,s:'        raise JustUsed'}])+b(1,dongho(1530,430,180,1,'10 s',m.nau,{mk:'a'}))+b(1,label(520,790,'7 conflicts · 409',m.nau))+b(2,label(1360,790,'Winner retries · 200',m.luc)), 4);

const jar=sodo();
them('cat','Chỗ cất phiếu',[
'Các trang có thể dùng chung phiếu nhờ một mẩu dữ liệu trình duyệt lưu và tự gửi kèm, gọi là cookie.',
'{1}Mình giới hạn đường dẫn để phiếu chỉ đi theo các yêu cầu dưới {a}nhánh cấp và đổi giấy, kể cả khi đăng xuất.',
'{2}Còn giấy phép nằm trong bộ nhớ của trang, nên khi tải lại, trang cần xin giấy mới trước khi tra đơn.'],
'Reloading clears the page’s access token',
jar.nut('jar',405,400,'Cookie',{ic:'cookie',m:m.nau,w:540,h:270,c:58})+jar.nut('api',1490,400,'/token',{loai:'app',w:540,h:270,c:58,mk:'a'})+b(1,jar.day('jar','api',{t:'Refresh slip',c:48}))+b(2,bt('rotate-cw',410,765,160,m.lam)+label(960,765,'Reload clears memory')+bt('file-x',1490,765,170,m.do)), 5);

them('kin','Ba giới hạn',[
'Đường dẫn mới chỉ trả lời câu hỏi gửi đến đâu. {1}Muốn phiếu chỉ đi qua kết nối được mã hoá, mình bật tuỳ chọn đầu trên hình.',
'{2}Với tuỳ chọn thứ hai, nếu yêu cầu xuất phát từ một website khác, trình duyệt sẽ giữ phiếu lại.',
'{3}Cuối cùng, để mã chạy trong trang không đọc được phiếu, mình dùng {a}HttpOnly.'],
'Each cookie setting answers a different question',
hang([['lock','Secure','HTTPS only',m.lam],['globe','SameSite=strict','Same site only',m.nau],['eye-off','HttpOnly','No JavaScript reads',m.luc,'a']],{tu:1}), 5);

them('kexau','Đọc và dùng',[
'Không đọc được thì dùng được không? {1}Nếu mã lạ đã lọt vào chính trang tra đơn, mã ấy có thể yêu cầu gia hạn.',
'{2}Trình duyệt tự đính phiếu, rồi máy chủ trả về {a}giấy phép mới ngay trong câu trả lời.',
'{3}Vì thế nhóm viết trang vẫn phải ngăn mã lạ chạy, kể cả khi đã cất phiếu rất kỹ.'],
'HttpOnly blocks reads but the browser can still send',
tt([['Page','file-code'],['Browser','monitor'],['API','server']],[[1,2,'Request renewal',1],[2,3,'Cookie attached',2],[3,1,'New access token',2,{mk:'a',tra:true}],['ghi',1,'Block untrusted code',3,{m:m.do}]]), 6);

them('thoat','Đóng trang sổ',[
'Giờ mình chủ động trả bình và xin đóng trang sổ mượn. {1}Khi đăng xuất, nếu tìm thấy phiếu, máy chủ xoá cả bó tương ứng rồi lưu lại.',
'{2}Máy cũng bảo trình duyệt xoá phiếu đang giữ.',
'{3}Bản sao giấy phép vẫn có thể dùng đến {a}hết hạn, tối đa mười lăm phút kể từ lúc cấp.'],
'Logout stops renewal while a copy may still work',
truc(260,625,1400,[[0,'Issued'],[1,'15 min']],{c:50})+b(1,bt('book-x',740,355,155,m.do)+label(740,490,'Close family',m.do))+b(2,bt('trash-2',1270,355,155,m.nau)+label(1270,490,'Clear cookie',m.nau))+b(3,md('a',label(960,855,'Copied access token expires on schedule',m.lam))), 6);

them('cty','Việc đáng hỏi lại',[
'Ở Sao Mai, nếu nhóm mình phải quyết định lúc nào cần hỏi lại mật khẩu, mình sẽ đặt hai việc cạnh nhau.',
'{1}Tra tình trạng đơn mà cứ gõ lại mật khẩu thì phiếu gia hạn mất cả tác dụng.',
'{2}Nhưng khi đụng đến tiền hoặc đổi mật khẩu, mình vẫn nhờ khách {a}xác nhận lại dù vừa cấp giấy phép.'],
'Ask for the password again for sensitive actions',
duocMat(['Check a parcel','Use the current token'],['Money or password',['Ask again','a']],{h1:'Routine request',h2:'Sensitive action',ic1:'package',ic2:'lock'}), 7);

them('pv','Phỏng vấn',[
'“Em nhận được lỗi yêu cầu đăng nhập khi đổi lại phiếu cũ, vậy em đã kiểm xong chức năng huỷ bó chưa?”',
'{1}Em thử lại phiếu cũ còn hạn sau khoảng ân hạn. Rồi em thử đổi {a}phiếu mới nhất cùng bó.',
'{2}Nếu em chỉ nhìn lỗi đầu rồi bảo xong thì em sẽ bỏ sót trường hợp lệnh xoá bị hoàn tác.'],
'“Does a 401 prove the whole family is gone?”',pvH('refresh-cw','Try the newest slip too','“One 401 is enough”'), 7);

them('bt','Thử từ máy tính bảng',[
'Bạn thử làm màn hình quản lý thiết bị cho người đang đăng nhập nhé.', 'Đầu tiên, đổi phiếu trên máy tính bảng ba lần rồi xem máy ấy có bị liệt kê lặp không.',
'Tiếp theo, cho máy tính xách tay đăng xuất và quan sát lần gia hạn kế tiếp trên máy đó.',
'Cuối cùng, cho mọi nơi khác đăng xuất rồi đếm xem còn mấy nơi của chính bạn trong danh sách.'],
'Test logout from the tablet',viec('Track logins across devices',['Renew three times and check the list','End the laptop login and retry','End all other logins and count'],'coder/viet'), 8);

them('tom','Trả bình',[
'{1}Mình trả bình về kho, còn giấy phép cũ có thể vẫn dùng được tới khi hết hạn.',
'{2}Mỗi lần gia hạn thành công thì phiếu được thay mới. {3}Lượt trùng trong khoảng ân hạn không được thêm phiếu.',
'{4}Nếu phiếu đã dùng quay lại sau khoảng ấy mà chưa hết hạn, mình lưu việc huỷ cả bó rồi mới báo lỗi.',
'Nhưng nếu mình đăng nhập đàng hoàng rồi hỏi mã đơn của người khác thì ai ngăn mình?'],
'What ends when you log out?',tom4([['clock','Access','Short lifetime',m.lam,m.nenLam],['refresh-cw','Rotation','One use',m.luc,m.nenLuc],['timer','Grace','No extra slip',m.cam,m.nenCam],['database','Late reuse','Save the deletion',m.do,m.nenDo]],'coder/mung','Next: whose order?').replaceAll('font-size="38"','font-size="44"'), 8);
