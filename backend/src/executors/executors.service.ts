import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Executor } from './entities/executor.entity';

@Injectable()
export class ExecutorsService {
  constructor(
    @InjectRepository(Executor) private readonly repo: Repository<Executor>,
  ) {}

  findAll() {
    return this.repo.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC', fullName: 'ASC' },
    });
  }
}
