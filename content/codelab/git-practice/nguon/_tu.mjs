const terms = [
 [/credential|trợ lý đăng nhập/i,'Credential helper · program that stores or supplies your login for Git','Trợ lý đăng nhập (credential helper) · chương trình lưu hoặc cung cấp thông tin đăng nhập cho Git'],
 [/lease/i,'Lease · expected remote tip before a rewrite','Điều kiện đẩy (lease) · mã đầu nhánh từ xa dự kiến trước khi viết lại'],
 [/worktree/i,'Worktree · a separate checkout sharing the repository','Thư mục làm việc (worktree) · bản mở riêng dùng chung kho'],
 [/gitlink/i,'Gitlink · entry pointing to a submodule commit','Liên kết Git (gitlink) · mục trỏ tới commit của kho con'],
 [/submodule/i,'Submodule · repository linked at a fixed commit','Kho con (submodule) · kho được ghim tại một commit'],
 [/sparse/i,'Sparse checkout · keep selected paths on disk','Bản mở thưa (sparse checkout) · chỉ hiện đường dẫn đã chọn trên đĩa'],
 [/LFS/i,'LFS · store large assets separately from Git history','Lưu tệp lớn (LFS) · lưu tài nguyên lớn riêng khỏi lịch sử Git'],
 [/packfile|git gc/i,'Packfile · a file grouping Git objects','Tệp gói (packfile) · tệp gom nhiều đối tượng Git'],
 [/blob/i,'Blob · stored file content without a name','Đối tượng nội dung (blob) · dữ liệu tệp không kèm tên'],
 [/hook/i,'Hook · a script triggered by a Git event','Móc tự động (hook) · script chạy khi Git gặp một sự kiện'],
 [/pre-receive/i,'Pre-receive · server check before updating refs','Kiểm trước khi nhận (pre-receive) · kiểm trên máy chủ trước khi cập nhật tham chiếu'],
 [/allowed.signers/i,'Allowed signers · trusted identities and public keys','Danh sách người ký (allowed signers) · danh tính và khoá công khai được tin cậy'],
 [/cherry-pick/i,'Cherry-pick · apply a specific commit on another branch','Chọn commit (cherry-pick) · áp dụng một commit sang nhánh khác'],
 [/hotfix/i,'Hotfix · urgent fix for a released version','Bản vá nóng (hotfix) · sửa gấp bản đã phát hành'],
 [/annotated|thẻ chú thích/i,'Annotated tag · a tag with its own message and author','Thẻ chú thích (annotated tag) · thẻ có lời nhắn và tác giả riêng'],
 [/vùng chờ|staged|index/i,'Index · files selected for the next commit','Vùng chờ (index) · bản đã chọn cho commit kế tiếp'],
 [/cây|tree/i,'Tree · the paths and contents in a snapshot','Cây (tree) · danh sách đường dẫn và nội dung trong một bản chụp'],
 [/HEAD/i,'HEAD · the current checkout','HEAD · vị trí hiện đang mở'],
 [/đầu nhánh|đầu cũ|đầu mới|tip/i,'Tip · the latest commit on a branch','Đầu nhánh (tip) · commit mới nhất trên nhánh'],
 [/tua thẳng|fast-forward|--ff-only/i,'Fast-forward · advance a branch without a merge commit','Tua thẳng (fast-forward) · dời nhánh tới trước mà không tạo commit hợp nhất'],
 [/nhánh dự phòng|backup branch|git branch (saved|before|rescue)/i,'Backup branch · a name keeping the old commit reachable','Nhánh dự phòng (backup branch) · tên giữ đường tới commit cũ'],
 [/reflog/i,'Reflog · local history of reference moves','Reflog · nhật ký cục bộ ghi mỗi lần tham chiếu di chuyển'],
 [/stash/i,'Stash · temporary storage for unfinished edits','Stash · nơi cất tạm thay đổi đang làm'],
 [/bare/i,'Bare repository · a repository without checked-out files','Kho bare (bare repository) · kho không có bản tệp đang làm'],
 [/remote|kho xa|origin\//i,'Remote · a named repository used for exchange','Kho xa (remote) · kho có tên dùng để trao đổi dữ liệu'],
 [/upstream/i,'Upstream · the original project in a fork workflow','Upstream · kho gốc khi đóng góp qua fork'],
 [/fork/i,'Fork · a separate copy of a project','Fork · bản sao dự án ở kho riêng'],
 [/pull request|\bPR\b/i,'Pull request · a proposal to merge a branch','Pull request (PR) · đề xuất nhập một nhánh'],
 [/bisect/i,'Bisect · narrow the search by testing revisions','Bisect · thu hẹp khoảng tìm lỗi bằng kiểm thử từng bản'],
 [/blame/i,'Blame · trace the last edit of a line','Blame · truy nguồn lần sửa cuối của một dòng'],
 [/rebase/i,'Rebase · replay commits on a new base','Rebase · phát lại commit trên gốc mới'],
 [/fixup/i,'Fixup · a correction folded into an earlier commit','Fixup · bản sửa gộp vào commit trước'],
 [/squash/i,'Squash · combine several commits into one','Squash · gộp nhiều commit thành một'],
 [/revert/i,'Revert · add a commit that reverses a change','Revert · thêm commit đảo ngược thay đổi'],
 [/tách rời|detached/i,'Detached HEAD · a checkout pointing directly at a commit','HEAD tách rời (detached HEAD) · vị trí trỏ thẳng tới commit'],
 [/hunk|khối sửa/i,'Hunk · a group of nearby changed lines','Khối sửa (hunk) · nhóm dòng thay đổi gần nhau'],
 [/diff/i,'Diff · the difference between two versions','Diff · phần chênh lệch giữa hai bản']
]
const lastTerms = [
 [/autocrlf|CRLF|\bLF\b/i,'CRLF and LF · Windows and Unix-style line endings','CRLF và LF · hai kiểu xuống dòng trên Windows và Unix'],
 [/includeIf/i,'includeIf · load another config file when a condition matches','includeIf · nạp tệp cấu hình khác khi điều kiện khớp'],
 [/--show-origin/i,'Origin · where a setting was read from','nguồn cấu hình (origin) · nơi Git đọc giá trị'],
 [/\.gitattributes/i,'Attributes · rules applied to matching paths','thuộc tính (attributes) · quy tắc cho đường dẫn khớp mẫu'],
 [/\bUU\b/i,'UU · both sides edited a file and Git needs a resolution','UU · cả hai bên sửa tệp và Git cần bản giải quyết'],
 [/\bXML\b/i,'XML · text organised with opening and closing tags','XML · văn bản có cấu trúc bằng thẻ mở và thẻ đóng'],
 [/\bservlet\b/i,'Servlet · Java component handling a web request','servlet · thành phần Java xử lý yêu cầu web'],
 [/sign-off|signed-off/i,'Sign-off · a contributor’s declaration in the commit message','xác nhận đóng góp (sign-off) · lời xác nhận trong thông điệp commit'],
 [/\bZIP\b/i,'ZIP · an archive of files','ZIP · tệp nén chứa các tệp'],
 [/\bCI\b/i,'CI · automated checks on a change','tích hợp liên tục (CI) · kiểm tra tự động thay đổi']
]
// Chỉ nhận trọn từ: "lease" không được bắt trong "release", "tip" trong "multiple", "HEAD" trong "ahead".
const tronTu = (key,words) => new RegExp('(?<!\\p{L})(?:'+key.source+')(?:(?<=[^\\p{L}])|(?:s|es|d|ed|ing)?(?!\\p{L}))','iu').test(words)
export function definitions(d,i,chapter) {
 const words=[d.title,d.story,d.ask,d.show,d.solve,...d.why].join(' ')
 const familiar = /^(Index|Tree|HEAD|Tip|Fast-forward|Backup branch|Remote|Diff|Pull request)\b/
 return (chapter>=14 ? [...lastTerms,...terms] : terms).filter(([key,en])=>tronTu(key,words) && (chapter<7 || !familiar.test(en))).slice(0,3).map(row=>row[i+1])
}
