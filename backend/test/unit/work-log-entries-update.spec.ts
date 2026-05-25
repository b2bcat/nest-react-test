import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WorkLogEntriesService } from '../../src/work-log-entries/work-log-entries.service';
import { WorkLogEntry } from '../../src/work-log-entries/entities/work-log-entry.entity';
import { WorkType } from '../../src/work-types/entities/work-type.entity';
import { UserRole } from '../../src/users/entities/user.entity';

describe('WorkLogEntriesService update', () => {
  let service: WorkLogEntriesService;
  const entriesRepo = {
    findOne: jest.fn(),
    save: jest.fn((x) => Promise.resolve(x)),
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

  it('throws NotFound when entry missing', async () => {
    entriesRepo.findOne.mockResolvedValue(null);
    await expect(service.update('missing', { volume: 2 }, user)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('rejects future date on update', async () => {
    entriesRepo.findOne.mockResolvedValue({
      id: 'e1',
      performedOn: '2026-05-20',
      volume: '5',
      unit: 'м³',
      executorName: 'Worker',
      createdById: 'user-1',
      workType: { id: 'wt1', name: 'Test' },
    });

    await expect(
      service.update('e1', { performedOn: '2099-12-31' }, user),
    ).rejects.toThrow(BadRequestException);
  });
});
