import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { WorkType } from '../work-types/entities/work-type.entity';
import { MeasurementUnit } from '../measurement-units/entities/measurement-unit.entity';
import { Executor } from '../executors/entities/executor.entity';
import { WorkLogEntry } from '../work-log-entries/entities/work-log-entry.entity';

export default new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST ?? 'localhost',
  port: Number(process.env.DATABASE_PORT ?? 5432),
  username: process.env.DATABASE_USER ?? 'workjournal',
  password: process.env.DATABASE_PASSWORD ?? 'workjournal',
  database: process.env.DATABASE_NAME ?? 'workjournal',
  entities: [User, WorkType, MeasurementUnit, Executor, WorkLogEntry],
  migrations: ['dist/database/migrations/*.js'],
});
