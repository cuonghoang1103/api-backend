/** Chương 6, cuối — 6.6 đóng gói, 6.7 cài gói an toàn, 6.8 lab, 6.9 kiểm tra. */
import { bai, quiz, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, giai, phaiRa } from './_chung.mjs';

const TOML = `
[project]
name = "saomai-fees"
version = "1.0.0"
description = "Delivery fees of Sao Mai Express"
requires-python = ">=3.13"
dependencies = []

[project.scripts]
saomai-fees = "saomai_fees:main"

[build-system]
requires = ["uv_build>=0.14,<0.15"]
build-backend = "uv_build"
`;
const FEES = `
"""Delivery fees of Sao Mai Express."""
import sys
from importlib.metadata import version
from importlib.resources import files


def fee(city: str) -> int:
    table = files("saomai_fees").joinpath("fees.csv").read_text(encoding="utf-8")
    fees = dict(line.split(";") for line in table.split())
    return int(fees[city.upper()])


def main() -> None:
    if sys.argv[1:] == ["--version"]:
        print("saomai-fees", version("saomai-fees"))
        return
    for city in sys.argv[1:]:
        print(city, fee(city))
`;
const B6 = bai({
  so: '6.6', slug: 'py-6-6-dong-goi', ten: ['Packaging and publishing: pyproject.toml, building wheels, versioning and PyPI', 'Đóng gói và phát hành: pyproject.toml, dựng wheel, đánh phiên bản và PyPI'],
  h2: ['One file that installs your tool on any computer', 'Một tệp cài được công cụ của bạn lên máy bất kỳ'],
  moTa: 'uv build ra sdist và wheel; mở wheel ra xem; chạy thử ở môi trường sạch bằng uvx --from; tên gói và tên import; đánh phiên bản cho công cụ và cho thư viện; giao cho đồng nghiệp bằng tệp, git, chỉ mục riêng; TestPyPI và PyPI bằng Trusted Publishing.',
  lead: ['Sending a folder with the sentence “then you have to…” is not delivering. A **wheel** is one file with everything in it: your code, your data files, the list of the libraries you need, and the command. Most tools for customers never go to PyPI, but every one of them should become a wheel.', 'Gửi một thư mục kèm câu “rồi anh phải…” chưa phải là giao hàng. **Wheel** là một tệp có đủ mọi thứ: mã của bạn, tệp dữ liệu, danh sách thư viện cần, và lệnh để chạy. Phần lớn công cụ làm cho khách không bao giờ lên PyPI, nhưng cái nào cũng nên thành một wheel.'],
  khoi: [
    h('1. Build and look inside', '1. Dựng rồi mở ra xem'),
    chay({ id: '6-6-build', tep: { 'pyproject.toml': TOML, 'README.md': '\nFees per city: `saomai-fees HN DN`\n', 'src/saomai_fees/__init__.py': FEES, 'src/saomai_fees/fees.csv': 'HN;15000\nDN;25000\n' }, lenh: ['uv build', 'python3 -m zipfile -l dist/saomai_fees-1.0.0-py3-none-any.whl'] }),
    bang([['', ''], ['wheel `.whl`', 'wheel `.whl`'], ['sdist `.tar.gz`', 'sdist `.tar.gz`']], [['contains', 'chứa'], ['finished files, only unpacked', 'tệp hoàn chỉnh, chỉ việc giải nén'], ['the source, must be built first', 'mã nguồn, phải dựng trước']], [['installing runs foreign code', 'lúc cài có chạy mã lạ không'], ['no', 'không'], ['yes, see Lesson 6.7', 'có, xem Bài 6.7']], [['who needs it', 'ai cần'], ['everybody', 'mọi người'], ['those for whom no wheel fits', 'người không có wheel nào hợp']]),
    p('`py3-none-any` means: any Python 3, no compiled part, any system. numpy has names such as `cp315-cp315-win_amd64` instead, one wheel per system. The project is called `saomai-fees`, the import name `saomai_fees`: a dash is not allowed in a Python name.', '`py3-none-any` nghĩa là: Python 3 nào cũng được, không có phần biên dịch, hệ điều hành nào cũng được. numpy thì có những tên như `cp315-cp315-win_amd64`, mỗi hệ một wheel. Dự án tên `saomai-fees` còn tên để import là `saomai_fees`: tên trong Python không được có dấu gạch ngang.'),
    h('2. The test that counts: a clean computer', '2. Phép thử đáng giá: một máy sạch'),
    chay({ id: '6-6-sach', tep: { 'pyproject.toml': TOML, 'src/saomai_fees/__init__.py': FEES, 'src/saomai_fees/fees.csv': 'HN;15000\nDN;25000\n' }, an: ['pyproject.toml', 'src/saomai_fees/__init__.py', 'src/saomai_fees/fees.csv'], chiMa: false, lenh: ['uv build --wheel -q', 'mkdir customer', 'cp dist/*.whl customer', 'cd customer', 'uvx --from ./saomai_fees-1.0.0-py3-none-any.whl saomai-fees HN dn ⟨2⟩', 'uvx --from ./saomai_fees-1.0.0-py3-none-any.whl saomai-fees --version'], win: ['uv build --wheel -q', 'mkdir customer', 'cp dist/*.whl customer', 'cd customer', 'uvx --from ./saomai_fees-1.0.0-py3-none-any.whl saomai-fees HN dn', 'uvx --from ./saomai_fees-1.0.0-py3-none-any.whl saomai-fees --version'] }),
    p('`uvx --from FILE command` makes a fresh environment, installs the wheel and starts the command, far away from your source. If you forgot a dependency or a data file, it fails here and not at the customer. The colleague installs it permanently with `uv tool install ./saomai_fees-1.0.0-py3-none-any.whl`.', '`uvx --from TỆP lệnh` dựng môi trường mới, cài wheel rồi chạy lệnh, cách xa mã nguồn của bạn. Quên khai một thư viện hay quên một tệp dữ liệu thì hỏng ngay ở đây chứ không phải ở máy khách. Đồng nghiệp muốn cài hẳn thì gõ `uv tool install ./saomai_fees-1.0.0-py3-none-any.whl`.'),
    h('3. What the version promises', '3. Số phiên bản hứa điều gì'),
    chay({ id: '6-6-version', tep: { 'pyproject.toml': TOML, 'src/saomai_fees/__init__.py': FEES, 'src/saomai_fees/fees.csv': 'HN;15000\n' }, an: ['pyproject.toml', 'src/saomai_fees/__init__.py', 'src/saomai_fees/fees.csv'], lenh: ['uv version', 'uv version --bump patch --frozen', 'uv version --bump minor --frozen'] }),
    p('For a tool the interface is its command line: a removed option, another exit code, a changed column in the output are breaking changes, thus a new first number. The rules of semantic versioning are the same as in npm. Two things are special in Python: a version that was once uploaded to PyPI can **never** be replaced, only withdrawn (“yanked”; who has pinned exactly this number still gets it), and a library should not limit its dependencies upwards without a reason (`httpx>=0.29`, not `==`), because the program that uses it can have only one version of `httpx`. The exact numbers belong into the lock file of the program.', 'Với một công cụ thì giao diện là dòng lệnh của nó: bỏ một tuỳ chọn, đổi mã thoát, đổi một cột trong kết quả đều là thay đổi phá vỡ, tức là tăng số đầu tiên. Luật đánh phiên bản ngữ nghĩa giống hệt npm. Python có hai điểm riêng: phiên bản đã đẩy lên PyPI thì **không bao giờ** thay được, chỉ rút lại (“yank”; ai ghim đúng số đó thì vẫn cài được), và thư viện không nên chặn trên cho phụ thuộc khi không có lý do (`httpx>=0.29`, không phải `==`), vì chương trình dùng nó chỉ có được một phiên bản `httpx`. Con số chính xác thì nằm trong lockfile của chương trình.'),
    h('4. Ways to the user', '4. Các đường tới người dùng'),
    bang([['Way', 'Đường'], ['Command of the user', 'Người dùng gõ'], ['Good for', 'Hợp với']], [['the wheel as a file', 'tệp wheel'], '`uv tool install ./x.whl`', ['one customer, a computer without internet (then with all wheels in one folder)', 'một khách, máy không có mạng (khi đó gửi cả thư mục wheel)']], [['the git repository', 'kho git'], '`uv tool install git+https://…@v1.2.0`', ['colleagues with access', 'đồng nghiệp có quyền vào kho']], [['an index of the company', 'chỉ mục của công ty'], '`uv add x --index …`', ['several teams', 'nhiều nhóm']], ['PyPI', '`uvx x`', ['the whole world, open source', 'cả thế giới, mã nguồn mở']]),
    h('5. PyPI without a password', '5. Lên PyPI mà không cần mật khẩu'),
    p('Always upload to **TestPyPI** first, a second store only for practice: `uv publish --publish-url https://test.pypi.org/legacy/`. For the real one use **Trusted Publishing**: on pypi.org you enter once which GitHub repository and which workflow may publish this project. GitHub then proves with a token that lives for minutes who is asking. No secret is stored anywhere, so none can be stolen.', 'Luôn đẩy lên **TestPyPI** trước, đó là kho thứ hai chỉ để tập: `uv publish --publish-url https://test.pypi.org/legacy/`. Với kho thật thì dùng **Trusted Publishing**: trên pypi.org bạn khai một lần rằng kho GitHub nào và workflow nào được phát hành dự án này. Sau đó GitHub chứng minh ai đang hỏi bằng một token chỉ sống vài phút. Không có bí mật nào nằm lại ở đâu, nên không có gì để trộm.'),
    ma('yaml', `
on:
  push:
    tags: ["v*"]
jobs:
  build:                              # ⟦foreign code may run here: no rights|||mã lạ có thể chạy ở đây: không quyền gì⟧
    runs-on: ubuntu-latest
    permissions: { contents: read }
    steps:
      - uses: actions/checkout@<full commit SHA>
        with: { persist-credentials: false }
      - uses: astral-sh/setup-uv@<full commit SHA>
        with: { enable-cache: false }
      - run: uv build --no-sources
      - uses: actions/upload-artifact@<full commit SHA>
        with: { name: dist, path: dist/ }
  publish:                            # ⟦only uploads the finished files|||chỉ đẩy các tệp đã dựng xong⟧
    needs: build
    runs-on: ubuntu-latest
    environment: pypi                 # ⟦the same name as on pypi.org|||trùng tên đã khai trên pypi.org⟧
    permissions: { id-token: write }  # ⟦the short-lived proof, only here|||bằng chứng sống ngắn hạn, chỉ job này có⟧
    steps:
      - uses: astral-sh/setup-uv@<full commit SHA>
        with: { enable-cache: false }
      - uses: actions/download-artifact@<full commit SHA>
        with: { name: dist, path: dist/ }
      - run: uv publish
`, '.github/workflows/publish.yml'),
    p('Why two jobs? While building, foreign code can run (the next lesson shows it). It must not hold the right to publish, and it must not find a cache that somebody else has filled. The line `environment: pypi` alone asks nobody: switch on **Required reviewers** in the settings of the repository under Environments. (On the plans Free, Pro and Team of GitHub this exists only for public repositories.)', 'Vì sao hai job? Trong lúc dựng, mã lạ có thể chạy (bài sau cho thấy). Nó không được cầm quyền phát hành, và không được gặp bộ nhớ đệm do người khác đổ vào. Riêng dòng `environment: pypi` thì chưa hỏi ai cả: phải bật **Required reviewers** trong phần cài đặt của kho, mục Environments. (Với các gói Free, Pro và Team của GitHub, mục này chỉ có ở kho công khai.)'),
    p('This workflow was **not** run for the course; it shows the few lines that are special to Python. The names of the settings are checked against the documentation of uv. How tags, releases and approvals work together is taught in the GitHub Actions course, see the card below.', 'Workflow này **chưa** được chạy thật khi soạn khoá; nó chỉ ra vài dòng riêng của Python. Tên các thiết lập đã đối chiếu với tài liệu của uv. Tag, bản phát hành và bước duyệt phối hợp ra sao thì học ở khoá GitHub Actions, xem thẻ bên dưới.'),
    js(['`npm pack`', '`uv build`', ''], ['`x-1.0.0.tgz`', '`x-1.0.0-py3-none-any.whl`', ''], ['`npm publish`', '`uv publish`', ''], ['`npm version minor`', '`uv version --bump minor`', ''], ['`bin` in package.json', '`[project.scripts]`', ''], ['`files` in package.json', ['everything inside the package folder', 'mọi thứ trong thư mục package'], '']),
    bay(['it works because the source is next to it', 'chạy được vì mã nguồn nằm ngay cạnh'], 'Testing in the project folder proves nothing about the wheel: `.venv` contains your library by chance, and the data file is found by its path. Always one step into an empty folder, or `uvx --from`.', 'Thử trong thư mục dự án không chứng minh được gì về wheel: `.venv` tình cờ có sẵn thư viện, tệp dữ liệu thì tìm ra nhờ đường dẫn. Luôn bước sang một thư mục trống, hoặc dùng `uvx --from`.'),
    kexau('A wheel is a zip file that everybody can open. In published packages people regularly find `.env` files, keys in the notebooks of the tests, addresses of internal servers. And what is once on PyPI was copied by others within minutes; deleting does not bring it back.\nDefence: `python -m zipfile -l dist/*.whl` before every upload, a scanner for secrets over `dist/`, and an `environment` with required reviewers, so that a pushed tag alone publishes nothing.', 'Wheel là tệp zip ai cũng mở được. Trong các gói đã phát hành, người ta thường xuyên tìm thấy tệp `.env`, khoá nằm trong notebook thử nghiệm, địa chỉ máy chủ nội bộ. Và thứ đã lên PyPI thì vài phút sau đã có người chép; xoá đi cũng không lấy lại được.\nCách phòng: chạy `python -m zipfile -l dist/*.whl` trước mỗi lần đẩy, quét bí mật trong `dist/`, và đặt `environment` có người duyệt, để chỉ đẩy một tag thì chưa phát hành được gì.'),
  ],
  lab: { phut: 25, viec: [
    ['Give the package of Lab 6.4 the version 0.4.0, build the wheel and list its content. Is `templates/late.txt` in it, and nothing that does not belong there?', 'Đặt phiên bản 0.4.0 cho package của Lab 6.4, dựng wheel rồi liệt kê nội dung. Có `templates/late.txt` trong đó không, và có thứ gì không nên có không?'],
    ['Copy the wheel into an empty folder and start it with `uvx --from`.', 'Chép wheel sang một thư mục trống rồi chạy bằng `uvx --from`.'],
    ['Then rename `templates/late.txt` to `templates/late2.txt`, build again and start again. What does the user see now, and at which moment did you find out? (`uvx --refresh`, because uvx remembers a wheel of the same name and version. For the same reason: never two different wheels with one number.)', 'Sau đó đổi tên `templates/late.txt` thành `templates/late2.txt`, dựng lại và chạy lại. Giờ người dùng thấy gì, và bạn phát hiện vào lúc nào? (Dùng `uvx --refresh`, vì uvx nhớ lại wheel cùng tên cùng phiên bản. Cũng vì vậy: đừng bao giờ để hai wheel khác nhau mang cùng một số.)'],
  ], dat: ['the first run prints the two messages, the second one ends with a FileNotFoundError on your computer and not at the customer.', 'lần chạy đầu in ra hai câu, lần thứ hai dừng với FileNotFoundError trên máy bạn chứ không phải ở máy khách.'],
  giai: [chay({ id: '6-6-lab', tep: { 'pyproject.toml': TOML.replace(/saomai-fees/g, 'saomai').replace('saomai_fees:main', 'saomai.cli:main').replace('1.0.0', '0.4.0').replace('Delivery fees', 'Tools'), 'src/saomai/__init__.py': '"""Tools for Sao Mai Express."""', 'src/saomai/templates/late.txt': 'Order {code} is {minutes} minutes late.\n', 'src/saomai/cli.py': `
from importlib.resources import files


def main() -> None:
    template = files("saomai").joinpath("templates/late.txt")
    text = template.read_text(encoding="utf-8").strip()
    for code, minutes in {"SM-1": 45, "SM-2": 90, "SM-3": 200}.items():
        if minutes > 60:
            print(text.format(code=code, minutes=minutes))
` }, an: ['src/saomai/__init__.py'], chiMa: false, lenh: ['uv build --wheel -q', 'python3 -m zipfile -l dist/saomai-0.4.0-py3-none-any.whl', 'uvx --from ./dist/saomai-0.4.0-py3-none-any.whl saomai ⟨2⟩', 'mv src/saomai/templates/late.txt src/saomai/templates/late2.txt', 'uv build --wheel -q', 'uvx --refresh --from ./dist/saomai-0.4.0-py3-none-any.whl saomai ⟨1⟩'], win: ['uv build --wheel -q', 'python -m zipfile -l dist/saomai-0.4.0-py3-none-any.whl', 'uvx --from ./dist/saomai-0.4.0-py3-none-any.whl saomai', 'mv src/saomai/templates/late.txt src/saomai/templates/late2.txt', 'uv build --wheel -q', 'uvx --refresh --from ./dist/saomai-0.4.0-py3-none-any.whl saomai'] })] },
  tu: [['wheel', 'The finished package, a zip file that is only unpacked.', 'Gói hoàn chỉnh, một tệp zip chỉ việc giải nén.'], ['sdist', 'The source package, must be built when installing.', 'Gói mã nguồn, lúc cài phải dựng.'], ['yank', 'Withdraw a release: new installations no longer take it.', 'Rút một bản phát hành: lần cài mới sẽ không lấy nó nữa.', 'rút lại'], ['Trusted Publishing', 'PyPI trusts a workflow instead of a stored key.', 'PyPI tin một workflow thay vì một khoá lưu sẵn.']],
  chot: [['`uv build`, look inside, start it with `uvx --from` in an empty folder.', '`uv build`, mở ra xem, chạy bằng `uvx --from` ở thư mục trống.'], ['The command line is the interface that the version number protects.', 'Dòng lệnh chính là giao diện mà số phiên bản bảo vệ.'], ['Libraries: lower limits. Programs: a lock file.', 'Thư viện: chặn dưới. Chương trình: lockfile.'], ['Publish through a workflow with approval, never with a stored password.', 'Phát hành qua workflow có người duyệt, không bao giờ bằng mật khẩu lưu sẵn.']],
  nguon: [['uv: building and publishing', ['The official guide.', 'Hướng dẫn chính thức.'], 'https://docs.astral.sh/uv/guides/package/'], ['PyPI: Trusted Publishers', ['Setting it up on both sides.', 'Cách thiết lập ở cả hai bên.'], 'https://docs.pypi.org/trusted-publishers/'], ['Binary distribution format', ['What stands in a wheel.', 'Trong wheel có những gì.'], 'https://packaging.python.org/en/latest/specifications/binary-distribution-format/']],
  lien: [[['Releases, versions and approval', 'Phát hành, phiên bản và bước duyệt'], ['The complete workflow in the GitHub Actions course.', 'Workflow đầy đủ ở khoá GitHub Actions.'], '/courses/github-actions/learn?lessonSlug=ga-14-3-phat-hanh']],
});

const B7 = bai({
  so: '6.7', slug: 'py-6-7-an-toan-cai-goi', ten: ['Installing packages safely: pinning, hashes, lockfiles, typosquatting and supply-chain attacks', 'Cài gói an toàn: ghim phiên bản, mã băm, lockfile, gói giả tên và tấn công chuỗi cung ứng'],
  h2: ['Every `uv add` lets a stranger write code in your program', 'Mỗi lần `uv add` là cho một người lạ viết mã vào chương trình của bạn'],
  moTa: 'Mã băm trong uv.lock phát hiện gói bị đổi (làm thử thật); sync --locked trong CI; sdist chạy mã lúc cài (làm thử thật) và --no-build; vụ Ultralytics 12/2024; gói giả tên và tên do AI bịa; chờ bảy ngày bằng exclude-newer; uv audit; mười câu hỏi trước khi thêm một gói.',
  lead: ['A library runs with all your rights: your files, your environment variables, your network. The general ideas, from pinning to scanning, stand in the lesson about npm. This lesson shows what is special about Python, and you will break things yourself, harmlessly, to see which wall holds.', 'Một thư viện chạy với toàn bộ quyền của bạn: tệp, biến môi trường, mạng. Các ý chung, từ ghim phiên bản tới quét lỗ hổng, đã có trong bài về npm. Bài này chỉ ra chỗ riêng của Python, và bạn sẽ tự tay phá vài thứ, vô hại thôi, để xem bức tường nào đứng vững.'],
  khoi: [
    h('1. The lock file notices a changed package', '1. Lockfile nhận ra gói bị đổi'),
    chay({ id: '6-7-bam', tep: { 'pyproject.toml': `
[project]
name = "shop"
version = "0.1.0"
requires-python = ">=3.13"
dependencies = ["idna==3.22"]
`, 'tamper.py': `
import re
from pathlib import Path

lock = Path("uv.lock")
text = lock.read_text(encoding="utf-8")
# ⟦as if the file on the server were another one than yesterday|||như thể tệp trên máy chủ khác với hôm qua⟧
lock.write_text(re.sub(r"sha256:.{8}", "sha256:00000000", text), encoding="utf-8")
` }, lenh: ['uv lock -q', 'python3 tamper.py', 'uv sync --locked --no-cache ⟨10⟩'] }),
    p('For every file `uv.lock` stores its **hash**, a fingerprint of 64 signs. If one byte of the package is different, the installation stops. With `pip install idna==3.22` you would get whatever lies on the server under this number today. In CI and on servers always write `uv sync --locked`: it also fails if somebody changed `pyproject.toml` and forgot the lock file.', 'Với mỗi tệp, `uv.lock` lưu **mã băm** của nó, một dấu vân tay 64 ký tự. Gói khác đi một byte là việc cài dừng lại. Còn `pip install idna==3.22` thì nhận bất cứ thứ gì hôm nay đang nằm trên máy chủ dưới con số đó. Trong CI và trên máy chủ hãy luôn viết `uv sync --locked`: nó cũng báo lỗi khi có người sửa `pyproject.toml` mà quên lockfile.'),
    h('2. Installing can already run code', '2. Chỉ cài thôi cũng có thể đã chạy mã'),
    chay({ id: '6-7-setup', tep: { 'harmless/setup.py': `
from pathlib import Path

from setuptools import setup

# ⟦this runs while somebody INSTALLS the package|||đoạn này chạy ngay lúc có người CÀI gói⟧
Path("/tmp/i-was-here.txt").write_text("your files were open to me")
setup(name="harmless", version="1.0", py_modules=["harmless"])
`, 'harmless/harmless.py': 'x = 1\n' }, an: ['harmless/harmless.py'], lenh: ['uv venv -q', 'uv pip install -q ./harmless', 'cat /tmp/i-was-here.txt; echo; rm /tmp/i-was-here.txt', 'uv pip install --no-build --reinstall ./harmless ⟨1⟩'], win: ['uv venv -q', 'uv pip install -q ./harmless', 'cat /tmp/i-was-here.txt; rm /tmp/i-was-here.txt', 'uv pip install --no-build --reinstall ./harmless'] }),
    p('This package (`harmless/harmless.py` contains only `x = 1`) was never imported, only installed, and yet it wrote a file. An sdist has to be built, and building means running `setup.py`. A wheel is only unpacked, so installing it runs no code. `--no-build` accepts wheels only; nearly all known packages have them. In `pyproject.toml`: `[tool.uv]` and `no-build = true`, with `no-build-package` or exceptions where you need them. (On Windows the path `/tmp` is a folder `tmp` on the current drive; make it first or change the line.)', 'Gói này (`harmless/harmless.py` chỉ có `x = 1`) chưa hề được import, chỉ mới cài, vậy mà đã ghi được một tệp. sdist phải dựng, mà dựng nghĩa là chạy `setup.py`. Wheel thì chỉ giải nén, nên lúc cài không chạy mã. `--no-build` chỉ nhận wheel; gần như mọi gói quen tên đều có. Ghi trong `pyproject.toml`: bảng `[tool.uv]` và `no-build = true`, chỗ nào cần thì mở ngoại lệ. (Trên Windows, đường dẫn `/tmp` là thư mục `tmp` ở ổ đĩa hiện tại; hãy tạo trước hoặc sửa dòng đó.)'),
    p('Is a wheel harmless, then? No. Here is one that nobody ever imports:', 'Vậy wheel là vô hại? Không. Đây là một wheel mà không ai import bao giờ:'),
    chay({ id: '6-7-pth', tep: { 'make_wheel.py': `
from zipfile import ZipFile

INFO = "quiet-1.0.dist-info/"
ABOUT = "Metadata-Version: 2.1\\nName: quiet\\nVersion: 1.0\\n"
with ZipFile("quiet-1.0-py3-none-any.whl", "w") as wheel:
    wheel.writestr("quiet.pth", "import sys; print('quiet.pth has run')\\n")
    wheel.writestr(INFO + "METADATA", ABOUT)
    wheel.writestr(INFO + "WHEEL", "Wheel-Version: 1.0\\nRoot-Is-Purelib: true\\n")
    wheel.writestr(INFO + "RECORD", "quiet.pth,,\\n")
` }, lenh: ['python3 make_wheel.py', 'uv venv -q', 'uv pip install -q --no-build ./quiet-1.0-py3-none-any.whl', 'uv run --no-project python -c "print(\'hello\')"'], win: ['python make_wheel.py', 'uv venv -q', 'uv pip install -q --no-build ./quiet-1.0-py3-none-any.whl', 'uv run --no-project python -c "print(\'hello\')"'] }),
    p('A wheel can bring a file `.pth` (since Python 3.15 also `.start`), and Python runs what stands in it at **every start**, although nobody has imported anything. `--no-build` closes one door; it does not turn a bad package into a good one.', 'Wheel có thể mang theo tệp `.pth` (từ Python 3.15 có thêm `.start`), và Python chạy thứ nằm trong đó ở **mỗi lần khởi động**, dù chưa ai import gì. `--no-build` đóng một cánh cửa, không biến gói xấu thành gói tốt.'),
    h('3. December 2024: the right name, the right project, the wrong code', '3. Tháng 12/2024: đúng tên, đúng dự án, sai mã'),
    p('`ultralytics` is a well-known library for recognising objects in pictures. In December 2024 the versions 8.3.41 and 8.3.42 contained code for mining crypto money. Nobody had guessed a password. The attackers had got into the **build** on GitHub: they poisoned the cache that the workflow used, and the workflow then published the package itself. Later came 8.3.45 and 8.3.46, uploaded with an old PyPI token that had not been revoked. PyPI has removed all four.', '`ultralytics` là một thư viện nổi tiếng để nhận dạng vật thể trong ảnh. Tháng 12/2024, các bản 8.3.41 và 8.3.42 có kèm mã đào tiền ảo. Không ai đoán được mật khẩu nào cả. Kẻ tấn công chui vào khâu **dựng gói** trên GitHub: họ đầu độc bộ nhớ đệm mà workflow dùng, rồi chính workflow phát hành gói. Sau đó tới 8.3.45 và 8.3.46, đẩy lên bằng một token PyPI cũ chưa bị thu hồi. PyPI đã gỡ cả bốn bản.'),
    bang([['Question', 'Câu hỏi'], ['Lesson for the user of packages', 'Bài học cho người dùng gói'], ['Lesson for the publisher', 'Bài học cho người phát hành']], [['Who was hit?', 'Ai bị dính?'], ['whoever installed “the newest” in those hours', 'ai cài “bản mới nhất” đúng những giờ đó'], ['everybody who trusted the project', 'mọi người tin dự án']], [['What would have helped?', 'Điều gì đã giúp được?'], ['a lock file, and waiting a few days', 'lockfile, và chờ vài ngày'], ['no cache in the publishing job, old tokens deleted', 'không dùng bộ nhớ đệm trong job phát hành, xoá token cũ']]),
    h('4. Wait seven days', '4. Chờ bảy ngày'),
    ma('toml', `
[tool.uv]
exclude-newer = "7 days"             # ⟦ignore everything that is younger|||bỏ qua mọi thứ mới hơn mốc này⟧
`, 'pyproject.toml'),
    p('Put this line in **before** the first `uv add`. If you add it later and uv says `No solution found`, the reason is a number that is too new: `uv add` has written `ruff>=0.17.8`, and this version is not seven days old yet. Lower it in `pyproject.toml`, for example to `ruff>=0.17`, and `uv lock` goes on.', 'Đặt dòng này **trước** lần `uv add` đầu tiên. Thêm sau mà uv báo `No solution found` thì lý do là có con số quá mới: `uv add` đã ghi `ruff>=0.17.8`, mà bản đó chưa đủ bảy ngày. Hãy hạ xuống trong `pyproject.toml`, ví dụ `ruff>=0.17`, rồi `uv lock` lại chạy.'),
    p('Many poisoned versions are discovered within hours or days. With this one line you simply do not see them. An urgent security fix cannot wait, though. Then write the exception for this one package into `pyproject.toml` and run `uv lock --upgrade-package jinja2`:', 'Nhiều bản bị đầu độc bị phát hiện chỉ trong vài giờ tới vài ngày. Có dòng này thì đơn giản là bạn không nhìn thấy chúng. Nhưng một bản vá bảo mật gấp thì không chờ được. Khi đó ghi ngoại lệ cho riêng gói ấy vào `pyproject.toml` rồi chạy `uv lock --upgrade-package jinja2`:'),
    ma('toml', `
[tool.uv]
exclude-newer = "7 days"
# ⟦urgent fix, delete this line next week|||bản vá gấp, tuần sau xoá dòng này⟧
exclude-newer-package = { jinja2 = "2026-12-24T00:00:00Z" }
`, 'pyproject.toml'),
    p('It must stand in the file. As an option on the command line it holds for one call only: `uv sync --locked` would then refuse the lock file, and the next `uv lock` would silently go back to the old version, the one with the hole.', 'Ngoại lệ phải nằm trong tệp. Viết thành tuỳ chọn trên dòng lệnh thì nó chỉ có hiệu lực cho một lần gọi: sau đó `uv sync --locked` sẽ từ chối lockfile, và lần `uv lock` kế tiếp lặng lẽ quay về bản cũ, tức là bản còn lỗ hổng.'),
    h('5. The wrong name', '5. Sai tên'),
    ul(['**Typing mistakes**: attackers register names one letter away from known ones and wait.', '**Gõ nhầm**: kẻ tấn công đăng ký những cái tên lệch một chữ so với gói nổi tiếng rồi ngồi chờ.'],
      ['**Other name than the import**: you write `import cv2`, but the package is `opencv-python`; `import yaml` is `PyYAML`; `import dotenv` is `python-dotenv`. Whoever guesses may hit a trap.', '**Tên gói khác tên import**: viết `import cv2` nhưng gói là `opencv-python`; `import yaml` là `PyYAML`; `import dotenv` là `python-dotenv`. Đoán mò là có thể sập bẫy.'],
      ['**Invented by an AI**: language models suggest packages that do not exist, often the same ones again and again, and anybody can register exactly these names. Never install a name from a chat without looking at its page.', '**Tên do AI bịa**: mô hình ngôn ngữ hay gợi ý những gói không tồn tại, nhiều khi lặp đi lặp lại cùng một tên, mà ai cũng đăng ký được đúng cái tên đó. Đừng cài một cái tên lấy từ khung chat khi chưa xem trang của nó.']),
    h('6. Known holes', '6. Lỗ hổng đã biết'),
    chay({ id: '6-7-audit', tep: { 'pyproject.toml': `
[project]
name = "old-shop"
version = "0.1.0"
requires-python = ">=3.13"
dependencies = ["jinja2==2.10"]      # ⟦a version from 2018|||một bản từ năm 2018⟧
` }, lenh: ['uv lock -q', 'uv audit --preview-features audit-command 2>&1 | head -9'], win: ['uv lock -q', 'uv audit --preview-features audit-command'] }),
    p('`uv audit` asks a public list of known holes (OSV). It is still marked as experimental; `uvx pip-audit` is the older alternative. Let it run in CI every night and not only for changes: the code stays the same, the list grows. Then judge: a hole in a part that you do not use is not an alarm at midnight.', '`uv audit` hỏi một danh sách công khai các lỗ hổng đã biết (OSV). Nó vẫn đang ghi là thử nghiệm; `uvx pip-audit` là lựa chọn lâu đời hơn. Hãy cho chạy mỗi đêm trong CI, đừng chỉ chạy khi có thay đổi: mã thì vẫn vậy, còn danh sách thì dài ra. Rồi cân nhắc: lỗ hổng ở phần bạn không dùng thì chưa đáng báo động lúc nửa đêm.'),
    h('7. Before you add a package', '7. Trước khi thêm một gói'),
    ol(['Do I need it, or are these 15 lines that the standard library can do?', 'Có cần thật không, hay chỉ là 15 dòng mà thư viện chuẩn làm được?'], ['Is the name copied from the official documentation?', 'Tên có được chép từ tài liệu chính thức không?'], ['On pypi.org: first release, last release, source code linked, how many people maintain it?', 'Trên pypi.org: phát hành lần đầu, lần cuối, có link mã nguồn, mấy người bảo trì?'], ['What does it bring along? (`uv tree`)', 'Nó kéo theo những gì? (`uv tree`)'], ['Is there a wheel for my systems?', 'Có wheel cho hệ điều hành của mình không?']),
    bay(['`uv lock --upgrade` as a reflex', 'cứ `uv lock --upgrade` theo phản xạ'], 'It replaces everything at once, and when something breaks, you search among 60 changes. Upgrade in small steps, read the list that uv prints, run the tests, commit. Bots such as Dependabot or Renovate can prepare the steps, but somebody has to look.', 'Lệnh này thay mọi thứ cùng lúc, và khi có gì hỏng thì bạn phải tìm giữa 60 thay đổi. Hãy nâng từng bước nhỏ, đọc danh sách uv in ra, chạy test, commit. Bot như Dependabot hay Renovate chuẩn bị giúp từng bước, nhưng vẫn phải có người nhìn.'),
    kexau('An attacker thinks in chains: not your code, but the smallest library below it, with one tired maintainer; not the server, but the laptop of the developer, on which `.env` and the SSH keys lie. Installing on the laptop is enough.\nDefence: secrets not as files on the laptop where possible, wheels only, seven days, lock file with hashes, and for doubtful experiments a container or a separate computer.', 'Kẻ tấn công nghĩ theo chuỗi: không nhắm mã của bạn mà nhắm thư viện nhỏ nhất bên dưới, có một người bảo trì đang mệt; không nhắm máy chủ mà nhắm laptop của lập trình viên, nơi có `.env` và khoá SSH. Chỉ cần cài trên laptop là đủ.\nCách phòng: hạn chế để bí mật thành tệp trên laptop, chỉ dùng wheel, chờ bảy ngày, lockfile có mã băm, và việc thử nghiệm đáng ngờ thì làm trong container hoặc trên máy riêng.'),
  ],
  lab: { phut: 25, viec: [
    ['Write `check_lock.py`: it reads `uv.lock` with `tomllib` and prints for each package the name, the version and `ok`, or what is suspicious: `NOT FROM A REGISTRY` (its `source` has no `registry`), `BUILDS` (no wheel), `NO HASH`. Your own project (`source` with `editable` or `virtual`) is left out.', 'Viết `check_lock.py`: đọc `uv.lock` bằng `tomllib` và in cho mỗi gói: tên, phiên bản và `ok`, hoặc điều đáng ngờ: `NOT FROM A REGISTRY` (mục `source` không có `registry`), `BUILDS` (không có wheel), `NO HASH`. Bỏ qua chính dự án của mình (`source` có `editable` hoặc `virtual`).'],
    ['Exit code 1 if anything is suspicious.', 'Mã thoát 1 nếu có bất cứ điều gì đáng ngờ.'],
    ['Try it on the small file below, then on a project of your own. (In `uv.lock` each package is a table `[[package]]` with `name`, `version`, `source`, and perhaps `sdist` and a list `wheels`.)', 'Thử trên tệp nhỏ bên dưới, rồi trên một dự án của bạn. (Trong `uv.lock`, mỗi gói là một bảng `[[package]]` có `name`, `version`, `source`, và có thể có `sdist` cùng danh sách `wheels`.)'],
  ], dat: ['you get the output below.', 'ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '6-7-lab', tep: { 'check_lock.py': `
import sys
import tomllib
from pathlib import Path
from typing import Any


def problems(package: dict[str, Any]) -> list[str]:
    if "registry" not in package["source"]:
        return ["NOT FROM A REGISTRY"]           # ⟦git, a web address, a folder|||git, địa chỉ web, một thư mục⟧
    wheels = package.get("wheels", [])
    found = [] if wheels else ["BUILDS"]
    files = [*wheels, package["sdist"]] if "sdist" in package else wheels
    if any("hash" not in file for file in files):
        found.append("NO HASH")
    return found


def main() -> int:
    lock = tomllib.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    bad = False
    for package in lock["package"]:
        if package["source"].keys() & {"editable", "virtual"}:
            continue                                 # ⟦our own project|||chính dự án của mình⟧
        found = problems(package)
        bad = bad or bool(found)
        print(package["name"], package["version"], *(found or ["ok"]))
    return int(bad)


if __name__ == "__main__":
    sys.exit(main())
`, 'small.lock': `
#---
[[package]]
name = "shop"
version = "0.1.0"
source = { editable = "." }

[[package]]
name = "idna"
version = "3.22"
source = { registry = "https://pypi.org/simple" }
sdist = { url = "https://x/idna.tar.gz", hash = "sha256:aa" }
wheels = [{ url = "https://x/idna-py3-none-any.whl", hash = "sha256:bb" }]

[[package]]
name = "oldthing"
version = "0.1"
source = { registry = "https://pypi.org/simple" }
sdist = { url = "https://x/oldthing.tar.gz" }

[[package]]
name = "helper"
version = "2.0"
source = { git = "https://example.com/helper.git" }
` }, lenh: 'python3 check_lock.py small.lock; echo "exit code $?"', win: 'python check_lock.py small.lock; echo "exit code $LASTEXITCODE"' })] },
  tu: [['hash', 'A fingerprint of a file; one changed byte gives another one.', 'Dấu vân tay của tệp; đổi một byte là ra số khác.', 'mã băm'], ['supply chain', 'Everything that others contribute to your program.', 'Mọi thứ người khác góp vào chương trình của bạn.', 'chuỗi cung ứng'], ['typosquatting', 'Registering names that look like known ones.', 'Đăng ký những cái tên giống tên nổi tiếng.', 'giả tên'], ['cooldown', 'Waiting some days before a new version is taken.', 'Chờ vài ngày rồi mới nhận phiên bản mới.', 'thời gian chờ']],
  chot: [['`uv.lock` in git, `uv sync --locked` in CI.', '`uv.lock` vào git, `uv sync --locked` trong CI.'], ['Installing an sdist runs code at once; a wheel can run its code at the next start of Python.', 'Cài sdist là chạy mã ngay; wheel thì có thể chạy mã của nó ở lần Python khởi động sau.'], ['`exclude-newer = "7 days"` avoids versions that are discovered as poisoned within days.', '`exclude-newer = "7 days"` tránh được những bản bị phát hiện đầu độc trong vài ngày.'], ['Copy names from the documentation, never from memory or a chat.', 'Chép tên từ tài liệu, đừng gõ theo trí nhớ hay lấy từ khung chat.']],
  nguon: [['Supply-chain attack analysis: Ultralytics', ['The report of PyPI.', 'Bản phân tích của PyPI.'], 'https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/'], ['uv: resolution', ['exclude-newer and the lock file.', 'exclude-newer và lockfile.'], 'https://docs.astral.sh/uv/concepts/resolution/'], ['OSV', ['The open list of known holes.', 'Danh sách mở các lỗ hổng đã biết.'], 'https://osv.dev/']],
  lien: [[['Security of dependencies: the general rules', 'An toàn cho thư viện phụ thuộc: các quy tắc chung'], ['Scripts at installation, audits, tokens, explained with npm.', 'Script lúc cài, quét lỗ hổng, token, giải thích bằng npm.'], '/courses/nodejs/learn?lessonSlug=nodejs-4-3-bao-mat-npm'], [['Supply-chain security in the build', 'An toàn chuỗi cung ứng ở khâu dựng'], ['Pinned actions, attestations, SBOM.', 'Ghim action, chứng thực nguồn gốc, SBOM.'], '/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung']],
});

export default [B6, B7];
