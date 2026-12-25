"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResourcesAndCategories1700000000003 = void 0;
class ResourcesAndCategories1700000000003 {
    name = 'ResourcesAndCategories1700000000003';
    async up(queryRunner) {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pg_trgm"`);
        await queryRunner.query(`
      CREATE TYPE "resource_file_kind_enum" AS ENUM ('DOCUMENT', 'PRESENTATION', 'VIDEO', 'IMAGE')
    `);
        await queryRunner.query(`
      CREATE TYPE "resource_conversion_status_enum" AS ENUM ('NOT_REQUIRED', 'PENDING', 'PROCESSING', 'READY', 'FAILED')
    `);
        await queryRunner.query(`
      CREATE TYPE "resource_status_enum" AS ENUM ('DRAFT', 'PUBLISHED')
    `);
        await queryRunner.query(`
      CREATE TABLE "categories" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "name" varchar(120) NOT NULL,
        "is_active" boolean NOT NULL DEFAULT true,
        "is_system" boolean NOT NULL DEFAULT false,
        CONSTRAINT "pk_categories" PRIMARY KEY ("id")
      )
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_categories_name_lower"
      ON "categories" (LOWER("name"))
    `);
        await queryRunner.query(`
      CREATE TABLE "resources" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "title" varchar(255) NOT NULL,
        "description" text,
        "faculty_id" uuid NOT NULL,
        "department_id" uuid NOT NULL,
        "category_id" uuid NOT NULL,
        "semester" smallint,
        "file_kind" "resource_file_kind_enum" NOT NULL,
        "original_storage_key" varchar(500) NOT NULL,
        "original_name" varchar(255) NOT NULL,
        "original_mime_type" varchar(150) NOT NULL,
        "original_size_bytes" bigint NOT NULL,
        "view_storage_key" varchar(500),
        "view_mime_type" varchar(150),
        "view_size_bytes" bigint,
        "conversion_status" "resource_conversion_status_enum" NOT NULL DEFAULT 'NOT_REQUIRED',
        "conversion_error" text,
        "conversion_attempts" int NOT NULL DEFAULT 0,
        "uploader_id" uuid NOT NULL,
        "status" "resource_status_enum" NOT NULL DEFAULT 'DRAFT',
        "published_at" timestamptz,
        "deleted_at" timestamptz,
        CONSTRAINT "pk_resources" PRIMARY KEY ("id"),
        CONSTRAINT "fk_resources_faculty" FOREIGN KEY ("faculty_id")
          REFERENCES "faculties"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_resources_department" FOREIGN KEY ("department_id")
          REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_resources_category" FOREIGN KEY ("category_id")
          REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_resources_uploader" FOREIGN KEY ("uploader_id")
          REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_resources_department_id" ON "resources" ("department_id")
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_resources_category_id" ON "resources" ("category_id")
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_resources_status" ON "resources" ("status")
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_resources_conversion_status" ON "resources" ("conversion_status")
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_resources_title_trgm"
      ON "resources" USING gin ("title" gin_trgm_ops)
    `);
        await queryRunner.query(`
      CREATE TABLE "resource_accesses" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "student_id" uuid NOT NULL,
        "resource_id" uuid NOT NULL,
        "first_accessed_at" timestamptz NOT NULL,
        "access_count" int NOT NULL DEFAULT 1,
        CONSTRAINT "pk_resource_accesses" PRIMARY KEY ("id"),
        CONSTRAINT "fk_resource_accesses_student" FOREIGN KEY ("student_id")
          REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_resource_accesses_resource" FOREIGN KEY ("resource_id")
          REFERENCES "resources"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_resource_accesses_student_resource"
      ON "resource_accesses" ("student_id", "resource_id")
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP INDEX "uq_resource_accesses_student_resource"`);
        await queryRunner.query(`DROP TABLE "resource_accesses"`);
        await queryRunner.query(`DROP INDEX "idx_resources_title_trgm"`);
        await queryRunner.query(`DROP INDEX "idx_resources_conversion_status"`);
        await queryRunner.query(`DROP INDEX "idx_resources_status"`);
        await queryRunner.query(`DROP INDEX "idx_resources_category_id"`);
        await queryRunner.query(`DROP INDEX "idx_resources_department_id"`);
        await queryRunner.query(`DROP TABLE "resources"`);
        await queryRunner.query(`DROP INDEX "uq_categories_name_lower"`);
        await queryRunner.query(`DROP TABLE "categories"`);
        await queryRunner.query(`DROP TYPE "resource_status_enum"`);
        await queryRunner.query(`DROP TYPE "resource_conversion_status_enum"`);
        await queryRunner.query(`DROP TYPE "resource_file_kind_enum"`);
    }
}
exports.ResourcesAndCategories1700000000003 = ResourcesAndCategories1700000000003;
//# sourceMappingURL=1700000000003-ResourcesAndCategories.js.map