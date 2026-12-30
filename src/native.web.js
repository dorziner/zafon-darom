import { useRef, useState } from 'react';
// Stand-ins for the browser preview used in development only
export const setup = () => {}, startBackground = async () => {}, updateWidget = async () => {};
export const pick = async () => globalThis.__pic || null;
export const pickDate = (v, min, ok) => ok(new Date(Date.now() + 9 * 864e5));
const WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
export function useRecorder() {
  const [s, set] = useState({ on: false, dur: 0, level: 0 }), t = useRef();
  return { ...s, async start() { const t0 = Date.now(); set({ on: true, dur: 0, level: 0 }); t.current = setInterval(() => { const d = (Date.now() - t0) / 1e3; set({ on: true, dur: d, level: Math.abs(Math.sin(d * 5)) }); }, 100); }, async stop() { clearInterval(t.current); set({ on: false, dur: 0, level: 0 }); return WAV; } };
}
export async function playVoice(data, id, tick, end) { const t0 = Date.now(), i = setInterval(() => { const d = (Date.now() - t0) / 1e3; tick(d); if (d > 2) end(); }, 100); return () => clearInterval(i); }
