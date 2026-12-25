"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsAndNotifications1700000000008 = void 0;
class ReportsAndNotifications1700000000008 {
    name = 'ReportsAndNotifications1700000000008';
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TYPE "device_platform_enum" AS ENUM ('ANDROID')
    `);
        await queryRunner.query(`
      CREATE TYPE "notification_type_enum" AS ENUM ('PAYMENT_APPROVED', 'PAYMENT_REJECTED')
    `);
        await queryRunner.query(`
      CREATE TYPE "notification_status_enum" AS ENUM ('PENDING', 'SENT', 'FAILED', 'SKIPPED_NO_DEVICE')
    `);
        await queryRunner.query(`
      CREATE TABLE "device_tokens" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "user_id" uuid NOT NULL,
        "token" character varying(512) NOT NULL,
        "platform" "device_platform_enum" NOT NULL DEFAULT 'ANDROID',
        "last_seen_at" TIMESTAMPTZ NOT NULL,
        "revoked_at" TIMESTAMPTZ,
        CONSTRAINT "PK_device_tokens_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_device_tokens_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT
      )
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_device_tokens_token" ON "device_tokens" ("token")
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_device_tokens_user_active" ON "device_tokens" ("user_id", "revoked_at")
    `);
        await queryRunner.query(`
      CREATE TABLE "notifications" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "user_id" uuid NOT NULL,
        "type" "notification_type_enum" NOT NULL,
        "title" character varying(200) NOT NULL,
        "body" character varying(500) NOT NULL,
        "data" jsonb NOT NULL,
        "reference_id" uuid NOT NULL,
        "status" "notification_status_enum" NOT NULL DEFAULT 'PENDING',
        "attempts" integer NOT NULL DEFAULT 0,
        "last_error" text,
        "next_attempt_at" TIMESTAMPTZ,
        "sent_at" TIMESTAMPTZ,
        "read_at" TIMESTAMPTZ,
        CONSTRAINT "PK_notifications_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_notifications_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT
      )
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_notifications_user_type_ref" ON "notifications" ("user_id", "type", "reference_id")
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_notifications_status_next_attempt" ON "notifications" ("status", "next_attempt_at")
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_notifications_user_created" ON "notifications" ("user_id", "created_at" DESC)
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_notifications_user_unread" ON "notifications" ("user_id") WHERE "read_at" IS NULL
    `);
        await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_payments_submitted_at" ON "payments" ("submitted_at")
    `);
        await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_resources_department_status" ON "resources" ("department_id", "status")
    `);
        await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_resources_faculty_status" ON "resources" ("faculty_id", "status")
    `);
        await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_examinations_department_conv_status" ON "examinations" ("department_id", "conversion_status")
    `);
        await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_examinations_faculty_year" ON "examinations" ("faculty_id", "year")
    `);
        await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_subscriptions_status_expires" ON "subscriptions" ("status", "expires_at")
    `);
        await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_users_role_faculty" ON "users" ("role", "faculty_id")
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_users_role_faculty"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_subscriptions_status_expires"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_examinations_faculty_year"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_examinations_department_conv_status"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_resources_faculty_status"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_resources_department_status"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_payments_submitted_at"`);
        await queryRunner.query(`DROP INDEX "idx_notifications_user_unread"`);
        await queryRunner.query(`DROP INDEX "idx_notifications_user_created"`);
        await queryRunner.query(`DROP INDEX "idx_notifications_status_next_attempt"`);
        await queryRunner.query(`DROP INDEX "uq_notifications_user_type_ref"`);
        await queryRunner.query(`DROP TABLE "notifications"`);
        await queryRunner.query(`DROP INDEX "idx_device_tokens_user_active"`);
        await queryRunner.query(`DROP INDEX "uq_device_tokens_token"`);
        await queryRunner.query(`DROP TABLE "device_tokens"`);
        await queryRunner.query(`DROP TYPE "notification_status_enum"`);
        await queryRunner.query(`DROP TYPE "notification_type_enum"`);
        await queryRunner.query(`DROP TYPE "device_platform_enum"`);
    }
}
exports.ReportsAndNotifications1700000000008 = ReportsAndNotifications1700000000008;
//# sourceMappingURL=1700000000008-ReportsAndNotifications.js.map