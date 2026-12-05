import { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { uid } from './utils/calc';
import { demoState } from './utils/demo';

const KEY = 'fairshare:v2'; // bumped so existing users also get the demo group once

const empty = {
  title: 'Our group',
  currency: '$',
  theme: 'system', // 'system' | 'light' | 'dark'
  people: [],
  expenses: [],
  payments: [],
  chat: [],
};

export function useStore() {
  const [state, setState] = useState(empty);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) setState({ ...empty, ...JSON.parse(raw) });
        else setState(demoState()); // first launch: show a populated demo group
      } catch (e) {}
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, ready]);

  const actions = useMemo(
    () => ({
      setTitle: (title) => setState((s) => ({ ...s, title })),
      setCurrency: (currency) => setState((s) => ({ ...s, currency })),
      setTheme: (theme) => setState((s) => ({ ...s, theme })),
      addPerson: (name) =>
        setState((s) => ({ ...s, people: [...s.people, { id: uid(), name: name.trim() }] })),
      renamePerson: (id, name) =>
        setState((s) => ({
          ...s,
          people: s.people.map((p) => (p.id === id ? { ...p, name } : p)),
        })),
      removePerson: (id) =>
        setState((s) => ({ ...s, people: s.people.filter((p) => p.id !== id) })),
      saveExpense: (exp) =>
        setState((s) => {
          const exists = s.expenses.some((e) => e.id === exp.id);
          return {
            ...s,
            expenses: exists
              ? s.expenses.map((e) => (e.id === exp.id ? exp : e))
              : [exp, ...s.expenses],
          };
        }),
      deleteExpense: (id) =>
        setState((s) => ({ ...s, expenses: s.expenses.filter((e) => e.id !== id) })),
      addPayment: (from, to, amount) =>
        setState((s) => ({
          ...s,
          payments: [{ id: uid(), from, to, amount, createdAt: Date.now() }, ...s.payments],
        })),
      deletePayment: (id) =>
        setState((s) => ({ ...s, payments: s.payments.filter((p) => p.id !== id) })),
      pushChat: (...msgs) =>
        setState((s) => ({
          ...s,
          chat: [...(s.chat || []), ...msgs.map((m) => ({ id: uid(), at: Date.now(), ...m }))].slice(-60),
        })),
      clearChat: () => setState((s) => ({ ...s, chat: [] })),
      loadDemo: () => setState((s) => ({ ...demoState(), theme: s.theme })),
      clearActivity: () => setState((s) => ({ ...s, expenses: [], payments: [] })),
      resetAll: () => setState({ ...empty, theme: 'system' }),
    }),
    []
  );

  return { state, ready, actions };
}
