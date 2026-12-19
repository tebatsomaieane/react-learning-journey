# Pocket Tasks (Mobile)

A small Expo + React Native task app. First mobile project in this repo - kept intentionally simple to practice the mobile fundamentals.

## What it does

- Add, complete, and delete tasks
- Filter: All / Active / Done
- Persists locally on device with AsyncStorage
- Works on Android, iOS, and web (via Expo)

## Run

```bash
cd mobile/01-pocket-tasks
npm install
npm run start
```

Then scan the QR code with Expo Go (Android/iOS), or press `a` for Android emulator, `i` for iOS simulator (macOS), `w` for web.

## Concepts practiced

- React Native core components (`View`, `Text`, `TextInput`, `FlatList`, `Pressable`)
- State + derived values (`remaining`, filtered list)
- Local persistence with `@react-native-async-storage/async-storage`
- Basic accessibility labels/roles
- Safe area + keyboard-aware layout

## Notes

- No backend, no auth - local-only by design.
- Built with Expo (managed workflow) for easy device testing.
