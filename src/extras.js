import { memo, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, PanResponder, Pressable, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop, SvgXml } from 'react-native-svg';
import { rpc } from './api';
import { BIG, CARD, HB, MOODS, MOON, SKY, SUN } from './pictures';
import { playVoice, useRecorder } from './native';
import { Btn, INK, Icon, Link, P, PEACH, RED, T, WINE, input, shadow } from './ui';

const HR = 36e5;
export const live = (x, h) => !!x && Date.now() - new Date(x.at) < h * HR;
export const word = (m, k) => { const q = MOODS.find(x => x[0] === m.k); return q ? q[k === 'N' ? 1 : 2] : m.x; };
// Morning is offered from 04:00 to 14:00, night the rest of the day
export const which = () => { const h = new Date().getHours(); return h >= 4 && h < 14 ? 'dawn' : 'dark'; };
export const themeOf = st => { const g = st?.greet?.[st.me === 'N' ? 'S' : 'N']; return live(g, g?.k === 'dark' ? 8 : 4) ? g.k : 'base'; };

const Scene = memo(({ t, w, h }) => <SvgXml xml={SKY[t]} width={w} height={h} />);
// Each new sky fades in by itself, with a value that lives and dies with it
function Fade({ from, done, children }) {
  const o = useRef(new Animated.Value(from)).current;
  useEffect(() => { if (from === 0) Animated.timing(o, { toValue: 1, duration: 1600, useNativeDriver: true }).start(done); }, []);
  return <Animated.View style={[StyleSheet.absoluteFill, { opacity: o }]}>{children}</Animated.View>;
}
export function Sky({ t, w, h }) {
  const [s, set] = useState({ now: t, was: null });
  useEffect(() => { set(x => x.now === t ? x : { now: t, was: x.now }); }, [t]);
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>{s.was && <View style={StyleSheet.absoluteFill}><Scene t={s.was} w={w} h={h} /></View>}<Fade key={s.now} from={s.was ? 0 : 1} done={() => set(x => ({ ...x, was: null }))}><Scene t={s.now} w={w} h={h} /></Fade></View>;
}
const Grad = ({ c, id }) => <View pointerEvents="none" style={StyleSheet.absoluteFill}><Svg width="100%" height="100%"><Defs><LinearGradient id={id} x1="0.4" y1="0" x2="0.6" y2="1">{c.map(([o, k]) => <Stop key={o} offset={o} stopColor={k} />)}</LinearGradient></Defs><Rect width="100%" height="100%" fill={`url(#${id})`} /></Svg></View>;

export const Tape = ({ s }) => <View pointerEvents="none" style={{ position: 'absolute', top: -10, left: '42%', width: 78, height: 22, backgroundColor: s ? '#6fb0a6e0' : '#f2a77ee0', transform: [{ rotate: s ? '3deg' : '-4deg' }], flexDirection: 'row', justifyContent: 'space-between', overflow: 'hidden', elevation: 2 }}>{Array.from({ length: 6 }, (_, i) => <View key={i} style={{ width: 7, backgroundColor: '#ffffff50' }} />)}</View>;

export function Greet({ onPress }) {
  const d = which() === 'dawn';
  return <Pressable accessibilityRole="button" onPress={onPress} style={[{ flexDirection: 'row-reverse', alignItems: 'center', gap: 4, minHeight: 44, borderRadius: 24, borderWidth: 2, borderColor: '#ffffff80', backgroundColor: d ? '#ffcc9d' : '#33437a', paddingRight: 6, paddingLeft: 11 }, shadow]}><SvgXml xml={d ? SUN : MOON} width={30} height={30} /><T hand s={21} c={d ? INK : P}>{d ? 'בוקר טוב' : 'לילה טוב'}</T></Pressable>;
}

export function Hello({ k, from, done }) {
  const o = useRef(new Animated.Value(0)).current, y = useRef(new Animated.Value(170)).current, gone = useRef(false), d = k === 'dawn', c = d ? '#4a1d16' : P;
  const end = () => { if (gone.current) return; gone.current = true; Animated.timing(o, { toValue: 0, duration: 600, useNativeDriver: true }).start(done); };
  useEffect(() => { Animated.timing(o, { toValue: 1, duration: 500, useNativeDriver: true }).start(); Animated.spring(y, { toValue: 0, tension: 18, friction: 9, useNativeDriver: true }).start(); const t = setTimeout(end, 3800); return () => clearTimeout(t); }, []);
  return <Animated.View style={[StyleSheet.absoluteFill, { opacity: o, zIndex: 15, elevation: 18 }]}><Grad id={'h' + k} c={d ? [[0, '#1d5470'], [0.52, '#e58a62'], [0.74, '#ffd08a'], [1, '#d97a4c']] : [[0, '#050b1f'], [0.6, '#16264f'], [1, '#3a2c5a']]} />
    <Pressable accessibilityRole="button" onPress={end} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Animated.View style={{ transform: [{ translateY: y }], marginBottom: -90 }}><SvgXml xml={BIG[k]} width={357} height={399} /></Animated.View><T hand s={62} c={c}>{d ? 'בוקר טוב' : 'לילה טוב'}</T><T bold s={18} c={c}>{from === 'N' ? 'הוא חושב עלייך מהצפון' : 'היא חושבת עליך מהדרום'}</T></Pressable></Animated.View>;
}

export function MoodTag({ m, k, mine, onPress }) {
  const ok = live(m, 6), q = ok && MOODS.find(x => x[0] === m.k); if (!ok && !mine) return null;
  return <Pressable disabled={!mine} accessibilityRole="button" onPress={onPress} hitSlop={6} style={[{ position: 'absolute', right: -10, bottom: 42, flexDirection: 'row-reverse', alignItems: 'center', gap: 5, borderRadius: 24, transform: [{ rotate: k === 'N' ? '-4deg' : '3deg' }] }, ok ? { backgroundColor: q ? q[3] : '#fff', borderWidth: 3, borderColor: '#fff', paddingVertical: 3, paddingRight: q ? 7 : 13, paddingLeft: 13 } : { backgroundColor: '#fff6ea', borderWidth: 2, borderStyle: 'dashed', borderColor: '#c08a69', paddingVertical: 5, paddingHorizontal: 13 }, shadow]}>{q && <SvgXml xml={q[4]} width={32} height={32} />}<T hand s={ok ? 23 : 20} c={INK}>{ok ? word(m, k) : 'איך אני עכשיו?'}</T></Pressable>;
}
export function MoodPicker({ me, m, set, close }) {
  const ok = live(m, 6), [x, setX] = useState(ok && m.x || '');
  return <><View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', rowGap: 14, marginTop: 4 }}>{MOODS.map(q => { const on = ok && m.k === q[0]; return <Pressable key={q[0]} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => set(q[0], null)} style={{ width: '25%', alignItems: 'center', gap: 5 }}><View style={[{ width: 62, height: 62, borderRadius: 31, borderWidth: 3, borderColor: on ? RED : '#fff', backgroundColor: q[3], alignItems: 'center', justifyContent: 'center' }, shadow, { elevation: 4 }]}><SvgXml xml={q[4]} width={42} height={42} /></View><T bold s={14} c={INK} style={{ textAlign: 'center' }}>{q[me === 'N' ? 1 : 2]}</T></Pressable>; })}</View>
    <T c={INK}>או במילים שלך</T><View style={{ flexDirection: 'row-reverse', gap: 8 }}><TextInput accessibilityLabel="מצב במילים שלך" value={x} onChangeText={setX} maxLength={14} style={[input, { flex: 1, textAlign: 'right' }]} /><Pressable accessibilityRole="button" onPress={() => x.trim() && set(null, x.trim())} style={{ backgroundColor: INK, borderRadius: 10, paddingHorizontal: 18, justifyContent: 'center' }}><T bold c="#fff">לשים</T></Pressable></View>
    {ok && <Link label="להוריד את המצב" onPress={() => set(null, null)} />}<Link label="סגירה" onPress={close} /></>;
}

// ---- voice ----
const sec = d => '0:' + String(Math.max(1, Math.round(d))).padStart(2, '0');
const tunes = new Map();
const tune = v => { if (v.a) return Promise.resolve(v.a); if (!tunes.has(v.id)) { const p = rpc('voice', { p_id: v.id }); tunes.set(v.id, p); p.catch(() => tunes.delete(v.id)); } return tunes.get(v.id); };
export const forgetVoices = () => tunes.clear();
let stopOther = null;
export function Voice({ v, small, style, toast }) {
  const [at, setAt] = useState(null), stop = useRef(null), on = at != null, w = small ? v.w.slice(0, 9) : v.w;
  useEffect(() => () => stop.current?.(), []);
  const tap = async () => {
    if (stop.current) return stop.current();
    stopOther?.();
    let dead = false, kill = null; const end = () => { if (dead) return; dead = true; kill?.(); stop.current = null; if (stopOther === end) stopOther = null; setAt(null); };
    stop.current = stopOther = end; setAt(0);
    try { const a = await tune(v); if (dead) return; if (!a) throw 0; kill = await playVoice(a, v.id || 'new', setAt, end); if (dead) kill(); } catch { end(); toast?.('לא הצלחתי לנגן, נסה שוב'); }
  };
  return <Pressable accessibilityRole="button" accessibilityLabel="לשמוע הודעה קולית" onPress={tap} style={[{ flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'center', backgroundColor: '#2a1a16dd', borderRadius: 24, padding: 4, paddingRight: 13, minHeight: 44 }, style]}>
    <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: RED, alignItems: 'center', justifyContent: 'center' }}><Icon n={on ? 'stop' : 'play'} s={18} c="#fff" /></View>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, height: 26 }}>{w.map((h, i) => <View key={i} style={{ width: 3, borderRadius: 2, height: Math.max(4, h * 26), backgroundColor: on && i / w.length < at / v.d ? PEACH : '#fff', opacity: on && i / w.length < at / v.d ? 1 : 0.45 }} />)}</View>
    {!small && <T bold s={13} c="#fff">{sec(on ? v.d - at : v.d)}</T>}</Pressable>;
}
export const Mic = ({ onPress }) => <Pressable accessibilityRole="button" accessibilityLabel="להקליט הודעה קולית לתמונה" onPress={onPress} hitSlop={6} style={[{ position: 'absolute', left: 14, bottom: 52, width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff6ea', alignItems: 'center', justifyContent: 'center' }, shadow]}><View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#fbd9c0', alignItems: 'center', justifyContent: 'center' }}><Icon n="mic" s={18} c={WINE} /></View></Pressable>;

export function Recorder({ done, close }) {
  const r = useRecorder(), [got, setGot] = useState(null), [err, setErr] = useState(''), [busy, setBusy] = useState(false), levels = useRef([]), stopping = useRef(false);
  useEffect(() => { if (r.on) { levels.current.push(r.level); if (r.dur >= 15) stop(); } }, [r.dur]);
  const start = async () => { setErr(''); levels.current = []; stopping.current = false; try { await r.start(); } catch (e) { setErr(e.message === 'denied' ? 'אין גישה למיקרופון. אפשר לאשר בהגדרות הטלפון ולנסות שוב.' : 'ההקלטה לא התחילה, נסה שוב'); } };
  const stop = async () => { if (stopping.current) return; stopping.current = true; const d = Math.min(15, r.dur), L = levels.current; setBusy(true); try { const a = await r.stop(); if (d >= 0.7 && a) setGot({ a, d: Math.round(d * 100) / 100, w: Array.from({ length: 22 }, (_, i) => { const f = Math.floor(i * L.length / 22), z = Math.max(...L.slice(f, Math.max(f + 1, Math.floor((i + 1) * L.length / 22))), 0); return Math.round(z * 100) / 100; }) }); } catch { setErr('ההקלטה לא נשמרה, נסה שוב'); } setBusy(false); };
  if (got) return <><Voice v={got} /><Btn label="להדביק לתמונה" onPress={() => { stopOther?.(); done(got); }} /><Link label="להקליט שוב" onPress={() => { stopOther?.(); setGot(null); }} /><Link label="ביטול" onPress={close} /></>;
  return <><T c={INK} style={{ textAlign: 'center' }}>{err || (r.on ? 'מקליט. לחיצה מסיימת.' : 'עד 15 שניות, נדבק לתמונה.')}</T>
    <Pressable accessibilityRole="button" accessibilityLabel={r.on ? 'לסיים הקלטה' : 'להתחיל להקליט'} disabled={busy} onPress={r.on ? stop : start} style={[{ alignSelf: 'center', width: 100, height: 100, borderRadius: 50, borderWidth: 6, borderColor: '#ffe1cf', backgroundColor: RED, alignItems: 'center', justifyContent: 'center', transform: [{ scale: r.on ? 1 + r.level * 0.12 : 1 }] }, shadow]}><Icon n={r.on ? 'stop' : 'mic'} s={42} c="#fff" /></Pressable>
    <View style={{ height: 6, borderRadius: 3, backgroundColor: '#ecd3bd', overflow: 'hidden', flexDirection: 'row-reverse' }}><View style={{ width: `${r.on ? Math.min(100, r.dur / 15 * 100) : 0}%`, backgroundColor: RED }} /></View>
    <T hand s={30} c={INK} style={{ textAlign: 'center' }}>{r.on ? sec(r.dur) : 'לחיצה מתחילה להקליט'}</T><Link label="ביטול" onPress={() => { if (r.on) { stopping.current = true; r.stop().catch(() => {}); } close(); }} /></>;
}

// ---- monthly recap ----
const MN = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
// In the first week of a month the finished month is still the one to look at
export function recapOf(st) {
  const d = new Date(), key = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`, p = key(new Date(d.getFullYear(), d.getMonth() - 1, 1)), all = st.stats || [], m = d.getDate() <= 7 && all.some(x => x.m === p) ? p : key(d), a = all.filter(x => x.m === m);
  const n = (s, k) => a.find(x => x.s === s && x.k === k)?.n || 0, top = s => a.filter(x => x.s === s && x.k.startsWith('mood:')).sort((x, y) => y.n - x.n)[0]?.k.slice(5);
  return { name: MN[+m.slice(5) - 1], hN: n('N', 'heart'), hS: n('S', 'heart'), pN: n('N', 'photo'), pS: n('S', 'photo'), g: n('N', 'greet') + n('S', 'greet'), l: n('N', 'letter') + n('S', 'letter'), tN: top('N'), tS: top('S') };
}
export const RecapCard = ({ st, onPress }) => <Pressable accessibilityRole="button" onPress={onPress} style={[{ height: 124, borderRadius: 20, overflow: 'hidden', marginBottom: 18, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, backgroundColor: '#a43c52' }, shadow]}><Grad id="rc" c={[[0, '#c4475a'], [1, '#7c2f4c']]} /><View style={{ flex: 1 }}><T hand s={31}>{recapOf(st).name + ' שלנו'}</T><T bold s={15}>לבבות, תמונות וכל מה שביניהם</T></View><View><SvgXml xml={CARD} width={112} height={112} /></View></Pressable>;

export function Story({ st, meet, close, Pic, Duo, top, bottom }) {
  const [i, setI] = useState(0), q = recapOf(st), up = useRef(new Animated.Value(0)).current;
  useEffect(() => { up.setValue(0); Animated.timing(up, { toValue: 1, duration: 600, useNativeDriver: true }).start(); }, [i]);
  // Like a story: left side forward, right side back, a slide up or down leaves
  const { height: tall } = useWindowDimensions(), drag = useRef(new Animated.Value(0)).current, last = useRef(1), leave = useRef(), leaving = useRef(false);
  // Moves on by itself every few seconds, waits while a finger is on it, and rests on the last one
  const fill = useRef(new Animated.Value(0)).current, done = useRef(0), step = useRef(), dragging = useRef(false);
  const run = () => { if (!leaving.current && !dragging.current) Animated.timing(fill, { toValue: 1, duration: 6500 * (1 - done.current), easing: Easing.linear, useNativeDriver: false }).start(({ finished }) => { if (finished) step.current(); }); };
  const hold = () => fill.stopAnimation(v => { done.current = v; });
  step.current = () => { if (i < last.current) setI(i + 1); };
  useEffect(() => { done.current = 0; fill.setValue(0); run(); return () => fill.stopAnimation(); }, [i]);
  leave.current = dir => { if (leaving.current) return; leaving.current = true; fill.stopAnimation(); Animated.timing(drag, { toValue: dir * tall, duration: 220, useNativeDriver: true }).start(close); };
  const go = d => { if (i + d > last.current) leave.current(1); else setI(Math.max(0, i + d)); };
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dy) > 12 && Math.abs(g.dy) > Math.abs(g.dx) * 1.2,
    onPanResponderGrant: () => { dragging.current = true; hold(); },
    onPanResponderMove: (_, g) => { if (!leaving.current) drag.setValue(g.dy); },
    onPanResponderRelease: (_, g) => { dragging.current = false; if (Math.abs(g.dy) > 110 || (Math.abs(g.vy) > 0.6 && Math.abs(g.dy) > 30)) leave.current(Math.sign(g.dy)); else { Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start(); run(); } },
    onPanResponderTerminate: () => { dragging.current = false; Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start(); run(); },
  })).current;
  useEffect(() => { const b = BackHandler.addEventListener('hardwareBackPress', () => { leave.current(1); return true; }); return () => b.remove(); }, []);
  const mid = { textAlign: 'center' }, big = n => <T hand s={112} style={mid}>{String(n)}</T>, H = t => <T hand s={43} style={mid}>{t}</T>, S = t => <T bold s={18} style={mid}>{t}</T>;
  const pics = [...new Set([...st.kept.map(x => x.id), st.N?.id, st.S?.id])].filter(Boolean).slice(0, 4), j = st.moments.find(x => x.ok), N = st.me === 'N', most = Math.max(q.hN, q.hS, 1);
  const bar = (t, n, c) => <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10, width: 290 }}><T bold s={17} style={{ width: 52 }}>{t}</T><View style={{ flex: 1, flexDirection: 'row-reverse' }}><View style={{ height: 18, borderRadius: 9, backgroundColor: c, width: `${n / most * 100}%` }} /></View><T bold s={17} style={{ width: 40, textAlign: 'left' }}>{String(n)}</T></View>;
  const moods = [['N', q.tN], ['S', q.tS]].map(([k, m]) => [k, MOODS.find(x => x[0] === m)]).filter(x => x[1]);
  const all = [
    [[[0, '#7c2f4c'], [0.6, '#c4475a'], [1, '#e88a5e']], () => <>{S('הסיפור של')}{H(q.name + ' שלנו')}{S('חודש אחד, שני קצוות של הארץ.')}</>, true],
    [[[0, '#8e2a26'], [1, '#e2565c']], () => <>{S('שלחתם אחד לשנייה')}{big(q.hN + q.hS)}{H(q.hN + q.hS === 1 ? 'לב' : 'לבבות')}{bar('צפון', q.hN, '#8fd0c0')}{bar('דרום', q.hS, '#ffc27a')}</>],
    [[[0, '#12383f'], [1, '#2f7a6e']], () => <>{pics.length > 1 && <View style={{ width: 260, height: pics.length > 2 ? 230 : 160 }}>{pics.map((x, n) => <View key={x} style={[{ position: 'absolute', left: [0, 130, 30, 118][n], top: [0, 14, 96, 88][n], width: 124, height: 140, backgroundColor: '#fffaf1', padding: 7, paddingBottom: 24, transform: [{ rotate: ['-8deg', '7deg', '5deg', '-6deg'][n] }] }, shadow]}><Pic id={x} /></View>)}</View>}{big(q.pN + q.pS)}{H(q.pN + q.pS === 1 ? 'תמונה' : 'תמונות')}{S(!(q.pN + q.pS) ? 'החודש רק מתחיל' : q.pN === q.pS ? 'בדיוק אותו מספר. מתואמים.' : (q.pN > q.pS) === N ? (N ? 'צילמת יותר ממנה' : 'צילמת יותר ממנו') : N ? 'היא צילמה יותר ממך' : 'הוא צילם יותר ממך')}</>],
    ...(moods.length || q.g ? [[[[0, '#3b3a78'], [1, '#7a5a9c']], () => <>{H(moods.length ? 'הכי הרבה הייתם' : 'מתחילים ומסיימים ביחד')}{moods.length > 0 && <View style={{ flexDirection: 'row-reverse', gap: 26 }}>{moods.map(([k, w]) => <View key={k} style={{ alignItems: 'center', gap: 8 }}><View style={[{ width: 112, height: 112, borderRadius: 56, borderWidth: 5, borderColor: '#fff', backgroundColor: w[3], alignItems: 'center', justifyContent: 'center' }, shadow]}><SvgXml xml={w[4]} width={76} height={76} /></View><T bold s={17}>{w[k === 'N' ? 1 : 2]}</T></View>)}</View>}{q.g > 0 && S(q.g === 1 ? 'ופעם אחת אמרתם בוקר טוב או לילה טוב' : `ו־${q.g} פעמים אמרתם בוקר טוב או לילה טוב`)}</>]] : []),
    [[[0, '#0d2e38'], [0.6, '#8d5650'], [1, '#b2553c']], () => <>{j && <>{S('והרגע שנשאר')}<View style={[{ borderWidth: 8, borderColor: '#fffaf1', transform: [{ rotate: '-2deg' }] }, shadow]}><Duo n={j.n} s={j.s} w={234} h={234} /></View></>}{H(meet)}{S(q.l ? (q.l === 1 ? 'מכתב אחד, אינסוף געגועים.' : `${q.l} מכתבים, אינסוף געגועים.`) : 'אינסוף געגועים.')}</>]];
  last.current = all.length - 1;
  const [c, body, hearts] = all[Math.min(i, last.current)];
  return <Animated.View {...pan.panHandlers} style={[StyleSheet.absoluteFill, { overflow: 'hidden', borderRadius: drag.interpolate({ inputRange: [-120, 0, 120], outputRange: [28, 0, 28], extrapolate: 'clamp' }), transform: [{ translateY: drag }], zIndex: 14, elevation: 17, paddingTop: top + 14, paddingBottom: bottom + 14, paddingHorizontal: 18, backgroundColor: c[0][1] }]}><Grad key={i} id={'s' + i} c={c} />
    {hearts && <View pointerEvents="none" style={StyleSheet.absoluteFill}>{Array.from({ length: 12 }, (_, n) => <View key={n} style={{ position: 'absolute', left: `${n * 37 % 92}%`, top: `${12 + n * 53 % 74}%`, opacity: 0.5 }}><SvgXml xml={HB} width={18 + n * 7 % 26} height={18 + n * 7 % 26} /></View>)}</View>}
    <View pointerEvents="none" style={{ flexDirection: 'row-reverse', gap: 5 }}>{all.map((_, n) => <View key={n} style={{ flex: 1, height: 4, borderRadius: 2, overflow: 'hidden', flexDirection: 'row-reverse', backgroundColor: n < i ? '#fff' : '#ffffff55' }}>{n === i && <Animated.View style={{ height: 4, backgroundColor: '#fff', width: fill.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />}</View>)}</View>
    <Animated.View pointerEvents="none" style={{ flex: 1, paddingTop: 48, alignItems: 'center', justifyContent: 'center', gap: 10, opacity: up, transform: [{ translateY: up.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }}>{body()}</Animated.View>
    <View pointerEvents="none" style={{ height: 48, justifyContent: 'center' }}>{i === 0 && <T s={15} style={mid}>לחיצה משמאל ממשיכה, החלקה למטה סוגרת</T>}</View>
    <View style={[StyleSheet.absoluteFill, { flexDirection: 'row' }]}><Pressable accessibilityRole="button" accessibilityLabel={i === all.length - 1 ? 'לסיום' : 'הלאה'} onPressIn={hold} onPressOut={run} delayLongPress={350} onLongPress={() => {}} onPress={() => go(1)} style={{ flex: 62 }} /><Pressable accessibilityRole="button" accessibilityLabel="חזרה" onPressIn={hold} onPressOut={run} delayLongPress={350} onLongPress={() => {}} onPress={() => go(-1)} style={{ flex: 38 }} /></View>
    <Pressable accessibilityRole="button" accessibilityLabel="סגירה" onPress={() => leave.current(1)} hitSlop={8} style={{ position: 'absolute', left: 14, top: top + 24, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Icon n="x" c="#fff" s={24} /></Pressable></Animated.View>;
}
