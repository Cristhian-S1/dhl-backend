import { ApiProperty } from '@nestjs/swagger';
import {
  IsDate,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';
import { Journeys } from 'src/database/entities/journeys.entity';

export enum JourneyStatus {
  EN_PROGRESO = 'en progreso',
  TERMINADO = 'terminado',
}
export class CreateJourneyDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsInt()
  journeys_id!: number;

  @ApiProperty({ example: 7 })
  @IsNotEmpty()
  @IsInt()
  assignment_id!: number;

  @ApiProperty({ example: 2 })
  @IsNotEmpty()
  @IsInt()
  couriers_id!: number;

  @ApiProperty({ example: '2023-10-25T08:00:00Z' })
  @IsNotEmpty()
  @IsDate()
  start_time!: Date;

  @ApiProperty({ example: '2023-10-25T10:00:00Z', required: false })
  @IsOptional()
  @IsDate()
  end_time?: Date;

  @ApiProperty({ enum: JourneyStatus, example: 'en progreso' })
  @IsNotEmpty()
  @IsEnum(JourneyStatus)
  status!: Journeys['status'];
}
