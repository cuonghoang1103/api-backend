/** OSG202 · 11.A — Windows: NT, Win32, registry, HAL, handle · CreateFile từng bước · tra tên trong object name space (liên kết tượng trưng). */
import { tn, thuTu, ham, modun, c } from './_bai.mjs';
export default modun('osg202-slide-osg11-1', '11.1 Windows: layers, registry, objects, handles', [
  tn({
    ten: ['Windows from the inside, for somebody who knows Linux', 'Windows nhìn từ trong, cho người quen Linux'], kho: 'EASY', phut: 10,
    mo: ['Five questions of a developer who has worked with Linux so far.', 'Năm câu hỏi của một lập trình viên từ trước tới nay làm với Linux.'],
    cau: [
      ['A program written for Win32 in the nineties still runs. Which layer has stayed stable all these years?', 'Chương trình viết cho Win32 từ thập niên 90 vẫn chạy. Lớp nào giữ ổn định suốt ngần ấy năm?',
        [['The documented Win32 API', 'Win32 API có tài liệu'], ['The numbers of the native NT system calls', 'Số hiệu các lời gọi hệ thống NT gốc'], ['The interface between drivers and kernel', 'Giao diện giữa trình điều khiển và kernel'], ['The memory layout of the kernel objects', 'Bố cục bộ nhớ của các đối tượng kernel']],
        ['CreateFile stays the same, while NtCreateFile below it is free to change. The documented layer is the contract.', 'CreateFile giữ nguyên, còn NtCreateFile bên dưới được phép đổi. Lớp có tài liệu mới là hợp đồng.']],
      ['What does the hardware abstraction layer (HAL) hide?', 'Lớp trừu tượng phần cứng (HAL) che đi điều gì?',
        [['Differences between mainboards, such as interrupt controllers', 'Khác biệt giữa các bo mạch chủ, như bộ điều khiển ngắt'], ['Differences between file systems, such as the ones of NTFS and FAT32', 'Khác biệt giữa các hệ thống tệp, chẳng hạn NTFS và FAT32'], ['Differences between the Win32 API and the POSIX API', 'Khác biệt giữa Win32 API và POSIX API'], ['Differences between the user interfaces of the editions', 'Khác biệt giữa giao diện của các phiên bản']],
        ['Kernel and drivers above it ask the HAL instead of touching the chips of one particular board.', 'Kernel và trình điều khiển phía trên hỏi HAL thay vì đụng vào chip của một bo mạch cụ thể.']],
      ['Process A opened a file and got the handle 0x40. Process B, not related to A, uses 0x40. What does B reach?', 'Tiến trình A mở tệp và nhận handle 0x40. Tiến trình B, không liên quan tới A, dùng 0x40. B chạm tới gì?',
        [['An object of B itself, or nothing', 'Một đối tượng của chính B, hoặc không gì cả'], ['The file that A opened', 'Tệp mà A đã mở'], ['The object with number 0x40 in the whole system', 'Đối tượng số 0x40 của cả hệ thống'], ['A copy of the file, made for B', 'Bản sao của tệp, tạo riêng cho B']],
        ['A handle is an index into the table of one process, like a file descriptor. DuplicateHandle can pass an object on.', 'Handle là chỉ số trong bảng của một tiến trình, giống file descriptor. DuplicateHandle mới chuyển được đối tượng sang.']],
      ['What stands in the registry?', 'Trong registry có gì?',
        [['Configuration: keys with typed values', 'Cấu hình: các khoá với giá trị có kiểu'], ['The list of all processes that run at the moment', 'Danh sách mọi tiến trình đang chạy lúc này'], ['The documents of the users', 'Tài liệu của người dùng'], ['The machine code of the drivers', 'Mã máy của các trình điều khiển']],
        ['It plays the role of /etc on Linux, as one database in hive files instead of many text files.', 'Nó đóng vai /etc bên Linux, là một cơ sở dữ liệu nằm trong các tệp hive thay vì nhiều tệp văn bản.']],
      ['A driver passes a request on to the driver below it. In which form does the request travel?', 'Trình điều khiển chuyển yêu cầu xuống trình điều khiển bên dưới. Yêu cầu đi dưới dạng gì?',
        [['As an I/O request packet (IRP)', 'Gói yêu cầu I/O (IRP)'], ['As a signal', 'Tín hiệu (signal)'], ['As a registry key', 'Khoá registry'], ['As a new thread of the caller', 'Luồng mới của nơi gọi']],
        ['The IRP goes down the device stack and comes back completed. A filter such as a virus scanner can look at it on the way.', 'IRP đi xuống chồng thiết bị rồi quay lên khi hoàn tất. Bộ lọc như trình quét virus xem được nó trên đường đi.']],
    ],
    goi: [['Look for the UNIX counterpart first: descriptor, /etc, system call.', 'Tìm thứ tương ứng bên UNIX trước: descriptor, /etc, lời gọi hệ thống.'], ['Which layer do the documentation and the compilers promise?', 'Tài liệu và trình biên dịch hứa hẹn ở lớp nào?']],
    loi: [['Calling undocumented Nt functions in a product.', 'Gọi hàm Nt không có tài liệu trong sản phẩm.'], ['Sending the number of a handle to another process.', 'Gửi số handle sang tiến trình khác.']], kn: ['Win32 API', 'HAL', 'handle', 'registry', 'IRP'],
  }),
  thuTu({
    ten: ['Follow a CreateFile call down and back up', 'Đi theo lời gọi CreateFile xuống rồi lên'], kho: 'MEDIUM', phut: 8,
    mo: [`A program calls ${c('CreateFile("C:\\\\foo\\\\bar", …)')} for a file that already exists.`, `Chương trình gọi ${c('CreateFile("C:\\\\foo\\\\bar", …)')} cho một tệp đã có sẵn.`], hoi: ['Order the steps.', 'Xếp thứ tự các bước.'],
    buoc: [['The Win32 library calls NtCreateFile with the name \\??\\C:\\foo\\bar', 'Thư viện Win32 gọi NtCreateFile với tên \\??\\C:\\foo\\bar'], ['The object manager follows \\??\\C: to the object \\Device\\HarddiskVolume1', 'Object manager theo \\??\\C: tới đối tượng \\Device\\HarddiskVolume1'], ['The Parse procedure of this device object gets the rest of the name, \\foo\\bar', 'Thủ tục Parse của đối tượng thiết bị này nhận phần tên còn lại, \\foo\\bar'], ['The I/O manager sends an IRP down the device stack to NTFS', 'I/O manager gửi một IRP xuống chồng thiết bị tới NTFS'], ['NTFS finds the file and completes the IRP', 'NTFS tìm thấy tệp và hoàn tất IRP'], ['The object manager puts the file object into the handle table and returns the handle', 'Object manager đặt file object vào bảng handle và trả handle']],
    giai: ['The object manager knows names of objects, NTFS knows names of files. The Parse procedure is the border between the two.', 'Object manager biết tên đối tượng, NTFS biết tên tệp. Thủ tục Parse là đường biên giữa hai bên.'],
    goi: [['The handle can exist only when the object exists.', 'Có đối tượng rồi mới có handle.'], ['The drive letter is resolved before the path below it.', 'Ký tự ổ đĩa được giải trước phần đường dẫn bên dưới.']],
    loi: [['Letting NTFS resolve C:.', 'Cho rằng NTFS giải C:.'], ['Returning the handle before the file was found.', 'Trả handle trước khi tìm thấy tệp.']], kn: ['CreateFile', 'object manager', 'Parse'],
  }),
  ham({
    ten: ['Resolve a name: C: is only a symbolic link', 'Tra một cái tên: C: chỉ là liên kết tượng trưng'], kho: 'HARD', phut: 30,
    mo: [`<p>To keep the text readable this exercise writes ${c('/')} instead of the backslash. Write ${c('resolve(space, name)')}. ${c('space')} maps full object names to ${c('{ link: "<new start>" }')} or ${c('{ type: "device" }')}; plain directories of the name space are not listed. Go through the name part by part. When the part read so far is a link, put its target in its place and start again from the beginning. When it is a device, stop: return ${c('{ device, rest }')}, the rest beginning with ${c('/')} (or ${c('""')}). If the name ends before a device was found, or more than 8 links would have to be followed, return ${c('null')}.</p>`,
      `<p>Để dễ đọc, bài này viết ${c('/')} thay cho dấu gạch chéo ngược. Viết ${c('resolve(space, name)')}. ${c('space')} ánh xạ tên đầy đủ của đối tượng tới ${c('{ link: "<điểm đầu mới>" }')} hoặc ${c('{ type: "device" }')}; các thư mục thường của không gian tên không được liệt kê. Đi qua tên theo từng phần. Khi đoạn đã đọc là một liên kết, thay nó bằng đích rồi bắt đầu lại từ đầu. Khi là thiết bị thì dừng: trả ${c('{ device, rest }')}, phần còn lại bắt đầu bằng ${c('/')} (hoặc ${c('""')}). Nếu hết tên mà chưa gặp thiết bị, hoặc phải theo quá 8 liên kết, thì trả ${c('null')}.</p>`],
    dau: `function resolve(space, name) {
  // TODO: only finds a device that is written directly at the beginning
  const parts = name.split('/').slice(1);
  const first = '/' + parts[0];
  return space[first] && space[first].type === 'device' ? { device: first, rest: name.slice(first.length) } : null;
}
`,
    giai: `function resolve(space, name) {
  let current = name;
  for (let followed = 0; followed <= 8; followed++) {
    let prefix = '';
    let next = null;
    for (const part of current.split('/').slice(1)) {
      prefix += '/' + part;
      const object = space[prefix];
      if (!object) continue;                                   // a plain directory of the name space
      const rest = current.slice(prefix.length);
      if (object.type === 'device') return { device: prefix, rest };
      next = object.link + rest;                               // replace the link, start again
      break;
    }
    if (next === null) return null;
    current = next;
  }
  return null;                                                 // a circle of links
}
`,
    ca: [["resolve({ '/??/C:': { link: '/Device/HarddiskVolume1' }, '/Device/HarddiskVolume1': { type: 'device' } }, '/??/C:/foo/bar')"], ["resolve({ '/DosDevices': { link: '/??' }, '/??/C:': { link: '/Device/HarddiskVolume1' }, '/Device/HarddiskVolume1': { type: 'device' } }, '/DosDevices/C:')", ['Two links, nothing behind the device', 'Hai liên kết, sau thiết bị không còn gì']], ["resolve({ '/??/C:': { link: '/Device/HarddiskVolume1' } }, '/??/D:/x')", ['No such drive', 'Không có ổ này']], ["resolve({ '/a': { link: '/b' }, '/b': { link: '/a' } }, '/a/x')", ['A circle', 'Vòng luẩn quẩn']], ["resolve({ '/Device/Disk1': { type: 'device' }, '/Device/Disk10': { type: 'device' } }, '/Device/Disk10/f')"], ["resolve({ '/Device/HarddiskVolume1': { type: 'device' } }, '/Device')"], ["resolve(Object.fromEntries([...Array(8).keys()].map((i) => ['/l' + i, { link: '/l' + (i + 1) }]).concat([['/l8', { type: 'device' }]])), '/l0/x')", ['Exactly 8 links', 'Đúng 8 liên kết']], ["resolve(Object.fromEntries([...Array(9).keys()].map((i) => ['/l' + i, { link: '/l' + (i + 1) }]).concat([['/l9', { type: 'device' }]])), '/l0/x')", ['9 links are too many', '9 liên kết là quá nhiều']]], an: 5,
    sai: [['dừng ở 7 liên kết', 'followed <= 8', 'followed <= 7'], ['theo cả liên kết thứ 9', 'followed <= 8', 'followed <= 9'], ['chỉ theo một liên kết', 'followed <= 8', 'followed < 2'], ['mất phần còn lại', 'object.link + rest', 'object.link'], ['so theo phần đầu của chữ', 'const object = space[prefix];', 'const key = Object.keys(space).find((k) => current.startsWith(k)); const object = space[key]; if (key) prefix = key;']],
    dung: [['đệ quy', null, `function resolve(space, name, n = 0) {
  if (n > 8) return null;
  const parts = name.split('/').slice(1);
  for (let i = 1; i <= parts.length; i++) {
    const prefix = '/' + parts.slice(0, i).join('/');
    const rest = parts.slice(i).map((p) => '/' + p).join('');
    const o = space[prefix];
    if (o && o.type === 'device') return { device: prefix, rest };
    if (o && o.link) return resolve(space, o.link + rest, n + 1);
  }
  return null;
}`]],
    goi: [['Build the prefix part by part and look it up after each part.', 'Dựng tiền tố theo từng phần và tra sau mỗi phần.'], ['A counter is enough to escape from a circle.', 'Chỉ cần một bộ đếm là thoát được vòng luẩn quẩn.']],
    loi: [['Comparing only the beginning of the text: Disk1 is not Disk10.', 'Chỉ so phần đầu chuỗi: Disk1 không phải Disk10.'], ['Continuing after the link instead of starting again: the target may contain links, too.', 'Đi tiếp sau liên kết thay vì bắt đầu lại: đích cũng có thể chứa liên kết.']],
    gt: ['The object manager stops at the device and hands the rest to its Parse procedure. That is how one name can lead to NTFS, to a network share or to a serial port.', 'Object manager dừng ở thiết bị và giao phần còn lại cho thủ tục Parse của nó. Nhờ vậy một cái tên có thể dẫn tới NTFS, tới thư mục mạng hay tới cổng nối tiếp.'], kn: ['object name space', 'symbolic link'],
  }),
]);
