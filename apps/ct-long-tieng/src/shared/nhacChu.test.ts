import { describe, expect, it } from 'vitest';
import {
  bamGiong, boMarkdown, cauCuaViTri, chiaCau, chuanHoaCaiDatNhacChu, chuanTu, docKichBan, giongTu, ngonNguCua, tachTuChuan,
  moTaViTriCua, themGanDay, tuChuanCua, type TrangThaiBam,
} from './nhacChu';

const KB_EN = `Hi everyone, welcome back to the channel. Today we are going to learn how Docker containers work.
A container packages your application together with everything it needs to run.
That means the code, the runtime, the system libraries, and the settings.
So the app behaves the same on your laptop, on the test server, and in production.
Unlike a virtual machine, a container does not ship a full operating system.
It shares the kernel of the host, which makes it small and fast to start.`;

const KB_VI = `Docker là công cụ đóng gói phần mềm thành container chạy ổn định ở mọi môi trường.
Container là gì? Vì sao cần?
Giả sử bạn viết app COBOL chạy trên một bản Linux lạ, muốn chia sẻ với bạn, nhưng anh ấy có hệ thống hoàn toàn khác.
Một cách đóng gói app là máy ảo, phần cứng được mô phỏng, rồi cài hệ điều hành và các thư viện cần thiết.`;

/** Mô phỏng nghe trực tiếp: mỗi bước người đọc nói thêm `buoc` từ; Whisper trả ~`cua` từ cuối cùng đã nói. */
function moPhong(kbChu: string, noi: string, buoc = 3, cua = 8, chen: Record<number, string> = {}) {
  const kb = docKichBan(kbChu);
  const tuKb = tuChuanCua(kb);
  const tuNoi = tachTuChuan(noi);
  let p = 0;
  let tt: TrangThaiBam = { choLui: null };
  const vet: number[] = [];
  let lui = 0;
  for (let k = buoc; k <= tuNoi.length + buoc; k += buoc) {
    const da = tuNoi.slice(Math.max(0, k - cua), Math.min(k, tuNoi.length));
    const nghe = chen[k] ? tachTuChuan(chen[k]) : da;
    const r = bamGiong(tuKb, p, nghe, tt);
    if (r.viTri < p) lui += 1;
    p = r.viTri;
    tt = r.trangThai;
    vet.push(p);
  }
  return { p, n: tuKb.length, vet, lui, kb };
}

describe('chia câu + markdown', () => {
  it('tiếng Anh: không cắt ở viết tắt / số thập phân', () => {
    expect(chiaCau('Hello Mr. Smith, version 3.5 is out. See e.g. the docs! Is it fast? Yes.')).toEqual([
      'Hello Mr. Smith, version 3.5 is out.', 'See e.g. the docs!', 'Is it fast?', 'Yes.',
    ]);
  });
  it('tiếng Việt + mỗi dòng ít nhất một câu, "..." trước chữ thường không cắt', () => {
    expect(chiaCau('Xin chào các bạn. Hôm nay mình nói về Docker\nỪ... thì bắt đầu nhé')).toEqual([
      'Xin chào các bạn.', 'Hôm nay mình nói về Docker', 'Ừ... thì bắt đầu nhé',
    ]);
  });
  it('câu quá dài cắt ở dấu phẩy gần giữa', () => {
    const dai = `${Array.from({ length: 20 }, (_, i) => `w${i}`).join(' ')}, ${Array.from({ length: 20 }, (_, i) => `v${i}`).join(' ')}.`;
    const ds = chiaCau(dai);
    expect(ds.length).toBe(2);
    expect(ds[0].endsWith('w19,')).toBe(true);
  });
  it('bỏ Markdown: frontmatter, khối mã, tiêu đề, gạch đầu dòng, đậm, link, ảnh', () => {
    const md = '---\ntitle: x\n---\n# Bài 1: Docker\n\n- **Container** là [hộp](https://x.y) đóng gói.\n```bash\ndocker run\n```\n1. Chạy `docker ps` để xem.';
    expect(boMarkdown(md).split('\n').filter(Boolean)).toEqual(['Bài 1: Docker', 'Container là hộp đóng gói.', 'Chạy docker ps để xem.']);
    const kb = docKichBan(md);
    expect(kb.cau.map((c) => c.chu)).toEqual(['Bài 1: Docker', 'Container là hộp đóng gói.', 'Chạy docker ps để xem.']);
    expect(kb.ngonNgu).toBe('vi');
  });
  it('chuẩn từ + ngôn ngữ', () => {
    expect(chuanTu('Đóng,')).toBe('dong');
    expect(chuanTu("we're")).toBe('were');
    expect(ngonNguCua(KB_EN)).toBe('en');
    expect(ngonNguCua(KB_VI)).toBe('vi');
    expect(giongTu('contai', 'container')).toBe(0.75);
    expect(giongTu('la', 'ma')).toBe(0);
  });
  it('cauCuaViTri: hết câu ⇒ sang câu kế; quá cuối ⇒ câu cuối', () => {
    const kb = docKichBan('One two three. Four five.');
    expect(cauCuaViTri(kb, 0)).toBe(0);
    expect(cauCuaViTri(kb, 3)).toBe(1);
    expect(cauCuaViTri(kb, 99)).toBe(1);
  });
});

describe('bám giọng', () => {
  it('đọc đúng ⇒ theo tới cuối, không bao giờ lùi, trễ ≤ 1 bước', () => {
    const r = moPhong(KB_EN, KB_EN);
    expect(r.lui).toBe(0);
    expect(r.p).toBeGreaterThanOrEqual(r.n - 1);
  });
  it('đọc sai / bỏ từ / thêm "um" / rút gọn ⇒ vẫn theo kịp', () => {
    const noi = `Hi everyone, welcome back to my channel. Today we're going to learn how Docker containers work.
A container packages your app with everything it needs to run.
That means the code, um, the runtime, the system libraries, and settings.
So the app behaves the same on your laptop, on the test server, and in production.
Unlike a VM, a container doesn't ship a whole operating system.
It shares the kernel of the host, which makes it small and fast to start.`;
    const r = moPhong(KB_EN, noi);
    expect(r.lui).toBe(0);
    expect(r.p).toBeGreaterThanOrEqual(r.n - 2);
  });
  it('tiếng Việt: Whisper sai dấu / sai từ ("Kobo", "kai") vẫn theo kịp', () => {
    const noi = 'Docker là công cụ đóng gói phần mềm thành container chạy ổn định ở mọi môi trường. Container là gì vì sao cần. '
      + 'Giả sử bạn viết app Kobo chạy trên một bàn Linux lạ, muốn chia sẻ với bạn nhưng anh ấy có hệ thống hoài toàn khác. '
      + 'Một cách đóng gói app là máy ảo, phần cứng được mô phỏng, rồi kai hệ điều hành và các thư viện cần thiết.';
    const r = moPhong(KB_VI, noi);
    expect(r.lui).toBe(0);
    expect(r.p).toBeGreaterThanOrEqual(r.n - 2);
  });
  it('câu bịa của Whisper ("đăng ký kênh…") không đẩy vị trí', () => {
    const kb = docKichBan(KB_VI);
    const r = bamGiong(tuChuanCua(kb), 5, tachTuChuan('Các bạn hãy đăng ký kênh để ủng hộ kênh của mình nhé'));
    expect(r.viTri).toBe(5);
    expect(r.doi).toBe('dung-yen');
  });
  it('im lặng / chữ lạ ⇒ đứng yên; một từ ngắn trùng không đủ để nhảy', () => {
    const kb = docKichBan(KB_EN);
    const tu = tuChuanCua(kb);
    expect(bamGiong(tu, 10, []).viTri).toBe(10);
    expect(bamGiong(tu, 10, ['the']).viTri).toBe(10);
  });
  it('không nhảy lùi vô cớ: lùi cần khớp mạnh và HAI lần liên tiếp', () => {
    const kb = docKichBan(KB_EN);
    const tu = tuChuanCua(kb);
    const iCau = (dau: string) => kb.cau.findIndex((c) => c.chu.startsWith(dau));
    const p = kb.cau[iCau('So the app')].tuDau;
    const doc = tachTuChuan('A container packages your application together with everything');
    const lan1 = bamGiong(tu, p, doc);
    expect(lan1.viTri).toBe(p);
    expect(lan1.trangThai.choLui).not.toBeNull();
    const lan2 = bamGiong(tu, p, doc, lan1.trangThai);
    expect(lan2.doi).toBe('lui');
    expect(lan2.viTri).toBe(kb.cau[iCau('A container')].tuDau + 8);
    // Lùi khớp yếu (2 từ) ⇒ không lùi, kể cả nhiều lần.
    const yeu = tachTuChuan('the runtime');
    const y1 = bamGiong(tu, p, yeu);
    expect(bamGiong(tu, p, yeu, y1.trangThai).viTri).toBe(p);
  });
  it('nhảy tới xa chỉ khi khớp mạnh (đọc bỏ hẳn một câu)', () => {
    const kb = docKichBan(KB_EN);
    const tu = tuChuanCua(kb);
    const iCau = (dau: string) => kb.cau.findIndex((c) => c.chu.startsWith(dau));
    // Bỏ hẳn hai câu, đọc thẳng "So the app…" ⇒ nhảy tới.
    const r = bamGiong(tu, kb.cau[iCau('A container')].tuDau, tachTuChuan('So the app behaves the same on your laptop on the test'));
    expect(r.doi).toBe('toi');
    expect(cauCuaViTri(kb, r.viTri)).toBe(iCau('So the app'));
    // Hai từ trùng ở xa không đủ.
    expect(bamGiong(tu, 0, tachTuChuan('kernel host')).viTri).toBe(0);
  });
  it('lặp từ trong kịch bản: chọn chỗ gần phía trước, không nhảy sang lần xuất hiện xa', () => {
    const kb = docKichBan('Docker build makes the image. Docker run starts the container. Docker logs shows the output. Docker build again later.');
    const tu = tuChuanCua(kb);
    const r = bamGiong(tu, 5, tachTuChuan('docker run starts'));
    expect(r.viTri).toBe(8);
  });
});

describe('cài đặt + gần đây', () => {
  it('chuẩn hoá kẹp giới hạn, giữ giá trị cũ khi sai kiểu', () => {
    const c = chuanHoaCaiDatNhacChu({ tocDo: 9999, coChu: 2, cheDo: 'x', latGuong: 'co', tuongPhan: 'vang' });
    expect(c.tocDo).toBe(320);
    expect(c.coChu).toBe(18);
    expect(c.cheDo).toBe('cuon');
    expect(c.latGuong).toBe(false);
    expect(c.tuongPhan).toBe('vang');
  });
  it('gần đây: trùng nội dung gộp lên đầu, tối đa 12', () => {
    let ds = Array.from({ length: 14 }, (_, i) => ({ id: `k${i}`, tieuDe: `${i}`, chu: `chữ ${i}`, luc: '' }));
    ds = themGanDay(ds, { id: 'moi', tieuDe: 'x', chu: 'chữ 5', luc: '' });
    expect(ds.length).toBe(12);
    expect(ds[0].id).toBe('moi');
    expect(ds.filter((x) => x.chu === 'chữ 5').length).toBe(1);
  });
});

describe('NHACCHU2112 — báo rõ cửa sổ nhắc ở đâu, vì sao ảnh chụp không thấy', () => {
  const v = { manHinh: 'màn hình tích hợp (có camera)', tichHop: true, soManHinh: 2, x: 100, y: 25, rong: 760, cao: 230, satCamera: true, anKhoiChup: true };
  it('nói tên màn hình, gợi ý khi nhiều màn hình, nói rõ ẩn khỏi ảnh chụp', () => {
    const m = moTaViTriCua(v);
    expect(m).toMatch(/mép trên, giữa màn hình tích hợp/);
    expect(m).toMatch(/2 màn hình/);
    expect(m).toMatch(/ảnh chụp màn hình sẽ KHÔNG có nó/);
    expect(moTaViTriCua({ ...v, soManHinh: 1, anKhoiChup: false })).not.toMatch(/màn hình —/);
    expect(moTaViTriCua({ ...v, anKhoiChup: false })).toMatch(/đang HIỆN trong ảnh chụp/);
    expect(moTaViTriCua(null)).toMatch(/đang đóng/);
  });
  it('cài đặt mới anKhoiChup: mặc định bật, tệp cũ thiếu trường vẫn bật, đổi được', () => {
    expect(chuanHoaCaiDatNhacChu({}).anKhoiChup).toBe(true);
    const cu = { ...chuanHoaCaiDatNhacChu({}) } as Record<string, unknown>;
    delete cu.anKhoiChup;
    expect(chuanHoaCaiDatNhacChu({ tocDo: 150 }, cu as never).anKhoiChup).toBe(true);
    expect(chuanHoaCaiDatNhacChu({ anKhoiChup: false }).anKhoiChup).toBe(false);
  });
});
