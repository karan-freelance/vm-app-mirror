# Vaidya Manager

A [React Native](https://reactnative.dev) mobile app for clinic and prescription management, bootstrapped with [`@react-native-community/cli`](https://github.com/react-native-community/cli).

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Backend (API) Setup](#backend-api-setup)
- [Configuring the API URL](#configuring-the-api-url)
- [Running the App](#running-the-app)
- [Project Structure & Path Aliases](#project-structure--path-aliases)
- [Troubleshooting](#troubleshooting)
- [Learn More](#learn-more)

---

## Prerequisites

Before setting up, ensure you have the following installed:

| Requirement | Notes |
|------------|--------|
| **Node.js** | Version **18 or higher** (see `package.json` engines). [Download](https://nodejs.org/) or use [nvm](https://github.com/nvm-sh/nvm). |
| **npm** | Comes with Node. |
| **React Native environment** | Complete the official [React Native – Environment Setup](https://reactnative.dev/docs/environment-setup) up to the “Creating a new application” step. |
| **Android** | Android Studio, SDK (API 24+), and an emulator or physical device with USB debugging. |
| **iOS** (macOS only) | Xcode, CocoaPods, and iOS Simulator or device. |

Verify Node:

```bash
node -v   # should be >= 18
npm -v
```

---

## Quick Start

### 1. Clone and install dependencies

```bash
# Clone the repo (if not already)
# git clone <repository-url>
# cd vaidyamanager

# Install dependencies
npm install --legacy-peer-deps
```

### 2. Start Metro (JavaScript bundler)

From the **project root**, in one terminal:

```bash
npm start
```

Keep this terminal open.

### 3. Run the app

Open a **second terminal** from the project root.

**Android:**

```bash
npx react-native run-android
```

**iOS (macOS only):**

```bash
npm run ios
```

You can also run the Android app from Android Studio and the iOS app from Xcode.

---

## Backend (API) Setup

The app talks to a Laravel backend (e.g. **vm-backend**). For local development you need the API running and the app pointed at it.

- **Option A – Laravel built-in server**  
  In the backend project directory:
  ```bash
  composer install
  # Configure .env (database, etc.)
  php artisan migrate --seed
  php artisan serve
  ```
  API will be at `http://127.0.0.1:8000`. For a physical device, use your machine’s LAN IP and ensure the device is on the same network.

- **Option B – XAMPP / Apache**  
  If you serve the backend from XAMPP (e.g. `http://localhost/vm-backend/` or `http://192.168.x.x/vm-backend/`), use that base URL in the app (see below).

---

## Configuring the API URL

In **development**, the app uses a configurable base URL; in **production** it uses the production API.

- **File to edit:** `src/configs/index.js`
- **Current logic:**  
  - Dev: `BaseURL` is set to a local URL (e.g. `http://apidev.ayushmanager.com/`).  
  - Production: `https://api.vaidyamanager.com/`

**For local development:**

1. Open `src/configs/index.js`.
2. Set the `BaseURL` used in `__DEV__` to your backend base URL **including trailing slash**, for example:
   - Emulator: `http://10.0.2.2:8000/` (Android emulator → host machine)
   - Physical device / same machine: `http://YOUR_LOCAL_IP/vm-backend/` or `http://YOUR_LOCAL_IP:8000/`

Example (adjust IP and path to match your setup):

```javascript
const BaseURL = __DEV__
  ? 'http://10.0.2.2:8000/'           // Android emulator → Laravel "php artisan serve"
  : 'https://api.vaidyamanager.com/';
```

Save the file; Metro will pick up the change (reload the app if needed).

---

## Running the App

| Task | Command |
|------|--------|
| Start Metro | `npm start` |
| Run Android | `npm run android` |
| Run iOS | `npm run ios` |
| Lint | `npm run lint` |
| Tests | `npm test` |

**Reload after code changes:**

- **Android:** Press <kbd>R</kbd> twice, or <kbd>Ctrl</kbd>+<kbd>M</kbd> (Windows/Linux) / <kbd>Cmd</kbd>+<kbd>M</kbd> (macOS) → Reload.
- **iOS Simulator:** <kbd>Cmd</kbd>+<kbd>R</kbd>.

---

## Project Structure & Path Aliases

Important folders under `src/`:

| Path | Purpose |
|------|--------|
| `src/configs` | API base URL, routes, colors, theme, auth, alerts. |
| `src/components` | Reusable UI components. |
| `src/container` | Screen-level containers. |
| `src/navigation` | Navigation and screen config. |
| `src/redux` / `src/store` | Redux state. |
| `src/services` | API and business logic. |
| `src/utils` | Helpers and utilities. |

Imports use **path aliases** (see `babel.config.js`), e.g.:

- `@configs` → `src/configs`
- `@components` → `src/components`
- `@container` → `src/container`
- `@navigation` → `src/navigation`
- `@redux` / `@store` → `src/redux` / `src/store`
- `@services` → `src/services`
- `@utils` → `src/utils`
- `@hooks` → `src/hooks`
- `@images` → `src/images`
- `@style` → `src/style`
- `@context` → `src/context`
- `@lib` → `src/lib`

Use these in imports instead of long relative paths.

---

## Troubleshooting

- **Metro won’t start / port in use**  
  Try: `npx react-native start --reset-cache`

- **Android build errors**  
  In `android/`: `./gradlew clean` then run `npm run android` again. Ensure Android SDK and NDK versions match `android/build.gradle` (e.g. `compileSdkVersion`, `ndkVersion`).

- **“Unable to connect to API” / network errors**  
  - Confirm backend is running and reachable (browser or `curl`).  
  - For emulator: use `10.0.2.2` for host machine.  
  - For device: use your computer’s LAN IP and ensure firewall allows the app.

- **More help**  
  See [React Native – Troubleshooting](https://reactnative.dev/docs/troubleshooting).

---

## Learn More

- [React Native](https://reactnative.dev)
- [Environment setup](https://reactnative.dev/docs/environment-setup)
- [Learn the basics](https://reactnative.dev/docs/getting-started)
- [React Native GitHub](https://github.com/facebook/react-native)
