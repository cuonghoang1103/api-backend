import { bai, p, h, soDo, loi, link, chay, mau, bang } from './_chung.mjs';

export const eksQuyen = bai({
  lead: ['It’s your second week on LabFlow and two requests arrive within an hour. Lan, a new developer, wants to read logs in staging, and <code>kubectl</code> answers “You must be logged in to the server”. Then the invoice service fails to write a PDF to S3 with AccessDenied. Both messages are about permission, so people often fix them in the same place, and that’s how a developer ends up as cluster administrator. They’re two separate doors. After this lesson you’ll know which door each error belongs to and how to open it by the smallest possible gap.',
    'Tuần thứ hai bạn vào đội LabFlow, trong một tiếng có hai yêu cầu tới liền. Lan, lập trình viên mới, cần đọc log ở staging mà <code>kubectl</code> trả lời “You must be logged in to the server”. Ngay sau đó dịch vụ hoá đơn không ghi được tệp PDF vào S3, lỗi AccessDenied. Cả hai đều là chuyện quyền nên người ta hay sửa chung một chỗ, và thế là một lập trình viên bỗng thành quản trị cụm. Thật ra đây là hai cánh cửa khác nhau. Học xong bài này, nhìn lỗi là bạn biết nó thuộc cửa nào và mở cửa đó ở mức hẹp nhất.'],
  noiDung: [
    h('Two doors, two guards', 'Hai cánh cửa, hai người gác'),
    p('The first door lets a <em>person or a pipeline</em> into the cluster. AWS checks who they are through IAM, then Kubernetes decides what they may do inside. The second door lets a <em>Pod</em> out to AWS services such as S3 or SQS. There the Pod has to prove who it is to IAM, and Kubernetes only helps with the introduction.',
      'Cửa thứ nhất cho <em>người hoặc đường ống</em> đi vào cụm. AWS kiểm danh tính qua IAM, rồi Kubernetes quyết định họ được làm gì bên trong. Cửa thứ hai cho <em>Pod</em> đi ra các dịch vụ AWS như S3 hay SQS. Lúc này Pod phải chứng minh mình là ai với IAM, còn Kubernetes chỉ đứng ra giới thiệu.'),
    soDo('L[Lan: IAM role from single sign-on] -->|access entry| C[EKS cluster]\n  C --> V[View only, namespace staging]\n  P[Pod labflow-invoice] --> S[Service account invoice-sa]\n  S -->|Pod Identity or IRSA| R[IAM role labflow-invoice]\n  R --> B[S3: put objects under invoices/]',
      'L[Lan: IAM role từ đăng nhập một lần] -->|access entry| C[Cụm EKS]\n  C --> V[Chỉ xem, namespace staging]\n  P[Pod labflow-invoice] --> S[Service account invoice-sa]\n  S -->|Pod Identity hoặc IRSA| R[IAM role labflow-invoice]\n  R --> B[S3: ghi tệp dưới invoices/]'),
    p('A quick test tells you which door you’re at. If the error comes from <code>kubectl</code>, look at the first one. If it comes from an application log and names an AWS action such as <code>s3:PutObject</code>, look at the second.',
      'Có một phép thử nhanh. Lỗi hiện ra khi gõ <code>kubectl</code> thì xem cửa thứ nhất. Lỗi nằm trong log của ứng dụng và có tên một hành động AWS như <code>s3:PutObject</code> thì xem cửa thứ hai.'),
    h('Letting Lan in to look around', 'Cho Lan vào xem'),
    p('An <strong>access entry</strong> is a record on the cluster that says “this IAM role is known here”. You attach an access policy to it, which is a ready-made set of Kubernetes permissions, and you choose a scope: the whole cluster or some namespaces. Lan’s team signs in through a shared role, so the entry points at that role and not at Lan personally. When she changes teams, she loses the role and the door closes with no edit to the cluster.',
      '<strong>Access entry</strong> là một dòng ghi trên cụm: “IAM role này được biết ở đây”. Bạn gắn vào nó một access policy, tức bộ quyền Kubernetes soạn sẵn, rồi chọn phạm vi: cả cụm hay vài namespace. Đội của Lan đăng nhập qua một role chung, nên access entry trỏ tới role đó chứ không trỏ tới cá nhân Lan. Khi Lan chuyển đội, cô mất role và cửa tự đóng, chẳng phải sửa gì trên cụm.'),
    mau('bash', `# reading exercise, not run against a real account
aws eks create-access-entry --cluster-name labflow-staging \\
  --principal-arn arn:aws:iam::111122223333:role/labflow-developer
aws eks associate-access-policy --cluster-name labflow-staging \\
  --principal-arn arn:aws:iam::111122223333:role/labflow-developer \\
  --policy-arn arn:aws:eks::aws:cluster-access-policy/AmazonEKSViewPolicy \\
  --access-scope type=namespace,namespaces=staging`,
    `# đọc hiểu, chưa chạy trên tài khoản thật
aws eks create-access-entry --cluster-name labflow-staging \\
  --principal-arn arn:aws:iam::111122223333:role/labflow-developer
aws eks associate-access-policy --cluster-name labflow-staging \\
  --principal-arn arn:aws:iam::111122223333:role/labflow-developer \\
  --policy-arn arn:aws:eks::aws:cluster-access-policy/AmazonEKSViewPolicy \\
  --access-scope type=namespace,namespaces=staging`),
    p('The first command introduces the role, and on its own it grants nothing. The second attaches the view policy and limits it to <code>staging</code>. That policy doesn’t show Secrets, which is what you want for a newcomer. If the ready-made policies don’t fit, give the entry a Kubernetes group name and write your own RBAC rules for that group.',
      'Lệnh đầu chỉ giới thiệu role với cụm, tự nó chưa cho quyền gì. Lệnh sau gắn bộ quyền xem và giới hạn trong <code>staging</code>. Bộ quyền này không cho xem Secret, đúng ý với người mới. Nếu các bộ có sẵn không vừa, bạn đặt cho access entry một tên nhóm Kubernetes rồi tự viết luật RBAC cho nhóm đó.'),
    h('The old visitor book', 'Cuốn sổ khách kiểu cũ'),
    p('Older clusters keep the guest list in a ConfigMap named <code>aws-auth</code>, inside the cluster. It’s a piece of YAML edited by hand, and one wrong indent can lock out every node and every person at once. Access entries live in the AWS API instead, so you can repair them even when nobody can log in to Kubernetes.',
      'Cụm đời cũ giữ danh sách khách trong một ConfigMap tên <code>aws-auth</code>, nằm ngay trong cụm. Đó là một đoạn YAML sửa tay, thụt lề sai một dòng là khoá ngoài cả node lẫn người. Access entry thì nằm ở phía API của AWS, nên kể cả khi không ai đăng nhập được Kubernetes, bạn vẫn sửa được.'),
    p('You move from the old way to the new in four steps. Switch the cluster to <code>API_AND_CONFIG_MAP</code>, where both lists count and the access entry wins if a role is in both. Create an entry for every line of the old list. Test each one, including the roles of nodes you manage yourself. Then empty the ConfigMap and switch to <code>API</code>. The mode only moves forward. Once you’re on <code>API</code> there’s no road back, so don’t take the last step on a Friday.',
      'Chuyển từ cũ sang mới gồm bốn bước. Đổi cụm sang <code>API_AND_CONFIG_MAP</code>, lúc này cả hai danh sách đều có hiệu lực và access entry thắng nếu một role có mặt ở cả hai. Tạo access entry cho từng dòng của danh sách cũ. Thử từng cái, kể cả role của những node bạn tự quản. Sau đó dọn ConfigMap rồi đổi sang <code>API</code>. Chế độ này chỉ đi tới. Đã sang <code>API</code> là không quay lại được, nên đừng làm bước cuối vào chiều thứ sáu.'),
    loi('A team turns on access entries, sees that administrators can still log in, and deletes <code>aws-auth</code> because it looks unused. EKS creates entries for its own managed node groups, but nobody made one for the self-managed GPU nodes. Those nodes drop to NotReady within minutes. Compare the two lists line by line before you delete anything.',
      'Một đội bật access entry, thấy quản trị viên vẫn đăng nhập được nên xoá <code>aws-auth</code> vì tưởng không ai dùng nữa. EKS tự tạo access entry cho managed node group của nó, nhưng mấy node GPU tự quản thì chưa ai tạo. Vài phút sau các node ấy chuyển sang NotReady. Hãy so hai danh sách từng dòng trước khi xoá bất cứ thứ gì.'),
    h('A Pod that carries no key', 'Pod không mang theo khoá nào'),
    p('Now the invoice service. The lazy fix is to put an access key in a Secret. It never expires, it gets copied, and it ends up in someone’s laptop. The second lazy fix is to widen the node’s role, and then every Pod on that machine can write invoices. EKS offers two proper ways, and both give the Pod short-lived credentials tied to its Kubernetes <em>service account</em>.',
      'Giờ tới dịch vụ hoá đơn. Cách lười thứ nhất là nhét một access key vào Secret. Khoá đó không hết hạn, bị chép đi chép lại rồi nằm trong máy của ai đó. Cách lười thứ hai là nới role của node, và thế là mọi Pod trên máy ấy đều ghi được hoá đơn. EKS có hai cách tử tế, cả hai đều phát cho Pod khoá tạm gắn với <em>service account</em> của nó trong Kubernetes.'),
    p('<strong>IRSA</strong> (IAM roles for service accounts) came first. The cluster issues a signed token that says who the Pod is, and IAM trusts the cluster as an identity provider. The care goes into the trust policy of the role:',
      '<strong>IRSA</strong> (IAM role cho service account) ra trước. Cụm cấp một thẻ có chữ ký ghi rõ Pod là ai, và IAM tin cụm như một bên cấp danh tính. Chỗ phải cẩn thận là trust policy của role:'),
    mau('json', `{
  "Effect": "Allow",
  "Principal": { "Federated": "arn:aws:iam::111122223333:oidc-provider/<CLUSTER_ISSUER>" },
  "Action": "sts:AssumeRoleWithWebIdentity",
  "Condition": {
    "StringEquals": {
      "<CLUSTER_ISSUER>:sub": "system:serviceaccount:billing:invoice-sa",
      "<CLUSTER_ISSUER>:aud": "sts.amazonaws.com"
    }
  }
}`),
    p('<code>sub</code> names one service account in one namespace. <code>aud</code> says the token was meant for AWS. Leave <code>sub</code> out and every service account in that cluster can take this role, including one an attacker creates in a forgotten namespace. The issuer address is unique to the cluster, so rebuilding a cluster means editing each of these policies.',
      '<code>sub</code> chỉ đích danh một service account trong một namespace. <code>aud</code> cho biết thẻ này phát ra để dùng với AWS. Bỏ quên <code>sub</code> thì mọi service account trong cụm đều nhận được role, kể cả cái mà kẻ tấn công tạo trong một namespace bị bỏ quên. Địa chỉ bên cấp thẻ là của riêng từng cụm, nên dựng lại cụm là phải sửa lại từng chính sách như thế này.'),
    p('<strong>EKS Pod Identity</strong> is newer and simpler, and AWS now recommends it where it works. An agent on each node hands out the credentials. The role trusts one fixed principal, <code>pods.eks.amazonaws.com</code>, with the actions <code>sts:AssumeRole</code> and <code>sts:TagSession</code>. You then create an association: this cluster, this namespace, this service account, this role. The same role works in the next cluster without touching its trust policy.',
      '<strong>EKS Pod Identity</strong> mới hơn, đơn giản hơn, và AWS nay khuyên dùng ở những chỗ nó chạy được. Trên mỗi node có một agent phát khoá tạm. Role chỉ cần tin một bên cố định là <code>pods.eks.amazonaws.com</code> với hai hành động <code>sts:AssumeRole</code> và <code>sts:TagSession</code>. Sau đó bạn tạo một liên kết: cụm này, namespace này, service account này, role này. Sang cụm khác, role đó dùng lại được mà không phải sửa trust policy.'),
    bang([['Question', 'Câu hỏi'], 'IRSA', 'Pod Identity'],
      [['Where it runs', 'Chạy ở đâu'], ['EC2 nodes, Fargate, clusters outside EKS', 'Node EC2, Fargate, cả cụm ngoài EKS'], ['EKS Linux nodes on EC2 only', 'Chỉ node Linux EC2 của EKS']],
      [['Set-up per cluster', 'Phải làm cho mỗi cụm'], ['An OIDC provider, and policies that name the cluster', 'Một OIDC provider và chính sách có ghi tên cụm'], ['An agent add-on (built in with Auto Mode)', 'Một add-on agent (Auto Mode có sẵn)']],
      [['Growth limit', 'Giới hạn khi lớn'], ['Trust policy size: about 4 to 8 clusters per role', 'Độ dài trust policy: khoảng 4 tới 8 cụm mỗi role'], ['5,000 associations per cluster', '5.000 liên kết mỗi cụm']],
      [['Another AWS account', 'Sang tài khoản AWS khác'], ['Trust the issuer from the other account', 'Tài khoản kia tin trực tiếp bên cấp thẻ'], ['A second “target” role', 'Thêm một role đích thứ hai']]),
    loi('Someone creates a Pod Identity association but forgets the old IRSA annotation on the service account. The SDK looks for credentials in a fixed order and finds the IRSA token first, so the application keeps using the old role while the console shows the new one. Remove the annotation, restart the Pods, then ask AWS who you are from inside the Pod with <code>aws sts get-caller-identity</code>.',
      'Có người tạo liên kết Pod Identity mà quên gỡ chú thích IRSA cũ trên service account. SDK tìm khoá theo thứ tự cố định và gặp thẻ IRSA trước, nên ứng dụng vẫn dùng role cũ trong khi console hiện role mới. Bạn gỡ chú thích, khởi động lại Pod, rồi từ trong Pod hỏi AWS mình đang là ai bằng <code>aws sts get-caller-identity</code>.'),
    p('Whichever you pick, one service gets one service account and one role. Finish by blocking the node’s metadata address, as in lesson 10.1. If you skip that, a Pod with a narrow role can still step sideways and borrow the wider role of its node.',
      'Chọn cách nào thì cũng giữ quy tắc: mỗi dịch vụ một service account, một role. Làm xong nhớ chặn địa chỉ siêu dữ liệu của node như bài 10.1. Bỏ bước này thì Pod dù có role hẹp vẫn lách sang mượn role rộng hơn của node.'),
  ],
  may: true, phut: 30,
  viec: [
    ['Sort these four errors by door: kubectl says “Forbidden: cannot list pods”; the app log says AccessDenied on <code>sqs:SendMessage</code>; a new node never joins; a CI job gets “You must be logged in to the server”.', 'Xếp bốn lỗi sau theo cửa: kubectl báo “Forbidden: cannot list pods”; log ứng dụng báo AccessDenied ở <code>sqs:SendMessage</code>; một node mới mãi không vào cụm; một job CI nhận “You must be logged in to the server”.'],
    ['Four trust policies are in the script. Before running it, predict which service accounts each one lets in.', 'Trong script có bốn trust policy. Trước khi chạy, đoán xem mỗi cái cho những service account nào vào.'],
    ['Write the smallest S3 permission for the invoice service: it only adds files under <code>invoices/</code>. Then list what it deliberately can’t do.', 'Viết quyền S3 nhỏ nhất cho dịch vụ hoá đơn: nó chỉ thêm tệp dưới <code>invoices/</code>. Sau đó kể ra những việc nó cố ý không làm được.'],
  ],
  giai: [
    p('“Forbidden” means the person got through the first door but has no permission in that namespace, so check the policy scope or RBAC. The SQS error is the second door. The node and the CI job are both the first door: neither role has a working access entry. A node that never joins can also have a network cause, so check that the role is listed and then check the route to the API endpoint.',
      '“Forbidden” nghĩa là người đó đã qua cửa thứ nhất nhưng không có quyền trong namespace, nên xem phạm vi của policy hoặc RBAC. Lỗi SQS là cửa thứ hai. Node và job CI đều thuộc cửa thứ nhất: role của chúng chưa có access entry đúng. Riêng node không vào được cụm còn có thể do mạng, nên kiểm role trước rồi kiểm đường tới endpoint của API.'),
    chay(`const good = {
  "StringEquals": {
    "oidc:sub": "system:serviceaccount:billing:invoice-sa",
    "oidc:aud": "sts.amazonaws.com",
  },
};
const wideOpen = { "StringEquals": { "oidc:aud": "sts.amazonaws.com" } };
const starEquals = {
  "StringEquals": { "oidc:sub": "system:serviceaccount:billing:*" },
};
const starLike = {
  "StringLike": { "oidc:sub": "system:serviceaccount:billing:*" },
};
const like = (pattern, text) =>
  new RegExp("^" + pattern.split("*").map((s) => s.replace(/[.+?^$()|[\\]\\\\]/g, "\\\\$&")).join(".*") + "$").test(text);

function allowed(condition, token) {
  return Object.entries(condition).every(([operator, pairs]) =>
    Object.entries(pairs).every(([key, want]) => {
      const have = token[key.split(":")[1]];
      return operator === "StringLike" ? like(want, have) : want === have;
    }));
}
const pod = (namespace, account) => ({
  sub: \`system:serviceaccount:\${namespace}:\${account}\`, aud: "sts.amazonaws.com",
});
const pods = { "billing/invoice-sa": pod("billing", "invoice-sa"),
  "billing/default": pod("billing", "default"), "staging/invoice-sa": pod("staging", "invoice-sa") };
for (const [name, rule] of Object.entries({ good, wideOpen, starEquals, starLike }))
  console.log(name.padEnd(11), Object.entries(pods)
    .map(([who, token]) => who + "=" + (allowed(rule, token) ? "ALLOW" : "deny")).join("  "));`, `good        billing/invoice-sa=ALLOW  billing/default=deny  staging/invoice-sa=deny
wideOpen    billing/invoice-sa=ALLOW  billing/default=ALLOW  staging/invoice-sa=ALLOW
starEquals  billing/invoice-sa=deny  billing/default=deny  staging/invoice-sa=deny
starLike    billing/invoice-sa=ALLOW  billing/default=ALLOW  staging/invoice-sa=deny`),
    p('Only the first policy does what we want. The second forgot <code>sub</code>, and all three service accounts get in. The third looks strict but matches nobody, because <code>StringEquals</code> treats the star as an ordinary character. The fourth uses <code>StringLike</code>, which opens the role to the <code>default</code> account of the namespace too. Any Pod there that didn’t ask for an identity would receive one.',
      'Chỉ chính sách đầu làm đúng ý. Cái thứ hai quên <code>sub</code>, cả ba service account đều vào được. Cái thứ ba trông rất chặt mà chẳng khớp ai, vì <code>StringEquals</code> coi dấu sao là một ký tự bình thường. Cái thứ tư dùng <code>StringLike</code>, mở role cho cả service account <code>default</code> của namespace. Nghĩa là Pod nào ở đó chưa xin danh tính cũng tự nhiên có một cái.'),
    mau('json', `{
  "Effect": "Allow",
  "Action": "s3:PutObject",
  "Resource": "arn:aws:s3:::labflow-billing-example/invoices/*"
}`),
    p('It can’t read or delete invoices, list the bucket or write elsewhere. An overwrite is still possible with PutObject, so turn on versioning for the bucket. If the bucket uses a KMS key you manage, the role also needs to use that key, and that’s the usual reason a correct S3 policy still returns AccessDenied.',
      'Quyền này không đọc, không xoá được hoá đơn, không liệt kê bucket, không ghi ra chỗ khác. PutObject vẫn ghi đè được tệp cũ, nên bạn bật thêm versioning cho bucket. Nếu bucket dùng khoá KMS tự quản, role còn cần quyền dùng khoá đó, và đây là lý do thường gặp khiến chính sách S3 đúng mà vẫn AccessDenied.'),
  ],
  tuKiem: [
    [['Lan can run <code>kubectl get pods</code> in staging. Does that let her Pod read S3?', 'Lan chạy được <code>kubectl get pods</code> ở staging. Vậy Pod của Lan có đọc được S3 không?'], ['No. Her access covers people entering the cluster. The Pod uses the role linked to its own service account, and without one it has no AWS permission of its own.', 'Không. Quyền của Lan là quyền của người vào cụm. Pod dùng role gắn với service account của chính nó, chưa gắn thì bản thân Pod không có quyền AWS nào.']],
    [['Why does the order of steps matter when leaving <code>aws-auth</code>?', 'Vì sao thứ tự các bước lại quan trọng khi bỏ <code>aws-auth</code>?'], ['The change to API mode can’t be undone, and any role without an access entry loses the cluster at that moment. Running both lists together gives you time to test every role, including nodes you manage.', 'Đổi sang chế độ API là không quay lại được, và role nào chưa có access entry sẽ mất cụm ngay lúc đó. Chạy song song hai danh sách cho bạn thời gian thử từng role, kể cả node tự quản.']],
    [['A service runs on Fargate. IRSA or Pod Identity?', 'Dịch vụ chạy trên Fargate. Dùng IRSA hay Pod Identity?'], ['IRSA. Pod Identity depends on an agent running on EC2 Linux nodes and doesn’t support Fargate. Many teams therefore use both, with Pod Identity as the default.', 'IRSA. Pod Identity dựa vào agent chạy trên node Linux EC2 nên chưa hỗ trợ Fargate. Vì vậy nhiều đội dùng cả hai, mặc định là Pod Identity.']],
    [['Both credentials exist for one Pod. Which role does the app use?', 'Một Pod có cả hai loại khoá. Ứng dụng dùng role nào?'], ['The one the SDK finds first, and the IRSA token comes earlier in the default order. Check with get-caller-identity inside the Pod, and leave only one mechanism in place.', 'Role mà SDK tìm thấy trước, và thẻ IRSA đứng trước trong thứ tự mặc định. Kiểm bằng get-caller-identity ngay trong Pod, rồi chỉ giữ lại một cách.']],
  ],
  phongVan: [
    [['How does a Pod on EKS access S3 securely?', 'Pod trên EKS truy cập S3 sao cho an toàn?'], ['“Through its service account, with temporary credentials. I use Pod Identity on EC2 nodes, and IRSA for Fargate or where it’s already in place. Each service has its own role limited to its prefix. With IRSA I always check the sub condition, because without it any Pod in the cluster can take the role. I also block node metadata so nobody can go around it.”', '“Qua service account, bằng khoá tạm ạ. Em dùng Pod Identity trên node EC2, còn IRSA cho Fargate hoặc nơi đã có sẵn. Mỗi dịch vụ một role riêng, giới hạn đúng thư mục của nó. Với IRSA em luôn kiểm điều kiện sub, vì thiếu nó thì Pod nào trong cụm cũng nhận được role. Em chặn thêm siêu dữ liệu của node để không ai đi vòng.”']],
    [['A teammate wants cluster-admin to debug faster. What do you do?', 'Đồng nghiệp xin quyền cluster-admin để gỡ lỗi cho nhanh. Em làm gì?'], ['“I ask what they need to see. Usually it’s logs and events in one namespace, and a view policy scoped to that namespace covers it. If they need to change something in an incident, I’d use a separate role for a limited time, with the audit log on. I explain the reason, because a flat no only sends people looking for a shortcut.”', '“Em hỏi bạn ấy cần xem gì. Thường chỉ là log và event trong một namespace, bộ quyền xem giới hạn ở namespace đó là đủ. Nếu cần sửa trong lúc có sự cố, em dùng một role riêng, có thời hạn, bật audit log. Em cũng nói rõ lý do, vì từ chối cụt lủn thì người ta sẽ đi tìm đường tắt.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-10-3-eks-nang-cap', 'Lesson 10.3: upgrade the cluster before the calendar does it for you.', 'Bài 10.3: nâng cấp cụm trước khi lịch hỗ trợ làm thay bạn.'),
  lien: [link('kubernetes', 'k8s-8-1-rbac', 'Kubernetes · RBAC', 'Kubernetes · RBAC'),
    link('kubernetes-admin-cka', 'cka-5-4-rbac-quan-tri', 'Kubernetes Admin · RBAC for operators', 'Quản trị Kubernetes · RBAC cho người vận hành'),
    link('cloud-aws', 'aws-1-6-oidc', 'Cloud AWS · OIDC without keys', 'Cloud AWS · OIDC không cần khoá'),
    link('cloud-container-security', 'ccs-1-3-metadata', 'Container security · Metadata theft', 'Bảo mật container · Lấy cắp siêu dữ liệu')],
});
