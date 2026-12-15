/**
 * Cài đặt › Kết nối Claude Code (H3): cho Claude Code chạy ở TERMINAL điều khiển app qua MCP "ctstudio".
 * Bật ⇒ app mở cầu 127.0.0.1 + khoá ngẫu nhiên mỗi lần chạy (khoá nằm trong tệp riêng của app, MCP tự đọc — không
 * hiện ở đây, không vào cấu hình claude). Hiện lệnh `claude mcp add …` để chép, kèm cách dùng ngắn.
 */
import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import type { TrangThaiMcpNgoaiIpc } from '../shared/ipc';
import { CongTac } from './dung/BangCongCu';

const KHOI: CSSProperties = {
  display: 'block', width: '100%', boxSizing: 'border-box', margin: '6px 0 0', padding: '8px 10px', borderRadius: 6,
  background: 'var(--nen-sau)', border: '1px solid var(--vien-nhat)', color: 'var(--chu)', fontFamily: 'ui-monospace, Menlo, monospace',
  fontSize: 'var(--co-10)', whiteSpace: 'pre-wrap', wordBreak: 'break-all', userSelect: 'text',
};

export function KetNoiClaudeCode({ baoToast }: { baoToast: (m: string) => void }) {
  const [t, datT] = useState<TrangThaiMcpNgoaiIpc | null>(null);
  const [xemJson, datXemJson] = useState(false);
  const nap = useCallback(async () => datT(await window.ctlt.mcpNgoaiTrangThai()), []);
  useEffect(() => { void nap(); }, [nap]);
  if (!t) return null;
  const chep = (s: string, bao: string) => { void navigator.clipboard.writeText(s).then(() => baoToast(bao), () => baoToast('Không chép được — bôi đen rồi ⌘C.')); };
  const dat = async (bat: boolean) => {
    datT(await window.ctlt.mcpNgoaiDat(bat));
    baoToast(bat ? 'Đã bật — chép lệnh bên dưới vào Terminal.' : 'Đã tắt — Claude Code ngoài app không điều khiển được nữa.');
  };
  return (
    <section className="nhom">
      <h2>Kết nối Claude Code</h2>
      <div className="dong">
        <div className="mo-ta">
          <b>Cho Claude Code ở Terminal điều khiển app</b>
          <small>Claude Code (tài khoản Claude của bạn) dựng, sửa, xuất video bằng đúng các công cụ của Trợ lý AI — mọi thay đổi ⌘Z được. Chỉ nghe trên máy này (127.0.0.1), khoá ngẫu nhiên đổi mỗi lần mở app; app phải đang mở.</small>
        </div>
        <CongTac nhan="Kết nối Claude Code" bat={t.bat} doi={(v) => void dat(v)} />
      </div>
      {t.bat && (
        <>
          <div className="dong" style={{ display: 'block' }}>
            <div className="mo-ta">
              <b>1. Thêm vào Claude Code (một lần)</b>
              <small>Dán vào Terminal. Lệnh không chứa khoá bí mật — MCP tự đọc tệp cầu của app.{t.dungNode ? '' : ' Máy chưa có node nên dùng chính app để chạy MCP.'}</small>
            </div>
            {t.canhBao && <small className="goi-y" style={{ color: 'var(--vang)' }}>{t.canhBao}</small>}
            <code style={KHOI}>{t.lenh}</code>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button className="nut nho" onClick={() => chep(t.lenh, 'Đã chép lệnh claude mcp add.')}>Chép lệnh</button>
              <button className="nut trong nho" aria-pressed={xemJson} onClick={() => datXemJson(!xemJson)}>{xemJson ? 'Ẩn cấu hình JSON' : 'Cấu hình JSON (.mcp.json)'}</button>
              {xemJson && <button className="nut trong nho" onClick={() => chep(t.cauHinh, 'Đã chép cấu hình JSON.')}>Chép JSON</button>}
            </div>
            {xemJson && <code style={KHOI}>{t.cauHinh}</code>}
          </div>
          <div className="dong" style={{ display: 'block' }}>
            <div className="mo-ta">
              <b>2. Dùng</b>
              <small>
                Mở app (để ở khay cũng được), gõ <code>claude</code> trong Terminal rồi nói việc cần làm, vd "mở dự án Thử từ đệm, chèn tiếng cười chỗ mình vấp"
                hoặc "dựng video TikTok 30 giây từ Tự quay nói chuyện rồi xuất". Claude tự mở dự án (mo_du_an), dựng, xuất và soát.
                Gõ <code>/mcp</code> trong claude để xem kết nối; lỗi "chưa mở app" nghĩa là app đang tắt hoặc công tắc trên đang tắt.
                {' '}{t.dangNghe ? 'Cầu đang mở.' : 'Cầu chưa mở — thử tắt rồi bật lại công tắc.'}
              </small>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
