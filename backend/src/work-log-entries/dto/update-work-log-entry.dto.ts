import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class UpdateWorkLogEntryDto {
  @IsOptional()
  @IsDateString()
  performedOn?: string;

  @IsOptional()
  @IsUUID()
  workTypeId?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0.001)
  @Max(999999999.999)
  volume?: number;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(32)
  unit?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  executorName?: string;
}
