/** 8.2 — Một tệp chứa đủ, mã đọc qua điện thoại, cài mà không đụng dữ liệu; bẫy thư viện có mã máy; không Docker. */
import { bai, bang, bash, bay, cauAnh, cl, cs, da, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-8-2-cai-khong-mang', chuong: 8, so: '8.2',
  en: 'Installing without internet', vi: 'Cài ở nơi không có internet',
  moTa: 'One file with everything in it and nothing else, sixteen characters read over the phone, and an installer that never touches the customer’s data.|||Một tệp chứa đủ mọi thứ và không thừa gì, mười sáu chữ đọc qua điện thoại, và một chương trình cài không bao giờ đụng vào dữ liệu của khách.',
  L: (t, en) => `
<p class="lead">${t(
    'Khoa will install it, from a USB stick, on a machine that cannot reach the internet. No <code>git clone</code>, no <code>pip install</code>, no "I will quickly log in and fix it". Whatever is missing in your file stays missing.',
    'Anh Khoa sẽ cài, từ một cái USB, trên một máy không ra được internet. Không <code>git clone</code>, không <code>pip install</code>, không có chuyện "để em vào sửa nhanh cái". Trong tệp thiếu gì thì ở đó thiếu nấy.')}</p>

<h3>${t('Three days in the forest', 'Đi rừng ba ngày')}</h3>
<p>${t('For a weekend in the city you pack badly and buy the rest there. For three days in the forest you lay everything on the floor first, because there is no shop. And you leave the heavy things at home, because you carry them. Both halves matter: nothing missing, nothing extra.', 'Đi chơi thành phố hai ngày thì soạn đồ qua loa, thiếu gì mua ở đó. Đi rừng ba ngày thì bày hết ra sàn trước, vì trong rừng không có tiệm. Và đồ nặng thì để ở nhà, vì chính bạn phải cõng. Cả hai nửa đều quan trọng: không thiếu gì, không thừa gì.')}</p>

<h3>${t('Pack what is needed, not what is there', 'Gói thứ cần dùng, không gói thứ đang có')}</h3>
<p>${t('The quick way is to zip your folder. In that folder lies <code>cotrang.db</code>, with {{v_sdt_sot}} phone numbers in it, your notes, and yesterday’s experiments. Instead, begin with the programs that the customer will call and follow their <code>import</code> lines. Save as <code>dong_goi.py</code>:', 'Cách nhanh là nén cả thư mục. Trong thư mục đó có <code>cotrang.db</code> với {{v_sdt_sot}} số điện thoại, có ghi chú của bạn, và mấy thứ thử nghiệm hôm qua. Thay vào đó, hãy bắt đầu từ những chương trình mà khách sẽ gọi, rồi đi theo các dòng <code>import</code>. Lưu thành <code>dong_goi.py</code>:')}</p>
${py(CODE['dong_goi.py'])}
<p>${t('It needs two files that come later in this chapter. Save them now, together with a small helper. <code>soan_ngay.py</code> is the day of Lab 5 with everything that Chapter 7 repaired: the new table of labels and version 3 of the prompt. <code>giam_sat.py</code> is the watchman of lesson 8.6. <code>cat_csdl.py</code> cuts the database as it was at one moment, so that your practice machine does not know the future.', 'Nó cần hai tệp mà chương này nói tới sau. Lưu luôn bây giờ, cùng một tệp phụ nhỏ. <code>soan_ngay.py</code> là chương trình soạn cả ngày của Lab 5, cộng mọi thứ Chương 7 đã chữa: bảng nhãn mới và lời hỏi bản 3. <code>giam_sat.py</code> là người gác của bài 8.6. <code>cat_csdl.py</code> cắt CSDL đúng như ở một thời điểm, để máy tập của bạn không biết trước tương lai.')}</p>
${da('<code>soan_ngay.py</code>', py(CODE['soan_ngay.py']))}
${da('<code>giam_sat.py</code>', py(CODE['giam_sat.py']))}
${da('<code>cat_csdl.py</code>', py(CODE['cat_csdl.py']))}
${bash('python3 dong_goi.py 1.0')}
${ra(OUT['8_goi_1_0'])}
${en ? '<p class="ghi-chu">{{v_tep}} files, {{v_kb}} KB. Second line: the code to read out over the phone.</p>' : ''}
<p>${t('Your code will be different if one of your files differs by a single character, a comment for example. But pack twice, or on another computer, and it stays the same: we got the same sixteen characters on a Mac and on Linux. This is why the program writes a fixed time into the file and does not compress.', 'Mã của bạn sẽ khác nếu có một tệp khác dù chỉ một chữ, chẳng hạn một dòng chú thích. Nhưng đóng gói hai lần, hoặc trên máy khác, thì mã không đổi: bọn mình ra đúng mười sáu chữ giống nhau trên Mac và trên Linux. Vì vậy chương trình ghi một giờ cố định vào tệp và không nén.')}</p>

<h3>${t('Sixteen characters over the phone', 'Mười sáu chữ qua điện thoại')}</h3>
<p>${t('How does Khoa know that the file on the stick is the one you made? The stick was in your bag, in a taxi, in his drawer. A list of checksums <em>inside</em> the file proves nothing: whoever changes the file changes the list as well. So the code has to travel on a different road. You send the file by stick or email. You read the code over the phone, and he recognises your voice.', 'Làm sao anh Khoa biết tệp trong USB đúng là tệp bạn làm? Cái USB đã nằm trong túi bạn, trên taxi, trong ngăn kéo của anh. Danh sách mã kiểm nằm <em>bên trong</em> tệp thì chẳng chứng minh gì: ai sửa được tệp thì sửa luôn danh sách. Vì vậy cái mã phải đi bằng đường khác. Tệp thì gửi qua USB hoặc email. Mã thì bạn đọc qua điện thoại, và anh nhận ra giọng bạn.')}</p>
<p>${t('Give him one more file, <code>cai_dat.py</code>, and put it into an empty folder <code>tro-ly</code>. Read it as Khoa would: does it do anything he would not like?', 'Đưa anh thêm một tệp, <code>cai_dat.py</code>, đặt trong một thư mục trống tên <code>tro-ly</code>. Hãy đọc nó bằng con mắt của anh Khoa: có chỗ nào anh sẽ không thích không?')}</p>
${py(CODE['cai_dat.py'])}
<p>${t('First with a wrong code:', 'Trước hết thử với một mã sai:')}</p>
${bash('python3 cai_dat.py cai tro-ly-1.0.zip 3e65 540a 44b1 587f')}
${ra(OUT['8_cai_sai'])}
<p>${t('Nothing was installed. With the right code, and then <code>python3 cai_dat.py dung 1.0</code>:', 'Không có gì được cài. Với mã đúng, rồi <code>python3 cai_dat.py dung 1.0</code>:')}</p>
${ra(OUT['8_cai'] + '\n' + OUT['8_dung'])}
${en ? '<p class="ghi-chu">First: "NOT installed: the code of the file does not match the code that was read out. Do not try again, call the sender." Then: "Installed version 1.0, added 7 files to du-lieu/. Not in use yet." and "Now using version 1.0. Switch off and on again to take effect."</p>' : ''}
${bang([t('Decision in the installer', 'Quyết định trong chương trình cài'), t('Why at a customer’s', 'Vì sao, khi ở chỗ khách')], [
    [t('Programs in <code>chay/1.0/</code>, data in <code>du-lieu/</code>', 'Chương trình ở <code>chay/1.0/</code>, dữ liệu ở <code>du-lieu/</code>'), t('A new version replaces your part and can never delete theirs', 'Bản mới thay phần của bạn, và không cách nào xoá được phần của họ')],
    [t('Installing is not using', 'Cài chưa phải là dùng'), t('Khoa installs on Thursday afternoon and switches on Friday, when somebody is there', 'Anh Khoa cài chiều thứ Năm, thứ Sáu có người thì mới chuyển')],
    [t('The same number is never installed twice', 'Cùng một số bản thì không cài hai lần'), t('"Which 1.0 do you have?" must never be a question', 'Không bao giờ được có câu hỏi "1.0 nào?"')],
    [t('Hanh’s handbook is copied only if none is there', 'Sổ tay của chị Hạnh chỉ được chép khi ở đó chưa có'), t('She has changed it since. Your default would erase her work. If your new default differs, the installer says so and asks for her decision', 'Chị đã sửa nó rồi. Bản mặc định của bạn mà chép đè thì mất công của chị. Bản mặc định mới có khác thì chương trình nói ra, để hỏi chị')],
    [t('The folder gets its name in the very last step', 'Thư mục được đặt tên ở bước cuối cùng'), t('If the power fails before, nothing counts as installed, and the same command simply works again. Our first version named it too early: after a power cut it said "already installed" with half of the files missing', 'Mất điện trước bước đó thì coi như chưa cài gì, gõ lại đúng lệnh ấy là được. Bản đầu của bọn mình đặt tên sớm quá: mất điện xong nó báo "đã có", trong khi thiếu cả nửa số tệp')],
    [t('"Lui" typed twice does nothing more', 'Gõ "lui" hai lần thì lần sau không làm gì'), t('People in a panic type twice. The second time must not bring the bad version back', 'Người đang hoảng hay gõ hai lần. Lần thứ hai không được đưa bản hỏng trở lại')],
  ])}
<p>${t('In March somebody will repair something directly on the server, because it was urgent. The list inside the package is for that day:', 'Tới tháng ba, sẽ có người sửa thẳng trên máy chủ, vì lúc đó gấp. Danh sách nằm trong gói là để dành cho ngày đó:')}</p>
${bash('python3 cai_dat.py kiem-lai')}
${ra(OUT['8_kiem_lai'] + '\n' + OUT['8_kiem_lai_khac'])}
${en ? '<p class="ghi-chu">"33 files, exactly as delivered." After somebody has edited a file: "DIFFERENT from delivery in chuong-trinh/quyen.py".</p>' : ''}

<h3>${t('When you do need a library', 'Khi thật sự cần một thư viện')}</h3>
<p>${t('The whole tool uses only what Python brings along. That was not modesty: a library you do not have cannot be missing. But one day you need one, for example the driver for PostgreSQL. You download it at home and carry it with you. We did that on a Mac and took the file to Linux:', 'Cả công cụ này chỉ dùng thứ có sẵn trong Python. Không phải để khiêm tốn: thư viện mà mình không dùng thì không bao giờ thiếu. Nhưng rồi sẽ có ngày cần, chẳng hạn trình điều khiển của PostgreSQL. Bạn tải ở nhà rồi mang đi. Bọn mình làm vậy trên Mac, rồi mang tệp sang Linux:')}</p>
${bash('python3 -m pip download --no-deps -d goi psycopg-binary          # Mac\npython3 -m pip install --no-index --find-links goi psycopg-binary   # Linux')}
${ra(`ERROR: Could not find a version that satisfies the requirement psycopg-binary (from versions: none)
ERROR: No matching distribution found for psycopg-binary`)}
<p>${t('The file is there, and pip says "none". Its name ends in <code>macosx_11_0_arm64</code>: it contains machine code for the wrong machine. Say for whom you are packing, with the two lines that <code>hoi_may.py</code> printed:', 'Tệp nằm ngay đó mà pip bảo "none". Tên nó có đuôi <code>macosx_11_0_arm64</code>: bên trong là mã máy cho loại máy khác. Hãy nói rõ bạn đang gói cho ai, bằng đúng hai dòng mà <code>hoi_may.py</code> đã in ra:')}</p>
${bash('python3 -m pip download --no-deps --only-binary=:all: --platform manylinux2014_x86_64 --python-version 3.14 -d goi psycopg-binary')}
<p>${t('With this file the installation worked, on the same Linux machine, without a network.', 'Với tệp này thì cài được, cũng trên máy Linux đó, không cần mạng.')}</p>

<h3>${t('And without Docker', 'Và không có Docker')}</h3>
<p>${t('With Docker you would hand over one image that brings its own Python: <code>docker save</code>, stick, <code>docker load</code>. It is the better way when it is allowed. Khoa does not allow it, and he has a reason: somebody has to update Docker too, and that would be him. So you carry the rest of the promise yourself: one Python version that you have tested, no libraries, everything in one folder that can be deleted.', 'Có Docker thì bạn giao một ảnh mang theo Python của riêng nó: <code>docker save</code>, USB, <code>docker load</code>. Được phép thì cách đó tốt hơn. Anh Khoa không cho, và anh có lý do: Docker cũng phải có người cập nhật, mà người đó sẽ là anh. Vậy bạn tự gánh phần còn lại của lời hứa: một bản Python bạn đã thử, không thư viện, mọi thứ nằm trong một thư mục xoá đi là hết.')}</p>
${bay(t('Trap — "it worked, because I was online".', 'Bẫy — "chạy ngon mà", vì lúc đó có mạng.'), t(
    'Fonts, a script from a CDN, a licence check, a time server: programs phone home more often than you think. Test with the network off, in a folder that has never seen your project. It is the first task of Lab 8.',
    'Phông chữ, một script lấy từ CDN, một lần kiểm bản quyền, máy chủ giờ: phần mềm hay gọi về nhà hơn bạn tưởng. Hãy thử lúc đã tắt mạng, trong một thư mục chưa từng thấy dự án của bạn. Đó là việc đầu tiên của Lab 8.'))}
${cl('info', `<p>${t(`How to name releases: ${cs('deploy-vps', 'deploy-1-4-dat-ten-ban-phat-hanh', 'lesson 1.4')} of the VPS course. Signatures instead of a phone call, when many customers get your file: ${cs('devsecops', 'dso-7-3-cosign', 'signing with cosign')}.`, `Đặt tên bản phát hành: ${cs('deploy-vps', 'deploy-1-4-dat-ten-ban-phat-hanh', 'bài 1.4')} của khoá VPS. Dùng chữ ký số thay cho cuộc gọi, khi nhiều khách cùng nhận tệp của bạn: ${cs('devsecops', 'dso-7-3-cosign', 'ký bằng cosign')}.`)}</p>`)}
${cauAnh([
    ['The file comes by email, the code comes by phone.', 'Tệp đi bằng email, mã đi bằng điện thoại.', 'Explaining why you call after sending', 'Khi giải thích vì sao gửi rồi còn gọi'],
    ['Installing does not switch anything on yet.', 'Cài xong là chưa có gì thay đổi đâu ạ.', 'Calming somebody who is about to press Enter', 'Khi trấn an người sắp bấm Enter'],
    ['For which system did you download it?', 'Bạn tải nó cho hệ máy nào?', 'pip finds nothing although the file is there', 'Khi pip báo không có mà tệp nằm ngay đó'],
  ], en)}
${tap(en, t('what is missing on the stick?', 'trong USB còn thiếu gì?'), 15, `<p>${t('A colleague brings a tool to a customer without internet. On his stick: the source code, a <code>requirements.txt</code> with five libraries, and a note "run pip install -r requirements.txt". The page loads its font and a chart library from the web. List everything that will fail, in the order in which it will fail.', 'Một đồng nghiệp mang công cụ tới chỗ khách không có internet. Trong USB: mã nguồn, tệp <code>requirements.txt</code> có năm thư viện, và tờ ghi "chạy pip install -r requirements.txt". Trang web lấy phông chữ và thư viện biểu đồ từ trên mạng. Liệt kê mọi thứ sẽ hỏng, theo đúng thứ tự nó hỏng.')}</p>`,
    t('you have found one failure that shows no error message.', 'bạn tìm ra một chỗ hỏng mà không có thông báo lỗi nào.'),
    `<p>${t('1. pip cannot download. 2. If he had downloaded at home: files for the wrong system or the wrong Python. 3. The page opens, the text looks different: no message. 4. The charts stay empty: no message either, only an empty box, and the customer thinks that there is no data. Number 4 is the expensive one.', '1. pip không tải được. 2. Nếu đã tải sẵn ở nhà: tệp dành cho hệ máy khác hoặc bản Python khác. 3. Trang mở được, chữ trông hơi lạ: không báo gì. 4. Biểu đồ trống trơn: cũng không báo gì, chỉ là một ô trống, và khách tưởng là không có dữ liệu. Số 4 mới là cái đắt.')}</p>`)}
${thuatNgu([
    [t('Checksum', 'Checksum (mã kiểm)'), t('A short number that changes when the file changes', 'Một dãy ngắn, tệp đổi là nó đổi')],
    ['Air-gapped', t('Not connected to the internet, on purpose', 'Cố ý không nối với internet')],
    ['Wheel', t('A Python library, ready to install, often for one kind of machine', 'Thư viện Python đóng sẵn, thường chỉ cho một loại máy')],
  ], en)}
${tomTat([
    t('Follow the imports. Do not zip the folder.', 'Đi theo import. Đừng nén cả thư mục.'),
    t('The file and its code travel on two different roads.', 'Tệp và mã của nó đi bằng hai đường khác nhau.'),
    t('A new version may replace your part, never theirs.', 'Bản mới được thay phần của bạn, không bao giờ thay phần của họ.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-8-3-bi-mat', t('8.3 secrets and access that end with you', '8.3 bí mật và quyền, hết việc là hết'))}.</p>`,
});
