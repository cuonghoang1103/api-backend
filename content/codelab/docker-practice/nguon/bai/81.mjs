// 8.1
export default [
  {
    kind: "read",
    title: ["A second cable", "Dây mạng thứ hai"],
    terms: ["bridge"],
    story: ["An operator adds a second bridge to a running worker. She checks which interfaces now have IPv4 without printing addresses.", "Người trực nối thêm bridge cho tác vụ đang chạy. Bạn ấy kiểm tra giao diện nào có IPv4 mà không in địa chỉ."],
    show: "c81a#doc",
    ask: ["What changed?", "Điều gì thay đổi?"],
    options: [
      ["A second network interface appeared", "Có thêm giao diện mạng"],
      ["The old interface was renamed", "Giao diện cũ đổi tên"],
      ["Loopback was removed", "Loopback bị gỡ"],
      ["The worker gained a second process", "Tác vụ có thêm tiến trình"],
    ],
    answer: [
      ["The second list adds an interface alongside the first. Each bridge has its own link.", "Danh sách sau có thêm giao diện bên cạnh giao diện đầu. Mỗi bridge có một đường nối riêng."],
      ["The old names remain, including `lo`. This is an address list, so it says nothing about process count.", "Tên cũ vẫn còn, kể cả `lo`. Đây là danh sách địa chỉ nên không cho biết số tiến trình."],
      ["On Linux `eth0/iflink` under `/sys/class/net` points to the host end of the veth pair. The default bridge is usually `docker0`. A custom bridge normally uses `br-` and the first twelve characters of the network ID.", "Trên Linux, `eth0/iflink` dưới `/sys/class/net` cho biết số hiệu đầu dây veth phía máy chủ. Cầu mặc định thường là `docker0`. Cầu tự tạo thường có tên `br-` ghép với 12 ký tự đầu của ID mạng."],
    ],
    hints: [
      ["Compare names before and after.", "So tên trước và sau."],
      ["Which interface is local?", "Giao diện nào dùng nội bộ?"],
    ],
    mistakes: [
      ["count lo. It is loopback.", "Bạn đếm cả lo vì thấy nó có IP. Thật ra lo là vòng lặp nội bộ."],
      ["look for a process. The line describes an interface.", "Bạn tìm tiến trình mới vì thấy thêm dòng. Thật ra dòng đó mô tả giao diện."],
    ],
  },
  {
    kind: "predict",
    title: ["The resolver address", "Địa chỉ bộ phân giải"],
    terms: ["DNS"],
    story: ["A trainee compares the default bridge with a custom bridge. She checks only for Docker’s embedded DNS address, `127.0.0.11`.", "Người học so bridge mặc định với bridge tự tạo. Bạn ấy chỉ tìm địa chỉ DNS nhúng của Docker là `127.0.0.11`."],
    show: "docker run --rm --label dkp.lab=c81a --name dkp-c81a-dns --network dkp-c81a-net alpine:3.20 grep -c 'nameserver 127.0.0.11' /etc/resolv.conf",
    after: "c81a#doan",
    ask: ["Which network normally gives one match?", "Mạng nào thường có một dòng khớp?"],
    options: [
      ["The custom bridge", "Bridge tự tạo"],
      ["Only the default bridge", "Chỉ bridge mặc định"],
      ["Both bridges", "Cả hai bridge"],
      ["Neither bridge", "Không bridge nào"],
    ],
    answer: [
      ["A custom bridge uses the embedded resolver for names on that network. Docker answers local names and normally forwards other queries to upstream resolvers.", "Bridge tự tạo dùng bộ phân giải nhúng cho tên trên mạng đó. Docker trả lời tên nội bộ và thường chuyển câu hỏi khác tới bộ phân giải phía trên."],
      ["The default bridge normally forwards host resolver settings. It can still carry traffic by IP.", "Bridge mặc định thường dùng thiết lập phân giải của máy chủ. Nó vẫn cho phép liên lạc bằng IP."],
      ["Check the actual resolver before assuming a name will work.", "Kiểm tra bộ phân giải thực tế trước khi tin rằng tên sẽ dùng được."],
    ],
    hints: [
      ["Which bridge knows container names?", "Bridge nào biết tên container?"],
      ["What does grep count?", "Grep đếm gì?"],
    ],
    mistakes: [
      ["use names on default bridge. IP traffic is separate.", "Bạn dùng tên trên bridge mặc định vì thấy IP gọi được. Thật ra phân giải tên là bước riêng."],
      ["hard-code IP. It can change.", "Bạn ghi cứng IP vì muốn tránh DNS. Thật ra IP có thể đổi."],
    ],
  },
  {
    kind: "order",
    title: ["A brief inspection", "Một lượt kiểm tra ngắn"],
    terms: ["bridge"],
    story: ["The collector already runs on its usual network. A tester needs a temporary bridge called `scan` for an inspection. She must attach the collector, record the members, detach it and remove the network.", "Bộ thu đang chạy trên mạng thường dùng. Người kiểm thử cần bridge tạm tên `scan` để kiểm tra. Bạn ấy phải nối bộ thu, ghi lại thành viên, rút kết nối rồi xoá mạng."],
    ask: ["Order the commands to record membership while the collector is attached to the inspection network.", "Xếp lệnh để ghi nhận thành viên khi bộ thu đang nối vào mạng kiểm tra."],
    steps: ["docker network create scan", "docker network connect scan collector", "docker network inspect scan", "docker network disconnect scan collector", "docker network rm scan"],
    answer: [
      ["Inspect between connect and disconnect to see the member.", "Xem mạng giữa lúc nối và rút để thấy thành viên."],
      ["Removing first fails while the collector is attached. A later inspection would miss it.", "Xoá trước sẽ thất bại khi bộ thu còn gắn. Xem sau khi rút sẽ bỏ sót nó."],
      ["You can add a network without restarting a running service.", "Bạn có thể nối thêm mạng mà không cần khởi động lại dịch vụ."],
    ],
    hints: [
      ["When should the list contain collector?", "Khi nào danh sách phải có collector?"],
      ["Which command frees the network?", "Lệnh nào giải phóng mạng?"],
    ],
    mistakes: [
      ["stop the collector. It can join live.", "Bạn dừng bộ thu vì nghĩ cần tạo lại. Thật ra có thể nối khi đang chạy."],
      ["remove first. The network has a member.", "Bạn xoá trước khi rút vì nghĩ mạng tạm tự dọn. Thật ra nó vẫn có thành viên."],
    ],
  },
  {
    kind: "manual",
    title: ["A new route for a reader", "Đường mới cho bên đọc"],
    terms: ["bridge", "DNS"],
    story: ["A reader must find a catalog by name. Setup put `dkp-c81a-book` on `dkp-c81a-net` and `dkp-c81a-reader` on `dkp-c81a-side`.", "Bên đọc cần tìm danh mục theo tên. Script đặt `dkp-c81a-book` trên `dkp-c81a-net` và `dkp-c81a-reader` trên `dkp-c81a-side`."],
    lab: "c81a",
    steps: [
      ["Inspect both memberships.", "Xem các mạng của hai bên."],
      ["Connect the reader to the catalog network without dropping the original network.", "Nối bên đọc vào mạng danh mục, giữ mạng ban đầu."],
      ["Resolve `dkp-c81a-book` from the reader using `getent hosts`.", "Phân giải `dkp-c81a-book` từ bên đọc bằng `getent hosts`."],
    ],
    hide: true,
    answer: [
      ["The reader gains another interface. Both containers now share a DNS scope.", "Bên đọc có thêm giao diện. Hai container giờ chung phạm vi DNS."],
      ["Replacing the original network would break existing calls. A host lookup tests a different resolver.", "Thay mạng cũ có thể làm hỏng kết nối đang dùng. Tra tên trên máy chủ sẽ thử bộ phân giải khác."],
      ["Check which network supplies the default gateway when adding a second link.", "Khi thêm đường nối, hãy xem mạng nào cấp gateway mặc định."],
    ],
    hints: [
      ["Use network connect.", "Dùng network connect."],
      ["Run the lookup from the reader.", "Tra tên từ bên đọc."],
    ],
    mistakes: [
      ["join the old network. Use the other one.", "Bạn nối bên đọc vào chính mạng cũ vì thấy tên quen. Thật ra cần mạng bên kia."],
      ["resolve on the host. It uses a different resolver.", "Bạn tra tên trên máy vì muốn thử nhanh. Thật ra máy dùng DNS khác."],
    ],
  },
  {
    kind: "manual",
    title: ["A closed workshop", "Xưởng làm việc kín"],
    terms: ["bridge"],
    story: ["Two workers exchange files only within a private network. The maintainer needs to prove that the network has no default route.", "Hai tác vụ chỉ trao đổi tệp trong mạng riêng. Người bảo trì cần chứng minh mạng không có đường ra mặc định."],
    lab: "c81b",
    steps: [
      ["Create `dkp-c81b-room` with `--internal` and label `dkp.lab=c81b`.", "Tạo `dkp-c81b-room` với `--internal` và nhãn `dkp.lab=c81b`."],
      ["Run `dkp-c81b-one` and `dkp-c81b-two` on it with the same label and `alpine:3.20 sleep 1d`.", "Chạy `dkp-c81b-one` và `dkp-c81b-two` trên đó với cùng nhãn và `alpine:3.20 sleep 1d`."],
      ["Check the route table of the first and resolve the second by name.", "Xem bảng định tuyến của bên đầu rồi tra tên bên thứ hai."],
    ],
    hide: true,
    answer: [
      ["The internal network supports local names without a default route to other networks.", "Mạng nội bộ hỗ trợ tên cục bộ mà không cần tuyến mặc định ra mạng khác."],
      ["A regular bridge normally supplies a gateway. A failed public lookup alone could mean a DNS problem.", "Bridge thường có gateway. Tra tên bên ngoài thất bại có thể chỉ do lỗi DNS."],
      ["Check all interfaces before assuming a worker has no external route. The default bridge driver supports this setting. Use `none` for a container that needs only loopback.", "Hãy xem tất cả giao diện trước khi kết luận tác vụ không có đường ra ngoài. Driver bridge mặc định hỗ trợ thiết lập này. Dùng `none` nếu container chỉ cần loopback."],
    ],
    hints: [
      ["Look at ip route.", "Xem ip route."],
      ["Check Internal in inspect.", "Xem Internal trong inspect."],
    ],
    mistakes: [
      ["check DNS alone. Inspect routes too.", "Bạn chỉ kiểm DNS vì thấy tên nội bộ chạy. Thật ra vẫn cần xem tuyến."],
      ["attach another bridge. It may add a route.", "Bạn gắn thêm mạng thường vì muốn dễ kiểm tra. Thật ra có thể mở đường ra."],
    ],
  },
  {
    kind: "incident",
    title: ["The bridge that stayed", "Bridge còn sót"],
    terms: ["bridge"],
    story: ["A developer tried deleting a test bridge after closing the client. She checks the network membership after Docker refuses.", "Lập trình viên thử xoá bridge thử nghiệm sau khi đóng chương trình khách. Bạn ấy xem thành viên mạng khi Docker từ chối."],
    show: "c81b#loi",
    ask: ["What should she check next?", "Bạn ấy nên kiểm tra gì tiếp?"],
    options: [
      ["The remaining container on the bridge", "Container còn gắn trên bridge"],
      ["The subnet size", "Kích thước mạng con"],
      ["The default DNS search list", "Danh sách tìm kiếm DNS mặc định"],
      ["The image tag of the client", "Tag ảnh của bên gọi"],
    ],
    answer: [
      ["The network still has an endpoint. Identify its owner before disconnecting it.", "Mạng vẫn có đầu nối. Hãy xác định người phụ trách trước khi ngắt kết nối."],
      ["Subnet size, resolver settings and image tags do not release endpoints.", "Kích thước mạng con, cấu hình phân giải và tag ảnh đều không giải phóng đầu nối."],
      ["A shared test network may still serve another team.", "Mạng thử dùng chung có thể vẫn phục vụ nhóm khác."],
    ],
    hints: [
      ["Read the container list.", "Đọc danh sách container."],
      ["What is still attached?", "Còn gì đang gắn?"],
    ],
    mistakes: [
      ["change subnet. A user remains.", "Bạn đổi subnet vì nghĩ hết địa chỉ. Thật ra mạng vẫn có người dùng."],
      ["remove the image. The endpoint belongs to a container.", "Bạn xoá ảnh vì muốn dọn sạch. Thật ra đầu nối thuộc container."],
    ],
  },
  {
    kind: "interview",
    title: ["Picking a driver", "Chọn driver mạng"],
    terms: ["bridge"],
    ask: ["Which network would you choose for two services on one Linux server?", "Bạn chọn mạng nào cho hai dịch vụ trên một máy chủ Linux?"],
    follow: ["What about multiple machines?", "Nếu có nhiều máy thì sao?"],
    followAnswer: ["I would consider an overlay with an orchestrator. A local bridge stops at one host.", "Em sẽ cân nhắc overlay cùng bộ điều phối. Bridge local chỉ phục vụ một máy."],
    rubric: [
      ["Chooses a local bridge", "Chọn bridge riêng"],
      ["Uses names", "Dùng tên"],
      ["Checks address ranges", "Kiểm tra dải địa chỉ"],
    ],
    answer: [
      ["I used a custom bridge for a search service and its indexer. Each had its own network namespace and a virtual link to the bridge. I used the service name so replacement did not require a new address in the config. The bridge supplied the gateway. The trade-off was scope: another host could not join that bridge. I let Docker choose the subnet initially and checked for overlap with our office routes before moving the setup to a server. I recorded the range for future deployments.", "Em từng dùng bridge tự tạo cho dịch vụ tìm kiếm và bên lập chỉ mục. Mỗi bên có không gian mạng riêng và một đường nối ảo tới cầu. Em dùng tên dịch vụ để khi thay container khỏi sửa địa chỉ trong cấu hình. Cầu cấp gateway cho cả hai. Điểm hạn chế là máy khác không tham gia được bridge đó. Ban đầu em để Docker chọn mạng con rồi kiểm tra xem dải này có trùng tuyến mạng văn phòng trước khi chuyển lên máy chủ."],
    ],
    hints: [
      ["Where does the bridge end?", "Cầu kết thúc ở đâu?"],
      ["What changes after replacement?", "Sau khi thay container thì gì đổi?"],
    ],
    mistakes: [
      ["use host. Isolation is lost.", "Bạn dùng host vì muốn đơn giản. Thật ra bạn mất cách ly mạng."],
      ["choose a familiar range. It may overlap.", "Bạn chọn IP quen thuộc vì thấy dễ nhớ. Thật ra dải mạng có thể trùng."],
    ],
  },
]
