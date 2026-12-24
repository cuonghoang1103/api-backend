/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-03-2.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-03-2', 'Index types: HNSW vs IVFFlat', 'Loại index: HNSW so với IVFFlat', [
  [1, 'Index types: HNSW vs IVFFlat', 'Loại index: HNSW so với IVFFlat',
    '<p>An ordinary index never lies: ask for order 4711 and you get order 4711. An index for vectors is another species. It saves time by not looking at most of the rows, and sometimes the best one is among them. It will not tell you.</p>',
    '<p>Index thường không bao giờ nói dối: hỏi đơn 4711 là ra đơn 4711. Index cho vector là một loài khác. Nó tiết kiệm thời gian bằng cách không nhìn phần lớn các dòng, và đôi khi dòng tốt nhất nằm trong số đó. Nó sẽ không nói với bạn.</p>'],
  [2, 'Two ideas for looking at less', 'Hai ý tưởng để nhìn ít đi',
    '<p>Without an index PostgreSQL calculates the distance to every row. That is the exact search: slow in theory, and always right.</p>',
    '<p>Không có index thì PostgreSQL tính khoảng cách tới mọi dòng. Đó là tìm chính xác: về lý thuyết thì chậm, nhưng luôn đúng.</p>'],
  [3, '⏸ How much gets lost?', '⏸ Mất bao nhiêu?',
    '<p>Recall is the share of the ten truly nearest rows that the index finds. The table few has 3,422 real vectors, many has 100,000 invented ones. On the real table the exact search takes less than a millisecond, so there is nothing to win. On the big one HNSW with its default is about ten times faster, loses three of ten neighbours, and with every fourth question the best row is gone.</p>',
    '<p>Recall là phần trong mười dòng thật sự gần nhất mà index tìm được. Bảng few có 3.422 vector thật, bảng many có 100.000 vector bịa. Trên bảng thật, tìm chính xác mất chưa tới một mili giây, nên không có gì để lời. Trên bảng lớn, HNSW với mặc định nhanh hơn chừng chục lần, làm mất ba trên mười hàng xóm, và cứ khoảng bốn câu hỏi thì một câu mất luôn dòng tốt nhất.</p>'],
  [4, 'Which one?', 'Chọn cái nào?',
    '<p>Below some ten thousand rows an index costs work and loses results.</p>',
    '<p>Dưới vài chục nghìn dòng thì index chỉ tốn công và làm mất kết quả.</p>'],
  [5, 'Trap, and 🔐', 'Bẫy, và 🔐',
    '<p>And a recall measured last year on a small table says nothing about today’s table. With invented points: 3,422 rows 99 percent, 30,000 rows only 87.</p>',
    '<p>Và recall đo năm ngoái trên bảng nhỏ không nói gì về bảng hôm nay. Với điểm bịa: 3.422 điểm được 99 phần trăm, 30.000 điểm chỉ còn 87.</p>'],
  [6, 'Practice, 60 minutes: IVFFlat with your own hands', 'Thực hành, 60 phút: tự dựng IVFFlat',
    '<p>Nine points on paper are enough to see it.</p>',
    '<p>Chín điểm trên giấy là đủ để thấy.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: the sieve in the right place.</p>',
    '<p>Bài tiếp: cái sàng đặt đúng chỗ.</p>'],
]);
