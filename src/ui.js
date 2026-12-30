import { Pressable, Text } from 'react-native';
export const P = '#fff6ea', INK = '#33201b', RED = '#f2545b', PEACH = '#ffc99a', WINE = '#8e2a26';
export const shadow = { elevation: 8, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 6 } };
// Android cuts letters at the edge of their box, and this handwriting leans past it: wide padding, taken back by the margin
export const T = ({ hand, bold, s = 16, c = P, style, ...p }) => <Text {...p} style={[{ fontFamily: hand ? 'Hand' : bold ? 'Bold' : 'Body', fontSize: s, color: c, textAlign: 'right' }, hand && { lineHeight: s * 1.25, paddingHorizontal: Math.ceil(s * 0.6), marginHorizontal: 3 - Math.ceil(s * 0.6), paddingVertical: Math.ceil(s * 0.3), marginVertical: -Math.ceil(s * 0.3) }, style]} />;
export const Btn = ({ label, onPress, busy, style }) => <Pressable accessibilityRole="button" disabled={busy} onPress={onPress} style={({ pressed }) => [{ backgroundColor: RED, borderRadius: 25, minHeight: 50, justifyContent: 'center', opacity: busy ? 0.5 : pressed ? 0.8 : 1 }, shadow, style]}><T bold s={17} c="#2b0a0c" style={{ textAlign: 'center' }}>{label}</T></Pressable>;
export const Link = ({ label, onPress, c = WINE }) => <Pressable accessibilityRole="button" onPress={onPress} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 }}><T bold s={14} c={c} style={{ textDecorationLine: 'underline', textAlign: 'center' }}>{label}</T></Pressable>;
export const input = { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#d3ae92', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, fontFamily: 'Body', color: INK };
export { Icon } from './art';
