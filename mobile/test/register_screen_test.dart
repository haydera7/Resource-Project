import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/features/auth/domain/models/department_model.dart';
import 'package:srms_student/features/auth/domain/models/faculty_model.dart';
import 'package:srms_student/features/auth/presentation/controllers/auth_controller.dart';
import 'package:srms_student/features/auth/presentation/screens/register_screen.dart';

void main() {
  const faculties = [
    FacultyModel(id: 'fac-1', name: 'Engineering'),
    FacultyModel(id: 'fac-2', name: 'Natural Sciences'),
  ];

  const departmentsByFaculty = {
    'fac-1': [
      DepartmentModel(
        id: 'dept-1',
        name: 'Software Engineering',
        facultyId: 'fac-1',
      ),
    ],
    'fac-2': [
      DepartmentModel(
        id: 'dept-2',
        name: 'Computer Science',
        facultyId: 'fac-2',
      ),
    ],
  };

  testWidgets('dependent department dropdown loads after faculty and resets on change', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          facultiesProvider.overrideWith((ref) async => faculties),
          departmentsByFacultyProvider.overrideWith(
            (ref, facultyId) async => departmentsByFaculty[facultyId] ?? const [],
          ),
        ],
        child: const MaterialApp(home: RegisterScreen()),
      ),
    );
    await tester.pumpAndSettle();

    // Before selecting a faculty, disabled department placeholder is shown
    expect(
      find.byKey(const Key('department-dropdown-disabled')),
      findsOneWidget,
    );

    // Select Engineering (fac-1)
    await tester.tap(find.byKey(const Key('faculty-dropdown')));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Engineering').last);
    await tester.pumpAndSettle();

    // Department dropdown for fac-1 appears with Software Engineering
    final deptDropdown1 = find.byKey(const Key('department-dropdown-fac-1'));
    expect(deptDropdown1, findsOneWidget);
    await tester.tap(deptDropdown1);
    await tester.pumpAndSettle();
    expect(find.text('Software Engineering'), findsWidgets);
    await tester.tap(find.text('Software Engineering').last);
    await tester.pumpAndSettle();

    // Switch faculty to Natural Sciences (fac-2) -> department resets
    await tester.tap(find.byKey(const Key('faculty-dropdown')));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Natural Sciences').last);
    await tester.pumpAndSettle();

    expect(find.byKey(const Key('department-dropdown-fac-2')), findsOneWidget);
    expect(find.text('Software Engineering'), findsNothing);
  });
}
