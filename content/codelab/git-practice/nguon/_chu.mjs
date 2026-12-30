import v1 from './_viet1.mjs'
import v2 from './_viet2.mjs'
import v3 from './_viet3.mjs'
import { speak } from './_noi.mjs'

const notes = {...v1,...v2,...v3}
const opening = {
  '1.1/1':'The first M says the index holds a different port from HEAD, while the second M tells you that the disk copy changed again.|||Chữ M đầu cho biết cổng trong vùng chờ khác HEAD, còn chữ M sau báo bản trên đĩa đã đổi thêm lần nữa.',
  '1.1/2':'Git saved 81 when you ran add, so the later write of 82 stayed on disk.|||Git chép 81 lúc bạn chạy add, nên lần ghi 82 sau đó chỉ nằm trên đĩa.',
  '1.2/1':'The parent ID matches Name service, and the tree lists both api.txt and name.|||Mã cha khớp Name service, còn cây liệt kê cả api.txt và name.',
  '1.2/2':'The subject belongs to the commit, so the new ID points to the same tree as saved.|||Tiêu đề thuộc commit nên mã mới vẫn trỏ cùng cây với saved.',
  '1.3/5':'Removing test from the index leaves just the approved change to api.txt ready.|||Gỡ test khỏi vùng chờ để lại đúng thay đổi đã duyệt của api.txt.',
  '1.5/1':'The listing includes debug.log, which means Git tracks it regardless of the ignore pattern.|||Danh sách có debug.log, nghĩa là Git theo dõi tệp này dù đã có mẫu bỏ qua.',
  '3.3/2':'Adding the resolution records 8443 in the index while MERGE_HEAD still marks the pending merge.|||Add bản giải ghi 8443 trong vùng chờ, còn MERGE_HEAD vẫn đánh dấu lần nhập đang chờ.',
  '3.4/2':'Replaying Set limit changes its parent, which gives it a new ID while retaining the subject.|||Phát lại Set limit làm đổi cha, khiến commit có mã mới và giữ tiêu đề.',
  '3.5/2':'Autosquash folds the correction into Add page while keeping Test page separate.|||Autosquash gộp bản sửa vào Add page và giữ Test page riêng.'
}
const bilingual = s => s.replace('|','|||')
export function polish(number,tasks) {
  const rows = notes[number].trim().split('\n')
  for (const [i,d] of tasks.entries()) {
    const [lead,...mistakes] = rows[i].split('~').map(bilingual)
    d.mistakes = mistakes
    if (d.kind==='interview') {
      speak(d,number)
      continue
    }
    const intro = opening[number+'/'+(i+1)]
    if (intro) d.why[0] = intro
    d.why = [lead,...d.why]
    if (number==='1.4' && d.kind==='incident') {
      d.why = [
        'A week from now, Update will tell a reviewer nothing about the port change.|||Một tuần nữa, đọc Update sẽ chẳng ai biết bạn đổi cổng nào.',
        'git commit --amend -m replaces the tip with a new commit titled Use TLS.|||git commit --amend -m thay đầu nhánh bằng commit mới có tiêu đề Use TLS.',
        'Both lines below show tree ID 9000198, so the files match exactly.|||Hai dòng cuối cùng in mã cây 9000198, tức là các tệp giống hệt nhau.',
        'Check the index first because amend includes everything staged there.|||Kiểm tra vùng chờ trước vì amend lấy luôn mọi thứ đang chờ.',
        'An empty commit adds an entry, while a tag and a note attach text elsewhere.|||Commit rỗng thêm một mục, còn thẻ và ghi chú gắn chữ ở chỗ khác.',
        'Keep the original on a shared branch so teammates can continue from the same ID.|||Trên nhánh chung hãy giữ bản gốc để đồng đội tiếp tục làm việc từ cùng mã commit.'
      ]
    }
  }
}
