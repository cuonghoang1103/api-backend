const terms = [
 [/vùng chờ|staged|index/i,'Index · files selected for the next commit','Vùng chờ (index) · bản đã chọn cho commit tiếp theo'],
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
export function definitions(d,i) {
 const words=[d.title,d.story,d.ask,d.show,d.solve,...d.why].join(' ')
 return terms.filter(([key])=>key.test(words)).map(row=>row[i+1])
}
