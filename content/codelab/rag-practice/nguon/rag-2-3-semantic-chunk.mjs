import { ham, modun } from './_rag.mjs';

export default modun('rag-2-3-semantic-chunk', '2.3 A large table', [
  ham({
    ten: ['Every piece of a table knows its columns', 'Mẩu nào của bảng cũng biết tên cột'], kho: 'MEDIUM', phut: 15, kn: ['tables', 'chunking'],
    mo: ['`| 3 | 9.000.000 |` alone means nothing. Write `split_table(title, table, rows)`: `table` is a Markdown table (first line: names, second line: dashes). Give pieces with at most `rows` lines of data each.', '`| 3 | 9.000.000 |` đứng một mình thì chẳng có nghĩa gì. Viết `split_table(title, table, rows)`: `table` là một bảng Markdown (dòng đầu: tên cột, dòng hai: gạch ngang). Trả về các mẩu, mỗi mẩu nhiều nhất `rows` dòng dữ liệu.'],
    yeu: [['Each piece: the title, the line of names, the line of dashes, then its data; joined with `\\n`.', 'Mỗi mẩu gồm: tiêu đề, dòng tên cột, dòng gạch ngang, rồi dữ liệu; nối bằng `\\n`.'], ['Empty lines in the table are ignored.', 'Bỏ qua dòng trống trong bảng.'], ['A table without data gives one piece: names without lines are information, too.', 'Bảng không có dữ liệu vẫn cho một mẩu: chỉ có tên cột cũng là thông tin.']],
    dau: `def split_table(title, table, rows):
    return [title + "\\n" + table]
`,
    giai: `def split_table(title, table, rows):
    names, dashes, *data = [x for x in table.splitlines() if x.strip()]
    # at least one round, also without data
    starts = range(0, max(len(data), 1), rows)
    return ["\\n".join([title, names, dashes, *data[i:i + rows]]) for i in starts]
`,
    ca: [
      ['split_table("Khung lương", TABLE, 2)', ['three lines, two in each piece', 'ba dòng, mỗi mẩu hai'], { truoc: 'TABLE = "| Bậc | Lương |\\n|---|---|\\n| 1 | 7.500.000 |\\n| 2 | 8.200.000 |\\n| 3 | 9.000.000 |"', mong: "['Khung lương\\n| Bậc | Lương |\\n|---|---|\\n| 1 | 7.500.000 |\\n| 2 | 8.200.000 |', 'Khung lương\\n| Bậc | Lương |\\n|---|---|\\n| 3 | 9.000.000 |']" }],
      ['len(split_table("T", "| a |\\n|---|\\n" + "| x |\\n" * 10, 3))', ['ten lines, three in each piece', 'mười dòng, mỗi mẩu ba'], { mong: '4' }],
      ['split_table("T", "| a |\\n|---|", 5)', ['no data', 'không có dữ liệu'], { mong: "['T\\n| a |\\n|---|']" }],
      ['split_table("T", "\\n| a |\\n|---|\\n\\n| 1 |\\n\\n", 5)', ['empty lines', 'dòng trống'], { mong: "['T\\n| a |\\n|---|\\n| 1 |']" }],
      ['split_table("T", "| a |\\n|---|\\n| 1 |\\n| 2 |", 2)', ['exactly full: no empty piece', 'vừa khít: không có mẩu rỗng']],
    ], an: 2,
    goiY: [['`names, dashes, *data = lines` takes the table apart in one line.', '`names, dashes, *data = lines` tách bảng trong một dòng.'], ['Cut `data` with steps of `rows`, and put the first three lines in front each time.', 'Cắt `data` theo bước `rows`, mỗi lần ghép ba dòng đầu vào trước.']],
    loi: [['Cutting the text of the whole table by length: the second piece has numbers and no names.', 'Cắt chữ của cả bảng theo độ dài: mẩu thứ hai có số mà không có tên cột.'], ['Repeating the names but not the dashes: Markdown no longer sees a table, and the page shows bars.', 'Lặp lại tên cột mà quên dòng gạch ngang: Markdown không còn nhận ra bảng, trang hiện toàn dấu gạch đứng.']],
    gt: ['Three repeated lines cost a few tokens for each piece. In return every piece can be read alone, by the embedding model and by the answering one.', 'Ba dòng lặp lại tốn vài token cho mỗi mẩu. Đổi lại, mẩu nào đứng một mình cũng đọc hiểu được, với mô hình embedding lẫn mô hình trả lời.'],
    sai: [['quên tên cột ở mẩu sau', `def split_table(title, table, rows):
    lines = [x for x in table.splitlines() if x.strip()]
    return ["\\n".join([title, *lines[i:i + rows + 2]]) for i in range(0, len(lines), rows + 2)]
`], ['bảng rỗng không ra gì', `def split_table(title, table, rows):
    names, dashes, *data = [x for x in table.splitlines() if x.strip()]
    return ["\\n".join([title, names, dashes, *data[i:i + rows]]) for i in range(0, len(data), rows)]
`]],
    dung: [['vòng while', `def split_table(title, table, rows):
    lines = [x for x in table.split("\\n") if x.strip()]
    head, data, out = [title] + lines[:2], lines[2:], []
    while data or not out:
        out.append("\\n".join(head + data[:rows]))
        data = data[rows:]
    return out
`]],
  }),
]);
