// All money is stored as integer cents to avoid floating point errors.

export const uid = () =>
  Math.random().toString(36).slice(2, 8) + Date.now().toString(36);

export const toNum = (v) => {
  const n = parseFloat(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

export const toCents = (v) => {
  if (v === null || v === undefined || v === '') return 0;
  const n = parseFloat(String(v).replace(',', '.').replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
};

export function formatMoney(cents, symbol = '$') {
  const neg = cents < 0;
  const abs = Math.abs(Math.round(cents));
  const whole = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const frac = String(abs % 100).padStart(2, '0');
  return `${neg ? '-' : ''}${symbol}${whole}.${frac}`;
}

// Split `total` cents by weights. Uses largest-remainder so the parts always add up exactly.
export function allocate(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (sum <= 0 || total <= 0) return weights.map(() => 0);
  const raw = weights.map((w) => (total * w) / sum);
  const base = raw.map(Math.floor);
  let rem = total - base.reduce((a, b) => a + b, 0);
  const order = raw
    .map((r, i) => [r - base[i], i])
    .sort((a, b) => b[0] - a[0]);
  for (let k = 0; rem > 0 && k < order.length; k++, rem--) base[order[k][1]]++;
  return base;
}

export function evenValues(type, ids, amountCents) {
  const v = {};
  if (!ids.length) return v;
  if (type === 'shares') ids.forEach((id) => (v[id] = '1'));
  if (type === 'percent') {
    const a = allocate(10000, ids.map(() => 1));
    ids.forEach((id, i) => (v[id] = String(a[i] / 100)));
  }
  if (type === 'exact') {
    const a = allocate(amountCents, ids.map(() => 1));
    ids.forEach((id, i) => (v[id] = (a[i] / 100).toFixed(2)));
  }
  return v;
}

export function expenseShares(e) {
  const ids = e.participants || [];
  const vals = e.values || {};
  const out = {};
  if (!ids.length) return out;
  let amts;
  if (e.splitType === 'exact') amts = ids.map((id) => toCents(vals[id]));
  else if (e.splitType === 'percent' || e.splitType === 'shares')
    amts = allocate(e.amount, ids.map((id) => Math.max(0, toNum(vals[id]))));
  else amts = allocate(e.amount, ids.map(() => 1));
  ids.forEach((id, i) => (out[id] = amts[i]));
  return out;
}

export function validateExpense(e, fmt) {
  if (!(e.amount > 0)) return 'Enter an amount greater than zero.';
  if (!e.paidBy) return 'Choose who paid.';
  if (!e.participants.length) return 'Select at least one person to split with.';
  const vals = e.values || {};
  if (e.splitType === 'exact') {
    const sum = e.participants.reduce((s, id) => s + toCents(vals[id]), 0);
    if (sum !== e.amount)
      return `Amounts must add up to ${fmt(e.amount)} (currently ${fmt(sum)}).`;
  }
  if (e.splitType === 'percent') {
    const sum = e.participants.reduce((s, id) => s + toNum(vals[id]), 0);
    if (Math.abs(sum - 100) > 0.009)
      return `Percentages must add up to 100 (currently ${Math.round(sum * 100) / 100}).`;
  }
  if (e.splitType === 'shares') {
    const sum = e.participants.reduce((s, id) => s + toNum(vals[id]), 0);
    if (sum <= 0) return 'Give at least one person a share greater than zero.';
  }
  return null;
}

export function computeBalances(people, expenses, payments) {
  const m = {};
  people.forEach((p) => (m[p.id] = { paid: 0, owed: 0, sent: 0, received: 0, net: 0 }));
  expenses.forEach((e) => {
    if (m[e.paidBy]) m[e.paidBy].paid += e.amount;
    Object.entries(expenseShares(e)).forEach(([id, c]) => {
      if (m[id]) m[id].owed += c;
    });
  });
  payments.forEach((p) => {
    if (m[p.from]) m[p.from].sent += p.amount;
    if (m[p.to]) m[p.to].received += p.amount;
  });
  Object.values(m).forEach((b) => (b.net = b.paid - b.owed + b.sent - b.received));
  return m;
}

// Greedy: the biggest debtor pays the biggest creditor. Keeps transfers few.
export function suggestSettlements(balances) {
  const cr = [];
  const db = [];
  Object.entries(balances).forEach(([id, b]) => {
    if (b.net > 0) cr.push({ id, amt: b.net });
    else if (b.net < 0) db.push({ id, amt: -b.net });
  });
  const out = [];
  while (cr.length && db.length) {
    cr.sort((a, b) => b.amt - a.amt);
    db.sort((a, b) => b.amt - a.amt);
    const x = Math.min(cr[0].amt, db[0].amt);
    out.push({ from: db[0].id, to: cr[0].id, amount: x });
    cr[0].amt -= x;
    db[0].amt -= x;
    if (cr[0].amt === 0) cr.shift();
    if (db.length && db[0].amt === 0) db.shift();
  }
  return out;
}

export function buildSummary(state, balances, settlements, fmt) {
  const name = (id) => state.people.find((p) => p.id === id)?.name || 'Unknown';
  const total = state.expenses.reduce((s, e) => s + e.amount, 0);
  const lines = [`${state.title}`, `Total spent: ${fmt(total)}`, ''];
  lines.push('Expenses:');
  state.expenses.forEach((e) =>
    lines.push(`- ${e.title}: ${fmt(e.amount)} (paid by ${name(e.paidBy)})`)
  );
  lines.push('', 'Balances:');
  state.people.forEach((p) => {
    const n = balances[p.id]?.net || 0;
    lines.push(
      `- ${p.name}: ${n === 0 ? 'settled' : n > 0 ? `gets back ${fmt(n)}` : `owes ${fmt(-n)}`}`
    );
  });
  lines.push('', 'To settle up:');
  if (!settlements.length) lines.push('- All settled');
  settlements.forEach((s) => lines.push(`- ${name(s.from)} pays ${name(s.to)} ${fmt(s.amount)}`));
  return lines.join('\n');
}
