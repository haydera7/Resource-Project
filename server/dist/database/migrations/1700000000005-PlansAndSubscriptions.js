"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlansAndSubscriptions1700000000005 = void 0;
class PlansAndSubscriptions1700000000005 {
    name = 'PlansAndSubscriptions1700000000005';
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TYPE "plan_limit_type_enum" AS ENUM (
        'EXAMINATION',
        'LECTURE_NOTES',
        'VIDEO',
        'PROJECT',
        'ASSIGNMENT',
        'PRESENTATION',
        'OTHER'
      )
    `);
        await queryRunner.query(`
      CREATE TYPE "subscription_status_enum" AS ENUM (
        'PENDING',
        'ACTIVE',
        'EXPIRED'
      )
    `);
        await queryRunner.query(`
      CREATE TABLE "plans" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "name" varchar(120) NOT NULL,
        "description" text,
        "price" numeric(12, 2) NOT NULL DEFAULT 0.00,
        "currency" varchar(10) NOT NULL DEFAULT 'ETB',
        "duration_days" int,
        "is_active" boolean NOT NULL DEFAULT true,
        "is_default" boolean NOT NULL DEFAULT false,
        CONSTRAINT "pk_plans" PRIMARY KEY ("id")
      )
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_plans_name_lower"
      ON "plans" (LOWER("name"))
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_plans_single_default"
      ON "plans" ("is_default")
      WHERE "is_default" = true
    `);
        await queryRunner.query(`
      CREATE TABLE "plan_limits" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "plan_id" uuid NOT NULL,
        "limit_type" "plan_limit_type_enum" NOT NULL,
        "can_access" boolean NOT NULL DEFAULT false,
        "max_items" int,
        CONSTRAINT "pk_plan_limits" PRIMARY KEY ("id"),
        CONSTRAINT "fk_plan_limits_plan" FOREIGN KEY ("plan_id")
          REFERENCES "plans"("id") ON DELETE CASCADE ON UPDATE NO ACTION
      )
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_plan_limits_plan_type"
      ON "plan_limits" ("plan_id", "limit_type")
    `);
        await queryRunner.query(`
      CREATE TABLE "subscriptions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "student_id" uuid NOT NULL,
        "plan_id" uuid NOT NULL,
        "status" "subscription_status_enum" NOT NULL DEFAULT 'ACTIVE',
        "starts_at" timestamptz NOT NULL,
        "expires_at" timestamptz,
        CONSTRAINT "pk_subscriptions" PRIMARY KEY ("id"),
        CONSTRAINT "fk_subscriptions_student" FOREIGN KEY ("student_id")
          REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_subscriptions_plan" FOREIGN KEY ("plan_id")
          REFERENCES "plans"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_subscriptions_student_status"
      ON "subscriptions" ("student_id", "status")
    `);
        await queryRunner.query(`
      ALTER TABLE "categories"
      ADD COLUMN "plan_limit_type" "plan_limit_type_enum"
    `);
        await queryRunner.query(`
      UPDATE "categories"
      SET "plan_limit_type" = CASE LOWER("name")
        WHEN 'lecture notes' THEN 'LECTURE_NOTES'::"plan_limit_type_enum"
        WHEN 'projects' THEN 'PROJECT'::"plan_limit_type_enum"
        WHEN 'assignments' THEN 'ASSIGNMENT'::"plan_limit_type_enum"
        WHEN 'presentations' THEN 'PRESENTATION'::"plan_limit_type_enum"
        WHEN 'tutorials' THEN 'OTHER'::"plan_limit_type_enum"
        WHEN 'reference materials' THEN 'OTHER'::"plan_limit_type_enum"
        WHEN 'other' THEN 'OTHER'::"plan_limit_type_enum"
        WHEN 'previous examinations' THEN 'OTHER'::"plan_limit_type_enum"
        ELSE "plan_limit_type"
      END
    `);
        await queryRunner.query(`
      ALTER TABLE "resource_accesses"
      ADD COLUMN "subscription_id" uuid,
      ADD COLUMN "last_accessed_at" timestamptz,
      ADD CONSTRAINT "fk_resource_accesses_subscription"
        FOREIGN KEY ("subscription_id") REFERENCES "subscriptions"("id")
        ON DELETE RESTRICT ON UPDATE NO ACTION
    `);
        await queryRunner.query(`
      DROP INDEX IF EXISTS "uq_resource_accesses_student_resource"
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_resource_accesses_student_resource_sub"
      ON "resource_accesses" ("student_id", "resource_id", "subscription_id")
      WHERE "subscription_id" IS NOT NULL
    `);
        await queryRunner.query(`
      ALTER TABLE "examination_accesses"
      ADD COLUMN "subscription_id" uuid,
      ADD COLUMN "last_accessed_at" timestamptz,
      ADD CONSTRAINT "fk_examination_accesses_subscription"
        FOREIGN KEY ("subscription_id") REFERENCES "subscriptions"("id")
        ON DELETE RESTRICT ON UPDATE NO ACTION
    `);
        await queryRunner.query(`
      DROP INDEX IF EXISTS "uq_examination_accesses_student_exam"
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_examination_accesses_student_exam_sub"
      ON "examination_accesses" ("student_id", "examination_id", "subscription_id")
      WHERE "subscription_id" IS NOT NULL
    `);
        await queryRunner.query(`
      INSERT INTO "plans" ("name", "description", "price", "currency", "duration_days", "is_active", "is_default")
      VALUES (
        'Free Plan',
        'Default lifetime starter plan assigned automatically to every student.',
        0.00,
        'ETB',
        NULL,
        true,
        true
      )
      ON CONFLICT DO NOTHING
    `);
        await queryRunner.query(`
      INSERT INTO "plan_limits" ("plan_id", "limit_type", "can_access", "max_items")
      SELECT p."id", v."limit_type"::"plan_limit_type_enum", v."can_access", v."max_items"
      FROM "plans" p
      CROSS JOIN (VALUES
        ('EXAMINATION', true, 3),
        ('LECTURE_NOTES', true, 3),
        ('PROJECT', true, 2),
        ('ASSIGNMENT', true, 2),
        ('PRESENTATION', true, 2),
        ('OTHER', true, 2),
        ('VIDEO', false, NULL::int)
      ) AS v("limit_type", "can_access", "max_items")
      WHERE p."is_default" = true
      ON CONFLICT ("plan_id", "limit_type") DO NOTHING
    `);
        await queryRunner.query(`
      INSERT INTO "subscriptions" ("student_id", "plan_id", "status", "starts_at", "expires_at")
      SELECT u."id", p."id", 'ACTIVE'::"subscription_status_enum", now(), NULL
      FROM "users" u
      CROSS JOIN (SELECT "id" FROM "plans" WHERE "is_default" = true LIMIT 1) p
      WHERE u."role" = 'STUDENT'
        AND u."deleted_at" IS NULL
        AND NOT EXISTS (
          SELECT 1 FROM "subscriptions" s
          WHERE s."student_id" = u."id" AND s."status" = 'ACTIVE'
        )
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`
      DROP INDEX IF EXISTS "uq_examination_accesses_student_exam_sub"
    `);
        await queryRunner.query(`
      ALTER TABLE "examination_accesses"
      DROP CONSTRAINT IF EXISTS "fk_examination_accesses_subscription",
      DROP COLUMN IF EXISTS "last_accessed_at",
      DROP COLUMN IF EXISTS "subscription_id"
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uq_examination_accesses_student_exam"
      ON "examination_accesses" ("student_id", "examination_id")
    `);
        await queryRunner.query(`
      DROP INDEX IF EXISTS "uq_resource_accesses_student_resource_sub"
    `);
        await queryRunner.query(`
      ALTER TABLE "resource_accesses"
      DROP CONSTRAINT IF EXISTS "fk_resource_accesses_subscription",
      DROP COLUMN IF EXISTS "last_accessed_at",
      DROP COLUMN IF EXISTS "subscription_id"
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uq_resource_accesses_student_resource"
      ON "resource_accesses" ("student_id", "resource_id")
    `);
        await queryRunner.query(`
      ALTER TABLE "categories" DROP COLUMN IF EXISTS "plan_limit_type"
    `);
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_subscriptions_student_status"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "subscriptions"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "uq_plan_limits_plan_type"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "plan_limits"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "uq_plans_single_default"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "uq_plans_name_lower"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "plans"`);
        await queryRunner.query(`DROP TYPE IF EXISTS "subscription_status_enum"`);
        await queryRunner.query(`DROP TYPE IF EXISTS "plan_limit_type_enum"`);
    }
}
exports.PlansAndSubscriptions1700000000005 = PlansAndSubscriptions1700000000005;
//# sourceMappingURL=1700000000005-PlansAndSubscriptions.js.map