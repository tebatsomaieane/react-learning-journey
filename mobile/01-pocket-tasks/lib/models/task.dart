import "dart:convert";

class Task {
  const Task({
    required this.id,
    required this.title,
    required this.done,
    required this.createdAt,
  });

  final String id;
  final String title;
  final bool done;
  final DateTime createdAt;

  Task toggle() => Task(
        id: id,
        title: title,
        done: !done,
        createdAt: createdAt,
      );

  Map<String, dynamic> toJson() => {
        "id": id,
        "title": title,
        "done": done,
        "createdAt": createdAt.toIso8601String(),
      };

  static Task? fromJson(dynamic value) {
    if (value is! Map) return null;
    final map = Map<String, dynamic>.from(value);
    final id = map["id"];
    final title = map["title"];
    final done = map["done"];
    final createdAt = map["createdAt"];
    if (id is! String || title is! String || done is! bool || createdAt is! String) {
      return null;
    }
    final parsedDate = DateTime.tryParse(createdAt);
    if (parsedDate == null) return null;
    return Task(id: id, title: title, done: done, createdAt: parsedDate);
  }

  static String encodeList(List<Task> tasks) =>
      jsonEncode(tasks.map((t) => t.toJson()).toList());

  static List<Task> decodeList(String raw) {
    final decoded = jsonDecode(raw);
    if (decoded is! List) return [];
    return decoded.map(Task.fromJson).whereType<Task>().toList();
  }
}

enum TaskFilter { all, active, done }

extension TaskFilterLabel on TaskFilter {
  String get label => switch (this) {
        TaskFilter.all => "All",
        TaskFilter.active => "Active",
        TaskFilter.done => "Done",
      };
}

List<Task> applyFilter(List<Task> tasks, TaskFilter filter) {
  return switch (filter) {
    TaskFilter.all => tasks,
    TaskFilter.active => tasks.where((t) => !t.done).toList(),
    TaskFilter.done => tasks.where((t) => t.done).toList(),
  };
}

int remainingCount(List<Task> tasks) => tasks.where((t) => !t.done).length;
