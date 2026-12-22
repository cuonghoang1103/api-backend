'use client';

import type { NN } from './chu';

export default function NutNN({ nn, doi }: { nn: NN; doi: (n: NN) => void }) {
  return (
    <div className="doi" role="group" aria-label={nn === 'vi' ? 'Ngôn ngữ' : 'Language'}>
      {(['vi', 'en'] as const).map((k) => (
        <button key={k} type="button" lang={k} className={nn === k ? 'bat' : ''} aria-pressed={nn === k} onClick={() => doi(k)}>{k === 'vi' ? 'Tiếng Việt' : 'English'}</button>
      ))}
    </div>
  );
}
