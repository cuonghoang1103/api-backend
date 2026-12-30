import {Q,M,O,lines,put,add,team,a,files} from './_nhom.mjs'
import {base,branch,server} from './_ca.mjs'
const profile=add('README.md','# Lio','Profile')
const portfolio=lines(profile,put('vite.config.js',"export default { base: '/' }"))
const fork=lines(server,'git remote rename origin upstream','git init -q --bare -b main fork.git','git remote add origin fork.git','git push -qu origin main')
const signed='git commit -s -m "Explain port"'
const doc=put('README.md','# Harbor','')
export default [[
 M(profile,[put('README.md','# Lio\nI build small APIs.\nDemo: Harbor'), 'git add README.md','git commit -m Profile'],'git show HEAD:README.md',
 'A profile draft|Bản nháp hồ sơ','Lio opened his profile repository and saw only his name. He wants a local draft that tells a visitor what he builds and names a demo.|Lio mở kho hồ sơ và chỉ thấy tên mình. Bạn ấy muốn bản nháp cục bộ cho khách biết mình làm gì và tên một bản demo.',
 'Keep the heading in README.md. Add the line I build small APIs. Add the line Demo: Harbor. Stage README.md. Commit the draft.|Giữ tiêu đề trong README.md. Thêm dòng I build small APIs. Thêm dòng Demo: Harbor. Chọn README.md. Commit bản nháp.',
 'The root README.md contains the introduction.|README.md ở gốc chứa lời giới thiệu.~The committed version includes the demo name.|Bản đã commit có tên demo.',
 ['git add README.md~it would publish the draft|lệnh sẽ công bố bản nháp~the edit was only staged|thay đổi chỉ vào vùng chờ','git show HEAD:README.md~it would show unsaved work|lệnh sẽ hiện việc chưa lưu~it read the last commit|lệnh đọc commit cuối'])
],[
 M(portfolio,[put('vite.config.js',"export default { base: '/harbor/' }"),'git add vite.config.js','git commit -m Base'],'git show HEAD:vite.config.js',
 'The missing prefix|Thiếu tiền tố','Mia checked her local Vite configuration after a preview requested assets at the root. She wants a project site under /harbor/ and needs the next build to use that prefix.|Mia kiểm tra cấu hình Vite trên máy sau khi bản xem thử tìm tài nguyên ở gốc. Bạn ấy muốn trang dự án ở /harbor/ và cần bản dựng sau dùng tiền tố đó.',
 'Set base to /harbor/ in vite.config.js. Stage the configuration. Commit the correction.|Đặt base thành /harbor/ trong vite.config.js. Chọn tệp cấu hình. Commit bản sửa.',
 'The configured prefix includes the repository name.|Tiền tố cấu hình có tên kho.~Vite uses it at build time.|Vite dùng giá trị này lúc dựng.',
 ['git add vite.config.js~Git would infer the prefix|Git sẽ đoán tiền tố~the root setting remained|cấu hình gốc vẫn còn','git commit -m Base~the old build would change|bản dựng cũ sẽ đổi~a rebuild was still needed|vẫn cần dựng lại'])
],[
 M(base,['mkdir .devcontainer',put('.devcontainer/devcontainer.json','{"name":"Harbor","image":"mcr.microsoft.com/devcontainers/base:ubuntu"}'),'git add .devcontainer/devcontainer.json','git commit -m Container'],
 'git show HEAD:.devcontainer/devcontainer.json',
 'A shared environment file|Tệp môi trường chung','Teo checked out the project and found no environment settings. He wants to share a local configuration for a future Codespaces session.|Teo mở dự án và không thấy cấu hình môi trường. Bạn ấy muốn chia sẻ cấu hình cục bộ cho phiên Codespaces sau này.',
 'Create .devcontainer. Write devcontainer.json there with name Harbor and image mcr.microsoft.com/devcontainers/base:ubuntu. Stage the JSON file. Commit it.|Tạo thư mục .devcontainer. Ghi devcontainer.json trong đó với name là Harbor và image là mcr.microsoft.com/devcontainers/base:ubuntu. Chọn tệp JSON. Commit tệp.',
 'The configuration is tracked at the expected path.|Cấu hình được theo dõi đúng đường dẫn.~The exercise checks the file locally.|Bài tập kiểm tra tệp trên máy.',
 ['git add .devcontainer~an empty folder would be tracked|thư mục rỗng sẽ được theo dõi~Git needed a file|Git cần một tệp','git commit -m Container~a session would start|phiên làm việc sẽ mở~the commit only stored configuration|commit chỉ lưu cấu hình'])
],[
 Q(fork,'git remote -v','git remote get-url origin','The contribution target|Nơi gửi đóng góp','Rin cloned a project and added her own fork. She wants to send her docs branch to her copy while leaving the original untouched.|Rin clone dự án rồi thêm fork của mình. Bạn ấy muốn gửi nhánh docs lên bản riêng và giữ nguyên kho gốc.',
 'Which command sends the local docs branch to her fork?|Lệnh nào gửi nhánh docs cục bộ lên fork của Rin?',
 'git push origin docs~git push upstream docs~git fetch origin docs~git fetch upstream docs',
 'Origin points to fork.git.|Origin trỏ tới fork.git.~Upstream points to the original.|Upstream trỏ tới kho gốc.~Fetching origin downloads refs.|Fetch từ origin tải tham chiếu về.~Fetching upstream reads the original.|Fetch từ upstream đọc kho gốc.',
 ['the maintainer needed a direct push|cần đẩy thẳng tới người quản lý~the target was the original|đích là kho gốc','fetch would upload docs|fetch sẽ tải docs lên~the transfer direction was reversed|chiều truyền bị ngược'],'read'),
 Q(lines(fork,branch('docs'),doc,'git add README.md',signed),'git log -1 --format=%B','git log -1 --format=%an','The final line|Dòng cuối','Mia used git commit -s for her first contribution. She sees a line below the subject and wants to explain it to the maintainer.|Mia dùng git commit -s cho đóng góp đầu tiên. Bạn ấy thấy một dòng dưới tiêu đề và muốn giải thích với người quản lý.',
 'What does the final line record?|Dòng cuối ghi nhận điều gì?',
 'A sign-off|Lời xác nhận đóng góp~A verified signature|Chữ ký đã xác minh~An approval|Lời duyệt bài~A merge request|Yêu cầu nhập nhánh',
 'The trailer records the contributor’s sign-off.|Dòng cuối ghi lời xác nhận của người đóng góp.~Cryptographic signing uses -S.|Ký mật mã dùng -S.~Review approval comes from a reviewer.|Người review mới duyệt bài.~A pull request is separate from the commit.|Pull request tách biệt với commit.',
 ['the lowercase flag signed cryptographically|cờ chữ thường sẽ ký mật mã~it added a text trailer|lệnh thêm dòng chữ cuối','the maintainer had approved the work|người quản lý đã duyệt~the author supplied the trailer|tác giả tự thêm dòng cuối'],'read'),
 Q(fork,lines('git remote -v','git branch -vv'),'git branch --show-current','An update from maintainers|Cập nhật từ người quản lý','Lio heard that maintainers changed the API. He sees two remotes and wants to update upstream/main locally without moving his current branch.|Lio nghe tin người quản lý vừa đổi API. Bạn ấy thấy hai kho xa và muốn cập nhật upstream/main trên máy mà không dời nhánh hiện tại.',
 'Which command should he use?|Bạn ấy nên dùng lệnh nào?',
 'git fetch upstream~git pull upstream main~git fetch origin~git push origin main',
 'Fetch updates remote-tracking refs.|Fetch cập nhật tham chiếu theo dõi.~Pull also integrates changes.|Pull còn nhập thay đổi.~Origin is the fork.|Origin là fork.~Push sends commits away.|Push gửi commit đi.',
 ['pull would only update tracking refs|pull chỉ cập nhật tham chiếu~it also tried integration|lệnh còn thử nhập thay đổi','origin was the original|origin là kho gốc~it pointed to his copy|nó trỏ tới bản riêng']),
 O(fork,'git remote -v',['git switch -c docs',doc,'git add README.md',signed,'git push -u origin docs'],'git --git-dir=fork.git log -1 --format=%B docs',
 'A signed-off patch|Bản sửa có xác nhận','Teo found a missing heading in the project guide. He wants a signed-off docs commit in his fork and wants to start the branch before editing.|Teo thấy hướng dẫn dự án thiếu tiêu đề. Bạn ấy muốn tạo nhánh trước khi sửa rồi gửi commit có xác nhận lên nhánh docs ở fork.',
 'Which sequence creates the branch, writes the guide and sends the commit?|Thứ tự nào tạo nhánh, viết hướng dẫn rồi gửi commit?',
 'The new guide must be staged before the signed-off commit.|Hướng dẫn mới cần được chọn trước commit có xác nhận.~The final push sets tracking on the fork.|Lần đẩy cuối đặt theo dõi ở fork.',
 ['git commit -s~it would include new files automatically|lệnh sẽ tự lấy tệp mới~the guide was still untracked|hướng dẫn vẫn chưa được theo dõi','git push upstream docs~upstream was the fork|upstream là fork~the original was targeted|lệnh nhắm kho gốc'])
],[
 M(profile,[put('README.md','# Harbor\nRun: bash check.sh'),put('check.sh','echo Ready'),'git add README.md check.sh','git commit -m Demo'],lines('git show HEAD:README.md','bash check.sh'),
 'A reproducible demo|Demo chạy lại được','Mia asked a classmate to try Harbor and received a question about how to run it. She wants a local portfolio example that a visitor can reproduce.|Mia nhờ bạn thử Harbor và nhận câu hỏi về cách chạy. Bạn ấy muốn ví dụ portfolio cục bộ để khách tự chạy lại được.',
 'Write the heading # Harbor in README.md. Add the line Run: bash check.sh. Write echo Ready to check.sh. Stage both files. Commit the demo.|Ghi tiêu đề # Harbor trong README.md. Thêm dòng Run: bash check.sh. Ghi echo Ready vào check.sh. Chọn cả hai tệp. Commit demo.',
 'The README gives a runnable command.|README có lệnh chạy được.~The demo prints Ready locally.|Demo in Ready trên máy.',
 ['git add README.md~the referenced script would follow|script được nhắc sẽ đi theo~the script remained untracked|script vẫn chưa được theo dõi','git commit -am Demo~new scripts were included|script mới sẽ được lấy~only tracked changes were selected|chỉ thay đổi đã theo dõi được chọn'])
]]
