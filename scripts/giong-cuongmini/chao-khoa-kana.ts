/** Cách đọc và trọng âm tiếng Nhật của bảng chào, theo từ điển trọng âm (tra 29/12/2026). Máy tự đọc thì ngắt vụn (ベンキョオ'/シテ'/イマ'ス) và cắt đôi 十一日. */
const NGAY: Record<number, string> = {
  2: "フツカ'", 3: "ミッカ'", 4: "ヨッカ'", 5: "イ_ツカ'", 6: "ムイカ'", 7: "ナノカ'", 8: "ヨオカ'", 9: "ココノカ'", 10: "トオカ'", 11: "ジュウイチニチ'", 12: "ジュウニニチ'", 13: "ジュウサ'ンニチ", 14: "ジュ'ウヨッカ", 15: "ジュ'ウゴニチ",
  16: "ジュウロクニチ'", 17: "ジュウ_シチニチ'", 18: "ジュウハチニチ'", 19: "ジュ'ウクニチ", 20: "ハ_ツカ'", 30: "サンジュウニチ'",
};
const DUOI: Record<number, string> = { 1: "イチニチ'", 2: "ニニチ'", 3: "サ'ンニチ", 4: "ヨッカ'", 5: "ゴニチ'", 6: "ロクニチ'", 7: "_シチニチ'", 8: "ハチニチ'", 9: "クニチ'" };
const ngay = (n: number) => NGAY[n] ?? `${n > 30 ? "サ'ンジュウ" : "ニ'ジュウ"}/${DUOI[n % 10]}`;
const RIENG: Record<string, string> = {
  'chao-2': "コンバンワ'、オカエリナサイ'、キョ'オモ/オ_ツカレサマデ'_シタ", 'ngay-nhieu': "モ'オ/サンジュウニチ'/イ'ジョオ/ツズイテイマ'_ス、スゴ'イデ_ス", 'tien-do': "コレガ'/イ'マノ/ススミグ'アイデ_ス、コノチョオシデ'/イキマショ'オ", 'ngay-1': "レンゾ_クキ'ロク、イチニチメ'デ_ス",
};
export function KANA(ma: string): string | undefined {
  if (RIENG[ma]) return RIENG[ma]; const [loai, so] = ma.split('-'); const n = Number(so);
  if (loai === 'ngay' && n) return `${ngay(n)}/レンゾクデ'/ベンキョオ_シテイマ'_ス`;
  if (loai === 'them' && n) return `キョ'オモ/ベンキョオスレ'バ、${ngay(n)}/レンゾクデ'_ス`;
  return undefined;
}
