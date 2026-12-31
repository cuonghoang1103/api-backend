import { bai, p, h, soDo, loi, link, chay, mau, bang } from './_chung.mjs';

const cu = link('kubernetes', 'k8s-0-2-kien-truc', 'cluster architecture', 'kiến trúc cụm');
const quanTri = link('kubernetes-admin-cka', 'cka-2-2-kubeadm-init', 'built one with kubeadm', 'tự dựng bằng kubeadm');

export const eksDungCum = bai({
  lead: ['LabFlow moved ten services to Amazon EKS in one quarter, and three surprises arrived with them. On a busy Monday new Pods sat in Pending although the nodes had plenty of CPU. The bill doubled because the nodes ran all night for nobody. Then a security review found the cluster’s API reachable from any address on the Internet. All three were decided on the day the cluster was created. In this lesson you’ll make those decisions on purpose: how many addresses the cluster gets, what kind of machines run the Pods, and who can reach its front door.',
    'LabFlow chuyển mười dịch vụ lên Amazon EKS trong một quý, và ba bất ngờ đi theo. Một sáng thứ hai đông khách, Pod mới cứ nằm ở trạng thái Pending dù node còn thừa CPU. Hoá đơn tăng gấp đôi vì node chạy suốt đêm chẳng phục vụ ai. Rồi một buổi soát bảo mật phát hiện API của cụm mở ra cho cả Internet. Cả ba chuyện đều được định đoạt từ ngày dựng cụm. Bài này giúp bạn chủ động quyết ba thứ đó: cụm có bao nhiêu địa chỉ, Pod chạy trên loại máy nào, và ai được bước tới cửa trước của cụm.'],
  noiDung: [
    h('What AWS runs, and what it leaves to you', 'AWS lo phần nào, phần nào của bạn'),
    [`<p>You’ve met ${cu[0]} before, and perhaps ${quanTri[0]}. We won’t repeat Pods and Deployments here. What changes on EKS is who gets paged. AWS runs the control plane, which means the API server, the scheduler and the etcd database, spread over several Availability Zones. You run the data plane: the nodes, the network they sit in and everything deployed on them.</p>`,
      `<p>Bạn đã gặp ${cu[1]}, có khi còn ${quanTri[1]}. Bài này không dạy lại Pod với Deployment. Lên EKS, thứ thay đổi là ai bị gọi dậy lúc nửa đêm. AWS vận hành control plane, tức API server, bộ lập lịch và cơ sở dữ liệu etcd, trải trên nhiều Availability Zone. Bạn lo data plane: các node, mạng của chúng và mọi thứ triển khai lên đó.</p>`],
    p('Picture an apartment block. The management company keeps the lifts, the water pumps and the reception running. You furnish your flat and lock your own door. The fee for reception is fixed: 0.10 USD per cluster per hour, about 73 USD a month, before a single node starts. That number matters when someone proposes one cluster per developer.',
      'Bạn hình dung một toà chung cư. Ban quản lý giữ cho thang máy, máy bơm và quầy lễ tân chạy. Còn sắm đồ trong nhà và khoá cửa là việc của bạn. Phí lễ tân cố định: 0,10 USD mỗi cụm mỗi giờ, khoảng 73 USD một tháng, tính cả khi chưa có node nào. Con số này rất đáng nhớ khi có người đề xuất mỗi lập trình viên một cụm.'),
    soDo('U[kubectl and CI] -->|allowed addresses only| A[Control plane, run by AWS]\n  A --> N[Managed node group: CoreDNS, Karpenter]\n  A --> K[Nodes launched by Karpenter: LabFlow API]\n  A --> F[Fargate: small isolated jobs]\n  N --> S[Private subnets: every Pod takes a VPC address]\n  K --> S\n  F --> S',
      'U[kubectl và CI] -->|chỉ địa chỉ được phép| A[Control plane do AWS vận hành]\n  A --> N[Managed node group: CoreDNS, Karpenter]\n  A --> K[Node do Karpenter mở: API LabFlow]\n  A --> F[Fargate: việc nhỏ cần tách biệt]\n  N --> S[Subnet riêng: mỗi Pod một địa chỉ VPC]\n  K --> S\n  F --> S'),
    h('Pods waiting for an address, not for CPU', 'Pod chờ địa chỉ, không phải chờ CPU'),
    p('The cluster network plugin on EKS is the Amazon VPC CNI. It gives every Pod a real address from your subnet. That’s convenient, because a Pod can talk to an RDS database like any other machine in the VPC. It also means Pods and nodes eat from the same plate.',
      'Phần mềm mạng của cụm trên EKS là Amazon VPC CNI. Nó cấp cho mỗi Pod một địa chỉ thật lấy từ subnet của bạn. Cách này tiện, vì Pod nói chuyện với cơ sở dữ liệu RDS y như một máy bình thường trong VPC. Đổi lại, Pod và node ăn chung một mâm địa chỉ.'),
    p('Two limits apply, and people mix them up. The first belongs to the node. A <code>t3.medium</code> can hold 3 network interfaces with 6 addresses each. The formula is interfaces × (addresses − 1) + 2, so 3 × 5 + 2 = 17 Pods. The second belongs to the subnet. A <code>/24</code> has 256 addresses, AWS keeps 5, and 251 remain. The plugin also holds spare addresses warm so that new Pods start quickly, which means a half-empty node already occupies more than you’d guess.',
      'Có hai giới hạn mà nhiều người lẫn với nhau. Giới hạn thứ nhất thuộc về node. Một máy <code>t3.medium</code> gắn được 3 card mạng, mỗi card 6 địa chỉ. Công thức là số card × (số địa chỉ − 1) + 2, tức 3 × 5 + 2 = 17 Pod. Giới hạn thứ hai thuộc về subnet. Dải <code>/24</code> có 256 địa chỉ, AWS giữ 5, còn 251. Phần mềm mạng còn giữ sẵn một ít địa chỉ “ấm” để Pod mới khởi động nhanh, nên một node mới chạy nửa công suất đã chiếm nhiều hơn bạn tưởng.'),
    p('So on that Monday, <code>kubectl describe pod</code> showed a message about failing to assign an IP address. Adding nodes made it worse, since each new node took addresses for itself. There are four ways out:',
      'Vì vậy sáng thứ hai đó, <code>kubectl describe pod</code> báo không gán được địa chỉ IP. Thêm node chỉ làm tình hình tệ hơn, vì node mới cũng xin địa chỉ cho chính nó. Có bốn lối ra:'),
    bang([['Way out', 'Lối ra'], ['What it gives you', 'Được gì'], ['Watch for', 'Để ý']],
      [['Larger private subnets, /19 or /20', 'Subnet riêng rộng hơn, /19 hoặc /20'], ['The simplest fix. eksctl creates /19 subnets by default', 'Cách đơn giản nhất. eksctl mặc định tạo subnet /19'], ['An existing subnet can’t be resized. You add new ones', 'Subnet đã tạo thì không nới được, phải thêm cái mới']],
      [['Extra subnets in 100.64.0.0/10 for Pods', 'Subnet phụ dải 100.64.0.0/10 dành cho Pod'], ['Pods stop competing with servers for company addresses', 'Pod thôi tranh địa chỉ nội bộ với máy chủ'], ['More routing to understand and document', 'Thêm phần định tuyến phải hiểu và ghi lại']],
      [['IPv6 cluster', 'Cụm IPv6'], ['Address shortage disappears. AWS recommends it when it fits', 'Hết chuyện thiếu địa chỉ. AWS khuyên dùng khi hợp'], ['Chosen at creation, can’t be switched later', 'Chọn lúc tạo cụm, về sau không đổi được']],
      [['Prefix delegation', 'Prefix delegation'], ['More Pods per node, by handing out blocks of 16', 'Nhiều Pod hơn trên mỗi node, nhờ cấp theo khối 16 địa chỉ'], ['The subnet doesn’t get any bigger', 'Subnet không rộng thêm chút nào']]),
    loi('A team runs out of subnet addresses and turns on prefix delegation because the documentation says it raises Pod density. The node limit goes up, but each node now reserves whole blocks of 16, and a crowded subnet may have no unbroken block left. New Pods stay Pending. Prefix delegation cures “too few Pods per node”. A full subnet needs more addresses.',
      'Một đội hết địa chỉ trong subnet nên bật prefix delegation, vì tài liệu nói nó tăng mật độ Pod. Giới hạn của node tăng thật, nhưng giờ mỗi node giữ chỗ nguyên khối 16 địa chỉ, mà subnet đã chật thì có khi không còn khối nào liền mạch. Pod mới vẫn Pending. Prefix delegation chữa bệnh “mỗi node được ít Pod quá”. Subnet đầy thì phải có thêm địa chỉ.'),
    h('Where should LabFlow’s Pods live?', 'Pod của LabFlow nên ở đâu?'),
    p('A <strong>managed node group</strong> is a set of EC2 machines that AWS creates, joins to the cluster and replaces for you on request. You choose the size, and you pay for the machines whether they’re busy or not. <strong>Fargate</strong> gives each Pod its own small isolated machine, with no node to patch. <strong>Karpenter</strong> watches for Pods that can’t be scheduled, launches a machine that suits them, and removes it when it’s no longer needed. It works like calling a taxi of the right size instead of keeping a coach in the car park.',
      '<strong>Managed node group</strong> là một nhóm máy EC2 do AWS tạo, đưa vào cụm và thay mới khi bạn yêu cầu. Bạn chọn cỡ máy và trả tiền dù máy bận hay rảnh. <strong>Fargate</strong> cho mỗi Pod một chiếc máy nhỏ tách biệt, không có node nào để vá. <strong>Karpenter</strong> canh những Pod chưa có chỗ chạy, mở một máy vừa vặn cho chúng, rồi dọn máy khi hết việc. Nó giống gọi một chiếc xe đúng cỡ thay vì nuôi sẵn xe khách trong bãi.'),
    p('Fargate on EKS has sharp edges. It can’t run DaemonSets, privileged containers, GPUs or EBS volumes, and it lives only in private subnets. If your logging agent is a DaemonSet, it won’t see those Pods, so logs take a different route. Karpenter has one too: something must run it. That’s why the usual design keeps a small managed node group of two machines for CoreDNS and Karpenter, and lets Karpenter provide the rest.',
      'Fargate trên EKS có vài góc cạnh. Nó không chạy DaemonSet, container đặc quyền, GPU hay ổ EBS, và chỉ nằm trong subnet riêng. Nếu phần mềm gom log của bạn là DaemonSet, nó sẽ không thấy những Pod này, log phải đi đường khác. Karpenter cũng có một điểm phải lo: phải có chỗ nào đó để chạy chính nó. Vì vậy cách bố trí quen thuộc là giữ một managed node group nhỏ hai máy cho CoreDNS và Karpenter, phần còn lại để Karpenter lo.'),
    p('Since then AWS has added a fourth choice. <strong>EKS Auto Mode</strong> runs Karpenter, the load balancer controller, DNS and the disk driver for you, on locked-down nodes that nobody can log in to and that live at most 21 days. You pay a fee per machine on top of the EC2 price. For a two-person team that’s often money well spent. A team that needs its own node image, or wants to SSH in while debugging, will feel the walls.',
      'Sau này AWS thêm một lựa chọn thứ tư. <strong>EKS Auto Mode</strong> chạy giùm bạn Karpenter, bộ điều khiển cân bằng tải, DNS và trình điều khiển ổ đĩa, trên những node khoá kín không ai đăng nhập được và sống tối đa 21 ngày. Bạn trả thêm phí theo từng máy, cộng vào giá EC2. Với đội hai người, khoản này thường đáng tiền. Đội nào cần ảnh node riêng hoặc quen SSH vào gỡ lỗi thì sẽ thấy vướng.'),
    h('Read the cluster file before you create anything', 'Đọc tệp dựng cụm trước khi tạo'),
    p('The file below is for <code>eksctl</code>, a command-line tool that turns one YAML file into a cluster. Terraform does the same job and is the better home if your VPC already lives there. Either way the definition belongs in Git. We’re reading it only, because creating this cluster starts the control-plane fee, two machines and a NAT gateway at once.',
      'Tệp dưới đây dành cho <code>eksctl</code>, công cụ dòng lệnh biến một tệp YAML thành cụm. Terraform làm được việc tương tự, và hợp hơn nếu VPC của bạn đã nằm trong đó. Dùng cái nào thì bản khai cũng phải ở trong Git. Ta chỉ đọc hiểu, chưa chạy, vì tạo cụm này là phí control plane, hai máy và một NAT gateway cùng bắt đầu tính tiền.'),
    mau('yaml', `apiVersion: eksctl.io/v1alpha5
kind: ClusterConfig
metadata:
  name: labflow-staging
  region: ap-southeast-1
  version: "1.36"
accessConfig:
  authenticationMode: API
vpc:
  cidr: 10.40.0.0/16
  clusterEndpoints:
    privateAccess: true
    publicAccess: true
  publicAccessCIDRs: ["203.0.113.10/32"]
managedNodeGroups:
  - name: system
    instanceType: m5.large
    desiredCapacity: 2
    privateNetworking: true
    disablePodIMDS: true`),
    p('The version is quoted so YAML doesn’t treat it as a number. <code>authenticationMode: API</code> chooses the modern way to let people in, which is the next lesson. The <code>/16</code> range leaves room for wide subnets. Next comes the front door. By default the API endpoint is public, so the file turns on the private path for nodes and limits the public one to the office address.',
      'Phiên bản đặt trong ngoặc kép để YAML không hiểu thành số thập phân. <code>authenticationMode: API</code> chọn cách cấp quyền vào cụm kiểu mới, chuyện của bài sau. Dải <code>/16</code> chừa chỗ cho các subnet rộng. Kế đến là cửa trước. Mặc định endpoint của API là công khai, nên tệp này bật đường riêng cho node và giới hạn đường công khai còn đúng địa chỉ văn phòng.'),
    p('The last line keeps Pods away from the machine’s own credentials. Every EC2 instance offers temporary keys at a metadata address. A hijacked Pod that can reach that address becomes the node. The option requires IMDSv2 and a hop limit of 1, which stops ordinary Pods from getting there, though a Pod using the host’s network still can.',
      'Dòng cuối giữ cho Pod không chạm được vào danh tính của chính cái máy. Máy EC2 nào cũng phát khoá tạm ở một địa chỉ siêu dữ liệu. Pod bị chiếm quyền mà gọi tới được địa chỉ đó thì coi như thành node luôn. Tuỳ chọn này bắt buộc IMDSv2 với giới hạn một bước nhảy, chặn được các Pod thường, còn Pod dùng mạng của máy chủ thì vẫn tới được.'),
    p('These lines come from real losses. In 2018 attackers found a Kubernetes console at Tesla that had no password and used the cluster to mine cryptocurrency. In 2019 the Capital One attacker used a web flaw to reach the metadata address and took credentials for an overly generous role. One case was an open door. The other was a key left where a visitor could pick it up.',
      'Những dòng này đổi bằng thiệt hại thật. Năm 2018, kẻ tấn công tìm thấy một bảng điều khiển Kubernetes của Tesla không đặt mật khẩu và dùng cụm để đào tiền ảo. Năm 2019, kẻ tấn công Capital One lợi dụng lỗi web để gọi tới địa chỉ siêu dữ liệu, lấy được khoá của một role quá rộng quyền. Một vụ là cửa mở toang. Vụ kia là chìa khoá để ngay chỗ khách với tới.'),
    loi('An engineer removes the public endpoint completely because private sounds safest. The CI runner lives outside the VPC, so every deployment now times out, and so does kubectl from home. The team reopens it to the whole world to get a release out. Decide how CI and people will connect first, then close the door.',
      'Một kỹ sư tắt hẳn endpoint công khai vì nghĩ “riêng tư” là an toàn nhất. Máy chạy CI nằm ngoài VPC, thế là lần triển khai nào cũng hết giờ chờ, gõ kubectl ở nhà cũng vậy. Để kịp phát hành, cả đội mở lại cho toàn thế giới. Bạn hãy chốt trước đường vào của CI và của người, rồi mới đóng cửa.'),
  ],
  may: true, phut: 30,
  viec: [
    ['By hand, work out the usable addresses in a <code>/24</code> and a <code>/20</code>, and the Pod limit of an <code>m5.large</code> (3 interfaces, 10 addresses each).', 'Tính tay số địa chỉ dùng được của dải <code>/24</code> và <code>/20</code>, rồi số Pod tối đa của <code>m5.large</code> (3 card mạng, mỗi card 10 địa chỉ).'],
    ['LabFlow runs 240 Pods and needs 300 for a few minutes during a rolling update. Run the script and find which plan fails.', 'LabFlow chạy 240 Pod, lúc cập nhật cuốn chiếu cần tới 300 trong vài phút. Chạy script và tìm phương án nào không đủ chỗ.'],
    ['Choose a home for CoreDNS, the booking API that gets busy at 8 a.m., and a nightly report that needs an EBS volume. Write one sentence of reasoning for each.', 'Chọn chỗ chạy cho CoreDNS, cho API đặt phòng đông khách lúc 8 giờ sáng, và cho báo cáo đêm cần một ổ EBS. Mỗi lựa chọn viết một câu lý do.'],
  ],
  giai: [
    chay(`const nodeTypes = {
  "t3.medium": { enis: 3, ips: 6 },
  "m5.large": { enis: 3, ips: 10 },
};
const usable = (prefix) => 2 ** (32 - prefix) - 5;
const maxPods = ({ enis, ips }) => enis * (ips - 1) + 2;

function plan(pods, type, prefix) {
  const t = nodeTypes[type];
  const podsPerNode = t.enis * (t.ips - 1);
  const nodes = Math.ceil(pods / podsPerNode);
  const need = nodes * t.enis * t.ips;
  const free = usable(prefix) - need;
  const verdict = free >= 0 ? "fits, " + free + " left" : "SHORT by " + -free;
  console.log(\`/\${prefix} \${type}: \${pods} pods, \${nodes} nodes, \${need} IPs -> \${verdict}\`);
}
for (const [name, t] of Object.entries(nodeTypes)) console.log(name, "max pods", maxPods(t));
console.log("/24 usable", usable(24), "| /20 usable", usable(20));
plan(120, "t3.medium", 24);
plan(240, "t3.medium", 24);
plan(300, "t3.medium", 24);
plan(300, "t3.medium", 20);

const prefixes = (pods) => Math.ceil(pods / 16);
const groups = [110, 110, 20];
const used = groups.reduce((sum, pods) => sum + 1 + prefixes(pods) * 16, 0);
console.log("prefix mode, 240 pods on 3 nodes:", used, "IPs of", usable(24));`, `t3.medium max pods 17
m5.large max pods 29
/24 usable 251 | /20 usable 4091
/24 t3.medium: 120 pods, 8 nodes, 144 IPs -> fits, 107 left
/24 t3.medium: 240 pods, 16 nodes, 288 IPs -> SHORT by 37
/24 t3.medium: 300 pods, 20 nodes, 360 IPs -> SHORT by 109
/20 t3.medium: 300 pods, 20 nodes, 360 IPs -> fits, 3731 left
prefix mode, 240 pods on 3 nodes: 259 IPs of 251`),
    p('The script assumes each node ends up with all its interfaces filled. LabFlow fits in a <code>/24</code> at 120 Pods, which is why nobody noticed the problem in the first month. At 240 it’s short, and a rolling update makes it worse because old and new Pods exist together. The last line shows prefix delegation needing even more of the subnet.',
      'Script giả định node nào cũng dùng hết các card mạng. Ở mức 120 Pod, LabFlow vừa trong dải <code>/24</code>, nên tháng đầu không ai thấy có vấn đề. Lên 240 là thiếu, và cập nhật cuốn chiếu làm thiếu thêm vì Pod cũ với Pod mới cùng tồn tại. Dòng cuối cho thấy prefix delegation còn ngốn subnet nhiều hơn.'),
    p('CoreDNS goes on the small managed node group, since the rest of the cluster depends on it and it shouldn’t move often. The booking API suits Karpenter, which adds machines for the morning rush and removes them later. The report looks like a Fargate job until you see the EBS volume, which Fargate can’t mount. Use Karpenter with Spot machines if the report can restart, or change it to write to S3.',
      'CoreDNS nằm ở managed node group nhỏ, vì cả cụm dựa vào nó và nó không nên bị dời chỗ thường xuyên. API đặt phòng hợp với Karpenter, thêm máy cho giờ cao điểm buổi sáng rồi dọn sau đó. Báo cáo đêm trông rất hợp Fargate cho tới khi bạn để ý ổ EBS, thứ Fargate không gắn được. Dùng Karpenter với máy Spot nếu báo cáo chạy lại được, hoặc sửa để nó ghi ra S3.'),
  ],
  tuKiem: [
    [['A Pod is Pending with an IP assignment error, and nodes are at 30% CPU. Will adding nodes help?', 'Pod Pending vì lỗi gán IP, node mới dùng 30% CPU. Thêm node có giúp không?'], ['Only if the node’s own Pod limit was reached and the subnet still has room. If the subnet is full, each new node takes more addresses and makes it worse. Check the free address count of the subnet first.', 'Chỉ giúp khi node chạm giới hạn Pod của chính nó và subnet vẫn còn chỗ. Subnet đã đầy thì mỗi node mới lại lấy thêm địa chỉ, càng thiếu. Xem số địa chỉ còn trống của subnet trước đã.']],
    [['Why keep a managed node group when Karpenter can create machines?', 'Karpenter tạo được máy rồi, sao còn giữ managed node group?'], ['Karpenter is itself a Pod and needs a machine that it doesn’t manage. A small fixed group also gives CoreDNS a steady home. Auto Mode removes this need, because AWS runs those parts outside your nodes.', 'Bản thân Karpenter cũng là Pod, nó cần một chiếc máy không do nó quản. Một nhóm cố định nhỏ còn cho CoreDNS chỗ ở ổn định. Auto Mode bỏ được việc này, vì AWS chạy các phần đó bên ngoài node của bạn.']],
    [['What does a hop limit of 1 on IMDSv2 do, and what does it miss?', 'Giới hạn một bước nhảy của IMDSv2 làm được gì và bỏ sót gì?'], ['The metadata reply can’t cross the extra network hop to a normal Pod, so the Pod can’t borrow the node’s role. Pods with hostNetwork share the node’s network and are not stopped. Restrict who may use hostNetwork as well.', 'Gói trả lời siêu dữ liệu không đi qua nổi bước nhảy thêm để tới Pod thường, nên Pod không mượn được role của node. Pod bật hostNetwork dùng chung mạng với node nên không bị chặn. Vì vậy phải hạn chế cả quyền dùng hostNetwork.']],
    [['When would you pick Auto Mode over running Karpenter yourself?', 'Khi nào chọn Auto Mode thay vì tự chạy Karpenter?'], ['When the team is small and has no special node needs, because it removes several controllers from your upgrade list. You pay a per-machine fee and can’t log in to nodes. If you need custom images or full control of versions, run Karpenter yourself.', 'Khi đội nhỏ và không có yêu cầu riêng về node, vì nó bớt cho bạn mấy bộ điều khiển phải nâng cấp. Bạn trả thêm phí theo máy và không đăng nhập được vào node. Nếu cần ảnh riêng hoặc tự quyết phiên bản thì tự chạy Karpenter.']],
  ],
  phongVan: [
    [['How would you size the network for a new EKS cluster?', 'Em tính mạng cho một cụm EKS mới thế nào?'], ['“I start from the peak number of Pods, including the extra ones during a rolling update, because the VPC CNI gives each Pod a real address. Then I add what the nodes take and leave room to grow. I usually end up at /19 or /20 private subnets. If the company range is tight, I look at a separate range for Pods or IPv6, and I decide that before creating the cluster.”', '“Em bắt đầu từ số Pod lúc cao nhất, tính cả phần dư khi cập nhật cuốn chiếu, vì VPC CNI cấp cho mỗi Pod một địa chỉ thật. Rồi em cộng phần node chiếm và chừa chỗ để lớn. Thường ra subnet riêng cỡ /19 hoặc /20. Nếu dải địa chỉ công ty chật, em xem dải riêng cho Pod hoặc IPv6, và chốt trước khi tạo cụm.”']],
    [['Node groups, Fargate or Karpenter?', 'Node group, Fargate hay Karpenter?'], ['“It depends on the workload. I keep a small managed group for system Pods and use Karpenter for applications whose load moves, so we don’t pay for idle nodes at night. Fargate is good for small isolated jobs, but I check for DaemonSets, GPUs and EBS first. If the team has nobody to look after this, I’d put Auto Mode on the table and compare its fee with our time.”', '“Tuỳ tải ạ. Em giữ một managed node group nhỏ cho Pod hệ thống và dùng Karpenter cho ứng dụng có tải lên xuống, để ban đêm không trả tiền node rảnh. Fargate hợp việc nhỏ cần tách biệt, nhưng em kiểm trước xem có cần DaemonSet, GPU hay EBS không. Nếu đội không có ai trông phần này, em đưa Auto Mode ra so, đặt phí của nó cạnh thời gian của cả đội.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-10-2-eks-quyen', 'Lesson 10.2: who may enter the cluster, and how a Pod calls AWS without a stored key.', 'Bài 10.2: ai được vào cụm, và Pod gọi AWS thế nào khi không có khoá cất sẵn.'),
  lien: [link('kubernetes', 'k8s-10-1-managed', 'Kubernetes · Managed clusters', 'Kubernetes · Cụm được quản lý'),
    link('kubernetes-admin-cka', 'cka-6-1-mo-hinh-mang', 'Kubernetes Admin · The network model', 'Quản trị Kubernetes · Mô hình mạng'),
    link('kubernetes-admin-cka', 'cka-8-4-co-gian-cum', 'Kubernetes Admin · Scaling the cluster', 'Quản trị Kubernetes · Co giãn cụm'),
    link('cloud-aws', 'aws-3-1-vpc-subnet', 'Cloud AWS · VPC and subnets', 'Cloud AWS · VPC và subnet')],
});
