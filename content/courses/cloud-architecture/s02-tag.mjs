import { bai, p, h, soDo, loi, link, mau, chay, bang } from './_chung.mjs';

export const nhan = bai({
  lead: ['The monthly bill has jumped above 4,000 units. An unattached disk is still costing money. Its name is “last-test” and nobody knows whether it contains customer data. Deleting it could destroy the only copy of an important file. You’ll design a tagging convention and build a local check that catches two mistakes before deployment.',
    'Hoá đơn tháng vượt 4.000 đơn vị. Một ổ đĩa rời vẫn tính tiền. Nó tên “last-test” và chẳng ai biết bên trong có dữ liệu khách hàng không. Xoá đi có thể mất bản duy nhất của một tệp quan trọng. Bạn sẽ thiết kế quy ước gắn nhãn và viết bộ kiểm tra cục bộ bắt hai lỗi trước khi triển khai.'],
  noiDung: [
    h('The four fields on the label', 'Bốn ô trên tấm nhãn'),
    p('A warehouse clerk would hesitate to accept an unmarked box. Before deciding where to put it, they need to know who owns it, whether it contains samples, who pays for storage and how sensitive the contents are. On a cloud resource, a tag records one such fact as a key and value. LabFlow can use four tags to answer those questions for a disk or a bucket.',
      'Thủ kho khó nhận một thùng hàng trắng trơn vì chưa biết ai phụ trách, bên trong là hàng mẫu hay hàng thật, ai trả tiền lưu kho và cần bảo vệ tới mức nào. Trên đám mây, mỗi thẻ (tag) ghi một thông tin dưới dạng cặp khoá và giá trị. LabFlow có thể dùng bốn thẻ để trả lời các câu hỏi ấy cho một ổ đĩa hay kho dữ liệu.'),
    bang([['Key','Khoá'],['Example','Ví dụ'],['Purpose','Mục đích']],
      ['owner','team-checkout',['Support team','Đội phụ trách']],
      ['env','dev',['Environment','Môi trường']],
      ['cost-center','cc-17',['Budget code','Mã ngân sách']],
      ['data-class','internal',['Sensitivity','Độ nhạy']]),
    p('The owner field works best when it points to a team or shared contact. The disk may outlast the engineer who created it. The env field distinguishes dev, staging, prod and sandbox, so a nightly job can find the test machines it may stop. The cost-center value connects each item to the budget code that finance recognizes.',
      'Ô owner nên ghi tên đội hoặc địa chỉ liên hệ chung vì ổ đĩa có thể còn mãi sau khi người tạo chuyển việc. Ô env phân biệt dev, staging, prod và sandbox để tác vụ ban đêm biết máy thử nào có thể tắt. Giá trị cost-center nối từng khoản chi với mã ngân sách mà kế toán dùng.'),
    p('The last field, data-class, describes sensitivity. The team might classify a room photo as public, a staff timetable as internal, a booking record as confidential and payment details as restricted. Those classifications guide access reviews. A public image can still live in a private bucket and be served through the application.',
      'Ô cuối là data-class, dùng để phân loại độ nhạy. Đội có thể xếp ảnh phòng vào public, lịch nhân viên vào internal, lượt đặt vào confidential và thông tin thanh toán vào restricted. Cách phân loại ấy giúp đội rà quyền. Ảnh công khai vẫn có thể nằm trong kho riêng rồi được ứng dụng phục vụ cho người xem.'),
    h('From agreement to enforcement', 'Từ quy ước tới thực thi'),
    p('Once the teams agree on lowercase keys, hyphens and a fixed vocabulary, they have a tag taxonomy. The Terraform AWS provider’s default_tags can fill in common values. A reviewer still needs to look at the plan. The disk and snapshot may not receive the same tags as the machine, and they can keep costing money after the machine is gone.',
      'Khi các đội thống nhất khoá viết thường, dùng gạch nối và chọn giá trị trong danh sách chung, họ đã có quy chuẩn nhãn (tag taxonomy). Khối default_tags của bộ kết nối AWS cho Terraform có thể điền các giá trị mặc định. Người duyệt vẫn cần xem bản kế hoạch vì đĩa và bản chụp có thể thiếu thẻ của máy, rồi tiếp tục phát sinh phí sau khi máy đã bị xoá.'),
    soDo('A[Defaults] --> B[Create request]\n  B --> C[Check keys]\n  C --> D[Check values]\n  D --> E[Inventory]\n  E --> F[Cost report]',
      'A[Mặc định] --> B[Yêu cầu tạo]\n  B --> C[Kiểm tra khoá]\n  C --> D[Kiểm tra giá trị]\n  D --> E[Danh mục]\n  E --> F[Báo cáo phí]'),
    p('The tag policy in the exercise describes acceptable values for env and data-class. It has no enforced_for section, so it only reports noncompliance. For supported resources, enforced_for can reject a value such as DEV. That check still cannot catch a missing key because there is no value to compare.',
      'Chính sách nhãn trong bài tập mô tả giá trị hợp lệ của env và data-class. Mẫu không có enforced_for nên chỉ báo cáo sai chuẩn. Với tài nguyên được hỗ trợ, enforced_for có thể từ chối giá trị như DEV. Phép kiểm này vẫn bỏ sót khoá bị thiếu vì không có giá trị nào để so sánh.'),
    loi('A developer sees DEV rejected and assumes every VM must have an env tag. A request with no tags can still pass that check. For required keys, add report_required_tag_for to the policy and enable the corresponding validation in CloudFormation, Terraform or Pulumi. This covers infrastructure code. For direct API calls, the team can use an SCP with request-tag conditions where the creation operation supports them.',
      'Lập trình viên thấy DEV bị từ chối nên tưởng máy nào cũng bắt buộc có env. Yêu cầu bỏ trống hết thẻ vẫn có thể qua bước đó. Với khoá bắt buộc, đội cần thêm report_required_tag_for vào chính sách rồi bật phép kiểm tương ứng trong CloudFormation, Terraform hoặc Pulumi. Cách này áp dụng cho mã hạ tầng. Với lệnh gọi API trực tiếp, đội có thể dùng SCP xét thẻ của yêu cầu khi thao tác tạo có hỗ trợ.'),
    p('To see whether the checks work, try leaving out cost-center while keeping the other three fields. If the policy only blocks a request when all four are missing, this request will expose the gap. An inventory scan can also find resources created before the rule was introduced.',
      'Muốn biết bộ kiểm tra có làm đúng không, bạn thử bỏ cost-center và giữ ba ô còn lại. Nếu chính sách chỉ chặn khi thiếu cả bốn, trường hợp này sẽ bộc lộ lỗ hổng. Quét danh mục còn giúp tìm những tài nguyên đã có trước khi đội áp luật.'),
    h('Why the bill still has a blank row', 'Vì sao hoá đơn vẫn còn dòng trống?'),
    p('The finance team can see a tag on the resource and still find an empty column on the bill. Cost allocation tags need to be activated for reporting. The date matters because a historical backfill cannot supply a value that was never attached to the resource. Keeping an unallocated line visible gives the team a reason to investigate.',
      'Kế toán có thể thấy thẻ trên tài nguyên mà cột tương ứng trên hoá đơn vẫn trống. Muốn báo cáo theo thẻ, đội cần kích hoạt thẻ phân bổ chi phí (cost allocation tags). Thời điểm gắn thẻ rất quan trọng vì điền lại dữ liệu quá khứ không thể tạo ra giá trị vốn chưa từng có. Giữ riêng dòng chưa phân bổ giúp đội biết còn khoản nào phải tìm.'),
    p('Suppose checkout accounts for 3,200 units, search for 600 and unallocated resources for 200. The total is 4,000, so the unexplained share is 200 ÷ 4,000 = 5%. An engineer can start with the disks and snapshots and look for inconsistent spellings such as Env and env that split the report into separate rows.',
      'Giả sử thanh toán chi 3.200 đơn vị, tìm kiếm chi 600 và còn 200 chưa phân bổ. Tổng là 4.000, nên phần chưa rõ chiếm 200 ÷ 4.000 = 5%. Kỹ sư có thể bắt đầu từ đĩa và bản chụp rồi tìm những cách viết như Env và env khiến báo cáo bị tách dòng.'),
    p('When finance reports each team’s spending back to it, the arrangement is called showback. When it charges the amount to the team’s budget, it is chargeback. Either way, the team can now see the effect of a change. A test server running ten hours each weekday uses 50 hours instead of 168, saving 118 hours, about 70% of runtime. Storage can still incur charges.',
      'Khi kế toán báo chi phí cho từng đội, cách làm ấy gọi là showback. Nếu hạch toán khoản đó vào ngân sách của đội thì gọi là chargeback. Dù theo cách nào, đội cũng thấy được tác động của thay đổi. Máy thử chạy mười giờ mỗi ngày làm việc thì dùng 50 giờ thay vì 168, giảm 118 giờ, tức khoảng 70% thời gian chạy. Tiền lưu trữ vẫn có thể còn.'),
    p('That saving assumes the server has no overnight jobs. If it runs the nightly import for LabFlow, turning it off would leave the morning report empty. The owner can tell you which jobs to move and how to verify the next startup.',
      'Phép tính ấy giả định máy không có việc ban đêm. Nếu máy chạy tác vụ nhập dữ liệu hằng đêm của LabFlow, tắt máy sẽ khiến báo cáo buổi sáng trống trơn. Đội phụ trách sẽ biết cần chuyển tác vụ nào và kiểm tra lần khởi động tiếp theo ra sao.'),
    h('Who can change a security label?', 'Ai được đổi nhãn bảo mật?'),
    p('In the previous example, a session tag identified the payments team. Attribute-based access control (ABAC) can compare it with a resource tag. Suppose a developer may manage machines tagged env=dev. If that person can also change a production machine’s tag to dev, the very rule meant to separate environments can give them access.',
      'Ở ví dụ về danh tính, thẻ phiên cho biết kỹ sư thuộc đội thanh toán. Phân quyền theo thuộc tính (ABAC) có thể so thẻ ấy với nhãn tài nguyên. Giả sử lập trình viên được quản lý máy có env=dev. Nếu người đó còn đổi được nhãn máy sản xuất thành dev, chính luật dùng để tách môi trường lại mở đường cho họ truy cập.'),
    p('The configuration vulnerability reported by Capital One raises a question for your own system. How much data could a compromised application identity reach? In LabFlow, the reviewer needs to inspect permission to change the protected keys as well as permission to read the data. Audit logs can then help the team identify an unexpected change of classification.',
      'Từ lỗi cấu hình mà Capital One công bố, bạn có thể đặt một câu hỏi cho hệ thống của mình. Nếu danh tính ứng dụng bị chiếm dụng thì người khác chạm tới được bao nhiêu dữ liệu? Với LabFlow, người duyệt cần xem cả quyền sửa khoá nhãn được bảo vệ lẫn quyền đọc dữ liệu. Nhật ký kiểm toán sẽ giúp đội phát hiện lần đổi phân loại bất thường.'),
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
    [['Why use a team for owner?', 'Vì sao dùng tên đội cho owner?'], ['A shared contact still works when an engineer changes jobs. The person investigating an old disk can reach the team that knows whether it should be kept.', 'Địa chỉ chung vẫn dùng được khi kỹ sư chuyển việc. Người rà ổ đĩa cũ sẽ tìm được đội biết cần giữ hay xoá ổ đó.']],
    [['Why activate billing tags?', 'Vì sao kích hoạt thẻ hoá đơn?'], ['The billing report needs an active allocation key. Without it, a disk may carry the correct cost-center while its spending remains unallocated in the report.', 'Báo cáo cần khoá phân bổ đã kích hoạt. Nếu chưa bật, đĩa có thể mang đúng cost-center mà chi phí vẫn nằm ở dòng chưa phân bổ.']],
    [['Can a value rule catch an absent key?', 'Luật giá trị có bắt được khoá thiếu không?'], ['A value rule needs a value to evaluate. If a request omits env entirely, a separate presence check can catch the omission.', 'Luật giá trị cần có giá trị để xét. Nếu yêu cầu bỏ hẳn env, bước kiểm tra sự hiện diện riêng sẽ phát hiện thiếu sót.']],
    [['What makes ABAC risky?', 'ABAC có rủi ro gì?'], ['Access depends on the integrity of the attributes. If a developer can relabel a production machine as dev, that change can extend their own permissions.', 'Quyền phụ thuộc vào độ tin cậy của thuộc tính. Nếu lập trình viên đổi được nhãn máy sản xuất thành dev, họ có thể tự mở rộng quyền.']],
  ],
  phongVan: [
    [['How do you handle an unowned disk?', 'Em xử lý ổ đĩa vô chủ thế nào?'], ['“I’d look at the disk’s history to find the last machine and team that used it. Once the team confirms the retention requirement, I’d record the decision and correct the label. I wouldn’t delete a disk based on its name.”', '“Em sẽ xem lịch sử để tìm máy và đội dùng đĩa gần nhất. Khi đội xác nhận thời hạn lưu, em ghi quyết định rồi sửa nhãn. Em không xoá đĩa chỉ vì thấy tên giống máy thử.”']],
    [['How do you enforce four tags?', 'Em bắt buộc bốn nhãn thế nào?'], ['“I’d set defaults in code and check the request before deployment. Then I’d test a missing key and a wrong value separately. A scan of existing resources would show what the deployment check missed.”', '“Em đặt mặc định trong mã và kiểm tra yêu cầu trước triển khai. Sau đó em thử riêng trường hợp thiếu khoá và sai giá trị. Quét tài nguyên đang có sẽ cho thấy những gì bước triển khai bỏ sót.”']],
  ],
  tiep: link('cloud-architecture','cloudarch-2-6-azure-gcp-to-chuc','Compare the organization trees across providers.','Đối chiếu cây tổ chức giữa các hãng.'),
  lien: [link('cloud-aws','aws-1-3-toi-thieu','Cloud AWS · Least privilege','Cloud AWS · Quyền tối thiểu')],
});
