import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Btn, Card, Chip, Field, Row, T, confirmAction, notice } from '../components/ui';
import { useTheme } from '../theme';

const CURRENCIES = ['$', '€', '£', '₹', '¥', '₩', 'R$', '₽', '₺', 'AED', 'CHF', 'Rs'];

export default function GroupScreen({ state, actions }) {
  const th = useTheme();
  const [name, setName] = useState('');

  const add = () => {
    const n = name.trim();
    if (!n) return;
    if (state.people.some((p) => p.name.toLowerCase() === n.toLowerCase())) {
      notice('Name already used', 'Use a different name so you can tell people apart.');
      return;
    }
    actions.addPerson(n);
    setName('');
  };

  const remove = (p) => {
    const inUse =
      state.expenses.some((e) => e.paidBy === p.id || e.participants.includes(p.id)) ||
      state.payments.some((x) => x.from === p.id || x.to === p.id);
    if (inUse) {
      notice(
        `Can't remove ${p.name || 'this person'}`,
        'They appear in expenses or payments. Delete those first.'
      );
      return;
    }
    actions.removePerson(p.id);
  };

  return (
    <View>
      <Card>
        <Field label="Group or event name" value={state.title} onChangeText={actions.setTitle} />
        <T size={13} weight="600" color={th.sub} style={{ marginBottom: 8 }}>
          Currency
        </T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {CURRENCIES.map((c) => (
            <Chip key={c} label={c} selected={state.currency === c} onPress={() => actions.setCurrency(c)} />
          ))}
        </View>
      </Card>

      <Card>
        <T weight="700" size={17} style={{ marginBottom: 12 }}>
          People ({state.people.length})
        </T>
        <Row style={{ alignItems: 'flex-start' }}>
          <Field
            style={{ flex: 1, marginBottom: 0, marginRight: 10 }}
            placeholder="Add a name"
            value={name}
            onChangeText={setName}
            onSubmitEditing={add}
            returnKeyType="done"
          />
          <Btn title="Add" onPress={add} disabled={!name.trim()} />
        </Row>
        <View style={{ marginTop: 12 }}>
          {state.people.length === 0 && (
            <T color={th.sub}>Add everyone who shares costs. You need at least two people.</T>
          )}
          {state.people.map((p) => (
            <Row
              key={p.id}
              style={{ borderTopWidth: 1, borderTopColor: th.border, paddingVertical: 4 }}
            >
              <TextInput
                value={p.name}
                onChangeText={(t) => actions.renamePerson(p.id, t)}
                onBlur={() => actions.renamePerson(p.id, p.name.trim() || 'Unnamed')}
                style={{ flex: 1, fontSize: 16, color: th.text, paddingVertical: 10 }}
              />
              <Pressable onPress={() => remove(p)} hitSlop={10} style={{ padding: 8 }}>
                <T color={th.danger} weight="700">
                  Remove
                </T>
              </Pressable>
            </Row>
          ))}
        </View>
      </Card>

      <Card>
        <T weight="700" size={17} style={{ marginBottom: 10 }}>
          Appearance
        </T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {['system', 'light', 'dark'].map((m) => (
            <Chip
              key={m}
              label={m[0].toUpperCase() + m.slice(1)}
              selected={state.theme === m}
              onPress={() => actions.setTheme(m)}
            />
          ))}
        </View>
      </Card>

      <Card>
        <T weight="700" size={17} style={{ marginBottom: 6 }}>
          Demo data
        </T>
        <T color={th.sub} size={13} style={{ marginBottom: 10 }}>
          Load a sample "Goa Trip" group with people and expenses.
        </T>
        <Btn
          variant="soft"
          title="Load demo group"
          onPress={() => confirmAction('Load demo?', 'This replaces the current group data.', actions.loadDemo, 'Load')}
        />
      </Card>

      <Card>
        <T weight="700" size={17} style={{ marginBottom: 10 }}>
          Start over
        </T>
        <Btn
          variant="danger"
          title="Clear expenses and payments"
          style={{ marginBottom: 10 }}
          onPress={() =>
            confirmAction('Clear all activity?', 'Keeps your people, removes every expense and payment.', actions.clearActivity, 'Clear')
          }
        />
        <Btn
          variant="danger"
          title="Reset everything"
          onPress={() =>
            confirmAction('Reset everything?', 'Removes people, expenses, payments and settings.', actions.resetAll, 'Reset')
          }
        />
      </Card>
    </View>
  );
}
