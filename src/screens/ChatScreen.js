import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Chip, Row, T } from '../components/ui';
import { useTheme } from '../theme';
import { SUGGESTIONS, reply } from '../utils/assistant';

const GREETING = {
  id: 'hello', role: 'bot',
  text: 'Hi! I\'m your FairShare assistant. Ask about balances, or tell me to add an expense, e.g. "Add 900 for pizza paid by Priya".',
};

export default function ChatScreen({ state, actions }) {
  const th = useTheme();
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const scroll = useRef(null);
  const msgs = [GREETING, ...(state.chat || [])];

  useEffect(() => {
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
  }, [msgs.length, typing]);

  const send = (raw) => {
    const t = (raw ?? text).trim();
    if (!t || typing) return;
    setText('');
    actions.pushChat({ role: 'user', text: t });
    setTyping(true);
    setTimeout(() => {
      let out;
      try {
        out = reply(t, state, actions);
      } catch (e) {
        out = 'Sorry, something went wrong with that request.';
      }
      actions.pushChat({ role: 'bot', text: out });
      setTyping(false);
    }, 450);
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ padding: 18, paddingBottom: 8 }} keyboardShouldPersistTaps="handled">
        {msgs.map((m) => {
          const me = m.role === 'user';
          return (
            <View key={m.id} style={{ alignItems: me ? 'flex-end' : 'flex-start', marginBottom: 10 }}>
              <View
                style={{
                  maxWidth: '86%', paddingVertical: 10, paddingHorizontal: 14,
                  borderRadius: 18, borderBottomRightRadius: me ? 4 : 18, borderBottomLeftRadius: me ? 18 : 4,
                  backgroundColor: me ? th.primary : th.card,
                  borderWidth: me ? 0 : 1, borderColor: th.border,
                }}
              >
                <T color={me ? th.primaryText : th.text} style={{ lineHeight: 21 }}>{m.text}</T>
              </View>
            </View>
          );
        })}
        {typing && (
          <View style={{ alignItems: 'flex-start', marginBottom: 10 }}>
            <View style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 18, backgroundColor: th.card, borderWidth: 1, borderColor: th.border }}>
              <T color={th.sub}>typing…</T>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={{ borderTopWidth: 1, borderTopColor: th.border, backgroundColor: th.bg }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 10 }}>
          {SUGGESTIONS.map((s) => (
            <Chip key={s} label={s} onPress={() => send(s)} />
          ))}
        </ScrollView>
        <Row style={{ paddingHorizontal: 18, paddingBottom: 12, paddingTop: 2 }}>
          <TextInput
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => send()}
            placeholder="Ask or add an expense…"
            placeholderTextColor={th.sub}
            returnKeyType="send"
            style={[
              { flex: 1, backgroundColor: th.card, borderColor: th.border, borderWidth: 1, borderRadius: 24, paddingHorizontal: 18, paddingVertical: 12, fontSize: 16, color: th.text },
              Platform.OS === 'web' ? { outlineStyle: 'none' } : null,
            ]}
          />
          <Pressable
            onPress={() => send()}
            disabled={!text.trim()}
            style={{ marginLeft: 10, width: 46, height: 46, borderRadius: 23, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center', opacity: text.trim() ? 1 : 0.4 }}
          >
            <T color={th.primaryText} size={20} weight="800">➤</T>
          </Pressable>
        </Row>
      </View>
    </View>
  );
}
