/**
 * "Bộ não" của Trợ lý AI: Claude Code trên máy (`claude -p`, tài khoản Claude của người dùng) | CuongMini (máy chủ
 * cuongthai.com, mã kết nối của app). Máy không có claude CLI ⇒ tự chọn CuongMini. App không cầm khoá LLM nào.
 */
import { useEffect, useState } from 'react';

export type NaoTroLy = 'claude' | 'cuongmini';

const KHOA = 'ctlt-tro-ly-nao';

export interface TrangThaiNao {
  /** Bộ não sẽ dùng cho câu tới (đã xét cái nào có trên máy). */
  dung: NaoTroLy;
  coClaude: boolean | null;
  coMayChu: boolean | null;
  chon(n: NaoTroLy): void;
}

/** `coClaude` = kết quả `troLyCo()` của TroLyAi (null = đang dò). */
export function useNaoTroLy(coClaude: boolean | null): TrangThaiNao {
  const [muon, datMuon] = useState<NaoTroLy | null>(() => {
    const x = localStorage.getItem(KHOA);
    return x === 'claude' || x === 'cuongmini' ? x : null;
  });
  const [coMayChu, datCoMayChu] = useState<boolean | null>(null);
  useEffect(() => { void window.ctlt.troLyMayChuCo().then((r) => datCoMayChu(r.co), () => datCoMayChu(false)); }, []);
  // Người dùng chọn gì thì theo, trừ khi cái đó không có mà cái kia có. Chưa chọn ⇒ Claude Code nếu có, không thì CuongMini.
  let dung: NaoTroLy = muon ?? (coClaude === false ? 'cuongmini' : 'claude');
  if (dung === 'claude' && coClaude === false && coMayChu) dung = 'cuongmini';
  if (dung === 'cuongmini' && coMayChu === false && coClaude) dung = 'claude';
  return {
    dung, coClaude, coMayChu,
    chon: (n) => { datMuon(n); localStorage.setItem(KHOA, n); },
  };
}

export function ChonNaoTroLy({ nao, khoa }: { nao: TrangThaiNao; khoa?: boolean }) {
  const muc: Array<{ id: NaoTroLy; ten: string; co: boolean | null; goiY: string }> = [
    { id: 'claude', ten: 'Claude Code trên máy', co: nao.coClaude, goiY: 'Chạy Claude Code cài trên máy này, tài khoản Claude của bạn' },
    { id: 'cuongmini', ten: 'CuongMini (máy chủ)', co: nao.coMayChu, goiY: 'Chạy trên máy chủ cuongthai.com bằng mã kết nối của app — không cần cài gì' },
  ];
  return (
    <div className="phan-doan" role="group" aria-label="Bộ não của trợ lý">
      {muc.map((m) => (
        <button
          key={m.id} aria-pressed={nao.dung === m.id} disabled={khoa || m.co === false}
          title={m.co === false ? (m.id === 'claude' ? 'Máy này chưa cài Claude Code' : 'Chưa dán mã kết nối máy chủ (Cài đặt)') : m.goiY}
          onClick={() => nao.chon(m.id)}
        >{m.ten}</button>
      ))}
    </div>
  );
}
