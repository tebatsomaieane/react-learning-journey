import "package:flutter_test/flutter_test.dart";
import "package:pocket_tasks/models/task.dart";

void main() {
  group("Task", () {
    test("serializes and deserializes", () {
      final task = Task(
        id: "1",
        title: "Buy milk",
        done: false,
        createdAt: DateTime.parse("2026-01-01T10:00:00.000Z"),
      );

      final decoded = Task.fromJson(task.toJson());

      expect(decoded, isNotNull);
      expect(decoded!.id, "1");
      expect(decoded.title, "Buy milk");
      expect(decoded.done, isFalse);
      expect(decoded.createdAt.toUtc(), task.createdAt.toUtc());
    });

    test("decodeList ignores invalid entries", () {
      final raw = '[{"id":"1","title":"A","done":false,"createdAt":"2026-01-01T00:00:00.000Z"},{"bad":true}]';
      final tasks = Task.decodeList(raw);
      expect(tasks, hasLength(1));
      expect(tasks.first.title, "A");
    });

    test("toggle flips done state", () {
      final task = Task(id: "1", title: "A", done: false, createdAt: DateTime.utc(2026));
      expect(task.toggle().done, isTrue);
      expect(task.toggle().toggle().done, isFalse);
    });
  });

  group("filters", () {
    final tasks = [
      Task(id: "1", title: "A", done: false, createdAt: DateTime.utc(2026)),
      Task(id: "2", title: "B", done: true, createdAt: DateTime.utc(2026)),
    ];

    test("applyFilter returns expected items", () {
      expect(applyFilter(tasks, TaskFilter.all), hasLength(2));
      expect(applyFilter(tasks, TaskFilter.active).map((t) => t.id), ["1"]);
      expect(applyFilter(tasks, TaskFilter.done).map((t) => t.id), ["2"]);
    });

    test("remainingCount counts active tasks", () {
      expect(remainingCount(tasks), 1);
    });
  });
}
