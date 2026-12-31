import { bai, p, h, soDo, loi, link, mau, chay } from './_chung.mjs';

export const endpoint = bai({
  lead: ['The application reads and writes tens of terabytes of files every month. The storage bill looks reasonable, but the NAT gateway bill keeps rising. You discover that private servers reach S3 through the default route. You’ll choose a private path for four different callers, calculate the avoidable cost and test a policy that limits where files can go.',
    'Ứng dụng đọc ghi hàng chục terabyte mỗi tháng. Tiền lưu trữ hợp lý nhưng hoá đơn cổng NAT cứ tăng. Bạn phát hiện máy chủ trong mạng riêng đang gọi S3 theo tuyến mặc định. Bạn sẽ chọn đường riêng cho bốn trường hợp, tính phần phí tránh được và thử chính sách giới hạn nơi được gửi tệp.'],
  noiDung: [
    h('A door next to the filing room', 'Cánh cửa cạnh phòng hồ sơ'),
    p('Imagine walking out of an office building, passing a toll booth and coming back through reception to reach the next room. A private subnet may send service traffic through a NAT gateway and an internet gateway simply because that is the available route. A VPC endpoint gives the application a private path to a supported service.',
      'Hãy hình dung bạn ra khỏi toà nhà, qua trạm thu phí rồi quay lại lễ tân chỉ để sang phòng bên. Subnet riêng có thể gửi lưu lượng dịch vụ qua cổng NAT và cổng Internet vì đó là tuyến sẵn có. Điểm cuối VPC (VPC endpoint) cho ứng dụng đường riêng tới dịch vụ được hỗ trợ.'),
    p('Start with a gateway endpoint for regional S3 or DynamoDB access from the same VPC. It adds a route to selected route tables. The destination is a managed prefix list, a set of service address ranges. The route points to the endpoint. There is no endpoint network interface to attach a security group to.',
      'Với S3 hoặc DynamoDB cùng vùng được gọi từ chính VPC, bạn có thể bắt đầu bằng gateway endpoint. Nó thêm tuyến vào các bảng đã chọn. Đích là danh sách tiền tố được quản lý (prefix list) gồm các dải địa chỉ dịch vụ. Tuyến trỏ tới điểm cuối. Ở đây không có giao diện mạng riêng của điểm cuối để gắn nhóm bảo mật.'),
    p('Follow a request from the application subnet. If the destination matches the service list, that route is more specific than the default route to NAT. A different subnet might use another table. Check the association for the actual caller rather than assuming that the presence of the endpoint covers the entire VPC.',
      'Hãy lần một yêu cầu từ subnet ứng dụng. Nếu đích khớp danh sách dịch vụ, tuyến ấy cụ thể hơn tuyến mặc định tới NAT. Subnet khác có thể dùng bảng khác. Bạn cần kiểm tra bảng của bên gọi thực tế thay vì thấy điểm cuối là cho rằng cả VPC đã dùng nó.'),
    loi('An engineer creates the S3 endpoint and tests one upload. It succeeds, so the team assumes the new path works. The application still uses a different route table and its uploads keep consuming NAT capacity. Compare the selected routes and traffic measurements before and after the change.',
      'Kỹ sư tạo điểm cuối S3 rồi thử tải một tệp lên. Thành công nên đội tưởng đường mới đã hoạt động. Ứng dụng vẫn dùng bảng tuyến khác và tiếp tục đi qua NAT. Hãy so tuyến được chọn và số liệu lưu lượng trước và sau thay đổi.'),
    h('An interface with a private address', 'Giao diện có địa chỉ riêng'),
    p('For services such as SQS, consider an interface endpoint built on AWS PrivateLink. It places elastic network interfaces (ENIs) in selected subnets. Each has a private address. With private DNS configured correctly, the application can keep using the familiar service name and resolve it to those addresses.',
      'Với dịch vụ như SQS, bạn có thể dùng interface endpoint dựa trên AWS PrivateLink. Nó đặt giao diện mạng ảo (ENI) trong các subnet được chọn. Mỗi giao diện có địa chỉ riêng. Nếu DNS riêng được cấu hình đúng, ứng dụng vẫn gọi tên dịch vụ quen thuộc và phân giải về các địa chỉ ấy.'),
    soDo('A[Private host] --> B[Route table]\n  B --> C[Gateway endpoint]\n  C --> D[S3]\n  A --> E[Private DNS]\n  E --> F[Interface ENI]\n  F --> G[SQS]',
      'A[Máy trong mạng riêng] --> B[Bảng tuyến]\n  B --> C[Điểm cuối gateway]\n  C --> D[S3]\n  A --> E[DNS riêng]\n  E --> F[Giao diện ENI]\n  F --> G[SQS]'),
    p('The diagram shows two decisions. The S3 request follows a route. The SQS request uses DNS to find a private destination and then connects to the interface. Check the endpoint security group for the intended TLS traffic on TCP port 443. If the name still resolves publicly, check VPC DNS settings and the private DNS option first.',
      'Sơ đồ cho thấy hai quyết định. Yêu cầu S3 đi theo tuyến. Yêu cầu SQS dùng DNS tìm đích riêng rồi kết nối tới giao diện. Hãy kiểm tra nhóm bảo mật của điểm cuối cho lưu lượng TLS dự kiến trên TCP 443. Nếu tên vẫn phân giải ra địa chỉ công khai, kiểm tra DNS của VPC và tuỳ chọn DNS riêng trước.'),
    p('A gateway endpoint cannot be borrowed by an office across a VPN. For that path, consider an S3 interface endpoint with appropriate routing, DNS forwarding and access rules. If you centralize interface endpoints in a shared services network, include the hub path and DNS configuration for every consumer.',
      'Văn phòng qua VPN không thể dùng ké gateway endpoint. Với đường đó, hãy cân nhắc interface endpoint cho S3 kèm định tuyến, chuyển tiếp DNS và luật truy cập phù hợp. Nếu gom interface endpoint về mạng dịch vụ chung, cần tính đường qua trạm và cấu hình DNS cho từng bên dùng.'),
    h('Provide one API to twenty partners', 'Cấp một API cho hai mươi đối tác'),
    p('Suppose your team provides a credit scoring service. You want twenty partner accounts to call it, but some use the same address range as you. As the service provider, put the application behind a Network Load Balancer and publish an endpoint service. Specify which principals may request connections and decide whether to accept each request manually.',
      'Giả sử đội cung cấp dịch vụ chấm điểm tín dụng cho 20 tài khoản đối tác. Một số dùng cùng dải địa chỉ với bạn. Bên cung cấp đặt ứng dụng sau Network Load Balancer rồi công bố dịch vụ điểm cuối. Bạn chỉ định danh tính được xin kết nối và quyết định có duyệt từng yêu cầu bằng tay không.'),
    p('The consumer creates an interface endpoint in its own network. It initiates connections to the published service and receives replies. This works without routing the entire provider network into the consumer network. The service still needs application authentication and authorization. Accepting a connection does not identify the end user.',
      'Bên dùng tạo interface endpoint trong mạng của mình. Họ khởi tạo kết nối tới dịch vụ đã công bố và nhận phản hồi. Cách này không cần đưa tuyến của cả mạng bên cung cấp sang bên dùng. Dịch vụ vẫn cần xác thực và phân quyền ứng dụng. Chấp nhận kết nối chưa xác định được người dùng cuối.'),
    h('Count the hours as well as the bytes', 'Tính cả giờ chạy lẫn dữ liệu'),
    p('Use a fictional rate sheet for comparison. Assume NAT processing costs 0.045 units per GB, and an interface costs 0.01 per hour per zone plus 0.01 per GB. For 20,000 GB, NAT processing is 900 units. Three interfaces over 730 hours cost 3 × 730 × 0.01 = 21.90 units. Add 200 for data and the result is 221.90.',
      'Hãy dùng bảng giá giả định để so sánh. Giả sử NAT tính 0,045 đơn vị mỗi GB xử lý, còn giao diện tính 0,01 mỗi giờ mỗi vùng khả dụng và 0,01 mỗi GB. Với 20.000 GB, NAT tốn 900 đơn vị. Ba giao diện trong 730 giờ tốn 3 × 730 × 0,01 = 21,90. Cộng 200 tiền dữ liệu thành 221,90.'),
    p('The difference is 678.10 units for these lines alone. A lightly used development environment may have the opposite result. Fifteen endpoints in three zones would consume 45 interface-hours every hour. Compare that fixed cost with the traffic you actually expect and any extra charges for shared routing.',
      'Chênh lệch riêng các khoản này là 678,10 đơn vị. Môi trường dev ít dùng có thể cho kết quả ngược lại. Mười lăm điểm cuối trên ba vùng khả dụng tiêu 45 giờ giao diện mỗi giờ. Hãy so khoản cố định ấy với lưu lượng dự kiến và phí phát sinh khi dùng tuyến chung.'),
    h('The path is private. Is the destination trusted?', 'Đường đi riêng rồi, đích có đáng tin không?'),
    p('An endpoint policy limits requests through the endpoint. It works alongside the caller’s IAM permissions and the destination resource policy. For a private bucket, you can also restrict access to an approved endpoint. Check how administrators and supported services will reach the bucket before using a blanket restriction.',
      'Chính sách điểm cuối (endpoint policy) giới hạn yêu cầu đi qua cổng. Nó phối hợp với quyền IAM bên gọi và chính sách tài nguyên ở đích. Với kho riêng, bạn còn có thể giới hạn truy cập qua điểm cuối đã duyệt. Trước khi chặn rộng, hãy xem quản trị viên và dịch vụ cần thiết sẽ vào kho thế nào.'),
    mau('json', JSON.stringify({
      Version: '2012-10-17',
      Statement: [{
        Effect: 'Allow', Principal: '*', Action: ['s3:GetObject', 's3:PutObject'],
        Resource: 'arn:aws:s3:::*/*',
        Condition: { StringEquals: { 'aws:PrincipalOrgID': 'o-example123', 'aws:ResourceOrgID': 'o-example123' } },
      }],
    }, null, 2)),
    p('The exercise policy allows object reads and writes only when the caller and resource belong to the example organization. A write to a personal bucket fails the resource condition. Check required exceptions for service-owned buckets used for updates. A private path alone says nothing about ownership of the destination.',
      'Chính sách trong bài tập chỉ cho đọc ghi đối tượng khi bên gọi và tài nguyên thuộc tổ chức mẫu. Ghi vào kho cá nhân sẽ trượt điều kiện tài nguyên. Hãy rà ngoại lệ cần thiết cho kho do dịch vụ sở hữu dùng để cập nhật. Đường đi riêng chưa nói lên ai sở hữu đích.'),
  ],
  may: true, phut: 30,
  viec: [
    ['Choose a path for S3 inside a VPC, S3 from the office, SQS and the partner API with overlapping ranges.', 'Chọn đường cho S3 trong VPC, S3 từ văn phòng, SQS và API đối tác trùng dải.'],
    ['Predict which pairs match the policy. Try two organization members, a member writing outside and an outsider writing inside. Assume the action is PutObject and the object path matches. Run the example locally with node endpoint.js.', 'Dự đoán ba trường hợp khớp chính sách hay không. Thử hai bên cùng tổ chức, bên trong ghi ra ngoài và bên ngoài ghi vào trong. Giả sử hành động là PutObject và đường dẫn đối tượng khớp. Chạy ví dụ cục bộ bằng node endpoint.js.'],
    ['Calculate the processing avoided for 50 TB of S3 traffic at 1,000 GB per TB and the monthly hours cost of ten interface endpoints in two zones.', 'Tính phí xử lý tránh được với 50 TB S3, lấy 1 TB bằng 1.000 GB. Tính tiền giờ tháng cho mười interface endpoint ở hai vùng khả dụng.'],
  ],
  giai: [
    p('Choose a gateway endpoint for local S3. Use interfaces for office S3, SQS and the partner service. The following script checks the two organization conditions only. A match means the endpoint rule permits the request, subject to other policies.',
      'Chọn gateway endpoint cho S3 trong VPC. Dùng giao diện cho S3 từ văn phòng, SQS và dịch vụ đối tác. Chương trình chỉ kiểm tra hai điều kiện tổ chức. Khớp nghĩa là qua được luật điểm cuối, còn phải xét chính sách khác.'),
    chay(`const policy = {
  Version: "2012-10-17",
  Statement: [{
    Effect: "Allow", Principal: "*",
    Action: ["s3:GetObject", "s3:PutObject"],
    Resource: "arn:aws:s3:::*/*",
    Condition: { StringEquals: {
      "aws:PrincipalOrgID": "o-example123",
      "aws:ResourceOrgID": "o-example123"
    } }
  }]
};
const rule = policy.Statement[0];
const keys = rule.Condition.StringEquals;
for (const [caller, owner] of [
  ["o-example123", "o-example123"],
  ["o-example123", "o-otherteam1"],
  ["o-otherteam1", "o-example123"]
]) {
  const matches = caller === keys["aws:PrincipalOrgID"] &&
    owner === keys["aws:ResourceOrgID"];
  console.log(caller, owner, matches ? "MATCH" : "BLOCK");
}
console.log("NAT processing avoided:", 50000 * 0.045);
console.log("Interface hours cost:", 10 * 2 * 730 * 0.01);`, `o-example123 o-example123 MATCH
o-example123 o-otherteam1 BLOCK
o-otherteam1 o-example123 BLOCK
NAT processing avoided: 2250
Interface hours cost: 146`),
    p('Only the first pair matches both conditions. The avoided NAT processing is 50,000 × 0.045 = 2,250 units under the exercise assumptions. The interfaces cost 10 × 2 × 730 × 0.01 = 146 units before data charges.',
      'Chỉ cặp đầu khớp cả hai điều kiện. Phí xử lý NAT tránh được là 50.000 × 0,045 = 2.250 đơn vị theo giả định. Giao diện tốn 10 × 2 × 730 × 0,01 = 146 đơn vị trước phí dữ liệu.'),
  ],
  tuKiem: [
    [['Where does a gateway endpoint change the path?', 'Gateway endpoint đổi đường ở đâu?'], ['It adds a route to selected tables using a service prefix list.', 'Nó thêm tuyến vào bảng được chọn theo danh sách tiền tố dịch vụ.']],
    [['Why check DNS for an interface?', 'Vì sao kiểm tra DNS của giao diện?'], ['The service name needs to resolve to the intended private addresses.', 'Tên dịch vụ cần phân giải về địa chỉ riêng dự kiến.']],
    [['Can an office use the gateway endpoint directly?', 'Văn phòng dùng trực tiếp gateway endpoint được không?'], ['Use an interface endpoint for that access path instead.', 'Đường truy cập đó cần dùng interface endpoint.']],
    [['Does a private path block external buckets?', 'Đường riêng có chặn kho bên ngoài không?'], ['Ownership needs a separate policy check.', 'Quyền sở hữu cần được kiểm tra bằng chính sách riêng.']],
  ],
  phongVan: [
    [['Why use PrivateLink for partners?', 'Vì sao dùng PrivateLink cho đối tác?'], ['“I can expose the API without sharing routes to all our systems. That helps when addresses overlap. I’d still authenticate each caller.”', '“Em có thể mở API mà không chia sẻ tuyến tới cả hệ thống. Cách ấy hữu ích khi trùng địa chỉ. Em vẫn xác thực từng bên gọi.”']],
    [['Why did NAT charges stay high?', 'Vì sao phí NAT vẫn cao?'], ['“I’d start with the subnet that sends the files. I’d check its route table and the bucket region, then compare traffic before and after the change.”', '“Em sẽ bắt đầu từ subnet gửi tệp. Em kiểm tra bảng tuyến và vùng của kho rồi so lưu lượng trước và sau thay đổi.”']],
  ],
  tiep: link('cloud-architecture','cloudarch-3-4-hybrid','Connect the office and resolve private names in both directions.','Nối văn phòng và phân giải tên riêng hai chiều.'),
  lien: [link('cloud-aws','aws-1-2-doc-policy','Cloud AWS · Read policies','Cloud AWS · Đọc chính sách')],
});
