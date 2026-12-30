import AsyncStorage from '@react-native-async-storage/async-storage';
const C = globalThis.CONFIG || {};
export const configured = /^https?:/.test(C.url || '') && !!C.key && !/PASTE/.test(C.url + C.key);
export const ls = {
  get: async k => { try { return JSON.parse(await AsyncStorage.getItem(k)); } catch { return null; } },
  set: async (k, v) => { try { v == null ? await AsyncStorage.removeItem(k) : await AsyncStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
let ses = null, ref = null;
export const session = async () => ses ??= await ls.get('zd-ses');
export const logout = async () => { ses = null; await Promise.all(['zd-ses', 'zd-seen', 'zd-widget', 'zd-greet'].map(k => ls.set(k, null))); };
const post = (p, b, t) => fetch(C.url.replace(/\/+$/, '') + p, { method: 'POST', headers: { apikey: C.key, 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: JSON.stringify(b) });
const auth = async (grant, b) => {
  const q = await post('/auth/v1/token?grant_type=' + grant, b);
  if (!q.ok) { const e = Error('auth'); e.status = q.status; throw e; }
  const j = await q.json();
  ses = { a: j.access_token, r: j.refresh_token, x: Date.now() + (j.expires_in - 60) * 1e3 };
  await ls.set('zd-ses', ses);
};
export const login = (email, password) => auth('password', { email, password });
const renew = () => ref ??= auth('refresh_token', { refresh_token: ses.r })
  .catch(async e => { if (e.status >= 400 && e.status < 500 && e.status !== 429) { await logout(); throw Error('out'); } throw e; })
  .finally(() => { ref = null; });
export async function rpc(f, a = {}, again) {
  if (!await session()) throw Error('out');
  if (Date.now() > ses.x) await renew();
  const q = await post('/rest/v1/rpc/zd_' + f, a, ses.a);
  if (q.status === 401 && !again) { await renew(); return rpc(f, a, true); }
  const t = await q.text(), j = t ? JSON.parse(t) : null;
  if (!q.ok) throw Error(j?.message || 'server');
  return j;
}
// What the other side did since this phone last looked
export async function news(st) {
  const seen = await ls.get('zd-seen') || {}, o = st.me === 'N' ? 'S' : 'N', her = o === 'S', out = [];
  if (st.heart && st.heart !== seen.h) out.push({ heart: true, t: her ? 'היא שלחה לך לב' : 'הוא שלח לך לב' });
  if (st[o] && seen.p && st[o].id !== seen.p) out.push({ t: 'הגיעה תמונה חדשה' });
  if (st.ask && st.ask !== seen.a) out.push({ t: her ? 'היא רוצה לראות מה איתך' : 'הוא רוצה לראות מה איתך' });
  const g = st.greet?.[o]?.at || '-';
  if (seen.g && g !== seen.g) out.push({ greet: true, t: (st.greet[o].k === 'dawn' ? 'בוקר טוב ' : 'לילה טוב ') + (o === 'N' ? 'מהצפון' : 'מהדרום') });
  const L = st.letters.filter(e => !e.mine).length;
  if (seen.l != null && L > seen.l) out.push({ t: 'מחכה לך מכתב חדש' });
  await ls.set('zd-seen', { h: st.heart, a: st.ask, p: st[o]?.id || seen.p || '-', l: L, g });
  return out;
}
