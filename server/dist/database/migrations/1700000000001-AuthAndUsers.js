"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthAndUsers1700000000001 = void 0;
class AuthAndUsers1700000000001 {
    name = 'AuthAndUsers1700000000001';
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TYPE "user_role_enum" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'STUDENT')
    `);
        await queryRunner.query(`
      CREATE TYPE "user_status_enum" AS ENUM ('ACTIVE', 'DISABLED')
    `);
        await queryRunner.query(`
      CREATE TABLE "faculties" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "name" varchar(150) NOT NULL,
        CONSTRAINT "pk_faculties" PRIMARY KEY ("id"),
        CONSTRAINT "uq_faculties_name" UNIQUE ("name")
      )
    `);
        await queryRunner.query(`
      CREATE TABLE "departments" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "name" varchar(150) NOT NULL,
        "code" varchar(30),
        "faculty_id" uuid NOT NULL,
        CONSTRAINT "pk_departments" PRIMARY KEY ("id"),
        CONSTRAINT "fk_departments_faculty" FOREIGN KEY ("faculty_id")
          REFERENCES "faculties"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_departments_faculty_name"
      ON "departments" ("faculty_id", "name")
    `);
        await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "full_name" varchar(150) NOT NULL,
        "email" varchar(255) NOT NULL,
        "phone" varchar(30),
        "password_hash" varchar(255) NOT NULL,
        "role" "user_role_enum" NOT NULL,
        "status" "user_status_enum" NOT NULL DEFAULT 'ACTIVE',
        "faculty_id" uuid,
        "department_id" uuid,
        "deleted_at" timestamptz,
        CONSTRAINT "pk_users" PRIMARY KEY ("id"),
        CONSTRAINT "uq_users_email" UNIQUE ("email"),
        CONSTRAINT "fk_users_faculty" FOREIGN KEY ("faculty_id")
          REFERENCES "faculties"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_users_department" FOREIGN KEY ("department_id")
          REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
        await queryRunner.query(`
      CREATE TABLE "refresh_tokens" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "user_id" uuid NOT NULL,
        "token_hash" varchar(255) NOT NULL,
        "family_id" uuid NOT NULL,
        "device_info" varchar(255),
        "expires_at" timestamptz NOT NULL,
        "revoked_at" timestamptz,
        "replaced_by_token_id" uuid,
        CONSTRAINT "pk_refresh_tokens" PRIMARY KEY ("id"),
        CONSTRAINT "fk_refresh_tokens_user" FOREIGN KEY ("user_id")
          REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_refresh_tokens_user_id" ON "refresh_tokens" ("user_id")
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_refresh_tokens_family_id" ON "refresh_tokens" ("family_id")
    `);
        await queryRunner.query(`
      CREATE TABLE "password_reset_codes" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "user_id" uuid NOT NULL,
        "code_hash" varchar(255) NOT NULL,
        "expires_at" timestamptz NOT NULL,
        "used_at" timestamptz,
        "attempts" int NOT NULL DEFAULT 0,
        CONSTRAINT "pk_password_reset_codes" PRIMARY KEY ("id"),
        CONSTRAINT "fk_password_reset_codes_user" FOREIGN KEY ("user_id")
          REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_password_reset_codes_user_id"
      ON "password_reset_codes" ("user_id")
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP INDEX "idx_password_reset_codes_user_id"`);
        await queryRunner.query(`DROP TABLE "password_reset_codes"`);
        await queryRunner.query(`DROP INDEX "idx_refresh_tokens_family_id"`);
        await queryRunner.query(`DROP INDEX "idx_refresh_tokens_user_id"`);
        await queryRunner.query(`DROP TABLE "refresh_tokens"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP INDEX "uq_departments_faculty_name"`);
        await queryRunner.query(`DROP TABLE "departments"`);
        await queryRunner.query(`DROP TABLE "faculties"`);
        await queryRunner.query(`DROP TYPE "user_status_enum"`);
        await queryRunner.query(`DROP TYPE "user_role_enum"`);
    }
}
exports.AuthAndUsers1700000000001 = AuthAndUsers1700000000001;
//# sourceMappingURL=1700000000001-AuthAndUsers.js.map