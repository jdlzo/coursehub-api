import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Esquema inicial de CourseHub.
 *
 * En desarrollo y pruebas TypeORM sincroniza desde las entidades; en
 * producción (`NODE_ENV=production`) esta migración es la fuente de verdad y
 * se ejecuta automáticamente al arrancar la aplicación.
 */
export class InitialSchema1700000000000 implements MigrationInterface {
  name = 'InitialSchema1700000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'users_role_enum') THEN
          CREATE TYPE "users_role_enum" AS ENUM ('admin', 'teacher', 'student');
        END IF;
      END
      $$;
    `);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" SERIAL NOT NULL,
        "email" character varying NOT NULL,
        "passwordHash" character varying NOT NULL,
        "role" "users_role_enum" NOT NULL DEFAULT 'student',
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_users_email" UNIQUE ("email")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE "courses" (
        "id" SERIAL NOT NULL,
        "title" character varying NOT NULL,
        "level" character varying NOT NULL,
        "createdByUserId" integer,
        CONSTRAINT "PK_courses" PRIMARY KEY ("id")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE "students" (
        "id" SERIAL NOT NULL,
        "name" character varying NOT NULL,
        "email" character varying NOT NULL,
        "age" integer NOT NULL,
        "career" character varying NOT NULL,
        "semester" integer NOT NULL,
        "isActive" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_students" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_students_email" UNIQUE ("email")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE "matricula" (
        "id" SERIAL NOT NULL,
        "student_id" integer NOT NULL,
        "course_id" integer NOT NULL,
        CONSTRAINT "PK_matricula" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_matricula_student_course" UNIQUE ("student_id", "course_id"),
        CONSTRAINT "FK_matricula_student"
          FOREIGN KEY ("student_id") REFERENCES "students"("id")
          ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "FK_matricula_course"
          FOREIGN KEY ("course_id") REFERENCES "courses"("id")
          ON DELETE RESTRICT ON UPDATE NO ACTION
      );
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS "matricula"');
    await queryRunner.query('DROP TABLE IF EXISTS "students"');
    await queryRunner.query('DROP TABLE IF EXISTS "courses"');
    await queryRunner.query('DROP TABLE IF EXISTS "users"');
    await queryRunner.query('DROP TYPE IF EXISTS "users_role_enum"');
  }
}
