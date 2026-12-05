import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from 'react-native';
import { Btn, Card, Chip, Field, Row, T } from './ui';
import { useTheme } from '../theme';
import { CATEGORIES, guessCategory } from '../utils/categories';
import {
  evenValues, expenseShares, formatMoney, toCents, toNum, uid, validateExpense,
} from '../utils/calc';

const TYPES = [
  { key: 'equal', label: 'Equally' },
  { key: 'exact', label: 'Exact amounts' },
  { key: 'percent', label: 'Percentages' },
  { key: 'shares', label: 'Shares' },
];

const suffix = { exact: '', percent: '%', shares: 'shares', equal: '' };

function initialDraft(expense, people) {
  if (expense) {
    return {
      id: expense.id,
      createdAt: expense.createdAt,
      title: expense.title,
      amount: (expense.amount / 100).toFixed(2),
      paidBy: expense.paidBy,
      splitType: expense.splitType,
      participants: [...expense.participants],
      values: { ...expense.values },
      category: expense.category || guessCategory(expense.title),
    };
  }
  return {
    title: '',
    amount: '',
    paidBy: people[0]?.id,
    splitType: 'equal',
    participants: people.map((p) => p.id),
    values: {},
    category: null,
  };
}

function build(d) {
  return {
    id: d.id || uid(),
    createdAt: d.createdAt || Date.now(),
    title: d.title.trim() || 'Expense',
    amount: toCents(d.amount),
    paidBy: d.paidBy,
    splitType: d.splitType,
    participants: d.participants,
    values: d.values,
    category: d.category || guessCategory(d.title),
  };
}

export default function ExpenseModal({ visible, expense, people, currency, onSave, onDelete, onClose }) {
  const th = useTheme();
  const [d, setD] = useState(initialDraft(null, people));
  const fmt = (c) => formatMoney(c, currency);

  useEffect(() => {
    if (visible) setD(initialDraft(expense, people));
  }, [visible, expense]);

  const set = (patch) => setD((x) => ({ ...x, ...patch }));
  const exp = build(d);
  const error = validateExpense(exp, fmt);
  const shares = expenseShares(exp);

  const setType = (type) =>
    set({ splitType: type, values: evenValues(type, d.participants, toCents(d.amount)) });

  const toggle = (id) => {
    const on = d.participants.includes(id);
    const participants = on ? d.participants.filter((x) => x !== id) : [...d.participants, id];
    const values = { ...d.values };
    if (!on && d.splitType === 'shares') values[id] = '1';
    set({ participants, values });
  };

  const sumValue = d.participants.reduce(
    (s, id) => s + (d.splitType === 'exact' ? toCents(d.values[id]) : toNum(d.values[id])),
    0
  );

  let helper = null;
  if (d.splitType === 'exact') helper = `Left to assign: ${fmt(exp.amount - sumValue)}`;
  if (d.splitType === 'percent') helper = `Total: ${Math.round(sumValue * 100) / 100}% of 100%`;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: th.overlay, justifyContent: 'flex-end' }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View
            style={{
              backgroundColor: th.bg,
              borderTopLeftRadius: 22,
              borderTopRightRadius: 22,
              maxHeight: '100%',
              width: '100%',
              maxWidth: 720,
              alignSelf: 'center',
              paddingTop: 16,
            }}
          >
            <Row style={{ justifyContent: 'space-between', paddingHorizontal: 18, marginBottom: 8 }}>
              <T size={20} weight="800">
                {expense ? 'Edit expense' : 'New expense'}
              </T>
              <Pressable onPress={onClose} hitSlop={12}>
                <T color={th.sub} weight="700">
                  Close
                </T>
              </Pressable>
            </Row>

            <ScrollView
              style={{ maxHeight: Platform.OS === 'web' ? '75vh' : undefined }}
              contentContainerStyle={{ padding: 18, paddingBottom: 30 }}
              keyboardShouldPersistTaps="handled"
            >
              <Card>
                <Field
                  label="What was it for?"
                  placeholder="Dinner, groceries, taxi…"
                  value={d.title}
                  onChangeText={(t) => set({ title: t })}
                />
                <Field
                  label={`Total amount (${currency})`}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  value={d.amount}
                  onChangeText={(t) => set({ amount: t })}
                  style={{ marginBottom: 4 }}
                />
              </Card>

              <Card>
                <T weight="700" style={{ marginBottom: 10 }}>
                  Category
                </T>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                  {CATEGORIES.map((c) => (
                    <Chip
                      key={c.key}
                      label={`${c.icon} ${c.label}`}
                      selected={exp.category === c.key}
                      onPress={() => set({ category: c.key })}
                    />
                  ))}
                </View>
              </Card>

              <Card>
                <T weight="700" style={{ marginBottom: 10 }}>
                  Paid by
                </T>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                  {people.map((p) => (
                    <Chip key={p.id} label={p.name} selected={d.paidBy === p.id} onPress={() => set({ paidBy: p.id })} />
                  ))}
                </View>
              </Card>

              <Card>
                <T weight="700" style={{ marginBottom: 10 }}>
                  Split
                </T>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                  {TYPES.map((t) => (
                    <Chip key={t.key} label={t.label} selected={d.splitType === t.key} onPress={() => setType(t.key)} />
                  ))}
                </View>

                <Row style={{ justifyContent: 'space-between', marginVertical: 8 }}>
                  <T weight="700">Between</T>
                  <Row>
                    <Pressable onPress={() => set({ participants: people.map((p) => p.id) })} style={{ marginRight: 14 }}>
                      <T color={th.primary} weight="700" size={13}>
                        Select all
                      </T>
                    </Pressable>
                    <Pressable onPress={() => set({ participants: [] })}>
                      <T color={th.primary} weight="700" size={13}>
                        None
                      </T>
                    </Pressable>
                  </Row>
                </Row>

                {people.map((p) => {
                  const on = d.participants.includes(p.id);
                  return (
                    <Row key={p.id} style={{ paddingVertical: 6 }}>
                      <Pressable onPress={() => toggle(p.id)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                        <View
                          style={{
                            width: 24, height: 24, borderRadius: 7, marginRight: 12,
                            borderWidth: 2, borderColor: on ? th.primary : th.border,
                            backgroundColor: on ? th.primary : 'transparent',
                            alignItems: 'center', justifyContent: 'center',
                          }}
                        >
                          {on && <T size={14} weight="800" color={th.primaryText}>✓</T>}
                        </View>
                        <T weight="600">{p.name}</T>
                      </Pressable>
                      {on && d.splitType !== 'equal' && (
                        <Field
                          style={{ width: 96, marginBottom: 0, marginRight: 8 }}
                          inputStyle={{ textAlign: 'right', paddingVertical: 8 }}
                          keyboardType="decimal-pad"
                          value={d.values[p.id] ?? ''}
                          onChangeText={(t) => set({ values: { ...d.values, [p.id]: t } })}
                        />
                      )}
                      {on && d.splitType !== 'equal' && suffix[d.splitType] ? (
                        <T size={12} color={th.sub} style={{ width: 44 }}>
                          {suffix[d.splitType]}
                        </T>
                      ) : null}
                      <T weight="700" color={on ? th.text : th.sub} style={{ minWidth: 76, textAlign: 'right' }}>
                        {on ? fmt(shares[p.id] || 0) : '—'}
                      </T>
                    </Row>
                  );
                })}

                {helper && (
                  <T size={13} color={th.sub} style={{ marginTop: 8 }}>
                    {helper}
                  </T>
                )}
                {d.splitType !== 'equal' && (
                  <Btn
                    small
                    variant="soft"
                    title="Reset to even split"
                    style={{ marginTop: 10, alignSelf: 'flex-start' }}
                    onPress={() => set({ values: evenValues(d.splitType, d.participants, toCents(d.amount)) })}
                  />
                )}
              </Card>

              {error && (
                <T color={th.danger} size={14} style={{ marginBottom: 12 }}>
                  {error}
                </T>
              )}
              <Btn title="Save expense" disabled={!!error} onPress={() => onSave(exp)} />
              {expense && (
                <Btn variant="danger" title="Delete expense" style={{ marginTop: 10 }} onPress={() => onDelete(expense)} />
              )}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
