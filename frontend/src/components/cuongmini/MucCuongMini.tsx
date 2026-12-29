'use client';
/** Cài đặt: CuongMini hoạt bát tới đâu. Ba nấc, đổi là có tác dụng ngay. */
import { SettingsRow } from '@/components/settings/primitives';
import { useDich } from '@/lib/useDich';
import { usePreferencesStore } from '@/store/preferencesStore';
import { CAC_MUC, docMucVui, type MucVui } from './gan/mucVui';
import './tieng/tieng.css';

export default function MucCuongMini() {
  const tr = useDich(); const muc = docMucVui(usePreferencesStore((s) => s.mucCuongMini)); const dat = usePreferencesStore((s) => s.setMucCuongMini); const nhan = tr('Độ hoạt bát của CuongMini', 'How lively CuongMini is');
  const TEN: Record<MucVui, string> = { vui: tr('Vui nhộn', 'Playful'), vua: tr('Vừa', 'Balanced'), yen: tr('Yên tĩnh', 'Calm') };
  const TA: Record<MucVui, string> = { vui: tr('Nhảy ra ăn mừng khi bạn làm đúng, an ủi khi sai, hay bày trò lúc rảnh.', 'Pops out to cheer when you are right, comforts you when you are not, and plays around in between.'), vua: tr('Chỉ nhảy ra ở mốc lớn như đúng 5 câu liền hay xong bài. Ít bày trò hơn.', 'Pops out only for big moments, like five in a row or a finished lesson. Plays around less.'), yen: tr('Đứng yên ở góc, thỉnh thoảng mới cử động, không nhảy ra.', 'Stays in the corner, moves now and then, never pops out.') };
  return <SettingsRow label={nhan} description={TA[muc]} control={<span className="cm-muc" role="radiogroup" aria-label={nhan}>{CAC_MUC.map((m) => <label key={m} data-chon={m === muc || undefined}><input type="radio" name="cm-muc" checked={m === muc} onChange={() => dat(m)} />{TEN[m]}</label>)}</span>} />;
}
