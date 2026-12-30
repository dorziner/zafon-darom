import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
export const P = '#fff6ea', INK = '#33201b', RED = '#f2545b', PEACH = '#ffc99a', WINE = '#8e2a26';
export const shadow = { elevation: 8, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 6 } };
// Android draws text only inside the width it measured, even when the box has padding, and this
// handwriting leans almost half a letter past that width (ל to the right, ת and נ to the left).
// So the line itself is made wider with two no-break spaces on each side, and the margin takes them back.
// Top and bottom are cut at the line height too, so each line is drawn tall and the margin takes that back.
const NB = '\u00a0\u00a0', EDGE = 0.58, TALL = 1.9;
const Line = ({ s, c, style, gap = 1.25, children, ...p }) => {
  const rows = String(children).split('\n');
  if (rows.length > 1) return <View style={style}>{rows.map((x, i) => <Line key={i} {...p} s={s} c={c} gap={gap} style={{ textAlign: style?.textAlign || 'right' }}>{x}</Line>)}</View>;
  return <Text {...p} style={[{ fontFamily: 'Hand', fontSize: s, lineHeight: Math.round(s * TALL), color: c, textAlign: 'right', marginHorizontal: 3 - Math.ceil(s * EDGE), marginVertical: -s * (TALL - gap) / 2 }, style]}>{NB + rows[0] + NB}</Text>;
};
// Long text: once Android has chosen the line breaks, each line is drawn on its own, with its own edges
function Lines({ s, c, style, children, ...p }) {
  const text = String(children), [got, set] = useState(null);
  if (got?.text === text) return <View style={style}>{got.lines.map((x, i) => <Line key={i} {...p} s={s} c={c} gap={1.42} numberOfLines={1} ellipsizeMode="clip">{x}</Line>)}</View>;
  return <View style={style}><Text {...p} onTextLayout={e => { const l = e.nativeEvent.lines.map(x => x.text.replace(/\s+$/, '')); if (l.length) set({ text, lines: l }); }} style={{ fontFamily: 'Hand', fontSize: s, lineHeight: s * 1.42, color: c, textAlign: 'right', marginHorizontal: 3 }}>{text}</Text></View>;
}
export const T = ({ hand, long, bold, s = 16, c = P, style, children, ...p }) => { const t = Array.isArray(children) ? children.join('') : children; return hand ? long ? <Lines {...p} s={s} c={c} style={style}>{t}</Lines> : <Line {...p} s={s} c={c} style={style}>{t}</Line> : <Text {...p} style={[{ fontFamily: bold ? 'Bold' : 'Body', fontSize: s, color: c, textAlign: 'right' }, style]}>{children}</Text>; };
export const Btn = ({ label, onPress, busy, style }) => <Pressable accessibilityRole="button" disabled={busy} onPress={onPress} style={({ pressed }) => [{ backgroundColor: RED, borderRadius: 25, minHeight: 50, justifyContent: 'center', opacity: busy ? 0.5 : pressed ? 0.8 : 1 }, shadow, style]}><T bold s={17} c="#2b0a0c" style={{ textAlign: 'center' }}>{label}</T></Pressable>;
export const Link = ({ label, onPress, c = WINE }) => <Pressable accessibilityRole="button" onPress={onPress} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 }}><T bold s={14} c={c} style={{ textDecorationLine: 'underline', textAlign: 'center' }}>{label}</T></Pressable>;
export const input = { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#d3ae92', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, fontFamily: 'Body', color: INK };
export { Icon } from './art';
