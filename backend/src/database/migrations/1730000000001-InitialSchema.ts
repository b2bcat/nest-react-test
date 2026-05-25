import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1730000000001 implements MigrationInterface {
  name = 'InitialSchema1730000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);
    await queryRunner.query(`
      CREATE TABLE users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        username VARCHAR(64) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(16) NOT NULL,
        display_name VARCHAR(128) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`
      CREATE TABLE work_types (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(200) NOT NULL UNIQUE,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`
      CREATE TABLE measurement_units (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(32) NOT NULL UNIQUE,
        sort_order SMALLINT NOT NULL DEFAULT 0,
        is_active BOOLEAN NOT NULL DEFAULT true
      )
    `);
    await queryRunner.query(`
      CREATE TABLE executors (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        full_name VARCHAR(200) NOT NULL UNIQUE,
        sort_order SMALLINT NOT NULL DEFAULT 0,
        is_active BOOLEAN NOT NULL DEFAULT true
      )
    `);
    await queryRunner.query(`
      CREATE TABLE work_log_entries (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        performed_on DATE NOT NULL,
        work_type_id UUID NOT NULL REFERENCES work_types(id),
        volume DECIMAL(12,3) NOT NULL CHECK (volume > 0),
        unit VARCHAR(32) NOT NULL,
        executor_name VARCHAR(200) NOT NULL,
        created_by_id UUID NOT NULL REFERENCES users(id),
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(
      `CREATE INDEX idx_work_log_entries_performed_on ON work_log_entries(performed_on)`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_work_log_entries_work_type_id ON work_log_entries(work_type_id)`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_work_log_entries_created_by_id ON work_log_entries(created_by_id)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS work_log_entries`);
    await queryRunner.query(`DROP TABLE IF EXISTS executors`);
    await queryRunner.query(`DROP TABLE IF EXISTS measurement_units`);
    await queryRunner.query(`DROP TABLE IF EXISTS work_types`);
    await queryRunner.query(`DROP TABLE IF EXISTS users`);
  }
}
