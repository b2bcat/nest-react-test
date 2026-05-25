import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkType } from '../work-types/entities/work-type.entity';
import { WorkLogEntry } from './entities/work-log-entry.entity';
import { EntryMutateGuard } from '../common/guards/entry-mutate.guard';
import { WorkLogEntriesController } from './work-log-entries.controller';
import { WorkLogEntriesService } from './work-log-entries.service';

@Module({
  imports: [TypeOrmModule.forFeature([WorkLogEntry, WorkType])],
  controllers: [WorkLogEntriesController],
  providers: [WorkLogEntriesService, EntryMutateGuard],
})
export class WorkLogEntriesModule {}
