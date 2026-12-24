/**
 * Bảy bạn ở làng CuongMini (24/12/2026): cùng bộ xương với CuongMini nên có đủ mọi tư thế, mỗi bạn giữ dáng nhận ra được của mình:
 * coder đầu màn hình có ăng-ten · tutor mũ tốt nghiệp · researcher cú máy một mắt · reviewer viên nhộng đeo kính, nơ cổ · translator thạch bạc hà · builder mũ bảo hộ, bánh xích ·
 * buddy tròn màu mật ong (đây là id; tên hiển thị ở home/landing/agentWorld/agents.ts). Toạ độ 168×165 như dang.ts: mặt quanh (84,75), thân tâm (84,122).
 */
import type { CSSProperties, ReactNode } from 'react';
import type { KieuMat } from '../dang';
import { MatRobot } from '../hinhRobot';
import type { Da } from '../RobotKhop';

/** `cuongmini` để diễn chung trong cảnh nhóm: không có lớp da, dùng đúng bản vẽ gốc. */
export type AiDienVien = TenBan | 'cuongmini';
export type TenBan = 'coder' | 'tutor' | 'researcher' | 'reviewer' | 'translator' | 'builder' | 'buddy';
export const CAC_BAN: readonly TenBan[] = ['coder', 'translator', 'tutor', 'buddy', 'researcher', 'reviewer', 'builder'];

const MUC = '#2b2747'; const L = { strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;
const mau = (sang: string, tay: string, mat: string) => ({ '--cmr-body-light': sang, '--cmr-tay': tay, '--cmr-eye': mat }) as CSSProperties;
const doc = (id: string, a: string, b: string, c: string) => <linearGradient id={id} x1="60" y1="8" x2="108" y2="146" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={a} /><stop offset=".55" stopColor={b} /><stop offset="1" stopColor={c} /></linearGradient>;
const VO_NGA = (u: string) => <>{doc(`${u}vo`, '#ffffff', '#eeebf8', '#c3bcdf')}<linearGradient id={`${u}kinh`} x1="60" y1="40" x2="104" y2="104" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#3b3560" /><stop offset="1" stopColor="#191528" /></linearGradient></>;
const vo = (u: string) => `url(#${u}vo)`; const kinh = (u: string) => `url(#${u}kinh)`;
const ma = (x1: number, x2: number, y: number) => <><ellipse cx={x1} cy={y} rx="8" ry="4.6" fill="#ff8fb0" opacity=".42" /><ellipse cx={x2} cy={y} rx="8" ry="4.6" fill="#ff8fb0" opacity=".42" /></>;
const loa = (d: string) => <path d={d} {...L} stroke="#fff" strokeWidth="6" opacity=".85" />;
const E = 'var(--cmr-eye)';

// ── Mắt: lúc nghỉ mí hạ nhẹ, không tròn xoe ──
const CAO: Partial<Record<KieuMat, number>> = { nghi: 0.8, mo: 1, lim: 0.74, cui: 0.42, ngac: 1, buon: 0.6, gian: 0.62, lech: 0.9 };
const may = (x: number, s: number, k: KieuMat) => (k === 'ngac' ? <path d={`M${x - 8} 57 q8 -5 16 0`} {...L} stroke={E} strokeWidth="3.2" opacity=".8" /> : k === 'buon' ? <path d={`M${x - 8 * s} 60 L${x + 7 * s} 64`} {...L} stroke={E} strokeWidth="3.2" opacity=".8" /> : k === 'gian' ? <path d={`M${x - 9 * s} 66 L${x + 8 * s} 59`} {...L} stroke={E} strokeWidth="4" /> : null);
/** Hình tròn bị mí trên cắt ngang ở độ cao `mi`. */
const tronCat = (x: number, y: number, r: number, mi: number, f = E) => { const h = mi - y; if (h <= -r + 0.4) return <circle cx={x} cy={y} r={r} fill={f} />; if (h >= r) return null; const g = Math.sqrt(r * r - h * h); const t = (x - g).toFixed(1); const p = (x + g).toFixed(1); return <path d={`M${t} ${mi.toFixed(1)} A${r} ${r} 0 ${h < 0 ? 1 : 0} 0 ${p} ${mi.toFixed(1)} Q${x} ${(mi - 2.6).toFixed(1)} ${t} ${mi.toFixed(1)} z`} fill={f} />; };
const mi = (y: number, r: number, cao: number) => y - r + 2 * r * (1 - cao);
const hai = (ve: (x: number, cao: number) => ReactNode) => (k: KieuMat) => { const c = CAO[k]; if (c === undefined) return <MatRobot k={k} />; return <>{ve(65, k === 'lech' ? 1 : c)}{ve(103, k === 'lech' ? 0.5 : c)}{may(65, -1, k)}{may(103, 1, k)}</>; };
const vien = (rong: number, dai: number) => (x: number, cao: number) => { const h = Math.max(8, dai * cao); const y = 75 + dai / 2 - h; return <><rect x={x - rong / 2} y={y} width={rong} height={h} rx={Math.min(rong / 2, h / 2)} fill={E} />{cao > 0.6 && <circle cx={x + rong * 0.18} cy={y + 5.5} r="2.3" fill="#fff" opacity=".75" />}</>; };
/** Researcher: một mắt ống kính, mí hạ theo nét mặt. */
const motMat = (k: KieuMat) => {
  const c = CAO[k]; const net = { ...L, stroke: E, strokeWidth: 7 };
  if (c === undefined) return k === 'cuoi' || k === 'ngai' || k === 'ngap' ? <path d="M66 80 Q84 58 102 80" {...net} /> : k === 'nheo' ? <path d="M94 62 L72 73 L94 84" {...net} /> : k === 'chong' ? <path d="M84 75 m-2 0 a3.4 3.4 0 1 1 6 3 a9 9 0 1 1 -12 -7 a15 15 0 1 1 6 22" {...net} strokeWidth="4.6" /> : k === 'che' ? null : <path d="M66 73 Q84 88 102 73" {...net} />;
  const m = mi(74, 17, c); return <>{tronCat(84, 74, 17, m)}{tronCat(84, 75, 7.6, m, '#12101f')}{c > 0.7 && <circle cx="90.6" cy={Math.max(68, m + 5)} r="4" fill="#fff" opacity=".9" />}{k === 'gian' && <path d="M66 58 L100 64" {...net} strokeWidth="5" />}{k === 'buon' && <path d="M68 62 L98 58" {...net} strokeWidth="4" />}</>;
};
/** Mắt đen có đốm sáng, cho hai bạn không đeo kính mặt. */
const matMuc = (rx: number, ry: number) => (x: number, cao: number) => { const h = 2 * ry * cao; const y = 75 + ry - h; return <><rect x={x - rx} y={y} width={2 * rx} height={h} rx={Math.min(rx, h / 2)} fill={E} />{cao > 0.5 && <circle cx={x + rx * 0.3} cy={y + 5} r="2.8" fill="#fff" />}</>; };

const laptop = (nap: string, sang: string) => <><path d="M-28 -15 h56 a4 4 0 0 1 4 4 v25 h-64 v-25 a4 4 0 0 1 4 -4 z" fill={nap} /><path d="M-5 -4 l-6 5 l6 5 M5 -4 l6 5 l-6 5" {...L} stroke={sang} strokeWidth="3" /><rect x="-37" y="13" width="74" height="5" rx="2.5" fill="#6b6585" /></>;
const tick = <><circle r="15" fill="#34c98a" /><path d="M-6.6 .6 l4.6 4.8 l8.8 -10" {...L} stroke="#fff" strokeWidth="4.4" /></>;

const MU_TOT_NGHIEP = <><path d="M54 34 Q84 22 114 34 V45 Q84 34 54 45 z" fill="#2b2747" /><path d="M84 7 L142 23 L84 40 L26 23 z" fill="#4a4270" /><path d="M84 7 L142 23 L84 27 L26 23 z" fill="#5a5185" /><path d="M84 23 L126 28 V45" {...L} stroke="#efb431" strokeWidth="3.6" /><rect x="121.6" y="43" width="9" height="13" rx="3.6" fill="#efb431" /><circle cx="84" cy="23" r="4" fill="#efb431" /></>;
const chu = (t: string, c: string) => <><circle r="14" fill="#fff" stroke={c} strokeWidth="3.4" /><text y="6.4" textAnchor="middle" fontSize="18" fontWeight="600" fill={c}>{t}</text></>;

export const DA: Record<TenBan, Da> = {
  coder: {
    mau: mau('#f6f4fd', '#e4e0f2', '#3cc4b2'), vien: '#6f6794', dinhNghia: VO_NGA, chan: 'chan', mauChan: '#514a78', mat: hai(vien(16, 23)), vat: { laptop: laptop('#37315a', '#3cc4b2'), tick },
    than: (u) => <><rect x="50" y="101" width="68" height="42" rx="19" fill={vo(u)} /><circle cx="84" cy="123" r="7.4" fill="#3cc4b2" /><path d="M80.6 123.2 l2.4 2.4 l4.4 -5" {...L} stroke="#fff" strokeWidth="2.4" /></>,
    dau: (u) => <><path d="M84 26 V13" {...L} stroke="#b1a9d0" strokeWidth="5.4" /><circle cx="84" cy="10" r="7.6" fill="#3cc4b2" /><circle cx="21" cy="66" r="8" fill="#2fa899" /><circle cx="147" cy="66" r="8" fill="#2fa899" /><rect x="24" y="23" width="120" height="87" rx="29" fill={vo(u)} />{loa('M36 45 Q41 33 60 31.6')}</>,
    man: (u) => <><rect x="37" y="41" width="94" height="60" rx="20" fill={kinh(u)} />{ma(47, 121, 92)}</>, lung: () => <path d="M62 56 H106 M62 68 H106 M62 80 H92" {...L} stroke="#a79fc8" strokeWidth="5" />,
  },
  tutor: {
    mau: mau('#f8f5fc', '#e6e0f0', '#efb431'), vien: '#6f6794', dinhNghia: VO_NGA, chan: 'chan', mauChan: '#514a78', mat: hai((x, c) => <>{tronCat(x, 75, 10.4, mi(75, 10.4, c))}{c > 0.6 && <circle cx={x + 3.2} cy={77 - 5 * c} r="2.4" fill="#fff" opacity=".8" />}</>),
    than: (u) => <><path d="M50 122 Q50 101 84 101 Q118 101 118 122 Q118 143 84 143 Q50 143 50 122 z" fill={vo(u)} /><path d="M72 103 L84 118 L96 103" {...L} stroke="#e2704f" strokeWidth="5" /><circle cx="84" cy="121" r="4.6" fill="#efb431" /></>,
    dau: (u, khongMu) => <><circle cx="84" cy="68" r="45" fill={vo(u)} />{loa('M50 54 Q56 40 70 34.5')}{!khongMu && MU_TOT_NGHIEP}</>,
    man: (u) => <><ellipse cx="84" cy="76" rx="38" ry="25" fill={kinh(u)} />{ma(49, 119, 90)}</>, oMat: 'translate(84 76) scale(.86) translate(-84 -76)', oMieng: 'translate(0 -1)',
    vat: { mu: <g transform="translate(-84 -26)">{MU_TOT_NGHIEP}</g>, que2: <><path d="M0 4 L20 -34" {...L} stroke="#b07a3c" strokeWidth="4.6" /><circle cx="20.6" cy="-35" r="4" fill="#ef6070" /></>, sachGiang: <g transform="rotate(-6)"><rect x="-18" y="-14" width="36" height="28" rx="4" fill="#e2704f" /><rect x="-15" y="-11.6" width="30" height="23" rx="2.4" fill="#fff4dc" /><path d="M0 -11 V11 M-11 -5 h7 M-11 1 h7 M4.4 -5 h7 M4.4 1 h7" {...L} stroke="#d9b48a" strokeWidth="2" /></g> },
  },
  researcher: {
    mau: mau('#f4f6fe', '#dfe4f5', '#5f9df0'), vien: '#66709c', dinhNghia: VO_NGA, chan: 'khong', tay: 19, mat: motMat,
    than: (u) => <><path d="M46 112 Q46 98 84 98 Q122 98 122 112 Q122 146 84 146 Q46 146 46 112 z" fill={vo(u)} /><rect x="70" y="121" width="28" height="10" rx="5" fill="#a9c8f6" /></>,
    dau: (u) => <><rect x="79" y="6" width="10" height="16" rx="4" fill="#b1a9d0" /><ellipse cx="84" cy="6" rx="32" ry="4.6" fill="#d3dcfa" stroke="#a9b7e8" strokeWidth="1.6" /><path d="M44 44 L33 12 L68 27 z M124 44 L135 12 L100 27 z" fill={vo(u)} stroke="#d5d0ea" strokeWidth="2" strokeLinejoin="round" /><path d="M45 34 L39.6 19 L56 26 z M123 34 L128.4 19 L112 26 z" fill="#9cc2f7" /><path d="M32 68 Q32 20 84 20 Q136 20 136 68 Q136 112 84 112 Q32 112 32 68 z" fill={vo(u)} />{loa('M43 56 Q48 38 64 31.5')}</>,
    man: (u) => <><circle cx="84" cy="66" r="28.5" fill={kinh(u)} stroke="#5f9df0" strokeWidth="6" />{ma(47, 121, 94)}</>, oMat: 'translate(84 66) scale(.92) translate(-84 -74)', oMieng: 'translate(0 9)', mauMieng: MUC, lung: () => <path d="M60 60 q8 8 16 0 q8 8 16 0 q8 8 16 0 M68 76 q8 8 16 0 q8 8 16 0" {...L} stroke="#a9b7e8" strokeWidth="4.4" />,
    vat: { kinhLup: <><path d="M0 2 L6 -14" {...L} stroke="#8a5a38" strokeWidth="6.4" /><circle cx="11" cy="-27" r="14" fill="#dcefff" fillOpacity=".55" stroke="#5f9df0" strokeWidth="4.4" /><path d="M4 -31 a8 8 0 0 1 6 -5" {...L} stroke="#fff" strokeWidth="3" /></>, sao2: <path d="M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6 z" fill="#ffd166" /> },
  },
  reviewer: {
    mau: mau('#faf4fa', '#e9e0ee', '#ee7088'), vien: '#7c6790', dinhNghia: VO_NGA, chan: 'chan', mauChan: '#514a78', mat: hai((x, c) => tronCat(x, 75, 9.4, mi(75, 9.4, c))),
    than: (u) => <><path d="M46 96 H122 V118 Q122 144 84 144 Q46 144 46 118 z" fill={vo(u)} /><path d="M66 106 L82 114 L66 122 z M102 106 L86 114 L102 122 z" fill="#ee7088" stroke="#ee7088" strokeWidth="3" strokeLinejoin="round" /><circle cx="84" cy="114" r="5" fill="#d9526c" /></>,
    dau: (u) => <><path d="M84 22 V10" {...L} stroke="#b1a9d0" strokeWidth="5.4" /><circle cx="84" cy="8.6" r="7" fill="#ee7088" /><path d="M43 60 Q43 17 84 17 Q125 17 125 60 V104 Q104 110 84 110 Q64 110 43 104 z" fill={vo(u)} />{loa('M53 46 Q57 31 70 26.5')}</>,
    man: (u) => <><rect x="49" y="39" width="70" height="42" rx="21" fill={kinh(u)} />{ma(56, 112, 92)}</>, oMat: 'translate(84 61) scale(.82) translate(-84 -75)', oMieng: 'translate(0 -1)', mauMieng: MUC, lung: () => <path d="M66 50 H102 M66 62 H102" {...L} stroke="#c1b2cc" strokeWidth="5" />,
    kinh: <g fill="none" stroke="#f3f0fb" strokeWidth="3.4"><circle cx="68.4" cy="61" r="13.6" /><circle cx="99.6" cy="61" r="13.6" /><path d="M82 60 q2 -2 4 0" /></g>,
    vat: { bangKep: <g transform="rotate(4)"><rect x="-17" y="-21" width="34" height="42" rx="4" fill="#bd8152" /><rect x="-13" y="-15" width="26" height="32" rx="1.6" fill="#fff" /><rect x="-7" y="-25" width="14" height="8" rx="2.6" fill="#6b6585" /><path d="M-8 -7 h10 M-8 0 h7" {...L} stroke="#cfc6de" strokeWidth="2.4" /></g>, dau1: <path d="M-3 7 l5 5 l9 -11" {...L} stroke="#ee7088" strokeWidth="4.4" />, diem10: <><rect x="-24" y="-17" width="48" height="33" rx="6" fill="#fff" stroke="#ee7088" strokeWidth="3.6" /><path d="M-10 -7 l5 -3 V8 M9 -10.4 a6 9 0 1 0 .1 0" {...L} stroke="#ee7088" strokeWidth="4" /></>, butDo: <path d="M0 0 L9 -17" {...L} stroke="#ee7088" strokeWidth="5" /> },
  },
  translator: {
    mau: mau('#a5f0cf', '#55cfa0', '#143d31'), vien: '#127a5a', dinhNghia: (u) => doc(`${u}vo`, '#d3fae7', '#72e3b6', '#22a87e'), chan: 'khong', mat: hai(matMuc(8, 10.5)),
    than: (u) => <><path d="M42 104 Q84 88 126 104 Q138 128 136 150 Q128 157 116 152.6 Q104 158 92 153.4 Q78 158 66 153 Q50 158 32 150 Q30 128 42 104 z" fill={vo(u)} /><circle cx="54" cy="126" r="4" fill="#fff" opacity=".5" /><circle cx="110" cy="137" r="5.4" fill="#fff" opacity=".3" /></>,
    dau: (u) => <><path d="M86 22 Q86 6 101 1 Q102 16 86 22 z" fill="#2fb685" /><path d="M83 22 Q81 9 67 6 Q69 19 83 22 z" fill="#72e3b6" /><path d="M36 98 Q34 18 84 18 Q134 18 132 98 Q130 114 84 114 Q38 114 36 98 z" fill={vo(u)} /><ellipse cx="58" cy="42" rx="8" ry="14" fill="#fff" opacity=".6" transform="rotate(28 58 42)" /><circle cx="46" cy="64" r="3.6" fill="#fff" opacity=".6" /></>,
    man: () => ma(46, 122, 91), mauMieng: '#143d31', oMieng: 'translate(0 1)',
    vat: { chuA: chu('A', '#5f9df0'), chuNhat: chu('あ', '#ee7088'), chuTrung: chu('文', '#efb431') },
  },
  builder: {
    mau: mau('#f6f3fd', '#e4dff2', '#9f88f0'), vien: '#6f6794', dinhNghia: VO_NGA, chan: 'xich', mat: hai(vien(14, 20)),
    than: (u) => <><rect x="46" y="100" width="76" height="42" rx="15" fill={vo(u)} />{([['#f6bd2e', 63], ['#5f9df0', 84], ['#34c98a', 105]] as const).map(([c, x]) => <rect key={x} x={x - 6.4} y="115" width="12.8" height="12.8" rx="3.6" fill={c} />)}</>,
    xich: <><rect x="38" y="135" width="92" height="23" rx="11.5" fill={MUC} /><rect x="41.5" y="138.4" width="85" height="16.2" rx="8.1" fill="none" stroke="#7a7398" strokeWidth="2.6" strokeDasharray="5 5.4" />{[56, 75, 93, 112].map((x) => <circle key={x} cx={x} cy="146.5" r="5" fill="#918ab0" />)}</>,
    dau: (u) => <><rect x="33" y="30" width="102" height="80" rx="28" fill={vo(u)} /><path d="M34 45 Q34 9 84 9 Q134 9 134 45 z" fill="#f9c23a" /><path d="M46 31 Q52 18 68 15" {...L} stroke="#fff1bf" strokeWidth="5" /><path d="M76 10 h16 V44 h-16 z" fill="#f0a11e" /><rect x="24" y="40" width="120" height="10.6" rx="5.3" fill="#f0a11e" /></>,
    man: (u) => <><rect x="42" y="55" width="84" height="42" rx="19" fill={kinh(u)} />{ma(47, 121, 98)}</>, oMat: 'translate(84 75) scale(.92) translate(-84 -75)', oMieng: 'translate(16.8 18) scale(.8)',
    vat: { the: <g transform="rotate(5)"><rect x="-19" y="-32" width="38" height="33" rx="4" fill="#fde28a" /><path d="M-11 -21 h22 M-11 -13 h14" {...L} stroke="#c58a2c" strokeWidth="3.2" /><circle cy="-31" r="3.6" fill="#9f88f0" /></g>, bua: <><path d="M0 6 L0 -26" {...L} stroke="#b07a3c" strokeWidth="5.6" /><rect x="-15" y="-38" width="30" height="14" rx="4" fill="#77709a" /></>, khoi: <><rect x="-15" y="-13" width="30" height="26" rx="5" fill="#5f9df0" /><path d="M-8 -4 h16 M-8 4 h10" {...L} stroke="#fff" strokeWidth="3" /></>, toe: <path d="M-17 -5 L-25 -11 M17 -5 L25 -11 M0 -13 V-22" {...L} stroke="#f9c23a" strokeWidth="4" /> },
  },
  buddy: {
    mau: mau('#ffcf7a', '#f3a63a', '#3a2414'), vien: '#a8601a', dinhNghia: (u) => doc(`${u}vo`, '#ffdf9b', '#ffbd55', '#e58f28'), chan: 'chan', mat: hai(matMuc(7.4, 9.4)),
    than: (u) => <><path d="M46 118 Q46 98 84 98 Q122 98 122 118 Q122 146 84 146 Q46 146 46 118 z" fill={vo(u)} /><path d="M60 124 Q60 107 84 107 Q108 107 108 124 Q108 141 84 141 Q60 141 60 124 z" fill="#fff0cf" /></>,
    dau: (u) => <><path d="M62 28 Q58 16 50 13 M106 28 Q110 16 118 13" {...L} stroke="#d07f22" strokeWidth="5.6" /><rect x="42" y="4" width="13" height="13" rx="3.6" fill="#ffe9b8" /><rect x="113" y="4" width="13" height="13" rx="3.6" fill="#ffe9b8" /><path d="M30 70 Q30 22 84 22 Q138 22 138 70 Q138 112 84 112 Q30 112 30 70 z" fill={vo(u)} />{loa('M43 56 Q49 38 66 33')}</>,
    man: () => ma(47, 121, 89), mauMieng: '#3a2414', oMieng: 'translate(0 -3)', lung: () => <path d="M60 52 h48 M54 68 h60 M60 84 h48" {...L} stroke="#d98a2b" strokeWidth="5.4" opacity=".6" />,
    vat: { laptop: laptop('#4a4468', '#ffbd55'), xien: <><path d="M0 0 L30 -20" {...L} stroke="#8a5a38" strokeWidth="4" /><rect x="24" y="-31" width="17" height="15" rx="5" fill="#fff6e6" stroke="#e8c79b" strokeWidth="1.8" transform="rotate(-34 32 -23)" /></> },
  },
};
