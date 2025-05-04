import { ApiProperty } from '@nestjs/swagger';
import {
  IsDate,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
export class CreateJourneyDto {
  @IsInt()
  journeys_id!: number;

  @IsInt()
  assignment_id!: number;

  @IsInt()
  couriers_id!: number;

  @IsDate()
  start_time!: Date;

  @IsEnum(['en progreso', 'terminado'])
  status!: 'en progreso' | 'terminado';

  @IsOptional()
  @IsDate()
  end_time?: Date;

  // Si necesitas recibir relaciones para crear registros asociados
  @IsOptional()
  @IsInt({ each: true })
  routes?: number[]; // IDs de JourneyRoute

  @IsOptional()
  @IsInt({ each: true })
  notifications?: number[]; // IDs de Notification
}
