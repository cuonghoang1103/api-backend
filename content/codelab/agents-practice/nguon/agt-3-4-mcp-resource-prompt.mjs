import { ham, modun } from './_agents.mjs';

export default modun('agt-3-4-mcp-resource-prompt', '3.4 On the table, or on request', [
  ham({
    ten: ['Which one is cheaper?', 'Cách nào rẻ hơn?'], kho: 'MEDIUM', phut: 18, kn: ['cost model'],
    mo: ['The rules (`size` characters) can lie in the instructions, then **every** round carries them. Or the agent fetches them with a tool call. Write `cheaper(size, rounds, question, need)`.', 'Bản quy định (`size` ký tự) có thể nằm sẵn trong lời dặn, khi đó **mọi** lượt đều mang nó. Hoặc agent dùng một lời gọi tool để lấy. Viết `cheaper(size, rounds, question, need)`.'],
    yeu: [['A run has `rounds` rounds. **On the table**: `size * rounds` for each run.', 'Một lượt chạy có `rounds` lượt. **Để sẵn**: `size * rounds` cho mỗi lượt chạy.'], ['**On request**: the call is made in the first round and costs one round more, so there are `rounds + 1`. Rules and call (`question` characters) are carried by all rounds **after** the first one.', '**Hỏi mới đưa**: lời gọi nằm ở lượt đầu và tốn thêm một lượt, nên có `rounds + 1` lượt. Bản quy định và lời gọi (`question` ký tự) được mọi lượt **sau** lượt đầu mang theo.'], ['`need` is the share of runs (0 to 1) in which the rules are needed at all; without need nothing is fetched and nothing costs.', '`need` là tỉ lệ lượt chạy (0 tới 1) thật sự cần quy định; không cần thì không lấy và không tốn gì.'], ['Return `(table, request)` as averages for one run, rounded to whole numbers with `round`.', 'Trả `(table, request)` là trung bình cho một lượt chạy, làm tròn thành số nguyên bằng `round`.']],
    dau: `def cheaper(size, rounds, question, need):
    pass
`,
    giai: `def cheaper(size, rounds, question, need):
    table = size * rounds
    # fetched in round 1, carried by the other rounds of a run that is one round longer
    request = (size + question) * rounds * need
    return round(table), round(request)
`,
    ca: [
      ['cheaper(900, 6, 100, 1)', ['always needed: on the table wins', 'lúc nào cũng cần: để sẵn thắng'], { mong: '(5400, 6000)' }],
      ['cheaper(900, 6, 100, 0.25)', ['needed in one of four runs', 'bốn lượt chạy mới cần một'], { mong: '(5400, 1500)' }],
      ['cheaper(900, 6, 100, 0)', ['never needed', 'không bao giờ cần'], { mong: '(5400, 0)' }],
      ['cheaper(900, 1, 100, 1)', ['one round only', 'chỉ một lượt'], { mong: '(900, 1000)' }],
      ['cheaper(100, 10, 400, 0.5)', ['tiny rules, a long call', 'quy định ngắn, lời gọi dài'], { mong: '(1000, 2500)' }],
    ], an: 2,
    goiY: [['On request there are `rounds + 1` rounds, and all but the first one carry the text. How many are that?', 'Hỏi mới đưa thì có `rounds + 1` lượt, và trừ lượt đầu thì lượt nào cũng mang đoạn chữ. Vậy là mấy lượt?'], ['`need` multiplies the whole second way, not only the rules.', '`need` nhân với toàn bộ cách thứ hai, không chỉ với bản quy định.']],
    loi: [['Forgetting that a fetched text is also carried on. “We only load it once” is true for the tool and wrong for the bill.', 'Quên rằng chữ đã lấy về cũng bị mang theo mãi. “Chỉ tải một lần” đúng với tool, sai với hoá đơn.'], ['Counting `rounds + 1` rounds for the text: the round that asks for it does not have it yet.', 'Tính cả `rounds + 1` lượt cho đoạn chữ: lượt đi hỏi thì chưa có nó.']],
    gt: ['This model is simplified: it leaves out that the extra round also sends everything else once more, and that providers give a discount for repeated beginnings. Both speak for putting short rules that are often needed on the table.', 'Mô hình tính này đã giản lược: bỏ qua việc lượt thêm ra phải gửi lại mọi thứ khác một lần nữa, và việc nhà cung cấp giảm giá cho phần đầu lặp lại. Cả hai đều nghiêng về phía để sẵn những quy định ngắn, hay cần.'],
    sai: [['chỉ trả một lần', `def cheaper(size, rounds, question, need):
    return round(size * rounds), round((size + question) * need)
`], ['thừa một lượt', `def cheaper(size, rounds, question, need):
    return round(size * rounds), round((size + question) * (rounds + 1) * need)
`], ['need chỉ nhân quy định', `def cheaper(size, rounds, question, need):
    return round(size * rounds), round((size * need + question) * rounds)
`]],
    dung: [['cộng từng lượt', `def cheaper(size, rounds, question, need):
    on_table = sum(size for _ in range(rounds))
    fetched = 0
    for number in range(1, rounds + 2):
        if number > 1:
            fetched += size + question
    return round(on_table), round(need * fetched + (1 - need) * 0)
`]],
  }),
]);
