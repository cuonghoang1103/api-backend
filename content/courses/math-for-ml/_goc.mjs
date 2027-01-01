/**
 * _goc.mjs — hàm dựng sáu bài "Lấy lại gốc toán" ở Mục 0 (slug math-ml-0-11 … 0-16).
 * Tiêu đề "Basics k / Gốc k" cố ý KHÔNG có dạng "0.k" để bài kiểm tra Mục 0 vẫn là 0.3 và không số bài cũ nào đổi.
 *
 * Câu tự làm: [['hỏi EN','hỏi VI'], [['dòng giải EN','dòng giải VI'], …]], mỗi dòng giải một phép tính.
 */
import { link, hinh } from './_chung.mjs';

export const TEN_GOC = {
  1: ['math-ml-0-11-so-am-thu-tu', 'Basics 1 — Negative numbers and the order of operations', 'Gốc 1 — Số âm và thứ tự phép tính', 'Có và nợ trên trục số · Nhân, chia số âm · Phép nào làm trước'],
  2: ['math-ml-0-12-phan-so-phan-tram', 'Basics 2 — Fractions, ratios and percentages', 'Gốc 2 — Phân số, tỉ số và phần trăm', 'Một phần bánh viết ba cách · Phần trăm của một số · Cộng, nhân, chia phân số · Chia đều thành trung bình'],
  3: ['math-ml-0-13-luy-thua-can', 'Basics 3 — Powers, roots, and very large or tiny numbers', 'Gốc 3 — Luỹ thừa, căn và số rất lớn, rất nhỏ', 'Nhân lặp lại · Căn là tìm cạnh viên gạch vuông · Mũ 0 và mũ âm · Viết số dài bằng 10 mũ'],
  4: ['math-ml-0-14-truc-toa-do-mui-ten', 'Basics 4 — Coordinates and arrows', 'Gốc 4 — Trục toạ độ và mũi tên', 'Chỉ đường bằng hai số · Mũi tên là cách đi từ nơi này tới nơi kia · Độ dài mũi tên'],
  5: ['math-ml-0-15-chu-thay-so', 'Basics 5 — Letters for numbers, formulas and equations', 'Gốc 5 — Chữ thay số, công thức và phương trình một ẩn', 'Công thức như bảng giá xe · Thay số vào chữ · Tìm số chưa biết bằng cách giữ cân thăng bằng'],
  6: ['math-ml-0-16-do-thi-do-doc', 'Basics 6 — Reading graphs and how fast they rise', 'Gốc 6 — Đọc đồ thị và tốc độ tăng', 'Đọc một điểm trên đồ thị · Độ dốc là lên bao nhiêu khi sang phải 1 · Đường cong dốc mỗi chỗ một khác'],
};

/** Liên kết tới bài gốc thứ k, chữ hiện do nơi gọi chọn (mặc định là tên bài). */
export const toiGoc = (k, en = TEN_GOC[k][1], vi = TEN_GOC[k][2]) => link('math-for-ml', TEN_GOC[k][0], en, vi);

/** Câu thử ngay giữa bài: hỏi ngắn, bấm mở đáp án. */
export const thu = (hoi, dap) => [0, 1].map((i) => `<details><summary><strong>${i ? 'Thử ngay' : 'Quick try'}</strong> ${hoi[i]}</summary><p>${dap[i]}</p></details>`);

/** Hình minh hoạ không cần trục: dời mọi toạ độ ra xa gốc để hai đường trục 0 không hiện lên giữa hình. */
export const hinhTron = ({ x, y, ve, ...khac }, en, vi) => {
  const d = (v) => v.map((n) => n + 100), ds2 = (v) => v.map(d);
  const doi = (v) => ({ ...v, ...Object.fromEntries(['mui', 'doan', 'gay', 'vung'].filter((k) => v[k]).map((k) => [k, ds2(v[k])])), ...(v.tai && { tai: d(v.tai) }) });
  return hinh({ ...khac, x: d(x), y: d(y), soTruc: false, luoi: false, ve: ve.map(doi) }, en, vi);
};

/** Danh sách đánh số, mỗi mục [en, vi]. */
export const ds = (...muc) => [0, 1].map((i) => `<ol>${muc.map((m) => `<li>${m[i]}</li>`).join('\n')}</ol>`);

/** Phần "Vì sao lại đúng?" gấp lại, lần đầu có thể bỏ qua. Nhận các khối [en, vi]. */
export const viSao = (...khoi) => [0, 1].map((i) => `<details class="vi-sao"><summary><strong>${i ? 'Vì sao lại đúng?' : 'Why is this true?'}</strong> ${i ? '(Lần đầu có thể bỏ qua)' : '(Skip it on a first read)'}</summary>
${khoi.map((k) => k[i]).join('\n')}
</details>`);

export function goc(k, { lead, noiDung, tuLam, tiep, dungO }) {
  const [slug, tEn, tVi, moTa] = TEN_GOC[k];
  const mot = (i) => `<div class="ml-${i ? 'vi' : 'en'}">
<span class="eyebrow">${i ? `Mục 0 · Lấy lại gốc toán ${k}/6 · đọc khoảng 10 phút` : `Section 0 · Math basics ${k} of 6 · about 10 minutes`}</span>
<h2>${i ? tVi : tEn}</h2>
<p class="lead">${lead[i]}</p>
${noiDung.map((x) => x[i]).join('\n')}
<h3>${i ? `Tự làm · ${tuLam.length} câu, từ dễ tới vừa` : `Your turn · ${tuLam.length} questions, easy to moderate`}</h3>
<p>${i ? 'Viết ra giấy trước rồi mới mở đáp án. Lệch ở bước nào thì chỉ cần làm lại bước ấy.' : 'Write your answer on paper before opening the solution. If a step goes wrong, redo just that step.'}</p>
${tuLam.map(([q, a], n) => `<details><summary><strong>${i ? 'Câu' : 'Question'} ${n + 1}.</strong> ${q[i]}</summary>
${a.map((d) => `<p>${d[i]}</p>`).join('\n')}
</details>`).join('\n')}
<p><strong>${i ? 'Bài kế tiếp' : 'Up next'}</strong> ${tiep[i]}</p>
<p><strong>${i ? 'Bài này sẽ dùng ở' : 'You will use this in'}</strong> ${dungO[i]}</p>
</div>`;
  return { title: `${tEn}|||${tVi}`, slug, type: 'LESSON', isFreePreview: true, description: moTa, content: [mot(0), mot(1)].join('\n') };
}
