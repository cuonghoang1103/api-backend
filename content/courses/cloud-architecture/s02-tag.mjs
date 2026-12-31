import { bai, p, h, soDo, loi, link, mau, chay, bang } from './_chung.mjs';

export const nhan = bai({
  lead: ['The monthly bill has jumped above 4,000 units. An unattached disk is still costing money. Its name is “last-test” and nobody knows whether it contains customer data. Deleting it could destroy the only copy of an important file. You’ll design a tagging convention and build a local check that catches two mistakes before deployment.',
    'Hoá đơn tháng vượt 4.000 đơn vị. Một ổ đĩa rời vẫn tính tiền. Nó tên “last-test” và chẳng ai biết bên trong có dữ liệu khách hàng không. Xoá đi có thể mất bản duy nhất của một tệp quan trọng. Bạn sẽ thiết kế quy ước gắn nhãn và viết bộ kiểm tra cục bộ bắt hai lỗi trước khi triển khai.'],
  noiDung: [
    h('The four fields on the label', 'Bốn ô trên tấm nhãn'),
    p('A warehouse receives thousands of boxes from different departments. The clerk needs to know who owns each box, whether it contains samples, who pays for storage and how carefully to handle it. A cloud tag is a key and value attached to a resource. Agree on those four fields before the first team creates anything.',
      'Kho hàng nhận hàng nghìn thùng từ nhiều phòng ban. Thủ kho cần biết ai phụ trách, bên trong là hàng mẫu hay hàng thật, ai trả tiền lưu kho và cần bảo vệ tới mức nào. Thẻ (tag) trên đám mây là cặp khoá và giá trị gắn vào tài nguyên. Hãy chốt bốn ô ấy trước khi đội đầu tiên tạo tài nguyên.'),
    bang([['Key','Khoá'],['Example','Ví dụ'],['Purpose','Mục đích']],
      ['owner','team-checkout',['Support team','Đội phụ trách']],
      ['env','dev',['Environment','Môi trường']],
      ['cost-center','cc-17',['Budget code','Mã ngân sách']],
      ['data-class','internal',['Sensitivity','Độ nhạy']]),
    p('Use a team name or shared contact for owner. A person can change jobs while the disk stays behind. For env, agree on dev, staging, prod and sandbox. A schedule can then select the test machines that are safe to stop. Match cost-center to the finance ledger so that the team recognizes its own spending.',
      'Với owner, hãy dùng tên đội hay địa chỉ liên hệ chung. Một người có thể chuyển việc trong khi ổ đĩa vẫn còn. Với env, thống nhất dev, staging, prod và sandbox. Từ đó lịch tự động chọn được máy thử có thể tắt. Mã cost-center cần khớp sổ kế toán để đội nhận ra chi phí của mình.'),
    p('For data-class, use public, internal, confidential and restricted. Agree on what each level means before automating a response. A restricted label might trigger a review of encryption and access. A public label on an image tells you about the data classification, not whether the bucket should be open to everyone.',
      'Với data-class, dùng public cho công khai, internal cho nội bộ, confidential cho bảo mật và restricted cho hạn chế nghiêm ngặt. Hãy thống nhất ý nghĩa trước khi tự động xử lý. Nhãn restricted có thể kích hoạt rà soát mã hoá và quyền. Nhãn public trên ảnh mô tả dữ liệu, còn chuyện mở cả kho cho mọi người cần quyết định riêng.'),
    h('From agreement to enforcement', 'Từ quy ước tới thực thi'),
    p('A tag taxonomy is the shared naming convention. Use lowercase keys, hyphens and consistent values. Then set defaults in infrastructure code, for example through the Terraform AWS provider’s default_tags. Review the generated plan. A disk, a snapshot and a public address may have different tagging behavior from the VM that uses them.',
      'Quy chuẩn nhãn (tag taxonomy) thống nhất cách đặt tên. Bạn có thể dùng chữ thường, dấu gạch nối và tập giá trị cố định. Sau đó đặt mặc định trong mã hạ tầng, chẳng hạn default_tags của bộ kết nối AWS cho Terraform. Hãy xem bản kế hoạch sinh ra. Đĩa, bản chụp và địa chỉ công khai có thể được gắn thẻ khác máy ảo dùng chúng.'),
    soDo('A[Defaults] --> B[Create request]\n  B --> C[Check keys]\n  C --> D[Check values]\n  D --> E[Inventory]\n  E --> F[Cost report]',
      'A[Mặc định] --> B[Yêu cầu tạo]\n  B --> C[Kiểm tra khoá]\n  C --> D[Kiểm tra giá trị]\n  D --> E[Danh mục]\n  E --> F[Báo cáo phí]'),
    p('A tag policy can standardize the spelling of a key and the values used with it. The example in the exercise describes env and data-class. For enforcement, check the supported resource types and the configured enforcement mode. A report of noncompliance and a rejected request have very different consequences for a team waiting to deploy.',
      'Chính sách nhãn (tag policy) có thể chuẩn hoá cách viết khoá và giá trị. Ví dụ trong bài tập mô tả env và data-class. Muốn cưỡng chế, hãy kiểm tra loại tài nguyên được hỗ trợ và chế độ áp dụng. Báo cáo sai chuẩn và từ chối yêu cầu có hậu quả rất khác với đội đang chờ triển khai.'),
    loi('A developer assumes a policy on env guarantees that every VM has the key. A request with no tags at all slips through a value check. Add a required-key check to the deployment pipeline and consider an SCP using request tags where the create operation supports them.',
      'Lập trình viên nghĩ chính sách về env bảo đảm mọi máy đều có khoá này. Yêu cầu bỏ trống mọi thẻ có thể lọt qua bước kiểm tra giá trị. Hãy kiểm tra khoá bắt buộc trong đường ống và cân nhắc SCP xét thẻ của yêu cầu khi thao tác tạo hỗ trợ.'),
    p('For each required key, test a request missing just that key. Also test a request with all four missing. If a policy combines several missing-key tests in one condition, check whether it catches one missing value or only the case where all are absent. Continue scanning older resources after rollout.',
      'Với mỗi khoá bắt buộc, hãy thử yêu cầu chỉ thiếu khoá ấy. Thử thêm trường hợp thiếu cả bốn. Nếu chính sách gộp nhiều phép thử trong một điều kiện, hãy xem nó bắt được một giá trị thiếu hay chỉ khi thiếu hết. Sau khi áp dụng, tiếp tục quét tài nguyên cũ.'),
    h('Why the bill still has a blank row', 'Vì sao hoá đơn vẫn còn dòng trống?'),
    p('A resource tag and a billing dimension are separate steps. Activate the relevant cost allocation tags for reporting. Check the time range covered by the report. Historical backfill cannot recover a tag that was never present. Keep unallocated spending visible instead of forcing it into an arbitrary team’s total.',
      'Gắn thẻ tài nguyên và đưa thẻ vào hoá đơn là hai bước. Hãy kích hoạt thẻ phân bổ chi phí (cost allocation tags) cần báo cáo. Kiểm tra khoảng thời gian báo cáo bao phủ. Điền lại dữ liệu quá khứ không thể khôi phục thẻ chưa từng có. Hãy giữ riêng khoản chưa phân bổ thay vì gán bừa cho một đội.'),
    p('Suppose the report shows 3,200 units for checkout, 600 for search and 200 unallocated. The total is 4,000. The unexplained share is 200 ÷ 4,000 = 5%. If one team used Env and another env, separate report rows can hide a pattern. Check the spelling and inspect the disks and snapshots left behind after deletion.',
      'Giả sử báo cáo ghi 3.200 đơn vị cho thanh toán, 600 cho tìm kiếm và 200 chưa phân bổ. Tổng là 4.000. Phần chưa rõ chiếm 200 ÷ 4.000 = 5%. Nếu một đội dùng Env còn đội kia dùng env thì báo cáo tách dòng. Hãy kiểm tra cách viết và rà đĩa cùng bản chụp còn lại sau khi xoá máy.'),
    p('Showback reports spending to each team. Chargeback assigns the expense to its budget. Both require a consistent allocation rule. For example, running a test server ten hours on each weekday takes 50 hours a week. Compared with 168 hours continuously, that avoids 118 hours, about 70% of runtime. The storage bill can remain.',
      'Showback báo chi phí cho từng đội. Chargeback hạch toán vào ngân sách của đội. Cả hai cần quy tắc phân bổ thống nhất. Ví dụ máy thử chạy mười giờ mỗi ngày làm việc thì hết 50 giờ một tuần. So với chạy liên tục 168 giờ, bạn giảm 118 giờ, khoảng 70% thời gian chạy. Tiền lưu trữ vẫn có thể còn.'),
    p('Before automating shutdown, confirm that the owner agrees to the schedule and that the machine has no overnight jobs. Check the next morning that the service can start again.',
      'Trước khi hẹn tắt máy, hãy xác nhận đội phụ trách đồng ý và máy không có tác vụ đêm. Sáng hôm sau cần kiểm tra dịch vụ khởi động lại được.'),
    h('Who can change a security label?', 'Ai được đổi nhãn bảo mật?'),
    p('Attribute-based access control (ABAC) uses properties such as a team or environment to decide access. A developer who can manage dev machines should not be able to relabel a production machine as dev. Protect changes to governance tags, check the relevant tag keys in policies and monitor changes in audit logs.',
      'Kiểm soát truy cập theo thuộc tính (ABAC) dùng thông tin như đội hay môi trường để xét quyền. Người quản lý máy dev không được tự đổi nhãn máy sản xuất thành dev. Hãy bảo vệ thao tác đổi nhãn quản trị, kiểm tra khoá liên quan trong chính sách và giám sát thay đổi qua nhật ký kiểm toán.'),
    p('Think back to the excessive permissions in the Capital One incident. A label can help you identify sensitive data and apply controls consistently. You still need to check what the workload identity can read and whether someone with that identity can change the label.',
      'Hãy nhớ chuyện quyền quá rộng trong sự cố Capital One. Nhãn giúp nhận diện dữ liệu nhạy cảm và áp kiểm soát thống nhất. Bạn vẫn cần kiểm tra danh tính ứng dụng đọc được gì và người giữ danh tính ấy có sửa được nhãn không.'),
  ],
  may: true, phut: 30,
  viec: [
    ['Write the four fields for your own project. Define the allowed values for env and data-class in JSON.', 'Viết bốn ô cho dự án của bạn. Khai báo giá trị hợp lệ của env và data-class trong JSON.'],
    ['Prepare five sample resources. Omit the budget code on one and use uppercase DEV on another. Predict the failures.', 'Chuẩn bị năm tài nguyên giả. Bỏ mã ngân sách ở một tài nguyên và dùng DEV viết hoa ở tài nguyên khác. Dự đoán lỗi.'],
    ['Save the solution as tags.js and run node tags.js. Compare the three valid rows and two errors with your prediction.', 'Lưu lời giải thành tags.js rồi chạy node tags.js. Đối chiếu ba dòng hợp lệ và hai lỗi với dự đoán.'],
  ],
  giai: [
    mau('json', JSON.stringify({
      tags: {
        env: { tag_key: { '@@assign': 'env' }, tag_value: { '@@assign': ['dev', 'staging', 'prod', 'sandbox'] } },
        'data-class': { tag_key: { '@@assign': 'data-class' }, tag_value: { '@@assign': ['public', 'internal', 'confidential', 'restricted'] } },
      },
    }, null, 2)),
    p('The policy object uses the tag policy document structure. The defaults are local examples, and the loop adds a separate required-key check. This is a local validator for the five examples. It makes no cloud requests.',
      'Đối tượng policy dùng cấu trúc tài liệu chính sách nhãn. Giá trị mặc định là ví dụ cục bộ, còn vòng lặp thêm bước kiểm tra khoá bắt buộc. Bộ kiểm tra chỉ xét năm ví dụ, không gọi đám mây.'),
    chay(`const policy = {
  tags: {
    env: {
      tag_key: { "@@assign": "env" },
      tag_value: { "@@assign": ["dev", "staging", "prod", "sandbox"] }
    },
    "data-class": {
      tag_key: { "@@assign": "data-class" },
      tag_value: { "@@assign": ["public", "internal", "confidential", "restricted"] }
    }
  }
};
const defaults = { owner: "team-checkout", env: "dev",
  "cost-center": "cc-17", "data-class": "internal" };
const items = [
  ["api", defaults], ["disk", defaults],
  ["images", { ...defaults, "data-class": "public" }],
  ["test", { owner: "team-checkout", env: "dev", "data-class": "internal" }],
  ["worker", { ...defaults, env: "DEV" }]
];
for (const [name, tags] of items) {
  const errors = [];
  for (const key of Object.keys(defaults)) {
    if (!tags[key]) errors.push("missing " + key);
    else if (policy.tags[key] &&
      !policy.tags[key].tag_value["@@assign"].includes(tags[key])) {
      errors.push("invalid " + key);
    }
  }
  console.log(name, errors.join(", ") || "OK");
}`, `api OK
disk OK
images OK
test missing cost-center
worker invalid env`),
    p('The test machine lacks cost-center. The worker has an env value outside the allowed list. The image store overrides the default classification with a valid value. Before accepting this override, check that the contents are actually public.',
      'Máy thử thiếu cost-center. Tiến trình worker có env ngoài danh sách cho phép. Kho ảnh thay phân loại mặc định bằng giá trị hợp lệ. Trước khi duyệt, cần kiểm tra nội dung thực sự công khai.'),
  ],
  tuKiem: [
    [['Why use a team for owner?', 'Vì sao dùng tên đội cho owner?'], ['A shared contact can survive a change of personnel.', 'Địa chỉ chung vẫn dùng được khi thay nhân sự.']],
    [['Why activate billing tags?', 'Vì sao kích hoạt thẻ hoá đơn?'], ['A resource label alone does not make it a cost reporting dimension.', 'Gắn nhãn tài nguyên chưa đủ để dùng nhãn làm chiều báo cáo chi phí.']],
    [['Can a value rule catch an absent key?', 'Luật giá trị có bắt được khoá thiếu không?'], ['Check presence separately. There may be no value to evaluate.', 'Hãy kiểm tra sự hiện diện riêng vì có thể không có giá trị để xét.']],
    [['What makes ABAC risky?', 'ABAC có rủi ro gì?'], ['Someone who can edit a protected attribute may be able to expand their own access.', 'Người sửa được thuộc tính bảo vệ có thể tự mở rộng quyền.']],
  ],
  phongVan: [
    [['How do you handle an unowned disk?', 'Em xử lý ổ đĩa vô chủ thế nào?'], ['“I’d trace its history and attachments, identify the data and ask the responsible team to confirm retention. Then I’d record the decision and fix the missing tag.”', '“Em sẽ xem lịch sử và nơi từng gắn đĩa, xác định dữ liệu rồi nhờ đội phụ trách xác nhận thời hạn lưu. Sau đó em ghi quyết định và sửa nhãn thiếu.”']],
    [['How do you enforce four tags?', 'Em bắt buộc bốn nhãn thế nào?'], ['“I’d set defaults in code, check the request before deployment and audit the resulting inventory. I’d test each missing key separately.”', '“Em đặt mặc định trong mã, kiểm tra yêu cầu trước triển khai rồi rà danh mục thực tế. Em sẽ thử thiếu từng khoá riêng.”']],
  ],
  tiep: link('cloud-architecture','cloudarch-2-6-azure-gcp-to-chuc','Compare the organization trees across providers.','Đối chiếu cây tổ chức giữa các hãng.'),
  lien: [link('cloud-aws','aws-1-3-toi-thieu','Cloud AWS · Least privilege','Cloud AWS · Quyền tối thiểu')],
});
