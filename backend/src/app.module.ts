import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { ExecutorsModule } from './executors/executors.module';
import { MeasurementUnitsModule } from './measurement-units/measurement-units.module';
import { User } from './users/entities/user.entity';
import { WorkType } from './work-types/entities/work-type.entity';
import { MeasurementUnit } from './measurement-units/entities/measurement-unit.entity';
import { Executor } from './executors/entities/executor.entity';
import { WorkLogEntry } from './work-log-entries/entities/work-log-entry.entity';
import { WorkTypesModule } from './work-types/work-types.module';
import { WorkLogEntriesModule } from './work-log-entries/work-log-entries.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DATABASE_HOST', 'localhost'),
        port: config.get<number>('DATABASE_PORT', 5432),
        username: config.get('DATABASE_USER', 'workjournal'),
        password: config.get('DATABASE_PASSWORD', 'workjournal'),
        database: config.get('DATABASE_NAME', 'workjournal'),
        entities: [User, WorkType, MeasurementUnit, Executor, WorkLogEntry],
        synchronize: false,
      }),
    }),
    AuthModule,
    WorkTypesModule,
    MeasurementUnitsModule,
    ExecutorsModule,
    WorkLogEntriesModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
