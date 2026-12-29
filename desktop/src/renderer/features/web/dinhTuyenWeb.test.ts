import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { TUYEN_WEB, khopTuyenWeb, thuocCayWeb } from './dinhTuyenWeb';

/** Mọi `page.tsx` dưới một thư mục của `frontend/src/app`, đổi thành mẫu `:ten`. */
function mauTuCayWeb(goc: string): string[] {
  const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../frontend/src/app');
  const ra: string[] = [];
  const di = (thuMuc: string): void => {
    for (const m of fs.readdirSync(thuMuc, { withFileTypes: true })) {
      const p = path.join(thuMuc, m.name);
      if (m.isDirectory()) di(p);
      else if (m.name === 'page.tsx') {
        const tuongDoi = path.relative(app, path.dirname(p)).split(path.sep);
        ra.push(`/${tuongDoi.map((d) => d.replace(/^\[(.+)\]$/, ':$1')).join('/')}`);
      }
    }
  };
  di(path.join(app, goc.replace(/^\//, '')));
  return ra.sort();
}

describe('khopTuyenWeb', () => {
  it('khớp đường dẫn tĩnh', () => {
    expect(khopTuyenWeb('/language')?.tuyen.mau).toBe('/language');
    expect(khopTuyenWeb('/roadmap')?.tuyen.mau).toBe('/roadmap');
    expect(khopTuyenWeb('/interview')?.tuyen.mau).toBe('/interview');
  });

  it('rút được tham số động', () => {
    expect(khopTuyenWeb('/language/ja')?.thamSo).toEqual({ code: 'ja' });
    expect(khopTuyenWeb('/roadmap/frontend')?.thamSo).toEqual({ slug: 'frontend' });
    const s = khopTuyenWeb('/language/zh/hanzi');
    expect(s?.tuyen.mau).toBe('/language/:code/hanzi');
    expect(khopTuyenWeb('/language/zh/viet-chu')?.tuyen.mau).toBe('/language/:code/viet-chu');
    expect(s?.thamSo).toEqual({ code: 'zh' });
  });

  /**
   * Chốt quan trọng nhất của tệp này. `/language/notebook` cùng hình dạng với
   * `/language/:code`; nhận nhầm là trang sổ tay gọi API với `code=notebook`
   * rồi hiện "không tìm thấy ngôn ngữ" — hỏng câm, không lỗi nào để thấy.
   */
  it('TĨNH thắng ĐỘNG: /language/notebook không bị đọc thành mã ngôn ngữ', () => {
    const k = khopTuyenWeb('/language/notebook');
    expect(k?.tuyen.mau).toBe('/language/notebook');
    expect(k?.thamSo).toEqual({});
  });

  it('cùng lý do: các trang con có tên cố định thắng /language/:code', () => {
    // `/language/:code` dài 2 đoạn, `/language/:code/vocab` dài 3 — nhưng nếu
    // ai đó thêm `/language/:code/:muc` thì thứ tự mảng là thứ giữ đúng.
    expect(khopTuyenWeb('/language/ja/vocab')?.tuyen.mau).toBe('/language/:code/vocab');
    expect(khopTuyenWeb('/language/ja/dekiru')?.tuyen.mau).toBe('/language/:code/dekiru');
    expect(khopTuyenWeb('/language/en/ielts')?.tuyen.mau).toBe('/language/:code/ielts');
  });

  it('mục IELTS riêng: /ielts… mở đúng trang web IELTS với code = en', () => {
    expect(khopTuyenWeb('/ielts')?.thamSo).toEqual({ code: 'en' });
    expect(khopTuyenWeb('/ielts/phong-thi')?.tuyen.mau).toBe('/ielts/phong-thi');
    expect(khopTuyenWeb('/ielts/luyen-them')?.thamSo).toEqual({ code: 'en' });
    expect(khopTuyenWeb('/language/en/ielts/phong-thi')?.tuyen.mau).toBe('/language/:code/ielts/phong-thi');
    expect(thuocCayWeb('/ielts/phong-thi')).toBe(true);
    // Đợt 1 nâng cấp (07/10/2026): phòng thi máy tính, flashcard, sổ lỗi. 12/11/2026: + khoá Tập 2 (/tap-2). 18/11/2026: + Tập 3, Tập 4.
    for (const t of ['thi-may', 'the-tu', 'so-loi', 'tap-2', 'tap-3', 'tap-4', 'tap-5']) {
      expect(khopTuyenWeb(`/ielts/${t}`)?.thamSo).toEqual({ code: 'en' });
      expect(khopTuyenWeb(`/language/en/ielts/${t}`)?.tuyen.mau).toBe(`/language/:code/ielts/${t}`);
      expect(thuocCayWeb(`/ielts/${t}`)).toBe(true);
    }
  });

  /*
   * Cây Phỏng vấn có hai đường TĨNH hai đoạn (`drill`, `history`) và hai đường
   * ĐỘNG ba đoạn (`session/:id`, `report/:id`). Chúng không tranh nhau vì
   * `khopTuyenWeb` đòi bằng SỐ ĐOẠN — nhưng đó là thứ dễ vô tình phá khi ai đó
   * thêm `/interview/:x`, nên chốt lại ở đây.
   */
  it('Phỏng vấn: tĩnh 2 đoạn và động 3 đoạn không lẫn nhau', () => {
    expect(khopTuyenWeb('/interview/drill')?.tuyen.mau).toBe('/interview/drill');
    expect(khopTuyenWeb('/interview/drill')?.thamSo).toEqual({});
    expect(khopTuyenWeb('/interview/history')?.tuyen.mau).toBe('/interview/history');

    const s = khopTuyenWeb('/interview/session/42');
    expect(s?.tuyen.mau).toBe('/interview/session/:id');
    expect(s?.thamSo).toEqual({ id: '42' });

    const r = khopTuyenWeb('/interview/report/42');
    expect(r?.tuyen.mau).toBe('/interview/report/:id');
    expect(r?.thamSo).toEqual({ id: '42' });
  });

  it('CV Builder: tám màn tĩnh và một màn động', () => {
    expect(khopTuyenWeb('/cv')?.tuyen.mau).toBe('/cv');
    for (const m of ['import', 'intake', 'profile', 'recruiter-view', 'review', 'target', 'xem']) {
      expect(khopTuyenWeb(`/cv/${m}`)?.tuyen.mau, `/cv/${m}`).toBe(`/cv/${m}`);
      expect(khopTuyenWeb(`/cv/${m}`)?.thamSo).toEqual({});
    }
    const b = khopTuyenWeb('/cv/builder/7');
    expect(b?.tuyen.mau).toBe('/cv/builder/:id');
    expect(b?.thamSo).toEqual({ id: '7' });
  });

  /*
   * ⚠️ BỐN chỗ TĨNH ĐỤNG ĐỘNG của đợt 22/08 — nhiều hơn mọi cây trước cộng lại.
   * Mỗi cặp có CÙNG số đoạn, nên `khopTuyenWeb` chỉ phân biệt được nhờ THỨ TỰ
   * MẢNG. Đảo thứ tự thì trang tĩnh bị đọc thành tham số động: trang mở ra,
   * gọi API với `slug="search"`, rồi hiện "không tìm thấy" — hỏng CÂM, không
   * lỗi nào để thấy. Đúng bài học `/language/notebook`.
   */
  it('TĨNH thắng ĐỘNG ở cả bốn chỗ mới', () => {
    const cap: [string, string, string][] = [
      ['/projects/search', '/projects/search', '/projects/:slug'],
      ['/finance/debts/calendar', '/finance/debts/calendar', '/finance/debts/:id'],
    ];
    for (const [duong, mauDung, mauSai] of cap) {
      const k = khopTuyenWeb(duong);
      expect(k?.tuyen.mau, `${duong} bị đọc thành ${mauSai}`).toBe(mauDung);
      expect(k?.thamSo, `${duong} không được sinh tham số nào`).toEqual({});
    }
    /*
     * `/games/love-me` bị BỎ HẲN (xem chú thích trong `dinhTuyenWeb.ts`). Nó
     * KHÔNG được lặng lẽ rơi vào `/games/:slug` — làm thế thì trang chi tiết
     * mở ra với `slug="love-me"`, gọi API, rồi báo "không có game này". Chốt
     * lại ở đây để ai đó thêm lại thì phải thêm CÓ Ý THỨC.
     */
    /* Cả cây `/games` và `/repos` đã bị gỡ vì là SERVER COMPONENT — xem chú
       thích trong `dinhTuyenWeb.ts`. Chốt lại để ai đó thêm lại thì phải thêm
       CÓ Ý THỨC, sau khi đã viết lại chúng thành client component. */
    for (const d of ['/games', '/games/leaderboard', '/games/love-me', '/games/co-vua',
                     '/repos', '/repos/12', '/repos/tag/react']) {
      expect(khopTuyenWeb(d), `${d} là server component, phải KHÔNG có tuyến`).toBeNull();
    }
    /* `/projects/:slug` ĐÃ đưa lại (04/10/2026): nạp thẳng phần client
       `ProjectPageClient`, không qua vỏ server `page.tsx`. */
    expect(khopTuyenWeb('/projects/mot-du-an')?.thamSo).toEqual({ slug: 'mot-du-an' });
    // `/exp-hub/:slug` cũng đưa lại cùng ngày — nạp `ChiTietSnippetClient`.
    expect(khopTuyenWeb('/exp-hub/abc')?.thamSo).toEqual({ slug: 'abc' });

    // Và bản ĐỘNG vẫn phải khớp bình thường với giá trị thật.
    expect(khopTuyenWeb('/finance/debts/12')?.thamSo).toEqual({ id: '12' });
  });

  it('mười cây mới: gốc và một đường con tiêu biểu đều khớp', () => {
    const goc = ['/maker-lab', '/creator', '/projects', '/exp-hub',
                 '/finance', '/forum', '/saved', '/profile'];
    for (const g of goc) expect(khopTuyenWeb(g)?.tuyen.mau, g).toBe(g);
    expect(khopTuyenWeb('/creator/projects/7')?.thamSo).toEqual({ id: '7' });
    expect(khopTuyenWeb('/creator/quay-khoa-hoc')?.tuyen.mau).toBe('/creator/quay-khoa-hoc');
    expect(khopTuyenWeb('/creator/y-tuong-ai')?.tuyen.mau).toBe('/creator/y-tuong-ai');
    expect(khopTuyenWeb('/profile/9/v2')?.thamSo).toEqual({ id: '9' });
    expect(khopTuyenWeb('/finance/wallets/3')?.thamSo).toEqual({ id: '3' });
  });

  /*
   * CT Work (23/09/2026). Ba đường TĨNH cùng hình dạng với đường ĐỘNG:
   * `/work/developer` ~ `/work/:ws`, `/work/invite/:token` và
   * `/work/share/:token` ~ `/work/:ws/:key`, cộng `/work/:ws/settings` ~
   * `/work/:ws/:key`. Đảo thứ tự là "developer" thành slug không gian, "invite"
   * thành slug và mã mời thành mã dự án — trang mở ra, gọi API sai, hiện
   * "not found". Hỏng CÂM.
   */
  it('CT Work: tĩnh thắng động ở cả bốn chỗ', () => {
    const cap: [string, string, Record<string, string>][] = [
      ['/work', '/work', {}],
      ['/work/developer', '/work/developer', {}],
      ['/work/security', '/work/security', {}],
      ['/work/connections', '/work/connections', {}],
      ['/work/search', '/work/search', {}],
      ['/work/invite/abc123', '/work/invite/:token', { token: 'abc123' }],
      ['/work/share/tok-9', '/work/share/:token', { token: 'tok-9' }],
      ['/work/acme/settings', '/work/:ws/settings', { ws: 'acme' }],
      ['/work/acme/feed', '/work/:ws/feed', { ws: 'acme' }], // 21/10/2026: "feed" không bao giờ là mã dự án (mã VIẾT HOA)
    ];
    for (const [duong, mau, thamSo] of cap) {
      const k = khopTuyenWeb(duong);
      expect(k?.tuyen.mau, duong).toBe(mau);
      expect(k?.thamSo, duong).toEqual(thamSo);
    }
  });

  it('CT Work: rút đủ ws · key · num · cycleId', () => {
    expect(khopTuyenWeb('/work/acme')?.thamSo).toEqual({ ws: 'acme' });
    const d = khopTuyenWeb('/work/acme/WEB');
    expect(d?.tuyen.mau).toBe('/work/:ws/:key');
    expect(d?.thamSo).toEqual({ ws: 'acme', key: 'WEB' });

    for (const v of ['board', 'backlog', 'list', 'timeline', 'releases', 'reports',
                     'dashboards', 'tests', 'settings', 'spec', 'chat', 'feed']) {
      const k = khopTuyenWeb(`/work/acme/WEB/${v}`);
      expect(k?.tuyen.mau, v).toBe(`/work/:ws/:key/${v}`);
      expect(k?.thamSo, v).toEqual({ ws: 'acme', key: 'WEB' });
    }

    expect(khopTuyenWeb('/work/acme/WEB/portal')?.tuyen.mau).toBe('/work/:ws/:key/portal');
    expect(khopTuyenWeb('/work/acme/WEB/portal/uat/5')?.thamSo).toEqual({ ws: 'acme', key: 'WEB', aid: '5' });
    // Đợt S3b.
    expect(khopTuyenWeb('/work/acme/WEB/meetings/3')?.thamSo).toEqual({ ws: 'acme', key: 'WEB', num: '3' });
    expect(khopTuyenWeb('/work/acme/WEB/changes/7')?.tuyen.mau).toBe('/work/:ws/:key/changes/:num');
    expect(khopTuyenWeb('/work/acme/WEB/raid')?.tuyen.mau).toBe('/work/:ws/:key/raid');
    // Đợt S4.
    expect(khopTuyenWeb('/work/acme/WEB/finance')?.tuyen.mau).toBe('/work/:ws/:key/finance');
    expect(khopTuyenWeb('/work/acme/WEB/present')?.thamSo).toEqual({ ws: 'acme', key: 'WEB' });
    const dd = khopTuyenWeb('/work/acme/WEB/docs/12');
    expect(dd?.tuyen.mau).toBe('/work/:ws/:key/docs/:num');
    expect(dd?.thamSo).toEqual({ ws: 'acme', key: 'WEB', num: '12' });
    expect(khopTuyenWeb('/work/acme/WEB/docs')?.tuyen.mau).toBe('/work/:ws/:key/docs');

    const i = khopTuyenWeb('/work/acme/WEB/issue/42');
    expect(i?.tuyen.mau).toBe('/work/:ws/:key/issue/:num');
    expect(i?.thamSo).toEqual({ ws: 'acme', key: 'WEB', num: '42' });

    const t = khopTuyenWeb('/work/acme/WEB/tests/7');
    expect(t?.tuyen.mau).toBe('/work/:ws/:key/tests/:num');
    expect(t?.thamSo).toEqual({ ws: 'acme', key: 'WEB', num: '7' });

    const c = khopTuyenWeb('/work/acme/WEB/tests/cycles/3');
    expect(c?.tuyen.mau).toBe('/work/:ws/:key/tests/cycles/:cycleId');
    expect(c?.thamSo).toEqual({ ws: 'acme', key: 'WEB', cycleId: '3' });

    // Không có trang cho màn con lạ — không được rơi bừa vào màn nào.
    expect(khopTuyenWeb('/work/acme/WEB/khong-co')).toBeNull();
  });

  /* Cây CT Work đang lớn nhanh (nhiều phiên cùng thêm trang). Trang mới trên
     web mà quên thêm vào bảng thì trong app bấm vào là "Không tìm thấy" — nên
     đối chiếu THẲNG với thư mục, không với một con số chép tay. */
  it('Code Lab: mọi page.tsx đều có tuyến; tĩnh thắng động ở hai chỗ', () => {
    const tuThuMuc = mauTuCayWeb('/code-lab');
    const trongBang = TUYEN_WEB.map((t) => t.mau).filter((m) => m === '/code-lab' || m.startsWith('/code-lab/')).sort();
    expect(trongBang).toEqual(tuThuMuc);
    expect(khopTuyenWeb('/code-lab/search')?.tuyen.mau).toBe('/code-lab/search');
    expect(khopTuyenWeb('/code-lab/phong-lab')?.tuyen.mau).toBe('/code-lab/phong-lab');
    expect(khopTuyenWeb('/code-lab/phong-van')?.tuyen.mau).toBe('/code-lab/phong-van');
    expect(khopTuyenWeb('/code-lab/phong-lab/5')?.thamSo).toEqual({ id: '5' });
    const b = khopTuyenWeb('/code-lab/lab211/p0071');
    expect(b?.tuyen.mau).toBe('/code-lab/:trackSlug/:exerciseSlug');
    expect(b?.thamSo).toEqual({ trackSlug: 'lab211', exerciseSlug: 'p0071' });
    expect(thuocCayWeb('/code-lab/lab211')).toBe(true);
    expect(thuocCayWeb('/code-labs')).toBe(false);
  });

  /* CT Language (29/11/2026): web dẫn vào `/language/en/ielts/thi-may/noi` ở 9 chỗ mà bảng thiếu tuyến ⇒ app hiện
     "Không tìm thấy". Đối chiếu THẲNG với thư mục như Code Lab / CT Work: trang language mới mà quên thêm là đỏ ngay. */
  it('CT Language: mọi page.tsx dưới frontend/src/app/language đều có tuyến, và ngược lại', () => {
    const tuThuMuc = mauTuCayWeb('/language');
    expect(tuThuMuc.length, 'không đọc được cây /language — bộ kiểm hỏng').toBeGreaterThan(40);
    const trongBang = TUYEN_WEB.map((t) => t.mau).filter((m) => m === '/language' || m.startsWith('/language/')).sort();
    expect(trongBang).toEqual(tuThuMuc);
    // Cây `/ielts` (mục IELTS trên thanh bên) phải phủ đúng các trang dưới `/language/:code/ielts`.
    const ielts = tuThuMuc.filter((m) => m.startsWith('/language/:code/ielts')).map((m) => m.replace('/language/:code', ''));
    const biDanh = TUYEN_WEB.map((t) => t.mau).filter((m) => m === '/ielts' || m.startsWith('/ielts/'));
    for (const m of ielts) expect(biDanh, `thiếu bí danh ${m}`).toContain(m);
    // Tĩnh thắng động: trang chủ app không bị đọc thành mã ngôn ngữ "app".
    expect(khopTuyenWeb('/language/app')?.tuyen.mau).toBe('/language/app');
    expect(khopTuyenWeb('/language/app/pro')?.tuyen.mau).toBe('/language/app/pro');
    const noi = khopTuyenWeb('/language/en/ielts/thi-may/noi');
    expect(noi?.tuyen.mau).toBe('/language/:code/ielts/thi-may/noi');
    expect(noi?.thamSo).toEqual({ code: 'en' });
    expect(khopTuyenWeb('/ielts/thi-may/noi')?.thamSo).toEqual({ code: 'en' });
    // Thi thử: mã đề đi vào tham số `id`, danh sách không bị đọc thành một đề.
    expect(khopTuyenWeb('/language/ja/de-thi')?.tuyen.mau).toBe('/language/:code/de-thi');
    const de = khopTuyenWeb('/language/zh/de-thi/hsk1-de-1');
    expect(de?.tuyen.mau).toBe('/language/:code/de-thi/:id');
    expect(de?.thamSo).toEqual({ code: 'zh', id: 'hsk1-de-1' });
  });

  it('CT Work: mọi page.tsx dưới frontend/src/app/work đều có tuyến, và ngược lại', () => {
    const tuThuMuc = mauTuCayWeb('/work');
    expect(tuThuMuc.length, 'không đọc được cây /work — bộ kiểm hỏng').toBeGreaterThan(10);
    const trongBang = TUYEN_WEB.map((t) => t.mau).filter((m) => m === '/work' || m.startsWith('/work/')).sort();
    expect(trongBang).toEqual(tuThuMuc);
  });

  it('không khớp thì trả null, không đoán bừa', () => {
    expect(khopTuyenWeb('/language/ja/khong-co-trang-nay')).toBeNull();
    expect(khopTuyenWeb('/chat')).toBeNull();
    expect(khopTuyenWeb('/')).toBeNull();
  });

  it('giải mã đoạn có ký tự đặc biệt', () => {
    expect(khopTuyenWeb('/roadmap/c%2B%2B')?.thamSo).toEqual({ slug: 'c++' });
  });

  it('mọi mẫu trong bảng đều tự khớp lại chính nó', () => {
    for (const t of TUYEN_WEB) {
      const mau = t.mau.replace(/:([a-z]+)/g, 'x');
      const k = khopTuyenWeb(mau);
      expect(k, `không khớp lại: ${t.mau}`).not.toBeNull();
    }
  });

  it('không có mẫu nào trùng nhau', () => {
    const thay = new Set<string>();
    for (const t of TUYEN_WEB) {
      expect(thay.has(t.mau), `mẫu trùng: ${t.mau}`).toBe(false);
      thay.add(t.mau);
    }
    /* Con số CỐ Ý viết cứng: nó là dây bẫy, buộc người thêm tuyến phải mở tệp
       này ra và nhìn lại danh sách. 65 → 73 ngày 07/09/2026 khi cây
       `/tech-trends` (8 tuyến) được dùng lại từ web. 73 → 75 ngày 15/09/2026:
       hai trang tư vấn của Học viện (`/academy/tu-van-nganh`,
       `/academy/so-do-mon-hoc`) — app trước đó không có chúng. 75 → 94 ngày
       23/09/2026: cây CT Work (`/work`, 19 trang). 24/09: `/work/search` ⇒ 95. */
    // 28/09/2026: +2 khoá học kiểu sách (/language/:code/ielts, /language/:code/dekiru).
    // 02/10/2026: +2 Huấn luyện học kỳ (/hoc-tap, /hoc-tap/mon/:id).
    // 03/10/2026: +5 IELTS — Phòng thi & Kho luyện dưới /language/:code/ielts, và
    // mục riêng /ielts, /ielts/phong-thi, /ielts/luyen-them (code cố định 'en').
    // 04/10/2026: +4 CT Work lớp studio S1 (teams, teams/:teamId, stages, approvals).
    // 04/10/2026: +6 Code Lab (cả cây web thay màn native).
    // 04/10/2026: +2 CT Work Đợt S2a — tài liệu dự án (docs, docs/:num).
    // 04/10/2026: +2 Content Creator AI (/creator/quay-khoa-hoc, /creator/y-tuong-ai).
    // 04/10/2026: +2 CT Work Đợt S3a (/work/:ws/portfolio, /work/:ws/workload).
    // 04/10/2026: +2 CT Work Đợt S2b — cổng khách (/work/:ws/:key/portal, /work/:ws/:key/portal/uat/:aid).
    // 04/10/2026: +1 chi tiết dự án (/projects/:slug → ProjectPageClient).
    // 04/10/2026: +5 CT Work Đợt S3b (meetings, meetings/:num, changes, changes/:num, raid).
    // 04/10/2026: +2 CT Work Đợt S4 (finance, present).
    // 04/10/2026: +1 Thông báo (/notifications).
    // 04/10/2026: +1 CT Work Đợt S5a (desk — service desk & SLA).
    // 04/10/2026: +1 chi tiết EXP_Hub (/exp-hub/:slug).
    // 04/10/2026: +1 hồ sơ & tên đăng nhập (/ho-so).
    // 04/10/2026: +1 cài đặt thông báo (/settings/notifications).
    // 04/10/2026: +2 rà toàn bộ trang thiếu (/language/:code/dekiru/sach-goc, /finance/phan-tich).
    // 05/10/2026: +1 CT Work Đợt S6 (spec — Spec quality).
    // 06/10/2026: +1 CT Work Resources (thư viện link của dự án).
    // 07/10/2026: +6 IELTS đợt 1 (thi-may · the-tu · so-loi, mỗi trang 2 đường /ielts… và /language/:code/ielts…).
    // 09/10/2026: +1 CT Work đợt 4 (requirements — SRS có cấu trúc + RTM). Trước dòng này tệp đã đỏ 154≠151 (+3 trang của phiên khác chưa ghi số).
    // 10/10/2026: +1 CT Work K-3 (chat — kênh chat dự án).
    // 10/10/2026: +1 CT Work Diagram (diagrams — Diagram Studio).
    // 10/10/2026: +2 CT Work đợt 5 (/work/teaching — hub giảng viên, /work/classes — lớp học).
    // 10/10/2026: +1 CT Work đợt 4b (wiegers — hồ sơ SWR302: feature, loại yêu cầu, ưu tiên, glossary, DD, sáu liên kết).
    // 11/10/2026: +1 CT Work đợt 6 (reviews — phiên review/inspection + baseline yêu cầu). (+1 team của UX-C ghi riêng.)
    // 11/10/2026: +1 UX-C (team — Team overview), +2 đợt 6b (/work/survey/:token, /work/mockup-review/:token).
    // 11/10/2026: +4 CT Work đợt 7a (/work/:ws/okrs, /work/:ws/:key/okrs|poker|retros).
    // 11/10/2026: +5 CT Work đợt 7b (/work/form/:token, /work/:ws/:key/forms|intake|import|kb).
    // 11/10/2026: +2 CT Work đợt 7c (/work/security — 2FA thành viên, /work/:ws/:key/assets — sổ tài sản & giấy phép).
    // 12/10/2026: +1 CT Work đợt 8a (/work/connections — kết nối Microsoft 365 / Google của tôi).
    // 12/10/2026: +2 CT Work đợt 8b (/work/:ws/:key/reports/builder — Builder + lịch gửi, /work/:ws/:key/connect — Notion & Slack).
    // 12/10/2026: +1 CT Work cổng Nộp bài (/work/:ws/:key/submit — gom deliverable + tải tất cả + bằng chứng đúng giờ).
    // 18/10/2026: +1 CT Work trang Code (/work/:ws/:key/code — hoạt động Git, nhánh, PR, mã nguồn).
    // 19/10/2026: +1 CT Work đợt 8B (/work/:ws/ai-usage — AI trong không gian).
    // 20/10/2026: +1 Create with CuongMini (/work/:ws/setup — dựng dự án/không gian từ đề bài).
    // 21/10/2026: +2 Bảng tin nhóm (/work/:ws/feed, /work/:ws/:key/feed).
    // 27/10/2026: +1 chọn repo sau khi cài GitHub App CT Work (/work/github-app/done).
    // 28/10/2026: +3 phòng lab mô phỏng (/cpu-lab, /cpu-lab/3d, /os-lab).
    // 31/10/2026: +1 phòng lab mạng (/net-lab).
    // 08/11/2026: +8 — Code Lab Sự cố (/code-lab/su-co, /code-lab/su-co/:id); Học viện + Courses giống web 100%
    // (/academy, /academy/courses/:slug(+/learn), /courses, /courses/:slug, /courses/:slug/learn).
    // 09/11/2026: +2 — /jp/sach-goc, /jp/jlpt (mục JP mở khoá theo lớp, khoá JLPT cũ dời /jp/jlpt).
    // 09/11/2026: +6 — trang con Sách gốc (nghe, tai-lieu) dưới /language/:code/dekiru, /jp, /jp/tren-lop.
    // 12/11/2026: +2 IELTS Tập 2 (/language/:code/ielts/tap-2 và /ielts/tap-2).
    // 12/11/2026: +2 🔒 Tài liệu riêng IELTS (/language/:code/ielts/tai-lieu-rieng và /ielts/tai-lieu-rieng).
    // 14/11/2026: +1 Góp ý & bổ sung khoá học (/courses/:slug/gop-y).
    // 18/11/2026: +2 IELTS Tập 3 (/language/:code/ielts/tap-3 và /ielts/tap-3), +2 IELTS Tập 4 (tap-4).
    // 22/11/2026: +3 Phòng thi mô phỏng (/exam/mo-phong, /exam/mo-phong/fe/:attemptId, /exam/mo-phong/pe/:attemptId).
    // 24/11/2026: +2 IELTS Tập 5 (tap-5). +1 Tiếng Anh giao tiếp (/language/:code/giao-tiep).
    // 24/11/2026: +5 mục app CT Language trên web (hoc-tu-vung, podcast, podcast/:id, so-chuyen-nganh, so-chuyen-nganh/:ma).
    // 24/11/2026: +2 CT Work Học tập & Lịch cá nhân (/work/hoc-tap, /work/hoc-tap/mon/:id).
    // 24/11/2026: +2 Nhận xét học tập tuần (/language/:code/nhan-xet-tuan và /ielts/nhan-xet-tuan).
    // 28/11/2026: +1 1000 câu nền (/language/:code/cau-nen) — quên cập nhật số ở đây (bộ kiểm đỏ từ hôm đó).
    // 29/11/2026: +13 CT Language — /language/:code/ielts/thi-may/noi + /ielts/thi-may/noi, 3 trang trò chơi
    // (/language/:code/tro-choi, …/cau-chu, …/tai-thinh), 8 trang chủ app /language/app/** (mở trên trình duyệt).
    // 29/11/2026: +2 Kho đề IELTS Nói + Viết (/language/:code/ielts/kho-de + /ielts/kho-de).
    // 29/11/2026: +1 trò chơi thứ ba Gấu Đối Đáp (/language/:code/tro-choi/doi-dap).
    // 29/11/2026: +1 ⭐ Cầu Hán Việt (/language/:code/han-viet).
    // 29/11/2026: +1 trang trình diễn linh vật Gấu CT (/language/linh-vat).
    // 29/11/2026: +1 ✍️ Luyện viết chữ Hán tiếng Trung theo nét (/language/:code/viet-chu).
    // 30/11/2026: +3 ⌨️ Từ điển lệnh (/tu-dien-lenh, /tu-dien-lenh/nhom/:nhom, /tu-dien-lenh/:slug).
    // 30/11/2026: +2 🧭 Khám phá cùng CuongMini (/kham-pha, /kham-pha/:slug).
    // 01/12/2026: +1 Tiếng Anh từ số 0 — Nền tảng A0 (/language/:code/nen-tang).
    // 22/12/2026: +1 trang bài kiểu giáo trình (/courses/:slug/giao-trinh/:bai).
    // 23/12/2026: +1 Luyện phỏng vấn (/code-lab/phong-van).
    // 23/12/2026: +1 🧰 Bộ công cụ (/bo-cong-cu).
    // 23/12/2026: +2 Phòng thi gộp (/exam/phong/:attemptId, /exam/:ma).
    // 23/12/2026: +1 phòng lab lập trình (/dev-lab).
    // 29/12/2026: +2 Thi thử (/language/:code/de-thi, /language/:code/de-thi/:id).
    // 29/12/2026: +1 Bắc cầu nghe–nói A1 → A2 (/language/:code/bac-cau).
    // 29/12/2026: +1 Quay vlog và dạy khoá (/language/:code/vlog), +1 Ra lệnh và họp (/language/:code/lenh-hop).
    // 29/12/2026: +1 Tự kiểm tra nói tiếng Anh (/language/:code/kiem-tra-noi).
    expect(thay.size).toBe(267);
  });
});

describe('thuocCayWeb', () => {
  it('nhận cả gốc lẫn trang con', () => {
    expect(thuocCayWeb('/language')).toBe(true);
    expect(thuocCayWeb('/language/ja/vocab')).toBe(true);
    expect(thuocCayWeb('/roadmap/frontend')).toBe(true);
  });

  it('nhận cả cây Phỏng vấn', () => {
    expect(thuocCayWeb('/interview')).toBe(true);
    expect(thuocCayWeb('/interview/history')).toBe(true);
    expect(thuocCayWeb('/interview/report/42')).toBe(true);
  });

  it('nhận cả cây CV', () => {
    expect(thuocCayWeb('/cv')).toBe(true);
    expect(thuocCayWeb('/cv/intake')).toBe(true);
    expect(thuocCayWeb('/cv/builder/7')).toBe(true);
  });

  it('nhận cả mười cây mới', () => {
    for (const d of ['/finance/debts/12', '/profile/9/v2',
                     '/saved', '/forum/3', '/exp-hub/abc']) {
      expect(thuocCayWeb(d), d).toBe(true);
    }
  });

  it('nhận cả cây CT Work, kể cả hai đường công khai', () => {
    for (const d of ['/work', '/work/acme', '/work/acme/WEB/board',
                     '/work/invite/abc', '/work/share/abc']) {
      expect(thuocCayWeb(d), d).toBe(true);
    }
    expect(thuocCayWeb('/workout')).toBe(false);
    expect(thuocCayWeb('/works')).toBe(false);
    expect(thuocCayWeb('/notes/graph')).toBe(true);
    expect(thuocCayWeb('/notesx')).toBe(false);
  });

  it('KHÔNG nhận route chỉ trùng tiền tố chuỗi', () => {
    // `/languages` bắt đầu bằng `/language` nếu so chuỗi trần — phải so theo
    // ranh giới đoạn, không thì một route khác bị nuốt vào cây Ngoại ngữ.
    expect(thuocCayWeb('/languages')).toBe(false);
    expect(thuocCayWeb('/roadmapper')).toBe(false);
    expect(thuocCayWeb('/interviews')).toBe(false);
    expect(thuocCayWeb('/cvs')).toBe(false);
    expect(thuocCayWeb('/financeer')).toBe(false);
    expect(thuocCayWeb('/chat')).toBe(false);
  });
});

/* 13/10/2026 — tuyến CT Work tách sang `tuyenCtWork.ts` để app CT Work riêng chỉ
   gói đúng phần đó. Một tuyến `/work` thêm nhầm vào `dinhTuyenWeb.ts` vẫn chạy
   trong app CuongThai nhưng THIẾU trong app CT Work — hỏng câm ở đúng một app. */
import { _TUYEN_KHAC_CHO_KIEM_THU } from './dinhTuyenWeb';
import { TUYEN_CTWORK } from './tuyenCtWork';

describe('tách tuyến CT Work', () => {
  it('không tuyến `/work` nào nằm ngoài tuyenCtWork.ts', () => {
    const lac = _TUYEN_KHAC_CHO_KIEM_THU.filter((t) => t.mau === '/work' || t.mau.startsWith('/work/'));
    expect(lac.map((t) => t.mau)).toEqual([]);
  });
  it('tuyenCtWork.ts chỉ chứa tuyến `/work`', () => {
    expect(TUYEN_CTWORK.every((t) => t.mau === '/work' || t.mau.startsWith('/work/'))).toBe(true);
  });
  it('app CuongThai vẫn nhận đủ tuyến CT Work', () => {
    for (const t of TUYEN_CTWORK) expect(TUYEN_WEB).toContain(t);
  });
});

/* 30/11/2026 — 🧭 Khám phá cùng CuongMini: trang web là server component (SSR) nên app nạp thẳng thành phần client.
   Đối chiếu THẲNG với thư mục như Code Lab: thêm trang con dưới /kham-pha mà quên bảng là đỏ ngay. */
describe('Khám phá cùng CuongMini', () => {
  it('mọi page.tsx dưới frontend/src/app/kham-pha đều có tuyến, và ngược lại', () => {
    const tuThuMuc = mauTuCayWeb('/kham-pha');
    expect(tuThuMuc).toEqual(['/kham-pha', '/kham-pha/:slug']);
    const trongBang = TUYEN_WEB.map((t) => t.mau).filter((m) => m === '/kham-pha' || m.startsWith('/kham-pha/')).sort();
    expect(trongBang).toEqual(tuThuMuc);
    expect(khopTuyenWeb('/kham-pha/internet-di-qua-day-dai-duong')?.thamSo).toEqual({ slug: 'internet-di-qua-day-dai-duong' });
    expect(thuocCayWeb('/kham-pha')).toBe(true);
    expect(thuocCayWeb('/kham-pha/chip-duoc-lam-tu-cat-the-nao')).toBe(true);
    expect(thuocCayWeb('/kham-phaa')).toBe(false);
  });
});
