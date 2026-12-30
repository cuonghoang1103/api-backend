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
  loopback: ['the address 127.0.0.1, by which a machine or container reaches only itself.', 'địa chỉ 127.0.0.1, máy hoặc container dùng nó để gọi chính mình.', 'request', 'gọi'],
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
  "context": ["The folder supplied as the last build argument. COPY reads sources from it.","Ngữ cảnh dựng là thư mục ở cuối lệnh dựng. COPY đọc nguồn từ đó.","ngữ cảnh"],
  "BuildKit": ["The builder that selects inputs and runs Dockerfile steps.","Bộ dựng chọn đầu vào và thực hiện các bước trong Dockerfile.","bộ dựng"],
  "lockfile": ["A file that records the resolved package versions.","Tệp khoá ghi chính xác các phiên bản gói đã chọn.","tệp khoá"],
  "pipefail": ["A shell option that fails a pipeline if any command fails.","Tuỳ chọn khiến cả ống dẫn hỏng khi một lệnh trong đó hỏng."],
  "heredoc": ["A script block between a marker such as <<EOF and a closing EOF.","Khối script từ dấu mở như <<EOF tới dòng EOF kết thúc."],
  "CRLF": ["A Windows line ending with bytes 0d 0a. LF alone is 0a.","Kiểu xuống dòng Windows gồm hai byte 0d 0a. LF chỉ có 0a."],
  "ARG": ["A build argument available after its declaration in a stage.","Tham số lúc dựng, dùng được sau khi khai trong stage."],
  "ENV": ["A variable stored in the image configuration and passed to containers.","Biến lưu trong cấu hình ảnh và truyền cho container."],
  "stage": ["A part of a Dockerfile that starts with FROM.","Một đoạn Dockerfile bắt đầu bằng FROM."],
  "secret mount": ["A temporary file supplied to one RUN by BuildKit.","Tệp tạm do BuildKit cấp cho một RUN."],
  "scratch": ["An empty starting filesystem with no programs or shell.","Nền trống, không có chương trình hay shell."],
  "cache": ["Saved build results. A matching key lets BuildKit reuse a step.","Kết quả dựng đã lưu. Khoá trùng cho phép BuildKit dùng lại một bước."],
  "workspace": ["A repository with several related packages and a shared install.","Kho mã gồm nhiều gói liên quan, cài chung một lượt."],
  "bind mount": ["Here, a temporary view of a build input during RUN.","Ở đây là cách cho RUN nhìn thấy tạm thời một đầu vào lúc dựng."],
  "cache mount": ["A reusable folder for RUN that stays outside image layers.","Thư mục dùng lại giữa các RUN, nằm ngoài tầng ảnh."],
  "loader": ["The program the kernel starts to load shared libraries before the executable runs.","Chương trình nhân gọi để nạp thư viện dùng chung trước khi chạy tệp chính.","dynamic loader","trình nạp"],
  "libc": ["The C library. Alpine uses musl and Debian uses glibc.","Thư viện C. Alpine dùng musl và Debian dùng glibc."],
  "wheel": ["A prebuilt Python package with tags describing compatible platforms.","Gói Python dựng sẵn có tag ghi nền tảng tương thích."],
  "capability": ["One specific Linux privilege, such as opening raw sockets.","Một quyền cụ thể trong Linux, chẳng hạn mở socket thô."],
  "tmpfs": ["Temporary memory-backed storage that disappears when the container stops.","Vùng lưu tạm trong RAM, mất khi container dừng."],
  "Trivy": ["A scanner that compares packages with vulnerability records.","Máy quét đối chiếu các gói với hồ sơ lỗ hổng."],
  "SBOM": ["A software bill of materials listing components and versions.","Danh mục thành phần phần mềm và phiên bản."],
}
export const definitions = (d, i) => d.terms.map(key => [key, terms[key][i]])
