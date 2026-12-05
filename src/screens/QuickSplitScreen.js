import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Card, Chip, Field, Row, T } from '../components/ui';
import { useTheme } from '../theme';
import { allocate, formatMoney, toCents, toNum } from '../utils/calc';

const TIPS = ['0', '10', '15', '18', '20'];

export default function QuickSplitScreen({ state }) {
  const th = useTheme();
  const [bill, setBill] = useState('');
  const [tax, setTax] = useState('0');
  const [tip, setTip] = useState('15');
  const [tipAfterTax, setTipAfterTax] = useState(false);
  const [count, setCount] = useState(2);
  const [roundUp, setRoundUp] = useState(false);
  const fmt = (c) => formatMoney(c, state.currency);

  const base = toCents(bill);
  const taxC = Math.round((base * toNum(tax)) / 100);
  const tipC = Math.round(((tipAfterTax ? base + taxC : base) * toNum(tip)) / 100);
  const total = base + taxC + tipC;

  let perPerson, collected;
  if (roundUp) {
    const unit = 100;
    perPerson = Math.ceil(total / count / unit) * unit;
    collected = perPerson * count;
  } else {
    const parts = allocate(total, Array(count).fill(1));
    perPerson = Math.max(...parts, 0);
    collected = total;
  }
  const pennyNote = !roundUp && total % count !== 0;

  return (
    <View>
      <Card>
        <Field
          label={`Bill before tax and tip (${state.currency})`}
          placeholder="0.00"
          keyboardType="decimal-pad"
          value={bill}
          onChangeText={setBill}
        />
        <Row style={{ alignItems: 'flex-start' }}>
          <Field label="Tax %" style={{ flex: 1, marginRight: 10 }} keyboardType="decimal-pad" value={tax} onChangeText={setTax} />
          <Field label="Tip %" style={{ flex: 1 }} keyboardType="decimal-pad" value={tip} onChangeText={setTip} />
        </Row>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {TIPS.map((t) => (
            <Chip key={t} label={`${t}%`} selected={tip === t} onPress={() => setTip(t)} />
          ))}
        </View>
        <Row style={{ marginTop: 4 }}>
          <Chip label="Tip on pre-tax bill" selected={!tipAfterTax} onPress={() => setTipAfterTax(false)} />
          <Chip label="Tip on bill + tax" selected={tipAfterTax} onPress={() => setTipAfterTax(true)} />
        </Row>
      </Card>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <T weight="700">People</T>
          <Row>
            <Stepper label="−" onPress={() => setCount((c) => Math.max(1, c - 1))} />
            <T weight="800" size={20} style={{ width: 44, textAlign: 'center' }}>
              {count}
            </T>
            <Stepper label="+" onPress={() => setCount((c) => Math.min(99, c + 1))} />
          </Row>
        </Row>
        <Row style={{ marginTop: 12 }}>
          <Chip label="Round up to whole amount" selected={roundUp} onPress={() => setRoundUp((r) => !r)} />
        </Row>
      </Card>

      <Card style={{ backgroundColor: th.primary, borderColor: th.primary }}>
        <T color={th.primaryText} size={13} weight="600">
          Each person pays
        </T>
        <T color={th.primaryText} size={40} weight="800">
          {fmt(perPerson)}
        </T>
        {pennyNote && (
          <T color={th.primaryText} size={12}>
            Some people pay a cent less so the total is exact.
          </T>
        )}
        <View style={{ height: 1, backgroundColor: th.primaryText, opacity: 0.25, marginVertical: 12 }} />
        <Line label="Bill" value={fmt(base)} />
        <Line label={`Tax (${toNum(tax)}%)`} value={fmt(taxC)} />
        <Line label={`Tip (${toNum(tip)}%)`} value={fmt(tipC)} />
        <Line label="Total" value={fmt(total)} bold />
        {roundUp && collected > total && <Line label="Extra from rounding" value={fmt(collected - total)} />}
      </Card>
    </View>
  );
}

function Stepper({ label, onPress }) {
  const th = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: th.chip, alignItems: 'center', justifyContent: 'center' }}
    >
      <T size={22} weight="700">
        {label}
      </T>
    </Pressable>
  );
}

function Line({ label, value, bold }) {
  const th = useTheme();
  return (
    <Row style={{ justifyContent: 'space-between', paddingVertical: 2 }}>
      <T color={th.primaryText} weight={bold ? '800' : '400'}>
        {label}
      </T>
      <T color={th.primaryText} weight={bold ? '800' : '600'}>
        {value}
      </T>
    </Row>
  );
}
