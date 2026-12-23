# Pocket Tasks (Flutter)

A small local-first task app built with **Flutter** and **Dart**. It replaces the earlier Expo prototype with a proper mobile project structure and tests.

## What it does

- Add, complete, and delete tasks
- Filter: All / Active / Done
- Persists tasks on device with `shared_preferences`
- Shows remaining-task count and clear-completed action

## Project structure

```text
lib/
  main.dart                 # App entry
  models/task.dart          # Task model (immutable, JSON serialization)
  services/task_store.dart  # Load/save tasks
  screens/home_screen.dart  # UI + state
test/
  task_test.dart           # Unit tests (model/filter logic)
  widget_test.dart          # Widget smoke test
```

## Run

Requires the [Flutter SDK](https://docs.flutter.dev/get-started/install) and an emulator/device.

```bash
cd mobile/01-pocket-tasks
flutter pub get
flutter create . --platforms=android,ios,web   # first time only, generates platform folders
flutter run
```

## Verify

```bash
flutter analyze
flutter test
```

## Notes

- No backend, no auth - local-only by design.
- State is kept simple (`setState`) to match the app's small scope.
- Persistence is injected in tests via an in-memory store.
