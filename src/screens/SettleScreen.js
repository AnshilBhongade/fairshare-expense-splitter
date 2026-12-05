import React, { useMemo, useState } from 'react';
import { Platform, Share, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Btn, Card, Empty, Row, T, confirmAction } from '../components/ui';
import { useTheme } from '../theme';
import { buildSummary, computeBalances, formatMoney, suggestSettlements } from '../utils/calc';

export default function SettleScreen({ state, actions }) {
  const th = useTheme();
  const [msg, setMsg] = useState('');
  const fmt = (c) => formatMoney(c, state.currency);
  const name = (id) => state.people.find((p) => p.id === id)?.name || 'Unknown';

  const balances = useMemo(
    () => computeBalances(state.people, state.expenses, state.payments),
    [state]
  );
  const settlements = useMemo(() => suggestSettlements(balances), [balances]);
  const summary = buildSummary(state, balances, settlements, fmt);

  const flash = (t) => {
    setMsg(t);
    setTimeout(() => setMsg(''), 2200);
  };

  const copy = async () => {
    try {
      await Clipboard.setStringAsync(summary);
      flash('Summary copied');
    } catch (e) {
      flash('Could not copy');
    }
  };

  const share = async () => {
    try {
      if (Platform.OS === 'web') {
        if (typeof navigator !== 'undefined' && navigator.share) await navigator.share({ text: summary });
        else await copy();
      } else {
        await Share.share({ message: summary });
      }
    } catch (e) {}
  };

  if (state.people.length < 2 || (state.expenses.length === 0 && state.payments.length === 0)) {
    return (
      <Card>
        <Empty title="Nothing to settle yet" hint="Add people and expenses, then come back to see who owes whom." />
      </Card>
    );
  }

  return (
    <View>
      <Card>
        <T weight="700" size={17} style={{ marginBottom: 6 }}>
          Settle up
        </T>
        {settlements.length === 0 ? (
          <T color={th.get} weight="700">
            Everyone is square.
          </T>
        ) : (
          settlements.map((s, i) => (
            <Row
              key={i}
              style={{ justifyContent: 'space-between', paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: th.border }}
            >
              <View style={{ flex: 1, paddingRight: 8 }}>
                <T weight="600">
                  {name(s.from)} pays {name(s.to)}
                </T>
                <T weight="800" size={18} color={th.owe}>
                  {fmt(s.amount)}
                </T>
              </View>
              <Btn small variant="soft" title="Mark paid" onPress={() => actions.addPayment(s.from, s.to, s.amount)} />
            </Row>
          ))
        )}
      </Card>

      <Card>
        <T weight="700" size={17} style={{ marginBottom: 6 }}>
          Balances
        </T>
        {state.people.map((p, i) => {
          const b = balances[p.id] || { paid: 0, owed: 0, net: 0 };
          const label = b.net === 0 ? 'settled' : b.net > 0 ? 'gets back' : 'owes';
          return (
            <View key={p.id} style={{ paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: th.border }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <T weight="700">{p.name}</T>
                <T weight="800" color={b.net > 0 ? th.get : b.net < 0 ? th.owe : th.sub}>
                  {label} {b.net !== 0 ? fmt(Math.abs(b.net)) : ''}
                </T>
              </Row>
              <T size={13} color={th.sub}>
                Paid {fmt(b.paid)} · Share {fmt(b.owed)}
              </T>
            </View>
          );
        })}
      </Card>

      {state.payments.length > 0 && (
        <Card>
          <T weight="700" size={17} style={{ marginBottom: 6 }}>
            Payments made
          </T>
          {state.payments.map((p, i) => (
            <Row
              key={p.id}
              style={{ justifyContent: 'space-between', paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: th.border }}
            >
              <View style={{ flex: 1 }}>
                <T>
                  {name(p.from)} paid {name(p.to)} {fmt(p.amount)}
                </T>
                <T size={12} color={th.sub}>
                  {new Date(p.createdAt).toLocaleDateString()}
                </T>
              </View>
              <Btn
                small
                variant="danger"
                title="Undo"
                onPress={() => confirmAction('Undo payment?', 'The balance will be restored.', () => actions.deletePayment(p.id), 'Undo')}
              />
            </Row>
          ))}
        </Card>
      )}

      <Row>
        <Btn title="Copy summary" variant="soft" onPress={copy} style={{ flex: 1, marginRight: 10 }} />
        <Btn title="Share" onPress={share} style={{ flex: 1 }} />
      </Row>
      {msg ? (
        <T color={th.sub} style={{ textAlign: 'center', marginTop: 10 }}>
          {msg}
        </T>
      ) : null}
    </View>
  );
}
