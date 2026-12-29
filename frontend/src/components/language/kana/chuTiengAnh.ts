/** Tên chữ cái viết thành tiếng: đưa thẳng "A" cho giọng máy thì nhiều giọng đọc "Capital A". */
export const TEN_CHU_EN: Record<string, string> = {
  A: 'ay', B: 'bee', C: 'see', D: 'dee', E: 'ee', F: 'eff', G: 'jee', H: 'aitch', I: 'eye', J: 'jay', K: 'kay', L: 'el', M: 'em',
  N: 'en', O: 'oh', P: 'pee', Q: 'cue', R: 'are', S: 'ess', T: 'tee', U: 'you', V: 'vee', W: 'double you', X: 'ex', Y: 'why', Z: 'zee',
};
/** Từ mẫu trong mẹo đọc, phần sau dấu gạch: "… như đang cười — see, eat, need". */
export function tuMau(note: string): string[] {
  const sau = note.split(' — ').slice(1).map((x) => x.split(/[.;(]/)[0]!.trim()).find((x) => /^[a-z]+(?:, [a-z]+)+$/i.test(x));
  return sau ? sau.split(', ').slice(0, 4) : [];
}
