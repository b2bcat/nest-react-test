import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { MeasurementUnitsService } from './measurement-units.service';

@Controller('measurement-units')
@UseGuards(JwtAuthGuard)
export class MeasurementUnitsController {
  constructor(private readonly service: MeasurementUnitsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }
}
