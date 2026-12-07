# Picko

Picko is an offline-first Android shopping list for the CodeTribe React Native Task 4 assessment.

## Develop on Windows

Use Node.js compatible with Expo SDK 58, npm, and an Android device or emulator.

```bash
npm ci
npx expo start --android
```

Expo Router opens the default list from `app/index.tsx`. The screen reads normalized Redux Toolkit entities through selectors and sends input through typed commands. AsyncStorage saves versioned snapshots under `picko:state` after hydration. Writes are serialized and retried through the save banner. Closing the app abruptly before a write finishes can lose the latest change. Corrupt data requires explicit recovery, and newer-format data is preserved.

## Use the list

- Tap **Add item**, enter a name and quantity, then tap **Add to list**. Names allow up to 60 characters after trimming and collapsing spaces. Quantities are whole numbers from 1 to 999.
- Use **+** or **−** to change quantity, or use the pencil to edit the name and quantity together.
- Tap the checkbox to mark the entry as picked. Tap it again to unpick it. The progress bar counts entries.
- Use the trash button to delete. **Undo** restores the deletions shown in the banner for five seconds. Consecutive deletes within that window can be undone together.
- If saving fails, use **Retry saving** before closing the app.

## Verify

```bash
npm run typecheck
npm run lint
npm test -- --runInBand
npx expo-doctor
```

Jest covers command validation, restore behavior, storage and the main list flow through a real Redux store. Sprint 2 verification passed TypeScript, direct ESLint, 15 Jest tests, all 20 Expo Doctor checks, and an Android Hermes bundle export. Physical Android testing and APK verification are pending.

## Build a standalone Android APK

With an Expo account and Android signing configured:

```bash
npx eas-cli@latest build --platform android --profile preview
```

Install the resulting APK on Android. With Metro stopped and airplane mode on, open the app and exercise add, edit, quantity, check, delete and undo. Force-stop and relaunch to confirm the latest saved data returns. Check that the keyboard leaves the sheet controls reachable and that TalkBack announces the controls and checkbox state.

This Sprint 2 build covers the default list. Multiple lists, categories, shopping modes and trip history are later gates.
