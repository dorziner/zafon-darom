mkdir -p shots
adb install -g android/app/build/outputs/apk/release/app-release.apk
adb shell monkey -p com.zafondarom.app -c android.intent.category.LAUNCHER 1
sleep 60
shot() { sleep 1; adb exec-out screencap -p > shots/$1.png; }
shot 1_after_a_minute_last
adb shell input swipe 300 800 300 1700 250; sleep 1
adb shell input tap 540 560; sleep 2; shot 2_open
sleep 6; shot 3_moved_by_itself
adb shell input swipe 250 1300 250 1300 9000 & sleep 8; adb exec-out screencap -p > shots/4_held_stays.png; wait
sleep 8; shot 5_goes_on
adb shell input keyevent 4; sleep 1
adb shell input tap 180 2170; sleep 6; shot 6_letters
adb shell input tap 540 2030; sleep 1
adb shell uiautomator dump /sdcard/u.xml >/dev/null; adb pull /sdcard/u.xml u.xml >/dev/null
read x y < <(python3 -c "
import re
t=open('u.xml').read();m=[re.search(r'bounds=.\[(\d+),(\d+)\]\[(\d+),(\d+)\]',n) for n in re.findall(r'<node[^>]*>',t) if 'לערוך' in n]
a=[int(v) for v in m[-1].groups()] if m else [0,0,2,2];print((a[0]+a[2])//2,(a[1]+a[3])//2)")
echo "edit at $x $y" > shots/log.txt
adb shell input tap $x $y; sleep 2; shot 7_edit_top
adb shell input swipe 540 1800 540 500 300; sleep 1; adb shell input swipe 540 1800 540 500 300; shot 8_edit_bottom
adb logcat -d | grep -iE "ReactNativeJS|FATAL" | tail -20 >> shots/log.txt
