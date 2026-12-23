/** 6.4 — lõi và rìa, lớp cấu hình. */
import { ham, modun } from './_py.mjs';

const CH = {
  'settings.py': `def merge(*layers):
    result = {}
    for name, layer in layers:
        for key, value in layer.items():
            if value is not None:
                result[key] = (value, name)
    return result


def explain(result):
    width = max((len(key) for key in result), default=0)
    return [f"{key:<{width}} = {value}  ({name})"
            for key, (value, name) in sorted(result.items())]
`,
};
const D1 = ham({
  ten: ['Which setting wins, and why?', 'Cấu hình nào thắng, và vì sao?'], kho: 'MEDIUM', phut: 15,
  mo: ['“I have changed the limit, and nothing happens!” A good tool can say where each value came from.', '“Tôi đổi hạn mức rồi mà có thấy gì đâu!” Một công cụ tốt nói được mỗi giá trị lấy từ đâu ra.'],
  yeu: [['`merge(*layers)`: each layer is a pair `(name, dict)`, the weakest first. The result is a dict key → `(value, name of the layer)`. A later layer wins; the value `None` means “not given” and wins against nobody.', '`merge(*layers)`: mỗi lớp là cặp `(tên, dict)`, lớp yếu nhất đứng trước. Kết quả là dict khoá → `(giá trị, tên lớp)`. Lớp sau thắng; giá trị `None` nghĩa là “không ghi” và không thắng ai.'], ['`explain(result)` returns lines sorted by key: `limit  = 5  (command line)`. The keys are padded to the longest one.', '`explain(result)` trả về các dòng sắp theo khoá: `limit  = 5  (command line)`. Khoá được đệm cho bằng khoá dài nhất.'], ['No file, no environment, no print in this module. The layers are not changed.', 'Module này không đọc tệp, không đọc môi trường, không print. Các lớp đưa vào không bị thay đổi.']],
  tepChinh: 'settings.py',
  dau: { 'settings.py': `def merge(*layers):
    result = {}
    for name, layer in layers:
        result |= layer
    return result


def explain(result):
    return [str(result)]
` },
  giai: CH,
  ca: [['merge(("default", {"limit": 50, "branch": "HN"}), ("command line", {"limit": 5, "branch": None}))', null, { mong: "{'limit': (5, 'command line'), 'branch': ('HN', 'default')}" }], ['explain({"limit": (5, "command line"), "branch": ("HN", "default")})', null, { mong: "['branch = HN  (default)', 'limit  = 5  (command line)']" }], ['merge(("default", {"debug": True}), ("file", {"debug": False}), ("environment", {"name": ""}))', ['False and an empty text are values, too', 'False và chuỗi rỗng cũng là giá trị']], ['merge(("a", {"x": 1}), ("b", {"x": None}), ("c", {"y": None}))', ['only None', 'chỉ có None'], { mong: "{'x': (1, 'a')}" }], ['(merge(), explain({}))', ['nothing at all', 'không có gì']], ['(merge(("a", low), ("b", {"x": 2})), low)', ['the layers stay unchanged', 'các lớp không bị đổi'], { truoc: 'low = {"x": 1}' }]],
  an: 3,
  ma: { cam: ['call:print', 'call:open'] },
  goiY: [['Ask `if value is not None`, not `if value`.', 'Hỏi `if value is not None`, đừng hỏi `if value`.'], ['`f"{key:<{width}}"` pads to a calculated width.', '`f"{key:<{width}}"` đệm theo độ rộng tính được.'], ['`max(…, default=0)` survives an empty dict.', '`max(…, default=0)` chịu được dict rỗng.']],
  loi: [['`if value:` ignores `False`: nobody can switch debugging off again.', '`if value:` bỏ qua `False`: không ai tắt được chế độ debug nữa.'], ['Updating the first layer directly: the default values are changed for the whole program.', 'Cập nhật thẳng vào lớp đầu: giá trị mặc định bị đổi cho cả chương trình.']],
  gt: ['The module only knows layers; `main` decides what a layer is. Because the origin travels along, `--show-config` is one line of code, and it answers half of the questions to your support.', 'Module này chỉ biết các lớp; `main` quyết định lớp nào là gì. Vì nguồn gốc đi kèm theo giá trị nên `--show-config` chỉ tốn một dòng mã, và nó trả lời giúp một nửa số câu hỏi gửi tới bộ phận hỗ trợ.'],
  kn: ['settings', 'core and edge'],
  sai: [['if value', { 'settings.py': CH['settings.py'].replace('if value is not None', 'if value') }], ['lớp đầu thắng', { 'settings.py': CH['settings.py'].replace('if value is not None', 'if value is not None and key not in result') }], ['None vẫn thắng', { 'settings.py': CH['settings.py'].replace('            if value is not None:\n                result[key] = (value, name)', '            result[key] = (value, name)') }], ['không sắp', { 'settings.py': CH['settings.py'].replace('sorted(result.items())', 'result.items()') }], ['không đệm', { 'settings.py': CH['settings.py'].replace(':<{width}', '') }], ['rỗng thì lỗi', { 'settings.py': CH['settings.py'].replace(', default=0', '').replace('(len(key) for key in result)', '[len(key) for key in result]') }]],
  dung: [['đi ngược', { 'settings.py': `def merge(*layers):\n    keys = [k for _, layer in layers for k in layer]\n    found = {}\n    for k in keys:\n        for name, layer in reversed(layers):\n            if layer.get(k) is not None:\n                found[k] = (layer[k], name)\n                break\n    return found\n\n\ndef explain(result):\n    w = max(map(len, result)) if result else 0\n    out = []\n    for k in sorted(result):\n        v, name = result[k]\n        out.append(f"{k.ljust(w)} = {v}  ({name})")\n    return out\n` }]],
});
export default modun('py-6-4-cau-truc-du-an', '6.4 Core, edge and settings', [D1]);
