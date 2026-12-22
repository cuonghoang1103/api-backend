/** OSG202 · 10.C — Android: zygote, Binder, vòng đời activity, sandbox UID · quyền và URI grant · thứ tự bị giết khi thiếu RAM. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
export default modun('osg202-slide-osg10-3', '10.3 Android: Binder, app components, permissions, process importance', [
  tn({
    ten: ['Why does Android do it this way?', 'Vì sao Android làm theo cách này?'], kho: 'EASY', phut: 10,
    mo: ['Android runs on the Linux kernel, but its apps come from strangers and memory is short.', 'Android chạy trên kernel Linux, nhưng ứng dụng đến từ người lạ và bộ nhớ thì ít.'],
    cau: [
      ['A new app starts quickly although it needs a complete runtime. Which process makes this possible, and how?', 'Ứng dụng mới khởi động nhanh dù nó cần trọn bộ runtime. Tiến trình nào làm được điều đó, bằng cách nào?',
        [['zygote: the runtime is loaded already, and it forks', 'zygote: runtime đã nạp sẵn, nó chỉ cần fork'], ['init: it keeps a sleeping copy of every app in memory', 'init: nó giữ bản sao đang ngủ của mọi ứng dụng trong bộ nhớ'], ['adbd: it sends the runtime to the app when it starts', 'adbd: nó gửi runtime cho ứng dụng lúc khởi động'], ['The launcher: it runs all apps inside its own process', 'Launcher: nó chạy mọi ứng dụng trong tiến trình của mình']],
        ['After the fork the pages are shared until somebody writes to them, so the runtime is in RAM only once.', 'Sau khi fork, các trang được dùng chung tới khi có ai ghi vào, nên runtime chỉ chiếm RAM một lần.']],
      ['App A sends the number 3, its handle for a Binder object, to app B as plain data. Can B use it?', 'Ứng dụng A gửi số 3, handle của nó cho một đối tượng Binder, sang ứng dụng B như dữ liệu thường. B dùng được không?',
        [['No: a handle only has a meaning in one process', 'Không: handle chỉ có nghĩa trong một tiến trình'], ['Yes: handles are numbered for the whole phone', 'Có: handle được đánh số chung cho cả máy'], ['Yes, if both apps were installed by the same user', 'Có, nếu hai ứng dụng do cùng một người dùng cài'], ['No: a transaction cannot contain numbers', 'Không: giao dịch không chứa được số']],
        ['The object has to travel inside a transaction as an object. Then the kernel creates an entry for B and translates the number.', 'Đối tượng phải đi trong giao dịch với tư cách đối tượng. Khi đó kernel tạo mục cho B và đổi số.']],
      ['While the user is in the camera app, the e-mail process is killed to free memory. Later the e-mail app comes back as if nothing had happened. How?', 'Trong lúc người dùng ở ứng dụng camera, tiến trình email bị giết để lấy bộ nhớ. Sau đó ứng dụng email quay lại như không có gì xảy ra. Bằng cách nào?',
        [['The activity manager had kept the saved state of the activity', 'Activity manager đã giữ trạng thái đã lưu của activity'], ['The process had only been stopped by a signal, not killed', 'Tiến trình chỉ bị tín hiệu dừng lại chứ không bị giết'], ['The kernel had written the whole process to the flash memory', 'Kernel đã ghi cả tiến trình vào bộ nhớ flash'], ['The camera app had kept a photo of the last screen', 'Ứng dụng camera đã giữ ảnh chụp màn hình cuối']],
        ['The record lives in the system server, not in the app. A new process gets the saved state and builds the screen again.', 'Bản ghi nằm ở system server, không nằm trong ứng dụng. Tiến trình mới nhận trạng thái đã lưu và dựng lại màn hình.']],
      ['Two apps from different companies want to read each other’s private files. What stops them, even without any check written for Android?', 'Hai ứng dụng của hai công ty muốn đọc tệp riêng của nhau. Thứ gì ngăn chúng, dù không có phép kiểm nào viết riêng cho Android?',
        [['Each app runs under its own Linux user id', 'Mỗi ứng dụng chạy dưới một user id Linux riêng'], ['Every app has its own kernel with its own disk', 'Mỗi ứng dụng có kernel riêng với đĩa riêng'], ['Only the launcher is allowed to open files', 'Chỉ launcher được phép mở tệp'], ['Apps get their files over Binder and have no file system', 'Ứng dụng nhận tệp qua Binder và không có hệ thống tệp']],
        ['Permission bits made to protect people from each other protect apps from each other here.', 'Các bit quyền sinh ra để bảo vệ người này khỏi người kia, ở đây bảo vệ ứng dụng này khỏi ứng dụng kia.']],
    ],
    goi: [['Ask where the information lives: in the app, in the system server, in the kernel.', 'Hỏi thông tin nằm ở đâu: trong ứng dụng, trong system server, hay trong kernel.'], ['A file descriptor of another process is just as useless as a foreign handle.', 'Descriptor của tiến trình khác cũng vô dụng y như handle của người khác.']],
    loi: [['Saving important data only when the app is closed: a killed process is never asked.', 'Chỉ lưu dữ liệu quan trọng khi đóng ứng dụng: tiến trình bị giết thì không được hỏi câu nào.'], ['Thinking of an activity as a process.', 'Coi activity là một tiến trình.']], kn: ['zygote', 'Binder', 'activity', 'application sandbox'],
  }),
  bang({
    ten: ['Allowed or denied? Permissions and one temporary grant', 'Được hay bị từ chối? Quyền và một lần cấp tạm'], kho: 'MEDIUM', phut: 8,
    mo: [`The pictures provider asks for ${c('READ_PICTURES')}. Email has this permission, Browser and Notes do not. The camera has just shared ${c('content://pics/1')} with Notes and granted read access to this one address.`, `Provider ảnh đòi quyền ${c('READ_PICTURES')}. Email có quyền này, Browser và Notes thì không. Camera vừa chia sẻ ${c('content://pics/1')} cho Notes và cấp quyền đọc cho đúng địa chỉ đó.`],
    hoi: ['What does the provider answer when the app reads this address?', 'Provider trả lời gì khi ứng dụng đọc địa chỉ này?'], cot: [['app', 'app'], ['uri', 'reads'], ['kq', 'answer', ['allowed', 'denied']]],
    hang: [['Email', 1], ['Email', 2], ['Browser', 1], ['Notes', 1], ['Notes', 2]].map(([app, n]) => ({ app, uri: `content://pics/${n}`, kq: app === 'Email' || (app === 'Notes' && n === 1) ? 'allowed' : 'denied' })), dien: ['kq'],
    giai: ['A permission belongs to the app and covers all pictures. A grant belongs to one app and one address: Notes may read picture 1 and nothing else, although the user never gave it access to all pictures.', 'Quyền thuộc về ứng dụng và phủ mọi ảnh. Lần cấp tạm thuộc về một ứng dụng và một địa chỉ: Notes đọc được ảnh 1 và không gì khác, dù người dùng chưa từng cho nó xem mọi ảnh.'],
    goi: [['Check the permission first, then look for a grant for exactly this address.', 'Kiểm quyền trước, rồi tìm lần cấp cho đúng địa chỉ này.'], ['Who received the grant?', 'Ai là người nhận lần cấp đó?']],
    loi: [['Giving Notes all pictures because it got one.', 'Cho Notes mọi ảnh vì nó được một ảnh.'], ['Letting any app use the address once it is known.', 'Cho ứng dụng nào biết địa chỉ cũng dùng được.']], kn: ['permission', 'content provider', 'URI grant'],
  }),
  ham({
    ten: ['Memory is short: which processes go first?', 'Thiếu bộ nhớ: tiến trình nào đi trước?'], kho: 'MEDIUM', phut: 20,
    mo: [`<p>Write ${c('reclaim(processes, needMb)')}. A process is ${c('{ name, adj, mb, idle }')}: ${c('adj')} is the importance (a <b>higher</b> number is less important), ${c('mb')} the memory it frees, ${c('idle')} the seconds since it was last used. Kill the least important processes first; with equal ${c('adj')} the one that has been idle longest. Processes with ${c('adj')} 0 or below (foreground and system) are never killed. Stop as soon as at least ${c('needMb')} are free. Return ${c('{ killed, freed, enough }')}.</p>`,
      `<p>Viết ${c('reclaim(processes, needMb)')}. Tiến trình có dạng ${c('{ name, adj, mb, idle }')}: ${c('adj')} là độ quan trọng (số <b>lớn hơn</b> là kém quan trọng hơn), ${c('mb')} là bộ nhớ lấy lại được, ${c('idle')} là số giây kể từ lần dùng cuối. Giết tiến trình kém quan trọng nhất trước; ${c('adj')} bằng nhau thì cái nằm không lâu nhất. Tiến trình có ${c('adj')} từ 0 trở xuống (đang dùng và hệ thống) không bao giờ bị giết. Dừng ngay khi đã có ít nhất ${c('needMb')}. Trả ${c('{ killed, freed, enough }')}.</p>`],
    dau: `function reclaim(processes, needMb) {
  // TODO: this kills in list order and does not know when to stop
  const killed = processes.map((p) => p.name);
  return { killed, freed: processes.reduce((s, p) => s + p.mb, 0), enough: true };
}
`,
    giai: `function reclaim(processes, needMb) {
  const candidates = processes
    .filter((p) => p.adj > 0)
    .sort((a, b) => b.adj - a.adj || b.idle - a.idle);   // filter() made a copy, the argument is untouched
  const killed = [];
  let freed = 0;
  for (const p of candidates) {
    if (freed >= needMb) break;
    killed.push(p.name);
    freed += p.mb;
  }
  return { killed, freed, enough: freed >= needMb };
}
`,
    ca: [["reclaim([{ name: 'phone', adj: -12, mb: 80, idle: 900 }, { name: 'maps', adj: 9, mb: 120, idle: 40 }, { name: 'notes', adj: 9, mb: 60, idle: 300 }, { name: 'music', adj: 2, mb: 70, idle: 0 }], 100)", ['Two cached apps', 'Hai ứng dụng nằm chờ']], ["reclaim([{ name: 'mail', adj: 0, mb: 200, idle: 0 }, { name: 'sync', adj: 5, mb: 50, idle: 10 }], 100)", ['Not enough without the foreground app', 'Không đủ nếu chừa ứng dụng đang dùng']], ["reclaim([{ name: 'a', adj: 3, mb: 100, idle: 5 }, { name: 'b', adj: 7, mb: 100, idle: 1 }], 100)"], ["reclaim([{ name: 'a', adj: 3, mb: 100, idle: 5 }], 0)"]], an: 2,
    sai: [['giết quan trọng trước', 'b.adj - a.adj', 'a.adj - b.adj'], ['giết cả tiến trình đang dùng', 'p.adj > 0', 'p.adj >= 0'], ['cái vừa dùng bị giết trước', 'b.idle - a.idle', 'a.idle - b.idle'], ['đủ rồi vẫn giết thêm', 'if (freed >= needMb) break;', 'if (freed > needMb) break;']],
    dung: [['lấy dần từ danh sách', null, `function reclaim(processes, needMb) {
  const left = processes.filter((p) => p.adj >= 1);
  const killed = [];
  let freed = 0;
  while (freed < needMb && left.length) {
    let w = 0;
    left.forEach((p, i) => { if (p.adj > left[w].adj || (p.adj === left[w].adj && p.idle > left[w].idle)) w = i; });
    const [victim] = left.splice(w, 1);
    killed.push(victim.name);
    freed += victim.mb;
  }
  return { killed, freed, enough: !(freed < needMb) };
}`]],
    goi: [['The order needs two keys: importance first, then idle time.', 'Thứ tự cần hai khoá: độ quan trọng trước, rồi thời gian nằm không.'], ['Check before each kill whether it is still necessary.', 'Trước mỗi lần giết, kiểm xem còn cần nữa không.']],
    loi: [['Killing the biggest process first: often it is the one the user is looking at.', 'Giết tiến trình lớn nhất trước: thường đó là cái người dùng đang xem.'], ['Changing the list of the caller with sort.', 'Dùng sort làm đổi danh sách của nơi gọi.']],
    gt: ['The order protects what the user can see or hear. Because a cached app can vanish at any moment, Android apps save their state whenever they leave the screen.', 'Thứ tự này bảo vệ những gì người dùng nhìn thấy hoặc nghe thấy. Vì ứng dụng nằm chờ có thể biến mất bất cứ lúc nào, ứng dụng Android lưu trạng thái mỗi khi rời màn hình.'], kn: ['oom_adj', 'process importance'],
  }),
]);
