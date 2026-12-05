import React from 'react';
import { Alert, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { AVATAR_COLORS, useTheme } from '../theme';

export function T({ children, style, size = 15, weight = '400', color, ...rest }) {
  const th = useTheme();
  return (
    <Text style={[{ fontSize: size, fontWeight: weight, color: color || th.text }, style]} {...rest}>
      {children}
    </Text>
  );
}

export function Card({ children, style }) {
  const th = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: th.card,
          borderRadius: 18,
          padding: 18,
          marginBottom: 14,
          borderWidth: 1,
          borderColor: th.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Btn({ title, onPress, variant = 'primary', disabled, small, style }) {
  const th = useTheme();
  const bg =
    variant === 'primary' ? th.primary : variant === 'danger' ? 'transparent' : th.chip;
  const fg =
    variant === 'primary' ? th.primaryText : variant === 'danger' ? th.danger : th.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        {
          backgroundColor: bg,
          paddingVertical: small ? 8 : 13,
          paddingHorizontal: small ? 12 : 18,
          borderRadius: 12,
          alignItems: 'center',
          opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
          borderWidth: variant === 'danger' ? 1 : 0,
          borderColor: th.danger,
        },
        style,
      ]}
    >
      <T weight="700" size={small ? 13 : 15} color={fg}>
        {title}
      </T>
    </Pressable>
  );
}

export function Field({ label, style, inputStyle, ...rest }) {
  const th = useTheme();
  return (
    <View style={[{ marginBottom: 12 }, style]}>
      {label ? (
        <T size={13} weight="600" color={th.sub} style={{ marginBottom: 6 }}>
          {label}
        </T>
      ) : null}
      <TextInput
        placeholderTextColor={th.sub}
        {...rest}
        style={[
          {
            backgroundColor: th.input,
            borderColor: th.border,
            borderWidth: 1,
            borderRadius: 12,
            paddingHorizontal: 14,
            paddingVertical: Platform.OS === 'web' ? 11 : 10,
            fontSize: 16,
            color: th.text,
          },
          inputStyle,
        ]}
      />
    </View>
  );
}

export function Chip({ label, selected, onPress }) {
  const th = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 20,
        marginRight: 8,
        marginBottom: 8,
        backgroundColor: selected ? th.primary : th.chip,
      }}
    >
      <T size={14} weight="600" color={selected ? th.primaryText : th.text}>
        {label}
      </T>
    </Pressable>
  );
}

export function Row({ children, style }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>{children}</View>;
}

export function Empty({ title, hint }) {
  const th = useTheme();
  return (
    <View style={{ alignItems: 'center', padding: 28 }}>
      <T weight="700" size={17} style={{ marginBottom: 6, textAlign: 'center' }}>
        {title}
      </T>
      <T color={th.sub} style={{ textAlign: 'center' }}>
        {hint}
      </T>
    </View>
  );
}

// Alert.alert with buttons doesn't work on web, so branch.
export function confirmAction(title, message, onConfirm, confirmLabel = 'Confirm') {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}

export function notice(title, message) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

export function Avatar({ name = '?', size = 38, index }) {
  const th = useTheme();
  const i = index ?? (name.charCodeAt(0) || 0);
  const color = AVATAR_COLORS[i % AVATAR_COLORS.length];
  return (
    <View
      style={{
        width: size, height: size, borderRadius: size / 2,
        backgroundColor: color + '22', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <Text style={{ color, fontWeight: '800', fontSize: size * 0.42 }}>
        {name.trim().charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}

export function Bar({ pct, color }) {
  const th = useTheme();
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: th.chip, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(2, Math.min(100, pct))}%`, height: 8, borderRadius: 4, backgroundColor: color || th.primary }} />
    </View>
  );
}

export function Segmented({ options, value, onChange }) {
  const th = useTheme();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: th.chip, borderRadius: 12, padding: 4, marginBottom: 14 }}>
      {options.map((o) => {
        const on = value === o.key;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            style={{ flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: 'center', backgroundColor: on ? th.card : 'transparent' }}
          >
            <T size={14} weight={on ? '800' : '600'} color={on ? th.text : th.sub}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}
