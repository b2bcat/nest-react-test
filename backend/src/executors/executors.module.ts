import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Executor } from './entities/executor.entity';
import { ExecutorsController } from './executors.controller';
import { ExecutorsService } from './executors.service';

@Module({
  imports: [TypeOrmModule.forFeature([Executor])],
  controllers: [ExecutorsController],
  providers: [ExecutorsService],
})
export class ExecutorsModule {}
