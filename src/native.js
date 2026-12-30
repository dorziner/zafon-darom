import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import * as BackgroundTask from 'expo-background-task';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { createAudioPlayer, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import * as FS from 'expo-file-system/legacy';
import { FlexWidget, ImageWidget, TextWidget, registerWidgetTaskHandler, requestWidgetUpdate } from 'react-native-android-widget';
import { ls, news, rpc, session } from './api';

const TASK = 'zd-news', DAY = 864e5;

function Photo({ w, width, height }) {
  const live = w && (w.keep || Date.now() - new Date(w.at) < DAY);
  return (
    <FlexWidget clickAction="OPEN_APP" style={{ width: 'match_parent', height: 'match_parent', backgroundColor: '#fff6ea', borderRadius: 14, padding: 7, alignItems: 'center', justifyContent: 'center' }}>
      {live ? <ImageWidget image={w.img} imageWidth={Math.max(60, width - 14)} imageHeight={Math.max(60, height - 40)} radius={8} resizeMode="cover" />
        : <FlexWidget style={{ height: Math.max(60, height - 40), justifyContent: 'center' }}><TextWidget text="מחכים לתמונה" style={{ fontSize: 18, color: '#6d5248' }} /></FlexWidget>}
      <TextWidget text={live ? w.who + ', ' + new Date(w.at).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }) : 'מצפון לדרום'} style={{ fontSize: 14, color: '#33201b', marginTop: 5 }} />
    </FlexWidget>
  );
}

export async function updateWidget(st) {
  const o = st.me === 'N' ? 'S' : 'N', x = st[o], old = await ls.get('zd-widget');
  let w = null;
  if (x) w = { id: x.id, at: x.at, keep: x.keep, who: o === 'N' ? 'צפון' : 'דרום', img: old?.id === x.id ? old.img : await rpc('img', { p_id: x.id }) };
  if (w && !w.img) w = null;
  await ls.set('zd-widget', w);
  await requestWidgetUpdate({ widgetName: 'Photo', renderWidget: i => <Photo w={w} width={i.width} height={i.height} />, widgetNotFound() {} });
}

async function check() {
  if (!await session()) return;
  const st = await rpc('state');
  for (const n of await news(st)) await Notifications.scheduleNotificationAsync({ content: { title: 'מצפון לדרום', body: n.t }, trigger: { channelId: 'main', seconds: 1, type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL } });
  await updateWidget(st);
}

TaskManager.defineTask(TASK, async () => {
  try { await check(); return BackgroundTask.BackgroundTaskResult.Success; } catch { return BackgroundTask.BackgroundTaskResult.Failed; }
});

export function setup() {
  Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });
  registerWidgetTaskHandler(async p => {
    if (p.widgetAction === 'WIDGET_DELETED' || p.widgetAction === 'WIDGET_CLICK') return;
    const show = async () => p.renderWidget(<Photo w={await ls.get('zd-widget')} width={p.widgetInfo.width} height={p.widgetInfo.height} />);
    await show();
    if (p.widgetAction !== 'WIDGET_RESIZED') { try { await check(); } catch {} await show(); }
  });
}

export async function startBackground() {
  await Notifications.setNotificationChannelAsync('main', { name: 'תמונות, לבבות ומכתבים', importance: Notifications.AndroidImportance.HIGH, vibrationPattern: [0, 60, 60, 120] });
  await Notifications.requestPermissionsAsync();
  await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: 15 });
}

// Returns a data URL, null if cancelled, or throws 'denied'. Re-encoding drops the location data.
export async function pick(source, max) {
  if (source === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) throw Error('denied');
  const o = { mediaTypes: ['images'], quality: 1, exif: false, cameraType: ImagePicker.CameraType.front };
  const r = source === 'camera' ? await ImagePicker.launchCameraAsync(o) : await ImagePicker.launchImageLibraryAsync(o);
  if (r.canceled) return null;
  const a = r.assets[0], c = ImageManipulator.manipulate(a.uri);
  if (Math.max(a.width, a.height) > max) c.resize(a.width > a.height ? { width: max } : { height: max });
  const img = await (await c.renderAsync()).saveAsync({ base64: true, compress: 0.72, format: SaveFormat.JPEG });
  return 'data:image/jpeg;base64,' + img.base64.replace(/\s/g, '');
}

export const pickDate = (value, min, ok) => DateTimePickerAndroid.open({ value, minimumDate: min, mode: 'date', onChange: (e, d) => { if (e.type === 'set' && d) ok(d); } });

// Small AAC files: they play on the iPhone link version as well
const VOICE = { isMeteringEnabled: true, extension: '.m4a', sampleRate: 44100, numberOfChannels: 1, bitRate: 48000, android: { outputFormat: 'mpeg4', audioEncoder: 'aac' }, ios: { outputFormat: 'aac ', audioQuality: 96 }, web: {} };
export function useRecorder() {
  const r = useAudioRecorder(VOICE), s = useAudioRecorderState(r, 100);
  return {
    on: s.isRecording, dur: (s.durationMillis || 0) / 1000, level: Math.max(0, Math.min(1, 1 + (s.metering ?? -60) / 45)),
    async start() { if (!(await requestRecordingPermissionsAsync()).granted) throw Error('denied'); await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true }); await r.prepareToRecordAsync(); r.record(); },
    async stop() { await r.stop(); await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }); const a = await FS.readAsStringAsync(r.uri, { encoding: 'base64' }); FS.deleteAsync(r.uri, { idempotent: true }).catch(() => {}); return 'data:audio/mp4;base64,' + a.replace(/\s/g, ''); },
  };
}
export async function playVoice(data, id, tick, end) {
  const i = data.indexOf(','), file = `${FS.cacheDirectory}voice-${id}.${/webm/.test(data.slice(0, i)) ? 'webm' : 'm4a'}`;
  await FS.writeAsStringAsync(file, data.slice(i + 1), { encoding: 'base64' });
  await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
  const p = createAudioPlayer({ uri: file }, { updateInterval: 100 });
  let done = false;
  const kill = () => { if (done) return; done = true; sub.remove(); p.remove(); FS.deleteAsync(file, { idempotent: true }).catch(() => {}); };
  const sub = p.addListener('playbackStatusUpdate', s => { if (done) return; tick(s.currentTime || 0); if (s.didJustFinish) end(); });
  p.play();
  return kill;
}
