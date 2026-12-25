# Jimma University SRMS — Backend API

REST API backend for the **Student Resource Management System (SRMS)** for Jimma University, serving the Flutter student mobile app and the Next.js admin web app.

## Stack

- **Framework**: NestJS (TypeScript, strict mode)
- **Database**: PostgreSQL + TypeORM (migrations only, `synchronize: false`)
- **Validation & Config**: `class-validator`, `class-transformer`, `@nestjs/config` + `zod`
- **Security & Performance**: `helmet`, `compression`, `@nestjs/throttler`, CORS
- **API Docs**: Swagger (`/api/docs`)
- **Health Checks**: `@nestjs/terminus` (`/health`)
- **Local Infrastructure**: Docker Compose (PostgreSQL 16 + MinIO)

## Prerequisites

- Node.js `>= 20.19` (or `>= 22.12`)
- npm `>= 10`
- Docker & Docker Compose (for local PostgreSQL and MinIO)
- LibreOffice (headless `soffice`) for converting `.doc`, `.docx`, `.ppt`, `.pptx` uploads to PDF:

  ```bash
  # Ubuntu / Debian
  sudo apt update && sudo apt install -y libreoffice-writer libreoffice-impress fonts-noto-core fonts-noto-extra
  ```

  If `soffice` is installed at a custom path, set `SOFFICE_PATH` in `.env`.

## Getting Started

1. **Copy environment variables:**

   ```bash
   cp .env.example .env
   ```

2. **Start local PostgreSQL and MinIO:**

   ```bash
   docker compose up -d
   ```

   - PostgreSQL runs on `localhost:5432`
   - MinIO S3 API runs on `localhost:9000` (Console: `http://localhost:9001`)
   - Private bucket `srms-private` is created automatically with public access disabled.

3. **Install dependencies:**

   ```bash
   npm install
   ```

4. **Run database migrations:**

   ```bash
   npm run migration:run
   ```

5. **Start the development server:**

   ```bash
   npm run start:dev
   ```

## Key Endpoints

- **API Base URL**: `http://localhost:3000/api/v1`
- **Health Check**: `http://localhost:3000/health`
- **Swagger UI** (non-production): `http://localhost:3000/api/docs`

## Useful Scripts

| Command | Description |
| --- | --- |
| `npm run start:dev` | Start in watch mode |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start:prod` | Run compiled production build |
| `npm run lint` | Run ESLint with auto-fix |
| `npm run format` | Format code with Prettier |
| `npm run test` | Run unit tests |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run migration:generate -- src/database/migrations/<Name>` | Generate migration from entity changes |
| `npm run migration:run` | Apply pending migrations |
| `npm run migration:revert` | Revert the last applied migration |

## Deletion Guard Extension (Payments -> Bank Accounts)

To prevent deleting a receiving bank account that is referenced by pending payments, inject `DeletionGuardService` in `PaymentsModule` and register a checker for `'bank_account'`:

```ts
this.deletionGuard.registerChecker({
  entityType: 'bank_account',
  check: async (bankAccountId: string) => {
    const count = await this.paymentsRepo.count({
      where: { bankAccountId, status: PaymentStatus.PENDING },
    });
    return count > 0 ? { label: 'pending payment(s)', count } : null;
  },
});
```

## Firebase Cloud Messaging (FCM) & Push Notifications

### 1. Creating a Firebase Project & Service Account
1. Go to the [Firebase Console](https://console.firebase.google.com/) and create (or select) your SRMS project.
2. Register your Android app (`et.edu.ju.srms` or matching `applicationId`), download `google-services.json` for the Flutter mobile app, and enable **Cloud Messaging API (V1)**.
3. Open **Project Settings -> Service accounts -> Generate new private key** to download the service account JSON file.
4. **Never commit** the JSON file to git. Configure one of the following in `.env`:
   - `FCM_SERVICE_ACCOUNT_PATH=/absolute/path/to/firebase-service-account.json`
   - `FCM_SERVICE_ACCOUNT_BASE64=<base64-encoded JSON>`
   - Or the three individual fields: `FCM_PROJECT_ID`, `FCM_CLIENT_EMAIL`, and `FCM_PRIVATE_KEY`.

### 2. Running Without FCM Credentials (Development & Tests)
If no FCM credentials are set in `.env`, the backend automatically selects `NoopPushProvider`, which logs outgoing push payloads in development and performs a safe no-op in automated tests. In-app inbox `Notification` records are still created and readable via `/api/v1/student/notifications`.

### 3. Testing a Push on a Real Android Device
1. Ensure FCM credentials are configured in `.env` and start the backend (`npm run start:dev`).
2. Run the Flutter app on a physical Android device (with Google Play Services), log in as a student, and let the app register its FCM token via `POST /api/v1/student/devices`.
3. Submit a payment as that student, then approve or reject it from a Super Admin account (`POST /api/v1/payments/:id/approve` or `/reject`).
4. Within a few seconds, the notification worker delivers the generic push (`"Your payment was approved. Your plan is now active."` or `"Your payment was not approved. Tap to see the reason."`) with `{ type, paymentId }` in `data`.
