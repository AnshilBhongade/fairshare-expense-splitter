# FairShare — fair share calculator (Expo: Android + Web)

One codebase (React Native + react-native-web). Works on Android, iOS and the browser.

## Setup

```bash
npx create-expo-app@latest fairshare --template blank
cd fairshare

# web support + the libraries this app uses (expo install picks versions matching your SDK)
npx expo install react-native-web react-dom @expo/metro-runtime
npx expo install @react-native-async-storage/async-storage expo-clipboard react-native-safe-area-context expo-status-bar
```

Copy `App.js` and the `src/` folder from this project into the new app (replace the generated `App.js`).

## Run

```bash
npx expo start          # press "w" for web, or scan the QR code with Expo Go on Android
npx expo start --web    # web only
npx expo start --android
```

## Build

```bash
npx expo export --platform web      # static web build in dist/
npx eas build -p android --profile preview   # installable APK (needs an Expo account)
```

## Features

- Group: name, currency (12 options), people (add / rename / remove), light / dark / system theme
- Expenses: add, edit, delete; choose who paid and who shares
  - Split equally, by exact amounts, by percentages, or by shares (e.g. 2 adults + 1 child)
  - Live per-person preview, validation, "reset to even split"
- Settle up: net balance per person, minimal "who pays whom" list, mark payments as paid / undo
- Share or copy a text summary (native share sheet on Android, Web Share or clipboard on web)
- Quick split: bill + tax % + tip % (pre-tax or post-tax), people count, round-up option
- Money stored as integer cents; remainders are distributed so totals always add up exactly
- Data saved on-device (AsyncStorage on Android, localStorage on web)
