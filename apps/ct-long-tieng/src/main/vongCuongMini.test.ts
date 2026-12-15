/**
 * Vòng lặp Trợ lý CuongMini (máy chủ giả, công cụ giả): gọi lại tới khi xong · chạy tool trên máy và nối kết quả ·
 * chặn tool ngoài bộ · bỏ tool máy chủ chưa biết rồi thử lại · lỗi/ngắt luồng · bỏ ảnh cũ · đọc SSE.
 */
import { describe, expect, it } from 'vitest';
import { LoiLuot, catLichSu, chayCauHoi, docSse, gonAnh, tuKetQuaMcp, type CongCuMcp, type KetQuaCongCu, type SuKienLuot, type TinCuongMini } from './vongCuongMini';

const CONG_CU: CongCuMcp[] = [
  { name: 'doc_du_an', description: 'Đọc dự án', inputSchema: { type: 'object' } },
  { name: 'thuc_hien_lenh', description: 'Sửa', inputSchema: { type: 'object' } },
  { name: 'xem_khung', description: 'Nhìn', inputSchema: { type: 'object' } },
];

const goiTool = (id: string, name: string, args: Record<string, unknown> = {}) => ({ id, type: 'function' as const, function: { name, arguments: JSON.stringify(args) } });
const done = (append: TinCuongMini[], stop: 'end' | 'tool_calls' | 'continue' | 'max_steps'): SuKienLuot => ({ type: 'done', append, stop });

function dung(kichBan: Array<(than: Record<string, unknown>) => SuKienLuot[] | Error>, congCu?: (ten: string, ts: Record<string, unknown>) => KetQuaCongCu) {
  const thanDaGui: Array<Record<string, unknown>> = [];
  const daGoi: Array<[string, Record<string, unknown>]> = [];
  const suKienUi: Array<Record<string, unknown>> = [];
  let i = 0;
  return {
    thanDaGui, daGoi, suKienUi,
    pt: {
      goiLuot: async (than: Record<string, unknown>, nhan: (e: SuKienLuot) => void) => {
        thanDaGui.push(JSON.parse(JSON.stringify(than)));
        const b = kichBan[i++];
        if (!b) throw new Error('hết kịch bản');
        const r = b(than);
        if (r instanceof Error) throw r;
        r.forEach(nhan);
      },
      goiCongCu: async (ten: string, ts: Record<string, unknown>) => { daGoi.push([ten, ts]); return congCu ? congCu(ten, ts) : { text: `kq ${ten}`, anh: [], loi: false }; },
      bao: (su: Record<string, unknown>) => { suKienUi.push(su); },
    },
  };
}

const chay = (pt: ReturnType<typeof dung>['pt'], hoiThoai: TinCuongMini[] = [], congCu = CONG_CU) =>
  chayCauHoi({ hoiThoai, cau: 'Dự án dài bao lâu?', congCu, huongDan: 'HD', phien: 'p1', signal: new AbortController().signal, pt });

describe('chayCauHoi', () => {
  it('tool_calls ⇒ chạy tool trên máy, nối kết quả, gọi lại tới end; sự kiện UI đúng hình stream-json', async () => {
    const t = dung([
      () => [
        { type: 'tool_call', id: 'a', name: 'mcp__ctlt__doc_du_an', args: {} },
        done([{ role: 'assistant', content: 'Để mình xem.', tool_calls: [goiTool('a', 'mcp__ctlt__doc_du_an')] }], 'tool_calls'),
      ],
      () => [done([{ role: 'assistant', content: 'Dự án dài 33 giây.' }], 'end')],
    ]);
    const hoiThoai: TinCuongMini[] = [];
    expect(await chay(t.pt, hoiThoai)).toEqual({ ok: true });
    expect(t.daGoi).toEqual([['doc_du_an', {}]]);
    expect(hoiThoai.map((m) => m.role)).toEqual(['user', 'assistant', 'tool', 'assistant']);
    expect(t.thanDaGui[1]!.messages).toHaveLength(3);
    expect((t.thanDaGui[0]!.tools as Array<{ name: string }>).map((x) => x.name)).toEqual(['doc_du_an', 'thuc_hien_lenh', 'xem_khung']);
    expect(t.thanDaGui[0]!.huongDan).toBe('HD');
    expect(t.suKienUi).toEqual([
      { type: 'assistant', session_id: 'p1', message: { content: [{ type: 'text', text: 'Để mình xem.' }] } },
      { type: 'assistant', session_id: 'p1', message: { content: [{ type: 'tool_use', name: 'mcp__ctlt__doc_du_an', input: {} }] } },
      { type: 'assistant', session_id: 'p1', message: { content: [{ type: 'text', text: 'Dự án dài 33 giây.' }] } },
    ]);
  });

  it('lời gọi không được máy chủ giao / ngoài bộ tool ⇒ KHÔNG chạy, trả lỗi vào hội thoại', async () => {
    const t = dung([
      () => [
        { type: 'tool_call', id: 'a', name: 'mcp__ctlt__doc_du_an', args: {} },
        { type: 'tool_call', id: 'c', name: 'mcp__ctlt__tu_xoa_may', args: {} },
        done([{ role: 'assistant', content: null, tool_calls: [goiTool('a', 'mcp__ctlt__doc_du_an'), goiTool('b', 'run_command'), goiTool('c', 'mcp__ctlt__tu_xoa_may')] }], 'tool_calls'),
      ],
      () => [done([{ role: 'assistant', content: 'Xong.' }], 'end')],
    ]);
    const hoiThoai: TinCuongMini[] = [];
    await chay(t.pt, hoiThoai);
    expect(t.daGoi.map((x) => x[0])).toEqual(['doc_du_an']);
    const tra = hoiThoai.filter((m): m is Extract<TinCuongMini, { role: 'tool' }> => m.role === 'tool');
    expect(tra.map((m) => m.tool_call_id)).toEqual(['a', 'b', 'c']);
    expect(tra[1]!.content).toMatch(/không được phép/);
    expect(tra[2]!.content).toMatch(/không được phép/);
  });

  it('máy chủ đã tự trả một lời gọi (append có tin tool) ⇒ app không trả lại lần nữa', async () => {
    const t = dung([
      () => [
        { type: 'tool_call', id: 'a', name: 'mcp__ctlt__doc_du_an', args: {} },
        done([
          { role: 'assistant', content: null, tool_calls: [goiTool('a', 'mcp__ctlt__doc_du_an'), goiTool('z', 'mcp__ctlt__doc_du_an')] },
          { role: 'tool', tool_call_id: 'z', content: 'LỖI: không có tool' },
        ], 'tool_calls'),
      ],
      () => [done([{ role: 'assistant', content: 'ok' }], 'end')],
    ]);
    const hoiThoai: TinCuongMini[] = [];
    await chay(t.pt, hoiThoai);
    expect(hoiThoai.filter((m) => m.role === 'tool').map((m) => (m as { tool_call_id: string }).tool_call_id)).toEqual(['z', 'a']);
  });

  it('continue ⇒ gọi lại ngay; max_steps ⇒ dừng ok', async () => {
    const t = dung([
      () => [done([], 'continue')],
      () => [done([{ role: 'assistant', content: 'Chạm trần bước.' }], 'max_steps')],
    ]);
    expect(await chay(t.pt)).toEqual({ ok: true });
    expect(t.thanDaGui).toHaveLength(2);
  });

  it('TRO_LY_CONG_CU_LA kèm tên ⇒ bỏ đúng tool đó, thử lại MỘT lần', async () => {
    const t = dung([
      () => new LoiLuot('Công cụ không được phép: xem_khung.', 'TRO_LY_CONG_CU_LA', { la: ['xem_khung'] }),
      () => [done([{ role: 'assistant', content: 'ok' }], 'end')],
    ]);
    expect(await chay(t.pt)).toEqual({ ok: true });
    expect((t.thanDaGui[1]!.tools as Array<{ name: string }>).map((x) => x.name)).toEqual(['doc_du_an', 'thuc_hien_lenh']);

    const t2 = dung([
      () => new LoiLuot('x', 'TRO_LY_CONG_CU_LA', { la: ['xem_khung'] }),
      () => new LoiLuot('Vẫn lạ', 'TRO_LY_CONG_CU_LA', { la: ['doc_du_an'] }),
    ]);
    expect(await chay(t2.pt)).toEqual({ ok: false, loi: 'Vẫn lạ' });
  });

  it('khung error ⇒ trả lỗi; luồng đứt không có done ⇒ báo mất kết nối; 401 ⇒ thông điệp máy chủ', async () => {
    expect(await chay(dung([() => [{ type: 'error', error: 'CuongMini đang bảo trì', code: 'CUONGMINI_BAO_TRI' }]]).pt)).toEqual({ ok: false, loi: 'CuongMini đang bảo trì' });
    expect((await chay(dung([() => [{ type: 'text', delta: 'a' }]]).pt)).loi).toMatch(/Mất kết nối/);
    expect(await chay(dung([() => new LoiLuot('Mã kết nối không hợp lệ.', 'HTTP_401')]).pt)).toEqual({ ok: false, loi: 'Mã kết nối không hợp lệ.' });
  });

  it('tool lỗi ⇒ vẫn nối kết quả (để model tự sửa) + báo dòng lỗi cho UI; ảnh đi kèm tin tool', async () => {
    const t = dung([
      () => [
        { type: 'tool_call', id: 'a', name: 'mcp__ctlt__xem_khung', args: { t: 1 } },
        { type: 'tool_call', id: 'b', name: 'mcp__ctlt__thuc_hien_lenh', args: { lenh: { loai: 'x' } } },
        done([{ role: 'assistant', content: null, tool_calls: [goiTool('a', 'mcp__ctlt__xem_khung'), goiTool('b', 'mcp__ctlt__thuc_hien_lenh')] }], 'tool_calls'),
      ],
      (than) => {
        const tin = than.messages as TinCuongMini[];
        expect((tin[2] as { anh?: unknown[] }).anh).toHaveLength(1);
        return [done([{ role: 'assistant', content: 'ok' }], 'end')];
      },
    ], (ten) => (ten === 'xem_khung' ? { text: 'khung', anh: [{ media_type: 'image/jpeg', data: 'QUJD' }], loi: false } : { text: 'LỖI: lệnh sai', anh: [], loi: true }));
    await chay(t.pt);
    expect(t.suKienUi.some((s) => s.type === 'user' && JSON.stringify(s).includes('LỖI: lệnh sai'))).toBe(true);
  });

  it('huỷ ⇒ dừng trước lượt kế', async () => {
    const dk = new AbortController();
    dk.abort();
    const t = dung([() => [done([], 'end')]]);
    expect(await chayCauHoi({ hoiThoai: [], cau: 'x', congCu: CONG_CU, huongDan: '', phien: 'p', signal: dk.signal, pt: t.pt })).toEqual({ ok: false, loi: 'Đã dừng.' });
    expect(t.thanDaGui).toHaveLength(0);
  });
});

describe('phụ trợ', () => {
  it('gonAnh: chỉ giữ ảnh ở khối kết quả tool cuối', () => {
    const anh = [{ media_type: 'image/jpeg', data: 'x' }];
    const ds: TinCuongMini[] = [
      { role: 'user', content: 'a' },
      { role: 'assistant', content: null, tool_calls: [goiTool('1', 'mcp__ctlt__xem_khung')] },
      { role: 'tool', tool_call_id: '1', content: 'k1', anh },
      { role: 'assistant', content: null, tool_calls: [goiTool('2', 'mcp__ctlt__xem_khung')] },
      { role: 'tool', tool_call_id: '2', content: 'k2', anh },
    ];
    const g = gonAnh(ds);
    expect((g[2] as { anh?: unknown }).anh).toBeUndefined();
    expect((g[2] as { content: string }).content).toMatch(/không gửi lại/);
    expect((g[4] as { anh?: unknown }).anh).toEqual(anh);
    expect((ds[2] as { anh?: unknown }).anh).toEqual(anh); // không sửa bản gốc
  });

  it('catLichSu: cắt ở đầu một câu hỏi của người', () => {
    const ds: TinCuongMini[] = [];
    for (let i = 0; i < 10; i++) ds.push({ role: 'user', content: `c${i}` }, { role: 'assistant', content: 'a' }, { role: 'assistant', content: 'b' });
    const c = catLichSu(ds, 7);
    expect(c[0]).toEqual({ role: 'user', content: 'c8' });
    expect(c.length).toBeLessThanOrEqual(7);
    expect(catLichSu(ds, 100)).toBe(ds);
  });

  it('docSse: tách khung, bỏ nhịp tim + khung hỏng, chịu khung bị cắt giữa chừng', async () => {
    const enc = new TextEncoder();
    const manh = [': keepalive\n\n', 'data: {"type":"text","del', 'ta":"a"}\n\ndata: hỏng\n\n', 'data: {"type":"done","append":[],"stop":"end"}\n\n'];
    const luong = new ReadableStream<Uint8Array>({ start(c) { for (const m of manh) c.enqueue(enc.encode(m)); c.close(); } });
    const ra: SuKienLuot[] = [];
    await docSse(luong, (e) => ra.push(e));
    expect(ra.map((e) => e.type)).toEqual(['text', 'done']);
  });

  it('tuKetQuaMcp: chữ + ảnh (≤ 6, đúng kiểu) + isError', () => {
    const r = tuKetQuaMcp({ content: [{ type: 'text', text: 'a' }, { type: 'image', mimeType: 'image/jpeg', data: 'x' }, { type: 'image', mimeType: 'image/svg+xml', data: 'y' }, { type: 'text', text: 'b' }], isError: true });
    expect(r).toEqual({ text: 'a\nb', anh: [{ media_type: 'image/jpeg', data: 'x' }], loi: true });
    expect(tuKetQuaMcp(null)).toEqual({ text: '', anh: [], loi: false });
  });
});
