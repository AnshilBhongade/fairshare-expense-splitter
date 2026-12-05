import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Avatar, Card, Empty, Row, T, confirmAction } from '../components/ui';
import ExpenseModal from '../components/ExpenseModal';
import { useTheme } from '../theme';
import { formatMoney } from '../utils/calc';
import { catOf, guessCategory } from '../utils/categories';

const typeLabel = { equal: 'split equally', exact: 'exact amounts', percent: 'by percentage', shares: 'by shares' };

export default function ExpensesScreen({ state, actions, editing, setEditing }) {
  const th = useTheme();
  const fmt = (c) => formatMoney(c, state.currency);
  const name = (id) => state.people.find((p) => p.id === id)?.name || 'Unknown';
  const total = state.expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <View>
      {state.people.length < 2 ? (
        <Card>
          <Empty title="Add at least two people first" hint="Open the Group tab and add everyone who shares costs." />
        </Card>
      ) : (
        <>
          <View style={{ backgroundColor: th.primary, borderRadius: 22, padding: 22, marginBottom: 18 }}>
            <T color={th.primaryText} size={13} weight="600" style={{ opacity: 0.8 }}>
              Total spent
            </T>
            <T color={th.primaryText} size={38} weight="800" style={{ marginTop: 2 }}>
              {fmt(total)}
            </T>
            <T color={th.primaryText} size={13} style={{ opacity: 0.85 }}>
              {state.expenses.length} expense{state.expenses.length === 1 ? '' : 's'} · about {fmt(Math.round(total / state.people.length))} per person
            </T>
          </View>

          {state.expenses.length === 0 && (
            <Card>
              <Empty title="No expenses yet" hint="Tap “Add expense” to record who paid and who shares it." />
            </Card>
          )}

          {state.expenses.map((e) => (
            <Pressable key={e.id} onPress={() => setEditing(e)}>
              <Card style={{ marginBottom: 10 }}>
                <Row>
                  <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: th.chip, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <T size={21}>{catOf(e.category || guessCategory(e.title)).icon}</T>
                  </View>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <T weight="700" size={16} numberOfLines={1}>
                      {e.title}
                    </T>
                    <T color={th.sub} size={13} style={{ marginTop: 2 }}>
                      {name(e.paidBy)} paid · {e.participants.length} people · {new Date(e.createdAt).toLocaleDateString()}
                    </T>
                  </View>
                  <T weight="800" size={16}>
                    {fmt(e.amount)}
                  </T>
                </Row>
              </Card>
            </Pressable>
          ))}
        </>
      )}

      <ExpenseModal
        visible={!!editing}
        expense={editing && editing !== 'new' ? editing : null}
        people={state.people}
        currency={state.currency}
        onClose={() => setEditing(null)}
        onSave={(exp) => {
          actions.saveExpense(exp);
          setEditing(null);
        }}
        onDelete={(exp) =>
          confirmAction('Delete expense?', `“${exp.title}” will be removed.`, () => {
            actions.deleteExpense(exp.id);
            setEditing(null);
          }, 'Delete')
        }
      />
    </View>
  );
}
