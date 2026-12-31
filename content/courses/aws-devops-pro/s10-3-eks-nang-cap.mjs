import { bai, p, h, soDo, loi, link, chay, mau, bang } from './_chung.mjs';

export const eksNangCap = bai({
  lead: ['Finance asks why one LabFlow cluster costs six times more than its twin. Nothing is wrong with the traffic. The Kubernetes version on that cluster passed the end of its normal support a few weeks ago, and AWS now charges the higher rate every hour. Worse, if nobody acts, AWS will one day upgrade the control plane on its own schedule. Upgrades feel risky, so people postpone them until they really are. This lesson gives you a routine that’s dull on purpose: know the dates, check first, move one step at a time, and keep users out of it.',
    'Phòng tài chính hỏi vì sao một cụm của LabFlow tốn phí gấp sáu lần cụm anh em. Lưu lượng chẳng có gì lạ. Phiên bản Kubernetes trên cụm đó vừa hết hạn hỗ trợ thường mấy tuần trước, và AWS tính giá cao hơn cho từng giờ. Tệ hơn, nếu không ai làm gì, một ngày nào đó AWS sẽ tự nâng control plane theo lịch của họ. Nâng cấp nghe rủi ro nên người ta hoãn, hoãn mãi thành rủi ro thật. Bài này cho bạn một quy trình cố ý nhàm chán: biết ngày, kiểm trước, đi từng bước, và người dùng không hay biết gì.'],
  noiDung: [
    h('Read the calendar like a bill', 'Đọc lịch như đọc hoá đơn'),
    p('A Kubernetes version on EKS gets 14 months of standard support, then 12 months of extended support. During the first period a cluster costs 0.10 USD an hour. In the second it’s 0.60. Over a month of 730 hours the difference is 365 USD per cluster, for the same machines and the same traffic. The table was checked on 31 December 2026, so look at the official page again before you plan anything.',
      'Mỗi phiên bản Kubernetes trên EKS có 14 tháng hỗ trợ thường, rồi 12 tháng hỗ trợ mở rộng. Giai đoạn đầu cụm tốn 0,10 USD một giờ. Giai đoạn sau là 0,60. Tính một tháng 730 giờ, chênh lệch là 365 USD mỗi cụm, vẫn chừng ấy máy, vẫn chừng ấy khách. Bảng dưới kiểm ngày 31/12/2026, bạn mở lại trang chính thức trước khi lên kế hoạch.'),
    bang([['Version', 'Phiên bản'], ['Standard support ends', 'Hết hỗ trợ thường'], ['Extended support ends', 'Hết hỗ trợ mở rộng']],
      ['1.32', ['23 Mar 2026 (passed)', '23/03/2026 (đã qua)'], ['23 Mar 2027', '23/03/2027']],
      ['1.34', ['2 Dec 2026 (passed)', '02/12/2026 (đã qua)'], ['2 Dec 2027', '02/12/2027']],
      ['1.35', ['27 Mar 2027', '27/03/2027'], ['27 Mar 2028', '27/03/2028']],
      ['1.36', ['2 Aug 2027', '02/08/2027'], ['2 Aug 2028', '02/08/2028']],
      ['1.37', ['1 Dec 2027', '01/12/2027'], ['1 Dec 2028', '01/12/2028']]),
    p('What happens on the last day depends on a setting called the upgrade policy. With <code>STANDARD</code>, EKS upgrades the cluster at the end of standard support, so you never pay the higher rate but the date isn’t yours. With <code>EXTENDED</code>, you pay and get another year, and the forced upgrade comes at the end of that. Clusters made in the console start as STANDARD, while the CLI, the API and CloudFormation start as EXTENDED. Two clusters in one team can easily disagree. The automatic upgrade covers the control plane. In most setups your nodes and add-ons are still yours to move.',
      'Ngày cuối cùng xảy ra chuyện gì là do một cài đặt tên upgrade policy. Đặt <code>STANDARD</code> thì EKS tự nâng cụm khi hết hỗ trợ thường, bạn không bao giờ trả giá cao nhưng ngày nâng không phải do bạn chọn. Đặt <code>EXTENDED</code> thì bạn trả tiền để có thêm một năm, hết năm đó mới bị nâng bắt buộc. Cụm tạo bằng console mặc định là STANDARD, còn tạo bằng CLI, API hay CloudFormation lại là EXTENDED. Hai cụm cùng một đội rất dễ lệch nhau. Lần nâng tự động này lo control plane. Phần lớn trường hợp, node và add-on vẫn là việc của bạn.'),
    h('Look before you move', 'Soi trước khi bước'),
    p('Kubernetes removes old API versions. If a manifest in Git still uses one, the running application survives the upgrade, and the next deployment fails. <strong>Cluster insights</strong> in EKS scans for this. It watches the audit log over the last 30 days for calls to outdated APIs, and it checks add-on versions and how far behind the nodes are. Each finding is PASSING, WARNING, ERROR or UNKNOWN.',
      'Kubernetes có lúc gỡ bỏ phiên bản API cũ. Nếu một manifest trong Git còn dùng, ứng dụng đang chạy vẫn sống qua lần nâng, nhưng lần triển khai kế tiếp sẽ hỏng. <strong>Cluster insights</strong> của EKS soi giúp bạn chuyện này. Nó xem audit log 30 ngày gần nhất để tìm lời gọi tới API lỗi thời, kiểm phiên bản add-on và độ tụt lại của node. Mỗi mục có một trạng thái: PASSING, WARNING, ERROR hoặc UNKNOWN.'),
    p('Its blind spot is anything that didn’t run in those 30 days, such as a quarterly job. So also scan the files in Git with an open-source tool like <code>pluto</code> or <code>kubent</code>. Then read the release notes for your target. A real example from this year’s versions: from 1.35, the kubelet by default refuses to run on a node that still uses cgroup v1, which hits teams with old custom images. Amazon Linux 2 images for EKS stopped in November 2025, so nodes should already be on Amazon Linux 2023 or Bottlerocket.',
      'Điểm mù của nó là những thứ không chạy trong 30 ngày đó, ví dụ một job theo quý. Vì vậy bạn quét thêm các tệp trong Git bằng công cụ mã nguồn mở như <code>pluto</code> hay <code>kubent</code>. Sau đó đọc ghi chú phát hành của bản sắp lên. Một ví dụ thật trong các bản gần đây: từ 1.35, kubelet mặc định không chịu chạy trên node còn dùng cgroup v1, đội nào giữ ảnh máy tự dựng đời cũ là dính. Ảnh Amazon Linux 2 cho EKS cũng ngừng từ tháng 11/2025, nên node phải ở trên Amazon Linux 2023 hoặc Bottlerocket rồi.'),
    soDo('A[Read insights and release notes] --> B[Rehearse in staging]\n  B --> C[Control plane: one minor version]\n  C --> D[Nodes: replace group by group]\n  D --> E[Add-ons: VPC CNI, CoreDNS, kube-proxy]\n  E --> F{Healthy for a few days?}\n  F -->|yes| G[Next minor version]\n  F -->|no| R[Roll back within 7 days or fix forward]',
      'A[Đọc insights và ghi chú phát hành] --> B[Tập trước ở staging]\n  B --> C[Control plane: một bản phụ]\n  C --> D[Node: thay từng nhóm]\n  D --> E[Add-on: VPC CNI, CoreDNS, kube-proxy]\n  E --> F{Ổn định vài ngày?}\n  F -->|có| G[Bản phụ kế tiếp]\n  F -->|không| R[Lùi trong 7 ngày hoặc sửa tiến tới]'),
    h('One floor at a time', 'Lên từng tầng một'),
    p('The control plane climbs one minor version per upgrade. From 1.34 to 1.36 means visiting 1.35. AWS replaces the API servers behind the same address, and it needs up to five free addresses in the cluster’s subnets, which is one more reason to care about lesson 10.1. Once started, the step can’t be paused.',
      'Control plane mỗi lần chỉ lên một bản phụ. Từ 1.34 lên 1.36 là phải ghé qua 1.35. AWS thay các API server phía sau cùng một địa chỉ, và cần tới năm địa chỉ trống trong subnet của cụm, thêm một lý do để nhớ bài 10.1. Đã bắt đầu thì không tạm dừng được.'),
    p('Nodes may lag behind the control plane by up to three minor versions, and may never be ahead. That allowance is there so you can spread the work. It isn’t a reason to leave nodes behind for a year. For managed node groups the rule is stricter: bring them level with the control plane before the next control-plane step.',
      'Node được phép chậm hơn control plane tối đa ba bản phụ và không bao giờ được đi trước. Khoảng cho phép này để bạn chia nhỏ công việc, chứ không phải cớ để bỏ node lại cả năm. Với managed node group còn chặt hơn: phải đưa chúng lên ngang control plane rồi mới nâng control plane bước tiếp.'),
    p('You’ll meet two orders for add-ons. The EKS upgrade guide updates nodes first and then VPC CNI, CoreDNS and kube-proxy. The Best Practices guide speaks of reconciling add-ons soon after the control plane. Both agree on the part that protects you: before you start, check that your current add-on versions support the target. If one doesn’t, update it first. Add-ons don’t follow the cluster by themselves, and the VPC CNI should also move one minor version at a time.',
      'Về add-on, bạn sẽ gặp hai thứ tự khác nhau. Hướng dẫn nâng cấp EKS đổi node trước rồi mới tới VPC CNI, CoreDNS và kube-proxy. Tài liệu Best Practices lại nói chỉnh add-on ngay sau control plane. Cả hai giống nhau ở phần quan trọng: trước khi bắt đầu, kiểm xem bản add-on đang chạy có hỗ trợ bản sắp lên không. Cái nào không thì nâng trước. Add-on không tự đi theo cụm, và VPC CNI cũng nên lên từng bản phụ một.'),
    mau('bash', `# reading exercise, not run against a real account
aws eks list-insights --cluster-name labflow-staging
aws eks update-cluster-version --name labflow-staging --kubernetes-version 1.36
aws eks update-nodegroup-version --cluster-name labflow-staging --nodegroup-name system
aws eks update-addon --cluster-name labflow-staging --addon-name coredns \\
  --addon-version <VERSION_FOR_1_36> --resolve-conflicts PRESERVE`,
    `# đọc hiểu, chưa chạy trên tài khoản thật
aws eks list-insights --cluster-name labflow-staging
aws eks update-cluster-version --name labflow-staging --kubernetes-version 1.36
aws eks update-nodegroup-version --cluster-name labflow-staging --nodegroup-name system
aws eks update-addon --cluster-name labflow-staging --addon-name coredns \\
  --addon-version <BAN_CHO_1_36> --resolve-conflicts PRESERVE`),
    p('<code>PRESERVE</code> keeps settings you changed by hand, such as extra CoreDNS replicas. <code>OVERWRITE</code> replaces them with defaults, and <code>NONE</code> stops when it finds a conflict. The console’s quick path has erased more than one carefully tuned CoreDNS file.',
      '<code>PRESERVE</code> giữ lại những chỗ bạn đã chỉnh tay, ví dụ số bản CoreDNS. <code>OVERWRITE</code> thay bằng mặc định, còn <code>NONE</code> gặp xung đột thì dừng. Đã có không ít tệp CoreDNS chỉnh kỹ bị bay mất vì bấm nhanh trên console.'),
    h('Changing nodes while people are booking rooms', 'Thay node khi khách vẫn đang đặt phòng'),
    p('A managed node group brings up new machines, stops scheduling on an old one, moves its Pods away and removes it, then repeats. Users notice nothing if the application cooperates. Four settings make it cooperate. A <strong>PodDisruptionBudget</strong> says how many Pods must stay up. <strong>Topology spread</strong> keeps copies on different machines and zones. A <strong>readiness probe</strong> holds traffic until a new Pod can serve. And a short <strong>preStop</strong> pause lets the load balancer forget a Pod before it exits.',
      'Managed node group dựng máy mới, ngừng xếp việc lên một máy cũ, dời Pod đi rồi bỏ máy đó, cứ thế lặp lại. Người dùng không hay biết gì nếu ứng dụng chịu hợp tác. Bốn cài đặt làm cho nó hợp tác. <strong>PodDisruptionBudget</strong> quy định phải còn bao nhiêu Pod sống. <strong>Topology spread</strong> rải các bản sang máy và zone khác nhau. <strong>Readiness probe</strong> giữ lưu lượng lại tới khi Pod mới phục vụ được. Và một quãng nghỉ <strong>preStop</strong> ngắn để bộ cân bằng tải kịp quên Pod trước khi nó tắt.'),
    loi('To be extra safe, a team gives its single-copy invoice service a budget of <code>minAvailable: 1</code>. Now nobody is allowed to evict that one Pod. The node drain waits 15 minutes, the update fails with <code>PodEvictionFailure</code>, and someone reaches for the force option, which kills the Pod anyway. A budget only helps when there’s a spare. Run two copies, then ask for one.',
      'Muốn thật an toàn, một đội đặt <code>minAvailable: 1</code> cho dịch vụ hoá đơn chỉ có một bản. Thế là không ai được phép dời Pod duy nhất đó. Lượt dọn node chờ 15 phút, lần cập nhật hỏng với lỗi <code>PodEvictionFailure</code>, rồi có người bật chế độ ép buộc và Pod vẫn chết. Ngân sách gián đoạn chỉ có ích khi có bản dự phòng. Chạy hai bản, rồi mới yêu cầu giữ một.'),
    p('Three strategies cover most teams. In-place is the routine above, cheap and good enough most of the time. A blue/green node group creates a second group on the new version, moves Pods over and keeps the old one until you’re sure. A blue/green cluster builds a whole second cluster and shifts traffic with DNS. It costs double for a while, and it lets you skip several versions at once.',
      'Ba chiến lược đủ cho phần lớn các đội. Nâng tại chỗ là quy trình ở trên, rẻ và thường là đủ. Blue/green theo node group thì tạo nhóm thứ hai ở bản mới, dời Pod sang và giữ nhóm cũ tới khi yên tâm. Blue/green cả cụm thì dựng hẳn cụm thứ hai rồi chuyển lưu lượng bằng DNS. Nó tốn gấp đôi trong một thời gian, bù lại nhảy qua được nhiều bản một lúc.'),
    h('The seven-day safety rope', 'Sợi dây an toàn bảy ngày'),
    p('For years the answer to “can we go back?” was no. EKS now allows a control-plane rollback for seven days after an in-place upgrade, one version down only. Read the small print. You move managed nodes down before the control plane. Your data, your workloads and your add-ons don’t travel back in time. Fargate Pods aren’t supported. And if AWS did the forced upgrade at the end of extended support, there’s no return.',
      'Nhiều năm liền, câu trả lời cho “có lùi được không?” là không. Nay EKS cho lùi control plane trong bảy ngày sau khi nâng tại chỗ, và chỉ lùi một bản. Bạn đọc kỹ phần chữ nhỏ. Phải lùi managed node trước, control plane sau. Dữ liệu, ứng dụng và add-on không tự quay về quá khứ. Pod trên Fargate không được hỗ trợ. Còn nếu AWS đã nâng bắt buộc ở cuối kỳ hỗ trợ mở rộng thì hết đường lùi.'),
    p('Postponing has a security price as well. In 2018 CVE-2018-1002105, scored 9.8 out of 10, let a crafted request pass through the API server with its high privileges. In early 2024 CVE-2024-21626 in <code>runc</code> let a container reach the host’s files. The first fix arrives through the control plane and the second through the nodes. A cluster that upgrades only one half stays exposed on the other.',
      'Hoãn nâng cấp còn phải trả giá bằng an ninh. Năm 2018, CVE-2018-1002105 điểm 9,8 trên 10 cho một yêu cầu được dàn dựng đi xuyên qua API server bằng quyền cao của nó. Đầu năm 2024, CVE-2024-21626 trong <code>runc</code> cho container chạm tới tệp của máy chủ. Bản vá thứ nhất đến qua control plane, bản thứ hai đến qua node. Cụm chỉ nâng một nửa thì vẫn hở nửa kia.'),
  ],
  may: true, phut: 30,
  viec: [
    ['LabFlow has clusters on 1.36, 1.35, 1.34 and 1.32, and the target is 1.36. On paper, order them by urgency and list the steps for each.', 'LabFlow có bốn cụm ở 1.36, 1.35, 1.34 và 1.32, đích là 1.36. Trên giấy, xếp theo độ gấp và ghi các bước cho từng cụm.'],
    ['Run the script and compare. It also checks two disruption budgets and a node that lags behind.', 'Chạy script rồi đối chiếu. Script còn kiểm hai ngân sách gián đoạn và một node đang tụt lại.'],
    ['Write a one-page plan for the production cluster: checks before, order of work, what makes you stop, and how you go back.', 'Viết kế hoạch một trang cho cụm production: kiểm gì trước, thứ tự làm, điều gì khiến bạn dừng, và lùi bằng cách nào.'],
  ],
  giai: [
    chay(`const today = "2026-12-31";
const calendar = { // [end of standard support, end of extended support]
  "1.32": ["2026-03-23", "2027-03-23"], "1.33": ["2026-07-29", "2027-07-29"],
  "1.34": ["2026-12-02", "2027-12-02"], "1.35": ["2027-03-27", "2028-03-27"],
  "1.36": ["2027-08-02", "2028-08-02"], "1.37": ["2027-12-01", "2028-12-01"],
};
const target = "1.36";
const minor = (v) => Number(v.split(".")[1]);
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

function report(name, version) {
  const [standard, extended] = calendar[version];
  const late = today > standard;
  const extra = late ? (0.6 - 0.1) * 730 : 0;
  const path = [];
  for (let m = minor(version) + 1; m <= minor(target); m++) path.push("1." + m);
  console.log(\`\${name} \${version}: \${late ? "EXTENDED" : "standard"},\`,
    \`\${days(today, late ? extended : standard)} days left, extra $\${extra}/month,\`,
    \`steps: \${path.join(" -> ") || "none"}\`);
}
report("labflow-lab    ", "1.36");
report("labflow-staging", "1.35");
report("labflow-prod   ", "1.34");
report("labflow-report ", "1.32");

function drain(name, healthy, minAvailable) {
  const canEvict = healthy - minAvailable;
  console.log(\`\${name}: \${healthy} healthy, minAvailable \${minAvailable} -> \${canEvict > 0 ? "can evict " + canEvict : "BLOCKED"}\`);
}
drain("labflow-api    ", 4, 3);
drain("labflow-invoice", 1, 1);
const kubelet = "1.33";
for (const plane of ["1.36", "1.37"])
  console.log(\`control plane \${plane}, kubelet \${kubelet}:\`, minor(plane) - minor(kubelet) <= 3 ? "allowed" : "TOO OLD");`, `labflow-lab     1.36: standard, 214 days left, extra $0/month, steps: none
labflow-staging 1.35: standard, 86 days left, extra $0/month, steps: 1.36
labflow-prod    1.34: EXTENDED, 336 days left, extra $365/month, steps: 1.35 -> 1.36
labflow-report  1.32: EXTENDED, 82 days left, extra $365/month, steps: 1.33 -> 1.34 -> 1.35 -> 1.36
labflow-api    : 4 healthy, minAvailable 3 -> can evict 1
labflow-invoice: 1 healthy, minAvailable 1 -> BLOCKED
control plane 1.36, kubelet 1.33: allowed
control plane 1.37, kubelet 1.33: TOO OLD`),
    p('Money points at production and the report cluster equally. The calendar points at the report cluster, with 82 days before its extended support ends and four steps to climb. Start there, because it’s also a good rehearsal. Production has nearly a year but pays 365 USD a month for waiting. Staging has 86 days before it joins them.',
      'Về tiền, cụm production và cụm báo cáo tốn như nhau. Về lịch, cụm báo cáo gấp hơn: còn 82 ngày là hết hỗ trợ mở rộng mà phải leo bốn bước. Bắt đầu từ đó, vì nó còn là chỗ tập dượt tốt. Production còn gần một năm nhưng mỗi tháng chờ là 365 USD. Staging còn 86 ngày nữa là nhập hội.'),
    p('The invoice budget is the one that blocks a drain. The last two lines show a node on 1.33: fine under a 1.36 control plane, too old for 1.37. A good stop rule in your plan is measurable, for example “5xx above 1% for five minutes, or CoreDNS restarts, means we stop and don’t touch the next group”. Your way back should name the seven-day limit and the order: nodes first.',
      'Ngân sách của dịch vụ hoá đơn chính là thứ chặn lượt dọn node. Hai dòng cuối nói về node ở 1.33: dưới control plane 1.36 thì được, lên 1.37 là quá cũ. Điều kiện dừng tốt phải đo được, ví dụ “5xx trên 1% trong năm phút, hoặc CoreDNS khởi động lại, thì dừng và không đụng nhóm kế tiếp”. Đường lùi phải ghi rõ hạn bảy ngày và thứ tự: node trước.'),
  ],
  tuKiem: [
    [['Two clusters run the same version. Why might one be upgraded by AWS and the other not?', 'Hai cụm cùng phiên bản. Vì sao một cụm bị AWS tự nâng còn cụm kia thì không?'], ['Their upgrade policies differ. STANDARD upgrades at the end of standard support, EXTENDED keeps the version for up to 12 more months at the higher fee. The default depends on how the cluster was created, so set it explicitly.', 'Vì upgrade policy khác nhau. STANDARD bị nâng khi hết hỗ trợ thường, EXTENDED giữ bản cũ thêm tối đa 12 tháng với giá cao hơn. Mặc định tuỳ cách tạo cụm, nên bạn cứ khai rõ ra.']],
    [['Insights show no errors. Is it safe to upgrade?', 'Insights không có lỗi nào. Nâng được chưa?'], ['Not yet. It sees API calls from the last 30 days, so rare jobs and unused manifests escape. Scan the files in Git, check add-on compatibility and rehearse in staging.', 'Chưa hẳn. Nó chỉ thấy lời gọi API trong 30 ngày gần nhất, nên việc hiếm chạy và manifest chưa dùng lọt lưới. Quét thêm tệp trong Git, kiểm độ tương thích của add-on và tập trước ở staging.']],
    [['How does a PodDisruptionBudget help, and how can it hurt?', 'PodDisruptionBudget giúp gì và có thể gây hại thế nào?'], ['It stops a drain from removing too many copies at once. When it leaves no Pod free to move, the drain can’t finish and the node update fails. The number of copies must exceed the number you insist on keeping.', 'Nó ngăn lượt dọn node bỏ quá nhiều bản cùng lúc. Nhưng nếu không chừa Pod nào được dời, lượt dọn không xong và lần cập nhật node hỏng. Số bản chạy phải lớn hơn số bản bạn đòi giữ.']],
    [['An upgrade broke a workload two days ago. What does a rollback restore?', 'Lần nâng cách đây hai ngày làm hỏng một ứng dụng. Lùi bản khôi phục được gì?'], ['It returns the control plane to the previous minor version, after your nodes have gone down first. It doesn’t restore data, manifests or add-ons. Often it’s quicker to fix the manifest, so check the cause before you decide.', 'Nó đưa control plane về bản phụ trước đó, sau khi bạn đã lùi node. Nó không khôi phục dữ liệu, manifest hay add-on. Nhiều khi sửa manifest còn nhanh hơn, nên tìm nguyên nhân rồi hãy quyết.']],
  ],
  phongVan: [
    [['Walk me through an EKS upgrade.', 'Em kể một lần nâng cấp EKS từ đầu tới cuối?'], ['“I check the support dates, the release notes and cluster insights, and I scan our manifests for removed APIs. I rehearse in staging. In production I move the control plane one minor version, then replace nodes group by group with disruption budgets in place, and bring the add-ons to versions that support it. I watch errors and DNS after each part. And I know the rollback limits before I start.”', '“Em xem hạn hỗ trợ, ghi chú phát hành và cluster insights, rồi quét manifest tìm API bị gỡ. Em tập ở staging trước. Lên production, em nâng control plane một bản phụ, thay node từng nhóm với disruption budget đã đặt sẵn, rồi đưa add-on lên bản tương thích. Sau mỗi phần em nhìn lỗi và DNS. Em cũng nắm giới hạn lùi bản trước khi bắt đầu.”']],
    [['The team keeps postponing upgrades. How do you convince them?', 'Đội cứ hoãn nâng cấp mãi. Em thuyết phục thế nào?'], ['“With numbers and a smaller task. An old cluster costs 365 dollars more each month, and there’s a date when AWS does the upgrade for us. Then I suggest a fixed slot every quarter, one minor version, starting from the least important cluster. People stop fearing it once it has gone quietly twice.”', '“Bằng con số và một việc nhỏ hơn. Mỗi cụm quá hạn tốn thêm 365 đô một tháng, và có một ngày AWS sẽ tự nâng thay mình. Rồi em đề xuất mỗi quý một khung giờ cố định, mỗi lần một bản phụ, bắt đầu từ cụm ít quan trọng nhất. Êm được hai lần là mọi người hết sợ.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-10-4-eks-quan-sat', 'Lesson 10.4: watch the cluster without paying for noise, and let ECS undo a bad release.', 'Bài 10.4: quan sát cụm mà không trả tiền cho tiếng ồn, và để ECS tự lùi bản hỏng.'),
  lien: [link('kubernetes-admin-cka', 'cka-3-1-lech-phien-ban', 'Kubernetes Admin · Version skew', 'Quản trị Kubernetes · Lệch phiên bản'),
    link('kubernetes-admin-cka', 'cka-3-3-drain-cordon', 'Kubernetes Admin · Drain and cordon', 'Quản trị Kubernetes · Drain và cordon'),
    link('kubernetes', 'k8s-6-4-pdb', 'Kubernetes · Disruption budgets', 'Kubernetes · Ngân sách gián đoạn'),
    link('van-hanh-he-thong-lon', 'vhl-10-1-vong-doi', 'Running large systems · Software life cycles', 'Vận hành hệ thống lớn · Vòng đời phần mềm')],
});
