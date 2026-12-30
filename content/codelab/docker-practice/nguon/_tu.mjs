// Từ điển của bộ đề: khoá ⇒ [nghĩa EN, nghĩa VI, chữ có thể gặp thay cho khoá]. Đề khai khoá ở trường `terms` (tối đa 3).
// Tên thuật ngữ giữ tiếng Anh như dân nghề nói; chỉ giải thích, không dịch tên.

// Biên từ theo Unicode, kể cả dấu thanh và chữ số.
export const tronTu = (key, words) => new RegExp(
  '(?<![\\p{L}\\p{M}\\p{N}_])' + key + '(?![\\p{L}\\p{M}\\p{N}_])', 'iu'
).test(words)

export const terms = {
  container: ['a process that runs isolated from the rest of the machine, with its own files.', 'tiến trình chạy tách biệt với phần còn lại của máy, có bộ tệp riêng.'],
  image: ['the read-only package of files from which containers are started.', 'gói tệp chỉ đọc dùng để tạo ra container, tiếng Việt hay gọi là ảnh.', 'ảnh'],
  'exit code': ['the number a program returns when it ends. 0 means success.', 'con số chương trình trả về khi kết thúc. 0 là thành công.', 'mã', 'code', 'exited', 'thoát'],
  hostname: ['the name a machine, or here a container, gives itself.', 'tên mà một máy, ở đây là một container, tự gọi mình.', 'tên máy'],
  kernel: ['the core of Linux. All containers on a machine share it.', 'phần lõi của Linux, tiếng Việt gọi là nhân. Mọi container trên máy dùng chung một nhân.', 'nhân'],
  cgroup: ['the part of the kernel that measures and limits memory and CPU.', 'phần của nhân Linux dùng để đo và giới hạn RAM, CPU.', 'limit', 'giới hạn'],
  layer: ['a set of file changes. An image is a stack of layers.', 'một lớp thay đổi về tệp. Ảnh là nhiều tầng như vậy chồng lên nhau.', 'layers', 'tầng'],
  'writable layer': ['the private place where a container keeps the files it writes.', 'chỗ riêng chứa những tệp mà container tự ghi ra, còn gọi là tầng ghi.', 'file', 'files', 'tệp', 'layer', 'tầng'],
  'PID 1': ['the first process in a container. When it ends, the container ends.', 'tiến trình đầu tiên trong container. Nó kết thúc thì container dừng.', 'process', 'tiến trình'],
  volume: ['storage that lives outside the container and survives its removal.', 'vùng lưu trữ nằm ngoài container, container bị xoá thì dữ liệu vẫn còn.'],
  'port mapping': ['the option -p, which connects a port of the machine with a port in the container.', 'tuỳ chọn -p, nối một cổng của máy với một cổng trong container.', 'port', 'cổng'],
  loopback: ['the address 127.0.0.1, by which a machine or container reaches only itself.', 'địa chỉ 127.0.0.1, máy hoặc container dùng nó để gọi chính mình.', '127\\.0\\.0\\.1', 'request', 'gọi'],
  stderr: ['the second output of a program, meant for errors. The first is stdout.', 'đường ra thứ hai của chương trình, dành cho lỗi. Đường thứ nhất là stdout.', 'error', 'lỗi'],
  shell: ['the program that reads the commands you type, such as sh or bash.', 'chương trình đọc lệnh bạn gõ, chẳng hạn sh hoặc bash.', 'sh', 'command', 'container'],
  UID: ['the number by which Linux knows a user. Root is 0.', 'con số mà Linux dùng để nhận ra người dùng. Root là số 0.', 'user', 'root'],
  'environment variable': ['a NAME=value pair that a program receives when it starts.', 'cặp TÊN=giá trị mà chương trình nhận lúc khởi động, gọi tắt là biến.', 'variable', 'biến', 'env', 'MODE', '-e'],
  ENTRYPOINT: ['the line in a Dockerfile that sets the fixed part of the start command.', 'dòng trong Dockerfile đặt phần cố định của lệnh chạy.'],
  CMD: ['the line in a Dockerfile that sets the default part, which you can replace.', 'dòng trong Dockerfile đặt phần mặc định, có thể thay lúc chạy.'],
  'restart policy': ['the rule that tells Docker when to start a container again.', 'quy tắc cho Docker biết khi nào thì tự bật lại container.', 'policy', '--restart', 'chính sách', 'restart'],
  healthcheck: ['a small command that Docker repeats to see whether the app still works.', 'một lệnh nhỏ Docker chạy lặp lại để biết ứng dụng còn ổn không.', 'health test', 'phép kiểm'],
  tag: ['a name for a version of an image, such as v1. It can be moved to another image.', 'tên gọi một phiên bản của ảnh, chẳng hạn v1. Tag có thể dời sang ảnh khác.', 'tên', 'name', 'latest', 'versions', 'phiên bản'],
  registry: ['a server that stores images, such as Docker Hub.', 'máy chủ cất giữ ảnh, chẳng hạn Docker Hub, tiếng Việt gọi là kho ảnh.', 'kho', 'server', 'máy chủ', 'Docker Hub', 'pull'],
  digest: ['the fingerprint of an image, sha256 and 64 characters. Other content, other digest.', 'dấu vân tay của ảnh, dạng sha256 kèm 64 ký tự. Nội dung khác thì digest khác.', 'sha256', 'ID'],
  amd64: ['the name Docker uses for the common Intel and AMD processors. The other family is arm64, found in Macs with an M chip.', 'tên Docker gọi loại CPU Intel và AMD thông dụng. Họ còn lại là arm64, có trong máy Mac chip M.', 'processor', 'CPU', 'platform'],
  manifest: ['the document in a registry that lists the parts or variants of an image.', 'tài liệu trên kho ảnh, liệt kê các phần hoặc các bản của một ảnh.', 'list', 'danh sách'],
  shebang: ['the first line of a script, #! and the program that should read it.', 'dòng đầu của script, gồm #! và chương trình dùng để đọc nó.', 'script'],
  'bind mount': ['a host file or folder attached to a path in a container.', 'tệp hoặc thư mục trên máy chủ được gắn vào một đường dẫn trong container.', 'folder','thư mục','file','tệp'],
  tmpfs: ['a temporary file system in memory, cleared when the container stops.', 'hệ thống tệp tạm trong bộ nhớ, bị xoá khi container dừng.', 'RAM','memory','bộ nhớ'],
  inode: ['the identity of a file on a Linux file system, separate from its name.', 'mã nhận diện tệp trên hệ thống tệp Linux, độc lập với tên tệp.'],
  SELinux: ['a Linux security system that can restrict access by file labels.', 'cơ chế bảo vệ trên Linux có thể giới hạn truy cập theo nhãn tệp.'],
  TTY: ['a terminal that can change output bytes when processing line breaks.', 'terminal có thể thay đổi byte đầu ra lúc xử lý xuống dòng.', 'terminal'],
  bridge: ['a virtual switch that connects containers on one host.', 'cầu mạng ảo nối các container trên cùng máy chủ.', 'network','mạng'],
  DNS: ['the system that looks up addresses by name.', 'hệ thống tra địa chỉ theo tên.', 'name','tên','resolver','phân giải'],
  alias: ['an additional name used on a specific network.', 'tên gọi thêm trên một mạng cụ thể.'],
  'host-gateway': ['a special value Docker replaces with an address for reaching the host.', 'giá trị đặc biệt mà Docker thay bằng địa chỉ để gọi tới máy chủ.'],
  TCP: ['a transport protocol that sets up a connection before sending data.', 'giao thức thiết lập kết nối trước khi truyền dữ liệu.', 'port','cổng','listener','nghe'],
  Compose: ['a tool that reads a YAML file to manage a group of services.', 'công cụ đọc tệp YAML để quản lý nhóm dịch vụ.'],
  profile: ['a group of optional Compose services you can enable on request.', 'nhóm dịch vụ tuỳ chọn trong Compose, có thể bật khi cần.'],
}
export const definitions = (d, i) => d.terms.map(key => [key, terms[key][i]])
