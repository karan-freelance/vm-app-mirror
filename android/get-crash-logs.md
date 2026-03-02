# How to Get Crash Logs from Your Phone

## Prerequisites

1. **Enable Developer options on your phone**
   - Settings → About phone → Tap **Build number** 7 times

2. **Enable USB debugging**
   - Settings → Developer options → **USB debugging** → ON

3. **Connect phone to PC with USB cable**
   - When prompted on phone, allow USB debugging for this computer

4. **Install ADB** (if not already)
   - Android SDK platform-tools (comes with Android Studio), or
   - Download: https://developer.android.com/studio/releases/platform-tools

---

## Option A: Live crash log (recommended)

1. Open **Command Prompt** or **PowerShell** on your PC.

2. Go to your project and ensure device is connected:
   ```bash
   cd c:\Android\vaidyamanager
   adb devices
   ```

3. **Clear old logs**, then start capturing. Reproduce the crash (open the app):
   ```bash
   adb logcat -c
   adb logcat *:E AndroidRuntime:E ReactNative:V ReactNativeJS:V | findstr /i "vaidyamanager crash fatal exception"
   ```
   Or to see **all errors** (simpler):
   ```bash
   adb logcat *:E
   ```

4. **Save full log to a file** (then open the app and crash):
   ```bash
   adb logcat -d > crash-log.txt
   ```
   Or stream and save while you use the app:
   ```bash
   adb logcat > crash-log.txt
   ```
   (Press Ctrl+C when done, then open `crash-log.txt`)

---

## Option B: Filter only your app + React Native

```bash
adb logcat --pid=$(adb shell pidof -s com.vaidyamanager.app) *:E
```

Or save filtered log to file:
```bash
adb logcat -v time *:E | tee crash-log.txt
```
Then open the app, make it crash, stop with Ctrl+C and open `crash-log.txt`.

---

## What to look for in the log

- Lines containing: **FATAL EXCEPTION**, **AndroidRuntime**, **Caused by**, **at com.vaidyamanager**, **at com.facebook.react**, **at com.microsoft.codepush**
- The **first "Caused by"** line is usually the root cause
- Copy the full stack trace (from "FATAL EXCEPTION" down to the end of that block) and share it for debugging

---

## If ADB doesn’t see your device

- Install/update USB drivers for your phone (manufacturer’s site or Android Studio)
- Try another USB cable (some are charge-only)
- On phone: set USB mode to **File transfer / MTP** or **PTP**
- Run: `adb kill-server` then `adb start-server` then `adb devices`
