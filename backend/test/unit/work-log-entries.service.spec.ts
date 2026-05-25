import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WorkLogEntriesService } from '../../src/work-log-entries/work-log-entries.service';
import { WorkLogEntry } from '../../src/work-log-entries/entities/work-log-entry.entity';
import { WorkType } from '../../src/work-types/entities/work-type.entity';
import { UserRole } from '../../src/users/entities/user.entity';

describe('WorkLogEntriesService', () => {
  let service: WorkLogEntriesService;
  const mockQb = {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    addOrderBy: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getMany: jest.fn(),
  };
  const entriesRepo = {
    createQueryBuilder: jest.fn(() => mockQb),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };
  const workTypesRepo = { findOne: jest.fn() };

  const user = { sub: 'user-1', username: 'foreman', role: UserRole.FOREMAN };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        WorkLogEntriesService,
        { provide: getRepositoryToken(WorkLogEntry), useValue: entriesRepo },
        { provide: getRepositoryToken(WorkType), useValue: workTypesRepo },
      ],
    }).compile();
    service = module.get(WorkLogEntriesService);
  });

  it('findAll applies date filter', async () => {
    const entry = {
      id: 'e1',
      performedOn: '2026-05-25',
      volume: '10',
      unit: 'м³',
      executorName: 'Worker',
      createdById: 'user-1',
      workType: { id: 'wt1', name: 'Кладка' },
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    mockQb.getMany.mockResolvedValue([entry]);

    const result = await service.findAll({ date: '2026-05-25', sort: 'desc' }, user);

    expect(mockQb.andWhere).toHaveBeenCalledWith('e.performed_on = :date', {
      date: '2026-05-25',
    });
    expect(result[0].workType.name).toBe('Кладка');
    expect(result[0].canMutate).toBe(true);
  });

  it('findAll applies date range when date omitted', async () => {
    mockQb.getMany.mockResolvedValue([]);

    await service.findAll(
      { dateFrom: '2026-05-01', dateTo: '2026-05-31', sort: 'asc' },
      user,
    );

    expect(mockQb.andWhere).toHaveBeenCalledWith('e.performed_on >= :dateFrom', {
      dateFrom: '2026-05-01',
    });
    expect(mockQb.andWhere).toHaveBeenCalledWith('e.performed_on <= :dateTo', {
      dateTo: '2026-05-31',
    });
  });
});
