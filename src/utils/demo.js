import { uid } from './calc';

export function demoState() {
  const names = ['Aarav', 'Priya', 'Rohan', 'Sneha'];
  const people = names.map((name) => ({ id: uid(), name }));
  const [a, p, r, s] = people.map((x) => x.id);
  const all = [a, p, r, s];
  const day = 86400000;
  const now = Date.now();
  const ex = (title, rupees, paidBy, participants, category, ago, splitType = 'equal', values = {}) => ({
    id: uid(), createdAt: now - ago * day, title, amount: rupees * 100,
    paidBy, splitType, participants, values, category,
  });
  return {
    title: 'Goa Trip 🌴',
    currency: '₹',
    theme: 'system',
    people,
    expenses: [
      ex('Beach villa (3 nights)', 12000, a, all, 'stay', 5),
      ex('Dinner at beach shack', 3600, p, all, 'food', 4),
      ex('Scooter rental', 2400, r, [a, r, s], 'transport', 3),
      ex('Groceries', 1850, s, all, 'food', 3),
      ex('Water sports', 6400, p, all, 'fun', 2, 'shares', { [a]: '1', [p]: '1', [r]: '2', [s]: '1' }),
      ex('Airport cab', 1500, a, all, 'transport', 1),
    ],
    payments: [],
    chat: [],
  };
}
