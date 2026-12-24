import { ham, modun } from './_agents.mjs';

export default modun('agt-2-1-nguyen-tac-tool', '2.1 Descriptions that say something', [
  ham({
    ten: ['Descriptions that say nothing', 'Mô tả mà như không'], kho: 'EASY', phut: 15, kn: ['string', 'set'],
    mo: ['A tool has an argument `depot` with the description “the depot”. A newcomer learns nothing from it, and neither does a model. Write `silent(arguments)`: the names of all arguments whose description adds nothing to the name. `arguments` maps each name to its description.', 'Một tool có tham số `depot` với mô tả “the depot”. Người mới đọc chẳng học được gì, mô hình cũng vậy. Viết `silent(arguments)`: tên mọi tham số mà câu mô tả không nói thêm gì ngoài cái tên. `arguments` nối mỗi tên với câu mô tả của nó.'],
    yeu: [['Split the name at `_`; split the description at blanks and drop `.,;:` at the ends of the words. Upper and lower case are the same.', 'Tách tên ở dấu `_`; tách câu mô tả ở khoảng trắng và bỏ `.,;:` ở hai đầu mỗi chữ. Chữ hoa chữ thường như nhau.'], ['The words `the`, `a`, `an`, `of` do not count. If no other word remains that is not in the name, the description is silent. An empty one is silent, too.', 'Các chữ `the`, `a`, `an`, `of` không tính. Không còn chữ nào khác ngoài các chữ trong tên thì câu mô tả là “như không”. Câu trống cũng vậy.'], ['Return the names in alphabetical order.', 'Trả về các tên theo thứ tự bảng chữ cái.']],
    dau: `def silent(arguments):
    pass
`,
    giai: `EMPTY = {"the", "a", "an", "of"}


def silent(arguments):
    found = []
    for name, text in arguments.items():
        words = {word.strip(".,;:").lower() for word in text.split()}
        if not words - {""} - EMPTY - set(name.lower().split("_")):
            found.append(name)
    return sorted(found)
`,
    ca: [
      ['silent({"depot": "the depot", "status": "waiting, on_truck or lost"})', ['one says nothing', 'một cái như không'], { mong: "['depot']" }],
      ['silent({"depot": "HN, HUE or SG"})', ['all fine', 'đều ổn'], { mong: '[]' }],
      ['silent({"parcel_code": "The code of the parcel."})', ['the words of the name in another order', 'vẫn các chữ trong tên, đổi thứ tự'], { mong: "['parcel_code']" }],
      ['silent({"day": "", "amount": "in dong"})', ['an empty description', 'mô tả trống'], { mong: "['day']" }],
      ['silent({"slot": "slot", "code": "Code", "day": "a day"})', ['in alphabetical order', 'theo bảng chữ cái'], { mong: "['code', 'day', 'slot']" }],
      ['silent({"code": "code: SM-1001"})', ['an example is something', 'có ví dụ là có nói thêm'], { mong: '[]' }],
      ['silent({"Code": "the code"})', ['a capital letter in the name', 'chữ hoa ở trong tên'], { mong: "['Code']" }],
      ['silent({"depot": ":the depot;"})', ['signs at both ends', 'dấu câu ở cả hai đầu'], { mong: "['depot']" }],
      ['silent({"part": "the art"})', ['a part of the name is not the name', 'một phần của tên thì chưa phải là tên'], { mong: '[]' }],
      ['silent({"art": "the part"})', ['part is another word than art', 'part là chữ khác với art'], { mong: '[]' }],
    ], an: 2,
    goiY: [['Turn both the name and the description into sets of words, then subtract.', 'Biến cả tên lẫn câu mô tả thành tập hợp các chữ, rồi trừ đi.'], ['`"depot.".strip(".,;:")` gives `depot`.', '`"depot.".strip(".,;:")` cho ra `depot`.']],
    loi: [['Comparing the whole text with the name: “the code of the parcel” gets through.', 'So nguyên câu với cái tên: “the code of the parcel” lọt qua.'], ['Asking with `in` on the text: then `art` is found inside `part`.', 'Hỏi bằng `in` trên cả câu: khi đó `art` nằm trong `part`.']],
    gt: ['Such a check belongs into the tests of your tools (Lesson 2.4). It cannot tell whether a description is good. It finds the ones that are certainly not.', 'Phép kiểm này nên nằm trong bộ test cho tool của bạn (Bài 2.4). Nó không cho biết câu mô tả có hay không. Nó tìm ra những câu chắc chắn là không.'],
    sai: [['so nguyên câu', `def silent(arguments):
    return sorted(n for n, t in arguments.items() if t.lower().strip(" .") in ("", n, "the " + n, "a " + n))
`], ['tìm chuỗi con', `def silent(arguments):
    out = []
    for n, t in arguments.items():
        if all(w.strip(".,;:").lower() in ("the", "a", "an", "of", "") or any(p in w.lower() for p in n.split("_")) for w in t.split()):
            out.append(n)
    return sorted(out)
`], ['quên xếp thứ tự', `def silent(arguments):
    e = {"the", "a", "an", "of", ""}
    return [n for n, t in arguments.items() if not {w.strip(".,;:").lower() for w in t.split()} - e - set(n.split("_"))]
`], ['quên câu trống', `def silent(arguments):
    e = {"the", "a", "an", "of", ""}
    return sorted(n for n, t in arguments.items() if t and not {w.strip(".,;:").lower() for w in t.split()} - e - set(n.split("_")))
`], ['không bỏ hoa thường ở tên', `def silent(arguments):
    e = {"the", "a", "an", "of", ""}
    return sorted(n for n, t in arguments.items() if not {w.strip(".,;:").lower() for w in t.split()} - e - set(n.split("_")))
`]],
    dung: [['vòng lặp và cờ', `def silent(arguments):
    result = []
    for name in sorted(arguments):
        known = name.lower().split("_") + ["the", "a", "an", "of", ""]
        says_more = False
        for word in arguments[name].lower().split():
            if word.strip(".,;:") not in known:
                says_more = True
        if not says_more:
            result.append(name)
    return result
`]],
  }),
]);
