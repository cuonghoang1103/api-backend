// 14.3
export default [
{ kind:"read",
  title:["A request that stays local","Yêu cầu quay về chính nó"],
  terms:[],
  story:["A reviewer reads a Caddyfile for a test vault. Caddy and vaultwarden share a network, but only Caddy publishes a port. No process in Caddy listens on port 80.","Người duyệt đọc Caddyfile của kho thử. Caddy và vaultwarden chung mạng nhưng chỉ Caddy công bố cổng. Không tiến trình nào trong Caddy nghe cổng 80."],
  ask:["Which address will the proxy try for a request to the site?","Proxy sẽ thử địa chỉ nào khi có yêu cầu tới trang?"],
  answer:[
    ["The upstream is localhost:80, so the lookup happens inside the proxy.","Đích là localhost:80 nên việc tìm địa chỉ diễn ra bên trong proxy."],
    ["A shared network does not share loopback. The site port belongs to incoming traffic and the client is not the upstream.","Chung mạng không có nghĩa chung loopback. Cổng trang dành cho yêu cầu vào, còn khách không phải bên nhận chuyển tiếp."],
    ["Compare incoming and outgoing addresses before debugging certificates.","So địa chỉ vào và ra trước khi gỡ lỗi chứng chỉ."]],
  hints:[
    ["Follow reverse_proxy.","Theo dòng reverse_proxy."],
    ["Who opens the second connection?","Ai mở kết nối thứ hai?"]],
  mistakes:[
    ["You assume a shared network gives shared loopback. Each container has its own.","Bạn tưởng chung loopback vì cùng mạng. Thật ra mỗi container có loopback riêng."],
    ["You check the client port. The problem is upstream.","Bạn kiểm cổng khách vì thấy lỗi trang. Thật ra lỗi nằm ở đích chuyển tiếp."]],
  options:[
    ["Caddy’s own loopback on port 80","Loopback của Caddy ở cổng 80"],
    ["Vaultwarden’s service address on port 80","Địa chỉ vaultwarden ở cổng 80"],
    ["The host address on port 28143","Địa chỉ máy ở cổng 28143"],
    ["The client’s address on port 80","Địa chỉ khách ở cổng 80"]],
  show:"c143a#doc" },
{ kind:"predict",
  title:["A new local authority","Đơn vị cấp mới"],
  terms:["CA"],
  story:["A private Caddy site uses tls internal. A laptop trusts its local root CA. The operator replaces the entire data volume with a blank one and restarts Caddy. The laptop has no other local CA installed.","Trang Caddy riêng dùng tls internal. Laptop tin CA gốc nội bộ. Người trực thay cả volume dữ liệu bằng volume trống rồi bật lại Caddy. Laptop không có CA nội bộ nào khác."],
  ask:["What may happen when the laptop reconnects?","Khi laptop kết nối lại có thể xảy ra chuyện gì?"],
  answer:[
    ["Caddy stores its local CA in the data volume. A new root can break client trust.","Caddy giữ CA nội bộ trong volume dữ liệu. Gốc mới có thể làm mất sự tin cậy của client."],
    ["The old root does not sign the new chain. TLS stays enabled and the browser cannot silently trust a new authority.","Gốc cũ không ký chuỗi mới. TLS vẫn bật và trình duyệt không tự tin một đơn vị cấp mới."],
    ["Preserve Caddy data across updates and verify the root fingerprint before trusting a replacement.","Giữ dữ liệu Caddy khi cập nhật và kiểm dấu vân tay gốc trước khi tin bản thay thế."]],
  hints:[
    ["Where does Caddy store its CA?","Caddy lưu CA đâu?"],
    ["Which root does the laptop know?","Laptop biết gốc nào?"]],
  mistakes:[
    ["You trust the hostname. The issuer changed.","Bạn tin tên máy vì vẫn như cũ. Thật ra đơn vị cấp đã đổi."],
    ["You replace the volume. It holds the CA.","Bạn thay volume vì nghĩ chỉ có cache. Thật ra nó chứa CA."]],
  options:[
    ["Certificate verification fails","Kiểm chứng chỉ thất bại"],
    ["The old root trusts the new chain","Gốc cũ tin chuỗi mới"],
    ["The site switches to HTTP","Trang chuyển sang HTTP"],
    ["The browser imports the new root","Trình duyệt tự nhập gốc mới"]] },
{ kind:"order",
  title:["Checking a local certificate","Kiểm chứng chỉ nội bộ"],
  terms:["CA"],
  story:["A test vault uses tls internal. The tester trusts the local CA after verifying its fingerprint with the operator. The site is already running and the tester has access to the Compose project.","Kho thử dùng tls internal. Người kiểm thử sẽ tin CA nội bộ sau khi đối chiếu dấu vân tay với người vận hành. Trang đang chạy và bạn ấy có quyền truy cập dự án Compose."],
  ask:["Order copying the root, reading its fingerprint, checking it and calling the site.","Xếp chép gốc, đọc dấu vân tay, đối chiếu rồi gọi trang."],
  answer:[
    ["The root lets curl verify the chain for this request.","Chứng chỉ gốc giúp curl kiểm chuỗi chứng chỉ cho lượt gọi này."],
    ["Trust inside the container does not change the laptop. Skipping verification would hide a mismatch.","Mức tin cậy trong container không đổi laptop. Bỏ kiểm tra sẽ che sai lệch."],
    ["Keep the CA data across updates. A public site needs a publicly trusted certificate.","Giữ dữ liệu CA qua các lần cập nhật. Trang công khai cần chứng chỉ được tin cậy rộng rãi."]],
  hints:[
    ["Find the root","Tìm chứng chỉ gốc"],
    ["Which client verifies?","Ai kiểm chứng chỉ?"]],
  mistakes:[
    ["You trust the log. It describes the container.","Bạn tin log vì báo cài xong. Thật ra nó nói về container."],
    ["You disable verification. Identity stays unknown.","Bạn tắt kiểm vì muốn hết lỗi. Thật ra vẫn chưa biết danh tính máy chủ."]],
  steps:["docker compose cp caddy:/data/caddy/pki/authorities/local/root.crt ./root.crt","openssl x509 -in root.crt -noout -fingerprint -sha256","Compare with the approved fingerprint","curl --cacert root.crt https://vault.localhost:28143/alive"] },
{ kind:"manual",
  title:["A local vault route","Tuyến tới kho nội bộ"],
  terms:[],
  story:["A reviewer prepares a Caddyfile for a private vault. The exercise checks text only and never requests a certificate.","Bạn duyệt chuẩn bị Caddyfile cho kho nội bộ. Bài này chỉ kiểm văn bản, không xin chứng chỉ."],
  answer:[
    ["The site block selects the hostname and tells Caddy how to serve it.","Khối site chọn tên máy và cách Caddy phục vụ."],
    ["The backend name belongs after reverse_proxy. A public issuer cannot certify localhost.","Tên dịch vụ phía sau đặt sau reverse_proxy. Đơn vị công khai không cấp chứng chỉ cho localhost."],
    ["Web vault features need a secure browser context.","Một số tính năng kho web cần ngữ cảnh an toàn trong trình duyệt."]],
  hints:[
    ["Read the block header","Xem đầu khối"],
    ["Keep the issuer local","Giữ đơn vị cấp nội bộ"]],
  mistakes:[
    ["You change the site. Clients use the old name.","Bạn đổi tên trang vì muốn khớp dịch vụ. Thật ra khách vẫn gọi tên cũ."],
    ["You remove TLS. Browser features can fail.","Bạn bỏ TLS vì chỉ thử tại chỗ. Thật ra tính năng trình duyệt có thể hỏng."]],
  lab:"c143a",
  hide:true,
  steps:[
    ["Keep `vault.localhost:28143`.","Giữ `vault.localhost:28143`."],
    ["Use `tls internal`.","Dùng `tls internal`."],
    ["Forward to `vaultwarden:80` with reverse_proxy.","Dùng reverse_proxy tới `vaultwarden:80`."]] },
{ kind:"manual",
  title:["A quiet archive","Bản lưu lúc ngừng ghi"],
  terms:[],
  story:["A stopped note service left two files in its named volume. Save a compressed archive without writing to the volume.","Dịch vụ ghi chú đã dừng, để lại hai tệp trong volume có tên. Hãy lưu bản nén mà không ghi vào volume."],
  answer:[
    ["The helper streams the volume contents to the host.","Container phụ chuyển nội dung volume ra máy."],
    ["Saving inside a disposable layer loses the file. Archiving a live writer can mix versions.","Lưu trong tầng tạm sẽ mất tệp. Nén khi đang ghi có thể trộn các phiên bản."],
    ["Keep a second copy away from the server.","Giữ thêm bản sao ở ngoài máy chủ."]],
  hints:[
    ["Where does stdout go?","Stdout đi đâu?"],
    ["Check both names","Kiểm cả hai tên"]],
  mistakes:[
    ["You use a TTY. Binary data can change.","Bạn dùng TTY vì quen tay. Thật ra dữ liệu nhị phân có thể đổi."],
    ["You save inside /data. The mount blocks writes.","Bạn lưu trong /data vì tiện. Thật ra phép gắn chặn ghi."]],
  lab:"c143b",
  hide:true,
  steps:[
    ["Mount `dkp-c143b-data` at `/data` read-only in `dkp-c143b` from `alpine:3.20` with `--rm` and label `dkp.lab=c143b`.","Gắn `dkp-c143b-data` chỉ đọc tại `/data` trong `dkp-c143b` từ `alpine:3.20` với `--rm` và nhãn `dkp.lab=c143b`."],
    ["Use `tar czf - -C /data .` and save stdout to `notes.tgz`.","Dùng `tar czf - -C /data .` rồi lưu stdout vào `notes.tgz`."],
    ["List the archive and verify page and index.","Liệt kê bản lưu rồi kiểm page và index."]] },
{ kind:"incident",
  title:["A private dashboard","Bảng quản trị riêng"],
  terms:[],
  story:["An operator binds a dashboard to all interfaces on Linux. A host firewall blocks incoming traffic by default. A remote tester can still connect. Only the operator needs access and can use an existing private tunnel from a laptop.","Người vận hành mở bảng quản trị trên mọi giao diện Linux. Tường lửa mặc định chặn kết nối vào. Người thử từ xa vẫn truy cập được. Chỉ người vận hành cần truy cập và đã có đường hầm riêng từ laptop."],
  ask:["Which change limits access to the operator without changing the dashboard?","Đổi gì để chỉ người vận hành truy cập được mà không phải sửa bảng quản trị?"],
  answer:[
    ["Docker forwarding can bypass ordinary host input rules. Loopback restricts the published address.","Docker có thể chuyển tiếp trước luật chặn đầu vào thông thường. Loopback giới hạn địa chỉ công bố."],
    ["A hidden link, a new port or a restart leaves the exposure in place.","Giấu liên kết, đổi số cổng hay bật lại vẫn để lộ dịch vụ."],
    ["Test from another machine after the change.","Sau khi sửa hãy thử từ máy khác."]],
  hints:[
    ["Check the host address","Xem địa chỉ máy"],
    ["Who needs access?","Ai cần truy cập?"]],
  mistakes:[
    ["You trust the firewall. Forwarded traffic differs.","Bạn tin tường lửa vì đã chặn đầu vào. Thật ra lưu lượng chuyển tiếp đi đường khác."],
    ["You rename the URL. The port stays open.","Bạn đổi URL vì muốn giấu trang. Thật ra cổng vẫn mở."]],
  options:[
    ["Bind to loopback and use a tunnel","Gắn vào loopback rồi dùng đường hầm"],
    ["Keep the port and hide the link","Giữ cổng rồi giấu liên kết"],
    ["Change only the container port","Chỉ đổi cổng container"],
    ["Restart the firewall alone","Chỉ bật lại tường lửa"]] },
{ kind:"interview",
  title:["Hosting a team tool","Tự host công cụ nhóm"],
  terms:[],
  ask:["How would you update a self-hosted service safely?","Bạn cập nhật dịch vụ tự host thế nào cho an toàn?"],
  answer:[
    ["I updated our team’s monitoring dashboard after checking the image name in the project guide. I stopped writes, archived the data volume and tested the copy in a separate folder. That meant a short outage. Then I pinned the new tag, pulled it and checked the dashboard through Caddy. I kept the previous tag and the backup together. For a password vault I would also check recovery of its signing key and decide who will handle security updates before hosting it.","Em từng cập nhật bảng theo dõi của nhóm sau khi đối chiếu tên ảnh với tài liệu dự án. Em dừng ghi, nén volume dữ liệu rồi thử bản sao trong thư mục riêng. Nhóm phải chịu gián đoạn một lúc. Sau đó em ghim tag mới, kéo ảnh và kiểm bảng qua Caddy. Em giữ tag cũ cùng bản sao. Với kho mật khẩu em còn kiểm khả năng phục hồi khoá ký và phân công người theo dõi bản vá trước khi tự host."]],
  hints:[
    ["Plan a failure","Tính tình huống hỏng"],
    ["Identify the data","Tìm dữ liệu"]],
  mistakes:[
    ["You follow latest. Recovery gets harder.","Bạn dùng latest vì muốn mới nhất. Thật ra khó quay lui hơn."],
    ["You archive only config. Data is elsewhere.","Bạn chỉ lưu cấu hình vì dễ chép. Thật ra dữ liệu ở chỗ khác."]],
  follow:["What if the new version changes data format?","Nếu bản mới đổi định dạng dữ liệu thì sao?"],
  followAnswer:["I would check compatibility and rehearse a restore before relying on an old tag.","Em kiểm tương thích và diễn tập phục hồi trước khi trông cậy vào tag cũ."],
  rubric:[
    ["Verifies image","Kiểm ảnh"],
    ["Tests backup","Thử bản sao"],
    ["Names downtime","Nêu thời gian gián đoạn"]] },
]
