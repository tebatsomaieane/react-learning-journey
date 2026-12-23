import "package:flutter/material.dart";

import "../models/task.dart";
import "../services/task_store.dart";

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key, this.store, this.now});

  final TaskStore? store;
  final DateTime Function()? now;

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  late final TaskStore _store = widget.store ?? TaskStore();
  final TextEditingController _controller = TextEditingController();

  List<Task> _tasks = [];
  TaskFilter _filter = TaskFilter.all;
  bool _loaded = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final tasks = await _store.load();
    if (!mounted) return;
    setState(() {
      _tasks = tasks;
      _loaded = true;
    });
  }

  Future<void> _persist() => _store.save(_tasks);

  void _addTask() {
    final title = _controller.text.trim();
    if (title.isEmpty) return;
    final now = (widget.now ?? DateTime.now)();
    final task = Task(
      id: "${now.microsecondsSinceEpoch}",
      title: title,
      done: false,
      createdAt: now,
    );
    setState(() {
      _tasks = [task, ..._tasks];
      _controller.clear();
    });
    _persist();
  }

  void _toggleTask(Task task) {
    setState(() {
      _tasks = _tasks.map((t) => t.id == task.id ? t.toggle() : t).toList();
    });
    _persist();
  }

  void _deleteTask(Task task) {
    setState(() {
      _tasks = _tasks.where((t) => t.id != task.id).toList();
    });
    _persist();
  }

  void _clearDone() {
    setState(() {
      _tasks = _tasks.where((t) => !t.done).toList();
    });
    _persist();
  }

  @override
  Widget build(BuildContext context) {
    final visible = applyFilter(_tasks, _filter);
    final remaining = remainingCount(_tasks);

    return Scaffold(
      appBar: AppBar(
        title: const Text("Pocket Tasks"),
        centerTitle: false,
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                "A small local-first task list.",
                style: TextStyle(fontSize: 14, color: Color(0xFF475569)),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      key: const Key("task-input"),
                      controller: _controller,
                      decoration: const InputDecoration(
                        labelText: "New task",
                        hintText: "e.g. Buy milk",
                        border: OutlineInputBorder(),
                      ),
                      onSubmitted: (_) => _addTask(),
                      textInputAction: TextInputAction.done,
                    ),
                  ),
                  const SizedBox(width: 12),
                  FilledButton(
                    key: const Key("add-task"),
                    onPressed: _addTask,
                    child: const Text("Add"),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: TaskFilter.values.map((filter) {
                  final selected = filter == _filter;
                  return ChoiceChip(
                    key: Key("filter-${filter.name}"),
                    label: Text(filter.label),
                    selected: selected,
                    onSelected: (_) => setState(() => _filter = filter),
                  );
                }).toList(),
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Text(
                    "$remaining remaining",
                    style: const TextStyle(fontWeight: FontWeight.w600),
                  ),
                  const Spacer(),
                  TextButton(
                    onPressed: _tasks.any((t) => t.done) ? _clearDone : null,
                    child: const Text("Clear done"),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Expanded(
                child: !_loaded
                    ? const Center(child: CircularProgressIndicator())
                    : visible.isEmpty
                        ? Center(
                            child: Text(
                              _tasks.isEmpty
                                  ? "No tasks yet. Add one above."
                                  : "No tasks in this filter.",
                              style: const TextStyle(color: Color(0xFF64748B)),
                            ),
                          )
                        : ListView.separated(
                            itemCount: visible.length,
                            separatorBuilder: (_, __) => const SizedBox(height: 8),
                            itemBuilder: (context, index) {
                              final task = visible[index];
                              return Card(
                                key: Key("task-${task.id}"),
                                margin: EdgeInsets.zero,
                                child: ListTile(
                                  leading: Checkbox(
                                    key: Key("toggle-${task.id}"),
                                    value: task.done,
                                    onChanged: (_) => _toggleTask(task),
                                  ),
                                  title: Text(
                                    task.title,
                                    style: TextStyle(
                                      decoration: task.done
                                          ? TextDecoration.lineThrough
                                          : TextDecoration.none,
                                      color: task.done
                                          ? const Color(0xFF64748B)
                                          : null,
                                    ),
                                  ),
                                  trailing: IconButton(
                                    key: Key("delete-${task.id}"),
                                    tooltip: "Delete task",
                                    onPressed: () => _deleteTask(task),
                                    icon: const Icon(Icons.delete_outline),
                                  ),
                                  onTap: () => _toggleTask(task),
                                ),
                              );
                            },
                          ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
