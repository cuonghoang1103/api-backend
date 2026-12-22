/** OSG202 · 9.B — tràn bộ đệm, format string, injection, rootkit · ghép tấn công với lớp phòng thủ · viết tường lửa "luật khớp đầu tiên". */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const PT = ['stack canary', 'non-executable stack', 'printf("%s", text)', 'run the program without a shell', 'code signing', 'trusted key sequence'];
export default modun('osg202-slide-osg9-2', '9.3 Attacks and layered defences', [
  tn({
    ten: ['Five lines of code, five ways in', 'Năm dòng code, năm lối vào'], kho: 'EASY', phut: 10,
    mo: ['You review old C and shell code of a printing service. No real system is attacked here; the point is to recognise the mistake.', 'Bạn soát code C và shell cũ của một dịch vụ in. Ở đây không tấn công hệ thống nào; mục đích là nhận ra lỗi.'],
    cau: [
      [`${c('char name[16]; gets(name);')} What can a long input overwrite besides other variables?`, `${c('char name[16]; gets(name);')} Input dài có thể ghi đè lên thứ gì ngoài các biến khác?`,
        [['The return address of the function', 'Địa chỉ trả về của hàm'], ['The source code on the disk', 'Mã nguồn trên đĩa'], ['The page tables that belong to the kernel', 'Bảng trang thuộc về kernel'], ['The password file', 'Tệp mật khẩu']],
        ['The buffer lies on the stack below the return address. Whoever controls that address controls where the program continues.', 'Bộ đệm nằm trên stack, phía dưới địa chỉ trả về. Ai điều khiển được địa chỉ đó thì điều khiển chỗ chương trình chạy tiếp.']],
      ['The stack is marked non-executable. Why is return-oriented programming still possible?', 'Stack đã bị đánh dấu không chạy được. Vì sao return-oriented programming vẫn làm được?',
        [['It only uses code that is already in the program', 'Nó chỉ dùng code đã có sẵn trong chương trình'], ['It switches the protection off in the BIOS', 'Nó tắt lớp bảo vệ trong BIOS'], ['It runs its code in the heap of the kernel', 'Nó chạy code trong heap của kernel'], ['It needs no overflow at all', 'Nó hoàn toàn không cần tràn bộ đệm']],
        ['The attacker writes a chain of addresses, not instructions. Random addresses (ASLR) make these pieces hard to find.', 'Kẻ tấn công ghi một chuỗi địa chỉ, không ghi lệnh. Địa chỉ ngẫu nhiên (ASLR) làm các mẩu đó khó tìm.']],
      [`${c('printf(text);')} with a text typed by the user. What is wrong?`, `${c('printf(text);')} với chữ do người dùng gõ. Sai ở đâu?`,
        [['The user writes the format, and %x or %n read and write memory', 'Người dùng viết ra chuỗi định dạng, và %x hay %n đọc, ghi bộ nhớ'], ['printf cannot print text that contains spaces', 'printf không in được chữ có dấu cách'], ['The text is printed twice', 'Chữ bị in hai lần'], ['printf always needs exactly two arguments, otherwise it stops the program', 'printf luôn cần đúng hai đối số, thiếu là nó dừng chương trình']],
        [`Write ${c('printf("%s", text)')}. Then the text is data and never instructions for printf.`, `Hãy viết ${c('printf("%s", text)')}. Khi đó chữ là dữ liệu, không bao giờ là chỉ thị cho printf.`]],
      [`A service runs ${c('system("cp " + name + " /archive")')}. A file is called ${c('a; rm -rf x')}. What happens?`, `Dịch vụ chạy ${c('system("cp " + name + " /archive")')}. Có tệp tên ${c('a; rm -rf x')}. Chuyện gì xảy ra?`,
        [['The shell sees two commands and runs both', 'Shell thấy hai lệnh và chạy cả hai'], ['cp reports that the file does not exist and stops', 'cp báo tệp không tồn tại rồi dừng'], ['The semicolon is removed by the kernel', 'Dấu chấm phẩy bị kernel bỏ đi'], ['The file is copied under a shorter name', 'Tệp được chép dưới tên ngắn hơn']],
        ['Data became code because a shell read it again. Start the program directly with a list of arguments.', 'Dữ liệu thành code vì shell đọc lại nó. Hãy chạy chương trình trực tiếp với danh sách đối số.']],
      ['A scanner that runs under Windows finds nothing, yet the disk behaves strangely. Which kind of malware can be invisible to it?', 'Trình quét chạy trong Windows không thấy gì, nhưng đĩa vẫn hoạt động lạ. Loại mã độc nào vô hình được với nó?',
        [['A rootkit below the operating system, for example in a hypervisor', 'Rootkit nằm dưới hệ điều hành, ví dụ trong hypervisor'], ['A macro in a text document that was opened from an e-mail attachment', 'Macro trong tài liệu văn bản mở từ tệp đính kèm email'], ['A browser toolbar with advertising', 'Thanh công cụ quảng cáo của trình duyệt'], ['A program with a wrong file extension', 'Chương trình sai phần mở rộng']],
        ['Whoever sits below decides what the layers above may see. Check such a machine from outside, started from trusted media.', 'Kẻ nằm dưới quyết định lớp trên được thấy gì. Hãy kiểm máy như vậy từ bên ngoài, khởi động bằng thiết bị tin cậy.']],
    ],
    goi: [['In most of the five cases data is treated as something else: an address, a format, a command.', 'Phần lớn trường hợp là dữ liệu bị coi thành thứ khác: địa chỉ, định dạng, câu lệnh.'], ['Ask who checks the checker.', 'Hỏi: ai kiểm kẻ đi kiểm?']],
    loi: [['Filtering a few dangerous characters instead of avoiding the shell.', 'Lọc vài ký tự nguy hiểm thay vì tránh dùng shell.'], ['Relying on one protection. Each of them has a known way around.', 'Trông vào một lớp bảo vệ. Lớp nào cũng có cách đi vòng đã biết.']], kn: ['buffer overflow', 'ROP', 'format string', 'command injection', 'rootkit'],
  }),
  bang({
    ten: ['Which defence is aimed at which attack?', 'Lớp phòng thủ nào nhắm vào kiểu tấn công nào?'], kho: 'MEDIUM', phut: 8,
    mo: ['Each defence is used once. Choose the one that was made for this attack.', 'Mỗi lớp phòng thủ dùng một lần. Chọn cái được làm ra cho kiểu tấn công đó.'],
    hoi: ['Choose the defence.', 'Chọn lớp phòng thủ.'], cot: [['a', 'attack'], ['d', 'defence', [...PT].sort()]],
    hang: [['a long input overwrites the return address, the function is about to return', PT[0]], ['the overflow contains machine code and jumps into it', PT[1]], ['the user types %x%x%n into a log message', PT[2]], ['a file name contains ; and a second command', PT[3]], ['a downloaded update was changed on the way', PT[4]], ['a program draws a perfect copy of the login screen', PT[5]]].map(([a, d]) => ({ a, d })), dien: ['d'],
    giai: ['The canary is checked just before the return. A non-executable stack stops injected code. A signature shows a change of the file. A key sequence such as Ctrl+Alt+Del is caught by the kernel, so a phony screen never receives it.', 'Canary được kiểm ngay trước khi trả về. Stack không chạy được thì chặn code bơm vào. Chữ ký lộ ra việc tệp bị đổi. Tổ hợp phím như Ctrl+Alt+Del do kernel bắt nên màn hình giả không bao giờ nhận được.'],
    goi: [['Two rows are about the stack: one overwrites an address, the other brings its own code.', 'Hai hàng nói về stack: một hàng ghi đè địa chỉ, hàng kia mang theo code của nó.'], ['Who receives the keys first when you press Ctrl+Alt+Del?', 'Bấm Ctrl+Alt+Del thì ai nhận phím trước tiên?']],
    loi: [['Taking code signing for a proof that the program has no bugs.', 'Tưởng code signing chứng minh chương trình không có lỗi.'], ['Expecting a canary to stop reading beyond a buffer.', 'Trông chờ canary chặn được việc đọc quá bộ đệm.']], kn: ['defence in depth', 'canary', 'code signing'],
  }),
  ham({
    ten: ['A packet filter: the first matching rule decides', 'Bộ lọc gói tin: luật khớp đầu tiên quyết định'], kho: 'MEDIUM', phut: 25,
    mo: [`<p>Write ${c('filter(rules, packet)')}. A rule is ${c('{ action, from, to, port }')}; ${c('"*"')} matches everything. ${c('from')} and ${c('to')} are an address or a prefix that ends in ${c('.*')} (${c('"10.0.0.*"')}, ${c('"10.*"')}). Go through the rules in order; the first one that matches decides. When none matches, the packet is refused. Return ${c('{ action, rule }')} with the index of the rule, or ${c('−1')} for the default.</p>`,
      `<p>Viết ${c('filter(rules, packet)')}. Luật có dạng ${c('{ action, from, to, port }')}; ${c('"*"')} khớp mọi thứ. ${c('from')} và ${c('to')} là một địa chỉ hoặc tiền tố kết thúc bằng ${c('.*')} (${c('"10.0.0.*"')}, ${c('"10.*"')}). Đi qua các luật theo thứ tự; luật khớp đầu tiên quyết định. Không luật nào khớp thì từ chối gói. Trả ${c('{ action, rule }')} với số thứ tự của luật, hoặc ${c('−1')} khi dùng mặc định.</p>`],
    dau: `function filter(rules, packet) {
  // TODO: prefixes, ports, and the safe default
  const i = rules.findIndex((r) => r.to === packet.to);
  return { action: i < 0 ? 'allow' : rules[i].action, rule: i };
}
`,
    giai: `function filter(rules, packet) {
  const address = (pattern, value) => pattern === '*' || pattern === value
    || (pattern.endsWith('.*') && value.startsWith(pattern.slice(0, -1)));   // keep the dot: 10.1.* is not 10.10.x
  const i = rules.findIndex((r) => address(r.from, packet.from) && address(r.to, packet.to) && (r.port === '*' || r.port === packet.port));
  return i < 0 ? { action: 'deny', rule: -1 } : { action: rules[i].action, rule: i };
}
`,
    ca: [["filter([{ action: 'deny', from: '203.0.113.9', to: '*', port: '*' }, { action: 'allow', from: '*', to: '207.68.160.190', port: 80 }], { from: '198.51.100.4', to: '207.68.160.190', port: 80 })", ['A visitor of the web server', 'Khách vào máy chủ web']], ["filter([{ action: 'deny', from: '203.0.113.9', to: '*', port: '*' }, { action: 'allow', from: '*', to: '207.68.160.190', port: 80 }], { from: '203.0.113.9', to: '207.68.160.190', port: 80 })", ['The blocked address comes first', 'Địa chỉ bị chặn đứng trước']], ["filter([{ action: 'allow', from: '*', to: '207.68.160.190', port: 80 }], { from: '1.2.3.4', to: '207.68.160.190', port: 22 })", ['No rule for SSH', 'Không có luật cho SSH']], ["filter([{ action: 'allow', from: '*', to: '207.68.160.190', port: 80 }], { from: '1.2.3.4', to: '207.68.160.191', port: 80 })", ['The rule is for another server', 'Luật dành cho máy chủ khác']], ["filter([{ action: 'allow', from: '10.1.*', to: '*', port: '*' }], { from: '10.10.0.7', to: '10.0.0.1', port: 443 })"], ["filter([{ action: 'allow', from: '10.*', to: '10.0.0.*', port: 5432 }, { action: 'deny', from: '*', to: '*', port: '*' }], { from: '10.10.0.7', to: '10.0.0.1', port: 5432 })"], ["filter([{ action: 'deny', from: '203.0.113.9', to: '*', port: '*' }, { action: 'allow', from: '*', to: '*', port: 80 }], { from: '203.0.113.90', to: '207.68.160.190', port: 80 })"], ["filter([], { from: '1.1.1.1', to: '2.2.2.2', port: 1 })"]], an: 4,
    sai: [['không so địa chỉ đích', 'address(r.to, packet.to) && ', ''], ['địa chỉ đủ cũng so theo tiền tố', 'pattern === value\n', 'value.startsWith(pattern)\n'], ['mặc định cho qua', "{ action: 'deny', rule: -1 }", "{ action: 'allow', rule: -1 }"], ['tiền tố mất dấu chấm', 'pattern.slice(0, -1)', 'pattern.slice(0, -2)'], ['luật cuối cùng thắng', 'rules.findIndex(', 'rules.findLastIndex('], ['quên cổng', " && (r.port === '*' || r.port === packet.port)", '']],
    dung: [['so từng phần địa chỉ', null, `function filter(rules, packet) {
  const fits = (pattern, value) => {
    const p = pattern.split('.'), v = value.split('.');
    const star = p.indexOf('*');
    if (star < 0) return pattern === value;
    return p.slice(0, star).every((x, i) => x === v[i]);
  };
  for (let i = 0; i < rules.length; i++) {
    const r = rules[i];
    if (fits(r.from, packet.from) && fits(r.to, packet.to) && (r.port === '*' || Number(r.port) === packet.port)) return { rule: i, action: r.action };
  }
  return { action: 'deny', rule: -1 };
}`]],
    goi: [['findIndex already stops at the first match.', 'findIndex đã dừng ở chỗ khớp đầu tiên.'], ['Compare the prefix together with its dot.', 'So tiền tố kèm cả dấu chấm.']],
    loi: [['Allowing whatever no rule mentions.', 'Cho qua mọi thứ không luật nào nhắc tới.'], ['Putting the general rule before the special one: the special rule is then never reached.', 'Đặt luật chung trước luật riêng: luật riêng không bao giờ được xét tới.']],
    gt: ['Order is part of the meaning of such a list, and a safe filter ends with "deny". An open port that nobody knows about is refused without a rule of its own.', 'Thứ tự là một phần ý nghĩa của danh sách, và bộ lọc an toàn kết thúc bằng "deny". Một cổng mở mà không ai biết sẽ bị từ chối dù không có luật riêng.'], kn: ['firewall', 'first match', 'default deny'],
  }),
]);
