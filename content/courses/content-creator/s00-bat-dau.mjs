/**
 * Content Creator — bài "Bắt đầu tại đây" đứng ĐẦU Mục 0 (21/12/2026, luật mở đầu 6 ý: là gì + lịch sử · khác lân cận ·
 * cần nền gì · học xong làm được gì · hệ thống thật · học kèm khoá nào). Dựng bằng _chung/mo-dau.mjs như các khoá khác.
 * Bài 0.1–0.4 phía sau đi sâu từng ý; bài này là tấm bản đồ để người mới biết mình sắp học gì và vì sao.
 */
import { dungMoDau } from '../_chung/mo-dau.mjs';

const EN = 'Start here — What this course is, and what making video can do for you';
const VI = 'Bắt đầu tại đây — Khoá Content Creator là gì, và làm video giúp gì cho bạn';

const md = {
  en: {
    lead: 'Welcome. If you have ever pressed record, filmed for thirty minutes, then sat at home with a full memory card and no idea where to cut — this course is for you. Before any camera setting, this lesson tells you what "content creator" really means, how this course differs from a film-school class or a phone-editing tips video, what you need to start, what you will be able to make by the end, and how the 28 parts fit together.',
    picture: { body: '<p>Think of a <strong>street-food stall that opens at the same corner every evening</strong>. It does not need to be famous. People come back because they know when it opens, what it serves, and that it will taste the same next week. Being a creator works the same way: you show up <em>regularly</em>, for a <em>specific group</em> of people, with something they find useful or enjoyable.</p><p>Video is the dish; the course teaches the kitchen — planning the menu (ideas and scripts), cooking (filming), plating (editing) and running the stall (publishing and growing a channel).</p>' },
    oneLine: 'a content creator is someone who regularly makes content for a specific audience; this course teaches the full production process — plan, film, edit, publish, grow — with the phone and free software you already have.',
    what: '<p>Online video as most people know it began when <strong>YouTube launched in 2005</strong> (Google bought it in 2006). Smartphones with good cameras, then vertical short video (TikTok, and later YouTube Shorts and Instagram Reels from 2020–2021), made it possible for one person to film, edit and publish from a pocket. Lesson 0.1 walks through that timeline and where Vietnamese audiences watch today.</p><p>The course itself follows the order professionals work in: <strong>pre-production</strong> (platform, ideas, script, shot list), <strong>production</strong> (how a camera works, settings, framing, light, sound), <strong>post-production</strong> (data, CapCut, DaVinci Resolve, cutting, colour, audio, subtitles, effects), <strong>formats</strong> (short video, vlog, lectures, bilingual video) and <strong>growth</strong> (export, thumbnails and titles, analytics, earning) — ending with a 30-day project that launches a real channel.</p>',
    neighbors: [
      { k: 'Film school / cinematography class', v: 'Teaches cinema with crews and expensive gear. This course is for <em>one person</em> with a phone or a pocket camera, filming alone and publishing online.' },
      { k: 'Editing-app tutorials', v: 'Show buttons in one app. Here editing is only one of five stages; most beginner videos fail earlier — no plan, no shot list, bad sound.' },
      { k: 'Marketing / social media courses', v: 'Focus on ads and posting schedules. This course makes the video itself good first, then covers titles, thumbnails and numbers.' },
    ],
    realWorld: [
      { name: 'YouTube Partner Program', v: 'The official way creators earn from ads and memberships on YouTube; Chapter 26 explains what its requirements mean for a new channel.', src: 'https://support.google.com/youtube/answer/72851' },
      { name: 'DaVinci Resolve', v: 'Blackmagic Design’s editor and colour tool, with a free version that runs on Mac, Windows and Linux — the professional editor of this course.', src: 'https://www.blackmagicdesign.com/products/davinciresolve' },
      { name: 'CapCut', v: 'A free editor on phone, tablet and desktop, used for the fast-editing chapter.', src: 'https://www.capcut.com/' },
      { name: 'This website', v: 'The lecture videos on cuongthai.com are made with the same workflow — script first, then visuals, voice, edit and publish. Chapter 22 (lectures and screen recording) is drawn from it.' },
    ],
    outcomes: [
      'Choose a platform and a niche, and plan ideas and a posting schedule you can keep.',
      'Write a hook and a script that is easy to say, and turn it into a shot list so you film scene by scene instead of in one long take.',
      'Set up a phone or pocket camera correctly (resolution, frame rate, shutter, ISO, white balance) and record clean sound.',
      'Edit quickly in CapCut and professionally in DaVinci Resolve: cutting rhythm, colour, audio levels, subtitles and effects.',
      'Make short vertical videos, vlogs, lecture videos and bilingual videos; export them correctly for each platform.',
      'Read your analytics to decide what to improve next — and publish two real videos in the final 30-day project.',
    ],
    prereq: [
      { href: '/courses/content-creator/learn?lessonSlug=cr-00-2-do-nghe-cua-ban', title: 'No prior course needed — just a phone that records video', why: 'Lesson 0.2 shows what each device you own is good for, and what (if anything) is worth buying first.' },
    ],
    jobs: '<p>Video is now a working skill, not only a hobby: content creator, video editor, social-media or content staff at a company, and — for developers — a portfolio channel or course that shows how you think. Lesson 0.1 covers what video can do for a developer’s personal brand.</p>',
    studyPlan: [
      'Do Section 0 first (0.1–0.4): it gives the timeline, your gear, the 10-step workflow and the 28-part roadmap.',
      'Every chapter has slides, a bilingual lesson, a practice task with your own device, selected videos and a quiz — do the practice, not just the reading.',
      'Make one short video per chapter, even a rough one. Making beats watching.',
      'Pick your final-project idea early and let each chapter improve it.',
    ],
    related: [
      { href: '/courses/ux-ui-for-developers', title: 'UX/UI for Developers', why: 'Alongside: layout, colour and typography — the same eye you use for thumbnails and on-screen text.' },
      { href: '/courses/seo-analytics', title: 'SEO & Analytics', why: 'After: titles, search and reading numbers, from the web side.' },
      { href: '/courses/ai-coding', title: 'AI for coding', why: 'Alongside: using AI tools responsibly — useful for scripts and subtitles too.' },
    ],
    projects: [
      'A 30-day channel launch: two published videos, scored against the course’s 8-criterion rubric.',
      'A short vertical series (5 videos) teaching one skill you already have.',
      'A vlog of one day, filmed alone with a shot list.',
      'A screen-recorded lecture explaining a programming concept, with subtitles.',
      'A bilingual Vietnamese–English video with clean subtitles in both languages.',
    ],
    terms: [
      { k: 'Pre-production', v: 'Everything before filming: idea, script, shot list, storyboard.' },
      { k: 'Shot list', v: 'The list of shots to film, so you film scene by scene.' },
      { k: 'Post-production', v: 'Everything after filming: organising data, editing, colour, sound, subtitles, export.' },
      { k: 'Hook', v: 'The first seconds that make a viewer stay.' },
      { k: 'Niche', v: 'The specific topic and audience a channel serves.' },
    ],
    summary: [
      'A creator shows up regularly for a specific audience; the course teaches the whole kitchen, not just editing.',
      'Five stages: pre-production, production, post-production, formats, growth — then a 30-day real channel launch.',
      'You only need a phone and free software; Section 0 (0.1–0.4) is the map — start there.',
    ],
    next: '0.0 — Section 0 in 14 slides, then 0.1 — what a creator is, and 20 years of online video.',
  },
  vi: {
    lead: 'Chào bạn. Nếu bạn từng bấm quay một lèo ba mươi phút rồi về nhà với thẻ nhớ đầy mà không biết cắt từ đâu — khoá này dành cho bạn. Trước mọi cài đặt máy quay, bài này cho bạn biết "content creator" thật ra nghĩa là gì, khoá này khác một lớp điện ảnh hay một video mẹo dựng trên điện thoại ra sao, cần gì để bắt đầu, học xong làm được gì, và 28 phần của khoá ghép với nhau thế nào.',
    picture: { body: '<p>Hãy nghĩ tới <strong>một quán ăn vỉa hè mở đúng góc phố mỗi tối</strong>. Quán không cần nổi tiếng. Khách quay lại vì biết mấy giờ quán mở, bán món gì, và tuần sau vẫn ngon như vậy. Làm creator cũng thế: bạn xuất hiện <em>đều đặn</em>, cho <em>một nhóm người cụ thể</em>, với thứ họ thấy có ích hoặc thấy thích.</p><p>Video là món ăn; khoá học dạy cả căn bếp — lên thực đơn (ý tưởng, kịch bản), nấu (quay), bày đĩa (dựng) và vận hành quán (đăng tải, phát triển kênh).</p>' },
    oneLine: 'content creator là người làm nội dung đều đặn cho một nhóm khán giả cụ thể; khoá này dạy trọn quy trình sản xuất — lên kế hoạch, quay, dựng, đăng, phát triển — bằng chiếc điện thoại và phần mềm miễn phí bạn đã có.',
    what: '<p>Video trực tuyến như phần lớn mọi người biết bắt đầu khi <strong>YouTube ra đời năm 2005</strong> (Google mua lại năm 2006). Điện thoại quay đẹp, rồi video ngắn dọc (TikTok, sau đó YouTube Shorts và Instagram Reels khoảng 2020–2021) giúp một người tự quay, tự dựng, tự đăng ngay từ túi áo. Bài 0.1 đi qua dòng thời gian đó và nơi người Việt đang xem hôm nay.</p><p>Khoá đi đúng thứ tự người làm nghề: <strong>tiền kỳ</strong> (nền tảng, ý tưởng, kịch bản, shot list), <strong>quay</strong> (máy quay hoạt động thế nào, cài đặt, bố cục, ánh sáng, âm thanh), <strong>hậu kỳ</strong> (dữ liệu, CapCut, DaVinci Resolve, cắt dựng, màu, âm thanh, phụ đề, hiệu ứng), <strong>theo định dạng</strong> (video ngắn, vlog, bài giảng, song ngữ) và <strong>phát triển kênh</strong> (xuất tệp, thumbnail và tiêu đề, số liệu, kiếm tiền) — khép lại bằng dự án 30 ngày ra mắt một kênh thật.</p>',
    neighbors: [
      { k: 'Trường/lớp điện ảnh', v: 'Dạy làm phim có ê-kíp và thiết bị đắt tiền. Khoá này dành cho <em>một người</em> với điện thoại hoặc máy quay bỏ túi, tự quay và đăng lên mạng.' },
      { k: 'Video hướng dẫn phần mềm dựng', v: 'Chỉ cách bấm nút trong một ứng dụng. Ở đây dựng chỉ là một trong năm giai đoạn; phần lớn video của người mới hỏng từ sớm hơn — không kế hoạch, không shot list, tiếng xấu.' },
      { k: 'Khoá marketing / mạng xã hội', v: 'Tập trung vào quảng cáo và lịch đăng. Khoá này làm cho bản thân video tốt trước, rồi mới tới tiêu đề, thumbnail và số liệu.' },
    ],
    realWorld: [
      { name: 'Chương trình Đối tác YouTube', v: 'Cách chính thức để creator kiếm tiền từ quảng cáo và hội viên trên YouTube; Chương 26 giải thích điều kiện của nó có ý nghĩa gì với kênh mới.', src: 'https://support.google.com/youtube/answer/72851' },
      { name: 'DaVinci Resolve', v: 'Phần mềm dựng và chỉnh màu của Blackmagic Design, có bản miễn phí chạy trên Mac, Windows và Linux — trình dựng chuyên nghiệp của khoá.', src: 'https://www.blackmagicdesign.com/products/davinciresolve' },
      { name: 'CapCut', v: 'Trình dựng miễn phí trên điện thoại, máy tính bảng và máy tính, dùng cho chương dựng nhanh.', src: 'https://www.capcut.com/' },
      { name: 'Chính trang web này', v: 'Các video bài giảng trên cuongthai.com được làm theo đúng quy trình đó — kịch bản trước, rồi hình, giọng, dựng và đăng. Chương 22 (bài giảng và quay màn hình) rút ra từ đây.' },
    ],
    outcomes: [
      'Chọn nền tảng và ngách, lên ý tưởng và lịch đăng mà bạn giữ được.',
      'Viết hook và kịch bản dễ nói, biến nó thành shot list để quay theo cảnh thay vì quay một lèo.',
      'Cài đúng điện thoại hoặc máy quay bỏ túi (độ phân giải, khung hình/giây, màn trập, ISO, cân bằng trắng) và thu tiếng sạch.',
      'Dựng nhanh bằng CapCut và chuyên nghiệp bằng DaVinci Resolve: nhịp cắt, màu, mức âm thanh, phụ đề và hiệu ứng.',
      'Làm video ngắn dọc, vlog, video bài giảng và video song ngữ; xuất đúng chuẩn từng nền tảng.',
      'Đọc số liệu để biết sửa gì tiếp — và đăng hai video thật trong dự án cuối khoá 30 ngày.',
    ],
    prereq: [
      { href: '/courses/content-creator/learn?lessonSlug=cr-00-2-do-nghe-cua-ban', title: 'Không cần học khoá nào trước — chỉ cần một chiếc điện thoại quay được video', why: 'Bài 0.2 chỉ ra mỗi thiết bị bạn đang có hợp với việc gì, và nếu mua thì nên mua gì trước.' },
    ],
    jobs: '<p>Làm video giờ là một kỹ năng đi làm, không chỉ là sở thích: content creator, biên tập video, nhân viên nội dung/mạng xã hội ở công ty, và — với lập trình viên — một kênh hoặc khoá học làm hồ sơ năng lực, cho thấy cách bạn tư duy. Bài 0.1 nói rõ video làm được gì cho thương hiệu cá nhân của một lập trình viên.</p>',
    studyPlan: [
      'Học Mục 0 trước (0.1–0.4): dòng thời gian, đồ nghề của bạn, quy trình 10 bước và lộ trình 28 phần.',
      'Mỗi chương có slide, bài giảng song ngữ, bài thực hành bằng chính thiết bị của bạn, video chọn lọc và bài kiểm tra — hãy làm phần thực hành, đừng chỉ đọc.',
      'Mỗi chương làm một video ngắn, dù còn thô. Làm luôn hơn xem.',
      'Chọn sớm đề tài dự án cuối khoá và để mỗi chương nâng nó lên một chút.',
    ],
    related: [
      { href: '/courses/ux-ui-for-developers', title: 'UX/UI cho lập trình viên', why: 'Học kèm: bố cục, màu sắc, chữ — cùng con mắt bạn dùng cho thumbnail và chữ trên màn hình.' },
      { href: '/courses/seo-analytics', title: 'SEO & Analytics', why: 'Học sau: tiêu đề, tìm kiếm và đọc số liệu, nhìn từ phía web.' },
      { href: '/courses/ai-coding', title: 'AI cho lập trình', why: 'Học kèm: dùng công cụ AI có trách nhiệm — có ích cả cho kịch bản và phụ đề.' },
    ],
    projects: [
      'Ra mắt kênh trong 30 ngày: hai video đã đăng, tự chấm theo rubric 8 tiêu chí của khoá.',
      'Một loạt video ngắn dọc (5 video) dạy một kỹ năng bạn đang có.',
      'Một vlog một ngày, tự quay một mình theo shot list.',
      'Một bài giảng quay màn hình giải thích một khái niệm lập trình, có phụ đề.',
      'Một video song ngữ Việt–Anh với phụ đề sạch ở cả hai thứ tiếng.',
    ],
    terms: [
      { k: 'Tiền kỳ', v: 'Mọi việc trước khi quay: ý tưởng, kịch bản, shot list, storyboard.' },
      { k: 'Shot list', v: 'Danh sách các cảnh cần quay, để quay theo từng cảnh.' },
      { k: 'Hậu kỳ', v: 'Mọi việc sau khi quay: sắp xếp dữ liệu, dựng, màu, âm thanh, phụ đề, xuất tệp.' },
      { k: 'Hook', v: 'Vài giây đầu khiến người xem ở lại.' },
      { k: 'Ngách (niche)', v: 'Chủ đề và nhóm khán giả cụ thể mà một kênh phục vụ.' },
    ],
    summary: [
      'Creator là người xuất hiện đều đặn cho một nhóm khán giả cụ thể; khoá dạy cả căn bếp chứ không chỉ phần dựng.',
      'Năm giai đoạn: tiền kỳ, quay, hậu kỳ, định dạng, phát triển kênh — rồi 30 ngày ra mắt kênh thật.',
      'Chỉ cần điện thoại và phần mềm miễn phí; Mục 0 (0.1–0.4) là tấm bản đồ — bắt đầu từ đó.',
    ],
    next: '0.0 — Mục 0 trong 14 slide, rồi 0.1 — Creator là gì, và 20 năm video trực tuyến.',
  },
};

export default {
  title: `${EN}|||${VI}`,
  slug: 'cr-00-bat-dau-tai-day',
  type: 'LESSON',
  isFreePreview: true,
  description: 'Bài mở cửa: creator là gì (hình ảnh quán ăn mở đều mỗi tối), khoá khác lớp điện ảnh/video mẹo dựng thế nào, cần gì để bắt đầu, học xong làm được gì, năm giai đoạn của 28 phần và cách học.',
  content: dungMoDau(md, EN, VI, null),
};
