"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AcademicCourses1700000000002 = void 0;
class AcademicCourses1700000000002 {
    name = 'AcademicCourses1700000000002';
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "faculties"
      ADD COLUMN "description" text
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_faculties_name_lower"
      ON "faculties" (LOWER("name"))
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_departments_faculty_name_lower"
      ON "departments" ("faculty_id", LOWER("name"))
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_departments_faculty_code_lower"
      ON "departments" ("faculty_id", LOWER("code"))
      WHERE "code" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE TABLE "courses" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        "name" varchar(150) NOT NULL,
        "code" varchar(30) NOT NULL,
        "description" text,
        "department_id" uuid NOT NULL,
        CONSTRAINT "pk_courses" PRIMARY KEY ("id"),
        CONSTRAINT "fk_courses_department" FOREIGN KEY ("department_id")
          REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
        await queryRunner.query(`
      CREATE INDEX "idx_courses_department_id"
      ON "courses" ("department_id")
    `);
        await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_courses_department_code_lower"
      ON "courses" ("department_id", LOWER("code"))
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP INDEX "uq_courses_department_code_lower"`);
        await queryRunner.query(`DROP INDEX "idx_courses_department_id"`);
        await queryRunner.query(`DROP TABLE "courses"`);
        await queryRunner.query(`DROP INDEX "uq_departments_faculty_code_lower"`);
        await queryRunner.query(`DROP INDEX "uq_departments_faculty_name_lower"`);
        await queryRunner.query(`DROP INDEX "uq_faculties_name_lower"`);
        await queryRunner.query(`
      ALTER TABLE "faculties"
      DROP COLUMN "description"
    `);
    }
}
exports.AcademicCourses1700000000002 = AcademicCourses1700000000002;
//# sourceMappingURL=1700000000002-AcademicCourses.js.map