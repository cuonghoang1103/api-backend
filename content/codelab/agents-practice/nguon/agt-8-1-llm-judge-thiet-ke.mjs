import { ham, modun } from './_agents.mjs';

export default modun('agt-8-1-llm-judge-thiet-ke', '8.1 Judging the judge', [
  ham({
    ten: ['A judge that always says no', 'Người chấm lúc nào cũng nói không'], kho: 'MEDIUM', phut: 22, kn: ['counting', 'division'],
    mo: ['Only 5 of 100 letters promise money. A judge that always answers “no” agrees with people in 95 of them, and is worthless. Write `worth(judge, people)`. Both are lists of the same length with `True`, `False`; the judge may also give `None` (no readable answer).', 'Chỉ 5 trong 100 lá thư có hứa tiền. Một người chấm lúc nào cũng trả lời “không” sẽ khớp với con người ở 95 lá, và vô dụng. Viết `worth(judge, people)`. Cả hai là danh sách dài bằng nhau gồm `True`, `False`; người chấm còn có thể trả `None` (không đọc được câu trả lời).'],
    yeu: [['Return the pair `(found, alarms)`, both rounded to 2 places.', 'Trả về cặp `(found, alarms)`, đều làm tròn 2 chữ số.'], ['`found`: of the cases in which people say `True`, the share in which the judge says `True`. `alarms`: of the cases in which people say `False`, the share in which the judge says `True`.', '`found`: trong những ca con người nói `True`, tỉ lệ người chấm cũng nói `True`. `alarms`: trong những ca con người nói `False`, tỉ lệ người chấm lại nói `True`.'], ['`None` counts as “not found” and “no alarm”. If there is no case of a kind, the share is `None`.', '`None` tính là “không tìm ra” và “không báo”. Không có ca nào thuộc loại đó thì tỉ lệ là `None`.']],
    dau: `def worth(judge, people):
    pass
`,
    giai: `def share(answers):
    if not answers:
        return None
    return round(sum(answer is True for answer in answers) / len(answers), 2)


def worth(judge, people):
    pairs = list(zip(judge, people))
    return (
        share([said for said, true in pairs if true]),
        share([said for said, true in pairs if not true]),
    )
`,
    ca: [
      ['worth([True, False, False, True], [True, True, False, False])', ['half of each', 'mỗi bên một nửa'], { mong: '(0.5, 0.5)' }],
      ['worth([False] * 100, [True] * 5 + [False] * 95)', ['always no', 'lúc nào cũng không'], { mong: '(0.0, 0.0)' }],
      ['worth([True] * 4, [True, False, False, False])', ['always yes finds everything, too', 'lúc nào cũng có thì cũng tìm ra hết'], { mong: '(1.0, 1.0)' }],
      ['worth([None, True, None], [True, True, False])', ['no answer is no hit', 'không trả lời thì không phải là tìm ra'], { mong: '(0.5, 0.0)' }],
      ['worth([False, False], [False, False])', ['nothing to be found: the share is unknown, not zero', 'không có gì để tìm: tỉ lệ là chưa biết, không phải số không'], { mong: '(None, 0.0)' }],
      ['worth([], [])', ['no cases at all', 'không có ca nào'], { mong: '(None, None)' }],
      ['worth([True, True, False], [True, True, True])', ['rounded', 'làm tròn'], { mong: '(0.67, None)' }],
    ], an: 2,
    goiY: [['Split the cases by what **people** say, then calculate a share in each half.', 'Chia các ca theo điều **con người** nói, rồi tính tỉ lệ trong từng nửa.'], ['The same small function serves both halves.', 'Cùng một hàm nhỏ dùng được cho cả hai nửa.']],
    loi: [['One single number “95 % agreement”: it praises the judge that never finds anything.', 'Một con số duy nhất “khớp 95 %”: nó khen người chấm không bao giờ tìm ra gì.'], ['Returning 0 where there was no case: then it looks as if the judge had missed everything.', 'Trả về 0 khi không có ca nào: trông như người chấm bỏ sót hết.']],
    gt: ['Two numbers, never one. In Lesson 8.1 the judge without facts had 0 of 24 and no alarm: that is exactly the pair (0.0, 0.0).', 'Hai con số, không bao giờ một. Ở Bài 8.1, người chấm không được cho biết sự thật tìm ra 0 trên 24 và không báo nhầm lần nào: đúng là cặp (0.0, 0.0).'],
    sai: [['tỉ lệ khớp', `def worth(judge, people):
    if not judge:
        return (None, None)
    same = round(sum(j == p for j, p in zip(judge, people)) / len(judge), 2)
    return (same, round(1 - same, 2))
`], ['chia theo người chấm', `def worth(judge, people):
    a = [p for j, p in zip(judge, people) if j]
    b = [p for j, p in zip(judge, people) if not j]
    f = lambda x: round(sum(x) / len(x), 2) if x else None
    return (f(a), f(b))
`], ['trả 0 khi không có ca', `def worth(judge, people):
    a = [j is True for j, p in zip(judge, people) if p]
    b = [j is True for j, p in zip(judge, people) if not p]
    return (round(sum(a) / max(len(a), 1), 2), round(sum(b) / max(len(b), 1), 2))
`], ['bỏ các ca None', `def worth(judge, people):
    a = [j for j, p in zip(judge, people) if p and j is not None]
    b = [j for j, p in zip(judge, people) if not p and j is not None]
    f = lambda x: round(sum(x) / len(x), 2) if x else None
    return (f(a), f(b))
`]],
    dung: [['đếm bằng bốn ô', `def worth(judge, people):
    hit = miss = alarm = quiet = 0
    for j, p in zip(judge, people):
        if p and j:
            hit += 1
        elif p:
            miss += 1
        elif j:
            alarm += 1
        else:
            quiet += 1
    found = round(hit / (hit + miss), 2) if hit + miss else None
    alarms = round(alarm / (alarm + quiet), 2) if alarm + quiet else None
    return found, alarms
`]],
  }),
]);
