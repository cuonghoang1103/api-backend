/** OSG202 · 11.C — ôn Chương 11: CRLF, job ↔ cgroup, kế thừa handle · sức chứa bảng handle ba mức (tính) · AccessCheck trên DACL. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const suc = (trang, muc, conTro, dinh) => { const a = trang / muc, b = trang / conTro; return { mot: a, hai: a * b, ba: a * b * dinh }; };
const BANG = [[4096, 8, 8, 32], [4096, 16, 8, 16], [8192, 16, 8, 32]].map(([t, m, p, d]) => ({ t, m, p, d, ...suc(t, m, p, d) }));
export default modun('osg202-on-ch11', '11.3 Practice: AccessCheck, handle tables, CRLF, limits', [
  tn({
    ten: ['Between Windows and Linux: four everyday problems', 'Giữa Windows và Linux: bốn rắc rối hằng ngày'], kho: 'EASY', phut: 10,
    mo: ['You develop on Windows and deploy to a Linux server.', 'Bạn lập trình trên Windows và triển khai lên máy chủ Linux.'],
    cau: [
      [`A script written on Windows gives ${c('required file not found')} on the server, although the file is there. What is wrong?`, `Script viết trên Windows báo ${c('required file not found')} trên máy chủ, dù tệp có ở đó. Sai ở đâu?`,
        [['The first line ends with an invisible \\r', 'Dòng đầu kết thúc bằng một \\r vô hình'], ['Linux cannot run files that were made on Windows', 'Linux không chạy được tệp tạo trên Windows'], ['The name of the script has capital letters', 'Tên script có chữ hoa'], ['The file system of the server is not NTFS', 'Hệ thống tệp của máy chủ không phải NTFS']],
        ['The kernel looks for an interpreter called "/bin/bash\\r". Convert the file to LF and add a .gitattributes, so that it does not come back.', 'Kernel đi tìm trình thông dịch tên "/bin/bash\\r". Đổi tệp sang LF và thêm .gitattributes để lỗi không quay lại.']],
      ['Which Linux mechanism corresponds to the memory limit of a Windows job object?', 'Cơ chế nào của Linux tương ứng với giới hạn bộ nhớ của job object bên Windows?',
        [['A cgroup with memory.max', 'cgroup với memory.max'], ['The nice value of the processes', 'Giá trị nice của các tiến trình'], ['The size of the swap partition', 'Kích thước phân vùng swap'], ['The set-uid bit', 'Bit set-uid']],
        ['Both limit a group. In the lesson the program in the cgroup ended with status 137, and the rest of the machine did not notice.', 'Cả hai giới hạn một nhóm. Trong bài, chương trình nằm trong cgroup kết thúc với mã 137, còn phần còn lại của máy không hề hấn gì.']],
      ['When is a handle of the parent also valid in the child process on Windows?', 'Trên Windows, khi nào handle của tiến trình cha cũng dùng được ở tiến trình con?',
        [['When the handle is inheritable and CreateProcess allows inheritance', 'Khi handle được đánh dấu kế thừa và CreateProcess cho phép kế thừa'], ['Always, because a child is a copy of the parent', 'Luôn luôn, vì con là bản sao của cha'], ['Only when both processes run in the same job and under the same user name', 'Chỉ khi hai tiến trình nằm trong cùng một job và cùng tên người dùng'], ['Only for files on an NTFS volume', 'Chỉ với tệp nằm trên ổ NTFS']],
        ['On Linux it is the other way round: descriptors are inherited unless they are marked close-on-exec.', 'Bên Linux thì ngược lại: descriptor được kế thừa trừ khi đánh dấu close-on-exec.']],
      ['An object has a DACL without any entry. Another object has no DACL at all. Who may open them?', 'Một đối tượng có DACL rỗng, không mục nào. Đối tượng khác không có DACL. Ai mở được chúng?',
        [['The first one: nobody. The second one: everybody', 'Cái đầu: không ai. Cái sau: mọi người'], ['The first one: everybody. The second one: nobody', 'Cái đầu: mọi người. Cái sau: không ai'], ['Both: only the administrator', 'Cả hai: chỉ quản trị viên'], ['Both: everybody', 'Cả hai: mọi người']],
        ['An empty list allows nothing. A missing list means that nobody asked for protection. The difference is one line of code and a serious hole. (The owner may still change the DACL.)', 'Danh sách rỗng thì không cho gì. Không có danh sách nghĩa là không ai yêu cầu bảo vệ. Khác nhau một dòng code mà là lỗ hổng nặng. (Chủ sở hữu vẫn sửa được DACL.)']],
    ],
    goi: [['Look at the file with od -c.', 'Nhìn tệp bằng od -c.'], ['"Nothing is allowed" and "nothing is written down" are two different things.', '"Không cho gì" và "không ghi gì" là hai chuyện khác nhau.']],
    loi: [['Making the script executable again and again instead of looking at its bytes.', 'Cấp quyền chạy cho script hết lần này tới lần khác thay vì nhìn vào các byte.'], ['Setting a NULL DACL "so that it works".', 'Đặt DACL là NULL "cho chạy được".']], kn: ['CRLF', 'job object', 'handle inheritance', 'NULL DACL'],
  }),
  bang({
    ten: ['How many handles fit into the table?', 'Bảng chứa được bao nhiêu handle?'], kho: 'MEDIUM', phut: 15,
    mo: ['A handle table grows from one to three levels. The lowest pages hold entries, the middle page holds pointers to them, the top level has a fixed number of pointers to middle pages. Every page is completely used.', 'Bảng handle lớn dần từ một tới ba mức. Các trang thấp nhất chứa mục, trang giữa chứa con trỏ tới chúng, mức trên cùng có số con trỏ cố định tới các trang giữa. Mọi trang đều dùng hết chỗ.'],
    hoi: ['Compute the number of handles for one, two and three levels.', 'Tính số handle với một, hai và ba mức.'],
    cot: [['t', 'page (bytes)'], ['m', 'entry (bytes)'], ['p', 'pointer (bytes)'], ['d', 'top pointers'], ['mot', '1 level'], ['hai', '2 levels'], ['ba', '3 levels']],
    hang: BANG, dien: ['mot', 'hai', 'ba'],
    giai: ['Entries per page = page ÷ entry, pointers per page = page ÷ pointer. The first line gives 512 × 512 × 32, a little more than 8 million; with the pointers of 4 bytes in the book there are 1,024 per page and the result is 16 million.', 'Số mục mỗi trang = trang ÷ mục, số con trỏ mỗi trang = trang ÷ con trỏ. Dòng đầu ra 512 × 512 × 32, hơn 8 triệu một chút; với con trỏ 4 byte trong sách thì mỗi trang có 1.024 con trỏ và kết quả là 16 triệu.'],
    goi: [['Each level multiplies by the number of pointers in one of its pages.', 'Mỗi mức nhân thêm số con trỏ trong một trang của nó.'], ['A process with ten open files needs only one page.', 'Tiến trình mở mười tệp chỉ cần một trang.']],
    loi: [['Using the entry size for the middle level as well.', 'Dùng kích thước mục cho cả mức giữa.'], ['Adding the levels instead of multiplying.', 'Cộng các mức thay vì nhân.']], kn: ['handle table', 'multi-level table'],
  }),
  ham({
    ten: ['AccessCheck: read the DACL from top to bottom', 'AccessCheck: đọc DACL từ trên xuống'], kho: 'HARD', phut: 30,
    mo: [`<p>Write ${c('accessCheck(token, dacl, want)')}. ${c('token')} is the list of names the process acts as (the user and the groups), ${c('dacl')} a list of entries ${c('{ type, who, rights }')} with the type ${c('"Allow"')} or ${c('"Deny"')}, ${c('want')} the wanted rights, for example ${c('"RW"')}. Go through the entries in order and skip those for other names:</p><ul><li>a Deny entry that contains a wanted right that has <b>not been granted yet</b> ends the check: ${c('false')};</li><li>an Allow entry grants its rights; when all wanted rights are granted, the answer is ${c('true')} at once;</li><li>at the end of the list something is still missing: ${c('false')}.</li></ul><p>When ${c('dacl')} is ${c('null')} there is no protection: ${c('true')}.</p>`,
      `<p>Viết ${c('accessCheck(token, dacl, want)')}. ${c('token')} là danh sách tên mà tiến trình mang (người dùng và các nhóm), ${c('dacl')} là danh sách mục ${c('{ type, who, rights }')} với loại ${c('"Allow"')} hoặc ${c('"Deny"')}, ${c('want')} là các quyền cần có, ví dụ ${c('"RW"')}. Đi qua các mục theo thứ tự, bỏ qua mục của tên khác:</p><ul><li>mục Deny chứa một quyền cần mà <b>chưa được cấp</b> thì kết thúc: ${c('false')};</li><li>mục Allow cấp các quyền của nó; đủ mọi quyền cần thì trả lời ${c('true')} ngay;</li><li>hết danh sách mà vẫn thiếu: ${c('false')}.</li></ul><p>Khi ${c('dacl')} là ${c('null')} thì không có bảo vệ nào: ${c('true')}.</p>`],
    dau: `function accessCheck(token, dacl, want) {
  // TODO: looks at Allow only and ignores the order
  return [...want].every((r) => dacl.some((ace) => token.includes(ace.who) && ace.rights.includes(r)));
}
`,
    giai: `function accessCheck(token, dacl, want) {
  if (dacl === null) return true;                       // no list at all: no protection
  const missing = new Set(want);
  for (const ace of dacl) {
    if (!token.includes(ace.who)) continue;
    const hit = [...missing].filter((r) => ace.rights.includes(r));
    if (ace.type === 'Deny' && hit.length > 0) return false;
    if (ace.type === 'Allow') hit.forEach((r) => missing.delete(r));
    if (missing.size === 0) return true;                // later entries are not read any more
  }
  return false;                                         // what nobody allowed is denied
}
`,
    ca: [["accessCheck(['ivo', 'Staff', 'Interns'], [{ type: 'Deny', who: 'Interns', rights: 'W' }, { type: 'Allow', who: 'Staff', rights: 'RW' }], 'W')", ['Deny comes first', 'Deny đứng trước']], ["accessCheck(['ivo', 'Staff', 'Interns'], [{ type: 'Allow', who: 'Staff', rights: 'RW' }, { type: 'Deny', who: 'Interns', rights: 'W' }], 'W')", ['The same entries, Allow first', 'Cùng các mục đó, Allow đứng trước']], ["accessCheck(['max', 'Everyone'], [{ type: 'Allow', who: 'Everyone', rights: 'R' }], 'RW')", ['One right is never mentioned', 'Một quyền không được nhắc tới']], ["accessCheck(['max'], [], 'R')", ['An empty list', 'Danh sách rỗng']], ["accessCheck(['max'], null, 'RWX')", ['No list', 'Không có danh sách']], ["accessCheck(['a', 'G'], [{ type: 'Allow', who: 'a', rights: 'R' }, { type: 'Deny', who: 'G', rights: 'R' }, { type: 'Allow', who: 'G', rights: 'WX' }], 'RW')"], ["accessCheck(['a', 'G'], [{ type: 'Allow', who: 'a', rights: 'R' }, { type: 'Deny', who: 'G', rights: 'W' }, { type: 'Allow', who: 'G', rights: 'W' }], 'RW')"], ["accessCheck(['b'], [{ type: 'Deny', who: 'a', rights: 'R' }, { type: 'Allow', who: 'b', rights: 'R' }], 'R')"], ["accessCheck(['b'], [{ type: 'Deny', who: 'b', rights: 'X' }, { type: 'Allow', who: 'b', rights: 'R' }], 'R')"]], an: 4,
    sai: [['Deny luôn thắng dù đứng sau', 'const missing = new Set(want);', "const missing = new Set(want);\n  if (dacl.some((a) => a.type === 'Deny' && token.includes(a.who) && [...want].some((r) => a.rights.includes(r)))) return false;"], ['Deny cả quyền đã cấp', '[...missing].filter(', '[...want].filter('], ['không nhắc tới là cho', 'return false;                                         //', 'return true;  //'], ['quên DACL null', 'if (dacl === null) return true;', "if (dacl === null) return false;"], ['Deny quyền khác cũng chặn', "ace.type === 'Deny' && hit.length > 0", "ace.type === 'Deny'"]],
    dung: [['từng quyền một', null, `function accessCheck(token, dacl, want) {
  if (!dacl) return true;
  // without repeated rights the first entry that mentions a right decides about it
  return want.split('').every((r) => {
    const first = dacl.find((a) => token.indexOf(a.who) >= 0 && a.rights.indexOf(r) >= 0);
    return first !== undefined && first.type === 'Allow';
  });
}`]],
    goi: [['Keep the set of rights that are still missing.', 'Giữ tập các quyền còn thiếu.'], ['A Deny entry only matters for rights in that set.', 'Mục Deny chỉ có tác dụng với quyền còn nằm trong tập đó.']],
    loi: [['Believing that Deny always wins: it wins when it comes first, and the Windows tools sort the entries so that it does.', 'Tin rằng Deny luôn thắng: nó thắng khi đứng trước, và các công cụ của Windows sắp mục để nó đứng trước.'], ['Treating an empty DACL and a missing DACL alike.', 'Coi DACL rỗng và không có DACL là một.']],
    gt: ['The order of the entries is part of the rule. That is why programs should not append a Deny entry at the end of a list by hand: it is read too late.', 'Thứ tự các mục là một phần của luật. Vì vậy chương trình không nên tự nối mục Deny vào cuối danh sách: nó được đọc quá muộn.'], kn: ['DACL', 'ACE', 'access token'],
  }),
]);
