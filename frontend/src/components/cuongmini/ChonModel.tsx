'use client';

/**
 * Ô chọn model của CuongMini, một bản cho mọi khung: khung nổi, gia sư bài học, trang /chat (24/12/2026).
 * Số câu còn lại lấy từ máy chủ (useKhoLuotModel). Khách bấm model cần tài khoản thì lời mời hiện ngay dưới dòng đó, không đẩy sang trang khác.
 */
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, Lock } from 'lucide-react';
import { SELECTABLE_CHAT_MODELS, getChatModel, useChatModelStore } from '@/lib/aiChatModels';
import { CON_IT, gioCoLai, modelGui, tinhTrang, useKhoLuotModel } from '@/lib/cuongmini/luotModel';
import { usePro } from '@/hooks/usePro';
import { useAuthStore } from '@/store/authStore';
import { useNgonNguGiaSu } from '@/components/academy/giaSu/chuGiaSu';
import './khungCuongMini.css';

const TA: Record<string, readonly [string, string]> = {
  'cuongmini-3.11': ['Nhanh, trả lời được hầu hết câu hỏi', 'Fast, handles most questions'], 'cuongmini-pro': ['Thông minh hơn, cho việc hằng ngày', 'Smarter, for everyday work'],
  'cuongmini-pro-2': ['Viết, code, phân tích, đọc ảnh và tệp', 'Writing, code, analysis, images and files'], 'cuongmini-max': ['Bài khó, đọc tệp dài', 'Hard problems, long files'],
};

/** Lượt còn lại và model sẽ gửi đi, dùng chung cho mọi khung. */
export function useModelCuongMini() {
  const { modelId, setModelId } = useChatModelStore(); const { isPro } = usePro(); const dn = useAuthStore((s) => s.isAuthenticated); const { luot, co, nap } = useKhoLuotModel(); const truoc = useRef<boolean | null>(null);
  useEffect(() => { const doi = truoc.current !== null && truoc.current !== dn; truoc.current = dn; void nap(doi); }, [dn, nap]);
  return { luot, co, id: modelGui(luot, co === true, modelId, isPro), chon: setModelId, isPro, dn, nap };
}

export default function ChonModel({ khoa = false, cho = 'up', className = '' }: { khoa?: boolean; cho?: 'up' | 'down'; className?: string }) {
  const en = useNgonNguGiaSu() === 'en'; const L = (vi: string, e: string) => (en ? e : vi); const { luot, co, id, chon, isPro, nap } = useModelCuongMini();
  const [mo, datMo] = useState(false); const [xin, datXin] = useState<string | null>(null); const ref = useRef<HTMLDivElement>(null); const bang = useRef<HTMLDivElement>(null);
  const dong = useCallback(() => { datMo(false); datXin(null); }, []);
  useEffect(() => {
    if (!mo) return undefined; void nap(true);
    const ngoai = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) dong(); }; const phim = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); dong(); } };
    document.addEventListener('pointerdown', ngoai); document.addEventListener('keydown', phim, true); return () => { document.removeEventListener('pointerdown', ngoai); document.removeEventListener('keydown', phim, true); };
  }, [mo, dong, nap]);
  /* Bảng luôn nằm trọn trong màn hình: lệch phải thì kéo về trái, thiếu chỗ phía muốn mở thì lật sang phía kia. */
  useLayoutEffect(() => {
    const b = bang.current; const g = ref.current; if (!mo || !b || !g) return undefined;
    const dat = () => {
      const r = g.getBoundingClientRect(); const rong = b.offsetWidth; const tren = r.top - 16; const duoi = window.innerHeight - r.bottom - 16; b.style.maxHeight = 'none'; const cao = b.offsetHeight;
      const len = cho === 'up' ? tren >= cao || tren >= duoi : duoi < cao && tren > duoi;
      b.dataset.cho = len ? 'up' : 'down'; b.style.maxHeight = `${Math.max(180, len ? tren : duoi)}px`; b.style.left = `${Math.min(0, window.innerWidth - 12 - (r.left + rong))}px`;
    };
    dat(); window.addEventListener('resize', dat); return () => window.removeEventListener('resize', dat);
  }, [mo, cho, xin, luot]);
  const cua = (m: string) => luot?.model.find((x) => x.id === m); const dang = cua(id); const it = dang?.con != null && dang.con <= CON_IT ? dang.con : null; const gioiHan = luot?.model.filter((m) => m.gioiHan !== null) ?? [];
  return (
    <div ref={ref} className={`cmm ${className}`}>
      <button type="button" className="cmm-nut" disabled={khoa} aria-haspopup="menu" aria-expanded={mo} onClick={() => (mo ? dong() : datMo(true))} data-testid="chon-model">
        {getChatModel(id).label}{it !== null && <em>{it > 0 ? L(`còn ${it} câu`, `${it} left`) : L('hết lượt', 'used up')}</em>}<ChevronDown size={13} aria-hidden />
      </button>
      {mo && (
        <div ref={bang} className="cmm-bang" data-cho={cho} role="menu" aria-label={L('Chọn model', 'Choose a model')}>
          {SELECTABLE_CHAT_MODELS.map((m) => {
            const x = cua(m.id); const t = co ? tinhTrang(luot, m.id) : m.tier !== 'default' && !isPro ? 'pro' : 'duoc'; const con = x?.con ?? null; const khoaLai = t === 'dangNhap' || t === 'xacThuc' || t === 'pro';
            const phai = t === 'dangNhap' ? <em><Lock size={11} aria-hidden />{L('Cần đăng nhập', 'Sign in')}</em> : t === 'xacThuc' ? <em><Lock size={11} aria-hidden />{L('Cần xác thực email', 'Verify email')}</em> : t === 'pro' ? <em><Lock size={11} aria-hidden />Pro</em>
              : t === 'het' ? <em data-it="">{L('Hết lượt', 'Used up')}</em> : con !== null ? <em data-it={con <= CON_IT ? '' : undefined}>{L(`Còn ${con} câu`, `${con} left`)}</em> : co ? <em>{L('Không giới hạn', 'Unlimited')}</em> : null;
            const n = x?.gioiHan;
            return (
              <div key={m.id}>
                <button type="button" className="cmm-muc" role="menuitemradio" aria-checked={m.id === id} onClick={() => { if (khoaLai) datXin(xin === m.id ? null : m.id); else { chon(m.id); dong(); } }}>
                  <i aria-hidden /><b>{m.label}</b>{phai}<small>{TA[m.id]?.[en ? 1 : 0] ?? m.desc}</small>
                  {con !== null && !!n && con <= CON_IT && <span className="cmm-vach" aria-hidden>{Array.from({ length: n }, (_, i) => <u key={i} data-c={i < con ? '' : undefined} />)}</span>}
                </button>
                {xin === m.id && (
                  <div className="cmm-xin">
                    {t === 'dangNhap' ? L(`Tài khoản miễn phí được hỏi ${n ? `${n} câu` : ''} mỗi ngày với model này.`, `A free account gets ${n ? `${n} questions` : 'questions'} a day with this model.`)
                      : t === 'xacThuc' ? L('Xác thực email xong là dùng được model này mỗi ngày.', 'Verify your email to use this model every day.') : L('Model này dành cho tài khoản Pro.', 'This model is for Pro accounts.')}
                    <div className="cmk-nut">
                      <Link className="cmk-chinh" href={t === 'dangNhap' ? '/login' : t === 'xacThuc' ? '/settings' : '/pro'} onClick={dong}>{t === 'dangNhap' ? L('Đăng nhập', 'Sign in') : t === 'xacThuc' ? L('Mở Cài đặt', 'Open Settings') : L('Nâng cấp tài khoản Pro', 'Upgrade to a Pro account')}</Link>
                      <button type="button" className="cmk-phu" onClick={() => datXin(null)}>{L('Để sau', 'Not now')}</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {co && luot && !luot.khach && gioiHan.length > 0 && (
            <p className="cmm-chan">{L('Mỗi ngày: ', 'Each day: ')}{gioiHan.map((m) => `${getChatModel(m.id).label.replace('CuongMini ', '')} ${m.gioiHan}`).join(', ')}{L(' câu. Tính lại lúc ', ' questions. Resets at ')}{gioCoLai(luot.tinhLaiLuc, en)}. {L('Tài khoản Pro không giới hạn.', 'Pro accounts have no limit.')}</p>
          )}
        </div>
      )}
    </div>
  );
}
