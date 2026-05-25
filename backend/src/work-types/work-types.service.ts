import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkType } from './entities/work-type.entity';

@Injectable()
export class WorkTypesService {
  constructor(
    @InjectRepository(WorkType) private readonly repo: Repository<WorkType>,
  ) {}

  findAll() {
    return this.repo.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }
}
