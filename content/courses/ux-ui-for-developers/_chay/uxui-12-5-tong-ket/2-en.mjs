// chay/2-en.mjs — Score two portfolio case study drafts on estimated reading time,
// 3-minute interview pacing, and 5-part evidence coverage.

const READ_WPM = 230;
const TALK_WPM = 140;
const TARGET_WORDS_MIN = 400;
const TARGET_WORDS_MAX = 750;
const INTERVIEW_MIN_SEC = 150;
const INTERVIEW_MAX_SEC = 180;

const drafts = [
  {
    label: 'Draft A (tool and visual diary)',
    words: 1240,
    talkWords: 630,
    evidence: {
      baselineMetric: false,
      userResearchQuote: false,
      designTradeoff: false,
      a11yAndCodeProof: true,
      measuredDelta: false,
    },
  },
  {
    label: 'Draft B (capstone case study)',
    words: 540,
    talkWords: 390,
    evidence: {
      baselineMetric: true,
      userResearchQuote: true,
      designTradeoff: true,
      a11yAndCodeProof: true,
      measuredDelta: true,
    },
  },
];

for (let i = 0; i < drafts.length; i++) {
  const d = drafts[i];
  const readSec = Math.round((d.words / READ_WPM) * 60);
  const talkSec = Math.round((d.talkWords / TALK_WPM) * 60);
  const flags = Object.values(d.evidence);
  const evidenceCount = flags.filter(Boolean).length;
  const lengthOk = d.words >= TARGET_WORDS_MIN && d.words <= TARGET_WORDS_MAX;
  const talkStatus =
    talkSec < INTERVIEW_MIN_SEC
      ? `short by ${INTERVIEW_MIN_SEC - talkSec}s`
      : talkSec > INTERVIEW_MAX_SEC
        ? `over budget by ${talkSec - INTERVIEW_MAX_SEC}s`
        : 'fits 150 to 180s';

  if (i > 0) console.log('');
  console.log(d.label);
  console.log(
    `  Written length: ${d.words.toLocaleString('en-US')} words (~${readSec}s read at ${READ_WPM} wpm, ${lengthOk ? 'within 400 to 750 words' : 'too long for 400 to 750 words'})`
  );
  console.log(
    `  3-minute pitch: ${d.talkWords.toLocaleString('en-US')} spoken words (~${talkSec}s at ${TALK_WPM} wpm, ${talkStatus})`
  );
  console.log(
    `  Evidence blocks: ${evidenceCount}/${flags.length} (baseline, research, trade-off, code and a11y, delta)`
  );
}
