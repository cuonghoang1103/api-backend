/** Azure DevOps 3.1 — VNet, subnet và NSG: kiểm cỡ subnet (trừ 5 IP Azure giữ) và duyệt luồng vào qua NSG subnet + NIC. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('azd-3-1-vnet', '3.1 VNets, subnets, NSGs, and peering', [
  bai({
    ten: 'Which subnets are too small for Azure?', kho: 'EASY', phut: 10, ham: 'undersizedSubnets',
    kieu: '(string[] names, int[] prefixLengths, int[] requiredHosts) -> string[]',
    kn: ['cidr', 'capacity planning', 'filtering'],
    en: '<p>Before provisioning the LabFlow VNet (<code>10.20.0.0/16</code>), you check whether each planned IPv4 subnet can hold the hosts it needs. In Azure, every subnet has <code>2^(32 - prefix)</code> total addresses, Azure reserves <strong>5</strong> addresses in each subnet (the first 4 and the last 1), and the smallest allowed IPv4 subnet is <code>/29</code> (8 total addresses, 3 usable).</p><p>This is a simplified model of Azure IPv4 subnet sizing: it checks only prefix length and usable host capacity, ignoring VNet address-space containment, subnet overlap, IPv6, and larger minimums required by managed services such as Bastion or VPN Gateway.</p><p>Given parallel arrays <code>names</code>, <code>prefixLengths</code> (integers from <code>8</code> to <code>32</code>), and <code>requiredHosts</code> (non-negative integers), return the names of all subnets that <strong>fail</strong> the check, in their original order. A subnet fails if <code>prefixLengths[i] &gt; 29</code> or if its usable IP count <code>2^(32 - prefixLengths[i]) - 5</code> is strictly less than <code>requiredHosts[i]</code>.</p>',
    vi: '<p>Trước khi dựng VNet cho LabFlow (<code>10.20.0.0/16</code>), bạn kiểm xem từng subnet IPv4 dự kiến có đủ địa chỉ cho số máy cần đặt không. Trong Azure, mỗi subnet có <code>2^(32 - prefix)</code> địa chỉ tất cả, Azure giữ <strong>5</strong> địa chỉ trong mỗi subnet (4 địa chỉ đầu và 1 địa chỉ cuối), và subnet IPv4 nhỏ nhất được phép là <code>/29</code> (8 địa chỉ, dùng được 3).</p><p>Đây là mô hình rút gọn của quy hoạch cỡ subnet IPv4 trên Azure: chỉ kiểm độ dài prefix và số IP dùng được, bỏ qua việc nằm gọn trong VNet, chồng lấn giữa các subnet, IPv6, và cỡ tối thiểu lớn hơn của các dịch vụ riêng như Bastion hay VPN Gateway.</p><p>Cho ba mảng song song <code>names</code>, <code>prefixLengths</code> (số nguyên từ <code>8</code> tới <code>32</code>), và <code>requiredHosts</code> (số nguyên không âm), trả về tên các subnet <strong>không đạt</strong> theo đúng thứ tự ban đầu. Một subnet không đạt nếu <code>prefixLengths[i] &gt; 29</code> hoặc số IP dùng được <code>2^(32 - prefixLengths[i]) - 5</code> nhỏ hơn hẳn <code>requiredHosts[i]</code>.</p>',
    yc: [
      ['If the input arrays are empty, return <code>[]</code>.', 'Nếu các mảng đầu vào rỗng, trả về <code>[]</code>.'],
      ['An exact fit passes: a <code>/29</code> subnet with <code>requiredHosts = 3</code> or a <code>/24</code> subnet with <code>requiredHosts = 251</code> passes.', 'Vừa khít vẫn đạt: subnet <code>/29</code> với <code>requiredHosts = 3</code> hoặc <code>/24</code> với <code>requiredHosts = 251</code> đều đạt.'],
      ['Any subnet with <code>prefixLengths[i] &gt; 29</code> (such as <code>/30</code>, <code>/31</code>, or <code>/32</code>) always fails, even when <code>requiredHosts[i]</code> is <code>0</code>.', 'Mọi subnet có <code>prefixLengths[i] &gt; 29</code> (như <code>/30</code>, <code>/31</code>, <code>/32</code>) luôn không đạt, kể cả khi <code>requiredHosts[i]</code> bằng <code>0</code>.'],
      ['Keep the returned names in the same order they appear in <code>names</code>.', 'Giữ tên trả về đúng thứ tự xuất hiện trong <code>names</code>.'],
    ],
    goiY: [
      ['Loop over index <code>i</code> from <code>0</code> to <code>names.length - 1</code>. First reject any subnet with <code>prefixLengths[i] &gt; 29</code>.', 'Duyệt chỉ số <code>i</code> từ <code>0</code> tới <code>names.length - 1</code>. Trước hết loại mọi subnet có <code>prefixLengths[i] &gt; 29</code>.'],
      ['For <code>8 &lt;= p &lt;= 29</code>, the total addresses are <code>2^(32 - p)</code> (or <code>1 &lt;&lt; (32 - p)</code>), and usable addresses are <code>total - 5</code>.', 'Với <code>8 &lt;= p &lt;= 29</code>, tổng địa chỉ là <code>2^(32 - p)</code> (hoặc <code>1 &lt;&lt; (32 - p)</code>), và số địa chỉ dùng được là <code>total - 5</code>.'],
      ['Add <code>names[i]</code> to the output when <code>prefixLengths[i] &gt; 29</code> or <code>total - 5 &lt; requiredHosts[i]</code>.', 'Thêm <code>names[i]</code> vào kết quả khi <code>prefixLengths[i] &gt; 29</code> hoặc <code>total - 5 &lt; requiredHosts[i]</code>.'],
    ],
    loi: [
      ['Subtracting only 2 addresses (network + broadcast) instead of 5: Azure reserves 5 addresses per subnet, not 2.', 'Chỉ trừ 2 địa chỉ (mạng + broadcast) thay vì 5: Azure giữ 5 địa chỉ mỗi subnet chứ không phải 2.'],
      ['Using <code>&lt;=</code> instead of <code>&lt;</code>, which rejects a subnet whose usable count equals <code>requiredHosts[i]</code>.', 'Dùng <code>&lt;=</code> thay vì <code>&lt;</code>, làm loại oan subnet có số IP dùng được đúng bằng <code>requiredHosts[i]</code>.'],
      ['Clamping usable IPs to <code>0</code> and forgetting the <code>prefixLengths[i] &gt; 29</code> check, which lets a <code>/30</code> with <code>0</code> required hosts pass.', 'Chặn dưới số IP dùng được về <code>0</code> rồi quên kiểm <code>prefixLengths[i] &gt; 29</code>, khiến <code>/30</code> với <code>0</code> máy bị lọt qua.'],
    ],
    gt: [
      'You run this sizing check before writing Bicep or Terraform for a new VNet, because resizing a subnet later requires moving or deleting every VM and endpoint inside it.',
      'Bạn chạy phép kiểm cỡ này trước khi viết Bicep hay Terraform cho VNet mới, vì đổi cỡ subnet về sau đòi dời hoặc xoá mọi VM và endpoint đang nằm trong đó.',
    ],
    tns: [tn('address space', 'không gian địa chỉ'), tn('subnet', 'mạng con'), tn('reserved IP', 'địa chỉ giữ lại')],
    dau: '/** Returns names of subnets that violate Azure /29 minimum or 5-reserved-IP capacity */\nfunction undersizedSubnets(names, prefixLengths, requiredHosts) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function undersizedSubnets(names, prefixLengths, requiredHosts) {\n  const bad = [];\n  for (let i = 0; i < names.length; i++) {\n    const p = prefixLengths[i];\n    if (p > 29) {\n      bad.push(names[i]);\n      continue;\n    }\n    const usable = (1 << (32 - p)) - 5;\n    if (usable < requiredHosts[i]) bad.push(names[i]);\n  }\n  return bad;\n}\n',
    cases: [
      { args: [['snet-web', 'snet-app', 'snet-data', 'snet-debug'], [24, 24, 29, 28], [100, 251, 4, 11]] },
      { args: [['snet-web', 'snet-app'], [26, 27], [59, 20]] },
      { args: [['snet-tiny', 'snet-small', 'snet-ok'], [30, 29, 28], [0, 3, 12]] },
      { args: [[], [], []], an: true },
      { args: [['s24', 's26', 's27', 's28', 's29'], [24, 26, 27, 28, 29], [252, 60, 28, 12, 4]], an: true },
      { args: [['s8', 's16', 's29', 's31', 's32'], [8, 16, 29, 31, 32], [16777211, 65531, 3, 0, 0]], an: true },
      { args: [['s-ok-zero', 's-bad-30', 's-bad-32'], [29, 30, 32], [0, 0, 0]], an: true },
    ],
    saiMau: [
      {
        ten: ['Subtracts 2 reserved IPs instead of Azure\'s 5', 'Chỉ trừ 2 IP giữ lại thay vì 5 của Azure'],
        ma: 'function undersizedSubnets(names, prefixLengths, requiredHosts) {\n  const bad = [];\n  for (let i = 0; i < names.length; i++) {\n    const p = prefixLengths[i];\n    if (p > 29 || (1 << (32 - p)) - 2 < requiredHosts[i]) bad.push(names[i]);\n  }\n  return bad;\n}\n',
      },
      {
        ten: ['Rejects exact capacity fit using <= instead of <', 'Loại cả trường hợp vừa khít vì dùng <= thay vì <'],
        ma: 'function undersizedSubnets(names, prefixLengths, requiredHosts) {\n  const bad = [];\n  for (let i = 0; i < names.length; i++) {\n    const p = prefixLengths[i];\n    if (p > 29 || (1 << (32 - p)) - 5 <= requiredHosts[i]) bad.push(names[i]);\n  }\n  return bad;\n}\n',
      },
      {
        ten: ['Clamps usable IPs to 0 and skips the /29 minimum check', 'Chặn dưới IP dùng được về 0 và quên kiểm giới hạn /29'],
        ma: 'function undersizedSubnets(names, prefixLengths, requiredHosts) {\n  const bad = [];\n  for (let i = 0; i < names.length; i++) {\n    const usable = Math.max(0, (1 << (32 - prefixLengths[i])) - 5);\n    if (usable < requiredHosts[i]) bad.push(names[i]);\n  }\n  return bad;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Which inbound flows pass the NSGs?', kho: 'MEDIUM', phut: 16, ham: 'allowInboundFlows',
    kieu: '(string[][] subnetRules, string[][] nicRules, bool hasNicNsg, string[] sources, int[] ports) -> bool[]',
    kn: ['nsg evaluation', 'sorting', 'security rules'],
    en: '<p>In LabFlow, a VM in <code>snet-data</code> accepts traffic only after inbound NSG checks pass. Unlike AWS security groups, every Azure NSG comes with three built-in inbound rules that run after your custom rules (priorities <code>100</code> to <code>4096</code>):</p><ul><li>Priority <code>65000</code> (<code>AllowVNetInBound</code>): source <code>VirtualNetwork</code>, port <code>*</code>, <code>Allow</code>.</li><li>Priority <code>65001</code> (<code>AllowAzureLoadBalancerInBound</code>): source <code>AzureLoadBalancer</code>, port <code>*</code>, <code>Allow</code>.</li><li>Priority <code>65500</code> (<code>DenyAllInBound</code>): source <code>*</code>, port <code>*</code>, <code>Deny</code>.</li></ul><p>This is a simplified model of Azure NSG inbound evaluation: it keeps priority order (lowest number wins, first match stops), the three default inbound rules, and two-layer subnet-then-NIC checking. It represents sources by zone name instead of CIDR ranges and ignores protocols, port ranges, outbound rules, stateful return traffic, and ASGs.</p><p>Each custom rule in <code>subnetRules</code> and <code>nicRules</code> is a 4-string array <code>[priority, sourceMatch, portMatch, access]</code>, where <code>priority</code> is an integer string from <code>"100"</code> to <code>"4096"</code> (unique within the same NSG, not necessarily sorted), <code>sourceMatch</code> is <code>"*"</code>, <code>"VirtualNetwork"</code>, <code>"Internet"</code>, <code>"AzureLoadBalancer"</code>, or a specific VNet zone name (such as <code>"snet-app"</code>), <code>portMatch</code> is <code>"*"</code> or an integer port string, and <code>access</code> is <code>"Allow"</code> or <code>"Deny"</code>.</p><p>The subnet always has an NSG attached (with <code>subnetRules</code> plus the three defaults). If <code>hasNicNsg</code> is <code>true</code>, the NIC also has an NSG attached (with <code>nicRules</code> plus the three defaults), and a flow is allowed only if <strong>both</strong> NSGs allow it. If <code>hasNicNsg</code> is <code>false</code>, only the subnet NSG is evaluated. Return a boolean array where entry <em>i</em> is <code>true</code> if the inbound flow from <code>sources[i]</code> to <code>ports[i]</code> is allowed.</p>',
    vi: '<p>Trong LabFlow, một VM ở <code>snet-data</code> chỉ nhận gói tin sau khi vượt qua kiểm tra NSG chiều vào. Khác với security group của AWS, mọi NSG của Azure đều có sẵn ba quy tắc inbound mặc định chạy sau các quy tắc bạn tự viết (priority từ <code>100</code> tới <code>4096</code>):</p><ul><li>Priority <code>65000</code> (<code>AllowVNetInBound</code>): nguồn <code>VirtualNetwork</code>, cổng <code>*</code>, <code>Allow</code>.</li><li>Priority <code>65001</code> (<code>AllowAzureLoadBalancerInBound</code>): nguồn <code>AzureLoadBalancer</code>, cổng <code>*</code>, <code>Allow</code>.</li><li>Priority <code>65500</code> (<code>DenyAllInBound</code>): nguồn <code>*</code>, cổng <code>*</code>, <code>Deny</code>.</li></ul><p>Đây là mô hình rút gọn của bộ đánh giá NSG inbound trên Azure: giữ nguyên thứ tự priority (số nhỏ thắng, khớp là dừng), ba quy tắc inbound mặc định, và kiểm hai tầng subnet rồi NIC. Mô hình dùng tên vùng nguồn thay cho dải CIDR và bỏ qua giao thức, dải nhiều cổng, quy tắc outbound, trạng thái gói trả về và ASG.</p><p>Mỗi quy tắc trong <code>subnetRules</code> và <code>nicRules</code> là mảng 4 chuỗi <code>[priority, sourceMatch, portMatch, access]</code>, trong đó <code>priority</code> là chuỗi số nguyên từ <code>"100"</code> tới <code>"4096"</code> (duy nhất trong cùng một NSG, không chắc đã sắp thứ tự), <code>sourceMatch</code> là <code>"*"</code>, <code>"VirtualNetwork"</code>, <code>"Internet"</code>, <code>"AzureLoadBalancer"</code>, hoặc tên một vùng cụ thể trong VNet (như <code>"snet-app"</code>), <code>portMatch</code> là <code>"*"</code> hoặc chuỗi số cổng, và <code>access</code> là <code>"Allow"</code> hoặc <code>"Deny"</code>.</p><p>Subnet luôn có NSG gắn vào (gồm <code>subnetRules</code> cộng ba quy tắc mặc định). Nếu <code>hasNicNsg</code> là <code>true</code>, NIC cũng có NSG gắn vào (gồm <code>nicRules</code> cộng ba quy tắc mặc định), và một luồng chỉ qua được khi <strong>cả hai</strong> NSG đều cho phép. Nếu <code>hasNicNsg</code> là <code>false</code>, chỉ xét NSG subnet. Trả về mảng boolean với phần tử thứ <em>i</em> là <code>true</code> nếu luồng vào từ <code>sources[i]</code> tới cổng <code>ports[i]</code> được phép.</p>',
    yc: [
      ['If <code>sources</code> is empty, return <code>[]</code>.', 'Nếu <code>sources</code> rỗng, trả về <code>[]</code>.'],
      ['A flow source is never <code>"*"</code> or <code>"VirtualNetwork"</code>: it is either <code>"Internet"</code>, <code>"AzureLoadBalancer"</code>, or a VNet/peered-VNet zone name (such as <code>"snet-web"</code> or <code>"vnet-hub"</code>).', 'Nguồn của luồng không bao giờ là <code>"*"</code> hay <code>"VirtualNetwork"</code>: nó là <code>"Internet"</code>, <code>"AzureLoadBalancer"</code>, hoặc tên một vùng trong VNet / VNet đã peering (như <code>"snet-web"</code> hay <code>"vnet-hub"</code>).'],
      ['Rule matching: <code>sourceMatch === "*"</code> matches any source; <code>sourceMatch === "VirtualNetwork"</code> matches every source except <code>"Internet"</code> and <code>"AzureLoadBalancer"</code>; any other <code>sourceMatch</code> matches only when equal to <code>sources[i]</code>. For ports, <code>portMatch === "*"</code> matches any port; otherwise <code>Number(portMatch) === ports[i]</code>.', 'Cách khớp quy tắc: <code>sourceMatch === "*"</code> khớp mọi nguồn; <code>sourceMatch === "VirtualNetwork"</code> khớp mọi nguồn trừ <code>"Internet"</code> và <code>"AzureLoadBalancer"</code>; các giá trị khác chỉ khớp khi bằng đúng <code>sources[i]</code>. Về cổng, <code>portMatch === "*"</code> khớp mọi cổng; ngược lại <code>Number(portMatch) === ports[i]</code>.'],
      ['When <code>hasNicNsg</code> is <code>true</code> and <code>nicRules</code> is empty, the NIC NSG still applies its three default inbound rules (so <code>"Internet"</code> traffic is denied by <code>65500</code>).', 'Khi <code>hasNicNsg</code> là <code>true</code> và <code>nicRules</code> rỗng, NSG của NIC vẫn áp dụng ba quy tắc inbound mặc định (nên gói từ <code>"Internet"</code> bị chặn ở <code>65500</code>).'],
    ],
    goiY: [
      ['Write a helper <code>evalOneNsg(customRules, source, port)</code> that appends the three default rules at priorities <code>65000</code>, <code>65001</code>, and <code>65500</code>.', 'Viết hàm phụ <code>evalOneNsg(customRules, source, port)</code> ghép thêm ba quy tắc mặc định với priority <code>65000</code>, <code>65001</code>, và <code>65500</code>.'],
      ['Sort the rules by numeric priority ascending: <code>Number(a[0]) - Number(b[0])</code>, not alphabetically.', 'Sắp các quy tắc theo số priority tăng dần: <code>Number(a[0]) - Number(b[0])</code>, đừng sắp theo thứ tự chữ cái.'],
      ['For each flow, return <code>evalOneNsg(subnetRules, src, port) &amp;&amp; (!hasNicNsg || evalOneNsg(nicRules, src, port))</code>.', 'Với từng luồng, trả về <code>evalOneNsg(subnetRules, src, port) &amp;&amp; (!hasNicNsg || evalOneNsg(nicRules, src, port))</code>.'],
    ],
    loi: [
      ['Omitting <code>AllowVNetInBound</code> (priority <code>65000</code>): assuming default deny for all sources like an AWS security group misses lateral traffic from other subnets or peered VNets.', 'Quên <code>AllowVNetInBound</code> (priority <code>65000</code>): nghĩ rằng mặc định chặn hết như security group của AWS sẽ bỏ sót luồng ngang từ subnet khác hay VNet đã peering.'],
      ['Sorting priority strings alphabetically (<code>"1000"</code> before <code>"200"</code>) or trusting the input order without sorting.', 'Sắp chuỗi priority theo bảng chữ cái (<code>"1000"</code> đứng trước <code>"200"</code>) hoặc tin thứ tự mảng vào mà không sắp lại.'],
      ['Skipping the NIC NSG check when <code>hasNicNsg</code> is <code>true</code> and <code>nicRules</code> is empty, or combining subnet and NIC with OR instead of AND.', 'Bỏ qua kiểm tra NSG NIC khi <code>hasNicNsg</code> là <code>true</code> mà <code>nicRules</code> rỗng, hoặc ghép subnet và NIC bằng OR thay vì AND.'],
    ],
    gt: [
      'When an on-call alert asks why a web VM can reach the PostgreSQL port or why a port stays blocked despite a subnet Allow rule, tracing priority order across default rules and both NSG layers gives the answer before touching IP flow verify.',
      'Khi trực vận hành gặp câu hỏi vì sao máy web gọi thẳng được cổng PostgreSQL hoặc vì sao một cổng vẫn bị chặn dù NSG subnet đã mở, lần theo thứ tự priority qua quy tắc mặc định và cả hai tầng NSG cho ra nguyên nhân ngay trước khi bật IP flow verify.',
    ],
    tns: [tn('Network Security Group (NSG)', 'nhóm bảo mật mạng'), tn('priority', 'độ ưu tiên'), tn('service tag', 'nhãn dịch vụ')],
    dau: '/** Evaluates inbound flows through subnet NSG and optional NIC NSG with Azure default rules */\nfunction allowInboundFlows(subnetRules, nicRules, hasNicNsg, sources, ports) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function allowInboundFlows(subnetRules, nicRules, hasNicNsg, sources, ports) {\n  const defaults = [\n    [65000, \'VirtualNetwork\', \'*\', \'Allow\'],\n    [65001, \'AzureLoadBalancer\', \'*\', \'Allow\'],\n    [65500, \'*\', \'*\', \'Deny\'],\n  ];\n  function compile(rules) {\n    const list = [];\n    for (let i = 0; i < rules.length; i++) {\n      list.push([Number(rules[i][0]), rules[i][1], rules[i][2], rules[i][3]]);\n    }\n    for (let i = 0; i < defaults.length; i++) list.push(defaults[i]);\n    list.sort((a, b) => a[0] - b[0]);\n    return list;\n  }\n  function matchSource(ruleSrc, flowSrc) {\n    if (ruleSrc === \'*\') return true;\n    if (ruleSrc === \'VirtualNetwork\') return flowSrc !== \'Internet\' && flowSrc !== \'AzureLoadBalancer\';\n    return ruleSrc === flowSrc;\n  }\n  function evalNsg(compiled, src, port) {\n    for (let i = 0; i < compiled.length; i++) {\n      const r = compiled[i];\n      if ((r[2] === \'*\' || Number(r[2]) === port) && matchSource(r[1], src)) {\n        return r[3] === \'Allow\';\n      }\n    }\n    return false;\n  }\n  const sub = compile(subnetRules);\n  const nic = hasNicNsg ? compile(nicRules) : null;\n  const out = [];\n  for (let i = 0; i < sources.length; i++) {\n    const okSub = evalNsg(sub, sources[i], ports[i]);\n    const okNic = hasNicNsg ? evalNsg(nic, sources[i], ports[i]) : true;\n    out.push(okSub && okNic);\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          [['100', 'snet-app', '5432', 'Allow']],
          [],
          false,
          ['snet-app', 'snet-web', 'Internet', 'vnet-hub'],
          [5432, 5432, 5432, 22],
        ],
      },
      {
        args: [
          [['100', 'snet-app', '5432', 'Allow'], ['4000', 'VirtualNetwork', '*', 'Deny']],
          [],
          false,
          ['snet-app', 'snet-web', 'vnet-hub', 'AzureLoadBalancer'],
          [5432, 5432, 22, 80],
        ],
      },
      {
        args: [
          [['100', 'Internet', '443', 'Allow'], ['110', 'Internet', '8080', 'Allow']],
          [['100', 'Internet', '443', 'Allow']],
          true,
          ['Internet', 'Internet'],
          [443, 8080],
        ],
      },
      {
        args: [[['100', 'Internet', '443', 'Allow']], [], false, [], []],
        an: true,
      },
      {
        args: [
          [['1000', 'snet-app', '5432', 'Allow'], ['200', 'VirtualNetwork', '5432', 'Deny'], ['150', 'snet-web', '3000', 'Deny'], ['250', 'snet-web', '3000', 'Allow']],
          [],
          false,
          ['snet-app', 'snet-web', 'snet-app'],
          [5432, 3000, 3000],
        ],
        an: true,
      },
      {
        args: [
          [['100', 'Internet', '443', 'Allow']],
          [],
          true,
          ['Internet', 'snet-web', 'AzureLoadBalancer'],
          [443, 443, 443],
        ],
        an: true,
      },
      {
        args: [
          [['100', 'snet-app', '5432', 'Allow'], ['4000', '*', '*', 'Deny']],
          [['100', 'snet-app', '5432', 'Deny']],
          true,
          ['snet-app', 'AzureLoadBalancer', 'snet-web'],
          [5432, 80, 5432],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Omits default AllowVNetInBound rule (65000)', 'Bỏ quên quy tắc mặc định AllowVNetInBound (65000)'],
        ma: 'function allowInboundFlows(subnetRules, nicRules, hasNicNsg, sources, ports) {\n  const defaults = [[65001, \'AzureLoadBalancer\', \'*\', \'Allow\'], [65500, \'*\', \'*\', \'Deny\']];\n  function evalNsg(rules, src, port) {\n    const list = rules.map((r) => [Number(r[0]), r[1], r[2], r[3]]).concat(defaults).sort((a, b) => a[0] - b[0]);\n    for (const r of list) {\n      const ms = r[1] === \'*\' || (r[1] === \'VirtualNetwork\' ? src !== \'Internet\' && src !== \'AzureLoadBalancer\' : r[1] === src);\n      if (ms && (r[2] === \'*\' || Number(r[2]) === port)) return r[3] === \'Allow\';\n    }\n    return false;\n  }\n  return sources.map((s, i) => evalNsg(subnetRules, s, ports[i]) && (!hasNicNsg || evalNsg(nicRules, s, ports[i])));\n}\n',
      },
      {
        ten: ['Sorts rule priorities alphabetically instead of numerically', 'Sắp priority theo bảng chữ cái thay vì theo số'],
        ma: 'function allowInboundFlows(subnetRules, nicRules, hasNicNsg, sources, ports) {\n  const defaults = [[\'65000\', \'VirtualNetwork\', \'*\', \'Allow\'], [\'65001\', \'AzureLoadBalancer\', \'*\', \'Allow\'], [\'65500\', \'*\', \'*\', \'Deny\']];\n  function evalNsg(rules, src, port) {\n    const list = rules.concat(defaults).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));\n    for (const r of list) {\n      const ms = r[1] === \'*\' || (r[1] === \'VirtualNetwork\' ? src !== \'Internet\' && src !== \'AzureLoadBalancer\' : r[1] === src);\n      if (ms && (r[2] === \'*\' || Number(r[2]) === port)) return r[3] === \'Allow\';\n    }\n    return false;\n  }\n  return sources.map((s, i) => evalNsg(subnetRules, s, ports[i]) && (!hasNicNsg || evalNsg(nicRules, s, ports[i])));\n}\n',
      },
      {
        ten: ['Skips NIC NSG when nicRules is empty even if hasNicNsg is true', 'Bỏ qua NSG NIC khi nicRules rỗng dù hasNicNsg là true'],
        ma: 'function allowInboundFlows(subnetRules, nicRules, hasNicNsg, sources, ports) {\n  const defaults = [[65000, \'VirtualNetwork\', \'*\', \'Allow\'], [65001, \'AzureLoadBalancer\', \'*\', \'Allow\'], [65500, \'*\', \'*\', \'Deny\']];\n  function evalNsg(rules, src, port) {\n    const list = rules.map((r) => [Number(r[0]), r[1], r[2], r[3]]).concat(defaults).sort((a, b) => a[0] - b[0]);\n    for (const r of list) {\n      const ms = r[1] === \'*\' || (r[1] === \'VirtualNetwork\' ? src !== \'Internet\' && src !== \'AzureLoadBalancer\' : r[1] === src);\n      if (ms && (r[2] === \'*\' || Number(r[2]) === port)) return r[3] === \'Allow\';\n    }\n    return false;\n  }\n  return sources.map((s, i) => evalNsg(subnetRules, s, ports[i]) && (!(hasNicNsg && nicRules.length > 0) || evalNsg(nicRules, s, ports[i])));\n}\n',
      },
    ],
  }),
]);
