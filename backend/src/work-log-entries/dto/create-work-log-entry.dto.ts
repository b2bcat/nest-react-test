import {
  IsDateString,
  IsNumber,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateWorkLogEntryDto {
  @IsDateString()
  performedOn!: string;

  @IsUUID()
  workTypeId!: string;

  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0.001)
  @Max(999999999.999)
  volume!: number;

  @IsString()
  @MinLength(1)
  @MaxLength(32)
  unit!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(200)
  executorName!: string;
}
