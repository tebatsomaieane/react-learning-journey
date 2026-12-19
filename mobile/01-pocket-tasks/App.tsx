import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Filter = "all" | "active" | "done";

type Task = {
  id: string;
  title: string;
  done: boolean;
  createdAt: number;
};

const STORAGE_KEY = "pocket-tasks:items";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "done", label: "Done" },
];

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!cancelled && raw) {
          const parsed: unknown = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const safe = parsed.filter(
              (t): t is Task =>
                typeof t === "object" &&
                t !== null &&
                typeof (t as Task).id === "string" &&
                typeof (t as Task).title === "string" &&
                typeof (t as Task).done === "boolean" &&
                typeof (t as Task).createdAt === "number"
            );
            setTasks(safe);
          }
        }
      } catch {
        // ignore bad storage
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)).catch(() => {});
  }, [tasks, hydrated]);

  const visible = useMemo(() => {
    if (filter === "active") return tasks.filter((t) => !t.done);
    if (filter === "done") return tasks.filter((t) => t.done);
    return tasks;
  }, [tasks, filter]);

  const remaining = tasks.filter((t) => !t.done).length;

  function addTask() {
    const title = text.trim();
    if (!title) return;
    setTasks((prev) => [{ id: makeId(), title, done: false, createdAt: Date.now() }, ...prev]);
    setText("");
  }

  function toggleTask(id: string) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function removeTask(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function clearDone() {
    setTasks((prev) => prev.filter((t) => !t.done));
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>09 / MOBILE</Text>
          <Text style={styles.title}>Pocket Tasks</Text>
          <Text style={styles.subtitle}>A small task list that stays on your device.</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={text}
              onChangeText={setText}
              placeholder="Add a task..."
              placeholderTextColor="#8a8f8c"
              returnKeyType="done"
              onSubmitEditing={addTask}
              maxLength={100}
            />
            <Pressable
              style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
              onPress={addTask}
              accessibilityRole="button"
              accessibilityLabel="Add task"
            >
              <Text style={styles.addBtnText}>Add</Text>
            </Pressable>
          </View>

          <View style={styles.toolbar}>
            <View style={styles.filters}>
              {FILTERS.map((f) => {
                const active = filter === f.key;
                return (
                  <Pressable
                    key={f.key}
                    onPress={() => setFilter(f.key)}
                    style={[styles.filterChip, active && styles.filterChipActive]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                  >
                    <Text style={[styles.filterText, active && styles.filterTextActive]}>
                      {f.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.count}>{remaining} left</Text>
          </View>

          <FlatList
            data={visible}
            keyExtractor={(item) => item.id}
            style={styles.list}
            contentContainerStyle={visible.length === 0 ? styles.emptyWrap : undefined}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                {tasks.length === 0 ? "No tasks yet. Add one above." : "Nothing in this filter."}
              </Text>
            }
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Pressable
                  onPress={() => toggleTask(item.id)}
                  style={styles.rowMain}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: item.done }}
                  accessibilityLabel={item.title}
                >
                  <View style={[styles.checkbox, item.done && styles.checkboxDone]}>
                    {item.done ? <Text style={styles.checkmark}>✓</Text> : null}
                  </View>
                  <Text style={[styles.rowTitle, item.done && styles.rowTitleDone]} numberOfLines={2}>
                    {item.title}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => removeTask(item.id)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${item.title}`}
                >
                  <Text style={styles.delete}>Delete</Text>
                </Pressable>
              </View>
            )}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
            </Text>
            <Pressable onPress={clearDone} disabled={tasks.length === remaining} hitSlop={6}>
              <Text style={[styles.clear, tasks.length === remaining && styles.clearDisabled]}>
                Clear done
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f4f5f2" },
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 16 },
  header: { paddingVertical: 12, paddingHorizontal: 4 },
  eyebrow: { fontSize: 12, fontWeight: "700", letterSpacing: 1.2, color: "#4f7a5a", marginBottom: 6 },
  title: { fontSize: 32, fontWeight: "700", color: "#1f2a24" },
  subtitle: { marginTop: 6, fontSize: 15, color: "#66716b" },
  card: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#dde3dd",
    padding: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  inputRow: { flexDirection: "row", gap: 10 },
  input: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: "#ccd6cf",
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: "#1f2a24",
    backgroundColor: "#fbfcfa",
  },
  addBtn: {
    height: 48,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: "#2f6b4f",
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnText: { color: "#ffffff", fontSize: 15, fontWeight: "700" },
  pressed: { opacity: 0.85 },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
    marginBottom: 8,
    gap: 10,
  },
  filters: { flexDirection: "row", gap: 8 },
  filterChip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 9, backgroundColor: "#f1f4f1" },
  filterChipActive: { backgroundColor: "#e3efe8" },
  filterText: { fontSize: 13, fontWeight: "600", color: "#66716b" },
  filterTextActive: { color: "#2f6b4f" },
  count: { fontSize: 13, color: "#66716b", fontWeight: "600" },
  list: { flex: 1 },
  emptyWrap: { flexGrow: 1, justifyContent: "center" },
  emptyText: { textAlign: "center", color: "#7a8580", fontSize: 15, paddingVertical: 32 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#edf0ee",
    gap: 12,
  },
  rowMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: "#b8c5be",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxDone: { backgroundColor: "#2f6b4f", borderColor: "#2f6b4f" },
  checkmark: { color: "#ffffff", fontSize: 13, fontWeight: "700" },
  rowTitle: { flex: 1, fontSize: 16, color: "#1f2a24" },
  rowTitleDone: { color: "#7f8a85", textDecorationLine: "line-through" },
  delete: { fontSize: 13, color: "#8a5a5a", fontWeight: "600", paddingVertical: 4 },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#e5e9e7",
    marginTop: 4,
  },
  footerText: { fontSize: 13, color: "#66716b" },
  clear: { fontSize: 13, color: "#8a5a5a", fontWeight: "600" },
  clearDisabled: { color: "#b8bfbc" },
});
