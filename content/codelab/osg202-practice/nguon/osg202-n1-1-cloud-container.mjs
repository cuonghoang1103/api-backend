/** OSG202 · N1.1 — Từ khái niệm OS tới đám mây: chọn tiến trình, container hay máy ảo · đếm kernel và phạm vi sự cố (tính) · bộ nhớ của ba cách cô lập. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
/** mỗi cảnh: danh sách kernel, mỗi kernel phục vụ bao nhiêu ứng dụng */
const CANH = [['8 processes on one Linux server · 8 tiến trình trên một máy chủ Linux', [8]], ['8 containers on one Linux server · 8 container trên một máy chủ Linux', [8]], ['8 VMs with one app each · 8 máy ảo, mỗi máy một ứng dụng', Array(8).fill(1)], ['2 VMs with 4 containers each · 2 máy ảo, mỗi máy 4 container', [4, 4]], ['3 VMs with 6 containers each · 3 máy ảo, mỗi máy 6 container', [6, 6, 6]]];
export default modun('osg202-n1-1-cloud-container', '15.2 From OS ideas to the cloud: process, container, VM', [
  tn({
    ten: ['Process, container or virtual machine?', 'Tiến trình, container hay máy ảo?'], kho: 'EASY', phut: 10,
    mo: ['Take the lightest wall that is strong enough for the job.', 'Chọn bức tường nhẹ nhất mà vẫn đủ chắc cho công việc.'],
    cau: [
      ['Your API needs exactly Node 22 and one special library; another service on the same Linux server needs Node 18. Both are yours and should start in a second. What do you use?', 'API của bạn cần đúng Node 22 và một thư viện riêng; dịch vụ khác trên cùng máy chủ Linux cần Node 18. Cả hai đều của bạn và cần khởi động trong một giây. Dùng gì?',
        [['Two containers', 'Hai container'], ['Two virtual machines', 'Hai máy ảo'], ['Two physical servers', 'Hai máy chủ vật lý'], ['Two folders and one process', 'Hai thư mục và một tiến trình']],
        ['A container brings its own files and libraries and shares the kernel, so it is small and starts at once. A second kernel would buy nothing here.', 'Container mang theo tệp và thư viện riêng, dùng chung kernel nên nhỏ và khởi động ngay. Thêm một kernel nữa ở đây chẳng được lợi gì.']],
      ['You sell computing time: strangers upload any program they like, and some of them attack their neighbours. Which wall do you put between customers?', 'Bạn bán thời gian máy: người lạ tải lên chương trình tuỳ ý, và có người tấn công hàng xóm. Đặt bức tường nào giữa các khách hàng?',
        [['A virtual machine for each customer', 'Mỗi khách hàng một máy ảo'], ['A user account for each customer', 'Mỗi khách hàng một tài khoản người dùng'], ['A container for each customer', 'Mỗi khách hàng một container'], ['A folder with a password for each customer', 'Mỗi khách hàng một thư mục có mật khẩu']],
        ['Accounts and containers share one kernel, so one hole in this large program opens everything. A VM leaves only the much smaller interface of the hypervisor.', 'Tài khoản và container đều dùng chung một kernel, nên chỉ một lỗ hổng trong chương trình đồ sộ này là mở toang mọi thứ. Máy ảo chỉ để lộ giao diện nhỏ hơn nhiều của hypervisor.']],
      ['A customer needs an old Windows program. Your server runs Linux. Which of these can run a real Windows beside your Linux services?', 'Khách hàng cần một chương trình Windows cũ. Máy chủ của bạn chạy Linux. Cách nào chạy được Windows thật bên cạnh các dịch vụ Linux?',
        [['A virtual machine', 'Máy ảo'], ['A container with a Windows image', 'Container dùng image Windows'], ['A second user account', 'Thêm một tài khoản người dùng'], ['A cgroup with more memory', 'cgroup được cấp nhiều bộ nhớ hơn']],
        ['Containers share the kernel of the host, and this one is Linux. Only a VM brings a kernel of its own.', 'Container dùng chung kernel của máy chủ, mà kernel này là Linux. Chỉ máy ảo mới mang theo kernel riêng.']],
      ['The OS gives the CPU to processes in turn. What does a hypervisor give it to?', 'Hệ điều hành lần lượt giao CPU cho các tiến trình. Hypervisor giao CPU cho cái gì?',
        [['To the virtual CPUs of its guests', 'Cho các CPU ảo của các guest'], ['To the containers of all guests', 'Cho container của mọi guest'], ['To the files of the virtual disks', 'Cho các tệp đĩa ảo'], ['To the customers, one per day', 'Cho khách hàng, mỗi ngày một người']],
        ['It is the same job one level up. Inside, the guest OS divides the time of its virtual CPU among its own processes, and it does not notice that it is waiting sometimes.', 'Vẫn là công việc đó, chỉ cao hơn một tầng. Bên trong, hệ điều hành guest chia thời gian CPU ảo cho tiến trình của nó mà không biết rằng đôi lúc chính mình đang phải chờ.']],
    ],
    goi: [['Ask two questions: do they trust each other? do they need another kernel?', 'Hỏi hai câu: chúng có tin nhau không? có cần kernel khác không?'], ['The same idea returns on each level: isolate, and share the hardware.', 'Ý tưởng lặp lại ở mỗi tầng: cô lập, và chia nhau phần cứng.']],
    loi: [['Using a VM for each small service of one team: a lot of memory for walls nobody needs.', 'Dùng máy ảo cho từng dịch vụ nhỏ của cùng một nhóm: tốn nhiều bộ nhớ cho bức tường không ai cần.'], ['Calling a container a small VM: it has no kernel.', 'Gọi container là máy ảo nhỏ: nó không có kernel.']], kn: ['container', 'virtual machine', 'isolation'],
  }),
  bang({
    ten: ['Count the kernels, then the victims', 'Đếm kernel, rồi đếm nạn nhân'], kho: 'EASY', phut: 10,
    mo: ['Every line runs apps on one physical server. Count only the operating-system kernels that serve the apps, not the hypervisor below. Then one of these kernels crashes.', 'Mỗi dòng chạy các ứng dụng trên một máy chủ vật lý. Chỉ đếm kernel của hệ điều hành đang phục vụ ứng dụng, không đếm hypervisor bên dưới. Sau đó một trong các kernel này bị sập.'],
    hoi: ['How many kernels serve the apps, and how many apps stop when one kernel crashes?', 'Bao nhiêu kernel phục vụ các ứng dụng, và bao nhiêu ứng dụng ngừng chạy khi một kernel sập?'], cot: [['m', 'set-up'], ['k', 'kernels'], ['s', 'apps that stop']],
    hang: CANH.map(([m, ks]) => ({ m, k: ks.length, s: ks[0] })), dien: ['k', 's'],
    giai: ['Containers do not add kernels: line two is as fragile as line one. VMs do, and each kernel is a border that a crash or a break-in does not cross easily. Lines four and five are the usual mixture of the cloud.', 'Container không thêm kernel: dòng hai mong manh y như dòng một. Máy ảo thì có thêm, và mỗi kernel là một ranh giới mà cú sập hay vụ đột nhập khó vượt qua. Dòng bốn và năm là kiểu pha trộn thường gặp trên đám mây.'],
    goi: [['One VM, one kernel.', 'Một máy ảo, một kernel.'], ['Who shares the kernel that crashed?', 'Ai dùng chung kernel vừa sập?']],
    loi: [['Counting a kernel for each container.', 'Tính mỗi container một kernel.'], ['Counting all apps of the server when only one VM is affected.', 'Tính mọi ứng dụng của máy chủ trong khi chỉ một máy ảo bị ảnh hưởng.']], kn: ['shared kernel', 'blast radius'],
  }),
  ham({
    ten: ['What do the walls cost? Three plans for one server', 'Bức tường tốn bao nhiêu? Ba phương án cho một máy chủ'], kho: 'MEDIUM', phut: 20,
    mo: [`<p>${c('apps')} is a list of ${c('{ name, tenant, mem }')}: the name of the app, its customer, and its memory in MiB. Every kernel that runs needs ${c('kernelMiB')} of its own. Write ${c('plans(apps, kernelMiB)')} and return the memory of three plans, together with the plan to choose:</p><ul><li>${c('containers')}: all apps in containers on one kernel;</li><li>${c('vmPerTenant')}: one VM for each customer, his apps in containers inside;</li><li>${c('vmPerApp')}: one VM for each app;</li><li>${c('choose')}: the name of the cheapest plan in which two different customers never share a kernel. If all apps belong to one customer, that is ${c('"containers"')}. If two plans cost the same, choose the one that comes first in the list above.</li></ul><p>There is at least one app, and ${c('kernelMiB')} is greater than 0. The memory of the hypervisor itself is ignored.</p>`,
      `<p>${c('apps')} là danh sách ${c('{ name, tenant, mem }')}: tên ứng dụng, khách hàng của nó, và bộ nhớ tính bằng MiB. Mỗi kernel đang chạy cần thêm ${c('kernelMiB')} cho riêng nó. Viết ${c('plans(apps, kernelMiB)')}, trả bộ nhớ của ba phương án và phương án nên chọn:</p><ul><li>${c('containers')}: mọi ứng dụng nằm trong container trên một kernel;</li><li>${c('vmPerTenant')}: mỗi khách hàng một máy ảo, ứng dụng của họ là các container bên trong;</li><li>${c('vmPerApp')}: mỗi ứng dụng một máy ảo;</li><li>${c('choose')}: tên phương án rẻ nhất mà hai khách hàng khác nhau không bao giờ dùng chung kernel. Nếu mọi ứng dụng thuộc một khách hàng thì đó là ${c('"containers"')}. Hai phương án bằng giá thì chọn phương án đứng trước trong danh sách trên.</li></ul><p>Luôn có ít nhất một ứng dụng, và ${c('kernelMiB')} lớn hơn 0. Bỏ qua bộ nhớ của chính hypervisor.</p>`],
    dau: `function plans(apps, kernelMiB) {
  const mem = apps.reduce((sum, a) => sum + a.mem, 0);
  // TODO: count the kernels of each plan, then choose
  return { containers: mem, vmPerTenant: mem, vmPerApp: mem, choose: 'containers' };
}
`,
    giai: `function plans(apps, kernelMiB) {
  const mem = apps.reduce((sum, a) => sum + a.mem, 0);
  const tenants = new Set(apps.map((a) => a.tenant)).size;
  return {
    containers: mem + kernelMiB,
    vmPerTenant: mem + tenants * kernelMiB,
    vmPerApp: mem + apps.length * kernelMiB,
    choose: tenants === 1 ? 'containers' : 'vmPerTenant',   // never dearer than one VM per app
  };
}
`,
    ca: [["plans([{ name: 'shop', tenant: 'ann', mem: 200 }, { name: 'blog', tenant: 'ann', mem: 100 }, { name: 'api', tenant: 'bo', mem: 300 }], 400)", ['Two customers, three apps', 'Hai khách hàng, ba ứng dụng']], ["plans([{ name: 'web', tenant: 'ann', mem: 200 }, { name: 'worker', tenant: 'ann', mem: 100 }], 400)", ['Everything belongs to one customer', 'Mọi thứ thuộc một khách hàng']], ["plans([{ name: 'x', tenant: 'ann', mem: 50 }, { name: 'x', tenant: 'bo', mem: 50 }], 10)", ['Two apps with the same name', 'Hai ứng dụng trùng tên']], ["plans([{ name: 'solo', tenant: 'cy', mem: 64 }], 128)"], ["plans([1, 2, 3, 4, 5, 6].map((n) => ({ name: 'a' + n, tenant: 't' + (n % 3), mem: n * 10 })), 100)"]], an: 2,
    sai: [['đếm tên ứng dụng thay vì khách hàng', 'a.tenant)', 'a.name)'], ['quên kernel của phương án container', 'containers: mem + kernelMiB', 'containers: mem'], ['luôn chọn rẻ nhất', "tenants === 1 ? 'containers' : 'vmPerTenant'", "'containers'"], ['luôn chọn mỗi khách một máy', "tenants === 1 ? 'containers' : 'vmPerTenant'", "'vmPerTenant'"], ['chọn theo số ứng dụng', 'tenants === 1 ?', 'apps.length === 1 ?']],
    dung: [['cộng dần và chọn bằng so sánh', null, `function plans(apps, kernelMiB) {
  const seen = {};
  let mem = 0, t = 0;
  for (const { tenant, mem: m } of apps) { mem += m; if (!seen[tenant]) { seen[tenant] = true; t++; } }
  const cost = (kernels) => mem + kernels * kernelMiB;
  const result = { containers: cost(1), vmPerApp: cost(apps.length), vmPerTenant: cost(t) };
  result.choose = Object.keys(seen).length > 1 ? (result.vmPerTenant <= result.vmPerApp ? 'vmPerTenant' : 'vmPerApp') : 'containers';
  return result;
}`]],
    goi: [['The memory of the apps is the same in all plans. Only the number of kernels differs.', 'Bộ nhớ của các ứng dụng như nhau ở mọi phương án. Chỉ số kernel khác nhau.'], ['How many different customers are in the list?', 'Trong danh sách có bao nhiêu khách hàng khác nhau?']],
    loi: [['Choosing the cheapest plan without asking who the neighbours are.', 'Chọn phương án rẻ nhất mà không hỏi hàng xóm là ai.'], ['Giving the containers no kernel at all: they use the one of the server.', 'Cho rằng container không cần kernel nào: chúng dùng kernel của máy chủ.']],
    gt: ['Security decides how many kernels you need, and memory shows what it costs. Many clouds do exactly this: containers inside, a VM as the wall around each customer.', 'An toàn quyết định cần bao nhiêu kernel, còn bộ nhớ cho thấy cái giá phải trả. Nhiều đám mây làm đúng như vậy: bên trong là container, còn máy ảo là bức tường quanh mỗi khách hàng.'], kn: ['isolation cost', 'multi-tenancy'],
  }),
]);
