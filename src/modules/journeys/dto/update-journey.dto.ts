import { PartialType } from '@nestjs/mapped-types';
import { CreateJourneyDto } from './create-journey.dto';
import { IsDate, IsEnum, IsOptional, IsString, Matches } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
export class UpdateJourneyDto extends PartialType(CreateJourneyDto) {
  @IsOptional()
  @IsDate()
  end_time?: Date;

  @IsOptional()
  @IsEnum(['en progreso', 'terminado'])
  status?: 'en progreso' | 'terminado';
}
