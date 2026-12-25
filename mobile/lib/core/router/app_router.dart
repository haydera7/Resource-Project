import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/features/auth/domain/models/auth_state.dart';
import 'package:srms_student/features/auth/presentation/controllers/auth_controller.dart';
import 'package:srms_student/features/auth/presentation/screens/forgot_password_screen.dart';
import 'package:srms_student/features/auth/presentation/screens/login_screen.dart';
import 'package:srms_student/features/auth/presentation/screens/register_screen.dart';
import 'package:srms_student/features/auth/presentation/screens/reset_password_screen.dart';
import 'package:srms_student/features/auth/presentation/screens/splash_screen.dart';
import 'package:srms_student/features/examinations/data/repositories/examinations_repository_impl.dart';
import 'package:srms_student/features/examinations/presentation/screens/exam_courses_screen.dart';
import 'package:srms_student/features/examinations/presentation/screens/exam_papers_screen.dart';
import 'package:srms_student/features/examinations/presentation/screens/exam_years_screen.dart';
import 'package:srms_student/features/examinations/presentation/screens/examination_detail_screen.dart';
import 'package:srms_student/features/home/presentation/home_screen.dart';
import 'package:srms_student/features/notifications/presentation/controllers/notifications_controller.dart';
import 'package:srms_student/features/notifications/presentation/screens/notifications_inbox_screen.dart';
import 'package:srms_student/features/payments/presentation/screens/payment_detail_screen.dart';
import 'package:srms_student/features/payments/presentation/screens/payment_history_screen.dart';
import 'package:srms_student/features/payments/presentation/screens/payment_submission_screen.dart';
import 'package:srms_student/features/plans/presentation/screens/plans_screen.dart';
import 'package:srms_student/features/profile/presentation/profile_screen.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';
import 'package:srms_student/features/resources/presentation/screens/image_viewer_screen.dart';
import 'package:srms_student/features/resources/presentation/screens/pdf_viewer_screen.dart';
import 'package:srms_student/features/resources/presentation/screens/resource_detail_screen.dart';
import 'package:srms_student/features/resources/presentation/screens/resources_screen.dart';
import 'package:srms_student/features/resources/presentation/screens/video_player_screen.dart';
import 'package:srms_student/shared/widgets/app_shell.dart';

abstract final class AppRoutes {
  static const splash = '/splash';
  static const home = '/home';
  static const resources = '/resources';
  static const exams = '/exams';
  static const plans = '/plans';
  static const profile = '/profile';
  static const payments = '/payments';
  static const paymentHistory = '/payments/history';
  static const notifications = '/notifications';
  static const login = '/login';
  static const register = '/register';
  static const forgotPassword = '/forgot-password';
  static const resetPassword = '/reset-password';
}

class _RouterRefreshNotifier extends ChangeNotifier {
  _RouterRefreshNotifier(Ref ref) {
    ref.listen<AsyncValue<AuthState>>(authControllerProvider, (_, _) {
      notifyListeners();
    });
  }
}

final appRouterProvider = Provider<GoRouter>((ref) {
  final refreshNotifier = _RouterRefreshNotifier(ref);
  ref.onDispose(refreshNotifier.dispose);

  const authPaths = {
    AppRoutes.login,
    AppRoutes.register,
    AppRoutes.forgotPassword,
    AppRoutes.resetPassword,
  };

  return GoRouter(
    initialLocation: AppRoutes.splash,
    refreshListenable: refreshNotifier,
    redirect: (BuildContext context, GoRouterState state) {
      final authAsync = ref.read(authControllerProvider);
      final location = state.matchedLocation;

      if (authAsync.isLoading) {
        return location == AppRoutes.splash ? null : AppRoutes.splash;
      }

      final authState = authAsync.value ?? const AuthState.unauthenticated();
      final isAuthenticated = authState is AuthAuthenticated;
      final isOnAuthRoute = authPaths.contains(location);

      if (!isAuthenticated) {
        if (authState is AuthAuthenticating) {
          return null;
        }
        return isOnAuthRoute ? null : AppRoutes.login;
      }

      if (location == AppRoutes.splash || isOnAuthRoute) {
        final pendingRoute =
            ref.read(pendingDeepLinkProvider.notifier).consume();
        return pendingRoute ?? AppRoutes.home;
      }

      return null;
    },
    routes: [
      GoRoute(
        path: AppRoutes.splash,
        builder: (context, state) => const SplashScreen(),
      ),
      GoRoute(
        path: AppRoutes.login,
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: AppRoutes.register,
        builder: (context, state) => const RegisterScreen(),
      ),
      GoRoute(
        path: AppRoutes.forgotPassword,
        builder: (context, state) => const ForgotPasswordScreen(),
      ),
      GoRoute(
        path: AppRoutes.resetPassword,
        builder: (context, state) {
          final email = state.uri.queryParameters['email'] ?? '';
          return ResetPasswordScreen(initialEmail: email);
        },
      ),
      GoRoute(
        path: AppRoutes.notifications,
        builder: (context, state) => const NotificationsInboxScreen(),
      ),
      GoRoute(
        path: AppRoutes.payments,
        builder: (context, state) => PaymentSubmissionScreen(
          planId: state.uri.queryParameters['planId'] ?? '',
        ),
      ),
      GoRoute(
        path: AppRoutes.paymentHistory,
        builder: (context, state) => const PaymentHistoryScreen(),
      ),
      GoRoute(
        path: '${AppRoutes.payments}/:id',
        builder: (context, state) => PaymentDetailScreen(
          paymentId: state.pathParameters['id']!,
        ),
      ),
      StatefulShellRoute.indexedStack(
        builder: (context, state, navigationShell) {
          return AppShell(navigationShell: navigationShell);
        },
        branches: [
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppRoutes.home,
                builder: (context, state) => const HomeScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppRoutes.resources,
                builder: (context, state) => const ResourcesScreen(),
                routes: [
                  GoRoute(
                    path: ':id',
                    builder: (context, state) => ResourceDetailScreen(
                      resourceId: state.pathParameters['id']!,
                    ),
                    routes: [
                      GoRoute(
                        path: 'view/pdf',
                        builder: (context, state) {
                          final extra =
                              state.extra as Map<String, dynamic>? ?? const {};
                          return PdfViewerScreen(
                            resourceId: state.pathParameters['id']!,
                            title: (extra['title'] as String?) ?? 'Document',
                            kind: (extra['kind'] as String?) ?? 'DOCUMENT',
                            initialAccess:
                                extra['access'] as ResourceAccessModel?,
                          );
                        },
                      ),
                      GoRoute(
                        path: 'view/image',
                        builder: (context, state) {
                          final extra =
                              state.extra as Map<String, dynamic>? ?? const {};
                          return ImageViewerScreen(
                            resourceId: state.pathParameters['id']!,
                            title: (extra['title'] as String?) ?? 'Image',
                            initialAccess:
                                extra['access'] as ResourceAccessModel?,
                          );
                        },
                      ),
                      GoRoute(
                        path: 'view/video',
                        builder: (context, state) {
                          final extra =
                              state.extra as Map<String, dynamic>? ?? const {};
                          return VideoPlayerScreen(
                            resourceId: state.pathParameters['id']!,
                            title: (extra['title'] as String?) ?? 'Video',
                            initialAccess:
                                extra['access'] as ResourceAccessModel?,
                          );
                        },
                      ),
                    ],
                  ),
                ],
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppRoutes.exams,
                builder: (context, state) => const ExamYearsScreen(),
                routes: [
                  GoRoute(
                    path: 'year/:year',
                    builder: (context, state) {
                      final year = int.parse(state.pathParameters['year']!);
                      return ExamCoursesScreen(year: year);
                    },
                    routes: [
                      GoRoute(
                        path: 'course/:courseId',
                        builder: (context, state) {
                          final year = int.parse(state.pathParameters['year']!);
                          final courseId = state.pathParameters['courseId']!;
                          final extra =
                              state.extra as Map<String, dynamic>? ?? const {};
                          return ExamPapersScreen(
                            year: year,
                            courseId: courseId,
                            courseCode: extra['courseCode'] as String?,
                            courseName: extra['courseName'] as String?,
                          );
                        },
                      ),
                    ],
                  ),
                  GoRoute(
                    path: 'paper/:id',
                    builder: (context, state) => ExaminationDetailScreen(
                      examinationId: state.pathParameters['id']!,
                    ),
                    routes: [
                      GoRoute(
                        path: 'view/pdf',
                        builder: (context, state) {
                          final extra =
                              state.extra as Map<String, dynamic>? ?? const {};
                          return PdfViewerScreen(
                            resourceId: state.pathParameters['id']!,
                            title: (extra['title'] as String?) ?? 'Examination',
                            kind: (extra['kind'] as String?) ?? 'DOCUMENT',
                            initialAccess:
                                extra['access'] as ResourceAccessModel?,
                            requestAccess: (id) =>
                                ref.read(examinationsRepositoryProvider).requestAccess(id),
                          );
                        },
                      ),
                      GoRoute(
                        path: 'view/image',
                        builder: (context, state) {
                          final extra =
                              state.extra as Map<String, dynamic>? ?? const {};
                          return ImageViewerScreen(
                            resourceId: state.pathParameters['id']!,
                            title: (extra['title'] as String?) ?? 'Examination',
                            initialAccess:
                                extra['access'] as ResourceAccessModel?,
                            requestAccess: (id) =>
                                ref.read(examinationsRepositoryProvider).requestAccess(id),
                          );
                        },
                      ),
                    ],
                  ),
                ],
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppRoutes.plans,
                builder: (context, state) => const PlansScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppRoutes.profile,
                builder: (context, state) => const ProfileScreen(),
              ),
            ],
          ),
        ],
      ),
    ],
  );
});
