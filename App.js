import React, { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, View, useColorScheme, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemeContext, palettes } from './src/theme';
import { useStore } from './src/store';
import { Btn, Segmented, T } from './src/components/ui';
import GroupScreen from './src/screens/GroupScreen';
import ExpensesScreen from './src/screens/ExpensesScreen';
import SettleScreen from './src/screens/SettleScreen';
import QuickSplitScreen from './src/screens/QuickSplitScreen';
import InsightsScreen from './src/screens/InsightsScreen';
import ChatScreen from './src/screens/ChatScreen';

const TABS = [
  { key: 'expenses', label: 'Expenses', icon: '🧾' },
  { key: 'insights', label: 'Insights', icon: '📊' },
  { key: 'chat', label: 'Assistant', icon: '💬' },
  { key: 'settle', label: 'Settle', icon: '🤝' },
  { key: 'group', label: 'Group', icon: '👥' },
];

export default function App() {
  return (
    <SafeAreaProvider>
      <Root />
    </SafeAreaProvider>
  );
}

function Root() {
  const system = useColorScheme();
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const { state, ready, actions } = useStore();
  const mode = state.theme === 'system' ? system || 'light' : state.theme;
  const th = palettes[mode];
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('expenses');
  const [groupView, setGroupView] = useState('group');
  const [editing, setEditing] = useState(null);

  const titles = {
    expenses: state.title || 'Expenses',
    insights: 'Insights',
    chat: 'Assistant',
    settle: 'Settle up',
    group: groupView === 'group' ? 'Group' : 'Quick split',
  };

  const NavItem = ({ t }) => {
    const on = tab === t.key;
    if (wide) {
      return (
        <Pressable
          onPress={() => setTab(t.key)}
          accessibilityRole="tab"
          style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12, marginBottom: 4, backgroundColor: on ? th.chip : 'transparent' }}
        >
          <T size={18} style={{ marginRight: 12 }}>{t.icon}</T>
          <T size={15} weight={on ? '800' : '600'} color={on ? th.primary : th.sub}>{t.label}</T>
        </Pressable>
      );
    }
    return (
      <Pressable onPress={() => setTab(t.key)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ flex: 1, alignItems: 'center', paddingVertical: 9 }}>
        <T size={20} style={{ opacity: on ? 1 : 0.5 }}>{t.icon}</T>
        <T size={11} weight={on ? '800' : '500'} color={on ? th.primary : th.sub}>{t.label}</T>
      </Pressable>
    );
  };

  const content = (
    <>
      <View style={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: 8 }}>
        <T size={28} weight="800" numberOfLines={1}>{titles[tab]}</T>
        {tab === 'expenses' && state.people.length > 0 && (
          <T color={th.sub} size={13} style={{ marginTop: 2 }}>
            {state.people.map((p) => p.name).join(' · ')}
          </T>
        )}
      </View>

      {tab === 'chat' ? (
        <ChatScreen state={state} actions={actions} />
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 18, paddingBottom: 120 }} keyboardShouldPersistTaps="handled">
          {tab === 'expenses' && <ExpensesScreen state={state} actions={actions} editing={editing} setEditing={setEditing} />}
          {tab === 'insights' && <InsightsScreen state={state} />}
          {tab === 'settle' && <SettleScreen state={state} actions={actions} />}
          {tab === 'group' && (
            <>
              <Segmented options={[{ key: 'group', label: 'Group & settings' }, { key: 'quick', label: 'Quick split' }]} value={groupView} onChange={setGroupView} />
              {groupView === 'group' ? <GroupScreen state={state} actions={actions} /> : <QuickSplitScreen state={state} />}
            </>
          )}
        </ScrollView>
      )}

      {tab === 'expenses' && state.people.length >= 2 && (
        <View style={{ position: 'absolute', right: 18, bottom: wide ? 24 : 18 }}>
          <Btn title="+ Add expense" onPress={() => setEditing('new')} style={{ paddingHorizontal: 24, paddingVertical: 15, borderRadius: 28, elevation: 4 }} />
        </View>
      )}
    </>
  );

  return (
    <ThemeContext.Provider value={th}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <View style={{ flex: 1, backgroundColor: th.bg, paddingTop: insets.top, flexDirection: wide ? 'row' : 'column' }}>
        {!ready ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator color={th.primary} />
          </View>
        ) : (
          <>
            {wide && (
              <View style={{ width: 240, padding: 20, borderRightWidth: 1, borderRightColor: th.border, backgroundColor: th.card }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 28 }}>
                  <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
                    <T color={th.primaryText} weight="800" size={18}>F</T>
                  </View>
                  <T size={20} weight="800">FairShare</T>
                </View>
                {TABS.map((t) => <NavItem key={t.key} t={t} />)}
              </View>
            )}

            <View style={{ flex: 1 }}>
              <View style={{ flex: 1, width: '100%', maxWidth: 760, alignSelf: 'center' }}>{content}</View>
              {!wide && (
                <View style={{ flexDirection: 'row', backgroundColor: th.card, borderTopWidth: 1, borderTopColor: th.border, paddingBottom: insets.bottom }}>
                  {TABS.map((t) => <NavItem key={t.key} t={t} />)}
                </View>
              )}
            </View>
          </>
        )}
      </View>
    </ThemeContext.Provider>
  );
}
