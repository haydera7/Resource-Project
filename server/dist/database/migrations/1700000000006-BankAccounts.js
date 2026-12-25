"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BankAccounts1700000000006 = void 0;
class BankAccounts1700000000006 {
    name = 'BankAccounts1700000000006';
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TYPE "bank_account_type_enum" AS ENUM (
        'BANK',
        'MOBILE_MONEY',
        'OTHER'
      )
    `);
        await queryRunner.query(`
      CREATE TYPE "bank_account_status_enum" AS ENUM (
        'ACTIVE',
        'INACTIVE'
      )
    `);
        await queryRunner.query(`
      CREATE TYPE "bank_account_audit_action_enum" AS ENUM (
        'CREATED',
        'UPDATED',
        'ACTIVATED',
        'DEACTIVATED',
        'DELETED'
      )
    `);
        await queryRunner.query(`
      CREATE TABLE "bank_accounts" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "bank_name" varchar(120) NOT NULL,
        "institution_key" varchar(120) NOT NULL,
        "holder_name" varchar(150) NOT NULL,
        "account_number" varchar(30) NOT NULL,
        "type" "bank_account_type_enum" NOT NULL,
        "status" "bank_account_status_enum" NOT NULL DEFAULT 'ACTIVE',
        "instructions" text,
        "deleted_at" timestamptz,
        CONSTRAINT "pk_bank_accounts" PRIMARY KEY ("id")
      )
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_bank_accounts_institution_number"
      ON "bank_accounts" ("institution_key", "account_number")
      WHERE "deleted_at" IS NULL
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_bank_accounts_status"
      ON "bank_accounts" ("status")
    `);
        await queryRunner.query(`
      CREATE TABLE "bank_account_audit_logs" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "bank_account_id" uuid NOT NULL,
        "actor_id" uuid NOT NULL,
        "action" "bank_account_audit_action_enum" NOT NULL,
        "changes" jsonb NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "pk_bank_account_audit_logs" PRIMARY KEY ("id"),
        CONSTRAINT "fk_bank_account_audit_account" FOREIGN KEY ("bank_account_id")
          REFERENCES "bank_accounts"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_bank_account_audit_actor" FOREIGN KEY ("actor_id")
          REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_bank_account_audit_account_created"
      ON "bank_account_audit_logs" ("bank_account_id", "created_at" DESC)
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_bank_account_audit_account_created"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "bank_account_audit_logs"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_bank_accounts_status"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "uq_bank_accounts_institution_number"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "bank_accounts"`);
        await queryRunner.query(`DROP TYPE IF EXISTS "bank_account_audit_action_enum"`);
        await queryRunner.query(`DROP TYPE IF EXISTS "bank_account_status_enum"`);
        await queryRunner.query(`DROP TYPE IF EXISTS "bank_account_type_enum"`);
    }
}
exports.BankAccounts1700000000006 = BankAccounts1700000000006;
//# sourceMappingURL=1700000000006-BankAccounts.js.map