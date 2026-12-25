/** Azure DevOps 3.4 — DNS công khai và mạng lai: kiểm hợp lệ bản ghi CNAME/gốc zone và kiểm chồng lấn CIDR của khách hàng. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('azd-3-4-dns-bastion-vpn', '3.4 Azure DNS, Bastion, and hybrid connectivity', [
  bai({
    ten: 'Which DNS record additions are valid?', kho: 'EASY', phut: 10, ham: 'applyDnsRecords',
    kieu: '(string[] recordNames, string[] recordTypes) -> bool[]',
    kn: ['dns rules', 'state tracking', 'hash map'],
    en: '<p>You are reviewing a pull request that adds DNS records one by one to a fresh LabFlow public zone (<code>labflow-demo.example</code>) in Azure DNS. In DNS, a <code>CNAME</code> record cannot exist at the zone apex (<code>"@"</code>, which always holds <code>SOA</code> and <code>NS</code> — Azure uses an alias <code>A</code>/<code>AAAA</code> record there instead), and a <code>CNAME</code> cannot share a record name with any other record, including a second <code>CNAME</code>.</p><p>This is a simplified model of Azure DNS record validation: it checks only apex and <code>CNAME</code> coexistence rules inside a single empty zone, ignoring record values, TTL, NS delegation at the registrar, alias targets, and wildcards.</p><p>Given parallel arrays <code>recordNames</code> (lowercase relative names like <code>"@"</code>, <code>"www"</code>, <code>"api"</code>) and <code>recordTypes</code> (uppercase types such as <code>"A"</code>, <code>"AAAA"</code>, <code>"CNAME"</code>, <code>"MX"</code>, <code>"TXT"</code>), process each addition in order and return a boolean array where entry <em>i</em> is <code>true</code> if addition <em>i</em> is accepted and <code>false</code> if rejected:</p><ul><li>Adding <code>"CNAME"</code> at <code>"@"</code> is always rejected.</li><li>Adding <code>"CNAME"</code> at a name that already has any accepted record (<code>"CNAME"</code> or any other type) is rejected.</li><li>Adding any record at a name that already has an accepted <code>"CNAME"</code> is rejected.</li><li>All other additions are accepted (for example, <code>"A"</code>, <code>"AAAA"</code>, <code>"MX"</code>, and <code>"TXT"</code> may coexist at the same name, including <code>"@"</code>, and multiple non-<code>"CNAME"</code> records of the same type are allowed).</li><li>A rejected addition does <strong>not</strong> modify the zone.</li></ul>',
    vi: '<p>Bạn đang duyệt một pull request thêm lần lượt các bản ghi DNS vào một zone công khai mới của LabFlow (<code>labflow-demo.example</code>) trong Azure DNS. Trong DNS, không được đặt bản ghi <code>CNAME</code> ở gốc zone (<code>"@"</code>, nơi luôn có <code>SOA</code> và <code>NS</code> — Azure dùng bản ghi alias loại <code>A</code>/<code>AAAA</code> thay thế), và <code>CNAME</code> không được đứng chung tên với bất kỳ bản ghi nào khác, kể cả một <code>CNAME</code> thứ hai.</p><p>Đây là mô hình rút gọn của quy tắc kiểm bản ghi Azure DNS: chỉ kiểm luật gốc zone và xung đột <code>CNAME</code> trong một zone mới trống, bỏ qua giá trị bản ghi, TTL, ủy quyền NS ở registrar, đích alias và bản ghi wildcard.</p><p>Cho hai mảng song song <code>recordNames</code> (tên tương đối chữ thường như <code>"@"</code>, <code>"www"</code>, <code>"api"</code>) và <code>recordTypes</code> (loại bản ghi chữ hoa như <code>"A"</code>, <code>"AAAA"</code>, <code>"CNAME"</code>, <code>"MX"</code>, <code>"TXT"</code>), xử lý từng yêu cầu theo thứ tự và trả về mảng boolean với phần tử thứ <em>i</em> là <code>true</code> nếu được chấp nhận và <code>false</code> nếu bị từ chối:</p><ul><li>Thêm <code>"CNAME"</code> ở <code>"@"</code> luôn bị từ chối.</li><li>Thêm <code>"CNAME"</code> vào tên đã có bất kỳ bản ghi nào được chấp nhận trước đó (dù là <code>"CNAME"</code> hay loại khác) sẽ bị từ chối.</li><li>Thêm bất kỳ bản ghi nào vào tên đã có <code>"CNAME"</code> được chấp nhận sẽ bị từ chối.</li><li>Mọi yêu cầu khác đều được chấp nhận (chẳng hạn <code>"A"</code>, <code>"AAAA"</code>, <code>"MX"</code> và <code>"TXT"</code> được đứng chung tên, kể cả ở <code>"@"</code>, và có thể thêm nhiều bản ghi cùng loại không phải <code>"CNAME"</code>).</li><li>Yêu cầu bị từ chối <strong>không</strong> làm thay đổi zone.</li></ul>',
    yc: [
      ['If <code>recordNames</code> is empty, return <code>[]</code>.', 'Nếu <code>recordNames</code> rỗng, trả về <code>[]</code>.'],
      ['Process requests strictly in index order from <code>0</code> to <code>recordNames.length - 1</code>.', 'Xử lý lần lượt đúng theo chỉ số từ <code>0</code> tới <code>recordNames.length - 1</code>.'],
      ['A rejected <code>"CNAME"</code> (for instance at <code>"@"</code>) must not block a valid <code>"A"</code> or <code>"TXT"</code> added to that same name later.', 'Một <code>"CNAME"</code> bị từ chối (ví dụ ở <code>"@"</code>) không được làm chặn các bản ghi <code>"A"</code> hay <code>"TXT"</code> hợp lệ thêm vào cùng tên đó sau này.'],
    ],
    goiY: [
      ['For each record name in the zone, you only need to track one of three states: absent, holds a <code>"CNAME"</code>, or holds one or more non-<code>"CNAME"</code> records.', 'Với mỗi tên bản ghi trong zone, bạn chỉ cần nhớ một trong ba trạng thái: chưa có, đang là <code>"CNAME"</code>, hoặc đang có ít nhất một bản ghi khác <code>"CNAME"</code>.'],
      ['Reject when <code>(type === "CNAME" &amp;&amp; (name === "@" || state !== undefined))</code> or when <code>state === "CNAME"</code>.', 'Từ chối khi <code>(type === "CNAME" &amp;&amp; (name === "@" || state !== undefined))</code> hoặc khi <code>state === "CNAME"</code>.'],
      ['Only update your map when the addition is accepted.', 'Chỉ cập nhật bảng trạng thái khi yêu cầu được chấp nhận.'],
    ],
    loi: [
      ['Recording a rejected <code>"CNAME"</code> into the zone map, which then wrongly blocks later <code>"A"</code> or <code>"TXT"</code> records at <code>"@"</code>.', 'Vẫn ghi <code>"CNAME"</code> bị từ chối vào bảng zone, làm chặn oan các bản ghi <code>"A"</code> hay <code>"TXT"</code> thêm vào <code>"@"</code> sau đó.'],
      ['Blocking a <code>"CNAME"</code> after an <code>"A"</code> record, but forgetting to block an <code>"A"</code> or <code>"TXT"</code> added after a <code>"CNAME"</code>.', 'Chặn <code>"CNAME"</code> sau <code>"A"</code> nhưng quên chặn <code>"A"</code> hay <code>"TXT"</code> thêm vào sau <code>"CNAME"</code>.'],
      ['Allowing a second <code>"CNAME"</code> at the same name, or rejecting two different non-<code>"CNAME"</code> types like <code>"A"</code> and <code>"TXT"</code> at the same name.', 'Cho phép thêm <code>"CNAME"</code> thứ hai vào cùng tên, hoặc từ chối hai loại khác <code>"CNAME"</code> như <code>"A"</code> và <code>"TXT"</code> đứng chung tên.'],
    ],
    gt: [
      'Catching apex CNAME and record-coexistence conflicts during PR review prevents Terraform or CLI deployments from failing halfway through a DNS cutover.',
      'Bắt sớm lỗi CNAME ở gốc zone và xung đột bản ghi ngay lúc duyệt PR giúp tránh cảnh Terraform hay CLI lỗi giữa chừng khi chuyển DNS.',
    ],
    tns: [tn('zone apex', 'gốc zone'), tn('CNAME record', 'bản ghi CNAME'), tn('alias record', 'bản ghi bí danh')],
    dau: '/** Returns boolean array: true if each DNS record addition is valid in order */\nfunction applyDnsRecords(recordNames, recordTypes) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function applyDnsRecords(recordNames, recordTypes) {\n  const state = new Map();\n  const out = [];\n  for (let i = 0; i < recordNames.length; i++) {\n    const name = recordNames[i];\n    const type = recordTypes[i];\n    const cur = state.get(name);\n    let ok = true;\n    if (type === \'CNAME\') {\n      if (name === \'@\' || cur !== undefined) ok = false;\n    } else if (cur === \'CNAME\') {\n      ok = false;\n    }\n    if (ok) state.set(name, type === \'CNAME\' ? \'CNAME\' : \'OTHER\');\n    out.push(ok);\n  }\n  return out;\n}\n',
    cases: [
      { args: [['@', 'api', 'api', 'docs', 'docs'], ['CNAME', 'A', 'CNAME', 'CNAME', 'A']] },
      { args: [['@', '@', '@', '@'], ['A', 'TXT', 'MX', 'A']] },
      { args: [['www', 'www', 'blog', 'status'], ['CNAME', 'CNAME', 'CNAME', 'A']] },
      { args: [[], []], an: true },
      { args: [['@', '@', '@', 'api', 'api', 'api'], ['CNAME', 'A', 'TXT', 'A', 'CNAME', 'TXT']], an: true },
      { args: [['cdn', 'cdn', 'cdn', 'cdn', 'cdn'], ['CNAME', 'AAAA', 'TXT', 'MX', 'CNAME']], an: true },
      { args: [['lab', 'lab', 'lab', 'book', 'book', 'mail', 'mail', '@'], ['A', 'AAAA', 'CNAME', 'CNAME', 'TXT', 'MX', 'A', 'CNAME']], an: true },
    ],
    saiMau: [
      {
        ten: ['Stores rejected CNAME in zone state anyway', 'Vẫn lưu CNAME bị từ chối vào trạng thái zone'],
        ma: 'function applyDnsRecords(recordNames, recordTypes) {\n  const state = new Map();\n  const out = [];\n  for (let i = 0; i < recordNames.length; i++) {\n    const name = recordNames[i];\n    const type = recordTypes[i];\n    const cur = state.get(name);\n    const ok = type === \'CNAME\' ? (name !== \'@\' && cur === undefined) : cur !== \'CNAME\';\n    state.set(name, type === \'CNAME\' ? \'CNAME\' : \'OTHER\');\n    out.push(ok);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Allows adding a second CNAME to the same name', 'Cho phép thêm CNAME thứ hai vào cùng một tên'],
        ma: 'function applyDnsRecords(recordNames, recordTypes) {\n  const state = new Map();\n  const out = [];\n  for (let i = 0; i < recordNames.length; i++) {\n    const name = recordNames[i];\n    const type = recordTypes[i];\n    const cur = state.get(name);\n    let ok = true;\n    if (type === \'CNAME\') {\n      if (name === \'@\' || cur === \'OTHER\') ok = false;\n    } else if (cur === \'CNAME\') {\n      ok = false;\n    }\n    if (ok) state.set(name, type === \'CNAME\' ? \'CNAME\' : \'OTHER\');\n    out.push(ok);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Forgets to block non-CNAME records added after a CNAME', 'Quên chặn bản ghi khác thêm vào tên đã là CNAME'],
        ma: 'function applyDnsRecords(recordNames, recordTypes) {\n  const state = new Map();\n  const out = [];\n  for (let i = 0; i < recordNames.length; i++) {\n    const name = recordNames[i];\n    const type = recordTypes[i];\n    const cur = state.get(name);\n    const ok = type !== \'CNAME\' || (name !== \'@\' && cur === undefined);\n    if (ok) state.set(name, type === \'CNAME\' ? \'CNAME\' : \'OTHER\');\n    out.push(ok);\n  }\n  return out;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Which customer sites have CIDR conflicts?', kho: 'MEDIUM', phut: 16, ham: 'conflictingHybridSites',
    kieu: '(string[] vnetSpaces, string[] siteNames, string[][] sitePrefixes) -> string[]',
    kn: ['cidr overlap', 'ip arithmetic', 'hybrid networking'],
    en: '<p>Before provisioning a Site-to-Site VPN Gateway for LabFlow (which takes a long time to deploy and bills by the hour), you audit the on-premises IPv4 CIDR ranges submitted by customer offices. Without NAT, a customer site cannot be routed cleanly if any of its CIDR prefixes overlaps an address space of the LabFlow VNet, or overlaps any prefix belonging to <strong>another</strong> customer site connecting to the same gateway.</p><p>This is a simplified model of Azure hybrid IP planning: it checks IPv4 CIDR overlap against the VNet address spaces and across customer sites without NAT, ignoring GatewaySubnet sizing, BGP, custom routes, and IPv6.</p><p>Given <code>vnetSpaces</code> (LabFlow VNet IPv4 CIDRs), <code>siteNames</code>, and <code>sitePrefixes</code> (where <code>sitePrefixes[i]</code> is the list of IPv4 CIDRs for <code>siteNames[i]</code>), return the names of all sites that have at least one conflict, in their original order. Every CIDR has the canonical form <code>a.b.c.d/p</code> with <code>8 &lt;= p &lt;= 32</code> and all host bits set to <code>0</code>, covering the inclusive 32-bit unsigned integer range <code>[start, start + 2^(32 - p) - 1]</code>. Two CIDRs overlap if and only if their address ranges share at least one IP address.</p>',
    vi: '<p>Trước khi dựng Site-to-Site VPN Gateway cho LabFlow (vốn mất nhiều thời gian tạo và tính tiền theo giờ), bạn rà các dải CIDR IPv4 nội bộ do các văn phòng khách hàng gửi lên. Nếu không dùng NAT, một văn phòng không thể định tuyến trơn tru khi bất kỳ dải CIDR nào của họ chồng lên một không gian địa chỉ của VNet LabFlow, hoặc chồng lên bất kỳ dải nào của một <strong>văn phòng khách hàng khác</strong> cùng nối vào gateway đó.</p><p>Đây là mô hình rút gọn của bước quy hoạch IP mạng lai trên Azure: chỉ kiểm chồng lấn CIDR IPv4 với không gian địa chỉ VNet và giữa các văn phòng khách hàng khi không dùng NAT, bỏ qua cỡ GatewaySubnet, BGP, tuyến tuỳ chỉnh và IPv6.</p><p>Cho <code>vnetSpaces</code> (các dải CIDR IPv4 của VNet LabFlow), <code>siteNames</code>, và <code>sitePrefixes</code> (trong đó <code>sitePrefixes[i]</code> là danh sách CIDR IPv4 của <code>siteNames[i]</code>), trả về tên mọi văn phòng có ít nhất một xung đột theo đúng thứ tự ban đầu. Mọi CIDR có dạng chuẩn <code>a.b.c.d/p</code> với <code>8 &lt;= p &lt;= 32</code> và mọi bit host bằng <code>0</code>, phủ đoạn nguyên không dấu 32-bit <code>[start, start + 2^(32 - p) - 1]</code> (tính cả hai đầu). Hai CIDR chồng nhau khi và chỉ khi hai đoạn địa chỉ có chung ít nhất một IP.</p>',
    yc: [
      ['If <code>siteNames</code> is empty, return <code>[]</code>.', 'Nếu <code>siteNames</code> rỗng, trả về <code>[]</code>.'],
      ['A site with an empty prefix list <code>[]</code> has no conflicts. If <code>vnetSpaces</code> is empty, sites can still conflict with each other.', 'Một văn phòng có danh sách dải rỗng <code>[]</code> thì không xung đột. Nếu <code>vnetSpaces</code> rỗng, các văn phòng vẫn có thể xung đột với nhau.'],
      ['Overlaps between two prefixes belonging to the <strong>same</strong> site do <strong>not</strong> count as a conflict — only overlaps with <code>vnetSpaces</code> or with a different site (<code>j !== i</code>).', 'Chồng lấn giữa hai dải thuộc <strong>cùng một</strong> văn phòng <strong>không</strong> tính là xung đột — chỉ tính chồng lấn với <code>vnetSpaces</code> hoặc với văn phòng khác (<code>j !== i</code>).'],
      ['Include each conflicting site name at most once, in the original order of <code>siteNames</code>.', 'Mỗi tên văn phòng xung đột chỉ xuất hiện tối đa một lần, đúng thứ tự ban đầu của <code>siteNames</code>.'],
    ],
    goiY: [
      ['Parse <code>"a.b.c.d/p"</code> into an unsigned 32-bit start address: <code>start = ((a * 256 + b) * 256 + c) * 256 + d</code>, and <code>end = start + 2^(32 - p) - 1</code>.', 'Tách <code>"a.b.c.d/p"</code> thành địa chỉ đầu 32-bit không dấu: <code>start = ((a * 256 + b) * 256 + c) * 256 + d</code>, và <code>end = start + 2^(32 - p) - 1</code>.'],
      ['Two closed intervals <code>[a1, a2]</code> and <code>[b1, b2]</code> overlap if and only if <code>a1 &lt;= b2 &amp;&amp; b1 &lt;= a2</code>.', 'Hai đoạn đóng <code>[a1, a2]</code> và <code>[b1, b2]</code> chồng nhau khi và chỉ khi <code>a1 &lt;= b2 &amp;&amp; b1 &lt;= a2</code>.'],
      ['Pre-parse all VNet CIDRs and site CIDRs once, then mark site <code>i</code> as conflicting if any of its intervals overlaps a VNet interval or any interval of site <code>j !== i</code>.', 'Phân tích sẵn mọi CIDR của VNet và từng văn phòng một lần, rồi đánh dấu văn phòng <code>i</code> bị xung đột nếu có đoạn nào chồng với VNet hoặc với văn phòng <code>j !== i</code>.'],
    ],
    loi: [
      ['Comparing only the first octets as strings: <code>10.20.0.0/17</code> and <code>10.20.128.0/17</code> share <code>"10.20."</code> but do not overlap, while <code>172.30.0.0/20</code> and <code>172.30.15.0/24</code> do overlap.', 'Chỉ so vài octet đầu dạng chuỗi: <code>10.20.0.0/17</code> và <code>10.20.128.0/17</code> cùng bắt đầu bằng <code>"10.20."</code> nhưng không chồng, còn <code>172.30.0.0/20</code> và <code>172.30.15.0/24</code> lại chồng nhau.'],
      ['Checking only whether a customer CIDR sits inside the VNet, which misses a broader customer block like <code>10.0.0.0/8</code> that wraps around the VNet <code>10.20.0.0/16</code>.', 'Chỉ kiểm xem dải của khách có nằm gọn trong VNet hay không, làm sót trường hợp dải của khách rộng hơn (như <code>10.0.0.0/8</code>) trùm lấy VNet <code>10.20.0.0/16</code>.'],
      ['Using strict inequality <code>a1 &lt; b2 &amp;&amp; b1 &lt; a2</code> instead of <code>&lt;=</code>, which misses a <code>/32</code> host route matching the exact first or last IP of a block.', 'Dùng dấu nhỏ hơn hẳn <code>a1 &lt; b2 &amp;&amp; b1 &lt; a2</code> thay vì <code>&lt;=</code>, làm sót dải <code>/32</code> trùng đúng IP đầu hoặc IP cuối của một khối địa chỉ.'],
    ],
    gt: [
      'Running this ten-second overlap check before creating a VPN Gateway saves hours of deployment wait and prevents costly VNet re-addressing or NAT workarounds.',
      'Chạy phép kiểm chồng lấn mười giây này trước khi tạo VPN Gateway giúp tiết kiệm hàng giờ chờ dựng cổng và tránh cảnh phải đổi dải VNet hay gánh bảng NAT về sau.',
    ],
    tns: [tn('CIDR overlap', 'chồng lấn CIDR'), tn('VPN Gateway', 'cổng VPN'), tn('local network gateway', 'cổng mạng cục bộ')],
    dau: '/** Returns names of customer sites whose CIDRs overlap vnetSpaces or another site */\nfunction conflictingHybridSites(vnetSpaces, siteNames, sitePrefixes) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function conflictingHybridSites(vnetSpaces, siteNames, sitePrefixes) {\n  function parseCidr(cidr) {\n    const slash = cidr.indexOf(\'/\');\n    const ip = cidr.slice(0, slash).split(\'.\');\n    const prefix = Number(cidr.slice(slash + 1));\n    const start = (((Number(ip[0]) * 256 + Number(ip[1])) * 256 + Number(ip[2])) * 256 + Number(ip[3]));\n    const size = Math.pow(2, 32 - prefix);\n    return [start, start + size - 1];\n  }\n  function overlaps(a, b) {\n    return a[0] <= b[1] && b[0] <= a[1];\n  }\n  const vnetRanges = vnetSpaces.map(parseCidr);\n  const siteRanges = sitePrefixes.map((list) => list.map(parseCidr));\n  const out = [];\n  for (let i = 0; i < siteNames.length; i++) {\n    let bad = false;\n    for (let k = 0; k < siteRanges[i].length && !bad; k++) {\n      const r = siteRanges[i][k];\n      for (let v = 0; v < vnetRanges.length && !bad; v++) {\n        if (overlaps(r, vnetRanges[v])) bad = true;\n      }\n      for (let j = 0; j < siteNames.length && !bad; j++) {\n        if (j === i) continue;\n        for (let m = 0; m < siteRanges[j].length && !bad; m++) {\n          if (overlaps(r, siteRanges[j][m])) bad = true;\n        }\n      }\n    }\n    if (bad) out.push(siteNames[i]);\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          ['10.20.0.0/16'],
          ['tokyo-office', 'osaka-office'],
          [['10.20.5.0/24'], ['192.168.50.0/24', '172.30.0.0/20']],
        ],
      },
      {
        args: [
          ['10.20.0.0/16'],
          ['osaka-office', 'nagoya-lab', 'fukuoka-office'],
          [['192.168.50.0/24'], ['172.30.0.0/20'], ['192.168.0.0/16']],
        ],
      },
      {
        args: [
          ['10.20.0.0/17'],
          ['site-a', 'site-b', 'site-c'],
          [['10.20.128.0/17'], ['172.30.0.0/20'], ['172.30.16.0/20']],
        ],
      },
      {
        args: [['10.20.0.0/16'], [], []],
        an: true,
      },
      {
        args: [
          ['10.20.0.0/16', '172.20.0.0/16'],
          ['corp-hq', 'host-first', 'host-last', 'host-next'],
          [['172.16.0.0/12'], ['10.20.0.0/32'], ['10.20.255.255/32'], ['10.21.0.0/32']],
        ],
        an: true,
      },
      {
        args: [
          ['10.20.0.0/16', '10.40.0.0/16'],
          ['self-dup', 'empty-site', 'multi-hit'],
          [['192.168.10.0/24', '192.168.10.128/25'], [], ['10.20.1.0/24', '10.40.2.0/24']],
        ],
        an: true,
      },
      {
        args: [
          [],
          ['hub-east', 'branch-15', 'branch-16'],
          [['172.30.0.0/20'], ['172.30.15.0/24'], ['172.30.16.0/24']],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Checks only VNet overlap and ignores site-to-site conflicts', 'Chỉ kiểm chồng lấn với VNet mà bỏ qua chồng lấn giữa các văn phòng'],
        ma: 'function conflictingHybridSites(vnetSpaces, siteNames, sitePrefixes) {\n  function parseCidr(c) {\n    const [ip, p] = c.split(\'/\');\n    const o = ip.split(\'.\').map(Number);\n    const s = (((o[0] * 256 + o[1]) * 256 + o[2]) * 256 + o[3]);\n    return [s, s + Math.pow(2, 32 - Number(p)) - 1];\n  }\n  const vr = vnetSpaces.map(parseCidr);\n  const out = [];\n  for (let i = 0; i < siteNames.length; i++) {\n    const hit = sitePrefixes[i].map(parseCidr).some((a) => vr.some((b) => a[0] <= b[1] && b[0] <= a[1]));\n    if (hit) out.push(siteNames[i]);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Checks only one-way containment inside VNet/other prefix', 'Chỉ kiểm một chiều xem dải khách có nằm trong dải kia hay không'],
        ma: 'function conflictingHybridSites(vnetSpaces, siteNames, sitePrefixes) {\n  function parseCidr(c) {\n    const [ip, p] = c.split(\'/\');\n    const o = ip.split(\'.\').map(Number);\n    const s = (((o[0] * 256 + o[1]) * 256 + o[2]) * 256 + o[3]);\n    return [s, s + Math.pow(2, 32 - Number(p)) - 1];\n  }\n  const vr = vnetSpaces.map(parseCidr);\n  const sr = sitePrefixes.map((l) => l.map(parseCidr));\n  const inside = (a, b) => a[0] >= b[0] && a[1] <= b[1];\n  const out = [];\n  for (let i = 0; i < siteNames.length; i++) {\n    let bad = false;\n    for (const a of sr[i]) {\n      if (vr.some((b) => inside(a, b))) bad = true;\n      for (let j = 0; j < siteNames.length; j++) {\n        if (j !== i && sr[j].some((b) => inside(a, b))) bad = true;\n      }\n    }\n    if (bad) out.push(siteNames[i]);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Uses strict < instead of <= on interval boundaries', 'Dùng dấu < thay vì <= ở hai đầu đoạn địa chỉ'],
        ma: 'function conflictingHybridSites(vnetSpaces, siteNames, sitePrefixes) {\n  function parseCidr(c) {\n    const [ip, p] = c.split(\'/\');\n    const o = ip.split(\'.\').map(Number);\n    const s = (((o[0] * 256 + o[1]) * 256 + o[2]) * 256 + o[3]);\n    return [s, s + Math.pow(2, 32 - Number(p)) - 1];\n  }\n  const vr = vnetSpaces.map(parseCidr);\n  const sr = sitePrefixes.map((l) => l.map(parseCidr));\n  const ov = (a, b) => a[0] < b[1] && b[0] < a[1];\n  const out = [];\n  for (let i = 0; i < siteNames.length; i++) {\n    let bad = false;\n    for (const a of sr[i]) {\n      if (vr.some((b) => ov(a, b))) bad = true;\n      for (let j = 0; j < siteNames.length; j++) {\n        if (j !== i && sr[j].some((b) => ov(a, b))) bad = true;\n      }\n    }\n    if (bad) out.push(siteNames[i]);\n  }\n  return out;\n}\n',
      },
    ],
  }),
]);
