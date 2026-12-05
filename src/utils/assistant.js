// Offline rule-based assistant: understands plain-English commands about the group.
import { computeBalances, formatMoney, suggestSettlements, toCents, uid } from './calc';
import { CATEGORIES, catOf, guessCategory } from './categories';

export const SUGGESTIONS = [
  'Who owes whom?',
  'Total spent',
  'Spending by category',
  'Biggest expense',
  'Add 900 for pizza paid by Priya',
  'Help',
];

const HELP = [
  'I can answer and act in plain English. Try:',
  '• "Who owes whom?" / "Balances"',
  '• "Total spent" / "Spending by category"',
  '• "How much did Rohan pay?" / "What does Sneha owe?"',
  '• "How much on food?"',
  '• "Add 1200 for dinner paid by Aarav"',
  '• "Add 600 for cab paid by Priya split between Priya and Rohan"',
  '• "Sneha paid Aarav 500" (records a settlement)',
  '• "Delete last expense"',
].join('\n');

export function reply(input, state, actions) {
  const text = input.trim();
  const q = text.toLowerCase();
  const fmt = (c) => formatMoney(c, state.currency);
  const people = state.people;
  const nameOf = (id) => people.find((p) => p.id === id)?.name || 'Someone';
  const balances = computeBalances(people, state.expenses, state.payments);
  const settlements = suggestSettlements(balances);
  const total = state.expenses.reduce((s, e) => s + e.amount, 0);

  // people mentioned, in order of appearance
  const mentioned = people
    .map((p) => ({ p, i: q.search(new RegExp(`\\b${p.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`)) }))
    .filter((x) => x.i >= 0)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.p);

  if (!people.length) return 'Add some people in the Group tab first, then I can help.';
  if (/^(hi|hello|hey|help|\?)\b/.test(q) || q.includes('what can you do')) return HELP;

  // settlement payment: "<A> paid <B> 500"
  const pay = q.match(/^(.+?)\s+(?:paid|pays|gave|sent)\s+(.+?)\s+(?:[^\d\s]{0,3})?(\d+(?:[.,]\d+)?)\s*$/);
  if (pay && mentioned.length >= 2) {
    const from = mentioned.find((m) => pay[1].includes(m.name.toLowerCase()));
    const to = mentioned.find((m) => pay[2].includes(m.name.toLowerCase()));
    if (from && to && from.id !== to.id) {
      const amt = toCents(pay[3]);
      actions.addPayment(from.id, to.id, amt);
      return `Recorded: ${from.name} paid ${to.name} ${fmt(amt)}. Balances are updated.`;
    }
  }

  // delete last
  if (/(delete|remove|undo).*(last|latest).*(expense)?/.test(q)) {
    const last = state.expenses[0];
    if (!last) return 'There are no expenses to delete.';
    actions.deleteExpense(last.id);
    return `Deleted "${last.title}" (${fmt(last.amount)}).`;
  }

  // add expense
  if (/\b(add|spent|bought|record|log)\b/.test(q) || /\bpaid (?:by|for)\b/.test(q) || (/\bpaid\b/.test(q) && /\bfor\b/.test(q))) {
    const am = q.match(/(\d+(?:[.,]\d+)?)/);
    if (am) {
      const amount = toCents(am[1]);
      const tm = text.match(/\b(?:for|on)\s+(?:a\s+|an\s+|the\s+)?(.+?)(?=\s+(?:paid|split|between|among|with|by|shared)\b|$)/i);
      let title = tm ? tm[1].trim() : '';
      title = title.replace(/^\W+|\W+$/g, '');
      title = title ? title[0].toUpperCase() + title.slice(1) : 'Expense';

      let payer;
      const pb = q.match(/paid by\s+(\w+)/) || q.match(/^(\w+)\s+paid/);
      if (pb) payer = people.find((p) => p.name.toLowerCase() === pb[1]);
      if (!payer && mentioned.length) payer = mentioned[0];
      if (!payer) return `Who paid for it? Try: "Add ${am[1]} for ${title.toLowerCase()} paid by ${people[0].name}".`;

      let parts = people;
      const spm = q.match(/\b(?:split|between|among|shared with|with)\b(.*)$/);
      const sp = spm ? spm[1] : null;
      if (sp) {
        const sel = people.filter((p) => new RegExp(`\\b${p.name.toLowerCase()}\\b`).test(sp));
        if (sel.length) parts = sel;
      }
      const e = {
        id: uid(), createdAt: Date.now(), title, amount, paidBy: payer.id,
        splitType: 'equal', participants: parts.map((p) => p.id), values: {},
        category: guessCategory(title),
      };
      actions.saveExpense(e);
      const per = Math.round(amount / parts.length);
      return `Added ${catOf(e.category).icon} ${title}: ${fmt(amount)} paid by ${payer.name}, split between ${parts.length === people.length ? 'everyone' : parts.map((p) => p.name).join(', ')} (about ${fmt(per)} each).`;
    }
  }

  // category spend
  const cat = CATEGORIES.find((c) => c.key !== 'other' && (q.includes(c.label.toLowerCase()) || c.words.some((w) => new RegExp(`\\b${w}\\b`).test(q))));
  if (cat && /(how much|spend|spent|cost)/.test(q)) {
    const sum = state.expenses.filter((e) => (e.category || guessCategory(e.title)) === cat.key).reduce((s, e) => s + e.amount, 0);
    return `${cat.icon} ${cat.label}: ${fmt(sum)} (${total ? Math.round((sum / total) * 100) : 0}% of ${fmt(total)}).`;
  }
  if (/categor|breakdown/.test(q)) {
    const by = {};
    state.expenses.forEach((e) => { const k = e.category || guessCategory(e.title); by[k] = (by[k] || 0) + e.amount; });
    const rows = Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${catOf(k).icon} ${catOf(k).label}: ${fmt(v)}`);
    return rows.length ? `Spending by category:\n${rows.join('\n')}` : 'No expenses yet.';
  }

  // person-specific
  if (mentioned.length === 1 && /(owe|owes|owed|get|back|balance|paid|pay|spent|share)/.test(q)) {
    const p = mentioned[0];
    const b = balances[p.id];
    const status = b.net === 0 ? 'is all settled' : b.net > 0 ? `gets back ${fmt(b.net)}` : `owes ${fmt(-b.net)}`;
    const todo = settlements.filter((s) => s.from === p.id || s.to === p.id)
      .map((s) => (s.from === p.id ? `pay ${nameOf(s.to)} ${fmt(s.amount)}` : `receive ${fmt(s.amount)} from ${nameOf(s.from)}`));
    return `${p.name} paid ${fmt(b.paid)} and their share is ${fmt(b.owed)}, so ${p.name} ${status}.${todo.length ? `\nSuggested: ${todo.join(' and ')}.` : ''}`;
  }

  if (/(who owes|owes whom|settle|balance|square|even)/.test(q)) {
    if (!settlements.length) return 'Everyone is square. Nothing to settle.';
    return `To settle up (${settlements.length} payment${settlements.length > 1 ? 's' : ''}):\n` +
      settlements.map((s) => `• ${nameOf(s.from)} pays ${nameOf(s.to)} ${fmt(s.amount)}`).join('\n');
  }
  if (/(total|how much).*(spent|spend|cost)|^total/.test(q) || q.includes('total')) {
    return `Total spent: ${fmt(total)} across ${state.expenses.length} expenses, about ${fmt(Math.round(total / people.length))} per person.`;
  }
  if (/(biggest|largest|highest|most expensive)/.test(q)) {
    const e = [...state.expenses].sort((a, b) => b.amount - a.amount)[0];
    return e ? `Biggest expense: ${e.title} at ${fmt(e.amount)}, paid by ${nameOf(e.paidBy)}.` : 'No expenses yet.';
  }
  if (/(last|latest|recent)/.test(q)) {
    const e = state.expenses[0];
    return e ? `Latest: ${e.title}, ${fmt(e.amount)}, paid by ${nameOf(e.paidBy)}.` : 'No expenses yet.';
  }
  if (/(who paid the most|top spender|paid the most)/.test(q)) {
    const top = [...people].sort((a, b) => balances[b.id].paid - balances[a.id].paid)[0];
    return `${top.name} paid the most: ${fmt(balances[top.id].paid)}.`;
  }
  if (/(who|people|members|group)/.test(q)) return `Group "${state.title}": ${people.map((p) => p.name).join(', ')}.`;

  return `I didn't quite get that. ${HELP}`;
}
