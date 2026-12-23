/** OSG202 · 12.A — Thiết kế: mục tiêu, sự kiện, lớp, tên, Brooks · sáu lần truy cập đĩa cho /usr/ast/mbox · chi phí tra đường dẫn có cache i-node. */
import { tn, thuTu, ham, modun, c } from './_bai.mjs';
export default modun('osg202-slide-osg12-1', '12.1 Design: interfaces, structure, names, caches, teams', [
  tn({
    ten: ['Decide like a system designer', 'Quyết định như người thiết kế hệ thống'], kho: 'EASY', phut: 12,
    mo: ['Your team builds a service that many other teams will use. The advice of the chapter fits here, too.', 'Nhóm bạn xây một dịch vụ mà nhiều nhóm khác sẽ dùng. Lời khuyên của chương này cũng hợp ở đây.'],
    cau: [
      ['The interface will be used for years, the code behind it will be rewritten twice. Where does the careful thinking go first?', 'Giao diện sẽ được dùng nhiều năm, code bên trong sẽ viết lại hai lần. Nên suy nghĩ kỹ ở đâu trước?',
        [['Into the interface', 'Vào giao diện'], ['Into the fastest possible first version', 'Vào phiên bản đầu nhanh nhất có thể'], ['Into the choice of the programming language', 'Vào việc chọn ngôn ngữ lập trình'], ['Into the number of servers', 'Vào số lượng máy chủ']],
        ['Code can be replaced without asking anybody. An interface with users can hardly be changed, so mistakes there stay.', 'Code thay được mà không phải hỏi ai. Giao diện đã có người dùng thì gần như không đổi được, nên sai lầm ở đó sẽ ở lại.']],
      ['A graphical program waits for clicks, key presses and network data in any order. Which structure fits?', 'Chương trình đồ hoạ chờ cú bấm chuột, phím và dữ liệu mạng theo thứ tự bất kỳ. Cấu trúc nào hợp?',
        [['A loop that fetches the next event and handles it', 'Vòng lặp lấy sự kiện kế tiếp rồi xử lý'], ['A fixed sequence: read the mouse, then the keys, then the network', 'Trình tự cố định: đọc chuột, rồi phím, rồi mạng'], ['One program for each kind of input', 'Mỗi loại đầu vào một chương trình'], ['A timer that restarts the program after each input', 'Bộ định thời chạy lại chương trình sau mỗi đầu vào']],
        ['In event-driven code the outside decides what comes next. In the fixed sequence a click would wait until a key is pressed.', 'Trong code hướng sự kiện, bên ngoài quyết định việc kế tiếp. Với trình tự cố định, cú bấm chuột phải chờ tới khi có người gõ phím.']],
      ['A driver has a bug and crashes. In which design is a restart of this one part enough?', 'Một trình điều khiển có lỗi và sập. Ở thiết kế nào chỉ cần khởi động lại riêng phần đó là đủ?',
        [['Microkernel with drivers as user processes', 'Microkernel, trình điều khiển là tiến trình người dùng'], ['Monolithic kernel with drivers linked in', 'Kernel nguyên khối, trình điều khiển liên kết sẵn'], ['Monolithic kernel with loadable modules', 'Kernel nguyên khối với module nạp động'], ['Any design, as long as the kernel is written in C', 'Thiết kế nào cũng được, miễn là kernel viết bằng C']],
        ['Isolation needs a separate address space. A loaded module runs in the kernel, so its wild pointer can hit everything. The price of the microkernel is messages.', 'Muốn cô lập thì phải có không gian địa chỉ riêng. Module nạp động vẫn chạy trong kernel nên con trỏ hoang của nó phá được mọi thứ. Cái giá của microkernel là phải gửi thông điệp.']],
      ['Which pair is an external name and its internal name?', 'Cặp nào là tên ngoài và tên trong của nó?',
        [['/home/an/thesis.pdf and i-node 81254', '/home/an/thesis.pdf và i-node 81254'], ['PID 4711 and the address of its stack', 'PID 4711 và địa chỉ ngăn xếp của nó'], ['i-node 81254 and disk block 9000', 'i-node 81254 và khối đĩa 9000'], ['/home/an and /home/binh', '/home/an và /home/binh']],
        ['People use the external name, the system the internal one, and a directory translates. That is why a file can be renamed while a program has it open.', 'Con người dùng tên ngoài, hệ thống dùng tên trong, còn thư mục làm việc dịch. Vì vậy đổi tên tệp được ngay cả khi chương trình đang mở nó.']],
      ['The project is late, so the manager adds four people. What does the chapter expect?', 'Dự án trễ nên quản lý thêm bốn người. Theo chương này, điều gì sẽ xảy ra?',
        [['It gets later: training and communication cost time', 'Trễ thêm: đào tạo và liên lạc đều tốn thời gian'], ['It gets faster in proportion to the number of people', 'Nhanh lên theo tỉ lệ số người'], ['Nothing changes, because the work stays the same', 'Không đổi gì, vì lượng việc vẫn thế'], ['It gets faster, but only after the code has been frozen', 'Nhanh lên, nhưng chỉ sau khi đóng băng code']],
        ['Brooks’ law. The experienced people have to teach the new ones, and the number of communication channels grows faster than the team.', 'Định luật Brooks. Người có kinh nghiệm phải dạy người mới, và số kênh liên lạc tăng nhanh hơn số người.']],
    ],
    goi: [['Ask what can be changed later and what cannot.', 'Hỏi cái gì sau này đổi được và cái gì không.'], ['Where does the wild pointer of the driver end?', 'Con trỏ hoang của trình điều khiển đi được tới đâu?']],
    loi: [['Optimising before measuring.', 'Tối ưu trước khi đo.'], ['Calling something modular because it consists of many files.', 'Gọi một thứ là mô-đun chỉ vì nó gồm nhiều tệp.']], kn: ['interface', 'event-driven', 'microkernel', 'naming', 'Brooks’ law'],
  }),
  thuTu({
    ten: ['Looking up /usr/ast/mbox, one disk access at a time', 'Tra /usr/ast/mbox, từng lần truy cập đĩa'], kho: 'EASY', phut: 8,
    mo: ['Nothing is in the cache. Every i-node and every directory block must be read from the disk.', 'Cache trống. Mọi i-node và mọi khối thư mục đều phải đọc từ đĩa.'], hoi: ['Order the disk accesses.', 'Xếp thứ tự các lần truy cập đĩa.'],
    buoc: [['Read i-node 1 (the root directory)', 'Đọc i-node 1 (thư mục gốc)'], ['Read block 1 and find: usr is i-node 6', 'Đọc khối 1 và tìm thấy: usr là i-node 6'], ['Read i-node 6 (/usr)', 'Đọc i-node 6 (/usr)'], ['Read block 132 and find: ast is i-node 26', 'Đọc khối 132 và tìm thấy: ast là i-node 26'], ['Read i-node 26 (/usr/ast)', 'Đọc i-node 26 (/usr/ast)'], ['Read block 406 and find: mbox is i-node 60', 'Đọc khối 406 và tìm thấy: mbox là i-node 60']],
    giai: ['Two accesses per directory: first the i-node, which says where the block is, then the block with the names. After six accesses only the i-node number of mbox is known; not one byte of the file has been read.', 'Mỗi thư mục hai lần truy cập: trước là i-node, nơi ghi khối nằm ở đâu, rồi tới khối chứa các tên. Sau sáu lần mới chỉ biết số i-node của mbox; chưa đọc được byte nào của tệp.'],
    goi: [['The number of an i-node stands in the directory above it.', 'Số của một i-node nằm trong thư mục phía trên nó.'], ['You can only read a block when you know its number.', 'Chỉ đọc được một khối khi đã biết số của nó.']],
    loi: [['Reading the directory block before its i-node.', 'Đọc khối thư mục trước i-node của nó.'], ['Starting at /usr: the root has to be read, too.', 'Bắt đầu từ /usr: thư mục gốc cũng phải đọc.']], kn: ['path lookup', 'i-node', 'directory'],
  }),
  ham({
    ten: ['What is the i-node cache worth?', 'Cache i-node đáng giá bao nhiêu?'], kho: 'MEDIUM', phut: 25,
    mo: [`<p>Finding the i-node number of a path costs two disk accesses for each directory on the way (its i-node and its block); the root counts as a directory. A cache maps complete paths to i-node numbers. The lookup starts at the <b>longest</b> known beginning of the path, and every path found on the way is added to the cache. Write ${c('lookupCost(paths)')} for absolute paths looked up one after the other with a cache that is empty at first and never full. Return the list of costs.</p><p>Example: ${c('/usr/ast/mbox')} costs 6 and leaves ${c('/usr')}, ${c('/usr/ast')} and ${c('/usr/ast/mbox')} in the cache.</p>`,
      `<p>Tìm số i-node của một đường dẫn tốn hai lần truy cập đĩa cho mỗi thư mục trên đường (i-node và khối của nó); thư mục gốc cũng tính là một thư mục. Cache ánh xạ đường dẫn đầy đủ tới số i-node. Lượt tra bắt đầu từ đoạn đầu <b>dài nhất</b> đã biết của đường dẫn, và mọi đường dẫn tìm được trên đường đều được thêm vào cache. Viết ${c('lookupCost(paths)')} cho các đường dẫn tuyệt đối tra lần lượt, cache lúc đầu rỗng và không bao giờ đầy. Trả danh sách chi phí.</p><p>Ví dụ: ${c('/usr/ast/mbox')} tốn 6 và để lại ${c('/usr')}, ${c('/usr/ast')}, ${c('/usr/ast/mbox')} trong cache.</p>`],
    dau: `function lookupCost(paths) {
  // TODO: no cache yet, every lookup starts at the root
  return paths.map((path) => 2 * (path.split('/').length - 1));
}
`,
    giai: `function lookupCost(paths) {
  const cache = new Set();
  return paths.map((path) => {
    const names = path.split('/').slice(1);
    let cost = 0;
    let known = names.length;
    // shorten the path until its beginning is in the cache (or nothing is left: the root)
    while (known > 0 && !cache.has('/' + names.slice(0, known).join('/'))) {
      known -= 1;
      cost += 2;                         // the directory at this level has to be read
    }
    names.forEach((_, i) => cache.add('/' + names.slice(0, i + 1).join('/')));
    return cost;
  });
}
`,
    ca: [["lookupCost(['/usr/ast/mbox'])"], ["lookupCost(['/usr/ast/mbox', '/usr/ast/mbox', '/usr/ast/books', '/usr/bal/paper.ps'])", ['The table of the figure fills up', 'Bảng trong hình đầy dần']], ["lookupCost(['/etc', '/etc/hosts', '/etcetera/x'])", ['A name that only begins alike', 'Tên chỉ giống phần đầu']], ["lookupCost(['/a/b/c/d', '/a/b', '/a/x', '/b'])"], ['lookupCost([])']], an: 2,
    sai: [['chỉ nhớ đường dẫn đầy đủ', "names.forEach((_, i) => cache.add('/' + names.slice(0, i + 1).join('/')));", 'cache.add(path);'], ['mỗi thư mục một lần đọc', 'cost += 2;', 'cost += 1;'], ['không nhớ gì', "names.forEach((_, i) => cache.add('/' + names.slice(0, i + 1).join('/')));", '']],
    dung: [['đi từ gốc xuống', null, `function lookupCost(paths) {
  const seen = {};
  const out = [];
  for (const path of paths) {
    const parts = path.split('/').filter(Boolean);
    let deepest = 0, now = '';
    parts.forEach((p, i) => { now += '/' + p; if (seen[now]) deepest = i + 1; else seen[now] = true; });
    out.push((parts.length - deepest) * 2);
  }
  return out;
}`]],
    goi: [['Try the whole path first, then without its last name, and so on.', 'Thử cả đường dẫn trước, rồi bỏ tên cuối, cứ thế.'], ['Compare whole names: /etc is not the beginning of /etcetera.', 'So nguyên cả tên: /etc không phải đoạn đầu của /etcetera.']],
    loi: [['Using startsWith on the text: /etc and /etcetera look related.', 'Dùng startsWith trên chuỗi: /etc và /etcetera trông như có họ hàng.'], ['Forgetting that a renamed directory makes many entries wrong at once.', 'Quên rằng đổi tên một thư mục làm nhiều mục sai cùng lúc.']],
    gt: ['The second lookup of a path is free, and its neighbours cost only one directory. That is why a small cache helps so much: programs open files in the same few directories again and again.', 'Lượt tra thứ hai của cùng đường dẫn không tốn gì, và các tệp bên cạnh chỉ tốn một thư mục. Vì vậy cache nhỏ mà lợi lớn: chương trình cứ mở tệp trong vài thư mục quen.'], kn: ['i-node cache', 'locality'],
  }),
]);
