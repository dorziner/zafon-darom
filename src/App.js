import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, AppState, Image, KeyboardAvoidingView, Modal, Pressable, ScrollView, TextInput, Vibration, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { GveretLevin_400Regular } from '@expo-google-fonts/gveret-levin/400Regular';
import { Assistant_400Regular } from '@expo-google-fonts/assistant/400Regular';
import { Assistant_700Bold } from '@expo-google-fonts/assistant/700Bold';
import Svg, { ClipPath, Defs, Image as SvgImage, Path } from 'react-native-svg';
import { configured, login, logout, ls, news, rpc, session } from './api';
import { Envelope, Heart, Icon, Road, Stamp, road } from './art';
import { Greet, Hello, Mic, MoodPicker, MoodTag, RecapCard, Recorder, Sky, Story, Tape, Voice, forgetVoices, themeOf, which } from './extras';
import { Btn, INK, Link, P, PEACH, RED, T, WINE, input, shadow } from './ui';
import { pick, pickDate, startBackground, updateWidget } from './native';

const M = 6e4, DAY = 1440 * M;
const Sure = ({ label, onPress, ...p }) => { const [a, set] = useState(false); useEffect(() => { if (!a) return; const t = setTimeout(() => set(false), 3500); return () => clearTimeout(t); }, [a]); return <Link {...p} label={a ? 'למחוק באמת?' : label} onPress={() => a ? onPress() : set(true)} />; };

const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const local = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const MON = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
const he = s => { const d = local(s), far = Math.abs(d - Date.now()) > 300 * DAY; return `${d.getDate()} ב${MON[d.getMonth()]}${far ? ' ' + d.getFullYear() : ''}`; };
const stamp = t => { const d = new Date(t); return `${d.getDate()} ב${MON[d.getMonth()]}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const ago = t => { const m = Math.floor((Date.now() - new Date(t)) / M); return m < 1 ? 'ממש עכשיו' : m === 1 ? 'לפני דקה' : m < 60 ? `לפני ${m} דקות` : m < 120 ? 'לפני שעה' : m < 1440 ? `לפני ${Math.floor(m / 60)} שעות` : 'לפני יותר מיום'; };
const left = t => { const h = Math.ceil((+new Date(t) + DAY - Date.now()) / 36e5); return h <= 1 ? 'נעלמת בשעה הקרובה' : h === 2 ? 'נעלמת בעוד שעתיים' : `נעלמת בעוד ${h} שעות`; };
const EV = [['געגוע ואהבה', ['כשמתגעגעים', 'כשלא נרדמים', 'כשרוצים חיבוק', 'כשצריך סיבה לחייך']], ['ימים לא פשוטים', ['כשהיה יום רע', 'כשרבנו', 'כשחולים', 'כשלחוצים', 'כשמרגישים לבד']], ['חגיגות', ['ביום ההולדת', 'ביום השנה שלנו', 'בערב חג', 'בוולנטיינס', 'כשמצליחים במשהו גדול']], ['הדרך שלנו', ['אחרי שנפרדים בתחנה', 'בדרך אחד לשנייה', 'ביום שנפגשים', 'כשעוברים לגור ביחד']]];

const mem = new Map();
function useImg(id) {
  const [d, set] = useState(null);
  useEffect(() => {
    let on = true; set(null);
    if (!id) return;
    if (!mem.has(id)) { const p = rpc('img', { p_id: id }); mem.set(id, p); p.catch(() => mem.delete(id)); }
    mem.get(id).then(x => on && set(x)).catch(() => {});
    return () => { on = false; };
  }, [id]);
  return d;
}
const Pic = ({ id, style }) => { const d = useImg(id); return d ? <Image accessibilityLabel="תמונה" source={{ uri: d }} style={[{ width: '100%', height: '100%' }, style]} resizeMode="cover" /> : null; };
function Duo({ n, s, w, h }) {
  const a = useImg(n), b = useImg(s), c = h * 0.62;
  return <View style={{ width: w, height: h, backgroundColor: P }}><Svg width={w} height={h}><Defs>
    <ClipPath id={'a' + n + s}><Path d={`M0 0H${w}V${h * 0.38}L0 ${h * 0.612}z`} /></ClipPath><ClipPath id={'b' + n + s}><Path d={`M0 ${h * 0.622}L${w} ${h * 0.39}V${h}H0z`} /></ClipPath></Defs>
    {a && <SvgImage href={{ uri: a }} width={w} height={c} preserveAspectRatio="xMidYMid slice" clipPath={`url(#a${n + s})`} />}
    {b && <SvgImage href={{ uri: b }} y={h - c} width={w} height={c} preserveAspectRatio="xMidYMid slice" clipPath={`url(#b${n + s})`} />}
  </Svg></View>;
}

function Fly({ dir }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 1900, useNativeDriver: true }).start(); }, []);
  return <View pointerEvents="none" style={{ position: 'absolute', left: '50%', top: '50%', zIndex: 9 }}>{Array.from({ length: 11 }, (_, i) => { const a = i * 0.025, o = { inputRange: [a, 1 - (10 - i) * 0.025], extrapolate: 'clamp' }; return <Animated.View key={i} style={{ position: 'absolute', left: -15, top: -15, opacity: v.interpolate({ ...o, outputRange: [1, 0] }), transform: [{ translateX: v.interpolate({ ...o, outputRange: [0, i * 26 - 130] }) }, { translateY: v.interpolate({ ...o, outputRange: [0, dir * (110 + i * 53 % 150)] }) }, { scale: v.interpolate({ ...o, outputRange: [1, 1.5] }) }] }}><Heart s={30} /></Animated.View>; })}</View>;
}

const Sheet = ({ open, close, title, children }) => <Modal visible={open} transparent animationType="fade" onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
  <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: '#0d2e38e6', justifyContent: 'center', padding: 18, paddingVertical: 44 }}>
    <View style={{ backgroundColor: P, borderRadius: 10, maxHeight: '100%', overflow: 'hidden' }}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, gap: 11 }}><T hand s={34} c={INK}>{title}</T>{children}</ScrollView></View>
  </KeyboardAvoidingView></Modal>;
const Opt = ({ on, t, d, onPress }) => <Pressable accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={onPress} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12, borderWidth: 2, borderColor: on ? RED : '#e3c6ae', backgroundColor: on ? '#ffe9dc' : P, borderRadius: 14, padding: 12 }}>
  <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: on ? '#b8322f' : '#a58a78', padding: 3 }}>{on && <View style={{ flex: 1, borderRadius: 9, backgroundColor: '#b8322f' }} />}</View>
  <View style={{ flex: 1 }}><T bold c={INK}>{t}</T><T s={14} c="#6d5248">{d}</T></View></Pressable>;

function Now({ st, act, camera, love, fly, greet, toast, setMood, setRec }) {
  const [z, setZ] = useState(null), { w, h } = z || { w: 0, h: 0 }, beat = useRef(new Animated.Value(1)).current;
  useEffect(() => { const s = (v, d) => Animated.timing(beat, { toValue: v, duration: d, useNativeDriver: true }), a = Animated.loop(Animated.sequence([s(1.12, 190), s(1.02, 190), s(1, 190), Animated.delay(1800)])); a.start(); return () => a.stop(); }, []);
  const n = st.day ? Math.round((local(st.day) - local(iso(new Date()))) / DAY) : -1, r = z && road(w, h), g = 0.09 + 0.41 * (1 - (n < 0 ? 30 : Math.min(30, n)) / 30) * 0.72;
  const card = k => { const x = st[k], mine = k === st.me, N = k === 'N'; return <View key={k} style={[{ position: 'absolute', width: w - 104, height: h * 0.41, backgroundColor: P, borderRadius: 4, padding: 8, paddingBottom: 0, transform: [{ rotate: N ? '1.2deg' : '-1.4deg' }] }, N ? { top: 4, right: 16 } : { bottom: 6, left: 16 }, shadow]}>
    <View style={{ flex: 1, borderRadius: 2, overflow: 'hidden', backgroundColor: '#ecd9c4', justifyContent: 'center' }}>{x ? <Pic id={x.id} /> : <T hand s={25} c="#6d5248" style={{ textAlign: 'center' }}>{mine ? 'מה איתך עכשיו?' : 'מחכים לתמונה חדשה'}</T>}</View>
    <View style={{ height: 44, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 }}><T hand s={24} c={INK}>{(N ? 'צפון, ' : 'דרום, ') + (mine ? 'אצלי' : N ? 'אצלו' : 'אצלה')}</T><T s={14} c="#6d5248">{x ? ago(x.at) : ''}</T></View>
    {x && <Pressable disabled={!mine} accessibilityRole="button" onPress={() => act(() => rpc('keep', { p_id: x.id, p_keep: !x.keep }), x.keep ? 'התמונה תיעלם לבד' : 'התמונה תישמר לתמיד')} hitSlop={10} style={{ position: 'absolute', top: 15, left: 15, backgroundColor: x.keep ? PEACH : '#33201bd9', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5 }}><T bold s={13} c={x.keep ? INK : '#fff'}>{x.keep ? 'נשמרת' : left(x.at)}</T></Pressable>}
    <Tape s={!N} />{x?.v ? <Voice key={x.id} small toast={toast} v={{ ...x.v, id: x.id }} style={{ position: 'absolute', left: 14, bottom: 52 }} /> : x && mine ? <Mic onPress={() => setRec(x.id)} /> : null}<MoodTag m={st.mood?.[k]} k={k} mine={mine} onPress={() => setMood(true)} />
  </View>; };
  const btn = k => { const mine = k === st.me; return <Pressable key={k + 'b'} accessibilityRole="button" onPress={mine ? camera : () => act(() => rpc('ping', { p_kind: 'ask' }), 'הבקשה נשלחה')} style={[{ position: 'absolute', width: 72, alignItems: 'center' }, k === 'N' ? { left: 8, top: '7%' } : { right: 8, bottom: '8%' }]}><View style={[{ width: 58, height: 58, borderRadius: 29, backgroundColor: mine ? PEACH : P, alignItems: 'center', justifyContent: 'center', marginBottom: 5 }, shadow]}><Icon n={mine ? 'cam' : 'eye'} c={INK} /></View><T bold s={14}>{mine ? 'לצלם' : 'מה איתך?'}</T></Pressable>; };
  const th = themeOf(st), title = th === 'base' ? 'מצפון לדרום' : (th === 'dawn' ? 'בוקר טוב ' : 'לילה טוב ') + (st.me === 'N' ? 'מהדרום' : 'מהצפון');
  const dot = (f, c) => { const [x, y] = r.at(f); return <View style={{ position: 'absolute', left: x - 9, top: y - 9, width: 18, height: 18, borderRadius: 9, borderWidth: 3, borderColor: P, backgroundColor: c }} />; };
  return <View style={{ flex: 1 }}>
    <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 6 }}><T hand s={title === 'מצפון לדרום' ? 32 : Math.min(29, w ? w * 0.07 : 28)} style={{ flexShrink: 1 }} numberOfLines={1}>{title}</T><Greet onPress={greet} /></View>
    <View style={{ flex: 1 }} onLayout={e => setZ({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>{z && <>
      <Road w={w} h={h} d={r.d} />{card('N')}{btn('N')}
      <Pressable accessibilityRole="button" onPress={() => pickDate(st.day && n >= 0 ? local(st.day) : new Date(), new Date(), d => act(() => rpc('day', { p_day: iso(d) }), 'התאריך עודכן אצל שניכם'))} style={{ position: 'absolute', left: 16, right: 16, top: h * 0.425, height: h * 0.15, justifyContent: 'space-between' }}><T hand s={27}>{n < 0 ? 'מתי' : n === 0 ? 'היום' : n === 1 ? 'מחר' : n === 2 ? 'עוד יומיים' : `עוד ${n} ימים`}</T><T hand s={27} style={{ textAlign: 'left' }}>{n < 0 ? 'נפגשים?' : n < 2 ? 'נפגשים' : 'ואנחנו ביחד'}</T></Pressable>
      {dot(g, '#2f8b7b')}{dot(1 - g, '#e8833f')}{card('S')}{btn('S')}
      <Animated.View style={{ position: 'absolute', left: w / 2 - 35, top: h / 2 - 35, transform: [{ scale: beat }], elevation: 12, zIndex: 8 }}><Pressable accessibilityRole="button" accessibilityLabel="לשלוח לב" onPress={love}><Heart /></Pressable></Animated.View>
      {fly && <Fly key={fly.k} dir={fly.dir} />}</>}
    </View></View>;
}

const Page = ({ title, sub, children }) => <ScrollView contentContainerStyle={{ padding: 18, paddingTop: 6, paddingBottom: 30 }}><T hand s={42}>{title}</T><T s={17} style={{ marginBottom: 16 }}>{sub}</T>{children}</ScrollView>;
const None = ({ t }) => <T hand s={24} style={{ textAlign: 'center', marginVertical: 32 }}>{t}</T>;

function Jar({ st, act, W, exit, toast, setStory }) {
  const [b, setB] = useState(false), full = W - 36, half = (full - 14) / 2;
  const frame = (key, i, kids) => { const w = i ? half : full; return <View key={key} style={[{ width: w, backgroundColor: P, borderRadius: 4, padding: 8, transform: [{ rotate: i ? (i % 2 ? '1.6deg' : '-1.5deg') : '0.8deg' }] }, shadow]}>{kids(w - 16, i ? w - 16 : (w - 16) * 0.75)}</View>; };
  const seg = (v, t) => <Pressable accessibilityRole="button" accessibilityState={{ selected: b === v }} onPress={() => setB(v)} style={{ flex: 1, minHeight: 44, borderRadius: 22, justifyContent: 'center', backgroundColor: b === v ? P : 'transparent' }}><T bold c={b === v ? INK : P} style={{ textAlign: 'center' }}>{t}</T></Pressable>;
  const grid = { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 14, rowGap: 20, marginTop: 24 };
  return <Page title="הרגעים שלנו" sub="רק מה שבחרתם לשמור נשאר כאן.">
    <RecapCard st={st} onPress={() => setStory(true)} />
    <View style={{ flexDirection: 'row-reverse', backgroundColor: '#143f45', borderRadius: 26, padding: 4, marginBottom: 16 }}>{seg(false, 'ביחד')}{seg(true, 'תמונות שמורות')}</View>
    {b ? st.kept.length ? <View style={grid}>{st.kept.map((q, i) => frame(q.id, i, (w, h) => <><View style={{ width: w, height: h, backgroundColor: '#ecd9c4' }}><Pic id={q.id} /></View><T hand s={20} c={INK} style={{ marginTop: 1 }}>{(q.side === 'N' ? 'צפון, ' : 'דרום, ') + stamp(q.at)}</T>{q.v && <Voice v={{ ...q.v, id: q.id }} small={i > 0} toast={toast} style={{ marginTop: 8 }} />}{q.side === st.me && <Sure label="להסיר" onPress={() => act(() => rpc('keep', { p_id: q.id, p_keep: false }), 'התמונה הוסרה')} />}</>))}</View> : <None t="עוד לא שמרתם תמונות" />
      : <><Btn label="לשמור את הרגע הנוכחי" onPress={() => act(() => rpc('moment'), v => v ? 'הרגע נשמר' : 'נשלח לאישור של הצד השני')} />
        {st.moments.length ? <View style={grid}>{st.moments.map((j, i) => frame(j.id, i, (w, h) => <><Duo n={j.n} s={j.s} w={w} h={h} /><T hand s={20} c={INK} style={{ marginTop: 1 }}>{stamp(j.at)}</T>
          {!j.ok && !j.mine ? <><Btn label="לאשר ולשמור" style={{ minHeight: 44 }} onPress={() => act(() => rpc('answer', { p_id: j.id, p_yes: true }), 'הרגע נשמר')} /><Link label="לא הפעם" onPress={() => act(() => rpc('answer', { p_id: j.id, p_yes: false }))} /></> : <Sure label={j.ok ? 'להסיר' : 'מחכה לאישור, לבטל?'} onPress={() => act(() => rpc('answer', { p_id: j.id, p_yes: false }), 'הרגע הוסר')} />}</>))}</View> : <None t="עוד אין רגעים משותפים" />}</>}
    <View style={{ alignItems: 'center', marginTop: 28 }}>{exit}</View>
  </Page>;
}

function Letters({ st, act, toast, W }) {
  const [open, setOpen] = useState({}), [form, setForm] = useState(false), [edit, setEdit] = useState(null), today = iso(new Date());
  // A letter that its writer changed goes back into the envelope, so the new words are the ones that get read
  const changed = st.letters.filter(e => !e.mine && e.edited && open[e.id]).map(e => e.id).join();
  useEffect(() => { if (changed) setOpen(o => Object.fromEntries(Object.entries(o).filter(([k]) => !changed.split(',').includes(k)))); }, [changed]);
  const change = async e => { try { const v = open[e.id] || await rpc('open', { p_id: e.id }); setEdit({ ...e, ...v }); } catch { toast('לא הצליח להיפתח, נסה שוב'); } };
  useEffect(() => { const t = setTimeout(async () => setOpen({ 1: await rpc('open', {}), 2: { body: 'קצר' } }), 3500); return () => clearTimeout(t); }, []); const env = e => { const o = open[e.id], locked = e.lock && e.lock > today, note = e.mine && e.opened ? 'נפתח' : locked ? 'נעול עד ' + he(e.lock) : !e.mine && !e.opened ? 'חדש' : !e.mine && e.edited ? 'עודכן' : e.pic ? 'יש תמונה בפנים' : '';
    const tap = async () => { if (o) return setOpen(({ [e.id]: _, ...r }) => r); if (locked && !e.mine) return toast('עוד לא. נפתח ב־' + he(e.lock)); try { const v = await rpc('open', { p_id: e.id }); setOpen(p => ({ ...p, [e.id]: v })); } catch { toast('לא הצליח להיפתח, נסה שוב'); } };
    return <View key={e.id} style={{ marginTop: 20 }}><Pressable accessibilityRole="button" onPress={tap}>{o
      ? <View style={[{ backgroundColor: P, borderRadius: 4, padding: 20, minHeight: 168 }, shadow]}><T hand long s={28} c="#a5362f">{e.w}</T>{!!o.body && <T hand long s={24} c={INK}>{o.body}</T>}{o.img && <View style={[{ width: '78%', alignSelf: 'center', backgroundColor: '#fff', padding: 8, paddingBottom: 26, marginTop: 22, transform: [{ rotate: '-2deg' }] }, shadow]}><Image source={{ uri: o.img }} accessibilityLabel="התמונה מהמכתב" style={{ width: '100%', height: 260 }} resizeMode="cover" /><View style={{ position: 'absolute', top: -12, alignSelf: 'center', width: 76, height: 24, backgroundColor: '#f7c58fcc', transform: [{ rotate: '3deg' }] }} /></View>}</View>
      : <View style={[{ height: 168, borderRadius: 6, overflow: 'hidden', backgroundColor: P }, shadow]}><Envelope w={W - 36} c={e.cat} /><View style={{ position: 'absolute', top: 10, left: 12, width: 44, height: 52, backgroundColor: '#fff', borderWidth: 2, borderStyle: 'dashed', borderColor: '#cdb39f', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-4deg' }] }}><Stamp c={e.cat} /></View>{!!note && <View style={{ position: 'absolute', top: 12, right: 14, backgroundColor: '#fffc', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 }}><T bold s={13} c={INK}>{note}</T></View>}<T hand s={27} c={INK} style={{ position: 'absolute', bottom: 7, left: 0, right: 0, textAlign: 'center' }}>{e.w}</T></View>}</Pressable>
      {e.mine && <View style={{ flexDirection: 'row-reverse', justifyContent: 'center', gap: 18 }}><Link c={P} label="לערוך" onPress={() => change(e)} />{o && !e.opened && <Sure c={P} label="למחוק את המכתב" onPress={() => act(() => rpc('unsend', { p_id: e.id }), 'המכתב נמחק')} />}</View>}</View>; };
  const sec = (t, a) => a.length > 0 && <><T hand s={28} style={{ marginTop: 13 }}>{t}</T>{a.map(env)}</>;
  return <><Page title="לפתוח כש..." sub="מכתבים שמחכים לרגע הנכון."><Btn label="לכתוב מכתב חדש" onPress={() => setForm(true)} />{sec('בשבילי', st.letters.filter(e => !e.mine))}{sec('שכתבתי', st.letters.filter(e => e.mine))}{!st.letters.length && <None t="עוד אין מכתבים. מי כותב ראשון?" />}</Page>
    <Compose open={form} close={() => setForm(false)} act={act} />
    {edit && <Compose key={edit.id} edit={edit} open close={() => setEdit(null)} act={act} saved={v => setOpen(o => o[edit.id] ? { ...o, [edit.id]: v } : o)} />}</>;
}

function Compose({ open, close, act, edit, saved }) {
  const known = !edit || EV.some(e => e[1].includes(edit.w)), [w, setW] = useState(edit ? known ? edit.w : '*' : EV[0][1][0]), [own, setOwn] = useState(known ? '' : edit.w), [body, setBody] = useState(edit?.body || ''), [img, setImg] = useState(edit?.img || null), [lock, setLock] = useState(edit?.lock > iso(new Date()) ? edit.lock : null), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  useEffect(() => { if (!edit) ls.get('zd-draft').then(d => d && setBody(d)); }, []);
  const add = async () => { try { const p = await pick('library', 900); if (p) setImg(p); } catch { setErr('לא הצלחתי לפתוח את התמונה'); } };
  const send = async () => { const name = w === '*' ? own.trim() : w; if (!name) return setErr('איך קוראים לאירוע?'); if (!body.trim() && !img) return setErr('קודם כותבים משהו או מוסיפים תמונה'); setBusy(true); setErr('');
    const cat = w === '*' ? 2 : EV.findIndex(e => e[1].includes(w));
    if (edit) { const done = await act(() => rpc('letter_edit', { p_id: edit.id, p_w: name, p_cat: cat, p_body: body.trim(), p_img: img, p_lock: lock }), 'המכתב עודכן'); setBusy(false); if (!done) return setErr('לא נשמר, נסה שוב כשיש קליטה'); saved({ body: body.trim(), img }); return close(); }
    const ok = await act(() => rpc('letter', { p_w: name, p_cat: cat, p_body: body.trim(), p_img: img, p_lock: lock }), 'המכתב נשלח במעטפה'); setBusy(false);
    if (!ok) return setErr('לא נשלח, נסה שוב כשיש קליטה'); setBody(''); ls.set('zd-draft', null); setImg(null); setLock(null); setOwn(''); setW(EV[0][1][0]); close(); };
  const chip = t => <Pressable key={t} accessibilityRole="radio" accessibilityState={{ checked: w === t }} onPress={() => setW(t)} style={{ borderRadius: 20, borderWidth: 1.5, borderColor: w === t ? RED : '#e3c6ae', backgroundColor: w === t ? '#ffd9d3' : '#fff', paddingHorizontal: 13, minHeight: 40, justifyContent: 'center' }}><T s={15} bold={w === t} c={INK}>{t === '*' ? 'אירוע אחר' : t}</T></Pressable>;
  return <Sheet open={open} close={close} title={edit ? 'עריכת מכתב' : 'מכתב חדש'}>
    {EV.map(([g, a], i) => <View key={g} style={{ gap: 7 }}><T bold s={14} c="#6d5248">{g}</T><View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 7 }}>{a.map(chip)}{i === 3 && chip('*')}</View></View>)}
    {w === '*' && <TextInput style={[input, { textAlign: 'right' }]} value={own} onChangeText={setOwn} maxLength={40} placeholder="שם האירוע" placeholderTextColor="#8a7468" />}
    <T bold c={INK}>מה כתוב בפנים</T><TextInput multiline accessibilityLabel="תוכן המכתב" value={body} onChangeText={t => { setBody(t); if (!edit) ls.set('zd-draft', t); }} maxLength={600} style={[input, { fontSize: 18, minHeight: 120, textAlign: 'right', textAlignVertical: 'top' }]} />
    {img ? <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 14 }}><Image source={{ uri: img }} style={{ width: 84, height: 84, borderWidth: 4, borderColor: '#fff' }} /><Link label="להחליף" onPress={add} /><Link label="להסיר" onPress={() => setImg(null)} /></View> : <Pressable accessibilityRole="button" onPress={add} style={{ borderWidth: 2, borderStyle: 'dashed', borderColor: '#c98f6c', borderRadius: 12, minHeight: 48, justifyContent: 'center' }}><T bold c={WINE} style={{ textAlign: 'center' }}>להוסיף תמונה</T></Pressable>}
    {edit?.opened ? <T s={15} c="#6d5248">המכתב כבר נקרא. אחרי השמירה יופיע עליו "עודכן".</T> : <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' }}><T c={INK}>{lock ? 'נעול עד ' + he(lock) : 'אפשר לפתוח בכל זמן'}</T><Link label={lock ? 'לבטל נעילה' : 'לנעול עד תאריך'} onPress={() => { const t = new Date(Date.now() + DAY); lock ? setLock(null) : pickDate(t, t, d => setLock(iso(d))); }} /></View>}
    {!!err && <T bold c="#a5262b">{err}</T>}<Btn label={edit ? 'לשמור שינויים' : 'לסגור במעטפה'} busy={busy} onPress={send} /><Link label={edit ? 'ביטול' : 'אחר כך'} onPress={close} /></Sheet>;
}

function Login({ done, first }) {
  const [e, setE] = useState(''), [p, setP] = useState(''), [err, setErr] = useState(first), [busy, setBusy] = useState(false);
  const go = async () => { if (!e.trim() || !p) return; setBusy(true); setErr(''); try { await login(e.trim(), p); setP(''); await done(); } catch (x) { setErr(x.status === 400 ? 'המייל או הסיסמה לא נכונים' : 'אין חיבור לשרת'); } setBusy(false); };
  const f = [input, { textAlign: 'left' }];
  return <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'center', padding: 24 }}><T hand s={54} style={{ textAlign: 'center' }}>מצפון לדרום</T><T s={17} style={{ textAlign: 'center', marginBottom: 26 }}>המקום של שנינו.</T>
    <View style={[{ backgroundColor: P, borderRadius: 6, padding: 22, gap: 10, transform: [{ rotate: '-0.8deg' }] }, shadow]}><T bold c={INK}>מייל</T><TextInput testID="em" accessibilityLabel="מייל" style={f} value={e} onChangeText={setE} autoCapitalize="none" keyboardType="email-address" autoComplete="email" /><T bold c={INK}>סיסמה</T><TextInput testID="pw" accessibilityLabel="סיסמה" style={f} value={p} onChangeText={setP} secureTextEntry autoComplete="current-password" onSubmitEditing={go} />{!!err && <T bold s={15} c="#a5262b">{err}</T>}<Btn label="להיכנס" busy={busy} onPress={go} style={{ marginTop: 8 }} /></View></KeyboardAvoidingView>;
}

function Main() {
  const { width: W, height: H } = useWindowDimensions(), ins = useSafeAreaInsets();
  const [st, setSt] = useState(null), [phase, setPhase] = useState('load'), [tab, setTab] = useState('now'), [msg, setMsg] = useState(''), [net, setNet] = useState(true), [fly, setFly] = useState(null), [shot, setShot] = useState(null), [keep, setKeep] = useState(false), [mood, setMood] = useState(false), [rec, setRec] = useState(null), [recNew, setRecNew] = useState(false), [voice, setVoice] = useState(null), [hello, setHello] = useState(null), [story, setStory] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState(configured ? '' : 'האפליקציה נבנתה בלי כתובת שרת'), [bye, setBye] = useState(false), [, tick] = useState(0);
  const tt = useRef(), run = useRef(null), more = useRef(false), bg = useRef(false);
  const toast = useCallback(s => { setMsg(s); clearTimeout(tt.current); tt.current = setTimeout(() => setMsg(''), 2800); }, []);
  const hearts = useCallback(dir => { Vibration.vibrate([0, 60, 60, 120]); setFly({ k: Date.now(), dir }); setTimeout(() => setFly(null), 2100); }, []);
  const out = useCallback(async m => { await logout(); mem.clear(); forgetVoices(); setSt(null); setStory(false); setHello(null); setMood(false); setRec(null); setErr(m || ''); setPhase('login'); setTab('now'); }, []);
  // One sync at a time; a change made while one runs triggers another
  const sync = useCallback(() => {
    if (run.current) { more.current = true; return run.current; }
    return run.current = (async () => { do { more.current = false; try {
      if (!await session()) { setPhase('login'); return; }
      const s = await rpc('state'); setNet(true); setSt(s); setPhase('in'); tick(x => x + 1);
      const live = new Set([s.N?.id, s.S?.id, ...s.kept.map(x => x.id), ...s.moments.flatMap(x => [x.n, x.s])]); for (const k of mem.keys()) if (!live.has(k)) mem.delete(k);
      const o = s.me === 'N' ? 'S' : 'N', g = s.greet?.[o]; if (themeOf(s) !== 'base' && await ls.get('zd-greet') !== g.at) { await ls.set('zd-greet', g.at); setHello({ k: g.k, from: o, id: g.at }); }
      const n = (await news(s)).filter(x => !x.greet); if (n.length) { if (n.some(x => x.heart)) hearts(s.me === 'N' ? -1 : 1); toast(n[0].t); }
      if (!bg.current) { bg.current = true; startBackground().catch(() => {}); }
      updateWidget(s).catch(() => {});
    } catch (e) { if (e.message === 'not allowed') await out('המייל הזה לא מוגדר באפליקציה'); else if (e.message === 'out') await out(); else { setNet(false); setPhase(p => p === 'load' ? 'wait' : p); } } } while (more.current); })().finally(() => { run.current = null; });
  }, []);
  useEffect(() => { if (configured) sync(); else setPhase('login'); const i = setInterval(() => { if (AppState.currentState === 'active' && configured) sync(); }, 12e3), a = AppState.addEventListener('change', s => s === 'active' && configured && sync()); return () => { clearInterval(i); a.remove(); }; }, []);
  useEffect(() => { const t = [[6, () => setTab('jar')], [9, () => setStory(true)]].map(([n, f]) => setTimeout(f, n * 1e3)); return () => t.forEach(clearTimeout); }, []);
  useEffect(() => { if (!bye) return; const t = setTimeout(() => setBye(false), 3000); return () => clearTimeout(t); }, [bye]);
  const act = async (fn, ok) => { try { const v = await fn(); const m = typeof ok === 'function' ? ok(v) : ok; if (m) toast(m); await sync(); return true; } catch (e) { toast(e.message === 'already saved' ? 'הרגע הזה כבר שמור' : e.message === 'need both photos' ? 'צריך תמונה משני הצדדים' : 'לא הצליח, נסה שוב כשיש קליטה'); return false; } };
  const camera = async () => { try { const p = await pick('camera', 1000); if (p) { setKeep(false); setVoice(null); setRecNew(false); setShot(p); } } catch (e) { toast(e.message === 'denied' ? 'צריך לאשר גישה למצלמה בהגדרות' : 'הצילום לא הצליח, נסה שוב'); } };
  const send = async () => { setBusy(true); if (await act(() => rpc('photo2', { p_data: shot, p_keep: keep, p_voice: voice }), keep ? 'נשלחה ונשמרה לתמיד' : 'נשלחה, תיעלם אחרי 24 שעות')) setShot(null); setBusy(false); };
  const love = () => { hearts(st.me === 'N' ? 1 : -1); act(() => rpc('ping', { p_kind: 'heart' }), st.me === 'N' ? 'שלחת לה לב' : 'שלחת לו לב'); };
  const greet = () => { const w = which(); act(() => rpc('greet', { p_k: w }), (w === 'dawn' ? 'שלחת בוקר טוב. השמיים ' : 'שלחת לילה טוב. השמיים ') + (st.me === 'N' ? 'אצלה' : 'אצלו') + (w === 'dawn' ? ' הפכו לזריחה' : ' התמלאו בכוכבים')); };
  const saveMood = (k, x) => { setMood(false); act(() => rpc('mood', { p_k: k, p_x: x }), k || x ? 'המצב שלך עודכן' : 'המצב הוסר'); };
  const days = st?.day ? Math.round((local(st.day) - local(iso(new Date()))) / DAY) : -1, meet = days < 0 ? 'מתי נפגשים?' : days === 0 ? 'היום נפגשים' : days === 1 ? 'מחר נפגשים' : (days === 2 ? 'עוד יומיים' : `עוד ${days} ימים`) + '\nואנחנו ביחד';
  const exit = <Pressable accessibilityRole="button" onPress={() => bye ? out() : setBye(true)} style={{ minHeight: 44, borderRadius: 22, backgroundColor: '#ffffff24', paddingHorizontal: 14, justifyContent: 'center' }}><T bold s={14}>{bye ? 'לצאת באמת?' : 'יציאה'}</T></Pressable>;
  const nav = (k, t, i) => { const on = tab === k; return <Pressable key={k} testID={'t-' + k} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setTab(k)} style={{ flex: 1, alignItems: 'center', paddingVertical: 5, borderRadius: 21, backgroundColor: on ? '#fbd9c0' : P }}><Icon n={i} s={24} c={on ? WINE : '#6d5248'} /><T bold s={13} c={on ? WINE : '#6d5248'}>{t}</T></Pressable>; };
  return <View style={{ flex: 1, backgroundColor: '#0d2e38' }}><StatusBar style="light" /><Sky t={themeOf(st)} w={W} h={Math.max(H, 600) + ins.top + ins.bottom} />
    <View style={{ flex: 1, paddingTop: ins.top + 10, paddingBottom: ins.bottom + 8 }}>
      {phase === 'login' ? <Login key={err} first={err} done={sync} /> : !st ? <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><Heart />{!net && <T style={{ marginTop: 14 }}>אין חיבור כרגע, מנסה שוב</T>}</View> : <>
        <View style={{ flex: 1 }}>{tab === 'now' ? <Now {...{ st, act, camera, love, fly, greet, toast, setMood, setRec }} /> : tab === 'jar' ? <Jar {...{ st, act, W, exit, toast, setStory }} /> : <Letters {...{ st, act, toast, W }} />}</View>
        {!net && <T s={14} style={{ textAlign: 'center', paddingVertical: 4 }}>אין חיבור כרגע, מנסה שוב</T>}
        <View style={[{ flexDirection: 'row-reverse', marginHorizontal: 16, marginTop: 6, backgroundColor: P, borderRadius: 26, padding: 5 }, shadow]}>{nav('now', 'עכשיו', 'cam')}{nav('jar', 'רגעים', 'jar')}{nav('letters', 'מכתבים', 'mail')}</View></>}
    </View>
    <Sheet open={!!shot} close={() => setShot(null)} title={recNew ? 'כמה מילים ממך' : 'לשלוח את זה?'}>{recNew ? <Recorder done={v => { setVoice(v); setRecNew(false); }} close={() => setRecNew(false)} /> : <>{shot && <Image source={{ uri: shot }} accessibilityLabel="התמונה שצילמת" style={{ width: '100%', height: Math.min(300, H * 0.36), borderWidth: 8, borderColor: '#fff' }} resizeMode="cover" />}<Opt on={!keep} onPress={() => setKeep(false)} t="נעלמת לבד" d="נמחקת אצל שניכם אחרי 24 שעות" /><Opt on={keep} onPress={() => setKeep(true)} t="נשמרת לתמיד" d="נכנסת לתמונות השמורות" />{voice ? <><Voice v={voice} toast={toast} /><Link label="להסיר הקלטה" onPress={() => setVoice(null)} /></> : <Pressable accessibilityRole="button" onPress={() => setRecNew(true)} style={{ borderWidth: 2, borderStyle: 'dashed', borderColor: '#c98f6c', borderRadius: 14, minHeight: 48, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8 }}><Icon n="mic" s={22} c={WINE} /><T bold c={WINE}>להוסיף הודעה קולית</T></Pressable>}<Btn label="לשלוח" busy={busy} onPress={send} /><Link label="ביטול" onPress={() => setShot(null)} /></>}</Sheet>
    <Sheet open={mood && !!st} close={() => setMood(false)} title="איך אני עכשיו?">{mood && st && <MoodPicker me={st.me} m={st.mood?.[st.me]} set={saveMood} close={() => setMood(false)} />}</Sheet>
    <Sheet open={!!rec} close={() => setRec(null)} title="כמה מילים ממך">{rec && <Recorder close={() => setRec(null)} done={v => { const id = rec; setRec(null); act(() => rpc('voice_set', { p_id: id, p_voice: v }), 'ההקלטה נדבקה לתמונה'); }} />}</Sheet>
    {story && st && <Story st={st} meet={meet} close={() => setStory(false)} Pic={Pic} Duo={Duo} top={ins.top} bottom={ins.bottom} />}
    {hello && <Hello key={hello.id} k={hello.k} from={hello.from} done={() => setHello(null)} />}
    {!!msg && <View pointerEvents="none" accessibilityLiveRegion="polite" style={[{ position: 'absolute', zIndex: 20, top: ins.top + 10, left: 18, right: 18, backgroundColor: INK, borderRadius: 24, padding: 13 }, shadow, { elevation: 20 }]}><T bold c="#fff" style={{ textAlign: 'center' }}>{msg}</T></View>}
  </View>;
}

export default function App() {
  const [ok, bad] = useFonts({ Hand: GveretLevin_400Regular, Body: Assistant_400Regular, Bold: Assistant_700Bold });
  if (!ok && !bad) return null;
  return <SafeAreaProvider><Main /></SafeAreaProvider>;
}
