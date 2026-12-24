import { ham, modun } from './_rag.mjs';

export default modun('rag-1-2-sinh-embedding', '1.2 The answer of an embedding API', [
  ham({
    ten: ['Put the vectors back in order', 'Xếp vector về đúng chỗ'], kho: 'EASY', phut: 12, kn: ['API', 'checking input'],
    mo: ['You sent `n` texts to an embedding API. The answer looks like `{"data": [{"index": 1, "embedding": [...]}, ...]}`, and nobody promises the order. Write `in_order(answer, n)`: the list of vectors, the vector of text 0 first.', 'Bạn gửi `n` đoạn chữ tới một API embedding. Câu trả lời có dạng `{"data": [{"index": 1, "embedding": [...]}, ...]}`, và không ai hứa về thứ tự. Viết `in_order(answer, n)`: danh sách vector, vector của đoạn 0 đứng đầu.'],
    yeu: [['Each index from 0 to `n - 1` must occur exactly once, otherwise `ValueError`.', 'Mỗi index từ 0 tới `n - 1` phải có đúng một lần, không thì `ValueError`.'], ['All vectors must be equally long, otherwise `ValueError`.', 'Mọi vector phải dài bằng nhau, không thì `ValueError`.']],
    dau: `def in_order(answer, n):
    return [x["embedding"] for x in answer["data"]]
`,
    giai: `def in_order(answer, n):
    rows = sorted(answer["data"], key=lambda x: x["index"])
    if [x["index"] for x in rows] != list(range(n)):
        raise ValueError(f"{len(rows)} vectors for {n} texts, or a double index")
    vectors = [x["embedding"] for x in rows]
    if len({len(v) for v in vectors}) > 1:
        raise ValueError("vectors of different length")
    return vectors
`,
    ca: [
      ['in_order({"data": [{"index": 1, "embedding": [2.0]}, {"index": 0, "embedding": [1.0]}]}, 2)', ['mixed up', 'bị đảo'], { mong: '[[1.0], [2.0]]' }],
      ['in_order({"data": [{"index": 0, "embedding": [1.0]}]}, 2)', ['one is missing', 'thiếu một'], { nem: 'ValueError' }],
      ['in_order({"data": [{"index": 0, "embedding": [1.0]}, {"index": 0, "embedding": [3.0]}]}, 2)', ['double index', 'index trùng'], { nem: 'ValueError' }],
      ['in_order({"data": []}, 0)', ['nothing sent', 'không gửi gì'], { mong: '[]' }],
      ['in_order({"data": [{"index": 0, "embedding": [1.0, 2.0]}, {"index": 1, "embedding": [3.0]}]}, 2)', ['different lengths', 'dài ngắn khác nhau'], { nem: 'ValueError' }],
      ['in_order({"data": [{"index": i, "embedding": [i]} for i in (10, 2, 0, 1, 3, 4, 5, 6, 7, 8, 9)]}, 11)[2]', ['eleven texts', 'mười một đoạn'], { mong: '[2]' }],
    ], an: 2,
    goiY: [['Sort by the field `index` first, then compare the list of all indexes with `list(range(n))`.', 'Xếp theo trường `index` trước, rồi so danh sách index với `list(range(n))`.'], ['A set of the lengths has one element if all are equal.', 'Tập các độ dài chỉ có một phần tử khi mọi vector dài bằng nhau.']],
    loi: [['Trusting the order of the list: it is right a hundred times, and one day passage 7 carries the vector of passage 8.', 'Tin vào thứ tự của danh sách: đúng một trăm lần, rồi một ngày đoạn 7 mang vector của đoạn 8.'], ['Checking only the number: two times index 0 and no index 1 passes.', 'Chỉ kiểm số lượng: hai lần index 0 mà không có index 1 vẫn lọt.']],
    gt: ['A vector on the wrong passage is the worst mistake of all, because nothing looks broken: the search returns five results as always, only the wrong ones. Therefore the program stops instead of guessing.', 'Vector gắn nhầm đoạn là lỗi tệ nhất, vì không có gì trông hỏng: khâu tìm vẫn trả năm kết quả như mọi khi, chỉ là sai. Vì vậy chương trình phải dừng lại, không được đoán.'],
    sai: [['tin thứ tự', `def in_order(answer, n):
    if len(answer["data"]) != n:
        raise ValueError("count")
    return [x["embedding"] for x in answer["data"]]
`], ['chỉ đếm', `def in_order(answer, n):
    rows = sorted(answer["data"], key=lambda x: x["index"])
    if len(rows) != n or len({len(x["embedding"]) for x in rows}) > 1:
        raise ValueError("count")
    return [x["embedding"] for x in rows]
`]],
    dung: [['dict theo index', `def in_order(answer, n):
    by = {x["index"]: x["embedding"] for x in answer["data"]}
    if len(by) != len(answer["data"]) or set(by) != set(range(n)):
        raise ValueError("index")
    out = [by[i] for i in range(n)]
    if any(len(v) != len(out[0]) for v in out):
        raise ValueError("length")
    return out
`]],
  }),
]);
