// Measures scannability and extraneous cognitive load on two sample HTML snippets (English).
const snippets = [
  {
    name: 'A. Wall of text (broken)',
    containerCh: 108,
    html: `
      <div class="card">
        <p>Welcome to your account billing overview where you can inspect your current subscription tier, review invoice history, update payment credentials, enable priority email assistance, and explore annual team bundles. Please note that your active Pro plan renews automatically every month at 199,000 VND unless you submit a cancellation request before the renewal date, and discounts apply only to annual invoices. You may also refer teammates or download PDF receipts at any time from the links below.</p>
        <button>Upgrade to Annual</button>
        <button>Add Team Seats</button>
        <button>Enable Priority Support</button>
        <a href="#">Download PDF</a>
        <a href="#">Refer a friend</a>
        <a href="#">Billing terms</a>
        <a href="#">Cancel plan</a>
      </div>
    `,
    keyTerms: ['199,000', 'Pro', 'Cancel'],
  },
  {
    name: 'B. F-pattern scannable (fixed)',
    containerCh: 62,
    html: `
      <section class="card">
        <h3>Pro plan: 199,000 VND / month</h3>
        <ul>
          <li><strong>Renews:</strong> 15th of each month, auto-billed to Visa ending 4242.</li>
          <li><strong>Invoices:</strong> PDF receipts available in Billing history.</li>
          <li><strong>Cancel anytime:</strong> Takes effect at the end of the current period.</li>
        </ul>
        <button class="primary">Keep Pro plan</button>
        <button class="secondary">Cancel plan</button>
      </section>
    `,
    keyTerms: ['199,000', 'Pro', 'Cancel'],
  },
];

const strip = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const words = (s) => (s ? s.split(/\s+/).length : 0);

function analyze(item) {
  const blocks = [...item.html.matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => strip(m[2]));
  const maxWords = Math.max(0, ...blocks.map(words));
  const headings = [...item.html.matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi)].map((m) => strip(m[1]));
  const anchors = [...headings, ...item.html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((m) =>
    typeof m === 'string' ? m : strip(m[1])
  );
  const actions = (item.html.match(/<(button|a)\b/gi) ?? []).length;

  const frontZone = anchors
    .map((line) => line.split(/\s+/).slice(0, 3).join(' ').toLowerCase())
    .join(' ');
  const keysFrontLoaded = item.keyTerms.filter((k) => frontZone.includes(k.toLowerCase())).length;

  const lineNote = item.containerCh >= 45 && item.containerCh <= 65 ? 'within 45 to 65 ch' : 'over 65 ch';
  return {
    name: item.name,
    containerCh: item.containerCh,
    lineNote,
    maxWords,
    anchors: anchors.length,
    actions,
    keysFrontLoaded: `${keysFrontLoaded}/${item.keyTerms.length}`,
  };
}

for (const s of snippets) {
  const r = analyze(s);
  console.log(
    `${r.name}\n` +
      `  Declared width: ${r.containerCh} ch (${r.lineNote}), longest block: ${r.maxWords} words\n` +
      `  Scan anchors (headings and list items): ${r.anchors}, competing actions: ${r.actions}, key terms in first 3 words: ${r.keysFrontLoaded}`
  );
}
