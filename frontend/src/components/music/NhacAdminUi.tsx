'use client';

/**
 * Phần giao diện của thao tác ADMIN trên /music (08/12/2026):
 *  - `HopXoaBai`: hộp xác nhận xoá bằng Modal của web (KHÔNG dùng window.confirm).
 *  - `TienTrinhNhac`: thanh tiến trình "đang lưu về R2" — máy chủ không báo phần trăm
 *    (yt-dlp + ffmpeg chạy một mạch 10–60 giây), nên hiện từng chặng theo thời gian đã chờ
 *    + thanh chạy vô định, rồi kết quả (xanh/đỏ) vài giây.
 *  - `TienTrinhLoat`: lượt "Lưu tất cả về R2" của một danh sách phát — thanh tiến độ thật
 *    (x / n bài), trạng thái TỪNG bài, nút Dừng; xong thì giữ bảng tổng kết tới khi bấm Đóng.
 */
import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, CloudUpload, Loader2, Square, Trash2, XCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useNhacAdmin, useNhacAdminStore, daLuuR2, type LoatR2, type TrangThaiMucLoat } from '@/hooks/useNhacAdmin';

export function HopXoaBai() {
  const choXoa = useNhacAdminStore((s) => s.choXoa);
  const dangXoa = useNhacAdminStore((s) => s.dangXoa);
  const { xacNhanXoa, huyXoa } = useNhacAdmin();
  const coR2 = choXoa ? daLuuR2(choXoa) : false;

  return (
    <Modal
      open={!!choXoa}
      onClose={huyXoa}
      size="sm"
      title="Xoá bài khỏi thư viện?"
      description="Thư viện nhạc dùng chung cho mọi người — bài sẽ biến mất khỏi danh sách, playlist và lượt thích của tất cả."
      footer={(
        <>
          <Button variant="secondary" size="sm" onClick={huyXoa} disabled={dangXoa}>Huỷ</Button>
          <Button variant="danger" size="sm" onClick={() => void xacNhanXoa()} loading={dangXoa} leftIcon={<Trash2 className="h-4 w-4" aria-hidden />}>
            Xoá bài
          </Button>
        </>
      )}
    >
      {choXoa && (
        <div className="space-y-2">
          <p className="font-semibold break-words">{choXoa.title}</p>
          <p className="text-ct-sm text-ct-text-2 break-words">{choXoa.artist}</p>
          <p className="text-ct-sm text-ct-text-2">
            {coR2
              ? 'Bản âm thanh trên R2 cũng được dọn để giải phóng dung lượng.'
              : 'Bài này đang phát qua YouTube — không có tệp R2 nào cần dọn.'}
          </p>
        </div>
      )}
    </Modal>
  );
}

const CHANG = [
  { sau: 0, chu: 'Đang hỏi YouTube và tải âm thanh về máy chủ…' },
  { sau: 8, chu: 'Đang chuyển sang MP3 (ffmpeg)…' },
  { sau: 25, chu: 'Đang đẩy tệp lên R2 và chép ảnh bìa…' },
  { sau: 60, chu: 'Bài dài hoặc YouTube chậm — vẫn đang chạy, đừng đóng trang…' },
];

const NHAN_MUC: Record<TrangThaiMucLoat, string> = {
  cho: 'Đang chờ',
  dang: 'Đang lưu…',
  ok: 'Đã lưu',
  'co-san': 'Có sẵn trên R2',
  loi: 'Lỗi',
  huy: 'Chưa làm',
};

function TienTrinhLoat({ loat }: { loat: LoatR2 }) {
  const { dungLoat } = useNhacAdmin();
  const viec = useNhacAdminStore((s) => s.viec);
  const [moChiTiet, setMoChiTiet] = useState(false);
  const [giay, setGiay] = useState(0);
  useEffect(() => {
    if (!viec) { setGiay(0); return; }
    const tinh = () => setGiay(Math.floor((Date.now() - viec.batDau) / 1000));
    tinh();
    const t = setInterval(tinh, 1000);
    return () => clearInterval(t);
  }, [viec]);

  const tong = loat.muc.length;
  const dem = (tt: TrangThaiMucLoat) => loat.muc.filter((m) => m.trangThai === tt).length;
  const xong = tong - dem('cho') - dem('dang');
  const loi = dem('loi');
  const phanTram = tong ? Math.round((xong / tong) * 100) : 100;
  const ketQua = loat.dangChay ? undefined : loi ? 'loi' : 'ok';

  return (
    <div className="nhac-tien-trinh nhac-loat" data-ket-qua={ketQua} role="status" aria-live="polite">
      <div className="flex w-full items-start gap-2.5">
        {loat.dangChay
          ? <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin" aria-hidden />
          : loi ? <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold">
            {loat.dangChay ? 'Đang lưu cả danh sách về R2' : 'Đã chạy xong lượt lưu về R2'} · {xong}/{tong} bài
          </p>
          <p className="truncate text-[11px] opacity-80">
            {dem('ok')} bài mới · {dem('co-san')} có sẵn · {loi} lỗi{dem('huy') ? ` · ${dem('huy')} chưa làm` : ''}
            {loat.dangChay && viec ? ` — “${viec.ten}” ${giay} giây` : ''}
            {loat.dungYeuCau && loat.dangChay ? ' — sẽ dừng sau bài này' : ''}
          </p>
          <div
            className="nhac-tien-trinh-thanh nhac-tien-trinh-that"
            role="progressbar"
            aria-label="Tiến độ lưu về R2"
            aria-valuemin={0}
            aria-valuemax={tong}
            aria-valuenow={xong}
          >
            <i style={{ width: `${phanTram}%` }} />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            className="nhac-nut-nho"
            aria-expanded={moChiTiet}
            aria-controls="nhac-loat-chi-tiet"
            onClick={() => setMoChiTiet((v) => !v)}
          >
            <ChevronDown className={`h-3 w-3 transition-transform ${moChiTiet ? 'rotate-180' : ''}`} aria-hidden />
            <span className="hidden sm:inline">Từng bài</span>
          </button>
          {loat.dangChay ? (
            <button type="button" className="nhac-nut-nho nhac-nut-xoa" onClick={dungLoat} disabled={loat.dungYeuCau}>
              <Square className="h-3 w-3" aria-hidden /> Dừng
            </button>
          ) : (
            <button type="button" className="nhac-nut-nho" onClick={() => useNhacAdminStore.setState({ loat: null })}>
              Đóng
            </button>
          )}
        </div>
      </div>
      {moChiTiet && (
        <ol id="nhac-loat-chi-tiet" className="nhac-loat-ds">
          {loat.muc.map((m, i) => (
            <li key={`${m.khoa}-${i}`} data-tt={m.trangThai}>
              <span className="tabular-nums opacity-60">{i + 1}.</span>
              <span className="min-w-0 flex-1 truncate" title={m.ten}>{m.ten}</span>
              <span className="nhac-loat-tt" title={m.loi}>{m.trangThai === 'loi' && m.loi ? `Lỗi: ${m.loi}` : NHAN_MUC[m.trangThai]}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function TienTrinhNhac() {
  const viec = useNhacAdminStore((s) => s.viec);
  const ketQua = useNhacAdminStore((s) => s.ketQua);
  const loat = useNhacAdminStore((s) => s.loat);
  const [giay, setGiay] = useState(0);

  useEffect(() => {
    if (!viec) { setGiay(0); return; }
    const tinh = () => setGiay(Math.floor((Date.now() - viec.batDau) / 1000));
    tinh();
    const t = setInterval(tinh, 1000);
    return () => clearInterval(t);
  }, [viec]);

  if (loat) return <TienTrinhLoat loat={loat} />;
  if (!viec && !ketQua) return null;

  if (viec) {
    const chang = [...CHANG].reverse().find((c) => giay >= c.sau) ?? CHANG[0];
    return (
      <div className="nhac-tien-trinh" role="status" aria-live="polite">
        <CloudUpload className="h-4 w-4 shrink-0" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold">
            Lưu về R2: <span className="font-normal">{viec.ten}</span>
          </p>
          <p className="truncate text-[11px] opacity-75">{giay} giây · {chang.chu} (thường 10–60 giây)</p>
          <div className="nhac-tien-trinh-thanh" aria-hidden><i /></div>
        </div>
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden />
      </div>
    );
  }

  return (
    <div className="nhac-tien-trinh" data-ket-qua={ketQua!.ok ? 'ok' : 'loi'} role="status" aria-live="polite">
      {ketQua!.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden /> : <XCircle className="h-4 w-4 shrink-0" aria-hidden />}
      <p className="min-w-0 flex-1 text-xs">
        <span className="font-semibold">{ketQua!.ten}</span>
        <span className="opacity-80"> — {ketQua!.loiNhan}</span>
      </p>
      <button
        type="button"
        className="text-[11px] underline opacity-80 hover:opacity-100"
        onClick={() => useNhacAdminStore.setState({ ketQua: null })}
      >
        Đóng
      </button>
    </div>
  );
}
