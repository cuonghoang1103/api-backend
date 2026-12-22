/**
 * Bản Anh cho lời nhận xét của máy soát CV (WEB-31, 22/12/2026). Máy chủ trả câu tiếng Việt dựng từ mẫu cố định
 * (src/services/cv/rules/*); ở đây so lại với mẫu đó. Câu chưa có mẫu thì giữ tiếng Việt. Test chạy chính máy soát để bắt
 * câu mới thêm mà quên dịch. Lời chấm của AI không đi qua đây.
 */
import { vungNgay } from '../../lib/dichKhu';

const MAU: [string, string][] = [
  ['"{0}" — {1}', '"{0}": {1}'],
  // bulletLinter
  ['Mở đầu bằng "{0}" mô tả vị trí, không phải việc bạn làm. Bắt đầu bằng động từ mạnh + kết quả.', 'Opening with "{0}" describes a position, not what you did. Start with a strong verb and a result.'],
  ['Động từ mở đầu yếu ("{0}"). Nếu bạn là người làm chính, dùng động từ mạnh hơn (xây dựng, thiết kế, tối ưu; built, led…).', 'Weak opening verb ("{0}"). If you led the work, use a stronger one (built, designed, led…).'],
  ['Không mở đầu bằng động từ hành động — nhà tuyển dụng đọc lướt phần đầu mỗi dòng.', 'Does not start with an action verb. Recruiters skim the first words of each line.'],
  ['Chỉ mô tả công việc, chưa có kết quả. "Xây REST API" là nhiệm vụ; "…giảm thời gian tải từ 4s xuống 900ms" là thành tích.', 'Describes a task with no result. "Built a REST API" is a task; "…cut load time from 4s to 900ms" is an achievement.'],
  ['Có kết quả nhưng chưa có con số. Nếu đo được (thời gian, tỉ lệ lỗi, số user…), thêm vào sẽ mạnh hơn nhiều.', 'Has a result but no number. If you can measure it (time, error rate, users…), adding it makes this much stronger.'],
  ['Tránh "I/my/we" — CV ngầm hiểu chủ ngữ là bạn.', 'Avoid "I/my/we". A CV already implies you are the subject.'],
  ['Câu bị động — chuyển sang chủ động (bạn là người hành động).', 'Passive voice. Make it active: you are the one who acted.'],
  ['Từ sáo rỗng ("{0}") không nói lên điều gì — bỏ đi, thay bằng bằng chứng cụ thể.', 'Buzzword ("{0}") says nothing. Replace it with concrete evidence.'],
  ['Mô tả sự "có mặt" trong nhóm chứ không phải đóng góp của bạn — nói rõ BẠN đã làm gì và kết quả.', 'Says you were on the team, not what you contributed. State what YOU did and the result.'],
  ['Bullet quá dài (>2 dòng khi render) — nhà tuyển dụng lướt, hãy cô đọng.', 'Too long (more than 2 lines). Recruiters skim, so tighten it.'],
  ['Bullet quá ngắn — chưa đủ để chứng minh điều gì.', 'Too short to prove anything.'],
  // documentLinter
  ['Thiếu họ tên.', 'Your name is missing.'], ['Thêm họ tên ở đầu CV.', 'Add your name at the top.'],
  ['Không có cách liên hệ (email/điện thoại).', 'No contact details (email or phone).'], ['Thêm email chuyên nghiệp.', 'Add a professional email address.'],
  ['Chưa có link GitHub — với kỹ sư, GitHub là bằng chứng.', 'No GitHub link. For an engineer, GitHub is evidence.'], ['Thêm link GitHub (repo thật, có README).', 'Add your GitHub (real repos with a README).'],
  ['Chưa có phần tóm tắt.', 'No summary section.'], ['2–3 câu: bạn là ai, mạnh gì, tìm vai trò nào.', '2–3 sentences: who you are, your strengths, the role you want.'],
  ['CV quốc tế không nên có ngày sinh — một số ATS/nhà tuyển dụng loại vì lý do tuân thủ.', 'An international CV should not include a date of birth. Some employers reject it for compliance reasons.'], ['Bỏ ngày sinh khi nhắm thị trường US/EU/remote.', 'Remove it for US/EU/remote roles.'],
  ['CV quốc tế không nên có ảnh.', 'An international CV should not include a photo.'], ['Bỏ ảnh khi nhắm thị trường US/EU/remote.', 'Remove it for US/EU/remote roles.'],
  ['"{0}": ngày kết thúc trước ngày bắt đầu.', '"{0}": the end date is before the start date.'],
  ['Dự án "{0}" không có link/repo/demo — một claim không kiểm chứng được.', 'Project "{0}" has no link, repo or demo, so the claim cannot be checked.'], ['Thêm link GitHub hoặc bản deploy.', 'Add a GitHub or live link.'],
  ['Kinh nghiệm chưa sắp theo thứ tự mới → cũ.', 'Experience is not listed newest first.'], ['Đưa công việc gần nhất lên đầu.', 'Put your most recent job first.'],
  ['Có khoảng trống >6 tháng trước "{0}".', 'There is a gap of more than 6 months before "{0}".'], ['Nếu có lý do (học, dự án cá nhân), cân nhắc ghi rõ.', 'If there is a reason (study, personal project), consider saying so.'],
  ['Chưa có mục kinh nghiệm làm việc.', 'No work experience section.'], ['Thêm các vai trò đã làm, kèm thành tích đo được.', 'Add your past roles with measurable achievements.'],
  ['Là fresher/sinh viên thì DỰ ÁN là bằng chứng chính — nhưng chưa có mục nào.', 'For a student or fresher, PROJECTS are the main evidence, and there are none yet.'], ['Thêm 2–3 dự án thật (cá nhân/đồ án/hackathon) có link.', 'Add 2–3 real projects (personal, coursework, hackathon) with links.'],
  ['Cả CV không có dòng nào chứa con số — CV sẽ bị lướt qua và bỏ.', 'Not one line has a number, so this CV will be skimmed and dropped.'], ['Thêm số đo vào ít nhất vài bullet mạnh nhất (thời gian, %, quy mô).', 'Add measurements to at least your strongest bullets (time, %, scale).'],
  ['CV chưa có dòng thành tích/mô tả nào — không có bằng chứng năng lực để nhà tuyển dụng đánh giá.', 'There are no achievement lines, so recruiters have no evidence to judge.'], ['Mỗi mục (kinh nghiệm/dự án) nên có 2–4 bullet: động từ hành động + việc đã làm + kết quả đo được.', 'Give each job or project 2–4 bullets: action verb + what you did + measurable result.'],
  ['Chưa có dòng thành tích nào đủ mạnh (động từ hành động + kết quả đo được).', 'No achievement line is strong yet (action verb + measurable result).'], ['Viết lại vài bullet quan trọng nhất theo dạng: đã làm gì → tác động đo được.', 'Rewrite your key bullets as: what you did → measurable impact.'],
  ['{0} kỹ năng không có dòng nào chứng minh: {1}.', '{0} skills with no line to back them up: {1}.'], ['Mỗi kỹ năng nên có ít nhất một bullet thể hiện bạn đã dùng nó — nếu không, interviewer sẽ hỏi đúng chỗ đó. Hoặc bỏ kỹ năng bạn không thật sự vững.', 'Each skill should have at least one bullet showing you used it, or interviewers will ask about it. Otherwise remove skills you are not confident in.'],
  ['{0} dòng thành tích mạnh (động từ hành động + kết quả đo được).', '{0} strong achievement lines (action verb + measurable result).'],
  ['Nhiều bullet có số liệu — nhà tuyển dụng tin được.', 'Many bullets have numbers, which makes them credible.'],
  ['Có GitHub — bằng chứng kỹ thuật kiểm chứng được.', 'GitHub is linked: technical evidence people can check.'],
  // conventions
  ['Sinh viên: học vấn lên đầu; dự án/hackathon/CLB là bằng chứng chính; KHÔNG coi "thiếu kinh nghiệm" là lỗi.', 'Student: education first; projects, hackathons and clubs are the main evidence; missing work experience is NOT a fault.'],
  ['Fresher: dự án là mục quan trọng nhất; mỗi dự án nên có link/repo/demo; đừng liệt kê môn học như thành tích.', 'Fresher: projects matter most; each should have a link, repo or demo; do not list courses as achievements.'],
  ['Junior: cân bằng kinh nghiệm & dự án; bắt đầu kỳ vọng có kết quả đo được.', 'Junior: balance experience and projects; measurable results start to be expected.'],
  ['Mid: kinh nghiệm dẫn dắt; mỗi vai trò cần thành tích có số liệu, không chỉ nhiệm vụ.', 'Mid: experience leads; each role needs achievements with numbers, not just tasks.'],
  ['Senior: phạm vi/quyền sở hữu/quyết định kỹ thuật/ảnh hưởng kinh doanh; học vấn co lại 1 dòng; bullet cấp nhiệm vụ là điểm trừ.', 'Senior: scope, ownership, technical decisions, business impact; education in one line; task-level bullets count against you.'],
  ['Lead: lãnh đạo, mentorship, kết quả tổ chức & kinh doanh; tránh liệt kê chi tiết cài đặt cấp thấp.', 'Lead: leadership, mentoring, organisational and business results; skip low-level implementation details.'],
];
const RE = MAU.map(([vi, en]) => ({ re: new RegExp(`^${vi.split(/\{\d\}/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([\\s\\S]+)')}$`), en, long: /^"\{0\}" — /.test(vi) }));

/** Bản Anh, hoặc null khi chưa có mẫu. */
export function sangAnh(cau: string): string | null {
  for (const { re, en, long } of RE) {
    if (long) continue;
    const m = re.exec(cau);
    if (m) return en.replace(/\{(\d)\}/g, (_x, i: string) => m[Number(i) + 1]);
  }
  // `"trích dòng" — lời nhận xét`: dịch phần nhận xét, giữ nguyên chữ của người dùng (chữ đó cũng có thể chứa " — ").
  for (let i = cau.indexOf('" — '); cau.startsWith('"') && i > 0; i = cau.indexOf('" — ', i + 1)) {
    const sau = sangAnh(cau.slice(i + 4));
    if (sau) return `${cau.slice(0, i + 1)}: ${sau}`;
  }
  return null;
}
export const dichSoat = (cau: string): string => (vungNgay() === 'en-GB' ? sangAnh(cau) ?? cau : cau);
