import "package:flutter/material.dart";
import "package:flutter_test/flutter_test.dart";
import "package:shared_preferences/shared_preferences.dart";
import "package:pocket_tasks/screens/home_screen.dart";
import "package:pocket_tasks/services/task_store.dart";

void main() {
  testWidgets("add, toggle, filter, and delete a task", (tester) async {
    SharedPreferences.setMockInitialValues({});
    final store = TaskStore(preferences: SharedPreferences.getInstance());

    await tester.pumpWidget(
      MaterialApp(
        home: HomeScreen(
          store: store,
          now: () => DateTime.utc(2026, 1, 1),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text("No tasks yet. Add one above."), findsOneWidget);

    await tester.enterText(find.byKey(const Key("task-input")), "Buy milk");
    await tester.tap(find.byKey(const Key("add-task")));
    await tester.pumpAndSettle();

    expect(find.text("Buy milk"), findsOneWidget);
    expect(find.text("1 remaining"), findsOneWidget);

    await tester.tap(find.byType(Checkbox));
    await tester.pumpAndSettle();
    expect(find.text("0 remaining"), findsOneWidget);

    await tester.tap(find.byKey(const Key("filter-active")));
    await tester.pumpAndSettle();
    expect(find.text("Buy milk"), findsNothing);
    expect(find.text("No tasks in this filter."), findsOneWidget);

    await tester.tap(find.byKey(const Key("filter-all")));
    await tester.pumpAndSettle();
    await tester.tap(find.byIcon(Icons.delete_outline));
    await tester.pumpAndSettle();
    expect(find.text("No tasks yet. Add one above."), findsOneWidget);
  });
}
