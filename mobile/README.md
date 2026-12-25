# Jimma University SRMS — Student Mobile App

Flutter (Android) student mobile application for the **Student Resource Management System (SRMS)** at Jimma University. Talks exclusively to the NestJS REST API (`/api/v1`).

## Stack

- **Framework**: Flutter (Material 3, light & dark themes, Android-only)
- **State Management**: Riverpod (`flutter_riverpod`)
- **Navigation**: `go_router` (`StatefulShellRoute.indexedStack`)
- **Networking**: `dio` (JSON + multipart, Bearer token attachment, `Failure` normalization, 401 refresh/logout hook)
- **Secure Storage**: `flutter_secure_storage` (EncryptedSharedPreferences on Android)
- **Models**: `freezed` + `json_serializable`
- **Push Notifications**: `firebase_messaging` (prepared; wired in the notifications module)

## Prerequisites

- Flutter SDK (`>= 3.x`) & Android SDK (`minSdk 23`)
- Running SRMS NestJS backend (`../server`)

## Code Generation

Run Freezed / JSON serialization code generation after modifying `@freezed` or `@JsonSerializable` classes:

```bash
dart run build_runner build --delete-conflicting-outputs
```

## Running with Flavors

- **Development flavor** (connects to `http://10.0.2.2:3000/api/v1` on Android Emulator by default):

  ```bash
  flutter run --flavor dev --dart-define=FLAVOR=dev
  ```

  To point to a physical device or custom host:

  ```bash
  flutter run --flavor dev --dart-define=FLAVOR=dev --dart-define=API_BASE_URL=http://192.168.1.10:3000/api/v1
  ```

- **Production flavor**:

  ```bash
  flutter run --flavor prod --dart-define=FLAVOR=prod --dart-define=API_BASE_URL=https://api.srms.ju.edu.et/api/v1
  ```

## Verification Commands

```bash
dart run build_runner build --delete-conflicting-outputs
flutter analyze
flutter test
```
