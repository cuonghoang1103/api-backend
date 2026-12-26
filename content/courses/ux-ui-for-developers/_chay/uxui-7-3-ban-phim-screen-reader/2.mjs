// chay/2.mjs — Compute screen reader announcements (name, role, noise) for images and buttons.
const elements = [
  {
    caseName: 'broken-icon-btn',
    tag: 'button',
    text: '',
    ariaLabel: '',
    alt: null,
    src: null,
    purpose: 'Close dialog',
  },
  {
    caseName: 'fixed-icon-btn',
    tag: 'button',
    text: '',
    ariaLabel: 'Close dialog',
    alt: null,
    src: null,
    purpose: 'Close dialog',
  },
  {
    caseName: 'broken-no-alt',
    tag: 'img',
    text: '',
    ariaLabel: '',
    alt: null,
    src: '/uploads/IMG_4821_final.webp',
    purpose: 'Informative photo',
  },
  {
    caseName: 'broken-verbose-alt',
    tag: 'img',
    text: '',
    ariaLabel: '',
    alt: 'Image of a photo showing a student typing on a laptop keyboard',
    src: '/uploads/typing.webp',
    purpose: 'Informative photo',
  },
  {
    caseName: 'fixed-informative-alt',
    tag: 'img',
    text: '',
    ariaLabel: '',
    alt: 'Student navigating a checkout form with the Tab key',
    src: '/uploads/typing.webp',
    purpose: 'Informative photo',
  },
  {
    caseName: 'fixed-decorative-img',
    tag: 'img',
    text: '',
    ariaLabel: '',
    alt: '',
    src: '/icons/sparkle-divider.svg',
    purpose: 'Decorative divider',
  },
];

function announce(el) {
  if (el.tag === 'button') {
    const name = (el.ariaLabel || el.text).trim();
    if (!name) return { spoken: 'button', status: 'FAIL (no accessible name)' };
    return { spoken: `${name}, button`, status: 'PASS' };
  }
  if (el.tag === 'img') {
    if (el.alt === null) {
      const file = el.src.split('/').pop();
      return { spoken: `${file}, image`, status: 'FAIL (missing alt; may read filename/URL, "image", or skip)' };
    }
    if (el.alt === '') {
      return { spoken: '(skipped silently)', status: 'PASS (decorative ignored)' };
    }
    const redundant = /^(image|photo|picture|graphic)\s+of\b/i.test(el.alt.trim());
    if (redundant) {
      return { spoken: `${el.alt}, image`, status: 'WARN (redundant "Image of" prefix)' };
    }
    return { spoken: `${el.alt}, image`, status: 'PASS' };
  }
}

for (const el of elements) {
  const res = announce(el);
  console.log(`${el.caseName.padEnd(23)} -> "${res.spoken}" | ${res.status}`);
}
