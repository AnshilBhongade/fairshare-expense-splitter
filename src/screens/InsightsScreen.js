import React, { useMemo } from 'react';
import { View } from 'react-native';
import { Avatar, Bar, Card, Empty, Row, T } from '../components/ui';
import { useTheme, AVATAR_COLORS } from '../theme';
import { computeBalances, formatMoney } from '../utils/calc';
import { catOf, guessCategory } from '../utils/categories';

export default function InsightsScreen({ state }) {
  const th = useTheme();
  const fmt = (c) => formatMoney(c, state.currency);
  const total = state.expenses.reduce((s, e) => s + e.amount, 0);
  const balances = useMemo(() => computeBalances(state.people, state.expenses, state.payments), [state]);

  const byCat = useMemo(() => {
    const m = {};
    state.expenses.forEach((e) => {
      const k = e.category || guessCategory(e.title);
      m[k] = (m[k] || 0) + e.amount;
    });
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  }, [state.expenses]);

  if (!state.expenses.length) {
    return (
      <Card>
        <Empty title="No data yet" hint="Add a few expenses to see charts and insights." />
      </Card>
    );
  }

  const maxPaid = Math.max(1, ...state.people.map((p) => balances[p.id]?.paid || 0));
  const top = [...state.expenses].sort((a, b) => b.amount - a.amount)[0];

  return (
    <View>
      <Row style={{ marginBottom: 14 }}>
        {[
          ['Total', fmt(total)],
          ['Per person', fmt(Math.round(total / Math.max(1, state.people.length)))],
          ['Expenses', String(state.expenses.length)],
        ].map(([k, v], i) => (
          <View key={k} style={{ flex: 1, marginRight: i < 2 ? 10 : 0 }}>
            <View style={{ backgroundColor: th.card, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: th.border }}>
              <T size={12} weight="600" color={th.sub}>{k}</T>
              <T size={19} weight="800" numberOfLines={1} adjustsFontSizeToFit style={{ marginTop: 4 }}>{v}</T>
            </View>
          </View>
        ))}
      </Row>

      <Card>
        <T weight="800" size={16} style={{ marginBottom: 14 }}>By category</T>
        {byCat.map(([k, v]) => {
          const c = catOf(k);
          return (
            <View key={k} style={{ marginBottom: 14 }}>
              <Row style={{ justifyContent: 'space-between', marginBottom: 6 }}>
                <T weight="600">{c.icon}  {c.label}</T>
                <T weight="700">{fmt(v)} <T color={th.sub} size={12}>· {Math.round((v / total) * 100)}%</T></T>
              </Row>
              <Bar pct={(v / total) * 100} />
            </View>
          );
        })}
      </Card>

      <Card>
        <T weight="800" size={16} style={{ marginBottom: 14 }}>Who paid</T>
        {state.people.map((p, i) => {
          const paid = balances[p.id]?.paid || 0;
          return (
            <Row key={p.id} style={{ marginBottom: 14 }}>
              <Avatar name={p.name} index={i} size={34} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Row style={{ justifyContent: 'space-between', marginBottom: 6 }}>
                  <T weight="600">{p.name}</T>
                  <T weight="700">{fmt(paid)}</T>
                </Row>
                <Bar pct={(paid / maxPaid) * 100} color={AVATAR_COLORS[i % AVATAR_COLORS.length]} />
              </View>
            </Row>
          );
        })}
      </Card>

      <Card>
        <T size={12} weight="600" color={th.sub}>Biggest expense</T>
        <Row style={{ justifyContent: 'space-between', marginTop: 4 }}>
          <T weight="700" size={16}>{catOf(top.category || guessCategory(top.title)).icon}  {top.title}</T>
          <T weight="800" size={16}>{fmt(top.amount)}</T>
        </Row>
      </Card>
    </View>
  );
}
