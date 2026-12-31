import { bai, p, h, soDo, loi, link, chay, bang, mau } from './_chung.mjs';

export const parameterAppconfig = bai({
  lead: ['At two in the morning a new LabFlow feature, bookings longer than one session, starts returning errors on forty containers. The setting is baked into the image, so turning it off means a rebuild and a fifteen-minute deployment. In this lesson you move settings and secrets out of the code, give each version a name you can go back to, and switch a feature on in small steps with a brake attached.',
    'Hai giờ sáng, tính năng mới của LabFlow cho đặt phòng dài hơn một ca bắt đầu trả lỗi trên bốn mươi container. Thiết lập nằm chết trong ảnh, nên muốn tắt phải dựng lại rồi triển khai mất mười lăm phút. Trong bài này, bạn đưa cấu hình và bí mật ra khỏi mã, đặt tên cho từng phiên bản để quay về được, và bật tính năng từng nấc nhỏ có gắn phanh.'],
  noiDung: [
    h('Three stores that look alike', 'Ba nơi cất trông giống nhau'),
    p('You met Parameter Store and Secrets Manager in the Cloud AWS course. AWS AppConfig is the third member of the family, and the easiest way to keep them apart is to ask what goes wrong with the value.',
      'Ở khoá Cloud AWS, bạn đã gặp Parameter Store và Secrets Manager. AWS AppConfig là thành viên thứ ba, và cách dễ nhất để phân biệt là hỏi xem giá trị đó thường hỏng kiểu gì.'),
    bang([['The value…', 'Giá trị này…'], ['Fits in', 'Nên để ở'], ['Why', 'Vì sao']],
      [['rarely changes: a host name, a limit', 'ít khi đổi: tên máy, một giới hạn'], 'Parameter Store', ['Free standard tier, versions, paths', 'Bậc standard miễn phí, có phiên bản, đường dẫn']],
      [['must be replaced regularly: a database password', 'phải thay định kỳ: mật khẩu cơ sở dữ liệu'], 'Secrets Manager', ['Built-in rotation; $0.40 per secret per month', 'Có sẵn cơ chế xoay; 0,40 USD mỗi bí mật mỗi tháng']],
      [['can break users the moment it changes', 'vừa đổi là có thể làm hỏng việc của người dùng'], 'AppConfig', ['Validation, gradual rollout, rollback', 'Kiểm tra, bật dần, tự lùi']]),
    p('A <strong>standard</strong> parameter holds up to 4 KB, and an account can keep 10,000 of them per Region at no charge. The <strong>advanced</strong> tier raises that to 8 KB and 100,000, adds policies such as expiry reminders and sharing with other accounts, and costs $0.05 per parameter per month. You can move a parameter up, but never back down, so check the default tier of your account before a script creates two thousand of them.',
      'Một tham số bậc <strong>standard</strong> chứa tối đa 4 KB, mỗi tài khoản giữ được 10.000 cái trong một Region mà không mất tiền. Bậc <strong>advanced</strong> nâng lên 8 KB và 100.000 cái, thêm chính sách như nhắc hết hạn và chia sẻ sang tài khoản khác, giá 0,05 USD mỗi tham số mỗi tháng. Bạn nâng bậc được nhưng không hạ lại được, nên xem bậc mặc định của tài khoản trước khi một script tạo ra hai nghìn tham số.'),
    h('Names that work like folders', 'Tên đặt theo kiểu thư mục'),
    p('LabFlow names every value by product, environment, service and setting: <code>/labflow/prod/db/host</code>. With slashes in the name, one call to <code>GetParametersByPath</code> reads a whole branch, ten values per page. The path is also what you write in IAM, so a Dev server can be limited to <code>/labflow/dev/*</code> and never see Prod.',
      'LabFlow đặt tên mọi giá trị theo sản phẩm, môi trường, dịch vụ rồi tới thiết lập: <code>/labflow/prod/db/host</code>. Nhờ dấu gạch chéo, một lời gọi <code>GetParametersByPath</code> đọc được cả nhánh, mỗi trang mười giá trị. Đường dẫn cũng là thứ bạn viết trong IAM, nên máy Dev có thể bị giới hạn ở <code>/labflow/dev/*</code> và không bao giờ thấy Prod.'),
    p('Every parameter has a type. <code>String</code> is plain text, <code>StringList</code> is text separated by commas, and <code>SecureString</code> is encrypted with a KMS key before it is stored. Reading a SecureString in clear takes two permissions when you use your own key: the right to get the parameter, and <code>kms:Decrypt</code> on that key. A password saved as String by mistake stays readable in the version history, even after you overwrite it; delete the parameter and change the password.',
      'Mỗi tham số có một kiểu. <code>String</code> là chữ thường, <code>StringList</code> là chữ ngăn bằng dấu phẩy, còn <code>SecureString</code> được mã hoá bằng khoá KMS trước khi lưu. Khi dùng khoá riêng, muốn đọc rõ SecureString phải đủ hai quyền: quyền lấy tham số, và <code>kms:Decrypt</code> trên khoá đó. Mật khẩu lỡ lưu thành String vẫn đọc được trong lịch sử phiên bản dù bạn đã ghi đè; phải xoá tham số và đổi luôn mật khẩu.'),
    p('In November 2026 AWS added data types beyond plain text, so a parameter can declare that it is an <code>integer</code>, a <code>boolean</code> or an <code>ipv4-address</code>, and a value of the wrong shape is refused when it is written. That catches a letter O typed instead of a zero. It does not know that 50 bookings per person is a silly limit; that kind of check comes later in this lesson.',
      'Tháng 11/2026, AWS thêm nhiều kiểu dữ liệu ngoài chữ thường, nên tham số có thể khai mình là <code>integer</code>, <code>boolean</code> hay <code>ipv4-address</code>, và giá trị sai dạng bị từ chối ngay lúc ghi. Cách này bắt được lỗi gõ chữ O thay cho số 0. Nó không biết rằng cho mỗi người đặt 50 lượt là vô lý; phép kiểm kiểu đó nằm ở phần sau của bài.'),
    loi('To protect one password, someone adds a deny on <code>ssm:GetParameter</code> for <code>/labflow/prod/db/password</code> and leaves the path query open. AWS checks <code>GetParametersByPath</code> against the path in the request, not against each result, so a call for <code>/labflow/prod</code> still returns the password. Grant narrow paths from the start, keep sensitive values on their own branch, and restrict <code>kms:Decrypt</code> on the key.',
      'Muốn bảo vệ một mật khẩu, có người thêm lệnh cấm <code>ssm:GetParameter</code> trên <code>/labflow/prod/db/password</code> mà để ngỏ phép đọc theo đường dẫn. AWS xét <code>GetParametersByPath</code> theo đường dẫn trong lời gọi, không xét từng kết quả, nên hỏi <code>/labflow/prod</code> vẫn nhận về mật khẩu. Bạn nên cấp đường dẫn hẹp ngay từ đầu, để giá trị nhạy cảm ở nhánh riêng, và giới hạn <code>kms:Decrypt</code> trên khoá.'),
    h('A label you can move', 'Chiếc nhãn di chuyển được'),
    p('Each write creates a new version, and Parameter Store keeps the last hundred. If applications ask for the latest version, a typo reaches them at the next read. If they ask for version 3 by number, every change means editing the application. A <strong>label</strong> sits between the two: it is a name such as <code>stable</code> attached to one version, and applications request <code>/labflow/prod/max-booking:stable</code>.',
      'Mỗi lần ghi sinh ra một phiên bản mới, và Parameter Store giữ một trăm bản gần nhất. Nếu ứng dụng hỏi bản mới nhất, một lỗi gõ sẽ tới nơi ngay lần đọc kế tiếp. Nếu hỏi đích danh bản 3, mỗi lần đổi lại phải sửa ứng dụng. <strong>Nhãn</strong> (label) nằm giữa hai cách đó: một cái tên như <code>stable</code> gắn vào một phiên bản, còn ứng dụng thì hỏi <code>/labflow/prod/max-booking:stable</code>.'),
    mau('bash', `# read only, not run here
aws ssm put-parameter --name /labflow/prod/max-booking \\
  --type String --data-type integer --value 5 --overwrite

aws ssm label-parameter-version --name /labflow/prod/max-booking \\
  --parameter-version 2 --labels stable

aws ssm get-parameter --name "/labflow/prod/max-booking:stable"`,
      `# đọc hiểu, chưa chạy
aws ssm put-parameter --name /labflow/prod/max-booking \\
  --type String --data-type integer --value 5 --overwrite

aws ssm label-parameter-version --name /labflow/prod/max-booking \\
  --parameter-version 2 --labels stable

aws ssm get-parameter --name "/labflow/prod/max-booking:stable"`),
    p('The first command writes version 2 without affecting anyone. The second moves <code>stable</code> to it; a label points at exactly one version, so it leaves version 1 by itself. Going back is the same command with a different number. For encrypted values add <code>--with-decryption</code>, otherwise you receive the ciphertext and a confusing login error.',
      'Lệnh đầu ghi bản 2 mà chưa ảnh hưởng tới ai. Lệnh hai chuyển <code>stable</code> sang bản đó; mỗi nhãn chỉ trỏ tới đúng một phiên bản nên nó tự rời bản 1. Muốn quay lại thì chạy đúng lệnh đó với con số khác. Với giá trị đã mã hoá, bạn thêm <code>--with-decryption</code>, nếu không sẽ nhận về chuỗi mã hoá và một lỗi đăng nhập khó hiểu.'),
    h('When a setting deserves its own release', 'Khi một thiết lập đáng được phát hành riêng'),
    p('Moving a label still changes every reader at once. A <strong>feature flag</strong>, a switch that turns behaviour on or off without a deployment, can break users as badly as new code. <strong>AWS AppConfig</strong> treats it with the same care: check the value, release it gradually, watch an alarm, and go back automatically.',
      'Chuyển nhãn vẫn khiến mọi nơi đọc đổi cùng lúc. Một <strong>feature flag</strong>, công tắc bật tắt hành vi mà không cần triển khai, có thể làm hỏng việc của người dùng chẳng kém gì mã mới. <strong>AWS AppConfig</strong> đối xử với nó cẩn thận tương tự: kiểm giá trị, phát hành dần, canh cảnh báo, và tự quay lại.'),
    soDo('A[New flag value] --> B[Validator]\n  B -->|Invalid| X[Rejected]\n  B -->|Valid| C[20% every 6 min]\n  C --> D[Bake 30 min]\n  D --> E[Complete]\n  C -->|Alarm| R[Rollback]\n  D -->|Alarm| R',
      'A[Giá trị cờ mới] --> B[Validator]\n  B -->|Sai| X[Bị từ chối]\n  B -->|Đúng| C[20% mỗi 6 phút]\n  C --> D[Ủ 30 phút]\n  D --> E[Hoàn tất]\n  C -->|Cảnh báo| R[Lùi lại]\n  D -->|Cảnh báo| R'),
    mau('json', `{
  "version": "1",
  "flags": {
    "long_booking": {
      "name": "Bookings longer than one session",
      "attributes": {
        "maxHours": {
          "constraints": { "type": "number", "minimum": 1, "maximum": 8, "required": true }
        }
      }
    }
  },
  "values": {
    "long_booking": { "enabled": true, "maxHours": 4 }
  }
}`),
    p('<code>flags</code> describes the switch and its attributes; <code>values</code> holds the current state. The constraint is the safety rail: someone who types 40 is stopped before a single server sees it. For free-form configuration you bring your own JSON Schema or a Lambda function as a <strong>validator</strong>.',
      '<code>flags</code> mô tả công tắc và các thuộc tính; <code>values</code> giữ trạng thái hiện tại. Phần constraints là lan can: ai gõ nhầm 40 sẽ bị chặn trước khi có máy nào nhìn thấy. Với cấu hình dạng tự do, bạn tự đưa JSON Schema hoặc một hàm Lambda làm <strong>validator</strong>.'),
    p('Around that file, AppConfig has a small vocabulary. An <em>application</em> groups things for LabFlow, an <em>environment</em> is Dev or Prod and carries the CloudWatch alarms, a <em>profile</em> is the flag file, and a <em>deployment strategy</em> sets the speed. The predefined <code>AppConfig.Linear20PercentEvery6Minutes</code>, which AWS recommends for production, takes 30 minutes to reach everyone and then watches for another 30. That second period is the <strong>bake time</strong>, and an alarm in it still triggers a rollback.',
      'Xung quanh tệp đó, AppConfig có vài từ cần biết. <em>Application</em> gom mọi thứ của LabFlow, <em>environment</em> là Dev hay Prod và mang theo cảnh báo CloudWatch, <em>profile</em> là tệp cờ, còn <em>deployment strategy</em> quyết định tốc độ. Chiến lược có sẵn <code>AppConfig.Linear20PercentEvery6Minutes</code>, được AWS khuyên dùng cho môi trường thật, mất 30 phút để tới tất cả rồi canh thêm 30 phút nữa. Quãng sau gọi là <strong>thời gian ủ</strong> (bake time), cảnh báo kêu trong lúc này vẫn khiến cấu hình lùi lại.'),
    loi('The alarm on the environment watches CPU, because one already existed. The new flag makes bookings fail with error 500, CPU even drops, and the rollout reaches 100% without a word. Attach an alarm on something users feel, such as the error rate or failed bookings. Know the other edge too: an alarm in <code>INSUFFICIENT_DATA</code> also causes a rollback.',
      'Cảnh báo gắn vào environment lại theo dõi CPU, vì có sẵn cái đó. Cờ mới khiến việc đặt phòng lỗi 500, CPU còn giảm đi, và đợt phát hành lên 100% trong im lặng. Bạn gắn cảnh báo trên thứ người dùng cảm nhận được, như tỉ lệ lỗi hay số lượt đặt hỏng. Cũng nên biết chiều ngược lại: cảnh báo ở trạng thái <code>INSUFFICIENT_DATA</code> cũng làm cấu hình lùi lại.'),
    h('Reading without hammering the API', 'Đọc mà không dội vào API'),
    p('By default an account gets 40 Parameter Store reads per second, shared by three read calls. Five hundred containers starting together will be throttled. The answer for both services is a local cache. The AppConfig agent runs beside the application, as a sidecar container or a Lambda extension, polls every 45 seconds by default, and answers on <code>localhost:2772</code>. If the network drops for a while, the application continues with the last good copy.',
      'Mặc định, mỗi tài khoản có 40 lượt đọc Parameter Store mỗi giây, ba kiểu gọi đọc dùng chung. Năm trăm container khởi động cùng lúc sẽ bị chặn bớt. Với cả hai dịch vụ, cách giải quyết là bộ đệm tại chỗ. Agent của AppConfig chạy cạnh ứng dụng, dạng container phụ hoặc Lambda extension, mặc định 45 giây hỏi một lần, và trả lời ở <code>localhost:2772</code>. Mạng đứt một lúc thì ứng dụng vẫn chạy với bản tốt gần nhất.'),
    p('An old switch can hurt as well. In 2012 Knight Capital reused a retired flag for new trading software, and one of eight servers still had the old code behind it. The firm lost about 440 million dollars in 45 minutes. When a rollout is over, delete the flag and the branch of code it guarded, and never give its name to something else.',
      'Công tắc cũ cũng gây hại. Năm 2012, Knight Capital dùng lại một cờ đã bỏ cho phần mềm giao dịch mới, trong khi một trong tám máy chủ vẫn còn mã cũ đứng sau cờ đó. Công ty mất khoảng 440 triệu đô la trong 45 phút. Khi đợt bật dần đã xong, bạn xoá cờ cùng nhánh mã nó che, và đừng lấy tên đó đặt cho thứ khác.'),
  ],
  may: true, phut: 30,
  viec: [
    ['Read <code>config.js</code> and predict its first three output lines. Pay attention to which version is the latest and what the deny rule covers.', 'Đọc <code>config.js</code> rồi đoán ba dòng đầu ra đầu tiên. Bạn để ý bản mới nhất là bản nào và lệnh cấm phủ tới đâu.'],
    ['Run it. Then change the deny list so that the password can no longer leave through a path query.', 'Chạy script. Sau đó sửa danh sách cấm để mật khẩu không ra được bằng phép đọc theo đường dẫn nữa.'],
    ['Write a flag for one LabFlow feature with at least one constraint. Pick the metric for its alarm and say how long you would let it bake.', 'Viết một cờ cho một tính năng của LabFlow, có ít nhất một constraint. Chọn chỉ số cho cảnh báo và nói bạn để ủ bao lâu.'],
  ],
  giai: [
    chay(`// config.js: labels, a path query, and a gradual flag rollout with an alarm
const store = {
  "/labflow/prod/db/host":     { versions: ["db-1.example.internal"], labels: { stable: 1 } },
  "/labflow/prod/db/password": { versions: ["<hidden>"], labels: { stable: 1 } },
  "/labflow/prod/max-booking": { versions: ["3", "5", "50"], labels: { stable: 2 } },
};
const get = (name, label) => {
  const p = store[name];
  return p.versions[(label ? p.labels[label] : p.versions.length) - 1];
};
console.log("latest:", get("/labflow/prod/max-booking"), "| stable:", get("/labflow/prod/max-booking", "stable"));

// GetParametersByPath is authorized against the requested path, not each result
const deny = [
  { action: "GetParameter", path: "/labflow/prod/db/password" },
];
function byPath(path) {
  if (deny.some((d) => d.action === "GetParametersByPath" && path === d.path)) return "AccessDenied";
  return Object.keys(store).filter((n) => n.startsWith(path + "/")).map((n) => n.split("/").pop()).join(", ");
}
console.log("by path /labflow/prod:", byPath("/labflow/prod"));

const flag = { enabled: true, maxHours: 4 };
const problems = (f) => (f.maxHours >= 1 && f.maxHours <= 8 ? [] : ["maxHours must be 1..8"]);
function rollout(f, { step, every, bake, alarmAt }) {
  const bad = problems(f);
  if (bad.length) return console.log("rejected before rollout:", bad.join());
  let share = 0, minute = 0;
  while (share < 100) {
    if (alarmAt < minute + every) return console.log(\`  minute \${alarmAt}: ALARM at \${share}% -> rollback\`);
    minute += every;
    share = Math.min(100, share + step);
    console.log(\`  minute \${minute}: \${share}%\`);
  }
  if (alarmAt < minute + bake) return console.log(\`  minute \${alarmAt}: ALARM during bake -> rollback\`);
  console.log(\`  minute \${minute + bake}: complete\`);
}
rollout({ ...flag, maxHours: 40 }, { step: 20, every: 6, bake: 30 });
console.log("alarm at minute 15"); rollout(flag, { step: 20, every: 6, bake: 30, alarmAt: 15 });
console.log("alarm at minute 45"); rollout(flag, { step: 20, every: 6, bake: 30, alarmAt: 45 });`,
`latest: 50 | stable: 5
by path /labflow/prod: host, password, max-booking
rejected before rollout: maxHours must be 1..8
alarm at minute 15
  minute 6: 20%
  minute 12: 40%
  minute 15: ALARM at 40% -> rollback
alarm at minute 45
  minute 6: 20%
  minute 12: 40%
  minute 18: 60%
  minute 24: 80%
  minute 30: 100%
  minute 45: ALARM during bake -> rollback`),
    p('Someone typed 50 as version 3. Applications that read the latest version now allow 50 bookings per person; those that read <code>stable</code> still see 5. The path query returns <code>password</code> although a deny exists for it, which is the documented behaviour of the real service. To close it, deny <code>GetParametersByPath</code> on <code>/labflow/prod</code> and on the paths above it; a more lasting fix is to move secrets to a branch such as <code>/labflow/restricted/prod</code>.',
      'Ai đó gõ 50 vào bản 3. Ứng dụng đọc bản mới nhất giờ cho mỗi người đặt 50 lượt; ứng dụng đọc <code>stable</code> vẫn thấy 5. Phép đọc theo đường dẫn trả về cả <code>password</code> dù đã có lệnh cấm, đúng như tài liệu mô tả về dịch vụ thật. Muốn bịt, bạn cấm <code>GetParametersByPath</code> trên <code>/labflow/prod</code> và các đường dẫn phía trên; cách bền hơn là chuyển bí mật sang nhánh như <code>/labflow/restricted/prod</code>.'),
    p('The two alarms show why both phases matter. At minute 15 only 40% of the readers had the new value. At minute 45 everybody had it, and only the bake time saved the night. For the last task, a failed-booking rate and a bake time longer than the usual gap between two bookings is a reasonable start.',
      'Hai lần cảnh báo cho thấy vì sao cần cả hai giai đoạn. Ở phút 15, mới 40% nơi đọc nhận giá trị mới. Ở phút 45, tất cả đã nhận, và chỉ có thời gian ủ cứu được đêm đó. Với việc cuối, bạn có thể bắt đầu bằng tỉ lệ đặt phòng hỏng và thời gian ủ dài hơn khoảng cách thường thấy giữa hai lượt đặt.'),
  ],
  tuKiem: [
    [['An application may call GetParameter but fails on a SecureString encrypted with your own key. What is missing?', 'Ứng dụng có quyền GetParameter nhưng lỗi khi đọc SecureString mã hoá bằng khoá riêng. Thiếu gì?'], ['<code>kms:Decrypt</code> on that key. Reading the value and opening the encryption are checked separately.', '<code>kms:Decrypt</code> trên khoá đó. Quyền đọc giá trị và quyền giải mã được xét riêng.']],
    [['Why use a label instead of a version number?', 'Vì sao dùng nhãn thay cho số phiên bản?'], ['The application keeps asking for the same name while you decide which version it means. Moving forward or back needs no code change.', 'Ứng dụng luôn hỏi cùng một tên, còn bạn quyết định tên đó chỉ bản nào. Tiến hay lùi đều không phải sửa mã.']],
    [['When is AppConfig a better choice than Parameter Store?', 'Khi nào nên chọn AppConfig thay vì Parameter Store?'], ['When a wrong value would hurt users right away. You get validation, a gradual rollout and an automatic rollback.', 'Khi một giá trị sai làm người dùng khổ ngay. Bạn có kiểm tra, bật dần và tự lùi.']],
    [['The configuration is at 100%. Why keep watching?', 'Cấu hình đã lên 100%. Vì sao vẫn phải canh?'], ['Some errors need time or traffic to appear. During the bake time an alarm can still send everyone back to the old version.', 'Có lỗi cần thời gian hoặc lưu lượng mới lộ. Trong thời gian ủ, cảnh báo vẫn kéo mọi nơi về bản cũ được.']],
  ],
  phongVan: [
    [['Parameter Store or Secrets Manager for a database password?', 'Mật khẩu cơ sở dữ liệu để ở Parameter Store hay Secrets Manager?'], ['“If it has to rotate, Secrets Manager, since rotation for RDS is built in and the price is small next to the work it saves. For a static internal value I’d take a SecureString. In both cases I’d scope the path or ARN and use our own KMS key.”', '“Nếu phải xoay định kỳ thì Secrets Manager, vì có sẵn cơ chế xoay cho RDS và giá nhỏ so với công sức tiết kiệm được. Giá trị nội bộ ít đổi thì em dùng SecureString. Cả hai em đều giới hạn theo đường dẫn hoặc ARN và dùng khoá KMS riêng.”']],
    [['A Lambda reads its configuration on every call and is being throttled. What do you change?', 'Lambda đọc cấu hình ở mỗi lượt gọi và đang bị nghẽn. Bạn đổi gì?'], ['“I stop reading per request. The parameters and AppConfig extensions keep a local cache, so I’d use one and accept that a change takes up to a minute to arrive. If that delay isn’t acceptable, then this value probably isn’t configuration.”', '“Em bỏ kiểu đọc theo từng yêu cầu. Extension cho parameter và AppConfig có bộ đệm tại chỗ, em dùng nó và chấp nhận thay đổi tới chậm khoảng một phút. Nếu không chấp nhận được độ trễ đó thì giá trị này có lẽ không phải cấu hình.”']],
  ],
  tiep: link('aws-devops-pro', 'adp-4-6-state-inventory', '4.6 — State Manager, Inventory, Fleet Manager and OpsCenter', '4.6 — State Manager, Inventory, Fleet Manager và OpsCenter'),
  lien: [
    link('cloud-aws', 'aws-6-3-bi-mat', 'Secrets Manager and Parameter Store basics', 'Secrets Manager và Parameter Store căn bản'),
    link('aws-devops-pro', 'adp-7-5-kms-van-hanh', 'KMS in operations', 'KMS ở mức vận hành'),
    link('kubernetes', 'k8s-4-3-sealed', 'External Secrets in Kubernetes', 'External Secrets trong Kubernetes'),
    link('incident-response', 'ir-6-2-cam-mau', 'Feature flags as first aid', 'Feature flag để cầm máu'),
  ],
});
