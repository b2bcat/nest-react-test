import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ExecutorsService } from './executors.service';

@Controller('executors')
@UseGuards(JwtAuthGuard)
export class ExecutorsController {
  constructor(private readonly service: ExecutorsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }
}
