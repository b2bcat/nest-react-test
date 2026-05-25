import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { WorkTypesService } from './work-types.service';

@Controller('work-types')
@UseGuards(JwtAuthGuard)
export class WorkTypesController {
  constructor(private readonly service: WorkTypesService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }
}
