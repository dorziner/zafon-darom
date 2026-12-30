import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
export const Heart = ({ s = 70 }) => <Svg width={s} height={s} viewBox="0 0 24 24"><Path d="M12 21.5C5 16 1.5 12.300 1.5 8a5.300 5.300 0 0 1 10.500-1.500A5.300 5.300 0 0 1 22.500 8c0 4.300-3.500 8-10.500 13.500z" fill="#f2545b" /><Path d="M5 8.200a2.600 2.600 0 0 1 2.700-2.500" fill="none" stroke="#fff" strokeWidth="1.300" strokeLinecap="round" opacity="0.8" /></Svg>;
const I = { cam: ['M3 8h4l2-3h6l2 3h4v11H3z', 'M15.500 13a3.500 3.500 0 1 1-7 0a3.500 3.500 0 1 1 7 0z'], eye: ['M2.500 12Q12 1.500 21.500 12Q12 22.500 2.500 12z', 'M15.200 12a3.200 3.200 0 1 1-6.400 0a3.200 3.200 0 1 1 6.400 0z'], jar: ['M4 4h12v14H4zM4 14h12', 'M16 7l4.500 1-2.500 13-9-1.800'], mail: ['M3 6h18v13H3z', 'M3 6l9 7 9-7'], mic: ['M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z', 'M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3'], play: ['M8 5l12 7-12 7z'], stop: ['M7 7h10v10H7z'], x: ['M6 6l12 12M18 6L6 18'] };
export const Icon = ({ n, c, s = 26 }) => <Svg width={s} height={s} viewBox="0 0 24 24">{I[n].map(d => <Path key={d} d={d} fill={n === 'play' || n === 'stop' || (n === 'mic' && d === I.mic[0]) ? c : 'none'} stroke={c} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />)}</Svg>;
const St = [
  <Path d="M20 38C8 28 4 22 4 15a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 7-4 13-16 23z" fill="#f2545b" />,
  <G><Path d="M4 22a16 16 0 0 1 32 0q-4-4-8 0-4-4-8 0-4-4-8 0-4-4-8 0z" fill="#3f7f96" /><Path d="M20 6V3M20 20v15a4 4 0 0 0 7 1" fill="none" stroke="#33201b" strokeWidth="2.500" /></G>,
  <G><Path d="M5 24h30v14H5z" fill="#e8833f" /><Path d="M5 24h30v5q-4 5-7.500 0-3.500 5-7.500 0-4 5-7.500 0-3.500 5-7.500 0z" fill="#fff0d8" /><Path d="M18 13h4v11h-4z" fill="#2f8b7b" /><Path d="M20 3q5 6 0 9-5-3 0-9z" fill="#f2b233" /></G>,
  <G><Path d="M2 38L15 8l9 18 5-8 9 20z" fill="#2f8b7b" /><Path d="M17 38q6-6 1-12t3-10" fill="none" stroke="#fff6ea" strokeWidth="3" strokeDasharray="4 3" /><Circle cx="31" cy="9" r="5" fill="#f2b233" /></G>];
export const Stamp = ({ c }) => <Svg width={34} height={40} viewBox="0 0 40 42">{St[c]}</Svg>;
const T = [['#f7dcc0', '#ffe9d2', '#efc7a2'], ['#cfdfe6', '#e2edf0', '#aac6d1'], ['#f6d98f', '#fce9b7', '#ebc265'], ['#c9dcc0', '#dfebd6', '#a5c39a']];
export const Envelope = ({ w, c }) => (
  <Svg width={w} height={168} viewBox={`0 0 ${w} 168`} style={{ position: 'absolute' }}>
    <Rect width={w} height={168} fill={T[c][0]} /><Path d={`M0 168L${w / 2} 76L${w} 168z`} fill={T[c][1]} /><Path d={`M0 0H${w}L${w / 2} 97z`} fill={T[c][2]} />
    <G transform={`translate(${w / 2 - 23} 70)`}><Path d="M23 2c6 0 7 3 12 5s8 6 8 12-1 8-2 13-7 8-12 10-9 2-14-1-9-5-11-11-1-9 1-14 5-8 9-11 5-3 9-3z" fill="#b8322f" /><Circle cx="23" cy="23" r="14" fill="#d2453f" /><Path d="M23 31c-6-4.500-8-7-8-10a4 4 0 0 1 8-1.200A4 4 0 0 1 31 21c0 3-2 5.500-8 10z" fill="#8e1f20" /></G>
  </Svg>
);
// The road between the two photos: a point at fraction f of its length
export const road = (w, h) => {
  const p = [[11, 27], [11, 44], [16, 50], [30, 50], [70, 50], [84, 50], [89, 56], [89, 73]].map(([x, y]) => [x * w / 100, y * h / 100]);
  const bz = (a, b, c, d) => Array.from({ length: 25 }, (_, i) => { const t = i / 24, u = 1 - t; return [0, 1].map(k => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]); });
  const pts = [...bz(p[0], p[1], p[2], p[3]), p[4], ...bz(p[4], p[5], p[6], p[7])], len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = f => { const L = f * len.at(-1); let i = 1; while (i < len.length - 1 && len[i] < L) i++; const s = (L - len[i - 1]) / (len[i] - len[i - 1] || 1); return [0, 1].map(k => pts[i - 1][k] + s * (pts[i][k] - pts[i - 1][k])); };
  return { d: 'M' + pts.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L'), at };
};
export const Road = ({ w, h, d }) => <Svg width={w} height={h} style={{ position: 'absolute' }}><Path d={d} fill="none" stroke="#fff6ea" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" /></Svg>;
