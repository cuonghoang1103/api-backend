/**
 * Bọc layout của khoá có hai giao diện (lib/voGiaoDien.ts). Chạy ở MÁY CHỦ: đọc mặc định chung do admin đặt, vẽ sẵn đúng bản đó,
 * kèm đoạn mã nhỏ che trang nếu người học đã chọn bản kia (không nháy bản này rồi mới sang bản kia).
 */
import { getServerApiBaseUrl } from '@/lib/server-api';
import { CSS_CHO, MAC_DINH_KHOA, bootScript, macDinhTu, type KhoaVo, type Vo } from '@/lib/voGiaoDien';
import { VoMacDinh } from './VoMacDinh';

/** Hỏng, chậm quá 1,5 giây ⇒ MAC_DINH_KHOA. Đệm 30 giây: admin đổi là người dùng nhận gần như ngay. */
async function docMacDinh(khoa: KhoaVo): Promise<Vo> {
  try {
    const r = await fetch(`${getServerApiBaseUrl()}/api/v1/giao-dien`, { next: { revalidate: 30 }, signal: AbortSignal.timeout(1500) });
    return r.ok ? macDinhTu((await r.json())?.data, khoa) : MAC_DINH_KHOA[khoa];
  } catch { return MAC_DINH_KHOA[khoa]; }
}

export async function NenVoGiaoDien({ khoa, children }: { khoa: KhoaVo; children: React.ReactNode }) {
  const vo = await docMacDinh(khoa);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS_CHO }} />
      <script dangerouslySetInnerHTML={{ __html: bootScript(khoa, vo) }} />
      <VoMacDinh khoa={khoa} vo={vo}>{children}</VoMacDinh>
    </>
  );
}
