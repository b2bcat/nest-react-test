import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  HttpStatus,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { EntryMutateGuard } from '../common/guards/entry-mutate.guard';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { JwtPayload } from '../auth/jwt.strategy';
import { CreateWorkLogEntryDto } from './dto/create-work-log-entry.dto';
import { UpdateWorkLogEntryDto } from './dto/update-work-log-entry.dto';
import { ListWorkLogEntriesDto } from './dto/list-work-log-entries.dto';
import { WorkLogEntriesService } from './work-log-entries.service';

@Controller('work-log-entries')
@UseGuards(JwtAuthGuard)
export class WorkLogEntriesController {
  constructor(private readonly service: WorkLogEntriesService) {}

  @Get()
  findAll(@Query() query: ListWorkLogEntriesDto, @CurrentUser() user: JwtPayload) {
    return this.service.findAll(query, user);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.service.findOne(id, user);
  }

  @Post()
  async create(
    @Body() dto: CreateWorkLogEntryDto,
    @CurrentUser() user: JwtPayload,
    @Res({ passthrough: true }) res: Response,
  ) {
    res.status(HttpStatus.CREATED);
    return this.service.create(dto, user);
  }

  @Patch(':id')
  @UseGuards(EntryMutateGuard)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateWorkLogEntryDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.service.update(id, dto, user);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(EntryMutateGuard)
  async remove(@Param('id') id: string) {
    await this.service.remove(id);
  }
}
