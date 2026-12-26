// Kiểm tra sơ đồ luồng người dùng: đếm bước, ô bắt buộc, điểm thiếu nhánh lỗi, điểm cụt và mất dữ liệu.
const flows = [
  {
    name: 'Đăng ký (trước)',
    start: 'click_signup',
    nodes: {
      click_signup: { type: 'start', next: 'account_form' },
      account_form: { type: 'step', inputs: 3, next: 'check_email', failPoint: true },
      check_email: { type: 'decision', next: 'otp_wall', error: 'err_exists' },
      err_exists: { type: 'error' },
      otp_wall: { type: 'step', inputs: 1, next: 'extra_profile', failPoint: true },
      extra_profile: { type: 'step', inputs: 4, next: 'tour_modal' },
      tour_modal: { type: 'step', inputs: 0, next: 'done' },
      done: { type: 'end' },
    },
  },
  {
    name: 'Đăng ký (sau)',
    start: 'click_signup',
    nodes: {
      click_signup: { type: 'start', next: 'account_form' },
      account_form: { type: 'step', inputs: 2, next: 'check_email', failPoint: true, error: 'err_inline' },
      err_inline: { type: 'error', recover: 'account_form', preservesData: true },
      check_email: { type: 'decision', next: 'done', error: 'err_exists' },
      err_exists: { type: 'error', recover: 'login_prefill', preservesData: true },
      login_prefill: { type: 'end' },
      done: { type: 'end' },
    },
  },
  {
    name: 'Mua gói Pro (trước)',
    start: 'pricing',
    nodes: {
      pricing: { type: 'start', next: 'login_gate' },
      login_gate: { type: 'step', inputs: 2, next: 'home_detour', failPoint: true },
      home_detour: { type: 'step', inputs: 0, next: 'billing_addr' },
      billing_addr: { type: 'step', inputs: 5, next: 'card_form' },
      card_form: { type: 'step', inputs: 4, next: 'charge', failPoint: true },
      charge: { type: 'decision', next: 'done', error: 'err_card' },
      err_card: { type: 'error', recover: 'pricing', preservesData: false },
      done: { type: 'end' },
    },
  },
  {
    name: 'Mua gói Pro (sau)',
    start: 'pricing',
    nodes: {
      pricing: { type: 'start', next: 'auth_check' },
      auth_check: { type: 'decision', next: 'login_return', error: 'err_auth' },
      err_auth: { type: 'error', recover: 'login_return', preservesData: true },
      login_return: { type: 'step', inputs: 2, next: 'pay_step', failPoint: true, error: 'err_login' },
      err_login: { type: 'error', recover: 'login_return', preservesData: true },
      pay_step: { type: 'step', inputs: 3, next: 'charge', failPoint: true, error: 'err_net' },
      err_net: { type: 'error', recover: 'pay_step', preservesData: true },
      charge: { type: 'decision', next: 'done', error: 'err_card' },
      err_card: { type: 'error', recover: 'pay_step', preservesData: true },
      done: { type: 'end' },
    },
  },
  {
    name: 'Nộp bài (trước)',
    start: 'assignment',
    nodes: {
      assignment: { type: 'start', next: 'pick_file' },
      pick_file: { type: 'step', inputs: 3, next: 'confirm_page' },
      confirm_page: { type: 'step', inputs: 1, next: 'upload', failPoint: true },
      upload: { type: 'decision', next: 'done', error: 'err_upload' },
      err_upload: { type: 'error', recover: 'assignment', preservesData: false },
      done: { type: 'end' },
    },
  },
  {
    name: 'Nộp bài (sau)',
    start: 'assignment',
    nodes: {
      assignment: { type: 'start', next: 'pick_file' },
      pick_file: { type: 'step', inputs: 1, next: 'upload', failPoint: true, error: 'err_type' },
      err_type: { type: 'error', recover: 'pick_file', preservesData: true },
      upload: { type: 'decision', next: 'done', error: 'err_net' },
      err_net: { type: 'error', recover: 'pick_file', preservesData: true },
      done: { type: 'end' },
    },
  },
];

function audit(flow) {
  let happySteps = 0;
  let totalInputs = 0;
  let cur = flow.start;
  const seen = new Set();
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const n = flow.nodes[cur];
    if (!n) break;
    if (n.type === 'start' || n.type === 'step') {
      happySteps += 1;
      totalInputs += n.inputs || 0;
    }
    cur = n.next;
  }

  let missingError = 0;
  let deadEnds = 0;
  let dataLoss = 0;

  for (const n of Object.values(flow.nodes)) {
    if (n.failPoint || n.type === 'decision') {
      if (!n.error) missingError += 1;
    }
    if (n.type === 'error') {
      if (!n.recover) deadEnds += 1;
      else if (!n.preservesData) dataLoss += 1;
    }
  }

  const ok = missingError === 0 && deadEnds === 0 && dataLoss === 0;
  return { name: flow.name, happySteps, totalInputs, missingError, deadEnds, dataLoss, ok };
}

console.log('Luồng               | Bước | Ô nhập | Thiếu nhánh lỗi | Điểm cụt | Mất dữ liệu | Đánh giá');
console.log('--------------------+------+--------+-----------------+----------+-------------+---------');
for (const f of flows) {
  const r = audit(f);
  console.log(
    `${r.name.padEnd(19)} | ${String(r.happySteps).padStart(4)} | ${String(r.totalInputs).padStart(6)} | ${String(r.missingError).padStart(15)} | ${String(r.deadEnds).padStart(8)} | ${String(r.dataLoss).padStart(11)} | ${r.ok ? 'Đạt' : 'Chưa đạt'}`
  );
}
