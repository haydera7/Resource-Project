import { MigrationInterface, QueryRunner } from 'typeorm';

export class Payments1700000000007 implements MigrationInterface {
  name = 'Payments1700000000007';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "payment_status_enum" AS ENUM (
        'PENDING',
        'APPROVED',
        'REJECTED'
      )
    `);

    await queryRunner.query(`
      CREATE TYPE "payment_decision_enum" AS ENUM (
        'APPROVED',
        'REJECTED'
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "payments" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "student_id" uuid NOT NULL,
        "plan_id" uuid NOT NULL,
        "bank_account_id" uuid NOT NULL,
        "account_snapshot" jsonb NOT NULL,
        "plan_snapshot" jsonb NOT NULL,
        "expected_amount" numeric(12, 2) NOT NULL,
        "currency" varchar(10) NOT NULL DEFAULT 'ETB',
        "institution_key" varchar(120) NOT NULL,
        "transaction_reference" varchar(64),
        "normalized_reference" varchar(64),
        "receipt_storage_key" varchar(500),
        "receipt_mime_type" varchar(100),
        "receipt_size_bytes" bigint,
        "receipt_sha256" varchar(64),
        "status" "payment_status_enum" NOT NULL DEFAULT 'PENDING',
        "flags" jsonb NOT NULL DEFAULT '[]'::jsonb,
        "idempotency_key" varchar(128),
        "subscription_id" uuid,
        "submitted_at" timestamptz NOT NULL DEFAULT now(),
        "decided_at" timestamptz,
        CONSTRAINT "pk_payments" PRIMARY KEY ("id"),
        CONSTRAINT "fk_payments_student" FOREIGN KEY ("student_id")
          REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_payments_plan" FOREIGN KEY ("plan_id")
          REFERENCES "plans"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_payments_bank_account" FOREIGN KEY ("bank_account_id")
          REFERENCES "bank_accounts"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_payments_subscription" FOREIGN KEY ("subscription_id")
          REFERENCES "subscriptions"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_payments_student_submitted"
      ON "payments" ("student_id", "submitted_at" DESC)
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_payments_status_submitted"
      ON "payments" ("status", "submitted_at")
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_payments_receipt_sha256"
      ON "payments" ("receipt_sha256")
      WHERE "receipt_sha256" IS NOT NULL
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_payments_institution_ref_active"
      ON "payments" ("institution_key", "normalized_reference")
      WHERE "status" IN ('PENDING', 'APPROVED')
        AND "normalized_reference" IS NOT NULL
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_payments_one_pending_per_student"
      ON "payments" ("student_id")
      WHERE "status" = 'PENDING'
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_payments_student_idempotency"
      ON "payments" ("student_id", "idempotency_key")
      WHERE "idempotency_key" IS NOT NULL
    `);

    await queryRunner.query(`
      CREATE TABLE "payment_verifications" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "payment_id" uuid NOT NULL,
        "decision" "payment_decision_enum" NOT NULL,
        "reason" text,
        "verified_by_id" uuid NOT NULL,
        "decided_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "pk_payment_verifications" PRIMARY KEY ("id"),
        CONSTRAINT "uq_payment_verifications_payment" UNIQUE ("payment_id"),
        CONSTRAINT "fk_payment_verifications_payment" FOREIGN KEY ("payment_id")
          REFERENCES "payments"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_payment_verifications_actor" FOREIGN KEY ("verified_by_id")
          REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "payment_events" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "payment_id" uuid NOT NULL,
        "from_status" "payment_status_enum",
        "to_status" "payment_status_enum" NOT NULL,
        "actor_id" uuid,
        "note" text,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "pk_payment_events" PRIMARY KEY ("id"),
        CONSTRAINT "fk_payment_events_payment" FOREIGN KEY ("payment_id")
          REFERENCES "payments"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_payment_events_actor" FOREIGN KEY ("actor_id")
          REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_payment_events_payment_created"
      ON "payment_events" ("payment_id", "created_at" ASC)
    `);

    // Immutability triggers:
    // 1. Block DELETE on payments, payment_verifications, payment_events
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION srms_block_payment_delete()
      RETURNS trigger AS $$
      BEGIN
        RAISE EXCEPTION 'Deletion of % records is forbidden', TG_TABLE_NAME;
      END;
      $$ LANGUAGE plpgsql;
    `);

    await queryRunner.query(`
      CREATE TRIGGER trg_payments_block_delete
      BEFORE DELETE ON "payments"
      FOR EACH ROW EXECUTE FUNCTION srms_block_payment_delete();
    `);

    await queryRunner.query(`
      CREATE TRIGGER trg_payment_verifications_block_delete
      BEFORE DELETE ON "payment_verifications"
      FOR EACH ROW EXECUTE FUNCTION srms_block_payment_delete();
    `);

    await queryRunner.query(`
      CREATE TRIGGER trg_payment_events_block_delete
      BEFORE DELETE ON "payment_events"
      FOR EACH ROW EXECUTE FUNCTION srms_block_payment_delete();
    `);

    // 2. Block UPDATE on payment_verifications and payment_events (append-only)
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION srms_block_payment_append_only_update()
      RETURNS trigger AS $$
      BEGIN
        RAISE EXCEPTION 'Updates to % records are forbidden', TG_TABLE_NAME;
      END;
      $$ LANGUAGE plpgsql;
    `);

    await queryRunner.query(`
      CREATE TRIGGER trg_payment_verifications_block_update
      BEFORE UPDATE ON "payment_verifications"
      FOR EACH ROW EXECUTE FUNCTION srms_block_payment_append_only_update();
    `);

    await queryRunner.query(`
      CREATE TRIGGER trg_payment_events_block_update
      BEFORE UPDATE ON "payment_events"
      FOR EACH ROW EXECUTE FUNCTION srms_block_payment_append_only_update();
    `);

    // 3. Block UPDATE on payments once status is no longer PENDING
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION srms_block_decided_payment_update()
      RETURNS trigger AS $$
      BEGIN
        IF OLD."status" <> 'PENDING' THEN
          RAISE EXCEPTION 'Decided payment % cannot be modified', OLD."id";
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    await queryRunner.query(`
      CREATE TRIGGER trg_payments_block_decided_update
      BEFORE UPDATE ON "payments"
      FOR EACH ROW EXECUTE FUNCTION srms_block_decided_payment_update();
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS trg_payments_block_decided_update ON "payments"`,
    );
    await queryRunner.query(
      `DROP FUNCTION IF EXISTS srms_block_decided_payment_update()`,
    );

    await queryRunner.query(
      `DROP TRIGGER IF EXISTS trg_payment_events_block_update ON "payment_events"`,
    );
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS trg_payment_verifications_block_update ON "payment_verifications"`,
    );
    await queryRunner.query(
      `DROP FUNCTION IF EXISTS srms_block_payment_append_only_update()`,
    );

    await queryRunner.query(
      `DROP TRIGGER IF EXISTS trg_payment_events_block_delete ON "payment_events"`,
    );
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS trg_payment_verifications_block_delete ON "payment_verifications"`,
    );
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS trg_payments_block_delete ON "payments"`,
    );
    await queryRunner.query(
      `DROP FUNCTION IF EXISTS srms_block_payment_delete()`,
    );

    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_payment_events_payment_created"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "payment_events"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "payment_verifications"`);

    await queryRunner.query(
      `DROP INDEX IF EXISTS "uq_payments_student_idempotency"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "uq_payments_one_pending_per_student"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "uq_payments_institution_ref_active"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_payments_receipt_sha256"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_payments_status_submitted"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_payments_student_submitted"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "payments"`);

    await queryRunner.query(`DROP TYPE IF EXISTS "payment_decision_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "payment_status_enum"`);
  }
}
