import "package:shared_preferences/shared_preferences.dart";

import "../models/task.dart";

class TaskStore {
  TaskStore({Future<SharedPreferences>? preferences})
      : _preferences = preferences ?? SharedPreferences.getInstance();

  static const storageKey = "pocket_tasks.items";

  final Future<SharedPreferences> _preferences;

  Future<List<Task>> load() async {
    final prefs = await _preferences;
    final raw = prefs.getString(storageKey);
    if (raw == null || raw.isEmpty) return [];
    try {
      return Task.decodeList(raw);
    } catch (_) {
      return [];
    }
  }

  Future<void> save(List<Task> tasks) async {
    final prefs = await _preferences;
    await prefs.setString(storageKey, Task.encodeList(tasks));
  }
}
