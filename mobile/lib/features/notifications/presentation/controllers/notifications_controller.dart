import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/features/notifications/data/repositories/notifications_repository_impl.dart';
import 'package:srms_student/features/notifications/domain/models/notification_models.dart';

class PendingDeepLinkNotifier extends Notifier<String?> {
  @override
  String? build() => null;

  void setRoute(String? route) {
    state = route;
  }

  String? consume() {
    final current = state;
    state = null;
    return current;
  }
}

final pendingDeepLinkProvider =
    NotifierProvider<PendingDeepLinkNotifier, String?>(
  PendingDeepLinkNotifier.new,
);

final unreadCountProvider =
    NotifierProvider<UnreadCountController, int>(UnreadCountController.new);

class UnreadCountController extends Notifier<int> {
  @override
  int build() => 0;

  Future<void> refresh() async {
    try {
      final count =
          await ref.read(notificationsRepositoryProvider).getUnreadCount();
      state = count;
    } catch (_) {
      // Keep last known count if offline
    }
  }

  void setCount(int count) {
    state = count < 0 ? 0 : count;
  }

  void reset() {
    state = 0;
  }
}

class NotificationsInboxState {
  const NotificationsInboxState({
    this.items = const [],
    this.page = 1,
    this.hasNextPage = false,
    this.isLoading = true,
    this.isLoadingMore = false,
    this.isMarkingAll = false,
    this.errorMessage,
  });

  final List<NotificationItem> items;
  final int page;
  final bool hasNextPage;
  final bool isLoading;
  final bool isLoadingMore;
  final bool isMarkingAll;
  final String? errorMessage;

  NotificationsInboxState copyWith({
    List<NotificationItem>? items,
    int? page,
    bool? hasNextPage,
    bool? isLoading,
    bool? isLoadingMore,
    bool? isMarkingAll,
    String? errorMessage,
    bool clearError = false,
  }) {
    return NotificationsInboxState(
      items: items ?? this.items,
      page: page ?? this.page,
      hasNextPage: hasNextPage ?? this.hasNextPage,
      isLoading: isLoading ?? this.isLoading,
      isLoadingMore: isLoadingMore ?? this.isLoadingMore,
      isMarkingAll: isMarkingAll ?? this.isMarkingAll,
      errorMessage: clearError ? null : (errorMessage ?? this.errorMessage),
    );
  }
}

final notificationsInboxControllerProvider =
    NotifierProvider<NotificationsInboxController, NotificationsInboxState>(
  NotificationsInboxController.new,
);

class NotificationsInboxController extends Notifier<NotificationsInboxState> {
  @override
  NotificationsInboxState build() {
    Future.microtask(loadFirstPage);
    return const NotificationsInboxState(isLoading: true);
  }

  Future<void> loadFirstPage() async {
    state = state.copyWith(isLoading: true, clearError: true, page: 1);
    try {
      final res = await ref
          .read(notificationsRepositoryProvider)
          .getNotifications(page: 1);
      state = state.copyWith(
        items: res.data,
        page: res.meta.page,
        hasNextPage: res.meta.hasNextPage,
        isLoading: false,
      );
      await ref.read(unreadCountProvider.notifier).refresh();
    } on ApiException catch (e) {
      state = state.copyWith(
        isLoading: false,
        errorMessage: e.failure.displayMessage,
      );
    } catch (_) {
      state = state.copyWith(
        isLoading: false,
        errorMessage: 'Unable to load notifications. Please try again.',
      );
    }
  }

  Future<void> loadNextPage() async {
    if (!state.hasNextPage || state.isLoadingMore || state.isLoading) return;
    state = state.copyWith(isLoadingMore: true, clearError: true);
    final nextPage = state.page + 1;
    try {
      final res = await ref
          .read(notificationsRepositoryProvider)
          .getNotifications(page: nextPage);
      state = state.copyWith(
        items: [...state.items, ...res.data],
        page: res.meta.page,
        hasNextPage: res.meta.hasNextPage,
        isLoadingMore: false,
      );
    } on ApiException catch (e) {
      state = state.copyWith(
        isLoadingMore: false,
        errorMessage: e.failure.displayMessage,
      );
    } catch (_) {
      state = state.copyWith(
        isLoadingMore: false,
        errorMessage: 'Failed to load more notifications.',
      );
    }
  }

  Future<bool> markAsRead(String id) async {
    final index = state.items.indexWhere((n) => n.id == id);
    if (index == -1) return true;

    final target = state.items[index];
    if (target.readAt != null) return true;

    final previousItems = state.items;
    final previousUnread = ref.read(unreadCountProvider);

    final optimisticList = [...state.items];
    optimisticList[index] = target.copyWith(readAt: DateTime.now());
    state = state.copyWith(items: optimisticList);
    ref.read(unreadCountProvider.notifier).setCount(previousUnread - 1);

    try {
      final updated =
          await ref.read(notificationsRepositoryProvider).markAsRead(id);
      final afterList = [...state.items];
      final idx = afterList.indexWhere((n) => n.id == id);
      if (idx != -1) {
        afterList[idx] = updated;
        state = state.copyWith(items: afterList);
      }
      return true;
    } catch (_) {
      // Rollback on failure
      state = state.copyWith(items: previousItems);
      ref.read(unreadCountProvider.notifier).setCount(previousUnread);
      return false;
    }
  }

  Future<bool> markAllAsRead() async {
    if (state.isMarkingAll) return false;
    final previousItems = state.items;
    final previousUnread = ref.read(unreadCountProvider);

    final now = DateTime.now();
    state = state.copyWith(
      isMarkingAll: true,
      items: state.items
          .map((n) => n.readAt == null ? n.copyWith(readAt: now) : n)
          .toList(),
    );
    ref.read(unreadCountProvider.notifier).setCount(0);

    try {
      await ref.read(notificationsRepositoryProvider).markAllAsRead();
      state = state.copyWith(isMarkingAll: false);
      return true;
    } catch (_) {
      state = state.copyWith(isMarkingAll: false, items: previousItems);
      ref.read(unreadCountProvider.notifier).setCount(previousUnread);
      return false;
    }
  }
}
