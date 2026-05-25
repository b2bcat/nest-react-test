import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WorkLogEntriesService } from '../../src/work-log-entries/work-log-entries.service';
import { WorkLogEntry } from '../../src/work-log-entries/entities/work-log-entry.entity';
import { WorkType } from '../../src/work-types/entities/work-type.entity';
import { UserRole } from '../../src/users/entities/user.entity';

describe('WorkLogEntriesService validation', () => {
  let service: WorkLogEntriesService;
  const entriesRepo = {
    createQueryBuilder: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn((x) => x),
    save: jest.fn(),
    delete: jest.fn(),
  };
  const workTypesRepo = {
    findOne: jest.fn().mockResolvedValue({ id: 'wt1', name: 'Test', isActive: true }),
  };

  const user = { sub: 'user-1', username: 'foreman', role: UserRole.FOREMAN };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        WorkLogEntriesService,
        { provide: getRepositoryToken(WorkLogEntry), useValue: entriesRepo },
        { provide: getRepositoryToken(WorkType), useValue: workTypesRepo },
      ],
    }).compile();
    service = module.get(WorkLogEntriesService);
  });

  it('rejects future performedOn on create', async () => {
    await expect(
      service.create(
        {
          performedOn: '2099-01-01',
          workTypeId: 'wt1',
          volume: 1,
          unit: 'м³',
          executorName: 'Worker Name',
        },
        user,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects invalid workTypeId on create', async () => {
    workTypesRepo.findOne.mockResolvedValue(null);
    await expect(
      service.create(
        {
          performedOn: new Date().toISOString().slice(0, 10),
          workTypeId: '00000000-0000-0000-0000-000000000000',
          volume: 1,
          unit: 'м³',
          executorName: 'Worker Name',
        },
        user,
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
