import { bai, p, h, soDo, loi, link, mau, chay } from './_chung.mjs';

export const endpoint = bai({
  lead: ['The application reads and writes tens of terabytes of files every month. The storage bill looks reasonable, but the NAT gateway bill keeps rising. You discover that private servers reach S3 through the default route. You’ll choose a private path for four different callers, calculate the avoidable cost and test a policy that limits where files can go.',
    'Ứng dụng đọc ghi hàng chục terabyte mỗi tháng. Tiền lưu trữ hợp lý nhưng hoá đơn cổng NAT cứ tăng. Bạn phát hiện máy chủ trong mạng riêng đang gọi S3 theo tuyến mặc định. Bạn sẽ chọn đường riêng cho bốn trường hợp, tính phần phí tránh được và thử chính sách giới hạn nơi được gửi tệp.'],
  noiDung: [
    h('A door next to the filing room', 'Cánh cửa cạnh phòng hồ sơ'),
    p('Imagine leaving the office building, passing a toll booth and coming back through reception to reach the next room. LabFlow’s backup job can take a similar detour. If the private subnet has only a default route for reaching S3, the job may use the NAT gateway and internet gateway. A VPC endpoint supplies a private path to a supported service.',
      'Hãy hình dung phòng hồ sơ chỉ cách bạn một bức tường, vậy mà muốn sang đó lại phải ra khỏi toà nhà, qua trạm thu phí rồi quay lại lễ tân. Tác vụ sao lưu LabFlow cũng có thể đi vòng như vậy. Nếu subnet riêng chỉ có tuyến mặc định để tới S3, tác vụ có thể đi qua cổng NAT và cổng Internet. Điểm cuối VPC (VPC endpoint) cung cấp đường riêng tới dịch vụ được hỗ trợ.'),
    p('A gateway endpoint works through the route table. For regional S3 or DynamoDB calls from the same VPC, it adds a route to the tables you select. The destination is a managed prefix list, which groups service address ranges. The target is the endpoint itself. Since it has no network interface in the subnet, there is no endpoint security group to attach.',
      'Điểm cuối dạng cổng (gateway endpoint) hoạt động qua bảng tuyến. Với lượt gọi S3 hay DynamoDB cùng vùng từ chính VPC, nó thêm tuyến vào các bảng bạn chọn. Đích là danh sách tiền tố được quản lý (prefix list), gom các dải địa chỉ của dịch vụ. Tuyến trỏ tới điểm cuối. Vì không có giao diện mạng trong subnet nên bạn không gắn nhóm bảo mật trực tiếp lên cổng này.'),
    p('When LabFlow sends a backup, the router compares the destination with the service ranges. The matching service route is more specific than the default to NAT, so it wins. If the backup job runs in a different subnet from the API, the two may consult different tables. That is why you need to trace the actual sender.',
      'Khi LabFlow gửi bản sao, bộ định tuyến so địa chỉ đích với các dải dịch vụ. Tuyến dịch vụ khớp cụ thể hơn tuyến mặc định tới NAT nên được chọn. Nếu tác vụ sao lưu chạy ở subnet khác API, hai bên có thể tra hai bảng khác nhau. Vì thế bạn cần lần theo đúng máy gửi.'),
    loi('An engineer creates an S3 endpoint and uploads a file successfully. The team assumes the new route works, but the application is still using another table and the NAT bill keeps rising. Comparing traffic before and after the change gives the team a way to confirm the path.',
      'Kỹ sư tạo điểm cuối S3 rồi tải một tệp lên thành công. Đội tưởng đường mới đã chạy, nhưng ứng dụng vẫn tra bảng khác nên hoá đơn NAT cứ tăng. So lưu lượng trước và sau thay đổi giúp đội xác nhận đường đi thật.'),
    h('An interface with a private address', 'Giao diện có địa chỉ riêng'),
    p('LabFlow also sends email jobs to SQS. For this service the team can use an interface endpoint built on AWS PrivateLink. It creates elastic network interfaces (ENIs) with private addresses in selected subnets. With private DNS configured, the familiar service name can resolve to those addresses, so the application can keep using the same name.',
      'LabFlow còn đưa yêu cầu gửi thư xác nhận vào hàng đợi SQS. Với dịch vụ này, đội có thể dùng điểm cuối dạng giao diện (interface endpoint) dựa trên AWS PrivateLink. Nó tạo giao diện mạng ảo (ENI) có địa chỉ riêng trong các subnet được chọn. Khi cấu hình DNS riêng đúng, tên dịch vụ quen thuộc phân giải về các địa chỉ ấy nên ứng dụng vẫn dùng được tên cũ.'),
    soDo('A[Private host] --> B[Route table]\n  B --> C[Gateway endpoint]\n  C --> D[S3]\n  A --> E[Private DNS]\n  E --> F[Interface ENI]\n  F --> G[SQS]',
      'A[Máy trong mạng riêng] --> B[Bảng tuyến]\n  B --> C[Điểm cuối gateway]\n  C --> D[S3]\n  A --> E[DNS riêng]\n  E --> F[Giao diện ENI]\n  F --> G[SQS]'),
    p('The two branches of the diagram give you different clues when a call fails. For S3, check the route table. For SQS, see which address the service name returns. If it resolves publicly, investigate the VPC DNS settings and private DNS option. If it resolves privately but the connection times out, check whether the endpoint security group allows the intended TLS traffic on TCP port 443.',
      'Hai nhánh trên sơ đồ gợi ý hai cách tìm lỗi. Với S3, bạn xem bảng tuyến. Với SQS, bạn xem tên dịch vụ trả về địa chỉ nào. Nếu ra địa chỉ công khai thì cần kiểm tra thiết lập DNS của VPC và tuỳ chọn DNS riêng. Nếu đã ra địa chỉ riêng mà kết nối vẫn hết thời gian chờ, bạn xem nhóm bảo mật của điểm cuối có cho lưu lượng TLS dự kiến qua TCP 443 không.'),
    p('An office connected by VPN cannot use the VPC’s gateway endpoint directly. The team can consider an S3 interface endpoint with a route to its private addresses and DNS forwarding from the office. If several teams share interfaces through the hub, each consumer needs a working route and a way to resolve the service name.',
      'Văn phòng nối qua VPN không thể dùng trực tiếp gateway endpoint của VPC. Đội có thể cân nhắc interface endpoint cho S3, kèm tuyến tới địa chỉ riêng và chuyển tiếp DNS từ văn phòng. Nếu nhiều đội dùng chung giao diện qua trạm trung chuyển, mỗi bên vẫn cần tuyến hoạt động và cách phân giải tên dịch vụ.'),
    h('Provide one API to twenty partners', 'Cấp một API cho hai mươi đối tác'),
    p('Suppose your team provides a credit scoring service to twenty partner accounts. Some partners use the same address range as you. The provider can put the application behind a Network Load Balancer and publish an endpoint service. The team specifies who may request a connection and whether it will review each request before accepting it.',
      'Giả sử đội cung cấp dịch vụ chấm điểm tín dụng cho 20 tài khoản đối tác. Một số đối tác dùng cùng dải địa chỉ với bạn. Bên cung cấp có thể đặt ứng dụng sau Network Load Balancer rồi công bố dịch vụ điểm cuối. Đội quy định ai được xin kết nối và có cần duyệt từng yêu cầu trước khi chấp nhận không.'),
    p('The consumer creates an interface endpoint in its own network and starts the connection. Replies travel back over that connection without requiring routes to the whole provider network. The same idea lets LabFlow expose a booking API to a partner. The API still has to authenticate the person making the booking.',
      'Bên dùng tạo interface endpoint trong mạng của mình rồi khởi tạo kết nối. Phản hồi đi về qua kết nối ấy mà không cần tuyến tới toàn mạng bên cung cấp. LabFlow có thể dùng cách này để mở API đặt phòng cho đối tác. API vẫn phải xác thực người thực sự đặt phòng.'),
    h('Count the hours as well as the bytes', 'Tính cả giờ chạy lẫn dữ liệu'),
    p('For a comparison, suppose NAT processing costs 0.045 units per GB and an interface costs 0.01 per hour per zone plus 0.01 per GB. At 20,000 GB the NAT processing line comes to 900 units. Over 730 hours, each of the three interfaces costs 730 × 0.01 units, for a total of 21.90. Adding 200 for traffic gives 221.90.',
      'Để so sánh, giả sử NAT tính 0,045 đơn vị mỗi GB xử lý, còn giao diện tính 0,01 mỗi giờ mỗi vùng khả dụng và 0,01 mỗi GB. Với 20.000 GB, tiền xử lý NAT là 900 đơn vị. Trong 730 giờ, mỗi giao diện tốn 730 × 0,01. Ba giao diện tốn tổng cộng 21,90. Cộng 200 tiền lưu lượng, tổng là 221,90.'),
    p('Those lines differ by 678.10 units. In development, a lightly used service can reverse the comparison. Fifteen endpoints in three zones consume 45 interface-hours every hour, even when nobody calls them. The team should compare that fixed charge with actual traffic and any shared routing costs.',
      'Hai khoản chênh nhau 678,10 đơn vị. Ở dev, nếu dịch vụ ít được gọi thì kết quả có thể đảo ngược. Mười lăm điểm cuối trên ba vùng khả dụng tiêu 45 giờ giao diện mỗi giờ dù chẳng ai gọi. Đội cần so khoản cố định ấy với lưu lượng thực và chi phí đi qua mạng chung.'),
    h('The path is private. Is the destination trusted?', 'Đường đi riêng rồi, đích có đáng tin không?'),
    p('Imagine a server with permission to write files to a personal bucket. Giving it a private path does nothing to change the owner of that bucket. An endpoint policy limits requests through the endpoint, alongside IAM permissions and the resource policy. The bucket owner can also require an approved endpoint, provided legitimate access paths have been accounted for.',
      'Giả sử máy chủ có quyền ghi tệp vào kho cá nhân. Đi qua đường riêng thì kho đó vẫn thuộc người khác. Chính sách điểm cuối (endpoint policy) giới hạn các yêu cầu qua cổng, bên cạnh quyền IAM và chính sách tài nguyên. Chủ kho còn có thể yêu cầu truy cập qua điểm cuối đã duyệt sau khi tính đủ các đường hợp lệ.'),
    mau('json', JSON.stringify({
      Version: '2012-10-17',
      Statement: [{
        Effect: 'Allow', Principal: '*', Action: ['s3:GetObject', 's3:PutObject'],
        Resource: 'arn:aws:s3:::*/*',
        Condition: { StringEquals: { 'aws:PrincipalOrgID': 'o-example123', 'aws:ResourceOrgID': 'o-example123' } },
      }],
    }, null, 2)),
    p('The policy checks that both the caller and the resource owner belong to the example organization. That stops a LabFlow writer from copying files into a personal bucket through this endpoint. Reading a known object and listing a bucket also require different permissions. This policy omits s3:ListBucket, so a listing or an aws s3 sync operation that needs to list the bucket will fail. Check separately for legitimate updates that depend on service-owned buckets.',
      'Chính sách kiểm tra cả bên gọi lẫn chủ tài nguyên có thuộc tổ chức mẫu không. Nhờ vậy tác vụ LabFlow không thể chép tệp sang kho cá nhân qua điểm cuối này. Đọc một đối tượng đã biết tên và liệt kê nội dung kho cũng cần quyền khác nhau. Mẫu thiếu s3:ListBucket nên thao tác liệt kê hoặc aws s3 sync cần đọc danh sách trong kho sẽ lỗi. Đội còn cần rà riêng các bản cập nhật hợp lệ dùng kho do nhà cung cấp sở hữu.'),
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
    [['Where does a gateway endpoint change the path?', 'Gateway endpoint đổi đường ở đâu?'], ['The gateway endpoint adds a route to the selected tables. A subnet using a different table may still send the same traffic through NAT.', 'Gateway endpoint thêm tuyến vào các bảng được chọn. Subnet dùng bảng khác vẫn có thể đưa cùng lưu lượng qua NAT.']],
    [['Why check DNS for an interface?', 'Vì sao kiểm tra DNS của giao diện?'], ['The service name needs to resolve to the private interface address. If it returns a public address, the application may still take the old path.', 'Tên dịch vụ cần phân giải về địa chỉ riêng của giao diện. Nếu nhận địa chỉ công khai, ứng dụng có thể vẫn đi đường cũ.']],
    [['Can an office use the gateway endpoint directly?', 'Văn phòng dùng trực tiếp gateway endpoint được không?'], ['The gateway endpoint is for callers in its VPC. For office access, consider an interface endpoint and verify that office DNS and routing lead to it.', 'Gateway endpoint phục vụ bên gọi trong VPC. Với văn phòng, bạn có thể dùng interface endpoint rồi kiểm tra DNS và tuyến có dẫn đúng tới đó không.']],
    [['Does a private path block external buckets?', 'Đường riêng có chặn kho bên ngoài không?'], ['A private path says where traffic travels. A policy must also check who owns the destination, or the caller may still be able to write to an external bucket.', 'Đường riêng chỉ cho biết lưu lượng đi đâu. Chính sách còn phải xét chủ sở hữu đích, nếu không bên gọi vẫn có thể ghi vào kho ngoài.']],
  ],
  phongVan: [
    [['Why use PrivateLink for partners?', 'Vì sao dùng PrivateLink cho đối tác?'], ['“I’d use PrivateLink when a partner needs just the API. It avoids sharing routes across overlapping networks. I’d still authenticate the caller at the application.”', '“Em dùng PrivateLink khi đối tác chỉ cần API. Cách này tránh phải chia sẻ tuyến giữa các mạng trùng dải. Em vẫn xác thực bên gọi ở ứng dụng.”']],
    [['Why did NAT charges stay high?', 'Vì sao phí NAT vẫn cao?'], ['“I’d trace the subnet that actually sends the backups. If its table lacks the service route, the test upload may have succeeded through NAT. I’d verify the bucket region and compare traffic after correcting the route.”', '“Em sẽ lần từ subnet thực sự gửi bản sao. Nếu bảng thiếu tuyến dịch vụ thì lần tải thử có thể thành công nhờ NAT. Em kiểm tra vùng của kho rồi so lưu lượng sau khi sửa tuyến.”']],
  ],
  tiep: link('cloud-architecture','cloudarch-3-4-hybrid','Connect the office and resolve private names in both directions.','Nối văn phòng và phân giải tên riêng hai chiều.'),
  lien: [link('cloud-aws','aws-1-2-doc-policy','Cloud AWS · Read policies','Cloud AWS · Đọc chính sách')],
});
