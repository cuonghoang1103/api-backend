import { ham, v, kq, kqAn, modun } from './_rag.mjs';

export default modun('rag-8-2-metric-retrieval', '8.2 Three numbers for a search', [
  ham({
    ten: ['Recall, precision, MRR', 'Recall, precision, MRR'], kho: 'EASY', phut: 15, kn: ['recall@k', 'precision@k', 'MRR'],
    mo: ['Each question has a list of found ids (best first) and a set of right ids. Write `metrics(questions, k)`, where `questions` is a list of pairs `(found, right)`. Return the averages over all questions as a tuple `(recall@k, precision@k, MRR)`, each rounded to 3 places.', 'Mỗi câu hỏi có một danh sách mã tìm được (tốt nhất đứng đầu) và một tập mã đúng. Viết `metrics(questions, k)`, với `questions` là danh sách cặp `(found, right)`. Trả về trung bình qua mọi câu hỏi dưới dạng tuple `(recall@k, precision@k, MRR)`, mỗi số làm tròn 3 chữ số.'],
    yeu: [['Recall: how many of the right ones are among the first `k`. Precision: how many of the first `k` are right; divide by the number of results really given, and 0 if there are none.', 'Recall: bao nhiêu mã đúng nằm trong `k` mã đầu. Precision: trong `k` mã đầu có bao nhiêu mã đúng; chia cho số kết quả thật sự trả về, không có kết quả nào thì là 0.'], ['MRR: 1 divided by the place of the first right one in the **whole** list, 0 if there is none.', 'MRR: 1 chia cho hạng của mã đúng đầu tiên trong **cả** danh sách, không có thì 0.'], ['Questions without a right id are left out: they have no recall.', 'Câu hỏi không có mã đúng nào thì bỏ ra: chúng không có recall.']],
    dau: `def metrics(questions, k):
    pass
`,
    giai: `def metrics(questions, k):
    recall, precision, mrr = [], [], []
    for found, right in questions:
        if not right:
            continue
        top = found[:k]
        hits = sum(id in right for id in top)
        recall.append(hits / len(right))
        precision.append(hits / len(top) if top else 0)
        # the place of the first right one, or no points
        mrr.append(next((1 / n for n, id in enumerate(found, 1) if id in right), 0))
    return tuple(round(sum(x) / len(x), 3) for x in (recall, precision, mrr))
`,
    ca: [
      ['metrics([(["a", "b", "c"], {"b"})], 2)', ['one question', 'một câu hỏi'], { mong: '(1.0, 0.5, 0.5)' }],
      ['metrics([(["a", "b"], {"a", "x"}), (["c", "d", "e"], {"e"})], 2)', ['two questions', 'hai câu hỏi'], { mong: '(0.25, 0.25, 0.667)' }],
      ['metrics([(["a"], {"a"}), (["b"], set())], 5)', ['one without a right answer', 'một câu không có mã đúng'], { mong: '(1.0, 1.0, 1.0)' }],
      ['metrics([([], {"a"}), (["a"], {"a"})], 3)', ['a silent search', 'khâu tìm im lặng'], { mong: '(0.5, 0.5, 0.5)' }],
      ['metrics([(["a", "x", "y", "z"], {"z"})], 3)', ['found, but behind k', 'có tìm thấy nhưng nằm ngoài k'], { mong: '(0.0, 0.0, 0.25)' }],
    ], an: 2,
    goiY: [['Three lists, one value for each question, and the average at the end.', 'Ba danh sách, mỗi câu hỏi một giá trị, cuối cùng lấy trung bình.'], ['`next((… for …), 0)` gives the first hit or 0.', '`next((… for …), 0)` cho kết quả đầu tiên hoặc 0.']],
    loi: [['Dividing precision by `k`: a judge who passes on two good passages gets 40% instead of 100%.', 'Chia precision cho `k`: giám khảo chuyển đi hai đoạn đều tốt mà chỉ được 40% thay vì 100%.'], ['Counting questions without a right answer as recall 0: they are a matter for the refusals, not for the search.', 'Tính câu không có đáp án là recall 0: đó là chuyện của việc từ chối, không phải của khâu tìm.']],
    gt: ['Recall says what can still become an answer, precision how much rubbish the model has to read, MRR how far up the good one stands. No single one of them says how good the assistant is.', 'Recall cho biết còn gì để làm thành câu trả lời, precision cho biết mô hình phải đọc bao nhiêu thứ thừa, MRR cho biết đoạn đúng đứng cao tới đâu. Không con số nào một mình nói được trợ lý tốt tới đâu.'],
    sai: [['precision chia k', `def metrics(questions, k):
    r, p, m = [], [], []
    for found, right in questions:
        if right:
            h = len(set(found[:k]) & right)
            r.append(h / len(right)); p.append(h / k)
            m.append(next((1 / n for n, i in enumerate(found, 1) if i in right), 0))
    return tuple(round(sum(x) / len(x), 3) for x in (r, p, m))
`], ['MRR chỉ trong k', `def metrics(questions, k):
    r, p, m = [], [], []
    for found, right in questions:
        if right:
            top = found[:k]
            h = len(set(top) & right)
            r.append(h / len(right)); p.append(h / len(top) if top else 0)
            m.append(next((1 / n for n, i in enumerate(top, 1) if i in right), 0))
    return tuple(round(sum(x) / len(x), 3) for x in (r, p, m))
`]],
    dung: [['statistics.mean', `from statistics import mean


def metrics(questions, k):
    real = [(f, r) for f, r in questions if r]
    hits = [len(r.intersection(f[:k])) for f, r in real]
    places = [[n for n, i in enumerate(f, 1) if i in r] for f, r in real]
    return (round(mean(h / len(r) for h, (_, r) in zip(hits, real)), 3),
            round(mean(h / max(len(f[:k]), 1) for h, (f, _) in zip(hits, real)), 3),
            round(mean(1 / p[0] if p else 0 for p in places), 3))
`]],
  }),
  v({
    ten: ['The report from the table of runs', 'Báo cáo từ bảng kết quả'], kho: 'MEDIUM', phut: 15, kn: ['LEFT JOIN', 'FILTER', 'GROUP BY'],
    csdl: `CREATE TABLE questions (id text PRIMARY KEY, kind text NOT NULL, right_id text NOT NULL);
CREATE TABLE found (question_id text REFERENCES questions(id), place int, passage_id text, PRIMARY KEY (question_id, place));
INSERT INTO questions VALUES ('Q1', 'normal', 'ST26-3'), ('Q2', 'normal', 'PC26-1'), ('Q3', 'normal', 'LTG-2'), ('Q4', 'typed badly', 'COD-3'), ('Q5', 'typed badly', 'GH-1'), ('Q6', 'date', 'ST24-2');
INSERT INTO found VALUES ('Q1', 1, 'ST26-3'), ('Q1', 2, 'BLLD-115'), ('Q2', 1, 'BL26-1'), ('Q2', 2, 'PC26-1'), ('Q3', 1, 'LTG-2'), ('Q4', 1, 'PC26-1'), ('Q6', 1, 'ST26-2'), ('Q6', 2, 'ST26-3'), ('Q6', 3, 'ST24-2');`,
    ld: { en: '<p><b>Given:</b> <code>questions (id, kind, right_id)</code> and <code>found (question_id, place, passage_id)</code>, the results of one run. A question for which the search gave nothing has no rows in <code>found</code>.</p>', vi: '<p><b>Có sẵn:</b> <code>questions (id, kind, right_id)</code> và <code>found (question_id, place, passage_id)</code>, kết quả của một lần chạy. Câu hỏi mà khâu tìm không ra gì thì không có dòng nào trong <code>found</code>.</p>' },
    mo: ['For each `kind`: the number of questions (`asked`), how many have the right passage in first place (`first`), how many among the first two (`in_two`), and how many not at all (`lost`).', 'Với mỗi `kind`: số câu hỏi (`asked`), bao nhiêu câu có đoạn đúng ở hạng nhất (`first`), bao nhiêu câu trong hai hạng đầu (`in_two`), và bao nhiêu câu hoàn toàn không có (`lost`).'],
    yeu: [['One line for each kind, ordered by `kind`; questions without any result count as well.', 'Mỗi loại một dòng, xếp theo `kind`; câu không ra kết quả nào cũng phải tính.'], ['All numbers as `int`.', 'Mọi con số là `int`.']],
    giai: `
SELECT q.kind,
       count(*)::int                                    AS asked,
       (count(*) FILTER (WHERE f.place = 1))::int       AS first,
       (count(*) FILTER (WHERE f.place <= 2))::int      AS in_two,
       (count(*) FILTER (WHERE f.place IS NULL))::int   AS lost
FROM questions q
LEFT JOIN found f                         -- LEFT: a question without a hit stays
  ON f.question_id = q.id AND f.passage_id = q.right_id
GROUP BY q.kind
ORDER BY q.kind;`,
    kiem: [kq(['One line for each kind', 'Mỗi loại một dòng'], { thuTu: true }), kqAn(['A kind for which nothing was found at all', 'Loại câu mà không tìm thấy gì'], "INSERT INTO questions VALUES ('Q7', 'numbers', 'BLLD-115'), ('Q8', 'numbers', 'LTG-2');", { thuTu: true }), kqAn(['Wrong results do not multiply the questions', 'Kết quả sai không làm câu hỏi bị nhân lên'], "INSERT INTO found VALUES ('Q3', 2, 'PC26-1'), ('Q3', 3, 'GH-1');", { thuTu: true })],
    dung: [
      `WITH best AS (SELECT q.kind, (SELECT min(place) FROM found f WHERE f.question_id = q.id AND f.passage_id = q.right_id) AS p FROM questions q) SELECT kind, count(*)::int AS asked, sum(CASE WHEN p = 1 THEN 1 ELSE 0 END)::int AS first, sum(CASE WHEN p <= 2 THEN 1 ELSE 0 END)::int AS in_two, (count(*) - count(p))::int AS lost FROM best GROUP BY kind ORDER BY kind`,
    ],
    sai: ["SELECT q.kind, count(*)::int AS asked, (count(*) FILTER (WHERE f.place = 1))::int AS first, (count(*) FILTER (WHERE f.place <= 2))::int AS in_two, (count(*) FILTER (WHERE f.place IS NULL))::int AS lost FROM questions q JOIN found f ON f.question_id = q.id AND f.passage_id = q.right_id GROUP BY q.kind ORDER BY q.kind", "SELECT q.kind, count(*)::int AS asked, (count(*) FILTER (WHERE f.place = 1 AND f.passage_id = q.right_id))::int AS first, (count(*) FILTER (WHERE f.place <= 2 AND f.passage_id = q.right_id))::int AS in_two, (count(*) FILTER (WHERE f.place IS NULL))::int AS lost FROM questions q LEFT JOIN found f ON f.question_id = q.id GROUP BY q.kind ORDER BY q.kind"],
    goiY: [['Join only with the **right** passage: put this condition into `ON`. Then every question has exactly one line.', 'Chỉ nối với đoạn **đúng**: đặt điều kiện đó vào `ON`. Khi đó mỗi câu hỏi có đúng một dòng.'], ['`count(*) FILTER (WHERE …)` counts several things in one pass.', '`count(*) FILTER (WHERE …)` đếm nhiều thứ trong một lượt.']],
    loi: [['`JOIN` instead of `LEFT JOIN`: lost questions disappear from the report, and the search looks perfect.', '`JOIN` thay vì `LEFT JOIN`: câu bị mất biến khỏi báo cáo, và khâu tìm trông hoàn hảo.'], ['The condition about the right passage in `WHERE`: it turns the `LEFT JOIN` back into a `JOIN`.', 'Đặt điều kiện về đoạn đúng vào `WHERE`: `LEFT JOIN` trở lại thành `JOIN`.']],
    gt: ['A report that forgets the failures is worse than none. The missing rows are the ones you are looking for, and SQL shows them only if you ask for them.', 'Báo cáo quên những lần hỏng còn tệ hơn không có báo cáo. Những dòng không tồn tại mới là thứ bạn đang tìm, và SQL chỉ cho thấy khi bạn hỏi tới.'],
  }),
]);
