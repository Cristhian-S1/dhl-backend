import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDate, IsEnum, IsInt, IsNotEmpty, IsOptional } from 'class-validator';
import { Journeys } from 'src/database/entities/journeys.entity';

export enum JourneyStatus {
  EN_PROGRESO = 'en progreso',
  TERMINADO = 'terminado',
}
export class CreateJourneyDto {
  @ApiProperty({
    example: 1,
    description: 'clave parcial de Journey.',
  })
  @IsNotEmpty()
  @IsInt()
  journeys_id!: number;

  @ApiProperty({
    example: 7,
    description: 'FK: assignment_id ID de PackageListAssignment).',
  })
  @IsNotEmpty()
  @IsInt()
  assignment_id!: number;

  @ApiProperty({
    example: 2,
    description: 'FK: couriers_id ID de PackageListAssignment.',
  })
  @IsNotEmpty()
  @IsInt()
  couriers_id!: number;

  @ApiPropertyOptional({
    example: '2025-05-20T08:00:00Z',
    description:
      'Fecha y hora de inicio. Si no se envía, se usará la fecha actual (new Date()).',
  })
  @IsOptional()
  @IsDate()
  start_time?: Date;

  @ApiPropertyOptional({
    example: '2025-05-20T10:00:00Z',
    description:
      'Fecha y hora de fin del Journey, puede omitirse si el viaje aun no ha terminado.',
  })
  @IsOptional()
  @IsDate()
  end_time?: Date;

  @ApiPropertyOptional({
    enum: JourneyStatus,
    example: JourneyStatus.EN_PROGRESO,
    description:
      'Estado actual del Journey. Solo puede ser "en progreso" o "terminado".',
  })
  @IsOptional()
  @IsEnum(JourneyStatus)
  status?: Journeys['status'];
}
