import { MigrationInterface, QueryRunner } from 'typeorm';

export class Examinations1700000000004 implements MigrationInterface {
  name = 'Examinations1700000000004';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "examination_type_enum" AS ENUM (
        'MIDTERM',
        'FINAL',
        'SUPPLEMENTARY',
        'QUIZ',
        'OTHER'
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "examinations" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "title" varchar(255) NOT NULL,
        "faculty_id" uuid NOT NULL,
        "department_id" uuid NOT NULL,
        "course_id" uuid NOT NULL,
        "year" int NOT NULL,
        "semester" smallint,
        "type" "examination_type_enum" NOT NULL,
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
        "deleted_at" timestamptz,
        CONSTRAINT "pk_examinations" PRIMARY KEY ("id"),
        CONSTRAINT "fk_examinations_faculty" FOREIGN KEY ("faculty_id")
          REFERENCES "faculties"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_examinations_department" FOREIGN KEY ("department_id")
          REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_examinations_course" FOREIGN KEY ("course_id")
          REFERENCES "courses"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_examinations_uploader" FOREIGN KEY ("uploader_id")
          REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_examinations_department_year"
      ON "examinations" ("department_id", "year")
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_examinations_course_year"
      ON "examinations" ("course_id", "year")
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_examinations_type"
      ON "examinations" ("type")
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_examinations_title_trgm"
      ON "examinations" USING gin ("title" gin_trgm_ops)
    `);

    await queryRunner.query(`
      CREATE TABLE "examination_accesses" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "student_id" uuid NOT NULL,
        "examination_id" uuid NOT NULL,
        "first_accessed_at" timestamptz NOT NULL,
        "access_count" int NOT NULL DEFAULT 1,
        CONSTRAINT "pk_examination_accesses" PRIMARY KEY ("id"),
        CONSTRAINT "fk_examination_accesses_student" FOREIGN KEY ("student_id")
          REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "fk_examination_accesses_examination" FOREIGN KEY ("examination_id")
          REFERENCES "examinations"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_examination_accesses_student_exam"
      ON "examination_accesses" ("student_id", "examination_id")
    `);

    // Deactivate the seeded "Previous Examinations" resource category so exam papers
    // live only in this module while remaining reactivatable by SUPER_ADMIN.
    await queryRunner.query(`
      UPDATE "categories"
      SET "is_active" = false
      WHERE LOWER("name") = LOWER('Previous Examinations') AND "is_system" = true
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "categories"
      SET "is_active" = true
      WHERE LOWER("name") = LOWER('Previous Examinations') AND "is_system" = true
    `);
    await queryRunner.query(
      `DROP INDEX "uq_examination_accesses_student_exam"`,
    );
    await queryRunner.query(`DROP TABLE "examination_accesses"`);
    await queryRunner.query(`DROP INDEX "idx_examinations_title_trgm"`);
    await queryRunner.query(`DROP INDEX "idx_examinations_type"`);
    await queryRunner.query(`DROP INDEX "idx_examinations_course_year"`);
    await queryRunner.query(`DROP INDEX "idx_examinations_department_year"`);
    await queryRunner.query(`DROP TABLE "examinations"`);
    await queryRunner.query(`DROP TYPE "examination_type_enum"`);
  }
}
