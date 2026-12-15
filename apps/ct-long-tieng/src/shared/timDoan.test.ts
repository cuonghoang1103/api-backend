import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BO_PHAN_TICH_HIEU, SCHEMA_HIEU, type CanhHieu, type ChiMucVideo } from './hieuVideo';
import { bamRanhCau, boDau, chonBanHayNhat, docDoDai, doanViec, tachTu, timDoan, tomTatTim, type DoanTim } from './timDoan';

const canh = (i: number, a: number, b: number, chu: string[] = [], nhan: string[] = []): CanhHieu => ({
  i, a, b, chuyenDong: 0.001, mucCD: 'nhe', nguoi: 0, mat: 0, coMat: null, chu, nhan, noiBat: null, dongVat: 0, tDaiDien: (a + b) / 2,
});

/** Chỉ mục giả: bài nói 60 s có từ đệm, một câu nói lại, một tiếng cười, slide có chữ. */
const gia = (): ChiMucVideo => {
  const cau: Array<[number, number, string, number?]> = [
    [0, 4, 'Xin chào các bạn, hôm nay mình nói về Docker.'],
    [4.5, 9, 'Docker đóng gói ứng dụng thành container chạy giống nhau ở mọi máy.'],
    [9.5, 14, 'Trước đây người ta dùng máy ảo,', -14],
    [14.2, 18, 'mỗi máy ảo có hệ điều hành riêng nên rất nặng.'],
    [18.5, 22, 'Bây giờ mình cài Node.js để chạy ví dụ.'],
    [22.5, 24.5, 'Mình gõ lệnh npm'],
    [25, 30, 'Mình gõ lệnh npm install để cài thư viện.'],
    [30.5, 35, 'Haha, lần đầu mình gõ sai hoài.'],
    [35.5, 41, 'Quan trọng nhất: đừng bao giờ chạy container bằng quyền root!', -10],
    [41.5, 47, 'Tiếp theo là docker compose để chạy nhiều container cùng lúc.'],
    [47.5, 53, 'Nhưng nhớ đặt biến môi trường cho từng dịch vụ.'],
    [53.5, 60, 'Cảm ơn các bạn đã xem, nhớ like và subscribe nhé.'],
  ];
  return {
    schema: SCHEMA_HIEU, boPhanTich: BO_PHAN_TICH_HIEU, tao: '2026-12-16T00:00:00Z', vanTay: 'x', khoaLoi: 'x', tep: 'gia.mp4',
    thoiLuong: 61, rong: 1920, cao: 1080,
    loi: {
      co: true, nguon: 'tu.json', ngonNgu: 'vi', soTu: 140, tocDoTB: 2.5, nguoiNoi: null, ghiChu: [],
      cau: cau.map(([a, b, chu, d]) => ({ a, b, chu, tocDo: 2.5, dB: d ?? -20, caoDo: 150, nhan: [] })),
      ngap: [
        { a: 1.2, b: 1.5, loai: 'tu-dem', chu: 'ờ' },
        { a: 19, b: 19.3, loai: 'tu-dem', chu: 'à' },
        { a: 19.6, b: 20.1, loai: 'lap', chu: 'cài cài' },
      ],
    },
    canh: [canh(1, 0, 18, ['DOCKER'], ['people']), canh(2, 18, 41.2, ['npm install express', 'TERMINAL'], ['screenshot']), canh(3, 41.2, 61, ['docker compose up -d', 'compose.yaml'], ['screenshot'])],
    am: { vung: [], lang: [], onNen: -60, dBTB: -20, nenDuoiGiong: false, giayNhac: 0, bpm: null, soNhip: 0, dinh: [37], cuoi: [30.6] },
    highlight: [], luoi: null, doMat: {},
  };
};

/** Mép đoạn không được rơi vào giữa một câu (= không cắt giữa từ). */
const khongCatGiuaCau = (cm: ChiMucVideo, ds: DoanTim[]) => {
  for (const d of ds) for (const c of cm.loi.cau) {
    expect(d.tu > c.a + 0.01 && d.tu < c.b - 0.01, `tu ${d.tu} nằm giữa câu ${c.a}–${c.b}`).toBe(false);
    expect(d.den > c.a + 0.01 && d.den < c.b - 0.01, `den ${d.den} nằm giữa câu ${c.a}–${c.b}`).toBe(false);
  }
};
const giao = (d: DoanTim, a: number, b: number) => Math.min(d.den, b) - Math.max(d.tu, a) > 0;

describe('chuẩn hoá + hiểu câu hỏi', () => {
  it('bỏ dấu tiếng Việt, đ → d, tách từ ghép chấm / gạch', () => {
    expect(boDau('Đường Máy Ảo')).toBe('duong may ao');
    expect(tachTu('Node.js front-end')).toEqual(['node', 'js', 'nodejs', 'front', 'end', 'frontend']);
    expect(tachTu('containers images')).toEqual(['container', 'image']);
  });
  it('đoán việc từ câu Việt / Anh — "cười" khác "cuối"', () => {
    expect(doanViec('cắt cho tôi đoạn nói về Docker')).toBe('tim');
    expect(doanViec('chỗ nào tôi nói hỏng')).toBe('noi_hong');
    expect(doanViec('cho toi cho noi vap')).toBe('noi_hong');
    expect(doanViec('làm bản 60 s hay nhất')).toBe('hay_nhat');
    expect(doanViec("đoạn nào có chữ 'docker compose up' trên màn hình")).toBe('chu');
    expect(doanViec('chỗ tôi cười')).toBe('cuoi');
    expect(doanViec('cuối cùng nói gì')).toBe('tim');
    expect(doanViec('find where I stumble')).toBe('noi_hong');
    expect(doanViec('best 30 second highlight')).toBe('hay_nhat');
    expect(doanViec('đoạn mở đầu')).toBe('mo_dau');
  });
  it('đọc độ dài', () => {
    expect(docDoDai('làm bản 60 s hay nhất')).toBe(60);
    expect(docDoDai('ban 45s hay nhat')).toBe(45);
    expect(docDoDai('bản 1 phút 30 hay nhất')).toBe(90);
    expect(docDoDai('best 30-second cut')).toBe(30);
    expect(docDoDai('đoạn hay nhất')).toBeNull();
  });
  it('bám mép về khe giữa câu', () => {
    const cau = [{ a: 0, b: 4 }, { a: 4.5, b: 9 }];
    expect(bamRanhCau(1, 8, cau)).toEqual({ a: 0, b: 9 });
    expect(bamRanhCau(3.5, 5, cau)).toEqual({ a: 4, b: 4.5 });
  });
});

describe('tìm trên chỉ mục giả', () => {
  it('theo chủ đề: "máy ảo" gom 2 câu liền (câu đầu kết bằng dấu phẩy)', () => {
    const r = timDoan(gia(), { truyVan: 'cắt cho tôi đoạn nói về máy ảo' });
    expect(r.viec).toBe('tim');
    expect(r.doan[0].tu).toBeLessThanOrEqual(9.5);
    expect(r.doan[0].den).toBeGreaterThanOrEqual(18);
    expect(r.doan[0].den).toBeLessThan(18.5);
    khongCatGiuaCau(gia(), r.doan);
  });
  it('khái niệm: "VM" ⇒ máy ảo; tiếng Anh "virtual machines" cũng ra', () => {
    expect(giao(timDoan(gia(), { truyVan: 'đoạn nói về VM' }).doan[0], 9.5, 18)).toBe(true);
    expect(giao(timDoan(gia(), { truyVan: 'the part about virtual machines' }).doan[0], 9.5, 18)).toBe(true);
  });
  it('kéo câu trước khi câu khớp mở bằng từ nối', () => {
    const r = timDoan(gia(), { truyVan: 'biến môi trường' });
    expect(r.doan[0].tu).toBeLessThanOrEqual(41.5);
    expect(r.doan[0].ly.join(' ')).toMatch(/câu trước/);
  });
  it('chữ trên màn hình: cụm trong ngoặc khớp nguyên văn, mép bám câu', () => {
    const cm = gia();
    const r = timDoan(cm, { truyVan: "đoạn nào có chữ 'docker compose up' trên màn hình" });
    expect(r.viec).toBe('chu');
    expect(r.doan).toHaveLength(1);
    expect(r.doan[0].tu).toBeGreaterThanOrEqual(41);
    expect(r.doan[0].chu?.[0]).toMatch(/docker compose up/);
    khongCatGiuaCau(cm, r.doan);
    expect(timDoan(cm, { truyVan: "có chữ 'kubectl apply' trên màn hình không" }).doan).toHaveLength(0);
  });
  it('không thấy ⇒ không bịa, gợi ý từ khoá', () => {
    const r = timDoan(gia(), { truyVan: 'đoạn nói về Kubernetes' });
    expect(r.doan).toHaveLength(0);
    expect(r.ghiChu.join(' ')).toMatch(/Từ khoá có trong video: .*docker/);
  });
  it('nói hỏng: từ đệm + lặp gom theo câu, câu nói lại', () => {
    const r = timDoan(gia(), { truyVan: 'chỗ nào tôi nói hỏng' });
    const cau = r.doan.map((d) => d.loi);
    expect(cau.some((x) => /Xin chào/.test(x ?? ''))).toBe(true);
    const cai = r.doan.find((d) => /Node\.js/.test(d.loi ?? ''))!;
    expect(cai.chiTiet?.map((c) => c.loai).sort()).toEqual(['lap', 'tu-dem']);
    const noiLai = r.doan.find((d) => d.chiTiet?.some((c) => c.loai === 'noi-lai'))!;
    expect(noiLai.tu).toBeLessThanOrEqual(22.5);
    expect(noiLai.den).toBeLessThanOrEqual(25);
  });
  it('cười: theo lời chép, nói rõ giới hạn', () => {
    const r = timDoan(gia(), { truyVan: 'chỗ tôi cười' });
    expect(r.doan).toHaveLength(1);
    expect(r.doan[0].loi).toMatch(/Haha/);
    expect(r.ghiChu.join(' ')).toMatch(/LỜI CHÉP/);
  });
});

describe('bản N giây hay nhất', () => {
  for (const N of [15, 20, 30]) {
    it(`${N} s: tổng ±2 s, không cắt giữa câu, bỏ câu like/subscribe`, () => {
      const cm = gia();
      const r = chonBanHayNhat(cm, N);
      const tong = r.doan.reduce((s, d) => s + d.den - d.tu, 0);
      expect(Math.abs(tong - N)).toBeLessThanOrEqual(2);
      expect(r.tong).toBeCloseTo(tong, 0);
      khongCatGiuaCau(cm, r.doan);
      expect(r.doan.some((d) => /subscribe/.test(d.loi ?? ''))).toBe(false);
      for (let i = 1; i < r.doan.length; i += 1) expect(r.doan[i].tu).toBeGreaterThanOrEqual(r.doan[i - 1].den);
    });
  }
  it('câu cao trào (quan trọng nhất, to) luôn được chọn', () => {
    expect(chonBanHayNhat(gia(), 15).doan.some((d) => giao(d, 35.5, 41))).toBe(true);
  });
  it('video ngắn hơn N ⇒ giữ cả video', () => {
    const r = chonBanHayNhat(gia(), 90);
    expect(r.doan).toEqual([expect.objectContaining({ tu: 0, den: 61 })]);
  });
  it('tóm tắt cho AI có dòng doan = [[…]]', () => {
    expect(tomTatTim(timDoan(gia(), { truyVan: 'bản 20 s hay nhất' }))).toMatch(/doan = \[\[/);
  });
});

// ── Chỉ mục THẬT (L1 lập trên video thật 16/12 — chỉ lưu JSON, không lưu video) ──
const THU = path.join(__dirname, '__fixtures__', 'hieu-video');
const that = (ten: string): ChiMucVideo => JSON.parse(fs.readFileSync(path.join(THU, `${ten}.json`), 'utf8')) as ChiMucVideo;

/** [video, câu hỏi, khoảng giây nguồn mà đoạn đầu tiên PHẢI chạm (đối chiếu bằng tay với lời / OCR)]. */
const BO_HOI: Array<[string, string, number, number]> = [
  ['docker', 'cắt cho tôi đoạn nói về máy ảo', 19.7, 26.4],
  ['docker', 'đoạn nào có chữ "docker build" trên màn hình', 96.3, 104],
  ['docker', 'chỗ nói về Dockerfile', 51.7, 66],
  ['docker', 'the part about the kernel', 43, 49.9],
  ['docker', 'đoạn nói về docker run', 102.4, 106.3],
  ['tiktok', 'đoạn nói về Node.js', 32.9, 40.7],
  ['tiktok', 'event loop', 48.7, 54.9],
  ['tiktok', 'đoạn nói về npm và module', 59.2, 70],
  ['tiktok', 'cắt đoạn về React component', 1.9, 23.6],
  // Bài giảng tự quay, lời do Whisper chép (mảnh câu không chấm câu).
  ['ghi-chep', 'cắt đoạn về ghi chú Cornell', 53.97, 82.63],
  ['ghi-chep', 'the part about spaced repetition', 159.91, 164.27],
  ['ghi-chep', "đoạn có chữ 'cố nhớ lại' trên màn hình", 182.32, 185.22],
  ['ghi-chep', 'phần hai câu tự kiểm', 199.71, 222.83],
];

describe('chỉ mục thật', () => {
  for (const [ten, q, a, b] of BO_HOI) {
    it(`${ten}: "${q}"`, () => {
      const cm = that(ten);
      const r = timDoan(cm, { truyVan: q });
      expect(r.doan.length).toBeGreaterThan(0);
      expect(giao(r.doan[0], a, b), JSON.stringify(r.doan[0])).toBe(true);
      if (r.viec === 'tim') khongCatGiuaCau(cm, r.doan);
    });
  }
  it('docker: hỏi thứ không có (Kubernetes) ⇒ 0 đoạn', () => {
    expect(timDoan(that('docker'), { truyVan: 'đoạn nói về Kubernetes' }).doan).toHaveLength(0);
  });
  it('ghi chép: chỗ nói hỏng = lặp "vùng Vùng" vắt qua hai câu, đoạn phủ trọn', () => {
    const r = timDoan(that('ghi-chep'), { truyVan: 'chỗ nào tôi nói hỏng' });
    expect(r.doan[0].chiTiet?.[0]).toMatchObject({ loai: 'lap', a: 56.43, b: 57.93 });
    expect(r.doan[0].tu).toBeLessThanOrEqual(56.43);
    expect(r.doan[0].den).toBeGreaterThanOrEqual(57.93);
  });
  for (const [ten, N] of [['docker', 30], ['docker', 60], ['tiktok', 20], ['tiktok', 45], ['ghi-chep', 60], ['ghi-chep', 90]] as const) {
    it(`${ten}: bản ${N} s hay nhất ±2 s, không cắt giữa câu`, () => {
      const cm = that(ten);
      const r = chonBanHayNhat(cm, N);
      expect(Math.abs(r.doan.reduce((s, d) => s + d.den - d.tu, 0) - N)).toBeLessThanOrEqual(2);
      khongCatGiuaCau(cm, r.doan);
      expect(r.doan.some((d) => /subscribe/i.test(d.loi ?? ''))).toBe(false);
    });
  }
  it('ghi chép: bản 60 s không mở đoạn bằng nửa sau của câu bị phẩy cắt ("cái gì, ở đâu.")', () => {
    const cm = that('ghi-chep');
    const r = chonBanHayNhat(cm, 60);
    for (const d of r.doan) {
      const j = cm.loi.cau.findIndex((c) => c.a >= d.tu - 0.05);
      const truoc = cm.loi.cau[j - 1];
      if (truoc && cm.loi.cau[j].a - truoc.b < 1.5) expect(/,\s*$/.test(truoc.chu), `đoạn ${d.tu} mở sau "${truoc.chu}"`).toBe(false);
    }
  });
});
