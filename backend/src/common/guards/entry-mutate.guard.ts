import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtPayload } from '../../auth/jwt.strategy';
import { UserRole } from '../../users/entities/user.entity';
import { WorkLogEntry } from '../../work-log-entries/entities/work-log-entry.entity';

@Injectable()
export class EntryMutateGuard implements CanActivate {
  constructor(
    @InjectRepository(WorkLogEntry)
    private readonly entries: Repository<WorkLogEntry>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<{
      user: JwtPayload;
      params: { id: string };
    }>();
    const user = req.user;
    if (user.role === UserRole.ADMIN) return true;

    const entry = await this.entries.findOne({ where: { id: req.params.id } });
    if (!entry) throw new NotFoundException();
    if (entry.createdById !== user.sub) {
      throw new ForbiddenException('Only author or admin can modify this entry');
    }
    return true;
  }
}
