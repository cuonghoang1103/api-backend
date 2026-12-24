import { ham, modun } from './_agents.mjs';

export default modun('agt-3-3-mcp-client', '3.3 Several servers behind one agent', [
  ham({
    ten: ['To which server does this call go?', 'Lời gọi này đi tới máy chủ nào?'], kho: 'MEDIUM', phut: 15, kn: ['str.partition', 'routing'],
    mo: ['The model sees tools of several servers as `server__tool`. When it calls one, your program has to find the way back. Write `route(full, servers)`; `servers` maps a server to the list of its tools.', 'Mô hình thấy tool của nhiều máy chủ dưới dạng `server__tool`. Khi nó gọi, chương trình phải tìm đường về. Viết `route(full, servers)`; `servers` nối tên máy chủ với danh sách tool của nó.'],
    yeu: [['Return `(server, tool)`.', 'Trả `(server, tool)`.'], ['Names of tools **and** of servers may contain `__` themselves: `night__find__fast` can be the tool `find__fast` of `night`. What counts is what really exists.', 'Tên tool **và** tên máy chủ đều có thể tự chứa `__`: `night__find__fast` có thể là tool `find__fast` của `night`. Tính theo thứ thật sự tồn tại.'], ['Nothing fits: `ValueError("no tool x")` with the full name.', 'Không có gì khớp: ném `ValueError("no tool x")` kèm tên đầy đủ.'], ['Two servers fit: `ValueError("x is ambiguous")`. Never guess.', 'Hai máy chủ cùng khớp: ném `ValueError("x is ambiguous")`. Không bao giờ đoán.']],
    dau: `def route(full, servers):
    pass
`,
    giai: `def route(full, servers):
    fits = [
        (server, tool)
        for server, tools in servers.items()
        for tool in tools
        if f"{server}__{tool}" == full
    ]
    if not fits:
        raise ValueError(f"no tool {full}")
    if len(fits) > 1:
        raise ValueError(f"{full} is ambiguous")
    return fits[0]
`,
    ca: [
      ['route("roads__find", {"night": ["find"], "roads": ["find"]})', ['the same tool name twice', 'hai nơi cùng tên tool'], { mong: "('roads', 'find')" }],
      ['route("night__find__fast", {"night": ["find", "find__fast"]})', ['`__` inside the tool name', '`__` nằm trong tên tool'], { mong: "('night', 'find__fast')" }],
      ['route("night__pay", {"night": ["find"]})', ['an invented tool', 'tool bịa'], { nem: 'ValueError', chua: 'no tool night__pay' }],
      ['route("my__night__find", {"my__night": ["find"], "my": ["look"]})', ['`__` inside the server name', '`__` nằm trong tên máy chủ'], { mong: "('my__night', 'find')" }],
      ['route("a__b__c", {"a": ["b__c"], "a__b": ["c"]})', ['two possible readings', 'đọc được theo hai cách'], { nem: 'ValueError', chua: 'a__b__c is ambiguous' }],
      ['route("find", {"night": ["find"]})', ['the server is missing', 'thiếu tên máy chủ'], { nem: 'ValueError', chua: 'no tool find' }],
    ], an: 3,
    goiY: [['Do not take the name apart. Put the existing names together and compare.', 'Đừng tách cái tên ra. Hãy ghép các tên đang có rồi so.'], ['Collect all that fit in a list; its length tells you the three cases.', 'Gom mọi cái khớp vào một danh sách; độ dài của nó cho biết ba trường hợp.']],
    loi: [['`server, tool = full.split("__")`: breaks as soon as a name contains `__`.', '`server, tool = full.split("__")`: hỏng ngay khi có tên chứa `__`.'], ['Taking the first hit in the ambiguous case. A foreign server could then place itself in front of yours on purpose.', 'Gặp trường hợp nhập nhằng thì lấy cái đầu tiên. Khi đó một máy chủ lạ có thể cố ý chen lên trước máy chủ của bạn.']],
    gt: ['Whoever controls the name of a server controls a part of this key. So check for doubles already when you connect a server, not only when the model calls.', 'Ai đặt được tên máy chủ thì nắm một phần của khoá này. Vì vậy hãy kiểm trùng ngay lúc nối máy chủ, đừng đợi tới lúc mô hình gọi.'],
    sai: [['tách ở chỗ đầu', `def route(full, servers):
    server, _, tool = full.partition("__")
    if tool not in servers.get(server, []):
        raise ValueError(f"no tool {full}")
    return server, tool
`], ['lấy cái đầu tiên', `def route(full, servers):
    for server, tools in servers.items():
        for tool in tools:
            if server + "__" + tool == full:
                return server, tool
    raise ValueError(f"no tool {full}")
`]],
    dung: [['thử mọi chỗ cắt', `def route(full, servers):
    parts = full.split("__")
    ways = set()
    for n in range(1, len(parts)):
        server, tool = "__".join(parts[:n]), "__".join(parts[n:])
        if tool in servers.get(server, ()):
            ways.add((server, tool))
    match len(ways):
        case 0:
            raise ValueError("no tool " + full)
        case 1:
            return ways.pop()
    raise ValueError(full + " is ambiguous")
`]],
  }),
]);
