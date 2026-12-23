/** 5.4 — cấu hình. */
import { ham, modun } from './_py.mjs';

const CH = `from dataclasses import dataclass, field


class ConfigError(Exception):
    pass


def read_env(text):
    values = {}
    for number, line in enumerate(text.splitlines(), start=1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        name, equals, value = line.removeprefix("export ").partition("=")
        if not equals or not name.strip():
            raise ConfigError(f"line {number}: expected NAME=value")
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\\"'":
            value = value[1:-1]
        values[name.strip()] = value
    return values


@dataclass(frozen=True)
class Settings:
    api_key: str = field(repr=False)
    retries: int
    dry_run: bool


def settings(file_values, env):
    values = {**file_values, **env}            # the real environment wins
    problems = []
    if not values.get("API_KEY"):
        problems.append("API_KEY is missing")
    retries = values.get("RETRIES", "3")
    if not (retries.isdecimal() and int(retries) <= 10):
        problems.append(f"RETRIES must be 0 to 10, got {retries!r}")
    dry_run = values.get("DRY_RUN", "no").lower()
    if dry_run not in ("yes", "no"):
        problems.append(f"DRY_RUN must be yes or no, got {dry_run!r}")
    if problems:
        raise ConfigError("; ".join(problems))
    return Settings(values["API_KEY"], int(retries), dry_run == "yes")
`;
const D1 = ham({
  ten: ['Read a .env file and check the settings', 'Đọc tệp .env và kiểm cấu hình'], kho: 'MEDIUM', phut: 25,
  mo: ['Write what `python-dotenv` does, small and strict, and put the check behind it. Nobody should find out at midnight that a key is missing.', 'Hãy viết thứ mà `python-dotenv` làm, nhỏ gọn và khắt khe, rồi đặt phép kiểm ngay sau nó. Đừng để ai phát hiện thiếu khoá vào lúc nửa đêm.'],
  yeu: [['`read_env(text)` returns a dict of `NAME=value` lines. Empty lines and lines beginning with `#` are ignored, `export ` in front is allowed, spaces around name and value do not matter, one pair of equal quotes around the value is removed. The value may contain `=` and `#`.', '`read_env(text)` trả về dict từ các dòng `NAME=value`. Bỏ qua dòng trống và dòng bắt đầu bằng `#`, cho phép có `export ` phía trước, dấu cách quanh tên và giá trị không quan trọng, bỏ đi một cặp dấu nháy giống nhau quanh giá trị. Giá trị được chứa `=` và `#`.'], ['A line without `=` or without a name is a `ConfigError` with its number: `line 2: expected NAME=value`.', 'Dòng không có `=` hoặc không có tên là `ConfigError` kèm số dòng: `line 2: expected NAME=value`.'], ['`settings(file_values, env)`: the real environment `env` wins over the file. `API_KEY` is required, `RETRIES` is a whole number 0 to 10 (default 3), `DRY_RUN` is `yes` or `no` in any case (default `no`), anything else is an error.', '`settings(file_values, env)`: biến môi trường thật `env` thắng tệp. `API_KEY` bắt buộc, `RETRIES` là số nguyên 0 tới 10 (mặc định 3), `DRY_RUN` là `yes` hoặc `no`, không phân biệt hoa thường (mặc định `no`), giá trị khác là lỗi.'], ['**All** problems come in one `ConfigError`. The result is a frozen dataclass `Settings` with `api_key`, `retries`, `dry_run`, and its `repr` does not contain the key.', '**Mọi** vấn đề nằm trong một `ConfigError`. Kết quả là dataclass đóng băng `Settings` có `api_key`, `retries`, `dry_run`, và `repr` của nó không chứa khoá.']],
  dau: `class ConfigError(Exception):
    pass


def read_env(text):
    return dict(line.split("=") for line in text.splitlines())


def settings(file_values, env):
    return {**env, **file_values}
`,
  giai: CH,
  ca: [['read_env("# my keys\\nAPI_KEY=abc\\n\\nexport CITY = \\"Hà Nội\\"\\n")', null, { mong: "{'API_KEY': 'abc', 'CITY': 'Hà Nội'}" }], ['(s.api_key, s.retries, s.dry_run)', null, { truoc: 's = settings({"API_KEY": "file", "RETRIES": "5"}, {"API_KEY": "real"})', mong: "('real', 5, False)" }], ['settings({"RETRIES": "many", "DRY_RUN": "maybe"}, {})', ['all problems together', 'mọi vấn đề cùng lúc'], { nem: 'ConfigError', chua: '(?s)(?=.*API_KEY)(?=.*RETRIES)(?=.*DRY_RUN)' }], ['read_env("A=1\\njust text")', ['a line that is none', 'dòng không ra dòng'], { nem: 'ConfigError', chua: 'line 2' }], ['read_env("URL=https://x.example/?a=1#top\\nEMPTY=\\nQ=\\"it\'s\\"\\nHALF=\\"open")', ['equals sign, hash and quotes inside the value', 'dấu bằng, dấu thăng và dấu nháy trong giá trị']], ['"topsecret" in repr(settings({}, {"API_KEY": "topsecret"}))', ['the key is not shown', 'không lộ khoá'], { mong: 'False' }], ['[settings({"API_KEY": "k", "RETRIES": r, "DRY_RUN": d}, {}).dry_run for r, d in (("0", "YES"), ("10", "No"))]', ['borders and capital letters', 'ranh giới và chữ hoa']], ['settings({"API_KEY": "k", "RETRIES": "11"}, {})', ['one too many', 'quá một'], { nem: 'ConfigError', chua: 'RETRIES' }], ['read_env("=x")', ['no name', 'không có tên'], { nem: 'ConfigError', chua: 'line 1' }], ['settings({"API_KEY": "k"}, {"API_KEY": ""})', ['an empty key is a missing key', 'khoá rỗng là thiếu khoá'], { nem: 'ConfigError' }]],
  an: 6,
  goiY: [['`line.partition("=")` cuts at the first equals sign only.', '`line.partition("=")` chỉ cắt ở dấu bằng đầu tiên.'], ['`{**file_values, **env}`: the right side wins.', '`{**file_values, **env}`: vế phải thắng.'], ['Collect the problems in a list and raise once at the end.', 'Gom các vấn đề vào list rồi ném một lần ở cuối.']],
  loi: [['`line.split("=")`: addresses with `?a=1` break the program.', '`line.split("=")`: địa chỉ có `?a=1` làm chương trình hỏng.'], ['`bool("no")` is `True`.', '`bool("no")` là `True`.'], ['`value.strip("\\"\'")` also removes a single quote that belongs to the value.', '`value.strip("\\"\'")` xoá luôn cả dấu nháy lẻ thuộc về giá trị.']],
  gt: ['Reading and checking are separate: `read_env` knows the notation, `settings` knows the meaning. Both take plain values, so no test has to touch the real environment.', 'Đọc và kiểm tách riêng: `read_env` biết cách viết, `settings` biết ý nghĩa. Cả hai nhận giá trị thường, nên không phép thử nào phải đụng vào môi trường thật.'],
  kn: ['.env', 'dataclass', 'validation'],
  sai: [['tệp thắng', CH.replace('{**file_values, **env}', '{**env, **file_values}')], ['split mọi dấu bằng', CH.replace('name, equals, value = line.removeprefix("export ").partition("=")', 'name, equals, value = (line.removeprefix("export ").split("=") + ["", ""])[0], "=" * ("=" in line), (line.split("=") + [""])[1]')], ['chỉ báo lỗi đầu', CH.replace('raise ConfigError("; ".join(problems))', 'raise ConfigError(problems[0])')], ['lộ khoá', CH.replace(' = field(repr=False)', '')], ['bool của chuỗi', CH.replace('dry_run == "yes"', 'bool(dry_run)')], ['strip nháy', CH.replace('        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\\"\'":\n            value = value[1:-1]\n', '        value = value.strip("\\"\'")\n')], ['cho 11', CH.replace('<= 10', '<= 11')], ['khoá rỗng qua', CH.replace('if not values.get("API_KEY")', 'if "API_KEY" not in values')], ['bỏ qua dòng lạ', CH.replace('            raise ConfigError(f"line {number}: expected NAME=value")', '            continue')]],
  dung: [['viết kiểu khác', `import re\nfrom dataclasses import dataclass, field\n\n\nclass ConfigError(ValueError):\n    pass\n\n\ndef read_env(text):\n    result = {}\n    for n, raw in enumerate(text.split("\\n"), 1):\n        if raw.strip() == "" or raw.lstrip()[0] == "#":\n            continue\n        m = re.fullmatch(r"\\s*(?:export\\s+)?(\\w+)\\s*=\\s*(.*?)\\s*", raw)\n        if m is None:\n            raise ConfigError(f"line {n}: expected NAME=value")\n        value = m[2]\n        for quote in "'\\"":\n            if len(value) > 1 and value.startswith(quote) and value.endswith(quote):\n                value = value[1:-1]\n                break\n        result[m[1]] = value\n    return result\n\n\n@dataclass(frozen=True)\nclass Settings:\n    retries: int\n    dry_run: bool\n    api_key: str = field(repr=False)\n\n\ndef settings(file_values, env):\n    get = lambda name, default="": env.get(name, file_values.get(name, default))\n    bad = []\n    if get("API_KEY") == "":\n        bad.append("API_KEY is missing")\n    if get("RETRIES", "3") not in [str(n) for n in range(11)]:\n        bad.append("RETRIES is wrong")\n    if get("DRY_RUN", "no").lower() not in {"yes", "no"}:\n        bad.append("DRY_RUN is wrong")\n    if bad:\n        raise ConfigError("\\n".join(bad))\n    return Settings(int(get("RETRIES", "3")), get("DRY_RUN", "no").lower() == "yes", get("API_KEY"))\n`]],
});
export default modun('py-5-4-env-config', '5.4 Settings and .env', [D1]);
