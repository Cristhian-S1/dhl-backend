import { PartialType } from '@nestjs/mapped-types';
import { CreateJourneyDto } from './create-journey.dto';
import { IsDate, IsEnum, IsOptional, IsString, Matches } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
export class UpdateJourneyDto extends PartialType(CreateJourneyDto) {
  @ApiPropertyOptional({
    example: '2025-05-20T10:00:00Z',
    description: 'Fecha y hora de fin del Journey. Solo si el viaje finalizó.',
  })
  @IsOptional()
  @IsDate()
  end_time?: Date;

  @ApiPropertyOptional({
    example: 'terminado',
    description: 'Nuevo estado del Journey: "en progreso" o "terminado".',
    enum: ['en progreso', 'terminado'],
  })
  @IsOptional()
  @IsEnum(['en progreso', 'terminado'])
  status?: 'en progreso' | 'terminado';
}
