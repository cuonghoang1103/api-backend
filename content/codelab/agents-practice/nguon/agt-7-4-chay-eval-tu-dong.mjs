import { ham, modun } from './_agents.mjs';

export default modun('agt-7-4-chay-eval-tu-dong', '7.4 Runs cost money', [
  ham({
    ten: ['Only what is still missing', 'Chỉ chạy phần còn thiếu'], kho: 'EASY', phut: 15, kn: ['list', 'set'],
    mo: ['The measurement broke off at half past two in the morning. Runs that are stored need not be paid for again. Write `still_to_run(jobs, version, tries, stored)`: which runs are missing?', 'Phép đo đứt ngang lúc hai giờ rưỡi sáng. Lượt nào đã lưu thì không phải trả tiền lần nữa. Viết `still_to_run(jobs, version, tries, stored)`: còn thiếu những lượt nào?'],
    yeu: [['`stored` is a list of dicts with `job`, `version`, `round` and `answer`. A row counts only if version and job fit and `answer` is not `None` (then the run broke off).', '`stored` là danh sách dict có `job`, `version`, `round` và `answer`. Một dòng chỉ tính khi đúng phiên bản, đúng việc và `answer` khác `None` (`None` là lượt bị đứt).'], ['Each job is to run in the rounds 1 to `tries`. Return pairs `(job, round)`: first round 1 of all jobs, then round 2 and so on, the jobs in the order of `jobs`.', 'Mỗi việc cần chạy các vòng 1 tới `tries`. Trả về các cặp `(job, round)`: vòng 1 của mọi việc trước, rồi tới vòng 2, cứ thế; các việc theo thứ tự trong `jobs`.']],
    dau: `def still_to_run(jobs, version, tries, stored):
    pass
`,
    giai: `def still_to_run(jobs, version, tries, stored):
    there = {
        (row["job"], row["round"])
        for row in stored
        if row["version"] == version and row["answer"] is not None
    }
    return [
        (job, number)
        for number in range(1, tries + 1)
        for job in jobs
        if (job, number) not in there
    ]
`,
    ca: [
      ['still_to_run(["T2", "T1"], "new", 2, [])', ['nothing there yet', 'chưa có gì'], { mong: "[('T2', 1), ('T1', 1), ('T2', 2), ('T1', 2)]" }],
      ['still_to_run(["T1", "T2"], "new", 2, [{"job": "T1", "version": "new", "round": 1, "answer": "ok"}])', ['one is there', 'đã có một lượt'], { mong: "[('T2', 1), ('T1', 2), ('T2', 2)]" }],
      ['still_to_run(["T1"], "new", 1, [{"job": "T1", "version": "old", "round": 1, "answer": "ok"}])', ['runs of another version do not count', 'lượt của phiên bản khác thì không tính'], { mong: "[('T1', 1)]" }],
      ['still_to_run(["T1"], "new", 1, [{"job": "T1", "version": "new", "round": 1, "answer": None}])', ['broken off', 'bị đứt'], { mong: "[('T1', 1)]" }],
      ['still_to_run(["T1"], "new", 1, [{"job": "T1", "version": "new", "round": 1, "answer": ""}])', ['an empty answer is an answer', 'câu trả lời rỗng vẫn là câu trả lời'], { mong: '[]' }],
      ['still_to_run(["T1"], "new", 2, [{"job": "T1", "version": "new", "round": 2, "answer": "x"}, {"job": "T1", "version": "new", "round": 5, "answer": "x"}])', ['round 2 is there, round 1 is missing', 'có vòng 2, thiếu vòng 1'], { mong: "[('T1', 1)]" }],
    ], an: 2,
    goiY: [['Make a set of the pairs that are there; then go through all pairs that are wanted.', 'Lập một tập hợp các cặp đã có; rồi đi qua mọi cặp cần có.'], ['The outer loop runs over the rounds, the inner one over the jobs.', 'Vòng lặp ngoài đi theo vòng chạy, vòng trong đi theo việc.']],
    loi: [['Only counting how many runs a job has: whether round 1 or round 2 is missing then remains unknown, and a round gets run twice.', 'Chỉ đếm xem một việc có mấy lượt: khi đó không biết thiếu vòng 1 hay vòng 2, và có vòng bị chạy hai lần.'], ['`if row["answer"]`: an empty answer is thrown away and paid for again, although it is a result, and a bad one.', '`if row["answer"]`: câu trả lời rỗng bị vứt đi rồi trả tiền lần nữa, dù nó là một kết quả, mà là kết quả xấu.']],
    gt: ['Round by round, so that after a break each job has been tried equally often. Throwing away empty answers makes a version look better than it is.', 'Chạy theo từng vòng, để nếu có đứt giữa chừng thì việc nào cũng được thử số lần như nhau. Vứt bỏ các câu trả lời rỗng khiến phiên bản trông tốt hơn thật.'],
    sai: [['quên phiên bản', `def still_to_run(jobs, version, tries, stored):
    there = {(r["job"], r["round"]) for r in stored if r["answer"] is not None}
    return [(j, n) for n in range(1, tries + 1) for j in jobs if (j, n) not in there]
`], ['bỏ câu trả lời rỗng', `def still_to_run(jobs, version, tries, stored):
    there = {(r["job"], r["round"]) for r in stored if r["version"] == version and r["answer"]}
    return [(j, n) for n in range(1, tries + 1) for j in jobs if (j, n) not in there]
`], ['đếm số lượt', `def still_to_run(jobs, version, tries, stored):
    out = []
    for n in range(1, tries + 1):
        for j in jobs:
            have = sum(r["job"] == j and r["version"] == version and r["answer"] is not None for r in stored)
            if n > have:
                out.append((j, n))
    return out
`], ['hết việc này mới tới việc kia', `def still_to_run(jobs, version, tries, stored):
    there = {(r["job"], r["round"]) for r in stored if r["version"] == version and r["answer"] is not None}
    return [(j, n) for j in jobs for n in range(1, tries + 1) if (j, n) not in there]
`]],
    dung: [['bỏ dần khỏi danh sách', `def still_to_run(jobs, version, tries, stored):
    wanted = []
    for number in range(1, tries + 1):
        for job in jobs:
            wanted.append((job, number))
    for row in stored:
        pair = (row["job"], row["round"])
        if row["version"] == version and row["answer"] is not None and pair in wanted:
            wanted.remove(pair)
    return wanted
`]],
  }),
]);
