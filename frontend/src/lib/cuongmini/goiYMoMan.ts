/**
 * Lời chào và câu gợi ý khi vừa mở CuongMini: theo trang đang xem, theo khách hay người đã đăng nhập (24/12/2026).
 * Câu cần tiến độ học hoặc lịch sử thi của người hỏi chỉ hiện khi máy chủ báo CuongMini đọc được dữ liệu đó (`duLieu`).
 * Trang học có ngữ cảnh riêng (mô phỏng, Code Lab, ngoại ngữ…) giữ bộ câu của `goiYNhanh`.
 */
import { goiYNhanh, type LoaiTrang } from '../nguCanhTrang';

export type NoiMo = 'chu' | 'dsKhoa' | 'khoa' | 'thi' | 'khac';
export function noiMo(duong: string): NoiMo {
  const p = duong.split('?')[0] || '/'; if (p === '/' || p === '/home') return 'chu'; if (/^\/(?:courses|academy)\/?$/.test(p)) return 'dsKhoa';
  if (/^\/(?:courses|academy)\/[^/]+\/?$/.test(p)) return 'khoa'; if (/^\/exam(?:\/[A-Za-z][^/]*)?\/?$/.test(p) && !/^\/exam\/(?:phong|mo-phong|attempt)/.test(p)) return 'thi'; return 'khac';
}
type Cap = readonly [vi: string, en: string]; interface Bo { chao: Cap; khach: Cap[]; quen: Cap[] }
const BO: Record<NoiMo, Bo> = {
  chu: { chao: ['Mình biết các khoá, bài học và đề thi trên web này. Bạn cần tìm gì?', 'I know the courses, lessons and exams on this site. What are you looking for?'],
    khach: [['Web này có gì cho người mới học lập trình?', 'What is here for someone new to programming?'], ['Mình nên bắt đầu từ khoá nào?', 'Which course should I start with?'], ['Khoá nào xem thử được ngay?', 'Which courses can I preview right now?']],
    quen: [['Gợi ý lộ trình để đi thực tập', 'Suggest a path to my first internship'], ['Mình sắp thi, nên ôn từ đâu?', 'My exam is soon. Where should I start?'], ['Tuần này nên học gì về backend?', 'What backend topic should I study this week?']] },
  dsKhoa: { chao: ['Bạn cho mình biết đang muốn học gì, mình chỉ đúng khoá.', 'Tell me what you want to learn and I will point you to the right course.'],
    khach: [['Mình nên bắt đầu từ khoá nào?', 'Which course should I start with?'], ['Muốn đi làm backend thì học những khoá nào?', 'Which courses lead to a backend job?'], ['Khoá nào hợp với người chưa biết gì?', 'Which course suits a complete beginner?']],
    quen: [['Muốn đi làm backend thì học những khoá nào?', 'Which courses lead to a backend job?'], ['Xếp giúp mình ba khoá để học trong kỳ này', 'Pick three courses for this semester'], ['Khoá nào có dự án thực hành?', 'Which courses include a hands-on project?']] },
  khoa: { chao: ['Chưa chắc khoá này có hợp không thì hỏi mình trước.', 'Not sure this course is for you? Ask me first.'],
    khach: [['Học xong khoá này làm được gì?', 'What can I do after this course?'], ['Cần biết gì trước khi học?', 'What should I know before starting?'], ['Khoá này học mất bao lâu?', 'How long does this course take?']],
    quen: [['Mình nên học chương nào trước?', 'Which chapter should I start with?'], ['Chia khoá này thành 4 tuần giúp mình', 'Split this course into a 4-week plan'], ['Học xong khoá này làm được gì?', 'What can I do after this course?']] },
  thi: { chao: ['Bạn sắp thi môn nào? Lúc thi tính giờ mình không trả lời, để bạn tự làm.', 'Which exam is coming up? I stay quiet during timed exams so you can work on your own.'],
    khach: [['Phòng thi này dùng thế nào?', 'How does this exam room work?'], ['Đề ở đây có lời giải không?', 'Do the papers here come with explanations?'], ['Còn 3 ngày thì ôn gì trước?', 'Three days left. What should I review first?']],
    quen: [['Còn 3 ngày thì ôn gì trước?', 'Three days left. What should I review first?'], ['Nên làm đề thi thử hay ôn theo chương?', 'Should I do full papers or review by chapter?'], ['Cách nhớ kiến thức lâu hơn khi ôn thi', 'How do I remember more when reviewing?']] },
  khac: { chao: ['Bạn hỏi về bài học, đề thi hay trang này đều được.', 'Ask about lessons, exams or this page.'],
    khach: [['Trang này dùng để làm gì?', 'What is this page for?'], ['Web này có những khoá nào?', 'What courses does this site have?'], ['Mình nên bắt đầu từ đâu?', 'Where should I start?']],
    quen: [['Trang này dùng để làm gì?', 'What is this page for?'], ['Tóm tắt nội dung đang xem', 'Summarise what I am viewing'], ['Gợi ý thứ nên học tiếp', 'Suggest what to learn next']] },
};
const TIEN_DO: Cap = ['Mình nên học tiếp bài nào?', 'Which lesson should I continue with?']; const LICH_SU: Cap = ['Mình hay sai phần nào?', 'Which topics do I get wrong most?'];

export function goiYMoMan({ duong, loai, khach, en, duLieu }: { duong: string; loai: LoaiTrang; khach: boolean; en: boolean; duLieu?: { tienDo: boolean; lichSuThi: boolean } }): { chao: string; cau: string[] } {
  const n = noiMo(duong); const b = BO[n]; const c = (x: Cap) => x[en ? 1 : 0]; const rieng = n === 'khac' && loai !== 'trang' ? goiYNhanh(loai, en) : [];
  if (rieng.length) return { chao: c(['Mình đang xem cùng trang với bạn. Vướng chỗ nào thì hỏi, nói "phần này", "bước này" là mình hiểu.', 'I am looking at the same page. Ask about any part; I know what "this step" means.']), cau: rieng };
  const cau = (khach ? b.khach : b.quen).map(c);
  if (!khach && duLieu?.lichSuThi && n === 'thi') cau.splice(1, 1, c(LICH_SU)); if (!khach && duLieu?.tienDo && (n === 'chu' || n === 'khoa')) cau.splice(0, 1, c(TIEN_DO));
  return { chao: c(b.chao), cau };
}

/** Mời đăng nhập: chỉ với khách, sau câu trả lời có ích thứ ba, và 7 ngày sau lần bấm "Để sau". */
const KHOA_MOI = 'cm-moi-dang-nhap'; const NGHI_MOI = 7 * 86_400_000;
export const nenMoi = (khach: boolean, traLoi: string[], hoan: number, gio = Date.now()) => khach && (!hoan || gio - hoan > NGHI_MOI) && traLoi.filter((x) => x.trim().length >= 60).length >= 3;
export const docHoanMoi = (): number => { try { return Number(localStorage.getItem(KHOA_MOI)) || 0; } catch { return 0; } };
export const hoanMoi = () => { try { localStorage.setItem(KHOA_MOI, String(Date.now())); } catch { /* chế độ ẩn danh: lần sau mời lại */ } };
