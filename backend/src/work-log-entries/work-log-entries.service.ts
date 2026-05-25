import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtPayload } from '../auth/jwt.strategy';
import { UserRole } from '../users/entities/user.entity';
import { WorkType } from '../work-types/entities/work-type.entity';
import { WorkLogEntry } from './entities/work-log-entry.entity';
import { CreateWorkLogEntryDto } from './dto/create-work-log-entry.dto';
import { UpdateWorkLogEntryDto } from './dto/update-work-log-entry.dto';
import { ListWorkLogEntriesDto } from './dto/list-work-log-entries.dto';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function assertNotFuture(date: string) {
  if (date > todayIso()) {
    throw new BadRequestException('performedOn cannot be in the future');
  }
}

@Injectable()
export class WorkLogEntriesService {
  constructor(
    @InjectRepository(WorkLogEntry)
    private readonly entries: Repository<WorkLogEntry>,
    @InjectRepository(WorkType)
    private readonly workTypes: Repository<WorkType>,
  ) {}

  private canMutate(entry: WorkLogEntry, user: JwtPayload): boolean {
    return user.role === UserRole.ADMIN || entry.createdById === user.sub;
  }

  private toResponse(entry: WorkLogEntry, user: JwtPayload) {
    return {
      id: entry.id,
      performedOn: entry.performedOn,
      workType: { id: entry.workType.id, name: entry.workType.name },
      volume: Number(entry.volume),
      unit: entry.unit,
      executorName: entry.executorName,
      createdById: entry.createdById,
      canMutate: this.canMutate(entry, user),
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
    };
  }

  async findAll(query: ListWorkLogEntriesDto, user: JwtPayload) {
    const qb = this.entries
      .createQueryBuilder('e')
      .leftJoinAndSelect('e.workType', 'workType')
      .orderBy('e.performedOn', query.sort === 'asc' ? 'ASC' : 'DESC')
      .addOrderBy('e.createdAt', query.sort === 'asc' ? 'ASC' : 'DESC');

    if (query.date) {
      qb.andWhere('e.performed_on = :date', { date: query.date });
    } else {
      if (query.dateFrom) {
        qb.andWhere('e.performed_on >= :dateFrom', { dateFrom: query.dateFrom });
      }
      if (query.dateTo) {
        qb.andWhere('e.performed_on <= :dateTo', { dateTo: query.dateTo });
      }
    }

    const rows = await qb.getMany();
    return rows.map((e) => this.toResponse(e, user));
  }

  async findOne(id: string, user: JwtPayload) {
    const entry = await this.entries.findOne({
      where: { id },
      relations: ['workType'],
    });
    if (!entry) throw new NotFoundException();
    return this.toResponse(entry, user);
  }

  async create(dto: CreateWorkLogEntryDto, user: JwtPayload) {
    assertNotFuture(dto.performedOn);
    const workType = await this.workTypes.findOne({
      where: { id: dto.workTypeId, isActive: true },
    });
    if (!workType) {
      throw new BadRequestException('Invalid workTypeId');
    }
    const entry = this.entries.create({
      performedOn: dto.performedOn,
      workTypeId: dto.workTypeId,
      volume: String(dto.volume),
      unit: dto.unit.trim(),
      executorName: dto.executorName.trim(),
      createdById: user.sub,
    });
    const saved = await this.entries.save(entry);
    saved.workType = workType;
    return this.toResponse(saved, user);
  }

  async update(id: string, dto: UpdateWorkLogEntryDto, user: JwtPayload) {
    const entry = await this.entries.findOne({
      where: { id },
      relations: ['workType'],
    });
    if (!entry) throw new NotFoundException();

    if (dto.performedOn !== undefined) {
      assertNotFuture(dto.performedOn);
      entry.performedOn = dto.performedOn;
    }
    if (dto.workTypeId !== undefined) {
      const workType = await this.workTypes.findOne({
        where: { id: dto.workTypeId, isActive: true },
      });
      if (!workType) throw new BadRequestException('Invalid workTypeId');
      entry.workTypeId = dto.workTypeId;
      entry.workType = workType;
    }
    if (dto.volume !== undefined) entry.volume = String(dto.volume);
    if (dto.unit !== undefined) entry.unit = dto.unit.trim();
    if (dto.executorName !== undefined) entry.executorName = dto.executorName.trim();

    const saved = await this.entries.save(entry);
    return this.toResponse(saved, user);
  }

  async remove(id: string) {
    const result = await this.entries.delete(id);
    if (!result.affected) throw new NotFoundException();
  }
}
