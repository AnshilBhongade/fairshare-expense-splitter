export const CATEGORIES = [
  { key: 'food', label: 'Food', icon: '🍽️', words: ['dinner', 'lunch', 'breakfast', 'food', 'restaurant', 'cafe', 'coffee', 'snack', 'drink', 'pizza', 'groceries', 'grocery', 'bar', 'shack'] },
  { key: 'stay', label: 'Stay', icon: '🏨', words: ['hotel', 'rent', 'room', 'stay', 'airbnb', 'hostel', 'villa', 'resort'] },
  { key: 'transport', label: 'Travel', icon: '🚕', words: ['cab', 'taxi', 'uber', 'ola', 'fuel', 'petrol', 'flight', 'train', 'bus', 'scooter', 'bike', 'toll', 'ticket'] },
  { key: 'fun', label: 'Fun', icon: '🎉', words: ['movie', 'party', 'game', 'sports', 'ride', 'show', 'club', 'water', 'trek', 'museum', 'entry'] },
  { key: 'shop', label: 'Shopping', icon: '🛍️', words: ['shopping', 'gift', 'clothes', 'souvenir', 'market'] },
  { key: 'other', label: 'Other', icon: '🧾', words: [] },
];

export const catOf = (key) => CATEGORIES.find((c) => c.key === key) || CATEGORIES[CATEGORIES.length - 1];

export function guessCategory(title = '') {
  const t = title.toLowerCase();
  const hit = CATEGORIES.find((c) => c.words.some((w) => t.includes(w)));
  return hit ? hit.key : 'other';
}
