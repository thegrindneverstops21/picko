# Picko

Picko is an offline-first Android shopping list for the CodeTribe React Native Task 4 assessment.

## Develop on Windows

Use Node.js compatible with Expo SDK 58, npm, and an Android device or emulator.

```bash
npm ci
npx expo start --android
```

Expo Router opens Home from `app/index.tsx`. The screen reads normalized Redux Toolkit entities through selectors and sends input through typed commands. AsyncStorage saves versioned snapshots under `picko:state` after hydration. Writes are serialized and retried through the save banner. Closing the app abruptly before a write finishes can lose the latest change. Corrupt data requires explicit recovery, and newer-format data is preserved.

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

## Multiple lists and shopping

- Home shows the last opened list first. **Create list** adds a list, and **Manage** lets you change its name, accent or icon, or confirm deletion. Keep at least one list.
- **Plan** opens the item editor and category groups. **Start shopping** opens Shop, which shows picked entries in a separate section. Home can resume an active session.
- Picko suggests names and categories from a small offline dictionary. Choose a category to correct a match. Manage custom categories from Home. Deleting a custom category moves its items to Other.
- Matching unchecked items in the same list and category combine, up to 999. Checked items stay separate. Swipe left to reveal a delete button, or use the visible trash icon.
- The Sprint 2 flow was tried on an Android phone through Expo Go. Standalone APK and final device checks are deferred.


## Finish and reuse trips

In Shop, tap **Finish shopping**. A partial trip asks for confirmation. History keeps the picked states and category names recorded at finish, even if the original list is edited or deleted. From the completion screen, keep the live list, reset its checkboxes, carry remaining items forward, or create a fresh unchecked copy.

Open **Templates** for an independent starter list. **Pick Again** uses picked items from saved trips. Favourite products there, select a target list, and add suggestions that are not already unchecked on that list. Search, category and status filters in Plan and Shop leave the overall progress count intact.

History and favourites are stored locally in the same snapshot as lists. History grows with completed trips, and this version does not automatically remove older trips.
